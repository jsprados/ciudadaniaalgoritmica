// Un control por hallazgo de la auditoría del 25-12-2026. Cada uno fallaba antes de su arreglo. Uso: node prueba-auditoria.js [url] [es|en] [id]
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const assert=require("assert");
const BASE=process.argv[2]||"http://localhost:8123/",IDI=process.argv[3]||"es",ES=IDI==="es",SOLO=process.argv[4];
/* t(vista): texto visible; p: página abierta; nueva(opciones): otra página */
const P={
 "D02":async({nueva})=>{for(const [w,h] of [[1280,860],[375,800]])for(const v of ["inicio","agenda","lab-carta"]){const p=await nueva({viewport:{width:w,height:h},isMobile:w<500}),s=await p.context().newCDPSession(p);await s.send("Network.enable");await s.send("Network.emulateNetworkConditions",{offline:false,latency:80,downloadThroughput:4e5,uploadThroughput:2e5});
  await p.addInitScript(()=>{window.__c=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__c+=e.value}).observe({type:"layout-shift",buffered:true})});await p.goto(BASE+"#"+v,{waitUntil:"load"});await p.waitForTimeout(1200);const c=await p.evaluate(()=>__c);await p.context().close();assert(c<.1,`CLS ${c.toFixed(3)} en ${v} a ${w}`)}},
 "D03":async({p,ve})=>{const T=new Set();for(const v of ["inicio","perfil","laboratorio","agenda","aula","marco","legal","norma","banco","lab-red","riesgo"]){await ve(v);T.add(await p.title())}assert.equal(T.size,11,[...T].join(", "))},
 "D04":async({t})=>{const x=await t("agenda");assert(/consultas y la normativa tampoco están revisadas|consultations and the legislation have not been reviewed either/.test(x),"falta el texto corregido");assert(!/Solo a mano|By hand only|Lo no revisado lleva una marca amarilla.{0,40}Artículos|Unreviewed items carry a yellow mark.{0,40}Academic/.test(x),"sigue el texto anterior")},
 "D05":async({p,ve})=>{await ve("buscador");const n=await p.locator("#bl>li").count(),m=await p.locator("#bl mark").count();assert.equal(m,n,`${m} marcas en ${n} fichas`)},
 "D06":async({p,ve})=>{await ve("inicio");const x=await p.textContent("#pie");assert(!/amarillo|Yellow/.test(x)&&/con IA|with AI/.test(x),x)},
 "D07":async({p,ve})=>{await ve("banco");await p.click('[data-bc="cuidar"]');const x=await p.textContent("#kl");assert(!/Solo lectura y que|Read only, and it/.test(x),"solo lectura, pero envía")},
 "D08":async({t})=>{assert(!/qué dominas|you are good at/.test(await t("inicio")),"promete dominio");assert(!/para medir|to measure/.test(await t("banco")),"sugiere medir")},
 "D09":async({p,ve,t})=>{const x=await t("marco");assert(!/sobre todo en una sola|mainly on just one/.test(x),"falso para deliberar: 3 de 7 resultados")},
 "D10":async({t})=>{assert(!/\bCare, 4 min/.test(await t("laboratorio")),"Care")},
 "D11":async({t})=>{assert(!/must not be used/.test(await t("legal")),"must not")},
 "D12":async({p,t})=>{const x=await t("lab-calibrar"),n=x.match(/[«“]([^»”]+)[»”] (?:también es|is also)/)[1],b=await p.$$eval("[data-n]",e=>e.map(y=>y.firstChild.textContent));assert(b.includes(n),n+" no está entre "+b)},
 "D16":async({ve,t,nueva})=>{const q=await nueva({},"2027-02-10T10:00:00");const x=await t("agenda",q);await q.context().close();assert(!/dónde puedes opinar|where you can have your say/.test(x),"invita a opinar sin consultas");assert(/dónde puedes opinar|where you can have your say/.test(await t("agenda",await nueva({},"2026-12-26T10:00:00"))),"con consultas debe decirlo")},
 "D17":async({p,ve})=>{await ve("banco");const li=p.locator("#kl>li").first(),n=async()=>/Qué se aprende:|What you learn:/.test(await li.textContent());assert(!await n(),"da la pista antes de responder");await li.locator("[data-j]").first().click();assert(await n(),"no aparece después")},
 "D18":async({p,ve})=>{await ve("lab-calibrar");for(let i=0;i<8;i++){await p.click('[data-v="true"]');await p.click('[data-n="100"]');const x=await p.textContent("#cal");if(/No era así|Not quite|It was not|mucha seguridad|very sure/.test(x)&&/mucha seguridad|very sure/.test(x)){assert(!/los que más se comparten/.test(x),"afirma sin fuente que son los que más se comparten");assert(/se contagian con facilidad|easy to pass on/.test(x),x);return}await p.click("[data-sig]")}throw Error("no apareció el aviso")},
 "D19":async({p,ve,t})=>{await ve("laboratorio");const n=await p.locator('#vista a[href^="#lab-"], #vista a[href="#agente"], #vista a[href="#delego"], #vista a[href="#riesgo"]').evaluateAll(e=>new Set(e.map(x=>x.getAttribute("href"))).size);assert.equal(n,9);const d=await p.getAttribute("meta[name=description]","content");assert(/nueve laboratorios|nine labs/.test(d),d)},
 "D20":async({p,ve})=>{await ve("lab-red");for(let i=1;i<await p.locator(".p").count();i++)await p.locator(".p").nth(i).press("Enter");const x=await p.textContent("#red-e");assert(ES?/amistades la han delatado/.test(x):/friends gave her away/.test(x),x)},
/* controles */
};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});let mal=0;
const nueva=async(o={},hora)=>{const c=await b.newContext({locale:ES?"es-ES":"en-GB",reducedMotion:"reduce",permissions:["clipboard-read","clipboard-write"],...o}),p=await c.newPage();if(hora)await p.clock.setFixedTime(new Date(hora));return p};
for(const [id,f] of Object.entries(P)){if(SOLO&&SOLO!==id)continue;const p=await nueva();const ve=async(v,q=p)=>{await q.goto("about:blank");await q.goto(BASE+"#"+v);await q.waitForTimeout(120)},t=async(v,q=p)=>{await ve(v,q);return(await q.textContent("#vista")).replace(/\s+/g," ")};
 try{await f({p,ve,t,nueva});console.log("correcto",id)}catch(e){mal++;console.log("FALLA",id,String(e.message).split("\n")[0].slice(0,200))}await p.context().close()}
await b.close();process.exit(mal?1:0)})();
