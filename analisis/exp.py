import urllib.request as U,urllib.parse as P,json,re,time,html
from concurrent.futures import ThreadPoolExecutor as T
H={"User-Agent":"Mozilla/5.0 (compatible; revision-de-fuentes/1.0)"}
def g(u,h={}):
    try:
        r=U.urlopen(U.Request(u,headers={**H,**h}),timeout=45); return r.status,r.url,r.headers.get_content_type(),r.read().decode('utf8','replace')
    except U.HTTPError as x: return x.code,u,'',''
    except Exception as x: return 0,u,str(x)[:80],''
for u in ("https://digital-strategy.ec.europa.eu/en/news","https://digital-strategy.ec.europa.eu/en/rss.xml","https://digital-strategy.ec.europa.eu/en/news/rss","https://ec.europa.eu/newsroom/dae/feed?item_type_id=&lang=en","https://digital-strategy.ec.europa.eu/en/news/feed"):
    c,f,t,b=g(u); print('CE',u,c,f,t,len(b)); 
    if 'xml' in t: print(b[:1500])
    if u.endswith('/en/news'):
        A=re.findall(r'<a\b[^>]*?href="([^"]+)"[^>]*>(.*?)</a>',b,re.S)
        for a,x in A:
            x=re.sub(r'<[^>]+>|\s+',' ',x).strip()
            if len(x)>30: print('  A',a[:160],'|',x[:90])
c,f,t,b=g("https://www.edpb.europa.eu/feed/news_en"); print('EDPB',c,t,b[:2500])
PX="PREFIX cdm:<http://publications.europa.eu/ontology/cdm#> PREFIX xsd:<http://www.w3.org/2001/XMLSchema#> "
def q(s):
    e=''
    for i in range(3):
        try: return [{k:v["value"] for k,v in b.items()} for b in json.load(U.urlopen(U.Request("https://publications.europa.eu/webapi/rdf/sparql?"+P.urlencode({"query":PX+s,"format":"application/sparql-results+json"}),headers={"Accept":"application/sparql-results+json"}),timeout=60))["results"]["bindings"]]
        except Exception as x: e=str(x); time.sleep(2)
    return [{"error":e}]
X=lambda c:f'?w cdm:resource_legal_id_celex "{c}"^^xsd:string . '
Q={
 'props->RGPD':'SELECT ?p (COUNT(*) AS ?n) WHERE { '+X("32016R0679")+'?x ?p ?w } GROUP BY ?p ORDER BY DESC(?n) LIMIT 60',
 'props SCHUFA':'SELECT ?p ?o WHERE { '+X("62021CJ0634")+'?w ?p ?o } LIMIT 150',
 'interp RGPD':'SELECT DISTINCT ?c ?d WHERE { '+X("32016R0679")+'?x cdm:case-law_interpretes_resource_legal ?w ; cdm:resource_legal_id_celex ?c ; cdm:work_date_document ?d . FILTER(?d>="2025-06-01"^^xsd:date) } ORDER BY DESC(?d) LIMIT 80',
 'interp AIA':'SELECT DISTINCT ?c ?d WHERE { '+X("32024R1689")+'?x cdm:case-law_interpretes_resource_legal ?w ; cdm:resource_legal_id_celex ?c . OPTIONAL{?x cdm:work_date_document ?d} } LIMIT 40',
 'props->AIA':'SELECT ?p (COUNT(*) AS ?n) WHERE { '+X("32024R1689")+'?x ?p ?w } GROUP BY ?p ORDER BY DESC(?n) LIMIT 60',
 'corr AIA':'SELECT DISTINCT ?c ?d WHERE { '+X("32024R1689")+'?x cdm:resource_legal_corrects_resource_legal ?w ; cdm:resource_legal_id_celex ?c . OPTIONAL{?x cdm:work_date_document ?d} } LIMIT 20',
 'cons AIA ES':'SELECT DISTINCT ?c ?l WHERE { ?m cdm:resource_legal_id_celex ?c . FILTER(STR(?c)="02024R1689-20260727") ?e cdm:expression_belongs_to_work ?m ; cdm:expression_uses_language ?l }',
}
with T(4) as p:
    for k,r in zip(Q,p.map(q,Q.values())):
        print('Q',k,len(r)); [print('  ',x) for x in r]
for u,h in (("http://publications.europa.eu/resource/celex/02024R1689-20260727",{"Accept":"application/xhtml+xml, text/html","Accept-Language":"spa"}),("http://publications.europa.eu/resource/celex/62021CJ0634",{"Accept":"application/xhtml+xml","Accept-Language":"spa"}),("http://publications.europa.eu/resource/celex/62022CJ0203",{"Accept":"application/xhtml+xml","Accept-Language":"spa"}),("http://publications.europa.eu/resource/celex/32024L2831",{"Accept":"application/xhtml+xml","Accept-Language":"spa"}),("http://publications.europa.eu/resource/celex/12016P/TXT",{"Accept":"application/xhtml+xml","Accept-Language":"spa"}),("https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/Noticias-Judiciales/ci.El-Tribunal-Supremo-condena-a-la-Administracion-a-facilitar-a-una-Fundacion-Ciudadana-el-codigo-fuente-de-la-aplicacion-informatica-que-acredita-a-los-beneficiarios-del-bono-social-electrico.formato2",{})):
    c,f,t,b=g(u,h); s=re.sub(r'\s+',' ',html.unescape(re.sub(r'<(script|style).*?</\1>|<[^>]+>',' ',b,flags=re.S)))
    print('DOC',u[-40:],c,f[-60:],len(s))
    for k in ('declara:','Artículo 8 Protección','Artículo 41 Derecho a una','Artículo 9 Transparencia','Artículo 10 Supervisión','Artículo 11 Revisión','Artículo 29 Transposición','Tribunal Supremo ha','Art. 86','Artículo 86','Artículo 22'):
        for m in list(re.finditer(k,s))[-1:]: print('   ##',k,s[m.start():m.start()+1900])
    L=re.findall(r'href="([^"]*(?:openDocument|search/)[^"]*)"',b)[:5]; print('   L',L)
