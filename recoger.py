"""Recogida diaria de fuentes, sin IA. Uso: python3 recoger.py [--enlaces] [--solo boe,boe-consolidada]
 python3 recoger.py --vigila  no consulta nada: termina con error si alguna fuente no está al día
 Lee cada fuente, anota en estado.json si respondió y deja en candidatos.json los títulos nuevos que
 coinciden con las palabras clave. No redacta ni publica textos: eso lo propone una IA y lo aprueba una persona.
 Una fuente que falla conserva su última fecha correcta; nunca se da por leída."""
import json,os,re,sys,time,urllib.parse,urllib.request,urllib.error
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import date,datetime,timedelta,timezone
from html import unescape
from zoneinfo import ZoneInfo
AHORA=datetime.now(ZoneInfo("Europe/Madrid")); HOY=AHORA.date()
lee=lambda f,d:json.load(open(f,encoding="utf8")) if os.path.exists(f) else d
E=lee("estado.json",{"fuentes":{},"normas":{},"enlaces":{},"vistos":{}}); C=lee("candidatos.json",[])
UA={"User-Agent":"Mozilla/5.0 (compatible; revision-de-fuentes/1.0)"}
CLAVE=re.compile(r"inteligencia artificial|\balgor[ií]tm|protección de datos|decisi[oó]n(?:es)? automatizada|derechos digitales|alfabetización (?:digital|mediática)|competencias? digital|servicios digitales|biométric|reconocimiento (?:facial|de emociones)",re.I)
KEY=re.compile(r"\bAI\b|artificial intelligence|algorithm|digital services act|\bDSA\b|deepfake|data protection|digital skills|literacy",re.I)
PUESTAS={x["url"].rstrip("/").lower() for k in("novedades","plazos","normativa","articulos") for x in lee("novedades.json",{}).get(k,[])}
class Fallo(Exception): pass
def pide(u,acepta="*/*",metodo="GET",t=45):
    r=urllib.request.urlopen(urllib.request.Request(u,headers={**UA,"Accept":acepta},method=metodo),timeout=t); return r.status,r.read().decode("utf8","replace")
def pide_json(u,acepta="application/json"):
    for i in range(3):
        try: return json.loads(pide(u,acepta)[1])
        except urllib.error.HTTPError as e:
            if e.code<500: raise
            err=e
        except (OSError,ValueError) as e: err=e
        time.sleep(3*(i+1))
    raise Fallo(f"sin respuesta válida: {err}")
lista=lambda x:x if isinstance(x,list) else [] if x is None else [x]
def sugiere(fuente,clave,titulo,url,fecha):
    if clave in E["vistos"]: return
    E["vistos"][clave]=HOY.isoformat()
    if url.rstrip("/").lower() in PUESTAS: return # ya está en la web
    C.append(dict(id=clave,fuente=fuente,fecha=fecha,titulo=unescape(re.sub(r"\s+"," ",titulo)).strip(),url=url,encontrado=HOY.isoformat()))

def boe(e):
    """Sumario del BOE, desde la última edición leída (como mucho diez días atrás)."""
    d=max(date.fromisoformat(e.get("edicion") or (HOY-timedelta(4)).isoformat())+timedelta(1),HOY-timedelta(10)); n=0
    while d<=HOY:
        try: j=pide_json(f"https://www.boe.es/datosabiertos/api/boe/sumario/{d:%Y%m%d}")
        except urllib.error.HTTPError as x:
            if x.code!=404: raise
            d+=timedelta(1); continue # sin edición ese día, o todavía no publicada
        for di in lista(j["data"]["sumario"]["diario"]):
            for s in lista(di.get("seccion")):
                if s["codigo"][0] not in "13T": continue # disposiciones generales, otras disposiciones y Tribunal Constitucional
                for dp in lista(s.get("departamento")):
                    ep=[i for x in lista(dp.get("epigrafe")) for i in lista(x.get("item"))]+lista(dp.get("item"))
                    for it in ep:
                        n+=1
                        if CLAVE.search(it["titulo"]): sugiere("boe",it["identificador"],it["titulo"],it["url_html"],d.isoformat())
        e["edicion"]=d.isoformat(); d+=timedelta(1)
    if not e.get("edicion"): raise Fallo("ninguna edición disponible")
    f=date.fromisoformat(e["edicion"])
    if n==0 and (HOY-f).days>3: raise Fallo(f"la última edición leída es del {f}")
    M="enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
    return f"Títulos hasta la edición del {f.day} de {M[f.month-1]}, filtrados por palabras clave.",f"Titles up to the issue of {f.day} {f:%B}, filtered by keywords."

CAMBIA=re.compile(r"MODIFICA|DEROGA|AÑADE|SUPRIME|SUSTITUYE|SIN EFECTO|INCONSTITUCIONAL|NULIDAD",re.I)
def consolidada(e):
    """Normas posteriores que afectan a las normas españolas ya citadas en la web."""
    N=lee("novedades.json",{})["normativa"]; n=0; no=0
    for x in N:
        m=re.search(r"BOE-A-\d{4}-\d+",x["url"])
        if not m: continue
        try: j=pide_json(f"https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{m[0]}/analisis")
        except urllib.error.HTTPError as h:
            if h.code==404: no+=1; continue # el BOE no consolida esta norma
            raise
        ps=[p for r in lista(j["data"]) for b in lista((r.get("referencias") or {}).get("posteriores")) for p in lista(b.get("posterior"))]
        act={f'{p["id_norma"]}|{p["relacion"]["texto"]}|{p["texto"]}' for p in ps if CAMBIA.search(p["relacion"]["texto"])}
        g=E["normas"].get(x["id"])
        if g is None or g.get("boe")!=m[0]: g=E["normas"][x["id"]]={"boe":m[0],"vistas":sorted(act),"cambio":None}
        for a in sorted(act-set(g["vistas"])):
            i,rel,txt=a.split("|",2); g["cambio"]={"fecha":HOY.isoformat(),"por":i}
            sugiere("boe-consolidada",f'{x["id"]}<{i}',f'{x["titulo"]}: {rel.lower()} {txt}',f"https://www.boe.es/buscar/doc.php?id={i}",HOY.isoformat())
        g["vistas"]=sorted(act|set(g["vistas"])); n+=1; time.sleep(.3)
    if not n: raise Fallo("ninguna norma leída")
    q=f" {no} no tiene texto consolidado." if no==1 else f" {no} no tienen texto consolidado." if no else ""
    qe=f" {no} has no consolidated text." if no==1 else f" {no} have no consolidated text." if no else ""
    return f"Cambios en {n} normas citadas en Marco.{q}",f"Changes to {n} rules cited in Framework.{qe}"

def doue(e,dias=60):
    """Actos nuevos de la UE en Cellar (SPARQL público de la Oficina de Publicaciones)."""
    # la fecha del acto puede ser semanas anterior a su publicación: se repasan 60 días y "vistos" evita repetir
    d=HOY-timedelta(dias)
    q=f'''PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
SELECT DISTINCT ?celex ?d ?t WHERE {{ ?w cdm:resource_legal_id_celex ?celex ; cdm:work_date_document ?d . FILTER(?d >= "{d}"^^<http://www.w3.org/2001/XMLSchema#date>) FILTER(STRSTARTS(STR(?celex),"3")) ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language <http://publications.europa.eu/resource/authority/language/SPA> ; cdm:expression_title ?t . }} LIMIT 10000'''
    # el servicio reparte las consultas entre copias que no siempre están al día: se pregunta cuatro veces y se une
    R={}; veces=[]
    for _ in range(4):
        b=pide_json("https://publications.europa.eu/webapi/rdf/sparql?"+urllib.parse.urlencode({"query":q,"format":"application/sparql-results+json"}),"application/sparql-results+json")["results"]["bindings"]
        if len(b)>=10000: raise Fallo("resultado cortado por el límite de la consulta")
        veces.append(len(b)); R.update({r["celex"]["value"]:r for r in b}); time.sleep(1)
    R=list(R.values())
    if not R: raise Fallo("la consulta no devolvió ningún acto, algo impropio de una semana normal")
    for r in R:
        c,t=r["celex"]["value"],r["t"]["value"]
        if CLAVE.search(t): sugiere("doue",c,t,"https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:"+c,r["d"]["value"][:10])
    n=len(R); m=max(r["d"]["value"][:10] for r in R)
    print(f"  respuestas de {veces}; {n} actos desde el {d}; el más reciente, del {m}")
    return f"Títulos de {n} actos recientes, filtrados por palabras clave.",f"Titles of {n} recent acts, filtered by keywords."

def aepd(e):
    """RSS de noticias de la AEPD, con la fecha de cada nota."""
    I=ET.fromstring(pide(AE+"/noticias/feed.xml","application/rss+xml")[1].strip()).findall(".//item")
    if not I: raise Fallo("el RSS no trae ninguna nota")
    F=[parsedate_to_datetime(i.findtext("pubDate")).date() for i in I]
    for i,f in zip(I,F): sugiere("aepd",i.findtext("link"),i.findtext("title"),i.findtext("link"),f.isoformat())
    return f"Últimas {len(I)} notas publicadas.",f"Latest {len(I)} releases."

def pagina(fuente,u,patron,rx,es,en,base):
    def f(e):
        h=pide(u,"text/html")[1]; v={}
        for a,t in re.findall(r'<a\b[^>]*?href="([^"#?]+)"[^>]*>(.*?)</a>',h,re.S):
            t=re.sub(r"<[^>]+>|\s+"," ",t).strip()
            if re.search(patron,a) and len(t)>20: v.setdefault(urllib.parse.urljoin(base,a),t)
        if len(v)<3: raise Fallo(f"solo {len(v)} entradas reconocidas: puede haber cambiado la página")
        for a,t in v.items():
            if rx is None or rx.search(unescape(t)): sugiere(fuente,a,t,a,None) # el listado no da la fecha de forma fiable
        return es,en
    return f
CE="https://digital-strategy.ec.europa.eu"; AE="https://www.aepd.es"
def articulos(e):
    if e.get("ultima") and (HOY-date.fromisoformat(e["ultima"])).days<7: return None # semanal
    D=set()
    for q in ("algorithmic literacy citizenship education","AI literacy competencies framework education","digital citizenship artificial intelligence competence"):
        j=pide_json("https://api.crossref.org/works?"+urllib.parse.urlencode({"query.bibliographic":q,"filter":f"from-pub-date:{HOY-timedelta(30)},until-pub-date:{HOY},type:journal-article","rows":20,"select":"DOI,title,published,container-title"}))
        for x in j["message"]["items"]:
            t=(x.get("title") or [""])[0]
            if x["DOI"] in D or not (re.search(r"litera|citizen|competenc|ciudadan|alfabetiz",t,re.I) and re.search(r"\bAI\b|artificial|algor",t,re.I)): continue
            D.add(x["DOI"]); f="-".join(f"{n:02d}" for n in x["published"]["date-parts"][0])
            sugiere("articulos","https://doi.org/"+x["DOI"].lower(),f'{t}. {(x.get("container-title") or ["Sin revista"])[0]}',"https://doi.org/"+x["DOI"],f)
        time.sleep(1)
    return "Títulos recientes en Crossref. No es una revisión sistemática.","Recent titles in Crossref. It is not a systematic review."
FUENTES={"boe":boe,"boe-consolidada":consolidada,"doue":doue,
 "ce-noticias":pagina("ce-noticias",CE+"/en/news",r"/en/(news|library)/",KEY,"Primera página del listado.","First page of the listing.",CE),
 "ce-consultas":pagina("ce-consultas",CE+"/en/consultations",r"/en/consultations/",None,"Primera página del listado.","First page of the listing.",CE),
 "aepd":aepd,
 "articulos":articulos}

def enlaces():
    """Solo se da por caído un enlace con tres respuestas 404 o 410 en días distintos. Un bloqueo no cuenta."""
    U=set(re.findall(r'https://[^"\s<>\\`]+',"".join(open(f,encoding="utf8").read() for f in("novedades.json","datos.js")))); L=E["enlaces"]
    for u in sorted(U):
        try: c=pide(u,"*/*",t=30)[0]
        except urllib.error.HTTPError as x: c=x.code
        except Exception: c=0
        g=L.setdefault(u,{"fallos":0,"desde":None,"visto":None})
        if c in(404,410):
            if g["visto"]!=HOY.isoformat(): g["fallos"]+=1; g["desde"]=g["desde"] or HOY.isoformat()
        elif 200<=c<400: g.update(fallos=0,desde=None)
        g.update(codigo=c,visto=HOY.isoformat()); time.sleep(.5)
    for u in set(L)-U: del L[u]
    c=[g["codigo"] for g in L.values()]; print(f"enlaces: {sum(200<=x<400 for x in c)} responden, {sum(x in(404,410) for x in c)} dan 404/410, {sum(not 200<=x<400 and x not in(404,410) for x in c)} sin comprobar")
    for u,g in L.items():
        if not 200<=g["codigo"]<400: print("  ",g["codigo"],u)

def vigila():
    mal=[]
    for k in FUENTES:
        e=E["fuentes"].get(k,{}); u=e.get("ultima"); tope=14 if k=="articulos" else 4
        if not u or (HOY-date.fromisoformat(u)).days>tope: mal.append(f"{k}: última consulta correcta {u or 'nunca'}. {e.get('error') or 'sin error anotado'}")
    print("\n".join(mal) or "Todas las fuentes están al día."); sys.exit(bool(mal))

if __name__=="__main__":
    if "--vigila" in sys.argv: vigila()
    solo=sys.argv[sys.argv.index("--solo")+1].split(",") if "--solo" in sys.argv else list(FUENTES); antes=len(C)
    for k in solo:
        e=E["fuentes"].setdefault(k,{"ultima":None,"fallos":0,"error":None})
        try:
            r=FUENTES[k](e)
            if r is None: print(f"{k}: no toca hoy"); continue
            e.update(ultima=HOY.isoformat(),fallos=0,error=None,alcance=r[0],alcance_en=r[1]); print(f"{k}: leída. {r[0]}")
        except Exception as x:
            e["fallos"]=e.get("fallos",0)+1; e["error"]=f"{type(x).__name__}: {x}"[:200]; print(f"{k}: FALLO. {e['error']}")
    if "--enlaces" in sys.argv or HOY.weekday()==0: enlaces()
    E["generado"]=AHORA.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    lim=(HOY-timedelta(400)).isoformat(); E["vistos"]={k:v for k,v in E["vistos"].items() if v>lim}
    for f,x in(("estado.json",E),("candidatos.json",C)): json.dump(x,open(f,"w",encoding="utf8"),ensure_ascii=False,indent=1,sort_keys=f=="estado.json")
    print(f"candidatos nuevos: {len(C)-antes}; por revisar: {len(C)}")
    for c in C[antes:]: print("  ",c["fuente"],c["fecha"] or "sin fecha",c["titulo"][:150])
