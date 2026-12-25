// A strip of moments from one story picture, so that movement can be judged: node tools/film.mjs <out.png> <beat> [n=12] [step=.35] [cols=4] [from=.5] [hit=1,3 seconds at which the keeper works in time] [miss=2] [ch=4] [cam=px,py,pz,lx,ly,lz,fov] [w=480]
import {browser} from './player.mjs';
const [out,beat,...rest]=process.argv.slice(2),o={n:12,step:.35,cols:4,from:.5,hit:'',miss:'',ch:4,cam:'',w:480,...Object.fromEntries(rest.map(x=>x.split('=')))},W=+o.w,H=Math.round(W*.5625),rows=Math.ceil(o.n/o.cols);
const b=await browser(W*o.cols,H*rows,55,'film-'+beat);await b.cmd('Network.setCacheDisabled',{cacheDisabled:true});await b.go(`http://localhost:${process.env.PORT||5250}/?beat=${beat}&still=${o.from}&ch=${o.ch}`);
const r=await b.run(async o=>{while(document.title!=='ready')await new Promise(r=>setTimeout(r,50));const N=t=>String(t).split(',').filter(Boolean).map(Number),hit=N(o.hit),miss=N(o.miss),cam=N(o.cam),R=__g.cam3.render,c=__r.domElement;const w=c.width,h=c.height;
  const S=document.createElement('canvas');S.width=o.W*o.cols;S.height=o.H*Math.ceil(o.n/o.cols);const x=S.getContext('2d');x.imageSmoothingQuality='high';__g.cam.aspect=16/9;let t=+o.from;const log=[];
  const draw=(...a)=>{if(cam.length){const C=__g.cam;C.position.set(...cam.slice(0,3));C.lookAt(...cam.slice(3,6));C.fov=cam[6]||34;C.updateProjectionMatrix();C.updateMatrixWorld();}R.apply(__g.cam3,a);};
  for(let i=0;i<o.n;i++){const k=Math.max(1,Math.round(o.step*60));for(let j=0;j<k;j++){t+=1/60;while(hit.length&&hit[0]<=t){hit.shift();__g.tend(o.beat,true);}while(miss.length&&miss[0]<=t){miss.shift();__g.tend(o.beat,false);}__g.cam3.render=j===k-1?draw:()=>{};__g.frame(1/60);}
    const X=(i%o.cols)*o.W,Y=Math.floor(i/o.cols)*o.H;x.drawImage(c,X,Y,o.W,o.H);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText(t.toFixed(2),X+6,Y+18);log.push(window.__probe?__probe(t):0);}
  S.style.cssText='position:fixed;inset:0;z-index:999;width:100vw;height:100vh';document.body.append(S);return log;},{...o,beat,W,H});
await new Promise(r=>setTimeout(r,200));await b.picture(out);if(r?.[0])console.log(JSON.stringify(r));await b.close(b.errors?1:0);
