// The duel of 1552 in three stages. Rules only, no drawing, so tools/bouts.mjs can play it too.
// Smim Htaw comes on fiercely, then draws off and both charge, and at last his nerve goes.
import {Mind} from './mind.js';
export const CARE=['wash','feed','ring','song'];                         // what the keeper can do the night before
const TEMPER=[
  {react:.55,see:.24,parry:0,push:.60,err:.19,every:2.3,counter:.30,idleGuard:.06,hook:.06},
  {react:.56,see:.36,parry:.02,push:.42,err:.20,every:3.1,counter:.32,idleGuard:.22,hook:.12},
  {react:.64,see:.44,parry:0,push:.20,err:.24,every:4.4,counter:.22,idleGuard:.55,hook:.04}];
export class Htaw extends Mind{
  constructor(seed=1){super(1,TEMPER[0],seed);this.shy=0;}
  mood(n){this.L=TEMPER[n];this.n=n;this.shy=3;}
  think(d,dt){const i=super.think(d,dt),me=d.f[1];                       // frightened, he keeps trying to break away
    if(this.n===2&&d.phase==='lock'&&!me.kneel&&!me.open){this.shy-=dt;if(this.shy<0){i.move=-1;i.push=false;if(this.shy<-1)this.shy=5+this.R()*3;}}return i;}}
// care: {wash:0..1,...} how well each thing was done, absent if not done. vow: 'true' | 'bold' | undefined. ease: how many times this bout was lost
export class Bout{
  constructor(d,{care={},vow,ease=0,seed=1,from}={}){
    this.d=d;this.mind=new Htaw(seed);this.n=0;this.rams=0;this.o={care,vow,ease};const [a,b]=d.f,w=k=>k in care?.5+.5*care[k]:0,e=.86**ease,bond=CARE.reduce((s,k)=>s+w(k),0)/3;   // a beast that trusts its keeper stands steady, and the king's hand with it
    a.mod={life:.54*(1-.24*bond)*e,nerve:.66*(1-.28*w('feed'))*(vow==='true'?.88:1)*e,tusk:.74*(1-.40*w('ring'))*e,gain:1+.5*w('wash'),ram:15+(vow==='bold'?6:0)};
    b.mod={life:.48,nerve:.62,tusk:.86,gain:1,ram:5};this.song=w('song');
    if(from){this.n=from.n;for(const k of['life','sta','nerve','tusk']){b[k]=from.b[k];a[k]=Math.max(from.a[k],k==='sta'?100:72);}b.sta=Math.max(70,b.sta);b.kneels=Math.min(1,from.b.kneels);a.kneels=0;}
    this.mind.mood(this.n);this.mark();}
  mark(){const c=f=>({life:f.life,sta:f.sta,nerve:f.nerve,tusk:f.tusk,kneels:f.kneels});this.from={n:this.n,a:c(this.d.f[0]),b:c(this.d.f[1])};}
  step(){const d=this.d,[a,b]=d.f;if(d.end)return;
    if(this.song&&a.nerve<32){a.nerve+=26*this.song;this.song=0;d.say('calm',0);}
    const next=this.n===0?d.t>9&&b.tusk<82||d.t>9&&(b.life<76||b.nerve<72)||d.t>26:this.n===1?b.tusk<46||b.life<44||b.nerve<42:false;
    if(next&&!b.open&&!b.kneel&&!a.act&&!b.act&&!a.kneel){this.n++;this.mind.mood(this.n);this.mark();
      if(d.phase==='lock'){d.phase='far';a.v=b.v=0;}a.back=this.n===1?2.3:1.5;b.back=this.n===1?2.8:2.2;a.sta=Math.min(100,a.sta+22);b.sta=Math.min(100,b.sta+22);d.say('stage',1,{n:this.n});}}}
