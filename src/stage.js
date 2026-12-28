// Everything that stands on the field, shared by the picture (scene.js) and the game (game.js).
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeElephant} from './elephant.js';
import {makeMan} from './man.js';
import {POSES} from './poses.js';
import {glaive,lance,sword,shield,fan,howdah,banner,parasol} from './props.js';
import {world,sky,dust,time} from './world.js';
import {Camera3,GLOW} from './render.js';
import {city,woods,standard,planted,umbrella,ribbon,ribbons,fires,sparks,clods,joined} from './grand.js';
import {plain,cloth} from './mats.js';
import {LITE,LOOK,BARE} from './look.js';
export const v=(x,y,z)=>new THREE.Vector3(x,y,z),UP=v(0,1,0);
export const BLUE={main:'#1a2a42',second:'#23222c',trim:'#a07a34',sash:'#6e5424',hat:'#1e2a40'},RED={main:'#64190f',second:'#1d3526',trim:'#a8782e',sash:'#7c5a22',hat:'#5a1c12'};
// put a long thing in the man's own frame: base point, direction; returns point at distance along it
export const place=(o,base,dir)=>{o.position.copy(base);o.quaternion.setFromUnitVectors(UP,dir.clone().normalize());return d=>base.clone().addScaledVector(dir.clone().normalize(),d);};
export const held=(m,s,o,dir)=>{const h=m.b['grip'+s];o.quaternion.copy(m.gq('hand'+s).invert()).multiply(new THREE.Quaternion().setFromUnitVectors(UP,dir.clone().normalize()));h.add(o);return o;};
export const toHand=(m,s,p)=>m.hand(s,p.clone().add(v(-.055,-.02,0)));
export const UPV=UP;
export async function open(o={}){
  if(o.glow)GLOW.set(...o.glow).normalize();const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),[el,man,horse,farEl,...far]=await Promise.all(['elephant','man','horse','farelephant','far0','far1','far2'].map(n=>L.loadAsync(`models/${['bare/','lite/',''][LOOK]}${n}.glb`)));
  const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:!!o.still,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;document.body.append(r.domElement);
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(o.fov||30,1,.5,600);world(s);const town=city(s,o.city),wild=woods(s);
  const env=new THREE.PMREMGenerator(r),es=new THREE.Scene();es.add(sky());s.environment=env.fromScene(es,.01,.1,600).texture;s.environmentIntensity=.95;const cam3=new Camera3(r,cam,LITE),fx=new THREE.Scene();
  const team=(T,pose,x,ry,opt)=>{const e=makeElephant(el,{tint:opt.tint,field:T.main,border:T.trim,alt:opt.alt});e.g.position.set(x,opt.y||0,opt.z||0);e.g.rotation.y=ry;s.add(e.g);e.pose(POSES[pose]);const plant=opt.plant||['faL','faR','haL','haR'];const fit=()=>{e.b.root.position.y=e.rest.root.y;e.g.updateMatrixWorld(true);let lo=9;for(const k of plant){const c=e.b[k.replace(/^(.)a/,'$1c')];lo=Math.min(lo,c.getWorldPosition(v(0,0,0)).y-.36*e.g.scale.x);}e.b.root.position.y-=lo/e.g.scale.x;};fit();
    const on=(bone,o,p,rz=0,ryy=0)=>{const w=v(0,0,0);for(let n=e.b[bone];n?.isBone;n=n.parent)w.add(e.rest[n.name]);e.b[bone].add(o);o.position.copy(p).sub(w);o.rotation.set(0,ryy,rz);return o;};
    const H=on('chest',howdah(T.main),v(-.42,2.93,0));
    // king astride the neck
    const k=makeMan(man,{...T,skin:'#dcbda0',royal:true}),K=on('neck',k.g,v(.98,2.10,0),opt.lean);k.rot('spine',0,opt.turn||0,-.12);k.rot('chest',0,opt.turn||0,-.10);k.rot('head',0,-(opt.turn||0),.12);
    k.foot('L',v(.16,.30,-.60),v(1,.3,-.9));k.foot('R',v(.16,.30,.60),v(1,.3,.9));const gl=glaive(3.5),at=place(gl,opt.gBase,opt.gDir);k.g.add(gl);toHand(k,'R',at(opt.h[0]));toHand(k,'L',at(opt.h[1]));
    // signaller with peacock fans
    const f=makeMan(man,{...T,main:T.second,skirt:T.main,trim:T.trim,wear:['jacket','trousers','sash','skirt','wrap','cuffs','collar'],skin:'#c8a588'});on('chest',f.g,v(-.24,2.98,0),opt.fl||0);f.rot('chest',0,0,.10);f.foot('L',v(.12,.09,-.16));f.foot('R',v(-.10,.09,.18));f.b.head.rotation.z=.12;
    f.hand('L',v(.20,2.00,-.44),v(.3,-.2,-1));f.hand('R',v(.10,2.06,.42),v(.3,-.2,1));const a1=held(f,'L',fan(),v(.35,1,-.42)),a2=held(f,'R',fan(),v(-.15,1,.40));a1.scale.setScalar(.85);a2.scale.setScalar(.85);
    // steerer on the rump
    const d=makeMan(man,{...T,wear:['trousers','sash','wrap'],hat:opt.hat,skin:'#b8937a'});on('hips',d.g,v(-1.32,1.78,0),opt.dl||-.10);d.rot('spine',0,0,-.25);d.rot('chest',0,0,-.10);d.rot('head',0,0,.35);d.foot('L',v(.36,.42,-.62),v(1,.6,-.8));d.foot('R',v(.36,.42,.62),v(1,.6,.8));const po=lance(2.1),ap=place(po,v(-.25,1.15,.36),v(1,.42,.10));d.g.add(po);toHand(d,'R',ap(.55));toHand(d,'L',ap(1.0));
    const swing=[H];const pa=on('chest',parasol(opt.para),v(-.98,3.3,-.05),opt.up);
    for(const [x,z,h,q] of[[-.98,-.52,2.35,.60],[-.98,.52,2.35,.60],[-1.02,-.30,3.05,.50],[-1.02,.30,3.05,.50]]){const u=on('chest',umbrella(h,q),v(x,3.2,z),opt.up+(h>3?.05:0));u.rotation.x=z*.22;swing.push(u);}swing.push(pa);
    for(let i=0;i<4;i++){const rb=ribbon(i%2?T.trim:T.main,1.5+i*.12,.12,i*1.7+x);rb.position.set(-.13,(i<2?1.36:1.04),(i%2?-1:1)*.14);k.b.chest.add(rb);rb.position.sub(k.gp('chest'));}
    return {...e,k,f,d,a1,a2,gl,H,swing,fit,pose0:POSES[pose]};};
  const W={spear:['trousers','sash','skirt','crown','brim'],mail:['jacket','trousers','sash','skirt','crown','brim','cuffs'],bare:['trousers','sash','wrap'],shirt:['jacket','trousers','sash','wrap']};
  const live=[],P=Math.PI;const foot=(T,x,z,ry,kind,wear,o={})=>{const m=makeMan(man,{...T,wear:W[wear],skin:['#bf9a7e','#a88468','#cdab90'][(Math.abs(x*7+z*3)|0)%3],hat:wear[0]==='b'||wear==='shirt'?T.hat:'#75562a',...(o.c||{})});m.g.position.set(x,o.y||0,z);m.g.rotation.y=ry;m.g.scale.setScalar(o.k||1);s.add(m.g);const b=m.b,hip=m.rest.hips.y;
    const st=(fwd,back,drop,lean)=>{b.hips.position.y=hip-drop;m.rot('hips',0,0,-lean*.4);m.rot('spine',0,o.tw||0,-lean*.4);m.rot('chest',0,o.tw||0,-lean*.3);m.rot('head',0,-(o.tw||0),lean*.8);m.foot('L',v(fwd,.085,-.14));m.foot('R',v(-back,.13,.15));};
    if(kind==='thrust'){st(.48,.52,.17,.45);const l=lance(2.7),at=place(l,v(-.80,1.05,.34),v(1,o.up??.18,-.16));m.g.add(l);toHand(m,'R',at(.78));toHand(m,'L',at(1.38));}
    if(kind==='cut'){st(.40,.36,.10,.12);m.hand('R',v(-.05,1.92,.34),v(-.4,.2,1));held(m,'R',sword(),v(-.55,1,.25));m.hand('L',v(.46,1.22,-.20));const h=shield(.40,T.main);h.rotation.z=-Math.PI/2;h.position.set(.56,1.20,-.20);m.g.add(h);}
    if(kind==='guard'){st(.34,.40,.24,.22);m.hand('L',v(.40,1.16,-.16));const h=shield(.46,T.main);h.rotation.z=-Math.PI/2+.12;h.position.set(.52,1.08,-.14);m.g.add(h);m.hand('R',v(.10,1.02,.42));held(m,'R',sword(),v(1,.55,-.1));}
    if(kind==='watch'){st(.10,.08,.02,0);m.hand('R',v(.24,1.18,.34));held(m,'R',lance(2.5),v(.04,1,.03));m.hand('L',v(.36,1.10,-.22));const h=shield(.42,T.main);h.rotation.z=-Math.PI/2;h.position.set(.46,1.06,-.24);m.g.add(h);m.arm=v(.24,1.18,.34);}
    if(kind==='run'){st(.42,.58,.10,.35);b.llR.rotation.z-=.5;m.hand('R',v(.16,1.42,.40),v(-.6,-.6,.8));held(m,'R',sword(),v(.6,1,.1));m.hand('L',v(.34,1.10,-.30));}
    if(kind==='fall'){b.hips.position.y=.34;m.rot('hips',0,0,.95);m.rot('spine',0,.2,-.25);m.rot('chest',0,.1,-.15);m.rot('head',0,0,-.35);m.foot('L',v(.72,.10,-.20),v(.2,1,-.2));m.foot('R',v(.62,.30,.24),v(.2,1,.3));m.hand('R',v(-.62,.14,.42),v(-1,.3,.4));m.hand('L',v(.32,.98,-.34),v(0,-.5,-1));}
    b.head.scale.setScalar(.91);live.push(m);return m;};
  // cavalry
  const hc=['#3a2010','#9a9184','#1f1511','#5a3a20'];const ride=(T,x,z,ry,c,o={})=>{const g=new THREE.Group(),h=new THREE.Group();horse.scene.traverse(n=>{if(n.isMesh){const c=new THREE.Mesh(n.geometry);c.name=n.name;h.add(c);}});h.traverse(n=>{if(n.isMesh){const k=n.name.slice(2);n.material=k==='body'?new THREE.MeshStandardMaterial({color:hc[c],roughness:.5}):plain(k==='eyes'?'#0c0604':c===1?'#b9a88e':'#150c08',.7);n.castShadow=n.receiveShadow=true;n.frustumCulled=false;}});g.add(h);
    const sd=new THREE.Mesh(new THREE.SphereGeometry(1,24,14).scale(.42,.10,.31),cloth(T.main));sd.position.set(-.08,1.52,0);g.add(sd);const m=makeMan(man,{...T,wear:W[o.w||'mail'],hat:T===BLUE?T.hat:'#75562a'});m.g.position.set(-.05,.68,0);g.add(m.g);m.rot('spine',0,0,-.2);m.rot('chest',0,0,-.15);m.rot('head',0,0,.3);m.foot('L',v(.34,.30,-.36),v(1,.4,-.7));m.foot('R',v(.34,.30,.36),v(1,.4,.7));m.hand('L',v(.46,1.12,-.10));
    if(o.sword){m.hand('R',v(.02,1.95,.30),v(-.3,.2,1));held(m,'R',sword(),v(.25,1,.2));}else{const l=lance(2.9),at=place(l,v(-.9,1.22,.36),v(1,.10,-.05));m.g.add(l);toHand(m,'R',at(1.0));}
    g.position.set(x,o.y||0,z);g.rotation.set(0,ry,0);g.children[0].rotation.z=o.p||0;s.add(g);return g;};
  // far army: baked, instanced
  let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,o3=new THREE.Object3D();
  const cols=T=>['#a9764e',T.main,T.second,'#75562a','#2c1a10','#77746c'].map(c=>new THREE.Color(c));
  // the far ranks shout, sway and raise their arms: uRo = how loud
  const crowd={value:.2},lively=(m,k)=>{m.onBeforeCompile=q=>{q.uniforms.uT=time;q.uniforms.uRo=crowd;q.vertexShader='uniform float uT,uRo;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7,hy=position.y;transformed.y+=max(0.,sin(uT*(5.+fract(ph)*2.)+ph*7.))*uRo*'+k+';transformed.x+=sin(uT*1.9+ph)*.05*hy*(.4+uRo);transformed.z+=sin(uT*2.3+ph*2.)*.04*hy*(.4+uRo);\n#endif');};m.customProgramCacheKey=()=>'crowd'+k;return m;};
  const army=(a={})=>{
  far.forEach((f,i)=>{let src;f.scene.traverse(n=>{if(n.isMesh)src=n;});for(const [T,dir] of[[BLUE,1],[RED,-1]]){const g=src.geometry.clone(),c=g.attributes.color,C=cols(T),k=new Float32Array(c.count*3);for(let j=0;j<c.count;j++){const a=c.getX(j),t=C[Math.round(c.getY(j)*16)]||C[0];k[j*3]=t.r*a;k[j*3+1]=t.g*a;k[j*3+2]=t.b*a;}g.setAttribute('color',new THREE.BufferAttribute(k,3));g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');
    const N=a.n||230,m=new THREE.InstancedMesh(g,a.watch?lively(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),'.22'):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),N);for(let j=0;j<N;j++){const d=Math.pow(R(),1.3),z=a.watch?-8.2-d*56:-7-d*78,end=a.watch&&j<(BARE?10:44),x=dir*-(end?34+R()*22:a.watch?2.2+R()*(38-z*1.0):1.5+R()*(11-z*.42)),zz=end?-9+R()*24:z;o3.position.set(x,Math.max(0,-zz-30)*.012,zz);o3.rotation.y=(end?(dir>0?0:P):a.watch?(dir>0?-.9:-P+.9):dir>0?0:P)+(R()-.5)*.7;o3.scale.setScalar(.94+R()*.12);o3.updateMatrix();m.setMatrixAt(j,o3.matrix);}m.frustumCulled=false;s.add(m);}});
  {let src;farEl.scene.traverse(n=>{if(n.isMesh)src=n;});for(const [T,dir] of[[BLUE,1],[RED,-1]]){const g=src.geometry.clone(),c=g.attributes.color,C=['#5f564e',T.main,T.second,'#a8782e','#2c1a10','#c9b48c','#a9764e'].map(c=>new THREE.Color(c)),k=new Float32Array(c.count*3);for(let j=0;j<c.count;j++){const a=c.getX(j),q=C[Math.round(c.getY(j)*16)];k[j*3]=q.r*a;k[j*3+1]=q.g*a;k[j*3+2]=q.b*a;}g.setAttribute('color',new THREE.BufferAttribute(k,3));g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');
    const Pn=[a.watch?[-9,-12.5]:[-7.4,-9],a.watch?[-19,-13]:[-13.5,-13],[-7.8,-21],[-17,-25],[-25,-22],[-12,-36],[-24,-42],[-36,-40],[-8,-52],[-46,-58],...(a.watch?[[-34,-20],[-52,-34],[-64,-48]]:[])],m=new THREE.InstancedMesh(g,a.watch?lively(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}),'.02'):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}),Pn.length);Pn.forEach(([x,z],j)=>{o3.position.set(-dir*-x*1.0,Math.max(0,-z-30)*.012,z-(dir<0?1.5:0));o3.rotation.set(0,(a.watch?(dir>0?-.8:-P+.8):dir>0?0:P)+(R()-.5)*.3,0);o3.scale.setScalar(.95+R()*.14);o3.updateMatrix();m.setMatrixAt(j,o3.matrix);});m.castShadow=!BARE;m.receiveShadow=true;m.frustumCulled=false;s.add(m);}}
  const poles=[];for(let i=0;i<30;i++){const l=i%2,T=l?BLUE:RED,z=-5.5-R()**1.3*52,b=standard(i%5===0?'#b07a22':l?'#23457a':'#93200f',6.5+R()*3.5,R()*6);b.position.set((l?-1:1)*(5.4+R()*(7-z*.52)),Math.max(0,-z-30)*.012,z);b.rotation.set((R()-.5)*.08,(R()-.5)*.35,(R()-.5)*.10);s.add(b);poles.push(b);}planted(poles,s);const hung=[...poles];
  for(let i=0;i<20;i++){const l=i<9,T=l?BLUE:RED,z=-6-R()*30,b=banner(R()<.25?'#a9792a':l?'#23457a':'#93200f',4+R()*1.2,.55+R()*.2,1.5+R()*.8);b.position.set((l?-1:1)*(3+R()*(9-z*.4)),Math.max(0,-z-30)*.012,z);b.rotation.set(0,(R()-.5)*.6+(l?P:0),(R()-.5)*.16);s.add(b);hung.push(b);}if(LITE)joined(hung,s);};
  const depth={tZ:cam3.U.tZ,nf:cam3.U.nf,px:cam3.U.px,lo:cam3.U.lo};
  const pyres=()=>{for(const [x,z] of[[-11.3,-17.6],[14.3,-23.8]]){const w=new THREE.Group();for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.16,1.6+R()*2.2,.16),plain('#120a06',1));b.position.set((R()-.5)*3,.6+R()*.7,(R()-.5)*1.2);b.rotation.set((R()-.5)*1.4,0,(R()-.5)*1.9);w.add(b);}w.position.set(x,0,z);s.add(w);const l=new THREE.PointLight('#ff7a2a',90,16,1.8);l.position.set(x,1.8,z+1);s.add(l);}};
  return {town,wild,r,s,cam,cam3,fx,team,foot,ride,army,pyres,live,R,depth,crowd};}
