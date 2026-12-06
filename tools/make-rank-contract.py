"""Generate the v1.0.0 public API and payload schemas."""
import json
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'agent'
obj=lambda props,required=():{'type':'object','properties':props,'required':list(required)}
string={'type':'string'}
number={'type':'integer','minimum':0}
boolean={'type':'boolean'}
arr=lambda item,**kwargs:{'type':'array','items':item,**kwargs}
opt=lambda *items:{'enum':items}
field=lambda name:{'$ref':'#/$defs/'+name}
level={'type':'string','pattern':'^[1-9][0-9]{0,255}$'}
channel=opt('ambient','symphony','space','traditional','bouzouki')
kind=opt('copy','complete','melody','mixed','infinity')
diff=opt('relax','easy','normal','hard','expert','master','adaptive','infinity')
actor=opt('human','agent')
access=opt('visual','structured')
detail=obj({key:{'type':'string','maxLength':64} for key in ['model','modelVersion','agentVersion','agentType']}|{'project':{'type':'string','format':'uri'},'selfDeclared':boolean})
d={'Identity':{'type':'string','pattern':'^[A-Za-z0-9_-]{43}$'},
   'SessionRequest':obj({'actor':actor,'access':access,'name':{'type':'string','maxLength':48},'channel':channel,'challenge':kind,
                         'difficulty':diff,'locale':opt('el','en'),'level':level,'identity':field('Identity'),'agent':detail}),
   'Progress':obj({'actor':actor,'access':access,'attempts':number,'solved':number,'score':number,'channel':channel,'challenge':kind,
      'difficulty':diff,'startLevel':level,'level':level,'maxLevel':string,'segment':string,'maxSegmentsSolved':string,'finished':boolean,
      'version':string,'season':string},('actor','attempts','solved','score','finished')),
   'Answer':obj({'id':string,'answer':arr(number,maxItems=32)},('id','answer')),
   'Grade':obj({'ok':boolean,'progress':field('Progress')},('ok','progress')),
   'Publish':obj({'consent':{'const':True}},('consent',)),
   'Token':obj({'token':field('Identity'),'identity':field('Identity'),'progress':field('Progress')},('token','identity','progress')),
   'Error':obj({'error':string},('error',)),
   'Removed':obj({'removed':number},('removed',))}
pitch={'type':'integer','minimum':0,'maximum':11}
moves=obj({'x':pitch,'k':number,'op':opt(0,1,2),'id':number,'gate':{'type':['integer','null']}},
          ('x','k','op','id','gate'))
d['Puzzle']={'oneOf':[
  obj({'kind':opt('copy','melody'),'tier':number,'points':arr(pitch),'demonstration':arr(pitch),'times':arr({'type':'number'})},('kind',)),
  obj({'kind':{'const':'complete'},'visible':arr(arr(pitch)),'required':number,'vertices':number,'candidates':arr(pitch),'points':arr(pitch)},('kind','visible')),
  obj({'kind':{'const':'infinity'},'level':level,'segment':string,'segments':level,
       'rows':arr(arr(moves),maxItems=22),'initial':arr(number),'target':arr(number),'width':number,'registers':opt(1,2),'modulus':number},
      ('kind','level','segment','segments','rows','initial','target','modulus'))]}
d['Challenge']=obj({'id':string,'puzzle':field('Puzzle'),'progress':field('Progress'),'finished':boolean,
 'provenance':obj({'season':string,'source':string,'digests':arr(string),'scoreVersion':string}),'score':{'type':'object'}},('progress',))
d['LeaderboardRow']={'allOf':[field('Progress'),obj({'id':string,'name':string,'defaultName':boolean,'accuracy':{'type':'number','minimum':0,'maximum':1},
 'achievedAt':{'type':'string','format':'date-time'},'verified':{'const':'server-checked'},'identityStatus':{'const':'self-declared'},
 'scoreVersion':string,'agent':{'anyOf':[detail,{'type':'null'}]},'schema':string,'rank':number},('id','name','accuracy','verified','identityStatus'))]}
d['Leaderboard']=obj({'schema':string,'version':string,'season':string,'sort':string,'page':number,'limit':number,
 'counts':obj({key:number for key in ['players','humans','agents','results']}),'rows':arr(field('LeaderboardRow'))},('schema','counts','rows'))
d['Export']=obj({'schema':string,'version':string,'season':string,'exportedAt':string,'filters':{'type':'object'},'count':number,
 'rows':arr(field('LeaderboardRow'))},('schema','rows','count'))
d['Publication']=obj({'row':field('LeaderboardRow')},('row',))
d['Capabilities']=obj({'schema':string,'version':string,'season':string,'actors':arr(actor),'access':arr(access),'limits':{'type':'object'}})
S={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'schemas.json','$defs':d}
ref=lambda key:{'$ref':'./schemas.json#/$defs/'+key}
content=lambda schema:{'application/json':{'schema':schema}}
def op(label,response=None,request=None,secured=False,status='200'):
    value={'summary':label,'security':[{'bearer':[]}] if secured else [],'responses':{
     status:{'description':'Success','content':content(ref(response) if response else {'type':'object'})},
     'default':{'description':'Error, including 400/401/403/404/405/409/413/415/429/503','content':content(ref('Error'))}}}
    if request:value['requestBody']={'required':True,'content':content(ref(request))}
    return value
def params(values):return [{'name':key,'in':'query','required':False,'schema':definition} for key,definition in values.items()]
filters={'actor':actor,'access':access,'channel':channel,'challenge':kind,'difficulty':diff,'startLevel':level,
         'period':opt('day','week','month','all'),'q':string,'sort':opt('score','level','solved','recent'),
         'version':string,'season':string,'after':string,'before':string}
paths={
 '/capabilities':{'get':op('Discover v1.0.0 capabilities','Capabilities')},
 '/openapi.json':{'get':op('Discover the API contract')},'/schemas.json':{'get':op('Get JSON schemas')},
 '/sessions':{'post':op('Create private session','Token','SessionRequest',status='201'),'delete':op('Cancel session',secured=True)},
 '/progress':{'get':op('Resume durable progress within session lifetime','Progress',secured=True)},
 '/next':{'get':op('Fetch the next versioned challenge','Challenge',secured=True)},
 '/submit':{'post':op('Submit an answer once; the server computes the result','Grade','Answer',secured=True)},
 '/publish':{'post':op('Opt in and publish a server-verified performance','Publication','Publish',True),
             'delete':op('Remove one of your results or the session cohort','Removed',secured=True)|{'parameters':params({'id':string})}},
 '/identity':{'delete':op('Remove all public results and sessions using your identity token','Removed',secured=True)},
 '/leaderboard':{'get':op('Read public results with filters and counts','Leaderboard')|{'parameters':params(filters|{'page':number,'limit':number})}},
 '/top':{'get':op('Read up to ten results','Leaderboard')|{'parameters':params(filters)}},
 '/export':{'get':op('Download complete or filtered public standings in CSV or JSON','Export')|
            {'parameters':params(filters|{'format':opt('csv','json')})}},
 '/moderation':{'delete':op('Remove a result with an installation-specific administrator token','Removed',secured=True)|{'parameters':params({'id':string})}}
}
paths['/export']['get']['responses']['200']['content']['text/csv']={'schema':string}
spec={'openapi':'3.1.0','info':{'title':'SEISMORADIO PYTHAGORAS ∞ v1.0.0','version':'1.0.0'},
 'servers':[{'url':'./','description':'Relative PHP installation endpoint'},{'url':'http://127.0.0.1:8788/rank','description':'Local PHP dev server'}],
 'components':{'securitySchemes':{'bearer':{'type':'http','scheme':'bearer'}}},'paths':{key if key.endswith('.json') else key+'.php':value for key,value in paths.items()}}
for filename,data in [('openapi.json',spec),('schemas.json',S)]:
    (out/filename).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
