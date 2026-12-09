const {chromium}=require('playwright');const {mkRead,mkListen}=require('./mocks.js');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
let calls=[];await p.route('https://ge2-caravan-api.ge2-caravan.workers.dev/',async route=>{const body=JSON.parse(route.request().postData());const lp=body.skills&&body.skills.length;calls.push(body.kind+(lp?":L":":R"));
 if(body.kind==="exam"){if(!/COURSE RULE \(MUST FOLLOW\)/.test(body.prompt))return route.fulfill({status:500,body:"no rule"});return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true,text:JSON.stringify(lp?mkListen():mkRead())})});}
 return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true})});});
await p.goto('file:///mnt/user-data/outputs/Slot-9-Khareef-Rally.html#play&s=TOKENTOKEN1234~ID1~student~Maher~Maher&x=claude.15.');await p.waitForTimeout(2500);
console.log('gate:',!!(await p.$('#caravanGate')),'offline option:',await p.evaluate(()=>!!document.querySelector('input[name=qsrc][value=offline]')));
await p.screenshot({path:'r_intro.png'});const drive=await p.$('text=Drive');if(drive)await drive.click();await p.waitForTimeout(2500);await p.screenshot({path:'r_intro2.png'});
// press the start button of the intro panel
const btn=await p.$('button[data-v="new"]');console.log('start button:',!!btn);if(btn)await btn.evaluate(b=>b.click());await p.waitForTimeout(800);
console.log('chooser:',!!(await p.$('#caravanPaperUI [data-k="listen"]')));await p.evaluate(()=>{document.querySelector('#caravanPaperUI [data-k="listen"]').click();});await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('#cpGo').click());await p.waitForTimeout(3500);
console.log('listen-first:',!!(await p.$('#cpReady')),'overlay:',await p.evaluate(()=>{const d=document.getElementById('caravanPaperUI');return d?d.style.display+' | '+d.innerText.slice(0,150):'none';}));await p.screenshot({path:'r_listen.png'});console.log('ready btn via evaluate:',await p.evaluate(()=>!!document.querySelector('#cpReady')));
await p.evaluate(()=>{document.querySelectorAll('#caravanPaperUI [data-p]').forEach(b=>b.click());});await p.waitForTimeout(500);
await p.evaluate(()=>{const b=document.querySelector('#cpReady');b.disabled=false;b.click();});await p.waitForTimeout(1500);
await p.waitForTimeout(1500);const pool=await p.evaluate(()=>{const t=document.body.innerText;return {note:(t.match(/Fresh questions[^\n]*/)||t.match(/No paper[^\n]*/)||['?'])[0]};});await p.screenshot({path:'r_after.png'});
console.log('pool',JSON.stringify(pool).slice(0,400));console.log('calls',calls);console.log('errors',errs.slice(0,3));await b.close();})();
