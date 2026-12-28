import * as THREE from 'three';
import {cloth,metal,plain,jewel,scales} from './mats.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {oneFrame} from './elephant.js';
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qt=()=>new THREE.Quaternion();
const skinTex=new THREE.TextureLoader().load('models/skin.jpg');skinTex.colorSpace=THREE.SRGBColorSpace;skinTex.flipY=false;
const cache={},get=(k,f)=>cache[k]??=f();
// o: {wear:[parts], main, second, trim, skin}
export function makeMan(gltf,o={}){
  const g=clone(gltf.scene),b={},m={};g.traverse(n=>{if(n.isBone)b[n.name]=n;if(n.isMesh)m[n.name.slice(2)]=n;});oneFrame(m);
  const main=o.main||'#a3271b',sec=o.second||'#1f5a35',trim=o.trim||'#d09a35',wear=o.wear||['jacket','trousers','sash','skirt','wings','collar','crown','flames','cuffs'];
  const cl=c=>get('c'+c,()=>cloth(c)),gd=get('g'+trim,()=>{const k=metal(trim);k.side=THREE.DoubleSide;return k;}),tone=o.skin||'#d9b799';
  const jw=o.royal?get('jw',()=>jewel('#b8862f',46)):gd;const M={skin:get('s'+tone,()=>new THREE.MeshStandardMaterial({map:skinTex,color:tone,roughness:.6})),jacket:o.royal?get('sc'+main,()=>scales(main)):cl(main),trousers:cl(sec),skirt:cl(o.skirt||main),wings:gd,collar:jw,sash:o.royal?jw:cl(o.sash||trim),crown:o.royal?jw:o.wear?.includes('brim')&&!o.gold?cl(o.hat||'#5b2f1a'):gd,brim:o.gold?gd:cl(o.hat||'#5b2f1a'),wrap:cl(o.hat||sec),flames:gd,cuffs:jw,eyes:get('eye',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2}))};
  for(const k in m){m[k].material=M[k];m[k].visible=k==='skin'||k==='eyes'||wear.includes(k);m[k].castShadow=m[k].receiveShadow=true;m[k].frustumCulled=false;}
  const rest={};for(const k in b)rest[k]=b[k].position.clone();
  // World matrices of a bone inside the man's own frame, ignoring where the man stands
  const gq=k=>{const q=Qt();for(let n=b[k];n?.isBone;n=n.parent)q.premultiply(n.quaternion);return q;};
  const gp=k=>{const p=v();for(let n=b[k];n?.isBone;n=n.parent)p.applyQuaternion(n.quaternion).add(n.position);return p;};
  const aim=(k,ch,dir)=>{const pq=b[k].parent.isBone?gq(b[k].parent.name):Qt(),r=rest[ch].clone().normalize(),d=dir.clone().normalize().applyQuaternion(pq.invert());b[k].quaternion.setFromUnitVectors(r,d);};
  // Two-bone reach: joint a, middle m, end e go to target t, bending towards pole
  const reach=(a,m_,e,t,pole)=>{const A=gp(a),la=rest[m_].length(),lb=rest[e].length(),d=t.clone().sub(A),L=Math.min(d.length(),(la+lb)*.995);d.normalize();const x=(la*la-lb*lb+L*L)/(2*L),h=Math.sqrt(Math.max(0,la*la-x*x)),n=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
    const mid=A.clone().addScaledVector(d,x).addScaledVector(n,h);aim(a,m_,mid.clone().sub(A));aim(m_,e,A.clone().addScaledVector(d,L).sub(mid));};
  const hand=(s,t,pole)=>reach('ua'+s,'la'+s,'hand'+s,t,pole||v(-.3,-1,s==='L'?-.6:.6));
  const foot=(s,t,pole)=>{reach('ul'+s,'ll'+s,'foot'+s,t,pole||v(1,.2,s==='L'?-.5:.5));b['foot'+s].quaternion.copy(gq('ll'+s).invert());};
  const rot=(k,x,y,z)=>b[k].rotation.set(x,y,z);
  return {g,b,m,rest,gp,gq,aim,hand,foot,rot};}
