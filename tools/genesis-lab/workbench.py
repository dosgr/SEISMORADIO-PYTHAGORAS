from pathlib import Path
src=Path('dev/listen.py').read_text()
src=src.replace('groups=[]',"""groups=[
 ['GAIA CHRISTMAS ∞ · 03:00',[['Traditional Christmas','gaia-christmas-traditional-f1'],['Christmas Symphony','gaia-christmas-symphony-f1'],['Christmas Jazz','gaia-christmas-jazz-f1'],['Christmas Ambient','gaia-christmas-ambient-f1']]],
 ['Christmas AI Songs · 03:00',[['Ελληνικά · Iris F1','gaia-christmas-songs-f1'],['Ελληνικά · Iris Duo','gaia-christmas-songs-duet'],['English · Iris M2','gaia-christmas-songs-m2']]]]
fresh=cases[:8]+['Το γράμμα Ο.','Το γράμμα Η.']+cases[-2:]
for i,t in enumerate(fresh):
 groups.append([f'Final · {i+1:02} · '+t,[[n,f'final-{k}-{i:02}'] for k,n in dict(names,choir='Iris Choir').items()]])""").replace("groups.append([txt+", "groups.append(['RC2 · '+txt+").replace("groups.append([str(i+1)","groups.append(['RC2 · '+str(i+1)")
src=src.replace("const t=key?a.currentTime:0", "const t=key&&nav.dataset.selected?a.currentTime:0;nav.dataset.selected='yes';const keep=0").replace("function show(){a.pause();","function show(){delete nav.dataset.selected;a.pause();")
src=src.replace('RC 02','5.0.0 · FINAL').replace('GENESIS-RC2-Guide.md','GENESIS-Final-Guide.md').replace('GAIA-GENESIS-RC2-Listening.zip','GAIA-GENESIS-v5.0.0-Final-Listening.zip')
src=src.replace("p.select_option('footer select:first-of-type", """p.locator('audio').evaluate('e=>e.play()');p.wait_for_function('document.querySelector("audio").currentTime>0.15');p.select_option('footer select:first-of-type""")
exec(src)
