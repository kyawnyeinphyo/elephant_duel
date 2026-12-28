import * as THREE from 'three';
import {hide,ivory,metal,plain,trapping,jewel,cloth} from './mats.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
// all parts hang on the same bones, so they share one skeleton: the bones are worked out and sent once a frame, not once for each part
export const oneFrame=m=>{const l=Object.values(m).filter(o=>o.isSkinnedMesh),k=l[0]?.skeleton;for(const o of l)if(k&&o.skeleton.bones.length===k.bones.length&&o.skeleton.bones.every((b,i)=>b===k.bones[i])&&o.skeleton.boneInverses.every((b,i)=>b.equals(k.boneInverses[i])))o.skeleton=k;};
export function makeElephant(gltf,{tint,field,border,alt,plate=true}={}){
  const g=clone(gltf.scene),b={},m={};g.traverse(o=>{if(o.isBone)b[o.name]=o;if(o.isMesh)m[o.name.slice(2)]=o;});oneFrame(m);
  const J={value:new THREE.Vector3()},W={value:0},sk=hide(tint,J,W),mat={skin:sk,earL:sk,earR:sk,tail:sk,lids:sk,hair:plain('#1a120d',.9),nails:plain('#9a8468',.6),eyes:plain('#1d0f07',.06),tusks:ivory(),rings:metal('#a8762c',.34),cloth:trapping(field,border,alt,J),plate:jewel('#b27f30',11),harness:jewel('#b27f30',19),bells:metal('#b98a3c',.26),tassels:cloth(alt,{dirt:0})};mat.plate.side=THREE.DoubleSide;
  for(const k in m){m[k].material=mat[k];m[k].castShadow=m[k].receiveShadow=true;m[k].frustumCulled=false;}
  m.plate.visible=plate;
  const rest={};for(const k in b)rest[k]=b[k].position.clone();
  // pose: {bone:[x,y,z]} radians. z = pitch (nose up +), y = yaw (left +), x = roll
  const pose=p=>{for(const k in b){const a=p[k]||[0,0,0];b[k].rotation.set(a[0],a[1],a[2]);b[k].position.copy(rest[k]);if(a[3])b[k].position.y+=a[3];}};
  return {g,b,m,pose,rest,mat,J,W};}
