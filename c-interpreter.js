/*
 * CodeTrace C Lab — a deliberately bounded C teaching-language interpreter.
 * Source text is tokenized, parsed and interpreted as data. No eval, Function,
 * native process, network or filesystem access. Not an ISO C implementation.
 */
const INT={kind:"int"},VOID={kind:"void"},CHAR={kind:"char"};
const ptr=to=>({kind:"ptr",to}),arr=(of,n)=>({kind:"array",of,n}),st=name=>({kind:"struct",name});
const pval=id=>({tag:"pointer",id}),isptr=v=>v&&typeof v==="object"&&v.tag==="pointer";
const keywords=new Set("int void char struct const long short unsigned signed bool size_t static if else while for do return break continue sizeof".split(" "));
const isIdent=s=>typeof s==="string"&&/^[A-Za-z_]\w*$/.test(s)&&!keywords.has(s);
const limits={source:24000,tokens:12000,operations:16000,frames:1200,cells:2500,depth:70,output:12000,array:256};
export class CError extends Error{constructor(message,line=1,phase="Çalışma"){super(message);this.line=line||1;this.phase=phase;}}
function decodeLiteral(s,line){
 const escapes={n:"\n",r:"\r",t:"\t","0":"\0","\\":"\\",'"':'"',"'":"'"};
 let out="";for(let i=1;i<s.length-1;i++){if(s[i]!=="\\"){out+=s[i];continue;}if(++i>=s.length-1||!(s[i] in escapes))throw new CError("Desteklenmeyen kaçış dizisi.",line,"Sözdizimi");out+=escapes[s[i]];}return out;
}
export function tokenize(source){
 if(typeof source!=="string"||source.length>limits.source)throw new CError("Kod en fazla "+limits.source+" karakter olabilir.",1,"Sözdizimi");
 let i=0,line=1;const tokens=[],constants=new Map([["NULL",0],["true",1],["false",0],["EXIT_SUCCESS",0],["EXIT_FAILURE",1]]);
 while(i<source.length){
  const c=source[i],r=source.slice(i);
  if(/\s/.test(c)){if(c==="\n")line++;i++;continue;}
  if(r.startsWith("//")){const e=r.indexOf("\n");i+=e<0?r.length:e;continue;}
  if(r.startsWith("/*")){const e=r.indexOf("*/",2);if(e<0)throw new CError("Kapatılmamış yorum.",line,"Sözdizimi");line+=(r.slice(0,e+2).match(/\n/g)||[]).length;i+=e+2;continue;}
  if(c==="#"){const e=r.indexOf("\n"),d=r.slice(0,e<0?r.length:e).trim();if(!/^#\s*include\s*<(stdio|stdlib|stdbool|stddef|string)\.h>\s*$/.test(d)){const m=d.match(/^#\s*define\s+([A-Za-z_]\w*)\s+(-?\d+)\s*$/);if(!m)throw new CError("Yalnızca standart eğitim başlıkları ve sayısal #define desteklenir.",line,"Sözdizimi");constants.set(m[1],Number(m[2]));}i+=e<0?r.length:e;continue;}
  let m=r.match(/^("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/);
  if(m){const raw=m[0],v=decodeLiteral(raw,line);if(raw[0]==="'"&&v.length!==1)throw new CError("Tek bir karakter bekleniyor.",line,"Sözdizimi");tokens.push({v:raw,k:raw[0]==="'"?"num":"str",value:raw[0]==="'"?v.charCodeAt(0):v,line});i+=raw.length;continue;}
  m=r.match(/^(0[xX][0-9a-fA-F]+|\d+)/);
  if(m){tokens.push({v:m[0],k:"num",value:Number(m[0]),line});i+=m[0].length;continue;}
  m=r.match(/^[A-Za-z_]\w*/);
  if(m){const v=m[0];tokens.push(constants.has(v)?{v,k:"num",value:constants.get(v),line}:{v,k:"id",line});i+=v.length;continue;}
  m=r.match(/^(->|\+\+|--|==|!=|<=|>=|&&|\|\||\+=|-=|\*=|\/=|%=|<<|>>|[{}()[\];,.?:+*/%&|^~!<>=-])/);
  if(!m)throw new CError("Desteklenmeyen karakter: "+c,line,"Sözdizimi");
  tokens.push({v:m[0],k:"op",line});i+=m[0].length;
  if(tokens.length>limits.tokens)throw new CError("Kod çok fazla token içeriyor.",line,"Sözdizimi");
 }
 tokens.push({v:"<EOF>",k:"eof",line});return tokens;
}
class Parser{
 constructor(tokens){this.ts=tokens;this.i=0;this.structs=new Map();this.funcs=new Map();this.globals=[];this.nest=0;}
 t(k=0){return this.ts[Math.min(this.i+k,this.ts.length-1)]}
 at(v){return this.t().v===v}
 eat(v){if(this.at(v)){this.i++;return true;}return false}
 pop(){return this.ts[this.i++]}
 expect(v){if(!this.at(v))this.err("'\""+v+"\"' bekleniyor; bulunan: "+this.t().v);return this.pop()}
 err(m){throw new CError(m,this.t().line,"Sözdizimi")}
 id(){const t=this.t();if(!isIdent(t.v))this.err("Geçerli identifier bekleniyor.");return this.pop().v;}
 typeStart(t=this.t()){return ["int","void","char","struct","const","long","short","signed","unsigned","bool","size_t"].includes(t.v)}
 type(){while(this.eat("const")){}let k=this.pop();if(k.v==="struct")return st(this.id());if(k.v==="void")return VOID;if(k.v==="char")return CHAR;if(k.v==="int")return INT;if(k.v==="signed"){this.eat("int");return INT;}this.err("Desteklenmeyen tür: "+k.v)}
 stars(base){while(this.eat("*")){base=ptr(base);this.eat("const");}return base;}
 declarator(base,allowAnon=false){let type=this.stars(base),name=isIdent(this.t().v)?this.id():allowAnon?"":this.err("Değişken adı bekleniyor.");if(this.eat("[")){const size=this.at("]")?null:this.expr();this.expect("]");type=arr(type,size);}return {name,type};}
 program(){
  while(!this.at("<EOF>")){
   if(this.at("struct")&&isIdent(this.t(1).v)&&this.t(2).v==="{"){
    this.pop();const name=this.id();this.expect("{");const fields=[];
    while(!this.eat("}")){const base=this.type();do{const d=this.declarator(base);fields.push(d)}while(this.eat(","));this.expect(";");}
    this.expect(";");if(this.structs.has(name)||!fields.length||new Set(fields.map(x=>x.name)).size!==fields.length)this.err("Geçersiz veya tekrarlı struct tanımı.");this.structs.set(name,fields);continue;
   }
   const line=this.t().line,staticFn=this.eat("static"),base=this.type(),d=this.declarator(base);
   if(this.eat("(")){
    const params=[];if(!this.at(")")){if(this.at("void")&&this.t(1).v===")")this.pop();else do{const p=this.declarator(this.type(),true);if(p.type.kind==="array")p.type=ptr(p.type.of);params.push(p)}while(this.eat(","));}this.expect(")");
    if(this.eat(";"))continue;
    if(params.some(p=>!p.name))this.err("Fonksiyon tanımında parametre adı gerekli.");
    if(this.funcs.has(d.name))this.err("Fonksiyon iki kez tanımlandı: "+d.name);
    const body=this.statement();if(body.k!=="block")this.err("Fonksiyon gövdesi gerekli.");this.funcs.set(d.name,{name:d.name,type:d.type,params,body,line});
   }else{if(staticFn)this.err("static yalnızca dosya düzeyinde fonksiyon için desteklenir.");this.globals.push(this.declarationTail(base,d,line));}
  }
  if(!this.funcs.has("main"))throw new CError("int main() fonksiyonu bulunamadı.",1,"Sözdizimi");
  return {structs:this.structs,funcs:this.funcs,globals:this.globals};
 }
 declarationTail(base,first,line,semi=true){const defs=[];let d=first;while(true){d.init=this.eat("=")?this.initializer():null;defs.push(d);if(!this.eat(","))break;d=this.declarator(base);}if(semi)this.expect(";");return {k:"decl",defs,line};}
 declaration(semi=true){const line=this.t().line,base=this.type();return this.declarationTail(base,this.declarator(base),line,semi);}
 initializer(){if(!this.eat("{"))return this.expr();const items=[];if(!this.at("}")){do{if(this.at("}"))break;items.push(this.initializer());}while(this.eat(","));}this.expect("}");return {k:"init",items,line:items[0]?.line||this.t().line};}
 statement(){
  const line=this.t().line;
  if(this.eat("{")){const items=[];while(!this.eat("}")){if(this.at("<EOF>"))this.err("Blok kapatılmamış.");items.push(this.statement());}return {k:"block",items,line};}
  if(this.typeStart())return this.declaration();
  if(this.eat("if")){this.expect("(");const cond=this.expr();this.expect(")");const yes=this.statement(),no=this.eat("else")?this.statement():null;return {k:"if",cond,yes,no,line};}
  if(this.eat("while")){this.expect("(");const cond=this.expr();this.expect(")");return {k:"while",cond,body:this.statement(),line};}
  if(this.eat("do")){const body=this.statement();this.expect("while");this.expect("(");const cond=this.expr();this.expect(")");this.expect(";");return {k:"do",cond,body,line};}
  if(this.eat("for")){this.expect("(");let init=null;if(!this.at(";"))init=this.typeStart()?this.declaration(false):{k:"expr",e:this.expr(),line};this.expect(";");const cond=this.at(";")?null:this.expr();this.expect(";");const next=this.at(")")?null:this.expr();this.expect(")");return {k:"for",init,cond,next,body:this.statement(),line};}
  if(this.eat("return")){const e=this.at(";")?null:this.expr();this.expect(";");return {k:"return",e,line};}
  if(this.eat("break")){this.expect(";");return {k:"break",line};}
  if(this.eat("continue")){this.expect(";");return {k:"continue",line};}
  if(this.eat(";"))return {k:"empty",line};
  const e=this.expr();this.expect(";");return {k:"expr",e,line};
 }
 expr(min=1){
  const prec={"=":1,"+=":1,"-=":1,"*=":1,"/=":1,"%=":1,"?":2,"||":3,"&&":4,"|":5,"^":6,"&":7,"==":8,"!=":8,"<":9,"<=":9,">":9,">=":9,"<<":10,">>":10,"+":11,"-":11,"*":12,"/":12,"%":12};
  let left=this.unary();
  while(true){const t=this.t(),p=Object.hasOwn(prec,t.v)?prec[t.v]:0;if(!p||p<min)break;this.pop();if(t.v==="?"){const yes=this.expr();this.expect(":");left={k:"ternary",cond:left,yes,no:this.expr(2),line:t.line};}else{const right=this.expr(p+(p===1?0:1));left={k:p===1?"assign":"binary",op:t.v,a:left,b:right,line:t.line};}}
  return left;
 }
 unary(){
  const t=this.t();
  if(this.eat("sizeof")){
   if(this.at("(")&&this.typeStart(this.t(1))){this.pop();const type=this.stars(this.type());this.expect(")");return {k:"sizeofType",type,line:t.line};}
   return {k:"sizeofExpr",e:this.unary(),line:t.line};
  }
  if(this.at("(")&&this.typeStart(this.t(1))){this.pop();const type=this.stars(this.type());this.expect(")");return {k:"cast",type,e:this.unary(),line:t.line};}
  if(["!","~","+","-","&","*","++","--"].includes(t.v)){this.pop();return {k:"unary",op:t.v,e:this.unary(),line:t.line};}
  let e=this.primary();
  while(true){
   const l=this.t().line;
   if(this.eat("(")){const args=[];if(!this.at(")"))do{args.push(this.expr());}while(this.eat(","));this.expect(")");e={k:"call",fn:e,args,line:l};}
   else if(this.eat("[")){const index=this.expr();this.expect("]");e={k:"index",base:e,index,line:l};}
   else if(this.at(".")||this.at("->")){const op=this.pop().v;e={k:"field",base:e,name:this.id(),op,line:l};}
   else if(this.at("++")||this.at("--")){e={k:"post",op:this.pop().v,e,line:l};}else break;
  }
  return e;
 }
 primary(){const t=this.pop();if(t.k==="num"||t.k==="str")return {k:"literal",value:t.value,line:t.line};if(t.v==="("){const e=this.expr();this.expect(")");return e;}if(isIdent(t.v))return {k:"id",name:t.v,line:t.line};throw new CError("Beklenmeyen ifade: "+t.v,t.line,"Sözdizimi");}
}
export function parseC(source){try{return new Parser(tokenize(source)).program();}catch(e){if(e instanceof RangeError)throw new CError("Kod yapısı çok derin.",1,"Sözdizimi");throw e;}}
const typename=t=>t.kind==="ptr"?typename(t.to)+"*":t.kind==="array"?typename(t.of)+"["+String(typeof t.n==="number"?t.n:"?")+"]":t.kind==="struct"?"struct "+t.name:t.kind;
class VM{
 constructor(program,input,opts){this.p=program;this.global=new Map();this.frames=[];this.stack=[];this.cells=new Map();this.heap=new Set();this.id=1;this.output="";this.ops=0;this.line=1;this.opts=opts;this.input=String(input??"").trim().split(/\s+/).filter(Boolean);this.inputAt=0;this.returnValue=0;this.halted=false;this.traceBytes=0;}
 fail(m,line=this.line){throw new CError(m,line)}
 tick(line){this.line=line||this.line;if(++this.ops>(this.opts.maxOps||limits.operations))this.fail("İşlem sınırına ulaşıldı. Sonsuz döngü veya çok büyük girdi olabilir.");}
 number(v){if(typeof v!=="number"||!Number.isInteger(v)||v<-2147483648||v>2147483647)this.fail("32-bit int sınırı dışında veya geçersiz sayı.");return v;}
 truth(v){return isptr(v)?v.id!==null:typeof v==="number"?v!==0:!!v;}
 size(t,seen=new Set()){if(t.kind==="int")return 4;if(t.kind==="char")return 1;if(t.kind==="ptr")return 8;if(t.kind==="array"){if(typeof t.n!=="number")this.fail("Array boyutu belirlenemedi.");return t.n*this.size(t.of,seen);}if(t.kind==="struct"){if(seen.has(t.name))this.fail("Struct değeri kendisini içeremez.");const fs=this.p.structs.get(t.name);if(!fs)this.fail("Bilinmeyen struct: "+t.name);let size=0,max=1;const s=new Set(seen);s.add(t.name);for(const f of fs){const n=this.size(f.type,s),al=Math.min(n,8)||1;size=Math.ceil(size/al)*al+n;max=Math.max(max,al);}return Math.ceil(size/max)*max;}this.fail("void sizeof desteklenmez.");}
 resolveType(t,init){if(t.kind==="array"){let n=t.n===null?(init?.k==="init"?init.items.length:0):this.number(this.eval(t.n));if(n<=0||n>limits.array)this.fail("Array boyutu 1–"+limits.array+" arasında olmalı.");return arr(t.of,n);}return t;}
 alloc(type,name="",owner=null,parent=null,depth=0){
  if(this.cells.size>=limits.cells||depth>25)this.fail("Bellek sınırına ulaşıldı.");
  const id=this.id++,c={id,type,name,owner,parent,alive:true,value:undefined,children:null};this.cells.set(id,c);
  if(type.kind==="array"){c.children=[];for(let i=0;i<type.n;i++)c.children.push(this.alloc(type.of,name+"["+i+"]",owner,{id,index:i},depth+1).id);}
  else if(type.kind==="struct"){const fs=this.p.structs.get(type.name);if(!fs)this.fail("Bilinmeyen struct: "+type.name);c.children=Object.create(null);for(const f of fs){if(f.type.kind==="array")this.fail("Struct içi array bu sürümde desteklenmez.");c.children[f.name]=this.alloc(f.type,name+"."+f.name,owner,{id,field:f.name},depth+1).id;}}
  return c;
 }
 cell(id){let c=this.cells.get(id);if(!c||!c.alive)this.fail("Geçersiz veya yaşam süresi bitmiş pointer.");return c;}
 zero(c){if(c.children){for(const id of Array.isArray(c.children)?c.children:Object.values(c.children))this.zero(this.cell(id));}else c.value=c.type.kind==="ptr"?pval(null):0;}
 kill(id){const c=this.cells.get(id);if(!c||!c.alive)return;c.alive=false;if(c.children)for(const child of Array.isArray(c.children)?c.children:Object.values(c.children))this.kill(child);}
 scope(){return this.stack.at(-1)?.scopes.at(-1)||this.global;}
 lookup(name){const frame=this.stack.at(-1);if(frame)for(let i=frame.scopes.length-1;i>=0;i--)if(frame.scopes[i].has(name))return this.cell(frame.scopes[i].get(name));if(this.global.has(name))return this.cell(this.global.get(name));this.fail("Tanımlanmamış değişken: "+name);}
 convert(v,t){
  if(t.kind==="ptr"){if(v===0||isptr(v)&&v.id===null)return pval(null);if(!isptr(v))this.fail("Pointer için adres veya NULL gerekli.");const c=this.cell(v.id);if(c.type.kind==="raw"&&t.to.kind!=="void"){if(c.type.bytes<this.size(t.to))this.fail("malloc: ayrılan alan hedef tür için yetersiz.");const fresh=this.alloc(t.to,"heap",null);const rawId=c.id;const children=fresh.children;for(const childId of children?(Array.isArray(children)?children:Object.values(children)):[]){this.cell(childId).parent.id=rawId;}Object.assign(c,{type:t.to,children,value:fresh.value});this.cells.delete(fresh.id);}return v;}
  if(t.kind==="int"||t.kind==="char")return this.number(v);if(t.kind==="void")return 0;return v;
 }
 assign(c,v){if(c.type.kind==="array")this.fail("Array'e bütün olarak atama yapılamaz.");if(c.type.kind==="struct"){if(!v||v.tag!=="aggregate")this.fail("Struct ataması için aynı türden struct gerekli.");const other=this.cell(v.id);if(typename(c.type)!==typename(other.type))this.fail("Struct türü uyuşmuyor.");for(const [k,id] of Object.entries(c.children))this.assign(this.cell(id),this.read(this.cell(other.children[k])));return v;}c.value=this.convert(v,c.type);return c.value;}
 initialize(c,init,global=false){
  if(init?.k==="init"){if(!c.children)this.fail("Initializer list yalnızca array/struct için desteklenir.");const ids=Array.isArray(c.children)?c.children:Object.values(c.children);if(init.items.length>ids.length)this.fail("Initializer çok fazla değer içeriyor.");this.zero(c);init.items.forEach((e,i)=>this.initialize(this.cell(ids[i]),e));}
  else if(init&&c.children&&init.k==="literal"&&init.value===0)this.zero(c);else if(init)this.assign(c,this.eval(init));else if(global)this.zero(c);
 }
 read(c){if(c.type.kind==="array")return pval(c.children[0]);if(c.type.kind==="struct")return {tag:"aggregate",id:c.id};if(c.value===undefined)this.fail("Başlatılmamış değişken okunuyor: "+c.name);return c.value;}
 deref(p){if(!isptr(p)||p.id===null)this.fail("NULL veya geçersiz pointer üzerinden erişim.");return this.cell(p.id);}
 offset(p,n){const c=this.deref(p);this.number(n);if(n===0)return p;const par=c.parent;if(!par||par.index===undefined)this.fail("Pointer arithmetic yalnızca array üzerinde desteklenir.");const a=this.cell(par.id),i=par.index+n;if(i<0||i>=a.children.length)this.fail("Array sınırı dışında erişim.");return pval(a.children[i]);}
 lvalue(e){this.tick(e.line);if(e.k==="id")return this.lookup(e.name);if(e.k==="unary"&&e.op==="*")return this.deref(this.eval(e.e));if(e.k==="index")return this.deref(this.offset(this.eval(e.base),this.eval(e.index)));if(e.k==="field"){const c=e.op==="->"?this.deref(this.eval(e.base)):this.lvalue(e.base);if(c.type.kind!=="struct"||!Object.hasOwn(c.children,e.name))this.fail("Geçersiz struct alanı: "+e.name);return this.cell(c.children[e.name]);}this.fail("Atanabilir değişken veya pointer alanı bekleniyor.",e.line);}
 typeOf(e){if(e.k==="id")return this.lookup(e.name).type;if(e.k==="unary"&&e.op==="*"){const t=this.typeOf(e.e);if(t.kind!=="ptr")this.fail("sizeof: pointer türü bekleniyor.");return t.to;}if(e.k==="unary"&&e.op==="&")return ptr(this.typeOf(e.e));if(e.k==="index"){const t=this.typeOf(e.base);return t.of||t.to||INT;}if(e.k==="field"){let t=this.typeOf(e.base);if(e.op==="->")t=t.to;const f=this.p.structs.get(t?.name)?.find(x=>x.name===e.name);if(!f)this.fail("Geçersiz struct alanı.");return f.type;}if(e.k==="cast")return e.type;if(e.k==="literal"&&typeof e.value==="string")return arr(CHAR,e.value.length+1);return INT;}
 binary(op,a,b){
  if(op==="=="||op==="!="){const x=isptr(a)?a.id===null?0:"p"+a.id:a,y=isptr(b)?b.id===null?0:"p"+b.id:b;return (op==="=="?x===y:x!==y)?1:0;}
  if(isptr(a)&&["+","-"].includes(op)&&typeof b==="number")return this.offset(a,op==="+"?b:-b);
  if(isptr(b)&&op==="+"&&typeof a==="number")return this.offset(b,a);
  a=this.number(a);b=this.number(b);if((op==="/"||op==="%")&&b===0)this.fail("Sıfıra bölme.");
  const f={"+":()=>a+b,"-":()=>a-b,"*":()=>a*b,"/":()=>Math.trunc(a/b),"%":()=>a%b,"<":()=>+(a<b),"<=":()=>+(a<=b),">":()=>+(a>b),">=":()=>+(a>=b),"&":()=>a&b,"|":()=>a|b,"^":()=>a^b,"<<":()=>{if(b<0||b>31||a<0||a*2**b>2147483647)this.fail("Geçersiz shift.");return a<<b},">>":()=>{if(b<0||b>31||a<0)this.fail("Geçersiz shift.");return a>>b}}[op];if(!f)this.fail("Desteklenmeyen işlem: "+op);return this.number(f());
 }
 eval(e){
  this.tick(e.line);
  switch(e.k){
   case "literal":return typeof e.value==="number"?this.number(e.value):e.value;
   case "id":case "index":case "field":return this.read(this.lvalue(e));
   case "sizeofType":return this.size(e.type);
   case "sizeofExpr":return this.size(this.typeOf(e.e));
   case "cast":return this.convert(this.eval(e.e),e.type);
   case "ternary":return this.eval(this.truth(this.eval(e.cond))?e.yes:e.no);
   case "binary":if(e.op==="&&")return this.truth(this.eval(e.a))?+this.truth(this.eval(e.b)):0;if(e.op==="||")return this.truth(this.eval(e.a))?1:+this.truth(this.eval(e.b));return this.binary(e.op,this.eval(e.a),this.eval(e.b));
   case "assign":{const c=this.lvalue(e.a),v=this.eval(e.b);return this.assign(c,e.op==="="?v:this.binary(e.op[0],this.read(c),v));}
   case "post":{const c=this.lvalue(e.e),v=this.read(c);this.assign(c,this.binary(e.op==="++"?"+":"-",v,1));return v;}
   case "unary":if(e.op==="&")return pval(this.lvalue(e.e).id);if(e.op==="*")return this.read(this.lvalue(e));if(e.op==="++"||e.op==="--"){const c=this.lvalue(e.e);return this.assign(c,this.binary(e.op==="++"?"+":"-",this.read(c),1));}{const v=this.eval(e.e);return e.op==="!"?+!this.truth(v):e.op==="-"?this.number(-this.number(v)):e.op==="~"?~this.number(v):this.number(v);}
   case "call":if(e.fn.k!=="id")this.fail("Yalnızca adla çağrılan fonksiyonlar desteklenir.");return this.call(e.fn.name,e.args.map(a=>this.eval(a)),e.line);
  }
  this.fail("Desteklenmeyen ifade.");
 }
 declare(s){for(const d of s.defs){const scope=this.scope();if(scope.has(d.name))this.fail("Aynı kapsamda tekrar tanım: "+d.name,s.line);const t=this.resolveType(d.type,d.init);if(t.kind==="void")this.fail("void değişken tanımlanamaz.");const c=this.alloc(t,d.name,this.stack.at(-1)?.name||"global");scope.set(d.name,c.id);this.initialize(c,d.init,!this.stack.length);this.record(s.line,"Tanımla",d.name+" tanımlandı"+(d.init?" ve başlangıç değeri verildi.":"."));}}
 withScope(fn){const frame=this.stack.at(-1);if(!frame)return fn();const scope=new Map();frame.scopes.push(scope);try{return fn();}finally{frame.scopes.pop();for(const id of scope.values())this.kill(id);}}
 statement(s){
  this.tick(s.line);
  if(s.k==="block")return this.withScope(()=>{for(const x of s.items){const c=this.statement(x);if(c)return c;}});
  if(s.k==="decl"){this.declare(s);return;}
  if(s.k==="expr"){this.record(s.line,"Satır","İfade çalıştırılıyor.");const v=this.eval(s.e);this.record(s.line,"İşlem","İfade tamamlandı; güncel değişkenleri incele.");return;}
  if(s.k==="return"){const value=s.e?this.eval(s.e):0;this.record(s.line,"Return","Fonksiyon çağrısı sona eriyor"+(s.e?"; dönüş değeri: "+this.display(value):".") );return {kind:"return",value};}
  if(s.k==="if"){const yes=this.truth(this.eval(s.cond));this.record(s.line,"Koşul",yes?"Koşul TRUE; if dalı çalışır.":"Koşul FALSE; if dalı atlanır.");return yes?this.statement(s.yes):s.no?this.statement(s.no):undefined;}
  if(s.k==="while"||s.k==="do"||s.k==="for"){
   return this.withScope(()=>{
    if(s.init)this.statement(s.init);let first=true;
    while(true){this.tick(s.line);if(!(s.k==="do"&&first)&&s.cond){const yes=this.truth(this.eval(s.cond));this.record(s.line,"Döngü",yes?"Koşul TRUE; yeni tur.":"Koşul FALSE; döngü biter.");if(!yes)break;}first=false;const c=this.statement(s.body);if(c?.kind==="return")return c;if(c?.kind==="break")break;if(s.next){this.eval(s.next);this.record(s.line,"Döngü","Güncelleme ifadesi çalıştı.");}}
   });
  }
  if(s.k==="break"||s.k==="continue"){this.record(s.line,s.k,s.k==="break"?"Döngüden çık.":"Bir sonraki tura geç.");return {kind:s.k};}
 }
 call(name,args,line){
  this.tick(line);
  if(name==="printf"){
   if(typeof args[0]!=="string")this.fail("printf için string format gerekli.",line);
   let i=1;const fmt=args[0];if(fmt.replace(/%(?:([0]?\d+)?([dicsp])|%)/g,"").includes("%"))this.fail("printf: yalnızca %d, %i, %c, %s, %p ve %% desteklenir.");
   const out=fmt.replace(/%(?:([0]?\d+)?([dicsp])|%)/g,(m,w,k)=>{if(m==="%%")return "%";if(i>=args.length)this.fail("printf: eksik argüman.");const v=args[i++];let x=k==="d"||k==="i"?String(this.number(v)):k==="c"?String.fromCharCode(this.number(v)):k==="p"?this.display(v):typeof v==="string"?v:this.fail("%s için string gerekli.");if(w){const width=Number(w);if(width>100)this.fail("printf genişlik sınırı 100.");x=x.padStart(width,w.startsWith("0")?"0":" ");}return x;});
   this.output+=out;if(this.output.length>limits.output)this.fail("Çıktı sınırı aşıldı.");this.record(line,"printf","Ekrana yazıldı: "+JSON.stringify(out));return out.length;
  }
  if(name==="scanf"){if(typeof args[0]!=="string"||!/^\s*(%d\s*)+$/.test(args[0]))this.fail("scanf yalnızca %d formatını destekler.");const count=(args[0].match(/%d/g)||[]).length;if(args.length<count+1)this.fail("scanf eksik pointer argümanı.");let got=0;for(let i=1;i<=count;i++){if(this.inputAt>=this.input.length)break;const x=this.input[this.inputAt];if(!/^-?\d+$/.test(x))break;this.assign(this.deref(args[i]),this.number(Number(x)));this.inputAt++;got++;}this.record(line,"scanf",got+" tam sayı input alanından okundu.");return got;}
  if(name==="malloc"){const size=this.number(args[0]);if(size<=0||size>4096)this.fail("malloc boyutu desteklenmiyor (1–4096 byte).");const c=this.alloc({kind:"raw",bytes:size},"heap",null);this.heap.add(c.id);this.record(line,"malloc","Temsili heap alanı ayrıldı: "+this.address(c.id));return pval(c.id);}
  if(name==="free"){if(isptr(args[0])&&args[0].id===null)return 0;const c=this.deref(args[0]);if(!this.heap.has(c.id))this.fail("free yalnızca malloc ile ayrılan alanı kabul eder.");this.kill(c.id);this.heap.delete(c.id);this.record(line,"free","Heap alanı serbest bırakıldı.");return 0;}
  if(name==="exit"){this.record(line,"exit","Program exit ile sona erdi.");throw {exit:this.number(args[0]??0)};}
  if(name==="perror"){this.output+=String(args[0]??"error")+"\n";return 0;}
  const fn=this.p.funcs.get(name);if(!fn)this.fail("Desteklenmeyen fonksiyon: "+name,line);
  if(this.stack.length>=limits.depth)this.fail("Fonksiyon çağrı sınırı aşıldı.",line);
  if(args.length!==fn.params.length)this.fail(name+" fonksiyonu "+fn.params.length+" argüman bekliyor.",line);
  const scope=new Map(),frame={name,line,scopes:[scope]};this.stack.push(frame);
  let result=0,ok=false;
  try{
   fn.params.forEach((p,i)=>{const c=this.alloc(p.type,p.name,name);scope.set(p.name,c.id);this.assign(c,args[i]);});
   this.record(fn.line,"Çağrı",name+"("+args.map(x=>this.display(x)).join(", ")+") için yeni çalışma alanı oluşturuldu.");
   const c=this.statement(fn.body);if(c&&c.kind!=="return")this.fail("break/continue döngü dışında kullanılamaz.");
   if(c?.kind==="return")result=this.convert(c.value,fn.type);else if(fn.type.kind!=="void"&&name!=="main")this.fail("Değer döndüren fonksiyon return olmadan bitti.");
   ok=true;
  }finally{this.stack.pop();for(const id of scope.values())this.kill(id);}
  if(ok)this.record(line,"Geri dönüş",name+" tamamlandı"+(this.stack.length?"; "+this.stack.at(-1).name+" çağrısında "+line+". satırın devamına dönüldü.":"; program tamamlandı."));
  return result;
 }
 address(id){return id==null?"NULL":"0x"+(4096+id*16).toString(16).toUpperCase();}
 display(v){if(v===undefined)return "—";if(isptr(v))return this.address(v.id);if(v?.tag==="aggregate")return "struct";return typeof v==="string"?JSON.stringify(v):String(v);}
 showCell(c,depth=0){
  const item={id:c.id,name:c.name,type:typename(c.type),address:this.address(c.id),value:this.display(c.value)};
  if(depth<1&&c.children){if(Array.isArray(c.children)){item.array=c.children.slice(0,60).map(id=>this.display(this.cell(id).value));item.truncated=c.children.length>60;item.value="["+item.array.join(", ")+(item.truncated?", …":"")+"]";}else{item.fields=Object.fromEntries(Object.entries(c.children).map(([k,id])=>{const child=this.cell(id);return [k,{value:this.display(child.value),target:isptr(child.value)?child.value.id:null}]}));item.value="struct";}}
  if(isptr(c.value)){item.target=c.value.id;item.pointer=true;item.dangling=c.value.id!==null&&!this.cells.get(c.value.id)?.alive;}return item;
 }
 record(line,event,description){
  this.line=line;if(this.frames.length>=limits.frames)this.fail("Animasyon adım sınırı aşıldı. Daha küçük bir örnek kullan.",line);
  const stack=this.stack.map(f=>({name:f.name,callLine:f.line,variables:[...f.scopes.flatMap(s=>[...s.entries()])].slice(-24).map(([n,id])=>({...this.showCell(this.cell(id)),name:n}))}));
  const memory=[];for(const c of this.cells.values())if(c.alive&&c.type.kind==="struct"&&memory.length<75)memory.push(this.showCell(c));
  const globals=[...this.global.entries()].slice(0,24).map(([n,id])=>({...this.showCell(this.cell(id)),name:n}));
  const snapshot={line:Math.max(1,line)-1,event,description,stack,memory,globals,output:this.output,operations:this.ops};this.traceBytes+=JSON.stringify(snapshot).length;if(this.traceBytes>10000000)this.fail("Animasyon bellek bütçesi aşıldı. Daha küçük bir örnek kullan.",line);this.frames.push(snapshot);
 }
 run(){try{for(const d of this.p.globals)this.statement(d);this.returnValue=this.call("main",[],1);return {frames:this.frames,output:this.output,exitCode:this.returnValue,error:null,operations:this.ops};}catch(e){if(e&&Object.hasOwn(e,"exit"))return {frames:this.frames,output:this.output,exitCode:e.exit,error:null,operations:this.ops};const error=e instanceof CError?e:new CError(e instanceof RangeError?"Yürütme sınırı aşıldı.":String(e.message||e),this.line);return {frames:this.frames,output:this.output,error:{message:error.message,line:error.line,phase:error.phase},operations:this.ops};}}
}
export function runC(source,input="",opts={}){
 try{if(String(input??"").length>12000)throw new CError("stdin en fazla 12.000 karakter olabilir.");return new VM(parseC(source),input,opts).run();}catch(e){const err=e instanceof CError?e:new CError(String(e.message||e),1,"Sözdizimi");return {frames:[],output:"",error:{message:err.message,line:err.line,phase:err.phase},operations:0};}
}
