import http.server,threading
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class S(http.server.ThreadingHTTPServer):request_queue_size=128
sv=S(('127.0.0.1',0),Handler)
threading.Thread(target=sv.serve_forever,daemon=True).start()
