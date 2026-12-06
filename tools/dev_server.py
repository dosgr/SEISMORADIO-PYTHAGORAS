#!/usr/bin/env python3
"""Local QA server for the static cPanel application."""
import argparse
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
parser=argparse.ArgumentParser()
parser.add_argument("--port",type=int,default=int(os.environ.get("PORT","3000")))
parser.add_argument("--host",default="127.0.0.1")
parser.add_argument("--strictPort",action="store_true")
args=parser.parse_args()
print(f"SEISMORADIO preview on port {args.port}",flush=True)
ThreadingHTTPServer((args.host,args.port),SimpleHTTPRequestHandler).serve_forever()
