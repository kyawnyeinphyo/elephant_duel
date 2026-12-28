// The whole screen for the game on a phone. Where the browser allows it, one touch does it and holds the phone sideways;
// where it does not (Safari on an iPhone), the game says how to put itself on the Home Screen, from where it opens without the browser around it.
const D=document,E=D.documentElement,ask=E.requestFullscreen||E.webkitRequestFullscreen,leave=D.exitFullscreen||D.webkitExitFullscreen,now=()=>D.fullscreenElement||D.webkitFullscreenElement;
const can=()=>!!ask&&(D.fullscreenEnabled??D.webkitFullscreenEnabled??false),alone=()=>navigator.standalone===true||!now()&&matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
export function fullButton(){if(alone())return;
  const b=D.createElement('button'),t=D.createElement('p');b.className='whole';t.className='whole-how';t.innerHTML='Safari ရဲ့ <b>Share</b> ခလုတ်ကို နှိပ်ပြီး <b>Add to Home Screen</b> ကို ရွေးပါ။ အဲဒီ icon ကနေ ဖွင့်ရင် မျက်နှာပြင်အပြည့် ကစားလို့ရမယ်';D.body.append(b,t);
  const name=()=>{b.textContent=now()?'ပုံမှန်အရွယ်':'မျက်နှာပြင်အပြည့်';};name();
  b.onclick=async e=>{e.stopPropagation();b.blur();if(!can()){t.classList.toggle('on');return;}
    try{if(now())await leave.call(D);else{await ask.call(E,{navigationUI:'hide'});try{await screen.orientation.lock('landscape');}catch{}}}catch{t.classList.toggle('on',!now());}};   // not every browser can hold the phone sideways
  for(const n of['fullscreenchange','webkitfullscreenchange'])D.addEventListener(n,()=>{name();t.classList.remove('on');setTimeout(()=>dispatchEvent(new Event('resize')),250);});}
