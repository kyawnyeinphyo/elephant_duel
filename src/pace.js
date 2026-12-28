// Keeps the picture moving evenly: chooses how many dots to draw and how often, from how long the last frames took. ?fps=1 shows what it does.
// A frame that is now early, now late looks worse than a slower one that always comes on time. So a phone that cannot fill every turn of its screen takes every second or third.
import {LOOK,LITE,BARE} from './look.js';
const mid=(a,k=.5)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*k)];
export async function beat(){const t=[];let l=0;for(let i=0;i<16;i++)await new Promise(ok=>requestAnimationFrame(n=>{if(l)t.push(n-l);l=n;ok();}));return Math.min(34,Math.max(4,mid(t,.4)));}   // one turn of an idle screen, in ms
export class Pace{
  constructor(turn,set){const goal=BARE?11:22;this.turn=turn;this.set=set;this.every=Math.max(1,Math.ceil(goal/turn-.15));this.low=BARE?.55:.5;this.first=this.scale=BARE?.8:.85;this.top=1;this.at=-1e9;this.w=[];this.good=0;this.rest(1200);set(this.scale);}
  // loading and changes of scene are slow for other reasons, and are not counted
  rest(ms=700){this.deaf=performance.now()+ms;this.w.length=0;}
  // true when this turn of the screen should be drawn; goes by the clock, so that a turn missed under load is not waited for twice
  due(n){if(n-this.at<this.turn*(this.every-.5))return false;this.at=n;return true;}
  took(dt){if(performance.now()<this.deaf||dt>400)return;this.w.push(dt);if(this.w.length<30)return;const want=this.turn*this.every,late=this.w.filter(x=>x>want+this.turn*.5).length/30;this.w.length=0;
    if(late>.2){this.good=0;this.top=Math.min(this.top,this.scale*.96);if(this.scale>this.low+.01){this.to(Math.max(this.low,this.scale*(late>.6?.78:.88)));}else if(this.turn*(this.every+1)<51){this.every++;this.top=1;this.to(this.first);}}
    else if(late<.04&&++this.good>=10&&this.scale<this.top-.02){this.good=0;this.to(Math.min(this.top,this.scale*1.08));}}
  to(s){this.scale=s;this.set(s);this.rest(250);}}
// a small sign with the numbers, to be read off a real phone
export function sign(r){const e=document.createElement('pre');e.style.cssText='position:fixed;left:50%;top:52px;transform:translateX(-50%);z-index:20;margin:0;padding:4px 8px;font:11px/1.35 monospace;color:#fff;background:#000b;pointer-events:none;white-space:pre';document.body.append(e);
  const gl=r.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),name=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).slice(0,60),t=[],j=[];let at=0;
  return (dt,js,p)=>{t.push(dt);j.push(js);const n=performance.now();if(n-at<1000||t.length<8)return;at=n;const s=t.reduce((a,b)=>a+b,0)/t.length;e.textContent=`${(1000/s).toFixed(0)} fps   95%: ${mid(t,.95).toFixed(0)} ms   js: ${mid(j).toFixed(1)} ms\nlook ${LOOK}   size ${p?p.scale.toFixed(2):'-'}   ${r.domElement.width}x${r.domElement.height}   screen ${p?(1000/p.turn).toFixed(0):'?'} Hz /${p?p.every:1}\n${name}`;t.length=j.length=0;};}
