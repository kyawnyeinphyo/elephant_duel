// Model check: /?m=elephant&a=0.6 (camera angle)
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeElephant} from './elephant.js';
export async function view(q){
  const r=new THREE.WebGLRenderer({antialias:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=THREE.ACESFilmicToneMapping;r.shadowMap.enabled=true;
  const s=new THREE.Scene();s.background=new THREE.Color('#b9a27c');const L=new THREE.DirectionalLight('#ffe2b0',3.6);L.position.set(4,7,6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-5,right:5,top:5,bottom:-5});L.shadow.bias=-.0006;s.add(L,new THREE.HemisphereLight('#cfd6ff','#6b4a2a',1.5));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(40,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#8d6f45'}));f.receiveShadow=true;s.add(f);
  const a=+(q.get('a')??.6),d=+(q.get('d')??8),h=+(q.get('h')??2.2),ty=+(q.get('t')??1.6),tx=+(q.get('x')??.3),c=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.1,100);c.position.set(tx+Math.cos(a)*d,h,Math.sin(a)*d);c.lookAt(tx,ty,0);
  const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/'+(q.has('lite')?'lite/':'')+q.get('m')+'.glb');
  if(q.get('m')==='elephant'){const e=makeElephant(g);s.add(e.g);if(q.get('p')){const {POSES}=await import('./poses.js');e.pose(POSES[q.get('p')]);}}
  else{const {makeMan}=await import('./man.js');s.add(makeMan(g,JSON.parse(q.get('o')||'{}')).g);}
  r.render(s,c);document.title='ready';r.setAnimationLoop(()=>r.render(s,c));}
