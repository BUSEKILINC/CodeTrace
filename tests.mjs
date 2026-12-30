import test from 'node:test';
import assert from 'node:assert/strict';
import {modules,lessonList,defaultTree,traversalOrders,traversalCode,parseTraversal,parseValues,traceTraversal,traceConcept,traceBST,traceHeap,traceSort,traceFactorial,compareSort} from './engine.js';
test('27 lessons across five modules',()=>{assert.equal(modules.length,5);assert.equal(lessonList.length,27);assert.equal(new Set(lessonList.map(l=>l.id)).size,27)});
const expected={inorder:[10,20,30,50,70],preorder:[50,20,10,30,70],postorder:[10,30,20,70,50]};
for(const id of Object.keys(expected))test(id+' output and explicit return frames',()=>{const b=traceTraversal(defaultTree,traversalOrders[id]);assert.deepEqual(b.frames.at(-1).output,expected[id]);assert.equal(b.frames.at(-1).stack.length,0);assert.ok(b.frames.some(f=>f.event==='Return'&&f.stack.at(-1)?.label==='NULL'));assert.ok(b.frames.some(f=>f.event==='Geri dönüş'));});
test('every traversal body ordering accepted; unsupported C rejected',()=>{for(const order of Object.values(traversalOrders))assert.deepEqual(parseTraversal(traversalCode(order,'walk','node').join('\n')).order,order);assert.throws(()=>parseTraversal('int main(){return 0;}'));assert.throws(()=>parseTraversal(traversalCode(traversalOrders.inorder).join('\n').replace('return;','printf("bad");')));});
test('parse validates numeric bounds and tree parents',()=>{assert.deepEqual(parseValues('1, NULL, 3',{tree:true}),[1,null,3]);assert.throws(()=>parseValues('1, NULL, 3, 5',{tree:true}));assert.throws(()=>parseValues('abc'));assert.throws(()=>parseValues('-1',{nonnegative:true}));assert.throws(()=>parseValues('1,2',{max:1}));});
for(const id of ['terminology','types','height','arraytree','linked'])test(id+' concept has valid frames',()=>{const b=traceConcept(id,defaultTree);assert.ok(b.frames.length>0);for(const f of b.frames)assert.ok(f.nodes.length);if(id==='linked')assert.ok(b.code.includes('A.left = &B;'))});
test('BST insertion maintains order; duplicate skipped; recursive frames visible',()=>{const b=traceBST([50,20,70,10,30,30],'insert',25),nodes=b.frames.at(-1).nodes;assert.equal(nodes.length,6);const byId=new Map(nodes.map(n=>[n.id,n]));function verify(id,min=-Infinity,max=Infinity){if(id===null)return;const n=byId.get(id);assert.ok(n.value>min&&n.value<max);verify(n.left,min,n.value);verify(n.right,n.value,max)}verify(nodes[0].id);assert.ok(b.frames.some(f=>f.stack.length>1));});
test('BST search found and absent',()=>{assert.deepEqual(traceBST([50,20,70,10,30],'search',30).frames.at(-1).output,[30]);assert.equal(traceBST([50,20,70],'search',30).frames.at(-1).event,'Bulunamadı')});
for(const mode of ['min','max'])test(mode+' heap invariant',()=>{const a=traceHeap([9,2,3,8,2,7,4,1],mode).frames.at(-1).values;for(let i=1;i<a.length;i++){let p=Math.floor((i-1)/2);assert.ok(mode==='min'?a[p]<=a[i]:a[p]>=a[i]);}});
const algorithms=['bubble','insertion','selection','merge','heapsort','radix','quick'];
let seed=1729;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
for(const algo of algorithms)test(algo+' random, sorted, duplicates, reversed, single input',()=>{const inputs=[[1],[5,4,3,2,1],[1,2,3,4,5],[0,9,9,0,2,2],...Array.from({length:20},()=>Array.from({length:1+Math.floor(random()*12)},()=>Math.floor(random()*100)-(algo==='radix'?0:50)))];for(const a of inputs){const b=traceSort(a,algo);assert.deepEqual(b.frames.at(-1).output,[...a].sort((x,y)=>x-y));assert.ok(b.frames.every(f=>f.line===-1||f.line<b.code.length));}});
test('factorial recursion and iteration 0 through 10',()=>{let r=1;for(let n=0;n<=10;n++){if(n>1)r*=n;for(const mode of ['recursive','iterative'])assert.deepEqual(traceFactorial(n,mode).frames.at(-1).output,[r])}});
test('comparison uses same sorted output and filters negative radix',()=>{const a=[4,-2,8,4];const rs=compareSort(a);assert.equal(rs.length,6);rs.forEach(r=>assert.deepEqual(r.output,[-2,4,4,8]));});

import {buildRunnableC,validCName} from './c-export.js';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join as pathJoin} from 'node:path';
const compiler=process.env.CC||'cc';
const hasCompiler=spawnSync(compiler,['--version'],{encoding:'utf8'}).status===0;
function compileAndRun(config){
 const dir=mkdtempSync(pathJoin(tmpdir(),'codetrace-test-'));
 try{
  const source=pathJoin(dir,'example.c'),binary=pathJoin(dir,'example');
  writeFileSync(source,buildRunnableC(config));
  const compiled=spawnSync(compiler,['-std=c11','-Wall','-Wextra','-Werror',source,'-o',binary],{encoding:'utf8'});
  assert.equal(compiled.status,0,compiled.stderr);
  const result=spawnSync(binary,[],{encoding:'utf8',timeout:3000});
  assert.equal(result.status,0,result.stderr);
  return result.stdout.trim();
 }finally{rmSync(dir,{recursive:true,force:true});}
}
test('C export rejects unsupported identifiers and invalid values',()=>{
 assert.equal(validCName('visit'),true);assert.equal(validCName('main'),false);
 assert.throws(()=>parseTraversal(traversalCode(traversalOrders.inorder,'main','root').join('\n')));
 assert.throws(()=>buildRunnableC({kind:'sort',algorithm:'radix',values:[-1,2]}));
 assert.throws(()=>buildRunnableC({kind:'traversal',values:[1,null,3,8]}));
});
for(const id of Object.keys(expected))test('C11 export '+id,{skip:!hasCompiler},()=>assert.equal(compileAndRun({kind:'traversal',values:defaultTree,order:traversalOrders[id],name:'visit',param:'node'}),expected[id].join(' ')));
for(const algorithm of algorithms)test('C11 export '+algorithm,{skip:!hasCompiler},()=>{
 const values=algorithm==='radix'?[92,0,2,8,17,17]:[92,-10,0,2,8,17,17];
 assert.equal(compileAndRun({kind:'sort',algorithm,values}),[...values].sort((a,b)=>a-b).join(' '));
});
for(const mode of ['min','max'])test('C11 export '+mode+' heap',{skip:!hasCompiler},()=>{const values=[4,1,5,2,3,5];assert.equal(compileAndRun({kind:'heap',mode,values}),traceHeap(values,mode).frames.at(-1).values.join(' '));});
test('C11 export BST create, insert, and search',{skip:!hasCompiler},()=>{
 const values=[50,20,70,10,30,50];
 assert.equal(compileAndRun({kind:'bst',mode:'create',values}),'10 20 30 50 70');
 assert.equal(compileAndRun({kind:'bst',mode:'insert',values,target:25}),'10 20 25 30 50 70');
 assert.equal(compileAndRun({kind:'bst',mode:'search',values,target:30}),'Found: 30');
 assert.equal(compileAndRun({kind:'bst',mode:'search',values,target:11}),'Not found');
});
for(const mode of ['recursive','iterative'])test('C11 export factorial '+mode,{skip:!hasCompiler},()=>assert.equal(compileAndRun({kind:'recursion',values:[5],mode}),'120'));
