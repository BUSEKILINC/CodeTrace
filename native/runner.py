"""Container-only GCC/GDB runner; no arbitrary host execution."""
import json, os, resource, subprocess, sys
from pathlib import Path
ROOT=Path("/tmp")
def limited():
    resource.setrlimit(resource.RLIMIT_FSIZE,(131072,131072))
    resource.setrlimit(resource.RLIMIT_CORE,(0,0))
    resource.setrlimit(resource.RLIMIT_CPU,(5,6))
def read_file(name,limit=16384):
    p=ROOT/name
    if not p.is_file(): return ""
    with p.open("rb") as f: b=f.read(limit+1)
    return b[:limit].decode("utf8","replace")+("\n[output truncated]" if len(b)>limit else "")
def call(args,out,err,timeout,stdin=None):
    with (ROOT/out).open("wb") as o,(ROOT/err).open("wb") as e:
        try:
            r=subprocess.run(args,cwd=ROOT,stdin=stdin or subprocess.DEVNULL,stdout=o,stderr=e,timeout=timeout,preexec_fn=limited,check=False)
            return r.returncode,False
        except subprocess.TimeoutExpired: return None,True
def main(payload):
    src=payload.get("source"); text=payload.get("stdin",""); mode=payload.get("mode","run")
    if not isinstance(src,str) or not 0<len(src)<=24000 or not isinstance(text,str) or len(text)>12000 or mode not in ("run","debug"): return {"ok":False,"error":"Invalid source, input or mode."}
    (ROOT/"main.c").write_text(src,encoding="utf8");(ROOT/"input.txt").write_text(text,encoding="utf8")
    version=subprocess.run(["gcc","--version"],stdout=subprocess.PIPE,check=True,text=True).stdout.splitlines()[0]
    rc,t=call(["gcc","-std=c11","-Wall","-Wextra","-fno-diagnostics-color","-g","-O0","main.c","-o","program"],"compile.out","compile.err",8)
    base={"ok":rc==0 and not t,"compiled":rc==0 and not t,"compiler":version,"diagnostics":read_file("compile.err"),"mode":mode,"stdout":"","stderr":"","exitCode":None,"frames":[]}
    if not base["compiled"]: return {**base,"error":"GCC derleme süresi aşıldı." if t else "GCC derleme hatası."}
    if mode=="run":
        with (ROOT/"input.txt").open("rb") as inp: rc,t=call(["/tmp/program"],"program.out","program.err",3,inp)
        return {**base,"ok":rc==0 and not t,"stdout":read_file("program.out"),"stderr":read_file("program.err"),"exitCode":rc,"error":"Program çalışma süresi aşıldı." if t else ("Program sıfırdan farklı kodla sonlandı." if rc!=0 else None)}
    rc,t=call(["gdb","-q","-nx","--batch","-iex","set auto-load off","-iex","set debuginfod enabled off","/tmp/program","-x","/opt/codetrace/gdb_trace.py"],"gdb.out","gdb.err",8)
    trace={}
    if (ROOT/"trace.json").is_file() and (ROOT/"trace.json").stat().st_size<=1000000:
        try: trace=json.loads((ROOT/"trace.json").read_text(encoding="utf8"))
        except (ValueError,OSError): pass
    error="GDB zaman sınırı aşıldı." if t else trace.get("debugError") or (None if rc==0 and trace.get("frames") else "GDB iz oluşturamadı; ptrace desteğini kontrol et.")
    return {**base,"ok":not error and trace.get("exitCode")==0,"stdout":read_file("program.out"),"stderr":read_file("program.err"),"debugLog":read_file("gdb.err",4000),"exitCode":trace.get("exitCode"),"frames":trace.get("frames",[]),"error":error}
if __name__=="__main__":
    if os.getenv("CODETRACE_CONTAINER")!="1": sys.exit("Run only inside the CodeTrace Docker image.")
    try: ans=main(json.loads(sys.stdin.buffer.read(200000).decode("utf8")))
    except Exception as e: ans={"ok":False,"error":"Native runner: "+str(e)[:500]}
    print(json.dumps(ans,ensure_ascii=False,separators=(",",":")))
