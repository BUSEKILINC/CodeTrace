"""Loopback-only static site + optional isolated native C bridge."""
import json, shutil, subprocess, threading, uuid
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parent.parent
HOST,PORT="127.0.0.1",8765
ORIGIN=f"http://{HOST}:{PORT}"
IMAGE="codetrace-native:1.3"
LOCK=threading.BoundedSemaphore(1)
PUBLIC={"/","/index.html","/style.css","/app.js","/engine.js","/c-export.js","/c-interpreter.js","/lab.js","/lab-worker.js","/learning.js","/exercises.js","/diagnostics.js","/study-worker.js","/native-ui.js"}
def check_image():
    if not shutil.which("docker"): return False,"Docker bulunamadı."
    try:
        r=subprocess.run(["docker","image","inspect",IMAGE],capture_output=True,timeout=3)
        return r.returncode==0,"GCC/GDB container hazır." if r.returncode==0 else "Docker çalışmalı ve codetrace-native:1.3 image oluşturulmalı."
    except (OSError,subprocess.TimeoutExpired): return False,"Docker bağlantısı kullanılamıyor."
def docker_command(name):
    return ["docker","run","--rm","--name",name,"--pull=never","--network=none","--read-only","--cap-drop=ALL","--security-opt=no-new-privileges","--pids-limit=32","--memory=256m","--cpus=1","--user=65534:65534","--tmpfs=/tmp:rw,nosuid,nodev,size=32m,mode=1777","--log-driver=none","-i",IMAGE]
def valid_payload(data):
    return isinstance(data,dict) and isinstance(data.get("source"),str) and 0<len(data["source"])<=24000 and isinstance(data.get("stdin",""),str) and len(data.get("stdin",""))<=12000 and data.get("mode","run") in ("run","debug")
def execute_isolated(payload):
    name="codetrace-"+uuid.uuid4().hex[:16]; proc=None
    try:
        proc=subprocess.Popen(docker_command(name),stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        chunks=[]; overflow=threading.Event()
        def collect():
            total=0
            while True:
                chunk=proc.stdout.read(8192)
                if not chunk: break
                total+=len(chunk)
                if total>1500000:
                    overflow.set();proc.kill();break
                chunks.append(chunk)
        def send():
            try: proc.stdin.write(json.dumps(payload).encode("utf8"));proc.stdin.close()
            except (BrokenPipeError,OSError): pass
        reader=threading.Thread(target=collect,daemon=True);writer=threading.Thread(target=send,daemon=True)
        reader.start();writer.start()
        try: proc.wait(timeout=20)
        except subprocess.TimeoutExpired:
            proc.kill();proc.wait(timeout=3)
            return {"ok":False,"error":"Container süre sınırı aşıldı."}
        finally: reader.join(timeout=3);writer.join(timeout=1)
        if overflow.is_set(): return {"ok":False,"error":"Native yanıt boyutu aşıldı."}
        raw=b"".join(chunks)
        if proc.returncode!=0: return {"ok":False,"error":"Docker çalıştırma: "+raw.decode("utf8","replace")[:600]}
        value=json.loads(raw.decode("utf8"))
        if not isinstance(value,dict): raise ValueError("Invalid response")
        return value
    except (OSError,ValueError,subprocess.TimeoutExpired) as e: return {"ok":False,"error":"Native bağlantı: "+str(e)[:400]}
    finally:
        try: subprocess.run(["docker","rm","-f",name],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=3)
        except (OSError,subprocess.TimeoutExpired): pass
class Handler(SimpleHTTPRequestHandler):
    timeout=5
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def valid_host(self): return self.headers.get("Host")==f"{HOST}:{PORT}"
    def respond(self,status,payload):
        data=json.dumps(payload,ensure_ascii=False).encode("utf8")
        self.send_response(status);self.send_header("Content-Type","application/json; charset=utf-8");self.send_header("Content-Length",str(len(data)));self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.end_headers();self.wfile.write(data)
    def do_GET(self):
        if not self.valid_host(): return self.respond(403,{"error":"Invalid host."})
        path=urlsplit(self.path).path
        if path=="/api/native/status":
            ok,msg=check_image();return self.respond(200,{"ready":ok,"message":msg})
        if path not in PUBLIC: return self.respond(404,{"error":"Not found."})
        return super().do_GET()
    def do_POST(self):
        if not self.valid_host() or self.headers.get("Origin")!=ORIGIN or self.headers.get("X-CodeTrace-Request")!="1": return self.respond(403,{"error":"Only the local origin may execute."})
        if self.path!="/api/native/execute": return self.respond(404,{"error":"Not found."})
        if self.headers.get_content_type()!="application/json": return self.respond(415,{"error":"JSON required."})
        try:
            size=int(self.headers.get("Content-Length","0"))
            if not 0<size<=160000: return self.respond(413,{"error":"Request too large."})
            payload=json.loads(self.rfile.read(size).decode("utf8"))
            if not valid_payload(payload): return self.respond(400,{"error":"Invalid source, input or mode."})
        except (ValueError,UnicodeError): return self.respond(400,{"error":"Invalid JSON."})
        if not LOCK.acquire(blocking=False): return self.respond(429,{"error":"One native job at a time."})
        try:
            ok,msg=check_image();return self.respond(200,execute_isolated(payload) if ok else {"ok":False,"error":msg})
        finally: LOCK.release()
    def do_HEAD(self):
        if not self.valid_host() or urlsplit(self.path).path not in PUBLIC:return self.respond(403,{"error":"Invalid request."})
        return super().do_HEAD()
if __name__=="__main__":
    print("CodeTrace Native · "+ORIGIN+" (loopback only)")
    ThreadingHTTPServer((HOST,PORT),Handler).serve_forever()
