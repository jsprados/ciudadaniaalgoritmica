import json,re,urllib.parse as P,urllib.request as U,time
from concurrent.futures import ThreadPoolExecutor as T
PX='PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n'
SPA='<http://publications.europa.eu/resource/authority/language/SPA>'
def q(s):
    for i in range(4):
        try:
            r=U.urlopen(U.Request("https://publications.europa.eu/webapi/rdf/sparql?"+P.urlencode({"query":PX+s,"format":"application/sparql-results+json"}),headers={"Accept":"application/sparql-results+json"}),timeout=70)
            return [{k:v["value"] for k,v in b.items()} for b in json.loads(r.read())["results"]["bindings"]]
        except Exception as x: e=x; time.sleep(2)
    return [{"error":str(e)}]
C='''32024R1689 32026R1744 32016R0679 32022R2065 12016P/TXT 32024L2831 32019L1152 32016L0680 32024R0900 32024R1083 32023R2854 32022R1925 32022R0868 32024L2853 32023L2225 32019L0882 32016L2102 32024L1499 32024L1500 32000L0043 32000L0078 32004L0113 32006L0054 32024L1385 32024R1183 32024R2847 32005L0029 32011L0083 32023L2673 32010L0013 32018L1808 32024R0903 32023R0988 32002L0058 32024D2218 32026D1080 32026D2274 32025R0454 32018H0604(01) 32025D2360'''.split()
J='62021CJ0634 62022CJ0203 62020CJ0817 62021CJ0252 62020CJ0184 62023CJ0492 62021CJ0300 62017CJ0673'.split()
def act(c):
    v=f'?w cdm:resource_legal_id_celex "{c}"^^xsd:string .'
    b=q(f'SELECT DISTINCT ?d ?f ?t ?eli WHERE {{ {v} OPTIONAL{{?w cdm:work_date_document ?d}} OPTIONAL{{?w cdm:resource_legal_in-force ?f}} OPTIONAL{{?w cdm:resource_legal_eli ?eli}} OPTIONAL{{?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language {SPA} ; cdm:expression_title ?t}} }}')
    m=q(f'SELECT DISTINCT ?c ?d WHERE {{ {v} ?m cdm:resource_legal_amends_resource_legal ?w ; cdm:resource_legal_id_celex ?c . OPTIONAL{{?m cdm:work_date_document ?d}} }} ORDER BY DESC(?d)')
    k=q(f'SELECT DISTINCT ?c ?d WHERE {{ {v} ?m cdm:act_consolidated_consolidates_resource_legal ?w ; cdm:resource_legal_id_celex ?c . OPTIONAL{{?m cdm:work_date_document ?d}} }} ORDER BY DESC(?c) LIMIT 1')
    n=q(f'SELECT DISTINCT ?c ?t WHERE {{ ?m cdm:resource_legal_id_celex ?c . FILTER(STRSTARTS(STR(?c),"7{c[1:]}ESP")) OPTIONAL{{?e cdm:expression_belongs_to_work ?m ; cdm:expression_title ?t}} }} LIMIT 40') if c[5]=='L' else []
    return c,b[:1],m,k,n
with T(6) as p:
    for c,b,m,k,n in p.map(act,C+J):
        x=(b or [{}])[0]; print('ACTO',c,'|',x.get('d'),'| vigor',x.get('f'),'|',x.get('eli'),'|',(x.get('t') or x.get('error') or 'SIN TITULO')[:300].replace('\n',' '))
        print('   modificado por:',[(a.get('c'),a.get('d')) for a in m][:12],'| consolidado:',[a.get('c') for a in k])
        if c[5]=='L': print('   transposición ES:',len(n),[(a.get('t') or a.get('c') or str(a))[:150] for a in n][:6])
RX='inteligencia artificial|algor[ií]tm|decisiones automatizadas|sistemas de IA|protección de datos personales'
for nom,pre,desde,rx in (('LEG','3','2023-01-01','inteligencia artificial|algor[ií]tm|decisiones automatizadas|sistemas de IA'),('JUR','6','2023-01-01','inteligencia artificial|algor[ií]tm|decisiones individuales automatizadas|elaboración de perfiles|scoring'),('PROP','5','2025-06-01','inteligencia artificial|algor[ií]tm|equidad digital|ómnibus digital|servicios digitales|2016/679')):
    r=q(f'SELECT DISTINCT ?c ?d ?t WHERE {{ ?w cdm:resource_legal_id_celex ?c ; cdm:work_date_document ?d . FILTER(?d>="{desde}"^^xsd:date) FILTER(STRSTARTS(STR(?c),"{pre}")) ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language {SPA} ; cdm:expression_title ?t . FILTER(REGEX(STR(?t),"{rx}","i")) }} ORDER BY DESC(?d) LIMIT 90')
    print('BUSCA',nom,len(r))
    for x in r: print('  ',x.get('c'),x.get('d'),(x.get('t') or str(x)).replace('\n',' ')[:330])
