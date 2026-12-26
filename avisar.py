"""Avisa de lo que cambia en cada publicación. Sin IA: solo copia textos ya aprobados. Uso:
  python3 avisar.py prepara                después de paginas.js: compara con la web publicada, escribe publica/avisos.json y dice qué hay que avisar
  python3 avisar.py indexnow|bluesky|telegram   después de publicar: envía ese aviso. Lee lo pendiente de la variable AVISO
La memoria de lo ya avisado es el propio avisos.json publicado, así que no hace falta guardar nada en el repositorio."""
import hashlib,html,json,os,re,sys,time,urllib.error,urllib.parse,urllib.request
from datetime import date,datetime,timedelta,timezone
from pathlib import Path
DOM="https://www.ciudadaniaalgoritmica.es"; PUB=Path("publica")
CLAVE="bae4d23ca33c47969c77479545721bf9" # IndexNow pide que sea pública: demuestra que quien avisa puede escribir en la web
DIAS=30    # una novedad más antigua ya no se anuncia en redes
S=dict(web=DOM,indexnow="https://api.indexnow.org",bluesky="https://bsky.social",telegram="https://api.telegram.org") # las pruebas las cambian
class Fallo(Exception): pass

def pide(url,datos=None,cab={},que="",intentos=3):
    """Devuelve el cuerpo, o None si la dirección no existe (404 en una lectura). El mensaje de error nunca incluye la dirección: la de Telegram lleva la clave."""
    if isinstance(datos,dict): datos=json.dumps(datos).encode(); cab={"Content-Type":"application/json; charset=utf-8",**cab}
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,datos,{"User-Agent":"avisar.py",**cab}),timeout=30) as r: return r.read()
        except urllib.error.HTTPError as x:
            if x.code==404 and datos is None: return None
            e=f"{que}: respuesta {x.code} {x.read()[:200].decode('utf8','replace')}"
            if x.code<500 and x.code!=429: raise Fallo(e) from None
        except OSError as x:
            e=f"{que}: {type(x).__name__}"+(". Puede haberse enviado: comprobarlo antes de repetir" if intentos==1 else "")
        if i<intentos-1: time.sleep(10*(i+1))
    raise Fallo(e)

def huellas():
    """Un resumen del texto de cada página que se ofrece a los buscadores. No cuenta el código ni el estilo, que cambian sin que cambie la página."""
    d={}
    for u in re.findall(r"<loc>(.*?)</loc>",(PUB/"sitemap.xml").read_text("utf8")):
        h=(PUB/u.removeprefix(DOM).strip("/")/"index.html").read_text("utf8"); m=re.search(r"<main.*?</main>",h,re.S)
        if not m: raise Fallo("sin texto: "+u)
        t="".join(re.findall(r"<title>.*?</title>|<meta name=\"description\"[^>]*>",h))+re.sub(r"<[^>]+>"," ",m[0])
        d[u]=hashlib.sha256(" ".join(t.split()).encode()).hexdigest()[:16]
    return d

def prepara(redes,hoy=None):
    hoy=hoy or date.today(); rev=[x for x in json.loads(Path("novedades.json").read_text("utf8"))["novedades"] if x["revisado"]]
    previo=pide(S["web"]+"/avisos.json",que="leer los avisos anteriores",intentos=5)
    # sin memoria anterior no se sabe qué se anunció: se da todo por anunciado, porque repetir es peor que callar
    a=json.loads(previo) if previo else dict(paginas={},avisadas=[x["id"] for x in rev],ultimo="")
    n=dict(paginas=huellas(),avisadas=a["avisadas"],ultimo=a["ultimo"])
    urls=sorted(u for u in n["paginas"].keys()|a["paginas"].keys() if n["paginas"].get(u)!=a["paginas"].get(u))
    nov=None
    if redes and a["ultimo"]!=hoy.isoformat(): # como mucho una al día; las demás salen en las publicaciones siguientes
        nov=max((x for x in rev if x["id"] not in a["avisadas"] and hoy-date.fromisoformat(x["fecha"])<=timedelta(DIAS)),key=lambda x:x["fecha"],default=None)
        if nov: n["avisadas"]=[*a["avisadas"],nov["id"]]; n["ultimo"]=hoy.isoformat()
    (PUB/"avisos.json").write_text(json.dumps(n,ensure_ascii=False),"utf8"); (PUB/f"{CLAVE}.txt").write_text(CLAVE,"utf8")
    return dict(urls=urls,novedad=nov and {k:nov[k] for k in ("id","titulo","resumen","fuente")})

def corta(s,n): return s if len(s)<=n else s[:s.rfind(" ",0,n-1)].rstrip(" ,;:.")+"…"
def espera(url,vale,que):
    for i in range(10):
        x=pide(url,que=que)
        if x is not None and vale(x): return x
        time.sleep(15)
    raise Fallo(que+": no aparece en la web publicada")
def pagina(v): # nunca se anuncia una página que no esté ya en la web y marcada como revisada
    u=f"/novedades/{v['id']}/"; espera(S["web"]+u,lambda x:b'content="noindex"' not in x,"la página de la novedad"); return DOM+u
PIE="Aviso automático de Ciudadanía Algorítmica."

def indexnow(a):
    if not a["urls"]: return "No ha cambiado ninguna página."
    espera(f"{S['web']}/{CLAVE}.txt",lambda x:x.decode().strip()==CLAVE,"la clave de IndexNow")
    pide(S["indexnow"]+"/indexnow",dict(host=DOM.split("//")[1],key=CLAVE,urlList=a["urls"]),que="IndexNow"); return f"IndexNow ha recibido {len(a['urls'])} direcciones."

def bluesky(a):
    v=a["novedad"]
    if not v: return "Ninguna novedad que anunciar."
    u=pagina(v); X=S["bluesky"]+"/xrpc/com.atproto."
    s=json.loads(pide(X+"server.createSession",dict(identifier=os.environ["BLUESKY_USUARIO"],password=os.environ["BLUESKY_CLAVE"]),que="entrar en Bluesky")); c={"Authorization":"Bearer "+s["accessJwt"]}
    img=pide(f"{S['web']}/imagenes/es-n-{v['id']}.png",que="la imagen")
    if img is None: raise Fallo("la imagen de la novedad no está publicada")
    b=json.loads(pide(X+"repo.uploadBlob",img,{**c,"Content-Type":"image/png"},que="subir la imagen a Bluesky"))["blob"]
    fin=f"\n\nFuente: {v['fuente']}. {PIE}" # máximo 300 caracteres
    r=dict(repo=s["did"],collection="app.bsky.feed.post",record={"$type":"app.bsky.feed.post","text":corta(v["titulo"],300-len(fin))+fin,"langs":["es"],"createdAt":datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "embed":{"$type":"app.bsky.embed.external","external":dict(uri=u,title=v["titulo"],description=v["resumen"],thumb=b)}})
    pide(X+"repo.createRecord",r,c,que="publicar en Bluesky",intentos=1); return "Publicado en Bluesky: "+v["titulo"]

def telegram(a):
    v=a["novedad"]
    if not v: return "Ninguna novedad que anunciar."
    u=pagina(v); e=html.escape
    pide(f"{S['telegram']}/bot{os.environ['TELEGRAM_CLAVE']}/sendMessage",dict(chat_id=os.environ["TELEGRAM_CANAL"],parse_mode="HTML",link_preview_options=dict(url=u),
        text=f"<b>{e(v['titulo'])}</b>\n\n{e(v['resumen'])}\n\nFuente: {e(v['fuente'])}. {PIE}\n{u}"),que="publicar en Telegram",intentos=1); return "Publicado en Telegram: "+v["titulo"]

if __name__=="__main__":
    try:
        q=sys.argv[1]
        if q=="prepara":
            a=json.dumps(prepara(bool(os.environ.get("BLUESKY_USUARIO") or os.environ.get("TELEGRAM_CANAL"))),ensure_ascii=False); print(a)
            if os.environ.get("GITHUB_OUTPUT"): open(os.environ["GITHUB_OUTPUT"],"a",encoding="utf8").write("aviso="+a+"\n")
        else: print(dict(indexnow=indexnow,bluesky=bluesky,telegram=telegram)[q](json.loads(os.environ["AVISO"])))
    except Fallo as x: sys.exit("Fallo: "+str(x))
