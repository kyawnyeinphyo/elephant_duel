// Turns the state of one fighter (duel.js) into moving bodies: the beast's gait and head, the king's arms and weapon.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {v,place,toHand} from './stage.js';
import {ribbon} from './grand.js';
import {ivory} from './mats.js';
import {MOVES,STANCE} from './duel.js';
const T=a=>Object.fromEntries(a.map((z,i)=>['t'+i,[0,0,z]])),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const HEAD={
  low:{root:[0,0,-.07],neck:[0,0,-.18],head:[0,0,-.22],jaw:[0,0,-.12],...T([.45,.35,.25,.15,0,-.25,-.4,-.4]),earL:[0,-.35,0],earR:[0,.35,0]},
  mid:{root:[0,0,0],neck:[0,0,.02],head:[0,0,.02],jaw:[0,0,-.10],...T([.30,.30,.30,.15,0,-.2,-.3,-.3]),earL:[0,-.55,0],earR:[0,.55,0]},
  high:{root:[0,0,.10],neck:[0,0,.17],head:[0,0,.16],jaw:[0,0,-.30],...T([.62,.62,.52,.40,.30,.28,.32,.40]),earL:[0,-1.0,.08],earR:[0,1.0,.08]},
  open:{root:[0,0,.17],neck:[0,.10,.30],head:[.12,.16,.34],jaw:[0,0,-.55],...T([.80,.55,.35,.45,.5,.5,.4,.3]),earL:[0,-1.25,.1],earR:[0,1.25,.1]},
  kneel:{root:[0,0,-.20],neck:[0,0,-.08],head:[.05,0,-.05],jaw:[0,0,-.35],...T([.10,.10,.05,0,-.1,-.1,-.1,-.1]),earL:[0,-.10,0],earR:[0,.10,0],faL:[0,0,1.05],fbL:[0,0,-1.95],fcL:[0,0,-.3],faR:[0,0,.95],fbR:[0,0,-1.95],fcR:[0,0,-.3],haL:[0,0,.16],hbL:[0,0,-.30],hcL:[0,0,.32],haR:[0,0,.10],hbR:[0,0,-.24],hcR:[0,0,.32]},
  rear:{root:[0,0,.46],neck:[0,0,-.18],head:[0,0,.05],jaw:[0,0,-.55],...T([.62,.66,.56,.42,.32,.30,.35,.45]),faL:[0,0,.62],fbL:[0,0,-1.45],fcL:[0,0,-.55],faR:[0,0,1.0],fbR:[0,0,-1.05],fcR:[0,0,-.45],haL:[0,0,-.62],hbL:[0,0,.02],hcL:[0,0,.16],haR:[0,0,-.30],hbR:[0,0,-.30],hcR:[0,0,.12],earL:[0,-1.15,.1],earR:[0,1.15,.1]},
  brace:{faL:[0,0,.34],fbL:[0,0,-.26],fcL:[0,0,-.06],faR:[0,0,-.26],fbR:[0,0,-.10],fcR:[0,0,.34],haL:[0,0,-.38],hbL:[0,0,.06],hcL:[0,0,.30],haR:[0,0,.24],hbR:[0,0,-.22],hcR:[0,0,0]}};
const KEYS=Object.keys(HEAD),LEGS=[['ha','L',0],['fa','L',.25],['ha','R',.5],['fa','R',.75]];
export const K=1.2;                                                    // the beasts stand a fifth larger than life beside the men
// King: b = butt of the shaft, d = its direction, h = where the hands hold, tw/ln = trunk twist and lean. s = -1 left, 0 over, 1 right (his own sides)
const ARMS={
  idle:s=>({b:[-.52,s?1.06:1.20,.24],d:[1,s?.30:.56,s*.30],h:[.66,1.20],tw:-.22,ln:-.05}),
  back:s=>({b:[-1.02,s?1.10:1.44,.26+s*.10],d:[1,s?.12:.06,-s*.04],h:[.80,1.30],tw:-.55,ln:.10}),
  jab:s=>({b:[-.16,s?1.16:1.34,.16+s*.10],d:[1,s?.03:-.03,-s*.10],h:[.36,.86],tw:.12,ln:-.34}),
  lift:()=>({b:[-.10,1.32,.10],d:[-.55,1,.10],h:[.20,.72],tw:-.30,ln:.16}),
  chop:()=>({b:[-.24,1.26,.10],d:[1,-.06,0],h:[.42,.96],tw:.10,ln:-.42}),
  drag:s=>({b:[-.86,1.24,.24],d:[1,.10,-s*.05],h:[.72,1.24],tw:-.40,ln:.12}),
  guard:s=>s?({b:[.34,.62,s*.30],d:[.06,1,s*.06],h:s>0?[.46,.86]:[.86,.46],tw:-s*.42,ln:0}):({b:[.34,1.60,.78],d:[0,.16,-1],h:[.40,1.10],tw:0,ln:.06}),
  hurt:()=>({b:[-.62,.92,.40],d:[.55,1,.45],h:[.60,1.10],tw:-.50,ln:.34})};
// Many small still parts that share a material become one mesh
function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map(),out=[];g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);q.applyMatrix4(o.matrixWorld.clone().premultiply(inv));if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q);out.push(o);});
  if(out.some(o=>o.material.vertexColors))return;for(const o of out)o.removeFromParent();for(const [m,l] of by){const o=new THREE.Mesh(mergeGeometries(l),m);o.castShadow=o.receiveShadow=true;g.add(o);}}
export class Rig{
  constructor(team,id,scene){Object.assign(this,{t:team,id,scene,w:{low:0,mid:1,high:0,open:0,kneel:0,rear:0,brace:0},ph:id*.4,near:0,a:null,sw:0,cheer:0,turn:0,off:0,rearT:0,S:{},fall:null,bits:[]});for(const o of team.b.chest.children)if(!o.isBone&&!o.getObjectByProperty('isBone',true))bake(o);bake(team.gl);
    this.set(ARMS.idle(0),1);this.wp=v(0,0,0);}
  set(q,k){const A=this.a??={b:[...q.b],d:[...q.d],h:[...q.h],tw:q.tw,ln:q.ln};for(const n of['b','d','h'])for(let i=0;i<q[n].length;i++)A[n][i]+=(q[n][i]-A[n][i])*k;A.tw+=(q.tw-A.tw)*k;A.ln+=(q.ln-A.ln)*k;}
  point(bone,o=v(0,0,0)){return this.t.b[bone].localToWorld(o);}
  get king(){return this.t.k.b.head.getWorldPosition(v(0,0,0));}
  get tip(){return this.t.gl.localToWorld(v(0,3.8,0));}
  get tusk(){const n=v(3.05-1.55,2.05-2.5,0);return this.t.b.head.localToWorld(n);}
  // damped spring: heavy parts arrive late and swing past
  spr(n,to,dt,hz,z){const s=this.S[n]??={x:to,v:0},w=hz*6.283,m=dt>.017?3:1,h=dt/m;for(let i=0;i<m;i++){s.v+=((to-s.x)*w*w-2*z*w*s.v)*h;s.x+=s.v*h;}return s.x;}
  kick(n,v){(this.S[n]??={x:0,v:0}).v+=v;}
  slam(power){this.kick('surge',3.4*power);this.kick('drop',-1.3*power);this.kick('nod',-3.2*power);this.kick('jx',-1.4*power);}      // throws its weight forward
  jolt(power,up=0){this.kick('surge',-3.0*power);this.kick('nod',4.6*power);this.kick('yaw',(this.id?-1:1)*1.5*power);this.kick('roll',1.3*power);this.kick('drop',(up?1.2:-1.0)*power);this.kick('jx',2.4*power);this.kick('jy',-1.5*power);for(let i=0;i<8;i++)this.kick('tz'+i,(3+i*.8)*power);}   // takes the blow
  update(dt,f,d,time){
    const e=this.t,b=e.b,lock=d.phase==='lock'&&!d.end,end=d.end,lose=end&&end.lose===this.id,win=end&&!lose,gone=end?end.age||0:0,w=this.w;this.S??={};this.falls=[];
    let spd=f.v,tgt={low:0,mid:0,high:0,open:0,kneel:0,rear:0,brace:0};
    const names=['low','mid','high'],m=f.mt?cl(1-f.mt/STANCE):1;tgt[names[f.to]]+=m;tgt[names[f.st]]+=1-m;
    if(f.open)tgt={...tgt,low:0,mid:.25,high:0,open:1,rear:.50};if(f.kneel)tgt={...tgt,low:0,mid:0,high:0,open:0,kneel:1};
    if(lock&&!f.kneel)tgt.brace=1;if(!lock&&!end&&f.v>2&&!f.mt){tgt.mid*=.8;tgt.high+=.12;}
    if(end){spd=0;tgt={low:0,mid:1,high:0,open:0,kneel:0,rear:0,brace:0};
      if(lose){if(end.how==='spent')tgt={...tgt,mid:0,kneel:1};else if(end.how==='flee'||gone>1.3){this.turn=Math.min(1,this.turn+dt/1.5);spd=mix(1,6,this.turn);this.off+=spd*dt*(this.turn>.45?1:.35);tgt.high=.6;tgt.mid=.4;}else tgt={...tgt,mid:0,open:1};}
      else if(gone>1.3&&gone<4.8)tgt={...tgt,mid:0,rear:1};}
    if(this.rearT>0){this.rearT-=dt;tgt={...tgt,low:0,mid:.2,high:0,rear:.8,brace:0};}
    for(const k of KEYS)w[k]=k==='brace'||k==='kneel'?w[k]+((tgt[k]||0)-w[k])*(1-Math.exp(-dt*7)):Math.max(-.12,this.spr('w'+k,tgt[k]||0,dt,k==='rear'?.85:k==='open'?2.4:1.9,k==='rear'?.75:.52));
    const rear=cl(w.rear),wasRear=this.wasRear||0;if(wasRear>.42&&rear<=.42&&tgt.rear<.3)this.stomp=1;this.wasRear=rear;
    // how hard it is working: 0 still, 1 all its weight against the other
    const alive=!f.kneel&&!f.open&&!lose,work=lock&&alive?.75+.25*(f.sta/100):0,s=Math.abs(spd),run=cl((s-2.5)/3);
    this.near+=((lock||end?1:cl((9-d.gap)/4))-this.near)*(1-Math.exp(-dt*3));const n=this.near*(1-this.turn),dir=f.dir;
    // each breath draws the body back, then drives it in. The player can read the beat from the beast itself
    const p0=f.breath,draw=p0>.62?Math.sin((p0-.62)/.38*Math.PI*.5):p0<.10?1-p0/.10:0;if(lock&&alive&&(this.pb||0)>.8&&p0<.2){this.slam(.42);this.heave=1;}this.pb=p0;
    const surge=this.spr('surge',-draw*.20*work+(lock?Math.sin(time*2.1)*.05*(this.id?-1:1):0),dt,1.7,.42),drop=this.spr('drop',-.07*work-.05*run-draw*.05*work,dt,2.0,.40),nod=this.spr('nod',0,dt,2.3,.30),yaw=this.spr('yaw',lock?Math.sin(time*1.35+this.id*2.4)*.055*work+Math.sin(time*3.1)*.022*work:0,dt,1.6,.38),roll=this.spr('roll',lock?Math.sin(time*1.7+this.id)*.035*work:0,dt,1.8,.35);
    e.g.scale.setScalar(K);e.g.position.set((f.x-dir*this.off+dir*surge)*K,0,(this.id?-.21:.21)*this.near*K);e.g.rotation.y=(this.id?Math.PI-.20*n:.13*n)+this.turn*Math.PI*(this.id?1:-1)+yaw;
    // legs: the foot stays planted and is swept back under the body, then is snatched up and thrown forward
    const duty=mix(.66,.50,run),A=cl(.16+s*.075,0,.60),stride=2*1.72*Math.sin(A)/duty,dig=work*(1-cl(s/.6));let dph=spd*dt/stride;if(dig>.02)dph+=dt*.42*dig;this.ph+=dph;
    const wk=Math.max(cl(s/.5),dig*.55),amp=Math.max(A*cl(s/.5),.17*dig),fwd=spd>=-.05||dig>.5,acc={};const add=(k,x,y,z)=>{const q=acc[k]??=[0,0,0];q[0]+=x;q[1]+=y;q[2]+=z;};
    for(const k of KEYS){const W=w[k]*(k==='brace'?1-wk*.55*(1-dig*.6):1);if(Math.abs(W)>.002)for(const n in HEAD[k]){const q=HEAD[k][n];add(n,q[0]*W,q[1]*W,q[2]*W);}}
    const free=1-cl(w.kneel+rear);let bob=0,side=0;
    LEGS.forEach(([u,S,o],i)=>{const p=((this.ph+o+(run>.3?(u==='fa'?-.08*run:0):0))%1+1)%1,was=this.lp?.[i]??p;let a,up=0;if(p<duty)a=mix(1,-1,p/duty);else{const q=(p-duty)/(1-duty);a=-Math.cos(q*Math.PI);up=Math.sin(q*Math.PI);if(q>.75)up*=.8;}
      if(((fwd&&was>.72&&p<.3)||(!fwd&&was<.3&&p>.72))&&wk>.12&&free>.5){this.falls.push([u[0]+'c'+S,s,dig]);const h=.25+run*.95;this.kick('drop',-.55*h);this.kick('nod',(u==='fa'?-.75:.4)*h);this.kick('jy',-.9*h);this.kick('ride',-1.1*h);this.kick('roll',(S==='L'?-.22:.22)*h);}
      (this.lp??=[])[i]=p;const fr=u==='fa',sw=a*amp*free,kn=-up*wk*free*(fr?.62+run*.72:.42+run*.55),lift=up*wk*free*(fr?.16+run*.22:.10+run*.14);add(u+S,0,0,sw+lift);add(u[0]+'b'+S,0,0,kn);add(u[0]+'c'+S,0,0,-(sw+lift+kn)*(1-up*.75)*.88-up*(.25+run*.35)*free);bob+=up*(fr?1:-1);side+=up*(S==='L'?1:-1);});
    // off the ground the forelegs fight for a hold
    if(rear>.05)for(const [S,o] of[['L',0],['R',2.3]]){const q=Math.sin(time*7.5+o)*rear;add('fa'+S,0,0,q*.30);add('fb'+S,0,0,-.25*rear+q*.38);add('fc'+S,0,0,-q*.25);}
    if(this.stomp){this.stomp=0;this.falls.push(['fcL',7,0,1],['fcR',7,0,1]);this.kick('drop',-2.4);this.kick('nod',-3);this.kick('jy',-3);this.kick('ride',-3);}
    // the trunk of the body: shoulders and hips counter each other, brakes dip the nose, muscles shiver under load
    const ax=dt?cl((spd-(this.os??spd))/dt,-9,9):0;this.os=spd;const br=Math.sin(f.breath*6.283-1.57),shiver=work*(Math.sin(time*41)*.004+Math.sin(time*57+1)*.003),rage=lock?work:run*.7;
    const pr=this.spr('pr',ax*.014-run*.025+bob*.016*wk+work*.035-draw*.05*work,dt,1.9,.42);
    add('root',side*.030*wk+roll,0,pr+shiver);add('hips',side*.028*wk,-side*.030*wk,0);add('chest',-side*.045*wk-roll*.4,side*.045*wk,-bob*.022*wk+work*.02*br);
    // head: tosses and wrenches sideways against the other's tusks
    const wr=lock&&alive?Math.sin(time*2.7+this.id*1.9)*.10+Math.sin(time*5.9+this.id)*.045:0,toss=Math.max(0,Math.sin(time*1.25+this.id*2.6))**5*rage;
    const bow=this.spr('bow',this.bow||0,dt,.7,.9);if(bow>.01){add('neck',0,0,-bow*.45);add('head',0,0,-bow*.55);for(let j=0;j<8;j++)add('t'+j,0,0,bow*(j<5?.20:.55));}   // bends its head to a man on foot
    add('neck',wr*.35,wr*.5,-bob*.040*wk+nod*.42+draw*.10*work-pr*.4);add('head',wr*1.1+toss*Math.sin(time*13)*.14,wr*.7,nod*.62+toss*.12-br*.02+draw*.08*work-pr*.3);add('jaw',0,0,-Math.max(0,br)*.12*(this.gape?0:1)-(this.gape||0)-rage*.14-Math.max(0,nod)*.6);
    // ears: thrown wide in anger, slapping with the stride; they also give away a change of head height
    const tell=f.mt?Math.sin(time*30)*.30:0,eb=-.55*rage+Math.sin(time*(3+rage*5)+this.id*2)*(.10+.20*rage)+bob*.16*run;
    const tz=j=>(acc['t'+j]?.[2]||0),lash=lock?work:run*.6;for(let j=0;j<8;j++){const q=acc['t'+j]??=[0,0,0],k=(j+1)/8;const goal=q[2]-(this.calm||0)*HEAD.mid['t'+j][2]*(j<5?1.5:.4)+Math.sin(time*1.9-j*.55+this.id*2)*.05*(1+lash)-ax*.022*k+bob*.05*run*k+tell*.3*k+toss*(j<4?.22:-.35),gy=Math.sin(time*2.3-j*.6+this.id)*(.05+.13*lash)*k+wr*.8*k;q[2]=this.spr('tz'+j,goal,dt,3.2-j*.20,.30);q[1]=this.spr('ty'+j,gy,dt,2.8-j*.18,.28);}
    const eL=acc.earL??=[0,0,0],eR=acc.earR??=[0,0,0];eL[1]=this.spr('eL',eL[1]+eb+tell,dt,3.1,.24);eR[1]=this.spr('eR',eR[1]-eb-tell,dt,2.9,.24);eL[0]+=side*.10*wk;eR[0]+=side*.10*wk;
    add('tail',this.spr('tx',Math.sin(time*2.4+this.id)*(.25+.3*rage)+side*.3*wk,dt,1.6,.2),0,-.55-run*.75-work*.25-Math.max(0,w.open)*.5);add('tail2',0,0,-.1+this.spr('t2',-run*.4,dt,2.2,.2));
    for(const k in b){const a=acc[k];if(a)b[k].rotation.set(a[0],a[1],a[2]);else b[k].rotation.set(0,0,0);}
    e.fit();if(this.tk){this.reach(this.tk);}b.root.position.y+=cl(drop,-.16,.10)*(free>.5?1:.3)+(run>.2?.05*run*(1-Math.abs(side)*.5):0);
    // loose flesh, cloth, howdah and umbrellas follow a moment later
    const jx=this.spr('jx',-ax*.010-spd*.006,dt,2.6,.16),jy=this.spr('jy',0,dt,3.4,.14),jz=this.spr('jz',-(side*.05*wk+roll*.8),dt,2.3,.18);e.J.value.set(cl(jx,-.13,.13),cl(jy*.6,-.09,.09),cl(jz,-.12,.12));
    const hz=this.spr('hz',(acc.root?.[2]||0)*-.25-ax*.008,dt,1.7,.16)+jy*.12,hx=this.spr('hx',-side*.05*wk-roll*.5,dt,1.5,.16);e.swing.forEach((o,i)=>{const B=o.userData.r??=o.rotation.clone(),g=i?1.5+(i%3)*.25:.45;o.rotation.set(B.x+hx*g,B.y,B.z+hz*g);});
    // riders keep their balance against the back below them, and are thrown about by it
    const pitch=(acc.root?.[2]||0),np=pitch+(acc.neck?.[2]||0);this.ride=this.spr('ride',0,dt,2.7,.26);const rd=cl(this.ride,-.3,.3);if(!this.fall){e.k.g.rotation.z=-np*.78;e.k.g.rotation.x=-side*.05*wk;}e.f.g.rotation.z=-pitch*.8+rd*.5;e.f.g.rotation.x=hx;e.d.g.rotation.z=-.10-pitch*.8+rd*.6;e.f.b.spine.rotation.z=rd*.9;e.d.b.spine.rotation.z=-.25+rd;
    this.arms(dt,f,win,lose,time);
    this.cheer=Math.max(0,this.cheer-dt);const wv=.10+this.cheer*.35;e.a1.rotation.z+=Math.cos(time*6+this.id)*wv*dt;e.a2.rotation.z-=Math.cos(time*6+this.id)*wv*dt;
    e.mat.tusks.u.uC.value=1-cl(f.tusk/100);
    for(const B of this.bits){if(B.o.position.y>.08||B.v.y>0){B.v.y-=9.8*dt;B.o.position.addScaledVector(B.v,dt);B.o.rotation.x+=B.s*dt;B.o.rotation.z+=B.s*.6*dt;if(B.o.position.y<.08){B.o.position.y=.08;if(B.v.y<-1.5){B.v.y*=-.25;B.v.x*=.4;B.v.z*=.4;B.s*=.4;}else B.v.set(0,0,0);}}}}
  // bends the trunk until the inside of its tip is at tk.to (a place in the world), staying near the shape tk.base; tk.k 0..1 how much
  reach({to,base,k}){if(!(k>0))return;const b=this.t.b,J=[0,1,2,3,4,5,6,7].map(j=>b['t'+j]),goal=b.head.worldToLocal(to.clone()),z=base.slice(),y=J.map(()=>0),W=[.8,1,1,1,.8,.25,.10,.06],tip=v(-.15,-.08,0),Z=v(0,0,1),Yv=v(0,1,0),q=new THREE.Quaternion(),e=new THREE.Euler();
    for(let n=0;n<14;n++){const p=v(0,0,0),pos=[],az=[],ay=[];q.identity();J.forEach((o,j)=>{p.add(o.position.clone().applyQuaternion(q));pos.push(p.clone());ay.push(Yv.clone().applyQuaternion(q));q.multiply(new THREE.Quaternion().setFromEuler(e.set(0,y[j],z[j])));az.push(Z.clone().applyQuaternion(q));});const end=p.add(tip.clone().applyQuaternion(q)),err=goal.clone().sub(end);this.miss=err.length()*1.2;if(this.miss<.005)break;if(err.length()>.35)err.setLength(.35);
      const C=[];J.forEach((_,j)=>{const r=end.clone().sub(pos[j]);C.push([az[j].cross(r),W[j],z,j],[ay[j].cross(r),j<5?.35:0,y,j]);});let a=.004,d=.004,f=.004,h=0,c=0,g=0;for(const [u,w] of C){a+=w*u.x*u.x;d+=w*u.y*u.y;f+=w*u.z*u.z;h+=w*u.x*u.y;c+=w*u.x*u.z;g+=w*u.y*u.z;}
      const m=new THREE.Matrix3().set(a,h,c,h,d,g,c,g,f).invert(),s=err.applyMatrix3(m);for(const [u,w,A,j] of C)A[j]=cl(A[j]+w*u.dot(s),A===z?-1.35:-.45,A===z?1.1:.45);}
    J.forEach((o,j)=>{o.rotation.set(o.rotation.x*(1-k),mix(o.rotation.y,y[j]+(o.rotation.y)*.15,k),mix(o.rotation.z,z[j],k));});}
  arms(dt,f,win,lose,time){
    const k=this.t.k,L=l=>this.id?[0,2,1][l]:l,side=l=>[0,-1,1][L(l)],a=f.act;let q,sp=7;this.sw=Math.max(0,this.sw-dt);
    if(this.fall){const F=this.fall;F.t+=dt;if(!F.done){F.v.y-=9.8*dt;k.g.position.addScaledVector(F.v,dt);F.a=Math.min(1,F.a+dt*1.3);k.g.quaternion.slerpQuaternions(F.q0,F.q1,F.a);if(k.g.position.y<.16){k.g.position.y=.16;F.done=true;F.land?.();}}this.set(ARMS.hurt(),1-Math.exp(-dt*6));}
    if(a){const D=MOVES[a.k].dur,late=a.t>D-.10,s=side(a.lane);this.last=[a.k,s];if(a.k==='cut'){q=late?ARMS.chop():ARMS.lift();}else if(a.k==='hook')q=late?ARMS.jab(s):ARMS.back(s);else q=late?ARMS.jab(s):ARMS.back(s);sp=late?34:11;if(late)this.sw=.16;}
    else if(this.sw>0&&this.last){const [n,s]=this.last;q=n==='cut'?ARMS.chop():n==='hook'?ARMS.drag(s):ARMS.jab(s);sp=n==='hook'?12:30;}
    else if(f.stag>0||f.open>.1||f.kneel>0&&f.rec>0){q=ARMS.hurt();sp=14;}
    else if(f.guard){q=ARMS.guard(side(f.lane));sp=20;}
    else q=ARMS.idle(side(f.lane));
    if(win){q=ARMS.idle(0);q.d=[.25,1,.05];q.b=[-.05,1.10+Math.sin(time*5)*.05,.36];q.h=[.35,.75];sp=5;}if(lose&&!this.fall)q=ARMS.hurt();
    this.set(q,1-Math.exp(-dt*sp));const A=this.a,rd=cl(this.ride||0,-.3,.3),at=place(this.t.gl,v(...A.b).add(v(0,rd*.15,0)),v(...A.d).add(v(0,rd*.25,0))),tw=A.tw,ln=A.ln+rd*.8;
    k.rot('spine',0,tw*.5,ln*.55-.05);k.rot('chest',0,tw*.5,ln*.45-.04);k.rot('head',0,-tw*.9,-ln*.6+.05);toHand(k,'R',at(A.h[0]));toHand(k,'L',at(A.h[1]));}
  dropKing(push,land){const k=this.t.k,p=k.g;this.scene.attach(p);const q0=p.quaternion.clone(),side=push.clone().normalize(),ax=v(0,1,0).cross(side).normalize();this.fall={t:0,a:0,v:v(push.x*2.2,2.0,2.6),q0,q1:new THREE.Quaternion().setFromAxisAngle(ax,1.75).multiply(q0),land};}
  snap(){                                                               // the tusk on the camera side breaks off
    const e=this.t,sg=this.id?-1:1,src=e.m.tusks.geometry,p=src.attributes.position,ix=src.index,keep=[],c=v(0,0,0);e.mat.tusks.u.uB.value=sg;const N=ix.count;for(let i=0;i<N;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(t.every(j=>p.getX(j)>2.68&&p.getZ(j)*sg>0))keep.push(...t);}
    const P=[],n=src.attributes.normal,Nn=[];for(const j of keep){P.push(p.getX(j),p.getY(j),p.getZ(j));Nn.push(n.getX(j),n.getY(j),n.getZ(j));}for(let i=0;i<P.length;i+=3)c.add(v(P[i],P[i+1],P[i+2]));c.multiplyScalar(3/P.length);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.translate(-c.x,-c.y,-c.z);
    const m=ivory();m.color.set('#d9c8a2');m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=>'bit';const o=new THREE.Mesh(g,m);o.castShadow=true;o.frustumCulled=false;const h=e.b.head;h.updateWorldMatrix(true,false);o.position.copy(h.localToWorld(c.clone().sub(v(1.55,2.5,0))));h.getWorldQuaternion(o.quaternion);o.scale.setScalar(K);this.scene.add(o);this.bits.push({o,v:v((this.id?1:-1)*.8,4.2,2.4),s:7,t:0});}}
