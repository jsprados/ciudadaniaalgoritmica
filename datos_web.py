"""Une los textos aprobados (novedades.json, cambios.json) con el estado que deja recoger.py (estado.json, si existe).
 El estado solo aporta fechas, avisos y alcance. Nunca cambia un texto aprobado."""
import json,os
lee=lambda f,d:json.load(open(f,encoding="utf8")) if os.path.exists(f) else d
def auto(i,nombre,url,en): return dict(id=i,tipo="normativa",nombre=nombre,url=url,ultima=None,alcance="Todavía no se ha consultado.",en=dict(nombre=en,alcance="Not checked yet."))
# fuentes que solo lee el programa: no están en novedades.json
AUTO=[auto("boe-consolidada","Cambios en las normas españolas citadas","https://www.boe.es/legislacion/","Changes to the Spanish laws cited"),
 auto("ue-normas","Cambios en las normas de la UE citadas","https://op.europa.eu/en/web/cellar","Changes to the EU acts cited"),
 auto("tjue","Sentencias del Tribunal de Justicia de la UE","https://curia.europa.eu/","Judgments of the Court of Justice of the EU"),
 auto("edpb","Comité Europeo de Protección de Datos","https://www.edpb.europa.eu/news/news_en","European Data Protection Board")]
def une(n,cambios,e):
    n={**n,"cambios":cambios}
    if not e: return n
    n["generado"]=e["generado"]; fs=[]
    for f in n["fuentes"]+AUTO:
        s=e["fuentes"].get(f["id"]); f={**f,"en":{**f["en"]}}
        if s:
            if s.get("ultima") and s["ultima"]>=(f["ultima"] or ""): f["ultima"]=s["ultima"]; f["alcance"]=s["alcance"]; f["en"]["alcance"]=s["alcance_en"]
            f["fallo"]=s.get("fallos",0)>0
        fs.append(f)
    n["fuentes"]=fs
    # tres respuestas 404 o 410 en días distintos
    caido=lambda x:{**x,"roto":True} if e["enlaces"].get(x["url"],{}).get("fallos",0)>=3 else x
    for k in ("novedades","plazos","normativa","articulos"): n[k]=[caido(x) for x in n[k]]
    def cambia(x):
        c=e["normas"].get(x["id"],{}).get("cambio")
        return {**x,"cambio":c["fecha"]} if c and c["por"] not in x.get("cambios_vistos",[]) else x
    n["normativa"]=[cambia(x) for x in n["normativa"]]
    return n
datos=lambda:une(lee("novedades.json",{}),lee("cambios.json",[]),lee("estado.json",None))
