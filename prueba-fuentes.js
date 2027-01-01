// Comprueba que la web cita las fuentes que usa. Un control por hallazgo de la revisión del 30-12-2026: cada uno fallaba antes de su arreglo. Uso: node prueba-fuentes.js [url] [es|en] [id]
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const assert=require("assert"),fs=require("fs");
const BASE=process.argv[2]||"http://localhost:8123/",IDI=process.argv[3]||"es",SOLO=process.argv[4];
const lee=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),NOMBRES=["ORIGEN","CREDITO","QUIZ","SALA","BANCO","NORMAS","FUENTES"];
/* textos de la web en un idioma, leídos como los lee build.py */
const textos=l=>new Function([...["sim","cartas","citas","herramientas","banco","labs"].map(f=>lee(f+".js")),lee(l==="es"?"datos.js":"datos.en.js"),`return {${NOMBRES.map(n=>`${n}:typeof ${n}==="undefined"?null:${n}`)}}`].join("\n"))();
const T=textos(IDI),OTRO=textos(IDI==="es"?"en":"es");
/* preguntas que no llevan fuente porque piden un criterio, no un dato. Una pregunta nueva sin fuente hace fallar F03: o se le pone, o se añade aquí su número */
const SIN={QUIZ:[9,10,11],SALA:[1,2,3,5,9,10,11,12],BANCO:[2,3,4,8,17,19,22,24]};
const varias=f=>!f?[]:Array.isArray(f[0])?f:[f],dir=(k,l)=>/^https:/.test(k)?k:(typeof k==="function"?k:T.NORMAS[k])(l);
const preguntas=(X,l)=>Object.entries({QUIZ:X.QUIZ,SALA:X.SALA[l],BANCO:X.BANCO[l]});
/* documento al que lleva una dirección: una misma norma o un mismo artículo pueden tener varias */
const doc=u=>{let m;u=decodeURIComponent(u);return(m=u.match(/10\.\d{4,}\/[^\s?#]+/))?m[0].toLowerCase():(m=u.match(/(?:BOE-A|DOUE-[A-Z])-\d{4}-\d+/))?m[0]:(m=u.match(/CELEX:([\dA-Z]+)/))?m[1].replace(/^0(\d{4}[A-Z]\d{4})$/,"3$1"):(m=u.match(/\/eli\/(reg|dec|dir)\/(\d{4})\/(\d+)/))?"3"+m[2]+{reg:"R",dec:"D",dir:"L"}[m[1]]+m[3].padStart(4,"0"):u.replace(/^https:\/\/(www\.)?|[#?].*$|\/$/g,"")};
/* enlaces que no necesitan ficha: leyes autonómicas que solo se mencionan, otra dirección de un documento que ya la tiene, una noticia de la Agenda, la licencia, la portada de la AEPD y la página del titular. Un documento nuevo sin ficha hace fallar F06: o se le pone en FUENTES, ORIGEN o «normativa», o se añade aquí */
const FUERA=["BOE-A-2025-720","BOE-A-2025-10884","BOE-A-2025-1","BOE-A-2023-8795","BOE-A-2026-10117","BOE-A-2023-1405","somos-digital.org/digcomp","intef.es/wp-content/uploads/2026/11/Orientaciones_para_la_integracion_de_la_inteligenc-1.pdf","creativecommons.org/licenses/by/4.0/deed.es","creativecommons.org/licenses/by/4.0/deed.en","aepd.es","goatcounter.com/help/privacy","boe.es/doue/2026/1744/L00001-00041.pdf","digital-strategy.ec.europa.eu/en/news/commission-fines-tiktok-eur191-billion-breaching-digital-services-act","w3.ual.es/~jsprados/"];
/* direcciones escritas en el código, o formadas con BOE() y EU() */
const usados=()=>["cartas.js","citas.js","herramientas.js","banco.js","labs.js","app.js","datos.js","datos.en.js"].map(lee).flatMap(s=>[...(s.match(/https:\/\/[^\s"'<>`\\)]+/g)||[]).filter(u=>!/\$\{|[=:]$/.test(u)),...[...s.matchAll(/\b(?:BOE|EU)\("([^"]+)"/g)].map(m=>/^BOE/.test(m[1])?m[1]:"CELEX:"+m[1])]);
/* t(vista): texto visible; enl(selector): enlaces de la página, [dirección, texto] */
const P={
 "F01":async({ve,t,enl})=>{const O=T.ORIGEN;assert(O?.l?.length,"no dice de dónde viene el enfoque");const x=await t("marco"),h=await enl("#vista a");assert(x.includes(O.t)&&x.includes(O.p),"el apartado no sale en Marco");
  for(const o of O.l){const a=h.find(y=>y[0]===o.u);assert(a&&/\(\d{4}\)/.test(a[1]),"sin enlace con autoría y año: "+o.t);assert(o.r&&o.d&&x.includes(o.d),"no dice qué se tomó de "+o.t)}
  assert.deepEqual(O.l.map(o=>o.u),OTRO.ORIGEN.l.map(o=>o.u),"las obras no son las mismas en los dos idiomas")},
 "F02":async({p,ve,t,enl})=>{const K=T.CREDITO;assert(K,"ningún crédito junto a lo que sale de cada obra");const u=k=>K[k].match(/href="([^"]+)"/)[1],hay=async(k,s)=>assert((await enl(s)).some(y=>y[0]===u(k)),"falta el crédito: "+k);
  await ve("aula");await hay("espejo","#vista p.peq a");await hay("sesion","#plan a");await p.locator('[data-a="g"]').nth(1).click();assert((await p.textContent("#plan")).includes(T.ORIGEN.t),"el grupo de universidad no sabe qué leer");
  await p.click("#plan [data-cop]");await p.waitForTimeout(80);assert((await p.evaluate(()=>navigator.clipboard.readText())).includes(u("sesion")),"la sesión copiada no lleva el crédito");
  await ve("lab-red");await hay("red","#vista a");await ve("lab-linea");await p.locator("[data-p]").first().click();await hay("linea","#contra a");
  await ve("lab-calibrar");while(await p.locator('[data-v="true"]').count()){await p.click('[data-v="true"]');await p.click('[data-n="100"]');await p.click("[data-sig]")}await hay("envoltorio",".env a");
  assert.deepEqual(Object.keys(K).map(u),Object.keys(OTRO.CREDITO).map(k=>OTRO.CREDITO[k].match(/href="([^"]+)"/)[1]),"créditos distintos en los dos idiomas")},
 "F03":async({p,ve,t,enl})=>{const L=IDI==="es"?["es","en"]:["en","es"],sin=preguntas(T,L[0]).flatMap(([n,q])=>q.map((x,i)=>[n,i+1,x])).filter(([n,i,x])=>!x.f===!SIN[n].includes(i)).map(([n,i,x])=>`${n} ${i}${x.f?" (sobra en SIN)":""}`);assert(!sin.length,"preguntas con datos y sin fuente: "+sin.join(", "));
  const o=preguntas(OTRO,L[1]);preguntas(T,L[0]).forEach(([n,q],j)=>q.forEach((x,i)=>assert.deepEqual(varias(x.f).map(f=>dir(f[1],"es")).map(u=>u.replace("/EN/","/ES/")),varias(o[j][1][i].f).map(f=>dir(f[1],"es")).map(u=>u.replace("/EN/","/ES/")),`${n} ${i+1}: fuente distinta en los dos idiomas`)));
  await ve("banco");for(const c of ["juzgar","deliberar"]){await p.click(`[data-bc="${c}"]`);const n=await p.locator("#kl>li").count();for(let i=0;i<n;i++)await p.locator("#kl>li").nth(i).locator("[data-j]").first().click();const v=await enl("#kl .fb a");assert(v.length&&v.every(a=>/^https:/.test(a[0])),"fuente sin enlace en el banco");
   await p.click("[data-ct]");await p.waitForTimeout(80);const x=await p.evaluate(()=>navigator.clipboard.readText()),f=v.filter(a=>!x.includes(a[1]+". "+a[0]+" "));assert(!f.length,`al copiar se pierde el enlace de ${f.length} fuentes`)}
  await ve("marco");const h=(await enl("#vista a")).map(a=>a[0]),f=T.ORIGEN.a.filter(x=>!h.includes(x.u));assert(!f.length,"no está en Marco: "+f.map(x=>x.t))},
 "F04":async({p,ve,enl})=>{await p.clock.setFixedTime(new Date("2027-02-01T10:00:00"));await ve("lab-carta"); /* la carta del crédito sale desde el 25-1-2027 */
  const via=async q=>{await p.check(`[name=q][value=${q}]`);return(await enl("#via a")).map(a=>a[0]).join(" ")},c=await via("cre"),l=await via("pla");
  assert(/24702#a2-11/.test(c),"sin fuente: la consulta gratuita del fichero de solvencia");assert(/24702#dt-7/.test(c),"sin fuente: reclamar ante el Banco de España");assert(/32022R2065/.test(l),"sin fuente: el órgano extrajudicial");assert(/cnmc\.es/.test(l),"sin enlace: la CNMC")},
 "F05":async({p,ve,enl})=>{const B=l=>`BOE-A-${l}`;await ve("norma");await p.click('[data-c="ayuda"]');const r=(await enl("#gr p.peq a")).map(x=>x[0]),f=["2025-720","2025-10884","2025-1","2023-8795","2026-10117","2023-1405"].filter(n=>!r.some(u=>u.includes(B(n)+"#")));assert(!f.length,"comunidades sin enlace a su norma: "+f.map(B));
  await p.click('[data-c="imagen"]');assert((await enl("#gr .pla a")).some(x=>/incibe\.es/.test(x[0])),"sin fuente: guardar pruebas y denunciar");
  await ve("tiempo");assert((await enl('.tl li:has(time[datetime="2026-11-19"]) h2 a')).some(x=>x[0].includes(B("2026-24121"))),"el cambio del Real Decreto-ley 39/2026 no enlaza esa norma")},
 "F06":async({p,ve,enl})=>{const N=JSON.parse(lee("novedades.json")),dirs=x=>[x.url,x.en?.url,...(x.mas||[]).map(m=>m.url)].filter(Boolean);await ve("buscador");
  const hay=new Set([...(await enl("#bl a")).map(a=>a[0]),...[...N.novedades,...N.plazos].flatMap(dirs),...OTRO.FUENTES.map(f=>f[1])].map(doc)),no=[...new Set(usados().map(doc))].filter(d=>!hay.has(d)&&!FUERA.includes(d));assert(!no.length,`${no.length} documentos enlazados que no están en el Buscador ni en la Agenda: ${no.join(", ")}`);
  const n=N.normativa.find(x=>x.mas),m=(IDI==="es"?n:n.en).mas[0];await p.fill('[data-b="q"]',m.t);assert((await enl("#bl a")).some(a=>a[0]===m.url),"no se encuentra un enlace adicional por su nombre")},
 "F07":async({t})=>{const x=await t("legal");for(const n of ["DigComp 3.0","UNESCO","Karatsiori"])assert(x.includes(n),"el aviso legal no nombra la licencia de "+n)},
 "F08":async({p,ve,enl})=>{await ve("norma");for(const [c,o] of [["ayuda",0],["empleo",1]]){await p.click(`[data-c="${c}"]`);await p.click(`[data-o="${o}"]`);const h=(await enl("#gr .pla a")).map(a=>a[0]);assert(h.some(u=>/10565#a122/.test(u))&&h.some(u=>/10565#a30/.test(u)),"el plazo para recurrir no enlaza cómo se cuenta: "+c)}},
/* controles */
};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});let mal=0;
for(const [id,f] of Object.entries(P)){if(SOLO&&SOLO!==id)continue;const c=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",reducedMotion:"reduce",permissions:["clipboard-read","clipboard-write"]}),p=await c.newPage();
 const ve=async v=>{await p.goto("about:blank");await p.goto(BASE+"#"+v);await p.waitForTimeout(120)},t=async v=>{if(v)await ve(v);return(await p.textContent("#vista")).replace(/\s+/g," ")},enl=s=>p.$$eval(s,e=>e.map(a=>[a.getAttribute("href"),a.textContent]));
 try{await f({p,ve,t,enl});console.log("correcto",id)}catch(e){mal++;console.log("FALLA",id,String(e.message).split("\n")[0].slice(0,220))}await c.close()}
await b.close();process.exit(mal?1:0)})();
