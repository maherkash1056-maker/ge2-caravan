window.RALLY_BRIDGE=(function(){
 /* v2 (9 Dec 2026): the Rally runs on full GE2 papers from the shared CARAVAN_PAPER module.
    Before the first run the student chooses Reading FE / Listening FE and the source (Claude / classmates / own exams).
    A listening paper is played first (notes), then its 25 questions come at the checkpoints. No built-in questions when logged in. */
 const CP=()=>window.CARAVAN_PAPER;
 function parseHash(){return CP().session();}
 let choice=null,paper=null;
 function toGame(items,title){return{title:title||"",texts:[],questions:items.map(q=>({type:q.type,q:q.q,opts:q.options||[],a:q.type==="one"?q.a:q.answer,evidence:q.evidence||"",why:q.why||"",skill:q.skill}))};}
 async function exam(Do){const ses=parseHash();if(!ses)throw new Error("no session");
  if(!choice){choice=await CP().choose({game:"KHAREEF RALLY",note:"The checkpoints, road signs and radio questions of this run come from the paper you choose here — all 25 questions.",current:choice});if(!choice)throw new Error("cancelled");}
  for(;;){const setMsg=CP().waiting();let p;try{p=await CP().getPaper(choice,"Khareef Rally",setMsg);}catch(e){CP().close();const what=await CP().failed(e);if(what==="change"){const c=await CP().choose({game:"KHAREEF RALLY",current:choice,cancel:false});if(c)choice=c;}continue;}
   CP().close();paper=p;if(p.kind==="listen")await CP().listenFirst(p,{note:"Listen to the three recordings now and take notes. The 25 questions come at the checkpoints while you drive; you answer from your notes. Each recording plays at most twice."});
   const items=CP().simpleItems(p).map(q=>p.kind==="listen"?Object.assign({},q,{evidence:""}):q);return toGame(items,p.title);}}
 async function result(Do,S,items,final){const ses=parseHash();if(!ses||!items.length)return;
  await CP().report({items:items.map(it=>({skill:it.skill||"r_abc",ok:!!it.ok})),exam:"Khareef Rally"+(paper?" · "+paper.title:""),examId:paper&&paper.bankId?"b"+paper.bankId:"",score:items.filter(i=>i.ok).length*10+(final?((S.stones||[]).length*20):0),won:!!final&&items.filter(i=>i.ok).length/items.length>=0.6,badges:(S.badges||[]).slice(0,6)});}
 const ses=parseHash();if(ses&&!/(^|&)name=/.test(location.hash)){try{history.replaceState(null,"",location.pathname+location.search+location.hash+"&name="+encodeURIComponent(ses.short||ses.name||""));}catch(e){}}
 return{exam,result,parseHash};})();
