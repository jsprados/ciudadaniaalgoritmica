// Recorre las herramientas interactivas. Uso: node prueba-herramientas.js [url] [es|en] [carpeta para capturas]
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");const assert=require("assert");
const BASE=process.argv[2]||"http://localhost:8123/",IDI=process.argv[3]||"es",DIR=process.argv[4];
const {AUTON,CARTAS}=new Function(["cartas.js","citas.js","herramientas.js"].map(f=>require("fs").readFileSync(__dirname+"/"+f,"utf8")).join("\n")+"\nreturn {AUTON,CARTAS}")(),RIGE=AUTON.filter(x=>!x.d||x.d<=new Date().toLocaleDateString("sv"));
const ESO=/(?:Perfil de salida|exit profile).*\((?:CC|CCL|CD|CE|CPSAA)\d\)/;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});const err=[];
for(const [W,HH,cs] of [[1280,860,"light"],[375,800,"dark"]]){
 const x=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",viewport:{width:W,height:HH},colorScheme:cs,reducedMotion:"reduce",permissions:["clipboard-read","clipboard-write"]});const p=await x.newPage();
 p.on("pageerror",e=>err.push(e.message));p.on("response",r=>r.status()>=400&&!r.url().endsWith("/favicon.ico")&&err.push(r.status()+" "+r.url()));
 const ve=async v=>{await p.goto(BASE+"#"+v);await p.reload();await p.waitForTimeout(150)};
 const cap=async n=>{const d=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(d<=0,`${n} se desborda ${d}px a ${W}`);if(DIR)await p.screenshot({path:`${DIR}/${IDI}-${W}-${n}.png`,fullPage:true})};
 await ve("inicio");assert.equal(await p.locator(".avis").count(),0);await cap("inicio");
 // qué norma me protege: todas las situaciones y quienes deciden
 await ve("norma");const cs1=await p.$$eval("[data-c]",e=>e.map(x=>x.dataset.c));assert.equal(cs1.length,9);
 for(const c of cs1){await p.click(`[data-c="${c}"]`);const n=Math.max(1,await p.locator("[data-o]").count());for(let i=0;i<n;i++){if(n>1)await p.click(`[data-o="${i}"]`);assert(await p.locator("#gr .der li").count()>=2,c);assert(!/undefined|null/.test(await p.textContent("#gr")),c)}}
 // cada vía con su norma: recurso administrativo, reclamación previa y deber del proveedor
 const dice=async(c,o,si,no)=>{await p.click(`[data-c="${c}"]`);if(o!==null)await p.click(`[data-o="${o}"]`);const t=await p.textContent("#gr");assert(si.test(t),c);if(no)assert(!no.test(t),c)};
 await dice("ayuda",0,/39\/2015, (artículos|Articles) 122/,/36\/2011/);await dice("ayuda",1,/36\/2011/,/(artículos|Articles) 122/);await dice("chatbot",null,/proveedor|provider/);await dice("jornada",null,/23\.1\.d[^]*52\.b/);await dice("escuela",0,/40\/2015/);await dice("escuela",1,/3\/2018/,/40\/2015/);
 // derechos por comunidad: salen si pudo decidir una administración autonómica, cada uno con su norma enlazada, y pasan a la carta. Lo que aún no se aplica no se ofrece en ella
 const au=async()=>p.$$eval("[data-au]",e=>e.map(x=>[x.dataset.au,[...x.querySelectorAll("li")].map(y=>y.textContent.trim().length>40&&/^https:/.test(y.querySelector("a")?.href)),x.querySelectorAll("[data-re]").length]));
 for(const [c,o,hay,ca] of [["ayuda",0,1,1],["ayuda",1,0],["empleo",0,0],["empleo",1,1,1],["chatbot",null,1,0],["jornada",null,0]]){await p.click(`[data-c="${c}"]`);if(o!==null)await p.click(`[data-o="${o}"]`);const l=await au();assert.deepEqual(l.map(x=>x[0]),hay?AUTON.map(x=>x.id):[],c+o);for(const [i,f,n] of l)assert(f.length>=3&&f.every(Boolean)&&n===(ca&&RIGE.some(x=>x.id===i)?1:0),c+i)}
 for(const x of RIGE){await ve("norma");await p.click('[data-c="ayuda"]');await p.click(`[data-au="${x.id}"] summary`);if(x===RIGE[1])await cap("norma-comunidad");await p.click(`[data-re="${x.id}"]`);await p.waitForSelector("#carta");assert.equal(await p.inputValue("[name=c]"),x.id);
  const t=CARTAS.es.V.adm.reg[x.id].slice(1),ley=t.match(/\((.+)\)$/)[1];assert((await p.textContent("#carta")).includes(t),x.id);assert((await p.textContent("#nor")).includes(x.es[0].split(" ").at(-1)),x.id);
  if(IDI==="en"){await p.click('[data-li="en"]');assert((await p.textContent("#carta")).includes(CARTAS.en.V.adm.reg[x.id].slice(1)),x.id);await p.click('[data-li="es"]')}if(x===RIGE[1])await cap("lab-carta-comunidad");
  await p.check('[name=q][value="emp"]');assert(!await p.isVisible("[name=c]"));assert(!(await p.textContent("#carta")).includes(ley));await p.check('[name=q][value="adm"]');await p.selectOption("[name=c]","");assert(!(await p.textContent("#carta")).includes(ley))}
 assert.equal(await p.locator("[name=c] option").count(),RIGE.length+1);await ve("norma");
 await p.click('[data-c="jornada"]');await cap("norma");await p.click("[data-ca]");await p.waitForSelector("#carta");assert.equal(await p.locator("[name=q]:checked").inputValue(),"emp");assert(/723\/2026/.test(await p.textContent("#carta")));
 await ve("norma");await p.click('[data-c="contrato"]');await p.click("[data-ca]");await p.waitForSelector("#carta");assert(["cre","pri"].includes(await p.locator("[name=q]:checked").inputValue()));
 // ¿puede hacerlo mi centro?: cada uso tiene respuesta, motivo, qué hacer y una fuente enlazada que dice si obliga; de ahí se pasa a los derechos
 await ve("centro");const us=await p.$$eval("[data-u]",e=>e.map(x=>[x.dataset.u,x.querySelector(".resp").textContent.trim(),[...x.querySelectorAll(":scope>p")].map(y=>y.textContent.trim().length),[...x.querySelectorAll(".der li")].map(y=>[y.querySelector(".eti").textContent,y.querySelector("a").href])]));
 assert(us.length>=12&&new Set(us.map(u=>u[0])).size===us.length);for(const [u,r,ps,f] of us)assert(r&&ps.length===2&&ps.every(n=>n>20)&&f.length&&f.every(([k,h])=>k.length>4&&/^https:/.test(h)),u);assert(!/undefined|null|NaN/.test(await p.textContent("#vista")));
 await p.click("[data-u] summary");assert(await p.locator("[data-u] .der a").first().isVisible());await p.$$eval("[data-u],[data-pr]",e=>e.forEach(x=>x.open=true));await cap("centro");
 // reglas propias de una comunidad: cada una dice de dónde sale
 const pr=await p.$$eval("[data-pr] li",e=>e.map(x=>x.textContent.trim().length>60&&[...x.querySelectorAll("a")].every(a=>/^https:/.test(a.href))&&!!x.querySelector("a")&&!!x.querySelector(".eti")));assert(pr.length>=5&&pr.every(Boolean));
 await p.click("[data-nm]");await p.waitForSelector("#gt");assert.equal(await p.getAttribute('[data-c="escuela"]',"aria-pressed"),"true");await p.click('#gr a[data-ruta="centro"]');await p.waitForSelector("[data-u]");
 // sentencias
 await ve("sentencias");for(let i=0;i<3;i++){await p.click("[data-j='1']");if(i===1)await cap("sentencias");await p.click("[data-sig]")}assert(/ 1 /.test(await p.textContent("#st")));
 // línea del tiempo
 await ve("tiempo");const tt=await p.locator(".tl time").count();assert(tt>=11);assert.equal(await p.locator(".tl .hoy").count(),1);await cap("tiempo");
 let su=0;for(const a of ["UE","ES","CCAA"]){await p.click(`[data-a="${a}"]`);const n=await p.locator(".tl time").count();assert(n>0,a);su+=n}assert.equal(su,tt);await p.click('[data-a="UE"]');
 await p.click('[data-e="apl"]');assert.equal(await p.locator(".tl s").count(),2);await p.click('[data-a="ES"]');assert.equal(await p.locator(".tl time").count(),0);
 // buscador
 await ve("buscador");const t=await p.locator("[data-ci]").count();assert(t>=40);await cap("buscador");await p.fill('[data-b="q"]',IDI==="es"?"credito":"CREDIT");const q=await p.locator("[data-ci]").count();assert(q>0&&q<t);
 await p.locator("[data-ci]").first().click();assert(/https:\/\//.test(await p.evaluate(()=>navigator.clipboard.readText())));await p.click("[data-lim]");
 await p.selectOption('[data-b="f"]',"sen");assert(await p.locator("[data-ci]").count()>=3);await p.selectOption('[data-b="c"]',"deliberar");assert.equal(await p.locator("[data-ci]").count(),0);
 // modo sala
 await ve("sala");await cap("sala-inicio");await p.click("[data-ini]");let n=0;while(await p.locator(".vot").count()){const k=await p.$$eval("[data-m]",e=>e.map(x=>x.dataset.m));await p.click(`[data-m="${k[0]}"]`);await p.click(`[data-m="${k[0]}"]`);await p.click(`[data-m="${k[1]}"]`);await p.click(`[data-r="${k[0]}"]`);
  if(!n){await p.click("[data-dos]");await p.click(`[data-m="${k[1]}"]`);await cap("sala-voto")}await p.click("[data-ver]");assert.equal(await p.locator(".vot .ok").count(),1);if(!n)await cap("sala");await p.click("[data-sig]");n++}assert.equal(n,12);assert(/12/.test(await p.textContent("#sa"))&&/25/.test(await p.textContent("#sa")));
 await p.click("[data-otra]");assert(/36/.test(await p.textContent("#cn")));await p.check("#ct");assert(/48/.test(await p.textContent("#cn")));await p.click('[data-n="24"]');await p.click("[data-ini]");assert(/24/.test(await p.textContent(".cs")));
 // banco: las seis competencias, un resultado, respuesta y copia
 await ve("banco");let tb=0;for(const c of await p.$$eval("[data-bc]",e=>e.map(x=>x.dataset.bc))){await p.click(`[data-bc="${c}"]`);tb+=await p.locator(".ban>li").count();const R=await p.$$eval("[data-br]",e=>e.map(x=>x.dataset.br).filter(Boolean));let nr=0;for(const r of R){await p.click(`[data-br="${r}"]`);const k=await p.locator(".ban>li").count();assert(k>=2,r);nr+=k}assert.equal(nr,8,c)}assert.equal(tb,48);
 await p.click('[data-bc="cuidar"]');const l1=p.locator(".ban>li").nth(5);await l1.locator("[data-j]").first().click();assert.equal(await l1.locator(".ok").count(),1);assert(await l1.locator(".fb").count()===1);assert(!/undefined|null/.test(await p.textContent("#vista")));await cap("banco");
 await p.click("[data-ct]");const tx=await p.evaluate(()=>navigator.clipboard.readText());assert(/^8\. /m.test(tx)&&(tx.match(/   A\) /g)||[]).length===8&&/CC BY 4.0/.test(tx));
 // la clave copiada señala la respuesta correcta tal como se ve
 const kx=tx.split(/\n(?:Respuestas|Answers)\n/)[1].split("\n").slice(0,8).map(x=>x.match(/^\d+\. ([ABC])\)/)[1]);for(let i=0;i<8;i++){const li=p.locator(".ban>li").nth(i);if(i!==5)await li.locator("[data-j]").first().click();assert.equal("ABC"[await li.locator("[data-j]").evaluateAll(e=>e.findIndex(x=>x.classList.contains("ok")))],kx[i])}
 // correspondencia con DigComp
 await ve("marco");assert.equal(await p.locator(".res-c>.fue>li").count(),19);assert(!/undefined|null/.test(await p.textContent("#vista")));await p.$$eval(".res-c",e=>e.forEach(x=>x.open=true));await cap("marco-resultados");await p.click('[data-ra="juz2"]');await p.waitForSelector(".ban");assert.equal(await p.locator(".ban>li").count(),2);
 // aula: cada sesión dice con qué marcos se corresponde, también al copiarla
 await ve("aula");for(const l of await p.$$eval('[data-a="lab"]',e=>e.map(x=>x.dataset.v))){await p.click(`[data-a="lab"][data-v="${l}"]`);const s=await p.textContent("#plan");assert(/DigComp 3\.0/.test(s)&&/\(4\.\d\.\d\)/.test(s)&&!/undefined|null/.test(s),l);assert(ESO.test(s)&&/AILit/.test(s),l+" sin currículo de la ESO")}
 await p.click("[data-cop]");{const s=await p.evaluate(()=>navigator.clipboard.readText());assert(/DigComp 3\.0.*\(4\.\d\.\d\)/.test(s)&&ESO.test(s)&&/217\/2022/.test(s)&&!/<a /.test(s))}
 // el currículo de la ESO y AILit son solo para secundaria, y el aviso sobre las notas lleva a «¿Puede hacerlo mi centro?»
 for(const g of await p.$$eval('[data-a="g"]',e=>e.slice(1).map(x=>x.dataset.v))){await p.click(`[data-a="g"][data-v="${g}"]`);const s=await p.textContent("#plan");assert(/DigComp 3\.0/.test(s)&&!ESO.test(s)&&!/AILit/.test(s),g)}
 assert.equal(await p.locator('.esp a[data-ruta="centro"]').count(),1);
 // desde tu última visita
 await ve("agenda");assert.equal(await p.locator("#vis li").count(),0);
 await p.evaluate(()=>{const K="ciudadania-algoritmica-v1",s=JSON.parse(localStorage.getItem(K));s.vis.k=s.vis.k.filter(k=>k!=="nov:tiktok-dsa"&&k!=="nor:rgpd");s.vis.f="2026-08-01";localStorage.setItem(K,JSON.stringify(s))});
 await ve("inicio");assert.equal(await p.locator(".avis").count(),1);await ve("agenda");assert.equal(await p.locator("#vis li").count(),4);await cap("agenda");await p.click("[data-vis]");assert.equal(await p.locator("#vis li").count(),0);await ve("agenda");assert.equal(await p.locator("#vis li").count(),0);
 for(const v of ["laboratorio","aula","marco","lab-carta"]){await ve(v);await cap(v)}
 console.log(W,"correcto:",tt,"fechas,",t,"fuentes")}
console.log("errores",err);assert.equal(err.length,0);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
