/* ================= GE2 CARAVAN · FULL EXAM PAPERS AS BLOCKS =================
   When the game is opened from the Caravan Play tab (session in the URL hash), every A? block,
   checkpoint, pipe, castle gate and boss strike asks ONE GROUP of a real GE2 paper written by Claude:
   Reading paper (25 Q): headings 1–4 · T/F/NG 5–10 · word box 11–15 · A/B/C 16–18 · one word 19–22 · table 23–25
   Listening paper (25 Q): S1 T/F 1–3 · S1 A/B/C 4–6 · S1 short answers 7–10 · S2 notes 11–15 · S3 T/F 16–18 · S3 notes 19–25
   The papers alternate (reading, listening, reading …); when Claude cannot write one, the class bank is used;
   when neither is available the game falls back to its built-in grammar questions. */
const EXAM={groups:[],loading:null,choice:null,plays:{},note:"",items:[],lastErr:null,failed:0};
const CP=()=>window.CARAVAN_PAPER;
function examSession(){return CP()?CP().session():null;}
function examOn(){return !!examSession();}
async function examPost(payload){return CP().post(payload);}
/* ---- getting a paper for the student's choice (Claude → or the class bank / own exams); never a built-in pack ---- */
async function examChoose(force){if(!examOn())return null;if(EXAM.choice&&!force)return EXAM.choice;const c=await CP().choose({game:"THE BIG SHOPPING RUN",cancel:!!force,current:EXAM.choice});if(c)EXAM.choice=c;return EXAM.choice;}
function examEnsure(){if(!examOn()||EXAM.loading||!EXAM.choice)return;EXAM.loading=CP().getPaper(EXAM.choice,"The Big Shopping Run",s=>{EXAM.note=s;}).then(p=>{EXAM.lastErr=null;EXAM.failed=0;p.groups.forEach(g=>EXAM.groups.push(g));return p;}).catch(e=>{console.warn("exam paper",e);EXAM.lastErr=e;EXAM.failed++;return null;}).finally(()=>{EXAM.loading=null;EXAM.note="";});}
async function examNextGroup(){if(!examOn())return null;if(!EXAM.choice)await examChoose();if(!EXAM.groups.length){if(!EXAM.loading&&!EXAM.lastErr)examEnsure();if(EXAM.loading){examWait(true);try{await EXAM.loading;}catch(_){}examWait(false);}}
 if(EXAM.groups.length<2&&!EXAM.lastErr)examEnsure();return EXAM.groups.shift()||null;}
function examWait(on){const el=$("#ask");if(!on){if(el.dataset.wait){el.hidden=true;delete el.dataset.wait;}return;}G.state="ask";el.dataset.wait="1";el.innerHTML='<div class="qbox"><div class="qt">📝 GE2 EXAM</div><div class="qq" id="exwait">'+esc(EXAM.note||"Getting your exam paper…")+'</div><div class="qw">Each block of the game is one part of the paper you chose. A new Claude paper takes about a minute; bank papers arrive at once.</div></div>';el.hidden=false;const t=setInterval(()=>{const w=$("#exwait");if(!w||!el.dataset.wait){clearInterval(t);return;}w.textContent=EXAM.note||"Getting your exam paper…";},700);}
/* ---- listening audio comes from the shared module (CARAVAN_PAPER.play / stop) ---- */
function ttsStop(){CP().stop();}
/* ---- asking one group ---- */
function exNormA(s){return String(s||"").toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();}
function exMatch(given,ans){const g=exNormA(given);if(!g)return false;const alts=String(ans).split(/\s*\/\s*/).map(exNormA).filter(Boolean);if(alts.includes(g))return true;const gd=g.replace(/\s/g,"");return alts.some(a=>a.replace(/\s/g,"")===gd||(/^\d/.test(a)&&a.replace(/[^0-9]/g,"")===g.replace(/[^0-9]/g,"")&&g.replace(/[^0-9]/g,"").length>0));}
function examGroup(g,title){return new Promise(res=>{G.state="ask";const el=$("#ask");delete el.dataset.wait;const P=g.paper,T=P.texts[g.ti]||{},lis=T.kind==="listen";let i=0,right=0;const out=[];
 const body=String(T.body||"");const paras=body.split(/\n+/).map(x=>x.trim()).filter(Boolean);
 const passage=lis?'':'<div class="passage"><div class="ptitle">'+esc(T.title||"Reading text")+(P.exHead&&g.sec==="Headings"?'<span class="ex">Paragraph A — example: '+esc(P.exHead)+'</span>':'')+'</div>'+paras.map(p=>'<p>'+esc(p).replace(/^\[([A-H])\]/,'<b class="pl">$1</b>')+'</p>').join("")+'</div>';
 const rec=lis?'<div class="rec"><button class="hintbtn" id="explay">▶ Play the recording</button><button class="hintbtn" id="exstop">■ Stop</button><span class="recn" id="exrecn"></span></div>':'';
 const head='<div class="qt">'+esc(title)+' · <span class="exlbl">'+esc(P.title)+(P.by&&P.by!=="Claude"?' · by '+esc(P.by):'')+'</span></div><div class="exsec">'+esc(lis?"LISTENING · Section "+(g.ti+1)+" · ":"READING · ")+esc(g.label)+'</div>';
 const draw=()=>{const q=g.items[i];el.innerHTML='<div class="qbox wide">'+head+rec+passage+'<div class="prog">Question '+(i+1)+' of '+g.items.length+(q.instr?' · <i>'+esc(q.instr)+'</i>':'')+'</div><div class="qq">'+esc(q.q)+'</div>'+
  (q.type==="pick"?'<div class="qo">'+q.opts.map((o,k)=>'<button class="qbtn" data-i="'+k+'"><b>'+"ABCDEFGHIJ"[k]+'</b>'+esc(o)+'</button>').join("")+'</div>':'<div class="qrow"><input class="qin" id="exin" maxlength="40" autocomplete="off" autocapitalize="off" placeholder="Type your answer"><button class="hintbtn" id="exok">Answer ▶</button></div>')+
  '<div class="qw" id="qw"></div></div>';el.hidden=false;recUI();
  if(lis){$("#explay").onclick=()=>{if(CP().playsLeft(P,g.ti)<=0)return;recUI("Playing…");CP().play(P,g.ti,()=>recUI());};$("#exstop").onclick=()=>{ttsStop();recUI();};}
  const finish=(ok,given)=>{right+=ok?1:0;out.push({skill:q.skill,ok,q:q.q.slice(0,80),t:Date.now()});SAVE.qTotal++;if(ok)SAVE.qRight++;SAVE.results.push(out[out.length-1]);if(SAVE.results.length>200)SAVE.results=SAVE.results.slice(-200);save();
   if(ok)addScore(100,G.player.x,G.player.y-10);snd(ok?"right":"wrong");
   $("#qw").innerHTML=(ok?'<span class="good">✔ Correct!</span> ':'<span class="bad">✘ Not quite.</span> The answer: <b>'+esc(String(q.ans).split(/\s*\/\s*/)[0])+'</b>. ')+esc(q.why||"");
   setTimeout(()=>{i++;if(i<g.items.length)draw();else done();},ok?1100:2600);};
  if(q.type==="pick")el.querySelectorAll(".qbtn").forEach(b=>b.onclick=()=>{const k=+b.dataset.i;const ok=q.opts[k]===q.ans;el.querySelectorAll(".qbtn").forEach(x=>{x.disabled=true;if(q.opts[+x.dataset.i]===q.ans)x.classList.add("ok");else if(x===b)x.classList.add("no");});finish(ok,q.opts[k]);});
  else{const inp=$("#exin");const go=()=>{const v=inp.value.trim();if(!v)return;inp.disabled=true;$("#exok").disabled=true;finish(exMatch(v,q.ans),v);};$("#exok").onclick=go;inp.onkeydown=e=>{if(e.key==="Enter")go();};if(!TOUCH)setTimeout(()=>inp.focus(),50);}};
 const recUI=msg=>{const n=$("#exrecn");if(!n)return;const c=2-CP().playsLeft(P,g.ti);n.textContent=msg||(c===0?"Listen while you answer. The exam plays it twice.":c===1?"Played once · you can play it one more time":"Played twice · no more plays");const b=$("#explay");if(b)b.disabled=c>=2;};
 const done=()=>{ttsStop();const pct=right/g.items.length;el.innerHTML='<div class="qbox wide">'+head+'<div class="qq">'+right+' of '+g.items.length+' correct'+(pct>=0.6?' — well done!':pct>=0.5?' — just enough.':' — read the "why" lines next time.')+'</div></div>';setTimeout(()=>{el.hidden=true;EXAM.items=EXAM.items.concat(out);afterQuestion();res({right,total:g.items.length,ok:pct>=0.5,pct});},1300);};
 draw();});}
/* one call for every block in the game: a paper group when the Caravan is connected, else one built-in question */
async function askExamOrOne(title,need){if(examOn()){let g=await examNextGroup();while(!g){G.state="ask";const what=await CP().failed(EXAM.lastErr||{msg:"No exam paper is available yet."});if(what==="change"){await examChoose(true);}EXAM.lastErr=null;EXAM.failed=0;g=await examNextGroup();}const r=await examGroup(g,title);if(need!=null)r.ok=r.pct>=need;return r;}const ok=await askOne(nextQ(),title);return{ok,right:ok?1:0,total:1,pct:ok?1:0};}
/* ---- results to the Caravan (XP, badges, skill map) ---- */
async function examReport(final){if(!examOn())return;const items=EXAM.items.splice(0);if(!items.length)return;const badges=[];if(final&&G.lv&&G.lv.castle)badges.push(G.lv.world===0?"shopper_hills":"shopper_desert");if(SAVE.basket.length>=10)badges.push("big_shopper");
 const right=items.filter(i=>i.ok).length;await CP().report({items,exam:"Big Shopping Run "+(G.lv?G.lv.name:""),score:right*10+Math.round((G.score||0)/100),won:!!final&&right/items.length>=0.6,badges});}
