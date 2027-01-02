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
FUERTE=re.compile(r"inteligencia artificial|artificial intelligence|\bAI\b|algor|(?:decisi[oó]n|decision|tratamiento|processing|making)\w* (?:\w+ ){0,2}automat|automated (?:decision|processing)|art[íi]c\w+ 22\b",re.I)
RUIDO=re.compile(r"jornada|memorando|convocatoria|inscripción|premio|galardon|diálogos|revista|elegido|celebra|ciberataque|brechas|radiocommunication|euroqci",re.I)
PESO={"boe-consolidada":5,"ue-normas":5,"tjue":4,"boe":3,"boe-texto":3,"doue":3,"edpb":3,"ce-consultas":3,"aepd":2,"ce-noticias":2,"articulos":1}
puntos=lambda c:max(0,PESO.get(c["fuente"],1)+(2 if FUERTE.search(c["titulo"]) else 0)-(3 if RUIDO.search(c["titulo"]) else 0))
PUESTAS={x["url"].rstrip("/").lower() for k in("novedades","plazos","normativa","articulos") for x in lee("novedades.json",{}).get(k,[]) for x in [x,*x.get("mas",[])]}
class Fallo(Exception): pass
def pide(u,acepta="*/*",metodo="GET",t=45,veces=1):
    """Devuelve código y texto. Con veces>1 reintenta los fallos de red y del servidor; un 4xx no se reintenta."""
    for i in range(veces):
        try: return una(u,acepta,metodo,t)
        except urllib.error.HTTPError as e:
            if e.code<500 or i==veces-1: raise
        except OSError:
            if i==veces-1: raise
        time.sleep(PAUSA*(i+1))
PAUSA=10
def una(u,acepta,metodo,t):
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
def sugiere(fuente,clave,titulo,url,fecha,motivo=None):
    if clave in E["vistos"]: return
    E["vistos"][clave]=HOY.isoformat()
    if url.rstrip("/").lower() in PUESTAS: return # ya está en la web
    C.append(dict(id=clave,fuente=fuente,fecha=fecha,titulo=unescape(re.sub(r"\s+"," ",titulo)).strip(),url=url,encontrado=HOY.isoformat(),estado="descartado" if motivo else "pendiente",**({"motivo":motivo} if motivo else {})))

LEY=re.compile(r"(?:Ley|Real Decreto|Decreto-ley|Decreto Legislativo)\b",re.I)
TEXTO=re.compile(r"inteligencia artificial|algor[ií]tm|(?:decisi[oó]n|decisiones|tratamiento|procesamiento)(?: \w+){0,2} automatizad|sistemas automatizados de",re.I)
def menciones(x):
    """Trozos del articulado que hablan de decisiones automatizadas. Se omiten los metadatos, que repiten títulos de otras normas."""
    t=x[x.index("<texto"):] if "<texto" in x else x
    t=re.sub(r"\s+"," ",unescape(re.sub(r"<[^>]+>"," ",t)))
    return [t[max(0,m.start()-60):m.end()+60].strip() for m in TEXTO.finditer(t)]
def boe(e):
    """Sumario del BOE, desde la última edición leída (como mucho diez días atrás)."""
    d=max(date.fromisoformat(e.get("edicion") or (HOY-timedelta(4)).isoformat())+timedelta(1),HOY-timedelta(10)); n=textos=0
    while d<=HOY:
        try: j=pide_json(f"https://www.boe.es/datosabiertos/api/boe/sumario/{d:%Y%m%d}")
        except urllib.error.HTTPError as x:
            if x.code!=404: raise
            d+=timedelta(1); continue # sin edición ese día, o todavía no publicada
        antes=n
        for di in lista(j["data"]["sumario"]["diario"]):
            for s in lista(di.get("seccion")):
                if s["codigo"][0] not in "13T": continue # disposiciones generales, otras disposiciones y Tribunal Constitucional
                for dp in lista(s.get("departamento")):
                    ep=[i for x in lista(dp.get("epigrafe")) for i in lista(x.get("item"))]+lista(dp.get("item"))
                    for it in ep:
                        n+=1
                        if CLAVE.search(it["titulo"]): sugiere("boe",it["identificador"],it["titulo"],it["url_html"],d.isoformat())
                        elif s["codigo"][0]=="1" and LEY.match(it["titulo"]): # leyes y reales decretos: se lee el texto entero; una sola mención suele ser de pasada
                            m=menciones(pide(it["url_xml"],"application/xml",veces=3)[1]); textos+=1; time.sleep(.3)
                            if len(m)>1: sugiere("boe-texto",it["identificador"],f'{it["titulo"]} [en el texto, {len(m)} menciones: {m[0]}]',it["url_html"],d.isoformat())
        if n==antes: raise Fallo(f"el sumario del {d} no trae ningún título reconocible: puede haber cambiado el formato") # la edición más corta de los 90 días anteriores al 25-12-2026 traía 12
        e["edicion"]=d.isoformat(); d+=timedelta(1)
    if not e.get("edicion"): raise Fallo("ninguna edición disponible")
    f=date.fromisoformat(e["edicion"]); print(f"  {n} títulos y {textos} textos completos")
    if n==0 and (HOY-f).days>3: raise Fallo(f"la última edición leída es del {f}")
    M="enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
    return f"Títulos hasta la edición del {f.day} de {M[f.month-1]}, y texto completo de leyes y reales decretos, filtrados por palabras clave.",f"Titles up to the issue of {f.day} {f:%B}, and full text of acts and royal decrees, filtered by keywords."

CAMBIA=re.compile(r"MODIFICA|DEROGA|AÑADE|SUPRIME|SUSTITUYE|SIN EFECTO|INCONSTITUCIONAL|NULIDAD",re.I)
def afecta(txt,preceptos):
    """¿Toca el cambio alguno de los artículos que explica la ficha? Si el BOE no concreta cuáles cambian, se supone que sí."""
    t=re.split(r",? por (?:la |el )?(?:Ley|Real|Acuerdo|Resoluci|Sentencia)",txt)[0]; n=set(re.findall(r"(?<![\d.])\d+",t))
    return not preceptos or "determinados" in t or not n or bool(n&set(preceptos))
def anota(x,i,rel,txt,f):
    p=x.get("preceptos"); sugiere("boe-consolidada",f'{x["id"]}<{i}',f'{x["titulo"]}: {rel.lower()} {txt}',f"https://www.boe.es/buscar/doc.php?id={i}",f,None if afecta(txt,p) else f"No toca los artículos que explica la ficha ({', '.join(p)}).")
def consolidada(e):
    """Normas posteriores que afectan a las normas españolas ya citadas en la web."""
    N=lee("novedades.json",{})["normativa"]; n=0; no=0; L=[]
    for x in N:
        m=re.search(r"BOE-A-\d{4}-\d+",x["url"])
        if not m: continue
        try: j=pide_json(f"https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{m[0]}/analisis")
        except urllib.error.HTTPError as h:
            if h.code==404: no+=1; continue # el BOE no consolida esta norma
            raise
        ps=[p for r in lista(j["data"]) for b in lista((r.get("referencias") or {}).get("posteriores")) for p in lista(b.get("posterior"))]
        L.append((x,m,ps)); time.sleep(.3)
    if L and not any(ps for _,_,ps in L): raise Fallo("ninguna norma trae referencias posteriores, y se sabe que las hay: puede haber cambiado el formato")
    for x,m,ps in L:
        act={f'{p["id_norma"]}|{p["relacion"]["texto"]}|{p["texto"]}' for p in ps if CAMBIA.search(p["relacion"]["texto"])}
        g=E["normas"].get(x["id"])
        if g is None or g.get("boe")!=m[0]: g=E["normas"][x["id"]]={"boe":m[0],"vistas":sorted(act),"cambio":None}
        if not g.get("inicial"): # la primera lectura tomó como conocido lo que ya había: lo reciente se ofrece para revisar, sin avisar en la web
            for a in sorted(act):
                i,rel,txt=a.split("|",2)
                if int(i.split("-")[2])>=(HOY-timedelta(365)).year and i not in x.get("cambios_vistos",[]): anota(x,i,rel,txt,None)
            g["inicial"]=HOY.isoformat()
        for a in sorted(act-set(g["vistas"])):
            i,rel,txt=a.split("|",2)
            if afecta(txt,x.get("preceptos")): g["cambio"]={"fecha":HOY.isoformat(),"por":i}
            anota(x,i,rel,txt,HOY.isoformat())
        g["vistas"]=sorted(act|set(g["vistas"])); n+=1
    if not n: raise Fallo("ninguna norma leída")
    q=f" {no} no tiene texto consolidado." if no==1 else f" {no} no tienen texto consolidado." if no else ""
    qe=f" {no} has no consolidated text." if no==1 else f" {no} have no consolidated text." if no else ""
    return f"Cambios en {n} normas citadas en Marco.{q}",f"Changes to {n} rules cited in Framework.{qe}"

def cellar(q):
    """SPARQL público de la Oficina de Publicaciones. Reparte las consultas entre copias que no siempre están al día: se pregunta cuatro veces y se une."""
    R={}; veces=[]
    for _ in range(4):
        b=pide_json("https://publications.europa.eu/webapi/rdf/sparql?"+urllib.parse.urlencode({"query":"PREFIX cdm: <http://publications.europa.eu/ontology/cdm#> PREFIX xsd: <http://www.w3.org/2001/XMLSchema#> "+q,"format":"application/sparql-results+json"}),"application/sparql-results+json")["results"]["bindings"]
        if len(b)>=10000: raise Fallo("resultado cortado por el límite de la consulta")
        veces.append(len(b))
        for r in b: r={k:v["value"] for k,v in r.items()}; R[tuple(sorted(r.items()))]=r
        time.sleep(1)
    print(f"  Cellar: respuestas de {veces} filas"); return list(R.values())
citadas_ue=lambda:{x["celex"]:x for x in lee("novedades.json",{})["normativa"] if x.get("celex")}
val=lambda cs:" ".join(f'"{c}"^^xsd:string' for c in cs)
EURLEX="https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:"
REL={"amends":("modificada por","MODIFICA"),"corrects":("corregida por","CORRIGE"),"repeals":("derogada por","DEROGA"),"implicitly_repeals":("derogada tácitamente por","DEROGA"),"proposes_to_amend":("propuesta de modificación",None)}
def ue_normas(e):
    """Modificaciones, correcciones, derogaciones y propuestas sobre las normas de la UE citadas, y transposición en España de las directivas."""
    U=citadas_ue(); P=" ".join(f"cdm:resource_legal_{k}_resource_legal" for k in REL)+" cdm:act_consolidated_consolidates_resource_legal"; IDI="<http://publications.europa.eu/resource/authority/language/%s>"
    F=cellar(f"""SELECT DISTINCT ?base ?p ?c ?d ?t ?en WHERE {{ VALUES ?base {{ {val(U)} }} ?b cdm:resource_legal_id_celex ?base . VALUES ?p {{ {P} }} ?w ?p ?b ; cdm:resource_legal_id_celex ?c . OPTIONAL {{ ?w cdm:work_date_document ?d }} OPTIONAL {{ ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language {IDI%"SPA"} ; cdm:expression_title ?t }} OPTIONAL {{ ?f cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language {IDI%"ENG"} ; cdm:expression_title ?en }} }} LIMIT 10000""")
    # una corrección que no existe en español ni en inglés solo afecta a otras lenguas
    F=[f for f in F if "corrects" not in f["p"] or f.get("t") or f.get("en")]
    # el texto consolidado de otra norma que cambió la nuestra no interesa aquí
    F=[f for f in F if "consolidates" not in f["p"] or f["c"].startswith("0"+f["base"][1:]+"-")]
    for b in (b for b in U if b[5]=="L"):
        # se pide por la relación con la directiva: filtrar todos los CELEX por su comienzo tardaba 95 s y agotaba el plazo
        F+=[{"base":b,"p":"transposed","c":r["c"],"d":r.get("d","")} for r in cellar(f"""SELECT DISTINCT ?c ?d WHERE {{ ?b cdm:resource_legal_id_celex "{b}"^^xsd:string . ?w cdm:measure_national_implementing_implements_resource_legal ?b ; cdm:resource_legal_id_celex ?c . FILTER(STRSTARTS(STR(?c),"7{b[1:]}ESP")) OPTIONAL {{ ?w cdm:work_date_document ?d }} }} LIMIT 1000""")]
    if not F: raise Fallo("ninguna relación leída, y se sabe que las hay")
    for b,x in U.items():
        fs=[f for f in F if f["base"]==b]; act={}; T={f["c"]:f.get("t") or f.get("en") or "" for f in fs}
        for f in fs: act[f'{f["c"]}|{"consolidated" if "consolidates" in f["p"] else f["p"].split("resource_legal_",1)[-1].removesuffix("_resource_legal")}']=f.get("d","")[:10]
        g=E["normas"].get(x["id"]); nueva=g is None or g.get("celex")!=b
        if nueva: g=E["normas"][x["id"]]={"celex":b,"vistas":[],"cambio":None}
        for a in sorted(set(act)-set(g["vistas"])):
            c,p=a.split("|"); d=act[a]
            if nueva and (d<(HOY-timedelta(365)).isoformat() or c in x.get("cambios_vistos",[])): continue
            if p in("amends","corrects","repeals","implicitly_repeals") and not nueva: g["cambio"]={"fecha":HOY.isoformat(),"por":c}
            t={"consolidated":"nuevo texto consolidado","transposed":"medida española de transposición"}.get(p) or REL[p][0]
            # un consolidado que ya es el enlazado no hace falta revisarlo
            if c in x["url"]: continue
            sugiere("ue-normas",f'{x["id"]}<{c}',f'{x["titulo"]}: {t} {c}. {T.get(c,"")}'[:500],EURLEX+urllib.parse.quote(c),d or None)
        g["vistas"]=sorted(set(act)|set(g["vistas"]))
    n=len(U); return f"Modificaciones, correcciones y propuestas sobre {n} normas citadas en Marco.",f"Amendments, corrections and proposals affecting {n} acts cited in Framework."

def tjue(e):
    """Sentencias que interpretan las normas de la UE citadas. Se repasa un año: los metadatos llegan con retraso."""
    U=citadas_ue()
    F=cellar(f"""SELECT DISTINCT ?base ?c ?d ?t WHERE {{ VALUES ?base {{ {val(U)} }} ?b cdm:resource_legal_id_celex ?base . ?w cdm:case-law_interpretes_resource_legal ?b ; cdm:resource_legal_id_celex ?c ; cdm:work_date_document ?d . FILTER(?d >= "{HOY-timedelta(365)}"^^xsd:date) OPTIONAL {{ ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language <http://publications.europa.eu/resource/authority/language/SPA> ; cdm:expression_title ?t }} }} LIMIT 10000""")
    if not F: raise Fallo("ninguna sentencia en un año, algo impropio del RGPD")
    V={}
    for f in F:
        c=f["c"].split("_")[0]
        if c not in V or f.get("t"): V[c]=f
    for c,f in V.items(): sugiere("tjue",c,re.sub(r"#+"," ",f.get("t") or f"Sentencia {c}, sobre {U[f['base']]['titulo']}")[:600],EURLEX+c,f["d"][:10])
    return f"{len(V)} sentencias del último año sobre las normas de la UE citadas.",f"{len(V)} judgments from the past year on the EU acts cited."

QUIETO=60 # días. En otoño de 2026 la AEPD no pasó más de 10 días sin publicar; el CEPD llegó a 19
def al_dia(F):
    """Un canal que responde pero lleva semanas sin entradas nuevas puede estar abandonado o haber cambiado de dirección."""
    if F and (HOY-max(F)).days>QUIETO: raise Fallo(f"la entrada más reciente es del {max(F)}: el canal puede haber cambiado de dirección")
def rss(fuente,u,rx,es,en):
    def f(e):
        I=ET.fromstring(pide(u,"application/rss+xml",veces=3)[1].strip()).findall(".//item")
        if not I: raise Fallo("el RSS no trae ninguna entrada")
        al_dia([parsedate_to_datetime(x).date() for i in I if (x:=i.findtext("pubDate"))])
        for i in I:
            t,a=i.findtext("title") or "",(i.findtext("link") or "").strip(); d=i.findtext("pubDate")
            if a and rx.search(unescape(t)): sugiere(fuente,a,t,a,parsedate_to_datetime(d).date().isoformat() if d else None)
        return es.format(len(I)),en.format(len(I))
    return f

def doue(e,dias=60):
    """Actos nuevos de la UE en Cellar (SPARQL público de la Oficina de Publicaciones)."""
    # la fecha del acto puede ser semanas anterior a su publicación: se repasan 60 días y "vistos" evita repetir
    d=HOY-timedelta(dias)
    q=f'''SELECT DISTINCT ?celex ?d ?t WHERE {{ ?w cdm:resource_legal_id_celex ?celex ; cdm:work_date_document ?d . FILTER(?d >= "{d}"^^<http://www.w3.org/2001/XMLSchema#date>) FILTER(STRSTARTS(STR(?celex),"3")) ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language <http://publications.europa.eu/resource/authority/language/SPA> ; cdm:expression_title ?t . }} LIMIT 10000'''
    R={r["celex"]:r for r in cellar(q)}; R=list(R.values())
    if not R: raise Fallo("la consulta no devolvió ningún acto, algo impropio de una semana normal")
    for r in R:
        c,t=r["celex"],r["t"]
        if CLAVE.search(t): sugiere("doue",c,t,EURLEX+c,r["d"][:10])
    n=len(R); m=max(r["d"][:10] for r in R)
    print(f"  {n} actos desde el {d}; el más reciente, del {m}")
    return f"Títulos de {n} actos recientes, filtrados por palabras clave.",f"Titles of {n} recent acts, filtered by keywords."

def aepd(e):
    """RSS de noticias de la AEPD, con la fecha de cada nota."""
    I=ET.fromstring(pide(AE+"/noticias/feed.xml","application/rss+xml",veces=3)[1].strip()).findall(".//item")
    if not I: raise Fallo("el RSS no trae ninguna nota")
    F=[parsedate_to_datetime(i.findtext("pubDate")).date() for i in I]; al_dia(F)
    for i,f in zip(I,F): sugiere("aepd",i.findtext("link"),i.findtext("title"),i.findtext("link"),f.isoformat())
    return f"Últimas {len(I)} notas publicadas.",f"Latest {len(I)} releases."

def pagina(fuente,u,patron,rx,es,en,base):
    def f(e):
        h=pide(u,"text/html",veces=3)[1]; v={}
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
    D=set(); n=0
    for q in ("algorithmic literacy citizenship education","AI literacy competencies framework education","digital citizenship artificial intelligence competence"):
        j=pide_json("https://api.crossref.org/works?"+urllib.parse.urlencode({"query.bibliographic":q,"filter":f"from-pub-date:{HOY-timedelta(30)},until-pub-date:{HOY},type:journal-article","rows":20,"select":"DOI,title,published,container-title"}))
        n+=len(j["message"]["items"])
        for x in j["message"]["items"]:
            t=(x.get("title") or [""])[0]
            if x["DOI"] in D or not (re.search(r"litera|citizen|competenc|ciudadan|alfabetiz",t,re.I) and re.search(r"\bAI\b|artificial|algor",t,re.I)): continue
            D.add(x["DOI"]); f="-".join(f"{n:02d}" for n in x["published"]["date-parts"][0])
            sugiere("articulos","https://doi.org/"+x["DOI"].lower(),f'{t}. {(x.get("container-title") or ["Sin revista"])[0]}',"https://doi.org/"+x["DOI"],f)
        time.sleep(1)
    if not n: raise Fallo("ningún resultado en tres búsquedas")
    return "Títulos recientes en Crossref. No es una revisión sistemática.","Recent titles in Crossref. It is not a systematic review."
FUENTES={"boe":boe,"boe-consolidada":consolidada,"doue":doue,
 "ue-normas":ue_normas,"tjue":tjue,
 "edpb":rss("edpb","https://www.edpb.europa.eu/feed/news_en",re.compile(r"artificial|\bAI\b|algorithm|automated|profiling|recruit|enforcement|guideline|right of|children|scraping|omnibus|DSA|digital",re.I),"Últimas {} noticias publicadas.","Latest {} news items."),
 "ce-noticias":rss("ce-noticias",CE+"/en/rss.xml",KEY,"Últimas {} entradas de su canal RSS.","Latest {} items in its RSS feed."),
 "ce-consultas":pagina("ce-consultas",CE+"/en/consultations",r"/en/consultations/",None,"Primera página del listado.","First page of the listing.",CE),
 "aepd":aepd,
 "articulos":articulos}

celex_de=lambda u:(m:=re.search(r"CELEX:([0-9A-Z()-]+)",urllib.parse.unquote(u))) and m[1] or ((m:=re.search(r"/eli/(reg|dir|dec)/(\d{4})/(\d+)/oj",u)) and f"3{m[2]}{dict(reg='R',dir='L',dec='D')[m[1]]}{int(m[3]):04d}") or None
def existe(u):
    """Código y vía. EUR-Lex contesta 202 vacío a los programas y muchas revistas los bloquean: se pregunta al registro que hay detrás."""
    c=x=None; base,_,ancla=u.partition("#")
    if "://eur-lex.europa.eu/" in u and (c:=celex_de(u)):
        F=cellar(f'SELECT DISTINCT ?c WHERE {{ VALUES ?c {{ {val([c])} }} ?w cdm:resource_legal_id_celex ?c }}')
        return (200,"Cellar") if F else (0,"Cellar no lo encuentra")
    try: c,x=pide(base,t=30,veces=2)
    except urllib.error.HTTPError as h: c=h.code
    except Exception: c=0
    if c==202 or (c==200 and not (x or "").strip()): c,x=0,None # respuesta vacía: no prueba nada
    if x and ancla and not re.search(rf"""(?:id|name)=["']{re.escape(ancla)}["']""",x): return c,"falta el apartado #"+ancla
    if not (c and 200<=c<400) and "://doi.org/" in u:
        try: return pide("https://api.crossref.org/works/"+urllib.parse.quote(u.split("doi.org/")[1],safe="/"),veces=2)[0],"Crossref"
        except Exception: pass # hay DOI que registra otra agencia
    return c,"web"
FICHEROS="novedades.json","datos.js","datos.en.js","datos_web.py","herramientas.js"
def enlaces():
    """Solo se da por caído un enlace con tres respuestas 404 o 410 en días distintos. Un bloqueo o una respuesta vacía no cuentan."""
    global PAUSA; PAUSA=2
    T="".join(open(f,encoding="utf8").read() for f in FICHEROS); C_="".join(open(f,encoding="utf8").read() for f in("citas.js","herramientas.js"))
    U={u.rstrip(".,;)'") if u.count("(")<u.count(")") else u.rstrip(".,;'") for u in re.findall(r'https://[^"\s<>\\`]+',T)}
    U|={f"https://www.boe.es/buscar/act.php?id={a}#{b}" for a,b in re.findall(r'BOE\("([^"]+)","([^"]+)"\)',C_)}|{EURLEX+c for c in re.findall(r'EU\("([^"]+)"',C_)}
    L=E["enlaces"]
    for u in sorted(U):
        c,via=existe(u); g=L.setdefault(u,{"fallos":0,"desde":None,"visto":None})
        if c in(404,410):
            if g["visto"]!=HOY.isoformat(): g["fallos"]+=1; g["desde"]=g["desde"] or HOY.isoformat()
        elif 200<=c<400: g.update(fallos=0,desde=None)
        g.update(codigo=c,via=via,visto=HOY.isoformat()); time.sleep(.5)
    for u in set(L)-U: del L[u]
    c=[g["codigo"] for g in L.values()]; print(f"enlaces: {sum(200<=x<400 for x in c)} comprobados, {sum(x in(404,410) for x in c)} dan 404/410, {sum(not 200<=x<400 and x not in(404,410) for x in c)} sin comprobar")
    for u,g in L.items():
        if not 200<=g["codigo"]<400 or g["via"].startswith("falta"): print("  ",g["codigo"],g["via"],u)

def cola():
    """cola.md: lo pendiente, lo más importante primero. Lo descartado y lo usado sigue en candidatos.json con su motivo."""
    P=sorted((c for c in C if c["estado"]=="pendiente"),key=lambda c:c["fecha"] or c["encontrado"],reverse=True); P.sort(key=puntos,reverse=True); l=lambda s:re.sub(r"([\[\]|<>])",r"\\\1",s)
    t=f"# Títulos por revisar: {len(P)}\n\nLo genera recoger.py. Para sacar uno de la cola, cambiar su «estado» en candidatos.json a «usado» o «descartado», con su «motivo».\n\n| Puntos | Fuente | Fecha | Título |\n|---|---|---|---|\n"
    open("cola.md","w",encoding="utf8").write(t+"".join(f'| {puntos(c)} | {c["fuente"]} | {c["fecha"] or "sin fecha"} | [{l(c["titulo"][:300])}]({c["url"]}) |\n' for c in P)); return len(P)

def vigila():
    mal=[]
    for k in FUENTES:
        e=E["fuentes"].get(k,{}); u=e.get("ultima"); tope=14 if k=="articulos" else 4
        if not u or e.get("fallos") or (HOY-date.fromisoformat(u)).days>tope: mal.append(f"{k}: última consulta correcta {u or 'nunca'}. {e.get('error') or 'sin error anotado'}")
    mal+=[f"enlace caído desde {g['desde']}: {u}" for u,g in E["enlaces"].items() if g["fallos"]>=3]+[f"enlace a un apartado que ya no existe: {u}" for u,g in E["enlaces"].items() if g.get("via","").startswith("falta")]
    print("\n".join(mal) or "Todas las fuentes están al día."); sys.exit(bool(mal))

def consulta(k,otra=False):
    """Lee una fuente y anota el resultado. Devuelve False si falla. La segunda vuelta del día (otra) no suma otro fallo."""
    e=E["fuentes"].setdefault(k,{"ultima":None,"fallos":0,"error":None})
    try:
        r=FUENTES[k](e)
        if r is None: print(f"{k}: no toca hoy"); return True
        e.update(ultima=HOY.isoformat(),fallos=0,error=None,alcance=r[0],alcance_en=r[1]); print(f"{k}: leída. {r[0]}"); return True
    except Exception as x:
        e["fallos"]=e.get("fallos",0)+(not otra); e["error"]=f"{type(x).__name__}: {x}"[:200]; print(f"{k}: FALLO. {e['error']}"); return False
def repite(mal):
    """Segunda vuelta, al final: un corte de unos minutos en un servidor no debe contar como fuente sin leer."""
    if not mal: return
    print("segunda vuelta:",", ".join(mal)); time.sleep(60)
    for k in mal: consulta(k,True)

if __name__=="__main__":
    if "--vigila" in sys.argv: vigila()
    solo=sys.argv[sys.argv.index("--solo")+1].split(",") if "--solo" in sys.argv else list(FUENTES); antes=len(C)
    mal=[k for k in solo if not consulta(k)]
    if "--enlaces" in sys.argv or HOY.weekday()==0: enlaces()
    repite(mal)
    E["generado"]=AHORA.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    lim=(HOY-timedelta(400)).isoformat(); E["vistos"]={k:v for k,v in E["vistos"].items() if v>lim}
    for f,x in(("estado.json",E),("candidatos.json",C)): json.dump(x,open(f,"w",encoding="utf8"),ensure_ascii=False,indent=1,sort_keys=f=="estado.json")
    print(f"candidatos nuevos: {len(C)-antes}; por revisar: {cola()}")
    for c in C[antes:]: print("  ",c["fuente"],c["fecha"] or "sin fecha",c["titulo"][:150])
