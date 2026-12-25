// Plays chapter 4 from the title to the chronicle page with key and mouse events.
// node tools/story.mjs [folder for pictures] [option=value ...]
//   size=1600x900  read=350 (ms on each line)  care=wash,feed,ring|song  vow=1|2  after=1|2
//   Without `force` nothing is touched but keys. To see every branch quickly:
//   force=tusk|life|nerve|sta empties the rival's meter 4 s into each bout, lose=n loses the first n bouts,
//   fast=n lets n moments pass for each one drawn (for checking branches, not for timing),
//   skip=1 presses the skip button, pause=1 pauses and resumes in the talk and in the bout, dawn=1 stops at dawn, reloads the page and goes on from there, from=dawn leaves the night out
import {mkdirSync} from 'node:fs';import {browser,bout} from './player.mjs';
const [dir,...rest]=process.argv.slice(2),o={size:'1600x900',read:350,care:'wash,feed,ring',vow:1,after:1,lose:0,...Object.fromEntries(rest.map(x=>x.split('=')))},[w,h]=o.size.split('x').map(Number);if(dir)mkdirSync(dir,{recursive:true});
const b=await browser(w,h,o.force?58:240,`story-${o.from||''}-${o.force||'whole'}`);
const play=async(o,bout)=>{if(o.fast>1){const g=()=>{const f=__g.cam3.render;__g.cam3.render=()=>{};for(let i=1;i<o.fast;i++)__g.frame(1/60);__g.cam3.render=f;requestAnimationFrame(g);};g();}
  const nap=t=>new Promise(r=>setTimeout(r,t)),K=(c,t='keydown')=>dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true,cancelable:true})),$=s=>document.querySelector(s),log=window.__log={lines:0,seen:[],bouts:[],care:[],t0:performance.now()},pic=async n=>{if(!o.pics)return;window.__pic=n;while(window.__pic)await nap(20);};
  while(!$('.veil.on button'))await nap(50);if(!o.resumed)await pic('title');$(`.veil button[data-k="${o.resumed?'dawn':'4'}"]`).click();const cares=o.care.split(','),names=['ရေချိုး','ကြံကျွေး','အစွယ်ကွင်း','သီချင်း'],key=['wash','feed','ring','song'];let last='',paused=0,n=0,q=0,shots=0;
  const esc=async()=>{const x=$('.say p')?.textContent,t=__g.d.t;K('Escape');await nap(500);const ok=__g.mode()==='pause'&&$('.veil.on')&&__g.d.t===t&&$('.say p')?.textContent===x;await pic('pause'+paused);$('.veil button[data-k="go"]').click();await nap(80);log.seen.push('pause '+(ok&&__g.mode()!=='pause'?'ok':'BAD'));};
  for(;;){await nap(25);
    if(__g.mode()==='play'){const k=n++;if(o.pause&&paused<2){paused=2;await nap(700);await esc();}const r=await bout(150000,o.force||k<o.lose?(d,t)=>{if(t>4000){if(k<o.lose)d.f[0].life=0;else{d.f[1][o.force]=0;if(o.force==='sta')d.f[1].kneels=2;}}else if(t>3000&&!d.p1){d.p1=1;pic('bout'+k);}}:(d,t)=>{const m=__g.bout?.n;if(m!==d.pn){d.pn=m;setTimeout(()=>pic('stage'+m),900);}});log.bouts.push({...r,stage:__g.bout?.n,rams:__g.bout?.rams});await nap(900);await pic('end'+k);while(__g.mode()==='play')await nap(50);continue;}
    if($('.veil.page.on')){await nap(500);await pic('page');log.page=$('.veil table').innerText.replace(/\s+/g,' ');log.seconds=Math.round((performance.now()-log.t0)/1000);log.saved=localStorage.getItem('duel4');return log;}
    if($('.veil.on')&&__g.mode()==='story'){await nap(300);await pic('lost');log.seen.push('lost panel');$('.veil button[data-k="go"]').click();continue;}
    if($('.opts.on')){await nap(300);const B=[...document.querySelectorAll('.opts button')];await pic('ask'+q++);let i=0;if(q<=3&&!o.resumed){const want=names[key.indexOf(cares.shift())];i=B.findIndex(x=>x.textContent.includes(want));}else i=(B[0].textContent.includes('ကြောက်ပါတယ်')?o.vow:o.after)-1;log.seen.push(B[i].querySelector('span').firstChild.textContent);B[i].click();await nap(60);continue;}
    if($('.task.on')){if($('.task .breath.now')){if(!log.care.length||log.care.at(-1).done){log.care.push({n:0});await pic('care'+log.care.length);await nap(30);}K('Space');await nap(700);const D=[...document.querySelectorAll('.dots i')];log.care.at(-1).n=D.filter(x=>x.className==='yes').length;if(D.every(x=>x.className))log.care.at(-1).done=1;}continue;}
    if($('.card.on')){const c=$('.card').textContent;if(c!==last){last=c;await nap(500);await pic('card'+shots++);if(o.dawn&&!o.resumed&&localStorage.getItem('duel4'))return {...log,dawn:1};}await nap(100);continue;}
    if($('.say.on')&&!$('.opts.on')){const t=$('.say p').textContent;if(t!==last){last=t;log.lines++;if(o.pause&&!paused){paused=1;await nap(300);await esc();}await nap(+o.read);if(o.pics&&(o.all||log.lines%4===1))await pic('line'+String(log.lines).padStart(2,'0'));if(o.skip&&$('.skip.on')){log.seen.push('skip');$('.skip').click();continue;}K('Space');}else K('Space');await nap(120);}}};
let on=true;(async()=>{while(on){const n=await b.run(()=>window.__pic||'');if(n&&dir){await b.picture(`${dir}/${n}.png`);await b.run(()=>{window.__pic='';});}await new Promise(r=>setTimeout(r,60));}})();
b.late=async()=>console.log('so far',JSON.stringify(await b.run(()=>({mode:__g.mode(),...__log}))));
await b.go('http://localhost:5250/');await new Promise(r=>setTimeout(r,500));if(!o.from)await b.run(()=>{localStorage.removeItem('duel4');document.querySelector('.veil button[data-k="dawn"]')?.remove();});
if(o.from){await b.run(()=>localStorage.setItem('duel4',JSON.stringify({at:'dawn',care:{wash:1,feed:1,ring:.5},vow:'true'})));await b.go('http://localhost:5250/?dawn');}
let r=await b.run(play,{...o,pics:!!dir,resumed:o.from?1:0},bout);console.log(JSON.stringify(r,null,1));
if(r?.dawn){await b.go('http://localhost:5250/?again');await new Promise(r=>setTimeout(r,500));r=await b.run(play,{...o,pics:!!dir,resumed:1},bout);console.log(JSON.stringify(r,null,1));}
on=false;console.log(b.errors?b.errors+' errors':'no errors');await b.close(b.errors||!r?.page?1:0);
