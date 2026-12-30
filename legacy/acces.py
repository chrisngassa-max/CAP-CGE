from pathlib import Path
from reportlab.graphics.barcode import qrencoder
import os,json,secrets,hashlib,subprocess,urllib.request as http,webbrowser,time,sys
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer as HTTPServer
base='https://cap-cge-prive.ebergement-prive.workers.dev'
here=Path(__file__).parent.resolve()
key=subprocess.check_output(['node','-e',"process.stdout.write(require('./key.cjs').get())"],cwd=here,creationflags=subprocess.CREATE_NO_WINDOW).decode()
code=secrets.token_urlsafe(32)
data=json.dumps(dict(token=key,hash=hashlib.sha256(code.encode()).hexdigest())).encode()
client=http.build_opener()
client.addheaders=[('User-Agent','CAP-CGE-Association/1.0'),('Accept','application/json')]
http.install_opener(client)
try:r=http.urlopen(http.Request(base+'/invite',data=data,headers={'Content-Type':'application/json','Origin':base}),timeout=20)
except http.HTTPError as e:
 print('Accès',e.code,e.headers.get('Content-Type'),e.read(48)[:48]);sys.exit(1)
assert r.status==200
del data,key
url=base+'/#join='+code
q=qrencoder.QRCode(8,qrencoder.QRErrorCorrectLevel.M)
q.addData(url);q.make()
path=''.join(f'M{x+4} {y+4}h1v1h-1z' for y,row in enumerate(q.modules) for x,b in enumerate(row) if b)
expires=time.time()+1800
if '--check' in sys.argv:
 import urllib.error
 def join():return http.urlopen(http.Request(base+'/join',data=json.dumps(dict(token=code)).encode(),headers={'Content-Type':'application/json','Origin':base}),timeout=20)
 response=join()
 assert response.status==200
 try:join()
 except urllib.error.HTTPError as e:assert e.code==403
 else:raise AssertionError('Invitation réutilisée')
 cookie=response.headers['Set-Cookie'].split(';')[0]
 http.urlopen(http.Request(base+'/logout',data=b'{}',headers={'Content-Type':'application/json','Origin':base,'Cookie':cookie}),timeout=20)
 print('Association unique OK')
 exit()
class QR(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path!='/' or self.headers.get('Host')!='127.0.0.1:'+str(self.server.server_port) or self.headers.get('Sec-Fetch-Site') not in ('none','same-origin',None):return self.send_error(403)
  page=f"""<!doctype html><html lang="fr"><meta charset=utf-8><title>CAP CGE · Accès privé</title>
  <style>body{{margin:0;background:#eff5f5;color:#142d46;font:17px/1.45 system-ui;text-align:center}}main{{max-width:570px;background:white;margin:4vh auto;padding:24px;border-radius:20px}}h1{{margin:10px}}b,a{{color:#00634f}}svg{{width:min(420px,95%,52vh)}}p{{margin:10px}}</style>
  <main><b>CAP CGE　/　ESPACE PRIVÉ</b><h1>Scanne avec ton téléphone</h1>
  <svg viewBox="0 0 57 57" shape-rendering="crispEdges"><path d="{path}"/></svg>
  <p>Code personnel à usage unique, valable jusqu’à <b>{time.strftime('%H h %M',time.localtime(expires))}</b>.</p>
  <p>Une fois connecté, ajoute le site à tes favoris. Tu peux ensuite éteindre le PC.</p>
  <p><a rel="noreferrer" href="{url}">Utiliser ce code sur ce PC</a> (à la place du téléphone)</p></main></html>""".encode()
  self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8')
  self.send_header('Cache-Control','no-store');self.send_header('X-Frame-Options','DENY')
  self.send_header('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'")
  self.end_headers();self.wfile.write(page)
try:server=HTTPServer(('127.0.0.1',18994),QR)
except OSError:server=HTTPServer(('127.0.0.1',0),QR)
with server:
 server.timeout=3
 webbrowser.open('http://127.0.0.1:'+str(server.server_port)+'/')
 while time.time()<expires:server.handle_request()
