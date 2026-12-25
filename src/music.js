// The band. It plays the tunes of voices.js on the drum circle, gong circle, oboe, harp and flute, one group of four beats at a time,
// and listens to the fight: more players join as the heat rises. Small cymbal (si) on beats 1 and 3, clapper (wa) on 2 and 4, drum circle between the beats, the great drum closing the group.
import {TUNES,BEAT,hz} from './voices.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,TONES={duel:'cefgb',title:'cdega',night:'cefgb',field:'cefgb'},BASE={pat:['c4','g4','d5','a5'],dry:['c5','g5'],kyi:['c4','g4','d5','a5'],maung:['c3','g3'],harp:['c3','g3','d4','a4','e5']};
const core=s=>{const o=[];let l=null;for(const k of s.split(/[\s/]+/).filter(Boolean)){if(k!=='-')l=k==='.'?null:k;o.push([l,k!=='-'&&k!=='.']);}return o;};
const oct=(n,k)=>n&&n[0]+(+n[1]+k);
// the next tone of the mode, up or down
const near=(n,set,d)=>{let i=set.indexOf(n[0]),o=+n[1];if(i<0)i=0;i+=d;while(i<0){i+=set.length;o--;}while(i>=set.length){i-=set.length;o++;}return set[i]+o;};
// what is played: the order of tunes; the lead's instrument in each; the great drum's sixteenths for each battle
const SONG={title:{form:['P','Q','S','V','P','S','Q','V'],lead:'hne'},page:{form:['V','K2','S','K2'],lead:null,k:'title'},night:{form:['K','L','K','M'],lead:'flute'},duel:{form:['A','A','B','C','A','D','B','C'],lead:'hne'},field:{form:['X','Y'],lead:'hne'},sad:{form:['sad'],lead:'flute',once:true}};
const DRUM={1:[0,6,10,12],2:[0,3,8,11,12],3:[0,2,4,8,10,12],4:[0,6,8,12,14],5:[0,8,12],6:[0,7,10,12]},RATE={1:1,2:.95,3:1.06,4:1,5:.93,6:1.03};
const NEED={title:'hne_V',page:'harp_e5',night:'flute_M',duel:'hne_lose',field:'hne_Y',sad:'flute_sad'};
// the band stays under the blows in a fight, and under the words elsewhere
const LOUD={duel:.52,field:.8};
export class Music{
  constructor(c,out,get){Object.assign(this,{c,out,get,heat:0,ch:4,rate:1,cueName:null,bus:null,seed:5});}
  R(){return (this.seed=(this.seed*48271)%2147483647)/2147483647;}
  hit(kind,n,t,p,bus=this.bus,pan=0){                                          // one stroke of a tuned instrument, taken from its nearest sounding
    const f=hz(n);let b=BASE[kind][0],best=9;for(const x of BASE[kind]){const k=Math.abs(Math.log2(f/hz(x)));if(k<best){best=k;b=x;}}this.play(kind+'_'+b,t,p,f/hz(b)*this.rate,bus,pan);}
  play(name,t,p,rate=this.rate,bus=this.bus,pan=0){const b=this.get(name);if(!b||!bus)return;const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=p;s.connect(g);let o=g;if(pan&&c.createStereoPanner){o=c.createStereoPanner();o.pan.value=pan;g.connect(o);}o.connect(bus);s.start(Math.max(t,c.currentTime));return s;}
  // change the piece; the old one dies away over `out` seconds
  cue(name,ch=this.ch,out=.9,wait=.12){if(name===this.cueName&&ch===this.ch)return;const c=this.c,t=c.currentTime;this.ch=+ch||4;this.cueName=name;if(this.bus){const b=this.bus;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+out);setTimeout(()=>b.disconnect(),out*1000+300);this.bus=null;}
    if(!name)return;const S=this.S=SONG[name];this.key=S.k||name;this.rate=name==='duel'||name==='field'?RATE[this.ch]||1:1;this.beat=BEAT[this.key==='sad'?'sad':this.key]/this.rate;this.bus=c.createGain();this.bus.gain.value=LOUD[name]||1;this.bus.connect(this.out);this.next=t+wait;this.bar=0;this.sec=0;this.heat=0;this.led=false;}
  // a flourish over the end of a fight: 'win' or 'lose'
  sting(k){this.cue(null,this.ch,.5);const c=this.c,t=c.currentTime+.25,b=this.bus=c.createGain();b.connect(this.out);const r=this.rate||1,q=BEAT.duel/r;this.S=null;
    if(k==='win'){this.play('linkwin',t,.40,1,b);this.play('gong',t,.45,1.1,b);this.play('hne_win',t+.05,.36,r,b,.15);['e4','g4','b4','c5','e5','g5','b5','e6'].forEach((n,i)=>this.hit('pat',n,t+q*4+i*q/4,.30+.03*i,b,-.2));for(const i of[0,2,4,6,7])this.play('patma1',t+i*q,.6,r,b);this.play('linkwin',t+q*6,.42,1,b);this.hit('maung','e3',t+q*6,.5,b);this.hit('kyi','e5',t+q*6,.3,b,.25);}
    else{this.play('gong',t,.55,.8,b);this.play('hne_lose',t+.5,.24,r*.92,b,.1);[0,1.6,3.4,5.6].forEach((d,i)=>this.play('patma1',t+d,.6-.1*i,.85,b));this.hit('maung','b3',t+5.6,.34,b);}}
  // called often: writes whole groups of beats, a little before they are due
  fill(until){if(!this.S||!this.bus)return;if(!this.get(NEED[this.cueName])){this.next=this.c.currentTime+.05;return;}   // still being computed
    if(this.next<this.c.currentTime-.3)this.next=this.c.currentTime+.05;let guard=0;while(this.S&&this.next<until&&guard++<200){this.group(this.next);this.next+=this.beat*4;}}
  group(t0){const S=this.S,name=this.cueName,B=this.beat,h=this.heat,form=S.form;let k=form[this.sec%form.length];const quote=k==='K2';if(quote)k='K';const C=core(TUNES[k]),n=C.length/4,bar=this.bar,g=C.slice(bar*4,bar*4+4),nxt=C[bar*4+4]?.[0]||g[3][0],set=TONES[this.key]||'cefgb',R=()=>this.R(),j=()=>(R()-.5)*.012,at=s=>t0+s*B/4+j(),first=bar===0,last=bar===n-1;
    this[name]?.({t0,g,nxt,set,at,first,last,h,k,quote,R,B,bar});if(++this.bar>=n){this.bar=0;this.sec++;if(S.once)this.S=null;}}
  // the clappers and cymbals that everyone follows
  time(at,p,two=true){this.play('si',at(0),.13*p,1,this.bus,.35);if(two)this.play('si',at(8),.11*p,1,this.bus,.35);this.play('wa1',at(4),.26*p,1,this.bus,-.35);this.play('wa2',at(12),.32*p,1,this.bus,-.35);}
  duel({t0,g,nxt,set,at,first,last,h,k,R}){
    if(first){this.led=h>.34&&(k!=='A'||this.sec%4===0||h>.7);if(this.led)this.play('hne_'+k,t0,.17+.10*h,this.rate,this.bus,.12);if(h>.62){this.play('linkwin',t0,.13+.12*h,1,this.bus,.3);this.play('gong',t0,.20,1,this.bus);}}
    this.time(at,.8+.5*h);
    for(const s of DRUM[this.ch]||DRUM[4])this.play(s===0||s===12?'patma1':'patma2',at(s),(s===12?.62:s===0?.50:.34)*(.7+.45*h),this.rate*(this.ch===2||this.ch===6?.92:1));   // the deepest stroke closes the group
    if(last&&h>.3)[13,14,15].forEach((s,i)=>this.play('patma2',at(s),.22+.09*i,this.rate));
    const P=(n,s,p)=>n&&this.hit(R()<.2?'dry':'pat',n,at(s),p*(.85+.3*R()),this.bus,-.28);
    g.forEach(([n],i)=>{if(!n)return;const s=i*4,m=g[i+1]?.[0]||nxt||n;P(oct(n,-1),s+2,.22+.12*h);if(h>.22)P(near(m,set,-1),s+3,.15+.13*h);if(h>.52)P(R()<.5?n:near(n,set,1),s+1,.12+.12*h);if(h>.8)P(oct(n,-1),s,.16);});
    if(last&&h>.45){let n=oct(g[0][0]||'e5',0);for(let s=8;s<16;s++){P(n,s,.18+.02*(s-8));n=near(n,set,s%4===3?1:-1);}}
    if(h>.30||!this.led)g.forEach(([n,on],i)=>{if(!n)return;if(on)this.hit('kyi',n,at(i*4),this.led?.13:.24,this.bus,.30);if(h>.45)this.hit('kyi',oct(n,-1),at(i*4+2),.10,this.bus,.30);});
    if(g[0][0])this.hit('maung',oct(g[0][0],-2),at(0),.20+.10*h);}
  title({t0,g,nxt,set,at,first,last,k,R}){
    if(first){if(k!=='S')this.play('hne_'+k,t0,.17,1,this.bus,.10);if(this.sec%4===0)this.play('gong',t0,.30,1);}
    this.time(at,.8);this.play('patma1',at(12),.46);if(R()<.7)this.play('patma2',at(6),.18);if(last)[13,14,15].forEach((s,i)=>this.play('patma2',at(s),.12+.05*i));
    g.forEach(([n,on],i)=>{if(!n)return;const s=i*4,m=g[i+1]?.[0]||nxt||n,q=(x,u,p)=>this.hit('pat',x,at(u),p*(.8+.4*R()),this.bus,-.28);q(oct(n,-1),s+2,.18);if(on||last)q(near(m,set,1),s+3,.13);if(!on)q(near(n,set,-1),s+1,.11);if(on)this.hit('kyi',n,at(s),k==='S'?.27:.13,this.bus,.30);if(k==='S')this.hit('harp',oct(n,-1),at(s+2),.16,this.bus,.1);});
    this.hit('maung',oct(g[0][0]||'c5',-2),at(0),.26);this.hit('maung','c4',at(8),.10);}
  // the chronicle: harp and gongs, with the keeper's song between
  page({g,at,first,quote,R}){if(first)this.hit('maung','c3',at(0),.24);g.forEach(([n,on],i)=>{if(!n)return;const s=i*4;if(on)this.hit('harp',oct(n,-1),at(s),.30,this.bus,-.1);this.hit('harp',oct(n,-2),at(s+2),.15,this.bus,-.1);if(on&&!quote)this.hit('kyi',n,at(s),.09,this.bus,.3);});this.play('si',at(0),.05,1,this.bus,.35);if(R()<.5)this.play('wa1',at(12),.08,1,this.bus,-.35);}
  // the camp: the keeper's song on the harp; every other time a flute takes it up
  night({t0,g,set,at,first,k,R}){if(first&&this.sec%2===1)this.play('flute_'+k,t0,.085,1,this.bus,.2);const solo=this.sec%2===0;g.forEach(([n,on],i)=>{if(!n)return;const s=i*4;if(on)this.hit('harp',oct(n,-1),at(s)+.02*R(),solo?.36:.18,this.bus,-.15);if(i%2===0)this.hit('harp',oct(n,-2),at(s),.20,this.bus,-.15);else if(R()<.6)this.hit('harp',near(oct(n,-1),set,-1),at(s+2),.12,this.bus,-.15);});if(first)this.hit('maung','c3',at(0),.12);}
  // two armies: a slow heart of drums, a far oboe
  field({t0,g,at,first,last,k,R}){if(first){this.play('gong',t0,.28,.9);this.play('hne_'+k,t0,.105,this.rate,this.bus,.35);}this.play('patma1',at(0),.44,.9);this.play('patma1',at(2),.26,.9);if(last)for(let s=6;s<16;s++)this.play('patma2',at(s),.05+.022*(s-6),.95);else if(R()<.6)this.play('patma2',at(10),.14,.9);this.play('wa1',at(4),.10,1,this.bus,-.35);this.play('wa2',at(12),.12,1,this.bus,-.35);this.hit('maung',first||last?'e3':'b3',at(8),.13);}
  sad({t0,g,at,first}){if(first){this.play('flute_sad',t0,.15,1);this.play('gong',t0,.28,.7);}g.forEach(([n,on],i)=>{if(n&&on&&i%2===0)this.hit('harp',oct(n,-2),at(i*4),.24,this.bus,-.1);});this.play('patma1',at(0),.20,.8);}}
