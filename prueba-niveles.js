// Comprueba que «hecho» y «conseguido» no se confunden. Uso: node prueba-niveles.js [url] [es|en]
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const assert=require("assert");
const BASE=process.argv[2]||"http://localhost:8123/index.html",IDI=process.argv[3]||"es";
const fs=require("fs"),TEMA=Object.fromEntries([...fs.readFileSync(__dirname+(IDI==="es"?"/datos.js":"/datos.en.js"),"utf8").split("const POSTS")[1].split("];")[0].matchAll(/\["([^"]+)","([^"]+)"\]/g)].map(m=>[m[2],m[1].toLowerCase()]));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});const err=[];
const nueva=async ini=>{const x=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",permissions:["clipboard-read","clipboard-write"],reducedMotion:"reduce"});const p=await x.newPage();p.on("pageerror",e=>err.push(e.message));if(ini)await p.addInitScript(s=>{if(!localStorage.getItem("ciudadania-algoritmica-v1"))localStorage.setItem("ciudadania-algoritmica-v1",s)},JSON.stringify(ini));p.go=async v=>{await p.goto(BASE+"#"+v);await p.reload();await p.waitForTimeout(150)};p.S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ciudadania-algoritmica-v1")));p.niv=async()=>{await p.go("perfil");if(await p.locator("[data-ver]").count())await p.click("[data-ver]");return p.$$eval(".esc",e=>e.map(x=>x.querySelectorAll(".on").length))};return p};
// 1. terminar sin cumplir el reto no sube de nivel
let p=await nueva();
await p.go("lab-espejo");for(let i=0;i<10;i++)await p.click('[data-r="1"]');
await p.go("lab-calibrar");for(let i=0;i<8;i++){await p.click('[data-v="true"]');await p.click('[data-n="100"]');await p.click("[data-sig]")}
await p.go("lab-carta");await p.click("[data-cop]");
await p.go("lab-linea");await p.click('[data-p="0"]');
await p.go("lab-asamblea");await p.check('[data-g=registro]');await p.click("[data-ir]");
let s=await p.S();assert.deepEqual(Object.keys(s.labs).sort(),["deliberar","juzgar","reclamar","reconocer","transformar"]);assert.deepEqual(s.log,{});assert.deepEqual(await p.niv(),[0,0,0,0,0,0]);console.log("1 hecho sin reto: niveles a cero");
// 2. cumplir los retos sí
p=await nueva();
await p.go("lab-espejo");for(let i=0;i<10;i++)await p.click('[data-r="1"]');await p.click("[data-reto]");
let ok=false;for(let v=0;v<8&&!ok;v++){for(let i=0;i<10;i++){const r=await p.textContent("#post .peq"),t=await p.textContent("#post h2");const papel=r.split(/interesa |about /)[1].trim();await p.click(`[data-r="${TEMA[t]===papel?1:0}"]`)}ok=!!(await p.S()).log.reconocer;if(!ok)await p.click("[data-reto]")}
console.log("2 espejo conseguido rechazando todo salvo el papel:",ok);
const V=[true,false,true,false,false,true,false,true];
await p.go("lab-calibrar");for(let i=0;i<8;i++){await p.click(`[data-v="${V[i]}"]`);await p.click('[data-n="90"]');await p.click("[data-sig]")}
await p.go("lab-red");for(const i of [1,5,6,7,8,9])await p.click(`.p[data-i="${i}"]`);
await p.go("lab-carta");await p.click("[data-cop]");for(let n=0;n<60&&!(await p.S()).log.reclamar;n++){if(await p.locator("[data-otro]").count())await p.click("[data-otro]");await p.locator("[data-k]").first().click()}
await p.go("lab-linea");await p.click('[data-p="1"]');await p.check("#dosu");for(const [d,u,u2,h] of [[0,32,26,13],[1,32,26,13],[2,47,26,13]]){await p.check(`[name=def][value="${d}"]`);await p.fill("#u",""+u);await p.fill("#u2",""+u2);await p.fill("#h",""+h);console.log("  línea",d,await p.textContent("#veredicto"))}
await p.go("lab-asamblea");for(const g of ["humana","minimos","presencial","incid","registro"])await p.check(`[data-g=${g}]`);await p.click("[data-ir]");
s=await p.S();console.log("  conseguidos",Object.keys(s.log).sort().join(" "));const n2=await p.niv();console.log("  niveles",n2);assert(n2.slice(1).every(x=>x===2));await p.check('[data-m=cuidar]');assert.equal((await p.niv())[2],3);
// 3. elegir siempre la más larga ya no da el máximo, y el test por sí solo no pasa de «Reconozco»
for(const larga of [true,false]){p=await nueva();await p.go("perfil");const pos=[];for(let i=0;i<12;i++){const o=await p.$$eval("[data-o]",e=>e.map(x=>[+x.dataset.o,x.textContent.length]));const e=[...o].sort((a,b)=>b[1]-a[1])[larga?0:2];pos.push(o.map(x=>x[0]).join(""));await p.click(`[data-o="${e[0]}"]`);await p.click("[data-sig]")}
const n=await p.$$eval(".esc",e=>e.map(x=>x.querySelectorAll(".on").length));console.log("3 siempre la más",larga?"larga":"corta",n,"órdenes",pos.join(" "));assert(Math.max(...n)<=1&&n.includes(0))}
// 4. migración desde la versión anterior
p=await nueva({modo:"mias",w:{t:60,s:60,n:30},temas:[],quiz:{0:1,1:1},labs:{cuidar:"2026-12-23",juzgar:"2026-12-23"},mis:{},qi:2});await p.go("perfil");s=await p.S();assert.deepEqual([s.quiz,s.v,Object.keys(s.log),Object.keys(s.labs).length],[{},2,["cuidar"],2]);assert(await p.locator(".quiz").count()&&await p.locator("#pf .estado").count());console.log("4 migración correcta, con aviso");
console.log("errores",err);await b.close();if(err.length)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
