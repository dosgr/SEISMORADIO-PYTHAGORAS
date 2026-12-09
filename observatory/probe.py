import urllib.request,urllib.parse, concurrent.futures, json
from pathlib import Path
bbox=dict(minlatitude=33,maxlatitude=42,minlongitude=18,maxlongitude=31)
queries={
 'NOA':('https://eida.gein.noa.gr/fdsnws/event/1/query',dict(format='text',starttime='2025-02-10T20:00:00',endtime='2025-02-10T22:00:00',limit=30,**bbox)),
 'EMSC':('https://www.seismicportal.eu/fdsnws/event/1/query',dict(format='json',starttime='2025-02-10T20:00:00',endtime='2025-02-10T22:00:00',limit=30,**bbox)),
 'USGS':('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',{}),
 'USGS-HIST':('https://earthquake.usgs.gov/fdsnws/event/1/query',dict(format='geojson',starttime='2025-02-10T20:00:00',endtime='2025-02-10T22:00:00',limit=30,**bbox)),
}
def probe(item):
 name,(base,params)=item
 url=base+('?' + urllib.parse.urlencode(params) if params else '')
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'Origin':'https://pythagoras.dos.gr'}),timeout=15) as r:
   b=r.read(3_000_000);Path('observatory/upstream/'+name+'.data').write_bytes(b)
   return name,{'url':url,'status':r.status,'cors':r.headers.get('access-control-allow-origin'),'bytes':len(b),'head':b[:460].decode(errors='replace')}
 except Exception as e:return name,{'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as t: print(json.dumps(dict(t.map(probe,queries.items())),indent=2,ensure_ascii=False))
