import {runC} from "./c-interpreter.js";
import {buildRunnableC} from "./c-export.js";
import {explainDiagnostic} from "./diagnostics.js";
import {createNativePanel} from "./native-ui.js";
export function createLab(onClose){
 const el=id=>document.getElementById(id),view=el("labView"),source=el("labSource");
 const clean=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const tree=[50,20,70,10,30],nums=[5,2,9,1,3];
 const manual=`#include <stdio.h>

struct Node {
    int data;
    struct Node *left;
    struct Node *right;
};

void inorder(struct Node *root) {
    if (root == NULL)
        return;

    inorder(root->left);
    printf("%d ", root->data);
    inorder(root->right);
}

int main() {
    struct Node A, B, C, D, E;
    A.data = 50; B.data = 20; C.data = 70;
    D.data = 10; E.data = 30;

    A.left = &B; A.right = &C;
    B.left = &D; B.right = &E;
    C.left = NULL; C.right = NULL;
    D.left = NULL; D.right = NULL;
    E.left = NULL; E.right = NULL;

    inorder(&A);
    return 0;
}`;
 const samples=[["Klasik Inorder (A, B, C, D, E)",()=>manual],
 ["Preorder",()=>buildRunnableC({kind:"traversal",values:tree,order:["P","L","R"],name:"preorder"})],
 ["Postorder",()=>buildRunnableC({kind:"traversal",values:tree,order:["L","R","P"],name:"postorder"})],
 ["BST — Insert",()=>buildRunnableC({kind:"bst",mode:"insert",values:tree,target:40})],
 ["BST — Search",()=>buildRunnableC({kind:"bst",mode:"search",values:tree,target:30})],
 ...["min","max"].map(mode=>[mode+" heap",()=>buildRunnableC({kind:"heap",mode,values:nums})]),
 ...["bubble","insertion","selection","merge","quick","heapsort","radix"].map(algorithm=>[algorithm==="heapsort"?"Heap Sort":algorithm[0].toUpperCase()+algorithm.slice(1)+" Sort",()=>buildRunnableC({kind:"sort",algorithm,values:nums})]),
 ["Recursion — Factorial",()=>buildRunnableC({kind:"recursion",values:[5]})],
 ["Pointer — Adres ve değer",()=> "#include <stdio.h>\nint main() {\n    int x = 10;\n    int *p = &x;\n    *p = 40;\n    printf(\"%d\\n\", x);\n    return 0;\n}"],
 ["scanf — Klavye girdisi",()=> "#include <stdio.h>\nint main() {\n    int n;\n    scanf(\"%d\", &n);\n    printf(\"%d\\n\", n * n);\n    return 0;\n}"]];
 let result=null,cursor=0,timer=null,worker=null,job=0,waiting=false,codeSnapshot="",visible=true,dirty=false,initialized=false;
 const setStatus=(x,style="")=>{el("labStatus").textContent=x;el("labStatus").className="lab-status "+style;};
 const saved=()=>{try{return localStorage.getItem("codetrace-lab-source")}catch{return null}};
 const save=()=>{try{localStorage.setItem("codetrace-lab-source",source.value)}catch{}};
 samples.forEach(([name],i)=>{const opt=document.createElement("option");opt.value=i;opt.textContent=name;el("labDemo").append(opt)});
 function pause(){if(timer)clearInterval(timer);timer=null;el("labPlay").textContent="▶ Oynat";}
 function cancel(){job++;waiting=false;if(worker){worker.terminate();worker=null;}el("labRun").disabled=false;el("labCancel").hidden=true;pause();}
 function reset(){pause();result=null;cursor=0;dirty=false;el("labError").hidden=true;el("labDiagnostic").hidden=true;el("labAnswerFeedback").textContent="";render();}
 function loadSample(){cancel();source.value=samples[+el("labDemo").value||0][1]();el("labInput").value=el("labDemo").value==String(samples.length-1)?"7":"";save();reset();setStatus("Örnek hazır — Çalıştır'a bas.");}
 function open(code){pause();view.hidden=false;el("lessonView").hidden=true;el("sidebar").classList.remove("open");document.title="C Code Lab · CodeTrace";try{history.replaceState(null,"","#lab")}catch{};if(!initialized){source.value=saved()||manual;initialized=true;}if(code){cancel();source.value=code;save();reset();setStatus("Dersin tam C örneği hazır.");}else if(!result)setStatus("C kodunu yaz veya bir örnek seç.");render();window.scrollTo({top:0,behavior:"instant"});}
 function close(){cancel();view.hidden=true;el("lessonView").hidden=false;}
 function finish(r,id){if(id!==job)return;waiting=false;result=r;cursor=r.error?Math.max(0,r.frames.length-1):0;el("labRun").disabled=false;el("labCancel").hidden=true;if(worker){worker.terminate();worker=null;}if(r.error){el("labError").hidden=false;el("labError").textContent=r.error.phase+" · Satır "+r.error.line+": "+r.error.message;const d=explainDiagnostic(r.error,codeSnapshot);el("labDiagnostic").hidden=false;el("labDiagnostic").innerHTML="<b>"+clean(d.title)+"</b><p>"+clean(d.why)+"</p><p><strong>Kontrol et:</strong> "+clean(d.next)+"</p>"+(d.example?"<pre>"+clean(d.example)+"</pre>":"");setStatus("Yürütme durdu", "bad");}else setStatus(r.frames.length+" adım · exit "+r.exitCode+" · "+r.operations+" işlem", "good");render();}
 function run(){
  cancel();reset();codeSnapshot=source.value;dirty=false;save();visible=!el("labExam").checked;waiting=true;const id=++job;el("labCancel").hidden=false;el("labRun").disabled=true;setStatus("Kod ayrıştırılıyor ve yürütülüyor…");const input=el("labInput").value;
  const fallback=()=>setTimeout(()=>{if(id===job)finish(runC(codeSnapshot,input),id)},20);
  if(typeof Worker==="function"&&location.protocol!=="file:"&&!document.documentElement.dataset.standalone){try{worker=new Worker(new URL("./lab-worker.js",import.meta.url),{type:"module"});worker.onmessage=e=>finish(e.data,id);worker.onerror=()=>{if(id!==job)return;worker?.terminate();worker=null;fallback()};worker.postMessage({source:codeSnapshot,input});}catch{fallback()}}else fallback();
 }
 const normal=x=>x.trim().replace(/\s+/g," ");
 function showVariable(v){const type=clean(v.type),name=clean(v.name),addr=clean(v.address);let val=clean(v.value);if(v.array)val='<div class="lab-array">'+v.array.map((x,i)=>'<span><small>'+i+'</small><b>'+clean(x)+'</b></span>').join("")+(v.truncated?"…":"")+'</div>';else if(v.fields)val=Object.entries(v.fields).map(([k,f])=>'<span class="lab-field">'+clean(k)+' <b>'+clean(f.value)+'</b></span>').join("");else if(v.pointer)val='<span class="lab-pointer">'+val+(v.dangling?" ⚠ yaşam süresi bitti":v.target&&result?.frames[cursor]?.memory.find(m=>m.id===v.target)?(" → "+clean(result.frames[cursor].memory.find(m=>m.id===v.target).name)+" ("+clean(result.frames[cursor].memory.find(m=>m.id===v.target).fields?.data?.value??"struct")+")"):"")+'</span>';return '<div class="lab-var"><div><small>'+type+'</small> <b>'+name+'</b><span class="lab-address">'+addr+'</span></div><div>'+val+'</div></div>';}
 function showMemory(f){
  const rows=f.memory||[],active=new Set(f.stack.at(-1)?.variables.filter(v=>v.pointer).map(v=>v.target)||[]);
  if(!rows.length)return '<p class="muted">Bu adımda yaşayan struct düğümü yok. Array ve pointer değerleri Call Stack alanında görünür.</p>';
  const byId=new Map(rows.map(v=>[v.id,v])),used=new Set(),parts=[];
  const links=(v)=>Object.entries(v.fields||{}).filter(([k,x])=>x.target&&byId.has(x.target)).map(([k,x])=>[k,x.target]);
  const referenced=new Set(rows.flatMap(v=>links(v).map(x=>x[1])));
  function branch(id,level=0){const v=byId.get(id);if(!v||used.has(id)||level>6)return "";used.add(id);const label=v.fields?.data?.value??Object.values(v.fields||{}).find(x=>!x.target)?.value??"struct";const children=links(v);return '<li><div class="lab-node '+(active.has(id)?"active":"")+'"><b>'+clean(label)+'</b><small>'+clean(v.name)+' · '+clean(v.address)+'</small></div>'+(children.length?'<ul>'+children.map(([k,n])=>'<li><span class="lab-edge">'+clean(k)+'</span><ul>'+branch(n,level+1)+'</ul></li>').join("")+'</ul>':"")+'</li>';}
  for(const r of rows.filter(v=>!referenced.has(v.id)))parts.push(branch(r.id));for(const r of rows)if(!used.has(r.id))parts.push(branch(r.id));return '<div class="lab-tree"><ul>'+parts.join("")+'</ul></div><details><summary>Struct alanları ve pointer adresleri</summary>'+rows.map(showVariable).join("")+'</details>';
 }
 function render(){
  const f=result?.frames[cursor],total=result?.frames.length||0;
  el("labTimeline").max=Math.max(0,total-1);el("labTimeline").value=cursor;el("labStep").textContent=total?(cursor+1)+" / "+total:"0 / 0";
  for(const id of ["labBack","labNext","labReset","labPlay","labTimeline"])el(id).disabled=!total;
  el("labBack").disabled=!total||cursor===0;el("labNext").disabled=!total||cursor===total-1;
  el("labEvent").textContent=f?.event||"Hazır";el("labExplain").textContent=(!visible&&f?.event==="printf"?"printf çalıştı. Çıktı sınav modu için gizli.":f?.description)||"Kodu çalıştırınca her adımın nedeni burada anlatılacak.";
  const lines=(result?codeSnapshot:source.value).split("\n");const line=result?.error&&cursor===Math.max(0,total-1)?result.error.line-1:(f?.line??-1);
  el("labTraceCode").innerHTML=lines.map((l,i)=>'<div class="lab-line '+(i===line?"current":"")+'"><span>'+(i+1)+'</span><code>'+clean(l||" ")+'</code></div>').join("");
  if(line>=0){const box=el("labTraceCode"),selected=box.children[line];if(selected&&(selected.offsetTop<box.scrollTop||selected.offsetTop+selected.offsetHeight>box.scrollTop+box.clientHeight))box.scrollTop=Math.max(0,selected.offsetTop-box.clientHeight/2);}
  el("labStack").innerHTML=f&&f.stack.length?[...f.stack].reverse().map((v,i)=>'<section class="lab-frame '+(!i?"active":"")+'"><div class="lab-frame-head"><b>'+clean(v.name)+'()</b><small>'+(!i?"Aktif çağrı":"Bekliyor · satır "+(f.stack[f.stack.length-i]?.callLine??"—"))+'</small></div>'+(v.variables.length?v.variables.map(showVariable).join(""):'<p class="muted">Yerel değişken yok.</p>')+'</section>').join(""):'<p class="muted">Call Stack boş.</p>';
  if(f?.globals.length)el("labStack").innerHTML+='<section class="lab-frame"><div class="lab-frame-head"><b>Global</b></div>'+f.globals.map(showVariable).join("")+'</section>';
  el("labMemory").innerHTML=f?showMemory(f):'<p class="muted">Programı çalıştırmadan önce burada veri yok.</p>';
  el("labOutput").textContent=!visible&&result?"Çıktı sınav modu için gizlendi.":f?.output||(result&&!total?result.output:"")||"—";
  el("labCheck").disabled=!result||!!result.error||dirty;el("labExamBox").hidden=!el("labExam").checked;
 }
 function move(n){cursor=Math.max(0,Math.min(n,(result?.frames.length||1)-1));render();}
 el("labRun").onclick=run;el("labCancel").onclick=()=>{cancel();setStatus("İptal edildi.");};
 el("labClose").onclick=()=>{close();onClose()};el("labLoad").onclick=loadSample;
 el("labBack").onclick=()=>{pause();move(cursor-1)};el("labNext").onclick=()=>{pause();move(cursor+1)};
 el("labReset").onclick=()=>{pause();move(0)};el("labTimeline").oninput=e=>{pause();move(+e.target.value)};
 el("labPlay").onclick=()=>{if(timer){pause();return;}if(!result?.frames.length)return;if(cursor===result.frames.length-1)move(0);el("labPlay").textContent="Ⅱ Duraklat";timer=setInterval(()=>{if(cursor>=result.frames.length-1){pause();return;}move(cursor+1)},+el("labSpeed").value);};
 el("labExam").onchange=()=>{visible=!el("labExam").checked;el("labAnswerFeedback").textContent="";render();};
 el("labCheck").onclick=()=>{if(!result||result.error||dirty)return;visible=true;const correct=normal(el("labGuess").value)===normal(result.output);el("labAnswerFeedback").textContent=correct?"Doğru! Çıktıyı doğru tahmin ettin.":"Beklenen çıktı: "+(result.output||"(boş)");move(result.frames.length-1);};
 source.oninput=()=>{save();if(waiting)cancel();if(result){dirty=true;pause();setStatus("Kod değişti — güncel animasyon için yeniden çalıştır.", "warn");el("labCheck").disabled=true;}};
 el("labInput").oninput=()=>{if(waiting)cancel();if(result){dirty=true;el("labCheck").disabled=true;setStatus("Girdi değişti — yeniden çalıştır.", "warn");}};
 el("labDownload").onclick=()=>{const u=URL.createObjectURL(new Blob([source.value],{type:"text/plain"}));const a=document.createElement("a");a.href=u;a.download="codetrace-example.c";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 createNativePanel();
 return {open,close};
}
