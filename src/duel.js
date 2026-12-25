// Rules of the duel. No drawing here, so tools/bouts.mjs can play thousands of bouts without a browser.
// Lanes are the player's view: 0 over the head, 1 left, 2 right. An attack in a lane is stopped by a guard in the same lane.
// Head heights: 0 low, 1 middle, 2 high. Low gets under middle, middle shoves high back, high presses low down.
export const GAP=5.24,START=14,STANCE=.6,STEP=1/120;
export const beats=(a,b)=>(a+1)%3===b;
export const MOVES={thrust:{dur:.5,rec:.55,dmg:8},cut:{dur:.9,rec:.9,dmg:16},hook:{dur:.6,rec:1.0,dmg:2}};
export const breathLen=f=>1.9-.6*(1-f.sta/100);                          // a tired beast breathes faster
export const offBeat=f=>Math.min(f.breath,1-f.breath)*breathLen(f);     // seconds away from the out-breath
export const BEAT=.17;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
export const fighter=(id)=>({id,dir:id?-1:1,x:id?START:-START,v:0,st:1,to:1,mt:0,hold:0,open:0,imm:0,breath:id?.5:0,cool:0,kneel:0,kneels:0,back:0,
  sta:100,nerve:100,life:100,tusk:100,lane:0,want:0,laneT:0,act:null,rec:0,stag:0,guard:false,gt:0,gLock:0,p:{},mod:null,
  fanT:0,ring:0,spare:0,swap:0,wild:null});   // mod: a story bout scales what is lost and gained, see bouts.js. The last line belongs to single chapters: fan orders, a second mount, a beast that no longer listens
export const IDLE={move:0,stance:1,push:false,lane:0,atk:false,guard:false,hook:false,fan:0,swap:false};
export const FAN=10,SWAP=2.4;                                            // seconds between two orders; seconds to change mounts
export class Duel{
  // host: the spirit of both armies, only where the story asks for it. rule(lose,how) may answer null (the bout goes on) or another ending
  constructor(o={}){this.host=o.host?[100,100]:null;this.firm=[1,1];this.rule=null;this.f=[fighter(0),fighter(1)];this.phase='far';this.vc=0;this.t=0;this.lockT=0;this.end=null;this.ev=[];this.stats=[0,1].map(()=>({hit:0,blocked:0,parry:0,under:0,beat:0,offbeat:0}));}
  get gap(){return this.f[1].x-this.f[0].x;}
  say(k,who,o={}){this.ev.push({k,who,t:this.t,...o});}
  cheer(id,x){if(this.host)this.host[id]=cl(this.host[id]+x*(x<0?this.firm[id]:1),0,100);}
  finish(lose,how){this.end={win:1-lose,lose,how,t:this.t};this.say('end',1-lose,{how});}
  reach(){return this.phase==='lock'||this.gap<GAP+1.1;}
  step(dt,inp){
    if(this.end)return;this.t+=dt;inp=inp.map((i,n)=>this.f[n].wild?this.unruly(this.f[n],i,dt):i);if(this.host)for(const f of this.f)this.order(f,this.f[1-f.id],inp[f.id],dt);const [a,b]=this.f,was=this.f.map(f=>f.mod&&{life:f.life,nerve:f.nerve,tusk:f.tusk,sta:f.sta});
    for(const f of this.f)this.beast(f,this.f[1-f.id],inp[f.id],dt);
    if(this.phase==='far'){for(const f of this.f)this.walk(f,inp[f.id],dt);if(this.gap<=GAP)this.clash();}else this.lock(dt,inp);
    for(const f of this.f)this.arm(f,inp[f.id],dt);
    const hits=this.f.filter(f=>f.act&&f.act.t>=MOVES[f.act.k].dur);for(const [f,act] of hits.map(f=>[f,f.act]))this.strike(f,this.f[1-f.id],act);   // blows that land together both count
    this.f.forEach((f,n)=>{const w=was[n];if(w){for(const k of['life','nerve','tusk'])if(f[k]<w[k])f[k]=w[k]-(w[k]-f[k])*f.mod[k];if(f.sta>w.sta)f.sta=w.sta+(f.sta-w.sta)*f.mod.gain;else if(f.mod.drain)f.sta=w.sta-(w.sta-f.sta)*f.mod.drain;}});
    for(const f of this.f){f.p={...inp[f.id]};f.nerve=Math.min(100,f.nerve+.5*dt);f.sta=cl(f.sta,0,100);}
    this.judge();}
  // a wounded beast hears late, and at times does what it likes
  unruly(f,i,dt){const w=f.wild;w.t+=dt;w.q.push([w.t,i.move,i.stance,i.push]);while(w.q.length>1&&w.q[1][0]<=w.t-w.k*.45)w.q.shift();const [,move,stance,push]=w.q[0],o={...i,move,stance,push};
    w.next-=dt;if(w.next<=0&&w.k>.05){w.fit=.5+.9*w.k;w.dir=w.R()<.6?-1:1;w.st=Math.floor(w.R()*3);w.next=w.fit+(7.5-4.5*w.k)*(.7+.6*w.R());this.say('wild',f.id);}if(w.fit>0){w.fit-=dt;o.move=w.dir;o.stance=w.st;o.push=false;}return o;}
  // the peacock fans: 1 men close round the rival's legs, 2 the whole host shouts, 3 drums for one's own beast
  order(f,o,i,dt){f.fanT=Math.max(0,f.fanT-dt);const n=i.fan;if(n&&!f.p.fan&&!f.fanT&&!f.kneel){const h=this.host[f.id]/100;f.fanT=FAN;if(n===1){o.ring=2.5+3*h;this.cheer(f.id,-5);}else if(n===2){o.nerve-=3+8*h;this.cheer(o.id,-4-7*h);}else{f.sta=Math.min(100,f.sta+22);f.nerve=Math.min(100,f.nerve+12);f.ring=0;this.cheer(f.id,11);}this.say('fan',f.id,{n});}
    if(f.ring>0){f.ring-=dt;f.sta-=4.5*dt;}}
  beast(f,o,i,dt){
    f.breath=(f.breath+dt/breathLen(f))%1;for(const k of['open','imm','cool'])f[k]=Math.max(0,f[k]-dt);
    if(f.kneel>0){f.kneel-=dt;if(f.kneel<=0){f.kneel=0;f.sta=45;this.say('rise',f.id);}}
    else if(f.sta<=0){f.kneel=3;f.kneels++;f.nerve-=8;f.st=f.to=1;f.mt=0;this.cheer(f.id,-10);this.say('kneel',f.id,{n:f.kneels});}
    if(f.mt>0){f.mt-=dt;if(f.mt<=0){f.mt=0;f.st=f.to;}}
    else if(!f.kneel&&!f.open&&i.stance!==f.to){f.to=i.stance;f.mt=STANCE;f.sta-=2;this.say('stance',f.id,{to:f.to});}}
  walk(f,i,dt){
    if(f.swap>0){f.swap-=dt;f.v*=1-Math.min(1,dt*6);if(f.swap<=0){f.swap=0;f.spare--;Object.assign(f,{sta:100,nerve:Math.max(82,f.nerve),tusk:100,kneel:0,kneels:0});f.mod=f.mod2||f.mod;this.say('fresh',f.id);}}
    else if(i.swap&&f.spare>0&&this.gap>GAP+3){f.swap=SWAP;f.back=0;f.kneel=0;this.say('swap',f.id);}
    if(f.swap>0);else if(f.back>0){f.back-=dt;f.v+=(-3.2-f.v)*Math.min(1,dt*5);}
    else{const w=f.kneel?0:i.move>0?6.5:i.move<0?-1.6:0,d=w-f.v,a=(Math.abs(w)<Math.abs(f.v)?4.5:2.3)*dt;f.v+=cl(d,-a,a);}
    f.x+=f.v*f.dir*dt;if(Math.abs(f.x)>24&&Math.sign(f.x)!==f.dir){f.x=-24*f.dir;f.v=Math.max(0,f.v);}
    f.sta+=(f.v>4?-5:f.v>.3?5:8)*dt;}
  adv(f,o){return f.mt||o.mt?0:beats(f.st,o.st)?1:beats(o.st,f.st)?-1:0;}
  clash(){
    const [a,b]=this.f,A=this.adv(a,b),e=[a,b].map((f,n)=>(.3+1.5*Math.max(0,f.v/6.5)**2)*(1+(n?-A:A)*.5)*(f.mt?.8:1)*(.6+.4*f.sta/100)*(f.kneel?.3:1)),D=e[0]-e[1],l=D>=0?b:a,w=D>=0?a:b,d=Math.abs(D);
    const ram=w.mod&&w.v>5&&d>.12;if(ram)l.tusk-=w.mod.ram;                 // tusks met at a full run
    const c=(a.x+b.x)/2;a.x=c-GAP/2;b.x=c+GAP/2;a.v=b.v=0;a.back=b.back=0;this.phase='lock';this.lockT=0;this.vc=cl(D,-1.5,1.5)*2.2;
    if(d>.12){this.cheer(l.id,-8*d);this.cheer(w.id,4*d);l.nerve-=2+6*d;l.sta-=9*d;}
    if(d>.55){l.open=1.2;l.imm=3;l.act=null;l.tusk-=6+9*d;this.stats[w.id].under++;}
    this.say('clash',w.id,{power:Math.max(...e),d,ram:!!ram});}
  lock(dt,inp){
    const [a,b]=this.f;this.lockT+=dt;const A=this.adv(a,b);
    const F=this.f.map((f,n)=>{const i=inp[n],s=n?-A:A;return (.45+.55*f.sta/100)*(s>0?1.35:s<0?.75:1)*(f.mt?.85:1)*(f.kneel?.2:1)*(f.open?.4:1)*(f.ring>0?.86:1)*(i.move>0?1.22:i.move<0?.55:1);});
    this.vc+=((F[0]-F[1])*1.5-this.vc)*Math.min(1,dt*2.4);
    for(const f of this.f){const i=inp[f.id],o=this.f[1-f.id],s=f.id?-A:A;
      f.sta+=(f.kneel?0:i.move>0?-3.4:.8)*dt;
      if(i.push&&!f.p.push&&!f.cool&&!f.kneel&&!f.open){f.cool=.5;if(offBeat(f)<BEAT){this.stats[f.id].beat++;this.vc+=f.dir*1.15;f.sta-=4.5;this.say('push',f.id,{good:true});if(o.open){o.tusk-=11;o.nerve-=3;this.say('crack',o.id,{left:o.tusk});}}else{this.stats[f.id].offbeat++;f.sta-=7;this.vc+=f.dir*.12;this.say('push',f.id,{good:false});}}
      if(s>0&&!f.open&&!f.kneel&&!o.kneel){f.hold+=dt;if(f.hold>.3&&!o.imm){o.open=1.2;o.imm=3.2;o.act=null;o.nerve-=4;o.tusk-=3;this.cheer(o.id,-5);this.cheer(f.id,3);this.stats[f.id].under++;this.say('under',f.id,{st:f.st});}}else f.hold=0;}
    const loser=this.vc>0?b:a;loser.nerve-=Math.abs(this.vc)*1.1*dt;this.cheer(loser.id,-Math.abs(this.vc)*1.2*dt);
    const c=(a.x+b.x)/2+this.vc*dt;a.x=c-GAP/2;b.x=c+GAP/2;a.v=this.vc;b.v=-this.vc;if(Math.abs(c)>13){loser.nerve-=3*dt;const k=cl(c,-16,16)-c;a.x+=k;b.x+=k;}
    for(const f of this.f){f.leave=inp[f.id].move<0&&!f.kneel&&!f.open?(f.leave||0)+dt:0;if(f.leave>.6&&this.phase==='lock'){f.leave=0;f.back=1.5;f.nerve-=2;this.phase='far';this.f[1-f.id].v=0;this.say('part',f.id);}}}
  arm(f,i,dt){
    f.stag=Math.max(0,f.stag-dt);f.rec=Math.max(0,f.rec-dt);f.gLock=Math.max(0,f.gLock-dt);
    if(i.lane!==f.want){f.want=i.lane;f.laneT=.10;}else if(f.laneT>0){f.laneT-=dt;if(f.laneT<=0)f.lane=f.want;}
    const free=!f.stag&&!f.rec&&!f.open;
    if(f.act){if(f.stag||f.open){f.act=null;return;}f.act.t+=dt;if(f.act.k==='thrust'&&f.act.lane===0&&f.act.held&&f.act.t>=.24){f.act.k='cut';this.say('cut',f.id);}if(!i.atk)f.act.held=false;}
    const g=i.guard&&free&&!f.act&&!f.gLock;if(g){if(!f.guard){f.gt=0;}else f.gt+=dt;}else if(f.guard)f.gLock=.22;f.guard=g;
    if(!f.act&&free&&!f.guard){if(i.atk&&!f.p.atk){f.sta-=1.5;f.act={k:'thrust',t:0,lane:f.want,held:true};f.lane=f.want;this.say('wind',f.id,{lane:f.want});}else if(i.hook&&!f.p.hook){f.act={k:'hook',t:0,lane:f.want};f.lane=f.want;this.say('wind',f.id,{lane:f.want,hook:true});}}}
  strike(f,o,act){
    const {k,lane}=act,m=MOVES[k],S=this.stats;if(f.act===act)f.act=null;f.rec=m.rec;
    if(!this.reach()){this.say('miss',f.id,{lane});f.rec+=.1;return;}
    if(k==='hook'){if(o.guard){o.guard=false;o.gLock=.95;o.stag=.95;f.rec=.35;this.say('pull',f.id);}else{o.life-=m.dmg;this.say('hit',f.id,{lane,dmg:m.dmg,by:k});}return;}
    if(o.guard&&o.lane===lane){
      if(o.gt<.2){f.stag=.85;f.rec=0;o.gLock=0;S[o.id].parry++;this.say('parry',o.id,{lane});}
      else{o.life-=m.dmg*.12;o.sta-=k==='cut'?6:3;f.rec+=.15;S[o.id].blocked++;this.say('block',o.id,{lane});}return;}
    const shaky=f.mt||Math.abs(this.vc)*Math.sign(-this.vc*f.dir)>1?.75:1,dmg=m.dmg*(o.open?1.35:1)*(o.kneel?1.15:1)*shaky;
    o.life-=dmg;o.nerve-=dmg*.3;this.cheer(o.id,-dmg*.6);this.cheer(f.id,dmg*.25);o.act=null;o.stag=Math.max(o.stag,.32);S[f.id].hit++;this.say('hit',f.id,{lane,dmg,by:k});}
  judge(){
    const how=f=>f.life<=0?'king':f.tusk<=0?'tusk':f.nerve<=0?'flee':f.kneels>=(f.limit||3)?'spent':this.host&&this.host[f.id]<=0?'rout':null,h=this.f.map(how);if(!h[0]&&!h[1])return;
    const lose=h[0]&&h[1]?(this.f[0].life<=this.f[1].life?0:1):h[0]?0:1,r=this.rule?this.rule(lose,h[lose]):{lose,how:h[lose]};if(r)this.finish(r.lose,r.how);}}
