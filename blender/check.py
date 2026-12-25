"""Checks every model: finite numbers, buffer lengths, weights that add to 1. python blender/check.py"""
import json,struct,glob,os,numpy as np
T={5126:np.float32,5125:np.uint32,5121:np.uint8};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16};bad=0
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','models','*.glb'))):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];txt=d[20:20+n].decode();b=d[28+n:];j=json.loads(txt);e=[]
    def arr(i): a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(b,T[a['componentType']],a['count']*K[a['type']],v['byteOffset']).reshape(-1,K[a['type']])
    for m in j['meshes']:
        p=m['primitives'][0]
        for k,i in p['attributes'].items():
            a=arr(i)
            if not np.isfinite(a).all(): e.append(f"{m['name']}.{k}: {int((~np.isfinite(a)).any(1).sum())} bad rows")
            if k=='WEIGHTS_0' and np.isfinite(a).all() and abs(a.sum(1)-1).max()>1e-3: e.append(m['name']+' weights')
        if arr(p['indices']).max()>=j['accessors'][p['attributes']['POSITION']]['count']: e.append(m['name']+' index')
    print(os.path.basename(f),'ok' if not e else e);bad+=len(e)
raise SystemExit(bad>0)
