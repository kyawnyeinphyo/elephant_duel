"""Asian war bull, 2.9 m at the shoulder, rigged. blender -b -P blender/elephant.py
Proportions follow the outline of a 253 cm bull (skeleton drawing, Wikimedia Commons "Asian elephant size comparison") and side photographs,
all as shares of shoulder height: head top 1.05, belly .37-.49, chest to rump .95, forefoot across .16. docs/03-materials.md lists them; blender/shape.py checks them."""
import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);OUT=os.environ.get('DRAFT') or os.path.join(H,'..','public','models')   # DRAFT=<folder>: a coarse, quick one to look at
import numpy as np
from kit import *
TR=[(1.99,2.42,.325),(2.13,2.10,.292),(2.20,1.78,.260),(2.225,1.47,.226),(2.23,1.17,.190),(2.23,.88,.155),(2.25,.62,.124),(2.31,.42,.094),(2.44,.33,.072)]
B=[('root',None,(0,0,1.7)),('hips','root',(-.75,0,1.9)),('chest','root',(.35,0,1.9)),('neck','chest',(1.05,0,2.25)),('head','neck',(1.55,0,2.5)),('jaw','head',(1.60,0,2.12))]
B+=[(f't{i}','head' if i==0 else f't{i-1}',(x,0,z)) for i,(x,z,_) in enumerate(TR[:-1])]
for s,y in(('L',1),('R',-1)):
    B+=[(f'fa{s}','chest',(.72,y*.40,1.75)),(f'fb{s}',f'fa{s}',(.66,y*.44,1.27)),(f'fc{s}',f'fb{s}',(.80,y*.45,.34)),(f'ha{s}','hips',(-1.03,y*.36,1.74)),(f'hb{s}',f'ha{s}',(-.90,y*.43,1.06)),(f'hc{s}',f'hb{s}',(-1.12,y*.43,.36)),(f'ear{s}','head',(1.47,y*.42,2.58))]
B+=[('tail','hips',(-1.47,0,2.26)),('tail2','tail',(-1.66,0,1.60))]
N=[b[0] for b in B];F=Field()
# the body by its outline: withers, a back that is highest in the middle, falling rump, belly that rises to the brisket, deep neck
F.loft([(-1.22,2.50,1.46,.57),(-1.0,2.65,1.29,.66),(-.75,2.77,1.15,.71),(-.40,2.875,1.13,.735),(0,2.925,1.19,.73),(.40,2.93,1.32,.68),(.75,2.905,1.42,.62),(1.0,2.86,1.53,.54),(1.25,2.835,1.79,.46),(1.5,2.85,1.98,.40)],(.27,.14))
F.guide(lambda s:s.cone((-1.12,0,1.95),(-.45,0,1.95),.60,.80,'hips').ball((-.25,0,1.95),(.75,.70,.85),'root').cone((-.05,0,2.0),(.85,0,2.1),.85,.62,'chest').cone((1.02,0,2.25),(1.45,0,2.42),.55,.46,'neck'))
# the bones are those of a real bull; what follows is the muscle of one bred for war: crest, shoulder, breast, forearm, thigh
def brawn(y):
    F.ball((.86,y*.21,2.56),(.46,.26,.27),'chest',.24).ball((1.27,y*.24,2.40),(.30,.24,.36),'neck',.20)             # crest of the neck
    F.ball((.92,y*.46,1.84),(.24,.23,.36),'chest',.18).ball((.52,y*.50,1.76),(.27,.20,.40),'chest',.17)             # point of the shoulder, triceps
    F.ball((.97,y*.19,1.74),(.27,.29,.36),'chest',.26)                                                             # breast
    F.ball((-.76,y*.44,1.60),(.27,.19,.44),'hips',.16).ball((-1.22,y*.36,1.80),(.29,.25,.50),'hips',.18)            # front and back of the thigh
F.both(brawn)
def leg(y):
    s='L' if y>0 else 'R'
    F.ball((.70,y*.36,2.02),(.34,.25,.66),'chest',.22)                                                            # shoulder blade
    F.limb([(.70,y*.32,2.20,.30),(.70,y*.38,1.80,.35),(.68,y*.42,1.48,.335),(.68,y*.445,1.18,.285),(.73,y*.455,.86,.232),(.785,y*.46,.52,.190),(.795,y*.46,.32,.196),(.80,y*.46,.12,.232)],.14,(1.06,1,1)).ball((.47,y*.42,1.33),(.13,.13,.17),f'fb{s}',.14)
    F.ball((-.98,y*.33,1.92),(.47,.30,.64),'hips',.28).ball((-.93,y*.34,2.40),(.24,.17,.16),'hips',.26)             # haunch, point of the hip
    F.limb([(-1.0,y*.28,2.15,.34),(-1.03,y*.36,1.72,.39),(-1.01,y*.40,1.40,.350),(-.94,y*.42,1.08,.268),(-1.03,y*.43,.80,.212),(-1.10,y*.43,.52,.176),(-1.115,y*.43,.32,.176),(-1.08,y*.43,.12,.206)],.14,(1.12,1,1)).limb([(-.55,y*.42,1.33,.13),(-.76,y*.42,1.20,.13),(-.92,y*.42,1.06,.12)],.16)   # last: fold of the flank
    F.guide(lambda f:f.cone((.71,y*.41,1.66),(.68,y*.44,1.34),.35,.28,f'fa{s}').cone((.68,y*.44,1.20),(.78,y*.46,.48),.25,.185,f'fb{s}').cone((.795,y*.46,.32),(.80,y*.46,.12),.19,.23,f'fc{s}').cone((-1.05,y*.38,1.60),(-.96,y*.42,1.18),.38,.27,f'ha{s}').cone((-.94,y*.42,1.04),(-1.10,y*.43,.50),.24,.17,f'hb{s}').cone((-1.115,y*.43,.32),(-1.08,y*.43,.12),.18,.21,f'hc{s}'))
F.both(leg)
# head: high twin domes, dished forehead, deep cheeks; as deep as two fifths of the shoulder height
F.ball((1.68,0,2.54),(.42,.40,.47),'head',.16).ball((1.90,0,2.60),(.21,.31,.33),'head',.14)
def head(y):
    F.ball((1.63,y*.178,2.825),(.30,.225,.27),'head',.10).ball((1.57,y*.26,2.30),(.33,.21,.37),'head',.14).ball((1.84,y*.31,2.52),(.17,.09,.10),'head',.09).ball((1.55,y*.32,2.58),(.22,.11,.26),'head',.12)
    F.cone((1.90,y*.18,2.38),(2.20,y*.245,2.07),.185,.125,'head',.10)
F.both(head)
F.cone((1.62,0,2.12),(1.92,0,1.86),.23,.10,'jaw',.11,(1,.85,1)).cone((1.92,0,1.86),(1.99,0,1.74),.10,.045,'jaw',.05)
F.limb([(x,0,z,r) for x,z,r in TR],.14)
def tr(f):
    for i in range(len(TR)-1): a,b=TR[i],TR[i+1];f.cone((a[0],0,a[1]),(b[0],0,b[1]),a[2],b[2],f't{i}')
F.guide(tr)
EYE=(1.875,2.47)
f0=F.__call__
def cut(P):                                                            # flat soles, mouth line, sunken temple, eye socket
    d=f0(P);d=np.maximum(d,.03-P[:,2]);y=np.abs(P[:,1])
    g=lambda x,z,rx,rz: np.exp(-((P[:,0]-x)/rx)**2-((P[:,2]-z)/rz)**2)
    d+=.045*g(1.72,2.72,.10,.12)*np.exp(-((y-.35)/.15)**2)+.030*g(EYE[0],EYE[1],.055,.036)*np.exp(-((y-.38)/.09)**2)     # temple, eye
    d+=.020*np.exp(-((P[:,0]-1.93)/.10)**2-((P[:,2]-2.79)/.10)**2-(y/.16)**2)                                              # dish between the domes and the trunk
    s=np.clip((y-.30)/.25,0,1);d+=s*(.040*g(.22,1.85,.12,.50)+.034*g(-.50,1.98,.17,.36)+.020*g(.73,1.62,.10,.30)+.015*g(-1.0,1.55,.13,.36)+.020*g(1.10,2.30,.09,.40))         # behind the shoulder, hollow of the flank, before the shoulder
    d-=.022*np.exp(-(y/.085)**2)*np.clip((P[:,2]-2.3)/.3,0,1)*np.clip((1.15-P[:,0])/.5,0,1)                                                 # spine
    d+=s*.007*np.sin(P[:,0]*24+np.sin(P[:,2]*3.1)*1.5)*g(-.12,1.42,.55,.26)                                               # folds of the belly
    return d
Field.__call__=lambda s,P,groove=None:cut(P)
V,Q=F.mesh((-2.0,-1.15,-.05),(3.0,1.15,3.4),.05 if 'DRAFT' in os.environ else .024);V=smooth(V,Q,V,2,.35);Nn=F.normal(V,.008);ao=F.ao(V,Nn)
W=F.weights(V,N);W=smooth(V,Q,W,10)
y=np.abs(V[:,1]);trunk=np.clip((V[:,0]-1.96)/.22,0,1)*np.clip((3.0-V[:,2])/.5,0,1);freck=np.clip(trunk*1.0+np.exp(-((V[:,0]-1.95)**2+(V[:,2]-1.95)**2)/.12)*.6,0,1);musth=np.exp(-(((V[:,0]-1.68)/.05)**2+(np.clip(2.60-V[:,2],-.05,.45)-.2)**2/.05))*(y>.25)*(V[:,2]>2.16)*(V[:,2]<2.66)
parts=[dict(name='skin',V=V,F=Q,W=W,N=Nn,C=np.stack([ao,freck,musth],1))]
one=lambda n,b:np.eye(len(N))[np.full(n,N.index(b))]
# outline of the ear: how far it reaches back, from the top edge to the lobe
EK=np.linspace(0,1,81);EL=np.interp(EK,[0,.10,.25,.42,.58,.70,.80,.90,1],[.74,.90,.99,1.0,.95,.88,.70,.34,.04]);EL=np.convolve(np.pad(EL,5,mode='edge'),np.ones(11)/11,'valid')
# ears: a sheet hung on the side of the skull, a third of the shoulder height tall, top edge folded over, lower corner drawn to a point. It stands clear of the neck
def skin_y(x,z): q=np.linspace(.05,.9,341);return q[np.argmax(F(np.stack([q*0+x,q,q*0+z],1))>0)]
for s,sy in(('L',1),('R',-1)):
    R=[];U=np.linspace(0,1,30);Tt=np.linspace(-1,1,54)
    for t in Tt:                                                       # t: -1 top edge .. 1 lower tip
        k=(t+1)/2;x0=1.50-.04*np.sin(np.pi*k);z0=2.83-.62*k;L=.74*np.interp(k,EK,EL);y0=skin_y(x0,z0)-.03-.09*np.clip((k-.72)/.14,0,1);row=[]
        for u in U:
            x=x0-u*L*(.96-.30*k);z=z0-u*L*(.05+1.05*k**1.1)+.05*np.sin(np.pi*u)*(1-k)**2;yy=y0+L*(.62*u-.20*u*u)+.035*np.sin(u*4.2+k*2.6)*u+.014*np.sin(k*19)*u*u+.09*np.exp(-(k/.08)**2)*u
            row.append((x,yy,z-.045*np.exp(-(k/.08)**2)*u))
        row=A(*row);hold=np.clip((L-.08)/.25,0,1)*np.clip(U*5,0,1)      # the last rows sink into the cheek
        for _ in range(12): row[:,1]+=np.clip(.045*np.clip(U*5,0,1)-F(row),0,.1)*hold
        row[:,1]=np.convolve(np.pad(row[:,1],3,mode='edge'),np.ones(7)/7,'valid')*np.clip(U*5,0,1)+row[:,1]*(1-np.clip(U*5,0,1));row[:,1]*=sy;R.append(row)
    a,q=grid(R);n=normals(a,q);th=.020*(1-np.tile(U,len(Tt))*.6)[:,None];b=a-n*th*(1);c=a+n*th
    r,cn=len(Tt),len(U);idx=np.arange(r*cn).reshape(r,cn);rim=np.concatenate([idx[0,:],idx[1:,-1],idx[-1,-2::-1],idx[-2:0:-1,0]]);m=len(a);side=np.stack([rim,np.roll(rim,-1),np.roll(rim,-1)+m,rim+m],1)
    f=np.concatenate([q[:,::-1],q+m,side]);v=np.concatenate([b,c])
    if normals(v,f)[m+m//2]@A(0,sy,0)<0 and normals(v,f)[m//2]@A(0,-sy,0)<0: f=f[:,::-1]
    u=np.tile(np.tile(U,len(Tt)),2);w=np.zeros((len(v),len(N)));k=np.clip(u*3.2,0,1);w[:,N.index(f'ear{s}')]=k;w[:,N.index('head')]=1-k
    parts.append(dict(name=f'ear{s}',V=v,F=f,W=w,C=np.stack([.55+.45*np.clip(u*2.5,0,1),np.clip(u*1.6-.55,0,1),u*0],1)))
# tail, nails, eyes, tusks with metal rings
P=[(-1.22,0,2.34),(-1.45,0,2.22),(-1.57,0,1.98),(-1.63,0,1.7),(-1.67,0,1.4),(-1.68,0,1.1),(-1.68,0,.86),(-1.68,0,.78)];v,f=tube(P,[.12,.105,.082,.064,.050,.038,.028,.004],12);k=np.clip((1.75-v[:,2])/.4,0,1);w=one(len(v),'tail')*(1-k)[:,None]+one(len(v),'tail2')*k[:,None];parts.append(dict(name='tail',V=v,F=f,W=w,C=np.tile([.8,0,0],(len(v),1))))
hair=[]
for i in range(16):
    an=i*2.4;d=A(np.cos(an),np.sin(an),0)*.05;hair.append(tube([A(-1.68,0,1.02)+d*.4,A(-1.68,0,.78)+d,A(-1.69,0,.54)+d*1.5],[.012,.012,.002],5))
v,f=join(*hair);parts.append(dict(name='hair',V=v,F=f,W=one(len(v),'tail2')))
def ball(c,r,n=14,m=9): return grid([[(c[0]+r[0]*np.sin(b)*np.cos(a),c[1]+r[1]*np.sin(b)*np.sin(a),c[2]-r[2]*np.cos(b)) for a in np.linspace(0,2*np.pi,n+1)] for b in np.linspace(.01,np.pi-.01,m+1)])
nail=[];nw=[]
for s,sy in(('L',1),('R',-1)):
    for x,b,r,k in((.80,f'fc{s}',.236,5),(-1.08,f'hc{s}',.226,4)):
        for i in range(k):
            a=(i-(k-1)/2)*.48;v,f=ball((x+np.cos(a)*r*.985,sy*(.46 if x>0 else .43)+np.sin(a)*r*.945,.082),(.036,.046,.056),10,6);nail.append((v,f));nw.append(one(len(v),b))
v,f=join(*nail);parts.append(dict(name='nails',V=v,F=f,W=np.concatenate(nw)))
ex,ez=EYE;yo=skin_y(ex,ez)                                              # where the skin is at the eye
e=[ball((ex,sy*(yo-.012),ez),(.036,.030,.031),20,14) for sy in(1,-1)];lid=[]
for sy in(1,-1):
    for up in(1,-1):
        for k in(0,1): t=np.linspace(-1,1,15);lid.append(tube(np.stack([ex+t*(.046+.014*k),sy*(yo+.010-.006*k-.030*t*t),ez+up*((.021 if up>0 else .024)+.017*k)*(1-t*t*.9)+.004],1),.0100*(1-t*t*.75)+.001,8))
v,f=join(*lid);parts.append(dict(name='lids',V=v,F=f,W=one(len(v),'head'),C=np.tile([.55,0,0],(len(v),1))));v,f=join(*e);parts.append(dict(name='eyes',V=v,F=f,W=one(len(v),'head')))
tk=[];rg=[]
for sy in(1,-1):
    t=np.linspace(0,1,22);P=np.stack([2.12+1.25*t-.10*t*t,sy*(.225+.17*np.sin(t*2.4)-.06*t),2.20-.62*t+.62*t**2.3],1);r=.098*(1-t**2.2*.95)+.002;tk.append(tube(P,r,18))
    for i in(6,7,13): rg.append(tube(P[i:i+2],[r[i]*1.20,r[i+1]*1.20],18));rg+=[tube(np.stack([P[i+o]-(P[i+1]-P[i])*.02,P[i+o]+(P[i+1]-P[i])*.10]),[r[i]*1.32]*2,18) for o in(0,1)]
v,f=join(*tk);parts.append(dict(name='tusks',V=v,F=f,W=one(len(v),'head')));v,f=join(*rg);parts.append(dict(name='rings',V=v,F=f,W=one(len(v),'head')))
# saddle cloth and gilded forehead plate, shrunk on to the skin from outside
def shrink(O,D,gap,R=2.):
    P=O+D*R
    for _ in range(60): P=P-D*np.clip(F(P)-gap,-.2,.2)[:,None]*.8
    return P
sx=np.linspace(-1.12,.50,56);ss=np.linspace(-1,1,81);rows=[];uv=[]
for q in ss:
    a=np.clip(abs(q)/.74,0,1)*1.42*np.sign(q);O=np.stack([sx,sx*0,sx*0+2.0],1);D=np.tile(A(0,np.sin(a),np.cos(a)),(len(sx),1));p=shrink(O,D,.05+.08*np.clip((abs(q)-.35)/.35,0,1));h=max(0,abs(q)-.74)/.26
    e=np.maximum(0,F(p)-.03) if h else 0
    p[:,2]-=h*(.62+.05*np.cos(sx*9));p[:,1]+=np.sign(q)*(h*.05+.028*h*np.sin(sx*23+q*2));rows.append(p);uv+=[((x+1.12)/1.62,q) for x in sx]
v,f=grid(rows);w=F.weights(v,N,.12);w=smooth(v,f,w,12);parts.append(dict(name='cloth',V=v,F=f,W=w,UV=np.array(uv)))
rows=[];uv=[]
for q in np.linspace(-1,1,25):
    k=np.linspace(0,1,34);wd=.30*(1-k**1.6*.80);a=-.15+k*1.75;O=np.stack([1.66+0*k,q*wd*.75,2.56-.12*k],1);D=np.stack([np.sin(a),q*wd*.9,np.cos(a)],1);D/=np.linalg.norm(D,axis=1,keepdims=True);rows.append(shrink(O,D,.020));uv+=[(q,x) for x in k]
v,f=grid(rows);parts.append(dict(name='plate',V=v,F=f,W=one(len(v),'head'),UV=np.array(uv)))
# gilded harness: bands shrunk on to the hide, bells, tassels, anklets, crest
hb=[];hw=[];gb=[];gw=[];tb=[];tw=[]
def add(L,LW,m,w): L.append(m);LW.append(w)
def band(c,tilt,wd,gap,a0=-np.pi,a1=np.pi,n=72,bells=0,br=.045,top=9.):
    ax=A(np.cos(tilt),0,np.sin(tilt));up=A(-np.sin(tilt),0,np.cos(tilt));a=np.linspace(a0,a1,n);D=np.outer(np.cos(a),up)+np.outer(np.sin(a),A(0,1,0));R=[]
    for k,g in((-1,-.012),(-.92,.012),(-.3,.020),(.3,.020),(.92,.012),(1,-.012)): R.append(shrink(A(*c)+ax*wd*k+0*D,D,gap+g))
    v,f=grid(R);assert v[:,2].min()>1.0,'a strap has slid down a leg';w=smooth(v,f,F.weights(v,N,.10),6);add(hb,hw,(v,f),w)
    if bells:
        e=shrink(A(*c)+ax*wd*1.25+0*D,D,gap+.012);w=F.weights(e,N,.10)
        for j in range(0,n,bells):
            if e[j,2]<top: q=ball(e[j]+A(0,0,-br*.9),(br,br,br*1.15),12,8);add(gb,gw,q,np.tile(w[j],(len(q[0]),1)))
# girth behind the elbows, breast collar from the withers to the front of the chest, throat band, breeching round the haunches under the tail
band((.20,0,2.0),0,.060,.012);band((.88,0,2.30),.46,.070,.030,bells=2,br=.040,top=2.25);band((1.24,0,2.40),.10,.055,.012,bells=3,br=.030,top=2.0);band((-.90,0,1.86),1.36,.050,.024,a0=-1.95,a1=1.95,n=60,bells=3,br=.028)
for s,sy in(('L',1),('R',-1)):
    for x,b,r in((.79,f'fb{s}',.217),(-1.11,f'hb{s}',.208)):
        for z in(.43,.50): v,f=tube([(x+r*np.cos(a),sy*(.46 if x>0 else .43)+r*np.sin(a),z) for a in np.linspace(0,2*np.pi,33)],[.026]*33,8);add(hb,hw,(v,f),one(len(v),b))
        for a in np.linspace(0,2*np.pi,13)[:-1]: q=ball((x+(r+.030)*np.cos(a),sy*(.46 if x>0 else .43)+(r+.030)*np.sin(a),.395),(.026,.026,.032),8,6);add(gb,gw,q,one(len(q[0]),b))
    for x,z,l in((1.50,2.84,.58),(1.84,2.34,.46)):                          # silk tassels at temple and tusk root
        p=shrink(np.array([[x,0,z]]),np.array([[0,sy,0.]]),.03)[0];q=ball(p,(.055,.055,.055));add(gb,gw,q,one(len(q[0]),'head'));v,f=lathe([(.030,0),(.052,-.05),(.046,-.10),(.060,-.2),(.085,-l),(.02,-l)],18,p);v=v+np.stack([.006*np.sin(np.arctan2(v[:,1]-p[1],v[:,0]-p[0])*9),0*v[:,0],0*v[:,0]],1);add(tb,tw,(v,f),one(len(v),'head'))
K=np.linspace(-.02,1.52,8);O=np.stack([1.66+0*K,0*K,2.56-.07*K],1);e=shrink(O,np.stack([np.sin(K),0*K,np.cos(K)],1),.012)
for j,r in enumerate((.03,.036,.045,.062,.045,.036,.03,.025)): q=ball(e[j],(r,r,r),20,12);add(gb,gw,q,one(len(q[0]),'head'))
def flame(c,h,w,lean): 
    R=[]
    for t in np.linspace(0,1,16): ww=w*(np.sin(np.pi*min(1,t*1.15+.12))**.8*(1-t)**.35+.02)*(1+.22*np.sin(t*17));x=c[0]+lean*t*t;R.append([(x+.022*(1-t)*np.sin(a),c[1]+ww*np.cos(a),c[2]+h*t) for a in np.linspace(0,2*np.pi,13)])
    return grid(R)
for y,h,w in((0,.46,.11),(.13,.32,.075),(-.13,.32,.075),(.24,.22,.055),(-.24,.22,.055)): z=shrink(np.array([[1.64,y,2.6]]),np.array([[0,0,1.]]),0)[0][2];m=flame((1.64,y,z-.03),h,w,-.10);add(hb,hw,m,one(len(m[0]),'head'))
for nm,L,LW in(('harness',hb,hw),('bells',gb,gw),('tassels',tb,tw)): v,f=join(*L);parts.append(dict(name=nm,V=v,F=f,W=np.concatenate(LW)))
write(os.path.join(OUT,'elephant.glb'),B,parts)
if 'DRAFT' in os.environ: sys.exit()

# far-off elephant with howdah and crew: one still mesh; colour slot in g: 0 hide 1 field 2 second 3 gold 4 wood 5 ivory 6 skin
v,q=F.mesh((-2.0,-1.15,-.05),(3.0,1.15,3.4),.05);v=smooth(v,q,v,1,.3);v,q=decimate(v,q,.22);L=[(v,q,0,F.ao(v,F.normal(v,.02)))]
P={p['name']:p for p in parts}
for n,s,r in(('cloth',1,.10),('tusks',5,.25),('earL',0,.08),('earR',0,.08),('plate',3,.12)): a,b=decimate(P[n]['V'],P[n]['F'],r);L.append((a,b,s,np.ones(len(a))))
def cap(a,b,ra,rb,s): m=tube([A(*a),A(*a)*.5+A(*b)*.5,A(*b)],[ra,(ra+rb)/2,rb],6);L.append((*m,s,np.ones(len(m[0]))))
def box(x0,x1,y,z0,z1,s): m=lathe([(1,0),(1,1),(.86,1),(.86,.6)],4);k=m[0]*A(1,1,1);c=np.cos(np.pi/4);k=np.stack([(k[:,0]*c-k[:,1]*c),(k[:,0]*c+k[:,1]*c),k[:,2]],1)/c;k=np.stack([(x0+x1)/2+k[:,0]*(x1-x0)/2,k[:,1]*y,z0+k[:,2]*(z1-z0)],1);L.append((k,m[1],s,np.ones(len(k))))
box(-1.05,.2,.55,2.93,3.25,1);box(-1.1,.25,.6,3.25,3.5,3);cap((-.95,0,3.1),(-.95,0,5.1),.03,.02,3)
for r,z in((.75,4.6),(.55,4.95),(.34,5.25)): m=lathe([(r,0),(r*.96,.08),(.02,.30)],14,(-.95,0,z));L.append((*m,3,np.ones(len(m[0]))))
for x,z,h in((1.1,2.75,1),(-.25,3.2,2),(-1.35,2.75,1)):
    cap((x,0,z),(x+.04,0,z+.60),.17,.18,h);cap((x+.05,0,z+.68),(x+.06,0,z+.86),.095,.10,6);cap((x+.06,0,z+.84),(x+.06,0,z+1.14),.13,.01,3)
    for y in(1,-1): cap((x,y*.12,z+.05),(x+.25,y*.45,z-.45),.09,.06,2);cap((x+.03,y*.2,z+.52),(x+.35,y*.25,z+(.35 if h==1 else 1.05)),.06,.04,6)
cap((-.0,.30,3.2),(2.9,.36,3.9),.022,.018,4);cap((2.9,.36,3.9),(3.4,.37,4.02),.05,.004,5)
for i in range(4): cap((-.9,-.3+i*.2,3.2),(-1.9,-.35+i*.23,5.4),.02,.015,4)
V=[];Q=[];C=[];n=0
for v,q,s,ao in L: V.append(v);Q.append(tris(q)+n);n+=len(v);C.append(np.stack([ao,np.full(len(v),s/16),ao*0],1))
V=np.concatenate(V);write(os.path.join(OUT,'farelephant.glb'),[('root',None,(0,0,0))],[dict(name='body',V=V,F=np.concatenate(Q),W=np.ones((len(V),1)),C=np.concatenate(C))])
