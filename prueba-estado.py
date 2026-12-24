"""Comprueba, con datos inventados, que los avisos automáticos aparecen y que no tocan los textos aprobados."""
import copy,json
from datos_web import une
n=json.load(open("novedades.json",encoding="utf8")); o=copy.deepcopy(n); u=n["novedades"][0]["url"]
F=lambda **k:dict(dict(ultima="2099-01-01",fallos=0,alcance="A",alcance_en="B"),**k)
e=dict(generado="2099-01-01T00:00:00Z",fuentes={"boe":F(),"aepd":F(ultima=None,fallos=2),"boe-consolidada":F()},
 enlaces={u:{"fallos":3},n["novedades"][1]["url"]:{"fallos":2}},normas={"lopdgdd":{"cambio":{"fecha":"2099-01-01","por":"BOE-A-2099-1"}},"et":{"cambio":None}})
r=une(n,[],e); f={x["id"]:x for x in r["fuentes"]}; m={x["id"]:x for x in r["normativa"]}; viejo={x["id"]:x for x in o["fuentes"]}
assert f["boe"]["ultima"]=="2099-01-01" and f["boe"]["en"]["alcance"]=="B" and not f["boe"]["fallo"]
assert f["aepd"]["ultima"]==viejo["aepd"]["ultima"] and f["aepd"]["fallo"] and f["aepd"]["alcance"]==viejo["aepd"]["alcance"]
assert f["doue"]["ultima"] is None and len(f)==10
assert r["novedades"][0]["roto"] and "roto" not in r["novedades"][1]
assert m["lopdgdd"]["cambio"]=="2099-01-01" and "cambio" not in m["et"]
for x in n["normativa"]:
    if x["id"]=="lopdgdd": x["cambios_vistos"]=["BOE-A-2099-1"]
assert not any("cambio" in x for x in une(n,[],e)["normativa"])
for k in("novedades","plazos","normativa","articulos"):
    for a,b in zip(o[k],r[k]): assert all(b[c]==v for c,v in a.items())
assert "generado" not in une(o,[],None)
print("Correcto: avisos de fuente, enlace caído y norma cambiada; textos intactos")
