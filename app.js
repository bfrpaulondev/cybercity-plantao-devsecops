"use strict";
const $=id=>document.getElementById(id), root=$("screen"), missions=globalThis.MISSIONS, key="cybercity-plantao:v1";
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function safe(t){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function save(){try{localStorage.setItem(key,JSON.stringify(record))}catch{$("offline-status").textContent="Este navegador não permitiu salvar o progresso."}}
let record=read(), run=null, deferred=null;
const done=()=>missions.slice(0,6).filter((_,i)=>Number.isInteger(record[i])).length;
const rank=n=>n===3?"SSS":n===2?"S":n===1?"A":"Em treino";
const choose=(selector,fn)=>root.querySelectorAll(selector).forEach(x=>x.onclick=()=>fn(x));
const syncFocus=()=>{root.focus();window.scrollTo(0,0)};
function map(focus=true){
 run=null; const n=done(), active=missions.findIndex((_,i)=>i<6&&!Number.isInteger(record[i]));
 root.innerHTML='<section class="hero"><p class="eyebrow">SIMULADOR · VAGA 15519</p><h1>Assuma o plantão.</h1><p>Investigue incidentes, teste suas decisões e aprenda a explicar seu raciocínio como numa entrevista DevSecOps.</p><button class="primary" id="resume">'+(n===6?'Jogar o plantão final':n?'Continuar treino':'Entrar no primeiro chamado')+'</button></section><div class="headerrow"><h2>Mapa do plantão</h2><span class="mono">'+n+'/6 missões concluídas</span></div><div class="barline" role="progressbar" aria-label="Missões concluídas" aria-valuemin="0" aria-valuemax="6" aria-valuenow="'+n+'"><span style="width:'+n/6*100+'%"></span></div><div class="grid">'+missions.map((m,i)=>'<button class="mission '+(i===6?'wide':'')+'" data-level="'+i+'" '+(i===6&&n<6?'disabled':'')+'><span class="tag">'+safe(m.icon+' '+m.tag+' · '+m.time)+'</span><strong>'+safe(m.title)+'</strong><small>'+safe(i===6&&n<6?"Libera após as seis missões":m.brief)+'</small>'+(Number.isInteger(record[i])?'<span class="badge">Rank '+rank(record[i])+'</span>':'')+'</button>').join("")+'</div>';
 $("resume").onclick=()=>begin(active<0?6:active);
 choose("[data-level]",x=>begin(Number(x.dataset.level)));if(focus)syncFocus();
}
function order(){const a=[0,1,2];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function begin(i){if(!missions[i]||(i===6&&done()!==6))return;run={i,s:0,good:0,picked:null,seenWrong:false,order:order(),node:0};caseScreen();syncFocus()}
function caseScreen(){
 const m=missions[run.i],n=run.i+1;
 root.innerHTML='<button class="quiet" id="back">Mapa do plantão</button><div class="casehead"><p class="eyebrow">'+safe(m.tag+' / '+m.time)+'</p><h1>'+safe(m.title)+'</h1><p class="intro">'+safe(m.brief)+'</p></div><div class="case"><section class="panel" aria-label="Minivídeo e diagrama"><h2>Entenda o cenário</h2><video controls playsinline preload="none" poster="./media/m'+n+'.jpg" src="./media/m'+n+'.mp4" aria-label="Minivídeo legendado sobre '+safe(m.title)+'"></video><div class="nodes">'+m.scene.map((x,i)=>'<button class="node" data-node="'+i+'" aria-pressed="false">'+safe(x)+'</button>').join("")+'</div><div class="caption" id="node-detail" aria-live="polite"></div><details><summary>Ler a transcrição do vídeo</summary>'+m.captions.map(c=>'<p><strong>'+safe(c[0])+':</strong> '+safe(c[1])+'</p>').join("")+'</details></section><section class="panel" id="step"></section><section class="panel wide" id="lab"></section></div>';
 $("back").onclick=()=>map();
 choose("[data-node]",b=>node(Number(b.dataset.node)));
 node(0);step();bench();
}
function bench(){
 const lab=globalThis.LABS[run.i];
 $("lab").innerHTML='<h2>'+safe(lab.title)+'</h2><p class="muted">Bancada opcional · dados fictícios</p><div class="controls">'+lab.controls.map(([label,values],i)=>'<label>'+safe(label)+'<select data-sim="'+i+'">'+values.map((v,j)=>'<option value="'+j+'">'+safe(v)+'</option>').join("")+'</select></label>').join("")+'</div><button class="quiet" id="labrun">'+safe(lab.label)+'</button><pre id="laboutput" aria-live="polite">Aguardando simulação.</pre>';
 $("labrun").onclick=()=>{$("laboutput").textContent=lab.run(Array.from(root.querySelectorAll("[data-sim]"),n=>Number(n.value)))};
}
function node(i){
 run.node=i;const c=missions[run.i].captions[i]; root.querySelectorAll("[data-node]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.node)===i)));$("node-detail").innerHTML="<strong>"+safe(c[0])+"</strong><br>"+safe(c[1]);
}
function step(focus=false){
 const q=missions[run.i].steps[run.s],picked=run.picked,correct=picked===0;
 $("step").innerHTML='<p class="eyebrow">DECISÃO '+(run.s+1)+' DE 3</p><h2 id="question" tabindex="-1">'+safe(q.q)+'</h2><pre aria-label="Evidências">'+safe(q.log)+'</pre><div class="answers">'+run.order.map((n,i)=>'<button data-answer="'+n+'" class="answer '+(picked===n?(correct?"ok":"wrong"):"")+'" '+(picked!==null?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+safe(q.a[n])+'</button>').join("")+'</div>'+(picked===null?'':'<div class="feedback '+(correct?'':'bad')+'" role="status">'+(correct?safe(q.why):'Essa ação não resolve a evidência principal. Releia o painel e tente outra decisão.')+'</div><button id="next" class="primary">'+(correct?(run.s===2?'Revisar a missão':'Próxima decisão'):'Tentar de novo')+'</button>');
 choose("[data-answer]",b=>{if(run.picked!==null)return;run.picked=Number(b.dataset.answer);if(run.picked!==0)run.seenWrong=true;else if(!run.seenWrong)run.good++;step();$("next").focus()});
 if(picked!==null)$("next").onclick=()=>{if(!correct){run.picked=null;step(true);return}if(run.s===2){review();return}run.s++;run.order=order();run.picked=null;run.seenWrong=false;step(true)};
 if(focus)$("question").focus();
}
function review(){
 const {i,good}=run,m=missions[i];record[i]=Math.max(record[i]??0,good);save();
 root.innerHTML='<div class="finalgrid"><button id="back" class="quiet">Mapa do plantão</button><section class="panel"><p class="eyebrow">MISSÃO CONCLUÍDA</p><h1>'+safe(m.title)+'</h1><div class="score">'+good+'/3</div><p>Decisões corretas na primeira tentativa · Rank '+rank(good)+'</p><p><strong>Entregável:</strong> '+safe(m.artifact)+'</p></section><section class="panel"><h2>Entrevista sem cola</h2><p>'+safe(m.ask)+'</p><p class="muted">Responda em voz alta antes de abrir o modelo. Não é preciso usar o microfone.</p><details><summary>Revelar resposta-modelo</summary><p>'+safe(m.model)+'</p></details><p class="mantra">'+safe(m.mantra)+'</p><button class="quiet" id="replay">Rejogar missão</button></section></div>';
 $("back").onclick=()=>map();$("replay").onclick=()=>begin(i);syncFocus();
}
$("home").onclick=e=>{e.preventDefault();map()};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e});
$("install").onclick=async()=>{if(deferred){await deferred.prompt();deferred=null}else $("how").showModal()};
const status=t=>$("offline-status").textContent=t;
if("serviceWorker" in navigator){
 navigator.serviceWorker.addEventListener("message",e=>{const v=e.data||{};if(v.type==="offline-progress"){status("Baixando vídeos: "+v.loaded+"/7")}if(v.type==="offline-result"){$("offline").disabled=false;status(v.ok?"Conteúdo e vídeos salvos neste aparelho.":"Não foi possível baixar tudo. Confira a conexão e tente de novo.")}});
 const service=navigator.serviceWorker.register("./sw.js");
 service.catch(()=>status("O navegador não conseguiu habilitar o modo offline."));
 $("offline").onclick=async()=>{try{await service;$("offline").disabled=true;status("Preparando download…");(await navigator.serviceWorker.ready).active.postMessage({type:"save-videos"})}catch{$("offline").disabled=false;status("Modo offline indisponível neste navegador.")}};
}else{$("offline").disabled=true;status("Modo offline indisponível neste navegador.")}
map(false);
