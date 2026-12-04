const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const el=()=>({innerHTML:'',attrs:{},focus(){},setAttribute(k,v){this.attrs[k]=v},showModal(){this.shown=true}});
const ids=new Map(),sels={};
const element=id=>{if(!ids.has(id))ids.set(id,el());return ids.get(id)};
element("screen").querySelectorAll=(s)=>sels[s]??[];
const mem={};
const c=vm.createContext({navigator:{},document:{getElementById:element},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v}});
for(const f of ['missions.js','labs.js','app.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const get=s=>vm.runInContext(s,c);
assert.equal(get('done()'),0);
assert.equal(get('begin(6);run'),null);
for(let i=0;i<7;i++){
 sels['[data-node]']=[0,1,2,3].map(node=>({...el(),dataset:{node:String(node)}}));
 sels['[data-answer]']=[0,1,2].map(answer=>({...el(),dataset:{answer:String(answer)}}));
 sels['[data-sim]']=[{value:"0"},{value:"0"}];
 get('begin('+i+')');assert.match(element("screen").innerHTML,/minivídeo/i);
 sels['[data-node]'][2].onclick();
 assert.equal(sels['[data-node]'][2].attrs['aria-pressed'],'true');
 element('labrun').onclick();
 assert.ok(element('laboutput').textContent.length>20);
 for(let step=0;step<3;step++){
  if(i===0&&step===0){sels['[data-answer]'][1].onclick();assert.match(element('step').innerHTML,/Tentar de novo/);element('next').onclick();}
  sels['[data-answer]'][0].onclick();element('next').onclick();
 }
 assert.match(element("screen").innerHTML,new RegExp((i===0?2:3)+'/3'));
 assert.equal(get('read()['+i+']'),i===0?2:3);
 element('back').onclick();
}
assert.equal(get("done()"),6);
assert.match(element("screen").innerHTML,/6\/6/);
get('begin(0)');for(let s=0;s<3;s++){sels['[data-answer]'][0].onclick();element('next').onclick()}
assert.equal(get('read()[0]'),3);
assert.match(get('LABS[1].run([2])'),/1 perdido/);
assert.match(get('LABS[2].run([1])'),/uma vez/);
assert.match(get('LABS[3].run([1,0])'),/timeout/);
assert.match(get('LABS[3].run([1,1])'),/403/);
assert.match(get('LABS[5].run([1,0])'),/bloqueado/);
assert.match(get('LABS[5].run([1,1])'),/revisão/);
const handlers={},added=[];
const scope='https://example.github.io/cybercity-plantao-devsecops/';
const cache={addAll:async x=>{for(const p of x)assert.ok(fs.existsSync(p==='./'?'./index.html':p),p)},match:async()=>new Response(new Uint8Array(8192),{headers:{'Content-Type':'video/mp4'}}), add:async x=>added.push(x)};
const sw=vm.createContext({URL,Response,self:{registration:{scope},addEventListener:(k,v)=>handlers[k]=v,skipWaiting(){},clients:{claim(){}}},caches:{open:async()=>cache}});
vm.runInContext(fs.readFileSync('sw.js','utf8'),sw);
(async()=>{
 let task;
 handlers.install({waitUntil:p=>task=p});await task;
 const a=await vm.runInContext('range(new Response(new Uint8Array(8192)),"bytes=0-1023")',sw);
 assert.equal(a.status,206);assert.equal((await a.arrayBuffer()).byteLength,1024);
 const b=await vm.runInContext('range(new Response(new Uint8Array(8192)),"bytes=20000-25000")',sw);
 assert.equal(b.status,416);
 assert.equal(JSON.parse(fs.readFileSync('manifest.webmanifest')).scope,'./');
 console.log('OK: 7 missions, 21 decisions, retry, all benches, scoring, persisted progress, cache files, media ranges, repository scope.');
})().catch(e=>{console.error(e);process.exitCode=1});
