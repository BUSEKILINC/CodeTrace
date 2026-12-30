import {modules,lessonList,info,defaultTree,defaultSort,traversalOrders,traversalCode,parseTraversal,parseValues,traceTraversal,traceConcept,traceBST,traceHeap,traceSort,traceFactorial,compareSort} from "./engine.js";
import {buildRunnableC} from "./c-export.js";
import {createLab} from "./lab.js";
import {createStudy} from "./learning.js";
const $=id=>document.getElementById(id);
const safeStorage={get(key){try{return localStorage.getItem(key)}catch{return null}},set(key,val){try{localStorage.setItem(key,val)}catch{}}};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const nodeName=i=>i<26?String.fromCharCode(65+i):"N"+i;
const treeLesson=["terminology","types","height","arraytree","linked"];
const traversal=["inorder","preorder","postorder","examples","traversalcode"];
const bst=["bstcreate","bstinsert","bstsearch","bstcode"];
const sort=["bubble","bubblecode","insertion","insertioncode","selection","selectioncode","merge","heapsort","radix","quick"];
const defaultBST=[50,20,70,10,30,60,80];
const examples={T1:[50,20,70,10,30],T2:[8,3,12,1,6,10,14,null,null,4,7]};
const quiz={
 terminology:["Leaf ne demektir?",["Çocuğu olmayan düğüm","Her zaman root","İki çocuklu düğüm"],0,"Leaf'in left ve right bağlantıları NULL'dır."],
 types:["Complete binary tree'de son seviye nasıl dolar?",["Sağdan sola","Soldan sağa","Rastgele"],1,"Son seviye soldan sağa kesintisiz doldurulur."],
 height:["Root level 0 ise level 3'te en çok kaç düğüm olabilir?",["6","7","8"],2,"2³ = 8 düğüm."],
 arraytree:["0 tabanlı dizide i = 2 ise sol çocuk indeksi?",["3","5","6"],1,"2i + 1 = 5."],
 linked:["left pointer ne saklar?",["Sol düğümün adresi","Sol düğümün data değeri","Her zaman 0"],0,"Pointer bir Node adresidir; çocuk yoksa NULL."],
 inorder:["Sol alt ağaç bitince hangi satır çalışır?",["Sağ çağrı","printf","Fonksiyon en baştan başlar"],1,"Inorder sırası sol, yazdır, sağ."],
 preorder:["Hangi düğüm önce yazdırılır?",["Mevcut root","En soldaki leaf","En sağdaki leaf"],0,"Preorder'da printf önce gelir."],
 postorder:["Mevcut root ne zaman yazdırılır?",["İlk satırda","Sol çağrı biter bitmez","İki alt çağrı da bitince"],2,"Postorder sırası sol, sağ, yazdır."],
 examples:["NULL'dan dönünce fonksiyon nerede devam eder?",["En baştan","Çağıran fonksiyonun kaldığı yerde","Her zaman root'ta"],1,"Return, yalnızca mevcut çağrıyı tamamlar."],
 traversalcode:["root parametresi her çağrıda aynı mıdır?",["Evet","Hayır, her çağrının kendi parametresi var"],1,"Her çağrı ayrı bir çalışma bağlamına sahiptir."],
 bstcreate:["BST'de root 50'ye 20 eklerken nereye gidilir?",["Sola","Sağa","Hiçbir yere"],0,"20 < 50 olduğu için sola geçilir."],
 bstinsert:["Uygun NULL bağlantıya ulaşınca ne olur?",["Root silinir","Yeni düğüm oraya bağlanır","Her şey baştan sıralanır"],1,"Yeni pointer uygun çocuğun adresini tutar."],
 bstsearch:["Arama sırasında hedef mevcut düğümden büyükse?",["Sol","Sağ","Return NULL"],1,"BST kuralına göre sağ alt ağaç aranır."],
 bstcode:["Neden root = insert(root, x) yazılır?",["Yeni kökü saklamak için","Printf çalışması için","Adresleri sıfırlamak için"],0,"Boş ağaçta insert yeni kökün adresini döndürür."],
 heap:["Max heap'in root'u hangi değerdir?",["En küçük","En büyük","Ortalama"],1,"Max heap'te her ebeveyn çocuklarından büyük/eşittir."],
 bubble:["Bubble Sort hangi elemanları karşılaştırır?",["Komşu","Sadece ilk ve son","Rastgele"],0,"İç döngü a[j] ile a[j+1] değerlerini karşılaştırır."],
 bubblecode:["j < n-i-1 neden kullanılır?",["Son i eleman yerinde","Root NULL","Dizi ters çevrilir"],0,"Sağdaki sıralı bölge yeniden taranmaz."],
 insertion:["key neden geçici değişkende saklanır?",["Sıralı bölgeyi silmek için","Kaydırırken değer kaybolmasın diye","Adres bulmak için"],1,"Kaydırma işlemleri key'in eski hücresini değiştirebilir."],
 insertioncode:["j < 0 olduğunda ne yapılır?",["a[j] okunur","Key başa yerleşebilir","Döngü sonsuza gider"],1,"Koşul erişimden önce sınırı kontrol eder."],
 selection:["Her geçişte hangi eleman bulunur?",["Rastgele","Minimum","Ortalama"],1,"Kalan bölgedeki en küçük değer seçilir."],
 selectioncode:["min değişkeni neyi tutar?",["Minimum değerin indeksi","Dizinin uzunluğu","Her zaman 0"],0,"Takas için değerin konumu gerekir."],
 recursion:["Recursive fonksiyonun base case'i neden gerekir?",["Sonsuz çağrıyı önlemek için","printf'i renklendirmek için","Diziyi sıralamak için"],0,"Durma koşulu recursive çağrı zincirini sona erdirir."],
 merge:["İki sıralı parça hangi işlemle birleşir?",["Pivot","Merge","Heapify"],1,"İki parça küçük elemanlar sırayla seçilerek birleştirilir."],
 heapsort:["Max heap kökünden alınan eleman nereye gider?",["Sıralanmamış bölgenin sonuna","Sola","NULL'a"],0,"En büyük eleman sona taşınır."],
 radix:["Bu Radix sürümünde önce hangi basamak işlenir?",["En büyük","Birler","Rastgele"],1,"LSD radix birler basamağından başlar."],
 quick:["Pivotun görevi nedir?",["Veriyi silmek","Diziyi iki bölgeye ayırmak","Minimumu bulmak"],1,"Pivot etrafında küçük/eşit ve büyük elemanlar ayrılır."],
 complexity:["O(n²) ile O(n log n) hangisi büyük n'de genelde daha hızlı büyür?",["O(n²)","O(n log n)","Her zaman eşit"],0,"n² asimptotik olarak n log n'den daha hızlı büyür."]
};
let completed=new Set();try{completed=new Set(JSON.parse(safeStorage.get("codetrace-completed")||"[]").filter(x=>lessonList.some(l=>l.id===x)))}catch{}
const hashLesson=()=>location.hash.slice(1);
let lesson=lessonList.find(x=>x.id===hashLesson())||lessonList.find(x=>x.id===safeStorage.get("codetrace-lesson"))||lessonList.find(x=>x.id==="inorder");
let expanded=new Set([lesson.mi]);
let trace={frames:[],code:[]},step=0,timer=null,customTraversal=null;
let quizSelected=null, lastExport=null, searchQuery="";
function save(){safeStorage.set("codetrace-completed",JSON.stringify([...completed]));safeStorage.set("codetrace-lesson",lesson.id)}
function renderNav(){
 const query=searchQuery.toLocaleLowerCase("en");
 const filtered=modules.map((m,mi)=>({m,mi,items:m.lessons.filter(([id,title])=>!query||title.toLocaleLowerCase("en").includes(query)||m.title.toLocaleLowerCase("en").includes(query)||id.includes(query))})).filter(x=>x.items.length);
 $("navigation").innerHTML=filtered.map(({m,mi,items})=>{
  const open=query||expanded.has(mi);
  return `<div class="module"><button class="module-toggle" data-module="${mi}" aria-expanded="${!!open}"><span class="mod-num">${String(mi+1).padStart(2,"0")}</span><span class="module-title">${esc(m.title)}</span><span class="chev">${open?"⌄":"›"}</span></button><div ${open?"":"hidden"}>${items.map(([id,title])=>`<button class="lesson-btn ${id===lesson.id?"active":""} ${completed.has(id)?"done":""}" data-lesson="${id}" ${id===lesson.id?'aria-current="page"':""}><span class="lesson-dot"></span><span>${esc(title)}</span></button>`).join("")}</div></div>`;
 }).join("")||'<p class="search-empty">Eşleşen ders bulunamadı.</p>';
 const percent=Math.round(completed.size/lessonList.length*100);
 $("progressFill").style.width=percent+"%";$("progressPercent").textContent=percent+"%";$("progressTop").textContent=`${completed.size} / ${lessonList.length} ders`;
 $("completeBtn").textContent=completed.has(lesson.id)?"✓ Tamamlandı":"✓ Dersi tamamla";$("completeBtn").classList.toggle("completed",completed.has(lesson.id));
}
function setupInputs(){
 const id=lesson.id, tree=treeLesson.includes(id)||traversal.includes(id);
 $("valuesInput").hidden=id==="types";$("valuesLabel").hidden=id==="types";$("randomBtn").hidden=id==="types"||id==="recursion";
 $("valuesLabel").textContent=id==="recursion"?"n":id==="types"?"":"Değerler";
 $("valuesInput").value=id==="recursion"?"5":id==="examples"?examples.T1.join(", "):tree?defaultTree.map(x=>x===null?"NULL":x).join(", "):bst.includes(id)?defaultBST.join(", "):defaultSort.join(", ");
 $("valuesInput").placeholder=tree?"50, 20, 70, NULL":"42, 17, 65, 8";
 $("targetInput").hidden=!(id==="bstinsert"||id==="bstsearch");
 $("targetInput").value=id==="bstsearch"?"30":"25";
 $("modeSelect").hidden=true;$("modeSelect").innerHTML="";
 function mode(options){$("modeSelect").hidden=false;$("modeSelect").innerHTML=options.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}
 if(id==="heap")mode([["max","Max heap"],["min","Min heap"]]);
 if(id==="recursion")mode([["recursive","Recursion"],["iterative","Iteration"]]);
 if(id==="examples")mode([["T1-inorder","T1 · Inorder"],["T1-preorder","T1 · Preorder"],["T1-postorder","T1 · Postorder"],["T2-inorder","T2 · Inorder"],["T2-preorder","T2 · Preorder"],["T2-postorder","T2 · Postorder"]]);
 $("editCodeBtn").hidden=!traversal.includes(id);
}
function selectLesson(id){
 const next=lessonList.find(x=>x.id===id);if(!next)return;
 study.close();lab.close();stop();lesson=next;expanded.add(lesson.mi);customTraversal=null;quizSelected=null;searchQuery="";$("lessonSearch").value="";
 try{history.replaceState(null,"","#"+id)}catch{}
 document.title=lesson.title+" · CodeTrace";
 $("breadcrumb").innerHTML=`Module ${String(lesson.mi+1).padStart(2,"0")} · ${esc(lesson.module)} &nbsp;/&nbsp; <strong>Lesson ${String(lesson.li+1).padStart(2,"0")}</strong>`;
 $("lessonTitle").textContent=lesson.title;$("lessonSubtitle").textContent=info[id][0];$("lessonSummary").textContent=info[id][1];$("lessonRule").textContent=info[id][2];
 setupInputs();renderNav();generate();renderQuiz();const idx=lessonList.indexOf(lesson);
 $("prevLesson").disabled=idx===0;$("nextLesson").disabled=idx===lessonList.length-1;$("lessonNumber").textContent=`Ders ${idx+1} / ${lessonList.length}`;
 $("lessonExerciseBtn").hidden=!study.findForLesson(id);save();$("sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"instant"});
}
function generate(){
 stop();$("errorBox").hidden=true;
 const id=lesson.id,mode=$("modeSelect").value;let exportConfig=null;
 try{
  if(id==="types")trace=traceConcept(id,defaultTree);
  else if(treeLesson.includes(id)){trace=traceConcept(id,parseValues($("valuesInput").value,{tree:true}));}
  else if(traversal.includes(id)){
   const values=parseValues($("valuesInput").value,{tree:true});
   const order=traversalOrders[id]||traversalOrders[mode.split("-")[1]]||traversalOrders.inorder;
   const actual=customTraversal||{order,name:order===traversalOrders.preorder?"preorder":order===traversalOrders.postorder?"postorder":"inorder",param:"root"};
   trace=traceTraversal(values,actual.order,actual.name,actual.param);
   exportConfig={kind:"traversal",values,...actual};
   if(customTraversal){
    const orderLabel=actual.order.map(op=>({L:"Sol",P:"Düğüm",R:"Sağ"})[op]).join(" → ");
    $("lessonSubtitle").textContent="Özel traversal: "+orderLabel;
    $("lessonSummary").textContent="Kod denemesi etkin. Animasyon, yazdığın üç işlem satırının sırasını takip ediyor.";
    $("lessonRule").textContent="Orijinal ders örneğine dönmek için sol menüden dersi yeniden seç.";
   }else{$("lessonSubtitle").textContent=info[id][0];$("lessonSummary").textContent=info[id][1];$("lessonRule").textContent=info[id][2];}
  }else if(bst.includes(id)){const vals=parseValues($("valuesInput").value,{max:12});const target=parseValues($("targetInput").value,{max:1})[0];const bstMode=id==="bstinsert"?"insert":id==="bstsearch"?"search":"create";trace=traceBST(vals,bstMode,target);exportConfig={kind:"bst",values:vals,mode:bstMode,target};}
  else if(id==="heap"){const values=parseValues($("valuesInput").value);trace=traceHeap(values,mode);exportConfig={kind:"heap",values,mode};}
  else if(sort.includes(id)){const algo=id.replace("code","");const values=parseValues($("valuesInput").value,{nonnegative:algo==="radix"});trace=traceSort(values,algo);exportConfig={kind:"sort",values,algorithm:algo};}
  else if(id==="recursion"){const [n]=parseValues($("valuesInput").value,{max:1,nonnegative:true});if(n>10)throw Error("Factorial için 0–10 arasında bir sayı gir.");trace=traceFactorial(n,mode);exportConfig={kind:"recursion",values:[n],mode};}
  else if(id==="complexity"){const vals=parseValues($("valuesInput").value);const results=compareSort(vals);trace={code:["// Same input, different algorithms","// O(n²): Bubble, Insertion, Selection","// O(n log n): Merge, Heap","// Average O(n log n): Quick","// O(d(n+b)): Radix"],frames:[{kind:"compare",line:-1,description:"Her algoritma aynı dizinin ayrı bir kopyasını sıraladı. Karşılaştırma ve ana dizi yazma sayılarını incele.",event:"Karşılaştırma",values:vals,results,stack:[],output:results[0]?.output||[],active:[],done:[]}]};}
  lastExport=exportConfig;$("downloadCBtn").hidden=!lastExport;$("openLessonLabBtn").hidden=!lastExport;step=0;renderCode();setupEvents();renderFrame();return true;
 }catch(e){$("errorBox").textContent=e.message;$("errorBox").hidden=false;return false;}
}
function highlight(line){
 const re=/(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(struct|int|void|if|else|return|for|while|break|NULL|sizeof|continue)\b|\b(\d+)\b|\b([A-Za-z_]\w*)(?=\()/g;
 let out="",last=0;for(const m of line.matchAll(re)){out+=esc(line.slice(last,m.index));const role=m[1]?"comment":m[2]?"str":m[3]?"kw":m[4]?"num":"fn";out+=`<span class="${role}">${esc(m[0])}</span>`;last=m.index+m[0].length;}return out+esc(line.slice(last));
}
function renderCode(){
 $("codeLines").innerHTML=trace.code.map((line,i)=>`<div class="code-row" data-line="${i}"><span class="ln">${i+1}</span><span>${highlight(line)||" "}</span></div>`).join("");
}
function renderFrame(){
 const f=trace.frames[step];if(!f)return;
 const current=$("codeLines").querySelector(".active");if(current)current.classList.remove("active");const line=$("codeLines").querySelector(`[data-line="${f.line}"]`);if(line){line.classList.add("active");const sc=$("codeLines");const y=line.offsetTop-sc.offsetTop;if(y<sc.scrollTop||y+line.offsetHeight>sc.scrollTop+sc.clientHeight)sc.scrollTop=Math.max(0,y-sc.clientHeight/2);}
 $("lineStatus").textContent=f.line>=0?`Satır ${f.line+1}`:"Hazır";$("visualBadge").textContent="● "+(f.event||"Hazır");
 $("stepLabel").textContent=`Adım ${step+1}`;$("stepTotal").textContent=`${step+1} / ${trace.frames.length}`;
 $("scrubber").max=Math.max(0,trace.frames.length-1);$("scrubber").value=step;$("scrubber").disabled=trace.frames.length<2;
 $("prevBtn").disabled=step===0;$("nextBtn").disabled=step===trace.frames.length-1;$("nextStepBtn").disabled=$("nextBtn").disabled;$("playBtn").disabled=trace.frames.length<2;
 $("explainTitle").textContent=f.event||"Adım";$("eventBadge").textContent=f.line>=0?`LINE ${f.line+1}`:"";$("explainText").textContent=f.description;
 $("contextBox").textContent=f.nullAt?"NULL bir düğüm değildir. Bu çağrı yalnızca durma koşulunu çalıştırır.":f.target!==undefined?`Hedef değer: ${f.target}`:f.key!==undefined?`Key = ${f.key}; key geçici değişkende korunur.`:f.range?`İşlenen indeks aralığı: ${f.range.join(" – ")}`:"";
 renderVisual(f);renderStack(f);renderOutput(f);renderMemory(f);updateEventSelection();
 if(step===trace.frames.length-1&&timer)stop();
}
function renderVisual(f){
 const stage=$("visualStage");stage.classList.remove("has-scroll");
 if(f.kind==="tree"||f.kind==="heap"){
  if(!f.nodes?.length){stage.innerHTML='<div class="empty-stage"><strong>root = NULL</strong><p>Henüz düğüm oluşturulmadı.</p></div>';}
  else{
   const byId=new Map(f.nodes.map(n=>[n.id,n])),root=f.nodes.find(n=>n.parent===null)||f.nodes[0],positions=new Map(),seq=[];
   function layout(id,depth){if(id===null||!byId.has(id))return;const n=byId.get(id);layout(n.left,depth+1);seq.push({id,depth});layout(n.right,depth+1);}
   layout(root.id,0);
   const w=Math.max(440,seq.length*48+40),h=Math.max(215,Math.max(...seq.map(x=>x.depth))*72+112);
   seq.forEach((n,i)=>positions.set(n.id,{x:40+(w-80)*(seq.length===1?.5:i/(seq.length-1)),y:34+n.depth*72}));
   const active=new Set(f.active),done=new Set(f.done),waiting=new Set(f.stack?.map(s=>s.id));
   let edges="",nodes="";
   for(const n of f.nodes){
    const p=positions.get(n.id);if(!p)continue;
    for(const id of [n.left,n.right])if(id!==null&&positions.has(id)){const q=positions.get(id);edges+=`<line class="edge ${active.has(id)&&active.has(n.id)?"edge-hot":""}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`;}
    const cls=active.has(n.id)?"active":done.has(n.id)?"done":waiting.has(n.id)?"waiting":"";
    nodes+=`<g><circle class="node-circle ${cls}" cx="${p.x}" cy="${p.y}" r="22"/><text class="node-text" x="${p.x}" y="${p.y+1}">${esc(n.value)}</text>${f.showArray||f.kind==="heap"?`<text class="node-note" x="${p.x}" y="${p.y+36}">[${n.id}]</text>`:""}</g>`;
   }
   if(f.nullAt&&positions.has(f.nullAt.from)){const p=positions.get(f.nullAt.from),y=p.y+53,x=p.x+(f.nullAt.side==="L"?-23:23);edges+=`<line class="null-edge" x1="${p.x}" y1="${p.y}" x2="${x}" y2="${y}"/><rect class="null-box" x="${x-20}" y="${y-11}" width="40" height="22" rx="4"/><text class="null-label" x="${x}" y="${y}">NULL</text>`;}
   stage.innerHTML=`<svg role="img" aria-label="Binary tree" viewBox="0 0 ${w} ${h}" style="min-width:${Math.min(w,580)}px;max-height:${Math.max(245,h)}px">${edges}${nodes}</svg>`;
   const detached=f.nodes.filter(n=>!positions.has(n.id));if(detached.length)stage.innerHTML+=`<div class="extra-visual">Yeni Node: ${detached.map(n=>n.value).join(", ")} · bağlantı bekleniyor</div>`;
   if(f.showArray||f.kind==="heap"){const vals=f.values||[];stage.innerHTML+=`<div class="array-view">${vals.map((v,i)=>`<div class="array-cell"><span class="cell-value ${active.has(i)?"hot":""}">${v==null?"∅":esc(v)}</span><span class="cell-index">${i}</span></div>`).join("")}</div>`;}
   if(f.memory){const m=f.memory;stage.innerHTML+=`<div class="extra-visual">data: ${m.value} &nbsp; | &nbsp; left: ${m.left===null?"NULL":"&"+nodeName(m.left)} &nbsp; | &nbsp; right: ${m.right===null?"NULL":"&"+nodeName(m.right)}</div>`;}
  }
  $("legend").innerHTML='<span><i></i>Düğüm</span><span><i class="current"></i>Aktif</span><span><i class="waiting"></i>Bekliyor</span><span><i class="finished"></i>Tamamlanan</span>';
 }else if(f.kind==="sort"){
  const a=f.values,max=Math.max(1,...a.map(Math.abs)),active=new Set(f.active),done=new Set(f.done);
  stage.innerHTML=`<div class="bars">${a.map((v,i)=>`<div class="bar-group"><div class="bar-value">${v}</div><div class="bar ${active.has(i)?"hot":done.has(i)?"done":""}" style="height:${Math.max(13,Math.abs(v)/max*155)}px"></div><div class="bar-index">${i}</div></div>`).join("")}</div>`;
  if(f.buckets)stage.innerHTML+=`<div class="buckets" aria-label="Basamak kovaları">${f.buckets.map((v,i)=>`<div class="bucket"><b>${i}</b>${v.join(",")||"–"}</div>`).join("")}</div>`;
  if(f.temp)stage.innerHTML+=`<div class="extra-visual">tmp = [${f.temp.join(", ")}]</div>`;
  if(f.key!==undefined)stage.innerHTML+=`<div class="extra-visual">key = ${f.key}</div>`;
  $("legend").innerHTML='<span><i></i>Eleman</span><span><i class="current"></i>İşlenen</span><span><i class="finished"></i>Kesin konum</span>';
 }else if(f.kind==="recursion"){
  stage.innerHTML=`<div class="recursion-viz">${f.stack.length?f.stack.map(s=>`<span>${esc(s.label)}</span>`).join('<b>→</b>'):f.variables?`<span>i = ${f.variables.i}</span><span>result = ${f.variables.result}</span>`:`<span>${f.output?.length?"Sonuç = "+f.output.at(-1):"factorial(n)"}</span>`}</div>`;
  $("legend").innerHTML='<span><i class="current"></i>Aktif hesaplama</span>';
 }else{
  const complexity={bubble:"O(n²)",insertion:"O(n²)",selection:"O(n²)",merge:"O(n log n)",heapsort:"O(n log n)",radix:"O(d(n+b))",quick:"O(n log n) avg."};
  stage.classList.add("has-scroll");stage.innerHTML=`<table class="compare-table"><caption>Girdi: [${f.values.join(", ")}]</caption><thead><tr><th>Algoritma</th><th>Karşılaştırma</th><th>Yazma</th><th>Ortalama</th></tr></thead><tbody>${f.results.map(r=>`<tr><td>${r.id}</td><td>${r.comparisons}</td><td>${r.writes}</td><td>${complexity[r.id]}</td></tr>`).join("")}</tbody></table>`;
  $("legend").innerHTML='<span>Radix karşılaştırma temelli değildir. Sayaçlar ana dizideki yazmaları gösterir.</span>';
 }
}
function renderStack(f){
 const stack=f.stack||[];$("stackCount").textContent=stack.length?stack.length+" çağrı":f.metrics?"State":"0";
 if(stack.length){
  $("stackContent").innerHTML=[...stack].reverse().map((s,j)=>{
   const isTraversal=Object.hasOwn(s,"id"),parent=f.nodes?.find(n=>n.id===s.id);
   const label=isTraversal?`${esc(customTraversal?.param||"root")} → ${esc(s.label)}`:esc(s.label);
   const ops=customTraversal?.order||traversalOrders[lesson.id]||traversalOrders[$("modeSelect").value.split("-")[1]]||traversalOrders.inorder;
   const op=s.at>=5&&s.at<=7?ops[s.at-5]:null;
   return `<div class="frame ${j===0?"active":""}"><div class="frame-top"><strong>${label}</strong><span class="frame-state">${j===0?"Aktif":"Bekliyor"}</span></div>${isTraversal&&s.id!==null?`<div class="tasks">${ops.map(k=>`<span class="task ${s.done?.includes(k)?"done":op===k?"current":""}">${s.done?.includes(k)?"✓ ":""}${{L:"Sol",P:"Yazdır",R:"Sağ"}[k]}</span>`).join("")}</div><div class="frame-line">Satır ${s.at+1} · Node ${parent?.value??""}</div>`:s.at!==undefined?`<div class="frame-line">Satır ${s.at+1}</div>`:""}</div>`;
  }).join("");
 }else if(f.metrics){$("stackContent").innerHTML=`<div class="frame"><div class="frame-top"><strong>Aktif indeksler</strong><span>${f.active?.join(", ")||"–"}</span></div></div><div class="frame"><div class="frame-top"><strong>Kesin konumlar</strong><span>${f.done?.length||0}</span></div></div>`;}
 else if(f.memory){$("stackContent").innerHTML=`<div class="frame active">Node ${nodeName(f.memory.id)} · data = ${f.memory.value}</div><div class="frame">left → ${f.memory.left==null?"NULL":"&"+nodeName(f.memory.left)}</div><div class="frame">right → ${f.memory.right==null?"NULL":"&"+nodeName(f.memory.right)}</div>`;}
 else if(f.variables){$("stackContent").innerHTML=Object.entries(f.variables).map(([k,v])=>`<div class="frame">${esc(k)} = ${v}</div>`).join("");}
 else $("stackContent").innerHTML='<div class="state-empty">Bekleyen recursive çağrı yok.</div>';
}
function renderOutput(f){
 $("outputContent").textContent=f.output?.length?f.output.join(" "):"—";
 $("metricsContent").innerHTML=f.metrics?`<div class="metric"><strong>${f.metrics.comparisons}</strong><span>Karşılaştırma</span></div><div class="metric"><strong>${f.metrics.writes}</strong><span>Dizi yazma</span></div>`:"";
}
const address=id=>id==null?"NULL":"0x"+(4096+id*32).toString(16).toUpperCase();
function renderMemory(f){
 const panel=$("memoryPanel"),body=$("memoryBody");
 panel.hidden=f.kind!=="tree";if(panel.hidden)return;
 const top=f.stack?.at(-1),hasPointer=top&&Object.hasOwn(top,"id"),isNull=hasPointer&&top.id===null;
 const node=isNull?null:f.nodes?.find(n=>n.id===(hasPointer?top.id:(f.memory?.id??f.active?.[0]??f.nodes?.[0]?.id)));
 if(isNull){body.innerHTML='<div class="mem-current">root pointer <span class="mem-address">NULL</span></div><div class="memory-null">NULL · Dereference yapılamaz</div><p class="mem-note">Bu çağrı durma koşulunu kontrol eder ve çağıran fonksiyona döner.</p>';return;}
 if(!node){body.innerHTML='<div class="memory-null">root = NULL</div><p class="mem-note">Henüz aktif bir Node yok.</p>';return;}
 const find=id=>f.nodes.find(n=>n.id===id)?.value;
 body.innerHTML=`<div class="mem-current"><span><b>Node ${nodeName(node.id)}</b> · ${hasPointer?esc(customTraversal?.param||"root")+" pointer":"seçili düğüm"}</span><span class="mem-address">${address(node.id)}</span></div>
 <div class="mem-fields"><div class="mem-field"><span>data · int</span><strong>${node.value}</strong><small>Değer</small></div>
 ${["left","right"].map(side=>`<div class="mem-field pointer"><span>${side} · Node*</span><strong>${address(node[side])}</strong><small>${node[side]==null?"Çocuk yok":"→ data "+(find(node[side])??"?")}</small></div>`).join("")}</div>
 <p class="mem-note">Adresler öğrenme amaçlıdır; gerçek C işleminin RAM adreslerini göstermez.</p>`;
}
function setupEvents(){
 const types=[...new Set(trace.frames.map(f=>f.event||"Adım"))];
 $("eventFilter").innerHTML='<option value="">Tüm adımlar</option>'+types.map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join("");
 renderEventList();
}
function renderEventList(){
 const filter=$("eventFilter").value;
 $("eventList").innerHTML=trace.frames.map((f,i)=>[f,i]).filter(([f])=>!filter||(f.event||"Adım")===filter).map(([f,i])=>`<button class="event-row ${step===i?"selected":""}" type="button" data-step="${i}" ${step===i?'aria-current="step"':""} title="${esc(f.description)}"><span class="event-index">${i+1}</span><span class="event-name">${esc(f.event||"Adım")}</span><span class="event-desc">${esc(f.description)}</span></button>`).join("");
 updateEventSelection();
}
function updateEventSelection(){
 const old=$("eventList").querySelector(".selected");if(old){old.classList.remove("selected");old.removeAttribute("aria-current");}
 const el=$("eventList").querySelector(`[data-step="${step}"]`);if(el){el.classList.add("selected");el.setAttribute("aria-current","step");const list=$("eventList");const r=el.getBoundingClientRect(),p=list.getBoundingClientRect();if(r.bottom>p.bottom)list.scrollTop+=r.bottom-p.bottom+6;else if(r.top<p.top)list.scrollTop-=p.top-r.top+6;}
}
function move(n){step=Math.min(Math.max(n,0),trace.frames.length-1);renderFrame()}
function stop(){if(timer){clearInterval(timer);timer=null;}$("playBtn").textContent="▶";$("playBtn").setAttribute("aria-label","Oynat");}
function play(){if(timer){stop();return;}if(trace.frames.length<2)return;if(step>=trace.frames.length-1)move(0);$("playBtn").textContent="Ⅱ";$("playBtn").setAttribute("aria-label","Duraklat");timer=setInterval(()=>{if(step>=trace.frames.length-1){stop();return;}move(step+1)},Number($("speedSelect").value));}
function renderQuiz(){
 const q=quiz[lesson.id];$("quizQuestion").textContent=q[0];$("quizChoices").innerHTML=q[1].map((x,i)=>`<button type="button" class="quiz-choice" data-answer="${i}">${esc(x)}</button>`).join("");$("quizResult").hidden=true;
}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").classList.remove("show"),2400);}
$("lessonSearch").addEventListener("input",e=>{searchQuery=e.target.value.trim();renderNav()});
$("eventFilter").addEventListener("change",renderEventList);
$("eventList").addEventListener("click",e=>{const b=e.target.closest("[data-step]");if(b){stop();move(Number(b.dataset.step))}});
$("shareBtn").onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split("#")[0]+"#"+lesson.id);toast("Ders bağlantısı kopyalandı.")}catch{toast("Adres çubuğundaki ders bağlantısını kopyalayabilirsin.")}};
$("downloadCBtn").onclick=()=>{if(!lastExport)return;try{const content=buildRunnableC(lastExport);const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=lesson.id+"-example.c";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Tam C örneği hazır.")}catch(e){toast(e.message)}};
window.addEventListener("hashchange",()=>{const id=hashLesson();if(id==="lab"){study.close();stop();lab.open();}else if(id==="practice"||id==="progress"){openStudy(id);}else if(id&&lessonList.some(x=>x.id===id))selectLesson(id)});
$("navigation").addEventListener("click",e=>{const m=e.target.closest("[data-module]"),l=e.target.closest("[data-lesson]");if(m){const n=Number(m.dataset.module);expanded.has(n)?expanded.delete(n):expanded.add(n);renderNav()}if(l)selectLesson(l.dataset.lesson)});
$("inputForm").addEventListener("submit",e=>{e.preventDefault();generate()});
$("modeSelect").addEventListener("change",()=>{if(lesson.id==="examples"){$("valuesInput").value=examples[$("modeSelect").value.split("-")[0]].map(v=>v===null?"NULL":v).join(", ");customTraversal=null;}generate()});
$("randomBtn").addEventListener("click",()=>{const vals=Array.from({length:treeLesson.includes(lesson.id)||traversal.includes(lesson.id)?7:8},()=>Math.floor(Math.random()*80)+5);$("valuesInput").value=vals.join(", ");generate()});
$("prevBtn").onclick=()=>{stop();move(step-1)};$("nextBtn").onclick=$("nextStepBtn").onclick=()=>{stop();move(step+1)};$("resetBtn").onclick=()=>{stop();move(0)};$("playBtn").onclick=play;
$("scrubber").addEventListener("input",e=>{stop();move(Number(e.target.value))});
$("speedSelect").addEventListener("change",()=>{if(timer){stop();play()}});
$("completeBtn").onclick=()=>{if(completed.has(lesson.id)){completed.delete(lesson.id);toast("Ders tekrar açık olarak işaretlendi.");}else{completed.add(lesson.id);toast("Ders tamamlandı!");}save();renderNav()};
$("prevLesson").onclick=()=>{const i=lessonList.indexOf(lesson);if(i>0){selectLesson(lessonList[i-1].id);window.scrollTo({top:0,behavior:"smooth"})}};
$("nextLesson").onclick=()=>{const i=lessonList.indexOf(lesson);if(i<lessonList.length-1){selectLesson(lessonList[i+1].id);window.scrollTo({top:0,behavior:"smooth"})}};
$("quizChoices").addEventListener("click",e=>{const b=e.target.closest("[data-answer]");if(!b)return;const q=quiz[lesson.id],v=Number(b.dataset.answer);if(quizSelected!==v)study.recordQuiz(lesson.id,v===q[2]);quizSelected=v;for(const el of $("quizChoices").children)el.classList.remove("correct","wrong");b.classList.add(v===q[2]?"correct":"wrong");$("quizResult").textContent=v===q[2]?"Doğru! "+q[3]:"Tekrar düşün. Animasyonda ilgili adımı izle."; $("quizResult").hidden=false;});
$("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText(trace.code.join("\n"));toast("Kod kopyalandı.")}catch{toast("Panoya erişilemedi. Kodu seçerek kopyalayabilirsin.")}};
$("editCodeBtn").onclick=()=>{stop();$("codeEditor").value=trace.code.join("\n");$("editorError").hidden=true;$("codeDialog").showModal()};
$("resetCode").onclick=()=>{$("codeEditor").value=traversalCode(traversalOrders[lesson.id]||traversalOrders.inorder,lesson.id==="preorder"||lesson.id==="postorder"?lesson.id:"inorder").join("\n");$("editorError").hidden=true};
$("applyCode").onclick=()=>{try{const parsed=parseTraversal($("codeEditor").value),old=customTraversal;customTraversal=parsed;if(!generate()){customTraversal=old;throw Error($("errorBox").textContent)}$("codeDialog").close();toast("Traversal şablonu simüle edildi.")}catch(e){$("editorError").textContent=e.message;$("editorError").hidden=false}};
$("helpBtn").onclick=()=>$("helpDialog").showModal();$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.addEventListener("keydown",e=>{if(!$("labView").hidden||!$("studyView").hidden||["INPUT","TEXTAREA","SELECT","BUTTON"].includes(document.activeElement?.tagName)||$("codeDialog").open||$("helpDialog").open)return;if(e.key==="ArrowRight"){e.preventDefault();stop();move(step+1)}else if(e.key==="ArrowLeft"){e.preventDefault();stop();move(step-1)}else if(e.code==="Space"){e.preventDefault();play()}});
const initialMode=hashLesson();
const lab=createLab(()=>selectLesson(lesson.id));
const study=createStudy({goLesson:id=>selectLesson(id||lesson.id),openLab:code=>{study.close();stop();lab.open(code)},completedCount:()=>completed.size});
function openStudy(mode="practice",id=null){lab.close();stop();study.open(mode,id)}
$("practiceOpenBtn").onclick=()=>openStudy("practice");$("analyticsOpenBtn").onclick=()=>openStudy("progress");$("lessonExerciseBtn").onclick=()=>openStudy("practice",study.findForLesson(lesson.id));
$("labOpenBtn").onclick=()=>{study.close();stop();lab.open()};
$("openLessonLabBtn").onclick=()=>{if(lastExport){try{study.close();stop();lab.open(buildRunnableC(lastExport))}catch(e){toast(e.message)}}};
selectLesson(lesson.id);if(initialMode==="lab")lab.open();else if(initialMode==="practice"||initialMode==="progress")openStudy(initialMode);
