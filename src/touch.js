// Thumbs instead of keys. Left: a stick, forward and back, up and down for the head. Right: flick to strike that way, hold to cut; a pad to guard, slid to the side to guard.
const el=(c,p,h='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;p.append(e);return e;};
export const COARSE=()=>matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).has('touch');
export class Touch{
  constructor(on){this.on=on;this.lane=null;this.held=[];this.clear();if(!on)return;document.body.classList.add('touch');
    const b=this.b=el('thumbs',document.body),L=el('zone left',b),R=el('zone right',b),st=this.st=el('stick',b,'<i></i>'),nub=st.firstChild,P=(c,t)=>el('pad '+c,b,`<b>${t}</b>`),push=P('push','တွန်း'),guard=P('guard','ကာ'),hook=P('hook','ချွန်း');
    const buzz=t=>{try{navigator.vibrate?.(t);}catch{}};
    // one thumb owns a control until it lifts: a second finger or a resting palm cannot take it over
    const track=(e,down,move,up,drop)=>{this.held.push(()=>{e.on=null;e.classList.remove('down');drop?.();});e.addEventListener('pointerdown',q=>{q.preventDefault();q.stopPropagation();if(e.on!=null)return;try{e.setPointerCapture(q.pointerId);}catch{}e.on=q.pointerId;e.x=q.clientX;e.y=q.clientY;e.t=performance.now();e.classList.add('down');down?.(q);});e.addEventListener('pointermove',q=>{if(e.on===q.pointerId)move?.(q.clientX-e.x,q.clientY-e.y);});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,q=>{if(e.on!==q.pointerId)return;e.on=null;e.classList.remove('down');up?.(q.clientX-e.x,q.clientY-e.y);});};
    const lane=(x,y,min=16)=>{if(Math.hypot(x,y)<min)return false;this.lane=y<-Math.abs(x)*.8?0:x<0?1:2;return true;};
    const rest=()=>{nub.style.transform='';st.style.left=st.style.top='';};   // a direction, once taken, is let go later than it was taken, so a thumb on the line does not make the head shake
    track(L,q=>{st.style.left=q.clientX+'px';st.style.top=q.clientY+'px';},(x,y)=>{const r=Math.hypot(x,y),k=Math.min(1,46/(r||1));nub.style.transform=`translate(${x*k}px,${y*k}px)`;const m=this.move,s=this.stance;this.move=x>(m>0?10:16)?1:x<-(m<0?10:16)?-1:0;this.stance=y<-(s===2?16:24)?2:y>(s===0?16:24)?0:1;},()=>{this.move=0;this.stance=1;rest();},rest);
    let hold=0,tap=0;track(R,()=>{clearTimeout(hold);hold=setTimeout(()=>{this.atk=true;R.held=true;buzz(12);},230);},(x,y)=>lane(x,y),(x,y)=>{clearTimeout(hold);if(R.held){R.held=false;this.atk=false;return;}lane(x,y);clearTimeout(tap);this.atk=false;tap=setTimeout(()=>{this.atk=true;buzz(8);tap=setTimeout(()=>{this.atk=false;},90);},20);},()=>{clearTimeout(hold);clearTimeout(tap);R.held=false;});
    track(guard,()=>{this.guard=true;buzz(8);},(x,y)=>lane(x,y,12),()=>{this.guard=false;});track(push,()=>{this.push=true;buzz(8);},null,()=>{this.push=false;});track(hook,()=>{this.hook=true;buzz(8);},null,()=>{this.hook=false;});
    b.addEventListener('contextmenu',e=>e.preventDefault());for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});}   // Safari zooms with two thumbs unless told not to
  // every control let go, with nothing left waiting to fire
  clear(){for(const f of this.held)f();Object.assign(this,{move:0,stance:1,push:false,atk:false,guard:false,hook:false});}
  show(v){this.b?.classList.toggle('on',v);this.clear();}
  // the same advice, in the words of whoever holds a phone
  say(t){if(!this.on)return t;const W={D:'▶',A:'◀',W:'▲',S:'▼',Space:'တွန်း',F:'ချွန်း',K:'ကာ',J:'ထိုး',R:'ဆင်လဲ'};return t.replace(/<kbd>(\w+)<\/kbd>/g,(m,k)=>W[k]?`<kbd>${W[k]}</kbd>`:m).replace(/mouse ကို အဲဒီဘက်ရွှေ့ပြီး ညာကလစ်ဖိ ကာပါ/,'ကာခလုတ်ကို ဖိပြီး အဲဒီဘက် ပွတ်ဆွဲပါ').replace(/ဘက်ကို mouse ရွှေ့ပြီး ဘယ်ကလစ် ထိုးပါ/,'ဘက်ကို ညာလက်မနဲ့ ပွတ်ထိုးပါ').replace(/<kbd>တွန်း<\/kbd> နှိပ်ပြီး/,'မျက်နှာပြင်ကို ထိပြီး');}}
