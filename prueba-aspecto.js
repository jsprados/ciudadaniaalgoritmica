// Logotipo, iconos y fondo claro u oscuro. Uso: node prueba-aspecto.js [url] [es|en] (con publica/ ya construida)
const fs=require("fs"),path=require("path"),assert=require("assert");const {chromium}=require(process.env.PLAYWRIGHT||"playwright");
const BASE=process.argv[2]||"http://localhost:8123/",L=process.argv[3]||"es",O=L==="es"?"en":"es",ORI=new URL(BASE).origin,PUB=path.join(__dirname,"publica"),K="ciudadania-algoritmica-tema";
const RUTAS=JSON.parse(fs.readFileSync(path.join(__dirname,"rutas.json"),"utf8")),NOV=JSON.parse(fs.readFileSync(path.join(PUB,"novedades.json"),"utf8")).novedades,LOGO=fs.readFileSync(path.join(__dirname,"logotipo.svg"),"utf8").trim();
// iconos: cada archivo tiene el formato y el tamaño que anuncia
const png=(b,n,q)=>{assert.equal(b.toString("latin1",1,4),"PNG",q);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[n,n],q)};
const ico=fs.readFileSync(path.join(PUB,"favicon.ico"));assert.deepEqual([0,2,4].map(i=>ico.readUInt16LE(i)),[0,1,3],"favicon.ico");
[16,32,48].forEach((n,i)=>{const k=6+16*i,d=ico.readUInt32LE(k+12);assert.equal(ico[k],n);png(ico.subarray(d,d+ico.readUInt32LE(k+8)),n,"favicon.ico de "+n)});
const ap=fs.readFileSync(path.join(PUB,"apple-touch-icon.png"));png(ap,180,"icono del móvil");assert.equal(ap[25],2,"el icono del móvil no debe tener transparencia: el teléfono la pinta de negro");
assert.equal(fs.readFileSync(path.join(PUB,"icono.svg"),"utf8"),LOGO);
// los colores de texto de style.css se leen en los dos fondos: contraste de 4,5 o más
const COL=Object.fromEntries([...fs.readFileSync(path.join(__dirname,"style.css"),"utf8").matchAll(/--(\w+):light-dark\((#\w{6}),(#\w{6})\)/g)].map(m=>[m[1],[m[2],m[3]]])),luz=h=>[1,3,5].reduce((s,i,k)=>{const v=parseInt(h.slice(i,i+2),16)/255;return s+[.2126,.7152,.0722][k]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},.05);
for(const i of [0,1])for(const [t,f] of [["tinta","fondo"],["tinta","sup"],["tinta","amasuave"],["sec","fondo"],["sec","sup"],["sec","amasuave"],["verde","fondo"],["verde","sup"],["teja","fondo"],["teja","sup"],["sobre","verde"],["sobre","teja"]]){const [a,b]=[luz(COL[t][i]),luz(COL[f][i])].sort((x,y)=>y-x);assert(a/b>=4.5,`${t} sobre ${f}, fondo ${i?"oscuro":"claro"}: ${(a/b).toFixed(2)}`)}
// todas las páginas los enlazan, llevan el logotipo y deciden el fondo antes de cargar el estilo
const pags=fs.readdirSync(PUB,{recursive:true}).filter(f=>f.endsWith(".html"));assert(pags.length>2*(Object.keys(RUTAS).length+NOV.length));
for(const f of pags){const h=fs.readFileSync(path.join(PUB,f),"utf8");for(const x of ["/favicon.ico","/icono.svg","/apple-touch-icon.png"])assert(h.includes(`href="${x}"`),f+" sin "+x);
 assert(h.split('class="marca"')[1].split("</a>")[0].includes(LOGO.slice(LOGO.indexOf(">")+1)),f+" sin logotipo");const i=h.indexOf(K);assert(i>0&&i<h.indexOf('rel="stylesheet"'),f+": se vería primero el otro fondo")}
// todas avisan de la visita y enseñan el total, menos la de error; y el aviso legal lo cuenta. De fuera no se carga nada más
for(const f of pags){const h=fs.readFileSync(path.join(PUB,f),"utf8"),n=f==="404.html"?0:1;for(const x of ['<script src="/contador.js" data-codigo="ciudadaniaalgoritmica" data-web="www.ciudadaniaalgoritmica.es" async></script>','id="visitas" hidden'])assert.equal(h.split(x).length-1,n,f+": "+x);
 assert(!/<(?:script|img|iframe|link rel="(?:stylesheet|preload)")[^>]*(?:src|href)="https?:/.test(h),f+" carga algo de otra web")}
for(const l of ["es","en"])assert(fs.readFileSync(path.join(PUB,RUTAS.legal[l],"index.html"),"utf8").includes("https://www.goatcounter.com/help/privacy"),"el aviso legal no cuenta el contador");
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});const err=[];
const nueva=async(o={},c)=>{c??=await b.newContext({locale:L==="es"?"es-ES":"en-GB",reducedMotion:"reduce",...o});const p=await c.newPage();p.on("pageerror",e=>err.push(e.message));return p};
const fondo=p=>p.evaluate(()=>{const c=getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0,3).map(Number);return Math.max(...c)<60?"oscuro":Math.min(...c)>230?"claro":"otro "+c}),guardado=p=>p.evaluate(k=>localStorage.getItem(k),K);
const es=async(p,f,q)=>{const R=new RegExp(f==="claro"?"oscuro|dark":"claro|light");await p.waitForFunction(r=>r.test(document.getElementById("tema").title),R,{timeout:2000}).catch(()=>{}); // el navegador tarda un instante en avisar del cambio de dispositivo
 assert.equal(await fondo(p),f,q);const t=await p.getAttribute("#tema","aria-label");assert(R.test(t),q+": el botón dice «"+t+"»");assert.equal(await p.getAttribute("#tema","title"),t)};
const noticia=`${L==="es"?"/novedades/":"/en/news/"}${NOV[0].id}/`;
for(const [disp,uno,otro,clave] of [["light","claro","oscuro","dark"],["dark","oscuro","claro","light"]]){const p=await nueva({colorScheme:disp});
 await p.addInitScript(()=>new MutationObserver((_,o)=>{if(document.body){window.__t=document.documentElement.dataset.theme||"";o.disconnect()}}).observe(document,{childList:true,subtree:true}));
 // sin elegir, manda el dispositivo, también si cambia con la página abierta
 await p.goto(BASE);await es(p,uno,"al llegar");await p.emulateMedia({colorScheme:clave});await es(p,otro,"cambia el dispositivo");await p.emulateMedia({colorScheme:disp});await es(p,uno,"vuelve el dispositivo");assert.equal(await guardado(p),null);
 // al elegir, vale para toda la web y para la próxima visita, desde antes de pintar la página
 await p.focus("#tema");await p.keyboard.press("Enter");await es(p,otro,"al pulsar");assert.equal(await guardado(p),clave);await p.click('#nav a[data-ruta="aula"]');await es(p,otro,"al navegar");
 for(const u of [BASE,ORI+noticia,ORI+RUTAS.marco[O]]){await p.goto(u);await es(p,otro,u);assert.equal(await p.evaluate(()=>window.__t),clave,"tarda en aplicarse en "+u)}
 await p.goto(ORI+"/404.html");assert.equal(await fondo(p),otro,"404");
 // las demás pestañas abiertas se enteran, y también la página a la que se vuelve
 await p.goto(BASE);const q=await nueva({},p.context());await q.emulateMedia({colorScheme:disp});await q.goto(ORI+noticia);await es(q,otro,"otra pestaña");await q.click("#tema");await es(q,uno,"otra pestaña, al volver");assert.equal(await guardado(q),null,"si coincide con el dispositivo, no se guarda nada");
 await p.waitForFunction(()=>!document.documentElement.dataset.theme);await es(p,uno,"primera pestaña");await q.close();
 await p.evaluate(([k,v])=>{localStorage.setItem(k,v);dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true}))},[K,clave]);await es(p,otro,"al volver atrás");
 // un valor extraño no rompe nada, y en papel siempre es claro
 await p.emulateMedia({media:"print",colorScheme:"dark"});assert.equal(await fondo(p),"claro","impresión");assert(!await p.isVisible("#tema"),"el botón se imprime");await p.emulateMedia({media:"screen",colorScheme:disp});
 await p.evaluate(k=>localStorage.setItem(k,"<x>"),K);await p.reload();await es(p,uno,"valor extraño");await p.context().close()}
// con el almacenamiento bloqueado funciona mientras dure la página; sin JavaScript no hay botón
const s=await nueva({colorScheme:"light"});await s.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw new DOMException("bloqueado","SecurityError")}}));await s.goto(BASE);await s.click("#tema");await es(s,"oscuro","almacenamiento bloqueado");await s.context().close();
const n=await nueva({javaScriptEnabled:false});await n.goto(BASE);assert(!await n.isVisible("#tema")&&await n.isVisible(".marca svg"),"sin JavaScript");assert.match(await n.textContent("#vista noscript"),/^[^{]*JavaScript\.$/,"el aviso de que hace falta JavaScript");await n.context().close();
// logotipo, botón e idioma siguen juntos arriba a cualquier ancho
const w=await nueva();for(const u of [BASE,ORI+noticia]){await w.goto(u);for(let a=1300;a>=320;a-=a>1020||a<990?20:1){await w.setViewportSize({width:a,height:800});const r=await w.evaluate(()=>{const c=[".marca","#tema","#idi"].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top+r.height/2}),t=document.querySelector("#tema").getBoundingClientRect();return{d:Math.max(...c)-Math.min(...c),m:Math.min(t.width,t.height),x:document.documentElement.scrollWidth-innerWidth}});assert(r.d<6,`la cabecera se parte a ${a}`);assert(r.m>=44,"botón pequeño");assert(r.x<=0,`desborda a ${a}`)}}
assert.deepEqual(err,[]);await b.close();console.log("Correcto: iconos en",pags.length,"páginas y fondo claro u oscuro en",L)})().catch(e=>{console.error(e);process.exit(1)});
