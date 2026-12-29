// Direcciones propias, imágenes para compartir y avisos que traen a la web. Uso: node prueba-difusion.js [url] [es|en] (con publica/ ya construida)
const fs=require("fs"),path=require("path"),assert=require("assert");const {chromium}=require(process.env.PLAYWRIGHT||"playwright");
const BASE=process.argv[2]||"http://localhost:8123/",L=process.argv[3]||"es",O=L==="es"?"en":"es",ORI=new URL(BASE).origin,DOM="https://www.ciudadaniaalgoritmica.es",PUB=path.join(__dirname,"publica");
const lee=f=>fs.readFileSync(path.join(PUB,f),"utf8"),RUTAS=JSON.parse(fs.readFileSync(path.join(__dirname,"rutas.json"),"utf8")),NOV=JSON.parse(lee("novedades.json")).novedades,ini=RUTAS.inicio[L];
const uno=(h,re,q)=>{const m=[...h.matchAll(re)];assert.equal(m.length,1,q+": "+m.length);return m[0][1]};
// páginas: se leen sin JavaScript, no se repiten y su imagen existe con el tamaño que anuncian
const mapa=lee("sitemap.xml"),T=new Set(),D=new Set(),pags=[...Object.entries(RUTAS).map(([k,c])=>[k,c[L],c[O],c.indexar!==false]),...NOV.map(x=>[x.id,`${L==="es"?"/novedades/":"/en/news/"}${x.id}/`,`${O==="es"?"/novedades/":"/en/news/"}${x.id}/`,x.revisado])];
for(const [k,c,o,ind] of pags){const h=lee(c+"index.html"),v=h.split('<main id="vista">')[1].split("</main>")[0];
 T.add(uno(h,/<title>(.*?)<\/title>/g,k));D.add(uno(h,/<meta name="description" content="([^"]*)"/g,k));
 assert(/<h1[^>]*>[^<]/.test(v),k+" sin texto sin JavaScript");assert(!/undefined|NaN/.test(v),k);assert(!/href="#(?!estado)/.test(v),k+" con enlaces a fragmentos");
 assert.equal(uno(h,/rel="canonical" href="([^"]*)"/g,k),DOM+c);assert(h.includes(`hreflang="${O}" href="${DOM+o}"`),k+" sin su versión en el otro idioma");
 const im=fs.readFileSync(path.join(PUB,new URL(uno(h,/property="og:image" content="([^"]*)"/g,k)).pathname));assert.deepEqual([im.readUInt32BE(16),im.readUInt32BE(20)],[1200,630]);assert(im.length<3e5,k+" imagen de "+im.length);
 assert.equal(/name="robots" content="noindex"/.test(h),!ind,k+" robots");assert.equal(mapa.includes(`<loc>${DOM+c}</loc>`),!!ind,k+" mapa")}
assert.equal(T.size,pags.length,"títulos repetidos");assert.equal(D.size,pags.length,"descripciones repetidas");
// avisos: el enlace trae a la web y la fuente oficial está dentro
const rss=lee(ini+"feed.xml"),it=[...rss.matchAll(/<item>.*?<link>(.*?)<\/link><guid isPermaLink="false">(.*?)<\/guid>/gs)];assert.equal(it.length,NOV.length);
for(const [,u,id] of it){const x=NOV.find(x=>x.id===id),f=L==="en"&&x.en.url||x.url;assert(u.startsWith(DOM+"/"),u);assert(lee(new URL(u).pathname+"index.html").includes(`href="${f.replace(/&/g,"&amp;")}"`),id+" sin fuente")}
const cal=lee(ini+"agenda.ics").replace(/\r\n /g,""),us=[...cal.matchAll(/^URL:(.*)\r$/gm)];assert.equal(us.length,(cal.match(/^BEGIN:VEVENT/gm)||[]).length);assert(us.every(m=>m[1]===DOM+RUTAS.agenda[L]));assert.equal((cal.match(/^DESCRIPTION:.*(Fuente|Source): https:/gm)||[]).length,us.length);
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});const err=[];
for(const w of [1280,375]){const p=await(await b.newContext({locale:L==="es"?"es-ES":"en-GB",viewport:{width:w,height:800},reducedMotion:"reduce"})).newPage();p.on("pageerror",e=>err.push(e.message));p.on("response",r=>r.status()>=400&&!r.url().endsWith("/favicon.ico")&&err.push(r.status()+" "+r.url()));p.on("request",q=>q.url().startsWith(ORI)||err.push("fuera "+q.url()));
 const cam=()=>p.evaluate(()=>location.pathname+location.hash),h1=()=>p.textContent("#vista h1");
 // cada dirección abre su vista, sin moverse ni desbordar
 await p.addInitScript(()=>{window.__c=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__c+=e.value}).observe({type:"layout-shift",buffered:true})});
 for(const [k,c] of pags){await p.goto(ORI+c);await p.waitForTimeout(60);assert.equal(await p.title(),lee(c+"index.html").match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g,"&").replace(/&quot;/g,'"'),k);const [d,s]=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,__c]);assert(d<=0,`${k} desborda ${d} a ${w}`);assert(s<.1,`${k} se mueve ${s} a ${w}`)}
 // navegar no recarga: se conserva lo elegido; atrás vuelve; el idioma lleva a la misma vista
 await p.goto(ORI+RUTAS.norma[L]);await p.evaluate(()=>window.__viva=1);await p.click('[data-c="jornada"]');await p.click("[data-ca]");assert.equal(await cam(),RUTAS["lab-carta"][L]);assert.equal(await p.locator("[name=q]:checked").inputValue(),"emp");
 await p.click('#nav a[data-ruta="aula"]');assert.equal(await cam(),RUTAS.aula[L]);assert.equal(await p.getAttribute("#nav a[aria-current]","data-ruta"),"aula");assert.equal(await p.getAttribute("link[rel=canonical]","href"),DOM+RUTAS.aula[L]);
 await p.goBack();assert.equal(await cam(),RUTAS["lab-carta"][L]);await p.waitForSelector("#carta");assert.equal(await p.evaluate(()=>window.__viva),1,"recargó la página");
 await p.click("#idi");await p.waitForURL(ORI+RUTAS["lab-carta"][O]);assert.equal(await p.getAttribute("html","lang"),O);
 // enlaces antiguos con fragmento, y enlaces relativos desde una página interior
 await p.goto("about:blank");await p.goto(BASE+"#lab-red");await p.waitForSelector("#red-t");assert.equal(await cam(),RUTAS["lab-red"][L]);
 await p.goto(ORI+RUTAS.agenda[L]);assert.equal(await p.locator(`#vista a[href="${ini}feed.xml"]`).count(),1);await p.click("[data-est]");assert.equal(await cam(),RUTAS.agenda[L]);const a=await h1();await p.click('[data-f="cuidar"]');assert.equal(await h1(),a);
 // sin JavaScript
 const n=await(await b.newContext({javaScriptEnabled:false})).newPage();await n.goto(ORI+RUTAS.aula[L]);assert((await n.textContent("#vista")).length>400);await n.context().close();
 await p.context().close()}
console.log("errores",err);assert.equal(err.length,0);await b.close();console.log("Correcto:",pags.length,"páginas en",L)})().catch(e=>{console.error(e);process.exit(1)});
