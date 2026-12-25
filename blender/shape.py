"""Compares the elephant's proportions with a real bull, as shares of shoulder height. python blender/shape.py [model.glb]
Reference: outline of a 253 cm bull (Wikimedia Commons, "Asian elephant size comparison"), and for girth the weight formula
weight = 0.93 x girth^2 x height / 10000 in Chapman et al. 2016 with that bull's 3.1 t."""
import json,struct,sys,os,numpy as np
f=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','models','elephant.glb')
d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
def mesh(k): m=[m for m in j['meshes'] if m['name'].endswith(k)][0];a=j['accessors'][m['primitives'][0]['attributes']['POSITION']];v=j['bufferViews'][a['bufferView']];p=np.frombuffer(b,np.float32,a['count']*3,v['byteOffset']).reshape(-1,3);return np.stack([p[:,0],-p[:,2],p[:,1]],1)
V=mesh('skin');E=mesh('earL');at=lambda x,w=.04:V[abs(V[:,0]-x)<w];low=lambda z,w=.03:V[abs(V[:,2]-z)<w]
SH=at(.78)[:,2].max();mid=lambda x:at(x)[abs(at(x)[:,1])<.12];
def tape(P):                                                           # what a tape drawn tight round the body reads
    P=sorted(map(tuple,P));x=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);H=[]
    for Q in(P,P[::-1]):
        h=[]
        for p in Q:
            while len(h)>1 and x(h[-2],h[-1],p)<=0: h.pop()
            h.append(p)
        H+=h[:-1]
    H=np.array(H);return np.linalg.norm(H-np.roll(H,1,0),axis=1).sum()
girth=tape(at(.22,.02)[:,1:])
body=V[(V[:,0]<1.4)&(V[:,2]>1.6)&(V[:,2]<1.82)];foot=low(.12);foot=foot[(foot[:,0]>.3)&(foot[:,0]<1.3)&(foot[:,1]>0)];wrist=low(.52);wrist=wrist[(wrist[:,0]>.3)&(wrist[:,0]<1.3)&(wrist[:,1]>0)];hd=V[(V[:,0]>1.35)&(V[:,0]<1.8)]
R=[('head top',V[:,2].max(),1.04,.03),('top of the back',mid(0)[:,2].max(),1.01,.03),('belly at the forelegs',mid(.40)[:,2].min(),.45,.05),('belly at its lowest',min(mid(x)[:,2].min() for x in np.arange(-.6,.3,.1)),.38,.04),('chest to rump',np.ptp(body[:,0]),.95,.05),
 ('trunk ahead of the foreleg',V[(V[:,2]>1.3)&(V[:,2]<1.6)&(V[:,0]>1.8)][:,0].mean()-.80,.40,.09),('forefoot across',np.ptp(foot[:,0]),.16,.02),('wrist across',np.ptp(wrist[:,0]),.125,.02),('head, top to jaw',V[:,2].max()-hd[:,2].min(),.41,.05),('head across',2*hd[hd[:,2]>2.3][:,1].max(),.30,.04),('ear, height',np.ptp(E[:,2]),.33,.05),('chest girth',girth,1.45,.10)]
# the war bull carries more muscle than the reference: so much more is allowed, upwards only
MORE={'chest girth':.15,'head across':.03,'wrist across':.01,'chest to rump':.02}
print(f'shoulder {SH:.2f} m');bad=0
for k,v,r,t in R: t=t+MORE.get(k,0)*(v/SH>r);ok=abs(v/SH-r)<=t;bad+=not ok;print(f"{'ok  ' if ok else 'FAIL'} {k:28s} {v/SH:5.2f}   bull {r:.2f}")
raise SystemExit(bad>0)
