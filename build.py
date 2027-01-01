"""Construye la web. Uso: python3 build.py
 dist/     prototipo: una página con los dos idiomas y las fuentes dentro, sin terceros.
 publica/  versión para el dominio: / en español y /en/ en inglés, fuentes propias, sin terceros."""
import base64,hashlib,json,os,re,shutil
from email.utils import format_datetime
from datetime import date,datetime,timedelta,timezone
from xml.sax.saxutils import escape
from datos_web import datos
from i18n import ingles,restos
D=datos(); JS=json.dumps(D,ensure_ascii=False,indent=1)
r=lambda f:open(f,encoding="utf8").read()
def w(f,t):
    os.makedirs(os.path.dirname(f),exist_ok=True); open(f,"w",encoding="utf8").write(t)
DOM="https://www.ciudadaniaalgoritmica.es"
T={"es":dict(t="Ciudadanía Algorítmica",m="Ciudadanía <span>Algorítmica</span>",nav=["Mi carné","Laboratorio","Me ha pasado esto","Agenda viva","Aula","Marco"],al="Principal",
 d="Web interactiva para entender los algoritmos que te clasifican y aprender a responderles: seis competencias, nueve laboratorios y una agenda de normas y consultas.",
 f="Versión en revisión. Los textos se han preparado con IA. Tus respuestas se guardan solo en tu navegador.",
 lg="Aviso legal y privacidad",js="Esta página necesita JavaScript.",otro="English",oa="View this site in English",os="Poner fondo oscuro",cl="Poner fondo claro"),
"en":dict(t="Algorithmic Citizenship",m="Algorithmic <span>Citizenship</span>",nav=["My card","Lab","This happened to me","Live agenda","Classroom","Framework"],al="Main",
 d="An interactive site to understand the algorithms that classify you and learn to answer back: six competences, nine labs and an agenda of rules and consultations.",
 f="Version under review. The texts were prepared with AI. Your answers are stored only in your browser.",
 lg="Legal notice and privacy",js="This page needs JavaScript.",otro="Español",oa="Ver esta web en español",os="Switch to dark background",cl="Switch to light background")}
LOGO=r("logotipo.svg").strip() # de este archivo salen la marca de la cabecera y todos los iconos
for t in T.values(): t["m"]=LOGO.replace("<svg ",'<svg aria-hidden="true" width="42" height="42" ')+t["m"]
TEMA=lambda l:f'''<button type="button" id="tema" aria-label="{T[l]["os"]}" title="{T[l]["os"]}" data-oscuro="{T[l]["os"]}" data-claro="{T[l]["cl"]}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path class="luna" d="M20.5 14.3A8.7 8.7 0 0 1 9.7 3.5a8.7 8.7 0 1 0 10.8 10.8z"/><g class="sol"><circle cx="12" cy="12" r="4.3"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/></g></svg></button>'''
# en la cabecera de todas las páginas publicadas, antes del estilo
ASPECTO=f'''<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>{r("tema.js").strip()}</script><noscript><style>#tema{{display:none!important}}</style></noscript>
'''
# al pie de todas las páginas publicadas: el total de visitas, y el guion que avisa de cada una sin cookies
VISITAS=lambda l:f' <span id="visitas" hidden>{"Visitas" if l=="es" else "Visits"}: <b></b></span>'
CONTADOR='<script src="/contador.js" data-codigo="ciudadaniaalgoritmica" data-web="www.ciudadaniaalgoritmica.es" async></script>'
RUTAS=json.load(open("rutas.json",encoding="utf8")) # dirección de cada vista; indexar=false la deja fuera de los buscadores
H=["perfil","laboratorio","lab-carta","agenda","aula","marco"]
app=r("app.js"); app_en=ingles(app,r("en.txt"))
if restos(app_en): raise SystemExit("Queda español en la versión inglesa:\n"+"\n".join(restos(app_en)))
nb=lambda h:re.sub(r"(?<=[\d}]) %(?=[ .<,`\"])","\u00a0%",h)
APP={"es":f"(()=>{{{r('datos.js')}\n{nb(app)}\n}})()","en":f"(()=>{{{r('datos.en.js')}\n{app_en}\n}})()"}
hr=lambda h,l,pub:f'href="{RUTAS[h][l] if pub else "#"+h}" data-ruta="{h}"'
nav=lambda l,pub:"".join(f'<a {hr(h,l,pub)}>{t}</a>' for h,t in zip(H,T[l]["nav"]))
def pie(l,extra=""): return T[l]["f"]+extra
def pagina(l,idiomas,cabeza,nov,pub,extra="",h="inicio",fuera=None):
    """fuera: dirección del código compartido; sin ella, el código va dentro de la página."""
    o="en" if l=="es" else "es"; t=T[l]
    sw=f'<a id="idi" lang="{o}" hreflang="{o}" href="{RUTAS[h][o] if pub else "#"}" aria-label="{t["oa"]}">{t["otro"]}</a>'
    txt={k:dict(t=T[k]["t"],m=T[k]["m"],nav=T[k]["nav"],al=T[k]["al"],f=T[k]["f"],lg=T[k]["lg"],otro=T[k]["otro"],oa=T[k]["oa"]) for k in idiomas}
    boot=('APPS[L].start();' if pub else '''const d=document,$=s=>d.querySelector(s),K="ciudadania-algoritmica-idioma",ini={};let l;try{l=localStorage.getItem(K)}catch(e){}
if(!APPS[l])l=/^(es|ca|gl|eu)\\b/i.test(navigator.language||"es")?"es":"en";
const pon=(x,foco)=>{const t=TXT[x],o=x==="es"?"en":"es",i=$("#idi");d.documentElement.lang=x;d.title=t.t;$(".marca").innerHTML=t.m;$("#nav").setAttribute("aria-label",t.al);d.querySelectorAll("#nav a").forEach((a,n)=>a.textContent=t.nav[n]);$("#pie").textContent=t.f;$("#leg").textContent=t.lg;i.textContent=t.otro;i.lang=o;i.setAttribute("aria-label",t.oa);if(ini[x])APPS[x].ir(true);else{ini[x]=1;APPS[x].start()}if(foco)i.focus({preventScroll:true})};
pon(l);$("#idi").addEventListener("click",e=>{e.preventDefault();const x=d.documentElement.lang==="es"?"en":"es";try{localStorage.setItem(K,x)}catch(e){}pon(x,1)});''')
    codigo=f'''{{
const URL_NOV={json.dumps(nov)},L={json.dumps(l)},PUB={json.dumps(pub)},RUTAS={json.dumps({k:{"es":v["es"],"en":v["en"]} for k,v in RUTAS.items()})};{"" if pub else "const TXT="+json.dumps(txt,ensure_ascii=False)+";"}
{r("sim.js")}
{r("cartas.js")}
{r("citas.js")}
{r("herramientas.js")}
{r("banco.js")}
{r("labs.js")}
const APPS={{{",".join(k+":"+APP[k] for k in idiomas)}}};
{boot}
}}'''
    if fuera is True: # el código compartido lleva también los datos
        return f'{{const s=document.createElement("script");s.type="application/json";s.id="novedades-base";s.textContent={json.dumps(JS,ensure_ascii=False)};document.head.append(s)}}\n{codigo}'
    fin=f'<script src="{fuera}"></script>' if fuera else f'<script type="application/json" id="novedades-base">{JS.replace("</","<\\/")}</script>\n<script>{codigo}</script>'
    return f'''<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><title>{t["t"]}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
{cabeza}</head><body>
<header class="cab-s"><div><a class="marca" {hr("inicio",l,pub)}>{t["m"]}</a><nav id="nav" aria-label="{t["al"]}">{nav(l,pub)}</nav>{TEMA(l) if pub else ""}{sw}</div></header>
<main id="vista"><noscript>{t["js"]}</noscript></main>
<footer><span id="pie">{t["f"]}</span> <a id="leg" {hr("legal",l,pub)}>{t["lg"]}</a>{VISITAS(l) if pub else ""}{extra}</footer>
{fin}{CONTADOR if pub else ""}</body></html>'''
# --- fuentes propias
F=[("Atkinson Hyperlegible","atkinson-hyperlegible",[400,700]),("Bricolage Grotesque","bricolage-grotesque",[600,700]),("Source Serif 4","source-serif-4",[400,600])]
cara=lambda n,p,src:f'@font-face{{font-family:"{n}";font-weight:{p};font-display:swap;src:url({src}) format("woff2")}}\n'
archivo=lambda s,p:f"f/node_modules/@fontsource/{s}/files/{s}-latin-{p}-normal.woff2"
dentro="".join(cara(n,p,"data:font/woff2;base64,"+base64.b64encode(open(archivo(s,p),"rb").read()).decode()) for n,s,ps in F for p in ps)
# --- prototipo
G='''<meta name="claude:search" content="Prototipo de web interactiva bilingüe sobre competencias de ciudadanía algorítmica: diagnóstico y carné, nueve laboratorios, modelos de solicitud, agenda, aula y marco.">
'''
w("dist/index.html",pagina("es",["es","en"],G+f"<style>{dentro}{r('style.css')}</style>","novedades.json",False))
w("dist/novedades.json",JS)
# --- pública
shutil.rmtree("publica",ignore_errors=True)
css=""
os.makedirs("publica/fuentes")
for n,s,ps in F:
    shutil.copy(f"f/node_modules/@fontsource/{s}/LICENSE",f"publica/fuentes/{s}-LICENSE.txt")
    for p in ps:
        k=f"{s}-latin-{p}-normal.woff2"; shutil.copy(archivo(s,p),f"publica/fuentes/{k}")
        css+=cara(n,p,f"fuentes/{k}")
w("publica/estilo.css",css+r("style.css"))
w("publica/novedades.json",JS); w("publica/icono.svg",LOGO); w("publica/contador.js",r("contador.js"))
# --- RSS y calendario: los avisos traen a la web, y la fuente oficial va dentro
NOV=lambda x,l:("/novedades/" if l=="es" else "/en/news/")+x["id"]+"/"
def rss(l,b):
    u=DOM+("/" if l=="es" else "/en/"); it=""
    for x in sorted(D["novedades"],key=lambda x:x["fecha"],reverse=True):
        y=x if l=="es" else {**x,**x["en"]}
        aviso="" if x["revisado"] else (" Pendiente de revisión humana." if l=="es" else " Awaiting human review.")
        it+=f'<item><title>{escape(y["titulo"])}</title><link>{DOM}{NOV(x,l)}</link><guid isPermaLink="false">{escape(x["id"])}</guid><pubDate>{format_datetime(datetime.fromisoformat(x["fecha"]).replace(tzinfo=timezone.utc))}</pubDate><description>{escape(y["resumen"]+" "+y["fuente"]+"."+aviso)}</description></item>\n'
    w(f"publica/{b}feed.xml",f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>{T[l]["t"]}</title><link>{u}</link><atom:link href="{u}feed.xml" rel="self" type="application/rss+xml"/><description>{escape(T[l]["d"])}</description><language>{l}</language>\n{it}</channel></rss>\n')
def pliega(s): # líneas de 75 octetos como máximo, según la RFC 5545
    o=[];c="";m=75
    for ch in s:
        if len((c+ch).encode())>m: o.append(c);c="";m=74
        c+=ch
    return "\r\n ".join(o+[c])
def ics(l,b):
    e=lambda s:s.replace("\\","\\\\").replace(";","\\;").replace(",","\\,").replace("\n","\\n")
    L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ciudadania Algoritmica//Agenda//"+l.upper(),"X-WR-CALNAME:"+T[l]["t"]]
    sello=(D.get("generado") or D["actualizado"]+"T00:00:00Z").replace("-","").replace(":","")
    for x in D["plazos"]:
        y=x if l=="es" else {**x,**x["en"]}; d=date.fromisoformat(x["fecha"])
        pre={"es":"Último día para opinar: ","en":"Last day to have your say: "}[l] if x["tipo"]=="consulta" else ""
        uid=hashlib.sha256((x["url"]+x["titulo"]).encode()).hexdigest()[:20]
        L+=["BEGIN:VEVENT",f"UID:{uid}@ciudadaniaalgoritmica.es","DTSTAMP:"+sello,f"DTSTART;VALUE=DATE:{d:%Y%m%d}",f"DTEND;VALUE=DATE:{d+timedelta(1):%Y%m%d}","SUMMARY:"+e(pre+y["titulo"]),"DESCRIPTION:"+e(y["detalle"]+{"es":" Fuente: ","en":" Source: "}[l]+x["url"]),"URL:"+DOM+RUTAS["agenda"][l],"TRANSP:TRANSPARENT","END:VEVENT"]
    open(f"publica/{b}agenda.ics","w",encoding="utf8",newline="").write("\r\n".join(map(pliega,L+["END:VCALENDAR"]))+"\r\n")
os.makedirs("publica/en",exist_ok=True)
for l,b in (("es",""),("en","en/")): rss(l,b); ics(l,b)
# --- páginas: una por vista y una por novedad. paginas.js escribe después el título, la descripción, el texto y la imagen
FUE=("atkinson-hyperlegible-latin-400","atkinson-hyperlegible-latin-700","bricolage-grotesque-latin-600","bricolage-grotesque-latin-700","source-serif-4-latin-400")
def cabeza(l,cam,img,tit,des,indexar=True,extra=""):
    b=RUTAS["inicio"][l]; at=lambda s:escape(s,{'"':"&quot;"})
    return f'''<meta name="description" content="{at(des)}">
<link rel="canonical" href="{DOM}{cam[l]}"><link rel="alternate" hreflang="es" href="{DOM}{cam["es"]}"><link rel="alternate" hreflang="en" href="{DOM}{cam["en"]}"><link rel="alternate" hreflang="x-default" href="{DOM}{cam["es"]}">
{"" if indexar else '<meta name="robots" content="noindex">'}
<meta property="og:title" content="{at(tit)}"><meta property="og:description" content="{at(des)}"><meta property="og:type" content="website"><meta property="og:url" content="{DOM}{cam[l]}"><meta property="og:site_name" content="{T[l]["t"]}">
<meta property="og:image" content="{DOM}/imagenes/{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{at(tit)}"><meta name="twitter:card" content="summary_large_image">
{extra}<link rel="alternate" type="application/rss+xml" title="{T[l]["t"]}" href="{b}feed.xml">
{"".join(f'<link rel="preload" href="/fuentes/{k}-normal.woff2" as="font" type="font/woff2" crossorigin>' for k in FUE)}
{ASPECTO}<link rel="stylesheet" href="/estilo.css">
'''
archivo_de=lambda c:"publica"+c+"index.html"
LISTA=[]; MAPA=[]
MES={"es":"enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(),"en":"January February March April May June July August September October November December".split()}
def larga(f,l): a,m,d=map(int,f.split("-")); return f"{d} de {MES[l][m-1]} de {a}" if l=="es" else f"{d} {MES[l][m-1]} {a}"
for l in ("es","en"):
    cod=pagina(l,[l],"","/novedades.json",True,fuera=True); js=f"/codigo-{l}.js?v={hashlib.sha256(cod.encode()).hexdigest()[:10]}"; w(f"publica/codigo-{l}.js",cod)
    for h,c in RUTAS.items():
        ini=h=="inicio"; ind=c.get("indexar",True)
        ld=f'<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@type":"WebSite","name":T[l]["t"],"url":DOM+c[l],"description":T[l]["d"],"inLanguage":l,"license":"https://creativecommons.org/licenses/by/4.0/","author":{"@type":"Person","name":"Juan Sebastián Fernández-Prados"}},ensure_ascii=False)}</script>\n<script>if(location.hash)document.documentElement.className="fragmento"</script><style>.fragmento #vista>*{{display:none}}</style>\n' if ini else "" # enlace antiguo a otra vista: no enseñar antes la portada
        w(archivo_de(c[l]),pagina(l,[l],cabeza(l,c,f"{l}-{h}.png",T[l]["t"],T[l]["d"],ind,ld),"/novedades.json",True,h=h,fuera=None if ini else js))
        LISTA.append(dict(ruta=h,idioma=l,camino=c[l],imagen=f"{l}-{h}.png",desc=c.get("desc",{}).get(l)))
        if ind: MAPA.append(c[l])
    # novedades: texto fijo, sin código. Sin revisión humana no se ofrecen a los buscadores
    ES=l=="es"; o="en" if ES else "es"
    for x in D["novedades"]:
        y=x if ES else {**x,**x["en"]}; cam={k:NOV(x,k) for k in ("es","en")}; k=f"{l}-n-{x['id']}.png"
        rev=("Revisado por una persona." if ES else "Reviewed by a person.") if x["revisado"] else "<mark>"+("Pendiente de revisión humana" if ES else "Awaiting human review")+"</mark>"
        mas="".join(f' <a href="{escape(m["url"])}" rel="noopener">{escape(m["t"])}</a>.' for m in y.get("mas",[]))
        w(archivo_de(cam[l]),f'''<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><title>{escape(y["titulo"])} | {T[l]["t"]}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
{cabeza(l,cam,k,y["titulo"],y["resumen"],x["revisado"])}</head><body>
<header class="cab-s"><div><a class="marca" href="{RUTAS["inicio"][l]}">{T[l]["m"]}</a><nav id="nav" aria-label="{T[l]["al"]}">{nav(l,True)}</nav>{TEMA(l)}<a id="idi" lang="{o}" hreflang="{o}" href="{cam[o]}" aria-label="{T[l]["oa"]}">{T[l]["otro"]}</a></div></header>
<main id="vista"><div class="vista"><nav class="miga"><a href="{RUTAS["agenda"][l]}">{T[l]["nav"][3]}</a></nav><h1>{escape(y["titulo"])}</h1><p class="peq"><time datetime="{x["fecha"]}">{larga(x["fecha"],l)}</time>. {rev}</p><p class="lead">{escape(y["resumen"])}</p><p>{mas}</p>
<p class="acc"><a class="btn" href="{escape(y["url"])}" rel="noopener">{"Leer la fuente" if ES else "Read the source"}: {escape(y["fuente"])}</a> <a href="{RUTAS["laboratorio"][l]}">{"Probar un laboratorio" if ES else "Try a lab"}</a></p></div></main>
<footer><span id="pie">{T[l]["f"]}</span> <a id="leg" href="{RUTAS["legal"][l]}">{T[l]["lg"]}</a>{VISITAS(l)}</footer>{CONTADOR}</body></html>''')
        LISTA.append(dict(idioma=l,camino=cam[l],imagen=k))
        if x["revisado"]: MAPA.append(cam[l])
w("dist/paginas.json",json.dumps(LISTA,ensure_ascii=False,indent=1))
# --- dirección que no existe: rutas absolutas, porque se sirve desde cualquier nivel
w("publica/404.html",f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Página no encontrada | {T["es"]["t"]}</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
{ASPECTO}<link rel="stylesheet" href="/estilo.css"></head><body>
<header class="cab-s"><div><a class="marca" href="/">{T["es"]["m"]}</a></div></header>
<main><h1>Esta página no existe</h1><p class="lead">La dirección puede estar mal escrita o haber cambiado.</p><p class="acc"><a class="btn" href="/">Ir a la portada</a></p>
<div lang="en"><h2>This page does not exist</h2><p>The address may be misspelt or may have changed.</p><p class="acc"><a class="btn sec" href="/en/">Go to the home page</a></p></div></main></body></html>''')
w("publica/robots.txt",f"User-agent: *\nAllow: /\nSitemap: {DOM}/sitemap.xml\n")
w("publica/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{DOM}{c}</loc></url>" for c in MAPA)+"</urlset>\n")
