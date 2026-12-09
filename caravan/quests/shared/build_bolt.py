#!/usr/bin/env python3
"""Builds The Big Shopping Run slot page from the original v5.1 game + the Caravan modules.
   src.html (original) -> game.html (source in repo) -> Slot-8 (gate + bug catcher injected)."""
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
s=open(f'{D}/src.html',encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old); assert c==n,(c,old[:90]); s=s.replace(old,new)
# CSS
rep('.qbox{background:var(--paper)','.qbox.wide{max-width:720px}.qbox{max-height:94vh;overflow:auto;background:var(--paper)')
rep('.qw{margin-top:10px;font-size:15px;min-height:20px}','.qw{margin-top:10px;font-size:15px;min-height:20px}\n.passage{max-height:34vh;overflow:auto;background:#fff;border:2px solid var(--ink);padding:8px 12px;margin:0 0 10px;font-size:15px;line-height:1.45}.passage p{margin:0 0 8px}.passage .pl{display:inline-block;background:var(--blue);color:#fff;font-size:12px;padding:0 6px;border-radius:4px;margin-right:6px}.passage .ptitle{font-weight:800;margin-bottom:6px}.passage .ex{display:block;font-weight:400;font-size:13px;color:#5a3a00}\n.exsec{font-family:\'Press Start 2P\',monospace;font-size:8px;color:#5a3a00;margin:-4px 0 8px;line-height:1.6}.exlbl{color:#333;font-weight:400}.prog{font-size:13px;color:#444;margin-bottom:4px}.rec{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.recn{font-size:13px;color:#444}.qin{font:17px system-ui,sans-serif;padding:9px 10px;border:2px solid var(--ink);background:#fff;flex:1 1 180px;min-width:0}.qo .qbtn b{font-size:12px}')
# remove the bogus kind:"questions" fetch
rep(''' if(CFG.s){fetch(CFG.api,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:"questions",s:CFG.s,game:"bolt",n:40,format:"abc"})}).then(r=>r.json()).then(j=>{const arr=(j&&(j.questions||j.items||j))||[];const qs=Array.isArray(arr)?arr.map(normQ).filter(Boolean):[];if(qs.length>=5){QUESTIONS=qs;usedQ=[];}}).catch(()=>{});}}''',''' }''')
# prefetch a paper when a level starts
rep('function startLevel(idx,keepCheckpoint){G.level=idx;','function startLevel(idx,keepCheckpoint){G.level=idx;try{examEnsure();}catch(_){}')
# pipe
rep('''const ok=await askOne(nextQ(),"🔒 The pipe is locked — answer to open it");G.state="play";if(!ok){pop(G.player.x,G.player.y-12,"LOCKED. TRY AGAIN.","#d93a2b");return;}''','''const ok=(await askExamOrOne("🔒 The pipe is locked — answer to open it",0.5)).ok;G.state="play";if(!ok){pop(G.player.x,G.player.y-12,"LOCKED. TRY AGAIN.","#d93a2b");return;}''')
# boss
rep('''const ok=await askOne(nextQ(),(e.type==="scorpion"?"🦂 Scorpion King":"🌪️ Sandstorm Djinn")+" — answer to strike! ("+e.hp+" hits left)");G.state="play";e.asking=false;''','''const ok=(await askExamOrOne((e.type==="scorpion"?"🦂 Scorpion King":"🌪️ Sandstorm Djinn")+" — answer to strike! ("+e.hp+" hits left)",0.5)).ok;G.state="play";e.asking=false;''')
# checkpoint
rep('''let tries=0,ok=false;while(!ok&&tries<3){ok=await askOne(nextQ(),"🚩 Checkpoint question"+(tries?" · try "+(tries+1):""));tries++;}G.state="play";''','''let ok=false;if(examOn()){ok=(await askExamOrOne("🚩 Checkpoint",0.5)).ok;}else{let tries=0;while(!ok&&tries<3){ok=await askOne(nextQ(),"🚩 Checkpoint question"+(tries?" · try "+(tries+1):""));tries++;}}G.state="play";''')
# A? block
rep('''async function askBlock(tx,ty){const p=G.player;const ok=await askOne(nextQ(),"A? block");G.state="play";if(ok){addScore(500,tx*T,ty*T-16);for(let i=0;i<5;i++)''','''async function askBlock(tx,ty){const p=G.player;const r=await askExamOrOne("A? block",0.5);const ok=r.ok;G.state="play";if(ok){addScore(500,tx*T,ty*T-16);for(let i=0;i<5;i++)''')
# gate
rep('''let right=0;for(let i=0;i<3;i++){const ok=await askOne(nextQ(),"Castle gate · question "+(i+1)+" of 3 — you need 2");if(ok)right++;}G.state="play";
 if(right>=2){''','''let pass=false;if(examOn()){pass=(await askExamOrOne("🏰 Castle gate — you need 60%",0.6)).ok;}else{let right=0;for(let i=0;i<3;i++){const ok=await askOne(nextQ(),"Castle gate · question "+(i+1)+" of 3 — you need 2");if(ok)right++;}pass=right>=2;}G.state="play";
 if(pass){''')
# results
rep('''async function bridgeResult(){if(!CFG.s)return;try{await fetch(CFG.api,{method:"POST",headers:{"content-type":"application/json"},keepalive:true,body:JSON.stringify({kind:"result",s:CFG.s,game:"bolt",title:"The Big Shopping Run "+G.lv.name,score:G.score,coins:G.coins,level:G.level,xp:G.coins+SAVE.qRight*10,results:SAVE.results.slice(-20)})});}catch(e){console.warn("bridge",e);}}''','''function bridgeResult(final){try{examReport(final!==false);}catch(e){console.warn("bridge",e);}}''')
rep('''function gameOver(){G.state="over";''','''function gameOver(){G.state="over";bridgeResult(false);''')
# title: who is logged in; START -> choose the paper first
rep('''<p class="sub">PC: arrows / WASD''','''<p class="sub" id="exwho" hidden></p><p class="sub">PC: arrows / WASD''')
rep('''$("#nm").value=SAVE.name||"";$("#start").onclick=async()=>{SAVE.name=$("#nm").value.trim().slice(0,10);save();el.hidden=true;snd("coin");''','''$("#nm").value=SAVE.name||"";{const w=$("#exwho");const ses=examSession();if(w&&ses){w.hidden=false;w.innerHTML="Connected to the GE2 Caravan as <b>"+esc(ses.short||ses.name||ses.id)+"</b>. You choose a full GE2 reading or listening paper; every block asks one part of it.";}}$("#start").onclick=async()=>{SAVE.name=$("#nm").value.trim().slice(0,10);save();el.hidden=true;snd("coin");if(examOn()){await examChoose(true);examEnsure();}''')
# map: show the chosen paper + change button
rep(''' · question bank: '+QUESTIONS.length+'</p>''',''' · '+(examOn()?'paper: <b>'+(EXAM.choice?(EXAM.choice.kind==="listen"?"Listening FE":"Reading FE")+' · '+({claude:"Claude",bank:"classmates",mine:"my exams"}[EXAM.choice.src]||EXAM.choice.src):"not chosen")+'</b> <button class="btn ghost" id="expaper" style="padding:6px 8px;font-size:8px">change</button>':'question bank: '+QUESTIONS.length)+'</p>''')
rep('''$("#howto").onclick=()=>{alertBox("How to play",''','''{const b=$("#expaper");if(b)b.onclick=async()=>{const c=await examChoose(true);if(c){EXAM.groups=[];EXAM.lastErr=null;examEnsure();}el.hidden=true;worldMap();};}$("#howto").onclick=()=>{alertBox("How to play",''')
# modules: shared paper module + the game's exam-block module, before the engine script
paper=open(f'{D}/caravan_paper.js',encoding='utf-8').read().replace('__THEMES__',open(f'{D}/themes_js.txt',encoding='utf-8').read())
mod=open(f'{D}/exam.js',encoding='utf-8').read()
marker='<script>\n/* ================= BOLT\'S BIG RUN v2'
rep(marker,'<script>\n'+paper+'\n</script>\n<script>\n'+mod+'\n</script>\n'+marker)
open(f'{D}/game.html','w',encoding='utf-8').write(s)
# slot file: gate + bug catcher
gate=open(f'{D}/gate.html',encoding='utf-8').read(); bug=open(f'{D}/bugcatch_inline.html',encoding='utf-8').read()
i=s.find('<head'); j=s.find('>',i)+1
slot=s[:j]+'\n'+gate+bug+s[j:]
open('/mnt/user-data/outputs/Slot-8-Big-Shopping-Run.html','w',encoding='utf-8').write(slot)
print('game.html',len(s),'slot',len(slot))
