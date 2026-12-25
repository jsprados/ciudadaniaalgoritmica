D=ciudadaniaalgoritmica.es
for s in $(dig +short NS $D) 1.1.1.1 8.8.8.8 9.9.9.9; do echo "== $s"; for q in "$D A" "$D AAAA" "www.$D A" "www.$D AAAA" "www.$D CNAME" "$D MX" "$D CAA"; do echo "$q: $(dig +short +time=3 +tries=2 @$s $q | sort | tr '\n' ' ')"; done; done
for u in http://www.$D/ http://$D/ http://www.$D/en/ http://www.$D/novedades.json https://www.$D/ https://$D/; do echo "== $u"; curl -s -m 20 -o /tmp/o -w '%{http_code} -> %{redirect_url} ip=%{remote_ip} tls=%{ssl_verify_result} err=%{errormsg}\n' $u; curl -sI -m 20 $u | grep -iE '^(server|last-modified|location)'; grep -oE '<html[^>]*>|<title>[^<]*' /tmp/o | head -2; done
echo "== cert"; echo | timeout 15 openssl s_client -connect www.$D:443 -servername www.$D 2>/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
echo "== datos (directo a Pages)"; for p in "" en/ novedades.json; do curl -s -m 20 --connect-to www.$D:80:185.199.108.153:80 http://www.$D/$p -o /tmp/p_$(echo $p|tr / _) -w "$p %{http_code} %{size_download}\n"; done
python3 - <<'P'
import json
for f in ("/tmp/p_novedades.json",):
    d=json.load(open(f)); print(len(d["normativa"]),[x["id"] for x in d["normativa"] if x["id"] in("rdl-44-2026","tjue-schufa","ts-bosco")],d["cambios"][0]["titulo"] if d.get("cambios") else None)
P
