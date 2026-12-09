#!/usr/bin/env python3
"""Rebuilds Slot-11 (Brew-Haha) from the live copy: papers from the Caravan (reading/listening, Claude/bank/mine) + gate."""
import os
D=os.path.dirname(os.path.abspath(__file__))
h=open('/home/claude/ws21/live11.html',encoding='utf-8').read()
def rep(old,new,n=1):
    global h
    c=h.count(old); assert c==n,(c,old[:80]); h=h.replace(old,new)
paper=open(f'{D}/caravan_paper.js',encoding='utf-8').read().replace('__THEMES__',open(f'{D}/themes_js.txt',encoding='utf-8').read())
brew=open(f'{D}/brew_paper.js',encoding='utf-8').read()
gate=open(f'{D}/gate.html',encoding='utf-8').read()
# gate + shared module before the bug catcher
rep('<script>/* GE2 Caravan bug catcher',gate+'<script>\n'+paper+'\n</script>\n<script>/* GE2 Caravan bug catcher')
# rounds come from papers
rep('const ROUNDS=buildExams();',brew)
# passages: listening recordings panel
rep('''function passageHTML(r,paper){let h='<div class="news">'+paper+'</div>';''','''function passageHTML(r,paper){if(r.type==="L")return recHTML(r);let h='<div class="news">'+paper+'</div>';''')
# rounds screen: list the papers of this session + "new paper"
rep('''function rounds(){leaveDash();G.mode="rounds";hud.hidden=true;musicStop();''','''function rounds(){if(window.CARAVAN_PAPER&&CARAVAN_PAPER.session()&&!ROUNDS.length)return newPaper();leaveDash();G.mode="rounds";hud.hidden=true;musicStop();''')
rep('''  h+='</div><div class="row" style="margin-top:8px"><button class="btn alt" data-act="title">← Back</button></div></div>';showPanel(h,"ui top");}''','''  h+='</div><div class="row" style="margin-top:8px"><button class="btn alt" data-act="title">← Back</button>'+(window.CARAVAN_PAPER&&CARAVAN_PAPER.session()?'<button class="btn big red" data-act="newpaper">📝 New paper (reading / listening · Claude / classmates / mine)</button>':'')+'</div></div>';showPanel(h,"ui top");}''')
# letter screen wording for listening
rep('''<div class="ribbon">'+r.title.toUpperCase()+' · SECTION 1 · THE BARON\\'S LETTER</div>''','''<div class="ribbon">'+r.title.toUpperCase()+(r.kind==="listen"?' · LISTEN FIRST · TAKE NOTES':' · SECTION 1 · THE BARON\\'S LETTER')+'</div>''')
rep('''<span class="sm">Read it now — Section 1 questions come at the first three marks; the second letter comes with Section 2.</span>''','''<span class="sm">'+(r.kind==="listen"?"Play recording 1 now and take notes — its questions come at the first three marks; recordings 2 and 3 come with Section 2.":"Read it now — Section 1 questions come at the first three marks; the second letter comes with Section 2.")+'</span>''')
rep('''<div class="sidehd">The text — scroll to find the answer</div>''','''<div class="sidehd">'+(G.round.kind==="listen"?"The recordings — play again if you still can":"The text — scroll to find the answer")+'</div>''')
rep('''const secName=p.sec===1?"SECTION 1 · READING":p.sec===2?"SECTION 2 · READING":"GRAMMAR";''','''const secName=p.sec<3?((G.round.kind==="listen"?"LISTENING":"READING")+" · SECTION "+p.sec):"GRAMMAR";''')
rep('''<p class="sm center">Read the second letter now. You can open it again during the questions.</p>''','''<p class="sm center">'+(G.round.kind==="listen"?"Play recordings 2 and 3 now and take notes. You can open this panel again during the questions.":"Read the second letter now. You can open it again during the questions.")+'</p>''')
# answer log for the Caravan report
rep('''function answer(ok,chosen){if(!QA||QA.answered)return;const fb=$("#fb");if(!fb)return;QA.answered=true;QA.ok=ok;const it=QA.items[QA.idx];''','''function answer(ok,chosen){if(!QA||QA.answered)return;const fb=$("#fb");if(!fb)return;QA.answered=true;QA.ok=ok;const it=QA.items[QA.idx];G.alog=G.alog||[];G.alog.push({skill:it.skill||(it.sec===3?"g_passive":"r_abc"),ok:!!ok});''')
rep('''function startFight(round){G.round=round;''','''function startFight(round){G.round=round;G.alog=[];''')
rep('''  const key=G.round.n+"_"+S.diff;const prev=S.best[key];''','''  try{if(window.CARAVAN_PAPER&&CARAVAN_PAPER.session()&&G.alog&&G.alog.length)CARAVAN_PAPER.report({items:G.alog,exam:"Brew-Haha · "+G.round.title,examId:G.round.paper&&G.round.paper.bankId?"b"+G.round.paper.bankId:"",won:!!won,score:G.score});}catch(e){}
  const key=G.round.n+"_"+S.diff;const prev=S.best[key];''')
# actions
rep('''  else if(a==="next"){letter(ROUNDS[G.round.n]||ROUNDS[0]);}''','''  else if(a==="next"){if(window.CARAVAN_PAPER&&CARAVAN_PAPER.session())newPaper();else letter(ROUNDS[G.round.n]||ROUNDS[0]);}
  else if(a==="newpaper"){newPaper();}
  else if(a==="recplay"){const ti=+el.dataset.ti;const P=G.round&&G.round.paper||(G.pending&&G.pending.paper);if(P){const n=$("#recn"+ti);if(n)n.textContent="Playing…";el.disabled=true;CARAVAN_PAPER.play(P,ti,()=>{const m=$("#recn"+ti);if(m)m.textContent=CARAVAN_PAPER.playsLeft(P,ti)===1?"Played once · one more play":"Played twice";});}}
  else if(a==="recstop"){CARAVAN_PAPER.stop();}''')
open('/mnt/user-data/outputs/Slot-11-Brew-Haha.html','w',encoding='utf-8').write(h)
print('slot11',len(h))
