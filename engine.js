/* CodeTrace — deterministic, browser-only teaching traces. No C execution. */
export const modules = [
 {title:"Binary Trees", lessons:[
  ["terminology","Binary Tree Terminology"],["types","Binary Tree Types"],["height","Level, Height & Node Calculations"],["arraytree","Array Representation"],["linked","Linked Representation"]]},
 {title:"Tree Traversal", lessons:[
  ["inorder","In-order"],["preorder","Pre-order"],["postorder","Post-order"],["examples","T1 & T2 Practice"],["traversalcode","Traversal C Codes"]]},
 {title:"Binary Search Trees & Heaps", lessons:[
  ["bstcreate","Creating a BST"],["bstinsert","Insertion"],["bstsearch","Searching"],["bstcode","BST C Codes"],["heap","Min Heap & Max Heap"]]},
 {title:"Elementary Sorting", lessons:[
  ["bubble","Bubble Sort"],["bubblecode","Bubble Sort Code"],["insertion","Insertion Sort"],["insertioncode","Insertion Sort Code"],["selection","Selection Sort"],["selectioncode","Selection Sort Code"]]},
 {title:"Efficient Sorting", lessons:[
  ["recursion","Recursion & Iteration"],["merge","Merge Sort"],["heapsort","Heap Sort"],["radix","Radix Sort"],["quick","Quick Sort"],["complexity","Time Complexity & Comparison"]]}
];
export const lessonList=modules.flatMap((m,mi)=>m.lessons.map(([id,title],li)=>({id,title,mi,li,module:m.title})));
export const info = {
 terminology:["Bir ağacın temel parçalarını tanı.","Root en üst düğümdür. Edge iki düğüm arasındaki bağlantıdır. Leaf çocuğu olmayan düğümdür.","Bir düğümün en fazla iki çocuğu olabilir."],
 types:["Ağaç şekillerinin farklarını gör.","Strict/full: her düğümün 0 veya 2 çocuğu vardır. Complete: son seviye hariç tüm seviyeler doludur, son seviye soldan dolar. Perfect: tüm iç düğümler iki çocuklu, yapraklar aynı seviyededir.","Perfect ⇒ complete ve full, tersi her zaman doğru değildir."],
 height:["Seviyeleri ve yüksekliği hesapla.","Bu derste root seviyesi 0, yükseklik kenar sayısıdır; boş ağacın yüksekliği −1. Seviye k en fazla 2ᵏ düğüm içerir.","Perfect ağaçta n = 2^(h+1) − 1."],
 arraytree:["Ağaç ile dizi indekslerinin ilişkisini gör.","0 tabanlı dizide i'nin solu 2i+1, sağı 2i+2; ebeveyni floor((i−1)/2).","Seyrek ağaçlarda boş indeksler yer kaplar."],
 linked:["Pointer bağlantılarını takip et.","Her Node data, left pointer ve right pointer alanlarından oluşur. NULL bir çocuğun bulunmadığını belirtir.","Adresler temsili, gerçek RAM adresi değildir."],
 inorder:["Sol → düğüm → sağ","Önce sol alt ağaç tamamlanır. Sonra printf çalışır; en son sağ alt ağaç dolaşılır.","Geçerli BST üzerinde çıktı küçükten büyüğe sıralanır."],
 preorder:["Düğüm → sol → sağ","printf ilk çalıştığı için ebeveyn, çocuklarından önce yazdırılır.","Ağaç yapısını kopyalama ve serileştirme için yararlıdır."],
 postorder:["Sol → sağ → düğüm","İki alt ağaç tamamlandıktan sonra mevcut düğüm işlenir.","Ağacı güvenle silerken çocuklar ebeveynden önce işlenir."],
 examples:["İki farklı ağaç ile traversal pratiği.","T1 ve T2 arasından seç; sıralamayı tahmin et, sonra animasyonla kontrol et.","Öğretmenin gerçek çizimleri sağlanmadığı için örnek T1/T2 özgün alıştırmalardır."],
 traversalcode:["C kodunu, çağrıları ve geri dönüşleri eşleştir.","Üç işlem satırının sırasını değiştirerek desteklenen traversal kodunu dene.","Tarayıcı C derlemez; yalnızca belirtilen traversal şablonunu doğrulayıp simüle eder."],
 bstcreate:["Değerleri karşılaştırarak BST kur.","Her ekleme root'tan başlar. Küçük değer sola, büyük değer sağa gider. Bu örnekte eşit değer atlanır.","BST'de her düğümün sol alt ağacındaki değerler küçük, sağdakiler büyüktür."],
 bstinsert:["Yeni bir düğümün nereye eklendiğini izle.","NULL bağlantıya ulaşana kadar karşılaştır. Yeni düğümü o bağlantıya ekle.","Ekleme maliyeti O(h); dengesiz ağaçta O(n)."],
 bstsearch:["Aramayı adım adım takip et.","Eşitlikte dur. Hedef küçükse sol, büyükse sağ alt ağaca geç. NULL ise bulunamadı.","Arama maliyeti O(h)."],
 bstcode:["BST'nin C kodu ile davranışını ilişkilendir.","Recursive add fonksiyonu yeni alt ağacın kökünü döndürür; ebeveyn pointer'ı bu sonucu alır.","malloc sonucunu kullanmadan önce kontrol et; root = insert(root, value) yaz."],
 heap:["Min ve max heap özelliğini keşfet.","Heap complete binary tree'dir. Min heap'te ebeveyn ≤ çocuk; max heap'te ebeveyn ≥ çocuk.","Heap bütünüyle sıralı değildir; sadece öncelik kuralını sağlar."],
 bubble:["Komşu elemanları karşılaştır ve takas et.","Her geçişte büyük elemanlar sağa doğru ilerler.","Ortalama/en kötü O(n²); bu erken çıkışlı sürümde en iyi O(n)."],
 bubblecode:["Bubble Sort C döngülerini izle.","İç döngü komşuları karşılaştırır, dış döngü sıralanmamış bölümü küçültür.","Takas üç atama ile yapılabilir."],
 insertion:["Sıralı bölüme yeni eleman ekle.","Key saklanır; büyük elemanlar sağa kaydırılır ve key boşluğa yerleşir.","En iyi O(n), ortalama/en kötü O(n²)."],
 insertioncode:["Key, j ve kaydırmayı C kodu üzerinde gör.","Dizinin sol kısmı her tur sonunda sıralıdır.","j negatif olmadan önce kontrol edilir."],
 selection:["En küçük elemanı bulup yerine koy.","Sıralanmamış alan taranır; minimum bulununca tek takas yapılır.","Her durumda O(n²) karşılaştırma."],
 selectioncode:["Minimum indeksini izleyerek C kodunu öğren.","İç döngü minimum indeksi bulur, dış döngü sonraki konumu sabitler.","Takas sayısı en çok n−1."],
 recursion:["Aynı hesabı recursion ve döngü ile yap.","Factorial: n! = n × (n−1)! ve 0! = 1. Recursive fonksiyonun durma koşulu gereklidir.","Her çağrı farklı n değerini saklar; iterasyon tek döngü kullanır."],
 merge:["Böl, sırala ve birleştir.","Dizi iki parça olarak sıralanır, ardından iki sıralı parça birleştirilir.","Zaman O(n log n), yardımcı dizi O(n)."],
 heapsort:["Heap oluştur, en büyüğü sona taşı.","Max heap'in kökü en büyük değerdir. Kök sona gider; kalan heap tekrar düzenlenir.","Zaman O(n log n), yardımcı alan O(1) (iteratif heapify ile)."],
 radix:["Basamaklara göre kararlı sıralama.","Bu sürüm negatif olmayan tamsayıları birler, onlar, yüzler basamağına göre dağıtır.","Zaman O(d(n+b)); b = 10, d basamak sayısı."],
 quick:["Pivot etrafında böl ve özyinelemeli sırala.","Bu sürüm son elemanı pivot seçer; küçük/eşit değerleri sola taşır.","Ortalama O(n log n), en kötü O(n²)."],
 complexity:["Algoritmaları aynı girdi üzerinde karşılaştır.","Karşılaştırma ve yazma adedi bu eğitim izlerindeki somut işlemlerdir, duvar saati ölçümü değildir.","Big-O büyüme eğilimini anlatır; tek bir girdiyle kanıtlanmaz."]
};
const lines=s=>s.trim().split("\n");
export const codes={
 tree:lines(`struct Node {
    int data;
    struct Node *left;
    struct Node *right;
};`),
 arraytree:lines(`// 0-based array representation
int left(int i)  { return 2*i + 1; }
int right(int i) { return 2*i + 2; }
int parent(int i) { return i == 0 ? -1 : (i-1)/2; }`),
 linked:lines(`struct Node {
    int data;
    struct Node *left, *right;
};
A.left = &B;
A.right = &C;
B.left = &D;
B.right = &E;`),
 bst:lines(`struct Node *insert(struct Node *root, int x) {
    if (root == NULL) {
        struct Node *n = malloc(sizeof *n);
        if (!n) { perror("malloc"); exit(EXIT_FAILURE); }
        n->data = x; n->left = n->right = NULL;
        return n;
    }
    if (x < root->data)
        root->left = insert(root->left, x);
    else if (x > root->data)
        root->right = insert(root->right, x);
    return root;
}`),
 search:lines(`struct Node *search(struct Node *root, int x) {
    while (root != NULL) {
        if (x == root->data) return root;
        if (x < root->data)
            root = root->left;
        else
            root = root->right;
    }
    return NULL;
}`),
 heap:lines(`void push(int a[], int *n, int x) {
    int i = (*n)++;
    a[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (a[p] >= a[i]) break; // max heap
        swap(&a[p], &a[i]);
        i = p;
    }
}`),
 bubble:lines(`void bubble(int a[], int n) {
    for (int i = 0; i < n-1; i++) {
        int swapped = 0;
        for (int j = 0; j < n-i-1; j++) {
            if (a[j] > a[j+1]) {
                swap(&a[j], &a[j+1]);
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}`),
 insertion:lines(`void insertion(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i-1;
        while (j >= 0 && a[j] > key) {
            a[j+1] = a[j];
            j--;
        }
        a[j+1] = key;
    }
}`),
 selection:lines(`void selection(int a[], int n) {
    for (int i = 0; i < n-1; i++) {
        int min = i;
        for (int j = i+1; j < n; j++)
            if (a[j] < a[min]) min = j;
        if (min != i)
            swap(&a[i], &a[min]);
    }
}`),
 merge:lines(`void mergeSort(int a[], int l, int r) {
    if (l >= r) return;
    int m = l + (r-l)/2;
    mergeSort(a, l, m);
    mergeSort(a, m+1, r);
    merge(a, l, m, r); // definition below
}
void merge(int a[], int l, int m, int r) {
    int tmp[r-l+1], i=l, j=m+1, k=0;
    while (i<=m && j<=r)
        tmp[k++] = a[i]<=a[j] ? a[i++] : a[j++];
    while (i<=m) tmp[k++] = a[i++];
    while (j<=r) tmp[k++] = a[j++];
    for (k=0; k<r-l+1; k++) a[l+k]=tmp[k];
}`),
 quick:lines(`void quickSort(int a[], int l, int r) {
    if (l >= r) return;
    int p = partition(a, l, r);
    quickSort(a, l, p-1);
    quickSort(a, p+1, r);
}
int partition(int a[], int l, int r) {
    int pivot = a[r], i = l;
    for (int j = l; j < r; j++) {
        if (a[j] <= pivot)
            swap(&a[i++], &a[j]);
    }
    swap(&a[i], &a[r]);
    return i;
}`),
 heapsort:lines(`void heapSort(int a[], int n) {
    for (int i=n/2-1; i>=0; i--)
        heapify(a, n, i);
    for (int end=n-1; end>0; end--) {
        swap(&a[0], &a[end]);
        heapify(a, end, 0);
    }
}
void heapify(int a[], int n, int i) {
    while (1) {
        int max=i, l=2*i+1, r=2*i+2;
        if (l<n && a[l]>a[max]) max=l;
        if (r<n && a[r]>a[max]) max=r;
        if (max==i) break;
        swap(&a[i], &a[max]);
        i=max;
    }
}`),
 radix:lines(`void radix(int a[], int n) {
    int max = maximum(a, n);
    for (int exp=1; max/exp>0; exp*=10) {
        int count[10]={0}, tmp[n];
        for (int i=0; i<n; i++)
            count[(a[i]/exp)%10]++;
        for (int d=1; d<10; d++) count[d]+=count[d-1];
        for (int i=n-1; i>=0; i--) {
            int d=(a[i]/exp)%10;
            tmp[--count[d]]=a[i];
        }
        for (int i=0; i<n; i++) a[i]=tmp[i];
        if (exp > max/10) break;
    }
}`),
 factorial:lines(`int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n-1);
}
// Iterative alternative
int factorialIter(int n) {
    int result = 1;
    for (int i=2; i<=n; i++)
        result *= i;
    return result;
}`)
};
export const defaultTree=[50,20,70,10,30,null,null];
export const defaultSort=[42,17,65,8,31,24,53,12];
export const traversalOrders={inorder:["L","P","R"],preorder:["P","L","R"],postorder:["L","R","P"]};
export function traversalCode(order,name="inorder",param="root"){
 const statements={L:`${name}(${param}->left);`,R:`${name}(${param}->right);`,P:`printf("%d ", ${param}->data);`};
 return [`void ${name}(struct Node *${param})`,"{",`    if (${param} == NULL)`,"        return;","",...order.map(x=>"    "+statements[x]),"}"];
}
export function parseTraversal(source){
 let s=source.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/[^\n]*/g,"").trim();
 const m=s.match(/^void\s+(\w+)\s*\(\s*struct\s+Node\s*\*\s*(\w+)\s*\)\s*\{\s*([\s\S]*)\}\s*$/);
 if(!m) throw Error("Yalnızca void fonksiyonlu traversal şablonu desteklenir.");
 const [,name,p,body]=m;
 const reserved=new Set(("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while main printf NULL Node malloc free exit stdout stdin stderr size_t").split(" "));
 if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)||!/^[A-Za-z][A-Za-z0-9_]*$/.test(p)||reserved.has(name)||reserved.has(p)||name===p)throw Error("Geçerli, farklı C fonksiyon ve parametre isimleri kullan.");
 const esc=x=>x.replace(/[.*+?^$${}()|[\]\\]/g,"\\$&");
 const n=esc(name), v=esc(p);
 const base=new RegExp("^\\s*if\\s*\\(\\s*"+v+"\\s*==\\s*NULL\\s*\\)\\s*(?:\\{\\s*return\\s*;\\s*\\}|return\\s*;)\\s*");
 if(!base.test(body)) throw Error("if (root == NULL) return; durma koşulu ilk sırada bulunmalı.");
 const rest=body.replace(base,"");
 if(!rest.trim().endsWith(";")) throw Error("Her C komutu noktalı virgülle bitmeli.");
 const parts=rest.split(";").map(x=>x.trim()).filter(Boolean);
 const patterns={L:new RegExp("^"+n+"\\s*\\(\\s*"+v+"\\s*->\\s*left\\s*\\)$"),R:new RegExp("^"+n+"\\s*\\(\\s*"+v+"\\s*->\\s*right\\s*\\)$"),P:new RegExp('^printf\\s*\\(\\s*"%d "\\s*,\\s*'+v+'\\s*->\\s*data\\s*\\)$')};
 const order=parts.map(x=>Object.keys(patterns).find(k=>patterns[k].test(x)));
 if(order.length!==3||new Set(order).size!==3||order.includes(undefined)) throw Error("Sadece bir sol çağrı, bir sağ çağrı ve bir printf desteklenir.");
 return {order,name,param:p,code:traversalCode(order,name,p)};
}
export function parseValues(raw,{tree=false,nonnegative=false,max=tree?31:12}={}){
 const s=raw.trim();
 if(!s)throw Error("En az bir değer gir.");
 const tokens=s.split(/[\s,]+/);
 if(tokens.length>max)throw Error("En fazla "+max+" değer girilebilir.");
 const vals=tokens.map(t=>{
  if(tree && /^(null|-)$/i.test(t))return null;
  if(!/^-?\d+$/.test(t))throw Error("Yalnızca tam sayı"+(tree?" veya NULL":"")+" gir.");
  const n=Number(t); if(!Number.isSafeInteger(n)||Math.abs(n)>9999 || (nonnegative&&n<0))throw Error(nonnegative?"0 ile 9999 arasında değer gir.":"-9999 ile 9999 arasında değer gir."); return n;
 });
 if(tree){if(vals[0]===null)throw Error("Root boş olamaz."); for(let i=1;i<vals.length;i++)if(vals[i]!==null&&vals[Math.floor((i-1)/2)]==null)throw Error("Boş bir ebeveynin altına düğüm eklenemez.");}
 return vals;
}
export const treeNodes=values=>values.flatMap((value,i)=>value===null||value===undefined?[]:[{id:i,value,left:values[2*i+1]!=null?2*i+1:null,right:values[2*i+2]!=null?2*i+2:null,parent:i?Math.floor((i-1)/2):null}]);
const clone=x=>JSON.parse(JSON.stringify(x));
function builder(kind,code){
 const frames=[];
 const add=(state)=>frames.push(clone({kind,line:-1,active:[],done:[],stack:[],output:[],...state}));
 return {frames,code,add};
}
export function traceTraversal(values,order=traversalOrders.inorder,name="inorder",param="root"){
 const b=builder("tree",traversalCode(order,name,param)),nodes=treeNodes(values),out=[],stack=[],done=[];
 const add=(line,description,active=[],extra={})=>b.add({nodes,values,line,description,active,done,output:out,stack,...extra});
 add(-1,"main fonksiyonu başlangıç düğümünün adresini gönderir. İlk çağrı başlayacak.",[],{event:"Başlangıç"});
 function walk(id,from=null,side=null){
  const node=nodes.find(n=>n.id===id);
  stack.push({id:node?id:null,label:node?String(node.value):"NULL",at:2,from,side,done:[]});
  add(2,node?`${name}(${node.value}) yeni çağrısı başladı; ${param} bu düğümü gösteriyor.`:`Çocuk bulunamadı; ${name}(NULL) çağrısı başladı.`,node?[id]:[],{event:"Çağrı",nullAt:node?null:{from,side}});
  if(!node){
   stack.at(-1).at=3;add(3,"NULL koşulu doğru. return sadece bu çağrıyı bitirir.",[],{event:"Return",nullAt:{from,side}});
   stack.pop();
   const p=stack.at(-1);
   add(p?.at??-1,p?`${p.label} çağrısı kaldığı satıra döndü; baştan başlamaz.`:"main'e dönüldü.",p?.id!=null?[p.id]:[],{event:"Geri dönüş"});return;
  }
  for(let i=0;i<order.length;i++){
   const op=order[i],line=5+i;
   stack.at(-1).at=line;
   if(op==="P"){out.push(node.value);done.push(id);stack.at(-1).done.push(op);add(line,`printf çalıştı: ${node.value} çıktı listesine eklendi.`,[id],{event:"Yazdır"});}
   else{
    const child=op==="L"?node.left:node.right,side=op==="L"?"sol":"sağ";
    add(line,`${node.value} ${side} çağrının tamamlanmasını bekler. Her çağrının kendi ${param} değeri vardır.`,[id],{event:"Bekle"});
    walk(child,id,op);
    stack.at(-1).done.push(op);
    add(line,`${node.value}: ${side} çağrı tamamlandı. Bir sonraki satıra geçilir.`,[id],{event:"Devam"});
   }
  }
  stack.at(-1).at=8;add(8,`${node.value} için başka satır kalmadı. void fonksiyon doğal olarak biter.`,[id],{event:"Bitiş"});
  stack.pop();const p=stack.at(-1);
  add(p?.at??-1,p?`${node.value} çağrısı bitti; ${p.label} çağrısına dönüldü. Kaldığı satır: ${(p.at??0)+1}.`:"Tüm çağrılar tamamlandı. main'e dönüldü.",p?.id!=null?[p.id]:[],{event:"Geri dönüş"});
 }
 walk(0);return b;
}
export function traceConcept(id,values){
 const b=builder("tree",codes[id==="arraytree"?"arraytree":id==="linked"?"linked":"tree"]),nodes=treeNodes(values),done=[];
 const add=(description,active=[],extra={})=>b.add({nodes,values,done,active,description,...extra});
 if(id==="types"){
  const examples=[{title:"Full / Strict",v:[1,2,3,null,null,6,7],desc:"Her düğüm 0 veya 2 çocuğa sahip. Ancak son seviye soldan dolmadığı için complete değil."},{title:"Complete",v:[1,2,3,4,5,6],desc:"Son seviye hariç bütün seviyeler dolu, son seviye soldan sağa doluyor."},{title:"Perfect",v:[1,2,3,4,5,6,7],desc:"Tüm iç düğümlerin iki çocuğu var ve tüm yapraklar aynı seviyede."},{title:"Skewed",v:[1,null,2,null,null,null,3],desc:"Her düğüm en fazla bir çocuğa sahip; zincir gibi davranır."}];
  for(const ex of examples)b.add({nodes:treeNodes(ex.v),values:ex.v,description:ex.desc,event:ex.title});return b;
 }
 if(id==="terminology"){
  add("Root: ağacın başlangıç düğümü. Ebeveyni yoktur.",[0],{event:"Root",line:0});
  for(const n of nodes.filter(x=>x.left!==null||x.right!==null))add(`${n.value} bir parent. Çocukları: ${[n.left,n.right].filter(x=>x!==null).map(x=>nodes.find(k=>k.id===x).value).join(", ")}.`,[n.id,...[n.left,n.right].filter(x=>x!==null)],{event:"Parent / Child"});
  const leaves=nodes.filter(x=>x.left===null&&x.right===null);add("Leaf: hiçbir çocuğu olmayan düğümler.",leaves.map(n=>n.id),{event:"Leaf"});
  add("Edge: her ebeveyn-çocuk bağlantısı bir kenardır. Boş olmayan ağaçta kenar sayısı n−1 = "+(nodes.length-1)+".",nodes.map(n=>n.id),{event:"Edge"});return b;
 }
 if(id==="height"){
  const depth=i=>Math.floor(Math.log2(i+1)),h=Math.max(...nodes.map(n=>depth(n.id)));
  for(let d=0;d<=h;d++){const group=nodes.filter(n=>depth(n.id)===d);add(`Level ${d}: ${group.length} düğüm var, bu seviyede en fazla ${2**d} düğüm olabilir.`,group.map(n=>n.id),{event:"Level "+d});}
  add(`Height = ${h} kenar. Düğüm sayısı = ${nodes.length}. Bu yükseklikte en fazla ${2**(h+1)-1} düğüm olabilir.`,nodes.map(n=>n.id),{event:"Height"});return b;
 }
 if(id==="arraytree"){
  for(const n of nodes)add(`i = ${n.id}; sol indeks = ${2*n.id+1}; sağ indeks = ${2*n.id+2}.`,[n.id,...[n.left,n.right].filter(x=>x!==null)],{line:1,event:"Index "+n.id,showArray:true});return b;
 }
 const nodeName=i=>i<26?String.fromCharCode(65+i):"N"+i;
 b.code=[...codes.tree,"", ...nodes.map(n=>`struct Node ${nodeName(n.id)} = { ${n.value}, NULL, NULL };`),"",...nodes.flatMap(n=>[`${nodeName(n.id)}.left = ${n.left===null?"NULL":"&"+nodeName(n.left)};`,`${nodeName(n.id)}.right = ${n.right===null?"NULL":"&"+nodeName(n.right)};`])];
 for(const n of nodes){const target=i=>i===null?"NULL":"&"+nodeName(i);add(`Node ${nodeName(n.id)}: data=${n.value}, left=${target(n.left)}, right=${target(n.right)}. Pointer'lar başka Node adreslerini saklar.`,[n.id,...[n.left,n.right].filter(x=>x!==null)],{line:codes.tree.length+1+nodes.length+1+nodes.indexOf(n)*2,event:"Pointer",memory:n,showArray:false});}return b;
}
export function traceBST(values,mode="create",target=25){
 const b=builder("tree",codes[mode==="search"?"search":"bst"]);let nodes=[],next=0;const stack=[];
 const add=(line,description,active=[],extra={})=>b.add({nodes,line,description,active,stack,...extra});
 function insert(x,visible){
  function walk(id,parent=null,side=null){
   const n=nodes.find(v=>v.id===id);
   if(visible){stack.push({label:`insert(${n?n.value:"NULL"}, ${x})`,at:1});add(1,n?`root, ${n.value} düğümünü gösteriyor.`:"root == NULL: yeni bir Node gerekiyor.",n?[n.id]:[],{event:"Çağrı",target:x});}
   if(!n){
    const child={id:next++,value:x,left:null,right:null,parent};nodes.push(child);
    if(visible){stack.at(-1).at=4;add(4,`${x} için Node ayrıldı; data, left ve right ayarlandı.`,[child.id],{event:"Ekle",target:x});stack.at(-1).at=5;add(5,`Yeni Node'un adresi return ile çağıran fonksiyona döner.`,[child.id],{event:"Return",target:x});stack.pop();}
    return child.id;
   }
   if(visible){stack.at(-1).at=7;add(7,`${x} ile ${n.value} karşılaştırılır.`,[n.id],{event:"Karşılaştır",target:x});}
   if(x!==n.value){const nextSide=x<n.value?"left":"right",line=nextSide==="left"?8:10;
    if(visible){stack.at(-1).at=line;add(line,`${x} ${nextSide==="left"?"küçük, sola":"büyük, sağa"} recursive çağrı yapılır. Mevcut çağrı sonucu bekliyor.`,[n.id],{event:"İlerle",target:x});}
    n[nextSide]=walk(n[nextSide],n.id,nextSide);
    if(visible)add(line,`${n.value} çağrısı kaldığı satıra döndü. ${nextSide} pointer'ı dönen adresi alır.`,[n.id,n[nextSide]],{event:"Bağla",target:x});
   }else if(visible)add(11,`${x} zaten var; eşit değer eklenmiyor.`,[n.id],{event:"Eşit",target:x});
   if(visible){stack.at(-1).at=11;add(11,`${n.value} alt ağacının kök adresi döndürülür.`,[n.id],{event:"Return",target:x});stack.pop();}
   return n.id;
  }
  walk(nodes[0]?.id??null);
 }
 if(mode==="search"||mode==="insert"){for(const x of values)insert(x,false);add(-1,`Hazır BST. Hedef değer: ${target}.`,[],{event:"Başlangıç",target});}
 else add(-1,"Başlangıçta root = NULL. Değerler sırayla eklenecek.",[],{event:"Başlangıç"});
 if(mode==="search"){let n=nodes[0];while(n){add(2,`${target} ile ${n.value} karşılaştırılır.`,[n.id],{event:"Karşılaştır",target});if(n.value===target){add(2,`${target} bulundu. Fonksiyon düğümün pointer'ını döndürür.`,[n.id],{event:"Bulundu",done:[n.id],output:[target],target});return b;}const side=target<n.value?"left":"right";add(side==="left"?4:6,`Hedef ${side==="left"?"küçük: sola":"büyük: sağa"} geçilir.`,[n.id],{event:"İlerle",target});n=nodes.find(v=>v.id===n[side]);}add(8,"NULL'a ulaşıldı. Hedef ağaçta yok.",[],{event:"Bulunamadı",target});}
 else if(mode==="insert"){insert(target,true);add(-1,"Ekleme tamamlandı.",[],{event:"Tamamlandı"});}
 else {for(const x of values)insert(x,true);add(-1,"BST oluşturuldu.",[],{event:"Tamamlandı"});}
 return b;
}
export function traceHeap(values,mode="max"){
 const b=builder("heap",codes.heap.map(l=>mode==="min"?l.replace("a[p] >= a[i]","a[p] <= a[i]").replace("max heap","min heap"):l)),a=[];
 const add=(line,description,active=[],extra={})=>b.add({nodes:treeNodes(a),values:a,line,description,active,...extra});
 add(-1,"Heap başlangıçta boş.",[],{event:"Başlangıç"});
 for(const x of values){a.push(x);let i=a.length-1;add(2,`${x}, complete tree özelliği için dizinin sonuna eklenir.`,[i],{event:"Ekle"});while(i>0){const p=Math.floor((i-1)/2);add(5,`${a[i]} ile ebeveyni ${a[p]} karşılaştırılır.`,[i,p],{event:"Karşılaştır"});if(mode==="max"?a[p]>=a[i]:a[p]<=a[i])break;[a[p],a[i]]=[a[i],a[p]];add(6,"Heap kuralı bozulduğu için ebeveyn ve çocuk takas edilir.",[i,p],{event:"Takas"});i=p;}}
 add(8,`Heap hazır. Kök ${mode==="max"?"en büyük":"en küçük"} eleman: ${a[0]}.`,[0],{event:"Tamamlandı",done:[0],output:[a[0]]});return b;
}
export function traceSort(input,algorithm){
 const a=[...input],b=builder("sort",codes[algorithm]),stack=[],done=new Set();let comparisons=0,writes=0;
 const add=(line,description,active=[],extra={})=>b.add({values:a,line,description,active,done:[...done],stack,metrics:{comparisons,writes},...extra});
 const cmp=(i,j,line,description,extra={})=>{comparisons++;add(line,description,[i,j],{event:"Karşılaştır",...extra});};
 const swap=(i,j,line,description)=>{if(i!==j){[a[i],a[j]]=[a[j],a[i]];writes+=2;}add(line,description,[i,j],{event:"Takas"});};
 add(-1,"Başlangıç dizisi. Her karşılaştırma ve yazma işlemini takip et.",[],{event:"Başlangıç"});
 const n=a.length;
 if(algorithm==="bubble"){
  for(let i=0;i<n-1;i++){let changed=false;for(let j=0;j<n-i-1;j++){cmp(j,j+1,4,`${a[j]} > ${a[j+1]} ?`);if(a[j]>a[j+1]){swap(j,j+1,5,"Sol büyük: komşular takas edilir.");changed=true;}}done.add(n-i-1);add(9,"Bu geçişte en büyük kalan eleman yerini buldu.",[],{event:"Geçiş"});if(!changed)break;}
 }else if(algorithm==="insertion"){
  for(let i=1;i<n;i++){const key=a[i];let j=i-1;add(2,`key = ${key}. Sol taraf sıralı kabul edilir.`,[i],{event:"Key",key});while(j>=0){comparisons++;add(3,`${a[j]} > key (${key}) ?`,[j,j+1],{event:"Karşılaştır",key});if(a[j]<=key)break;a[j+1]=a[j];writes++;add(4,`${a[j]} bir sağa kayar. key geçici değişkende saklı.`,[j,j+1],{event:"Kaydır",key});j--;}a[j+1]=key;writes++;add(7,`key, ${j+1}. indekse yerleşti.`,[j+1],{event:"Yerleştir",key});}
 }else if(algorithm==="selection"){
  for(let i=0;i<n-1;i++){let min=i;add(2,`Geçici minimum: a[${i}] = ${a[i]}.`,[min],{event:"Minimum"});for(let j=i+1;j<n;j++){cmp(j,min,4,`${a[j]} < ${a[min]} ?`);if(a[j]<a[min]){min=j;add(4,`Yeni minimum indeks: ${min}.`,[min],{event:"Minimum"});}}if(min!==i)swap(i,min,6,"Minimum eleman sıralanmamış bölgenin başına taşınır.");done.add(i);add(7,"Bir eleman kesin konumunda.",[i],{event:"Geçiş"});}
 }else if(algorithm==="merge"){
  function go(l,r){stack.push({label:`mergeSort(${l}, ${r})`});add(0,`[${l}..${r}] aralığı için çağrı oluşturuldu.`,[],{event:"Çağrı",range:[l,r]});if(l>=r){add(1,"Tek eleman zaten sıralı; return.",[l],{event:"Return"});stack.pop();return;}const m=Math.floor((l+r)/2);add(3,`Aralık ${l}..${m} ve ${m+1}..${r} olarak bölünür.`,[],{event:"Böl",range:[l,r]});go(l,m);go(m+1,r);const tmp=[];let i=l,j=m+1;while(i<=m&&j<=r){comparisons++;add(10,`${a[i]} ve ${a[j]} karşılaştırılır; küçük olan geçici diziye.`,[i,j],{event:"Birleştir",temp:tmp});tmp.push(a[i]<=a[j]?a[i++]:a[j++]);}while(i<=m)tmp.push(a[i++]);while(j<=r)tmp.push(a[j++]);for(let k=0;k<tmp.length;k++){a[l+k]=tmp[k];writes++;add(13,"Geçici dizideki eleman ana diziye yazılır.",[l+k],{event:"Yaz",temp:tmp});}stack.pop();add(5,"Birleştirme tamamlandı; önceki çağrıya dön.",[],{event:"Geri dönüş",range:[l,r]});}go(0,n-1);
 }else if(algorithm==="quick"){
  function go(l,r){stack.push({label:`quickSort(${l}, ${r})`});add(0,`[${l}..${r}] çağrısı başladı.`,[],{event:"Çağrı",range:[l,r]});if(l>=r){if(l===r)done.add(l);add(1,"Aralıkta en fazla bir eleman var; return.",[],{event:"Return"});stack.pop();return;}const pivot=a[r];let i=l;add(7,`pivot = ${pivot} (son eleman).`,[r],{event:"Pivot",pivot:r});for(let j=l;j<r;j++){cmp(j,r,9,`${a[j]} ≤ pivot ${pivot} ?`,{pivot:r});if(a[j]<=pivot){if(i!==j)swap(i,j,10,"Küçük/eşit eleman sol bölgeye alınır.");i++;}}swap(i,r,12,"Pivot iki bölgenin arasına yerleşti.");done.add(i);go(l,i-1);go(i+1,r);stack.pop();add(4,"Her iki alt çağrı tamamlandı.",[],{event:"Geri dönüş"});}go(0,n-1);
 }else if(algorithm==="heapsort"){
  const heapify=(size,i)=>{while(true){let max=i,l=2*i+1,r=2*i+2;if(l<size){cmp(l,max,11,`Sol çocuk ${a[l]} ile ${a[max]} karşılaştırılır.`);if(a[l]>a[max])max=l;}if(r<size){cmp(r,max,12,`Sağ çocuk ${a[r]} ile ${a[max]} karşılaştırılır.`);if(a[r]>a[max])max=r;}if(max===i)break;swap(i,max,14,"Max heap kuralı için takas.");i=max;}};
  for(let i=Math.floor(n/2)-1;i>=0;i--)heapify(n,i);add(2,"Max heap oluşturuldu.",[0],{event:"Heap"});for(let end=n-1;end>0;end--){swap(0,end,4,"En büyük değer sona taşınır.");done.add(end);heapify(end,0);}
 }else if(algorithm==="radix"){
  if(a.some(x=>x<0))throw Error("Radix Sort için negatif olmayan sayılar kullan.");
  let max=Math.max(...a);for(let exp=1;Math.floor(max/exp)>0;exp*=10){const buckets=Array.from({length:10},()=>[]);for(let i=0;i<n;i++){const d=Math.floor(a[i]/exp)%10;buckets[d].push(a[i]);add(5,`${a[i]} basamak ${d}: ${d}. kovaya eklenir.`,[i],{event:"Dağıt",buckets,exp});}const flat=buckets.flat();for(let i=0;i<n;i++){a[i]=flat[i];writes++;add(11,"Kovalar 0'dan 9'a sırayla ana diziye yazılır.",[i],{event:"Topla",buckets,exp});}}
 }
 for(let i=0;i<n;i++)done.add(i);add(-1,"Sıralama tamamlandı. Dizi küçükten büyüğe sıralı.",[],{event:"Tamamlandı",output:a});return b;
}
export function traceFactorial(n,mode="recursive"){
 const b=builder("recursion",codes.factorial),stack=[];
 const add=(line,description,extra={})=>b.add({line,description,stack,...extra});
 add(-1,`${n}! hesaplanacak.`,{event:"Başlangıç"});
 if(mode==="iterative"){let result=1;for(let i=2;i<=n;i++){result*=i;add(8,`result = result × ${i} = ${result}.`,{event:"Çarp",output:[result],variables:{i,result}});}add(9,"Döngü tamamlandı.",{output:[result],event:"Return"});}
 else {function f(x){stack.push({label:`factorial(${x})`});add(0,`factorial(${x}) çağrıldı.`,{event:"Çağrı"});let r;if(x<=1){r=1;add(1,"Durma koşulu sağlandı: 1 döndür.",{event:"Return",output:[r]});}else{add(2,`${x} × factorial(${x-1}) sonucunu bekliyor.`,{event:"Bekle"});const child=f(x-1);r=x*child;add(2,`${x} × ${child} = ${r}. Kaldığı yerden devam eder.`,{event:"Geri dönüş",output:[r]});}stack.pop();return r;}const r=f(n);add(-1,`Sonuç: ${n}! = ${r}.`,{event:"Tamamlandı",output:[r]});}return b;
}
export function compareSort(values){
 const algorithms=["bubble","insertion","selection","merge","heapsort","radix","quick"];
 return algorithms.filter(x=>x!=="radix"||values.every(n=>n>=0)).map(id=>{const f=traceSort(values,id).frames.at(-1);return {id,...f.metrics,output:f.output};});
}
