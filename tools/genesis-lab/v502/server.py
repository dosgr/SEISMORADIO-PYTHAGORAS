import signal
signal.signal(signal.SIGTERM,lambda *a:exit())
import http.server,ssl,threading,functools,http.client,subprocess
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.split('?')[0]=='/widgets/embed.php':
   c=http.client.HTTPConnection('127.0.0.1',9459);c.request('GET',self.path);r=c.getresponse()
   self.send_response(r.status)
   for k,v in r.getheaders():
    if k.lower() in ('content-security-policy','content-type','cache-control','permissions-policy','referrer-policy'):self.send_header(k,v)
   self.end_headers();self.wfile.write(r.read());c.close()
  elif '.php' in self.path:self.send_error(404)
  else:super().do_GET()
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except (BrokenPipeError,ConnectionResetError,ssl.SSLError):pass
class S(http.server.ThreadingHTTPServer):request_queue_size=128
ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);ctx.load_cert_chain('cert','key')
with subprocess.Popen(['php','-n','-S','127.0.0.1:9459','-t','app']) as p:
 try:
  for port,folder in [(9460,'app'),(9461,'host')]:
   server=S(('127.0.0.1',port),functools.partial(Handler,directory=folder));server.socket=ctx.wrap_socket(server.socket,server_side=True)
   threading.Thread(target=server.serve_forever,daemon=True).start()
  p.wait()
 finally:p.terminate()
