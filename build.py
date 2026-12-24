"""Construye la web. Uso: python3 build.py
 dist/     prototipo: una página con los dos idiomas y las fuentes dentro, sin terceros.
 publica/  versión para el dominio: / en español y /en/ en inglés, fuentes propias, sin terceros."""
import base64,json,os,re,shutil
from i18n import ingles,restos
r=lambda f:open(f,encoding="utf8").read()
def w(f,t):
    os.makedirs(os.path.dirname(f),exist_ok=True); open(f,"w",encoding="utf8").write(t)
DOM="https://www.ciudadaniaalgoritmica.es"
T={"es":dict(t="Ciudadanía Algorítmica",m="Ciudadanía <span>Algorítmica</span>",nav=["Mi carné","Laboratorio","Me ha pasado esto","Agenda viva","Aula","Marco"],al="Principal",
 d="Web interactiva para entender los algoritmos que te clasifican y aprender a responderles: seis competencias, seis laboratorios y una agenda de normas y consultas.",
 f="Prototipo de trabajo. No recoge datos: tus respuestas se guardan solo en tu navegador. El color amarillo señala dónde ha intervenido un algoritmo o una IA.",
 lg="Aviso legal y privacidad",js="Esta página necesita JavaScript.",otro="English",oa="View this site in English"),
"en":dict(t="Algorithmic Citizenship",m="Algorithmic <span>Citizenship</span>",nav=["My card","Lab","This happened to me","Live agenda","Classroom","Framework"],al="Main",
 d="An interactive site to understand the algorithms that classify you and learn to answer back: six competences, six labs and an agenda of rules and consultations.",
 f="Work in progress. It collects no data: your answers are stored only in your browser. Yellow marks where an algorithm or an AI has been involved.",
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
<script type="application/json" id="novedades-base">{r("novedades.json").replace("</","<\\/")}</script>
<script>{{
const URL_NOV={json.dumps(nov)},L={json.dumps(l)};{"" if pub else "const TXT="+json.dumps(txt,ensure_ascii=False)+";"}
{r("sim.js")}
{r("cartas.js")}
const APPS={{{",".join(k+":"+APP[k] for k in idiomas)}}};
{boot}
}}</script></body></html>'''
# --- fuentes propias
F=[("Atkinson Hyperlegible","atkinson-hyperlegible",[400,700]),("Bricolage Grotesque","bricolage-grotesque",[600,700]),("Source Serif 4","source-serif-4",[400,600])]
cara=lambda n,p,src:f'@font-face{{font-family:"{n}";font-weight:{p};font-display:swap;src:url({src}) format("woff2")}}\n'
archivo=lambda s,p:f"f/node_modules/@fontsource/{s}/files/{s}-latin-{p}-normal.woff2"
dentro="".join(cara(n,p,"data:font/woff2;base64,"+base64.b64encode(open(archivo(s,p),"rb").read()).decode()) for n,s,ps in F for p in ps)
# --- prototipo
G='''<meta name="claude:search" content="Prototipo de web interactiva bilingüe sobre competencias de ciudadanía algorítmica: diagnóstico y carné, seis laboratorios, modelos de solicitud, agenda, aula y marco.">
'''
w("dist/index.html",pagina("es",["es","en"],G+f"<style>{dentro}{r('style.css')}</style>","novedades.json",False))
shutil.copy("novedades.json","dist/novedades.json")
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
shutil.copy("novedades.json","publica/novedades.json")
for l,b,p in [("es","","index.html"),("en","../","en/index.html")]:
    u=DOM+("/" if l=="es" else "/en/")
    c=f'''<meta name="description" content="{T[l]["d"]}">
<link rel="canonical" href="{u}"><link rel="alternate" hreflang="es" href="{DOM}/"><link rel="alternate" hreflang="en" href="{DOM}/en/"><link rel="alternate" hreflang="x-default" href="{DOM}/">
<meta property="og:title" content="{T[l]["t"]}"><meta property="og:description" content="{T[l]["d"]}"><meta property="og:type" content="website"><meta property="og:url" content="{u}">
<link rel="stylesheet" href="{b}estilo.css">
'''
    w("publica/"+p,pagina(l,[l],c,b+"novedades.json",True))
w("publica/robots.txt",f"User-agent: *\nAllow: /\nSitemap: {DOM}/sitemap.xml\n")
w("publica/sitemap.xml",f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{DOM}/</loc></url><url><loc>{DOM}/en/</loc></url></urlset>\n')
