// Everything written over the picture.
import {BEAT,breathLen,FAN} from './duel.js';
const el=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;p?.append(e);return e;};
const WEDGE=[[-150,-30],[158,232],[-52,22]].map(([a,b])=>{const P=(r,d)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)].map(x=>x.toFixed(1)).join(' ');return r=>`M${P(20,a)}A20 20 0 0 1 ${P(20,b)}L${P(r,b)}A${r} ${r} 0 0 0 ${P(r,a)}Z`;});
WEDGE[1]=r=>{const P=(r,d)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)].map(x=>x.toFixed(1)).join(' ');return `M${P(20,98)}A20 20 0 0 1 ${P(20,202)}L${P(r,202)}A${r} ${r} 0 0 0 ${P(r,98)}Z`;};
WEDGE[2]=r=>{const P=(r,d)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)].map(x=>x.toFixed(1)).join(' ');return `M${P(20,-22)}A20 20 0 0 1 ${P(20,82)}L${P(r,82)}A${r} ${r} 0 0 0 ${P(r,-22)}Z`;};
const dial=c=>`<svg viewBox="-40 -40 80 80" class="dial ${c}">${[0,1,2].map(i=>`<path class="z" d="${WEDGE[i](32)}"/><path class="f" d="${WEDGE[i](32)}"/>`).join('')}</svg>`;
const BARS=[['life','အသက်'],['sta','အား'],['nerve','စိတ်'],['tusk','အစွယ်'],['host','တပ်']];
const ST=['နိမ့်','လယ်','မြင့်'];
// a page is only touched where something changed: each write costs a phone a piece of its frame
const put=(e,k,v,f)=>{const c=e.__w??={};if(c[k]!==v){c[k]=v;f(e,v);}},css=(e,k,v)=>put(e,k,v,(e,v)=>{e.style[k]=v;}),cls=(e,v)=>put(e,'class',v,(e,v)=>e.setAttribute('class',v)),att=(e,k,v)=>put(e,k,v,(e,v)=>e.setAttribute(k,v));
export class Hud{
  constructor(calm=false){this.calm=calm;const h=this.h=el('div','hud',document.body);
    this.side=[0,1].map(i=>{const s=el('section','side '+(i?'foe':'me'),h);el('h2','',s,i?'ပြိုင်ဘက်မင်း':'သင့်မင်း');const b={};for(const [k,n] of BARS){const r=el('div','bar '+k,s);el('span','',r,n);const t=el('i','',r);b[k]={lag:el('u','',t),now:el('b','',t),r,v:100};}return b;});
    this.dials=[0,1].map(i=>{const d=el('div','dialbox',h,dial(i?'foe':'me'));return {d,z:[...d.querySelectorAll('.z')],f:[...d.querySelectorAll('.f')]};});
    const m=this.mid=el('div','mid',h);this.lad=[0,1].map(i=>{const l=el('div','ladder '+(i?'foe':'me'),m);return [2,1,0].map(s=>[s,el('span','',l,ST[s])]);});
    m.insertBefore(el('div','breath',null,`<svg viewBox="-50 -50 100 100"><circle class="win" r="40"/><circle class="ring" r="40"/><circle class="core" r="14"/></svg><kbd>Space</kbd>`),m.lastChild);this.ring=m.querySelector('.ring');this.core=m.querySelector('.core');this.win=m.querySelector('.win');this.br=m.querySelector('.breath');
    this.fans=el('div','orders fan',h);this.fanB=['ဝိုင်းထား','အော်ဟစ်','စည်တီး'].map((t,i)=>{const b=el('button','',this.fans,`<kbd>${i+1}</kbd>${t}<u></u>`);b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();this.onFan?.(i+1);};return b;});this.swapE=el('div','orders swap',h);el('button','',this.swapE,'<kbd>R</kbd>ဆင်လဲ').onpointerdown=e=>{e.stopPropagation();e.preventDefault();this.onSwap?.();};
    el('button','halt',h,'❚❚').onpointerdown=e=>{e.stopPropagation();dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));};el('div','turn',document.body,'ဖုန်းကို အလျားလိုက် လှည့်ပါ');
    this.msg=el('div','msg',h);this.hint=el('div','hint',h);this.veil=el('div','veil',document.body);this.show(false);}
  extra(d){this.h.classList.toggle('army',!!d.host);this.h.classList.remove('mount');}
  show(v){this.h.classList.toggle('on',v);}
  word(t,c=''){const e=el('span',c,this.msg,t);while(this.msg.children.length>3)this.msg.firstChild.remove();setTimeout(()=>e.remove(),1300);}
  tip(t){if(this.tipT!==t){this.tipT=t;this.hint.innerHTML=t;this.hint.classList.toggle('on',!!t);}}
  update(d,at,dt){const near=d.reach(),me0=d.f[0];if(d.host){for(const b of this.fanB)b.lastChild.style.setProperty('--c',(me0.fanT/FAN).toFixed(3));this.fans.classList.toggle('ready',!me0.fanT);}this.h.classList.toggle('mount',me0.spare>0&&!me0.swap);this.swapE.classList.toggle('ready',d.phase==='far');
    d.f.forEach((f,i)=>{for(const [k] of BARS){const b=this.side[i][k],x=Math.max(0,k==='host'?d.host?.[i]??0:f[k]);css(b.now,'width',x.toFixed(1)+'%');b.v=x>b.v?x:Math.max(x,b.v-dt*22);css(b.lag,'width',b.v.toFixed(this.calm?0:1)+'%');b.r.classList.toggle('low',x<28);}
      const D=this.dials[i],p=at[i];const seen=p.on&&near&&!d.end;css(D.d,'opacity',seen?1:0);if(seen||!this.calm)css(D.d,'transform',`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`);
      for(let l=0;l<3;l++){const a=f.act&&f.act.lane===l;cls(D.z[l],'z'+(f.guard&&f.lane===l?' guard':f.lane===l?' at':''));const u=a?Math.min(1,f.act.t/({thrust:.5,cut:.9,hook:.6})[f.act.k]):0;cls(D.f[l],'f'+(a?' go '+f.act.k:''));css(D.f[l],'transform',`scale(${a?(.62+.38*u).toFixed(3):0})`);}
      D.d.classList.toggle('broken',f.open>0||f.stag>0);
      for(const [s,e] of this.lad[i])cls(e,(f.st===s&&!f.mt?'on ':'')+(f.mt&&f.to===s?'to ':'')+(f.st===s&&f.mt?'from':''));});
    const me=d.f[0],s=Math.min(me.breath,1-me.breath)*breathLen(me),lock=d.phase==='lock'&&!d.end;this.mid.classList.toggle('dim',!lock);this.h.classList.toggle('over',!!d.end);const c=1-Math.min(1,s/(breathLen(me)/2));if(lock||!this.calm)att(this.ring,'r',(18+22*(1-c)).toFixed(this.calm?0:1));att(this.win,'r',(18+22*BEAT/(breathLen(me)/2)).toFixed(1));this.br.classList.toggle('now',s<BEAT&&lock&&!me.cool);}
  panel(html,on,look=''){this.veil.className='veil '+look;this.veil.innerHTML=html;this.veil.classList.add('on');for(const b of this.veil.querySelectorAll('button'))b.onclick=()=>on(b.dataset.k);this.veil.querySelector('button')?.focus();if(look==='page')this.veil.scrollTop=0;}
  close(){this.veil.classList.remove('on');}}
