import {challenges,gradeExercise} from "./exercises.js";
import {explainDiagnostic} from "./diagnostics.js";
import {modules,lessonList} from "./engine.js";
const LEARN_KEY="codetrace-study-v1";
export function updateRecord(state,key,score,assisted=false){
 const old=state[key]||{},s=Math.max(0,Math.min(1,Number(score)||0));
 return {...state,[key]:{attempts:(old.attempts||0)+1,first:old.attempts?old.first:s,last:s,best:Math.max(old.best||0,s),independentBest:Math.max(old.independentBest||0,assisted?0:s),assisted:!!assisted,at:new Date().toISOString()}};
}
export function summarizeLearning(state){
 return modules.map((m,i)=>{
  const quizKeys=lessonList.filter(l=>l.mi===i).map(l=>"q:"+l.id),taskKeys=challenges.filter(c=>c.module===i).map(c=>"c:"+c.id),keys=[...quizKeys,...taskKeys],records=keys.map(k=>state[k]).filter(r=>r&&r.attempts>0);
  const avg=field=>records.length?Math.round(records.reduce((s,x)=>s+Number(x[field]||0),0)/records.length*100):null;
  return {module:i,name:m.title,total:keys.length,attempted:records.length,attempts:records.reduce((s,r)=>s+r.attempts,0),recent:avg("last"),first:avg("first"),independent:avg("independentBest"),solved:taskKeys.filter(k=>state[k]?.independentBest===1).length,exercises:taskKeys.length};
 });
}
export function recommendedChallenge(state,moduleIndex=null){
 const bank=challenges.filter(c=>moduleIndex===null||c.module===moduleIndex);
 return [...bank].sort((a,b)=>{
  const rank=c=>{const r=state["c:"+c.id];return r?.attempts?(r.independentBest===1?3:r.last<.7?0:1):2;};
  return rank(a)-rank(b);
 }).find(c=>state["c:"+c.id]?.independentBest!==1)||bank[0];
}
export function createStudy({goLesson,openLab,completedCount}){
 const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const view=$("studyView");let state={},current=challenges[0],attemptAssisted=false,hintIndex=0,job=0,worker=null,busy=false;
 try{const raw=JSON.parse(localStorage.getItem(LEARN_KEY)||"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))for(const [k,v] of Object.entries(raw)){if(/^[qc]:[\w-]+$/.test(k)&&v&&Number.isInteger(v.attempts)&&v.attempts>0&&["first","last","best","independentBest"].every(f=>Number.isFinite(v[f])&&v[f]>=0&&v[f]<=1))state[k]=v;}}catch{}
 const persist=()=>{try{localStorage.setItem(LEARN_KEY,JSON.stringify(state));$("studyStorage").textContent="İlerleme bu tarayıcıda saklanıyor.";}catch{$("studyStorage").textContent="Yerel kayıt kullanılamıyor; ilerleme yalnızca bu oturumda.";}};
 function record(key,score,assisted=false){state=updateRecord(state,key,score,assisted);persist();}
 function refreshBank(){const filter=$("studyFilter").value;const rows=challenges.filter(c=>filter==="all"||c.module===+filter);$("studyBank").innerHTML=rows.map(c=>{const r=state["c:"+c.id];return '<button class="study-task '+(c.id===current.id?"selected":"")+'" data-challenge="'+esc(c.id)+'"><span><b>'+esc(c.title)+'</b><small>'+esc(c.level)+' · '+c.tests.length+' test</small></span><span class="study-task-status">'+(r?.independentBest===1?"✓":r?.attempts?Math.round(r.last*100)+"%":"→")+'</span></button>'}).join("");}
 function cancel(){job++;if(worker){worker.terminate();worker=null;}busy=false;$("studyRun").disabled=false;}
 function choose(id){const c=challenges.find(x=>x.id===id);if(!c)return;cancel();current=c;hintIndex=0;attemptAssisted=false;$("studyChallengeTitle").textContent=c.title;$("studyGoal").textContent=c.goal;$("studySignature").textContent=c.signature;$("studyLevel").textContent=c.level;$("studyCode").value=c.starter;$("studyHintText").textContent="";$("studyResult").textContent="Henüz test çalıştırılmadı.";$("studyCases").innerHTML="";$("studySolution").hidden=true;$("studySolutionCode").textContent="";$("studyRunStatus").textContent="";$("studyRun").disabled=false;refreshBank();}
 function showMode(mode){
  const practice=mode!=="progress";$("studyPractice").hidden=!practice;$("studyProgress").hidden=practice;$("studyPracticeTab").classList.toggle("selected",practice);$("studyProgressTab").classList.toggle("selected",!practice);
  $("studyPracticeTab").setAttribute("aria-selected",String(practice));$("studyProgressTab").setAttribute("aria-selected",String(!practice));
  $("studyTitle").textContent=practice?"Kod Atölyesi":"Öğrenme Analizi";$("studySubtitle").textContent=practice?"Kod tamamla, sıfırdan yaz ve farklı girdilerle çözümünü doğrula.":"Derslerden ve kod testlerinden gelen kendi çalışma verilerin.";
  try{history.replaceState(null,"",practice?"#practice":"#progress")}catch{}
  if(!practice)renderProgress();else refreshBank();
 }
 function open(mode="practice",id=null){view.hidden=false;$("lessonView").hidden=true;$("labView").hidden=true;$("sidebar").classList.remove("open");document.title="CodeTrace · Öğrenme";if(id){const next=challenges.find(c=>c.id===id);if(next&&$("studyFilter").value!=="all"&&Number($("studyFilter").value)!==next.module)$("studyFilter").value="all";choose(id);}showMode(mode);window.scrollTo({top:0,behavior:"instant"});}
 function close(){cancel();view.hidden=true;}
 function report(r,id){
  if(id!==job)return;cancel();
  if(r.error){$("studyRunStatus").textContent=r.error;return;}
  const score=r.total?r.passed/r.total:0;record("c:"+current.id,score,attemptAssisted);
  $("studyResult").textContent=r.passed+" / "+r.total+" test başarılı"+(score===1?(attemptAssisted?" · İpucu/çözüm ile tamamlandı":" · Bağımsız çözüm tamamlandı"):" · Tekrar dene");
  $("studyRunStatus").textContent=score===1?"Başarılı":"Düzeltme gerekli";
  $("studyCases").innerHTML=r.cases.map((c,i)=>{
   const d=c.error?explainDiagnostic(c.error,$("studyCode").value):null;
   return '<div class="study-case '+(c.ok?"pass":"fail")+'"><div class="study-case-title"><b>'+(c.ok?"✓":"×")+' Test '+(i+1)+' · '+esc(c.label)+'</b><span>'+(c.ok?"Başarılı":"Başarısız")+'</span></div>'+
    (c.ok?"":'<div class="study-case-values"><div><small>Beklenen</small><pre>'+esc(c.expected||"(boş)")+'</pre></div><div><small>Senin çıktın</small><pre>'+esc(c.actual||"(boş)")+'</pre></div></div>')+
    (d?'<div class="study-diagnostic"><b>'+esc(d.title)+(d.line?" · Satır "+d.line:"")+'</b><p>'+esc(d.why)+'</p><p><strong>Kontrol et:</strong> '+esc(d.next)+'</p><small>'+esc(d.raw)+'</small></div>':!c.ok?'<p class="muted">Çıktı beklenenle eşleşmedi veya program sıfırdan farklı bir kodla sonlandı. Koşulu ve dönüş değerini incele.</p>':"")+'</div>';
  }).join("");refreshBank();
 }
 function run(){cancel();busy=true;$("studyRun").disabled=true;$("studyRunStatus").textContent="Testler çalışıyor…";$("studyCases").innerHTML="";const id=++job,src=$("studyCode").value,c=current;const fallback=()=>setTimeout(()=>{if(id===job)report(gradeExercise(c,src),id)},20);
  if(typeof Worker==="function"&&!document.documentElement.dataset.standalone&&location.protocol!=="file:"){try{worker=new Worker(new URL("./study-worker.js",import.meta.url),{type:"module"});worker.onmessage=e=>report(e.data,id);worker.onerror=()=>{if(id!==job)return;worker?.terminate();worker=null;fallback()};worker.postMessage({id:c.id,source:src});}catch{fallback();}}else fallback();}
 function renderProgress(){
  const sum=summarizeLearning(state),attempted=sum.reduce((s,m)=>s+m.attempted,0),attempts=sum.reduce((s,m)=>s+m.attempts,0),solved=sum.reduce((s,m)=>s+m.solved,0),total=sum.reduce((s,m)=>s+m.total,0);
  $("studyMetrics").innerHTML=[["Tamamlanan ders",completedCount()+"/27"],["Bağımsız çözüm",solved+"/"+challenges.length],["Değerlendirilen konu",attempted+"/"+total],["Toplam deneme",attempts]].map(([label,value])=>'<div class="panel study-kpi"><small>'+label+'</small><strong>'+value+'</strong></div>').join("");
  $("studyModuleRows").innerHTML=sum.map(m=>'<div class="study-module"><div><b>'+esc(m.name)+'</b><small>'+m.attempted+'/'+m.total+' değerlendirme · '+m.solved+'/'+m.exercises+' bağımsız kod</small></div><div class="study-meter"><div style="width:'+Number(m.recent??0)+'%"></div></div><span>'+ (m.recent===null?"Veri yok":m.recent+"%")+'</span><small>'+(m.first===null?"Henüz çalışılmadı":"İlk: "+m.first+"% · Bağımsız en iyi: "+m.independent+"%")+'</small><button class="outline-btn compact" data-review="'+m.module+'">Çalış</button></div>').join("");
  const weak=sum.filter(m=>m.attempted>0&&m.recent<70).sort((a,b)=>a.recent-b.recent),unseen=sum.filter(m=>m.attempted===0);
  const next=weak.length?recommendedChallenge(state,weak[0].module):unseen.length?recommendedChallenge(state,unseen[0].module):recommendedChallenge(state);
  $("studyRecommend").textContent=weak.length?weak[0].name+" modülünde son denemelerin ortalaması "+weak[0].recent+"%. Önce bu modülü tekrar et.":unseen.length?"Henüz değerlendirmediğin modüller var. Bu alıştırmayla başla.":"Mevcut denemeler iyi ilerliyor. Henüz bağımsız tamamlamadığın bir alıştırmayı dene.";
  $("studyRecommendBtn").textContent=next?.title||"Alıştırmalara dön";$("studyRecommendBtn").onclick=()=>{choose(next?.id||challenges[0].id);showMode("practice")};
 }
 $("studyBank").onclick=e=>{const b=e.target.closest("[data-challenge]");if(b)choose(b.dataset.challenge);};
 $("studyFilter").onchange=()=>{const f=$("studyFilter").value;if(f!=="all"&&current.module!==+f)choose(challenges.find(c=>c.module===+f)?.id);refreshBank();};
 $("studyRun").onclick=run;$("studyCode").oninput=()=>{if(busy)cancel();$("studyRunStatus").textContent="Kod değişti; tekrar çalıştır.";$("studyResult").textContent="Sonuç önceki kod sürümüne ait olabilir.";};
 $("studyStarter").onclick=()=>choose(current.id);
 $("studyBlank").onclick=()=>{cancel();$("studyCode").value="";$("studyCases").innerHTML="";$("studyResult").textContent="Kendi fonksiyonunu sıfırdan yaz.";};
 $("studyHint").onclick=()=>{attemptAssisted=true;hintIndex=Math.min(hintIndex+1,current.hints.length);$("studyHintText").textContent=current.hints.slice(0,hintIndex).map((h,i)=>(i+1)+". "+h).join("\n");};
 $("studyReveal").onclick=()=>{attemptAssisted=true;$("studySolution").hidden=false;$("studySolutionCode").textContent=current.solution;};
 $("studyLesson").onclick=()=>goLesson(current.lesson);
 $("studyLab").onclick=()=>openLab('#include <stdio.h>\n#include <stdlib.h>\n'+current.prefix+"\n"+$("studyCode").value+"\n"+current.tests[0].main);
 $("studyPracticeTab").onclick=()=>showMode("practice");$("studyProgressTab").onclick=()=>showMode("progress");
 $("studyModuleRows").onclick=e=>{const b=e.target.closest("[data-review]");if(b){$("studyFilter").value=b.dataset.review;choose(recommendedChallenge(state,+b.dataset.review).id);showMode("practice");}};
 $("studyExport").onclick=()=>{const data={version:1,created:new Date().toISOString(),completedLessons:completedCount(),records:state,summary:summarizeLearning(state)};const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="codetrace-learning-report.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 $("studyClose").onclick=()=>goLesson(null);
 choose(current.id);persist();
 return {open,close,recordQuiz:(id,correct)=>record("q:"+id,correct?1:0),findForLesson:id=>challenges.find(c=>c.lesson===id)?.id};
}
