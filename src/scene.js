// The style picture: two kings duel on elephants. /?c=duel|kings|low|eye  &still=1 freezes one frame without the title
import * as THREE from 'three';
import {open,v,BLUE,RED} from './stage.js';
import {dust,time} from './world.js';
import {ribbons,fires,sparks,clods} from './grand.js';
import {POSES} from './poses.js';
export async function start(q){
  const {r,s,cam,cam3,fx,team,foot,ride,army,pyres,live,R,depth}=await open({still:q.get('still')}),P=Math.PI;
  const A=team(BLUE,'low',-2.62,.16,{up:.10,plant:['faL','haR','haL'],tint:'#574e46',alt:'#521611',para:'#a89a7c',lean:-.05,turn:-.24,hat:'#5a4a30',gBase:v(-.58,1.12,.22),gDir:v(1,.34,.10),h:[.72,1.30]});
  const Bt=team(RED,'high',2.62,Math.PI-.24,{up:-.18,plant:['haL','haR'],tint:'#4b423b',alt:'#16301f',para:'#8f6a26',lean:-.06,fl:-.36,turn:-.20,hat:'#5a1c12',dl:-.36,z:-.42,gBase:v(-.62,1.44,.36),gDir:v(1,.10,-.02),h:[.62,1.22]});
  // men frame the duel; the middle stays open for the beasts
  foot(BLUE,-7.4,3.3,.25,'thrust','shirt',{up:.30});foot(BLUE,-6.1,4.6,.40,'cut','bare',{tw:.1});foot(BLUE,-5.2,2.5,.12,'thrust','shirt',{up:.42});foot(BLUE,-4.2,4.3,.55,'guard','shirt');foot(BLUE,-2.7,2.7,.25,'cut','bare',{tw:.15});foot(BLUE,-1.5,3.9,.75,'fall','bare');foot(BLUE,-8.7,1.3,.1,'run','bare');
  foot(RED,.75,3.3,P+.5,'fall','bare',{c:{main:'#5a1c12'}});foot(RED,2.3,3.4,P-.30,'guard','mail');foot(RED,3.7,2.5,P-.2,'thrust','spear',{up:.36});foot(RED,4.9,4.2,P-.45,'cut','mail',{tw:-.1});foot(RED,6.0,2.7,P,'thrust','mail',{up:.44});foot(RED,7.3,4.0,P-.25,'cut','spear');foot(RED,8.7,2.2,P-.1,'thrust','mail',{up:.38});
  foot(RED,2.4,-2.9,P+.15,'cut','spear');foot(RED,.8,-3.6,P,'thrust','mail');foot(RED,1.5,-4.8,P,'cut','mail');foot(BLUE,-.9,-3.3,-.1,'thrust','shirt',{up:.3});foot(BLUE,-2.0,-4.2,-.1,'cut','bare');foot(RED,6.6,-1.9,P,'thrust','mail',{up:.5});foot(RED,7.8,.6,P,'cut','spear');foot(BLUE,-7.3,-1.4,0,'thrust','bare',{up:.5});foot(BLUE,-6.6,.9,.1,'run','shirt');
  ride(BLUE,-8.3,2.6,.25,0,{sword:1,w:'shirt'});ride(BLUE,-9.6,-4.6,.05,3,{});ride(BLUE,-6.2,-8,.0,2,{w:'shirt'});ride(BLUE,-11.5,-11,.1,3,{sword:1});ride(RED,8.6,1.9,P-.22,3,{sword:1});ride(RED,7.4,-6.4,P+.1,1,{});ride(RED,10.2,-9.6,P,1,{sword:1});ride(RED,12.4,-5,P+.05,0,{});ride(RED,5.2,-12,P,2,{});
  army();
  // ---- dust
  const D=[];for(let i=0;i<34;i++){const x=-11+R()*22;D.push([x,.3+R()*.5,-2.2+R()*2.2,1.6+R()*1.8,.27,.25+R()*.3]);}for(let i=0;i<16;i++)D.push([-9+R()*18,.22,2.4+R()*3,1.2+R()*1.2,.26,.4]);for(let i=0;i<60;i++){const z=-5-R()*44;D.push([(-1+R()*2)*(12-z*.45),.6+R()*(1.6-z*.05),z,4+R()*7-z*.06,.20,.05+R()*.35]);}for(let i=0;i<9;i++)D.push([-1.4+R()*3,.5+R()*2.0,-1.8-R()*.6,2.4+R()*1.6,.26,.0]);for(const [x,z,k] of[[-11.5,-18,1],[14.4,-24,1],[-29,-53,1.7]])for(let i=0;i<9;i++)D.push([x-i*.75*k,2.6+i*1.45*k,z,(3+i*.85)*k,.50-.030*i,1.25]);for(let i=0;i<10;i++)D.push([-4.8+R()*9.6,.35+R()*.5,.6+R()*1.2,1.5+R()*1.3,.26,.35]);dust(fx,D,depth);
  fires(fx,[[-11.5,.2,-17,6.5],[-13.4,0,-17.4,4.6],[14.3,.2,-23,7.2],[16.4,0,-23.4,5],[-29,0,-52,10],[-5,0,-62,9],[26,0,-60,11]],depth);sparks(fx,420,depth);const dirt=clods(s,[[-1.9,.5],[-3.7,-.4],[-3.5,.6],[3.5,.2],[3.6,-.8]]);
  pyres();
  // ---- camera
  const still=q.get('still');if(!still){const h=document.createElement('h1');h.textContent='ဆင်စီးချင်း';document.body.append(h);}
  let mx=0,my=0,cx=0,cy=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;});
  const size=()=>{const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio,1.5,Math.sqrt(2.6e6/(w*h)));r.setPixelRatio(k);r.setSize(w,h);cam3.size(Math.round(w*k),Math.round(h*k));cam.aspect=w/h;cam.updateProjectionMatrix();};addEventListener('resize',size);size();
  const shot={duel:[-.2,1.15,14.6,.10,3.22,0],kings:[-.9,3.3,8.4,.55,4.05,0],low:[-4.9,.62,8.6,.6,3.2,0,1.1],eye:[-1.7,3.3,7.0,.85,3.95,-.2,1.2]}[q.get('c')||'duel'];
  const E=[A,Bt],foc=v(shot[3],shot[4],shot[5]);const step=t=>{time.value=t;ribbons.forEach(f=>f(t));dirt(t);live.forEach((m,i)=>{m.b.spine.rotation.y+=Math.cos(t*2.2+i*1.9)*.0022;m.g.position.y=Math.abs(Math.sin(t*2.2+i*1.9))*.012;});E.forEach((e,i)=>{const w=t*1.5+i*1.1,pu=Math.sin(w)*.5+Math.sin(w*2.3)*.2,p=e.pose0,b=e.b;const add=(k,x,y,z)=>{const a=p[k]||[0,0,0];b[k].rotation.set(a[0]+x,a[1]+y,a[2]+z);};
      add('root',0,0,pu*.012);add('neck',0,pu*.02,-pu*.022);add('head',pu*.012,pu*.03,pu*.035);for(let j=0;j<8;j++)add('t'+j,0,Math.sin(t*1.7-j*.5+i)*.035,Math.sin(t*1.3-j*.6+i*2)*.045);const f=Math.max(0,Math.sin(t*1.1+i*2))**3*.35;add('earL',0,f,0);add('earR',0,-f,0);add('tail',Math.sin(t*2+i)*.25,0,0);
      e.fit();e.k.b.chest.rotation.y=(i?-.20:-.24)+Math.sin(w*.8)*.03;e.a1.rotation.z+=Math.cos(t*3+i)*.002;e.a2.rotation.z-=Math.cos(t*3+i)*.002;});
    cx+=(mx-cx)*.04;cy+=(my-cy)*.04;const nar=Math.max(1,1.62/cam.aspect);cam.position.set(shot[0]+(still?0:Math.sin(t*.12)*.5+cx*1.3),shot[1]-(still?0:cy*.5),shot[2]*nar);cam.lookAt(shot[3],shot[4]+(nar-1)*.6,shot[5]);cam3.U.uFocus.value=cam.position.distanceTo(foc);cam3.U.uAp.value=shot[6]||1;cam3.render(s,fx,t);};
  if(still){step(2);step(2);document.title='ready';}else{const t0=performance.now();r.setAnimationLoop(n=>step((n-t0)/1000));}
  window.__r=r;window.__d={step,cam3,s,fx,cam,A,Bt};}
