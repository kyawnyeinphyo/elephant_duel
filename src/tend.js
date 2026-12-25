// The keeper's four tasks, moment by moment: hands that touch what they work on, a trunk that takes the cane and eats it, water that wets the hide.
// Asian elephants wrap the trunk round their food; keepers scrub with half a coconut shell (sources in docs/02-mechanics.md).
import * as THREE from 'three';
import {v} from './stage.js';
import {plain} from './mats.js';
const P=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ez=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x);},hump=(t,a,b,c,d)=>ez(t,a,b)*(1-ez(t,c,d));
// ---- a man whose joints follow their goals like weights on springs, never jumping
export class Body{
  constructor(m){this.m=m;this.s={};this.fresh=true;}
  to(n,x,dt,w=9){const s=this.s[n]??={x,v:0};if(this.fresh){s.x=x;s.v=0;return x;}const h=dt/2;for(let i=0;i<2;i++){s.v+=((x-s.x)*w*w-2*w*s.v)*h;s.x+=s.v*h;}return s.x;}
  vec(n,p,dt,w){return v(this.to(n+'x',p.x,dt,w),this.to(n+'y',p.y,dt,w),this.to(n+'z',p.z,dt,w));}
  // o: at [x,z,facing,height], drop, lean, twist, look and hands L, R as places in the world (free:true = already smooth, follow exactly)
  pose(dt,o){const m=this.m,g=m.g,[x,z,ry,y=0]=o.at;g.position.set(x,y,z);g.rotation.set(0,ry,0);g.updateMatrixWorld(true);
    const drop=this.to('drop',o.drop||0,dt,11),lean=this.to('lean',o.lean||0,dt,11),tw=this.to('tw',o.twist||0,dt,11),sh=this.to('sh',o.shift||0,dt,5);
    m.b.hips.position.set(m.rest.hips.x-lean*.10,m.rest.hips.y-.02-drop,sh);m.rot('hips',0,tw*.15,-lean*.35);m.rot('spine',0,tw*.40,-lean*.35);m.rot('chest',0,tw*.45,-lean*.30);
    if(o.look){const d=g.worldToLocal(o.look.clone()).sub(m.gp('head'));m.rot('head',0,this.to('hy',cl(Math.atan2(-d.z,d.x)-tw,-1.0,1.0),dt,7),this.to('hz',cl(Math.atan2(d.y,Math.hypot(d.x,d.z))+lean,-.6,.8),dt,7));}
    const f=o.feet||[[.12,-.14],[-.09,.14]];m.foot('L',v(f[0][0],.085+(f[0][2]||0),f[0][1]));m.foot('R',v(f[1][0],.085+(f[1][2]||0),f[1][1]));
    for(const s of['L','R']){const h=o[s];if(!h)continue;const p=g.worldToLocal(h.p.clone()),q=h.free&&!this.fresh?this.vec(s,p,dt,40):this.vec(s,p,dt,h.w||11);this.hold(s,q,h.pole);this[s]=q;}
    this.fresh=false;}
  // the palm, not the wrist, goes to p
  hold(s,p,pole){const m=this.m,h=p.clone();for(let i=0;i<3;i++){m.hand(s,h,pole);h.add(p).sub(m.gp('grip'+s));}m.hand(s,h,pole);}
  palm(s){return this.m.g.localToWorld(this.m.gp('grip'+s));}}
// ---- the outer side of the shoulder, measured on the model: z for x across and y down, in the elephant's own measure
const X=[.45,.6,.75,.9,1.05],Y=[1.74,1.5,1.26,1.02],Z=[[.73,.76,.74,.73,.67],[.71,.75,.74,.70,.60],[.66,.73,.73,.66,.50],[.58,.69,.71,.63,.45]];
const side=(x,y)=>{const a=cl((x-X[0])/.15,0,3.999),b=cl((Y[0]-y)/.24,0,2.999),i=a|0,j=b|0,u=a-i,w=b-j;return mix(mix(Z[j][i],Z[j][i+1],u),mix(Z[j+1][i],Z[j+1][i+1],u),w);};
// shapes of the trunk, base to tip; + lifts forward, - curls under. rig.js bends them until the inside of the tip touches its goal
const TRUNK={sniff:[.50,.36,.24,.14,.06,.02,.16,.24],wrap:[.62,.44,.30,.18,-.02,-.45,-.95,-1.05],carry:[.60,.50,.20,-.35,-.70,-.80,-.95,-1.0],eat:[.50,.42,-.02,-.80,-1.05,-.95,-.62,-.55],arm:[.34,.26,.14,.10,.04,-.30,-.62,-.60]};
const shape=(a,b,k)=>TRUNK[a].map((x,i)=>mix(x,TRUNK[b][i],k));
export function tending({g,A,K,rig:now,cue,R}){                              // now(): the elephant's rig, made anew for every scene
  const rig={set tk(x){now().tk=x;},set gape(x){now().gape=x;},set bow(x){now().bow=x;}};
  const b=A.b,man=new Body(K),M=(geo,m)=>{const q=new THREE.Mesh(geo,m);q.castShadow=q.receiveShadow=true;q.visible=false;g.add(q);return q;},wd=(bone,x,y,z)=>b[bone].localToWorld(v(x,y,z)),shoulder=(x,y,off=0)=>wd('chest',x-.35,y-1.9,side(x,y)+off);
  // sugar cane, cut to an arm's length, jointed
  const pts=[];for(let i=0;i<=5;i++){const y=-.62+i*.248;if(i)pts.push([.0225,y-.02]);pts.push([.029,y-.004],[.029,y+.004]);if(i<5)pts.push([.0225,y+.02]);}pts.unshift([0,-.626]);pts.push([0,.626]);
  const caneG=new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(...a)),10),green=plain('#7d8136',.45),canes=[0,1].map(()=>({o:M(caneG,green),on:null}));
  const wood=plain('#4a2f1a',.85),stump=M(new THREE.CylinderGeometry(.29,.31,.10,18),wood),bench=new THREE.Group();g.add(bench);const put=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;bench.add(q);};
  put(new THREE.BoxGeometry(1.0,.05,.34),wood,0,.40,0);for(const x of[-.4,.4])for(const z of[-.12,.12])put(new THREE.CylinderGeometry(.025,.03,.40,7),wood,x,.20,z,z*.6,0,-x*.2);for(let i=0;i<11;i++)put(caneG,green,(R()-.5)*.10,.455+.047*(i>4)+.045*(i>8),(i>8?i-9.5:i>4?i-6.5:i-2)*.055,0,(R()-.5)*.10,P/2);bench.scale.y=1.16;bench.position.set(4.42,0,1.60);bench.rotation.y=.10;
  // washing: a tub, a dipper, half a coconut shell, drops, a wet patch on the ground
  const clay=plain('#6b3a22',.7),lathe=a=>new THREE.LatheGeometry(a.map(q=>new THREE.Vector2(...q)),24),tub=M(lathe([[0,.02],[.26,0],[.36,.20],[.38,.40],[.41,.42],[.41,.45],[.36,.44],[.33,.20],[0,.10]]),clay),wet=new THREE.MeshStandardMaterial({color:'#20303a',roughness:.06,metalness:.2}),pool=M(new THREE.CircleGeometry(.355,28).rotateX(-P/2),wet);
  const nut=plain('#3a2413',.9);nut.side=THREE.DoubleSide;const shell=M(new THREE.SphereGeometry(.075,16,8,0,P*2,0,P/2),nut),dip=M(new THREE.SphereGeometry(.105,18,9,0,P*2,P/2,P/2),nut);
  const N=300,drop=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color:'#b9cfdd',roughness:.08,emissive:'#5d4a3a',emissiveIntensity:.22,transparent:true,opacity:.5}),N),D=Array.from({length:N},()=>({t:0})),o3=new THREE.Object3D();drop.frustumCulled=false;g.add(drop);let dn=0;
  const mud=M(new THREE.CircleGeometry(1,40).rotateX(-P/2),new THREE.MeshStandardMaterial({color:'#160d07',roughness:.18,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));mud.castShadow=false;mud.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position.xz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace('#include <map_fragment>','float an=atan(vQ.y,vQ.x),rr=length(vQ)*(1.+.12*sin(an*3.+1.)+.07*sin(an*7.));diffuseColor.a*=smoothstep(1.,.62,rr);');};
  const spill=(p,q,s)=>{const d=D[dn=(dn+1)%N];Object.assign(d,{p:p.clone(),v:q,t:2.4,s,run:0});};
  // cord wound round the tusk between its two rings
  const cord=plain('#b59a6a',.9),RING=v(.978,-.457,.321),RING2=v(1.333,-.473,.352),ax=RING2.clone().sub(RING).normalize(),u1=v(0,1,0).addScaledVector(ax,-ax.y).normalize(),u2=ax.clone().cross(u1),coil=[];for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.TorusGeometry(.086-.002*i,.013,7,26),cord);c.quaternion.setFromUnitVectors(v(0,0,1),ax);c.position.copy(RING).addScaledVector(ax,.115+i*.027).addScaledVector(u2,Math.sign(u2.z)*.007);c.castShadow=true;c.visible=false;b.head.add(c);coil.push(c);}const line=M(new THREE.CylinderGeometry(.007,.007,1,6),cord);
  const round=(a,r,l)=>b.head.localToWorld(RING.clone().addScaledVector(ax,l).addScaledVector(u1,Math.cos(a)*r).addScaledVector(u2,Math.sin(a)*r));
  let act='rest',t=0,h=9,bad=9,queue=0,done=0,turns=0,wetness=0,auto=0,C=0,fired={};const once=(k,f)=>{if(!fired[k]){fired[k]=1;f();}};
  const between=(o,p,q)=>{const d=q.clone().sub(p),l=d.length();o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());o.scale.set(1,l,1);},trunk=(to,base,k)=>{rig.tk={to,base,k};};
  const LEN={wash:2.0,feed:2.05,meal:2.05,ring:1.6,song:1.9};
  const start=()=>{h=0;fired={};if(act==='feed'||act==='meal'){C=1-C;}};
  const ACT={
    // --- one cane after another: he offers it across the trunk; the tip wraps round it, lifts, puts it in crosswise; he takes the next from the bench
    feed(dt){const busy=h<LEN.feed,q=busy?h:9,off=v(3.84,1.27+Math.sin(t*1.7)*.012,.36),shake=bad<.8?Math.sin(t*38)*.014*(1-bad/.8):0;off.x+=shake;
      const mouth=wd('jaw',.22,-.27,0),take=wd('t7',-.15,-.08,0),own=canes[C],next=canes[1-C];
      // the cane being given: hand, then trunk, then mouth
      if(busy){if(q<.42){own.o.position.copy(off);own.o.rotation.set(P/2,0,0);own.o.scale.y=1;own.o.visible=true;}
        else{const m=ez(q,1.28,1.52),c=take.clone().lerp(mouth,m);c.z+=.33*(1-ez(q,.45,1.15))+0;own.o.position.copy(c);own.o.quaternion.copy(b.head.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P/2+Math.sin(q*3)*.10*(1-m),0,0)));}
        if(q>1.30)once('bite',()=>{own.on=0;cue(act);});}
      // the one after it: on the bench until his hand is there
      const nx=busy?q>1.16:true,hand=busy?ez(q,1.16,1.86):1,bx=v(4.28,.70,1.50),lift=v(3.74,.92,1.34);
      const nc=hand<1?bx.clone().multiplyScalar((1-hand)**2).addScaledVector(lift,2*hand*(1-hand)).addScaledVector(off,hand*hand):off.clone(),yaw=(1-hand)*P/2;
      const show=next;if(!busy||nx){show.on=null;show.o.visible=true;show.o.scale.y=1;show.o.position.copy(nc);show.o.rotation.set(P/2,0,yaw);show.o.quaternion.setFromUnitVectors(v(0,1,0),v(Math.sin(yaw),0,Math.cos(yaw)));}
      // both hands on the cane; the right lets go as the trunk takes it and strokes the trunk, the left goes for the next
      const dirv=v(Math.sin(yaw),0,Math.cos(yaw)),holdL=nc.clone().addScaledVector(dirv,.44),holdR=nc.clone().addScaledVector(dirv,.14);let L=busy&&q<.42?off.clone().add(v(0,0,.44)):holdL,Rr=busy&&q<.50?off.clone().add(v(0,0,.14)):holdR,bend=0;
      if(busy&&q>=.42){const go=ez(q,.46,1.16);bend=hump(q,.38,.90,1.30,1.85);if(q<1.16){L=off.clone().add(v(.05,-.05,.44)).lerp(bx.clone().add(v(-.02,.02,0)),go);}else L=nc.clone().addScaledVector(dirv,mix(0,.44,hand));if(q<1.72)Rr=off.clone().add(v(.12,.02,.12)).lerp(v(3.96,1.14,.66),ez(q,.5,.8));}
      // he turns to the bench in two steps, one foot and then the other, and back again
      const k=man.to('turn',busy?hump(q,.42,.92,1.34,1.88):0,dt,16),TA=1.0,at=[4.32,1.03,P+k*TA],foot=(x,z,a,c)=>{const f=ez(k,a,c),u=(f-k)*TA;return[x*Math.cos(u)+z*Math.sin(u),-x*Math.sin(u)+z*Math.cos(u),.07*Math.sin(f*P)];};
      man.pose(dt,{at,lean:.10+bend*.80,drop:.02+bend*.24,twist:bend*.30,look:bend>.35?bx:busy&&q<2?mouth.clone().setY(1.9):wd('t6',0,0,0),L:{p:L,w:busy?17:11},R:{p:Rr,w:busy?15:11},feet:[foot(.10,-.17,.05,.5),foot(-.12,.17,.5,.95)]});
      // on its way from the bench the cane goes where the hand is, not where it should be
      if(busy&&hand>0&&hand<1)show.o.position.addScaledVector(man.palm('L').sub(L),hump(hand,0,.12,.85,1));
      // trunk
      const nose=off.clone().add(v(-.26+Math.sin(t*2.1)*.045,.12+Math.sin(t*3.3)*.05,-.36+Math.sin(t*1.3)*.10)),grip=off.clone().add(v(0,0,-.33));let to=nose,base=TRUNK.sniff;
      if(busy){const a=ez(q,0,.40),c=ez(q,.46,1.25),d=ez(q,1.55,2.05);to=nose.clone().lerp(grip,a);base=shape('sniff','wrap',a);
        if(c>0){const mid=grip.clone().lerp(mouth,.5).add(v(-.05,-.42,0)),tip=mouth.clone().add(v(.02,-.06+.05*ez(q,1.25,1.45),0));to=grip.clone().multiplyScalar((1-c)**2).addScaledVector(mid,2*c*(1-c)).addScaledVector(tip,c*c);base=c<.5?shape('wrap','carry',c*2):shape('carry','eat',c*2-1);}
        if(d>0){to=mouth.clone().lerp(nose,d).add(v(.10*Math.sin(d*P),-.55*Math.sin(d*P),0));base=shape('eat','sniff',d);}}
      if(bad<1.1){const k=hump(bad,0,.18,.45,1.1);to=to.clone().add(v(-.42*k,.20*k,0));}
      trunk(to,base,1);
      // jaws: open for the cane, then grind it down
      let open=busy?hump(q,1.0,1.25,1.45,1.62)*.30:0;for(const c of canes)if(c.on!==null){c.on+=dt;const e=c.on;if(e>.22){c.o.position.copy(mouth);c.o.quaternion.copy(b.head.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P/2,0,Math.sin(e*7)*.05)));}c.o.scale.y=Math.max(.02,1-ez(e,.1,2.3)*.98);if(e>2.35){c.on=null;c.o.visible=false;}open+=.075*(1-Math.cos(e*7.4))*hump(e,.3,.5,2.6,3);}
      rig.gape=man.to('gape',open,dt,16);},
    meal(dt){if(h>LEN.meal+1.6)start();ACT.feed(dt);},
    // --- he scrubs in rounds; in time with the breath he bends to the tub, throws a dipper of water high on the shoulder and rubs it down
    wash(dt){const busy=h<LEN.wash,q=busy?h:9,at=[.80,1.30,P/2-.16],T=v(-.02,0,1.60);tub.position.copy(T);pool.position.set(T.x,.375+Math.sin(t*5)*.002,T.z);
      const dipK=busy?hump(q,.02,.40,.48,.80):0,thr=busy?hump(q,.62,.92,1.02,1.45):0,hard=busy?ez(q,.95,1.2)*(1-ez(q,1.8,2.0)):0;man.ph=(man.ph||0)+dt*(3.6+hard*4.4)*(1-dipK);const a=man.ph,slip=bad<.9?hump(bad,0,.10,.35,.9):0;
      const cx=.80+Math.sin(t*.37)*.06,cy=1.27+Math.sin(t*.29+1)*.05+.10*hard-.20*ez(q,1.2,1.9)*hard,sx=cx+Math.cos(a)*(.085+.05*hard),sy=cy+Math.sin(a)*(.085+.09*hard)-slip*.22,rub=shoulder(cl(sx,.47,1.02),cl(sy,1.03,1.60),.035+slip*.10);
      const scoop=v(T.x+.04,.36,T.z-.03),wait=v(.26,1.04,1.16),high=shoulder(.66,1.66,.42),Lp=wait.clone().lerp(scoop,dipK).lerp(high,thr);if(busy&&q>.44&&q<.8)Lp.y+=.12*hump(q,.44,.6,.65,.8);
      man.pose(dt,{at,lean:.12+dipK*.92-thr*.10+Math.sin(a)*.03*(1+hard),drop:.03+dipK*.46,twist:dipK*.80-thr*.35-.10+Math.cos(a)*.05*(1+hard),shift:-dipK*.08+.03,look:dipK>.4?scoop:rub,L:{p:Lp,w:16},R:{p:rub.clone().lerp(v(1.16,1.02,.98),ez(dipK,0,.5)),w:busy&&q<1.15?13:26},feet:[[.10,-.20],[-.14,.17]]});
      // the shell lies hollow side against the hide, the dipper stays level until it is thrown
      const pr=man.palm('R'),pl=man.palm('L');shell.position.copy(pr).add(v(0,0,-.015));shell.rotation.set(P/2,0,0);dip.position.copy(pl).add(v(0,.03,-.05));dip.rotation.set(-thr*1.5,0,0);
      if(busy&&q>.80&&q<1.02){for(let i=0;i<Math.ceil(dt*760);i++){const to=shoulder(.58+Math.random()*.42,1.50+Math.random()*.26),d=.20+Math.random()*.08,p=dip.position.clone().add(v((Math.random()-.5)*.08,.02,-.04));spill(p,to.sub(p).divideScalar(d).add(v(0,4.9*d,0)),.003+Math.random()**2*.012);}}
      if(q>1.0&&busy)once('splash',()=>{done++;cue('wash');for(let i=0;i<60;i++){const p=shoulder(.55+Math.random()*.45,1.45+Math.random()*.28,.03);spill(p,v((Math.random()-.5)*1.6,Math.random()*1.5,.4+Math.random()*1.3),.0025+Math.random()*.005);}});
      const goal=[0,.45,.70,.88,1][Math.min(4,done)];wetness+=(goal-wetness)*(1-Math.exp(-dt*1.8));if(wetness>.05&&Math.random()<dt*(5+22*hard))spill(shoulder(.5+Math.random()*.5,1.05+Math.random()*.5,.015),v(0,-.3,0),.004+Math.random()*.004);
      A.W.value=wetness;mud.visible=wetness>.02;mud.position.set(.85,.012,1.12);mud.scale.set(.35+wetness*.75,1,.25+wetness*.45);mud.material.opacity=cl(wetness*1.6)*.85;},
    // --- the head comes down to him; he passes the cord once round the tusk and pulls it tight
    ring(dt){const busy=h<LEN.ring,q=busy?h:9,at=[2.86,.76,P/2-.12,.10],l=.115+Math.min(turns,4)*.027,a0=2.3,a=a0+(busy?ez(q,.05,1.05)*P*2:Math.sin(t*1.4)*.12),pull=busy?hump(q,1.02,1.18,1.32,1.58):0,slip=bad<.9?hump(bad,0,.08,.3,.9):0,hand=round(a,.17+pull*.17+slip*.14+(busy?0:.02*Math.sin(t*1.4)),l+.02),keep=round(.9,.125,-.03);
      man.pose(dt,{at,lean:.16-pull*.20,drop:.0+pull*.05,twist:-.10+Math.sin(a)*.10-pull*.18,look:round(0,0,.1),L:{p:keep,w:12},R:{p:hand,w:busy?22:10},feet:[[.12,-.17],[-.14,.17]]});
      if(q>1.12&&busy)once('tight',()=>{turns=Math.min(5,turns+1);cue('ring');});coil.forEach((c,i)=>c.visible=i<turns);line.visible=true;stump.position.set(at[0],.05,at[1]);between(line,round(a-.9,.094,l),man.palm('R'));
      trunk(wd('head',.86,-1.92,-.06),TRUNK.sniff,.0);},
    // --- forehead to forehead: one hand strokes the trunk in time with the song, the other lies in its curl
    song(dt){const busy=h<LEN.song,q=busy?h:9,at=[3.58,.10,P],sw=Math.sin(t*2.53),s=busy?ez(q,0,.9)-ez(q,1.0,1.9):.5+.5*Math.sin(t*1.26),slip=bad<.9?hump(bad,0,.10,.3,.9):0,on=(j,z)=>wd('t'+j,.215-.012*j,-.08,z);
      const stroke=on(2,.09).lerp(on(3,.09),.75).lerp(on(4,.09),s).add(v(slip*.14,0,0)),still=on(3,-.07);
      man.pose(dt,{at,lean:.20+sw*.03,twist:sw*.06,shift:sw*.03,look:wd('head',.40,.05,.20),R:{p:still,w:10},L:{p:stroke,w:10},feet:[[.15,-.14],[-.14,.15]]});
      const k=1-.8*(bad<1.2?hump(bad,0,.2,.5,1.2):0);trunk(v(3.20,.74+sw*.02,.34+sw*.03),TRUNK.arm,k);rig.bow=.24+.05*sw+(busy?.10*hump(q,.1,.7,1.1,1.8):0);},
    king(dt){const n=Math.max(0,Math.sin(t*.55))**6;man.pose(dt,{at:[3.75,1.75,.06],lean:.10+n*.28,drop:.02,look:v(5.75,1.55-n*.5,1.85),R:{p:v(4.08,1.20-n*.02,1.70),w:7},L:{p:v(4.08,1.20-n*.02,1.79),w:7}});},
    rest(dt){const s=Math.sin(t*.45);man.pose(dt,{at:[5.0,2.2,P-.9],lean:.05+Math.sin(t*1.7)*.012,shift:s*.03,twist:s*.08,look:wd('head',.3,-.2,.3),R:{p:v(4.72,.98,2.10),w:6},L:{p:v(4.82,.98,2.44),w:6}});}};
  return {man,
    // for tools/tend.mjs: where everything is now
    get now(){return {palmR:man.palm('R'),palmL:man.palm('L'),tip:wd('t7',-.15,-.08,0),mouth:wd('jaw',.22,-.27,0),canes:canes.map(c=>({at:c.o.position.clone(),seen:c.o.visible,len:c.o.scale.y,q:c.o.quaternion.clone()})),want:{R:man.R&&K.g.localToWorld(man.R.clone()),L:man.L&&K.g.localToWorld(man.L.clone())},turns,done,wet:wetness};},
    act(a){act=a;t=0;h=9;bad=9;queue=0;fired={};man.fresh=true;rig.tk=null;rig.gape=0;for(const c of canes){c.on=null;c.o.visible=false;}const w=a==='wash',f=a==='feed'||a==='meal';for(const o of[tub,pool,shell,dip])o.visible=w;bench.visible=f||a==='rest';line.visible=false;stump.visible=a==='ring';if(a==='meal')h=LEN.meal;},
    // the player pressed: y = in time
    work(y){if(!y){bad=0;return;}if(h<(LEN[act]||0)-.05)queue=1;else start();},
    // a new night: dry hide, no cord
    clear(){done=turns=0;wetness=0;A.W.value=0;mud.visible=false;coil.forEach(c=>c.visible=false);rig.tk=null;rig.gape=0;for(const d of D)d.t=0;},
    after(dt){if(dt<=0)return;dt=Math.min(dt,.05);t+=dt;h+=dt;bad+=dt;if(queue&&h>=(LEN[act]||0)){queue=0;start();}ACT[act]?.(dt);
      D.forEach((d,i)=>{o3.scale.setScalar(0);if(d.t>0){d.t-=dt;if(!d.run){d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);const L=b.chest.worldToLocal(d.p.clone()),x=L.x+.35,y=L.y+1.9;if(x>.45&&x<1.05&&y>1.02&&y<1.80&&L.z<side(x,y)+.01&&L.z>.3){d.run=1;d.k=.15+Math.random()*.75;d.t=Math.min(d.t,1.5);}}
          else{const L=b.chest.worldToLocal(d.p.clone()),x=L.x+.35,y=L.y+1.9-d.k*dt/1.2;if(y>1.03)d.p.copy(shoulder(x,y,.006));else{d.run=0;d.v.set(0,-.4,.1);d.p.z+=.03;}}
          if(d.p.y<.02)d.t=0;else{const s=d.s*Math.min(1,d.t*4),sp=d.run?0:d.v.length();o3.position.copy(d.p);if(sp>.5)o3.quaternion.setFromUnitVectors(v(0,1,0),d.v.clone().normalize());else o3.quaternion.identity();o3.scale.set(s*(d.run?.8:.7),s*(d.run?2.6:1.1+Math.min(3.5,sp*.6)),s*(d.run?.5:.7));}}o3.updateMatrix();drop.setMatrixAt(i,o3.matrix);});drop.instanceMatrix.needsUpdate=true;}};}
