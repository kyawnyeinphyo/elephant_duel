// What every chapter shares: the camera's places, the night's work, the way lines are played, the duel with its second tries, the chronicle page.
import {v} from './stage.js';
import {CARE} from './htaw.js';
export const E='ငထွေး',mm=n=>String(n).replace(/\d/g,c=>'၀၁၂၃၄၅၆၇၈၉'[c]);
const drift=(p,l,f,dx=.25,dz=0)=>(t,wd)=>({p:v(p[0]+dx*Math.min(t,14)*.25,p[1],p[2]*wd+dz*Math.min(t,14)*.25),l:v(...l),f});
// every place the camera can stand; also /?beat=<name>&still=1&ch=<chapter>
export const SHOTS={
  camp:{set:'night',act:'rest',cam:drift([10.4,1.0,9.4],[2.6,2.35,0],40,-.5)},
  wash:{set:'night',act:'wash',cam:drift([3.7,1.35,5.7],[.85,1.55,.5],36,-.2)},
  feed:{set:'night',act:'feed',cam:drift([5.35,1.35,5.9],[3.25,1.75,.3],36,-.2)},
  ring:{set:'night',act:'ring',cam:drift([5.4,1.72,.8],[2.9,1.6,.5],31,-.1)},
  song:{set:'night',act:'song',cam:drift([4.3,1.35,5.3],[2.95,1.68,.3],31,-.2)},
  king:{set:'night',act:'king',cam:drift([4.6,1.15,7.4],[4.6,1.38,1.4],31,.15)},
  armies:{set:'field',cam:drift([-27.5,1.0,8.2],[-9,3.3,-2.5],46,.8)},
  foe:{set:'field',cam:drift([8.4,.85,5.6],[15.4,3.7,0],41,.2)},
  steer:{set:'field',cam:drift([-23.6,1.6,6.4],[-15.2,3.6,-.6],38,.3)},
  me:{set:'field',cam:drift([-9.2,1.2,5.4],[-15.2,3.9,0],35,-.2)},
  between:{set:'field',cam:drift([0,1.3,15.5],[0,3.1,-4],50,.3)},
  home:{set:'night',act:'song',cam:drift([4.6,1.2,4.7],[3.0,1.72,.3],31,.15)},
  meal:{set:'night',act:'meal',cam:drift([8.8,1.2,7.0],[3.4,2.1,.4],36,-.2)}};
export const TASK={
  wash:['ရေချိုးပေးမယ်','တိုက်ပွဲမှာ ဆင်အား ပြန်တက် မြန်မယ်','ဖုန်နဲ့ ချွေးကို ဆေးပေးမယ်။ သူ အသက်ထုတ်ချိန်မှာ <kbd>Space</kbd> နှိပ်ပြီး ပွတ်ပါ။','ပုခုံးပေါ်က တင်းနေတဲ့ ကြွက်သားတွေ လျော့သွားတယ်။'],
  feed:['ကြံကျွေးမယ်','ဆင် မကြောက်လွယ်တော့ဘူး','ကြံတစ်ချောင်းချင်း ကျွေးမယ်။ သူ အသက်ထုတ်ချိန်မှာ <kbd>Space</kbd> နှိပ်ပြီး ကမ်းပေးပါ။','နှာမောင်းက ကျွန်တော့်လက်ကို အသာလေး ရစ်ပြီးမှ ကြံကို ယူသွားတယ်။'],
  ring:['အစွယ်ကွင်း စစ်မယ်','ကိုယ့်ဆင်အစွယ် ပိုခိုင်မယ်','အစွယ်က ကွင်းတွေကို တင်းမယ်။ သူ အသက်ထုတ်ချိန်မှာ <kbd>Space</kbd> နှိပ်ပြီး ရစ်ပါ။','ကွင်းတွေ ခိုင်သွားပြီ။ ဟိုဘက်က ဆင်ရဲ့ အစွယ်ကိုလည်း တစ်ယောက်ယောက် စစ်နေမှာပဲ။'],
  song:['သီချင်းညည်းပြမယ်','စိတ်ကုန်ခါနီးမှာ တစ်ကြိမ် ပြန်တည်ငြိမ်မယ်','အဖေ့ဆီက ရတဲ့သီချင်းကို ညည်းပြမယ်။ သူ အသက်ထုတ်ချိန်မှာ <kbd>Space</kbd> နှိပ်ပြီး လိုက်ညည်းပါ။','သူ့အသက်ရှူသံက ကျွန်တော့်သီချင်းနဲ့ တစ်သံတည်း ဖြစ်သွားတယ်။']};
export const cut=async(c,k,ms=420)=>{await c.tale.fade(true,ms);c.shot(k);await c.tale.fade(false,ms);};
// a black card, and the next place behind it
export const scene=async(c,shot,small,big='',ms=2400)=>{const T=c.tale;T.skip=false;await T.fade(true,700);c.shot(shot);await T.card(small,big,ms);await T.fade(false,1000);};
// lines: [who,text] speaks, {shot} cuts at once, {cut} cuts through black, {gong}, {trumpet} and {shout} sound
export async function speak(c,lines){for(const l of lines){if(Array.isArray(l))await c.tale.say(l[0],l[1]);else{const s=c.sound();if(l.cut)await cut(c,l.cut,l.ms);if(l.shot)c.shot(l.shot);if(l.gong)s?.gong(s.c.currentTime,.25);if(l.trumpet)s?.trumpet(.24,l.trumpet);if(l.shout)s?.shout(l.shout);if(l.reed)s?.reed(l.reed);}}}
// the night's work: n of the four things. asks: what is said before each choice; ends: this chapter's own words when one is done well
export async function cares(c,S,n,name,asks,ends={}){const T=c.tale;
  for(let i=0;i<n;i++){const k=await T.choose(E,asks[i],CARE.filter(k=>!(k in S.care)).map(k=>[k,TASK[k][0],TASK[k][1]]));
    await cut(c,k);if(k==='song')c.sound()?.hum();S.care[k]=await T.breathe(TASK[k][2],4,()=>c.breath(),y=>c.care(k,y));await T.say(E,S.care[k]>=.5?ends[k]||TASK[k][3]:`စိတ်က မငြိမ်ဘူး။ လက်တွေ တုန်နေတယ်။ ${name}ကတော့ စိတ်ရှည်ရှည် စောင့်ပေးတယ်။`);if(i<n-1)await cut(c,'camp');}}
// the duel, again from the last stage reached if it is lost. o: {names,words,foes,lose:true if the record itself ends in defeat}
export async function duel(c,S,key,o={}){let end,back=null;S.tries??=0;for(;;){c.tale.close();end=await c.fight(key,{care:S.care,vow:S.vow,ease:S.tries,from:back},o);if(end.win===0||o.lose)break;S.tries++;back=end.from;await c.lost(end);}c.tale.open();return end;}
export const wiki=(...n)=>n.map(x=>`<a href="https://en.wikipedia.org/wiki/${x.replace(/ /g,'_')}" target="_blank" rel="noopener">${x}</a>`).join('၊ ');
export const skill=(end,S)=>{const a=end.stats[0];return `ထိုးမိ ${mm(a.hit)}၊ ကာမိ ${mm(a.blocked+a.parry)}၊ ခေါင်းချင်း အသာရ ${mm(a.under)}${S.tries?`။ ${mm(S.tries)} ကြိမ် ပြန်တိုက်ခဲ့ရ`:''}`;};
export const page=(lead,head,rows,made,src)=>`<h1>ရာဇဝင်စာမျက်နှာ</h1><p>${lead}</p><div class="wide"><table><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div><p class="src"><b>စိတ်ကူးဖြင့် ဖြည့်ထားသည်။</b> ${made}<br><b>ရင်းမြစ်။</b> ${src} မူရင်းစာအုပ်များနှင့် မတိုက်စစ်ရသေးပါ။</p>`;
export const HOW=(foe)=>({king:`${foe} ဆင်ထက်မှ ကျသည်`,tusk:`${foe}၏ ဆင် အစွယ်ကျိုးပြီး ပြေးသည်`,flee:`${foe}၏ ဆင် ကြောက်ပြီး ပြေးသည်`,spent:`${foe}၏ ဆင် မောပန်းပြီး ဒူးထောက်သည်`,rout:`${foe}၏ တပ် စိတ်ဓာတ်ကျပြီး ပျက်သည်`});
