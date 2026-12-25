// Plays one bout in real time with key and mouse events, a third of a second late like a person, and times every frame.
// node tools/play.mjs [level 0-2] [WxH] [picture.png] [seconds before the picture]
import {browser,bout} from './player.mjs';
const [level='0',size='1600x900',pic,after='4']=process.argv.slice(2),[w,h]=size.split('x').map(Number),b=await browser(w,h,58,'play');
await b.go(`http://localhost:${process.env.PORT||5250}`+'/?level='+level);await new Promise(r=>setTimeout(r,500));if(pic)setTimeout(()=>b.picture(pic),after*1000);
console.log(JSON.stringify(await b.run(bout,42000)));await b.close(b.errors?1:0);
