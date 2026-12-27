// Qué envía el contador y cuándo calla. Sin red: sirve publica/ como si fuera el dominio. Uso: node prueba-contador.js
const fs=require("fs"),path=require("path"),assert=require("assert");const {chromium}=require(process.env.PLAYWRIGHT||"playwright");
const DOM="https://www.ciudadaniaalgoritmica.es",PUB=path.join(__dirname,"publica"),ID="11111111-2222-4333-8444-555555555555",TIPO={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json"};
const puesto=fs.readFileSync(path.join(PUB,"contador.js"),"utf8").match(/ID="([^"]*)"/)[1];assert(puesto===""||/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(puesto),"identificador de Umami mal escrito");
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});
const abre=async(antes="",dom=DOM)=>{const c=await b.newContext({locale:"es-ES"}),p=await c.newPage(),env=[],fuera=[],err=[];p.on("pageerror",e=>err.push(e.message));
 await p.addInitScript(`Object.defineProperty(Navigator.prototype,"webdriver",{get:()=>false,configurable:true});${antes}`);
 await c.route("**/*",r=>{const q=r.request(),u=new URL(q.url());if(u.origin==="https://gateway.umami.is"){if(q.method()==="POST")env.push({...JSON.parse(q.postData()).payload,cab:q.headers()});return r.fulfill({status:200,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*"},body:"{}"})}
  if(u.origin!==dom){fuera.push(u.href);return r.abort()}let f=path.join(PUB,u.pathname);if(u.pathname.endsWith("/"))f+="index.html";if(!fs.existsSync(f))return r.fulfill({status:404,body:""});let t=fs.readFileSync(f);if(u.pathname==="/contador.js")t=String(t).replace(/ID="[^"]*"/,`ID="${ID}"`);return r.fulfill({contentType:TIPO[path.extname(f)]||"application/octet-stream",body:t})});
 return{c,p,env,fuera,err,ve:async(x,o)=>{await p.goto(dom+x,o);await p.waitForTimeout(150)}}};
// solo página, procedencia sin su ruta y etiqueta; nada más
let a=await abre();await a.ve("/aula/?utm_source=cartel-ual&otro=ana",{referer:"https://www.ual.es/privado?x=1"});
assert.equal(a.env.length,1);const {cab,...d}=a.env[0];assert.deepEqual(d,{website:ID,hostname:"www.ciudadaniaalgoritmica.es",url:"/aula/?utm_source=cartel-ual",referrer:"https://www.ual.es/"});assert(!cab.cookie&&!cab.referer);
// navegar cuenta cada página una vez y no repite la procedencia; pulsar dentro de una página no cuenta
await a.p.click('#nav a[data-ruta="marco"]');await a.p.click('#nav a[data-ruta="agenda"]');await a.p.click('[data-f="cuidar"]');await a.p.goBack();await a.p.waitForTimeout(150);
assert.deepEqual(a.env.slice(1).map(x=>x.url+x.referrer),["/marco/","/agenda/","/marco/"]);assert.deepEqual([a.fuera,a.err],[[],[]]);assert.deepEqual(await a.c.cookies(),[]);
assert(!Object.keys(await a.p.evaluate(()=>({...localStorage}))).some(k=>/umami|sin-contar/.test(k)),"guarda algo para contar");await a.c.close();
// etiquetas raras no salen; un enlace antiguo cuenta su página; las novedades también, en los dos idiomas
const n=JSON.parse(fs.readFileSync(path.join(PUB,"novedades.json"),"utf8")).novedades[0].id;
a=await abre();for(const x of ["/?utm_source=a%40b.es","/#aula",`/novedades/${n}/`,`/en/news/${n}/`]){await a.p.goto("about:blank");await a.ve(x)}assert.deepEqual(a.env.map(x=>x.url),["/","/aula/",`/novedades/${n}/`,`/en/news/${n}/`]);await a.c.close();
// calla con las señales del navegador, si es automático y fuera del dominio
for(const [q,x,o] of [["DNT",'Object.defineProperty(Navigator.prototype,"doNotTrack",{get:()=>"1"})'],["GPC",'Object.defineProperty(Navigator.prototype,"globalPrivacyControl",{get:()=>true,configurable:true})'],["automático",'Object.defineProperty(Navigator.prototype,"webdriver",{get:()=>true})'],["otra dirección","","https://copia.example"]]){a=await abre(x,o);await a.ve("/");await a.p.click('#nav a[data-ruta="aula"]');await a.p.waitForTimeout(150);assert.equal(a.env.length,0,q);await a.c.close()}
// el botón del aviso legal apaga y enciende, en los dos idiomas, y el aviso nombra a quien recibe los datos
for(const [l,x,no,si] of [["es","/aviso-legal/","No contar mis visitas","Volver a contar mis visitas"],["en",JSON.parse(fs.readFileSync("rutas.json","utf8")).legal.en,"Do not count my visits","Count my visits again"]]){a=await abre();await a.ve(x);assert.equal(a.env.length,1);assert(/Umami Software, Inc\./.test(await a.p.textContent("#vista")));
 const t=()=>a.p.textContent("#nocontar");assert.equal(await t(),no);await a.p.click("#nocontar");assert.equal(await t(),si);assert((await a.p.textContent("#nocontar-e")).length>9);await a.ve("/");await a.p.click('#nav a[data-ruta="aula"]');await a.p.waitForTimeout(150);assert.equal(a.env.length,1,"cuenta a quien ha dicho que no");
 await a.ve(x);await a.p.click("#nocontar");await a.ve("/marco/");assert.equal(a.env.length,2);await a.c.close()}
await b.close();console.log("Correcto: contador",puesto?"activo":"sin identificador, no cuenta")})().catch(e=>{console.error(e);process.exit(1)});
