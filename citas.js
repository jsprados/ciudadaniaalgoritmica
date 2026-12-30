/* Menciones a normas y organismos que se convierten en enlaces, en los dos idiomas. Cada «m» es un trozo literal de un texto de la web.
   prueba-citas.js falla si una carta cita una norma que no esté aquí. */
const EU=(n,l)=>`https://eur-lex.europa.eu/legal-content/${l==="es"?"ES":"EN"}/TXT/?uri=CELEX:${n}`,BOE=(n,a)=>`https://www.boe.es/buscar/act.php?id=${n}#${a}`;
const CITAS=[
 {n:{es:"Reglamento (UE) 2016/679, General de Protección de Datos, artículos 15 y 22",en:"Regulation (EU) 2016/679, General Data Protection Regulation, Articles 15 and 22"},u:l=>EU("32016R0679",l),
  m:["artículos 15.1.h y 22 del Reglamento General de Protección de Datos","artículo 15 del Reglamento General de Protección de Datos","Articles 15(1)(h) and 22 of the General Data Protection Regulation","Article 15 of the General Data Protection Regulation"]},
 {n:{es:"Ley 39/2015, del Procedimiento Administrativo Común, artículo 35",en:"Spanish Act 39/2015 on common administrative procedure, Article 35"},u:()=>BOE("BOE-A-2015-10565","a35"),m:["artículo 35 de la Ley 39/2015","Article 35 of Spanish Act 39/2015"]},
 {n:{es:"Ley 40/2015, de Régimen Jurídico del Sector Público, artículo 41",en:"Spanish Act 40/2015 on the legal regime of the public sector, Article 41"},u:()=>BOE("BOE-A-2015-10566","a41"),m:["artículo 41 de la Ley 40/2015","Article 41 of Spanish Act 40/2015"]},
 {n:{es:"Decreto 98/2025 del Principado de Asturias, artículo 3",en:"Asturias Decree 98/2025, Article 3"},u:()=>"https://miprincipado.asturias.es/bopa/2025/07/31/2025-06447.pdf",m:["artículo 3 del Decreto 98/2025 del Principado de Asturias","Article 3 of Asturias Decree 98/2025"]},
 {n:{es:"Ley 4/2025 de Castilla-La Mancha, artículo 48",en:"Castilla-La Mancha Act 4/2025, Article 48"},u:()=>BOE("BOE-A-2025-18966","a4-10"),m:["artículo 48 de la Ley 4/2025 de Castilla-La Mancha","Article 48 of Castilla-La Mancha Act 4/2025"]},
 {n:{es:"Ley 2/2025 de Galicia, artículo 23",en:"Galicia Act 2/2025, Article 23"},u:()=>"https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21026",m:["artículo 23 de la Ley 2/2025 de Galicia","Article 23 of Galicia Act 2/2025"]},
 {n:{es:"Ley 11/2026 de la Comunidad de Madrid, artículo 23.2",en:"Region of Madrid Act 11/2026, Article 23.2"},u:()=>"https://www.bocm.es/boletin/CM_Orden_BOCM/2026/12/22/BOCM-20261222-1.PDF",m:["artículo 23.2 de la Ley 11/2026 de la Comunidad de Madrid","Article 23.2 of Act 11/2026 of the Region of Madrid"]},
 {n:{es:"Ley 19/2013, de transparencia, artículo 12",en:"Spanish Act 19/2013 on transparency, Article 12"},u:()=>BOE("BOE-A-2013-12887","a12"),m:["ley de transparencia","transparency act"]},
 {n:{es:"Real Decreto 723/2026, artículo 3",en:"Spanish Royal Decree 723/2026, Article 3"},u:()=>BOE("BOE-A-2026-19200","a3"),m:["Real Decreto 723/2026","Royal Decree 723/2026"]},
 {n:{es:"Real Decreto-ley 39/2026, disposición transitoria segunda",en:"Spanish Royal Decree-law 39/2026, second transitional provision"},u:()=>"https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24121",m:["Real Decreto-ley 39/2026","Royal Decree-law 39/2026"]},
 {n:{es:"Real Decreto-ley 44/2026, de contratos de crédito al consumo, artículo 29",en:"Spanish Royal Decree-law 44/2026 on consumer credit agreements, Article 29"},u:()=>BOE("BOE-A-2026-24702","a2-11"),m:["artículo 29.3 del Real Decreto-ley 44/2026","artículo 29.4 del Real Decreto-ley 44/2026","Article 29(3) of Spanish Royal Decree-law 44/2026","Article 29(4) of Spanish Royal Decree-law 44/2026"]},
 {n:{es:"Real Decreto-ley 44/2026, de contratos de crédito al consumo, disposición transitoria séptima",en:"Spanish Royal Decree-law 44/2026 on consumer credit agreements, seventh transitional provision"},u:()=>BOE("BOE-A-2026-24702","dt-7"),m:["disposición transitoria séptima del Real Decreto-ley 44/2026","seventh transitional provision of Spanish Royal Decree-law 44/2026"]},
 {n:{es:"Estatuto de los Trabajadores, artículo 64",en:"Spanish Workers' Statute, Article 64"},u:()=>BOE("BOE-A-2015-11430","a64"),m:["artículo 64.4.d del Estatuto de los Trabajadores","Article 64.4.d of the Workers' Statute"]},
 {n:{es:"Reglamento (UE) 2022/2065, de Servicios Digitales, artículos 17 y 20",en:"Regulation (EU) 2022/2065, Digital Services Act, Articles 17 and 20"},u:l=>EU("32022R2065",l),
  m:["artículo 17 del Reglamento de Servicios Digitales","artículo 20 del mismo Reglamento","Article 17 of the Digital Services Act","Article 20 of the same Regulation"]},
 {n:{es:"Reglamento (UE) 2022/2065, de Servicios Digitales, artículo 21",en:"Regulation (EU) 2022/2065, Digital Services Act, Article 21"},u:l=>EU("32022R2065",l),m:["artículo 21 del Reglamento de Servicios Digitales","Article 21 of the Digital Services Act"]},
 {n:{es:"CNMC, reclamaciones sobre servicios digitales",en:"CNMC, complaints about digital services (in Spanish)"},u:()=>"https://cnmc.es/sectores-que-regulamos/servicios-digitales-dsa/reclamaciones",m:["Comisión Nacional de los Mercados y la Competencia (CNMC)","markets and competition authority (CNMC)"]}
];
const enlace=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
/* t: texto propio de la web, no lo que escribe quien la usa */
const citar=(t,l)=>CITAS.reduce((a,c)=>c.m.reduce((b,m)=>b.split(m).join(enlace(c.u(l),m)),a),t);
const citadas=t=>CITAS.filter(c=>c.m.some(m=>t.includes(m)));
