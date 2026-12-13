# SPDX-License-Identifier: AGPL-3.0-only
from pathlib import Path
import ctypes as c,espeakng_loader as e,json,re,sys,gzip
D=Path('src/harmonia')
lib=c.CDLL(e.get_library_path())
assert lib.espeak_Initialize(2,0,e.get_data_path().encode(),0)>0
assert lib.espeak_SetVoiceByName(b'el')==0
lib.espeak_TextToPhonemes.restype=c.c_char_p
def greek(w):
 p=c.c_char_p(w.encode())
 s=lib.espeak_TextToPhonemes(c.byref(p),1,2).decode().strip().replace('͡','').replace('ː','').replace(' ','')
 return s
cmu={}
arp=dict(zip('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW B CH D DH F G HH JH K L M N NG P R S SH T TH V W Y Z ZH'.split(),'ɑ æ ʌ ɔ W I ɛ ɜɹ A ɪ i O Y ʊ u b ʧ d ð f ɡ h ʤ k l m n ŋ p ɹ s ʃ t θ v w j z ʒ'.split()))
for l in Path(sys.argv[1]).read_text().splitlines():
 w,*a=l.split('#')[0].split()
 if w.isalpha():cmu[w]=''.join(('ˈ' if '1' in x else '')+{'AH0':'ə','ER0':'ɚ'}.get(x,arp[x.strip('012')]) for x in a)
cmu.update({'the':'ðə','a':'ə','to':'tə','of':'əv','i':'I','my':'mI','in':'ɪn','and':'ænd','on':'ɑn','with':'wɪθ','from':'fɹəm','for':'fɔɹ','our':'ɑɹ','is':'ɪz','at':'æt','as':'æz','it':'ɪt','by':'bI','your':'jɔɹ','his':'hɪz','her':'hɚ'})
cmu.update({'gramophone':'ɡɹˈæməfOn','trembles':'tɹˈɛmbəlz'})
elset=set(json.load(open('src/gaia/neural/el-phones.json')))
def valid(s):return bool(s and set(s)<=elset and re.search('[aeiou]',s))
src=(D/'images.mjs').read_text()
a={w:greek(w) for w in set(re.findall('[α-ωάέήίόύώϊϋΐΰ]+',src.lower()))}
# Reviewed Modern Greek glide overrides, distinct from hiatus in e.g. βιβλίο.
for w in 'αμμουδιά βαθιά δεξιά δυόσμο καμπαναριό καρδιά κλαδιά ματιά μεταξιού μοναξιά μυρωδιά ξενιτιά παιδιού ποδιάς σπιτιού στεριά φωτιά χωριό ψωμιού'.split():
 a[w]=a[w].replace('iˈ','jˈ')
for w in 'ίδιο γεφύρια δίχτυα μάτια παπούτσια ποτήρια χέρια'.split():
 a[w]=a[w].replace('iˌ','j')
a.update({'δυο':'ðjˈo','ποιος':'pjˈos','μυαλό':'mɲalˈo','μια':'mɲˈa','για':'ʝˈa'})
print('Greek',len(a),[(k,v) for k,v in a.items() if not valid(v)][:30])
words=set(re.findall('[a-z]+',' '.join(re.findall('/([a-z ]+)',src.lower()))))
print('missing',words-cmu.keys())
a.update({k:cmu[k] for k in words if k in cmu})
(D/'phones.mjs').write_text('// CMUdict (see CMU.txt) and Greek eSpeak NG transcriptions\nexport default '+json.dumps(a,ensure_ascii=False,sort_keys=True))
if len(sys.argv)>2:
 greekwords={x.split('/')[0].strip().lower() for x in Path(sys.argv[2]).read_text('iso8859-7').splitlines() if re.fullmatch('[α-ωάέήίόύώϊϋΐΰ]{2,14}',x.split('/')[0])}
 for code,source,phone in [('en',cmu,cmu.get),('el',greekwords,greek)]:
  n=0
  with gzip.open(D/(code+'.lex.gz'),'wt') as f:
   for w in sorted(source,key=lambda x:(len(x),x)):
    s=phone(w)
    if not (valid(s) if code=='el' else re.search('[aeiouɛɪæʌɑɔəɚɜʊAIWYQO]',s)):continue
    print(w,s,file=f);n+=1
    if n==125000:break
  print(code,n)
