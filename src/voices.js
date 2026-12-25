// Every sound of the game, computed once as plain arrays: Burmese instruments, beasts, steel, crowds, places. No recordings.
// Runs in a worker (voices.worker.js) while the field loads, and in node for tools/sound.mjs.
const TAU=Math.PI*2,{sin,cos,exp,min,max,abs,tanh,floor,PI}=Math;
export const HI=44100,LO=32000;
// Seven tones to the octave. Steps in cents: the mean of three hsaing instruments measured by Garfias (1975, table 2), which add up to one octave.
export const CENTS=[0,174,354,525,686,863,1041],C4=262;
export const hz=n=>C4*2**((CENTS['cdefgab'.indexOf(n[0])]+1200*(+n[1]-4))/1200);
const rng=s=>()=>(s=(s*48271)%2147483647)/2147483647;
let R=rng(7);const N=()=>R()*2-1,U=(a,b)=>a+(b-a)*R();
// a filter with two poles; kinds: lp hp bp (peak 1) pk (adds g dB)
class F{constructor(k,f,q,sr,g=0){this.k=k;this.q=q;this.sr=sr;this.g=g;this.a=this.b=this.c=this.d=0;this.set(f);}
  set(f){const w=TAU*min(f,this.sr*.46)/this.sr,s=sin(w)/(2*this.q),c=cos(w),A=10**(this.g/40),k=this.k;let b0,b1,b2,a0=1+s,a1=-2*c,a2=1-s;if(k==='lp'){b1=1-c;b0=b2=b1/2;}else if(k==='hp'){b1=-1-c;b0=b2=-b1/2;}else if(k==='bp'){b0=s;b1=0;b2=-s;}else{b0=1+s*A;b1=-2*c;b2=1-s*A;a0=1+s/A;a2=1-s/A;}this.B=[b0/a0,b1/a0,b2/a0,a1/a0,a2/a0];}
  p(x){const B=this.B,y=B[0]*x+this.a;this.a=B[1]*x-B[3]*y+this.b;this.b=B[2]*x-B[4]*y;return y;}}
const make=(d,sr,f)=>{const a=new Float32Array(d*sr|0);for(let i=0;i<a.length;i++)a[i]=f(i/sr,i);return a;};
const level=(l,p=.9)=>{l=Array.isArray(l)?l:[l];let m=0;for(const a of l)for(const x of a)m=max(m,abs(x));for(const a of l){const e=min(a.length,300);for(let i=0;i<a.length;i++)a[i]*=p/(m||1);for(let i=0;i<e;i++)a[a.length-1-i]*=i/e;}return l;};
// a saw whose corner is rounded, so that high notes do not whistle
class Saw{constructor(sr){this.sr=sr;this.x=R();}p(f){const d=f/this.sr;let x=this.x+=d;if(x>=1)x=this.x-=1;let y=2*x-1;if(x<d){const t=x/d;y-=t+t-t*t-1;}else if(x>1-d){const t=(x-1)/d;y-=t*t+t+t+1;}return y;}}
// a slowly wandering number, about f times a second, between -1 and 1
const wander=(sr,f)=>{let a=N(),b=N(),x=0;return()=>{x+=f/sr;if(x>=1){x-=1;a=b;b=N();}const u=x*x*(3-2*x);return a+(b-a)*u;};};
// struck things: a list of [ratio, loudness, seconds to fade]
const struck=(d,sr,f,M,hit,bend=0)=>{const ph=M.map(()=>U(0,.4)),h=hit||(()=>0);return make(d,sr,(t,i)=>{let y=0;const k=1+bend*exp(-t*26);for(let j=0;j<M.length;j++){ph[j]+=TAU*f*M[j][0]*k/sr;y+=sin(ph[j])*M[j][1]*exp(-t*5/M[j][2]);}return y*min(1,t*1500)+h(t,i);});};
const puff=(sr,k,f,q,a,d)=>{const b=new F(k,f,q,sr);return t=>b.p(N())*a*exp(-t/d);};
const loop=(l,sr,x)=>l.map(a=>{const n=x*sr|0,o=a.slice(0,a.length-n);for(let i=0;i<n;i++){const u=i/n;o[i]=a[i]*Math.sqrt(u)+a[a.length-n+i]*Math.sqrt(1-u);}return o;});

// ---- instruments
const pat=f=>struck(1.1,HI,f,[[1,1,.62],[2.0,.55,.40],[3.01,.30,.24],[4.03,.13,.15],[5.1,.06,.09]],puff(HI,'bp',f*6,.7,.75,.012),.05);              // paste on the skin pulls its overtones into tune
const patDry=f=>struck(.30,HI,f*1.01,[[1,.8,.14],[2.0,.6,.10],[3.02,.4,.07]],puff(HI,'bp',1900,.6,1.1,.010),.08);
const patma=(f,d)=>{const b=puff(HI,'lp',420,.7,1.4,.030),c=puff(HI,'bp',1300,.7,.42,.010);return struck(d,HI,f,[[1,1,d*.95],[1.59,.42,d*.5],[2.14,.26,d*.3],[2.65,.15,d*.2]],t=>b(t)+c(t),.55).map(x=>tanh(x*1.5));};
const kyi=f=>{const b=puff(HI,'lp',1500,.7,.5,.008);return struck(2.2,HI,f,[[1,1,2.1],[1.0035,.5,1.9],[2.01,.42,1.1],[2.74,.20,.7],[3.76,.16,.42],[5.2,.09,.22]],b);};
const maung=f=>{const b=puff(HI,'lp',700,.7,.7,.02);return struck(4.6,HI,f,[[1,1,5.2],[1.006,.65,4.6],[1.52,.26,2.8],[2.02,.42,3.0],[2.71,.24,1.8],[3.35,.16,1.2],[4.4,.10,.7]],b,.012);};
const gong=()=>{const M=[];for(let i=0;i<26;i++)M.push([1+i*.37+U(-.1,.1),1/(1+i*.5),6/(1+i*.22)]);const f=74,sw=M.map((m,i)=>1/(1+i*.18)),ph=M.map(()=>U(0,6));const h=puff(HI,'lp',380,.7,1.1,.05);return make(6.5,HI,t=>{let y=h(t);for(let j=0;j<M.length;j++){ph[j]+=TAU*f*M[j][0]/HI;y+=sin(ph[j])*M[j][1]*exp(-t*4.6/M[j][2])*(1-exp(-t*(3+40*sw[j]**3)));}return tanh(y*.55);});};   // its brightness blooms after the blow
const si=f=>struck(1.6,HI,f,[[1,1,1.5],[1.004,.7,1.4],[1.83,.5,.8],[2.71,.34,.5],[3.9,.2,.28]],puff(HI,'hp',6000,.7,.5,.004));
const wa=()=>struck(.16,HI,U(1080,1160),[[1,1,.045],[1.62,.7,.035],[2.7,.5,.02]],puff(HI,'bp',2300,1,1.8,.004));
const linkwin=(d=2.4)=>{const h=[3100,4700,6900,9800].map((f,i)=>[new F('bp',f,1.1,HI),d/(1.6+i*.8)]),M=[];for(let i=0;i<18;i++)M.push([U(380,6200),U(.05,.2),U(.4,1)*d*.8]);const ph=M.map(()=>U(0,6));return make(d,HI,t=>{let y=0;const n=N();for(const [b,k] of h)y+=b.p(n)*exp(-t/k*1.6);for(let j=0;j<M.length;j++){ph[j]+=TAU*M[j][0]/HI;y+=sin(ph[j])*M[j][1]*exp(-t*4/M[j][2]);}return y*(1-exp(-t*260));});};
const saung=f=>{const sr=HI,L=sr/f-.5,n=floor(L),fr=L-n,b=new Float32Array(n+2),lp=new F('lp',min(5200,f*7),.6,sr);let e=[];for(let i=0;i<n+2;i++)e.push(lp.p(N()));const c=max(2,n*.23|0);for(let i=0;i<n+2;i++)b[i]=e[i]-.8*e[(i+c)%(n+2)];let p=0,z=0;const g=.9975-.6/f*.35,body=new F('pk',210,1.1,sr,5),b2=new F('pk',520,1.4,sr,3);return make(3.2,sr,()=>{const q=(p+1)%(n+2),r=(p+2)%(n+2),x=b[q]*(1-fr)+b[r]*fr,o=b[p];const y=(x*.62+z*.38)*g;z=x;b[p]=y;p=q;return b2.p(body.p(o));});};   // a silk string on a skin-covered boat

// ---- things that sing: one unbroken breath over a whole phrase
// notes: [frequency, start, length] in seconds
export const notes=(s,beat)=>{const o=[];s.split(/[\s/]+/).filter(Boolean).forEach((k,i)=>{if(k==='-'){if(o.length)o[o.length-1][2]+=beat;}else if(k!=='.')o.push([hz(k),i*beat,beat]);});return o;};
const line=(L,sr,d,o)=>{                                                       // the pitch and breath of a phrase, sample by sample
  const f=new Float32Array(d*sr|0),g=new Float32Array(f.length);let cur=L[0][0]*.93,amp=0,j=0;const wob=wander(sr,7);
  for(let i=0;i<f.length;i++){const t=i/sr;while(j<L.length-1&&t>=L[j+1][1]-.012)j++;const [q,s,l]=L[j],u=t-s,next=L[j+1];let want=q;
    if(o.grace&&l>o.grace&&u<.075&&u>=0&&j%2===0)want=q*1.105;                    // a quick upper note before the long ones
    if(o.fall&&l>o.fall&&u>l-.13)want=q*.965;
    cur+=(want-cur)*(1-exp(-1/(sr*o.slide)));const vb=min(1,max(0,(u-.22)*2.2))*o.vib;
    const on=u<0||u>l*(next&&next[1]<=s+l+.01&&!o.gap?1:.90)?0:1-(o.dip||.25)*exp(-abs(u)*40)*(j?1:0);amp+=(on-amp)*(1-exp(-1/(sr*(on>amp?o.att:o.rel))));
    f[i]=cur*(1+vb*sin(TAU*o.vf*t)+wob()*o.wob);g[i]=amp*(l>1?1-.18*min(1,u/l):1);}return [f,g];};
const hne=(s,beat)=>{const sr=LO,L=notes(s,beat),d=L.at(-1)[1]+L.at(-1)[2]+.5,[f,g]=line(L,sr,d,{slide:.016,vib:.011,vf:5.7,wob:.004,att:.014,rel:.045,grace:.5,fall:.9}),a=new Saw(sr),b=new Saw(sr),q=[new F('pk',1150,1.5,sr,11),new F('pk',2750,2.0,sr,12),new F('pk',4300,2,sr,5),new F('hp',420,.7,sr),new F('lp',7200,.7,sr)],nz=new F('bp',2600,.8,sr);
  return make(d,sr,(t,i)=>{let x=a.p(f[i])*.6+b.p(f[i]*1.0032)*.4;x=x*(.75+.25*x);x+=nz.p(N())*.35*g[i];for(const k of q)x=k.p(x);return tanh(x*.55*g[i]);});};
const palwei=(s,beat)=>{const sr=LO,L=notes(s,beat),d=L.at(-1)[1]+L.at(-1)[2]+.7,[f,g]=line(L,sr,d,{slide:.024,vib:.009,vf:4.9,wob:.005,att:.05,rel:.10,grace:1.1,fall:1.7,dip:.5}),br=new F('bp',900,1.2,sr),b2=new F('hp',2600,.7,sr);let p=0;return make(d,sr,(t,i)=>{p+=TAU*f[i]/sr;if(!(i&63))br.set(f[i]*1.02);const n=N(),v=g[i];return (sin(p)+.26*v*sin(2*p+.4)+.10*v*v*sin(3*p)+.03*sin(4*p))*v+br.p(n)*.42*v+b2.p(n)*.018*v;});};
const hum=(s,beat)=>{const sr=LO,L=notes(s,beat).map(n=>[n[0]/2,n[1],n[2]]),d=L.at(-1)[1]+L.at(-1)[2]+.5,[f,g]=line(L,sr,d,{slide:.045,vib:.010,vf:5.1,wob:.008,att:.07,rel:.11,fall:.9,dip:.35}),a=new Saw(sr),q=[new F('lp',560,.8,sr),new F('pk',270,2,sr,8),new F('pk',980,3,sr,7),new F('pk',2200,3,sr,5)],nz=new F('bp',700,.7,sr);return make(d,sr,(t,i)=>{let x=a.p(f[i])+nz.p(N())*.10;for(const k of q)x=k.p(x);return x*g[i];});};

// ---- beasts. A trumpet of an Asian elephant lies about 470-680 Hz and lasts about a second; a rumble starts below 20 Hz and carries overtones to 1000 Hz (sources in docs/05-sound.md)
const trumpet=(f0,d,wild)=>{const sr=HI,a=new Saw(sr),b=new Saw(sr),w=wander(sr,38),w2=wander(sr,9),w3=wander(sr,150),q=[new F('pk',820,1.4,sr,9),new F('pk',1750,1.8,sr,9),new F('pk',3200,2,sr,6),new F('hp',240,.7,sr),new F('lp',7800,.7,sr)],nz=new F('bp',1500,.5,sr);
  return make(d+.25,sr,t=>{const u=t/d,sh=(.55+.45*min(1,u*7))*(1+.14*sin(min(1,u)*PI))*(u>.72?1-(u-.72)*1.15:1),r=w3(),f=f0*sh*(1+.035*w()+.05*w2()+.045*wild*r),x=a.p(f)*.7+b.p(f*.5)*(.22+.5*wild*max(0,w2())),e=min(1,t*30)*(u<1?1:exp(-(u-1)*22))*(1-.25*u)*(1+.35*wild*r);let y=x+nz.p(N())*(.55+.9*wild)*(1+.6*x);y=tanh(y*1.5);for(const k of q)y=k.p(y);return tanh(y*.45)*e;});};
const rumble=(f0,d,rough)=>{const sr=HI,w=wander(sr,5),w2=wander(sr,24),q=[new F('lp',430,.8,sr),new F('pk',62,1.6,sr,8),new F('pk',135,2,sr,9),new F('pk',310,2.2,sr,6)],nz=new F('bp',240,.7,sr);let p=0;return make(d,sr,t=>{const u=t/d,f=f0*(.8+.45*sin(PI*min(1,u*1.15)))*(1+.07*w()+.10*rough*w2());p+=f/sr;const x=p%1,y0=exp(-x*7)*2-.28;let y=y0*(1+.5*rough*w2())+nz.p(N())*(.5+1.1*rough)*exp(-x*4);y=tanh(y*(1+rough));for(const k of q)y=k.p(y);return tanh(y*.8)*sin(PI*min(1,u*3+.02)/2)*cos(PI/2*max(0,(u-.55)/.45));});};
const blow=(d,f,fl)=>{const sr=HI,a=new F('bp',f,.9,sr),b=new F('bp',f*3.1,.8,sr),w=wander(sr,fl);return make(d,sr,t=>{const u=t/d,n=N();if(!(t*sr&127)){a.set(f*(1.25-.5*u));}return (a.p(n)+.35*b.p(n))*(1-exp(-t*55))*(1-u)**1.4*(1+.55*w());});};
const grit=(sr,rate,k,f,q)=>{const b=new F(k,f,q,sr);let e=0;return(d=1)=>{if(R()<rate*d/sr)e=U(.3,1)*(R()<.5?1:-1);const y=b.p(e*(.4+R()));e*=.86;return y;};};   // small stones, dry stalks, sparks
const step=()=>{const f=U(38,46),g=grit(HI,900,'bp',U(700,1200),.7),b=puff(HI,'lp',190,.8,3.2,.055),c=puff(HI,'lp',700,.7,.5,.03);let p=0;const J=[0,1,2,3].map(()=>[U(2300,4600),U(.03,.16),U(.02,.05)]),jp=J.map(()=>0);return make(.62,HI,t=>{p+=TAU*f*(1+1.3*exp(-t*34))/HI;let y=sin(p)*exp(-t*11)*1.1+b(t)+c(t)+g(exp(-t*9))*.9*exp(-t*8);J.forEach((j,i)=>{jp[i]+=TAU*j[0]/HI;if(t>j[1])y+=sin(jp[i])*j[2]*exp(-(t-j[1])*30);});return tanh(y*1.2);});};   // foot, dust, and the bells of the anklet
const body=(d,f,k)=>{const b=puff(HI,'lp',300,.7,3.4,.07),c=puff(HI,'bp',900,.6,1.4,.022),g=grit(HI,1400,'bp',900,.6);let p=0;return make(d,HI,t=>{p+=TAU*f*(1+1.6*exp(-t*26))/HI;return tanh((sin(p)*1.5*exp(-t*6.5)+b(t)+c(t)+g(exp(-t*5))*.6*exp(-t*4))*k);});};   // four tons against four tons
const harness=()=>{const J=Array.from({length:22},()=>[U(1900,6400),U(0,.55)**1.3,U(.05,.22),U(9,26)]),p=J.map(()=>0);return make(1.1,HI,t=>{let y=0;J.forEach((j,i)=>{if(t>j[1]){p[i]+=TAU*j[0]/HI;y+=sin(p[i])*j[2]*exp(-(t-j[1])*j[3]);}});return y;});};

// ---- steel, wood, ivory, air
const steel=(f,d,sc)=>{const M=[[1,1],[1.48,.55],[2.32,.7],[2.98,.4],[3.71,.45],[4.6,.3],[5.13,.3],[6.7,.18],[8.2,.1]].map(([r,a],i)=>[r*U(.985,1.015),a*U(.6,1),d/(1+i*.32)]),h=puff(HI,'hp',3800,.7,1.4,.006),g=new F('bp',f*3.4,3,HI),w=wander(HI,90);return struck(d*1.15,HI,f,M,t=>h(t)+(sc&&t<sc?g.p(N())*2.4*(1-t/sc)*(1+w()):0));};
const cutHit=()=>{const b=puff(HI,'lp',520,.8,2.6,.03),c=puff(HI,'bp',1900,.8,1.7,.018),g=grit(HI,1600,'bp',2600,1);let p=0;const f=U(82,104);return make(.42,HI,t=>{p+=TAU*f*(1+.9*exp(-t*40))/HI;return tanh(sin(p)*exp(-t*17)+b(t)+c(t)+g(exp(-t*18))*.8*exp(-t*14));});};
const swish=(d,f)=>{const a=new F('bp',f,1.8,HI),b=new F('bp',f*2.7,2.4,HI);return make(d,HI,(t,i)=>{const u=t/d,k=sin(PI*u)**2.4;if(!(i&31)){const q=.55+.95*sin(PI*min(1,u*1.05));a.set(f*q);b.set(f*2.7*q);}const n=N();return (a.p(n)+.5*b.p(n))*k;});};
const snap=()=>{const T=[0,U(.018,.03),U(.05,.07),U(.09,.14),U(.17,.24)],A=[1,.6,.9,.45,.3],hs=T.map(()=>[new F('bp',U(1500,3200),1.2,HI),new F('bp',U(420,760),3,HI)]),g=grit(HI,700,'hp',2600,.8);return make(.55,HI,t=>{let y=0;T.forEach((s,i)=>{const u=t-s,n=u>0?N()*A[i]*exp(-u*230):0;y+=hs[i][0].p(n)*2.2+hs[i][1].p(n)*3.4;});return tanh(y*1.8+g(exp(-t*10))*.35*exp(-t*9));});};
const shot=()=>{const a=puff(HI,'hp',700,.6,2.2,.014),b=puff(HI,'lp',900,.6,3.2,.09),E=[[.21,.30,1500],[.37,.22,1000],[.62,.16,700],[.98,.10,480]].map(([s,g,f])=>[s,puff(HI,'bp',f,.5,g*4,.12)]);let p=0;return make(2.4,HI,t=>{p+=TAU*(38+120*exp(-t*22))/HI;let y=a(t)+b(t)+sin(p)*exp(-t*7)*1.3;for(const [s,f] of E)if(t>s)y+=f(t-s);return tanh(y*1.6);});};

// ---- people. Throats with two or three formants each, spread from left to right
const VOW=[[720,1180,2550],[480,860,2450],[560,1720,2500],[640,1040,2600]];
const people=(d,sr,n,say)=>{const O=[new Float32Array(d*sr|0),new Float32Array(d*sr|0)];for(let k=0;k<n;k++){const pan=U(.08,.92),l=Math.sqrt(1-pan),r=Math.sqrt(pan),dist=U(.35,1),base=U(98,190)*(R()<.12?1.5:1),w=wander(sr,7),s=new Saw(sr),air=new F('lp',1200+4200*dist*dist,.7,sr);let t=U(0,say.lag);
    while(t<d-.1){const D=say.len(),V=VOW[R()*4|0],q=V.map((f,i)=>new F('bp',f*U(.92,1.1),5+i*2,sr)),f0=base*say.up(),a=dist*U(.6,1),i0=t*sr|0,i1=min(O[0].length,(t+D)*sr|0);for(let i=i0;i<i1;i++){const u=(i-i0)/(D*sr),x=s.p(f0*(1+say.bend*sin(PI*min(1,u*1.25))-.18*u)*(1+.03*w()))+N()*.35;let y=q[0].p(x)+.6*q[1].p(x)+.28*q[2].p(x);y=air.p(y*a*sin(PI*min(1,u*5)/2)*(1-u**4));O[0][i]+=y*l;O[1][i]+=y*r;}t+=D+say.gap();}}return O;};
const shout=n=>people(1.9,HI,n,{lag:.26,len:()=>U(.8,1.35),up:()=>U(1.25,1.6),bend:.22,gap:()=>9});
const murmur=()=>loop(people(9,LO,34,{lag:2,len:()=>U(.10,.42),up:()=>U(.85,1.35),bend:.10,gap:()=>R()<.25?U(.5,1.6):U(.02,.12)}),LO,1);
const cheer=()=>loop(people(7,LO,42,{lag:1.2,len:()=>U(.5,1.3),up:()=>U(1.2,1.7),bend:.2,gap:()=>U(.05,.5)}),LO,1);

// ---- places
const two=(d,sr,f)=>[f(0),f(1)].map(g=>make(d,sr,g));
const wind=()=>loop(two(10,LO,()=>{const a=new F('bp',240,.6,LO),b=new F('bp',900,1.6,LO),w=wander(LO,.5),x=wander(LO,.9);return(t,i)=>{const g=.55+.45*w();if(!(i&255)){a.set(200+170*g);b.set(700+700*g);}const n=N();return a.p(n)*g+b.p(n)*.12*g*g*(1+x());};}),LO,1.5);
const fire=()=>loop(two(8,LO,()=>{const a=new F('lp',170,.7,LO),w=wander(LO,5),g=grit(LO,9,'bp',2300,.8),h=grit(LO,24,'hp',3600,.7);return()=>a.p(N())*(1+.6*w())*.9+g()*1.6+h()*.5;}),LO,1);
const night=()=>{const C=Array.from({length:7},()=>({f:U(3300,5200),r:U(11,19),l:U(.4,1.6),g:U(.5,2.4),a:U(.10,.5),p:U(0,1),t:U(0,3)})),F2=Array.from({length:4},()=>({f:U(330,620),t:U(0,8),a:U(.2,.5),p:U(0,1)}));const O=[new Float32Array(12*LO),new Float32Array(12*LO)];for(const c of C){let t=c.t;while(t<11.5){const n=c.l*U(.7,1.3)*LO|0,i0=t*LO|0;for(let i=0;i<n&&i0+i<O[0].length;i++){const s=i/LO,y=sin(TAU*c.f*s)*max(0,sin(TAU*c.r*s))**2*c.a*min(1,i/900,(n-i)/900);O[0][i0+i]+=y*(1-c.p);O[1][i0+i]+=y*c.p;}t+=n/LO+c.g*U(.6,1.5);}}   // crickets
  for(const c of F2){let t=c.t;while(t<11.4){for(let k=0;k<3;k++){const i0=(t+k*.17)*LO|0;for(let i=0;i<.11*LO&&i0+i<O[0].length;i++){const s=i/LO,y=sin(TAU*c.f*(1+s*1.6)*s)*(.6+.4*sin(TAU*62*s))*sin(PI*s/.11)*c.a*.5;O[0][i0+i]+=y*(1-c.p);O[1][i0+i]+=y*c.p;}}t+=U(2.4,5);}}return loop(O,LO,.5);};   // frogs
const water=()=>{const B=Array.from({length:46},()=>[U(0,.75),U(420,1700),U(.05,.22),U(14,40)]),h=new F('bp',1700,.6,HI),w=wander(HI,26);return make(1.0,HI,t=>{let y=h.p(N())*exp(-t*4.2)*(1-exp(-t*30))*(1+.7*w())*1.3;for(const [s,f,a,k] of B)if(t>s){const u=t-s;y+=sin(TAU*f*(1+u*3)*u)*a*exp(-u*k);}return y;});};
const chew=()=>{const g=grit(HI,420,'bp',1500,.9),h=grit(HI,190,'bp',620,1.2);return make(.8,HI,t=>{const k=max(0,sin(TAU*2.5*t))**2+.05;return tanh((g(k)*1.6+h(k)*2)*k*(1-t/.8));});};
const leaf=()=>{const g=grit(HI,1500,'hp',2200,.7),b=new F('bp',3100,.7,HI);return make(.26,HI,t=>(g(1)*.8+b.p(N())*.35)*sin(PI*t/.26)**1.5);};
const heart=()=>{let p=0;return make(.62,HI,t=>{const b=u=>u>0?exp(-u*17)*min(1,u*200):0;p+=TAU*(44+26*exp(-(t%.24)*30))/HI;return sin(p)*(b(t)+.7*b(t-.24));});};

// ---- the tunes, all written for this game. Four beats to a group; '-' holds, '.' rests
// Battle: the tones c e f g b leaning on e ("Chauk Pauk"), the mode Garfias names for the music that fired up horses before a fight, for chases and for swordplay
export const TUNES={
  A:'e5 - b5 g5 / f5 g5 e5 - / g5 f5 e5 c5 / b4 c5 e5 -',B:'b5 - c6 b5 / g5 - b5 g5 / f5 e5 f5 g5 / e5 c5 b4 -',C:'e5 c5 b4 g4 / b4 - c5 e5 / f5 g5 f5 e5 / c5 b4 e4 -',D:'e6 - c6 b5 / c6 b5 g5 - / b5 g5 f5 e5 / g5 f5 e5 -',
  // the title, and the chronicle page: c d e g a ("Patt Sa Bou")
  P:'g5 - a5 g5 / e5 - d5 - / e5 g5 e5 d5 / c5 - - -',Q:'c6 - a5 g5 / a5 - g5 e5 / d5 e5 g5 e5 / d5 - - -',S:'e5 - g5 a5 / c6 - d6 c6 / a5 g5 e5 g5 / a5 - - -',V:'g5 e5 d5 c5 / d5 - e5 g5 / e5 d5 c5 a4 / c5 - - -',
  // the keeper's song, which the elephant knows; it comes back wherever the two of them are alone
  K:'c5 - e5 f5 / g5 - f5 e5 / c5 - b4 - / c5 - - -',L:'g5 - b5 g5 / f5 - e5 - / f5 g5 e5 c5 / b4 - - -',M:'c6 - b5 g5 / b5 g5 f5 e5 / g5 f5 e5 c5 / e5 - - -',
  // two armies looking at each other
  X:'e5 - - - / f5 e5 c5 - / b4 - - - / . . . .',Y:'b4 - c5 e5 / f5 - - e5 / e5 - - - / . . . .',
  win:'e5 g5 b5 - / c6 b5 e6 -',lose:'b5 g5 f5 e5 / c5 - b4 -',sad:'g5 - f5 e5 / c5 - b4 - / c5 - - -'};
export const BEAT={duel:.43,title:.80,night:.98,field:.72,sad:1.05};
const phr={A:'duel',B:'duel',C:'duel',D:'duel',P:'title',Q:'title',V:'title',X:'field',Y:'field',win:'duel',lose:'title'};

// everything, in the order in which it is first needed: [name, rate, make]
export const LIST=[
  ...[1,2].map(i=>['tick'+i,HI,()=>kyi(hz('g5')*(i>1?.84:1))]),...[1,2].map(i=>['leaf'+i,HI,leaf]),
  ...['c4','g4','d5','a5'].map(n=>['pat_'+n,HI,()=>pat(hz(n))]),...['c5','g5'].map(n=>['dry_'+n,HI,()=>patDry(hz(n))]),['patma1',HI,()=>patma(58,1.3)],['patma2',HI,()=>patma(88,.7)],
  ...['c4','g4','d5','a5'].map(n=>['kyi_'+n,HI,()=>kyi(hz(n))]),...['c3','g3'].map(n=>['maung_'+n,HI,()=>maung(hz(n))]),['gong',HI,gong],['si',HI,()=>si(3150)],['wa1',HI,wa],['wa2',HI,wa],['linkwin',HI,()=>linkwin()],['chap',HI,()=>linkwin(.35)],
  ...['P','Q','V'].map(k=>['hne_'+k,LO,()=>hne(TUNES[k],BEAT.title)]),['wind',LO,wind],['murmur',LO,murmur],
  ...['c3','g3','d4','a4','e5'].map(n=>['harp_'+n,HI,()=>saung(hz(n))]),['night',LO,night],['fire',LO,fire],...['K','L','M'].map(k=>['flute_'+k,LO,()=>palwei(TUNES[k],BEAT.night)]),
  ...[1,2,3].map(i=>['step'+i,HI,step]),['step4',HI,step],...[[540,1.15,.25],[600,.95,.5],[480,1.35,.15],[650,.8,.8]].map((a,i)=>['trumpet'+(i+1),HI,()=>trumpet(...a)]),...[[21,1.3,.35],[26,1.0,.7],[18,1.7,.15]].map((a,i)=>['rumble'+(i+1),HI,()=>rumble(...a)]),['roar1',HI,()=>rumble(58,1.1,1)],['roar2',HI,()=>rumble(70,.85,1)],
  ...[[.42,330,30],[.55,270,24],[.34,420,38]].map((a,i)=>['blow'+(i+1),HI,()=>blow(...a)]),['body1',HI,()=>body(.9,44,1.1)],['body2',HI,()=>body(.75,52,1)],['fall',HI,()=>body(1.4,34,1.4)],['harness1',HI,harness],['harness2',HI,harness],
  ...[[760,.75,0],[930,.6,.05],[1080,.55,0],[840,.7,.07]].map((a,i)=>['steel'+(i+1),HI,()=>steel(...a)]),['ring1',HI,()=>steel(1240,1.7,.02)],['ring2',HI,()=>steel(1390,1.6,.03)],...[1,2,3].map(i=>['hit'+i,HI,cutHit]),...[[.30,620],[.36,520],[.26,760]].map((a,i)=>['swish'+(i+1),HI,()=>swish(...a)]),...[1,2,3].map(i=>['snap'+i,HI,snap]),
  ...['A','B','C','D','win','lose','X','Y'].map(k=>['hne_'+k,LO,()=>hne(TUNES[k],BEAT[phr[k]])]),['shout1',HI,()=>shout(30)],['shout2',HI,()=>shout(24)],['cheer',LO,cheer],['heart',HI,heart],['shot',HI,shot],
  ['hum',LO,()=>hum('c4 - e4 f4 / g4 - f4 e4 / c4 - b3 - / c4 - - -',.62)],['flute_sad',LO,()=>palwei(TUNES.sad,BEAT.sad)],...[1,2].map(i=>['water'+i,HI,water]),...[1,2].map(i=>['chew'+i,HI,chew])];
export function* bank(){for(let i=0;i<LIST.length;i++){const [name,sr,f]=LIST[i];R=rng(101+i*7919);yield {name,sr,data:level(f())};}}   // the same seed every time, so what was checked is what is heard
