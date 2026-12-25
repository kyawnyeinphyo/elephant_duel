"""Shape kit: smooth-blended distance fields -> mesh, skin weights, and a small GLB writer whose bones carry no rest rotation.
Working space: metres, x forward, y left, z up. GLB: x forward, y up, z right."""
import numpy as np, json, struct
A=lambda *a:np.array(a,float)
class Field:
    def __init__(s): s.p=[]                                         # (distance fn, blend, bone)
    def cone(s,a,b,ra,rb,bone,k=.12,sq=(1,1,1)):                      # capsule whose radius runs from ra to rb; sq squashes the cross-section
        a,b,sq=A(*a),A(*b),A(*sq)
        def f(P):
            d=b-a;t=np.clip((P-a)@d/max(d@d,1e-9),0,1);r=ra+(rb-ra)*t;q=(P-(a+t[:,None]*d))/sq;return (np.linalg.norm(q,axis=1)-r)*sq.min()
        s.p.append((f,k,bone));return s
    def ball(s,c,r,bone,k=.12): c=A(*c);r=A(*r) if hasattr(r,'__len__') else A(r,r,r);f=lambda P:(np.linalg.norm((P-c)/r,axis=1)-1)*r.min();s.p.append((f,k,bone));return s
    # shape only (bone None): a round limb along a smooth curve, no swelling at the joints. pts: [(x,y,z,r)]; sq as in cone
    def limb(s,pts,k=.12,sq=(1,1,1),n=11):
        p=A(*pts);sq=A(*sq);e=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]);C=[p[0]]
        for i in range(1,len(e)-2):
            for t in np.arange(1,n+1)/n: a,b,c,d=e[i-1:i+3];C.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        C=np.array(C);C[:,:3]/=sq
        lo=(C[:,:3]-C[:,3:]).min(0);hi=(C[:,:3]+C[:,3:]).max(0)
        def near(Q):
            o=np.full(len(Q),9.)
            for a,b in zip(C[:-1],C[1:]): d=b[:3]-a[:3];t=np.clip((Q-a[:3])@d/(d@d),0,1);o=np.minimum(o,np.linalg.norm(Q-(a[:3]+t[:,None]*d),axis=1)-(a[3]+(b[3]-a[3])*t))
            return o
        def f(P):                                                     # far from the limb the distance to its box will do
            Q=P/sq;o=np.linalg.norm(np.maximum(0,np.maximum(lo-Q,Q-hi)),axis=1);m=o<.4
            if m.any(): o[m]=near(Q[m])
            return o*sq.min()
        s.p.append((f,k,None));return s
    # shape only: a body given by its outline. rows: (x, top z, bottom z, half width); caps: how far it bulges past each end
    def loft(s,rows,caps,k=.12,roof=.14):
        R=A(*rows);X=R[:,0];xs=np.linspace(X[0],X[-1],160);T=[np.interp(xs,X,R[:,j]) for j in(1,2,3)];g=np.exp(-(np.arange(-14,15)/7.)**2);g/=g.sum();T=[np.convolve(np.pad(t,14,mode='reflect',reflect_type='odd'),g,'valid') for t in T]
        def f(P):
            x=np.clip(P[:,0],X[0],X[-1]);t,b,w=(np.interp(x,xs,q) for q in T);c=(t+b)/2;h=(t-b)/2;u=(P[:,2]-c)/h;w=w*(1-roof*np.clip(u,0,1.2)**1.5)
            e=np.where(P[:,0]<X[0],(X[0]-P[:,0])/caps[0],np.where(P[:,0]>X[-1],(P[:,0]-X[-1])/caps[1],0));return (np.sqrt((P[:,1]/w)**2+u*u+e*e)-1)*np.minimum(w,h)
        s.p.append((f,k,None));return s
    def guide(s,f): n=len(s.p);f(s);s.p[n:]=[(q,None,b) for q,_,b in s.p[n:]];return s   # weights only: tells which bone holds what, adds no shape
    def both(s,fn):                                                  # call fn(side) for left and right
        for y in(1,-1): fn(y)
        return s
    def __call__(s,P,groove=None):
        d=None
        for f,k,_ in s.p:
            if k is None: continue
            e=f(P)
            if d is None: d=e;continue
            h=np.clip(.5+.5*(d-e)/abs(k),0,1);d=d*(1-h)+e*h-abs(k)*h*(1-h)
        return d
    def mesh(s,lo,hi,h):
        import openvdb as vdb
        lo,hi=A(*lo),A(*hi);n=np.ceil((hi-lo)/h).astype(int);ax=[lo[i]+h*np.arange(n[i]) for i in range(3)];out=np.empty(n,np.float32);Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij');yz=np.stack([Y.ravel(),Z.ravel()],1)
        for i,x in enumerate(ax[0]): out[i]=s(np.column_stack([np.full(len(yz),x),yz])).reshape(n[1],n[2])
        g=vdb.FloatGrid(1.);g.copyFromArray(np.clip(out,-4*h,4*h));V,Q=g.convertToQuads(isovalue=0);V=V*h+lo;Q=Q.astype(int);k=Q[::97];n=np.cross(V[k[:,1]]-V[k[:,0]],V[k[:,2]]-V[k[:,0]]);return V,(Q if (n*s.normal(V[k[:,0]])).sum()>0 else Q[:,::-1])  # outside faces out
    def normal(s,P,e=.004): N=np.stack([s(P+A(*(e*np.eye(3)[i])))-s(P-A(*(e*np.eye(3)[i]))) for i in range(3)],1);return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    def ao(s,P,N,steps=(.05,.12,.25,.5)): return np.clip(1-sum(np.clip(d-s(P+N*d),0,None)/d*w for d,w in zip(steps,(.28,.28,.26,.24))),0,1)
    def weights(s,P,names,soft=.06):
        W=np.zeros((len(P),len(names)))
        B=[(f,b) for f,_,b in s.p if b];D=np.stack([f(P) for f,_ in B],1);D-=D.min(1,keepdims=True)
        for j,(_,b) in enumerate(B): W[:,names.index(b)]=np.maximum(W[:,names.index(b)],np.exp(-D[:,j]/soft))
        return W/W.sum(1,keepdims=True)
def smooth(V,F,X,n=4,lam=.5):                                          # average X over mesh neighbours
    e=np.concatenate([F[:,[i,(i+1)%F.shape[1]]] for i in range(F.shape[1])]);e=np.concatenate([e,e[:,::-1]]);c=np.bincount(e[:,0],minlength=len(V))
    c=np.maximum(c,1)
    for _ in range(n): X=X*(1-lam)+lam*np.stack([np.bincount(e[:,0],X[e[:,1],j],len(V))/c for j in range(X.shape[1])],1)
    return X
def tris(Q): return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]) if Q.shape[1]==4 else Q
def normals(V,F): T=tris(F);n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.stack([sum(np.bincount(T[:,i],n[:,j],len(V)) for i in range(3)) for j in range(3)],1);return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def grid(P):                                                           # rows x cols x 3 points -> verts, quads
    P=np.asarray(P,float);r,c=P.shape[:2];i=np.arange(r*c).reshape(r,c);return P.reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def tube(pts,rad,n=14):
    pts=np.asarray(pts,float);R=[];u=A(0,1,0)
    for i,p in enumerate(pts):
        t=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];t/=np.linalg.norm(t);a=u-t*(u@t);a=a if a@a>1e-6 else A(1,0,0);a/=np.linalg.norm(a);b=np.cross(t,a);R.append([p+rad[i]*(a*np.cos(k)+b*np.sin(k)) for k in np.linspace(0,2*np.pi,n+1)])
    return grid(R)
def lathe(prof,n=28,c=(0,0,0)): a=np.linspace(0,2*np.pi,n+1);V,F=grid([[(c[0]+r*np.cos(t),c[1]+r*np.sin(t),c[2]+z) for t in a] for r,z in prof]);return V,F
def join(*m):
    V=[];F=[];n=0
    for v,f in m: V.append(v);F.append(f+n);n+=len(v)
    return np.concatenate(V),np.concatenate(F)
G=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1)
def write(path,bones,parts):
    """bones: [(name,parent,xyz)]; parts: dicts with name,V,F and W (verts x bones), optional N,C(rgb 0..1),UV."""
    B=bytearray();views=[];acc=[]
    def put(a,ct,ty,tgt=None,mm=False):
        while len(B)%4: B.append(0)
        views.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,**({'target':tgt} if tgt else {})));B.extend(a.tobytes());acc.append(dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=ty,**(dict(min=a.min(0).tolist(),max=a.max(0).tolist()) if mm else {}),**({'normalized':True} if ct in(5121,5123) and ty=='VEC4' and tgt==34963 else {})));return len(acc)-1
    names=[b[0] for b in bones];pos={b[0]:G(A(*b[2])) for b in bones};nodes=[dict(name=n,translation=(pos[n]-(pos[p] if p else 0)).tolist()) for n,p,_ in bones]
    for i,(n,p,_) in enumerate(bones):
        if p: nodes[names.index(p)].setdefault('children',[]).append(i)
    ib=np.tile(np.eye(4,dtype=np.float32),(len(bones),1,1))
    for i,n in enumerate(names): ib[i,3,:3]=-pos[n]
    ibm=put(ib.reshape(-1,16),5126,'MAT4');meshes=[];roots=[i for i,b in enumerate(bones) if not b[1]]
    for q in parts:
        V,F,W=q['V'],q['F'],q['W'];N=q.get('N');N=normals(V,F) if N is None else N;T=tris(F);W=np.pad(W,((0,0),(0,max(0,4-W.shape[1]))));o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True)
        at=dict(POSITION=put(G(V).astype(np.float32),5126,'VEC3',34962,True),NORMAL=put(G(N).astype(np.float32),5126,'VEC3',34962),JOINTS_0=put(np.minimum(o,len(bones)-1).astype(np.uint8),5121,'VEC4',34962),WEIGHTS_0=put(w.astype(np.float32),5126,'VEC4',34962))
        if 'C' in q: at['COLOR_0']=put(np.asarray(q['C'],np.float32),5126,'VEC3',34962)
        if 'UV' in q: at['TEXCOORD_0']=put(np.asarray(q['UV'],np.float32),5126,'VEC2',34962)
        meshes.append(dict(name=q['name'],primitives=[dict(attributes=at,indices=put(T.reshape(-1).astype(np.uint32),5125,'SCALAR',34963))]));nodes.append(dict(name='m_'+q['name'],mesh=len(meshes)-1,skin=0));roots.append(len(nodes)-1)
    J=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=roots)],nodes=nodes,meshes=meshes,skins=[dict(joints=list(range(len(bones))),inverseBindMatrices=ibm)],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(B))])
    j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);B+=b'\0'*(-len(B)%4)
    open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+bytes(B));print(path,sum(len(tris(q['F'])) for q in parts),'tris',len(B)//1024,'KB')

def decimate(V,F,ratio):
    import bpy
    me=bpy.data.meshes.new('d');me.from_pydata([tuple(v) for v in V],[],[tuple(int(i) for i in f) for f in F]);o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    q=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();q.calc_loop_triangles();v=np.array([a.co[:] for a in q.vertices]);f=np.array([a.vertices[:] for a in q.loop_triangles]);bpy.data.objects.remove(o);return v,f
