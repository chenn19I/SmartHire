import re, io, json, pickle
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.preprocessing.sequence import pad_sequences
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import PyPDF2

class L2NormalizationLayer(keras.layers.Layer):
    def __init__(self, axis=-1, epsilon=1e-12, **kwargs):
        super().__init__(**kwargs); self.axis=axis; self.epsilon=epsilon
    def call(self, x):
        n = tf.norm(x, ord=2, axis=self.axis, keepdims=True)
        return x / tf.maximum(n, self.epsilon)
    def get_config(self):
        c=super().get_config(); c.update({'axis':self.axis,'epsilon':self.epsilon}); return c

class SkillAttentionLayer(keras.layers.Layer):
    def __init__(self, units=64, **kwargs):
        super().__init__(**kwargs); self.units=units
    def build(self, s):
        d=s[-1]
        self.W=self.add_weight(name='W', shape=(d,self.units), initializer='glorot_uniform')
        self.b=self.add_weight(name='b', shape=(self.units,), initializer='zeros')
        self.v=self.add_weight(name='v', shape=(self.units,1), initializer='glorot_uniform')
    def call(self, x):
        sc=tf.nn.tanh(tf.matmul(x,self.W)+self.b)
        at=tf.nn.softmax(tf.matmul(sc,self.v),axis=-1)
        return x*tf.squeeze(at,axis=-1)
    def get_config(self):
        c=super().get_config(); c.update({'units':self.units}); return c

class FocalLoss(keras.losses.Loss):
    def __init__(self,gamma=2.0,alpha=0.25,**kwargs):
        super().__init__(**kwargs); self.gamma=gamma; self.alpha=alpha
    def call(self,yt,yp):
        yp=tf.clip_by_value(yp,1e-7,1-1e-7)
        return tf.reduce_mean(tf.reduce_sum(
            self.alpha*tf.pow(1-yp,self.gamma)*(-yt*tf.math.log(yp)),axis=-1))
    def get_config(self):
        c=super().get_config(); c.update({'gamma':self.gamma,'alpha':self.alpha}); return c

# Monkey-patch base Keras Layer to ignore quantization_config for ALL layers
original_layer_init = keras.layers.Layer.__init__
def safe_layer_init(self, *args, **kwargs):
    kwargs.pop('quantization_config', None)
    return original_layer_init(self, *args, **kwargs)
keras.layers.Layer.__init__ = safe_layer_init

model = keras.models.load_model('cv_job_recommender.keras', custom_objects={
    'L2NormalizationLayer': L2NormalizationLayer,
    'SkillAttentionLayer':  SkillAttentionLayer,
    'FocalLoss':            FocalLoss})
with open('tokenizer.pkl','rb') as f: tokenizer = pickle.load(f)
with open('skill_config.pkl','rb') as f: skill_cfg = pickle.load(f)
with open('model_config.json') as f: cfg = json.load(f)

ALL_SKILLS=skill_cfg['all_skills']
skill2idx=skill_cfg['skill2idx']
SKILL_SIZE=skill_cfg['skill_size']
MAX_SEQ_LEN=cfg['max_seq_len']
label_map={int(k):v for k,v in cfg['label_map'].items()}

app = FastAPI(title='CV Job Recommender API', version='2.1.0')
app.add_middleware(CORSMiddleware,allow_origins=['*'],allow_methods=['*'],allow_headers=['*'])

def _clean(t): return re.sub(r'\s+',' ',re.sub(r'[^a-z\s]',' ',t.lower())).strip()
def _svec(t):
    v=np.zeros(SKILL_SIZE,dtype=np.float32)
    for s in ALL_SKILLS:
        if re.search(r'\b'+re.escape(s)+r'\b',t): v[skill2idx[s]]=1.0
    return v

def _pred(text):
    c=_clean(text)
    sv=_svec(c)
    seq=tokenizer.texts_to_sequences([c])
    p=pad_sequences(seq,maxlen=MAX_SEQ_LEN,padding='post',truncating='post')
    probs=model.predict({'text_input':p,'skill_input':sv.reshape(1,-1)},verbose=0)[0]
    
    ti=int(np.argmax(probs))
    yoh=np.zeros(len(probs)); yoh[ti]=1.0
    mae=float(np.mean(np.abs(yoh-probs)))
    
    matched_skills = [s for s in ALL_SKILLS if sv[skill2idx[s]] == 1.0]
    
    return {
        "Rekomendasi Utama": label_map[ti],
        "Model Confidence": f"{float(probs[ti])*100:.1f}%",
        "MAE Score": round(mae, 4),
        "Skills Ditemukan": int(sv.sum()),
        "Skills": ", ".join(matched_skills)
    }

@app.post('/predict')
async def predict_cv(file: UploadFile = File(...)):
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(400, 'Hanya menerima file PDF.')
    
    content = await file.read()
    text = ''
    reader = PyPDF2.PdfReader(io.BytesIO(content))
    for page in reader.pages:
        t = page.extract_text()
        if t: text += t + ' '
        
    if not text.strip():
        raise HTTPException(422, 'Tidak ada teks yang dapat diekstrak dari PDF.')
        
    return _pred(text)

if __name__=='__main__':
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
