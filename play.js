const {chromium}=require(process.env.PLAYWRIGHT||"playwright");
const BASE=process.argv[2]||"http://localhost:8123/index.html",IDI=process.argv[3]||"es",TAG=process.argv[4]||"p";
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});const err=[];
const mk=async(w,h,cs)=>{const x=await b.newContext({locale:IDI==="es"?"es-ES":"en-GB",viewport:{width:w,height:h},colorScheme:cs,ignoreHTTPSErrors:true,permissions:["clipboard-read","clipboard-write"]});const p=await x.newPage();p.on("pageerror",e=>err.push(e.message));p.go=async v=>{await p.goto(BASE+"#"+v);await p.waitForTimeout(250)};p.sh=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)err.push(n+" desborda "+o);await p.screenshot({path:`s/${TAG}${w}-${n}.png`,fullPage:true})};return p};
await Promise.all([mk(1280,860,"light"),mk(375,800,"dark")].map(async q=>{const p=await q,W=p.viewportSize().width;
await p.go("inicio");await p.click('[data-tema=transformar]');const t1=await p.textContent("#muro .tit");await p.click('[data-modo=enganche]');const t2=await p.textContent("#muro .tit");await p.waitForTimeout(500);await p.sh("enganche");
await p.go("perfil");for(let i=0;i<12;i++){await p.click(`[data-o="${i%3}"]`);if(i===1)await p.sh("quiz");await p.click("[data-sig]")}
await p.go("lab-espejo");for(let i=0;i<10;i++){const t=await p.textContent("#post h2");await p.click(`[data-r="${i%3===0?0:1}"]`)}await p.fill("#div","60");await p.sh("espejo");
await p.go("lab-calibrar");for(let i=0;i<8;i++){await p.click(`[data-v="${i%2===0}"]`);await p.click(`[data-n="90"]`);if(i===0)await p.sh("calfb");await p.click("[data-sig]")}await p.click('[data-e="2"]');await p.sh("calibrar");
await p.go("lab-red");for(const i of [1,5,6,7,8,9])await p.click(`.p[data-i="${i}"]`);await p.sh("red");const rt=await p.textContent("#red-t");
await p.go("lab-carta");await p.check('[name=q][value=emp]');await p.fill("[name=d]","Me han cambiado el turno");await p.click("[data-cop]");await p.sh("carta");const cp=await p.evaluate(()=>navigator.clipboard.readText()).catch(e=>"x");
await p.go("lab-linea");await p.check("#dosu");await p.fill("#u","56");await p.fill("#u2","38");await p.click('[data-p="1"]');await p.sh("linea");const ve=await p.textContent("#veredicto");
await p.go("lab-asamblea");for(const g of ["humana","minimos","presencial","incid","registro"])await p.check(`[data-g=${g}]`);await p.click("[data-ir]");await p.sh("asamblea");const at=await p.textContent("#at");
await p.go("perfil");await p.check('[data-m=cuidar]');const sel=await p.locator(".sello.on").count();await p.sh("carne");
await p.reload();const per=await p.locator(".sello.on").count();
await p.go("aula");await p.click('[data-v="90"]');await p.click('[data-v="'+(IDI==="es"?"Universidad":"University")+'"]');for(let i=0;i<6;i++)await p.click(`[data-q="${i}"][data-n="${i%3}"]`);await p.click("#plan [data-cop]");await p.sh("aula");await p.go("agenda");await p.click('[data-f=transformar]');await p.go("marco");await p.sh("marco");
console.log(W,{t1,t2,rt,ve,at,sel,per,cp:cp.slice(0,60)})}));console.log("errores",err);await b.close()})()
