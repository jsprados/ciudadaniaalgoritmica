"""Avisos a buscadores y redes, contra un servidor falso. Sin red. Uso: python3 prueba-avisos.py"""
import json,os,sys,tempfile,threading
from datetime import date
from http.server import BaseHTTPRequestHandler,HTTPServer
from pathlib import Path
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(tempfile.mkdtemp()); import avisar as v
v.time.sleep=lambda s:None; WEB={}; ENV=[]; FALLA={}
class H(BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def r(s,c,b): s.send_response(c); s.end_headers(); s.wfile.write(b)
    def do_GET(s): c=FALLA.get(s.path); s.r(c or (200 if s.path in WEB else 404),WEB.get(s.path,b""))
    def do_POST(s):
        d=s.rfile.read(int(s.headers["Content-Length"])); ENV.append((s.path,d if "uploadBlob" in s.path else json.loads(d),s.headers.get("Authorization")))
        s.r(FALLA.get(s.path,200),json.dumps(dict(accessJwt="J",did="did:x",blob={"$type":"blob"})).encode())
h=HTTPServer(("127.0.0.1",0),H); threading.Thread(target=h.serve_forever,daemon=True).start()
for k in v.S: v.S[k]=f"http://127.0.0.1:{h.server_port}"
os.environ.update(BLUESKY_USUARIO="u",BLUESKY_CLAVE="secreta",TELEGRAM_CANAL="@c",TELEGRAM_CLAVE="secreta")
HOY=date(2027,1,20)
def nov(i,f,r=True,t="Título"): return dict(id=i,fecha=f,titulo=t,resumen="Resumen <b> & más.",fuente="AEPD",revisado=r)
def monta(ns,pags):
    Path("novedades.json").write_text(json.dumps(dict(novedades=ns)),"utf8"); v.PUB.mkdir(exist_ok=True)
    (v.PUB/"sitemap.xml").write_text("".join(f"<loc>{v.DOM}{p}</loc>" for p in pags),"utf8")
    for p,t in pags.items(): f=v.PUB/p.strip("/")/"index.html"; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(t,"utf8")
def publica(): WEB["/avisos.json"]=(v.PUB/"avisos.json").read_bytes()
def falla(f,*a):
    try: f(*a)
    except v.Fallo as x: return str(x)
    raise AssertionError("tenía que fallar")
P=lambda t,c="1":f'<title>T</title><script src="/codigo.js?v={c}"></script><main id="vista"><p>{t}</p></main>'
viejas=[nov("a","2027-01-10")]
# primera vez: todas las páginas a los buscadores, nada a las redes
monta(viejas,{"/":P("uno"),"/aula/":P("dos")}); a=v.prepara(True,HOY); assert a["urls"]==[v.DOM+"/",v.DOM+"/aula/"] and a["novedad"] is None,a; publica()
# si solo cambia el código no hay nada que avisar; si cambia, aparece o desaparece un texto, sí
monta(viejas,{"/":P("uno","2"),"/aula/":P("dos","2")}); assert v.prepara(True,HOY)["urls"]==[]; assert v.indexnow(dict(urls=[]))and not ENV
monta(viejas,{"/":P("uno"),"/marco/":P("tres")}); a=v.prepara(True,HOY); assert a["urls"]==[v.DOM+"/aula/",v.DOM+"/marco/"],a
# redes: solo revisadas, recientes y sin anunciar; una al día; apagado no gasta ninguna
ns=viejas+[nov("b","2027-01-15"),nov("c","2027-01-18"),nov("sin","2027-01-19",False),nov("antigua","2026-11-01")]; monta(ns,{"/":P("uno")})
assert v.prepara(False,HOY)["novedad"] is None; publica()
sale=[]
for d in (20,20,21,22):
    a=v.prepara(True,date(2027,1,d)); publica(); sale.append(a["novedad"] and a["novedad"]["id"])
assert sale==["c",None,"b",None],sale
# si no se puede leer lo ya avisado, se para: no se olvida ni se repite
FALLA["/avisos.json"]=503; falla(v.prepara,True,HOY); FALLA.clear()
# IndexNow
WEB[f"/{v.CLAVE}.txt"]=v.CLAVE.encode(); v.indexnow(dict(urls=[v.DOM+"/"])); assert ENV.pop()[1]==dict(host="www.ciudadaniaalgoritmica.es",key=v.CLAVE,urlList=[v.DOM+"/"]); FALLA["/indexnow"]=403; falla(v.indexnow,dict(urls=["x"])); FALLA.clear(); ENV.clear()
# no se anuncia una página sin publicar o que aún conste sin revisar
n=dict(novedad=nov("c","2027-01-18",t="Palabra "*60)); falla(v.bluesky,n); WEB["/novedades/c/"]=b'<meta name="robots" content="noindex">'; falla(v.telegram,n); assert not ENV
WEB["/novedades/c/"]=b"ok"; falla(v.bluesky,n); WEB["/imagenes/es-n-c.png"]=b"PNG"; ENV.clear()
v.bluesky(n); p,d,c=ENV[-1]; assert [x[0].split(".")[-1] for x in ENV]==["createSession","uploadBlob","createRecord"] and c=="Bearer J"
r=d["record"]; assert len(r["text"])<=300 and "Aviso automático" in r["text"] and r["embed"]["external"]["uri"]==v.DOM+"/novedades/c/",r; ENV.clear()
v.telegram(n); p,d,_=ENV.pop(); assert p=="/botsecreta/sendMessage" and "&lt;b&gt; &amp; más" in d["text"] and "Aviso automático" in d["text"] and v.DOM+"/novedades/c/" in d["text"]
# un fallo no se repite solo ni enseña la clave
FALLA["/botsecreta/sendMessage"]=500; m=falla(v.telegram,n); assert len(ENV)==1 and "secreta" not in m,m
# apagado: nada que hacer
ENV.clear(); v.bluesky(dict(novedad=None)); v.telegram(dict(novedad=None)); assert not ENV
print("Correcto: avisos")
