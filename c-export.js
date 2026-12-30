/* Compose complete, compilable C11 examples from the supported teaching traces.
 * Never execute user code in the browser. Only validated integer values and
 * approved algorithm templates are included.
 */
import {codes,traversalCode,traversalOrders,treeNodes} from "./engine.js";
const join=xs=>xs.join("\n");
const cKeywords=new Set(("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Alignas _Alignof _Atomic _Bool _Complex _Generic _Imaginary _Noreturn _Static_assert _Thread_local").split(" "));
const forbiddenNames=new Set([...cKeywords,"main","printf","NULL","Node","size_t","malloc","free","exit","stdout","stdin","stderr"]);
export function validCName(name){return /^[A-Za-z][A-Za-z0-9_]*$/.test(name)&&!forbiddenNames.has(name);}
function validateNumbers(values,allowNull=false){
 if(!Array.isArray(values)||values.length===0||values.length>31||values.some(v=>!(allowNull&&v===null)&&(!Number.isInteger(v)||Math.abs(v)>9999)))throw Error("Invalid input for C export");
}
const header='#include <stdio.h>\n#include <stdlib.h>\n';
const nodeType='struct Node {\n    int data;\n    struct Node *left, *right;\n};\n';
const swap='static void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }\n';
const printArray='static void printArray(const int a[], int n) {\n    for (int i = 0; i < n; i++) printf("%d ", a[i]);\n    printf("\\n");\n}\n';
const initArray=values=>`    int a[] = { ${values.join(", ")} };\n    int n = (int)(sizeof a / sizeof a[0]);\n`;
export function buildRunnableC(config){
 const {kind,values,algorithm,mode,target,order=traversalOrders.inorder,name="inorder",param="root"}=config;
 let prefix=header, body="";
 if(kind==="traversal"){
  validateNumbers(values,true);
  if(values[0]===null||values.some((v,i)=>i>0&&v!==null&&values[Math.floor((i-1)/2)]==null))throw Error("Invalid tree");
  if(!validCName(name)||!validCName(param)||name===param)throw Error("Fonksiyon ve parametre adları geçerli, farklı C isimleri olmalı.");
  if(order.length!==3||new Set(order).size!==3||!order.every(x=>["L","P","R"].includes(x)))throw Error("Invalid traversal");
  prefix+=nodeType+"\n"+join(traversalCode(order,name,param))+"\n";
  body=`    struct Node nodes[${values.length}] = {0};\n`;
  for(const n of treeNodes(values)){
   body+=`    nodes[${n.id}].data = ${n.value};\n    nodes[${n.id}].left = ${n.left===null?"NULL":"&nodes["+n.left+"]"};\n    nodes[${n.id}].right = ${n.right===null?"NULL":"&nodes["+n.right+"]"};\n`;
  }
  body+=`    ${name}(&nodes[0]);\n    printf("\\n");\n`;
 }else if(kind==="sort"){
  validateNumbers(values);
  if(!["bubble","insertion","selection","merge","quick","heapsort","radix"].includes(algorithm))throw Error("Invalid sort");
  if(algorithm==="radix"&&values.some(v=>v<0))throw Error("Radix expects nonnegative integers");
  if(["bubble","selection","quick","heapsort"].includes(algorithm))prefix+=swap;
  if(algorithm==="merge")prefix+='void merge(int a[], int l, int m, int r);\n';
  if(algorithm==="quick")prefix+='int partition(int a[], int l, int r);\n';
  if(algorithm==="heapsort")prefix+='void heapify(int a[], int n, int i);\n';
  if(algorithm==="radix")prefix+='static int maximum(const int a[], int n) { int max = a[0]; for (int i = 1; i < n; i++) if (a[i] > max) max = a[i]; return max; }\n';
  prefix+="\n"+join(codes[algorithm])+"\n"+printArray;
  const call={merge:"mergeSort(a, 0, n-1)",quick:"quickSort(a, 0, n-1)",heapsort:"heapSort(a, n)"}[algorithm]||algorithm+"(a, n)";
  body=initArray(values)+"    "+call+";\n    printArray(a, n);\n";
 }else if(kind==="heap"){
  validateNumbers(values);
  const heapCode=codes.heap.map(l=>mode==="min"?l.replace("a[p] >= a[i]","a[p] <= a[i]").replace("max heap","min heap"):l);
  prefix+=swap+"\n"+join(heapCode)+"\n"+printArray;
  body=`    int input[] = { ${values.join(", ")} };\n    int a[${values.length}], n = 0;\n    for (int i = 0; i < ${values.length}; i++) push(a, &n, input[i]);\n    printArray(a, n);\n`;
 }else if(kind==="bst"){
  validateNumbers(values);
  if(!["create","insert","search"].includes(mode))throw Error("Invalid BST mode");
  if(mode!=="create")validateNumbers([target]);
  prefix+=nodeType+join(codes.bst)+"\n";
  if(mode==="search")prefix+=join(codes.search)+"\n";
  else prefix+=join(traversalCode(traversalOrders.inorder))+"\n";
  prefix+='static void freeTree(struct Node *root) { if (!root) return; freeTree(root->left); freeTree(root->right); free(root); }\n';
  body=`    int input[] = { ${values.join(", ")} };\n    struct Node *root = NULL;\n    for (int i = 0; i < ${values.length}; i++) root = insert(root, input[i]);\n`;
  if(mode==="insert")body+=`    root = insert(root, ${target});\n`;
  if(mode==="search")body+=`    struct Node *found = search(root, ${target});\n    if (found) printf("Found: %d\\n", found->data);\n    else printf("Not found\\n");\n`;
  else body+='    inorder(root);\n    printf("\\n");\n';
  body+='    freeTree(root);\n';
 }else if(kind==="recursion"){
  validateNumbers(values);const n=values[0];if(n<0||n>10)throw Error("Invalid factorial argument");
  prefix+=join(codes.factorial)+"\n";
  body=`    printf("%d\\n", ${mode==="iterative"?"factorialIter":"factorial"}(${n}));\n`;
 }else throw Error("Bu dersin tam C çıktısı henüz desteklenmiyor.");
 return '// CodeTrace — generated C11 teaching example.\n'+prefix+'\nint main(void) {\n'+body+'    return 0;\n}\n';
}
