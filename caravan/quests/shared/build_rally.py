#!/usr/bin/env python3
"""Rebuilds Slot-9 (3D Khareef Rally) from the live copy: bridge v2 + CARAVAN_PAPER module + no built-in pack option."""
import os
D=os.path.dirname(os.path.abspath(__file__))
src='/home/claude/ws21/live9.html'  # the 3D build as deployed (bridge v1, no gate)
h=open(src,encoding='utf-8').read()
paper=open(f'{D}/caravan_paper.js',encoding='utf-8').read().replace('__THEMES__',open(f'{D}/themes_js.txt',encoding='utf-8').read())
bridge=open(f'{D}/rally_bridge_v2.js',encoding='utf-8').read()
i=h.index('window.RALLY_BRIDGE=(function(){'); j=h.index(' return{exam,result,parseHash};})();')+len(' return{exam,result,parseHash};})();')
h=h[:i]+bridge.strip()+h[j:]
# module before the adapter script
anchor='<script>\n/* GE2 Caravan adapter for the 3D Rally'
assert h.count(anchor)==1
h=h.replace(anchor,'<script>\n'+paper+'\n</script>\n'+anchor)
# intro panel: only the Caravan source when logged in
old='<label class="qchk"><input type="radio" name="qsrc" value="claude" checked> Fresh from Claude (through the Caravan)</label><label class="qchk"><input type="radio" name="qsrc" value="offline"> Built-in question pack</label>'
assert h.count(old)==1
h=h.replace(old,'<label class="qchk"><input type="radio" name="qsrc" value="claude" checked hidden> Questions: a full GE2 paper from the Caravan (you choose reading or listening, and the source, when the run starts)</label>')
old2='return this.note("Using the built-in question pack"),!1}'
assert h.count(old2)==1
h=h.replace(old2,'return this.note("No paper loaded yet"),!1}')
# gate + bug catcher already in the slot copy? live9 has the bug catcher but not the gate
gate=open(f'{D}/gate.html',encoding='utf-8').read()
a='<script>/* GE2 Caravan bug catcher'
assert h.count(a)==1 and 'CARAVAN_GATE' not in h
h=h.replace(a,gate+a)
open('/mnt/user-data/outputs/Slot-9-Khareef-Rally.html','w',encoding='utf-8').write(h)
print('slot9',len(h))
