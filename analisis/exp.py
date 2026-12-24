import re,urllib.request,urllib.parse,json
def g(u,a):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0","Accept":a,"Accept-Language":"spa"}),timeout=60); return r.status,r.read().decode("utf8","replace")
    except Exception as e: return str(e),""
q='PREFIX cdm: <http://publications.europa.eu/ontology/cdm#> SELECT DISTINCT ?c WHERE { ?w cdm:resource_legal_id_celex ?c . FILTER(STRSTARTS(STR(?c),"12016P")) } LIMIT 200'
s,t=g("https://publications.europa.eu/webapi/rdf/sparql?"+urllib.parse.urlencode({"query":q,"format":"application/sparql-results+json"}),"application/sparql-results+json"); print("L",s,sorted({b["c"]["value"] for b in json.loads(t)["results"]["bindings"]}) if t else "")
for u in ["http://publications.europa.eu/resource/celex/12016P008","http://publications.europa.eu/resource/celex/12016P041","http://publications.europa.eu/resource/celex/12016P%2FTXT","http://publications.europa.eu/resource/oj/JOC_2016_202_R_0389_01","http://publications.europa.eu/resource/eli/treaty/char_2016/oj","http://data.europa.eu/eli/treaty/char_2016/oj","https://www.boe.es/doue/2016/202/Z00389-00405.pdf","https://eur-lex.europa.eu/eli/treaty/char_2016/oj","https://www.boe.es/buscar/doc.php?id=DOUE-Z-2010-70003"]:
    s,t=g(u,"application/xhtml+xml, text/html;q=0.9, */*;q=0.1"); x=re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",t)); print("U",u,s,len(x))
    for k in ("Protección de datos de carácter personal","No discriminación","Derecho a una buena administración","tutela judicial efectiva"):
        i=x.find(k)
        if i>0: print("   #",x[i-20:i+900])
