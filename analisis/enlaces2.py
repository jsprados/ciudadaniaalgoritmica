import re,html,urllib.request as U,urllib.error,urllib.parse as P,json,time
from concurrent.futures import ThreadPoolExecutor as T
L='''https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/Noticias-Judiciales/ci.El-Tribunal-Supremo-condena-a-la-Administracion-a-facilitar-a-una-Fundacion-Ciudadana-el-codigo-fuente-de-la-aplicacion-informatica-que-acredita-a-los-beneficiarios-del-bono-social-electrico.formato2
https://consejodetransparencia.es/content/dam/ctransparencia/portal-ctbg/actividad/resoluciones/resolucionesage/age2019/02febrero/descomprimidas/ESTIMADAS/R-0701-2018.pdf
https://www.aepd.es/documento/ai-00009-2026-advertencia.pdf
https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-97-1.PDF
https://expinterweb.mites.gob.es/participa/listado/download/d3ee8451-ef8e-45ef-b6f6-64df8282cdad
https://www.coe.int/en/web/conventions/full-list?module=treaty-detail&treatynum=225
https://aesia.digital.gob.es/
https://www.edpb.europa.eu/news/news_en
https://www.edpb.europa.eu/rss.xml
https://www.edpb.europa.eu/feed/news_en
https://ai-act-service-desk.ec.europa.eu/en
https://transparency.dsa.ec.europa.eu/
https://algorithmic-transparency.ec.europa.eu/index_en
https://www.congreso.es/es/datos-abiertos
https://www.consejodetransparencia.es/
https://www.poderjudicial.es/search/indexAN.jsp
https://curia.europa.eu/site/jcms/j_6/es/
https://infocuria.curia.europa.eu/
https://www.boe.es/doue/2024/2831/L00001-00026.pdf
https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21026
https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807
https://www.boe.es/buscar/doc.php?id=DOUE-L-2024-81079
https://www.boe.es/buscar/doc.php?id=DOUE-L-2022-81573
https://www.boe.es/biblioteca_juridica/codigos/index.php
http://publications.europa.eu/resource/celex/32024R1689
http://publications.europa.eu/resource/celex/62022CJ0203
http://publications.europa.eu/resource/celex/62021CJ0634
https://www.unesco.org/en/artificial-intelligence/recommendation-ethics
https://www.lex.gal/es/normativa/detalle/10216/pdf/
https://administracionelectronica.gob.es/pae_Home.html
https://api.crossref.org/works/10.1007/s44163-026-02845-1
https://api.crossref.org/works/10.1080/0144929x.2026.2758720
https://api.crossref.org/works/10.1080/02643944.2026.2710985
https://api.crossref.org/works/10.1111/chso.70075
https://api.crossref.org/works/10.1186/s41239-026-00596-8
https://api.crossref.org/works/10.1057/s41599-025-04583-8
https://api.crossref.org/works/10.1007/978-3-032-31407-9_26
https://api.crossref.org/works/10.1007/s11159-025-10183-0
https://aisha-net.eu/
https://www.weforum.org/publications/the-future-of-jobs-report-2027/'''.split()
def g(u):
    h={"User-Agent":"Mozilla/5.0 (compatible; revision-de-fuentes/1.0)","Accept-Language":"es"}
    if 'resource/celex' in u: h["Accept"]="application/xhtml+xml, text/html"; h["Accept-Language"]="spa"
    try:
        r=U.urlopen(U.Request(u,headers=h),timeout=40); b=r.read(300000); c,f,ct=r.status,r.url,r.headers.get_content_type()
    except urllib.error.HTTPError as x: b=x.read(3000); c,f,ct=x.code,x.url,"-"
    except Exception as x: return u,0,str(x)[:90],"-",0,""
    if 'crossref' in u and c==200: return u,c,'','',len(b),json.loads(b)["message"]["title"][0][:120]
    t=re.search(rb'<title[^>]*>(.*?)</title>',b,re.S|re.I)
    return u,c,f[:150],ct,len(b),html.unescape(re.sub(r'\s+',' ',t[1].decode('utf8','replace'))).strip()[:150] if t else b[:60]
with T(8) as p:
    for x in p.map(g,L): print('URL',*x,sep=' | ')
PX="PREFIX cdm:<http://publications.europa.eu/ontology/cdm#> PREFIX xsd:<http://www.w3.org/2001/XMLSchema#> "
SPA="<http://publications.europa.eu/resource/authority/language/SPA>"
def q(s):
    for i in range(3):
        try:
            r=U.urlopen(U.Request("https://publications.europa.eu/webapi/rdf/sparql?"+P.urlencode({"query":PX+s,"format":"application/sparql-results+json"}),headers={"Accept":"application/sparql-results+json"}),timeout=60)
            return [{k:v["value"] for k,v in b.items()} for b in json.loads(r.read())["results"]["bindings"]]
        except Exception as x: e=x; time.sleep(2)
    return [{"error":str(e)}]
def b(a):
    tipo,desde,hasta,rx=a
    return a,q(f'SELECT DISTINCT ?c ?d ?t WHERE {{ ?w cdm:work_has_resource-type <http://publications.europa.eu/resource/authority/resource-type/{tipo}> ; cdm:work_date_document ?d ; cdm:resource_legal_id_celex ?c . FILTER(?d>="{desde}"^^xsd:date && ?d<"{hasta}"^^xsd:date) ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language {SPA} ; cdm:expression_title ?t . FILTER(REGEX(STR(?t),"{rx}","i")) }} LIMIT 60')
RJ='inteligencia artificial|algor[ií]tm|automatizad|elaboración de perfiles'
RL='inteligencia artificial|algor[ií]tm|automatizad'
W=[('JUDG',a,z,RJ) for a,z in(('2025-01-01','2025-07-01'),('2025-07-01','2026-01-01'),('2026-01-01','2026-07-01'),('2026-07-01','2027-01-01'))]
W+=[(t,'2025-01-01','2027-01-01',RL) for t in('REG','REG_IMPL','REG_DEL','DIR','DEC','DEC_IMPL','RECO')]
with T(4) as p:
    for a,r in p.map(b,W):
        print('BUSCA',a[:3],len(r))
        for x in sorted(r,key=lambda x:x.get('d','')): print('  ',x.get('c'),x.get('d'),(x.get('t') or str(x)).replace('\n',' ')[:420])
