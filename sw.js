"use strict";
const CACHE="cybercity-plantao-v1";
const VIDEOS=Array.from({length:7},(_,i)=>"./media/m"+(i+1)+".mp4");
const CORE=["./","./index.html","./style.css","./app.js","./missions.js","./labs.js","./manifest.webmanifest","./media/city.svg","./media/icon-192.png","./media/icon-512.png",...VIDEOS.map(x=>x.replace(".mp4",".jpg"))];
const uri=p=>new URL(p,self.registration.scope).href;
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(x=>x.startsWith("cybercity-plantao-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("message",e=>{
 if(e.data?.type!=="save-videos")return;
 e.waitUntil((async()=>{
  try{const c=await caches.open(CACHE);let n=0;for(const p of VIDEOS){if(!await c.match(uri(p)))await c.add(uri(p));e.source?.postMessage({type:"offline-progress",loaded:++n})}
   e.source?.postMessage({type:"offline-result",ok:true});
  }catch{e.source?.postMessage({type:"offline-result",ok:false})}
 })());
});
async function range(hit,header){
 const b=await hit.arrayBuffer(),m=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+b.byteLength}});
 let start=m[1]?Number(m[1]):Math.max(0,b.byteLength-Number(m[2]));
 let end=m[1]&&m[2]?Math.min(Number(m[2]),b.byteLength-1):b.byteLength-1;
 if(start>=b.byteLength||end<start)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+b.byteLength}});
 return new Response(b.slice(start,end+1),{status:206,headers:{"Content-Range":"bytes "+start+"-"+end+"/"+b.byteLength,"Content-Length":String(end-start+1),"Accept-Ranges":"bytes","Content-Type":hit.headers.get("Content-Type")||"video/mp4"}});
}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET"||!r.url.startsWith(self.registration.scope))return;
 const known=[...CORE,...VIDEOS].some(p=>uri(p)===r.url);
 if(r.mode!=="navigate"&&!known)return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(r.mode==="navigate"){
   try{return await fetch(r)}catch{return await c.match(uri("./index.html"))||Response.error()}
  }
  const hit=await c.match(r.url);
  if(r.headers.has("Range"))return hit?range(hit,r.headers.get("Range")):fetch(r);
  return hit||fetch(r);
 })());
});
