// Makes the models that the game loads out of those that Blender wrote: models/*.glb -> public/models/*.glb, and thinner ones for phones: public/models/lite, and thinner still: public/models/bare (see src/look.js).
// node tools/pack.mjs      Run it after every change to a model.
import {readdirSync,mkdirSync,statSync} from 'node:fs';import {fileURLToPath} from 'node:url';
import {NodeIO,Logger} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
import {weld,quantize,reorder,simplifyPrimitive,prune,dedup} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const P=p=>fileURLToPath(new URL('../'+p,import.meta.url)),io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
// share of the triangles that a phone keeps, by model and part, and how far the shape may move (share of its size)
const KEEP={elephant:{'':.5,skin:.20,earL:.35,earR:.35,bells:.22,harness:.35},man:{'':.55,skin:.30,eyes:.3},horse:{'':.4,body:.25},farelephant:{'':.28},far0:{'':.4},far1:{'':.4},far2:{'':.4}}
,BARE={elephant:{'':.3,skin:.11,earL:.2,earR:.2,bells:.10,harness:.16,cloth:.35},man:{'':.35,skin:.14,eyes:.15},horse:{'':.2,body:.12},farelephant:{'':.14},far0:{'':.25},far1:{'':.22},far2:{'':.22}},DRIFT={far0:.03,far1:.03,far2:.03,farelephant:.02};
const tris=d=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+p.getIndices().getCount()/3,0);
// Places stay in metres, because the patterns on hide and cloth are drawn from them; only digits finer than an eighth of a millimetre are dropped.
const snap=d=>{for(const a of new Set(d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).flatMap(p=>[p.getAttribute('POSITION'),p.getAttribute('TEXCOORD_0')].filter(Boolean)))){a.setArray(a.getArray().map(x=>Math.round(x*8192)/8192));}};
for(const s of['lite','bare'])mkdirSync(P('public/models/'+s),{recursive:true});
for(const f of readdirSync(P('models')).filter(f=>f.endsWith('.glb')))for(const size of['','lite','bare']){
  const n=f.slice(0,-4),d=(await io.read(P('models/'+f))).setLogger(new Logger(Logger.Verbosity.WARN)),was=tris(d),out=P(`public/models/${size&&size+'/'}${f}`);
  const K=size==='bare'?BARE[n]:KEEP[n];if(size){await d.transform(weld());for(const m of d.getRoot().listMeshes()){for(const p of m.listPrimitives())simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:K[m.getName()]??K[''],error:(DRIFT[n]??.004)*(size==='bare'?2:1),lockBorder:false});}}
  snap(d);await d.transform(dedup(),reorder({encoder:MeshoptEncoder,target:'size'}),quantize({pattern:/^(COLOR|WEIGHTS|JOINTS)(_\d+)?$/,quantizeColor:8,quantizeWeight:8}),prune({keepAttributes:true,keepLeaves:true}));
  d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});await io.write(out,d);
  console.log((size||'full')+' '+n.padEnd(12),`${was} -> ${tris(d)} triangles`,`${statSync(P('models/'+f)).size>>10} -> ${statSync(out).size>>10} KB`);}
