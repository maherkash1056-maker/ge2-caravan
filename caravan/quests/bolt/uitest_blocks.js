const {chromium}=require('playwright');const {mkRead,mkListen}=require('./mocks.js');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
let calls=[];let claudeFails=process.env.FAIL==="1";
await p.route('https://ge2-caravan-api.ge2-caravan.workers.dev/',async route=>{const body=JSON.parse(route.request().postData());const lp=body.skills&&body.skills.length;calls.push(body.kind+(lp?":L":":R")+(body.data&&body.data.mine?":mine":""));
 if(body.kind==="exam"){if(claudeFails)return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:false,code:"limit",error:"limit"})});
  if(!/COURSE RULE \(MUST FOLLOW\)/.test(body.prompt)||!/THEME FOR THIS PAPER/.test(body.prompt))return route.fulfill({status:500,body:"prompt missing course rule"});
  return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true,text:JSON.stringify(lp?mkListen():mkRead())})});}
 if(body.kind==="bank")return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true,spec:lp?mkListen():mkRead(),id:77,by:"Aysha"})});
 return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true})});});
await p.goto('file:///home/claude/bolt/game.html#play&s=TOKENTOKEN1234~ID1~student~Maher%20K~Maher&x=claude.25.');await p.waitForTimeout(600);
await p.click('#start');await p.waitForTimeout(400);
console.log('chooser shown:',!!(await p.$('#caravanPaperUI [data-k="listen"]')));
await p.click('#caravanPaperUI [data-k="listen"]');await p.click('#caravanPaperUI [data-s="claude"]');await p.click('#cpGo');await p.waitForTimeout(500);
// skip story
for(let i=0;i<6;i++){const ok=await p.$('#alert:not([hidden]) #aok');if(!ok)break;await ok.click();await p.waitForTimeout(250);}
console.log('map stats:',(await p.$eval('.stats',e=>e.textContent)).slice(0,120));
const res=await p.evaluate(async()=>{G.player=newPlayer(0,0);G.lv=genLevel(0);G.world=WORLDS[0];G.grid=G.lv.grid;const out=[];
 for(let k=0;k<2;k++){const pr=askExamOrOne("Test "+k,0.5);await new Promise(r=>setTimeout(r,400));
  for(let step=0;step<12;step++){const el=document.querySelector('#ask');const ui=document.querySelector('#caravanPaperUI');
   if(ui&&ui.style.display!=="none"){const ch=ui.querySelector('#cpChange');if(ch){ch.click();await new Promise(r=>setTimeout(r,200));ui.querySelector('[data-s="bank"]').click();ui.querySelector('#cpGo').click();await new Promise(r=>setTimeout(r,600));continue;}}
   if(el.hidden){await new Promise(r=>setTimeout(r,300));if(el.hidden&&!(ui&&ui.style.display!=="none"))break;continue;}
   const btn=el.querySelector('.qbtn:not([disabled])');const inp=el.querySelector('#exin');if(btn)btn.click();else if(inp&&!inp.disabled){inp.value="7:30";document.querySelector('#exok').click();}
   await new Promise(r=>setTimeout(r,2800));}
  const r=await pr;out.push((document.querySelector('.exsec')||{}).textContent+" => "+r.right+"/"+r.total);}
 return {out,choice:EXAM.choice,groupsLeft:EXAM.groups.length};});
console.log(JSON.stringify(res));console.log('calls',calls);console.log('errors',errs);await b.close();})();
