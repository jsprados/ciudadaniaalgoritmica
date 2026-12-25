D=ciudadaniaalgoritmica.es
echo "== cert"; for h in www.$D $D; do echo | timeout 15 openssl s_client -connect $h:443 -servername $h -verify_return_error 2>&1 | grep -i "verify return code"; echo | timeout 15 openssl s_client -connect $h:443 -servername $h 2>/dev/null | openssl x509 -noout -issuer -dates -ext subjectAltName; done
for u in http://www.$D/ http://$D/ https://$D/ https://www.$D/ https://www.$D/en/; do curl -s -m 20 -o /dev/null -w "$u %{http_code} %{redirect_url} %{errormsg}\n" $u; done
npm install --no-save --ignore-scripts playwright-core@1.63.0 >/dev/null 2>&1
cat > v.js <<'J'
const {chromium}=require("playwright-core");(async()=>{const b=await chromium.launch({channel:"chrome"});
for(const [u,t] of [["https://www.ciudadaniaalgoritmica.es/",/Aviso legal/i],["https://www.ciudadaniaalgoritmica.es/en/",/Legal notice/i]]){const p=await b.newPage();const e=[],h=[];p.on("pageerror",x=>e.push(x.message));p.on("request",r=>{if(r.url().startsWith("http://"))h.push(r.url())});
const r=await p.goto(u,{waitUntil:"networkidle"});console.log("==",u,r.status(),await p.title(),JSON.stringify(await r.securityDetails()));
await p.getByRole("link",{name:t}).or(p.getByRole("button",{name:t})).first().click();await p.waitForTimeout(1000);console.log(p.url(),"\n",(await p.locator("main").innerText()).slice(0,1500));console.log("errores",e,"http",h)}
await b.close()})()
J
node v.js
