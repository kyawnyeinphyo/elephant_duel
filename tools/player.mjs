// Shared by play.mjs and story.mjs: a headless Chrome of its own, and a pair of hands that see a third of a second late.
import {spawn} from 'node:child_process';import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const nap=t=>new Promise(r=>setTimeout(r,t));
// name: a profile kept between runs, so that shaders are compiled once; leave it out for a first visit
export async function browser(w,h,limit,name){
  const port=9850+Math.floor(Math.random()*4000),home=name?join(tmpdir(),'elephant-duel-'+name):mkdtempSync(join(tmpdir(),'elephant-duel-'));
  const ch=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${home}`,'--use-angle=d3d11','--ignore-gpu-blocklist','about:blank'],{stdio:'ignore'});
  const o={errors:0,async close(code=0){clearTimeout(late);const gone=new Promise(r=>ch.once('exit',r));ch.kill();await Promise.race([gone,nap(1500)]);if(!name)try{rmSync(home,{recursive:true,force:true,maxRetries:4});}catch{}process.exit(code);}},late=setTimeout(async()=>{console.log(`GAVE UP after ${limit} s`);await Promise.race([o.late?.(),nap(1500)]);o.close(1);},limit*1000);
  let t;for(let i=0;i<100&&!t;i++)try{t=await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json();}catch{await nap(100);}
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const on={};o.cmd=(method,params={})=>new Promise(r=>{on[++id]=r;ws.send(JSON.stringify({id,method,params}));});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)on[m.id]?.(m.result);else if(m.method==='Runtime.exceptionThrown'){o.errors++;console.log('ERROR',m.params.exceptionDetails.exception?.description?.slice(0,400));}else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error'){o.errors++;console.log('CONSOLE',m.params.args.map(a=>a.value??a.description).join(' ').slice(0,400));}};
  await o.cmd('Runtime.enable');await o.cmd('Page.enable');await o.cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  o.go=async url=>{await o.cmd('Page.navigate',{url});for(let i=0;i<150;i++){await nap(100);if(o.errors||(await o.cmd('Runtime.evaluate',{expression:'!!window.__g'}))?.result?.value)break;}if(o.errors||!(await o.cmd('Runtime.evaluate',{expression:'!!window.__g'}))?.result?.value){console.log('the page did not start');await o.close(1);}};   // stop at once if the page is broken
 o.run=async(f,...a)=>{const r=await o.cmd('Runtime.evaluate',{expression:`(${f})(${a.map(x=>typeof x==='function'?`(${x})`:JSON.stringify(x)).join(',')})`,awaitPromise:true,returnByValue:true});if(r?.exceptionDetails){o.errors++;console.log('ERROR',r.exceptionDetails.exception?.description);}return r?.result?.value;};
  o.picture=async p=>{const s=await o.cmd('Page.captureScreenshot',{format:'png'});writeFileSync(p,Buffer.from(s.data,'base64'));};return o;}
// runs inside the page: plays one bout to its end, or for `limit` ms, and times every frame
export const bout=async(limit,each)=>{const K=(t,code)=>dispatchEvent(new KeyboardEvent(t,{code,bubbles:true,cancelable:true})),c=document.querySelector('canvas'),down={},wait=t=>new Promise(r=>setTimeout(r,t));
  const hold=(k,on)=>{if(!!down[k]!==on){down[k]=on;K(on?'keydown':'keyup',k);}},tap=async k=>{K('keydown',k);await wait(70);K('keyup',k);},btn=(on,b)=>(on?c:window).dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{button:b,bubbles:true}));
  const mouse=l=>{const h=innerHeight,p=[[0,-.25],[-.25,.05],[.25,.05]][l];dispatchEvent(new PointerEvent('pointermove',{clientX:innerWidth/2+p[0]*h,clientY:h/2+p[1]*h,bubbles:true}));};
  while(!window.__g||__g.mode()!=='play')await wait(50);const d=__g.d,log={far:[],lock:[],ev:{}},say=d.say.bind(d);d.say=(k,w,o)=>{log.ev[k+w]=(log.ev[k+w]||0)+1;say(k,w,o);};
  const q=[],t0=performance.now();let last=t0,guard=false,busy=0,next=0;
  while(!d.end&&performance.now()-t0<limit){await new Promise(r=>requestAnimationFrame(r));const n=performance.now();log[d.phase]?.push(n-last);last=n;each?.(d,n-t0);const a=d.f[0],b=d.f[1];q.push([n,{act:b.act&&{...b.act},to:b.to,open:b.open,lane:b.lane}]);while(q[1]&&q[1][0]<n-330)q.shift();const o=q[0][1];
    hold('KeyD',d.phase==='far'?a.sta>50:a.sta>35);const want=(o.to+2)%3;hold('KeyS',want===0);hold('KeyW',want===2);if(document.querySelector('.hud .breath.now')&&n>busy){busy=n+700;tap('Space');}
    const g=!!o.act;if(g)mouse(o.act.lane);if(g!==guard){guard=g;btn(g,2);}if(!g&&d.reach()&&n>next){next=n+1500;mouse((o.lane+1)%3);setTimeout(()=>{btn(true,0);setTimeout(()=>btn(false,0),o.open>.6?320:80);},30);}}
  for(const k in down)hold(k,false);if(guard)btn(false,2);const st=a=>{a=a.slice(5).sort((x,y)=>x-y);const p=f=>+(a[a.length*f|0]||0).toFixed(1);return{frames:a.length,median:p(.5),p95:p(.95),worst:p(.999)};};
  return {end:d.end&&{how:d.end.how,win:d.end.win,seconds:+d.end.t.toFixed(1)},far:st(log.far),lock:st(log.lock),scale:+__g.scale.toFixed(2),events:log.ev};};
