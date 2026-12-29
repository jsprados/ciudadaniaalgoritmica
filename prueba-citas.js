// Comprueba que toda norma citada en las cartas y en sus vías lleva enlace. Uso: node prueba-citas.js
const fs=require("fs"),{CARTAS,CITAS,citar}=new Function(["cartas.js","citas.js"].map(f=>fs.readFileSync(__dirname+"/"+f,"utf8")).join("\n")+"\nreturn {CARTAS,CITAS,citar}")();
const mal=[],usadas=new Set();let n=0;
for(const [l,K] of Object.entries(CARTAS))for(const t of [K.solo,K.ayuda,K.humana,...Object.values(K.V).flatMap(v=>[...v.l,...v.v,...Object.values(v.reg||{})])]){
 let r=t;for(const c of CITAS)for(const m of c.m)if(r.includes(m)){usadas.add(m);n+=r.split(m).length-1;r=r.split(m).join("")}
 if(/art[íi]c(?:ulo|le)|\bLey \d|\bReal Decreto|Royal Decree|\bAct \d|\bDecreto \d|\bDecree \d|ley de transparencia|transparency act/i.test(r))mal.push(l+": "+t);
 if((citar(t,l).match(/<a /g)||[]).length!==(citar(t,l).match(/<\/a>/g)||[]).length)mal.push("enlace roto: "+t)}
for(const c of CITAS)for(const m of c.m)if(!usadas.has(m))mal.push("mención sin usar: "+m);
if(mal.length){console.error(mal.join("\n"));process.exit(1)}console.log(`Correcto: ${n} menciones a normas, todas con enlace`);
