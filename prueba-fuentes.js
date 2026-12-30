// Comprueba que la web cita las fuentes que usa. Un control por hallazgo de la revisión del 30-12-2026: cada uno fallaba antes de su arreglo. Uso: node prueba-fuentes.js [url] [es|en] [id]
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const assert=require("assert"),fs=require("fs");
const BASE=process.argv[2]||"http://localhost:8123/",IDI=process.argv[3]||"es",SOLO=process.argv[4];
const lee=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),NOMBRES=["ORIGEN","CREDITO","QUIZ","SALA","BANCO","NORMAS"];
/* textos de la web en un idioma, leídos como los lee build.py */
const textos=l=>new Function([...["sim","cartas","citas","herramientas","banco","labs"].map(f=>lee(f+".js")),lee(l==="es"?"datos.js":"datos.en.js"),`return {${NOMBRES.map(n=>`${n}:typeof ${n}==="undefined"?null:${n}`)}}`].join("\n"))();
const T=textos(IDI),OTRO=textos(IDI==="es"?"en":"es");
/* preguntas que no llevan fuente porque piden un criterio, no un dato. Una pregunta nueva sin fuente hace fallar F03: o se le pone, o se añade aquí su número */
const SIN={QUIZ:[9,10,11],SALA:[1,2,3,5,9,10,11,12],BANCO:[2,3,4,8,17,19,22,24]};
const varias=f=>!f?[]:Array.isArray(f[0])?f:[f],dir=(k,l)=>/^https:/.test(k)?k:(typeof k==="function"?k:T.NORMAS[k])(l);
const preguntas=(X,l)=>Object.entries({QUIZ:X.QUIZ,SALA:X.SALA[l],BANCO:X.BANCO[l]});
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
/* controles */
};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});let mal=0;
for(const [id,f] of Object.entries(P)){if(SOLO&&SOLO!==id)continue;const c=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",reducedMotion:"reduce",permissions:["clipboard-read","clipboard-write"]}),p=await c.newPage();
 const ve=async v=>{await p.goto("about:blank");await p.goto(BASE+"#"+v);await p.waitForTimeout(120)},t=async v=>{if(v)await ve(v);return(await p.textContent("#vista")).replace(/\s+/g," ")},enl=s=>p.$$eval(s,e=>e.map(a=>[a.getAttribute("href"),a.textContent]));
 try{await f({p,ve,t,enl});console.log("correcto",id)}catch(e){mal++;console.log("FALLA",id,String(e.message).split("\n")[0].slice(0,220))}await c.close()}
await b.close();process.exit(mal?1:0)})();
