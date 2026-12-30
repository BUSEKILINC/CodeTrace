import {explainDiagnostic} from "./diagnostics.js";
export function createNativePanel(){
 const $=id=>document.getElementById(id);
 let result=null,source="",step=0,busy=false,connected=false;
 const allowed=()=>location.protocol==="http:"&&location.hostname==="127.0.0.1"&&location.port==="8765"&&!document.documentElement.dataset.standalone;
 const clean=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 function status(s){ $("nativeStatus").textContent=s; }
 function lock(){ $("nativeRun").disabled=busy||!connected;$("nativeConnect").disabled=busy||!allowed(); }
 async function connect(){
  if(!allowed()){status("Yerel Native C sunucusunda kullanılabilir. Kurulum adımlarına bak.");return;}
  busy=true;lock();status("Docker image kontrol ediliyor…");
  try{const r=await fetch("/api/native/status",{cache:"no-store",signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error("Native sunucu yanıt vermedi.");const d=await r.json();connected=!!d.ready;status(String(d.message));}
  catch(e){connected=false;status("Native bağlantı kurulamadı: "+e.message);}
  finally{busy=false;lock();}
 }
 function render(){
  const frames=Array.isArray(result?.frames)?result.frames:[],f=frames[step];$("nativeFrameCount").textContent=frames.length?(step+1)+" / "+frames.length:"0 / 0";
  $("nativeTimeline").max=Math.max(0,frames.length-1);$("nativeTimeline").value=step;$("nativeTimeline").disabled=!frames.length;$("nativePrev").disabled=!frames.length||step===0;$("nativeNext").disabled=!frames.length||step===frames.length-1;
  $("nativeTrace").hidden=!frames.length;
  $("nativeCode").innerHTML=source.split("\n").map((l,i)=>'<div class="lab-line '+(f?.line===i+1?"current":"")+'"><span>'+(i+1)+'</span><code>'+clean(l||" ")+'</code></div>').join("");
  const box=$("nativeCode"),sel=box.children[(f?.line||0)-1];if(sel)box.scrollTop=Math.max(0,sel.offsetTop-box.clientHeight/2);
  $("nativeStack").innerHTML=f&&Array.isArray(f.stack)?f.stack.map((v,i)=>'<section class="lab-frame '+(!i?"active":"")+'"><div class="lab-frame-head"><b>'+clean(v.name)+'()</b><small>satır '+clean(v.line)+'</small></div>'+ (Array.isArray(v.variables)?v.variables.map(x=>'<div class="lab-var"><div><b>'+clean(x.name)+'</b></div><div>'+clean(x.value)+'</div></div>').join(""):"")+'</section>').join(""):"";
 }
 async function run(){
  if(!connected||busy)return;
  busy=true;lock();result=null;step=0;source=$("labSource").value;render();status("GCC derleniyor ve izole container çalıştırılıyor…");$("nativeResult").hidden=true;
  try{
   const r=await fetch("/api/native/execute",{method:"POST",headers:{"Content-Type":"application/json","X-CodeTrace-Request":"1"},body:JSON.stringify({source,stdin:$("labInput").value,mode:$("nativeMode").value}),signal:AbortSignal.timeout(27000)});
   const d=await r.json();if(!r.ok)throw Error(d.error||"Native istek başarısız.");result=d;
   status(d.error||((d.compiler||"GCC")+" · exit "+(d.exitCode??"—")+(d.mode==="debug"?" · "+(d.frames?.length||0)+" GDB adımı":"")));
   $("nativeResult").hidden=false;$("nativeOutput").textContent=d.stdout||"(boş)";$("nativeCompilerText").textContent=[d.compiler,d.diagnostics,d.stderr,d.debugLog,d.error].filter(Boolean).join("\n\n")||"Derleme ve çalışma mesajı yok.";
   const error=d.error&&d.diagnostics?explainDiagnostic({message:d.diagnostics},source):d.error?explainDiagnostic(d.error,source):null;
   $("nativeDiagnostic").hidden=!error;$("nativeDiagnostic").textContent=error?error.title+" — "+error.why+" "+error.next:"";
   render();
  }catch(e){status("Native bağlantı: "+e.message);}
  finally{busy=false;lock();}
 }
 $("nativeConnect").onclick=connect;$("nativeRun").onclick=run;
 $("nativeTimeline").oninput=e=>{step=+e.target.value;render()};$("nativePrev").onclick=()=>{step=Math.max(0,step-1);render()};$("nativeNext").onclick=()=>{step=Math.min((result?.frames?.length||1)-1,step+1);render()};
 if(allowed())connect();else{status("Bu sürüm tarayıcı yorumlayıcısını kullanıyor. Native C için yerel kurulumu tamamla.");lock();}
}
