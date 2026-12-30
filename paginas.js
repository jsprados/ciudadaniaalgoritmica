// Completa publica/ después de build.py: título, descripción y texto de cada vista, una imagen para compartir por página y los iconos.
// No usa la red: sirve los archivos desde el disco. Uso: node paginas.js
const fs=require("fs"),path=require("path");const {chromium}=require(process.env.PLAYWRIGHT||"playwright");
const DOM="https://www.ciudadaniaalgoritmica.es",PUB=path.join(__dirname,"publica"),LISTA=JSON.parse(fs.readFileSync(path.join(__dirname,"dist/paginas.json"),"utf8")),LOGO=fs.readFileSync(path.join(PUB,"icono.svg"),"utf8");
const TIPO={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".woff2":"font/woff2"};
const at=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const corta=(s,n=155)=>{s=s.replace(/\s+/g," ").trim();return s.length<=n?s:s.slice(0,s.lastIndexOf(" ",n-1)).replace(/[ ,;:.]+$/,"")+"…"};
const imagen=(l,t,d)=>`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><link rel="stylesheet" href="/estilo.css"><style>:root{color-scheme:light}body{width:1200px;height:630px;display:flex;flex-direction:column;padding:64px 72px;border-left:28px solid var(--verde);overflow:hidden}.marca{display:block;padding:0;margin:0;font-size:34px;line-height:48px;align-self:flex-start}.marca svg{width:48px;height:48px;margin-right:15px;vertical-align:bottom}h1{font-size:${t.length>60?52:t.length>40?64:88}px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;flex:none;margin:auto 0 24px;padding-top:17px;max-width:1040px}p{font:32px/1.35 var(--leer);max-width:1000px;margin:0 0 auto;padding-bottom:20px}b{font:700 28px var(--ui);color:var(--verde)}</style></head><body><div class="marca">${LOGO}${l==="es"?"Ciudadanía <span>Algorítmica</span>":"Algorithmic <span>Citizenship</span>"}</div><h1>${at(t)}</h1><p>${at(d)}</p><b>ciudadaniaalgoritmica.es</b></body></html>`;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});fs.mkdirSync(path.join(PUB,"imagenes"),{recursive:true});
let lienzo="";const abre=async(l,o={})=>{const c=await b.newContext({locale:l==="es"?"es-ES":"en-GB",timezoneId:"Europe/Madrid",reducedMotion:"reduce",...o}),p=await c.newPage();
 p.on("pageerror",e=>{throw e});await p.addInitScript(()=>{let s=1;Math.random=()=>(s=s*16807%2147483647)/2147483647}); // aquí el azar es fijo: el texto guardado solo cambia si cambia la página
 await p.route("**/*",r=>{const u=new URL(r.request().url());if(u.origin!==DOM)return r.abort();if(u.pathname==="/lienzo")return r.fulfill({contentType:TIPO[".html"],body:lienzo});
  let f=path.join(PUB,decodeURIComponent(u.pathname));if(u.pathname.endsWith("/"))f=path.join(f,"index.html");return fs.existsSync(f)?r.fulfill({contentType:TIPO[path.extname(f)]||"application/octet-stream",body:fs.readFileSync(f)}):r.fulfill({status:404,body:""})});return p};
const dib=await abre("es",{viewport:{width:1200,height:630}});
// iconos: favicon.ico lleva dentro 16, 32 y 48 px, para navegadores y buscadores; el de 180 px es para la pantalla de inicio del móvil, que ya redondea las esquinas
const icono=async(n,svg=LOGO)=>{await dib.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`);return dib.screenshot({clip:{x:0,y:0,width:n,height:n},omitBackground:true})};
const capas=[];for(const n of [16,32,48])capas.push([n,await icono(n)]);
const cab=Buffer.alloc(6+16*capas.length);cab.writeUInt16LE(1,2);cab.writeUInt16LE(capas.length,4);let pos=cab.length;
capas.forEach(([n,d],i)=>{const k=6+16*i;cab[k]=cab[k+1]=n;cab.writeUInt16LE(1,k+4);cab.writeUInt16LE(32,k+6);cab.writeUInt32LE(d.length,k+8);cab.writeUInt32LE(pos,k+12);pos+=d.length});
fs.writeFileSync(path.join(PUB,"favicon.ico"),Buffer.concat([cab,...capas.map(c=>c[1])]));fs.writeFileSync(path.join(PUB,"apple-touch-icon.png"),await icono(180,LOGO.replace(/ rx="[^"]*"/,"")));
for(const x of LISTA){const f=path.join(PUB,x.camino,"index.html");let h=fs.readFileSync(f,"utf8"),tit,des,frase;
 if(x.ruta){const p=await abre(x.idioma);await p.goto(DOM+x.camino);await p.waitForSelector("#vista h1");await p.waitForTimeout(60);
  const v=await p.evaluate(()=>({t:document.title,h1:document.querySelector("#vista h1").textContent,l:document.querySelector("#vista .lead")?.textContent,r:document.querySelector("#vista .obj")?.textContent,html:document.querySelector("#vista").innerHTML,nav:document.querySelector("#nav").innerHTML}));await p.context().close();
  const ini=x.ruta==="inicio",meta=h.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&quot;/g,'"').replace(/&amp;/g,"&");tit=v.h1;frase=x.desc||(ini||!v.l?meta:v.l);des=corta(!ini&&!x.desc&&v.r&&frase.length<90?frase+" "+v.r:frase,ini?200:155);
  const cambia=(re,s)=>{if(!re.test(h))throw Error(x.camino+": no casa "+re);h=h.replace(re,()=>s)};
  cambia(/<main id="vista"><noscript>(.*?)<\/noscript><\/main>/,`<main id="vista"><noscript><p>${h.match(/<main id="vista"><noscript>(.*?)<\/noscript>/)[1]}</p></noscript>${v.html}</main>`);
  cambia(/(<nav id="nav"[^>]*>).*?<\/nav>/,h.match(/<nav id="nav"[^>]*>/)[0]+v.nav+"</nav>"); // la sección actual, ya marcada: si se marca al cargar, el menú salta
  if(!ini){cambia(/<title>.*?<\/title>/,`<title>${at(v.t)}</title>`);cambia(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${at(des)}">`);
   cambia(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${at(tit)}">`);cambia(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${at(des)}">`);cambia(/<meta property="og:image:alt" content="[^"]*">/,`<meta property="og:image:alt" content="${at(tit)}">`)}
  fs.writeFileSync(f,h)}
 else{const q=n=>h.match(new RegExp(`<meta property="og:${n}" content="([^"]*)"`))[1].replace(/&quot;/g,'"').replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");tit=q("title");frase=q("description")}
 lienzo=imagen(x.idioma,corta(tit,140),tit.length>110?"":corta(frase,130)) /* un titular largo se recorta: no debe impedir publicar */;await dib.goto(DOM+"/lienzo");await dib.evaluate(()=>document.fonts.ready);
 if(await dib.evaluate(()=>document.body.scrollHeight>630))throw Error("la imagen se desborda: "+x.camino);
 await dib.screenshot({path:path.join(PUB,"imagenes",x.imagen)})}
await b.close();console.log("Correcto:",LISTA.length,"páginas con su texto y su imagen")})().catch(e=>{console.error(e);process.exit(1)});
