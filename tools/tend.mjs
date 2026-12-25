// The keeper's work, frame by frame without drawing: does anything jump, do the hands reach, is the cane always held by someone? node tools/tend.mjs
import {browser} from './player.mjs';
const b=await browser(640,360,55,'tend');let bad=0;await b.go(`http://localhost:${process.env.PORT||5250}/?beat=wash&still=.2&ch=4`);
const r=await b.run(async()=>{while(document.title!=='ready')await new Promise(r=>setTimeout(r,50));const R=__g.cam3.render,out=[];__g.cam3.render=()=>{};
  for(const k of['wash','feed','meal','ring','song']){__g.shot(k);for(let i=0;i<30;i++)__g.frame(1/60);const hit=[1,3.7,4.9,8],miss=[10.5],o={k,palm:0,tip:0,cane:0,reachR:0,reachL:0,trunk:0,loose:0,at:{}};let p=null;const up=(n,x,t)=>{if(x>o[n]){o[n]=x;o.at[n]=+t.toFixed(2);}};
    for(let i=0;i<720;i++){const t=i/60;if(hit.length&&hit[0]<=t){hit.shift();if(k!=='meal')__g.tend(k,true);}if(miss.length&&miss[0]<=t){miss.shift();if(k!=='meal')__g.tend(k,false);}__g.frame(1/60);const n=__g.night.now;
      if(p){up('palm',Math.max(n.palmR.distanceTo(p.palmR),n.palmL.distanceTo(p.palmL))*60,t);up('tip',n.tip.distanceTo(p.tip)*60,t);n.canes.forEach((c,j)=>{if(c.seen&&p.canes[j].seen&&!(c.len>.9&&p.canes[j].len<.5))up('cane',c.at.distanceTo(p.canes[j].at)*60,t);});}
      if(t<10.4)up('reachR',n.palmR.distanceTo(n.want.R),t);if(t<10.4)up('reachL',n.palmL.distanceTo(n.want.L),t);if(k==='feed'||k==='meal'){up('trunk',__g.rig[0].miss,t);for(const c of n.canes)if(c.seen){const far=q=>{const d=q.clone().sub(c.at).applyQuaternion(c.q.clone().invert());return Math.hypot(d.x,Math.max(0,Math.abs(d.y)-.62*c.len),d.z);};up('loose',Math.min(far(n.palmR),far(n.palmL),far(n.tip),far(n.mouth)),t);}}p=n;}
    o.turns=p.turns;o.done=p.done;o.wet=+p.wet.toFixed(2);for(const n in o)if(typeof o[n]==='number')o[n]=+o[n].toFixed(2);out.push(o);}
  __g.cam3.render=R;return out;});
for(const o of r||[]){const f=[];if(o.palm>9)f.push('hand jumps');if(o.tip>9)f.push('trunk jumps');if(o.cane>9)f.push('cane jumps');if(o.reachR>.14||o.reachL>.14)f.push('hand cannot reach');if(o.trunk>.12)f.push('trunk cannot reach');if(o.loose>.12)f.push('cane in the air');if(o.k==='wash'&&(o.done<4||o.wet<.9))f.push('not wet');if(o.k==='ring'&&o.turns<4)f.push('cord not wound');if(f.length)bad++;console.log(f.length?'FAIL':'ok  ',o.k.padEnd(5),f.join(', '),JSON.stringify(o));}
await b.close(bad||b.errors||!r?1:0);
