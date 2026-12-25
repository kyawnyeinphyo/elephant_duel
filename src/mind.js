// The rival. It sees the player only after its reaction time, never the buttons, and has the same rules and strength.
import {Duel,IDLE,MOVES,beats,offBeat,breathLen,GAP} from './duel.js';
export const LEVELS=[
  {react:.66,see:.34,parry:.0,push:.25,err:.24,every:3.8,counter:.26,idleGuard:.22,hook:.05},
  {react:.42,see:.60,parry:.10,push:.60,err:.11,every:2.5,counter:.62,idleGuard:.35,hook:.35},
  {react:.29,see:.78,parry:.26,push:.85,err:.06,every:1.7,counter:.92,idleGuard:.45,hook:.6}];
export const NOVICE={react:.78,see:.28,parry:0,push:.16,err:.30,every:3.0,counter:.18,idleGuard:.15,hook:.05};      // a first-time player, for the balance check
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const snap=f=>({st:f.st,to:f.to,mt:f.mt,act:f.act&&{...f.act},lane:f.lane,guard:f.guard,gt:f.gt,open:f.open,rec:f.rec,stag:f.stag,kneel:f.kneel,v:f.v});
export class Mind{
  constructor(id,level=1,seed=1){this.id=id;this.L=LEVELS[level]||level;this.R=rng(seed*7919+13);this.log=[];this.i={...IDLE};this.next=1;this.stT=0;this.atkT=0;this.g=null;this.t=0;this.rest=false;this.tryPush=true;this.guardT=0;}
  think(d,dt){
    const L=this.L,R=this.R,me=d.f[this.id],now=d.f[1-this.id],i=this.i;this.t+=dt;this.log.push([this.t,snap(now)]);while(this.log.length>1&&this.log[1][0]<=this.t-L.react)this.log.shift();const o=this.log[0][1];
    i.push=i.hook=false;
    // legs
    if(d.phase==='far'){if(me.sta<35)this.rest=true;if(me.sta>78||o.v>3)this.rest=false;i.move=this.rest?(d.gap<14?-1:0):1;}
    else{if(this.leave===undefined||me.sta>40)this.leave=me.sta>40?false:this.leave;if(me.sta<16&&!me.kneel&&R()<dt*(.5+L.counter))this.leave=true;i.move=this.leave?-1:me.sta>45||o.open||o.kneel?1:0;}
    // head height
    this.stT-=dt;if(this.stT<=0&&!me.mt){const best=(o.to+2)%3;if(beats(o.to,me.to)&&d.phase==='lock'){this.stT=.35;if(R()<L.counter)i.stance=best;}else if(o.to===me.to){this.stT=.5+R()*1.6;if(R()<.35+L.counter*.4)i.stance=best;}else this.stT=.3+R()*.4;}
    // weight on the out-breath
    const len=breathLen(me);if(me.breath>.4&&me.breath<.5){this.tryPush=R()<(o.open?1:L.push);this.aim=(R()+R()-1)*L.err*1.7;}
    if(this.tryPush&&d.phase==='lock'&&me.sta>12){const s=(me.breath>.5?me.breath-1:me.breath)*len;if(s>=this.aim&&s<this.aim+.05){i.push=true;this.tryPush=false;}}
    // hands
    if(o.act&&!this.seen){this.seen=true;const k=R();this.g=k<L.see?{lane:o.act.lane,late:R()<L.parry/L.see}:k<L.see+.2?{lane:(o.act.lane+1+(R()<.5))%3}:null;}
    if(!o.act){this.seen=false;if(this.g&&!this.g.idle)this.g=null;}
    this.guardT-=dt;if(this.guardT<=0){this.guardT=.5+R()*1.1;if(!this.g||this.g.idle)this.g=R()<L.idleGuard?{lane:Math.floor(R()*3),idle:true}:null;}
    this.atkT-=dt;const chance=o.open>.25||o.stag>.2||o.kneel>0,mayHit=d.reach()&&!me.act&&!me.rec&&!me.stag&&!me.open;
    if(me.act){i.guard=false;i.atk=this.cut&&me.act.t<.3;}
    else{i.atk=false;const danger=this.g&&!this.g.idle;if(mayHit&&!danger&&(this.atkT<=0||(chance&&this.atkT<L.every*.75))){
        this.atkT=L.every*(.5+R());i.guard=false;this.cut=false;if(me.guard)this.atkT=.03;else if(o.guard&&R()<L.hook){i.hook=true;}else{let l=Math.floor(R()*3);if(o.guard&&l===o.lane&&R()<L.see)l=(l+1+(R()<.5))%3;if(o.open>.9||o.kneel>1||R()<.12){l=0;this.cut=true;}i.lane=l;i.atk=true;}this.g=null;}
      else if(this.g){i.lane=this.g.lane;i.guard=this.g.late?(o.act?.t||0)+L.react>MOVES[o.act?.k||'thrust'].dur-.13:true;}else i.guard=false;}
    this.extra(d,o,me,i,dt);return i;}
  // orders with the fans, and a second mount, where the bout has them
  extra(d,o,me,i,dt){const L=this.L,R=this.R;i.fan=0;i.swap=false;if(d.host&&L.fan){this.fT=(this.fT??2+R()*4)-dt;if(this.fT<0&&!me.fanT){this.fT=R()*L.fan;const h=d.host[this.id];i.fan=me.ring>1.2||me.sta<34||h<30?3:R()<.45?2:1;}}
    if(me.spare>0){if(d.phase==='far'&&(me.sta<42||me.swap))i.swap=true;else if(d.phase==='lock'&&me.sta<(L.quit??18)&&!o.open)i.move=-1;}}}
// Simple hands for checking that no thoughtless habit wins
export class Masher{constructor(id){this.id=id;this.t=0;this.i={...IDLE,move:1};}think(d,dt){this.t+=dt;const n=Math.floor(this.t*7);this.i.atk=n%2===0;this.i.push=n%2===0;this.i.lane=Math.floor(this.t/1.1)%3;return this.i;}}
export class Turtle{constructor(id){this.id=id;this.t=0;this.i={...IDLE,guard:true};}think(d,dt){this.t+=dt;this.i.lane=Math.floor(this.t/.9)%3;return this.i;}}
export class Still{constructor(id){this.i={...IDLE};}think(){return this.i;}}
export class Charger{constructor(id){this.i={...IDLE,move:1,stance:0};}think(){return this.i;}}
