// How rich the picture is: 2 = all of it, 1 = lighter, 0 = as smooth as can be. A phone starts at 0, a computer at 2; the menu keeps the choice.
// It is settled before anything is built, because shaders, models and crowds all follow it; a new choice loads the page again. ?look=0|1|2 tries one.
import {COARSE} from './touch.js';
const q=new URLSearchParams(location.search),KEY='duel-look',TRY='duel-look-try',store=(f,d=null)=>{try{return f(localStorage)??d;}catch{return d;}};
const first=()=>COARSE()||q.has('lite')?0:2;
const choose=()=>{if(q.get('c'))return 2;if(q.get('m'))return q.has('lite')?1:2;if(q.has('look'))return +q.get('look')||0;const s=store(l=>l.getItem(KEY));if(s===null||!/^[012]$/.test(s))return first();
  if(COARSE()&&+s&&store(l=>l.getItem(TRY))){store(l=>{l.removeItem(KEY);l.removeItem(TRY);});return 0;}return +s;};   // the last visit with this choice ended before the field was drawn: too much for this phone
export const LOOK=choose(),LITE=LOOK<2,BARE=LOOK===0;
if(COARSE()&&LOOK)store(l=>l.setItem(TRY,'1'));
export const settled=()=>store(l=>l.removeItem(TRY));addEventListener('pagehide',settled);
export const setLook=n=>{store(l=>{l.setItem(KEY,n);l.removeItem(TRY);});if(n===LOOK&&!q.has('look'))return;const u=new URL(location.href);u.searchParams.delete('look');u.href===location.href?location.reload():location.replace(u);};
