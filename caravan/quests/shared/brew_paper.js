/* ---------------- GE2 CARAVAN: the Baron's letters are full GE2 papers (reading or listening) chosen by the student ---------------- */
let ROUNDS=(window.CARAVAN_PAPER&&CARAVAN_PAPER.session())?[]:buildExams();
function grammarPart(){const pool=BOSSES.flatMap(b=>b.strikes).filter(s=>!isVocab(s)).map(s=>Object.assign({},s,{kind:s.t,sec:3,skill:"g_passive"}));const types=shuffle(pool.filter(s=>s.kind==="type")),isare=shuffle(pool.filter(s=>s.kind==="mcq"&&s.big)),rest=shuffle(pool.filter(s=>s.kind==="mcq"&&!s.big));return types.slice(0,2).concat(isare.slice(0,1),rest.slice(0,3)).slice(0,6);}
function parasOf(body){const o={};String(body||"").split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach((p,i)=>{const m=p.match(/^\[([A-H])\]\s*(.*)$/);o[m?m[1]:"ABCDEFGH"[i]||"Z"]=m?m[2]:p;});return o;}
function paperRound(paper){const esc=CARAVAN_PAPER.esc;const lis=paper.kind==="listen";const n=ROUNDS.length+1;
  const mcq=(q,sec,extra)=>Object.assign({kind:"mcq",q:q.q,opts:q.opts,a:q.opts.indexOf(q.ans),why:q.why,sec,skill:q.skill},extra||{});
  const typed=(q,sec)=>({kind:"type",q:gapify(esc(q.q)),a:String(q.ans).split(/\s*\/\s*/).map(s=>s.trim()).filter(Boolean),why:q.why,sec,skill:q.skill});
  const G6=paper.groups;const items=g=>g?g.items:[];
  let parts,r1,r2;
  if(!lis){const t0=paper.texts[0]||{},t1=paper.texts[1]||paper.texts[0]||{};
    r1={type:"S1",kind:"read",title:t0.title||"",example:"A — "+(paper.exHead||""),paras:parasOf(t0.body)};r2={type:"S2",kind:"read",title:t1.title||"",text:String(t1.body||"").split(/\n+/).map(x=>x.trim().replace(/^\[[A-H]\]\s*/,"")).filter(Boolean)};
    const by=sec=>G6.filter(g=>g.sec===sec);
    const heads=items(by("Headings")[0]).map(q=>mcq(Object.assign({},q,{q:"Which heading fits paragraph <b>"+esc(q.para||"?")+"</b>?"}),1,{exclusive:true}));
    const tfng=items(by("True / False / Not Given")[0]).map(q=>mcq(Object.assign({},q,{q:"<em>True, False or Not Given?</em><br>"+esc(q.q)}),1));
    const box=items(by("Word box")[0]).map(q=>mcq(Object.assign({},q,{q:"<em>Choose the word from the box.</em><br>"+gapify(esc(q.q))}),1,{exclusive:true}));
    const abc=items(by("A, B or C")[0]).map(q=>mcq(Object.assign({},q,{q:esc(q.q)}),2));
    const one=items(by("One word or a number")[0]).map(q=>typed(q,2)).concat(items(by("Table")[0]).map(q=>Object.assign(typed(q,2),{q:"<em>Table</em><br>"+gapify(esc(q.q))})));
    parts=[{sec:1,part:1,name:"Headings",items:heads,intro:"Match each paragraph to its heading. Paragraph A is the example."},
      {sec:1,part:2,name:"True / False / Not Given",items:tfng,intro:"True = the text says it. False = the text says the opposite. Not Given = the text does not say."},
      {sec:1,part:3,name:"The word box",items:box,intro:"Each gap takes one word from the box."},
      {sec:2,part:1,name:"A, B or C",items:abc,intro:"All three answers look possible. Only one answers the question according to the text.",letter:true},
      {sec:2,part:2,name:"One word or a number · The table",items:one,intro:"Copy the word or number exactly as it is in the text."},
      {sec:3,part:1,name:"Grammar · the passive",items:grammarPart(),intro:"is / are + the third form. Check: one thing or many?"}];}
  else{const recs=paper.texts.map((T,i)=>({i,title:T.title||("Recording "+(i+1))}));
    r1={type:"L",kind:"listen",title:paper.title,recs:recs.slice(0,1),paper};r2={type:"L",kind:"listen",title:paper.title,recs:recs.slice(1),paper};
    const g=(ti,sec)=>G6.filter(x=>x.ti===ti&&x.sec===sec);const sec1=g(0,"True or False"),sec1b=g(0,"A, B or C"),sec1c=g(0,"Short answers"),sec2=g(1,"Notes"),sec3a=g(2,"True or False"),sec3b=g(2,"Notes");
    const tf=(gs,sec)=>gs.flatMap(x=>x.items).map(q=>mcq(Object.assign({},q,{q:"<em>True or False?</em><br>"+esc(q.q)}),sec));
    const ab=(gs,sec)=>gs.flatMap(x=>x.items).map(q=>mcq(Object.assign({},q,{q:esc(q.q)}),sec));
    const ty=(gs,sec)=>gs.flatMap(x=>x.items).map(q=>typed(q,sec));
    parts=[{sec:1,part:1,name:"Section 1 · True or False",items:tf(sec1,1),intro:"Recording 1: a conversation. True = the speakers say it. False = they say something different."},
      {sec:1,part:2,name:"Section 1 · A, B or C",items:ab(sec1b,1),intro:"Recording 1 again: what does the speaker say or want?"},
      {sec:1,part:3,name:"Section 1 · Short answers",items:ty(sec1c,1),intro:"A number, a time, a date or one or two words from recording 1."},
      {sec:2,part:1,name:"Section 2 · Notes",items:ty(sec2,2),intro:"Recording 2: a talk by one speaker. Complete the notes: ONE WORD AND/OR A NUMBER.",letter:true},
      {sec:2,part:2,name:"Section 3 · True or False + notes",items:tf(sec3a,2).concat(ty(sec3b,2)),intro:"Recording 3: an interview. First True or False, then the notes."},
      {sec:3,part:1,name:"Grammar · the passive",items:grammarPart(),intro:"is / are + the third form. Check: one thing or many?"}];}
  parts.forEach(p=>{if(!p.items.length)p.items=[{kind:"mcq",q:"(This part had no valid questions in the paper.) Is this sentence passive? <em>The dates are packed in boxes.</em>",opts:["Yes","No"],a:0,why:"are + packed = passive.",sec:p.sec,skill:"g_passive"}];});
  const final=Object.assign({},EXAMINER_FINISHER,{kind:EXAMINER_FINISHER.t,sec:3});
  const sub=(lis?"Listening FE paper":"Reading FE paper")+" · by "+(paper.by||"Claude")+(paper.theme?" · "+paper.theme:"");
  return {n,title:paper.title,sub,tag:sub,kind:paper.kind,paper,r1,r2,parts,final,total:parts.reduce((a,p)=>a+p.items.length,0)+1};}
async function newPaper(){if(!(window.CARAVAN_PAPER&&CARAVAN_PAPER.session()))return rounds();G.mode="paper";hud.hidden=true;musicStop();hidePanel();
  const paper=await CARAVAN_PAPER.obtain({game:"BREW-HAHA",note:"The Baron's letters are a full GE2 paper: Section 1 = the first three parts, Section 2 = the next two, then the passive. Choose the paper and who wrote it.",cancel:ROUNDS.length>0});
  if(!paper){rounds();return;}const r=paperRound(paper);ROUNDS.push(r);letter(r);}
function recHTML(r){const P=r.paper;return '<div class="news">🎧 '+CARAVAN_PAPER.esc(P.title)+'</div>'+r.recs.map(x=>'<div class="row spread" style="margin:6px 0;padding:6px 8px;border:2px solid var(--ink,#211611);background:#fff"><b>Section '+(x.i+1)+' · '+CARAVAN_PAPER.esc(x.title)+'</b><span class="row" style="gap:6px"><button class="btn teal" data-act="recplay" data-ti="'+x.i+'" '+(CARAVAN_PAPER.playsLeft(P,x.i)<=0?"disabled":"")+' style="min-height:34px;padding:4px 10px;font-size:14px">▶ Play</button><button class="btn alt" data-act="recstop" style="min-height:34px;padding:4px 10px;font-size:14px">■</button></span><span class="sm" style="flex:1 1 100%" id="recn'+x.i+'">'+(CARAVAN_PAPER.playsLeft(P,x.i)===2?"Not played yet · plays twice, like the exam":CARAVAN_PAPER.playsLeft(P,x.i)===1?"Played once · one more play":"Played twice")+'</span></div>').join("")+'<p class="sm center">Take notes while you listen. The questions ask for names, numbers, times and dates.</p>';}
