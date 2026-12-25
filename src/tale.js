// The spoken parts: black cards, lines under the picture, choices, and the breathing task. Each returns a promise.
const el=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;p?.append(e);return e;};
export class Quit extends Error{}
export class Tale{
  constructor(){const b=this.b=el('div','tale',document.body);this.black=el('div','black',b);this.cardE=el('div','card',b);el('i','bar top',b);el('i','bar bot',b);this.box=el('div','say',b);this.name=el('strong','',this.box);this.text=el('p','',this.box);this.more=el('small','',this.box,'<kbd>Space</kbd>');this.opts=el('div','opts',b);this.task=el('div','task',b);
    this.skipB=el('button','skip',b,'စကားပြော ကျော်');this.skipB.onclick=e=>{e.stopPropagation();this.skip=true;this.next?.();};this.dead=true;this.held=false;this.push=0;
    addEventListener('keydown',e=>{if(this.dead||this.held||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Space'||e.code==='Enter'){if(e.target.closest?.('button')&&e.code==='Enter')return;e.preventDefault();this.tap();}const n='123456789'.indexOf(e.key);if(n>=0&&e.key)this.opts.children[n]?.click();});
    b.addEventListener('pointerdown',e=>{if(!e.target.closest('button')&&!this.held)this.tap();});}
  tap(){this.push++;this.next?.();}
  open(){this.dead=false;this.skip=false;this.held=false;this.b.classList.add('on');}
  close(){this.b.classList.remove('on');this.clear();this.black.classList.remove('on');}
  clear(){this.box.classList.remove('on');this.opts.innerHTML='';this.opts.classList.remove('on');this.task.classList.remove('on');this.cardE.classList.remove('on');this.skipB.classList.remove('on');}
  quit(){if(this.dead)return;this.dead=true;this.close();const f=this.fail;this.next=this.fail=null;f?.(new Quit());}
  wait(set){return new Promise((ok,no)=>{if(this.dead)return no(new Quit());this.fail=no;set(x=>{this.fail=this.next=null;ok(x);});});}
  sleep(ms){return this.wait(ok=>{let left=this.skip?Math.min(ms,250):ms,last=performance.now();const f=()=>{if(this.dead)return;const n=performance.now();if(!this.held)left-=n-last;last=n;left<=0?ok():setTimeout(f,30);};f();});}
  async fade(on,ms=700){this.black.style.transitionDuration=ms+'ms';this.black.classList.toggle('on',on);await this.sleep(ms);}
  async card(small,big,ms=3200){this.skipB.classList.remove('on');this.black.classList.add('on');this.cardE.innerHTML=`<p>${small}</p>${big?`<h1>${big}</h1>`:''}`;this.cardE.classList.add('on');const cut=this.push;let left=this.skip?600:ms;while(left>0&&(this.push===cut||left>ms-300)){await this.sleep(50);left-=50;}this.cardE.classList.remove('on');await this.sleep(400);}
  async say(who,text){if(this.skip)return;this.show(who,text);this.skipB.classList.add('on');await this.wait(ok=>{setTimeout(()=>{if(!this.dead)this.next=ok;},220);});this.box.classList.remove('on');}
  show(who,text,more=true){this.name.textContent=who||'';this.name.hidden=!who;this.text.innerHTML=text;this.more.hidden=!more;this.box.classList.toggle('narr',!who);this.box.classList.add('on');}
  // list: [key, words, small print]; asks holds the question
  async choose(who,ask,list){this.show(who,ask,false);this.skipB.classList.remove('on');this.opts.innerHTML='';const k=await this.wait(ok=>{list.forEach(([key,t,sub],i)=>{const b=el('button','',this.opts,`<kbd>${i+1}</kbd><span>${t}${sub?`<small>${sub}</small>`:''}</span>`);b.onclick=e=>{e.stopPropagation();ok(key);};});this.opts.classList.add('on');});this.opts.classList.remove('on');this.opts.innerHTML='';this.box.classList.remove('on');return k;}
  // press on the elephant's out-breath, n times; phase() gives 0..1. Returns how well, 0..1
  async breathe(text,n,phase,hit){this.show('',text,false);this.task.innerHTML=`<div class="breath"><svg viewBox="-50 -50 100 100"><circle class="win" r="24"/><circle class="ring" r="40"/><circle class="core" r="14"/></svg><kbd>Space</kbd></div><div class="dots">${'<i></i>'.repeat(n)}</div>`;this.task.classList.add('on');const br=this.task.firstChild,ring=br.querySelector('.ring'),dots=[...this.task.querySelectorAll('.dots i')];
    const good=await this.wait(ok=>{let k=0,g=0,seen=this.push,cool=0,was=phase();const f=()=>{if(this.dead)return;const p=phase(),s=Math.min(p,1-p);ring.setAttribute('r',(18+22*Math.min(1,s*2)).toFixed(1));const now=performance.now();br.classList.toggle('now',s<.13&&now>cool&&!this.held);
        if(this.push!==seen){seen=this.push;if(now>cool&&!this.held){cool=now+650;const y=s<.13;dots[k].className=y?'yes':'no';k++;if(y)g++;hit(y);}}was=p;if(k>=n)setTimeout(()=>ok(g/n),500);else requestAnimationFrame(f);};f();});this.task.classList.remove('on');this.box.classList.remove('on');return good;}}
