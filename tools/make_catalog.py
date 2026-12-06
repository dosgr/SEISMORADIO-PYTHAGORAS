#!/usr/bin/env python3
"""Build a curated SEISMORADIO catalog from the SEISMO station catalog."""
import csv
import json
from pathlib import Path
import sys

source, destination = map(Path, sys.argv[1:])
with source.open() as stream:
    next(stream)
    routes = list(csv.DictReader(stream,delimiter="\t"))
labels = dict(ATH="Athens",ARG="Archangelos",ITM="Ithomi",KEK="Corfu",RDO="Rhodope",
              ALN="Alexandroupoli",LIT="Litochoro",AGG="Agios Georgios",THL="Thessaly",
              APE="Apiranthos",KZN="Kozani",MALA="Malamata",PANR="Panorama",ZIRI="Ziria",
              PSAM="Psathopyrgos",ROD3="Rododafni",TRIZ="Trizonia",TEME="Temeni",MG06="Corinth Rift",
              ANMO="Albuquerque",COLA="College",KONO="Kongsberg",MAJO="Matsushiro",SNZO="South Karori",
              TSUM="Tsumeb",KIP="Kipapa",RAR="Rarotonga",TATO="Taipei",MORC="Moravský Beroun",DEV="Devils Canyon",ISA="Isabella",SVD="Seven Oaks")
groups = {
  "earth": "HL.ARG..HHZ HL.ITM..HHZ HL.KEK..HHZ HL.RDO..HHZ HT.ALN..HHZ HT.LIT..HHZ HT.AGG..HHZ IU.ANMO.00.BHZ IU.COLA.00.BHZ IU.KONO.00.BHZ IU.MAJO.00.BHZ IU.SNZO.00.BHZ IU.TSUM.00.BHZ IU.KIP.00.BHZ IU.RAR.00.BHZ IU.TATO.00.BHZ",
  "epos": "CL.MALA.01.HHZ CL.PANR.01.HHZ CL.ZIRI.01.HHZ CL.PSAM.00.HHZ CL.ROD3.00.HHZ CL.TRIZ.00.HHZ CL.TEME.00.EHZ CL.MG06.06.HHZ",
  "gfz": "GE.APE..BHZ GE.MORC..HHZ",
  "scedc": "CI.DEV..HHZ CI.ISA..HHZ CI.SVD..HHZ",
  "noa": "HL.ATH..HHZ HL.ARG..HHZ HL.THL..HHZ HL.APE..HHZ HL.ITM..HHZ HL.KZN..HHZ",
}
global_order="MAJO KONO SNZO ANMO TSUM KIP COLA RAR TATO".split()
out=[]
for provider,ids in groups.items():
    for index,key in enumerate(ids.split()):
        row=next((x for x in routes if x['id']==key and x['protocol']=='FDSN' and x['provider']==provider),None)
        if not row:
            peer=next((x for x in routes if x['id']==key and x['protocol']=='FDSN'),None)
            if not peer:
                continue
            row={**peer,'url':'https://eida.gein.noa.gr/fdsnws/dataselect/1/query' if provider=='noa' else peer['url']}
        net,code,*_=key.split(".")
        doi="https://doi.org/"+({"CL":"10.15778/RESIF.CL","GE":"10.14470/TR560404"}.get(net,f"10.7914/SN/{net}"))
        out.append(dict(id=key,cc=row['country_code'],lat=float(row['latitude']),lon=float(row['longitude']),
                        el=row['name'],en=labels[code],regionEL=row['region'],url=row['url'],doi=doi,
                        provider=provider,label={'earth':'EarthScope','epos':'EPOS France','noa':'NOA / EIDA','gfz':'GEOFON / GFZ','scedc':'SCEDC / Caltech'}[provider],
                        rank={'noa':0,'earth':8,'epos':40,'gfz':51,'scedc':62}[provider]+index,
                        globalRank=global_order.index(code) if code in global_order else 30+index,
                        stream=provider=='earth',license="CC BY 4.0",lag=900 if provider=='noa' else 360 if provider=='gfz' else 180))
destination.write_text(json.dumps(out,ensure_ascii=False,indent=2)+"\n")
