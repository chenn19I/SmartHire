import base64
import binascii
from contextlib import asynccontextmanager
import hmac
import io
import json
import os
import pickle
import re
import uuid
from pathlib import Path
from typing import Optional

import anyio
import httpx
import numpy as np
import PyPDF2
import tensorflow as tf
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from fastapi.responses import JSONResponse
from fastapi.security import APIKeyHeader
from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings
from pydantic import BaseModel, Field
from starlette.routing import Route
from tensorflow import keras
from tensorflow.keras.preprocessing.sequence import pad_sequences

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')


class L2NormalizationLayer(keras.layers.Layer):
    def __init__(self, axis=-1, epsilon=1e-12, **kwargs):
        super().__init__(**kwargs)
        self.axis = axis
        self.epsilon = epsilon

    def call(self, x):
        n = tf.norm(x, ord=2, axis=self.axis, keepdims=True)
        return x / tf.maximum(n, self.epsilon)

    def get_config(self):
        c = super().get_config()
        c.update({'axis': self.axis, 'epsilon': self.epsilon})
        return c


class SkillAttentionLayer(keras.layers.Layer):
    def __init__(self, units=64, **kwargs):
        super().__init__(**kwargs)
        self.units = units

    def build(self, s):
        d = s[-1]
        self.W = self.add_weight(name='W', shape=(d, self.units), initializer='glorot_uniform')
        self.b = self.add_weight(name='b', shape=(self.units,), initializer='zeros')
        self.v = self.add_weight(name='v', shape=(self.units, 1), initializer='glorot_uniform')

    def call(self, x):
        sc = tf.nn.tanh(tf.matmul(x, self.W) + self.b)
        at = tf.nn.softmax(tf.matmul(sc, self.v), axis=-1)
        return x * tf.squeeze(at, axis=-1)

    def get_config(self):
        c = super().get_config()
        c.update({'units': self.units})
        return c


class FocalLoss(keras.losses.Loss):
    def __init__(self, gamma=2.0, alpha=0.25, **kwargs):
        super().__init__(**kwargs)
        self.gamma = gamma
        self.alpha = alpha

    def call(self, yt, yp):
        yp = tf.clip_by_value(yp, 1e-7, 1 - 1e-7)
        return tf.reduce_mean(
            tf.reduce_sum(
                self.alpha * tf.pow(1 - yp, self.gamma) * (-yt * tf.math.log(yp)),
                axis=-1,
            )
        )

    def get_config(self):
        c = super().get_config()
        c.update({'gamma': self.gamma, 'alpha': self.alpha})
        return c


# Monkey-patch base Keras Layer to ignore quantization_config for ALL layers
original_layer_init = keras.layers.Layer.__init__


def safe_layer_init(self, *args, **kwargs):
    kwargs.pop('quantization_config', None)
    return original_layer_init(self, *args, **kwargs)


keras.layers.Layer.__init__ = safe_layer_init

model = keras.models.load_model(
    str(BASE_DIR / 'cv_job_recommender.keras'),
    custom_objects={
        'L2NormalizationLayer': L2NormalizationLayer,
        'SkillAttentionLayer': SkillAttentionLayer,
        'FocalLoss': FocalLoss,
    },
)
with open(BASE_DIR / 'tokenizer.pkl', 'rb') as f:
    tokenizer = pickle.load(f)
with open(BASE_DIR / 'skill_config.pkl', 'rb') as f:
    skill_cfg = pickle.load(f)
with open(BASE_DIR / 'model_config.json', encoding='utf-8') as f:
    cfg = json.load(f)

ALL_SKILLS = skill_cfg['all_skills']
skill2idx = skill_cfg['skill2idx']
SKILL_SIZE = skill_cfg['skill_size']
MAX_SEQ_LEN = cfg['max_seq_len']
label_map = {int(k): v for k, v in cfg['label_map'].items()}

app = FastAPI(
    title='SmartHire API',
    version='2.1.0',
    description='API SmartHire: rekomendasi pekerjaan dari teks CV untuk integrasi Copilot Studio dan Power Automate.',
)

cors_origins_raw = os.getenv('CORS_ORIGINS', '*').strip()
cors_origins = [o.strip() for o in cors_origins_raw.split(',') if o.strip()] or ['*']
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=['*'],
    allow_headers=['*'],
)

_cached_openapi_url: Optional[str] = None


def custom_openapi():
    """Generate OpenAPI 3.0.3 schema pointing to PUBLIC_URL for Copilot Studio / Power Platform."""
    global _cached_openapi_url
    public_url = os.getenv('PUBLIC_URL', 'http://127.0.0.1:8001').strip().rstrip('/')
    if app.openapi_schema and _cached_openapi_url == public_url:
        return app.openapi_schema

    app.openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        openapi_version='3.0.3',
        routes=app.routes,
        servers=[{'url': public_url or 'http://127.0.0.1:8001'}],
    )
    _cached_openapi_url = public_url
    return app.openapi_schema


app.openapi = custom_openapi


def _clean(t: str) -> str:
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z\s]', ' ', t.lower())).strip()


def _svec(t: str) -> np.ndarray:
    v = np.zeros(SKILL_SIZE, dtype=np.float32)
    for s in ALL_SKILLS:
        if re.search(r'\b' + re.escape(s) + r'\b', t):
            v[skill2idx[s]] = 1.0
    return v


def _pred(text: str) -> dict:
    c = _clean(text)
    sv = _svec(c)
    seq = tokenizer.texts_to_sequences([c])
    p = pad_sequences(seq, maxlen=MAX_SEQ_LEN, padding='post', truncating='post')
    probs = model.predict({'text_input': p, 'skill_input': sv.reshape(1, -1)}, verbose=0)[0]

    ti = int(np.argmax(probs))
    yoh = np.zeros(len(probs))
    yoh[ti] = 1.0
    mae = float(np.mean(np.abs(yoh - probs)))

    matched_skills = [s for s in ALL_SKILLS if sv[skill2idx[s]] == 1.0]

    return {
        'Rekomendasi Utama': label_map[ti],
        'Model Confidence': f'{float(probs[ti]) * 100:.1f}%',
        'MAE Score': round(mae, 4),
        'Skills Ditemukan': int(sv.sum()),
        'Skills': ', '.join(matched_skills),
    }


@app.get('/health', include_in_schema=False)
def health():
    """Health check endpoint for Laravel AiService and deployment monitoring."""
    return {
        'status': 'ok',
        'service': 'smarthire-fastapi',
        'api_key_configured': bool(os.getenv('API_KEY', '').strip()),
        'copilot_configured': bool(
            os.getenv('COPILOT_TOKEN_ENDPOINT', '').strip()
            or os.getenv('DIRECTLINE_SECRET', '').strip()
        ),
    }


def _extract_pdf_text(content: bytes) -> str:
    """Ekstrak seluruh teks dari byte file PDF."""
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(content))
    except Exception:
        raise HTTPException(422, 'File PDF tidak valid atau tidak dapat dibaca.')

    text = ''
    for page in reader.pages:
        t = page.extract_text()
        if t:
            text += t + ' '

    if not text.strip():
        raise HTTPException(422, 'Tidak ada teks yang dapat diekstrak dari PDF.')

    return text


@app.post('/predict', include_in_schema=False)
async def predict_cv(file: UploadFile = File(...)):
    """Endpoint upload PDF untuk backend Laravel."""
    if not file.filename or not file.filename.lower().endswith('.pdf'):
        raise HTTPException(400, 'Hanya menerima file PDF.')

    content = await file.read()
    text = _extract_pdf_text(content)
    return _pred(text)


# ===================== Integrasi Copilot Studio, MCP & Power Automate =====================
api_key_header = APIKeyHeader(name='x-api-key', auto_error=False)


def _is_valid_api_key(key: Optional[str]) -> bool:
    expected = os.getenv('API_KEY', '').strip()
    return bool(expected and key and hmac.compare_digest(key.strip(), expected))


def verify_key(key: Optional[str] = Depends(api_key_header)):
    """Tolak permintaan jika header x-api-key tidak cocok dengan env API_KEY."""
    if not _is_valid_api_key(key):
        raise HTTPException(401, 'API key tidak valid')


class CVText(BaseModel):
    cv_text: str = Field(
        ...,
        min_length=1,
        description='Teks CV lengkap atau daftar skill kandidat yang ingin dianalisis.',
        examples=['Python, TensorFlow, Pandas, SQL, Machine Learning'],
    )


class RecommendResponse(BaseModel):
    rekomendasi_utama: str = Field(
        ...,
        alias='Rekomendasi Utama',
        description='Kategori pekerjaan utama yang direkomendasikan model.',
        examples=['Data Science'],
    )
    model_confidence: str = Field(
        ...,
        alias='Model Confidence',
        description='Persentase keyakinan model terhadap rekomendasi utama.',
        examples=['92.4%'],
    )
    mae_score: float = Field(
        ...,
        alias='MAE Score',
        description='Mean Absolute Error antara prediksi probabilitas dan label utama.',
        examples=[0.019],
    )
    skills_ditemukan: int = Field(
        ...,
        alias='Skills Ditemukan',
        description='Jumlah skill yang terdeteksi dari taksonomi SmartHire.',
        examples=[5],
    )
    skills: str = Field(
        ...,
        alias='Skills',
        description='Daftar skill yang cocok, dipisahkan koma.',
        examples=['machine learning, pandas, python, sql, tensorflow'],
    )


@app.post(
    '/recommend',
    operation_id='recommendJob',
    summary='Rekomendasi pekerjaan dari teks CV',
    description=(
        'Menerima teks CV atau daftar skill, lalu mengembalikan rekomendasi '
        'pekerjaan utama, confidence model, dan skill yang ditemukan.'
    ),
    response_model=RecommendResponse,
    dependencies=[Depends(verify_key)],
)
def recommend(body: CVText):
    """Dipanggil agent Copilot Studio (REST API tool) atau Power Automate HTTP action."""
    if not body.cv_text.strip():
        raise HTTPException(422, 'Teks CV kosong.')
    return _pred(body.cv_text)


MAX_PDF_BYTES = 15 * 1024 * 1024


class CVFileBase64(BaseModel):
    filename: str = Field(
        default='cv.pdf',
        description='Nama file CV (harus berakhiran .pdf).',
        examples=['cv_kandidat.pdf'],
    )
    file_base64: str = Field(
        ...,
        min_length=1,
        description='Isi file PDF CV dalam format Base64 (atau data URI base64) dari Copilot Studio / Power Automate.',
    )


def _predict_from_base64_pdf(file_base64: str, filename: str = 'cv.pdf') -> dict:
    """Validasi, decode Base64 PDF, ekstrak teks, lalu jalankan prediksi model."""
    raw = file_base64.strip()
    if raw.startswith('data:') and ',' in raw:
        raw = raw.split(',', 1)[1]
    raw = re.sub(r'\s+', '', raw)

    try:
        pdf_bytes = base64.b64decode(raw, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(422, 'Format base64 PDF tidak valid.')

    if not pdf_bytes:
        raise HTTPException(422, 'File PDF kosong.')
    if len(pdf_bytes) > MAX_PDF_BYTES:
        raise HTTPException(413, 'Ukuran file PDF maksimal 15 MB.')

    is_pdf_name = filename.strip().lower().endswith('.pdf')
    if not is_pdf_name and not pdf_bytes.startswith(b'%PDF'):
        raise HTTPException(400, 'Hanya menerima file PDF.')

    text = _extract_pdf_text(pdf_bytes)
    return _pred(text)


@app.post(
    '/recommend-file',
    operation_id='recommendJobFromFile',
    summary='Rekomendasi pekerjaan dari file PDF CV (Base64)',
    description=(
        'Menerima file CV PDF dalam format Base64 dari Power Automate atau Copilot Studio, '
        'mengekstrak teksnya, lalu mengembalikan rekomendasi pekerjaan.'
    ),
    response_model=RecommendResponse,
    dependencies=[Depends(verify_key)],
)
def recommend_file(body: CVFileBase64):
    """Dipanggil Power Automate / Copilot Studio saat user mengunggah file CV PDF."""
    return _predict_from_base64_pdf(body.file_base64, body.filename)


# ===================== MCP Streamable HTTP Server (/mcp) =====================
mcp_server = MCPServer(
    'SmartHire',
    title='SmartHire CV Job Recommender MCP',
    description=(
        'Server MCP SmartHire untuk menganalisis teks CV, daftar skill, atau file PDF CV '
        'dan mengembalikan rekomendasi pekerjaan beserta tingkat keyakinan model.'
    ),
    version='2.1.0',
)


@mcp_server.tool(
    name='recommend_job',
    title='Rekomendasi Pekerjaan dari Teks CV atau Skill',
    description=(
        'Menganalisis teks CV lengkap atau daftar skill pengguna lalu mengembalikan '
        'rekomendasi pekerjaan utama, Model Confidence, MAE Score, dan daftar skill yang cocok.'
    ),
)
async def mcp_recommend_job(cv_text: str) -> dict:
    """Jalankan rekomendasi pekerjaan dari teks CV atau daftar skill."""
    if not cv_text.strip():
        raise ValueError('Teks CV tidak boleh kosong.')
    return await anyio.to_thread.run_sync(_pred, cv_text)


@mcp_server.tool(
    name='recommend_job_from_file',
    title='Rekomendasi Pekerjaan dari File PDF CV (Base64)',
    description=(
        'Menganalisis file CV berformat PDF yang dikirim dalam bentuk string Base64 '
        'lalu mengembalikan rekomendasi pekerjaan utama, Model Confidence, dan skill yang cocok.'
    ),
)
async def mcp_recommend_job_from_file(file_base64: str, filename: str = 'cv.pdf') -> dict:
    """Jalankan rekomendasi pekerjaan dari file PDF CV dalam format Base64."""
    try:
        return await anyio.to_thread.run_sync(_predict_from_base64_pdf, file_base64, filename)
    except HTTPException as exc:
        raise ValueError(exc.detail) from exc


class _ApiKeyMCPApp:
    """Lindungi endpoint Streamable HTTP MCP dengan header x-api-key."""

    def __init__(self, asgi_app):
        self.asgi_app = asgi_app

    async def __call__(self, scope, receive, send):
        if scope['type'] == 'http':
            headers = {
                k.decode('latin-1').lower(): v.decode('latin-1')
                for k, v in scope.get('headers', [])
            }
            if not _is_valid_api_key(headers.get('x-api-key')):
                resp = JSONResponse({'detail': 'API key tidak valid'}, status_code=401)
                await resp(scope, receive, send)
                return
        await self.asgi_app(scope, receive, send)


mcp_subapp = mcp_server.streamable_http_app(
    streamable_http_path='/',
    stateless_http=True,
    host='0.0.0.0',
    transport_security=TransportSecuritySettings(enable_dns_rebinding_protection=False),
)
_mcp_guarded_app = _ApiKeyMCPApp(mcp_subapp.routes[0].endpoint)
app.router.routes.append(
    Route('/mcp', endpoint=_mcp_guarded_app, methods=['GET', 'POST', 'DELETE'], include_in_schema=False)
)
app.router.routes.append(
    Route('/mcp/', endpoint=_mcp_guarded_app, methods=['GET', 'POST', 'DELETE'], include_in_schema=False)
)


@asynccontextmanager
async def _app_lifespan(_: FastAPI):
    async with mcp_subapp.router.lifespan_context(mcp_subapp):
        yield


app.router.lifespan_context = _app_lifespan


DIRECTLINE_TOKEN_URL = 'https://directline.botframework.com/v3/directline/tokens/generate'


@app.get('/api/copilot/token', include_in_schema=False)
async def copilot_token(
    user_id: Optional[str] = Query(default=None, max_length=64),
    user_name: Optional[str] = Query(default=None, max_length=64),
):
    """
    Sediakan token Direct Line sementara untuk embed WebChat di frontend.
    Mendukung COPILOT_TOKEN_ENDPOINT (Channels > Custom website/Mobile app)
    maupun DIRECTLINE_SECRET (Settings > Security > Web channel security).
    """
    token_endpoint = os.getenv('COPILOT_TOKEN_ENDPOINT', '').strip()
    secret = os.getenv('DIRECTLINE_SECRET', '').strip()

    if not token_endpoint and not secret:
        raise HTTPException(
            500,
            'COPILOT_TOKEN_ENDPOINT atau DIRECTLINE_SECRET belum diatur di server FastAPI',
        )

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            if token_endpoint:
                r = await client.get(token_endpoint)
            else:
                directline_url = os.getenv('DIRECTLINE_TOKEN_URL', DIRECTLINE_TOKEN_URL).strip()
                resolved_id = (user_id or '').strip()
                if not resolved_id.startswith('dl_'):
                    resolved_id = f'dl_{resolved_id or uuid.uuid4().hex[:16]}'
                user_payload = {'id': resolved_id}
                if user_name and user_name.strip():
                    user_payload['name'] = user_name.strip()

                r = await client.post(
                    directline_url,
                    headers={'Authorization': f'Bearer {secret}'},
                    json={'user': user_payload},
                )
        r.raise_for_status()
        data = r.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, 'Gagal mendapatkan token Direct Line dari Copilot Studio')

    token = data.get('token')
    if not token:
        raise HTTPException(502, 'Respons token Direct Line tidak valid')

    payload = {'token': token}
    if 'conversationId' in data:
        payload['conversationId'] = data['conversationId']
    if 'expires_in' in data:
        payload['expires_in'] = data['expires_in']

    return JSONResponse(content=payload, headers={'Cache-Control': 'no-store'})


if __name__ == '__main__':
    import uvicorn

    uvicorn.run(app, host='0.0.0.0', port=int(os.getenv('PORT', '8001')))
