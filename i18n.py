import re
def ingles(a,pares):
    P=[l.rstrip("\n").split(" => ",1) for l in pares.splitlines() if " => " in l]
    a=a.replace('"es-ES"','"en-GB"')
    P=[p for p in P if p[0]!='"es-ES"']
    falta=[]
    for es,en in sorted(P,key=lambda p:-len(p[0])):
        if es not in a: falta.append(es)
        a=a.replace(es,en)
    if falta: raise SystemExit("Traducciones que ya no casan:\n"+"\n".join(falta))
    a=re.sub(r'(?<=[}\d]) %(?=[<`"., ])','%',a).replace('+" %"','+"%"')
    return a
def restos(a):
    # frases con signos o palabras inequívocamente españolas fuera de comentarios e identificadores
    a=re.sub(r"/\*.*?\*/","",a)
    return [m.group(0) for m in re.finditer(r".{25}(?:[áéíóúñ¿¡«»]|\b(?:de la|que|los|las|una|para|del|más)\b).{25}",a)]
