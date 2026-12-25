"""Fighting man from the MakeHuman body (CC0): gripping hands, jacket, loincloth, sash, shoulder wings, helmets. blender -b -P blender/warrior.py"""
import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import numpy as np, human as hm
from kit import *
Vn,c=hm.body('m',{'old':.15},1.70);K,_=hm.skel();BN,W0=hm.weights();J=hm.joints(Vn);n=13380;J={k:(c(a[None])[0],c(b[None])[0]) for k,(a,b) in J.items()}
P=c(Vn)[:n].copy();W0=W0[:n];Rt={k:(np.eye(3),J[k][0],J[k][0]) for k in J}
for s in 'LR':                                                          # close the fists round a shaft
    for i in range(1,6):
        d=[J[f'finger{i}-{g}.{s}'] for g in(1,2,3)];u=lambda v:v/np.linalg.norm(v);a=u(d[0][1]-d[0][0]);b=u(d[2][1]-d[2][0]);pl=u(b-a*(a@b));ax=np.cross(a,pl);R=np.eye(3);p=d[0][0]
        for g,t in zip((1,2,3),(1.15,1.45,.9) if i>1 else (.25,.55,.7)): R=hm.axis(ax,t)@R;Rt[f'finger{i}-{g}.{s}']=(R,d[g-1][0],p);p=p+R@(d[g-1][1]-d[g-1][0])
Q=np.zeros_like(P)
for i,b in enumerate(BN):
    m=W0[:,i]>1e-5
    if m.any(): R,h,q=Rt[b];Q[m]+=W0[m,i][:,None]*((P[m]-h)@R.T+q)
turn=lambda v:np.stack([-v[...,1],v[...,0],v[...,2]],-1);V=turn(Q);J={k:(turn(a),turn(b)) for k,(a,b) in J.items()}  # now facing +x
AN={'root':'hips','spine04':'spine','spine02':'chest','neck01':'neck','head':'head'}
for s in 'LR': AN|={f'upperarm01.{s}':f'ua{s}',f'lowerarm01.{s}':f'la{s}',f'wrist.{s}':f'hand{s}',f'upperleg01.{s}':f'ul{s}',f'lowerleg01.{s}':f'll{s}',f'foot.{s}':f'foot{s}'}
def up(b):
    while b not in AN: b=K['bones'][b]['parent']
    return AN[b]
order=['root','spine04','spine02','neck01','head']+[f'{b}.{s}' for s in 'LR' for b in('upperarm01','lowerarm01','wrist','upperleg01','lowerleg01','foot')]
def par(b): p=K['bones'][b]['parent'];return up(p) if p else None
B=[(AN[b],par(b),tuple(J[b][0])) for b in order]
for s in 'LR': B.append((f'grip{s}',f'hand{s}',tuple((J[f'finger3-1.{s}'][0]*.62+J[f'finger3-1.{s}'][1]*.38)+A(0,0,-.03))))
N=[b[0] for b in B];W=np.zeros((n,len(N)))
for i,b in enumerate(BN): W[:,N.index(up(b))]+=W0[:,i]
_,vt,F=hm.obj('base');F=[f for f in F if f[0]=='body'];Fq=np.array([f[1] for f in F]);Ft=np.array([f[2] for f in F]);Nv=normals(V,Fq)
key,inv=np.unique(np.stack([Fq.ravel(),Ft.ravel()],1),axis=0,return_inverse=True);skin=dict(V=V[key[:,0]],F=inv.reshape(-1,4),W=W[key[:,0]],N=Nv[key[:,0]],UV=np.stack([vt[key[:,1]][:,0],1-vt[key[:,1]][:,1]],1))
cx=lambda *b:W[:,[N.index(q) for q in b]].sum(1);z=V[:,2];hip=J['upperleg01.L'][0][2];kn=J['lowerleg01.L'][0][2];nk=J['neck01'][0][2];waist=hip+.13
def layer(sel,off,sm,lam=.5,drop=None):                                  # cloth: the body faces in sel, pushed out and smoothed
    f=Fq[sel[Fq].all(1)];u,i=np.unique(f,return_inverse=True);f=i.reshape(-1,4);v=V[u]+Nv[u]*(off[u][:,None] if hasattr(off,'shape') else off);v=smooth(v,f,v,sm,lam)
    if drop: v=drop(v)
    return dict(V=v,F=f,W=W[u])
arm=cx('uaL','uaR');fore=cx('laL','laR','handL','handR');leg=cx('ulL','ulR');sh=cx('llL','llR','footL','footR')
def along(s,t): a,b=J[f'upperarm01.{s}'][0],J[f'lowerarm01.{s}'][0];return ((V-a)@(b-a))/((b-a)@(b-a))<t
sleeve=np.where(V[:,1]>0,along('L',.80),along('R',.80))
jacket=layer((z>waist-.03)&(z<nk+.015)&(cx('head')<.3)&sleeve&(fore<.35),.017,5);
trous=layer((z<waist-.05)&(z>kn-.10)&(cx('handL','handR','laL','laR')<.1),.030,7)
def ring(prof,rx,ry,c,n=36): a=np.linspace(0,2*np.pi,n+1);return grid([[(c[0]+(rx+r)*np.cos(t),c[1]+(ry+r)*np.sin(t),c[2]+h) for t in a] for r,h in prof])
one=lambda n,b:np.eye(len(N))[np.full(n,N.index(b))]
def rigid(name,m,b): return dict(name=name,V=m[0],F=m[1],W=one(len(m[0]),b))
tz=np.abs(z-waist)<.02;wx=V[tz&(np.abs(V[:,1])<.3)];ctr=(wx.max(0)+wx.min(0))/2;ex=(wx.max(0)-wx.min(0))/2
sash=ring([(.012,-.075),(.030,-.05),(.026,0),(.034,.03),(.016,.06)],ex[0],ex[1],(ctr[0],ctr[1],waist))
def skirt(h,fl):                                                        # split hip cloth hanging from the sash, follows the thighs
    a=np.linspace(0,2*np.pi,61);R=[]
    for t in np.linspace(0,1,12): R.append([(ctr[0]+(ex[0]+.048+fl*t+.016*t*np.cos(9*k))*np.cos(k),ctr[1]+(ex[1]+.048+fl*t+.016*t*np.cos(9*k))*np.sin(k),waist-.03-h*t+.03*t*np.cos(4*k)) for k in a])
    v,f=grid(R);t=np.clip((waist-.03-v[:,2])/h,0,1);w=one(len(v),'hips')*(1-t*.9)[:,None];r=np.clip(.5+v[:,1]/.12,0,1);w[:,N.index('ulL')]+=t*.9*r;w[:,N.index('ulR')]+=t*.9*(1-r);return dict(name='skirt',V=v,F=f,W=w)
parts=[skin|{'name':'skin'},jacket|{'name':'jacket'},trous|{'name':'trousers'},rigid('sash',sash,'spine'),skirt(.34,.10)]
sho=[];sw=[]
for s,sy in(('L',1),('R',-1)):                                          # upswept shoulder wings
    a=J[f'upperarm01.{s}'][0]
    for k,(l,h) in enumerate(((.17,.10),(.145,.035),(.12,-.03))):
        R=[]
        for t in np.linspace(0,1,9): wd=.085*(1-t**1.8)+.004;R.append([(a[0]+x*wd,a[1]+sy*(-.035+l*t),a[2]+.055-.018*k+h*t*t-.35*x*x*wd+.0) for x in np.linspace(-1,1,9)])
        v,f=grid(R);sho.append((v,f));w=one(len(v),f'ua{s}')*.35+one(len(v),'chest')*.65;sw.append(w)
v,f=join(*sho);parts.append(dict(name='wings',V=v,F=f,W=np.concatenate(sw)))
cl=[];                                                                  # layered pointed collar
for l in(.150,.105):
    R=[]
    for t in np.linspace(0,1,7): R.append([((J['neck01'][0][0]+.005)+(.062+l*.62*t)*np.cos(k),(.070+l*(.92+.16*abs(np.cos(4*k)))*t)*np.sin(k),nk+.030-.02*(l<.12)*0-(.10*t+.10*t*t)*(1 if np.cos(k)>0 else .75)+(.020 if l<.12 else 0)) for k in np.linspace(0,2*np.pi,65)])
    cl.append(grid(R))
v,f=join(*cl);parts.append(rigid('collar',(v,f),'chest'))
hd=V[cx('head')>.9];top=hd[:,2].max();hc=A(-.008,0,.036)+A((hd[hd[:,2]>top-.12][:,0].max()+hd[hd[:,2]>top-.12][:,0].min())/2,0,top)
def cap(name,prof): parts.append(rigid(name,lathe(prof,40,(hc[0],0,hc[2])),'head'))
cap('crown',[(.128,-.125),(.134,-.115),(.126,-.10),(.120,-.06),(.108,-.01),(.088,.035),(.092,.045),(.070,.075),(.052,.10),(.056,.108),(.036,.14),(.024,.175),(.028,.182),(.012,.22),(.006,.30),(.001,.34)])
cap('brim',[(.122,-.118),(.150,-.125),(.205,-.150),(.208,-.146),(.150,-.112),(.122,-.10)])
cap('wrap',[(.108,-.115),(.126,-.10),(.128,-.075),(.118,-.055),(.124,-.035),(.112,-.005),(.085,.018),(.045,.034),(.001,.038)])
fl=[]
for sy in(1,-1):                                                        # flame ear pieces of a king's helmet
    fl.append(grid([[(hc[0]-.01-.05*t+.012*x,sy*(.118+.055*np.sin(t*2.2))+0*x,hc[2]-.16+.24*t+.035*x*(1-t)) for x in np.linspace(-1,1,5)] for t in np.linspace(0,1,9)]))
parts.append(rigid('flames',join(*fl),'head'))
el=[]
for s in 'LR':
    a,b=J[f'lowerarm01.{s}'][0],J[f'wrist.{s}'][0];p=[a+(b-a)*t for t in(.55,.70,.95)];v,f=tube(p,[.050,.046,.038],16);el.append((v,f,f'la{s}'))
v,f=join(*[(a,b) for a,b,_ in el]);parts.append(dict(name='cuffs',V=v,F=f,W=np.concatenate([one(len(a),b) for a,_,b in el])))
ev=[];ec=[]
for s in 'LR':                                                          # eyeballs, iris looking forward
    c0=J[f'eye.{s}'][0];v,f=grid([[(c0[0]-.0015+.0122*np.cos(b),c0[1]+.0122*np.sin(b)*np.cos(a),c0[2]+.0122*np.sin(b)*np.sin(a)) for a in np.linspace(0,2*np.pi,17)] for b in np.linspace(.01,2.4,16)]);r=np.repeat(np.linspace(.01,2.4,16),17)
    ev.append((v,f));ec.append(np.where((r<.22)[:,None],[.01,.008,.006],np.where((r<.50)[:,None],[.05,.022,.01],[.62,.55,.48])))
v,f=join(*ev);parts.append(dict(name='eyes',V=v,F=f,W=one(len(v),'head'),C=np.concatenate(ec)))
write(os.path.join(H,'..','public','models','man.glb'),B,parts)
