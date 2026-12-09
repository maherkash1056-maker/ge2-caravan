const {chromium}=require('playwright');const {mkRead,mkListen}=require('./mocks.js');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
let calls=[];await p.route('https://ge2-caravan-api.ge2-caravan.workers.dev/',async route=>{const body=JSON.parse(route.request().postData());const lp=body.skills&&body.skills.length;calls.push(body.kind+(lp?":L":":R"));
 if(body.kind==="exam")return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true,text:JSON.stringify(lp?mkListen():mkRead())})});
 return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true})});});
for(const kind of ["read","listen"]){
 await p.goto('file:///mnt/user-data/outputs/Slot-11-Brew-Haha.html#play&s=TOKENTOKEN1234~ID1~student~Maher~Maher&x=claude.15.');await p.waitForTimeout(2500);await p.evaluate(()=>{try{localStorage.clear();}catch(e){}});await p.reload();await p.waitForTimeout(2500);
 // get to the rounds screen: title → play/choose exam button
 const t=await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-act]')].map(x=>x.dataset.act);return b;});console.log('title actions:',t.join(','));
 await p.evaluate(()=>{const b=document.querySelector('[data-act="rounds"]')||document.querySelector('[data-act="play"]');b&&b.click();});await p.waitForTimeout(600);
 // a name may be asked
 const nm=await p.$('#nm');if(nm){await p.fill('#nm','Maher');await p.evaluate(()=>{const b=document.querySelector('[data-act="savename"]');b&&b.click();});await p.waitForTimeout(800);}
 console.log(kind,'chooser:',!!(await p.$('#caravanPaperUI [data-k]')));
 await p.evaluate(k=>{document.querySelector('#caravanPaperUI [data-k="'+k+'"]').click();},kind);await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('#cpGo').click());await p.waitForTimeout(1200);
 await p.screenshot({path:'brew_'+kind+'_letter.png'});
 const info=await p.evaluate(()=>({mode:G.mode,title:G.pending&&G.pending.title,parts:G.pending&&G.pending.parts.map(x=>x.name+":"+x.items.length),ribbon:(document.querySelector('.ribbon')||{}).textContent}));console.log(JSON.stringify(info));
 await p.evaluate(()=>document.querySelector('[data-act="fight"]').click());await p.waitForTimeout(2500);
 // force a question: call the game's question starter if reachable
 const q=await p.evaluate(()=>{try{G.partIdx=0;G.sub='play';askQuestion(false);}catch(e){return 'no startQuestion: '+e.message;}return 'started';});console.log('question:',q);await p.waitForTimeout(1500);
 await p.evaluate(()=>{const b=document.querySelector('.ribbon');});await p.screenshot({path:'brew_'+kind+'_q.png'});
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Start$/.test(x.textContent.trim()));b&&b.click();});await p.waitForTimeout(800);await p.screenshot({path:'brew_'+kind+'_q2.png'});const opts=await p.evaluate(()=>[...document.querySelectorAll('.opt')].map(o=>o.textContent.trim()).slice(0,6));console.log('opts:',opts,'typed input:',!!(await p.$('#ans')));
 console.log('q ribbon:',await p.evaluate(()=>[...document.querySelectorAll('.ribbon')].map(x=>x.textContent).join(' | ')));
}
console.log('calls',calls);console.log('errors',errs.slice(0,4));await b.close();})();
