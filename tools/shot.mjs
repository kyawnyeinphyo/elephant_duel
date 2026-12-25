// Pictures of the running dev server, all views side by side in one browser. node tools/shot.mjs <folder> name="query@WxH" ...
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const [out,...jobs]=process.argv.slice(2),port=9300+Math.floor(Math.random()*500),dir=join(tmpdir(),'elephant-duel-shots');mkdirSync(out,{recursive:true});   // kept, so compiled shaders are reused
const ch=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'--use-angle=d3d11','--ignore-gpu-blocklist','--hide-scrollbars','about:blank'],{stdio:'ignore'});
let failed=false;const seen=new Set();   // the same complaint is printed once
const nap=t=>new Promise(r=>setTimeout(r,t)),J=async(u,o)=>(await fetch(`http://127.0.0.1:${port}${u}`,o)).json();
const one=async j=>{const k=j.indexOf('='),name=j.slice(0,k),[q,sz='1600x900']=j.slice(k+1).split('@'),[w,h]=sz.split('x').map(Number),t0=Date.now();
  const t=await J('/json/new?about:blank',{method:'PUT'}),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0,bad=false;const wait={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait[m.id]?.(m.result);else if(m.method==='Runtime.exceptionThrown')bad=true,console.log(name,'ERROR',m.params.exceptionDetails.exception?.description?.slice(0,500));else if(m.method==='Runtime.consoleAPICalled'&&/error|warn/.test(m.params.type)){const s=m.params.args.map(a=>String(a.value).slice(0,1500)).join(' ');const key=s.slice(0,900);if(!/X3595/.test(s)&&!seen.has(key)){seen.add(key);console.log(name,s.slice(0,700));}}};
  const cmd=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}));});
  await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});await cmd('Page.navigate',{url:'http://localhost:5250/?'+q});
  let ok=false;for(let i=0;i<300&&!ok&&!bad;i++){await nap(100);ok=(await cmd('Runtime.evaluate',{expression:'document.title'}))?.result?.value==='ready';}
  await nap(150);const s=await cmd('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(s.data,'base64'));if(bad)failed=true;console.log(name,ok?'ok':'NOT READY',Date.now()-t0,'ms');ws.close();};
const late=setTimeout(()=>{console.log('GAVE UP after 50 s');ch.kill();process.exit(1);},50000);   // a stuck page must not hold everything up
try{for(let i=0;i<80;i++){try{await J('/json/version');break;}catch{await nap(100);}}const todo=[...jobs];await Promise.all([0,1,2,3].map(async()=>{while(todo.length)await one(todo.shift());}));   // four pages at a time; more can stall the card
}finally{clearTimeout(late);ch.kill();}process.exit(failed?1:0);
