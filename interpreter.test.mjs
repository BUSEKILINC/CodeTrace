import test from 'node:test';
import assert from 'node:assert/strict';
import {runC} from './c-interpreter.js';
import {buildRunnableC} from './c-export.js';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const tree=[50,20,70,10,30], nums=[5,2,9,1,3];
const cc=process.env.CC||'cc', compiler=spawnSync(cc,['--version']).status===0;
const configs=[
 ...[['inorder',['L','P','R']],['preorder',['P','L','R']],['postorder',['L','R','P']]].map(([name,order])=>({kind:'traversal',name,order,values:tree})),
 ...['bubble','insertion','selection','merge','quick','heapsort','radix'].map(algorithm=>({kind:'sort',algorithm,values:nums})),
 ...['create','insert','search'].map(mode=>({kind:'bst',mode,target:30,values:tree})),
 ...['min','max'].map(mode=>({kind:'heap',mode,values:nums})),
 ...['recursive','iterative'].map(mode=>({kind:'recursion',mode,values:[5]}))
];
function native(source,input=""){const dir=mkdtempSync(join(tmpdir(),'c-lab-'));try{const p=join(dir,'src.c'),o=join(dir,'run');writeFileSync(p,source);const c=spawnSync(cc,['-std=c11','-Wall','-Wextra','-Werror',p,'-o',o],{encoding:'utf8'});assert.equal(c.status,0,c.stderr);const r=spawnSync(o,[],{encoding:'utf8',input,timeout:3000});assert.equal(r.status,0,r.stderr);return r.stdout;}finally{rmSync(dir,{recursive:true,force:true});}}
for(const c of configs)test('Lab vs native C11: '+[c.kind,c.name,c.algorithm,c.mode].filter(Boolean).join(' '),{skip:!compiler},()=>{const source=buildRunnableC(c),r=runC(source);assert.equal(r.error,null,JSON.stringify(r.error));assert.equal(r.output,native(source));assert.ok(r.frames.length>1);assert.equal(r.frames.at(-1).stack.length,0);assert.ok(r.frames.every(f=>f.line>=0&&f.line<source.split('\n').length));});
const manual=`#include <stdio.h>
struct Node { int data; struct Node *left; struct Node *right; };
void inorder(struct Node *root) {
 if (root == NULL) return;
 inorder(root->left);
 printf("%d ", root->data);
 inorder(root->right);
}
int main() {
 struct Node A,B,C,D,E;
 A.data=50; B.data=20; C.data=70; D.data=10; E.data=30;
 A.left=&B; A.right=&C; B.left=&D; B.right=&E;
 C.left=NULL; C.right=NULL; D.left=NULL; D.right=NULL; E.left=NULL; E.right=NULL;
 inorder(&A); return 0;
}`;
test('Original student C: return from 30 to 20, then 20 to 50',()=>{const r=runC(manual);assert.equal(r.error,null);assert.equal(r.output,'10 20 30 50 70 ');const after30=r.frames.filter(f=>f.output==='10 20 30 '&&f.event==='Geri dönüş'&&f.stack.at(-1)?.name==='inorder');const topData=after30.map(f=>{const id=f.stack.at(-1).variables.find(v=>v.name==='root')?.target;return f.memory.find(v=>v.id===id)?.fields.data.value;});assert.ok(topData.includes('20'));assert.ok(topData.includes('50'));assert.ok(topData.indexOf('20')<topData.indexOf('50'));});
const programs=[
 ['pointer mutation','int x=5; int *p=&x; *p=13; printf("%d",x);','13'],
 ['array pointer','int a[]={2,4,6}; int *p=a; printf("%d",*(p+2));','6'],
 ['nested scopes','int x=1; {int x=4; printf("%d ",x);} printf("%d",x);','4 1'],
 ['short circuit','int x=0; if(0 && 1/x) x++; if(1 || 1/x) x+=3; printf("%d",x);','3'],
 ['do and continue','int i=0,s=0; do {i++; if(i==2) continue; s+=i;} while(i<4); printf("%d",s);','8'],
 ['for and break','int i=0; for(;i<8;i++){if(i==3)break;} printf("%d",i);','3'],
 ['integer division','printf("%d %d", -7/3, -7%3);','-2 -1'],
 ['percent formatting','printf("100%% %03d",5);','100% 005'],
 ['scanf input','int x,y; scanf("%d %d",&x,&y); printf("%d",x+y);','9','4 5'],
 ['sizeof array','int a[5]={0}; printf("%d",(int)(sizeof a / sizeof a[0]));','5'],
 ['global','externTest(); printf("%d",x);','5', '', 'int x=2; void externTest(){x+=3;}'],
 ['preprocessor constant','int a[N]={0}; printf("%d",(int)(sizeof a / sizeof a[0]));','3','','#define N 3\n'],
 ['heap pointer','int *p=malloc(sizeof(int)); *p=32; printf("%d",*p); free(p);','32']
];
for(const [name,body,out,input="",prefix=""] of programs)test('C semantics: '+name,()=>{const src='#include <stdio.h>\n#include <stdlib.h>\n'+prefix+'\nint main(){'+body+'return 0;}';const r=runC(src,input);assert.equal(r.error,null,JSON.stringify(r.error));assert.equal(r.output,out);if(compiler)assert.equal(r.output,native(src,input));});
const bad=[
 ['no main','int x=2;','main'],['syntax','int main(){ int x = ; }','Beklenmeyen'],
 ['uninitialized','int main(){int x; printf("%d",x);}','Başlatılmamış'],
 ['NULL pointer','int main(){int *p=NULL; *p=1;}','NULL'],
 ['array bounds','int main(){int a[2]={0}; a[2]=1;}','sınırı'],
 ['zero division','int main(){int x=3/0;}','Sıfıra'],
 ['int overflow','int main(){int x=2147483647; x++;}','32-bit'],
 ['dangling pointer','int main(){int *p=malloc(sizeof(int)); free(p); *p=1;}','yaşam süresi'],
 ['short malloc','int main(){int *p=malloc(1); *p=1;}','yetersiz'],
 ['arbitrary function','int main(){system("echo bad");}','Desteklenmeyen fonksiyon'],
 ['unbounded loop','int main(){while(1){}}','sınır'],
 ['malicious HTML','<script>alert(1)</script>','Desteklenmeyen'],
 ['unsupported preprocessor','#include "secret.h"\nint main(){}','başlıkları']
];
for(const [name,src,match] of bad)test('Rejected safely: '+name,()=>{const r=runC(src);assert.ok(r.error,JSON.stringify(r));assert.ok(r.error.message.includes(match),JSON.stringify(r.error));});
