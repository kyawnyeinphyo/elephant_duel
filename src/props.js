// Weapons, howdah, shields, fans, banners. Long things run along +y.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cloth,metal,plain,jewel} from './mats.js';
const V2=(a)=>a.map(p=>new THREE.Vector2(p[0],p[1])),M=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o;},G=(...k)=>{const g=new THREE.Group();if(k.length)g.add(...k);return g;};
export const gold=metal('#a9772d',.34);gold.side=THREE.DoubleSide;
export const gem=jewel('#b27f30',13);
export const steel=plain('#8f8c84',.34,1),wood=plain('#2c1a10',.62),red=cloth('#641a12',{dirt:0}),dark=plain('#20130c',.7);
const cyl=(r0,r1,h,y=0,n=10)=>new THREE.CylinderGeometry(r1,r0,h,n).translate(0,y+h/2,0);
function blade(len,w,curve,th=.012){const s=new THREE.Shape();s.moveTo(-w*.4,0);const N=14;for(let i=0;i<=N;i++){const t=i/N;s.lineTo(-w*.45*(1-t*.2)+curve*t*t,len*t);}for(let i=N;i>=0;i--){const t=i/N;s.lineTo(w*.55*Math.sqrt(Math.max(0,1-t**3.5))+curve*t*t,len*t*.985);}
  return new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.006,bevelThickness:.004,bevelSegments:1}).translate(0,0,-th/2);}
export function glaive(len=3.3){                                       // hooked glaive of a king
  const hook=new THREE.TorusGeometry(.10,.017,8,18,Math.PI*1.25).rotateZ(-.4).translate(-.09,len-.04,0);
  return G(M(cyl(.024,.021,len),wood),M(cyl(.034,.034,.32,len-.36),gold),M(cyl(.05,.05,.05,len-.05),gold),M(blade(.62,.10,.13),steel).translateY(len),M(hook,steel),M(new THREE.ConeGeometry(.075,.22,14,1,true).translate(0,len-.46,0),red),M(cyl(.03,.012,.14,-.12),gold));}
export const lance=(len=3)=>G(M(cyl(.019,.016,len),wood),M(new THREE.LatheGeometry(V2([[.017,0],[.04,.10],[.03,.2],[.001,.42]]),8).scale(1,1,.4).translate(0,len,0),steel),M(new THREE.ConeGeometry(.05,.16,10,1,true).translate(0,len-.1,0),red));
export const sword=()=>G(M(cyl(.017,.02,.26,-.13),dark),M(blade(.74,.055,.10,.007).translate(0,.13,0),steel),M(cyl(.028,.028,.03,.12),gold));
export function shield(r=.42,c='#5a1a12'){const o=G(M(new THREE.LatheGeometry(V2([[0,.13],[r*.3,.12],[r*.62,.085],[r*.86,.035],[r,0]]),40),cloth(c,{dirt:0})),M(new THREE.TorusGeometry(r,.022,8,44).rotateX(Math.PI/2),gold),M(new THREE.TorusGeometry(r*.62,.012,6,40).rotateX(Math.PI/2).translate(0,.088,0),gold),M(new THREE.SphereGeometry(r*.24,18,10,0,7,0,1.6).scale(1,.75,1).translate(0,.11,0),gold));
  const s=[];for(let i=0;i<12;i++)s.push(new THREE.SphereGeometry(.018,8,6).translate(r*.8,.05,0).rotateY(i*Math.PI/6));o.add(M(mergeGeometries(s),gold));return o;}
const eye=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.55,metalness:.35,vertexColors:true});
export function fan(){                                                  // peacock-feather signal fan
  const g=[];for(let i=0;i<30;i++){const a=(i/29-.5)*1.7,L=.62+.30*Math.cos(a*1.3)+(i%3)*.05,p=[],c=[],n=16;for(let j=0;j<=n;j++){const t=j/n,w=(.008+.034*Math.exp(-(((t-.86)/.12)**2))+.010*t)*Math.sqrt(Math.max(0,1-t**10)),b=Math.exp(-(((t-.87)/.055)**2)),d=Math.exp(-(((t-.87)/.11)**2));for(const s of[-1,1]){p.push(s*w,t*L,.01*((i%3)-1)+.10*t*t);const k=new THREE.Color('#26401f').lerp(new THREE.Color('#7d6024'),d*.85).lerp(new THREE.Color('#142c50'),b);c.push(k.r,k.g,k.b);}}
    const x=[];for(let j=0;j<n;j++)x.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));q.setIndex(x);q.computeVertexNormals();g.push(q.rotateZ(-a).translate(0,.12,0));}
  return G(M(cyl(.016,.018,.34,-.2),wood),M(cyl(.03,.05,.10,.10),gold),M(mergeGeometries(g),eye));}
export function howdah(main='#1f4f8c'){                                 // flared gilt box: x forward, floor at y=0
  const g=G(),cl=cloth(main,{dirt:0});const ring=(y,x,z,h,t,m)=>{const s=new THREE.Shape(),r=(s,a,b)=>{s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();};r(s,x,z);const k=new THREE.Path();r(k,x-t,z-t);s.holes.push(k);return M(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1}).rotateX(-Math.PI/2).translate(0,y,0),m);};
  g.add(M(new THREE.BoxGeometry(1.24,.10,1.06),wood),ring(.05,.64,.55,.07,.07,gold),ring(.14,.58,.50,.26,.04,gem),ring(.41,.62,.54,.05,.07,gold),ring(.47,.60,.52,.12,.04,cl),ring(.60,.66,.58,.05,.07,gold));
  const pet=[];for(const s of[-1,1]){for(let i=0;i<9;i++)pet.push(new THREE.SphereGeometry(.062,10,8).scale(1,1.5,.35).translate(-.52+i*.13,.27,s*.545));for(let i=0;i<7;i++)pet.push(new THREE.SphereGeometry(.062,10,8).scale(.35,1.5,1).translate(s*.625,.27,-.40+i*.133));}g.add(M(mergeGeometries(pet),gold));
  const fin=[];for(const a of[-1,1])for(const b of[-1,1])fin.push(new THREE.LatheGeometry(V2([[.03,0],[.055,.06],[.03,.11],[.045,.15],[.012,.24],[.001,.36]]),12).translate(a*.62,.64,b*.54));g.add(M(mergeGeometries(fin),gold));
  // curved back board
  const s=new THREE.Shape();s.moveTo(-.54,0);s.quadraticCurveTo(-.62,.5,-.42,.72);s.quadraticCurveTo(-.2,.74,0,1.08);s.quadraticCurveTo(.2,.74,.42,.72);s.quadraticCurveTo(.62,.5,.54,0);g.add(M(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.015}).rotateY(Math.PI/2).rotateZ(.16).translate(-.62,.60,0),gem));
  const fl=[],fs=new THREE.Shape();fs.moveTo(-.07,0);fs.quadraticCurveTo(-.10,.12,-.02,.16);fs.quadraticCurveTo(-.03,.24,.03,.34);fs.quadraticCurveTo(.03,.22,.07,.16);fs.quadraticCurveTo(.10,.08,.07,0);const fg=()=>new THREE.ExtrudeGeometry(fs,{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:1});
  for(const s of[-1,1])for(let i=0;i<8;i++)fl.push(fg().translate(-.52+i*.149,.64,s*.57-.01));for(let i=0;i<9;i++){const a=-.95+i*.2375,y=1.66-.62*a*a;fl.push(fg().scale(1.15,1.25,1).rotateZ(-a*.75).rotateY(Math.PI/2).translate(-.80-.0*i,y-.02,-a*.56));}g.add(M(mergeGeometries(fl),gold));
  for(const s of[-1,1]){const h=shield(.50,s*1?main:main);h.rotation.x=s*Math.PI/2;h.position.set(.0,.36,s*.60);g.add(h);}
  for(let i=0;i<6;i++){const l=lance(2.5);l.position.set(-.50,.1,-.36+i*.145);l.rotation.set((i-2.5)*.05,0,.42+i*.02);g.add(l);}
  return g;}
export function banner(c='#a3271b',h=4.2,w=.62,l=1.9){const g=new THREE.PlaneGeometry(l,w,24,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+l/2,t=x/l;p.setXYZ(i,x,p.getY(i)*(1-.55*t)+Math.sin(x*3)*.05-.16*t*t,Math.sin(x*4.2)*.13*t);}g.computeVertexNormals();const f=M(g,cloth(c,{dirt:0,wave:1}));f.position.y=h-.42;return G(M(cyl(.022,.018,h),wood),f,M(new THREE.LatheGeometry(V2([[.02,0],[.05,.06],[.02,.12],[.001,.3]]),8).translate(0,h,0),gold));}
export function parasol(c='#d9b24a'){const g=G(M(cyl(.018,.018,1.9),gold));[[.62,1.75],[.45,2.05],[.29,2.30]].forEach(([r,y])=>{g.add(M(new THREE.ConeGeometry(r,.24,28,1,true).translate(0,y,0),cloth(c,{dirt:0})),M(new THREE.CylinderGeometry(r,r*1.02,.10,28,1,true).translate(0,y-.16,0),gold));});g.add(M(cyl(.02,.002,.5,2.3),gold));return g;}
