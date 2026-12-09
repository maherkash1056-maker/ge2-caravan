/* ================= GE2 CARAVAN · PAPER MODULE (shared by the solo games) · marker CARAVAN_PAPER =================
   One place for: the session, the course rule + themes + vocabulary that go into every Claude prompt,
   the "which paper / which source" chooser, getting a full GE2 paper (Claude → class bank → my exams; never a
   built-in pack when a student is logged in), the listening player, and the paper → game-question converters. */
window.CARAVAN_PAPER=(function(){
const API="https://ge2-caravan-api.ge2-caravan.workers.dev/";
const THEMES=__THEMES__;
/* ---- the rule the teacher asked for; printed in every prompt ---- */
const COURSE_RULE=[
"COURSE RULE (MUST FOLLOW)",
"This exam is for GE2 (UTAS General Foundation Programme, CEFR B1) and must follow the GE2 delivery plan. Choose the topic ONLY from the course themes below (Pathways 2 textbooks). Every topic that belongs to one of these themes is allowed, as long as it respects Muslim Omani culture: no alcohol, pork, dating or romance, gambling, nightclubs, music festivals as the main topic, immodest clothing, jokes about religion, or politics. Do not include evolution or natural selection: when the theme is 'Form and Function' or 'Species Survival', write about design in nature, how animals and plants are suited to their environment, and conservation, without origins. Prefer settings that students in Salalah and Oman know (college, family, the souq, the khareef, the sea, the desert, Omani jobs and traditions) and keep every example modest and respectful.",
"Course objectives served by this paper: recognise main ideas and details of texts about social, academic and work-related topics; infer meaning from context; understand processes, comparison, cause and effect; understand numbers, names, times and dates in recordings; use the B1 vocabulary of the course (spelling, word forms, synonyms)."].join("\n");
function themeBlock(t){return "THEME FOR THIS PAPER: "+t.unit+" ("+t.book+") — "+t.focus+".\nCOURSE VOCABULARY FOR THIS THEME (use at least 8 of these words naturally in the text(s), and make at least 3 questions depend on understanding them): "+t.words.join(", ")+".";}
function pickTheme(kind){const pool=THEMES.filter(t=>kind==="listen"?/Listening/.test(t.book):true);return pool[Math.floor(Math.random()*pool.length)];}
/* ---- session from the address hash (#play&s=TOKEN~ID~ROLE~NAME~SHORT&x=SRC.LEN.TITLE) ---- */
function hashPart(key){const h=location.hash.replace(/^#/,"");let v="";h.split("&").forEach(seg=>{if(seg.indexOf(key+"=")===0)v=seg.slice(key.length+1);});return v;}
function session(){const s=hashPart("s");if(!s)return null;const a=s.split("~");if(a.length<2||a[0].length<8)return null;const dec=x=>{try{return decodeURIComponent(x||"");}catch(_){return x||"";}};return{token:a[0],id:a[1],role:a[2]||"student",name:dec(a[3]),short:dec(a[4])};}
function setup(){const x=hashPart("x");if(!x)return null;const a=x.split(".");return{src:a[0]||"claude",len:+a[1]||0,title:(()=>{try{return decodeURIComponent(a.slice(2).join(".")||"");}catch(_){return "";}})()};}
async function post(payload){const r=await fetch(API,{method:"POST",headers:{"content-type":"text/plain;charset=UTF-8"},body:JSON.stringify(payload),keepalive:true});let j=null;try{j=await r.json();}catch(_){}return{ok:r.ok,status:r.status,j};}
/* ---- prompts: the Studio's full FE reading paper and listening paper, plus the course rule ---- */
const RULES={
 r_head:'type "heading": one question for each paragraph you choose (B, C, D…; paragraph A is the example). Put the correct headings plus 2 extra headings in "headings". UTAS STYLE: each heading is a full noun phrase of 6–12 words that paraphrases the main idea of the paragraph in different words — it must NOT repeat a key word from its paragraph (so students cannot keyword-match); make two headings close in meaning so the student must read carefully. Fields: "paragraph" (the letter) and "answer" (the exact heading).',
 r_tfng:'type "tfng": a statement that paraphrases the reading text. "answer" is "True", "False" or "Not Given". Use all three answers.',
 r_box:'type "box": a sentence with one gap "____" that paraphrases the text. Put the answers plus 1 extra word in "box"; "answer" is one word from the box.',
 r_abc:'type "abc": a question about a detail, 3 options, only one correct according to the text.',
 r_word:'type "word": a sentence with one gap "____"; the answer is ONE WORD AND/OR A NUMBER copied exactly from the reading text.',
 r_table:'type "table": notes or a table about stages, dates or numbers in the text: "q" = "<table title> · <row>: <sentence with ____>"; the answer is ONE WORD AND/OR A NUMBER copied exactly from the text.',
 l_tf:'type "tf" about the listening script: a statement; "answer" is "True" or "False".',
 l_abc:'type "abc" about the listening script: what a speaker says or wants, 3 options.',
 l_note:'type "word" about the listening script (note completion): a number, time, date, price or spelled name; ONE WORD AND/OR A NUMBER exactly as in the script.'};
function prompt(kind,theme,game){const L=[];const lp=kind==="listen";theme=theme||pickTheme(kind);
 L.push("Write a practice exam for students of General English 2 (GE2, CEFR level B1) at the University of Technology and Applied Sciences in Salalah, Oman. The students are Arabic speakers aged 18 to 21. They answer your questions inside an English learning game"+(game?" called "+game:"")+", one group of questions at a time, with the text shown (or played aloud) beside the questions.");L.push("");
 L.push(COURSE_RULE);L.push("");L.push(themeBlock(theme));L.push("");
 L.push("SOURCE");L.push("Write the text(s) yourself, inside the theme above, about a topic that has not been used in this class before (see the list at the end if there is one). Use true, well-known facts only. Do not invent statistics; if a number or date is not certain, leave it out.");L.push("");
 L.push('TEXTS (put them in "texts", in this order)');
 if(!lp){L.push('1. Reading text 1 for Section 1 ("kind":"read"): 350–450 words, exactly 5 paragraphs, each starting with its label [A], [B], [C], [D], [E].');L.push('2. Reading text 2 for Section 2 ("kind":"read"): 250–350 words about a process or a topic with numbers, dates and names; paragraphs labelled [A], [B], …');}
 else{L.push('1. Listening script 1, Section 1 ("kind":"listen"): a conversation between two people about an everyday arrangement (a booking, a course, a trip), 220–280 words; every line starts with a first name and a colon (for example "Maryam: …").');L.push('2. Listening script 2, Section 2 ("kind":"listen"): a short talk by ONE speaker giving information (a place, a service, an event) with at least 5 numbers, names or dates, 170–230 words, in 3 or 4 short paragraphs.');L.push('3. Listening script 3, Section 3 ("kind":"listen"): an interview or discussion between two people on a study or work topic, 260–320 words; every line starts with a first name and a colon.');L.push('The computer reads the scripts aloud, so write natural speech with clear numbers, times, dates and names: write times like 9:30 and other numbers as digits; when a name is spelled, write it with hyphens (for example "B-R-Y-A-N-T"). In note answers, accept other correct forms with " / " (for example "24 / twenty-four").');}
 L.push("Level B1: clear sentences of 10–20 words, common words plus the course vocabulary. Everything must suit a university in Oman: modest and respectful, no romance, no alcohol, no politics.");L.push("");
 L.push("QUESTIONS");
 if(!lp){L.push("Exactly 25 questions, in this order, like the GE2 final reading paper:");L.push('1–4: type "heading" (text 0, paragraphs B, C, D, E; paragraph A is the example: give its heading in "example_heading"). 5–10: type "tfng" (text 0). 11–15: type "box" (text 0). 16–18: type "abc" (text 1). 19–22: type "word" (text 1). 23–25: type "table" (text 1).');["r_head","r_tfng","r_box","r_abc","r_word","r_table"].forEach(id=>L.push("- "+RULES[id]));}
 else{L.push('Exactly 25 questions, in this order, like the GE2 listening paper (3 sections): 1–3: type "tf" (text 0). 4–6: type "abc" (text 0). 7–10: type "word" (text 0, short answers: a number, a time, a date or one or two words). 11–15: type "word" (text 1, note completion). 16–18: type "tf" (text 2). 19–25: type "word" (text 2, note completion). The questions follow the order of each recording.');["l_tf","l_abc","l_note"].forEach(id=>L.push("- "+RULES[id]));}
 L.push("");L.push("CHECKING (very important)");
 L.push('- Every reading and listening answer must be provable from the text. In "evidence" copy the exact words from the text (5 to 25 words, no changes) that prove the answer. For "Not Given", "evidence" is "".');
 L.push("- Exactly one answer is correct. Wrong options must be possible but clearly wrong for a careful reader. Do not test the same fact twice.");
 L.push('- "why": one short sentence in simple English that explains the answer. It is shown after the student answers.');
 L.push('- "text" is the index of the text the question is about (0 = first text in "texts").');L.push("");
 L.push("OUTPUT: reply with ONLY one JSON object, no other text. Shape:");
 L.push('{"title":"short exam title, 2–5 words, without the words practice exam","theme":"'+theme.unit+'","texts":[{"title":"…","kind":"'+(lp?"listen":"read")+'","body":"[A] …\\n\\n[B] …"}],"example_heading":"…","headings":["…"],"box":["…"],"questions":[');
 L.push('{"type":"heading","text":0,"paragraph":"B","answer":"<one of headings>","why":"…","skill":"r_head"},');
 L.push('{"type":"tfng","text":0,"q":"…","answer":"True","evidence":"…","why":"…","skill":"r_tfng"},');
 L.push('{"type":"abc","text":0,"q":"…","options":["…","…","…"],"answer":"B","evidence":"…","why":"…","skill":"r_abc"},');
 L.push('{"type":"word","text":1,"q":"The plant opened in ____.","answer":"2015","evidence":"…","why":"…","skill":"r_word"}]}');
 L.push('Leave out "headings", "example_heading" or "box" when there are no questions of that type.');
 return L.join("\n");}
/* ---- checking Claude's (or a classmate's) paper, and cutting it into groups ---- */
function nrm(t){return " "+String(t||"").toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9']+/g," ").replace(/\s+/g," ").trim()+" ";}
function inText(ev,T){const e=nrm(ev).trim();if(e.length<3)return false;const t=nrm(T);if(t.includes(" "+e+" "))return true;const tk=e.split(" ").filter(w=>w.length>=3);if(tk.length<4)return false;const set=new Set(t.trim().split(" "));return tk.filter(w=>set.has(w)).length/tk.length>=.85;}
function ansIn(ans,T){const t=nrm(T),t2=nrm(String(T||"").replace(/\b[A-Za-z](?:-[A-Za-z])+\b/g,m=>m.replace(/-/g,"")));return String(ans||"").split(/\s*\/\s*/).map(a=>nrm(a).trim()).filter(Boolean).some(a=>t.includes(" "+a+" ")||t2.includes(" "+a+" "));}
function headIndex(ans,heads){const t=String(ans||"").trim().toLowerCase().replace(/^\(|\)$|\.$/g,"");if(/^\d+$/.test(t)){const k=+t-1;return k>=0&&k<heads.length?k:-1;}const R={i:0,ii:1,iii:2,iv:3,v:4,vi:5,vii:6,viii:7,ix:8,x:9};if(t in R)return R[t]<heads.length?R[t]:-1;const m=t.match(/^(\d+)\s*[.:)-]/);if(m){const k=+m[1]-1;return k>=0&&k<heads.length?k:-1;}return -1;}
function parse(raw){let x=raw;if(typeof x==="string"){const m=x.match(/\{[\s\S]*\}/);x=JSON.parse(m?m[0]:x);}
 if(!x||!Array.isArray(x.questions))throw new Error("no questions");
 const texts=(Array.isArray(x.texts)?x.texts:[]).filter(t=>t&&String(t.body||"").trim()).slice(0,4).map(t=>({title:String(t.title||"").slice(0,90),kind:t.kind==="listen"?"listen":"read",body:String(t.body).slice(0,6000)}));
 const heads=(Array.isArray(x.headings)?x.headings:[]).map(String).filter(Boolean).slice(0,10),box=(Array.isArray(x.box)?x.box:[]).map(String).filter(Boolean).slice(0,10);
 const qs=[];const usedHead=new Set();
 for(const q of x.questions.slice(0,40)){try{const type=String(q.type||"");let ti=parseInt(q.text,10);if(isNaN(ti)||ti<0)ti=0;if(ti>=texts.length)throw 0;const T=texts[ti].body,lis=texts[ti].kind==="listen";const ev=String(q.evidence||"");const why=String(q.why||"").slice(0,220);const whyEv=ev?(why+(why?" ":"")+"The "+(lis?"recording":"text")+" says: “"+ev.slice(0,140)+"”").slice(0,320):why;
   const need=c=>{if(!c)throw 0;};const base={ti,why:whyEv,ev:ev.slice(0,200)};
   if(type==="heading"){const p=String(q.paragraph||"").trim().toUpperCase().slice(0,1);need(heads.length>=2&&/[A-H]/.test(p)&&T.includes("["+p+"]"));const hn=headIndex(q.answer,heads);const a=hn>=0?heads[hn]:heads.find(h=>nrm(h)===nrm(q.answer));need(a&&!usedHead.has(a));usedHead.add(a);qs.push(Object.assign(base,{type:"pick",q:"Which heading fits paragraph "+p+"?",para:p,opts:heads,ans:a,sec:"Headings",skill:"r_head",instr:"Choose the best heading. There are more headings than you need."}));}
   else if(type==="tfng"||type==="tf"){const a={true:"True",t:"True",false:"False",f:"False","not given":"Not Given",ng:"Not Given"}[String(q.answer||"").trim().toLowerCase()];need(a&&String(q.q||"").trim());if(type==="tf")need(a!=="Not Given");if(a!=="Not Given")need(inText(ev,T));
     qs.push(Object.assign(base,{type:"pick",q:String(q.q),opts:type==="tf"?["True","False"]:["True","False","Not Given"],ans:a,sec:type==="tf"?"True or False":"True / False / Not Given",skill:type==="tf"?"l_tf":"r_tfng"}));}
   else if(type==="box"){need(box.length>=2&&String(q.q||"").includes("_"));const a=box.find(w=>nrm(w)===nrm(q.answer));need(a);need(inText(ev,T)||ansIn(a,T));qs.push(Object.assign(base,{type:"pick",q:String(q.q),opts:box,ans:a,sec:"Word box",skill:"r_box",instr:"Choose ONE word from the box."}));}
   else if(type==="abc"){const op=Array.isArray(q.options)?q.options.map(String):[];need(op.length===3&&op.every(s=>s.trim())&&String(q.q||"").trim());let a="";const rawA=String(q.answer||"").trim();const lm=rawA.match(/^\(?([ABCabc])\)?(?:[).:\s]|$)/);if(lm)a=lm[1].toUpperCase();else{const k=op.findIndex(s=>nrm(s)===nrm(rawA));if(k>=0)a="ABC"[k];}need(a);need(inText(ev,T));
     qs.push(Object.assign(base,{type:"pick",q:String(q.q),opts:op,ans:op["ABC".indexOf(a)],sec:"A, B or C",skill:lis?"l_abc":"r_abc"}));}
   else if(type==="word"||type==="table"){const a=String(q.answer||"").trim();need(a&&String(q.q||"").includes("_"));need(a.split(/\s*\/\s*/).every(x=>x.trim().split(/\s+/).length<=3)&&ansIn(a,T));
     qs.push(Object.assign(base,{type:"word",q:String(q.q),ans:a,sec:lis?(ti===0?"Short answers":"Notes"):type==="table"?"Table":"One word or a number",skill:lis?"l_note":(type==="table"?"r_table":"r_word"),instr:"Write ONE WORD AND/OR A NUMBER from the "+(lis?"recording":"text")+"."}));}
  }catch(_){}}
 if(qs.length<8)throw new Error("too few good questions ("+qs.length+")");
 let exHead=String(x.example_heading||"");{const m=exHead.match(/^\s*[A-Ha-h]?\s*[=:\-]?\s*([ivxIVX]+|\d+)\s*$/);const k=m?headIndex(m[1],heads):-1;if(k>=0)exHead=heads[k];}
 const title=String(x.title||"Practice exam").replace(/\s+/g," ").trim().slice(0,48);
 const groups=[];let n=0;for(const q of qs){n++;q.n=n;const g=groups[groups.length-1];if(g&&g.sec===q.sec&&g.ti===q.ti&&g.items.length<8)g.items.push(q);else groups.push({sec:q.sec,ti:q.ti,items:[q]});}
 const kind=texts.some(t=>t.kind==="listen")?"listen":"read";
 const paper={title,texts,exHead,kind,qs,id:Date.now().toString(36),theme:String(x.theme||"").slice(0,60)};
 paper.groups=groups.map(g=>Object.assign(g,{paper,label:g.sec+" · questions "+g.items[0].n+(g.items.length>1?"–"+g.items[g.items.length-1].n:"")}));
 return paper;}
/* ---- getting a paper for a choice {kind:"read"|"listen", src:"claude"|"bank"|"mine"} ---- */
const ERR={limit:"You have made 12 exams today (the daily limit). Choose “Classmates' exams” or “My exams” for this game.",busy:"Claude is busy with other exams right now.",empty:"Nothing matched in the class bank.",login:"Your login has expired. Go back to the Caravan tab and log in again.",key:"The class server has no Claude key. Tell your teacher.",credit:"The class server's Claude credit is finished. Tell your teacher."};
async function getPaper(choice,game,onNote){const ses=session();if(!ses)throw{code:"login",msg:ERR.login};const kind=choice.kind==="listen"?"listen":"read";const skills=kind==="listen"?["l_tf","l_abc","l_note"]:[];const note=s=>{try{onNote&&onNote(s);}catch(_){}};
 if(choice.src==="claude"){let last={code:"error",msg:"Claude did not answer."};
  for(let attempt=0;attempt<2;attempt++){note(attempt?"Claude is busy — trying again…":"Claude is writing your "+(kind==="listen"?"listening":"reading")+" paper… (about a minute)");
   let r;try{r=await post({kind:"exam",token:ses.token,student:ses.name,device:"GAME",prompt:prompt(kind,null,game),images:[],fast:attempt>0,skills,len:25,style:true,awl:true,game:game||"Caravan game"});}catch(e){last={code:"net",msg:"The class server could not be reached. Check the internet connection."};continue;}
   const j=r.j||{};if(j.ok){try{const p=parse(j.text);if(kind==="listen"&&p.kind!=="listen")throw new Error("not listening");p.by="Claude";p.src="claude";return p;}catch(e){last={code:"bad",msg:"Claude's paper did not pass the answer checks. Try again."};continue;}}
   last={code:j.code||"error",msg:ERR[j.code]||String(j.error||"The class server had a problem.").slice(0,160)};if(j.code!=="busy")break;await new Promise(s=>setTimeout(s,8000));}
  throw last;}
 note(choice.src==="mine"?"Looking for your own exams…":"Looking in the class exam bank…");
 const data=choice.src==="mine"?{title:choice.title||"",skills,len:25,mine:true}:{skills,len:25,exclude:choice.exclude||[]};
 let r;try{r=await post({kind:"bank",token:ses.token,data});}catch(e){throw{code:"net",msg:"The class server could not be reached."};}
 const j=r.j||{};if(!j.ok||!j.spec)throw{code:j.code||"empty",msg:ERR[j.code]||String(j.error||"Nothing found in the bank.").slice(0,160)};
 const p=parse(j.spec);if(kind==="listen"&&p.kind!=="listen")throw{code:"empty",msg:"No listening paper in the bank yet. Choose Claude, or a reading paper."};p.by=j.by||"a classmate";p.src=choice.src;p.bankId=j.id;return p;}
/* ---- overlays: chooser, waiting, failure ---- */
const CSS="position:fixed;inset:0;z-index:2147483000;background:rgba(20,12,8,.92);color:#fffaf0;display:flex;align-items:center;justify-content:center;padding:18px;font:500 16px/1.45 system-ui,sans-serif;text-align:center;overflow:auto";
const CARD="max-width:560px;width:100%;background:#fffaf0;color:#24170f;border:4px solid #24170f;box-shadow:8px 8px 0 rgba(0,0,0,.5);padding:16px 18px;text-align:left";
const BTN="font:600 15px system-ui,sans-serif;padding:10px 12px;border:2px solid #24170f;background:#fff;cursor:pointer;box-shadow:3px 3px 0 rgba(0,0,0,.3);flex:1 1 140px;text-align:left";
const SEL="background:#2f6f69;color:#fff";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let saved={};try{saved=JSON.parse(localStorage.getItem("caravan-paper-choice")||"{}")||{};}catch(_){}
function remember(c){try{localStorage.setItem("caravan-paper-choice",JSON.stringify(c));}catch(_){}}
function overlay(html){let d=document.getElementById("caravanPaperUI");if(!d){d=document.createElement("div");d.id="caravanPaperUI";d.setAttribute("style",CSS);(document.body||document.documentElement).appendChild(d);}d.innerHTML=html;d.style.display="flex";return d;}
function close(){const d=document.getElementById("caravanPaperUI");if(d)d.style.display="none";}
/* while an overlay is open, the game underneath gets no keys or touches */
(function(){const block=e=>{const d=document.getElementById("caravanPaperUI");if(d&&d.style.display!=="none"&&!d.contains(e.target)){e.stopPropagation();}};["keydown","keyup","keypress","pointerdown","pointerup","touchstart","touchend","mousedown","mouseup"].forEach(t=>{try{window.addEventListener(t,block,true);}catch(_){}});})();
function choose(opts){opts=opts||{};return new Promise(res=>{const ses=session();const x=setup();try{saved=JSON.parse(localStorage.getItem("caravan-paper-choice")||"{}")||{};}catch(_){}const cur=opts.current||saved;const c={kind:cur.kind||"read",src:cur.src||(x&&x.src&&x.src!=="claude"?x.src:"")||"claude",title:x&&x.title||""};
 const draw=()=>{const d=overlay('<div style="'+CARD+'"><div style="font:800 12px \'Press Start 2P\',monospace;color:#2f6f69;margin-bottom:6px">'+esc(opts.game||"GE2 CARAVAN")+' · YOUR EXAM</div><div style="font-size:14px;color:#5a3a00;margin-bottom:10px">'+(ses?'Playing as <b>'+esc(ses.short||ses.name||ses.id)+'</b>. ':'')+esc(opts.note||"Every block in the game asks one part of the paper you choose here. All 25 questions, in the official order.")+'</div>'+
  '<div style="font-weight:800;margin:6px 0 4px">1 · Which paper?</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button data-k="read" style="'+BTN+(c.kind==="read"?";"+SEL:"")+'">📖 Reading FE paper<br><small style="font-weight:400">25 Q · headings, T/F/NG, word box, A/B/C, one word, table</small></button><button data-k="listen" style="'+BTN+(c.kind==="listen"?";"+SEL:"")+'">🎧 Listening FE paper<br><small style="font-weight:400">25 Q · 3 recordings · T/F, A/B/C, short answers, notes</small></button></div>'+
  '<div style="font-weight:800;margin:12px 0 4px">2 · Who wrote it?</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button data-s="claude" style="'+BTN+(c.src==="claude"?";"+SEL:"")+'">✨ New paper from Claude<br><small style="font-weight:400">a fresh text on a course theme · 1 of your 12 exams today</small></button><button data-s="bank" style="'+BTN+(c.src==="bank"?";"+SEL:"")+'">👥 Classmates’ exams<br><small style="font-weight:400">a paper from the class bank you have not played</small></button><button data-s="mine" style="'+BTN+(c.src==="mine"?";"+SEL:"")+'">📁 My own exams<br><small style="font-weight:400">a paper you made in the Studio</small></button></div>'+
  '<div style="display:flex;gap:8px;margin-top:14px;align-items:center;flex-wrap:wrap"><button id="cpGo" style="'+BTN+';flex:0 0 auto;background:#b7432d;color:#fff;font-size:17px">Start ▶</button>'+(opts.cancel?'<button id="cpCancel" style="'+BTN+';flex:0 0 auto">Back</button>':'')+'<span style="font-size:13px;color:#5a3a00">'+esc(opts.tail||"Claude keeps to the GE2 delivery plan: Pathways 2 themes and vocabulary, respectful of Omani culture.")+'</span></div></div>');
  d.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{c.kind=b.dataset.k;draw();});d.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{c.src=b.dataset.s;draw();});
  d.querySelector("#cpGo").onclick=()=>{remember({kind:c.kind,src:c.src});close();res(c);};const cc=d.querySelector("#cpCancel");if(cc)cc.onclick=()=>{close();res(null);};};
 draw();});}
function waiting(msg){const d=overlay('<div style="'+CARD+';text-align:center"><div style="font-size:36px">📝</div><div id="cpWaitMsg" style="font-weight:700;font-size:18px">'+esc(msg||"Getting your paper…")+'</div><div style="font-size:13px;color:#5a3a00;margin-top:6px">A new Claude paper takes about a minute. Papers from the bank arrive at once.</div></div>');return s=>{const m=d.querySelector("#cpWaitMsg");if(m&&s)m.textContent=s;};}
function failed(err){return new Promise(res=>{const d=overlay('<div style="'+CARD+'"><div style="font-weight:800;font-size:18px">No paper yet</div><p style="margin:8px 0">'+esc(err&&err.msg||err||"Something went wrong.")+'</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="cpRetry" style="'+BTN+';flex:0 0 auto">Try again</button><button id="cpChange" style="'+BTN+';flex:0 0 auto">Choose another paper or source</button></div></div>');d.querySelector("#cpRetry").onclick=()=>{close();res("retry");};d.querySelector("#cpChange").onclick=()=>{close();res("change");};});}
/* the loop every game uses: choose → fetch → (fail → retry / change) → paper. Never returns without a real paper. */
async function obtain(opts){opts=opts||{};let choice=opts.choice||await choose(opts);if(!choice)return null;
 for(;;){const setMsg=waiting();try{const p=await getPaper(choice,opts.game,setMsg);close();p.choice=choice;return p;}
  catch(e){close();console.warn("paper",e);const what=await failed(e);if(what==="change"){const c2=await choose(Object.assign({},opts,{cancel:false}));if(c2)choice=c2;}}}}
/* ---- listening: the browser reads the scripts aloud, at most twice each ---- */
const TTS={voices:[],ok:("speechSynthesis" in window)};
function voices(){try{const v=speechSynthesis.getVoices().filter(x=>/^en[-_]/i.test(x.lang)||x.lang==="en");v.sort((a,b)=>(/GB|US/i.test(b.lang)?1:0)-(/GB|US/i.test(a.lang)?1:0));TTS.voices=v;}catch(_){}}
if(TTS.ok){voices();try{speechSynthesis.addEventListener("voiceschanged",voices);}catch(_){}}
function stop(){try{if(TTS.ok)speechSynthesis.cancel();}catch(_){}}
function speak(body,onEnd){if(!TTS.ok){onEnd&&onEnd();return false;}try{speechSynthesis.cancel();if(!TTS.voices.length)voices();const who={};let k=0;const lines=String(body||"").replace(/\[([A-H])\]\s*/g,"").split(/\n+/).map(x=>x.trim()).filter(Boolean);
 lines.forEach((l,i)=>{const m=l.match(/^([A-Z][A-Za-z .'-]{0,24}):\s*(.+)$/);let txt=l,vi=0;if(m){if(!(m[1] in who))who[m[1]]=k++;vi=who[m[1]];txt=m[2];}const u=new SpeechSynthesisUtterance(txt);const v=TTS.voices.length?TTS.voices[vi%TTS.voices.length]:null;if(v){u.voice=v;u.lang=v.lang;}else u.lang="en-GB";u.rate=.9;if(m&&TTS.voices.length<2&&vi%2)u.pitch=.75;if(i===lines.length-1)u.onend=()=>onEnd&&onEnd();speechSynthesis.speak(u);});return true;}catch(_){onEnd&&onEnd();return false;}}
const plays={};
function playKey(paper,ti){return paper.id+":"+ti;}
function playsLeft(paper,ti){return 2-(plays[playKey(paper,ti)]||0);}
function play(paper,ti,onEnd){const key=playKey(paper,ti);if((plays[key]||0)>=2){onEnd&&onEnd();return false;}plays[key]=(plays[key]||0)+1;return speak(paper.texts[ti].body,onEnd);}
/* "listen first": for games that cannot play audio beside each question (Rally, Brew). Students take notes, like the Studio's listening stage. */
function listenFirst(paper,opts){opts=opts||{};return new Promise(res=>{const list=paper.texts.map((T,i)=>({T,i})).filter(x=>x.T.kind==="listen");if(!list.length)return res();const done={};
 const draw=()=>{const d=overlay('<div style="'+CARD+'"><div style="font:800 12px \'Press Start 2P\',monospace;color:#2f6f69;margin-bottom:6px">🎧 LISTENING PAPER · '+esc(paper.title)+'</div><p style="margin:4px 0 10px;font-size:14px">'+esc(opts.note||"Listen to each recording now and take notes (names, numbers, times, dates, reasons). The questions come during the game and you answer from your notes — exactly like the exam, each recording plays at most twice.")+'</p>'+
  list.map(x=>'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0;padding:8px;border:2px solid #24170f;background:#fff"><b style="flex:1 1 160px">Section '+(x.i+1)+' · '+esc(x.T.title||"Recording "+(x.i+1))+'</b><button data-p="'+x.i+'" style="'+BTN+';flex:0 0 auto" '+(playsLeft(paper,x.i)<=0?"disabled":"")+'>▶ Play</button><button data-stop="1" style="'+BTN+';flex:0 0 auto">■ Stop</button><span data-n="'+x.i+'" style="font-size:13px;color:#5a3a00;flex:1 1 100%">'+(playsLeft(paper,x.i)===2?"Not played yet":playsLeft(paper,x.i)===1?"Played once · one more play allowed":"Played twice")+'</span></div>').join("")+
  '<div style="display:flex;gap:8px;margin-top:12px;align-items:center"><button id="cpReady" style="'+BTN+';flex:0 0 auto;background:#b7432d;color:#fff" '+(list.every(x=>done[x.i])?"":"disabled")+'>I have my notes — start ▶</button><span style="font-size:13px;color:#5a3a00">'+(list.every(x=>done[x.i])?"Ready when you are.":"Play every recording at least once.")+'</span></div></div>');
  d.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const i=+b.dataset.p;const n=d.querySelector('[data-n="'+i+'"]');if(n)n.textContent="Playing…";b.disabled=true;play(paper,i,()=>{done[i]=true;draw();});});d.querySelectorAll("[data-stop]").forEach(b=>b.onclick=()=>{stop();list.forEach(x=>{if(plays[playKey(paper,x.i)])done[x.i]=true;});draw();});
  d.querySelector("#cpReady").onclick=()=>{stop();close();res();};};
 draw();});}
/* ---- paper → simple one-at-a-time items (for games whose question box shows one question) ---- */
function simpleItems(paper){const out=[];for(const q of paper.qs){const base={why:q.why||"",evidence:q.ev||"",skill:q.skill,n:q.n,sec:q.sec,text:q.ti};
 if(q.type==="word")out.push(Object.assign(base,{type:"one",q:q.q,answer:q.ans,a:String(q.ans).split(/\s*\/\s*/).map(s=>s.trim()).filter(Boolean)}));
 else if(q.opts.length<=3)out.push(Object.assign(base,{type:"abc",q:q.q,options:q.opts.slice(),answer:"ABC"[q.opts.indexOf(q.ans)]||"A"}));
 else{const others=q.opts.filter(o=>o!==q.ans).sort(()=>Math.random()-0.5).slice(0,2);const opts=[q.ans].concat(others).sort(()=>Math.random()-0.5);out.push(Object.assign(base,{type:"abc",q:q.q+(q.sec==="Headings"&&paper.exHead?" (Paragraph A = "+paper.exHead+")":""),options:opts,answer:"ABC"[opts.indexOf(q.ans)]}));}}
 return out;}
/* ---- results to the Caravan ---- */
const NAMES={r_head:"Main ideas: headings",r_tfng:"True / False / Not Given",r_box:"Word box gaps",r_abc:"A, B or C questions",r_word:"One word or a number",r_table:"Completing a table or notes",l_tf:"Listening: True or False",l_abc:"Listening: A, B or C",l_note:"Listening: numbers, names, spelling"};
async function report(o){const ses=session();if(!ses||!o||!o.items||!o.items.length)return;const sk={};for(const it of o.items){const id=it.skill||"r_abc";sk[id]=sk[id]||{id,name:NAMES[id]||id,r:0,n:0};sk[id].n++;if(it.ok)sk[id].r++;}
 const right=o.items.filter(i=>i.ok).length,total=o.items.length,pct=Math.round(100*right/total),grade=pct>=90?"A":pct>=80?"B":pct>=70?"C":pct>=60?"D":"F";const skills=Object.values(sk);const weakest=(skills.filter(x=>x.r<x.n).sort((a,b)=>a.r/a.n-b.r/b.n)[0]||{}).name||"";
 try{await post({kind:"result",token:ses.token,student:ses.name,device:"GAME",type:"Quest",exam:o.exam||"Caravan game",exam_id:o.examId||"",right,total,grade,score:o.score!=null?o.score:right*10,won:!!o.won,skills,weakest,badges:o.badges||[]});}catch(e){console.warn("result",e);}}
return{API,THEMES,COURSE_RULE,session,setup,post,prompt,parse,getPaper,choose,obtain,waiting,failed,close,overlay,listenFirst,play,playsLeft,speak,stop,simpleItems,report,esc};
})();
