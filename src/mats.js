import * as THREE from 'three';
import {noise} from './noise.js';
import {LITE,BARE} from './look.js';
// Adds the bind-pose position (vP), so patterns stay glued to skin and cloth while the bones move.
export function patch(m,frag,uniforms={},key=''){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;'+(key==='trap'?'varying vec2 vT;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;'+(key==='trap'?'vT=uv;':'')+(frag.vert||''));if(frag.vpars)s.vertexShader=frag.vpars+'\n'+s.vertexShader;
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;'+noise+(frag.pars||'')).replace('#include <map_fragment>','#include <map_fragment>\n'+(frag.color||''))
      .replace('#include <color_fragment>',frag.vcol===false?'':'#include <color_fragment>').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(frag.rough||'')).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(frag.metal||'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(frag.normal||''))
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(frag.glow||''));};
  m.customProgramCacheKey=()=>key;return m;}
const C=c=>new THREE.Color(c);
// the nearest 8 cells instead of 27: a quarter of the work, and a slip in the pattern only looks like one more wrinkle
const hideH=`float crackN(vec3 p){p-=.5;vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2),r=g+h33(i+g)-.5-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
float hideH(vec3 q){float tr=smoothstep(2.2,2.5,q.x)*smoothstep(2.35,1.9,q.y);vec3 s=mix(q*vec3(30.,40.,30.),q*vec3(13.,58.,13.),tr);s+=2.*vec3(vn(q*3.),vn(q*3.+9.),vn(q*3.+17.));
 return smoothstep(0.,.20,crackN(s))*.55${BARE?'+.12':'+smoothstep(0.,.26,crackN(s*2.6+3.))*.25'}+vn(q*vec3(5.,11.,5.))*1.6+vn(q*vec3(2.5,4.,2.5))*1.5;}`;
// slopes shared by four dots look like specks, so a phone presses them flatter, and nearly flat far away
const bumpBy=(h,k,h0)=>BARE&&h!=='hideH'?'':`{vec3 qx=dFdx(vP),qy=dFdy(vP),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float h0=${h0||h+'(vP)'},fw=1.-smoothstep(.01,.045,length(qx)+length(qy));vec2 dh=${LITE?'vec2(dFdx(h0),dFdy(h0))':`vec2(${h}(vP+qx)-h0,${h}(vP+qy)-h0)`}*${k}*${LITE?'(.06+.60*fw)':'(.25+.75*fw)'};
 vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}`;
// uJ: where loose flesh and cloth have swung to, set by the springs in rig.js
const LOOSE='uniform vec3 uJ;';
export function hide(tint='#6a6259',J={value:new THREE.Vector3()},W={value:0}){                                 // elephant skin; vertex colour = (shade, pink freckling, musth)
  return patch(new THREE.MeshStandardMaterial({color:tint,roughness:.78,vertexColors:true}),{vcol:false,pars:'uniform float uW;'+hideH,vpars:LOOSE,vert:'transformed+=uJ*smoothstep(.75,1.15,position.y)*smoothstep(2.3,1.3,position.y)*smoothstep(.95,.25,abs(position.x+.2));',
    color:`vec3 q=vP;float hg=hideH(q),ao=vColor.r;
 float fr=vColor.g*smoothstep(.50,.66,fbm(q*6.)+vColor.g*.10)*(.55+.45*smoothstep(.45,.6,vn(q*38.)));
 vec3 b=diffuseColor.rgb*(.70+.55*fbm(q*1.7+2.));b*=.52+.42*smoothstep(.6,2.9,hg);b=mix(b,vec3(.36,.215,.17),fr*.55);
 float dust=smoothstep(1.35,.1,q.y+fbm(q*3.)*.9-.3)*.75+smoothstep(2.4,3.1,q.y)*.22;b=mix(b,vec3(.235,.165,.105),dust*.85);
 b=mix(b,vec3(.045,.03,.02),vColor.b*.85*smoothstep(.25,.5,fbm(q*vec3(18.,3.,18.))+.2));b*=mix(vec3(.34,.25,.22),vec3(1.),smoothstep(.05,.95,ao));
 float wt=0.;if(uW>.001&&q.z>.2){float dn=max(0.,1.10-q.y),r=length(vec2(q.x-.76,max(0.,abs(q.y-1.42)-.30)*(q.y>1.42?1.:.35)))+(fbm(q*5.)-.5)*.30+(vn(vec3(q.x*16.,q.y*1.3,3.))-.5)*(.18+.35*dn)+dn*.16;wt=smoothstep(.14+.46*uW,.02+.28*uW,r)*min(1.,uW*2.);b=mix(b,b*vec3(.46,.44,.46),wt);}diffuseColor.rgb=b;`,
    rough:`roughnessFactor=mix(mix(roughnessFactor,.45,vColor.b),.40,wt);`,normal:bumpBy('hideH','.0085','hg')},{uJ:J,uW:W},'hide');}
// woven cloth shines a little at its edge; the smoothest picture does without, which halves the cost of its light
const Woven=o=>{if(!BARE)return new THREE.MeshPhysicalMaterial(o);const {sheen,sheenRoughness,sheenColor,...k}=o;return new THREE.MeshStandardMaterial(k);};
const FIB=`uniform float uDirt;float clH(vec3 p){float f=fbm(p*vec3(9.,2.6,9.))*1.0+fbm(p*vec3(23.,8.,23.))*.28;float d=length(dFdx(p))+length(dFdy(p));return f+.018*(1.-smoothstep(.0006,.0022,d))*(sin(p.y*2600.)+sin((p.x+p.z)*2600.));}`;
export const flagT={value:0};
export const cloth=(c,{dirt,wave,joined,...o}={})=>patch(Woven({color:c,roughness:.93,sheen:.10,sheenRoughness:.6,sheenColor:C(c).lerp(C('#ffffff'),.35),side:THREE.DoubleSide,...o}),{pars:FIB,...(joined?{vpars:'uniform float uFl;attribute vec2 aW;attribute vec3 aZ;',vert:'float fw=aW.x,fp=aW.y;transformed+=aZ*sin(fw*2.6-uFl*6.5+fp)*.13*fw;transformed.y+=sin(fw*1.9-uFl*5.2+fp)*.05*fw;'}:wave?{vpars:'uniform float uFl;',vert:'float fw=abs(position.x),fp=modelMatrix[3].x*1.7+modelMatrix[3].z;transformed.z+=sin(fw*2.6-uFl*6.5+fp)*.13*fw;transformed.y+=sin(fw*1.9-uFl*5.2+fp)*.05*fw;'}:{}),
    color:`float we=fbm(vP*7.),wf=fbm(vP*37.);vec3 dc=diffuseColor.rgb*(.55+.55*we+.35*wf);dc=mix(dc,vec3(dot(dc,vec3(.33)))*1.25,.18*we);dc=mix(dc,vec3(.23,.165,.105),clamp(smoothstep(1.15,.35,vP.y+we*.5)*uDirt*.55+smoothstep(.55,.8,we)*.30,0.,.75));diffuseColor.rgb=dc;`,normal:bumpBy('clH','.034')},{uDirt:{value:dirt??1},uFl:flagT},joined?'flags':wave?'flag':'cloth');
export const metal=(c='#a8782e',r=.36)=>patch(new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:1.}),{pars:`float mtH(vec3 p){return smoothstep(0.,.30,crack(p*62.))*.8+fbm(p*20.)*1.2;}`,color:`float w=fbm(vP*17.),w2=fbm(vP*70.);diffuseColor.rgb*=.50+.75*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.075,.045),smoothstep(.52,.72,w*.5+w2*.5)*.55);`,rough:`roughnessFactor+=.34*(1.-w)+.12*w2;`,normal:bumpBy('mtH','.0016')},{},'metal');
export const ivory=(u={uB:{value:0},uC:{value:0}})=>Object.assign(patch(new THREE.MeshStandardMaterial({color:'#c9b48c',roughness:.42}),{color:`float g=fbm(vP*vec3(4.,30.,30.));diffuseColor.rgb*=.74+.42*g;diffuseColor.rgb=mix(vec3(.34,.20,.10),diffuseColor.rgb,smoothstep(2.1,2.55,vP.x));float bx=vP.x+(vn(vP*31.)-.5)*.10;if(vP.z*uB>0.&&bx>2.72)discard;diffuseColor.rgb*=1.-uC*.85*smoothstep(.05,.0,crack(vP*vec3(7.,12.,12.)))*smoothstep(2.4,2.6,vP.x);`,pars:'uniform float uB,uC;'},u,'ivory'),{u});
export const plain=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:C(c),roughness:r,metalness:m});

// War cloth: field colour, gold border with a running diamond pattern, fringe. uv.x along the back, uv.y -1..1 down the sides.
// Gold set with rubies and emeralds: stones sit in the larger cells of a chased pattern
export const jewel=(c='#b27f30',k=15)=>patch(new THREE.MeshStandardMaterial({color:c,roughness:.30,metalness:1,side:THREE.DoubleSide}),{pars:`vec4 cell(vec3 p){vec3 i=floor(p),f=fract(p),b=vec3(0.);float d=9.,e=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),r=g+.5+(h33(i+g)-.5)*.62-f;float q=dot(r,r);if(q<d){e=d;d=q;b=i+g;}else if(q<e)e=q;}return vec4(sqrt(d),sqrt(e)-sqrt(d),h31(b),h31(b+7.));}
float jwH(vec3 p){vec4 c=cell(p*${k.toFixed(1)});float s=step(.62,c.z);return smoothstep(0.,.16,c.y)*.7+s*sqrt(max(0.,1.-c.x*c.x*9.))*1.3+(1.-s)*(.5+.5*cos(c.x*26.))*.35;}`,
  color:`vec4 ce=cell(vP*${k.toFixed(1)});float st=step(.62,ce.z)*smoothstep(.33,.29,ce.x);float w=fbm(vP*17.);diffuseColor.rgb*=.55+.7*w;diffuseColor.rgb=mix(vec3(.10,.065,.035),diffuseColor.rgb,smoothstep(.0,.14,ce.y)*.85+.15);diffuseColor.rgb=mix(diffuseColor.rgb,ce.w<.62?vec3(.42,.012,.022):vec3(.012,.20,.085),st);`,
  rough:`roughnessFactor=mix(roughnessFactor+.25*(1.-w),.06,st);`,metal:`metalnessFactor=mix(metalnessFactor,0.,st);`,normal:bumpBy('jwH','.0042')},{},'jewel'+k);
// Coat of overlapping gilt scales on dyed leather, with a broad gold hem
export const scales=(c)=>patch(new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.6,side:THREE.DoubleSide}),{pars:`vec4 scl(vec3 p){vec2 q=vec2(atan(p.z,p.x+.02)*7.6,p.y*34.);float r=floor(q.y);q.x+=.5*mod(r,2.);vec2 f=vec2(fract(q.x)-.5,fract(q.y));float e=length(vec2(f.x*1.9,(f.y-1.)*.98));return vec4(f,e,h31(vec3(floor(q.x),r,3.)));}
float scH(vec3 p){vec4 s=scl(p);return smoothstep(1.02,.86,s.z)*(.45+.55*(1.-s.y));}`,
  color:`vec4 sc=scl(vP);float ed=smoothstep(.70,.78,sc.z)*smoothstep(1.02,.96,sc.z);vec3 gd=vec3(.42,.245,.075);diffuseColor.rgb=mix(diffuseColor.rgb*(.55+.7*sc.w),gd,.18+.82*ed);diffuseColor.rgb*=mix(.25,1.,smoothstep(1.04,.90,sc.z))*(.7+.5*fbm(vP*9.));`,metal:`metalnessFactor=mix(.35,1.,ed);`,rough:`roughnessFactor=mix(.52,.34,ed);`,normal:bumpBy('scH','.0060')},{},'scales');
export function trapping(field,border,alt,J={value:new THREE.Vector3()}){return patch(Woven({color:'#ffffff',roughness:.92,sheen:.08,sheenRoughness:.6,side:THREE.DoubleSide}),{vpars:LOOSE,vert:'transformed+=uJ*1.7*smoothstep(2.5,1.35,position.y);',pars:`varying vec2 vT;uniform vec3 cF,cB,cA;`+FIB,
  color:`vec2 u=vec2(vT.x*1.82,(1.-abs(vT.y))*2.0);float e=min(min(u.x,1.82-u.x),u.y),we=.66+.75*fbm(vP*13.),gm=0.;vec3 b=cF;
 vec2 w=u*4.2;float od=mod(floor(w.y),2.);w.x+=.5*od;vec2 g=fract(w)-.5;float r=length(g),an=atan(g.y,g.x);                                   // lotus rosettes joined by vines
 float pe=.25+.075*cos(an*8.),ro=smoothstep(.02,.0,abs(r-pe)-.014)+smoothstep(.02,0.,abs(r-.12)-.010)+step(r,.055)+step(abs(fract(an*8./6.2832)-.5),.06)*step(.13,r)*step(r,pe);
 float vi=smoothstep(.018,.0,abs(g.y-.10*sin(g.x*12.566))-.006)*step(.34,r)+smoothstep(.02,0.,length(vec2(abs(g.x)-.42,g.y-.16))-.035)+smoothstep(.02,0.,length(vec2(abs(g.x)-.42,g.y+.16))-.035);
 float inn=step(.34,e);gm=clamp(ro+vi,0.,1.)*inn;b=mix(b,cA,step(r,pe)*step(.13,r)*inn);float bd=step(e,.33);b=mix(b,cA,bd);
 vec2 h=fract(vec2(u.x+u.y,u.x-u.y)*6.)-.5;float dm=max(abs(h.x),abs(h.y));gm=max(gm,bd*step(.11,e)*step(e,.285)*(step(dm,.12)+step(.20,dm)*step(dm,.31)));gm=max(gm,step(abs(e-.31),.018)+step(abs(e-.095),.012));
 vec2 o=vec2(fract((abs(u.y-e)<.001?u.x:u.y)*11.)-.5,(e-.05)*11.);gm=max(gm,step(length(o),.30));
 float fr=step(u.y,.075);if(fr>.5&&fract(u.x*30.)>.70+.2*(u.y/.075))discard;gm=max(gm,fr);b=mix(b,cB,clamp(gm,0.,1.));b*=we*.92;b=mix(b,vec3(.23,.165,.105),clamp(smoothstep(.50,.80,fbm(vP*4.))*.26+smoothstep(1.7,1.2,vP.y)*.34,0.,.7));diffuseColor.rgb=b;`,metal:`metalnessFactor=clamp(gm,0.,1.)*.75;`,rough:`roughnessFactor=mix(roughnessFactor,.42,clamp(gm,0.,1.));`,normal:bumpBy('clH','.020')},{uJ:J,uDirt:{value:1},cF:{value:C(field)},cB:{value:C(border)},cA:{value:C(alt)}},'trap');}