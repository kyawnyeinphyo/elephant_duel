// The story bouts, one for each duel. Rules only, no drawing, so tools/bouts.mjs can play them too. 1552 has its own file, htaw.js.
import {Mind,rng} from './mind.js';
import {fighter,STEP} from './duel.js';
import {Bout as Htaw,CARE} from './htaw.js';
const keep=f=>({life:f.life,sta:f.sta,nerve:f.nerve,tusk:f.tusk,kneels:f.kneels}),w=(c,k)=>k in c?.5+.5*c[k]:0;
// c: what this chapter's duel is like.  care, vow, ease, from: as in htaw.js
class Fight{
  constructor(d,c,{care={},vow,ease=0,seed=1,from}={}){
    Object.assign(this,{d,c,n:0,st:0,rams:0,o:{care,vow,ease},song:w(care,'song'),R:rng(seed*31+7)});this.mind=new (c.Mind||Mind)(1,c.temper[0],seed);const [a,b]=d.f,e=(c.ease||.86)**ease,bond=CARE.reduce((s,k)=>s+w(care,k),0)/3;
    a.mod={life:c.a.life*(1-.24*bond)*e,nerve:c.a.nerve*(1-.28*w(care,'feed'))*(vow==='true'?.88:1)*e,tusk:c.a.tusk*(1-.40*w(care,'ring'))*e,gain:(c.a.gain||1)*(1+.5*w(care,'wash')),drain:c.a.drain,ram:(c.a.ram||6)+(vow==='bold'?6:0)};b.mod={life:.5,nerve:.6,tusk:.8,gain:1,ram:5,...c.b};
    c.set?.(this,a,b,e);
    if(from){this.n=from.n;for(const k in from.b){b[k]=from.b[k];a[k]=Math.max(from.a[k],k==='sta'?100:72);}b.sta=Math.max(70,b.sta);b.kneels=Math.min(1,from.b.kneels);a.kneels=0;if(d.host)d.host=[Math.max(78,from.host[0]),from.host[1]];}
    this.mood();this.mark();}
  mood(){this.mind.L=this.c.temper[Math.min(this.n,this.c.temper.length-1)];}
  mark(){this.from={n:this.n,a:keep(this.d.f[0]),b:keep(this.d.f[1]),host:this.d.host&&[...this.d.host]};}
  stage(part=true){const d=this.d,[a,b]=d.f;this.n++;this.st=0;this.mood();this.mark();if(part){if(d.phase==='lock'){d.phase='far';a.v=b.v=0;}a.back=1.6;b.back=2.4;}a.sta=Math.min(100,a.sta+22);b.sta=Math.min(100,b.sta+(this.c.rest??22));d.say('stage',1,{n:this.n});}
  get calm(){const [a,b]=this.d.f;return !b.open&&!b.kneel&&!a.act&&!b.act&&!a.kneel&&!a.swap;}
  step(){const d=this.d,[a,b]=d.f;if(d.end)return;this.st+=STEP;
    if(this.song&&a.nerve<32){a.nerve+=26*this.song;this.song=0;d.say('calm',0);}
    this.c.tick?.(this,a,b,d);if(!d.end&&this.calm&&this.c.next?.(this,a,b,d))this.stage();}}
const T=(react,see,parry,push,err,every,counter,idleGuard,hook,o)=>({react,see,parry,push,err,every,counter,idleGuard,hook,...o});
// ---- 1296, Tarabya: in a hurry, open to whoever waits for him
const border={a:{life:.52,nerve:.60,tusk:.62,ram:8},b:{life:.62,nerve:.72,tusk:.80},ease:.8,
  temper:[T(.70,.20,0,.18,.28,5.2,.16,.05,0),T(.68,.24,0,.22,.27,2.3,.18,.10,0),T(.72,.14,0,.45,.30,1.35,.14,0,.05)],
  next:({n,st},a,b,d)=>n===0?st>11&&(d.stats[0].beat>1||d.stats[0].under>1)||st>26:n===1?st>9&&(b.life<66||b.nerve<62)||st>28:false};
// ---- 1410, Minkhaung: careful himself, and leans on his army
const kings={host:true,a:{life:.52,nerve:.60,tusk:.62,ram:7},b:{life:.50,nerve:.60,tusk:.66},
  temper:[T(.58,.42,.02,.30,.20,3.6,.32,.40,.10,{fan:7}),T(.58,.42,.02,.36,.20,3.2,.34,.36,.12,{fan:1.5}),T(.62,.34,0,.26,.23,3.4,.26,.40,.06,{fan:12})],
  next:({n,st},a,b,d)=>n===0?st>12&&(d.host[1]<76||b.life<78||b.nerve<72)||st>28:n===1?st>10&&(d.host[1]<46||b.life<48||b.nerve<44):false,
  set:(q,a,b,e)=>{q.d.firm=[.74*e,1.04];}};
// ---- 1584, Thado Minsaw: spares his strength and waits; both beasts tire, and only Nanda has another
const uncle={rest:8,a:{life:.33,nerve:.42,tusk:.50,gain:.62,drain:1.18,ram:6},b:{life:.42,nerve:.42,tusk:.46,gain:.60,drain:.92},
  temper:[T(.50,.52,.05,.46,.15,3.4,.50,.52,.12),T(.54,.46,.04,.40,.17,3.6,.44,.52,.10),T(.62,.36,0,.24,.22,4.2,.28,.50,.05)],
  set:(q,a,b,e)=>{a.mod2={life:.38*e,nerve:.62*e,tusk:.62*e,gain:.95,drain:1,ram:10};b.limit=2;a.spare=0;},
  tick:(q,a)=>{if(q.n>0&&!q.lent){q.lent=1;a.spare=1;}},
  next:({n,st},a,b,d)=>n===0?st>16&&(a.sta<46||b.sta<46)||st>34:n===1?st>8&&d.f[0].mod===d.f[0].mod2||st>34:false};
// ---- 1415, Dala: three sons of Razadarit one after another, and a wounded beast that listens less each time. It cannot be won
const dala={a:{life:.40,nerve:.34,tusk:.40,ram:8},b:{life:1.15,nerve:1.2,tusk:1.1},
  temper:[T(.60,.34,0,.34,.21,2.6,.32,.18,.08),T(.56,.40,.02,.40,.19,2.3,.38,.20,.12),T(.50,.48,.05,.50,.16,1.9,.46,.24,.18)],
  set:(q,a,b)=>{a.wild={k:0,q:[],t:0,next:5,fit:0,dir:-1,st:1,R:q.R};q.broke=0;q.d.rule=(lose)=>{if(lose===0)return {lose:0,how:'thrown'};q.wave();return null;};
    q.wave=()=>{const d=q.d,b=d.f[1];if(q.n>=2){b.life=Math.max(1,b.life);b.nerve=Math.max(1,b.nerve);b.tusk=Math.max(1,b.tusk);b.kneels=0;q.fell=true;return;}q.broke++;const x=Math.min(23,a.x+19),m=b.mod;Object.assign(b,fighter(1),{x,mod:m});if(a.x>4)a.x=4;b.x=Math.min(23,a.x+19);d.phase='far';a.v=0;a.back=.8;a.kneel=0;a.kneels=0;a.open=0;a.sta=Math.min(100,a.sta+45);a.life=Math.min(100,a.life+22);a.nerve=Math.min(100,a.nerve+26);a.tusk=Math.min(100,a.tusk+20);q.n++;q.st=0;q.mood();q.mind.log.length=0;q.mind.leave=false;d.vc=0;a.wild.k=[0,.45,.8][q.n];a.wild.next=3;d.say('stage',1,{n:q.n});};},
  tick:(q,a,b,d)=>{if(q.n===0&&d.t>6)a.wild.k=.18;if(q.n<2&&q.st>34)q.wave(),q.broke-=1;if(q.n===2){a.wild.k=Math.min(1,.8+q.st*.02);if(q.fell||q.st>24){q.d.finish(0,'thrown');}}}};
// ---- 1593 as the Siamese chronicle has it: a formal duel, and one stroke of the glaive
const named={a:{life:.46,nerve:.50,tusk:.60,ram:8},b:{life:.62,nerve:.34,tusk:.34},
  temper:[T(.56,.40,.03,.44,.19,2.4,.36,.18,.10),T(.56,.36,.02,.40,.20,2.0,.32,.12,.10)],set:(q,a,b)=>{b.limit=9;},
  next:({n,st},a,b)=>n===0?st>13&&(b.life<72||a.life<72)||st>30:false};
// ---- 1593 as the Burmese chronicle has it: no duel. One's own musth bull must be held off, and then comes the shot
class Musth extends Mind{think(d,dt){const i=super.think(d,dt);i.atk=i.guard=i.hook=false;if(d.phase==='lock')i.move=1;return i;}}
const musth={Mind:Musth,a:{life:0,nerve:.52,tusk:.40,gain:1.1,ram:6},b:{life:0,nerve:.10,tusk:.10,gain:1.6},temper:[T(.62,.2,0,.62,.20,9,.40,0,0),T(.52,.2,0,.80,.16,9,.55,0,0)],
  set:(q,a,b)=>{q.turned=0;q.d.rule=(lose,how)=>{if(lose===0)return {lose:0,how:'shot'};b.kneels=0;b.nerve=Math.max(20,b.nerve);b.tusk=Math.max(20,b.tusk);return null;};},
  tick:(q,a,b,d)=>{q.held=d.stats[0].under+d.stats[0].beat*.5;if(q.n===1&&(q.st>26||q.held>11&&q.st>12))d.finish(0,'shot');},next:({n,st},a,b)=>n===0?st>18:false};
export const BOUTS={1:border,2:kings,3:dala,5:uncle,'6a':named,'6b':musth};
export const makeBout=(k,d,o)=>k==='4'||k===4?new Htaw(d,o):new Fight(d,BOUTS[k],o);
export {CARE};
