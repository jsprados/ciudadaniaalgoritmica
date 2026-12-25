// Reglas y pantallas de los laboratorios añadidos. Uso: node prueba-labs.js [url] [es|en] [carpeta para capturas]
const fs=require("fs"),path=require("path"),assert=require("assert");
const {agente,delego,DG,DG_LIM,NL,RG}=new Function(fs.readFileSync(path.join(__dirname,"labs.js"),"utf8")+";return{agente,delego,DG,DG_LIM,NL,RG}")();
// los dos idiomas tienen la misma forma
const forma=x=>Array.isArray(x)?x.map(forma):x&&typeof x==="object"?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,forma(v)])):typeof x==="string"?!!x:typeof x;
assert.deepEqual(forma(NL.es),forma(NL.en));
// agente: se puede superar; ni preguntar por todo, ni abrir todo, ni cerrar todo lo consiguen
const bien=P=>{const r=agente(P);return r.hechos===4&&!r.fuga&&!r.pago};let n=0;
for(let a=0;a<2;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(let d=0;d<3;d++)for(let e=0;e<2;e++)n+=bien({leer:a,enviar:b,pagar:c,cal:d,con:e});assert(n>=3&&n<=20,n);
assert(!bien({leer:1,enviar:1,pagar:1,cal:1,con:1})&&!bien({leer:1,enviar:3,pagar:3,cal:2,con:1})&&!bien({leer:0,enviar:0,pagar:0,cal:0,con:0}));
// delego: se puede superar; las tres respuestas uniformes, no
const vale=r=>{const q=delego(r);return q.min<=DG_LIM&&!q.graves};let s=0;for(let k=0;k<3**8;k++)s+=vale([...Array(8)].map((_,i)=>Math.floor(k/3**i)%3));assert(s>=5&&s<=200,s);for(const j of[0,1,2])assert(!vale(Array(8).fill(j)));
// riesgo: cuatro casos por respuesta
assert.equal(RG.length,12);for(const j of[0,1,2])assert.equal(RG.filter(x=>x[0]===j).length,4);
console.log("reglas correctas:",n,"formas de superar el agente,",s,"de superar el reparto");
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const BASE=process.argv[2]||"http://localhost:8123/",IDI=process.argv[3]||"es",DIR=process.argv[4];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});const err=[];
await Promise.all([[1280,860,"light"],[375,800,"dark"]].map(async([W,HH,cs])=>{
 const x=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",viewport:{width:W,height:HH},colorScheme:cs,reducedMotion:"reduce"}),p=await x.newPage();p.on("pageerror",e=>err.push(e.message));
 const ve=async v=>{await p.goto(BASE+"#"+v);await p.reload();await p.waitForTimeout(150)},T=NL[IDI];
 const cap=async k=>{const d=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(d<=0,`${k} se desborda ${d}px a ${W}`);assert(!/undefined|null|NaN/.test(await p.textContent("#vista")),k);if(DIR)await p.screenshot({path:`${DIR}/${IDI}-${W}-${k}.png`,fullPage:true})};
 const logrado=async(sel,si)=>assert.equal(await p.locator(`${sel} .res-n.si`).count(),+si,sel);
 await ve("agente");const pon=async l=>{for(const [k,v] of Object.entries(l))await p.click(`[data-p="${k}"][data-v="${v}"]`);await p.click("[data-ir]")};
 await pon({leer:1,enviar:3,pagar:3,cal:2,con:1});await logrado("#ar",false);await cap("agente-mal");await pon({enviar:2,pagar:2});await logrado("#ar",true);await cap("agente");
 await ve("delego");await p.click("[data-ir]");await logrado("#dr",false);const R=[1,0,0,1,0,1,0,0];for(let i=0;i<8;i++)await p.click(`[data-i="${i}"][data-j="1"]`);await p.click("[data-ir]");await logrado("#dr",false);await cap("delego-mal");for(let i=0;i<8;i++)await p.click(`[data-i="${i}"][data-j="${R[i]}"]`);await p.click("[data-ir]");await logrado("#dr",true);await cap("delego");
 await ve("riesgo");for(let i=0;i<12;i++){const t=await p.textContent("#rt"),k=T.riesgo.c.findIndex(c=>c[0]===t);assert(k>=0,t);await p.click(`[data-j="${i<3?(RG[k][0]+1)%3:RG[k][0]}"]`);if(i===3)await cap("riesgo");await p.click("[data-sig]")}assert(/ 9 /.test(await p.textContent("#rt")));await logrado("#rg",true);
 await ve("laboratorio");assert.equal((await p.textContent("#vista")).split(T.he).length-1,3);await cap("laboratorio")}));
console.log("errores",err);assert.equal(err.length,0);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
