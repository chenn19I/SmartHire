import re, io, json, pickle
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.preprocessing.sequence import pad_sequences
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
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
        self.W=self.add_weight('W',(d,self.units),initializer='glorot_uniform')
        self.b=self.add_weight('b',(self.units,),initializer='zeros')
        self.v=self.add_weight('v',(self.units,1),initializer='glorot_uniform')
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

model = keras.models.load_model('cv_job_recommender.keras', custom_objects={
    'L2NormalizationLayer': L2NormalizationLayer,
    'SkillAttentionLayer':  SkillAttentionLayer,
    'FocalLoss':            FocalLoss})
with open('tokenizer.pkl','rb') as f: tokenizer = pickle.load(f)
with open('skill_config.pkl','rb') as f: skill_cfg = pickle.load(f)
with open('model_config.json') as f: cfg = json.load(f)
ALL_SKILLS=skill_cfg['all_skills']; skill2idx=skill_cfg['skill2idx']
SKILL_TAXONOMY=skill_cfg['skill_taxonomy']; SKILL_SIZE=skill_cfg['skill_size']
MAX_SEQ_LEN=cfg['max_seq_len']; label_map={int(k):v for k,v in cfg['label_map'].items()}

app = FastAPI(title='CV Job Recommender API', version='2.0.0')
app.add_middleware(CORSMiddleware,allow_origins=['*'],allow_methods=['*'],allow_headers=['*'])

class Rec(BaseModel):
    rank:int; job_role:str; confidence:float; skill_match_pct:float; matched_skills:List[str]
class Resp(BaseModel):
    top_recommendation:str; confidence:float; mae:float
    skills_found:int; recommendations:List[Rec]; text_preview:str

def _clean(t): return re.sub(r'\s+',' ',re.sub(r'[^a-z\s]',' ',t.lower())).strip()
def _svec(t):
    v=np.zeros(SKILL_SIZE,dtype=np.float32)
    for s in ALL_SKILLS:
        if re.search(r'\b'+re.escape(s)+r'\b',t): v[skill2idx[s]]=1.0
    return v
def _pred(text):
    c=_clean(text); sv=_svec(c)
    seq=tokenizer.texts_to_sequences([c])
    p=pad_sequences(seq,maxlen=MAX_SEQ_LEN,padding='post',truncating='post')
    probs=model.predict({'text_input':p,'skill_input':sv.reshape(1,-1)},verbose=0)[0]
    ti=int(np.argmax(probs))
    yoh=np.zeros(len(probs)); yoh[ti]=1.0
    mae=float(np.mean(np.abs(yoh-probs)))
    recs=[]
    for rank,idx in enumerate(np.argsort(probs)[::-1][:5],1):
        cat=label_map[idx]; req=SKILL_TAXONOMY.get(cat,[])
        mtch=[s for s in req if s in skill2idx and sv[skill2idx[s]]==1.0]
        recs.append(Rec(rank=rank,job_role=cat,confidence=float(probs[idx]),
            skill_match_pct=round(len(mtch)/len(req)*100 if req else 0,1),matched_skills=mtch[:6]))
    return Resp(top_recommendation=label_map[ti],confidence=float(probs[ti]),
        mae=mae,skills_found=int(sv.sum()),recommendations=recs,text_preview=c[:300]+'...')

@app.get('/health')
def health(): return {'status':'ok','model':'SkillAware CV Job Recommender v2.0'}

@app.post('/predict',response_model=Resp)
async def predict_pdf(file:UploadFile=File(...)):
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(400,'Hanya file PDF.')
    content=await file.read()
    text=''; reader=PyPDF2.PdfReader(io.BytesIO(content))
    for page in reader.pages:
        t=page.extract_text()
        if t: text+=t+' '
    if not text.strip(): raise HTTPException(422,'Tidak ada teks.')
    return _pred(text)

@app.post('/predict/text')
async def predict_text(payload:dict):
    text=payload.get('text','')
    if not text: raise HTTPException(400,'Field text wajib.')
    return _pred(text)

if __name__=='__main__':
    import uvicorn
    uvicorn.run(app,host='0.0.0.0',port=8000)