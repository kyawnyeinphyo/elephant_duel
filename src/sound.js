// The ear of the game: loads the sounds that voices.js computes, places them left and right, and mixes them with the band (music.js).
import {Music} from './music.js';import {bank} from './voices.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,VAR={};
export const store={};let ready=false,wake=null;const born=new Promise(r=>{wake=r;});
const keep=s=>{const b=new AudioBuffer({length:s.data[0].length,sampleRate:s.sr,numberOfChannels:s.data.length});s.data.forEach((a,i)=>b.copyToChannel(a,i));store[s.name]=b;const k=s.name.replace(/\d+$/,'');if(k!==s.name)(VAR[k]??=[]).push(s.name);};
// started as the page opens, so that the band is ready before the field is
export function prepare(){if(ready!==false)return born;ready=null;try{const w=new Worker(new URL('./voices.worker.js',import.meta.url),{type:'module'});w.onmessage=e=>{if(e.data.done){ready=true;w.terminate();wake();}else keep(e.data);};w.onerror=()=>{w.terminate();here();};}catch{here();}return born;}
const here=async()=>{for(const s of bank()){if(!store[s.name])keep(s);await new Promise(r=>setTimeout(r));}ready=true;wake();};
let LIVE=null;const MIX={music:.8,sound:.8};try{Object.assign(MIX,JSON.parse(localStorage.getItem('duel-mix')||'{}'));}catch{}
export const mix=()=>({...MIX});
export const setMix=(k,v)=>{MIX[k]=cl(v,0,1);try{localStorage.setItem('duel-mix',JSON.stringify(MIX));}catch{}LIVE?.level(k);};
export class Sound{
  constructor(C){prepare();LIVE=this;const c=this.c=C||new (window.AudioContext||window.webkitAudioContext)(),G=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g;};
    this.vol=G(1,c.destination);const lim=this.out=c.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=8;lim.ratio.value=9;lim.attack.value=.003;lim.release.value=.18;
    // whatever still slips over the limiter is rounded off, never cut
    const soft=c.createWaveShaper(),q=new Float32Array(4097);for(let i=0;i<q.length;i++){const x=(i/2048-1)*2,a=Math.abs(x);q[i]=a<.7?x:Math.sign(x)*(.7+.27*Math.tanh((a-.7)/.27));}soft.curve=q;const half=G(.5,soft);lim.connect(half);soft.connect(this.vol);
    this.sfx=G(MIX.sound,lim);this.duck=G(1,lim);this.mus=G(MIX.music,this.duck);
    // an open field: a few far echoes, then a tail that loses its brightness
    const L=c.sampleRate*1.9|0,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);let z=0;for(let i=0;i<L;i++){const t=i/c.sampleRate,a=.10+.86*Math.min(1,t*1.1);z=z*a+(Math.random()*2-1)*(1-a);q[i]=z*Math.exp(-t*3.6)*(t<.012?0:1)*.8/(1-a*.62);}for(const [s,g] of[[.023+.006*k,.5],[.041-.004*k,.4],[.071+.009*k,.3],[.118-.01*k,.22]])q[s*c.sampleRate|0]+=g;}
    this.rv=c.createConvolver();this.rv.buffer=ir;this.rv.connect(G(.34,lim));this.wetS=G(.55*MIX.sound,this.rv);this.wetM=G(.42*MIX.music,this.rv);
    this.band=G(1);this.band.connect(this.mus);this.band.connect(this.wetM);this.music=new Music(c,this.band,n=>store[n]);
    this.beds={};this.pan=0;this.turn={};this.pulse=0;this.warm=0;this.held=0;this.later=null;this.ticked=-1;}
  // where the next sounds come from: -1 left, 1 right
  at(x){this.pan=x;clearTimeout(this.panT);this.panT=setTimeout(()=>{this.pan=0;},30);}
  level(k){const t=this.c.currentTime;(k==='music'?this.mus:this.sfx).gain.setTargetAtTime(MIX[k],t,.05);(k==='music'?this.wetM:this.wetS).gain.setTargetAtTime((k==='music'?.42:.55)*MIX[k],t,.05);}
  mute(m){this.vol.gain.setTargetAtTime(m?0:1,this.c.currentTime,.05);}
  // one of the kinds of a sound, never the same twice running, a hair higher or lower each time
  play(k,p=1,{t=0,rate=1,wet=1,loose=.05,pan=this.pan}={}){const V=VAR[k];let n=k;if(V){let i=Math.random()*V.length|0;if(V.length>1&&i===this.turn[k])i=(i+1)%V.length;this.turn[k]=i;n=V[i];}const b=store[n];if(!b)return null;const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate*(1+(Math.random()*2-1)*loose);g.gain.value=p;s.connect(g);let o=g;if(pan){o=c.createStereoPanner();o.pan.value=cl(pan,-1,1);g.connect(o);}o.connect(this.sfx);if(wet)o.connect(this.wetS);s.start(Math.max(c.currentTime,t||0));return s;}
  // the band bows its head for a moment, so that a heavy blow is heard
  bow(k=.5,d=.5){const g=this.duck.gain,t=this.c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.012);g.setTargetAtTime(1,t+.10,d);}
  bed(k,v,tc=.5){let b=this.beds[k];if(!b){if(!store[k]||v<=0)return;const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=store[k];s.loop=true;g.gain.value=0;s.connect(g).connect(this.sfx);s.start(c.currentTime,Math.random()*s.buffer.duration);b=this.beds[k]={g,v:-1};}if(Math.abs(b.v-v)>.004){b.v=v;b.g.gain.setTargetAtTime(v,this.c.currentTime,tc);}}
  // ---- what the game asks for
  gong(t,p=.2){this.play('gong',p*2.2,{t,loose:.01,pan:0});}
  clang(p=.35){this.play('steel',p*3);}
  ring(){this.play('ring',.95);this.play('steel',.9);this.bow(.45,.45);}
  hit(p=.6){this.play('hit',p*2);this.play('steel',.25);this.bow(.5,.3);}
  whoosh(p=.2){this.play('swish',p*2.4,{wet:.3});}
  thud(p=.7){this.play('body',p,{loose:.08});if(p>.6)this.play('harness',p*.30);}
  slam(p=1){this.play('body',p,{rate:.86});this.play('fall',p*.7);this.play('harness',.40);this.play('roar',.30);this.bow(.35,.7);}
  crash(p=1){this.play('fall',p);this.play('harness',.4);this.bow(.5,.6);}
  crack(p=.8){this.play('snap',p*1.5);this.bow(.55,.35);}
  step(p=.12,k=1){this.play('step',p*.95,{rate:k,loose:.10});}
  trumpet(p=.26,base=1){this.play('trumpet',p*1.9,{rate:base,loose:.04});}
  growl(p=.3,base=1){this.play('rumble',p*1.7,{rate:base,loose:.07});}
  roar(p=.4,base=1){this.play('roar',p,{rate:base,loose:.07});}
  snort(p=.10){this.play('blow',p*2.4,{loose:.12});}
  shout(p=.7){this.play('shout',p*.9,{pan:0});}
  shot(){this.play('shot',1,{pan:.5,loose:0});this.bow(.05,1.6);}
  drums(n){const t=this.c.currentTime+.02,P=(k,d,p,r=1)=>this.play(k,p,{t:t+d,rate:r,loose:.02});if(n===3)[0,.16,.32,.42,.52,.72].forEach((d,i)=>P(i%2?'patma2':'patma1',d,.6+.06*i));else if(n===1)[0,.12,.24,.36].forEach((d,i)=>P('wa',d,.7+.1*i));else{P('gong',0,.5);P('linkwin',0,.35);}}
  hum(){this.play('hum',.30,{loose:0,pan:0});}
  care(k){if(k==='wash')this.play('water',.38);else if(k==='feed')this.play('chew',.75);else if(k==='ring')this.play('ring',.09,{rate:.7});if(Math.random()<.6)this.play('blow',.16);else this.play('rumble',.14,{rate:.8});}
  tick(k=1){this.ticked=this.c.currentTime;this.play('leaf',.55,{wet:0});this.play(k<1?'tick2':'tick1',.20,{loose:.005});}
  leaf(){if(this.c.currentTime-this.ticked<.15)return;this.play('leaf',.22,{wet:0});}
  // ---- the band, and the air of the place
  scene(name,ch){const t=this.c.currentTime;if(t<this.held&&(name==='night'||name==='field')){this.later=[name,ch];return;}this.later=null;this.held=0;this.music.cue(name,ch,name==='duel'?.5:1.1,name==='duel'?.55:.25);}
  // a lament is let finish before the next place brings its own music
  lament(wait=.2){this.music.cue('sad',this.music.ch,.6,wait);this.held=this.c.currentTime+wait+13;}
  reed(k){if(k==='low')this.lament();}
  end(k){this.later=null;this.held=0;k==='sad'?this.lament(1.6):this.music.sting(k);}
  // while the game is paused the band plays on, far away
  far(x){this.duck.gain.cancelScheduledValues(this.c.currentTime);this.duck.gain.setTargetAtTime(x?.35:1,this.c.currentTime,.15);}
  hush(){this.music.cue(null);}
  // o: {place:'night'|'field', heat 0..1 or null outside a fight, roar 0..1, life 0..1 of the player's king}
  update({place,heat=null,roar=0,life=1}){const c=this.c;if(c.state!=='running')return;const n=place==='night';this.bed('night',n?.42:0,.8);this.bed('fire',n?.60:.16,.8);this.bed('wind',n?.10:.22);this.bed('murmur',n?.03:.10+.12*cl(roar,0,1));this.bed('cheer',n?0:.42*cl((roar-.35)*1.3,0,1),.18);
    if(heat!==null){this.warm+=(heat-this.warm)*.02;this.music.heat=this.warm;if(life<.3&&life>0&&c.currentTime>this.pulse){this.pulse=c.currentTime+.72+life;this.play('heart',.75*(1-life*2),{wet:0,pan:0,loose:0});}}else this.warm*=.99;if(this.later&&c.currentTime>=this.held)this.scene(...this.later);this.music.fill(c.currentTime+.4);}}
