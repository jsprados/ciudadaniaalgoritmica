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
 f="Versión en revisión. Los textos se han preparado con IA. No recoge datos: tus respuestas se guardan solo en tu navegador.",
 lg="Aviso legal y privacidad",js="Esta página necesita JavaScript.",otro="English",oa="View this site in English"),
"en":dict(t="Algorithmic Citizenship",m="Algorithmic <span>Citizenship</span>",nav=["My card","Lab","This happened to me","Live agenda","Classroom","Framework"],al="Main",
 d="An interactive site to understand the algorithms that classify you and learn to answer back: six competences, nine labs and an agenda of rules and consultations.",
 f="Version under review. The texts were prepared with AI. It collects no data: your answers are stored only in your browser.",
 lg="Legal notice and privacy",js="This page needs JavaScript.",otro="Español",oa="Ver esta web en español")}
H=["perfil","laboratorio","lab-carta","agenda","aula","marco"]
app=r("app.js"); app_en=ingles(app,r("en.txt"))
if restos(app_en): raise SystemExit("Queda español en la versión inglesa:\n"+"\n".join(restos(app_en)))
nb=lambda h:re.sub(r"(?<=[\d}]) %(?=[ .<,`\"])","\u00a0%",h)
APP={"es":f"(()=>{{{r('datos.js')}\n{nb(app)}\n}})()","en":f"(()=>{{{r('datos.en.js')}\n{app_en}\n}})()"}
nav=lambda l:"".join(f'<a href="#{h}">{t}</a>' for h,t in zip(H,T[l]["nav"]))
def pie(l,extra=""): return T[l]["f"]+extra
def pagina(l,idiomas,cabeza,nov,pub,extra=""):
    o="en" if l=="es" else "es"; t=T[l]
    sw=f'<a id="idi" lang="{o}" hreflang="{o}" href="{("en/" if l=="es" else "../") if pub else "#"}" aria-label="{t["oa"]}">{t["otro"]}</a>'
    txt={k:dict(t=T[k]["t"],m=T[k]["m"],nav=T[k]["nav"],al=T[k]["al"],f=T[k]["f"],lg=T[k]["lg"],otro=T[k]["otro"],oa=T[k]["oa"]) for k in idiomas}
    boot='const V=APPS[L];V.start();' if pub else ''
    boot=('''const i=document.getElementById("idi");APPS[L].start();i.addEventListener("click",()=>{i.href=i.href.split("#")[0]+location.hash});'''
      if pub else '''const d=document,$=s=>d.querySelector(s),K="ciudadania-algoritmica-idioma",ini={};let l;try{l=localStorage.getItem(K)}catch(e){}
if(!APPS[l])l=/^(es|ca|gl|eu)\\b/i.test(navigator.language||"es")?"es":"en";
const pon=(x,foco)=>{const t=TXT[x],o=x==="es"?"en":"es",i=$("#idi");d.documentElement.lang=x;d.title=t.t;$(".marca").innerHTML=t.m;$("#nav").setAttribute("aria-label",t.al);d.querySelectorAll("#nav a").forEach((a,n)=>a.textContent=t.nav[n]);$("#pie").textContent=t.f;$("#leg").textContent=t.lg;i.textContent=t.otro;i.lang=o;i.setAttribute("aria-label",t.oa);if(ini[x])APPS[x].ir(true);else{ini[x]=1;APPS[x].start()}if(foco)i.focus({preventScroll:true})};
pon(l);$("#idi").addEventListener("click",e=>{e.preventDefault();const x=d.documentElement.lang==="es"?"en":"es";try{localStorage.setItem(K,x)}catch(e){}pon(x,1)});''')
    return f'''<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><title>{t["t"]}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
{cabeza}</head><body>
<header class="cab-s"><div><a class="marca" href="#inicio">{t["m"]}</a><nav id="nav" aria-label="{t["al"]}">{nav(l)}</nav>{sw}</div></header>
<main id="vista"><noscript>{t["js"]}</noscript></main>
<footer><span id="pie">{t["f"]}</span> <a id="leg" href="#legal">{t["lg"]}</a>{extra}</footer>
<script type="application/json" id="novedades-base">{JS.replace("</","<\\/")}</script>
<script>{{
const URL_NOV={json.dumps(nov)},L={json.dumps(l)},PUB={json.dumps(pub)};{"" if pub else "const TXT="+json.dumps(txt,ensure_ascii=False)+";"}
{r("sim.js")}
{r("cartas.js")}
{r("citas.js")}
{r("herramientas.js")}
{r("banco.js")}
{r("labs.js")}
const APPS={{{",".join(k+":"+APP[k] for k in idiomas)}}};
{boot}
}}</script></body></html>'''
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
w("publica/novedades.json",JS)
# --- RSS y calendario
def rss(l,b):
    u=DOM+("/" if l=="es" else "/en/"); it=""
    for x in sorted(D["novedades"],key=lambda x:x["fecha"],reverse=True):
        y=x if l=="es" else {**x,**x["en"]}
        aviso="" if x["revisado"] else (" Pendiente de revisión humana." if l=="es" else " Awaiting human review.")
        it+=f'<item><title>{escape(y["titulo"])}</title><link>{escape(x["url"])}</link><guid isPermaLink="false">{escape(x["id"])}</guid><pubDate>{format_datetime(datetime.fromisoformat(x["fecha"]).replace(tzinfo=timezone.utc))}</pubDate><description>{escape(y["resumen"]+" "+y["fuente"]+"."+aviso)}</description></item>\n'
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
        L+=["BEGIN:VEVENT",f"UID:{uid}@ciudadaniaalgoritmica.es","DTSTAMP:"+sello,f"DTSTART;VALUE=DATE:{d:%Y%m%d}",f"DTEND;VALUE=DATE:{d+timedelta(1):%Y%m%d}","SUMMARY:"+e(pre+y["titulo"]),"DESCRIPTION:"+e(y["detalle"]),"URL:"+x["url"],"TRANSP:TRANSPARENT","END:VEVENT"]
    open(f"publica/{b}agenda.ics","w",encoding="utf8",newline="").write("\r\n".join(map(pliega,L+["END:VCALENDAR"]))+"\r\n")
os.makedirs("publica/en",exist_ok=True)
for l,b in (("es",""),("en","en/")): rss(l,b); ics(l,b)
for l,b,p in [("es","","index.html"),("en","../","en/index.html")]:
    u=DOM+("/" if l=="es" else "/en/")
    c=f'''<meta name="description" content="{T[l]["d"]}">
<link rel="canonical" href="{u}"><link rel="alternate" hreflang="es" href="{DOM}/"><link rel="alternate" hreflang="en" href="{DOM}/en/"><link rel="alternate" hreflang="x-default" href="{DOM}/">
<meta property="og:title" content="{T[l]["t"]}"><meta property="og:description" content="{T[l]["d"]}"><meta property="og:type" content="website"><meta property="og:url" content="{u}">
<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@type":"WebSite","name":T[l]["t"],"url":u,"description":T[l]["d"],"inLanguage":l,"license":"https://creativecommons.org/licenses/by/4.0/","author":{"@type":"Person","name":"Juan Sebastián Fernández-Prados"}},ensure_ascii=False)}</script>
<link rel="alternate" type="application/rss+xml" title="{T[l]["t"]}" href="feed.xml">
{"".join(f'<link rel="preload" href="{b}fuentes/{k}-normal.woff2" as="font" type="font/woff2" crossorigin>' for k in ("atkinson-hyperlegible-latin-400","atkinson-hyperlegible-latin-700","bricolage-grotesque-latin-600","bricolage-grotesque-latin-700","source-serif-4-latin-400"))}
<link rel="stylesheet" href="{b}estilo.css">
'''
    w("publica/"+p,pagina(l,[l],c,b+"novedades.json",True))
# --- dirección que no existe: rutas absolutas, porque se sirve desde cualquier nivel
w("publica/404.html",f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Página no encontrada | {T["es"]["t"]}</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<link rel="stylesheet" href="/estilo.css"></head><body>
<header class="cab-s"><div><a class="marca" href="/">{T["es"]["m"]}</a></div></header>
<main><h1>Esta página no existe</h1><p class="lead">La dirección puede estar mal escrita o haber cambiado.</p><p class="acc"><a class="btn" href="/">Ir a la portada</a></p>
<div lang="en"><h2>This page does not exist</h2><p>The address may be misspelt or may have changed.</p><p class="acc"><a class="btn sec" href="/en/">Go to the home page</a></p></div></main></body></html>''')
w("publica/robots.txt",f"User-agent: *\nAllow: /\nSitemap: {DOM}/sitemap.xml\n")
w("publica/sitemap.xml",f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{DOM}/</loc></url><url><loc>{DOM}/en/</loc></url></urlset>\n')
