"""Comprueba novedades.json antes de publicar. Uso: python3 validar.py"""
import json,re,sys
from datetime import date
C={"reconocer","juzgar","cuidar","reclamar","deliberar","transformar"}
j=json.load(open("novedades.json",encoding="utf8")); e=[]
def mira(k,campos,en):
    vistos=set()
    for x in j[k]:
        n=f"{k}: {x.get('id') or x.get('titulo','?')[:40]}"
        for c in campos:
            if not x.get(c): e.append(f"{n} sin {c}")
        for c in en:
            if not x.get("en",{}).get(c): e.append(f"{n} sin inglés en {c}")
        if not re.match(r"https://",x.get("url","")): e.append(f"{n} sin enlace https")
        m,me=x.get("mas",[]),x.get("en",{}).get("mas",[])
        if [y.get("url") for y in m]!=[y.get("url") for y in me] or not all(y.get("t") and re.match(r"https://",y.get("url","")) for y in m+me): e.append(f"{n} enlaces adicionales incompletos o distintos en los dos idiomas")
        if x.get("desde"):
            try: date.fromisoformat(x["desde"])
            except Exception: e.append(f"{n} desde no válida")
        if x.get("celex") and not re.fullmatch(r"3\d{4}[A-Z]\d{4}",x["celex"]): e.append(f"{n} celex no válido")
        if "fecha" in campos:
            try: date.fromisoformat(x["fecha"])
            except Exception: e.append(f"{n} fecha no válida")
        if "competencias" in campos and not set(x["competencias"])<=C: e.append(f"{n} competencia desconocida")
        if not isinstance(x.get("revisado"),bool): e.append(f"{n} sin revisado")
        i=x.get("id") or x["titulo"]
        if i in vistos: e.append(f"{n} repetida")
        vistos.add(i)
mira("novedades",["id","fecha","titulo","enganche","resumen","fuente","competencias"],["titulo","enganche","resumen","fuente"])
mira("plazos",["fecha","tipo","titulo","detalle","competencias"],["titulo","detalle"])
mira("normativa",["id","ambito","titulo","detalle","estado"],["titulo","detalle"])
mira("articulos",["id","fecha","autores","titulo","revista","hallazgo","limite","competencias"],["hallazgo","limite","autores"])
e+=[f"articulos: {x['id']} sin DOI" for x in j["articulos"] if "https://doi.org/10." not in x["url"]]
e+=[f"normativa: {x['id']} estado o ámbito no válido" for x in j["normativa"] if x["estado"] not in {"vigente","ratificado","tramite","decaido","derogado"} or x["ambito"] not in {"UE","ES","CCAA","JUR"}]
F={"boe","doue","ce-noticias","ce-consultas","aepd","articulos"}
if {x.get("id") for x in j.get("fuentes",[])}!=F: e.append(f"fuentes: deben estar exactamente {sorted(F)}")
for x in j.get("fuentes",[]):
    n=f"fuentes: {x.get('id','?')}"
    if x.get("tipo") not in {"normativa","articulos"}: e.append(f"{n} tipo no válido")
    if "ultima" not in x: e.append(f"{n} sin ultima (fecha de la última consulta correcta, o null si nunca)")
    elif x["ultima"] is not None:
        try:
            if date.fromisoformat(x["ultima"])>date.today(): e.append(f"{n} ultima en el futuro")
        except Exception: e.append(f"{n} ultima no válida")
    for c in ("nombre","alcance"):
        if not x.get(c) or not x.get("en",{}).get(c): e.append(f"{n} sin {c} en los dos idiomas")
# El test no puede acertarse por la longitud de las respuestas
for f in ("datos.js","datos.en.js"):
    s=open(f,encoding="utf8").read(); s=s[s.index("const QUIZ"):s.index("const CASOS")]
    P=[[(json.loads(t),int(p)) for t,p in re.findall(r'(?m)^  \[("(?:[^"\\]|\\.)*"),([012]),',b)] for b in s.split("{c:")[1:]]
    if len(P)!=12 or any(len(q)!=3 or sorted(p for _,p in q)[-1]!=2 or [p for _,p in q].count(2)!=1 for q in P): e.append(f"{f}: test mal formado"); continue
    for nom,el in (("larga",max),("corta",min)):
        k=sum(el(q,key=lambda o:len(o[0]))[1]==2 for q in P)
        if not 3<=k<=5: e.append(f"{f}: la respuesta más {nom} es la correcta en {k} de 12 preguntas (debe estar entre 3 y 5, como al azar)")
# Herramientas: cada ficha de normativa lleva su fuerza y competencias, y el modo sala tampoco se acierta por la longitud
h=open("herramientas.js",encoding="utf8").read(); Z=dict(re.findall(r'"([\w-]+)":\[("(?:ley|est|sen|ori)"[^\]]*)\]',h[h.index("const FUERZA"):h.index("const SALA")]))
for x in j["normativa"]:
    if x["id"] not in Z: e.append(f"normativa: {x['id']} falta en FUERZA, en herramientas.js (fuerza jurídica y competencias para el buscador)")
    elif not set(re.findall(r'"(\w+)"',Z[x["id"]])[1:])<=C: e.append(f"FUERZA: {x['id']} competencia desconocida")
s=h[h.index("const SALA"):h.index("/* Textos de interfaz")]
for f,t in zip(("es","en"),s.split("\nen:[")):
    P=[[(json.loads(a),int(p)) for a,p in re.findall(r'(?m)^  \[("(?:[^"\\]|\\.)*"),([012]),',b)] for b in t.split("{c:")[1:]]
    if len(P)!=12 or any(len(q)!=3 or [p for _,p in q].count(2)!=1 for q in P): e.append(f"modo sala ({f}): mal formado"); continue
    for nom,el in (("larga",max),("corta",min)):
        k=sum(el(q,key=lambda o:len(o[0]))[1]==2 for q in P)
        if not 3<=k<=5: e.append(f"modo sala ({f}): la respuesta más {nom} es la correcta en {k} de 12 (debe estar entre 3 y 5)")
for x in json.load(open("cambios.json",encoding="utf8")):
    if not all(x.get(c) and (c=="fecha" or x.get("en",{}).get(c)) for c in ("fecha","titulo","motivo")) or not isinstance(x.get("aprobado"),bool): e.append(f"cambios: {x.get('titulo','?')[:40]} incompleto")
if date.fromisoformat(j["actualizado"])>date.today(): e.append("actualizado en el futuro")
print("\n".join(e) or "Correcto: "+", ".join(f"{len(j[k])} {k}" for k in("novedades","plazos","normativa","articulos","fuentes"))); sys.exit(bool(e))
