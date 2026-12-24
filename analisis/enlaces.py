import re,html,urllib.request as U,urllib.error,ssl
from concurrent.futures import ThreadPoolExecutor as T
s="".join(open(f,encoding="utf8").read() for f in("novedades.json","datos.js","datos.en.js","cambios.json","app.js","datos_web.py"))
L=sorted({u.rstrip(").,;'") for u in re.findall(r'https://[^"\s<>\\`$]+',s)})
def g(u):
    try:
        r=U.urlopen(U.Request(u,headers={"User-Agent":"Mozilla/5.0 (compatible; revision-de-fuentes/1.0)","Accept-Language":"es"}),timeout=40); b=r.read(400000); c,f,ct=r.status,r.url,r.headers.get_content_type()
    except urllib.error.HTTPError as x: b=x.read(3000); c,f,ct=x.code,x.url,"-"
    except Exception as x: return u,0,str(x)[:90],"-",0,""
    t=re.search(rb'<title[^>]*>(.*?)</title>',b,re.S|re.I)
    return u,c,f,ct,len(b),html.unescape(re.sub(r'\s+',' ',t[1].decode('utf8','replace'))).strip()[:110] if t else ""
with T(6) as p:
    for x in p.map(g,L): print('URL',*x,sep=' | ')
print('TOTAL',len(L))
