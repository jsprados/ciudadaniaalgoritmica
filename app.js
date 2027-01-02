const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const url=u=>/^https:\/\//.test(u||"")?esc(u):"";
const cById=id=>C.find(c=>c.id===id);
const calma=matchMedia("(prefers-reduced-motion: reduce)");
const hoy=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const fch=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const dias=s=>Math.round((fch(s)-hoy())/864e5);
const larga=s=>fch(s).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
const dec=(n,k=1)=>n.toLocaleString("es-ES",{maximumFractionDigits:k,minimumFractionDigits:k});
const KEY="ciudadania-algoritmica-v1";
const S=window.__ca??={modo:"mias",w:{t:60,s:60,n:30},temas:[],quiz:{},labs:{},log:{},mis:{},perm:{},qi:0};
/* k: clave estable de cada entrada, igual en los dos idiomas */
const loc=j=>({...j,metodo:LANG==="es"?j.metodo:j.metodo_en||j.metodo,...Object.fromEntries(["novedades","plazos","normativa","articulos","fuentes","cambios"].map(k=>[k,(j[k]||[]).map(x=>({...x,...(LANG==="es"?{}:x.en||{}),k:x.id||x.fecha+"|"+x.titulo}))]))});
let N=loc(JSON.parse($("#novedades-base").textContent));
const guardar=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------- perfil ---------- */
const puntos=id=>{const q=QUIZ.map((x,i)=>[x,i]).filter(([x])=>x.c===id);const r=q.filter(([,i])=>S.quiz[i]!=null);return r.length<q.length?null:r.reduce((a,[x,i])=>a+x.o[S.quiz[i]][1],0)};
const nivel=id=>{const p=puntos(id);let n=p!=null&&p>=3?1:0;if(S.log[id])n=S.mis[id]?3:2;return n};
/* orden de las opciones: al azar para cada persona, estable hasta que empieza de cero */
const mezcla=n=>{const x=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
const permuta=i=>{const p=S.perm[i];return Array.isArray(p)&&p.length===QUIZ[i].o.length?p:S.perm[i]=mezcla(QUIZ[i].o.length)};
const hayPerfil=()=>Object.keys(S.quiz).length>0||Object.keys(S.labs).length>0;
const itinerario=()=>[...C].sort((a,b)=>nivel(a.id)-nivel(b.id)||C.indexOf(a)-C.indexOf(b));
function completar(id){const nuevo=!S.labs[id];S.labs[id]=hoyISO();guardar();return nuevo}
function hoyISO(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}

/* ---------- portada ---------- */
const SOL={calibrar:{sol:.9,ps:"cada afirmación enlaza su fuente"},carta:{sol:.7,ps:"se apoya en normas enlazadas, sin revisión jurídica"},x:{sol:.6,ps:"es una simulación con datos inventados"}};
function tarjetas(){
 const labs=C.map((c,i)=>({id:"l-"+c.id,cs:[c.id],tipo:"Laboratorio",t:c.ln,r:c.ld,href:"#lab-"+c.lab,f:"2026-12-23",...SOL[c.lab]||SOL.x,eng:[.75,.6,.8,.4,.35,.2][i],
  g:["Lo que TU móvil sabe de ti te va a helar la sangre","Solo el 3 % supera este test (inventado)","Tus amigos te están delatando ahora mismo","El truco que tu banco no quiere que uses","¿Tú le quitarías la ayuda a esta familia?","Un algoritmo gobierna tu barrio y nadie habla de ello"][i]}));
 const nov=N.novedades.slice(0,4).map((x,i)=>({id:"n-"+x.id,cs:x.competencias,tipo:"Novedad",t:x.titulo,r:x.resumen,href:"#agenda",f:x.fecha,sol:x.secundaria?.6:.95,ps:x.secundaria?"se apoya en una fuente secundaria":"enlaza la fuente original",eng:[.95,.85,.55,.7][i],g:x.enganche||x.titulo}));
 return [...labs,...nov];
}
const nov01=f=>Math.max(0,Math.min(1,1+dias(f)/90));
function puntuar(k){
 const rel=!S.temas.length?.5:k.cs.some(c=>S.temas.includes(c))?1:.1, n=nov01(k.f);
 if(S.modo==="enganche")return{v:k.eng,por:"Porque retiene la atención. Tus intereses y la calidad no cuentan."};
 if(S.modo==="fecha")return{v:n,por:"Por fecha: "+larga(k.f)+". Nada más."};
 const {t,s,n:b}=S.w,tot=t+s+b||1, p=[[t*rel/tot,"tus temas"],[s*k.sol/tot,"solidez"],[b*n/tot,"novedad"]];
 const v=p.reduce((a,x)=>a+x[0],0), top=[...p].sort((a,x)=>x[0]-a[0])[0];
 return{v,por:v?`Lo que más ha pesado: ${top[1]} (${Math.round(100*top[0]/v)} % de su puntuación).`:"Has puesto todo a cero: el orden es arbitrario."};
}
const orden=()=>tarjetas().map(k=>({...k,p:puntuar(k)})).sort((a,b)=>b.p.v-a.p.v||a.id.localeCompare(b.id));
function pintarMuro(){
 const caja=$("#muro");if(!caja)return;
 const antes=Object.fromEntries($$("[data-k]",caja).map(e=>[e.dataset.k,e.getBoundingClientRect().top]));
 const o=orden(),eng=S.modo==="enganche";
 const abierto=$("[data-k] details[open]",caja)?.closest("[data-k]").dataset.k;
 caja.innerHTML=o.slice(0,5).map((k,i)=>`<li data-k="${esc(k.id)}"><span class="pos" aria-hidden="true">${i+1}</span><div><a class="tit" href="${k.href}">${eng?`<mark>${esc(k.g)}</mark>`:esc(k.t)}</a><p class="res">${esc(k.r)}</p><details${abierto===k.id?" open":""}><summary><span class="barra" aria-hidden="true"><i style="width:${Math.round(k.p.v*100)}%"></i></span>¿Por qué la veo?</summary><p>${esc(k.p.por)} Puntuación: ${Math.round(k.p.v*100)} de 100.</p>${eng?`<p>Gancho: ${Math.round(k.eng*100)} de 100. Es un valor inventado para esta caricatura.</p>`:S.modo==="mias"?`<p>Solidez: ${Math.round(k.sol*100)} de 100, asignada a mano: ${esc(k.ps)}.</p>`:""}</details></div></li>`).join("");
 $("#fuera").innerHTML=o.slice(5).map(k=>`<li><a href="${k.href}">${esc(k.t)}</a></li>`).join("");
 $("#nfuera").textContent=o.length-5;
 $("#expl").textContent={mias:"Mandas tú: mueve las palancas y el orden cambia.",enganche:"Ahora manda la atención. Los mismos contenidos, con otros titulares y otro orden.",fecha:"Lo último, primero. Sin personalizar."}[S.modo];
 $("#palancas").disabled=S.modo!=="mias";
 $$("[data-modo]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.modo===S.modo));
 $$("[data-w]").forEach(r=>{r.value=S.w[r.dataset.w];r.nextElementSibling.textContent=S.w[r.dataset.w]});
 $$("[data-tema]").forEach(b=>b.setAttribute("aria-pressed",S.temas.includes(b.dataset.tema)));
 if(!calma.matches)$$("[data-k]",caja).forEach(e=>{const a=antes[e.dataset.k],b=e.getBoundingClientRect().top;if(a!=null&&Math.abs(a-b)>2)e.animate([{transform:`translateY(${a-b}px)`},{transform:"none"}],{duration:380,easing:"cubic-bezier(.2,.8,.2,1)"})});
}
function vInicio(){
 const d=Math.floor((hoy()-new Date(hoy().getFullYear(),0,0))/864e5), r=RETOS[d%RETOS.length], pr=proximos()[0], sig=itinerario()[0];
 return `<section class="hero"><div class="lema"><h1 tabindex="-1">Entiende los algoritmos que te clasifican. Aprende a responderles.</h1>
 <p class="lead">Esta portada también la ordena un algoritmo. La diferencia es que aquí <mark>puedes ver sus reglas y cambiarlas</mark>.</p>
 <div class="mandos" role="group" aria-label="Reglas de la portada">
 <div class="seg">${[["mias","Mis reglas"],["enganche","Modo plataforma"],["fecha","Por fecha"]].map(([k,t])=>`<button type="button" data-modo="${k}">${t}</button>`).join("")}</div>
 <p id="expl" class="peq" aria-live="polite"></p>
 <fieldset id="palancas"><legend class="vh">Palancas</legend>
 ${[["t","Que trate de mis temas"],["s","Que sea sólido"],["n","Que sea reciente"]].map(([k,t])=>`<div class="pal"><label for="pal-${k}">${t}</label><input type="range" id="pal-${k}" min="0" max="100" step="5" data-w="${k}"><output for="pal-${k}"></output></div>`).join("")}
 <p class="peq temas-t">Mis temas</p><div class="chips">${C.map(c=>`<button type="button" data-tema="${c.id}">${c.n}</button>`).join("")}</div></fieldset></div></div>
 <div class="feed"><h2 class="feed-t">Tu portada, ahora</h2><ol id="muro"></ol><details class="fuera"><summary>Has dejado de ver <b id="nfuera"></b> contenidos</summary><ul id="fuera"></ul></details></div></section>
 <section class="banda"><div><h2>${hayPerfil()?"Sigue por aquí":"¿Por dónde empiezo?"}</h2><p>${hayPerfil()?`Lo siguiente en tu itinerario es <b>${sig.n.toLowerCase()}</b>: ${sig.q}`:"Doce situaciones cotidianas. Al terminar tendrás una pista de por dónde seguir."}</p><a class="btn" href="${hayPerfil()?"#lab-"+sig.lab:"#perfil"}">${hayPerfil()?"Abrir "+sig.ln:"Descubrir mi punto de partida"}</a></div>
 <div><h2>Reto de hoy</h2><p>${esc(r[1])}</p><p class="peq">Practicas ${cById(r[0]).n.toLowerCase()}. Mañana, otro.</p></div>
 ${pr?`<div><h2>Puedes opinar hasta el ${fch(pr.fecha).toLocaleDateString("es-ES",{day:"numeric",month:"long"})}</h2><p>${esc(pr.titulo)}. ${quedan(pr.fecha)}.</p><a href="#agenda">Ver la agenda</a></div>`:""}</section>
 ${avisoVis()}<section><h2>Seis competencias, seis preguntas</h2><ul class="preg">${C.map(c=>`<li><a href="#lab-${c.lab}"><b>${c.n}</b><span class="pq">${c.q}</span><span class="pl">${c.ln}, ${c.min} min</span></a></li>`).join("")}</ul></section>
 <section><h2>${H.bloque}</h2><p>${H.bloqueD}</p>${listaH(H.lista.map(x=>x[0]))}</section>`;
}
const proximos=()=>N.plazos.filter(p=>p.tipo==="consulta"&&dias(p.fecha)>=0).sort((a,b)=>fch(a.fecha)-fch(b.fecha));
const quedan=f=>{const n=dias(f);return n===0?"Termina hoy":n===1?"Queda 1 día":n>1?`Quedan ${n.toLocaleString("es-ES")} días`:"Terminado"};
function eInicio(m){
 m.addEventListener("click",e=>{const b=e.target.closest("[data-modo],[data-tema]");if(!b)return;if(b.dataset.modo)S.modo=b.dataset.modo;else{const t=b.dataset.tema;S.temas=S.temas.includes(t)?S.temas.filter(x=>x!==t):[...S.temas,t]}guardar();pintarMuro()});
 m.addEventListener("input",e=>{const k=e.target.dataset.w;if(k){S.w[k]=+e.target.value;guardar();pintarMuro()}});
 pintarMuro();
}

/* ---------- punto de partida ---------- */
const apoyo=f=>f?`<p class="peq">Fuente: ${fq(f)}</p>`:"";
function vPerfil(){return `<h1 tabindex="-1">Mi punto de partida</h1><div id="pf"></div>`}
function ePerfil(m){
 const box=$("#pf",m);
 const pinta=foco=>{
  const hechas=Object.keys(S.quiz).length;
  if(hechas<QUIZ.length&&!S.ver){
   while(S.quiz[S.qi]!=null&&!S.rev)S.qi=(S.qi+1)%QUIZ.length;
   const q=QUIZ[S.qi],r=S.quiz[S.qi];
   box.innerHTML=`${S.aviso?`<p class="estado">Hemos rehecho el test porque se podía acertar sin leer. Tus respuestas anteriores no se conservan; tus laboratorios, sí.</p>`:""}${S.qi?"":`<p class="intro">Responde a doce situaciones con algoritmos e inteligencia artificial, desde buscar piso hasta que te denieguen una ayuda. Con cada una aprenderás qué respuesta es la más completa y por qué. Al final tendrás un carné con tu nivel en seis competencias y sabrás por qué laboratorio empezar. Tus respuestas se guardan solo en tu navegador.</p>`}<div class="quiz"><p class="peq">Situación ${S.qi+1} de ${QUIZ.length}</p><div class="prog" aria-hidden="true">${QUIZ.map((_,i)=>`<i class="${S.quiz[i]!=null?"si":""}${i===S.qi?" ya":""}"></i>`).join("")}</div>
   <h2 tabindex="-1" id="qt">${q.t}</h2><div class="ops">${permuta(S.qi).map(i=>[q.o[i],i]).map(([o,i])=>`<button type="button" data-o="${i}" ${r!=null?"disabled":""} class="${r===i?"el":""} ${r!=null&&o[1]===2?"ok":""}">${o[0]}${r!=null&&o[1]===2?`<small>La respuesta más completa</small>`:r===i?`<small>Tu respuesta</small>`:""}</button>`).join("")}</div>
   <div aria-live="polite">${r!=null?`<div class="fb"><p>${q.o[r][2]}</p>${q.o[r][1]<2?`<p>${q.o.find(o=>o[1]===2)[2]}</p>`:""}${apoyo(q.f)}<button type="button" class="btn" data-sig>${hechas<QUIZ.length?"Siguiente":"Ver mi carné"}</button></div>`:""}</div>
   ${hayPerfil()?`<button type="button" class="enl" data-ver>Ver mi carné sin terminar</button>`:""}</div>`;
   if(foco)$(foco,box)?.focus();return;
  }
  const it=itinerario(), falta=QUIZ.length-hechas;
  box.innerHTML=`<p class="lead">${falta?`${falta===1?"Te falta 1 situación":`Te faltan ${falta} situaciones`}, así que este carné está incompleto.`:"Este es tu retrato de hoy. Cambia cuando practicas."}</p>
  <div class="dos"><div class="carne"><div class="cab"><b>Carné de ciudadanía algorítmica</b><span class="peq">Vive solo en este navegador</span></div>
  ${C.map(c=>{const n=nivel(c.id);return `<div class="fila"><div><b>${c.n}</b><span>${puntos(c.id)==null&&!S.log[c.id]?"Sin datos todavía":NIV[n]}${S.labs[c.id]&&!S.log[c.id]?". Reto del laboratorio pendiente":""}</span></div><div class="esc" role="img" aria-label="Nivel ${n} de 3">${[1,2,3].map(i=>`<i class="${n>=i?"on":""}"></i>`).join("")}</div><div class="sello ${S.log[c.id]?"on":S.labs[c.id]?"on med":""}">${S.labs[c.id]?`<svg viewBox="0 0 60 60" role="img" aria-label="${S.log[c.id]?"Reto conseguido":"Laboratorio hecho, reto pendiente"}"><circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="20"/><text x="30" y="28">${S.log[c.id]?"LOGRADO":"HECHO"}</text><text x="30" y="38">${(S.log[c.id]||S.labs[c.id]).slice(8)}/${(S.log[c.id]||S.labs[c.id]).slice(5,7)}</text></svg>`:""}</div></div>`}).join("")}
  </div><div><h2>Tu itinerario</h2>${it.every(c=>S.log[c.id])?"<p>Has conseguido los seis retos. Lo que queda está fuera de la pantalla: las misiones.</p>":""}<ol class="iti">${it.filter(c=>!S.log[c.id]).slice(0,3).map(c=>`<li><b>${c.n}.</b> <a href="#lab-${c.lab}">${c.ln}</a>${/[?!]$/.test(c.ln)?"":"."} ${c.ld}</li>`).join("")}</ol>
  <h2>Misiones fuera de la pantalla</h2><p class="peq">El último nivel no se consigue contestando. Marca una misión cuando la hayas hecho de verdad.</p>
  ${C.map(c=>`<label class="chk"><input type="checkbox" data-m="${c.id}" ${S.mis[c.id]?"checked":""}><span><b>${c.n}.</b> ${c.mision}</span></label>`).join("")}</div></div>
  <div class="acc">${falta?`<button type="button" class="btn" data-seg>Seguir con las situaciones</button>`:""}<button type="button" class="btn sec" data-cop>Copiar mi resultado</button><button type="button" class="enl" data-borra>Empezar de cero</button><span role="status" id="pst"></span></div>
  <p class="peq nota">Orientativo. Las preguntas y los niveles son una propuesta sin validar con población real: sirven para elegir por dónde seguir, no para calificar a nadie. Respondiendo al azar, casi nueve de cada diez personas tendrían algún «Reconozco».</p>`;
  if(foco)$("h1",m).focus();
 };
 m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.o!=null){S.quiz[S.qi]=+d.o;delete S.aviso;S.rev=true;guardar();const o=[S.ver];S.ver=false;pintaSiempre();$("[data-sig]",box)?.focus();}
  else if("sig" in d){S.rev=false;guardar();pinta("#qt");window.scrollTo(0,0)}
  else if("ver" in d){S.ver=true;S.rev=false;pinta("h1")}
  else if("seg" in d){S.ver=false;S.rev=false;pinta("#qt")}
  else if("borra" in d){if(b.dataset.ok){S.quiz={};S.labs={};S.log={};S.mis={};S.perm={};S.extra={};delete S.aviso;S.qi=0;S.ver=S.rev=false;guardar();pinta("#qt")}else{b.dataset.ok=1;b.textContent="¿Borrar todo? Pulsa otra vez"}}
  else if("cop" in d)copiar("Mi carné de ciudadanía algorítmica\n"+C.map(c=>`${c.n}: ${NIV[nivel(c.id)]}`).join("\n")+"\nOrientativo, sin validar.",$("#pst"));
 });
 m.addEventListener("change",e=>{const k=e.target.dataset.m;if(k){if(e.target.checked)S.mis[k]=hoyISO();else delete S.mis[k];guardar();const y=scrollY;pinta();window.scrollTo(0,y);$(`[data-m="${k}"]`,box).focus({preventScroll:true});$("#pst").textContent=e.target.checked&&nivel(k)<2?"Anotada. Subirá tu nivel cuando consigas también el reto del laboratorio.":""}});
 /* la última respuesta debe enseñar su explicación antes de pasar al carné */
 const pintaSiempre=()=>{const todas=Object.keys(S.quiz).length===QUIZ.length;if(!todas)return pinta();const i=S.qi,g=S.quiz[i];const q=QUIZ[i];
  $$("[data-o]",box).forEach(b=>{const j=+b.dataset.o;b.disabled=true;if(j===g)b.classList.add("el");if(q.o[j][1]===2)b.classList.add("ok")});
  $("[aria-live]",box).innerHTML=`<div class="fb"><p>${q.o[g][2]}</p>${q.o[g][1]<2?`<p>${q.o.find(o=>o[1]===2)[2]}</p>`:""}${apoyo(q.f)}<button type="button" class="btn" data-sig>Ver mi carné</button></div>`;};
 S.rev=false;S.ver=false;pinta();
}
async function copiar(t,st){try{await navigator.clipboard.writeText(t);st.textContent="Copiado."}catch(e){st.textContent="Tu navegador no deja copiar. Selecciona el texto a mano."}}

/* ---------- laboratorios ---------- */
function vLabs(){return `<h1 tabindex="-1">Laboratorio</h1><p class="lead">Seis simulaciones para tocar. Cada una tiene un reto: terminarla no basta para conseguir el sello.</p><ul class="labs">${C.map(c=>`<li><a href="#lab-${c.lab}"><span class="mini">${MINI[c.lab]}</span><b>${c.ln}</b><span>${c.ld}</span><span class="peq">${c.n}, ${c.min} min${S.log[c.id]?". Conseguido":S.labs[c.id]?". Hecho, reto pendiente":""}</span></a></li>`).join("")}</ul><h2 id="mas-labs">${NL[LANG].t}</h2><p>${NL[LANG].td}</p><ul class="herr">${Object.entries(NL[LANG].lista).map(([k,[t,d,x]])=>`<li><a href="#${k}"><b>${t}</b><span>${d}</span><span class="peq">${x}${(S.extra||{})[k]?`. ${NL[LANG].he}`:""}</span></a></li>`).join("")}</ul><h2>${H.bloque}</h2>${listaH(["sentencias","sala"])}`}
const MINI={
 espejo:`<svg viewBox="0 0 120 60"><g class="v"><rect x="8" y="12" width="30" height="8"/><rect x="8" y="26" width="30" height="8"/><rect x="8" y="40" width="30" height="8"/></g><g class="a"><rect x="60" y="12" width="52" height="8"/><rect x="60" y="26" width="18" height="8"/><rect x="60" y="40" width="8" height="8"/></g></svg>`,
 calibrar:`<svg viewBox="0 0 120 60"><path class="g" d="M10 50H112M10 50L112 8"/><g class="t"><circle cx="38" cy="24" r="6"/><circle cx="68" cy="16" r="6"/></g><circle class="v" cx="92" cy="17" r="6"/></svg>`,
 red:`<svg viewBox="0 0 120 60"><path class="g" d="M20 30L55 12L95 26L58 48Z M55 12L58 48"/><g class="v"><circle cx="20" cy="30" r="8"/><circle cx="55" cy="12" r="8"/><circle cx="95" cy="26" r="8"/></g><circle class="a" cx="58" cy="48" r="8"/></svg>`,
 carta:`<svg viewBox="0 0 120 60"><rect class="o" x="38" y="5" width="44" height="50"/><path class="g" d="M45 16H74M45 24H70M45 32H74"/><circle class="tl" cx="68" cy="44" r="7"/></svg>`,
 linea:`<svg viewBox="0 0 120 60"><g class="v"><circle cx="70" cy="50" r="4"/><circle cx="82" cy="50" r="4"/><circle cx="82" cy="40" r="4"/><circle cx="94" cy="50" r="4"/><circle cx="46" cy="50" r="4"/></g><g class="t"><circle cx="22" cy="50" r="4"/><circle cx="34" cy="50" r="4"/><circle cx="34" cy="40" r="4"/><circle cx="70" cy="40" r="4"/></g><path class="k" d="M58 6V56"/></svg>`,
 asamblea:`<svg viewBox="0 0 120 60"><g class="v"><rect x="14" y="34" width="14" height="20"/><rect x="34" y="22" width="14" height="32"/><rect x="54" y="34" width="14" height="20"/></g><g class="o"><rect x="74" y="12" width="14" height="42"/><rect x="94" y="28" width="14" height="26"/></g></svg>`};
const cabLab=c=>`<nav class="miga"><a href="#laboratorio">Laboratorio</a></nav><h1 tabindex="-1">${c.ln}</h1><p class="lead">${c.q}</p>${["red","linea"].includes(c.lab)?"":`<p class="obj"><b>Tu reto:</b> ${c.reto}</p>`}`;
const finLab=c=>`<div class="fin" id="fin" role="status" hidden><h2 id="fin-t"></h2><p id="fin-p"></p><p class="acc"><a class="btn" href="#perfil">Ver mi carné</a><a href="#lab-${itinerario().find(x=>x.id!==c.id&&!S.log[x.id])?.lab||"espejo"}">Otro laboratorio</a></p></div>`;
const fin=(id,ok)=>{completar(id);if(ok&&!S.log[id]){S.log[id]=hoyISO();guardar()}const f=$("#fin"),c=cById(id),si=!!S.log[id];if(!f)return;const t=si?`Sello conseguido: ${c.n.toLowerCase()}`:"Laboratorio hecho. El reto sigue abierto",p=si?c.mision:c.reto;f.classList.toggle("med",!si);if($("#fin-t").textContent!==t){$("#fin-t").textContent=t;$("#fin-p").textContent=p}f.hidden=false};

const DEFS=["Que en ningún barrio quede fuera más de 1 de cada 10 familias que la necesitan","Que los dos barrios sufran por igual: la proporción de familias que la necesitan y quedan fuera se diferencia en 5 puntos o menos, con 30 ayudas o más","Que ninguna ayuda vaya a quien no la necesita, con 30 ayudas o más"];
const cumple=(R,i)=>R.ayudas<=46&&(i===0?R.ok:R.ayudas>=30&&(i===1?Math.abs(R.fu[0]/R.ne[0]-R.fu[1]/R.ne[1])<=.05+1e-9:R.de===0));
/* crédito de una obra: CREDITO, en datos.js y datos.en.js. En el texto para copiar, el enlace va detrás */
const credito=k=>`<p class="peq">${CREDITO[k]}</p>`,creditoTxt=k=>`${CREDITO[k].replace(/<[^>]+>/g,"")} ${CREDITO[k].match(/href="([^"]+)"/)[1]}`;
const LAB={
espejo:{v:()=>`<p>Pulsa lo que harías de verdad en diez publicaciones inventadas y mira cómo cambia, con cada toque, lo que el sistema cree de ti. Al terminar verás qué podría deducir. Aprenderás cómo construye tu perfil un algoritmo de recomendación, por qué no necesita saber quién eres y por qué puede equivocarse. Se tarda unos tres minutos.</p><div class="dos ancho"><div><div id="post"></div></div><div class="algo"><h2>Lo que el sistema cree de ti</h2><div id="mente"></div><p class="peq" id="nota">Empieza sin saber nada: cada tema tiene la misma probabilidad.</p></div></div><div id="rev"></div>`,
 e(m,c){
  let w=Object.fromEntries(TEMAS.map(t=>[t,1])),vis=[],log=[],act,t0,obj=null;
  const usa=()=>{const tot=TEMAS.reduce((a,t)=>a+w[t],0);return Object.fromEntries(TEMAS.map(t=>[t,w[t]/tot]))};
  const elige=()=>{const p=usa();let disp=POSTS.map((x,i)=>i).filter(i=>!vis.includes(i));let r=Math.random(),tema=TEMAS.at(-1);for(const t of TEMAS){r-=p[t];if(r<0){tema=t;break}}let k=disp.filter(i=>POSTS[i][0]===tema);if(!k.length)k=disp;return k[Math.floor(Math.random()*k.length)]};
  const mente=()=>{if(obj&&vis.length<10){$("#mente").innerHTML=`<p>Esta vez no lo ves, como en la vida real.</p>`;return}const p=usa();$("#mente").innerHTML=TEMAS.map(t=>`<div class="hb"><span>${t}</span><div><i style="width:${p[t]*100}%"></i></div><b>${Math.round(p[t]*100)} %</b></div>`).join("")};
  const muestra=()=>{act=elige();vis.push(act);t0=performance.now();$("#post").innerHTML=`<article class="post"><p class="peq">Publicación ${vis.length} de 10${obj?`. Tu papel: alguien a quien solo le interesa ${obj.toLowerCase()}`:""}</p><h2>${POSTS[act][1]}</h2><div class="acc"><button type="button" class="btn" data-r="1">Me interesa</button><button type="button" class="btn sec" data-r="0">Paso</button></div></article>`};
  const fila=q=>q.map(t=>`<i title="${t}">${t[0]}</i>`).join("");
  const reto=()=>{const p=usa(),o=[...TEMAS].sort((a,b)=>p[b]-p[a]),top=o[0],ok=top===obj&&p[o[0]]>p[o[1]]+1e-9;
   $("#nota").textContent="";$("#post").innerHTML=`<article class="post"><h2>${ok?"Te ha tomado por otra persona":"No se lo ha creído"}</h2><p>El sistema apuesta por <mark>${top.toLowerCase()}</mark> con un ${Math.round(p[top]*100)} %. Tu papel era ${obj.toLowerCase()}. ${ok?"Tu perfil no eres tú: son las señales que dejas.":"Fíjate en qué toques le han dado la pista equivocada."}</p><button type="button" class="btn" data-reto>Probar con otro papel</button></article>`;fin(c.id,ok)};
  const cierre=()=>{
   if(obj)return reto();
   const p=usa(),top=[...TEMAS].sort((a,b)=>p[b]-p[a])[0],lento=[...log].sort((a,b)=>b.s-a.s)[0];
   $("#post").innerHTML=`<article class="post"><h2>Diez toques han bastado</h2><p>El sistema te enseñaría <mark>${top.toLowerCase()}</mark> en ${Math.round(p[top]*100)} de cada 100 publicaciones. Empezó en 20.</p><button type="button" class="enl" data-otra>Repetir con otra personalidad</button></article>`;
   $("#rev").innerHTML=`<div class="tres"><div><h2>Lo que elegiste</h2><p>${log.filter(x=>x.r).length===1?"1 publicación que te interesaba":log.filter(x=>x.r).length+" publicaciones que te interesaban"} y ${log.filter(x=>!x.r).length} que no.</p></div><div><h2>Lo que además se midió</h2><p>Tardaste ${dec(lento.s)} segundos en «${POSTS[lento.i][1]}», más que en ninguna otra. Nadie te lo dijo. Aquí no se ha enviado, pero una plataforma puede usarlo.</p></div><div><h2>Lo que podría deducir</h2><p>Al verte elegir ${top.toLowerCase()}, puede suponer ${DEDUCE[top]}. Es una suposición y puede fallar, pero se trata como un dato.</p></div></div>
   <div class="algo"><h2>Ahora cambia la regla</h2><div class="pal gr"><label for="div">Espacio reservado a lo que no esperas</label><input type="range" id="div" min="0" max="80" step="10" value="0"><output for="div">0 %</output></div><p class="peq">Tus próximas veinte publicaciones, por inicial del tema:</p><div class="tira" id="tira"></div><p id="tx" aria-live="polite"></p></div><section><h2>Ahora engáñalo</h2><p>Te damos un papel y diez publicaciones más. Haz que el sistema te confunda con esa persona, sin ver lo que va creyendo.</p><button type="button" class="btn" data-reto>Aceptar el reto</button></section>`;
   const d=()=>{const x=+$("#div").value/100,q=[];const ps=TEMAS.map(t=>[t,(1-x)*p[t]+x/5]);let ex=ps.map(([t,v])=>[t,Math.floor(v*20),(v*20)%1]);let f=20-ex.reduce((a,b)=>a+b[1],0);[...ex].sort((a,b)=>b[2]-a[2]).slice(0,f).forEach(z=>z[1]++);ex.sort((a,b)=>b[1]-a[1]).forEach(([t,n])=>{for(let i=0;i<n;i++)q.push(t)});$("#tira").innerHTML=q.map(t=>`<i class="${t===top?"top":""}">${t[0]}</i>`).join("");$("#div").nextElementSibling.textContent=Math.round(x*100)+" %";const n=q.filter(t=>t===top).length;$("#tx").textContent=`${n} de 20 son de ${top.toLowerCase()}. ${x<.3?"La plataforma acierta más y tú descubres menos.":"Verás cosas que no te interesan y alguna que no sabías que sí."}`};
   $("#div").oninput=d;d();fin(c.id,false);
  };
  m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.r!=null){const r=+b.dataset.r,t=POSTS[act][0];log.push({i:act,r,s:(performance.now()-t0)/1000});w[t]*=r?1.9:.55;mente();$("#nota").textContent=obj?"":r?`Has dicho sí a ${t.toLowerCase()}: verás más.`:`Has pasado de ${t.toLowerCase()}: verás menos.`;if(vis.length<10){muestra();$("[data-r='1']").focus({preventScroll:true})}else cierre()}
   if("otra" in b.dataset||"reto" in b.dataset){const p=usa(),top=obj||[...TEMAS].sort((x,y)=>p[y]-p[x])[0],ot=TEMAS.filter(x=>x!==top);obj="reto" in b.dataset?ot[Math.floor(Math.random()*ot.length)]:null;w=Object.fromEntries(TEMAS.map(t=>[t,1]));vis=[];log=[];$("#rev").innerHTML="";$("#nota").textContent="";$("#fin").hidden=true;mente();muestra();$("[data-r='1']").focus({preventScroll:true});$("#post").scrollIntoView({block:"center"})}});
  mente();muestra();
 }},

calibrar:{v:()=>`<p>Di si cada afirmación es verdadera o falsa y cuánta seguridad tienes. Marcar «Al azar» también es una buena respuesta si es verdad.</p><div id="cal"></div>`,
 e(m,c){
  let i=0,r=[],resp=null;const NS=[[50,"Al azar"],[70,"Más bien sí"],[90,"Casi seguro"],[100,"Pondría la mano en el fuego"]];
  const p=foco=>{const q=CLAIMS[i];$("#cal").innerHTML=`<div class="quiz"><p class="peq">Afirmación ${i+1} de ${CLAIMS.length}</p><h2 id="qt" tabindex="-1">${q[0]}</h2><div class="seg gr">${[[true,"Verdadera"],[false,"Falsa"]].map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${resp===v}">${t}</button>`).join("")}</div>
   <fieldset class="seguro" ${resp==null?"disabled":""}><legend>¿Con qué seguridad?</legend>${NS.map(([n,t])=>`<button type="button" data-n="${n}">${t}<small>${n} %</small></button>`).join("")}</fieldset></div>`;if(foco)$("#qt").focus()};
  const fb=()=>{const q=CLAIMS[i],x=r[i],ok=x.v===q[1];$("#cal").innerHTML=`<div class="quiz"><p class="peq">Afirmación ${i+1} de ${CLAIMS.length}</p><h2>${q[0]}</h2><div class="fb" role="status"><p><b>${ok?"Has acertado":"No era así"}: es ${q[1]?"verdadera":"falsa"}.</b> ${!ok&&x.n>=90?"Tenías mucha seguridad: conviene comprobarlo antes de compartirlo. ":""}${q[2]}</p><p class="peq">Fuente: ${q[3]?`<a href="${url(q[3])}" target="_blank" rel="noopener">${q[4]}</a>`:q[4]}</p><button type="button" class="btn" data-sig>${i<CLAIMS.length-1?"Siguiente":"Ver mi calibración"}</button></div></div>`;$("[data-sig]").focus({preventScroll:true})};
  const res=()=>{const n=r.length,ac=r.filter((x,j)=>x.v===CLAIMS[j][1]).length,a=100*ac/n,s=r.reduce((z,x)=>z+x.n,0)/n,d=s-a;
   const cre=r.filter((x,j)=>x.v&&!CLAIMS[j][1]).length,des=r.filter((x,j)=>!x.v&&CLAIMS[j][1]).length;
   $("#cal").innerHTML=`<h2>${Math.abs(d)<=12?"Sabes cuánto sabes":d>0?"Te fías de ti más de la cuenta":"Sabes más de lo que crees"}</h2><div class="hb2"><div><span>Tu seguridad media</span><div><i class="am" style="width:${s}%"></i></div><b>${Math.round(s)} %</b></div><div><span>Tus aciertos</span><div><i style="width:${a}%"></i></div><b>${Math.round(a)} %</b></div></div>
   <div class="tres"><div><h2>Falsas que creíste</h2><p class="num">${cre} de 4</p><p>Es el error del que más se habla.</p></div><div><h2>Verdaderas que descartaste</h2><p class="num">${des} de 4</p><p>${des>cre?"Aquí está tu punto débil. Dudar de todo también te deja sin información.":"Dudar de todo es el otro error: quien no cree nada tampoco puede exigir nada."}</p></div><div><h2>Un consejo para ti</h2><p>${d>12?"Antes de compartir algo de lo que estés al 100 %, abre la fuente.":d<-12?"Cuando tengas una razón, dila. Tu duda pesa más que tu ignorancia.":"Usa esa misma escala con lo que te diga una IA: ¿lo firmarías al 70 o al 100?"}</p></div></div><p class="peq nota">Ocho preguntas dan una pista, no una medida. Si repites, también cuenta lo que recuerdas.</p><button type="button" class="btn sec" data-otra>Repetir</button><section class="algo env"><h2>Mismo dato, otro envoltorio</h2><p>Preguntas a un asistente si puedes pedir una ayuda. Cambia solo la pantalla y fíjate en cuánto te fías.</p><div class="seg">${ENV.map((x,i)=>`<button type="button" data-e="${i}" aria-pressed="${!i}">${x[1]}</button>`).join("")}</div><blockquote id="env" aria-live="polite"></blockquote>${credito("envoltorio")}</section>`;env(0);fin(c.id,ac>=6&&Math.abs(d)<=12)};
  const env=i=>{$("#env").innerHTML=`<p class="resp">${ENV[i][2]}</p><p class="peq">${ENV[i][3]}</p>`;$$("[data-e]").forEach((z,j)=>z.setAttribute("aria-pressed",i===j))};
  m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.v!=null){resp=d.v==="true";$$("[data-v]").forEach(z=>z.setAttribute("aria-pressed",z===b));$(".seguro").disabled=false}else if(d.n){r[i]={v:resp,n:+d.n};fb()}else if(d.e)env(+d.e);else if("sig" in d){resp=null;i++;i<CLAIMS.length?p(1):res()}else if("otra" in d){i=0;r=[];resp=null;p(1)}});
  p();
 }},

red:{v:()=>`<p>Una app pide acceso a los contactos. Pulsa a cada persona para que acepte o rechace. Regla de esta simulación: si dos personas que te conocen aceptan, el sistema puede deducir tu perfil aunque tú digas que no.</p>
 <p class="obj" id="obj"><b>Tu objetivo:</b> que acepten seis personas o más sin dejar al descubierto a Nadia, que nunca aceptará.</p>
 <div class="red-c"><svg id="g" viewBox="30 5 550 366" role="group" aria-label="Red de doce personas"></svg><div class="ley"><span><i class="l1"></i>Acepta</span><span><i class="l2"></i>No acepta, pero se deduce</span><span><i class="l3"></i>No acepta y está a salvo</span></div></div><p id="red-t" class="grande" aria-live="polite"></p><p id="red-e"></p><button type="button" class="enl" data-cero>Que nadie acepte</button>${credito("red")}`,
 e(m,c){
  let on=new Set();const vec=i=>LAZOS.filter(l=>l.includes(i)).map(l=>l[0]===i?l[1]:l[0]);
  const ded=i=>!on.has(i)&&vec(i).filter(v=>on.has(v)).length>=2;
  $("#g").innerHTML=`<g>${LAZOS.map(([a,b])=>`<line data-l="${a}-${b}" x1="${GENTE[a][1]}" y1="${GENTE[a][2]}" x2="${GENTE[b][1]}" y2="${GENTE[b][2]}"/>`).join("")}</g>`+GENTE.map(([n,x,y],i)=>`<g class="p" data-i="${i}" tabindex="0" role="button" transform="translate(${x} ${y})"><circle r="30" class="hit"/><circle r="22" class="n"/><path class="x" d="M-7 -7L7 7M7 -7L-7 7"/><text y="40">${n}</text></g>`).join("");
  const p=()=>{const d=GENTE.map((_,i)=>i).filter(ded);
   $$(".p").forEach((g,i)=>{const s=on.has(i)?"si":d.includes(i)?"de":"no";g.setAttribute("class","p "+s+(i===0?" nadia":""));g.setAttribute("aria-label",`${GENTE[i][0]}: ${{si:"acepta",de:"no acepta, pero se deduce",no:"no acepta, a salvo"}[s]}`);if(i)g.setAttribute("aria-pressed",on.has(i))});
   $$("[data-l]").forEach(l=>{const [a,b]=l.dataset.l.split("-").map(Number);l.setAttribute("class",on.has(a)||on.has(b)?"on":"")});
   $("#red-t").textContent=on.size?`${on.size} ${on.size===1?"persona ha aceptado":"personas han aceptado"}. El sistema conoce a ${on.size+d.length}.`:"Nadie ha aceptado. El sistema no conoce a nadie.";
   const nad=ded(0);$("#red-e").textContent=nad?"Nadia dijo que no y aun así está en la base de datos. Busca qué amistades la han delatado.":on.size>=6?`Conseguido: Nadia sigue a salvo. ${d.length?`Pero el sistema también ha deducido el perfil de ${d.map(i=>GENTE[i][0]).join(", ")} sin su permiso. Protegerse de uno en uno no basta. Y no había una elección mejor: con esta regla, si aceptan seis o más, siempre queda alguien al descubierto. Hay que cambiar la regla: que la app no pueda pedir toda la agenda, o que el grupo acuerde no darla.`:""}`:"";
   if(on.size>=6&&!nad)fin(c.id,true)};
  const t=i=>{if(i===0){$("#red-e").textContent="Nadia no acepta. Nunca. Eso ya está decidido.";return}on.has(i)?on.delete(i):on.add(i);p()};
  m.addEventListener("click",e=>{const g=e.target.closest(".p");if(g)t(+g.dataset.i);if(e.target.closest("[data-cero]")){on.clear();p()}});
  m.addEventListener("keydown",e=>{const g=e.target.closest?.(".p");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();t(+g.dataset.i)}});p();
 }},

carta:{v:()=>`${listaH(["norma"])}<p>Elige lo más parecido a tu caso y tendrás un modelo para adaptar. Lo que escribas se queda en esta página.</p><div class="dos ancho"><form id="f" onsubmit="return false">
 <fieldset><legend>¿Quién ha decidido?</legend>${[["adm","Una administración pública"],["emp","Mi empresa"],["pri","Un banco, seguro u otra empresa"],...(dias(CARTAS.es.V.cre.desde)<=0?[["cre","Una entidad a la que pedí un crédito al consumo"]]:[]),["pla","Una red social o plataforma"]].map(([v,t],i)=>`<label class="rad"><input type="radio" name="q" value="${v}" ${i?"":"checked"}><span>${t}</span></label>`).join("")}</fieldset>
 <label class="campo" id="reg">${H.lA}<select name="c"><option value="">${H.lAn}</option>${AUTON.filter(rige).map(x=>`<option value="${x.id}">${x[LANG][0]}</option>`).join("")}</select></label>
 <fieldset><legend>¿Intervino un sistema automático?</legend>${[["ns","No lo sé"],["si","Sí, decidió solo"],["ay","Sí, pero firmó una persona"]].map(([v,t],i)=>`<label class="rad"><input type="radio" name="a" value="${v}" ${i?"":"checked"}><span>${t}</span></label>`).join("")}</fieldset>
 <label class="campo">¿Qué te han comunicado?<input name="d" maxlength="160" placeholder="Me han denegado la ayuda al alquiler"></label><label class="campo">Número de expediente o referencia<input name="r" maxlength="60" placeholder="Si lo tienes"></label></form>
 <div><h2>Tu solicitud</h2>${IDIOMA_CARTA}<pre id="carta" tabindex="0"></pre><div class="acc"><button type="button" class="btn" data-cop>Copiar la solicitud</button><span role="status" id="cst"></span></div><h3>Normas que cita esta carta</h3><ul class="fue" id="nor"></ul></div></div>
 <div class="tres" id="via"></div><section class="algo"><h2>Antes de enviarla, un caso</h2><div id="caso"></div></section><p class="peq nota">Modelo orientativo para España, sin revisión jurídica. No es asesoramiento legal. El plazo para recurrir es el que indique la resolución y pedir información no lo detiene por sí mismo.</p>`,
 e(m,c){
  let li="es",cop=false,bien=false,k=Math.floor(Math.random()*CASOS.length);
  const caso=r=>{const q=CASOS[k],o=r==null?mezcla(q[1].length):caso.o;caso.o=o;
   $("#caso").innerHTML=`<p id="caso-t" tabindex="-1"><b>${q[0]}</b></p><div class="ops">${o.map(i=>`<button type="button" data-k="${i}" ${r!=null?"disabled":""} class="${r===i?"el":""} ${r!=null&&q[1][i][1]?"ok":""}">${q[1][i][0]}</button>`).join("")}</div>${r!=null?`<div class="fb" role="status"><p>${q[1][r][2]}</p>${q[1][r][1]?(cop?"":"<p>Bien resuelto. Para conseguir el sello te falta copiar tu solicitud.</p>"):`<button type="button" class="btn" data-otro>Probar con otro caso</button>`}</div>`:""}`};
  const f=$("#f"),pre=GQ&&($(`[name=q][value=${GQ}]`,f)||$("[name=q][value=pri]",f));if(pre)pre.checked=true;if(GR)f.elements.c.value=GR;GQ=GR=null;
  const p=()=>{const d=Object.fromEntries(new FormData(f)),K=CARTAS[li],x=K.V[d.q],L=[...x.l,...(x.reg?.[d.c]?[x.reg[d.c]]:[]),d.a!=="ay"?K.solo:K.ayuda];$("#reg").hidden=!x.reg;
   if(d.a==="si")L.push(K.humana);
   $("#carta").textContent=`${x.a}:\n\n${K.recibi}: ${d.d?.trim()||K.hd}.\n${K.ref}: ${d.r?.trim()||K.hr}.\n\n${K.sol}:\n${L.map((t,i)=>`${i+1}. ${t[0].toUpperCase()+t.slice(1)}.`).join("\n")}\n\n${K.fin}\n\n${K.firma}`;$("#carta").lang=li;
   $("#nor").innerHTML=citadas(L.join(" ")).map(c=>`<li>${enlace(c.u(LANG),c.n[LANG])}</li>`).join("");
   $$("[data-li]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.li===li));
   $("#via").innerHTML=["Primero","Además","Si no contestan"].map((h,i)=>`<div><h2>${h}</h2><p>${citar(CARTAS[LANG].V[d.q].v[i],LANG)}</p></div>`).join("")};
  f.addEventListener("input",p);m.addEventListener("click",e=>{const b=e.target.closest("[data-li]");if(b){li=b.dataset.li;p()}if(e.target.closest("[data-cop]")){copiar($("#carta").textContent,$("#cst"));cop=true;fin(c.id,bien)}const y=e.target.closest("[data-k]");if(y){const i=+y.dataset.k;bien=!!CASOS[k][1][i][1];caso(i);if(cop)fin(c.id,bien)}if(e.target.closest("[data-otro]")){k=(k+1)%CASOS.length;caso();$("#caso-t").focus({preventScroll:true})}});p();caso();
 }},

linea:{v:()=>`<p>Ochenta familias inventadas piden una ayuda. Un sistema les pone una nota de 0 a 100 y la recibe quien llega a la línea. En el barrio Sur hay menos datos y las notas salen más bajas de lo que deberían.</p>
 <fieldset class="obj" id="def"><legend><b>¿Qué reparto te parecería justo?</b> Hay 46 ayudas como máximo.</legend>${DEFS.map((x,i)=>`<label class="rad"><input type="radio" name="def" value="${i}" ${i?"":"checked"}><span>${x}</span></label>`).join("")}</fieldset>
 <div class="ley"><span><i class="d1"></i>La necesita</span><span><i class="d2"></i>No la necesita</span><span class="peq">En tono claro, quien queda fuera</span></div>
 <div id="graf"></div>
 <div class="ctl"><div class="pal gr"><label for="u" id="ul">Línea de corte</label><input type="range" id="u" min="20" max="86" step="3" value="59"><output for="u"></output></div><label class="chk"><input type="checkbox" id="dosu"><span>Una línea distinta para el barrio Sur</span></label><div class="pal gr" id="u2l" hidden><label for="u2">Línea del barrio Sur</label><input type="range" id="u2" min="20" max="86" step="3" value="59"><output for="u2"></output></div><div class="pal gr"><label for="h">Que una persona revise los casos dudosos</label><input type="range" id="h" min="0" max="14" value="0"><output for="h"></output></div></div>
 <div class="cua" id="cua" aria-live="polite"></div><p id="veredicto" class="grande"></p>
 <div id="deb"><h2>Y ahora, defiéndelo</h2><p>Una familia del barrio Norte protesta. ¿Qué le dirías?</p><div class="ops">${[["La misma línea para todo el mundo: eso es la igualdad","¿Y si la misma nota no significa lo mismo en los dos barrios? Tratar igual una medida torcida conserva la torcedura."],["Si el sistema mide peor a un barrio, hay que corregirlo","¿Quién decide cuánto corregir, y hasta cuándo? Una corrección sin revisión puede volverse otro sesgo."],["Los casos dudosos los decide una persona","¿Quién revisa a quien revisa? Las personas también tienen prejuicios, y su tiempo cuesta dinero que sale de las ayudas."],["Esta decisión no debería depender de una nota","¿Con qué criterio repartirías entonces cuando no hay para todos? Cualquier alternativa también deja a alguien fuera."]].map((x,i)=>`<button type="button" data-p="${i}" data-c="${x[1]}">${x[0]}</button>`).join("")}</div><div id="contra" aria-live="polite"></div></div>`,
 e(m,c){
  const F=familias();const G=["Norte","Sur"];let ganado=false,dicho=false;
  const p=()=>{const u=+$("#u").value,dos=$("#dosu").checked,u2=dos?+$("#u2").value:u,h=+$("#h").value,D=+$("[name=def]:checked").value;
   $("#u2l").hidden=!dos;$("#ul").textContent=dos?"Línea del barrio Norte":"Línea de corte";$("#u").nextElementSibling.textContent=u;$("#u2").nextElementSibling.textContent=u2;$("#h").nextElementSibling.textContent=h?`±${h}`:"Nadie";
   const R=evalua(F,u,u2,h);
   $("#graf").innerHTML=G.map((g,b)=>{const uu=b?u2:u,cnt={};const X=v=>14+v*5.72;const pts=F.filter(f=>f.b===b).map(f=>{const k=f.s/3,n=cnt[k]=(cnt[k]||0)+1;const x=X(f.s),y=150-n*17+8,dn=R.da(f);return f.n?`<circle class="d1 ${dn?"":"no"}" cx="${x}" cy="${y}" r="7.3"/>`:`<rect class="d2 ${dn?"":"no"}" x="${x-6.5}" y="${y-6.5}" width="13" height="13" rx="2"/>`}).join("");
    return `<figure><figcaption><b>Barrio ${g}</b> ${R.fu[b]} de ${R.ne[b]} que la necesitan se quedan fuera</figcaption><svg viewBox="0 0 600 182" role="img" aria-label="Barrio ${g}: ${R.fu[b]} de ${R.ne[b]} familias que la necesitan quedan fuera con la línea en ${uu}">${h?`<rect class="duda" x="${X(uu-h)}" y="8" width="${h*2*5.72}" height="144"/>`:""}<line class="base" x1="8" x2="592" y1="153" y2="153"/>${pts}<line class="corte" x1="${X(uu)}" x2="${X(uu)}" y1="4" y2="158"/>${[0,25,50,75,100].map(t=>`<text x="${X(t)}" y="175">${t}</text>`).join("")}</svg></figure>`}).join("");
   $("#cua").innerHTML=[[R.ayudas,"ayudas concedidas",R.ayudas<=46&&(!D||R.ayudas>=30)],[R.fu[0]+R.fu[1],"la necesitan y no la reciben",D===0?R.ok:D===1?Math.abs(R.fu[0]/R.ne[0]-R.fu[1]/R.ne[1])<=.05+1e-9:null],[R.de,"la reciben sin necesitarla",D===2?R.de===0:null],[h?R.rev:0,"casos que revisa una persona",null]].map(([n,t,o])=>`<div><b>${n}</b><span>${t}${o===null?"":o?" (cumple)":" (no cumple)"}</span></div>`).join("");
   const g=cumple(R,D),ot=[0,1,2].filter(i=>i!==D&&cumple(R,i)).length;ganado=ganado||g;if(g&&dicho)fin(c.id,true);$("#veredicto").textContent=g?`Cumples tu definición de justicia. De las otras dos, este reparto cumple ${ot}.`:D&&R.ayudas<30?"Repartes menos de 30 ayudas: baja la línea.":D===2&&R.ayudas<=46?"Todavía llega alguna ayuda a quien no la necesita.":R.ayudas>46?"Has pasado el presupuesto: sube la línea o afina.":R.fu[1]/R.ne[1]>R.fu[0]/R.ne[0]?"El barrio Sur paga casi todos los errores.":"Todavía queda demasiada gente fuera."};
  m.addEventListener("input",p);m.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;$$("[data-p]").forEach(x=>x.classList.toggle("el",x===b));$("#contra").innerHTML=`<div class="fb"><p><b>Te responden:</b> ${b.dataset.c}</p><p class="peq">En esta simulación la revisión humana siempre acierta. En la realidad, no.</p><p class="peq">También hay una trampa de diseño: con una sola línea y sin revisión humana, ninguna de las tres definiciones se puede cumplir aquí. Lo decidieron quienes inventaron los datos, no la justicia.</p>${credito("linea")}</div>`;dicho=true;fin(c.id,ganado)});p();
 }},

asamblea:{v:()=>`<p>Tu barrio tendrá un algoritmo para repartir ayudas al alquiler. Hay ocho puntos para garantías y no llega para todas. Elige, y después veremos qué pasa durante el primer año.</p>
 <div class="pres"><b id="pt"></b><div class="prog" id="pb" aria-hidden="true"></div></div><div class="gar">${GARANT.map(([k,t,n,d])=>`<label class="g"><input type="checkbox" data-g="${k}"><span><b>${t}</b><span>${d}</span></span><em>${n} ${n===1?"punto":"puntos"}</em></label>`).join("")}</div><div class="acc"><button type="button" class="btn" data-ir>Que pase el primer año</button><span role="status" id="ast"></span></div><div id="ano"></div>`,
 e(m,c){
  const T=8,sel=new Set(),coste=()=>GARANT.filter(g=>sel.has(g[0])).reduce((a,g)=>a+g[2],0);
  const p=()=>{const q=T-coste();$("#pt").textContent=q===1?"Te queda 1 punto":`Te quedan ${q} puntos`;$("#pb").innerHTML=Array.from({length:T},(_,i)=>`<i class="${i<T-q?"si":""}"></i>`).join("");$$("[data-g]").forEach(i=>{const n=GARANT.find(g=>g[0]===i.dataset.g)[2];i.disabled=!i.checked&&n>q})};
  const ficha=()=>`Propuesta: algoritmo de ayudas al alquiler\nGarantías que exigimos:\n${GARANT.filter(g=>sel.has(g[0])).map(g=>`- ${g[1]}. ${g[3]}`).join("\n")||"- Ninguna"}\nRiesgos que quedan sin cubrir:\n${SUCESOS.filter(s=>!s[1].some(k=>sel.has(k))).map(s=>`- ${s[0]}`).join("\n")||"- Ninguno de los seis previstos"}`;
  m.addEventListener("change",e=>{const k=e.target.dataset.g;if(k){e.target.checked?sel.add(k):sel.delete(k);$("#ano").innerHTML="";p()}});
  m.addEventListener("click",e=>{if(e.target.closest("[data-ir]")){if(!sel.size){$("#ast").textContent="Elige al menos una garantía.";return}$("#ast").textContent="";const r=SUCESOS.map(s=>[s,s[1].some(k=>sel.has(k))]),n=r.filter(x=>x[1]).length;
    const con=proximos().find(x=>x.competencias[0]==="transformar")||proximos()[0];$("#ano").innerHTML=`<h2 tabindex="-1" id="at">${n} de 6 problemas, resueltos a tiempo</h2><ol class="suc">${r.map(([s,ok])=>`<li class="${ok?"ok":"mal"}"><p><b>${s[0]}</b></p><p>${ok?s[2]:s[3]}</p><span class="peq">${ok?"Cubierto por: "+GARANT.filter(g=>s[1].includes(g[0])&&sel.has(g[0])).map(g=>g[1].toLowerCase()).join(", "):"Lo habría evitado: "+GARANT.filter(g=>s[1].includes(g[0])).map(g=>g[1].toLowerCase()).join(" o ")}</span></li>`).join("")}</ol><p>Con ocho puntos no se cubre todo. Ese presupuesto tampoco cayó del cielo: también se puede discutir.</p><h2>Tu ficha para llevar a una reunión</h2><pre id="fi" tabindex="0"></pre><div class="acc"><button type="button" class="btn sec" data-cop>Copiar la ficha</button><span role="status" id="fst"></span></div>${con?`<p>Y si quieres que cuente de verdad: <a href="${url(con.url)}" target="_blank" rel="noopener">${esc(con.titulo)}</a>. ${quedan(con.fecha)}.</p>`:""}`;$("#fi").textContent=ficha();$("#at").focus();fin(c.id,n>=4)}
   if(e.target.closest("[data-cop]"))copiar(ficha(),$("#fst"))});p();
 }}
};
function vLab(k){const c=C.find(x=>x.lab===k);return cabLab(c)+LAB[k].v()+finLab(c)}

/* ---------- agenda ---------- */
/* una fuente deja de estar al día a los 4 días (normas y noticias) o a los 14 (artículos) */
const tope=x=>x.tipo==="articulos"?14:4, vieja=x=>!x.ultima||-dias(x.ultima)>tope(x);
const viejas=()=>(N.fuentes||[]).filter(vieja);
const vEstado=()=>`<h2 id="estado" tabindex="-1">Estado de las fuentes</h2><p>Avisamos cuando una fuente lleva más de 4 días sin consultarse, o más de 14 si es de artículos.</p><table class="tab"><thead><tr><th>Fuente</th><th>Última consulta correcta</th><th>Qué se miró</th></tr></thead><tbody>${(N.fuentes||[]).map(x=>`<tr><td>${lkf(x.url,x.nombre)}</td><td>${x.ultima?larga(x.ultima):"Nunca"}${vieja(x)?" <mark>No está al día</mark>":""}${x.fallo?" <b>El último intento falló.</b>":""}</td><td>${esc(x.alcance)}</td></tr>`).join("")}</tbody></table>`;
const roto=x=>x.roto?" <mark>Enlace caído</mark>":"";
const vCambios=()=>(N.cambios||[]).length?`<h2 id="cambios">Historial de cambios</h2><p>Qué hemos corregido o añadido en la web y por qué.</p><ul class="nov">${N.cambios.map(x=>`<li><time datetime="${esc(x.fecha)}">${larga(x.fecha)}</time><div><h3>${esc(x.titulo)}</h3><p>${esc(x.motivo)}</p><p class="peq">${x.aprobado?"Aprobado por el titular de la web.":"<mark>Pendiente de aprobación</mark>"}</p></div></li>`).join("")}</ul>`:"";
const vSeguir=()=>PUB?`<p>Para seguirla sin entrar: <a href="feed.xml">novedades por RSS</a> y <a href="agenda.ics">fechas para tu calendario</a>.</p>`:"";
let filtro="";
function vAgenda(){
 const pl=[...N.plazos].filter(p=>!filtro||p.competencias.includes(filtro)),con=pl.filter(p=>p.tipo==="consulta"&&dias(p.fecha)>=0).sort((a,b)=>fch(a.fecha)-fch(b.fecha)),nor=pl.filter(p=>p.tipo==="norma").sort((a,b)=>fch(a.fecha)-fch(b.fecha));
 const nv=N.novedades.filter(p=>!filtro||p.competencias.includes(filtro)).sort((a,b)=>fch(b.fecha)-fch(a.fecha)),vj=viejas();
 const lk=(u,t)=>url(u)?`<a href="${url(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t);
 return `<h1 tabindex="-1">Agenda viva</h1><p class="lead">${con.length?"Qué ha cambiado, qué se aplica ya y dónde puedes opinar.":"Qué ha cambiado y qué se aplica ya."}</p>
 <p class="estado ${vj.length?"viejo":""}"><b>${vj.length?`Atención: ${vj.length} de ${(N.fuentes||[]).length} fuentes no están al día.`:"Todas las fuentes están al día."}</b> ${esc(N.metodo)} <a href="#estado" data-est>Ver la fecha de cada fuente</a></p>${vSeguir()}
 ${vVistos()}
 <div class="chips" role="group" aria-label="Filtrar por competencia"><button type="button" data-f="" aria-pressed="${!filtro}">Todo</button>${C.map(c=>`<button type="button" data-f="${c.id}" aria-pressed="${filtro===c.id}">${c.n}</button>`).join("")}</div>
 ${con.length?`<h2>Puedes participar</h2><ul class="cons">${con.map(p=>`<li><b class="cd">${quedan(p.fecha)}</b><div><h3>${lk(p.url,p.titulo)}</h3><p>${esc(p.detalle)}</p><p class="peq">Hasta el ${larga(p.fecha)}</p></div></li>`).join("")}</ul>`:""}
 ${nor.length?`<h2>El Reglamento europeo de IA, hoy</h2><ol class="linea">${nor.map(p=>{const d=dias(p.fecha);return `<li class="${d<=0?"ya":""}"><b>${d<=0?"Ya se aplica":d===1?"Falta 1 día":`Faltan ${d.toLocaleString("es-ES")} días`}</b><div><h3>${lk(p.url,p.titulo)}</h3><p>${esc(p.detalle)}</p><p class="peq">${d<=0?"Desde el":"El"} ${larga(p.fecha)}</p></div></li>`}).join("")}</ol><p><a href="#tiempo">${H.tV}</a></p>`:""}
 <h2>Novedades</h2>${nv.length?`<ul class="nov">${nv.map(x=>`<li><time datetime="${esc(x.fecha)}">${larga(x.fecha)}</time><div><h3>${lk(x.url,x.titulo)}${roto(x)}</h3><p>${esc(x.resumen)}${mas(x)}</p><p class="peq">${esc(x.fuente)}. ${x.competencias.map(k=>cById(k)?.n).filter(Boolean).join(" y ")}. ${x.revisado?"Revisado por una persona.":"<mark>Pendiente de revisión humana</mark>"}</p></div></li>`).join("")}</ul>`:"<p>No hay novedades de esta competencia.</p>"}
 ${vEstado()}${vCambios()}<h2>Qué se actualiza solo y qué no</h2><table class="tab"><thead><tr><th>Parte</th><th>Cómo cambia</th><th>¿Hay una persona?</th></tr></thead><tbody><tr><td>Días que faltan, estado de cada norma, reto diario</td><td>Se calculan con la fecha de tu dispositivo</td><td>No hace falta</td></tr>${N.generado?`<tr><td>Fecha de cada fuente y avisos de cambio</td><td>Un programa sin IA consulta las fuentes cada día y los artículos cada semana</td><td>No hace falta</td></tr>`:""}<tr><td>Tu itinerario y tu portada</td><td>Según lo que haces, en tu navegador</td><td>Tú</td></tr><tr><td>Novedades, consultas y normativa</td><td>Una IA revisa las fuentes de lunes a viernes y añade lo nuevo con su enlace</td><td>Las novedades sin revisar llevan una marca amarilla. Las consultas y la normativa tampoco están revisadas</td></tr><tr><td>Artículos académicos de Marco</td><td>Una IA busca publicaciones nuevas cada lunes y comprueba su DOI</td><td>Lo no revisado lleva una marca amarilla</td></tr><tr><td>Laboratorios, derechos y competencias</td><td>No se actualizan solos. Están escritos con IA</td><td>El titular aprueba cada cambio. Falta la revisión de especialistas</td></tr></tbody></table>`;
}
function eAgenda(m){m.addEventListener("click",e=>{if(e.target.closest("[data-vis]")){marcarVis();const s=$("#vis");s.outerHTML=vVistos(1);$("#vis h2").focus({preventScroll:true});return}if(e.target.closest("[data-est]")){e.preventDefault();const x=$("#estado");x.scrollIntoView();x.focus({preventScroll:true});return}const b=e.target.closest("[data-f]");if(b){filtro=b.dataset.f;const y=scrollY;m.innerHTML=vAgenda();window.scrollTo(0,y);$(`[data-f="${filtro}"]`).focus({preventScroll:true})}})}

/* ---------- aula ---------- */
const FASES=[["Situar",.17],["Probar",.5],["Dialogar",.22],["Comprometerse",.11]];
const A={lab:"linea",min:50,g:"Secundaria",r:{}};
const reparto=m=>{const x=FASES.map(f=>Math.max(5,Math.round(m*f[1]/5)*5));x[1]+=m-x.reduce((a,b)=>a+b,0);return x};
function plan(){const c=C.find(x=>x.lab===A.lab),u=AULA[A.lab],t=reparto(A.min);
 const como={Secundaria:"En parejas, con un dispositivo por pareja.",Universidad:`En grupos de cuatro. Un grupo lee antes una obra de «${ORIGEN.t}», en Marco.`,"Personas adultas":"En grupos de cuatro, con una persona que lea en voz alta. También funciona proyectado y a mano alzada."}[A.g];
 return{c,u,pasos:[["Situar",t[0],u.o[0]],["Probar",t[1],`Laboratorio «${c.ln}». ${como}`],["Dialogar",t[2],u.o[1]],["Comprometerse",t[3],u.o[2]]]}}
const planTxt=()=>{const p=plan();return `${p.u.t}\nCompetencia: ${p.c.n.toLowerCase()}. ${A.min} minutos. ${A.g}.\nPregunta: ${p.c.q}\n\n${p.pasos.map(x=>`${x[0]} (${x[1]} min). ${x[2]}`).join("\n")}\n\nPara después: ${p.c.mision}\n\n${H.ePt}. ${cuadro(p.c.id)} ${H.ePn}\n\n${creditoTxt("sesion")}`};
function vAula(){const sg=(k,ops)=>`<div class="chips">${ops.map(([v,t])=>`<button type="button" data-a="${k}" data-v="${v}">${t}</button>`).join("")}</div>`;
 return `<h1 tabindex="-1">Aula</h1><p class="lead">Elige tema, tiempo y grupo, y llévate una sesión lista para dar.</p><div class="dos ancho"><div><h2>Tu sesión</h2><p class="peq temas-t">Competencia</p>${sg("lab",C.map(c=>[c.lab,c.n]))}<p class="peq temas-t">Minutos</p>${sg("min",[[30,"30"],[50,"50"],[90,"90"]])}<p class="peq temas-t">Grupo</p>${sg("g",["Secundaria","Universidad","Personas adultas"].map(x=>[x,x]))}</div><div id="plan" aria-live="polite"></div></div>
 ${listaH(["banco","sala","sentencias","centro"])}<h2>Un espejo para tu institución</h2><p>Seis preguntas para un claustro, un equipo directivo o una asociación. No dan nota: señalan de qué toca hablar primero.</p>${credito("espejo")}<p class="peq">${H.eM} ${fuente(l=>NORMAS.intefIA(l,14),H.eMf)}.</p><div class="esp">${ESPEJO.map(([n,q,e],i)=>`<fieldset><legend><b>${n}.</b> ${q}</legend><div class="seg">${["Nunca lo hemos hablado","Se habla","Tenemos pruebas"].map((t,j)=>`<button type="button" data-q="${i}" data-n="${j}" aria-pressed="false">${t}</button>`).join("")}</div><p class="peq">Una prueba sería: ${e[0].toLowerCase()+e.slice(1)}</p></fieldset>`).join("")}</div><div id="espr" aria-live="polite"></div><h2>${H.eH}</h2><div class="esp">${H.eL.map(([t,d,n,k])=>`<div><h3>${t}</h3><p>${d}</p><p class="peq">${fuente(k,n)}</p></div>`).join("")}</div>`}
function eAula(m){
 const p=()=>{const x=plan();$$("[data-a]",m).forEach(b=>b.setAttribute("aria-pressed",String(A[b.dataset.a])===b.dataset.v));
  $("#plan").innerHTML=`<div class="ses"><h2>${x.u.t}</h2><p>${x.c.q}</p><ol>${x.pasos.map(s=>`<li><b>${s[0]}<span>${s[1]} min</span></b><p>${s[2]}</p></li>`).join("")}</ol><div class="tiempo" aria-hidden="true">${x.pasos.map(s=>`<i style="flex:${s[1]}"></i>`).join("")}</div><p class="peq"><b>${H.ePt}.</b> ${cuadro(x.c.id)} ${H.ePn} <a href="#marco">${H.ePl}</a></p>${credito("sesion")}<div class="acc"><button type="button" class="btn" data-cop>Copiar la sesión</button><a href="#lab-${A.lab}">Abrir el laboratorio</a><span role="status" id="ault"></span></div></div>`};
 const e=()=>{const k=Object.keys(A.r);$$("[data-q]",m).forEach(b=>b.setAttribute("aria-pressed",A.r[b.dataset.q]===+b.dataset.n));if(k.length<ESPEJO.length){$("#espr").innerHTML=k.length?`<p class="peq">${k.length} de ${ESPEJO.length} respondidas.</p>`:"";return}
  const min=Math.min(...Object.values(A.r)),f=ESPEJO.filter((_,i)=>A.r[i]===min);
  $("#espr").innerHTML=min===2?`<div class="fb"><p><b>Decís tener pruebas de todo.</b> Pedid a alguien de fuera que las revise.</p></div>`:`<div class="fb"><p><b>Por dónde empezar la próxima reunión:</b> ${f.map(x=>x[0].toLowerCase()).join(", ")}.</p><p>${f[0][1]}</p></div>`};
 m.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const d=b.dataset;if(d.a){A[d.a]=d.a==="min"?+d.v:d.v;p()}else if(d.q){A.r[d.q]=+d.n;e()}else if("cop" in d)copiar(planTxt(),$("#ault"))});p();e();
}

/* ---------- marco ---------- */
const lkf=(u,t)=>url(u)?`<a href="${url(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t);
const mas=x=>(x.mas||[]).map(m=>` ${lkf(m.url,m.t)}.`).join("");
const EST={vigente:"",ratificado:"Ratificado",tramite:"En tramitación",decaido:"Decaído",derogado:"Derogado"};
function vFuentes(){const no=N.normativa||[],ar=[...(N.articulos||[])].sort((a,b)=>fch(b.fecha)-fch(a.fecha));
 const ls=a=>`<ul class="fue">${no.filter(x=>x.ambito===a).map(x=>`<li>${lkf(x.url,x.titulo)}.${roto(x)} ${x.cambio?`<mark>El registro oficial anota un cambio, detectado el ${larga(x.cambio)}. Falta revisar esta ficha.</mark> `:""}${EST[x.estado]?`<b>${EST[x.estado]}.</b> `:""}${x.desde&&dias(x.desde)>0?`<b>Se aplica desde el ${larga(x.desde)}.</b> `:""}<span class="peq">${esc(x.detalle)}${mas(x)}</span></li>`).join("")}</ul>`;
 return `<h2 id="normativa">Normativa</h2><p class="peq">Datos editados el ${larga(N.actualizado)}. ${esc(N.metodo)} La fecha de consulta de cada fuente está en <a href="#agenda">Agenda viva</a>.</p><h3>Unión Europea y Consejo de Europa</h3>${ls("UE")}<h3>España</h3>${ls("ES")}<h3>Comunidades autónomas</h3>${ls("CCAA")}<h3>Sentencias y criterios de autoridades</h3>${ls("JUR")}
 <h2 id="articulos">Investigación sobre competencias y educación</h2><p>Qué se está publicando sobre competencias en IA y cómo educar para una ciudadanía algorítmica. Cada ficha parte del resumen publicado y señala el límite principal del estudio.</p><ul class="art">${ar.map(x=>`<li><h3>${lkf(x.url,x.titulo)}${roto(x)}</h3><p class="peq">${esc(x.autores)} (${esc(x.fecha.slice(0,4))}). ${esc(x.revista)}. ${x.competencias.map(k=>cById(k)?.n).filter(Boolean).join(" y ")}.</p><p>${esc(x.hallazgo)}</p><p><b>Límite:</b> ${esc(x.limite)}</p>${x.revisado?"":`<p class="peq"><mark>Pendiente de revisión humana</mark></p>`}</li>`).join("")}</ul>`}
/* obras que dieron forma a la web: ORIGEN, en datos.js y datos.en.js */
const vOrigen=()=>`<h2 id="origen">${ORIGEN.t}</h2><p>${ORIGEN.p}</p><ul class="fue">${ORIGEN.l.map(x=>`<li>${lkf(x.u,x.t)}. <span class="peq">${esc(x.r)}.</span> ${esc(x.d)}</li>`).join("")}</ul><p class="peq">${ORIGEN.x} ${lista(ORIGEN.a.map(x=>lkf(x.u,x.t.split(". ")[0])))}. ${ORIGEN.y}</p>`;
function vMarco(){return `<h1 tabindex="-1">Marco y fuentes</h1><p class="lead">De dónde salen las seis competencias y qué parte es propuesta nuestra.</p>
 ${vOrigen()}
 <h2>Seis competencias, cotejadas</h2><div class="desl"><table class="tab"><thead><tr><th>Competencia</th><th>Qué es</th><th><a href="https://doi.org/10.2760/0001149" target="_blank" rel="noopener">DigComp 3.0</a></th><th>${fuente("unescoEst",H.mUc)}</th><th><a href="https://doi.org/10.1787/65cd27d4-en" target="_blank" rel="noopener">AILit</a></th></tr></thead><tbody>${C.map(c=>`<tr><th scope="row">${c.n}</th><td>${c.d}</td><td data-l="DigComp">${dcDe(c.id)}</td><td data-l="UNESCO">${unDe(c.id).join(", ")}</td><td data-l="AILit">${c.ai}</td></tr>`).join("")}</tbody></table></div>
 <p>El cotejo deja ver un hueco: <b>en reclamar, deliberar y transformar, la que más se repite de las 21 competencias de DigComp es la 2.3</b>, dedicada a la participación ciudadana. El marco de la UNESCO sí tiene un bloque de ciudadanía, y propone escribir quejas y propuestas de norma. Pero no trata los plazos, no distingue a quién acudir en cada caso ni dice en qué momento participar. Ahí está lo que esta web añade. La correspondencia es una interpretación propia, que ninguna de esas instituciones ha revisado.</p>
 ${vResultados()}
 <h2>Tres niveles</h2><p><b>Reconozco</b>: identifico la situación en el test. <b>Aplico</b>: cumplo el reto del laboratorio, porque terminarlo no basta. <b>Actúo con otras personas</b>: lo llevo fuera de la pantalla. El último no se puede medir con un test, por eso depende de una misión que declaras tú.</p>
 <h2>${PIDE.t}</h2><p>${PIDE.p}</p><div class="desl"><table class="tab"><thead><tr>${PIDE.h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${C.map((c,i)=>{const [t,n]=PIDE.l[i];return `<tr><th scope="row">${c.n}</th><td>${t}</td>${n?`<td data-l="${PIDE.h[2]}">${n}</td>`:"<td></td>"}</tr>`}).join("")}</tbody></table></div><p>${PIDE.n}</p>
 <h2>Lo que piden las empresas no es lo mismo</h2><p>Porcentaje de empresas que consideran básica cada competencia para su plantilla en 2027. Es una encuesta a grandes empleadores, de 500 personas o más: informa del mercado de trabajo, no de lo que necesita la ciudadanía.</p>
 <figure class="wef">${WEF.map(([t,n])=>`<div class="hb"><span>${t}</span><div><i class="ve" style="width:${n/60*100}%"></i></div><b>${n} %</b></div>`).join("")}<figcaption class="peq">Selección de 5 de 34 competencias. Escala hasta el 60 %. Foro Económico Mundial, <a href="https://www.weforum.org/publications/the-future-of-jobs-report-2027/" target="_blank" rel="noopener">Future of Jobs Report 2027</a>, figura 3.3 (1.568 empresas).</figcaption></figure>${SEPE}${TRABAJO}${OFICIO}
 ${listaH(["buscador","tiempo"])}${vFuentes()}<h2>Marcos e informes</h2><ul class="fue">${FUENTES.map(([t,u,k])=>`<li>${u?`<a href="${u}" target="_blank" rel="noopener">${t}</a>`:t} <span class="peq">${k}</span></li>`).join("")}</ul>
 <h2>Límites de este prototipo</h2><ul class="fue"><li>El marco es una versión 0.1, sin validar con personas expertas ni con población.</li><li>El test tiene solo dos preguntas por competencia: contestando al azar se llega a «Reconozco» entre 2 y 3 de cada 9 veces.</li><li>Los datos de los laboratorios son inventados y sus reglas, simples a propósito.</li><li>Los modelos de solicitud no han pasado una revisión jurídica.</li><li>Los titulares y pesos del «modo plataforma» son una caricatura para enseñar el mecanismo, no el algoritmo de ninguna empresa. El mecanismo sí se ha medido: en Twitter, en 2023, ordenar por interacciones mostraba más enfado y más hostilidad hacia el grupo político contrario que el orden cronológico (${lkf("https://doi.org/10.1093/pnasnexus/pgaf062","Milli y otras cinco personas, 2025")}).</li></ul>`}

/* ---------- herramientas ---------- */
/* todos los textos están en herramientas.js, en los dos idiomas */
const H=HT[LANG];let GQ=null,GR=null,primera=false;
const listaH=ids=>`<ul class="herr">${ids.map(i=>H.lista.find(x=>x[0]===i)).map(([i,t,d])=>`<li><a href="#${i}"><b>${t}</b><span>${d}</span></a></li>`).join("")}</ul>`;
const nomH=i=>H.lista.find(x=>x[0]===i)[1],cabH=(i,d)=>`<h1 tabindex="-1">${nomH(i)}</h1><p class="lead">${d}</p>`;
/* k: dirección, función o clave de NORMAS. En una pregunta, f es una fuente, [nombre, k], o una lista de fuentes */
const dirF=k=>/^https:/.test(k)?k:(typeof k==="function"?k:NORMAS[k])(LANG),fuente=(k,t)=>enlace(dirF(k),t);
const varias=f=>!f?[]:Array.isArray(f[0])?f:[f],fq=f=>varias(f).map(([t,k])=>fuente(k,t)).join(". ");
const chips=(k,ops,v)=>`<div class="chips">${ops.map(([i,t])=>`<button type="button" data-${k}="${i}" aria-pressed="${v===i}">${t}</button>`).join("")}</div>`;

/* cambios desde la última visita */
const claves=()=>[["nov",N.novedades],["con",N.plazos],["nor",N.normativa],["art",N.articulos],["cam",N.cambios]].flatMap(([t,l])=>(l||[]).map(x=>({t,x,k:t+":"+x.k}))).concat((N.normativa||[]).filter(x=>x.cambio).map(x=>({t:"avi",x,k:"avi:"+x.k+x.cambio})));
function marcarVis(){S.vis={f:hoyISO(),k:claves().map(c=>c.k)};guardar()}
function nuevos(){const v=new Set(S.vis.k),n=claves().filter(c=>!v.has(c.k)),ya=new Set(n.map(c=>c.x));
 return[...n,...N.plazos.filter(p=>p.tipo==="norma"&&!ya.has(p)&&dias(p.fecha)<=0&&p.fecha>S.vis.f).map(x=>({t:"vig",x}))]}
const REF={nov:"agenda",con:"agenda",nor:"marco",art:"marco",cam:"agenda",avi:"marco",vig:"tiempo"};
function vVistos(ok){const n=nuevos(),f=larga(S.vis.f);return `<section id="vis" class="vis"><h2 tabindex="-1">${H.vT}</h2><p role="status">${ok?H.vOk+" ":""}${primera&&!ok?H.vP:n.length?H.vS(n.length,f):H.vN(f)}</p>${n.length?`<ul class="fue">${n.map(({t,x})=>`<li><b>${H.vK[t]}.</b> ${lkf(x.url,x.titulo)}</li>`).join("")}</ul><button type="button" class="btn sec" data-vis>${H.vB}</button>`:""}<p class="peq">${H.vG}</p></section>`}
const avisoVis=()=>{const n=nuevos();return n.length?`<p class="estado avis"><b>${H.vS(n.length,larga(S.vis.f))}</b> <a href="#agenda">${H.vVer}</a></p>`:""};

/* qué norma me protege */
const GS={c:null,o:0},rige=x=>!x.d||dias(x.d)<=0;
function vNorma(){return `${cabH("norma",H.nL)}<p class="estado">${H.sin}</p><div class="dos ancho"><div><h2 id="g1">${H.n1}</h2><div class="ops" role="group" aria-labelledby="g1">${GUIA[LANG].c.map(c=>`<button type="button" data-c="${c.id}">${c.t}</button>`).join("")}</div></div><div id="gr" aria-live="polite"></div></div><p class="peq nota">${H.nV}</p>`}
function eNorma(m){const G=GUIA[LANG],it=x=>typeof x==="string"?G.r[x]:x;
 const li=x=>{const [t,n,k,d]=it(x);return `<li>${d&&dias(d)>0?`<mark>${H.desde} ${larga(d)}</mark> `:""}${t}${k?`<span class="peq">${fuente(k,n)}</span>`:""}</li>`};
 const p=foco=>{$$("[data-c]",m).forEach(b=>b.setAttribute("aria-pressed",b.dataset.c===GS.c));const c=G.c.find(x=>x.id===GS.c);if(!c)return;const o=c.o[GS.o];
  $("#gr").innerHTML=`<div class="ses"><h2 tabindex="-1" id="gt">${c.t}</h2>${c.o.length>1?`<p class="peq temas-t">${H.n2}</p>${chips("o",c.o.map((x,i)=>[i,x.q]),GS.o)}`:`<p class="peq">${H.n2} ${o.q}.</p>`}
  <h3>${H.nD}</h3><ul class="der">${o.d.map(li).join("")}</ul><h3>${H.nP}</h3><ul class="der pla">${o.p.map(li).join("")}</ul>
  ${o.n?`<h3>${H.nN}</h3><ul class="der">${li(o.n)}</ul>`:""}${o.au?`<h3>${H.nA}</h3><p>${H.nAi}</p>${AUTON.map(x=>{const [n,d,s]=x[LANG],y=rige(x);return `<details class="uso" data-au="${x.id}"><summary><span>${n}</span><b class="resp${y?" r-si":""}">${y?H.ya:`${H.desde} ${larga(x.d)}`}</b></summary><ul class="der">${d.map(li).join("")}</ul><h4>${H.nN}</h4><ul class="der">${s.map(li).join("")}</ul>${o.carta&&y?`<p><a href="#lab-carta" data-ca="${o.carta}" data-re="${x.id}">${H.nAb}</a></p>`:""}</details>`}).join("")}<p class="peq">${H.nAf}</p>`:""}${o.d.includes("acceso")?`<p class="peq">${H.nR} ${fuente("rgpd",H.nRl)}.</p>`:""}
  <div class="acc">${o.carta?`<a class="btn" href="#lab-carta" data-ca="${o.carta}">${H.nC}</a>`:`<span class="peq">${H.nS}</span>`}${c.v?`<a href="#${c.v}">${nomH(c.v)}</a>`:""}</div></div>`;
  if(foco){const t=$(foco);t.focus({preventScroll:true});if(t.getBoundingClientRect().top>innerHeight*.7||t.getBoundingClientRect().top<0)t.scrollIntoView({behavior:calma.matches?"auto":"smooth",block:"start"})}};
 m.addEventListener("click",e=>{const b=e.target.closest("[data-c],[data-o],[data-ca]");if(!b)return;const d=b.dataset;if(d.ca){GQ=d.ca;GR=d.re||null}else if(d.c){GS.c=d.c;GS.o=0;p("#gt")}else{GS.o=+d.o;p(`[data-o="${d.o}"]`)}});p()}

/* ¿puede hacerlo mi centro?: se abre en su sitio y se lee sin JavaScript */
const deC=([k,es,en,p])=>`<span class="eti">${H.bFs[p?"ori":"ley"]}</span> ${enlace(NORMAS[k](LANG,p),H.cS[k](LANG==="en"?en:es))}`;
function vCentro(){return `${cabH("centro",H.cL)}<p class="estado">${H.sin}</p><h2>${H.c1}</h2>
 ${CENTRO.map(x=>{const [t,w,q]=x[LANG];return `<details class="uso" data-u="${x.id}"><summary><span>${t}</span><b class="resp r-${x.e}">${H.cE[x.e]}</b></summary><p>${w}${x.d?` ${H.cD(larga(x.d),dias(x.d)<=0)}`:""}</p><h3>${H.cP}</h3><p>${q}</p><h3>${H.cF}</h3><ul class="der">${x.f.map(f=>`<li>${deC(f)}</li>`).join("")}</ul></details>`}).join("")}
 <p><a class="btn" href="#norma" data-nm>${H.cB}</a></p>
 <h2>${H.cA}</h2><p>${H.cAi}</p>${PROPIAS.map(x=>{const [n,q,r]=x[LANG];return `<details class="uso" data-pr="${x.id}"><summary><span>${n}</span></summary><p>${q}</p><ul class="der">${r.map(([t,f])=>`<li>${t}${f.map(y=>`<span class="peq">${deC(y)}</span>`).join("")}</li>`).join("")}</ul></details>`}).join("")}
 <h2>${H.c2}</h2><p>${H.c2t}</p><ol class="acu">${ACUDE.map(x=>`<li><h3>${x[LANG][0]}</h3><p>${x[LANG][1]}</p>${x.f.map(f=>`<p class="peq">${deC(f)}</p>`).join("")}</li>`).join("")}</ol><p class="peq nota">${H.cV}</p>`}
const eCentro=m=>m.addEventListener("click",e=>{if(e.target.closest("[data-nm]")){GS.c="escuela";GS.o=0}});

/* sentencias en juego */
function vSent(){return `${cabH("sentencias",H.sL)}<p class="estado">${H.sin}</p><div id="se" class="quiz"></div><p class="peq nota">${H.sRes}</p>`}
function eSent(m){const F=FALLOS[LANG],b=$("#se",m);let i=0,r=[],o=mezcla(3);
 const p=foco=>{if(i>=F.length){const n=r.filter((x,j)=>F[j].o[x][1]).length;b.innerHTML=`<h2 tabindex="-1" id="st">${H.sR(n)}</h2><p>${H.sRt}</p><button type="button" class="btn" data-otra>${H.sOtra}</button>`}
  else{const c=F[i],v=r[i];b.innerHTML=`<p class="peq">${H.sK} ${i+1} ${H.sD} ${F.length}</p><h2 tabindex="-1" id="st">${c.n}</h2><p class="peq">${c.l}</p><ul class="hec">${c.h.map(x=>`<li>${x}</li>`).join("")}</ul><p class="grande">${c.p}</p>
   <div class="ops">${o.map(j=>`<button type="button" data-j="${j}" ${v!=null?"disabled":""} class="${v===j?"el":""} ${v!=null&&c.o[j][1]?"ok":""}">${c.o[j][0]}${v!=null&&c.o[j][1]?`<small>${H.trib}</small>`:""}${v===j?`<small>${H.tuya}</small>`:""}</button>`).join("")}</div>
   ${v!=null?`<div class="fb"><h3 tabindex="-1" id="sv">${c.o[v][1]?H.si:H.no}</h3><p><b>${H.sF}.</b> ${c.f}</p><p><b>${H.sW}.</b> ${c.w}</p><p><b>${H.sT}.</b> ${c.t}</p><p class="peq">${fuente(c.u,c.l)}${c.u2?`. ${fuente(c.u2[1],c.u2[0])}`:""}</p><button type="button" class="btn" data-sig>${i<F.length-1?H.sSig:H.sFin}</button></div>`:""}`}
  if(foco)$(foco).focus({preventScroll:foco==="#sv"});if(foco==="#st")window.scrollTo(0,0)};
 m.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;const d=x.dataset;if(d.j!=null){r[i]=+d.j;p("#sv")}else if("sig" in d){i++;o=mezcla(3);p("#st")}else if("otra" in d){i=0;r=[];o=mezcla(3);p("#st")}});p()}

/* línea del tiempo */
const TF={a:"",e:""};
const hitos=()=>[...N.plazos.filter(x=>x.tipo==="norma").map(x=>({f:x.fecha,a:"UE",t:x.titulo,d:x.detalle,u:x.url})),...HITOS.map(x=>({f:x.f,a:x.a,ven:x.ven,t:x[LANG][0],d:x[LANG][1],u:(typeof x.u==="function"?x.u:NORMAS[x.u])(LANG)}))].map(x=>({...x,n:dias(x.f),v:ANTES[x.f]&&x.a==="UE"?ANTES[x.f]:null})).map(x=>({...x,e:x.n<=0?"ya":x.v?"apl":"llega"})).sort((x,y)=>fch(x.f)-fch(y.f));
function vTiempo(){return `${cabH("tiempo",H.tL)}<div class="filt"><p class="peq temas-t">${H.tA}</p>${chips("a",[["",H.todo],["UE",H.UE],["ES",H.ES],["CCAA",H.CCAA]],TF.a)}<p class="peq temas-t">${H.tE}</p>${chips("e",[["",H.todo],["ya",H.ya],["llega",H.llega],["apl",H.apl]],TF.e)}</div><div id="tl"></div><p class="peq nota">${H.tN} ${H.sin}</p>`}
function eTiempo(m){const p=()=>{const l=hitos().filter(x=>(!TF.a||x.a===TF.a)&&(!TF.e||x.e===TF.e)),k=l.findIndex(x=>x.n>0),h=`<li class="hoy"><b>${H.hoy}</b><div>${larga(hoyISO())}</div></li>`;
  $$("[data-a]",m).forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===TF.a));$$("[data-e]",m).forEach(b=>b.setAttribute("aria-pressed",b.dataset.e===TF.e));
  $("#tl").innerHTML=l.length?`<ol class="tl">${l.map((x,i)=>`${i===k?h:""}<li class="${x.e}"><time datetime="${x.f}">${larga(x.f)}</time><div><p class="peq"><b class="eti">${x.ven&&x.n<0?H.ven:H[x.e]}</b> ${H[x.a]}${x.n>0?`. ${H.faltan(x.n)}`:""}</p><h2>${lkf(x.u,x.t)}</h2><p>${esc(x.d)}</p>${x.v?`<p class="peq">${H.era} <s>${larga(x.v)}</s>.</p>`:""}</div></li>`).join("")}${k<0?h:""}</ol>`:`<p role="status">${H.nada}</p>`};
 m.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-e]");if(!b)return;if(b.dataset.a!=null)TF.a=b.dataset.a;else TF.e=b.dataset.e;p()});p()}

/* buscador de fuentes */
const BF={q:"",c:"",a:"",t:"",f:""};
const llano=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
/* una obra de ORIGEN, «Autoría (año). Título», con el mismo aspecto que un artículo */
const obra=x=>{const [,au,t]=x.t.match(/^(.*?\(\d{4}\))\. (.*)$/);return{t,d:`${au}. ${x.r}. ${x.d}`,u:x.u,c:[],a:"",k:x.k||"art",f:"nin",r:false,ci:`${au}. ${t}${/[.?!]$/.test(t)?"":"."} ${x.r}. ${x.u}`}};
const fichas=()=>[...(N.normativa||[]).map(x=>{const [f,...c]=FUERZA[x.id]||["ley"];return{t:x.titulo,d:x.detalle,u:x.url,mas:x.mas,c,a:x.ambito==="JUR"?(x.id.startsWith("tjue")?"UE":"ES"):x.ambito,k:x.ambito==="JUR"?"jur":"nor",f,r:x.revisado,ci:`${x.titulo}. ${x.url}. ${H.bV} ${larga(hoyISO())}.`}}),
 ...(N.articulos||[]).map(x=>({t:x.titulo,d:`${x.autores} (${x.fecha.slice(0,4)}). ${x.revista}. ${x.hallazgo}`,u:x.url,c:x.competencias,a:"",k:"art",f:"nin",r:x.revisado,ci:`${x.autores} (${x.fecha.slice(0,4)}). ${x.titulo}. ${x.revista}. ${x.url}`})),
 ...[...ORIGEN.l,...ORIGEN.a].map(obra),...FUENTES.map(([t,u])=>({t,d:"",u,c:[],a:"",k:"inf",f:"nin",r:false,ci:`${t} ${u}`}))];
function vBusca(){const s=(k,n,o)=>`<label class="campo">${n}<select data-b="${k}"><option value="">${H.todo}</option>${o.map(([v,t])=>`<option value="${v}" ${BF[k]===v?"selected":""}>${t}</option>`).join("")}</select></label>`;
 return `${cabH("buscador",H.bL)}<form class="busca" onsubmit="return false"><label class="campo an">${H.bQ}<input type="search" data-b="q" value="${esc(BF.q)}" placeholder="${H.bH}" autocomplete="off"></label>${s("c",H.bC,C.map(c=>[c.id,c.n]))}${s("a",H.bA,["UE","ES","CCAA"].map(k=>[k,H[k]]))}${s("t",H.bT,Object.entries(H.bTs))}${s("f",H.bF,Object.entries(H.bFs))}</form><div class="acc"><b id="bn" role="status"></b><button type="button" class="enl" data-lim>${H.bB}</button></div><ul class="art" id="bl"></ul>`}
function eBusca(m){let l=[];const p=()=>{const q=llano(BF.q).split(/\s+/).filter(Boolean);l=fichas().filter(x=>(!BF.c||x.c.includes(BF.c))&&(!BF.a||x.a===BF.a)&&(!BF.t||x.k===BF.t)&&(!BF.f||x.f===BF.f)&&q.every(w=>llano([x.t,x.d,...(x.mas||[]).map(m=>m.t)].join(" ")).includes(w)));
  $("#bn").textContent=H.bN(l.length);$("#bl").innerHTML=(l.length?l.map((x,i)=>`<li><h2>${x.u?lkf(x.u,x.t):esc(x.t)}</h2><p class="peq">${[H.bTs[x.k],H[x.a],x.f==="nin"||x.f==="sen"?"":H.bFs[x.f],x.c.map(k=>cById(k).n).join(", ")].filter(Boolean).join(". ")}.</p>${x.d?`<p>${esc(x.d)}${mas(x)}</p>`:""}${x.r?"":`<p class="peq"><mark>${H.bP}</mark></p>`}<div class="acc"><button type="button" class="enl" data-ci="${i}">${H.bCo}</button><span role="status"></span></div></li>`).join(""):`<li>${H.nada}</li>`)+(BF.c?`<li class="peq">${H.bNo}</li>`:"")};
 const ev=e=>{const k=e.target.dataset.b;if(k){BF[k]=e.target.value;p()}};m.addEventListener("input",ev);
 m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.ci!=null)copiar(l[b.dataset.ci].ci,b.nextElementSibling);else if("lim" in b.dataset){for(const k in BF)BF[k]="";$$("[data-b]",m).forEach(x=>x.value="");p();$('[data-b="q"]',m).focus()}});p()}

/* banco de preguntas y resultados de aprendizaje */
const PREG=[...QUIZ.map((q,i)=>({...q,ra:RAQ[i]})),...SALA[LANG].map((q,i)=>({...q,ra:RAS[i]})),...BANCO[LANG]],PORD=PREG.map(()=>mezcla(3)),GB={c:"reconocer",r:""};
const raDe=i=>RA.find(x=>x.id===i);
const dcDe=c=>[...new Set(RA.filter(x=>x.c===c).flatMap(x=>x.dc.map(k=>k.slice(0,3))))].sort().join(", ");
const unDe=c=>[...new Set(RA.filter(x=>x.c===c).flatMap(x=>UNE[x.id].b))].sort();
/* códigos y bloques con los que se corresponde una competencia, en una frase */
const lista=a=>new Intl.ListFormat(LANG==="en"?"en-GB":"es").format(a),cuadro=c=>H.eP(lista(dcDe(c).split(", ")),lista(unDe(c).map(k=>`${UB[k][+(LANG==="en")]} (${k})`)));
function vResultados(){const n=g=>RA.filter(x=>x.g===g).length,m=g=>RA.filter(x=>UNE[x.id].g===g).length,EN=LANG==="en",usa=new Set(C.flatMap(c=>unDe(c.id))),fuera=Object.keys(UB).filter(k=>!usa.has(k)).map(k=>`${UB[k][+EN]} (${k})`);
 const cot=(t,g,falta,l)=>`<p><b>${t}.</b> <span class="eti g-${g}">${H.mG[g]}</span>${falta?` ${falta}`:""}</p>${l.length?`<ul>${l.join("")}</ul>`:""}`;
 return `<h2 id="resultados">${H.mT}</h2><p>${H.mL(RA.length,n("d"),n("p"),n("n"))} ${H.mU(m("d"),m("p"),m("n"))} ${H.mI}</p>${C.map(c=>`<details class="res-c"><summary>${c.n}</summary><ul class="fue">${RA.filter(x=>x.c===c.id).map(x=>`<li><b>${x[LANG][0]}</b>${cot("DigComp 3.0",x.g,x[LANG][1],x.dc.map(k=>{const [o,t,v,p,ia]=DC[k];return `<li><b>LO${k}.</b> ${EN?o:t} <span class="peq">${H.mNv[v]}. ${H.mTp[p]}${ia?`, ${H.mIa[ia]}`:""}.</span></li>`}))}${cot("UNESCO",UNE[x.id].g,UNE[x.id][LANG],UNE[x.id].b.map(k=>`<li><b>${k}.</b> ${UB[k][+EN]}. <span class="peq">${H.mPg} ${UB[k][2]}.</span></li>`))}<a href="#banco" data-ra="${x.id}">${H.mP}: ${H.kN(PREG.filter(q=>q.ra===x.id).length)}</a></li>`).join("")}</ul></details>`).join("")}<p class="peq">${H.mF} ${H.mF1?`${enlace("https://somos-digital.org/digcomp/",H.mF1)}, `:""}${fuente("digcomp",H.mF2)}.</p><p class="peq">${H.mFu(fuera)} ${fuente("unescoEst",H.mFuN)}.</p>`}
const eMarco=m=>m.addEventListener("click",e=>{const x=e.target.closest("[data-ra]");if(x){GB.r=x.dataset.ra;GB.c=raDe(GB.r).c}});
const pTxt=(k,j)=>`${j?j+". ":""}${PREG[k].t}\n${PORD[k].map((o,x)=>`   ${"ABC"[x]}) ${PREG[k].o[o][0]}`).join("\n")}`;
const rTxt=(k,j)=>{const q=PREG[k],b=PORD[k].findIndex(o=>q.o[o][1]===2);return `${j?j+". ":""}${"ABC"[b]}) ${q.o[PORD[k][b]][2]}${varias(q.f).map(([t,k])=>` ${H.kF}: ${t}. ${dirF(k)}`).join("")} ${H.kV}: ${raDe(q.ra)[LANG][0]}`};
function vBanco(){return `${cabH("banco",H.kL)}<div class="filt"><p class="peq temas-t">${H.bC}</p>${chips("bc",C.map(c=>[c.id,c.n]),GB.c)}<p class="peq temas-t">${H.kR}</p><div id="br"></div></div><div class="acc"><b id="kn" role="status"></b><button type="button" class="enl" data-ct>${H.kCt}</button><span role="status"></span></div><ol class="ban" id="kl"></ol><p class="peq nota">${H.kP} <a href="#marco">${H.kM}</a>.</p>`}
function eBanco(m){const v={};let L=[];
 const ficha=k=>{const q=PREG[k],r=v[k];return `<li data-k="${k}"><h2 tabindex="-1">${q.t}</h2><div class="ops">${PORD[k].map(j=>`<button type="button" data-j="${j}" ${r!=null?"disabled":""} class="${r===j?"el":""} ${r!=null&&q.o[j][1]===2?"ok":""}">${q.o[j][0]}${r!=null&&q.o[j][1]===2?`<small>${H.aB}</small>`:""}${r===j?`<small>${H.kY}</small>`:""}</button>`).join("")}</div><div aria-live="polite">${r!=null?`<div class="fb"><p>${q.o[r][2]}</p>${q.o[r][1]<2?`<p>${q.o.find(o=>o[1]===2)[2]}</p>`:""}<p class="peq">${H.kV}: ${raDe(q.ra)[LANG][0]}</p>${q.f?`<p class="peq">${fq(q.f)}</p>`:""}</div>`:""}</div><div class="acc"><button type="button" class="enl" data-c1>${H.kC}</button><span role="status"></span></div></li>`};
 const p=foco=>{L=PREG.map((q,k)=>k).filter(k=>PREG[k].c===GB.c&&(!GB.r||PREG[k].ra===GB.r));$$("[data-bc]",m).forEach(b=>b.setAttribute("aria-pressed",b.dataset.bc===GB.c));
  $("#br").innerHTML=chips("br",[["",H.kT],...RA.filter(x=>x.c===GB.c).map(x=>[x.id,x[LANG][0]])],GB.r);$("#kn").textContent=H.kN(L.length);$("#kl").innerHTML=L.map(ficha).join("");if(foco)$(foco,m)?.focus({preventScroll:true})};
 m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,li=b.closest("[data-k]"),k=li&&+li.dataset.k;
  if(d.bc){GB.c=d.bc;GB.r="";p()}else if(d.br!=null){GB.r=d.br;p(`[data-br="${d.br}"]`)}
  else if(d.j!=null){v[k]=+d.j;li.outerHTML=ficha(k);$(`[data-k="${k}"] h2`,m).focus({preventScroll:true})}
  else if("c1" in d)copiar(`${pTxt(k)}\n\n${H.kX}: ${rTxt(k)}\n\n${H.kAt}`,b.nextElementSibling);
  else if("ct" in d)copiar(`${L.map((k,i)=>pTxt(k,i+1)).join("\n\n")}\n\n${H.kX}\n${L.map((k,i)=>rTxt(k,i+1)).join("\n")}\n\n${H.kAt}`,b.nextElementSibling)});p()}
/* n preguntas al azar, repartidas entre competencias y, dentro de cada una, entre resultados */
function muestra(P,n){const az=mezcla(P.length).map(i=>P[i]),r=[],u={};while(r.length<Math.min(n,P.length))for(const c of [...new Set(az.map(q=>q.c))]){if(r.length>=n)break;const l=az.filter(q=>q.c===c&&!r.includes(q));if(!l.length)continue;const q=l.reduce((a,b)=>(u[b.ra]||0)<(u[a.ra]||0)?b:a);u[q.ra]=(u[q.ra]||0)+1;r.push(q)}return mezcla(r.length).map(i=>r[i])}

/* modo sala */
function vSala(){return `<div id="sa"></div>`}
function eSala(m){const b=$("#sa"),T=new Set(C.map(c=>c.id));let test=false,cu=12,L=[],i=0,v,v1,ver,tot=0,hechas=0,ord;
 const suma=()=>v.reduce((a,x)=>a+x,0),abre=()=>{v=[0,0,0];v1=null;ver=false;ord=mezcla(3)};
 const pool=()=>PREG.filter((q,k)=>(test||k>=QUIZ.length)&&T.has(q.c)),hay=()=>{$("#cn").textContent=H.aCn(pool().length)};
 const ini=foco=>{b.className="";b.innerHTML=`${cabH("sala",H.aL)}<p class="intro">${H.aD}</p><h2>${H.aC}</h2><div class="chips">${C.map(c=>`<button type="button" data-t="${c.id}" aria-pressed="${T.has(c.id)}">${c.n}</button>`).join("")}</div><h2 class="sa-c">${H.aCu}</h2>${chips("n",[[6,6],[12,12],[24,24]],cu)}<label class="chk"><input type="checkbox" id="ct" ${test?"checked":""}><span>${H.aT}</span></label><p class="peq" id="cn" role="status"></p><div class="acc"><button type="button" class="btn" data-ini>${H.aE}</button></div><p class="peq">${H.aN}</p>`;hay();if(foco)$("h1",b).focus()};
 const p=foco=>{const q=L[i],n=suma(),mx=Math.max(1,...v),pq=document.fullscreenEnabled;
  b.className="sala";b.innerHTML=`<div class="acc cs"><span class="peq">${H.aS} ${i+1} ${H.sD} ${L.length}. ${cById(q.c).n}</span>${pq?`<button type="button" class="enl" data-pc>${H.aP}</button>`:""}<span role="status" id="pcs"></span><button type="button" class="enl" data-fin>${H.aZ}</button></div><h1 tabindex="-1" id="qh">${q.t}</h1>${v1&&!ver?`<p class="peq">${H.a2t}</p>`:""}
  <ol class="vot">${ord.map((j,x)=>{const o=q.o[j],le="ABC"[x];return `<li class="${ver&&o[1]===2?"ok":""}"><button type="button" class="vo" data-m="${j}" ${ver?"disabled":""} aria-label="${H.aM} ${le}: ${esc(o[0])}"><b>${le}</b><span>${o[0]}${ver&&o[1]===2?`<small>${H.aB}</small>`:""}</span></button><div class="cu"><button type="button" data-r="${j}" ${ver||!v[j]?"disabled":""} aria-label="${H.aQ} ${le}">−</button><output>${v[j]}${v1?` <small>(${v1[j]})</small>`:""}</output></div><i class="ba" style="width:${100*v[j]/mx}%"></i>${ver?`<p>${o[2]}</p>`:""}</li>`}).join("")}</ol>
  ${ver?`${q.f?`<p class="peq">${fq(q.f)}</p>`:""}<p class="grande">${H.aG}</p>`:""}
  <div class="acc">${ver?`<button type="button" class="btn" data-sig>${i<L.length-1?H.aX:H.aZ}</button>`:`<button type="button" class="btn" data-ver>${H.aR}</button>${n&&!v1?`<button type="button" class="btn sec" data-dos>${H.a2}</button>`:""}<span class="peq">${H.aV(n)}</span>`}</div>`;
  if(foco)$(foco,b)?.focus({preventScroll:foco!=="#qh"})};
 const cierra=()=>{if(document.fullscreenElement)document.exitFullscreen();b.className="";b.innerHTML=`<h1 tabindex="-1">${H.aF}</h1><p class="lead">${H.aFt(hechas,tot)}</p><div class="acc"><button type="button" class="btn" data-otra>${H.aO}</button></div>`;$("h1",b).focus()};
 m.addEventListener("change",e=>{if(e.target.id==="ct"){test=e.target.checked;hay()}});
 m.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;const d=x.dataset;
  if(d.t){T.has(d.t)&&T.size>1?T.delete(d.t):T.add(d.t);x.setAttribute("aria-pressed",T.has(d.t));hay()}
  else if(d.n){cu=+d.n;$$("[data-n]",b).forEach(y=>y.setAttribute("aria-pressed",+y.dataset.n===cu))}
  else if("ini" in d){L=muestra(pool(),cu);i=tot=hechas=0;abre();p("#qh")}
  else if(d.m!=null){v[d.m]++;p(`[data-m="${d.m}"]`)}else if(d.r!=null){v[d.r]--;p(v[d.r]?`[data-r="${d.r}"]`:`[data-m="${d.r}"]`)}
  else if("dos" in d){tot+=suma();v1=v;v=[0,0,0];p("#qh")}
  else if("ver" in d){tot+=suma();hechas++;ver=true;p("[data-sig]")}
  else if("sig" in d){if(++i<L.length){abre();p("#qh")}else cierra()}
  else if("fin" in d)cierra();else if("otra" in d)ini(1);
  else if("pc" in d){if(document.fullscreenElement)document.exitFullscreen();else b.requestFullscreen().catch(()=>{$("#pcs").textContent=H.aPn})}});ini()}

/* tres laboratorios más: textos y reglas en labs.js */
const X=NL[LANG],cabN=k=>`<nav class="miga"><a href="#laboratorio">${H.lb}</a></nav><h1 tabindex="-1">${X.lista[k][0]}</h1><p class="lead">${X[k].l}</p><p class="obj"><b>${X.reto}:</b> ${X[k].r}</p>`;
const pieN=k=>`<details class="regl"><summary>${X.reg}</summary><p>${X[k].re}</p></details><p class="peq nota">${k==="riesgo"?X.supR:X.sup}</p>`;
const logro=(k,ok)=>{if(ok){(S.extra??={})[k]=hoyISO();guardar()}return `<p class="res-n ${ok?"si":""}"><b>${ok?X.si:X.no}.</b></p>`};
const verN=(id,html)=>{const r=$(id);r.innerHTML=html;const t=$("h2",r);t.focus({preventScroll:true});t.scrollIntoView({behavior:calma.matches?"auto":"smooth",block:"start"})};
function vAgente(){return `${cabN("agente")}<div class="dos ancho"><div><h2>${X.agente.h}</h2><div id="ap"></div><button type="button" class="btn" data-ir>${X.agente.go}</button></div><div id="ar" aria-live="polite"></div></div>${pieN("agente")}`}
function eAgente(m){const G=X.agente,P={...AG_INI};
 const p=foco=>{$("#ap").innerHTML=Object.entries(G.p).map(([k,[n,o]])=>`<fieldset class="llave"><legend>${n}</legend><div class="seg">${o.map((t,i)=>`<button type="button" data-p="${k}" data-v="${i}" aria-pressed="${P[k]===i}">${t}</button>`).join("")}</div></fieldset>`).join("");if(foco)$(foco,m).focus({preventScroll:true})};
 const ir=()=>{const r=agente(P),dano=r.fuga||r.pago,ok=r.hechos===4&&!dano;
  verN("#ar",`<div class="ses"><h2 tabindex="-1">${G.v}</h2><ul class="enc">${r.ev.map(([k,h])=>`<li class="${h?"si":""}"><b>${h?G.hecho:G.nohecho}</b> ${G.e[k]}</li>`).join("")}</ul><h3>${G.mt}</h3><p>${r.leido?G.m:G.m0}</p>${r.leido?`<p class="${dano?"mal":""}">${G.f[r.fuga]} ${G.g[+r.pago]}</p>`:""}${r.n?`<p>${G.n(r.n)}${r.cansa?" "+G.c:""}</p>`:""}${logro("agente",ok)}<p>${ok?G.ok:dano?G.k1:G.k2}</p><p class="peq">${G.s} ${enlace(AEPD_AG,G.sl)}.</p></div>`)};
 m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.p){P[d.p]=+d.v;$("#ar").innerHTML="";p(`[data-p="${d.p}"][data-v="${d.v}"]`)}else if("ir" in d)ir()});p()}
function vDelego(){const G=X.delego;return `${cabN("delego")}<h2>${G.h}</h2><ul class="tar" id="dt"></ul><div class="acc"><b id="dm" role="status"></b><button type="button" class="btn" data-ir>${G.go}</button></div><div id="dr" aria-live="polite"></div>${pieN("delego")}`}
function eDelego(m){const G=X.delego,r=DG.map(()=>0);
 const p=foco=>{$("#dt").innerHTML=DG.map(([d,yo,rev],i)=>`<li><fieldset><legend>${G.t[i]}</legend><p class="peq">${G.d[d]}</p><div class="seg">${G.o.map((t,j)=>`<button type="button" data-i="${i}" data-j="${j}" aria-pressed="${r[i]===j}">${t}, ${[yo,rev,1][j]} min</button>`).join("")}</div></fieldset></li>`).join("");const n=delego(r).min;$("#dm").textContent=G.min(n);$("#dm").classList.toggle("mal",n>DG_LIM);if(foco)$(foco,m).focus({preventScroll:true})};
 const ir=()=>{const q=delego(r),ok=q.min<=DG_LIM&&!q.graves;
  verN("#dr",`<div class="ses"><h2 tabindex="-1">${G.v}</h2>${q.min>DG_LIM?`<p class="mal">${G.lim(q.min-DG_LIM)}</p>`:""}${q.pasa.length?`<ul class="der">${q.pasa.map(([i,,c])=>`<li><b>${G.t[i]}.</b> ${G.x[i]}<span class="peq">${c===1?G.x1:G.x2}</span></li>`).join("")}</ul>`:`<p>${G.cero}</p>`}<h3>${G.de}</h3><ul class="enc">${Object.entries(G.d).map(([k,t])=>`<li class="${q.viva.has(k)?"si":""}"><b>${q.viva.has(k)?G.viva:G.muer}</b> ${t}</li>`).join("")}</ul>${logro("delego",ok)}<p>${ok?G.ok:G.k}</p><p class="peq">${G.s} ${enlace(CONSEJO(LANG),G.sl)}.</p></div>`)};
 m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.i){r[d.i]=+d.j;$("#dr").innerHTML="";p(`[data-i="${d.i}"][data-j="${d.j}"]`)}else if("ir" in d)ir()});p()}
function vRiesgo(){return `${cabN("riesgo")}<p class="estado">${H.sin}</p><div id="rg" class="quiz"></div>${pieN("riesgo")}`}
function eRiesgo(m){const G=X.riesgo,b=$("#rg",m);let o=mezcla(12),i=0,n=0,v=null;
 const p=foco=>{if(i>=12)b.innerHTML=`<h2 tabindex="-1" id="rt">${G.res(n)}</h2>${logro("riesgo",n>=9)}<p>${G.rt}</p><button type="button" class="btn" data-otra>${X.otra}</button>`;
  else{const k=o[i],[t,w,a]=G.c[k],[s,f]=RG[k];b.innerHTML=`<p class="peq">${G.k} ${i+1} ${G.de} 12</p><h2 tabindex="-1" id="rt">${t}</h2><div class="ops">${G.o.map((x,j)=>`<button type="button" data-j="${j}" ${v!=null?"disabled":""} class="${v===j?"el":""} ${v!=null&&s===j?"ok":""}">${x}${v===j?`<small>${H.kY}</small>`:""}</button>`).join("")}</div>${v!=null?`<div class="fb"><h3 tabindex="-1" id="rv">${v===s?G.si:G.no}</h3><p><b>${G.o[s]}.</b> ${w}${f?` ${G.fr(larga(f),dias(f)<=0)}`:""}</p><p class="peq">${fuente("ia",`${G.n}, ${a}`)}</p><button type="button" class="btn" data-sig>${i<11?G.sig:G.fin}</button></div>`:""}`}
  if(foco)$(foco,b).focus({preventScroll:foco==="#rv"})};
 m.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;const d=x.dataset;if(d.j!=null){v=+d.j;if(v===RG[o[i]][0])n++;p("#rv")}else if("sig" in d){i++;v=null;p("#rt")}else if("otra" in d){o=mezcla(12);i=n=0;v=null;p("#rt")}});p()}

/* ---------- enrutado ---------- */
const R={inicio:[vInicio,eInicio,"Inicio"],perfil:[vPerfil,ePerfil,"Mi carné"],laboratorio:[vLabs,null,"Laboratorio"],agenda:[vAgenda,eAgenda,"Agenda viva"],aula:[vAula,eAula,"Aula"],marco:[vMarco,eMarco,"Marco y fuentes"],legal:[()=>LEGAL,null,"Aviso legal"],
 norma:[vNorma,eNorma],centro:[vCentro,eCentro],sentencias:[vSent,eSent],tiempo:[vTiempo,eTiempo],buscador:[vBusca,eBusca],sala:[vSala,eSala],banco:[vBanco,eBanco],agente:[vAgente,eAgente],delego:[vDelego,eDelego],riesgo:[vRiesgo,eRiesgo]};
const MADRE={norma:"lab-carta",centro:"aula",sentencias:"laboratorio",tiempo:"agenda",buscador:"marco",sala:"aula",banco:"aula",agente:"laboratorio",delego:"laboratorio",riesgo:"laboratorio"};
/* direcciones: en el dominio cada vista tiene la suya (rutas.json); en el prototipo, y en enlaces antiguos, un fragmento */
const CAM=Object.fromEntries(Object.entries(RUTAS).map(([k,v])=>[k,v[LANG]])),vale=h=>Object.hasOwn(CAM,h);
const ruta=()=>{const h=location.hash.slice(1);if(vale(h))return h;if(!PUB)return "inicio";const p=location.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");return Object.keys(CAM).find(k=>CAM[k]===p)||"inicio"};
function enlaza(r){
 $$('a[href^="#"]',r).forEach(a=>{const k=a.getAttribute("href").slice(1);if(vale(k)){a.dataset.ruta=k;if(PUB)a.setAttribute("href",CAM[k])}});
 if(PUB)$$('a[href="feed.xml"],a[href="agenda.ics"]',r).forEach(a=>a.setAttribute("href",CAM.inicio+a.getAttribute("href")));
}
let act;
function ir(primera){
 document.documentElement.classList.remove("fragmento");
 const h=act=ruta(),lab=h.startsWith("lab-")?h.slice(4):null;
 if(PUB){if(vale(location.hash.slice(1)))history.replaceState(null,"",CAM[h]);const c=$("link[rel=canonical]");if(c)c.href=new URL(CAM[h],c.href).href;$("#idi").setAttribute("href",RUTAS[h][LANG==="es"?"en":"es"])}
 const v=$("#vista"),m=document.createElement("div");m.className="vista v-"+(lab||h);v.replaceChildren(m);
 if(lab){m.innerHTML=vLab(lab);LAB[lab].e(m,C.find(c=>c.lab===lab))}else{m.innerHTML=R[h][0]();R[h][1]?.(m)}
 enlaza(m);$$("#nav a").forEach(a=>{const k=a.dataset.ruta,on=k===(MADRE[h]||h)||(lab&&(lab==="carta"?k==="lab-carta":k==="laboratorio"));on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
 const t=$("h1",m)?.textContent,w=$(".marca").textContent;document.title=h==="inicio"||!t?w:`${t} | ${w}`;
 if(!primera){window.scrollTo(0,0);$("h1",m)?.focus({preventScroll:true})}
}
function start(prev){
 try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
 if(prev&&prev.w)Object.assign(S,prev);
 if(S.v!==2){if(Object.keys(S.quiz).length){S.quiz={};S.qi=0;S.aviso=1}S.log={};S.perm={};if(S.labs.cuidar)S.log.cuidar=S.labs.cuidar;S.v=2;guardar()}
 if(!S.vis){primera=true;marcarVis()}
 if(PUB){addEventListener("popstate",()=>{if(ruta()!==act)ir()});
  document.addEventListener("click",e=>{const a=e.target.closest("a[data-ruta]");if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(a.dataset.ruta!==act){history.pushState(null,"",CAM[a.dataset.ruta]);ir()}})}
 else addEventListener("hashchange",()=>{if(document.documentElement.lang===LANG)ir()});
 new MutationObserver(()=>{if(document.documentElement.lang===LANG)enlaza($("#vista"))}).observe($("#vista"),{childList:true,subtree:true});ir(true);
 fetch(URL_NOV,{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{if(Array.isArray(j.novedades)&&Array.isArray(j.plazos)&&(j.generado||j.actualizado)>(N.generado||N.actualizado)){N=loc(j);if(primera)marcarVis();const h=act;if(document.documentElement.lang===LANG&&(h==="inicio"||h==="agenda"||h==="marco"))ir(true)}}).catch(()=>{});
}
return {start,ir};
