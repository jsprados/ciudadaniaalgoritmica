const C = [
 {id:"reconocer", n:"Reconocer", q:"¿Qué sabe de mí un sistema que nunca me ha visto?", d:"Detectar cuándo un sistema ordena, recomienda, puntúa o decide, y con qué señales.", lab:"espejo", ln:"El espejo", ld:"Elige diez publicaciones y mira cómo se construye tu perfil mientras tanto.", min:3, reto:"Consigue que el sistema te tome por otra persona.", mision:"Abre una app con otra persona, buscad «por qué veo esto» y comparad lo que dice de cada una.", ai:"Interactuar con la IA", e:"Tu muro de recomendaciones"},
 {id:"juzgar", n:"Juzgar", q:"Si todo puede ser falso, ¿a quién beneficia que no crea nada?", d:"Valorar la fiabilidad de un resultado y de la pantalla que lo presenta, ajustar tu confianza y saber cuándo no delegar.", lab:"calibrar", ln:"¿Cuánto te fías de ti?", ld:"Ocho afirmaciones. No solo cuenta acertar: cuenta saber cuánto sabes.", min:4, reto:"Acierta 6 de 8 o más y que tu seguridad no se aleje más de 12 puntos de tus aciertos.", mision:"La próxima vez que una IA te resuelva algo importante, comprueba una afirmación en su fuente y cuéntalo.", ai:"Interactuar con la IA y Gestionar la IA", e:""},
 {id:"cuidar", n:"Cuidar", q:"¿Qué revelan mis datos sobre otras personas?", d:"Proteger datos, atención y bienestar propios y ajenos, y contar el coste ambiental.", lab:"red", ln:"La foto de grupo", ld:"Decide quién comparte sus contactos y descubre a quién dejas al descubierto.", min:3, reto:"Que acepten seis personas o más sin descubrir a Nadia.", mision:"Revisa con tu familia o tu grupo qué apps tienen acceso a los contactos y quitad un permiso que sobre.", ai:"Interactuar con la IA, en parte", e:""},
 {id:"reclamar", n:"Reclamar", q:"Me han denegado algo. ¿Quién me debe una explicación?", d:"Pedir información, explicación y revisión humana ante quien corresponde.", lab:"carta", ln:"Me ha pasado esto", ld:"Responde a tres preguntas y llévate una solicitud lista para adaptar.", min:4, reto:"Copia una solicitud y resuelve bien un caso práctico.", mision:"Envía una solicitud real, tuya o acompañando a otra persona, y anota qué te contestan.", ai:"Sin equivalente directo", e:""},
 {id:"deliberar", n:"Deliberar", q:"¿Qué decisiones no deberíamos automatizar aunque funcionara?", d:"Discutir con razones qué criterios son justos, con quien piensa distinto.", lab:"linea", ln:"La línea de corte", ld:"Mueve el umbral de una ayuda pública y decide a quién dejas fuera.", min:5, reto:"Cumple una de las tres definiciones de justicia y defiende tu decisión.", mision:"Repite «La línea de corte» con dos personas y no paréis hasta pactar un umbral y una razón.", ai:"Sin equivalente directo", e:""},
 {id:"transformar", n:"Transformar", q:"¿Cómo sería un algoritmo público que mereciera confianza?", d:"Participar en las reglas: proponer, vigilar y diseñar con otras personas.", lab:"asamblea", ln:"Asamblea de barrio", ld:"Tienes ocho puntos de presupuesto y seis problemas en camino.", min:5, reto:"Resuelve al menos 4 de los 6 problemas con ocho puntos.", mision:"Participa en una consulta abierta de la Agenda o lleva tu ficha a una asociación, un claustro o un pleno.", ai:"Moldear la IA", e:""}
];
const NIV=["Por explorar","Reconozco","Aplico","Actúo con otras personas"];

const QUIZ = [
 {c:"reconocer", t:"Buscas piso en dos móviles distintos y el orden de los anuncios no coincide. ¿Qué es lo más razonable pensar?", f:["Reglamento (UE) 2022/2065, de Servicios Digitales, artículo 27", "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32022R2065"], o:[
  ["Cada móvil guarda una versión distinta de la web y uno no se ha actualizado",0,"Puede ocurrir, pero descarta sin mirarla la causa más habitual en estos portales."],
  ["Algo ordena los resultados; miraré si explica con qué criterios",2,"Eso es reconocer: detectas el orden y buscas la regla. Las plataformas en línea deben explicar en sus condiciones los parámetros principales de sus recomendaciones."],
  ["La app me escucha por el micrófono y adapta los anuncios a lo que hablo",0,"No hace falta escuchar para personalizar: bastan búsquedas, ubicación y clics."]]},
 {c:"reconocer", t:"¿En cuál de estas situaciones es más probable que un sistema te haya clasificado sin avisarte de forma visible?", f:["Tribunal de Justicia de la UE, asunto C-634/21 (SCHUFA)", "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62021CJ0634"], o:[
  ["Al hablar con un chatbot que avisa de que es una IA",0,"El chatbot es el caso visible. La clasificación suele ocurrir donde no hay conversación."],
  ["Al pedir un préstamo y recibir solo un sí o un no",2,"La puntuación ocurre por detrás y llega a ti como un sí o un no."],
  ["Al escribir y ver que el corrector subraya una palabra",1,"Ahí hay un sistema automático, aunque trabaja sobre el texto y lo ves actuar."]]},
 {c:"juzgar", t:"Un asistente de IA te da una cifra exacta y un enlace que no se abre. ¿Qué haces?", f:["DigComp 3.0, competencia 1.2", "https://doi.org/10.2760/0001149"], o:[
  ["La uso: una cifra tan precisa será correcta",0,"La precisión aparente no prueba nada. Estos sistemas producen resultados plausibles que pueden ser inexactos."],
  ["Dejo de usar la IA para todo, por prudencia",1,"Evitas este error, pero también renuncias a usos en los que sí puedes comprobar."],
  ["Busco la cifra en la fuente original y, si no aparece, no la uso",2,"Compruebas en origen y aceptas quedarte sin el dato. Es la conducta más sólida."]]},
 {c:"juzgar", t:"Llevas meses delegando en una IA la redacción de tus informes. ¿Qué señal debería preocuparte más?", f:["AI Competencies Across the Learning Continuum, AAMC, 2026, en inglés", "https://www.aamc.org/about-us/medical-education/cbme/publication/ai-competencies-across-learning-continuum"], o:[
  ["Que ya no sabría detectar un error en lo que escribe",2,"Es la pérdida de destreza: si no puedes supervisar, la supervisión humana es solo un nombre."],
  ["Que todos mis textos suenan parecidos",1,"Es un defecto del resultado y se puede corregir. El riesgo mayor es que ya no puedas juzgarlo tú."],
  ["Que otras personas del equipo usan un modelo distinto del mío",0,"El modelo ajeno no dice nada sobre tu capacidad de revisar el tuyo."]]},
 {c:"cuidar", t:"Una app te pide acceso a tus contactos para «encontrar amistades». ¿A quién afecta tu respuesta?", f:["Marwick y boyd (2014), sobre la privacidad en red, en inglés", "https://doi.org/10.1177/1461444814543995"], o:[
  ["A mí, porque soy quien acepta y quien asume el riesgo",0,"Cada contacto es dato de otra persona que no ha podido opinar."],
  ["A mí y a las personas de mi agenda, usen o no la app",2,"La privacidad es también relacional: tu permiso habla por otras personas."],
  ["A nadie, mientras la app sea conocida y tenga buenas valoraciones",0,"Que sea conocida no cambia de quién son los datos."]]},
 {c:"cuidar", t:"Quieres que un agente de IA gestione tu correo durante un viaje. ¿Qué configuración eliges?", f:["Decálogo de la AEPD para delegar tareas en asistentes y agentes de IA", "https://www.aepd.es/prensa-y-comunicacion/notas-de-prensa/la-aepd-publica-un-decalogo-para-delegar-tareas-en-asistentes"], o:[
  ["Permiso total durante el viaje, y a la vuelta reviso lo que ha hecho",0,"Un error del agente se convertiría en un correo enviado o un archivo compartido."],
  ["Que lea y prepare borradores, pero no envíe sin mi permiso",2,"Permisos mínimos y confirmación en lo importante, como recomienda la AEPD."],
  ["Permiso total, pero avisando antes a mis contactos",1,"Avisar es considerado, aunque no reduce el daño posible."]]},
 {c:"reclamar", t:"Te deniegan una ayuda y la carta solo dice «no cumple requisitos». ¿Cuál es tu primer paso?", f:["Ley 39/2015, artículo 35", "https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565#a35"], o:[
  ["Pedir por escrito los motivos, preguntar si intervino un sistema automático y vigilar el plazo de recurso",2,"Dos vías a la vez: información y recurso. Pedir explicaciones no detiene necesariamente el plazo."],
  ["Volver a presentar la misma solicitud, esta vez con los documentos mejor explicados",1,"A veces funciona, pero puede hacerte perder el plazo para recurrir."],
  ["Buscar otra ayuda: si lo decidió un ordenador, no hay a quién reclamar",0,"Quien usa el sistema sigue siendo responsable de la decisión."]]},
 {c:"reclamar", t:"El Reglamento europeo de protección de datos te protege frente a decisiones automatizadas. ¿Con qué alcance?", f:["Reglamento (UE) 2016/679, General de Protección de Datos, artículo 22", "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679"], o:[
  ["Prohíbe que una empresa o una administración use algoritmos para decidir sobre personas",0,"No. Regula un tipo concreto de decisiones y admite excepciones."],
  ["Cubre las decisiones solo automatizadas que te afectan mucho, con excepciones",2,"Ese es el alcance. En varias de las excepciones conservas el derecho a la intervención humana y a impugnar."],
  ["Me garantiza ver el código fuente de los programas que deciden sobre mí",0,"Ese derecho no nace ahí. El caso BOSCO se ganó por la ley de transparencia."]]},
 {c:"deliberar", t:"Un sistema reparte plazas escolares y acierta en el 95 % de los casos. Alguien dice: «Entonces es justo». ¿Qué respondes?", o:[
  ["Sí: un 95 % es muchísimo, más de lo que acertaría una persona",0,"Un promedio puede esconder que casi todos los errores caen sobre las mismas familias."],
  ["¿Sobre quién recae el 5 % de errores y quién decidió qué es acertar?",2,"Dos preguntas políticas dentro de una cifra técnica."],
  ["No: esto no debería decidirse con un porcentaje",1,"Es una posición defendible, pero necesita una razón: ¿qué tiene esta decisión que la haga indelegable?"]]},
 {c:"deliberar", t:"En una reunión vecinal se propone usar cámaras con IA. Tú estás en contra. ¿Qué aporta más al debate?", o:[
  ["Explicar qué me haría cambiar de opinión y pedir lo mismo a la otra parte",2,"Conviertes dos bandos en una lista de condiciones que se pueden discutir."],
  ["Repetir mis argumentos sobre el peligro hasta que los acepten",0,"Insistir no añade razones."],
  ["Pedir que se vote cuanto antes para no alargar una reunión que ya dura demasiado",1,"Cierra el asunto, pero sin saber qué se ha decidido exactamente."]]},
 {c:"transformar", t:"Tu ayuntamiento va a comprar un sistema para priorizar inspecciones. ¿Cuándo tiene más efecto participar?", o:[
  ["Cuando aparezcan los primeros errores y se pueda demostrar el daño",1,"Sirve, pero el contrato y los criterios ya estarán fijados."],
  ["Antes de contratar, cuando se redactan los requisitos",2,"Ahí se decide qué se mide, qué se audita y a quién se consulta."],
  ["Al final: es una cuestión técnica que deben resolver especialistas",0,"Decidir a quién se inspecciona primero es una decisión pública."]]},
 {c:"transformar", t:"¿Qué cambia más las reglas de un algoritmo público?", f:["Nota del Consejo General del Poder Judicial sobre la sentencia del caso BOSCO", "https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/Noticias-Judiciales/ci.El-Tribunal-Supremo-condena-a-la-Administracion-a-facilitar-a-una-Fundacion-Ciudadana-el-codigo-fuente-de-la-aplicacion-informatica-que-acredita-a-los-beneficiarios-del-bono-social-electrico.formato2"], o:[
  ["Que muchas personas dejen de usar el servicio a la vez",0,"Quien depende del servicio no puede abandonarlo."],
  ["Que una queja se comparta mucho en redes y llegue a la prensa",1,"Da visibilidad. Sin una petición concreta y un destinatario suele quedarse ahí."],
  ["Que una organización pida información, documente casos y proponga garantías",2,"Así avanzó el caso BOSCO: una petición de acceso y años de recursos hasta el Supremo."]]}
];

const CASOS=[
 ["Te quedan cuatro días para recurrir y aún no han contestado a tu solicitud de información. ¿Qué haces?",[["Recurrir ya y aportar la respuesta cuando llegue",1,"El plazo de recurso sigue corriendo: pedir información no lo detiene por sí mismo."],["Esperar la respuesta para recurrir mejor",0,"Puedes quedarte sin recurso. Pedir información no detiene el plazo por sí mismo."],["Enviar otra vez la solicitud para ganar tiempo",0,"Repetir la solicitud no te da más días para recurrir."]]],
 ["Te contestan: «Lo decidió el sistema». ¿Qué pides ahora?",[["Que borren todos los datos que tienen sobre mí",0,"Borrar datos no cambia la decisión y puede dejarte sin pruebas."],["Que la revise una persona que pueda cambiarla",1,"La revisión sirve si quien la hace tiene capacidad para corregir el resultado."],["Que me envíen el código fuente completo del programa",0,"Puede interesar en otros casos, pero no hace que nadie revise el tuyo."]]],
 ["El banco dice que no puede explicarte la decisión porque el programa es de otra empresa. ¿A quién reclamas?",[["A la empresa que fabricó el programa",0,"Tu relación es con el banco. Quien usa el sistema responde de la decisión."],["A nadie, porque ninguno de los dos decide",0,"Alguien eligió usar ese sistema para decidir sobre ti: el banco."],["Al banco",1,"Quien usa el sistema para decidir sobre ti sigue siendo responsable, aunque lo haya comprado."]]]
];

const CLAIMS = [
 ["En 2025 el Tribunal Supremo dio la razón a quienes pedían el código de BOSCO, el programa que comprueba quién cumple los requisitos del bono social eléctrico.",true,"Sentencia de 11 de septiembre de 2025, recurso 7878/2024. La petición partió de la fundación Civio.","https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/Noticias-Judiciales/ci.El-Tribunal-Supremo-condena-a-la-Administracion-a-facilitar-a-una-Fundacion-Ciudadana-el-codigo-fuente-de-la-aplicacion-informatica-que-acredita-a-los-beneficiarios-del-bono-social-electrico.formato2","Consejo General del Poder Judicial"],
 ["El Reglamento General de Protección de Datos prohíbe todas las decisiones automatizadas.",false,"Hay excepciones: contrato, consentimiento explícito o autorización legal, con garantías.","https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-no-ser-objeto-de-decisiones-individuales","AEPD"],
 ["En la Unión Europea está prohibido usar IA en los centros educativos para reconocer las emociones del alumnado, salvo por motivos médicos o de seguridad.",true,"Es el artículo 5.1.f del Reglamento de IA, que se aplica desde el 2 de febrero de 2025. La AEPD lo recuerda en su guía para el ámbito educativo.","https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:02024R1689-20260727","Reglamento (UE) 2024/1689"],
 ["Las estadísticas europeas ya muestran que la IA destruye empleo en el conjunto de la economía.",false,"Un informe del centro científico de la Comisión Europea, con datos hasta 2025, no ve una pérdida general de puestos. Tampoco la descarta para cuando la IA se use más.","https://doi.org/10.2760/7588639","AI and Skills, JRC, 2026, página 17 (en inglés)"],
 ["Si un asistente de IA responde con seguridad, es que ha comprobado la respuesta.",false,"El tono no informa de la comprobación. DigComp 3.0 pide reconocer que un resultado puede ser inexacto aunque parezca plausible.","https://doi.org/10.2760/0001149","DigComp 3.0, competencia 1.2"],
 ["La Comisión Europea ha multado a una red social por su diseño adictivo.",true,"A TikTok, con 1.910 millones de euros, el 17 de diciembre de 2026.","https://digital-strategy.ec.europa.eu/en/news/commission-fines-tiktok-eur191-billion-breaching-digital-services-act","Comisión Europea"],
 ["En 2026 ya se aplicaban en la UE todas las obligaciones para la IA de alto riesgo en empleo y ayudas públicas.",false,"Se aplazaron al 2 de diciembre de 2027.","https://www.boe.es/doue/2026/1744/L00001-00041.pdf","Reglamento (UE) 2026/1744"],
 ["En España, una persona contratada antes de octubre de 2026 puede pedir a su empresa información sobre los algoritmos que afectan a su trabajo.",true,"Real Decreto 723/2026. La empresa tiene un máximo de 30 días hábiles, o de 10 en los contratos de menos de cuatro semanas vigentes el 19 de noviembre de 2026.","https://www.boe.es/buscar/act.php?id=BOE-A-2026-19200#dt","BOE"]
];

const POSTS = [
 ["Vivienda","Guía para leer un contrato de alquiler sin sustos"],["Deporte","La remontada en el último minuto, desde la grada"],["Salud","Qué dice la ciencia sobre dormir seis horas"],["Humor","Mi gato ha aprendido a abrir la nevera"],["Política","Lo que se vota esta semana, en dos minutos"],
 ["Vivienda","Este barrio ha subido un 30 % y nadie sabe por qué"],["Deporte","Rutina de fuerza sin material"],["Salud","Tres señales de que tu cansancio no es normal"],["Humor","Audios de mi madre, volumen 14"],["Política","El vídeo que el alcalde no quiere que veas"],
 ["Vivienda","Compartir piso a los 50"],["Deporte","El fichaje que nadie esperaba"],["Salud","Ansiedad: cómo pedir la primera cita"],["Humor","Traducimos correos de oficina"],["Política","Dos personas opuestas hablan de impuestos"],
 ["Vivienda","Reformas baratas que salen caras"],["Deporte","Maratón a los 70"],["Salud","Leer una analítica paso a paso"],["Humor","Refranes que no resisten 2026"],["Política","Quién financia las campañas"],
 ["Vivienda","Avales públicos: quién puede pedirlos"],["Deporte","Ajedrez rápido en el parque"],["Salud","Cocinar con poca sal"],["Humor","Examen de conducir narrado como fútbol"],["Política","Así funciona una comisión parlamentaria"]
];
const TEMAS=["Vivienda","Deporte","Salud","Humor","Política"];
const DEDUCE={Vivienda:"que quizá estás buscando casa o te preocupa pagarla",Deporte:"tu edad aproximada y a qué horas tienes tiempo libre",Salud:"que tú o alguien cercano podría tener un problema de salud",Humor:"que entras para desconectar, y a qué horas lo haces",Política:"una orientación ideológica probable"};

const GENTE=[["Nadia",300,185],["Iván",190,130],["Lola",405,120],["Omar",215,255],["Pau",400,250],["Rosa",80,85],["Tere",75,205],["Unai",300,45],["Vera",520,65],["Wil",535,190],["Zoe",500,300],["Abel",105,315]];
const LAZOS=[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[1,7],[2,7],[2,8],[2,9],[3,6],[3,11],[4,9],[4,10],[5,6],[6,11],[8,9],[9,10],[5,7],[7,8]];

const GARANT=[
 ["registro","Registro público",1,"Ficha pública con finalidad, criterios y responsable."],
 ["explica","Explicación en cada carta",2,"Motivos comprensibles en cada decisión."],
 ["humana","Revisión humana con poder de cambiar",3,"Una persona puede corregir el resultado."],
 ["auditoria","Auditoría externa anual",3,"Alguien independiente comprueba datos y errores."],
 ["minimos","Datos mínimos",1,"Solo se pide lo necesario."],
 ["prueba","Prueba previa con quienes lo usarán",2,"Se ensaya con familias reales antes de abrir."],
 ["incid","Canal de incidencias",1,"Un lugar para avisar de fallos, con respuesta."],
 ["presencial","Vía presencial y telefónica",2,"Nadie queda fuera por no usar internet."]
];
const SUCESOS=[
 ["Rosa no tiene internet y se le pasa el plazo.",["presencial"],"Ofreces ventanilla y teléfono: Rosa llega a tiempo.","Rosa queda fuera sin que nadie se entere."],
 ["El sistema confunde dos expedientes con el mismo nombre.",["humana"],"Una persona lo ve y corrige la decisión.","El error queda firmado. No hay quien pueda cambiarlo."],
 ["Una periodista pregunta qué criterios usa.",["registro","explica"],"La respuesta ya era pública.","El ayuntamiento tarda meses en contestar y se pierde confianza."],
 ["Suben los alquileres y el modelo sigue con los datos de hace dos años.",["auditoria"],"La auditoría detecta el desfase y obliga a actualizar.","El sistema funciona «bien» y reparte mal."],
 ["Se filtra la base de datos. El formulario pedía la nacionalidad sin necesitarla.",["minimos"],"Ese dato no estaba: el daño es menor.","Queda expuesto un dato que nunca hizo falta."],
 ["La casilla «unidad de convivencia» no prevé a las familias monoparentales.",["prueba","incid"],"El problema aparece pronto y se reescribe la casilla.","Muchas marcan mal y pierden la ayuda."]
];

const RETOS=[
 ["reconocer","Cuenta cuántas veces hoy una pantalla te propone algo que no has buscado."],
 ["juzgar","Pide a una IA algo que sepas muy bien y busca su primer error."],
 ["cuidar","Quita a una app un permiso que no necesite."],
 ["reclamar","Localiza el correo de protección de datos de tu banco o tu compañía de luz."],
 ["deliberar","Pregunta a alguien qué decisión nunca dejaría en manos de una máquina. Escucha sin replicar."],
 ["transformar","Busca si tu ayuntamiento publica un registro de los algoritmos que usa."],
 ["reconocer","Desactiva las recomendaciones personalizadas de una app durante un día."],
 ["juzgar","Antes de compartir una noticia, encuentra quién la publicó primero."],
 ["cuidar","Pide permiso antes de subir una foto en la que salga otra persona."],
 ["reclamar","Pregunta en tu trabajo si algún sistema automático asigna turnos o tareas."],
 ["deliberar","Defiende durante dos minutos la opinión contraria a la tuya sobre las cámaras con IA."],
 ["transformar","Escribe en una frase la garantía que exigirías a cualquier algoritmo público."]
];

const FUENTES=[
 ["DigComp 3.0, marco europeo de competencias digitales. Comisión Europea (JRC). Traducción de Somos Digital.","https://doi.org/10.2760/0001149","Marco de referencia"],
 ["AILit, alfabetización en IA para educación primaria y secundaria. OCDE y Comisión Europea, 2026.","https://doi.org/10.1787/65cd27d4-en","Marco de referencia"],
 ["Cómo preparar a los alumnos para la era de la IA. Edición en español de AILit, publicada por el propio proyecto, 2026. De ella salen los nombres de los dominios.","https://ailiteracyframework.org/pdfs/framework_pdf/AILF_es.pdf","Marco de referencia"],
 ["Marco de competencias para estudiantes en materia de IA. UNESCO, 2025 (original en inglés, de 2024). Doce bloques en tres niveles. Uno trata de la ciudadanía en la era de la IA.","https://doi.org/10.54675/EKCU4552","Marco de referencia"],
 ["Marco de competencias para docentes en materia de IA. UNESCO, 2025 (original en inglés, de 2024). Quince bloques en tres niveles. El más alto propone debatir los derechos y las obligaciones de la ciudadanía en la era de la IA.","https://doi.org/10.54675/AQKZ9414","Marco de referencia"],
 ["Conclusiones del Consejo de la UE sobre capacidades y competencias para interactuar con la IA (ST 15402/26), 19 de noviembre de 2026. Piden, entre otras, saber verificar resultados y reconocer cuándo no usar la IA. Son orientaciones políticas para los Estados, no obligaciones para la ciudadanía.","https://data.consilium.europa.eu/doc/document/ST-15402-2026-INIT/es/pdf","Marco de referencia"],
 ["Recomendación CM/Rec(2026)12 sobre alfabetización en IA. Comité de Ministros del Consejo de Europa, 2 de septiembre de 2026. Presta atención especial a la dimensión humana de la IA. Entre sus principios están impugnar decisiones y participar en cómo se usa. No obliga. En inglés.","https://rm.coe.int/48802cde8e","Marco de referencia"],
 ["Bases educativas más sólidas para todos en la era de la IA. Comunicación de la Comisión Europea, COM(2026) 770, 5 de noviembre de 2026. Anuncia planes, entre ellos probar un certificado de alfabetización en IA. No obliga.","https://data.consilium.europa.eu/doc/document/ST-15439-2026-INIT/es/pdf","Contexto"],
 ["AI and Skills. Comisión Europea (JRC), 2026. Qué se sabe del uso de la IA en el trabajo y de sus efectos en el empleo, con datos hasta 2025. En inglés.","https://doi.org/10.2760/7588639","Contexto"],
 ["Digital Monitoring, Algorithmic Management and the Platformisation of Work in Europe. Comisión Europea (JRC), 2025. Encuesta AIM-WORK a 70.316 personas de los 27 países de la UE. En inglés.","https://doi.org/10.2760/9406086","Contexto"],
 ["Changing landscape of skills in the age of AI. Fundación Europea de Formación (ETF), 2026. Trata del empleo, pero describe la alfabetización en IA también como una capacidad cívica. En inglés.","https://doi.org/10.2816/7083675","Contexto"],
 ["AISHA, proyecto que prepara la European AI Skills Academy, cofinanciado por el programa Europa Digital (2026-2030). Se centra en la formación para el empleo y no es una institución de la UE. A 29 de diciembre de 2026 no hemos encontrado publicado el marco de competencias que anuncia.","https://aisha-net.eu/","Contexto"],
 ["AI Competencies Across the Learning Continuum. AAMC, 2026. Hecho para medicina: aquí solo inspira la idea de niveles y la pérdida de destreza.","https://www.aamc.org/about-us/medical-education/cbme/publication/ai-competencies-across-learning-continuum","Inspiración"],
 ["Future of Jobs Report 2027. Foro Económico Mundial, 2026. Encuesta a 1.568 empresas.","https://www.weforum.org/publications/the-future-of-jobs-report-2027/","Contexto"],
 ["Derecho a no ser objeto de decisiones individuales automatizadas. AEPD.","https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-no-ser-objeto-de-decisiones-individuales","Derechos"],
 ["Canal prioritario para pedir la retirada urgente de fotos o vídeos sexuales o violentos difundidos sin permiso. AEPD.","https://www.aepd.es/preguntas-frecuentes/15-canal-prioritario-para-contenidos-sensibles-en-internet","Derechos"],
 ["Reclamaciones sobre servicios digitales. CNMC. Recoge las que tratan del Reglamento de Servicios Digitales, pero no resuelve casos individuales.","https://cnmc.es/sectores-que-regulamos/servicios-digitales-dsa/reclamaciones","Derechos"],
 ["Sexting. INCIBE. Qué hacer si se difunden imágenes íntimas: guardar pruebas, pedir la retirada y denunciar.","https://www.incibe.es/menores/tematicas/sexting","Derechos"]
];
FUENTES.push(
 ["Orientaciones para la integración de la inteligencia artificial en los centros educativos. INTEF, Ministerio de Educación, Formación Profesional y Deportes, 2026. Son recomendaciones: manda lo que regule cada Administración educativa.","https://intef.es/Noticias/orientaciones-integracion-ia/","Aula"],
 ["Guía sobre el uso de la inteligencia artificial en el ámbito educativo, versión 2.0. INTEF, Ministerio de Educación, Formación Profesional y Deportes, septiembre de 2026. De aquí vienen la declaración de uso y el semáforo, que la guía toma de Perkins y otras tres personas (2024). Son recomendaciones.","https://intef.es/Noticias/nueva-version-de-la-guia-sobre-el-uso-de-la-inteligencia-artificial-en-el-ambito-educativo/","Aula"],
 ["Real Decreto 217/2022, enseñanzas mínimas de la ESO, dentro de la LOMLOE. De su anexo I, el Perfil de salida, salen los descriptores de las sesiones de secundaria.","https://www.boe.es/buscar/act.php?id=BOE-A-2022-4975","Aula"],
 ["Karatsiori, Atenas, Nerantzi y Abegglen (2026). To be (or not to be) a global citizen in an algorithmic world? Publicado con licencia CC BY 4.0. De su tabla 2 parte, adaptada y resumida, la autoevaluación de instituciones.","https://doi.org/10.1007/s11159-025-10183-0","Aula"],
 ["Rizal y otras seis personas (2026). Artificial Intelligence for Health Citizenship Education. De aquí viene la sesión en cuatro fases. Estudio correlacional con 210 estudiantes de Indonesia: no demuestra que el método cause mejoras.","https://doi.org/10.59543/jidmis.v3.1414","Aula"],
 ["Tleugazina, Ibrayeva y Nigmatullina (2026). The Rise of Uncertainty. Propone la competencia de interfaz como parte de la madurez digital. Es una propuesta teórica.","https://doi.org/10.1007/978-3-032-31407-9_26","Juzgar"],
 ["Berra, Arezki y Ben Hichou (2026). Learning-Based Algorithms and NLP for Adaptive E-Participation in Smart Cities.","https://doi.org/10.3390/a19111000","Participación"],
 ["Rafiq, Afzal, Niaz y Ul Ain (2026). Media and Information Literacy in Education: A Bibliometric Analysis.","https://doi.org/10.13187/ijmil.2026.1.86","Contexto"]
);
/* De dónde viene el enfoque. l: obras de las que sale una idea de la web. a: obras que solo respaldan un dato; sus fuentes van junto a cada pregunta o laboratorio.
   En cada una: t, autoría, año y título; r, revista; u, enlace; d, qué se tomó de ella. Una obra que use la web va aquí o en FUENTES: prueba-fuentes.js lo comprueba. */
const ORIGEN={t:"De dónde viene el enfoque",
 p:"Llamamos ciudadanía algorítmica a dos cosas a la vez: la condición de quien es clasificado por algoritmos, y la capacidad, individual y colectiva, de comprenderlos, cuestionarlos, reclamar ante ellos y participar en su gobierno. La idea no es nuestra. Estas obras inspiraron el enfoque, las preguntas y parte de los laboratorios; la última es un antecedente. La síntesis es nuestra, y sus posibles errores también.",
 l:[
  {t:"Innerarity, Saura García y Calvo (2026). Democracia algorítmica: retos éticos y políticos de la participación ciudadana y la opinión pública en una sociedad hiperdigitalizada",r:"Recerca. Revista de Pensament i Anàlisi, 31(2), 1-19",u:"https://doi.org/10.6035/recerca.10065",d:"De aquí viene el punto de partida: los algoritmos no son solo herramientas de la democracia, sino la infraestructura que organiza la participación."},
  {t:"Cheney-Lippold (2016). Jus Algoritmi: How the National Security Agency Remade Citizenship",r:"International Journal of Communication, 10, 1721-1742",u:"https://ijoc.org/index.php/ijoc/article/download/4480/1618",d:"Explica cómo la NSA trataba a una persona como extranjera si sus datos lo indicaban con un 51 % de confianza. De aquí viene la otra mitad de la idea: la ciudadanía que un sistema te asigna. En inglés."},
  {t:"Betancourt Durango y otras tres personas (2026). Responsabilidad prospectiva ciudadana en sociedades algorítmicamente mediadas",r:"Nuevo Derecho, 22(39), 9-46",u:"https://doi.org/10.25057/2500672x.2038",d:"Sus seis principios nos sirvieron para contrastar las seis competencias; la correspondencia es nuestra. Advierte de que esa responsabilidad no es alfabetización digital, sino una categoría moral y política."},
  {t:"Boichak y Kasianenko (2026). Playful digital citizenship in wartime",r:"New Media & Society, 28(7), 3004-3028",u:"https://doi.org/10.1177/14614448261445078",d:"Estudia cómo el humor y el juego en redes responden a la desinformación durante la invasión rusa de Ucrania. De aquí viene la idea de una ciudadanía que se ejerce, también jugando. En inglés."},
  {t:"Koc-Michalska y otras tres personas (2026). A brave new democracy",r:"New Media & Society, 28(7), 2803-2811",u:"https://doi.org/10.1177/14614448261445072",d:"Repasa qué hacen las redes, los algoritmos y la IA con la política y la ciudadanía. Recoge el «dividendo del mentiroso», término de Chesney y Citron (2019): si todo puede ser falso, también se puede negar lo verdadero. De ahí sale la pregunta de Juzgar. En inglés."},
  {t:"Madorrán Ayerra y de Cock de Rameyen (2026). Arrimar el hombro: participación ciudadana frente al giro algorítmico de la política",r:"Recerca. Revista de Pensament i Anàlisi, 31(2), 1-29",u:"https://doi.org/10.6035/recerca.9279",d:"Defiende el encuentro cara a cara para deliberar. Por eso el tercer nivel de cada competencia ocurre fuera de la pantalla."},
  {t:"Simchon y otras cuatro personas (2025). A signal detection theory meta-analysis of psychological inoculation against misinformation",r:"Current Opinion in Psychology, 67, 102194",u:"https://doi.org/10.1016/j.copsyc.2025.102194",d:"Reanaliza 33 experimentos con 37.025 participantes: los juegos y vídeos que previenen contra la manipulación ayudaron a distinguir las noticias fiables sin aumentar la desconfianza. Solo hemos leído el resumen. En inglés."},
  {t:"Seabrooke, Modirrousta-Galian y Higham (2025). Re-examining the bad news game",r:"Psychonomic Bulletin & Review, 33(1), 13",u:"https://doi.org/10.3758/s13423-025-02827-x",d:"Con 150 participantes de nacionalidad india, el juego Bad News no mejoró esa distinción. Por eso «¿Cuánto te fías de ti?» cuenta aparte las falsas que creíste y las verdaderas que descartaste. Solo hemos leído el resumen. En inglés."},
  {t:"Amendola y otras cuatro personas (2026). Algorithmic Citizenship and Educational Processes",r:"Journal of Inclusive Methodology and Technology in Learning and Teaching, 6(1)",u:"https://www.inclusiveteaching.it/index.php/inclusiveteaching/article/download/521/504",d:"Antecedente: propone seis dimensiones de alfabetización para la ciudadanía algorítmica, una de ellas sobre derechos, y no define niveles. En inglés."}
 ],
 x:"Otras obras no inspiraron la web, pero respaldan un dato de alguna pregunta o laboratorio:",y:"De ellas hemos leído el resumen o la parte citada.",
 a:[
  {t:"Nickerson (1998). Confirmation bias: A ubiquitous phenomenon in many guises",r:"Review of General Psychology, 2(2), 175-220",u:"https://doi.org/10.1037/1089-2680.2.2.175",d:"Revisa las pruebas del sesgo de confirmación: buscar o interpretar los datos a favor de lo que ya se cree. En inglés."},
  {t:"Marwick y boyd (2014). Networked privacy: How teenagers negotiate context in social media",r:"New Media & Society, 16(7), 1051-1067",u:"https://doi.org/10.1177/1461444814543995",d:"Explica que en las redes la privacidad no depende solo de cada persona, porque otras también comparten información sobre ella. En inglés."},
  {t:"Lum e Isaac (2016). To predict and serve?",r:"Significance, 13(5), 14-19",u:"https://doi.org/10.1111/j.1740-9713.2016.00960.x",d:"Qué pasa cuando un sistema de predicción policial aprende de datos sesgados. En inglés."},
  {t:"Barocas, Hardt y Narayanan (2023). Fairness and machine learning",r:"MIT Press, capítulo «Classification»",u:"https://fairmlbook.org/classification.html",d:"Demuestra que varias ideas de justicia no se pueden cumplir a la vez cuando los grupos parten de situaciones distintas. En inglés."},
  {t:"Mai y otras tres personas (2023). Warning: Humans cannot reliably detect speech deepfakes",r:"PLoS ONE, 18(8), e0285333",u:"https://doi.org/10.1371/journal.pone.0285333",d:"Pidieron a 529 personas que distinguieran voces reales y voces hechas con IA. Detectaron las falsas el 73 % de las veces. En inglés."},
  {t:"Sharma y otras 18 personas (2024). Towards understanding sycophancy in language models",r:"International Conference on Learning Representations",u:"https://doi.org/10.48550/arXiv.2310.13548",d:"Cinco asistentes de IA tendían a responder lo que encajaba con la opinión de quien preguntaba, aunque no fuera cierto. Es un estudio de Anthropic, una empresa que desarrolla estos asistentes. En inglés."}
 ]};
const WEF=[["Alfabetización en IA",53],["Pensamiento analítico y sistémico",45],["Curiosidad y aprendizaje permanente",39],["Escucha activa y empatía",30],["Ética empresarial y gobernanza",29]];

/* Lo que pide la UE en 2026 y lo que se sabe del trabajo. Puntos de ST 15402/26, leído entero el 29-12-2026: no menciona quejas, recursos ni explicaciones. En el mismo orden que C.
   CM/Rec(2026)12, del Consejo de Europa: leída entera el 30-12-2026. Los puntos 24 y 30 son de su anexo. */
const PIDE={t:"Qué pide la UE, y qué falta",
 p:`El Consejo de la UE, que reúne a los Gobiernos, aprobó el 19 de noviembre de 2026 unas <a href="https://data.consilium.europa.eu/doc/document/ST-15402-2026-INIT/es/pdf" target="_blank" rel="noopener">conclusiones sobre competencias en IA</a>. No obligan: orientan a los Estados. Según nuestra lectura, tocan cuatro de las seis competencias.`,
 h:["Competencia","Qué pide el Consejo","Punto"],
 l:[["«Comprensión algorítmica», y capacidad para evaluar los efectos, los resultados y los límites de la IA.","10"],
  ["Verificar lo que genera la IA y reconocer cuándo no usarla.","11"],
  ["Entender qué implica compartir datos con la IA y cómo afecta a la sociedad y al medio ambiente.","11 y 20"],
  ["Sin equivalente directo",""],["Sin equivalente directo",""],
  ["Crear, diseñar y dar forma a la IA. No habla de participar en sus reglas.","11"]],
 n:`<b>El hueco se repite: el texto no menciona cómo reclamar, recurrir ni pedir explicaciones de una decisión.</b> También pide a la Comisión marcos de alfabetización en IA para otras etapas de la vida, a partir de AILit, que es escolar (punto 50). La Comisión, por su parte, quiere probar un <a href="https://data.consilium.europa.eu/doc/document/ST-15439-2026-INIT/es/pdf" target="_blank" rel="noopener">certificado de alfabetización en IA</a> para el alumnado desde el curso 2027/2028, basado en AILit. Es un plan, no una norma.</p><p>El Consejo de Europa, que no es la UE y al que pertenece España, da un paso más. Su <a href="https://rm.coe.int/48802cde8e" target="_blank" rel="noopener">recomendación sobre alfabetización en IA</a>, de 2 de septiembre de 2026, tampoco obliga. Pero incluye dos principios que el texto de la UE no recoge. Las personas deberían conocer las vías para impugnar una decisión en la que interviene la IA y obtener reparación, y poder usarlas (anexo, punto 24). También deberían poder participar en si la IA se usa, cuándo y cómo (anexo, punto 30). Se dirige a los Gobiernos y no explica cómo hacerlo: eso es lo que intenta esta web.`};
const TRABAJO=`<p>En el trabajo, los algoritmos no solo ayudan: también dirigen. En la UE, el 30 % de las personas trabajadoras había usado IA para trabajar en el último año, y al 24 % un sistema automático le asigna el horario. España está entre los países donde más se gestiona con algoritmos (<a href="https://doi.org/10.2760/9406086" target="_blank" rel="noopener">encuesta AIM-WORK</a>, 2024 y 2025). Ahí no basta con saber usar la IA: conviene <a href="#norma">saber qué puedes pedir</a>.</p><p>Sobre el empleo, un informe del centro científico de la Comisión, con datos hasta 2025, no ve una pérdida general de puestos. Avisa de que es pronto para saber qué pasará cuando la IA se use más (<a href="https://doi.org/10.2760/7588639" target="_blank" rel="noopener">AI and Skills</a>, 2026).</p><p>Si una empresa o una administración usa IA, debe tomar medidas para apoyar que la entienda el personal que la maneja. Lo pide el artículo 4 del Reglamento de IA desde febrero de 2025. En julio de 2026 la obligación se suavizó: antes hablaba de «un nivel suficiente» y ahora aclara que no hay que garantizar un nivel concreto a nadie (<a href="https://www.boe.es/doue/2026/1744/L00001-00041.pdf#page=16" target="_blank" rel="noopener">Reglamento (UE) 2026/1744</a>, página 16). A 30 de diciembre de 2026, en España falta la ley que concrete quién lo vigila y cómo se sanciona (<a href="#agenda">Agenda</a>, novedad del 6 de octubre).</p><p>Con un contrato laboral tienes algo más concreto. Si cambia tu puesto, la empresa debe pagarte la formación que necesites para adaptarte (<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a23" target="_blank" rel="noopener">Estatuto de los Trabajadores</a>, artículo 23.1.d). Creemos que también vale cuando el cambio es la llegada de una IA, pero falta la revisión jurídica. Lo tienes en <a href="#norma">¿Qué norma me protege?</a>, en el caso de un cambio de tareas o un despido.</p>`;

const AULA={
 espejo:{t:"Quién nos clasifica",o:["Mirad qué apps habéis abierto hoy y apostad cuáles os ordenan el contenido.","¿Qué dedujo el sistema que nadie le había dicho? ¿Qué señal pesó más: lo que tocasteis o lo que tardasteis?","Escribid una regla que añadiríais a vuestra app más usada."]},
 calibrar:{t:"Saber cuánto sabemos",o:["Cada persona anota cuántas acertará de ocho antes de empezar.","¿Dónde hubo más errores: creer lo falso o descartar lo verdadero? ¿Qué os dio seguridad sin motivo?","Escribid qué comprobaréis la próxima vez antes de compartir."]},
 red:{t:"Mis datos hablan de ti",o:["¿Cuántas apps vuestras tienen acceso a los contactos? Miradlo en los ajustes.","¿Tenía Nadia alguna forma de protegerse sola? ¿Quién debería protegerla?","Escribid un acuerdo de grupo sobre fotos o contactos."]},
 carta:{t:"Pedir explicaciones",o:["Poned en común una decisión que nadie os explicó.","¿Qué parte de la solicitud sería más difícil de negar? ¿Qué falta para vuestro caso?","Escribid a quién acompañaríais a presentar una solicitud."]},
 linea:{t:"A quién dejamos fuera",o:["Votad a mano alzada: ¿la misma línea para los dos barrios, sí o no?","Defended la postura contraria a la que votasteis. ¿Qué os haría cambiar de opinión?","Volved a votar y escribid la mejor razón que oísteis de la otra parte."]},
 asamblea:{t:"Diseñar un algoritmo público",o:["Buscad un trámite de vuestro municipio que ya use una decisión automática, o que podría usarla.","¿Quién no está en esta mesa y saldría perdiendo con vuestro diseño?","Decidid a qué persona u organismo real enviaríais la ficha."]}
};
const ESPEJO=[
 ["Voz","¿Quién participa en decidir qué herramientas de IA se usan, y quién nunca ha sido consultado?","Actas o acuerdos en los que conste esa participación."],
 ["Autonomía","¿La IA apoya el diálogo y el criterio propio, o los sustituye?","Ejemplos de tareas en las que se decidió no usarla."],
 ["Inclusión","¿A quién le va peor cuando un trámite o una clase depende de una herramienta digital?","Barreras detectadas y lo que cambió después."],
 ["Confianza","¿Podemos explicar a una familia o a un estudiante qué datos suyos usa cada sistema?","Una lista pública de sistemas, finalidad y responsable."],
 ["Entorno","¿Contamos el coste ambiental cuando elegimos una herramienta?","Un criterio ambiental escrito en las compras."],
 ["Conocimiento","¿Qué saberes y lenguas faltan en lo que la IA nos devuelve?","Materiales propios que completan o corrigen esos resultados."]
];
const ENV=[
 ["seco","Respuesta rotunda",`Sí, puedes pedirla. El plazo termina el 30 de junio.`,"No sabes de dónde sale ni qué podría fallar. Solo suena bien."],
 ["duda","Con su duda a la vista",`Es probable que puedas pedirla. No tengo la convocatoria de este año: el plazo del 30 de junio es el del año pasado.`,"Es el mismo dato, pero ahora sabes que está sin confirmar."],
 ["fuente","Con fuente y salida",`Es probable que puedas pedirla. El plazo del 30 de junio es de la convocatoria anterior. Compruébalo en la web de tu ayuntamiento o llama antes de decidir.`,"Te dice qué comprobar y dónde. La decisión vuelve a ti."]
];
/* Crédito de una obra junto a la parte de la web que sale de ella o se apoya en ella. */
const CREDITO={
 espejo:`Preguntas adaptadas y resumidas de la tabla 2 de ${enlace("https://doi.org/10.1007/s11159-025-10183-0","Karatsiori, Atenas, Nerantzi y Abegglen (2026)")}, con licencia ${enlace("https://creativecommons.org/licenses/by/4.0/deed.es","CC BY 4.0")}.`,
 sesion:`Las cuatro fases y su reparto del tiempo siguen a ${enlace("https://doi.org/10.59543/jidmis.v3.1414","Rizal y otras seis personas (2026)")}.`,
 envoltorio:`La idea de juzgar también la pantalla viene de ${enlace("https://doi.org/10.1007/978-3-032-31407-9_26","Tleugazina, Ibrayeva y Nigmatullina (2026)")}, que la llaman competencia de interfaz.`,
 red:`Para saber más sobre la privacidad que depende de los demás: ${enlace("https://doi.org/10.1177/1461444814543995","Marwick y boyd (2014)")}, en inglés. La regla de la simulación es nuestra.`,
 linea:`Fuera de este juego pasa algo parecido: cuando los grupos parten de situaciones distintas, hay ideas de justicia que un sistema útil no puede cumplir a la vez. Lo demuestran ${enlace("https://fairmlbook.org/classification.html","Barocas, Hardt y Narayanan (2023)")}, en inglés.`
};
const LEGAL=`<h1 tabindex="-1">Aviso legal y privacidad</h1><p class="lead">Quién está detrás, qué pasa con tus datos y qué puedes hacer con el contenido.</p>
<h2>Titular y contacto</h2><p>Juan Sebastián Fernández-Prados, a título personal. Esta web no representa la posición de ninguna institución.</p><p>Correo: <a href="mailto:jsprados@ual.es">jsprados@ual.es</a></p>
<h2>Tus datos</h2><ul class="fue"><li>La web no pide registro, no usa cookies ni publicidad y no envía tus respuestas a nadie.</li><li>Cuenta las visitas con <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener">GoatCounter</a>, que guarda totales por página, país, navegador y procedencia, pero no la dirección IP: la tiene en memoria ocho horas como mucho, para no contar dos veces a la misma persona. Sus servidores están en Alemania y Finlandia.</li><li>Tu progreso, tus preferencias, tu idioma, el fondo que elijas y la lista de contenidos que ya habías visto se guardan solo en este navegador. Puedes borrar el progreso con «Empezar de cero», en <a href="#perfil">Mi carné</a>, o todo desde los ajustes del navegador.</li><li>Lo que escribes en «Me ha pasado esto» no se guarda: desaparece al salir de esa página.</li><li>El servicio que aloja la web puede registrar datos técnicos de la visita, como la dirección IP, según su propia política.</li><li>Si escribes al correo de contacto, tu dirección y tu mensaje se usan solo para responderte. Puedes pedir por ese mismo correo que se te informe de ellos, se corrijan o se borren, y reclamar ante la <a href="https://www.aepd.es/" target="_blank" rel="noopener">AEPD</a>.</li></ul>
<h2>Qué no es esta web</h2><p>No es asesoramiento jurídico. Los modelos de solicitud no han pasado una revisión jurídica y el test no está validado: no sirve para calificar ni seleccionar a nadie.</p>
<h2>Uso de IA</h2><p>Los textos, el código, el logotipo y la traducción al inglés se han preparado con IA. Las novedades y los artículos sin revisión humana llevan una marca amarilla. La lista de normativa de Marco tampoco está revisada todavía.</p>
<h2>Derechos sobre el contenido</h2><p>Los contenidos propios de esta web se publican con licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="license noopener">CC BY 4.0</a>: puedes copiarlos, adaptarlos y compartirlos, también con fines comerciales, si citas la autoría, enlazas la licencia e indicas los cambios.</p><p>Cita sugerida: Fernández-Prados, J. S. (2026). <i>Ciudadanía Algorítmica</i>. CC BY 4.0.</p><p>Los materiales de terceros conservan su licencia: el espejo para instituciones adapta la tabla 2 de Karatsiori y otras personas (2026), publicada con CC BY 4.0. Los nombres de los bloques de la UNESCO son de su marco para estudiantes, con licencia CC BY-SA 3.0 IGO. Los enunciados de DigComp 3.0 son los de la traducción de la Asociación Somos Digital, con licencia CC BY 4.0. Las tipografías usan la SIL Open Font License.</p>
<p class="peq nota">Texto del 1 de enero de 2027, sin revisión jurídica.</p>`;
const LANG="es", IDIOMA_CARTA="";
