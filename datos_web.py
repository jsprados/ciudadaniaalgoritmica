"""Une los textos aprobados (novedades.json, cambios.json) con el estado que deja recoger.py (estado.json, si existe).
 El estado solo aporta fechas, avisos y alcance. Nunca cambia un texto aprobado."""
import json,os
lee=lambda f,d:json.load(open(f,encoding="utf8")) if os.path.exists(f) else d
CONS=dict(id="boe-consolidada",tipo="normativa",nombre="Cambios en las normas españolas citadas",url="https://www.boe.es/legislacion/legislacion.php",ultima=None,alcance="Todavía no se ha consultado.",en=dict(nombre="Changes to the Spanish laws cited",alcance="Not checked yet."))
def une(n,cambios,e):
    n={**n,"cambios":cambios}
    if not e: return n
    n["generado"]=e["generado"]; fs=[]
    for f in n["fuentes"]+[CONS]:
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
