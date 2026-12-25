// The night before: the same field after dark, one fire, the king's elephant with its trappings off, and its keeper.
import * as THREE from 'three';
import {v,BLUE,place,held,toHand} from './stage.js';
import {NIGHT} from './render.js';
import {fires} from './grand.js';
import {plain,cloth} from './mats.js';
import {dust} from './world.js';
const P=Math.PI;
export function camp(o){                                                  // o: scene pieces from game.js; hide: what belongs to the day only
  const {s,fx,A,B,foot,live,depth,hide,R}=o,lamps=s.children.filter(l=>l.isDirectionalLight).sort((a,b)=>b.castShadow-a.castShadow),[sun,rim,fill]=lamps,day=lamps.map(l=>[l.color.clone(),l.intensity]),env=s.environmentIntensity,g=new THREE.Group();s.add(g);
  const M=(geo,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q;};
  // tents: a ridge pole and two sheets
  const tent=(x,z,ry,k,c)=>{const t=new THREE.Group(),w=2.1,h=2.3,l=4.2,q=new THREE.PlaneGeometry(Math.hypot(w,h),l,6,8),a=q.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,-Math.cos(a.getX(i)/Math.hypot(w,h)*P)*.05+Math.sin(a.getY(i)*3.1+x)*.03);q.computeVertexNormals();const m=cloth(c);for(const d of[-1,1]){const e=new THREE.Mesh(q.clone().rotateX(-P/2),m);e.rotation.z=-d*Math.atan2(h,w);e.position.set(d*w/2,h/2,0);t.add(e);}
    const wood=plain('#2c1a10',.8);t.add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,l+.5,8).rotateX(P/2).translate(0,h,0),wood));for(const e of[-1,1])t.add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,h+.3,8).translate(0,h/2,e*l/2),wood));for(const e of[-1,1]){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(e<0?[-w,0,-l/2+.1,w,0,-l/2+.1,0,h,-l/2+.1]:[-w,0,l/2-.1,-w*.25,0,l/2-.1,0,h,l/2-.1,w,0,l/2-.1,0,h,l/2-.1,w*.25,0,l/2-.1],3));b.computeVertexNormals();t.add(new THREE.Mesh(b,m));}t.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true;});t.position.set(x,0,z);t.rotation.y=ry;t.scale.setScalar(k);g.add(t);};
  tent(-7.5,-6.5,.5,1.15,'#6e6350');tent(9.5,-8.5,-.5,1.1,'#5d5444');tent(-15,-12,.2,1.2,'#6e6350');tent(17,-15,-.3,1.2,'#5a4c3c');tent(2.5,-15,.05,1.3,'#4a5268');
  // the fire and what lies round it
  const F=v(6.9,0,3.1),bark=plain('#1a0f08',1),ash=plain('#2a2420',1);for(let i=0;i<9;i++){const a=i/9*6.283,l=M(new THREE.CylinderGeometry(.055,.075,1.25,7).rotateZ(P/2-.42).translate(-.45,.22,0),bark,F.x,0,F.z);l.rotation.y=a+(R()-.5)*.4;}for(let i=0;i<13;i++){const a=i/13*6.283,q=M(new THREE.IcosahedronGeometry(.15+R()*.07,1),ash,F.x+Math.cos(a)*.86,.06,F.z+Math.sin(a)*.86);q.rotation.set(R()*6,R()*6,0);}
  const clay=plain('#5a2d1a',.75),J=[[0,0],[.24,.02],[.40,.26],[.42,.48],[.30,.74],[.17,.84],[.18,.92],[.24,.98]].map(a=>new THREE.Vector2(...a));M(new THREE.LatheGeometry(J,28),clay,-2.3,0,2.5);M(new THREE.LatheGeometry(J,28).scale(.8,.8,.8),clay,-3.0,0,2.2);
  const cane=plain('#5f6a2c',.6),leaf=plain('#4d5a22',.9);for(let i=0;i<16;i++){const q=M(new THREE.CylinderGeometry(.026,.03,1.9,6).rotateZ(P/2),cane,4.9+(R()-.5)*.3,.05+.05*(i%4),1.9+(i%4)*.07+R()*.1);q.rotation.y=(R()-.5)*.24;}for(let i=0;i<14;i++){const q=M(new THREE.PlaneGeometry(.9,.05),leaf,5.9+R()*.5,.08+R()*.2,1.95+R()*.3);q.rotation.set(R()*3,(R()-.5)*.9,(R()-.5)*.5);leaf.side=2;}
  const n0=fx.children.length;fires(fx,[[F.x,.05,F.z,1.25],[F.x+.18,.05,F.z-.15,.95],[-10,0,-15,1.1],[13.5,0,-19,1.3],[-24,0,-28,1.5],[27,0,-33,1.6],[4,0,-39,1.6]],depth);
  dust(fx,Array.from({length:9},(_,i)=>[F.x+.15*i,1.6+i*.75,F.z-.1*i,1+i*.42,.15-.012*i,.9]),depth);const flames=fx.children.slice(n0);
  // the two lamps that game.js keeps dark by day
  const lit=s.children.filter(l=>l.isPointLight),[glow,far]=lit,was=lit.map(l=>[l.position.clone(),l.intensity,l.distance,l.color.clone()]);
  // the keeper and the king, on foot
  const man=(c,w)=>{const m=foot(BLUE,0,0,0,'',w,{c});live.splice(live.indexOf(m),1);return m;},K=man({skin:'#a87d5c',hat:'#5a4a30'},'bare'),king=man({skin:'#dcbda0',royal:true,wear:undefined},'mail');
  const reed=new THREE.Mesh(new THREE.CylinderGeometry(.024,.028,1.1,7),cane);reed.castShadow=true;K.g.add(reed);const brush=new THREE.Mesh(new THREE.SphereGeometry(.10,12,8).scale(1.3,.6,.8),plain('#7a5a30',1));brush.castShadow=true;K.g.add(brush);
  const guards=[[-4.2,-4.6,.3],[11.2,-3.4,2.6]].map(([x,z,ry])=>{const m=foot(BLUE,x,z,ry,'watch','shirt');live.splice(live.indexOf(m),1);return m;});
  const bones=Object.values(A.b).filter(b=>b.isBone),worn=[];for(const b of bones)for(const c of b.children)if(!c.isBone&&!c.getObjectByProperty('isBone',true)&&!Object.values(A.m).includes(c))worn.push(c);for(const m of[A.k,A.f,A.d])if(!worn.includes(m.g))worn.push(m.g);for(const k of['cloth','plate','harness','bells','tassels'])if(A.m[k])worn.push(A.m[k]);
  let on=false,act='rest',t0=0;const people=[K.g,king.g,...guards.map(m=>m.g)];
  const stand=(m,x,z,ry,lean=0)=>{m.g.position.set(x,0,z);m.g.rotation.set(0,ry,0);m.b.hips.position.y=m.rest.hips.y-.02;m.rot('spine',0,0,-lean*.5);m.rot('chest',0,0,-lean*.4);m.rot('head',0,0,lean*.3);m.foot('L',v(.12,.085,-.14));m.foot('R',v(-.09,.085,.14));};
  const api={get on(){return on;},K,king,fire:F,
    set(x){on=x;NIGHT.value=x?1:0;g.visible=x;for(const f of flames)f.userData.off=!x;for(const h of hide)h.visible=!x;for(const p of people)p.visible=x;king.g.visible=false;B.g.visible=!x;for(const w of worn)w.visible=!x;s.environmentIntensity=x?.17:env;
      if(x){glow.position.set(F.x-.5,1.25,F.z);glow.distance=30;glow.color.set('#ffa15c');far.position.set(-10,1.3,-14.4);sun.color.set('#ffb47c');rim.color.set('#6f8fd0');rim.intensity=.9;fill.color.set('#5f7fc0');fill.intensity=.55;}else {lamps.forEach((l,i)=>{l.color.copy(day[i][0]);l.intensity=day[i][1];});lit.forEach((l,i)=>{l.position.copy(was[i][0]);l.intensity=was[i][1];l.distance=was[i][2];l.color.copy(was[i][3]);});}},
    lampDir:v(.70,.33,.74),
    act(a,T=0){act=a;t0=T;},
    // T: seconds, beat: 0..1 how hard he is working right now
    update(T,beat=0){if(!on)return;const f=.82+.10*Math.sin(T*11.3)+.07*Math.sin(T*17.9+1)+.06*Math.sin(T*29.1+2);sun.intensity=2.3*f;glow.intensity=64*f;far.intensity=30*(.85+.15*Math.sin(T*9));
      const b=Math.sin(T*1.7)*.012,w=Math.sin(T*3.4)*(.35+.65*beat);reed.visible=act==='feed'||act==='meal';brush.visible=act==='wash';king.g.visible=act==='king';
      if(act==='wash'){stand(K,-.15,1.36,P/2+.35,.10);const h=v(.50,1.78+w*.16,.18+w*.10);K.hand('R',h);K.hand('L',v(.44,1.18,-.22));brush.position.copy(h).add(v(.07,0,0));}
      else if(act==='feed'||act==='meal'){stand(K,act==='meal'?3.75:4.45,.80,P-.24,.05);const h=v(.56,1.28+beat*.18,.10);K.hand('R',h);K.hand('L',v(.40,1.18,-.10));reed.position.copy(h).add(v(.22,.10,-.02));reed.rotation.set(.1,0,-1.05);}
      else if(act==='ring'){stand(K,2.96,.94,P/2+.10,.02);K.hand('R',v(.38,1.86+w*.03,.13));K.hand('L',v(.38,1.80-w*.03,-.12));}
      else if(act==='song'){stand(K,3.12,.56,P/2+.75,.03);K.hand('R',v(.44,1.50+b*2,.20));K.hand('L',v(.40,1.34+b*2,-.12));}
      else if(act==='king'){stand(K,3.75,1.75,.10,.12);K.hand('R',v(.20,1.12,.14));K.hand('L',v(.20,1.12,-.10));stand(king,5.75,1.85,P-.05,-.02);king.hand('R',v(.10,.96,.26));king.hand('L',v(.16,1.02,-.24));king.rot('chest',0,0,.02+b);}
      else{stand(K,5.0,2.2,P-.9,.06);K.hand('R',v(.16,.92,.24));K.hand('L',v(.16,.92,-.24));}
      K.rot('chest',0,act==='wash'?w*.10:0,-.05+b);}};
  api.set(false);return api;}
