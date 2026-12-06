"""Generate OpenAPI 3.1 and JSON Schema contracts for the local agent API."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
nonnegative = {"type":"integer","minimum":0}
number = {"type":"number"}
text = {"type":"string"}
boolean = {"type":"boolean"}
def choice(*values): return {"enum":values}
def array(items, **limits): return {"type":"array","items":items, **limits}
def obj(fields, required=(), **extra):
    return {"type":"object","properties":fields,"required":list(required), **extra}
def ref(name): return {"$ref":"#/$defs/"+name}

defs = {}
defs["Level"] = {"type":"string","pattern":"^[1-9][0-9]{0,255}$"}
defs["Answer"] = array(number,maxItems=128)
defs["Pitch"] = {"type":"integer","minimum":0,"maximum":11}
defs["Settings"] = obj({
  "channel":choice("ambient","symphony","space","traditional","bouzouki"),
  "profile":choice("priority","greece","global"),
  "mode":choice("harmony","memory","rhythm","quiz","infinity"),
  "difficulty":choice("relax","easy","normal","hard","expert","master","adaptive","infinity"),
  "seed":{"type":"integer","minimum":0,"maximum":4294967295},"level":ref("Level")})
defs["Submission"] = obj({"id":text,"answer":ref("Answer")},("id","answer"))
defs["Grade"] = obj({"id":text,"ok":boolean,"accuracy":{"type":"number","minimum":0,"maximum":1}},("id","ok","accuracy"))
defs["Checkpoint"] = obj({"version":{"const":1},"settings":ref("Settings"),
   "answers":array(ref("Answer"),maxItems=256)},("version","settings","answers"))
defs["Progress"] = obj({"id":text,"settings":ref("Settings"),"attempts":nonnegative,"solved":nonnegative,
   "rank":ref("Level"),"page":nonnegative,"actor":{"const":"external-agent"}},
   ("settings","attempts","solved","rank","page","actor"))
defs["Results"] = obj({"progress":ref("Progress"),"results":array(ref("Grade"))},("progress","results"))
defs["Error"] = obj({"error":text},("error",))
defs["Score"] = obj({"index":nonnegative,"sources":array({"type":"string","pattern":"^[a-f0-9]{64}$"}),
  "meter":array(nonnegative),"beats":array(obj({"time":number,"accent":boolean},("time","accent"))),
  "notes":array(obj({"pitch":nonnegative,"time":number,"duration":number,"velocity":number,"instrument":text,"cents":number},
    ("pitch","time","duration","velocity","instrument")))},("index","sources","meter","beats","notes"))
step = obj({"op":choice("T","I","S","M"),"k":ref("Pitch"),"voice":choice(0,1),"checkpoint":boolean},
           ("op","k","voice","checkpoint"))
variants = {
  "harmony":{"pitches":array(ref("Pitch")),"at":number},"memory":{"sequence":array(ref("Pitch"))},
  "rhythm":{"beats":array(number),"tolerance":number},
  "quiz":{"root":ref("Pitch"),"shift":ref("Pitch"),"choices":array(ref("Pitch"))},
  "infinity":{"level":ref("Level"),"page":nonnegative,"pages":nonnegative,"start":array(ref("Pitch"),minItems=2,maxItems=2),
              "steps":array(step,maxItems=30)}}
defs["Puzzle"] = {"oneOf":[obj({"mode":{"const":name},"tier":nonnegative,**fields},("mode","tier",*fields))
    for name,fields in variants.items()]}
defs["Geometry"] = obj({"family":text,"sequence":array(ref("Pitch")),"chords":array(ref("Pitch")),
    "motif":array(ref("Pitch")),"edges":array(array(nonnegative,minItems=2,maxItems=2)),"meter":array(nonnegative),
    "tonic":ref("Pitch"),"energy":number},("family","sequence","chords","motif","edges","meter","tonic","energy"))
defs["Challenge"] = obj({"id":text,"actor":{"const":"external-agent"},"track":{"const":"structured"},
  "puzzle":ref("Puzzle"),"score":ref("Score"),"geometry":ref("Geometry")},("id","actor","track","puzzle","score","geometry"))
schema = {"$schema":"https://json-schema.org/draft/2020-12/schema","title":"Pythagoras local agent contracts","$defs":defs}
def content(schema): return {"application/json":{"schema":schema}}
def api_ref(name): return {"$ref":"./schemas.json#/$defs/"+name}
def route(summary,result=None,payload=None,status=200,free=False):
    responses = {str(status):{"description":"Success","content":content(api_ref(result) if result else {"type":"object"})},
      "default":{"description":"Error (400, 401, 403, 404, 405, 413, 429 or 503)","content":content(api_ref("Error"))}}
    op = {"summary":summary,"responses":responses}
    if payload: op["requestBody"]={"required":True,"content":content(api_ref(payload))}
    if free: op["security"]=[]
    return op
paths = {
  "/capabilities":{"get":route("Discover source profiles, modes and execution limits",free=True)},
  "/openapi.json":{"get":route("Read this contract",free=True)},
  "/schemas.json":{"get":route("Read JSON Schema definitions",free=True)},
  "/ai-agents.json":{"get":route("Read local machine-readable discovery",free=True)},
  "/sessions":{"post":route("Create an archive-backed session","Progress","Settings",201)},
  "/restore":{"post":route("Replay answers to restore a checkpoint","Progress","Checkpoint",201)},
  "/sessions/{session}":{"get":route("Read progress","Progress"),"delete":route("Cancel session")},
  "/sessions/{session}/next":{"get":route("Issue or retrieve the current public challenge","Challenge")},
  "/sessions/{session}/submit":{"post":route("Grade one submission","Grade","Submission")},
  "/sessions/{session}/checkpoint":{"get":route("Export replayable checkpoint","Checkpoint")},
  "/sessions/{session}/results":{"get":route("Export attempts","Results")}}
for path,item in paths.items():
    if "{session}" in path:
        item["parameters"]=[{"name":"session","in":"path","required":True,"schema":{"type":"string","pattern":"^[a-f0-9]{32}$"}}]
api={"openapi":"3.1.0","info":{"title":"SEISMORADIO PYTHAGORAS ∞ Agent Interface","version":"0.1.0"},
     "servers":[{"url":"http://127.0.0.1:8765"}],"security":[{"localToken":[]}],
     "components":{"securitySchemes":{"localToken":{"type":"http","scheme":"bearer"}}},"paths":paths}
for filename,data in [("schemas.json",schema),("openapi.json",api)]:
    (root/"agent"/filename).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
