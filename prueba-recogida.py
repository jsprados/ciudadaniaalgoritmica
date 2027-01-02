"""Fuentes que responden, pero sin contenido: deben contar como fallo, no como lectura. Sin red. Uso: python3 prueba-recogida.py [id]"""
import json,os,sys,tempfile
from datetime import date,timedelta
AQUI=os.path.dirname(os.path.abspath(__file__)); N=json.load(open("novedades.json",encoding="utf8"))
D=tempfile.mkdtemp(); os.chdir(D); json.dump(N,open("novedades.json","w",encoding="utf8")) # copia: la prueba no toca estado.json ni candidatos.json
sys.path.insert(0,AQUI); import recoger as r
r.time.sleep=lambda s:None; HOY=r.HOY; ayer=(HOY-timedelta(1)).isoformat()
def falla(f,e):
    try: f(e); return False
    except r.Fallo: return True
def pon(x): r.pide_json=lambda u,*a:x(u) if callable(x) else x
PRUEBAS={}
def prueba(k): return lambda f:PRUEBAS.setdefault(k,f)
@prueba("D13")
def _():
    sin={"data":{"sumario":{"diario":[{"seccion":[{"codigo":"Z1","departamento":[]}]}]}}}; pon(sin); e={"edicion":ayer}
    assert falla(r.boe,e),"sumario sin ningún título reconocido y se da por leído"
    assert e["edicion"]==ayer,"la edición avanza sin haberse leído"
    def nada(u): raise r.urllib.error.HTTPError(u,404,"",{},None)
    pon(nada); assert not falla(r.boe,{"edicion":ayer}),"un día sin edición no es un fallo"
@prueba("D14")
def _():
    antes=json.dumps(r.E["normas"]); pon({"data":[]})
    assert falla(r.consolidada,{}),"ninguna norma trae referencias y se da por leído"
    assert json.dumps(r.E["normas"])==antes,"cambia el estado de las normas con una respuesta vacía"
@prueba("D15")
def _():
    pon({"message":{"items":[]}}); assert falla(r.articulos,{}),"cero artículos en tres búsquedas y se da por leído"
    pon({"message":{"items":[{"DOI":"10.0/x","title":["Otro tema"]}]}}); assert not falla(r.articulos,{}),"tener resultados sin interés no es un fallo"
@prueba("P04")
def _():
    from email.utils import format_datetime
    def canal(dias,fecha=True):
        f=format_datetime(r.AHORA-timedelta(dias)); r.pide=lambda *a,**k:(200,"<rss><channel><item><title>Otro tema cualquiera</title><link>https://x.example/1</link>"+(f"<pubDate>{f}</pubDate>" if fecha else "")+"</item></channel></rss>")
    r.sugiere=lambda *a,**k:None
    for k in("edpb","ce-noticias","aepd"):
        canal(90); assert falla(r.FUENTES[k],{}),f"{k}: sin entradas nuevas en 90 días y se da por leído"
        canal(20); assert not falla(r.FUENTES[k],{}),f"{k}: 20 días sin novedades es normal"
    canal(0,False); assert not falla(r.FUENTES["edpb"],{}),"un canal sin fechas no es un fallo"
@prueba("P11")
def _():
    def corte(veces):
        v=[0]
        def f(e):
            v[0]+=1
            if v[0]<=veces: raise r.Fallo("sin respuesta")
            return "es","en"
        r.FUENTES["x"]=f; r.E["fuentes"]["x"]={"ultima":ayer,"fallos":0,"error":None}
        r.repite([k for k in ["x"] if not r.consulta(k)]); return r.E["fuentes"]["x"]
    try:
        e=corte(1); assert (e["ultima"],e["fallos"],e["error"])==(HOY.isoformat(),0,None),"un corte pasajero sigue contando como fallo"
        e=corte(2); assert (e["ultima"],e["fallos"])==(ayer,1) and e["error"],"una fuente caída se da por leída o cuenta dos fallos en un día"
    finally: r.FUENTES.pop("x"); r.E["fuentes"].pop("x")

# --- fin de las pruebas
mal=0
for k,f in PRUEBAS.items():
    if len(sys.argv)>1 and sys.argv[1]!=k: continue
    try: f(); print("correcto",k)
    except AssertionError as x: mal=1; print("FALLA",k,x)
sys.exit(mal)
