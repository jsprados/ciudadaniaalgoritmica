// Comprueba que la web cita las fuentes que usa. Un control por hallazgo de la revisión del 30-12-2026: cada uno fallaba antes de su arreglo. Uso: node prueba-fuentes.js [url] [es|en] [id]
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const assert=require("assert"),fs=require("fs");
const BASE=process.argv[2]||"http://localhost:8123/",IDI=process.argv[3]||"es",SOLO=process.argv[4];
const lee=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),NOMBRES=["ORIGEN","CREDITO"];
/* textos de la web en un idioma, leídos como los lee build.py */
const textos=l=>new Function([...["sim","cartas","citas","herramientas","banco","labs"].map(f=>lee(f+".js")),lee(l==="es"?"datos.js":"datos.en.js"),`return {${NOMBRES.map(n=>`${n}:typeof ${n}==="undefined"?null:${n}`)}}`].join("\n"))();
const T=textos(IDI),OTRO=textos(IDI==="es"?"en":"es");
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
/* controles */
};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});let mal=0;
for(const [id,f] of Object.entries(P)){if(SOLO&&SOLO!==id)continue;const c=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",reducedMotion:"reduce",permissions:["clipboard-read","clipboard-write"]}),p=await c.newPage();
 const ve=async v=>{await p.goto("about:blank");await p.goto(BASE+"#"+v);await p.waitForTimeout(120)},t=async v=>{if(v)await ve(v);return(await p.textContent("#vista")).replace(/\s+/g," ")},enl=s=>p.$$eval(s,e=>e.map(a=>[a.getAttribute("href"),a.textContent]));
 try{await f({p,ve,t,enl});console.log("correcto",id)}catch(e){mal++;console.log("FALLA",id,String(e.message).split("\n")[0].slice(0,220))}await c.close()}
await b.close();process.exit(mal?1:0)})();
