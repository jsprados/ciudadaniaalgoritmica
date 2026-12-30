const C = [
 {id:"reconocer", n:"Recognise", q:"What does a system that has never seen me know about me?", d:"Notice when a system ranks, recommends, scores or decides, and which signals it uses.", lab:"espejo", ln:"The mirror", ld:"Choose from ten posts and watch your profile take shape as you go.", min:3, reto:"Get the system to take you for someone else.", mision:"Open an app with someone else, both look for “why am I seeing this” and compare what it says about each of you.", ai:"Engage with AI", e:""},
 {id:"juzgar", n:"Judge", q:"If anything could be fake, who gains when I believe nothing?", d:"Assess how reliable a result is, and the screen that presents it. Adjust your trust and know when not to delegate.", lab:"calibrar", ln:"How far do you trust yourself?", ld:"Eight claims. Being right matters, and so does knowing how much you know.", min:4, reto:"Get 6 of 8 or more right, with your confidence no more than 12 points away from your score.", mision:"Next time an AI sorts out something important for you, check one claim at its source and tell someone what you found.", ai:"Engage with AI and Manage AI", e:""},
 {id:"cuidar", n:"Protect", q:"What does my data reveal about other people?", d:"Protect data, attention and wellbeing, your own and other people's, and count the environmental cost.", lab:"red", ln:"The group photo", ld:"Decide who shares their contacts and find out who you leave exposed.", min:3, reto:"Get six or more people to accept without exposing Nadia.", mision:"With your family or friends, check which apps can read your contacts and remove one permission nobody needs.", ai:"Engage with AI, in part", e:""},
 {id:"reclamar", n:"Contest", q:"I have been turned down. Who owes me an explanation?", d:"Ask the right body for information, an explanation and human review.", lab:"carta", ln:"This happened to me", ld:"Answer three questions and leave with a request ready to adapt.", min:4, reto:"Copy a request and solve one practical case correctly.", mision:"Send a real request, your own or alongside someone else, and write down what they reply.", ai:"No direct equivalent", e:""},
 {id:"deliberar", n:"Deliberate", q:"Which decisions should we not automate, even if it worked?", d:"Discuss with reasons which criteria are fair, with people who think differently.", lab:"linea", ln:"The cut-off line", ld:"Move the threshold for a public benefit and decide who you leave out.", min:5, reto:"Meet one of the three definitions of fairness and defend your decision.", mision:"Repeat “The cut-off line” with two other people and keep going until you agree on a threshold and a reason.", ai:"No direct equivalent", e:""},
 {id:"transformar", n:"Transform", q:"What would a public algorithm worth trusting look like?", d:"Take part in the rules: propose, watch over and design with other people.", lab:"asamblea", ln:"Neighbourhood assembly", ld:"You have eight budget points and six problems on the way.", min:5, reto:"Solve at least 4 of the 6 problems with eight points.", mision:"Take part in an open consultation from the Agenda, or bring your proposal to an association, a staff meeting or a council session.", ai:"Shape AI", e:""}
];
const NIV=["To explore","I recognise","I apply","I act with others"];

const QUIZ = [
 {c:"reconocer", t:"You search for a flat on two different phones and the listings appear in a different order. What is the most reasonable thing to think?", f:["Regulation (EU) 2022/2065, Digital Services Act, Article 27", "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065"], o:[
  ["Each phone keeps its own version of the site and one has not been updated",0,"It can happen, but it skips the most common cause on these sites without checking it."],
  ["Something is ordering the results; I'll see if it explains how",2,"That is recognising: you notice the ordering and look for the rule. Online platforms must explain the main parameters of their recommendations in their terms."],
  ["The app listens through my microphone and adapts the listings to what I say",0,"No one needs to listen in order to personalise: searches, location and clicks are enough."]]},
 {c:"reconocer", t:"In which of these situations is a system most likely to have classified you without any visible notice?", f:["Court of Justice of the EU, Case C-634/21 (SCHUFA)", "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62021CJ0634"], o:[
  ["When I talk to a chatbot that tells me it is an AI",0,"The chatbot is the visible case. Classification usually happens where there is no conversation."],
  ["When I apply for a loan and just get a yes or a no",2,"The scoring happens behind the scenes and reaches you as a yes or a no."],
  ["When I write and the spellchecker underlines a word I typed",1,"That is an automatic system, but it works on the text and you can see it act."]]},
 {c:"juzgar", t:"An AI assistant gives you an exact figure and a link that does not open. What do you do?", f:["DigComp 3.0, competence 1.2", "https://doi.org/10.2760/0001149"], o:[
  ["I use it: such a precise figure must be right",0,"Apparent precision proves nothing. These systems produce plausible results that may be inaccurate."],
  ["I stop using AI for everything, to be safe",1,"You avoid this error, but you also give up uses where you are able to check."],
  ["I look for the figure in the original source and, if it isn't there, I don't use it",2,"You check at the origin and accept going without the figure. It is the soundest option."]]},
 {c:"juzgar", t:"For months you have let an AI write your reports. Which sign should worry you most?", f:["AI Competencies Across the Learning Continuum, AAMC, 2026", "https://www.aamc.org/about-us/medical-education/cbme/publication/ai-competencies-across-learning-continuum"], o:[
  ["That I could no longer spot an error in what it writes",2,"That is deskilling: if you cannot supervise, human oversight is only a label."],
  ["That all my texts sound alike",1,"That is a flaw in the result and can be fixed. The bigger risk is no longer being able to judge it yourself."],
  ["That other people on my team use a different model from mine",0,"Someone else's model says nothing about your ability to review yours."]]},
 {c:"cuidar", t:"An app asks for access to your contacts to “find friends”. Who does your answer affect?", f:["Marwick and boyd (2014), on networked privacy", "https://doi.org/10.1177/1461444814543995"], o:[
  ["Me, because I am the one who accepts and takes the risk",0,"Every contact is data about someone else who has had no say."],
  ["Me and the people in my address book, app users or not",2,"Privacy is also relational: your permission speaks for other people."],
  ["No one, as long as the app is well known and has good reviews",0,"Being well known does not change whose data it is."]]},
 {c:"cuidar", t:"You want an AI agent to handle your email while you travel. Which settings do you choose?", f:["Spanish data protection agency (AEPD), recommendations on delegating tasks to AI assistants (in Spanish)", "https://www.aepd.es/prensa-y-comunicacion/notas-de-prensa/la-aepd-publica-un-decalogo-para-delegar-tareas-en-asistentes"], o:[
  ["Full permission during the trip, and I review what it did when I am back",0,"A mistake by the agent would become a sent email or a shared file."],
  ["It reads and drafts, but sends nothing without my OK",2,"Minimum permissions and confirmation for what matters, as Spain's data protection agency recommends."],
  ["Full permission, but I warn my contacts first",1,"Warning them is considerate, though it does not reduce the possible harm."]]},
 {c:"reclamar", t:"You are refused a benefit and the letter only says “does not meet the requirements”. What is your first step?", f:["Spanish Act 39/2015, Article 35 (in Spanish)", "https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565#a35"], o:[
  ["Ask in writing for the reasons and whether an automatic system was involved, and watch the appeal deadline",2,"Two routes at once: information and appeal. Asking for an explanation does not necessarily stop the clock."],
  ["Submit the same application again, this time with better explained documents",1,"It sometimes works, but you may miss the deadline to appeal."],
  ["Look for other aid: if a computer decided it, there is no one to complain to",0,"Whoever uses the system is still responsible for the decision."]]},
 {c:"reclamar", t:"The European data protection regulation protects you against automated decisions. How far does it go?", f:["Regulation (EU) 2016/679, General Data Protection Regulation, Article 22", "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679"], o:[
  ["It bans companies and public bodies from using algorithms to decide about people",0,"No. It regulates a specific type of decision and allows exceptions."],
  ["It covers solely automated decisions that affect you a lot, with exceptions",2,"That is its scope. In several of the exceptions you keep the right to human intervention and to contest the decision."],
  ["It guarantees that I can see the source code of programs that judge me",0,"That right does not come from there. The BOSCO case was won under Spain's transparency act."]]},
 {c:"deliberar", t:"A system allocates school places and gets 95% of cases right. Someone says: “Then it's fair”. What do you reply?", o:[
  ["Yes: 95% is a lot, more than a person would get right",0,"An average can hide that almost all the errors fall on the same families."],
  ["Who bears the 5% of errors, and who decided what counts as right?",2,"Two political questions inside a technical figure."],
  ["No: this should not be decided with a percentage",1,"It is a defensible position, but it needs a reason: what is it about this decision that means it cannot be delegated?"]]},
 {c:"deliberar", t:"At a residents' meeting someone proposes AI cameras. You are against it. What adds most to the debate?", o:[
  ["Explain what would change my mind and ask the other side to do the same",2,"You turn two camps into a list of conditions that can be discussed."],
  ["Repeat my arguments about the danger until they accept them",0,"Insisting does not add reasons."],
  ["Ask for a vote as soon as possible so that a long meeting doesn't drag on any further",1,"It closes the matter, but without knowing exactly what has been decided."]]},
 {c:"transformar", t:"Your council is going to buy a system to prioritise inspections. When does taking part have the most effect?", o:[
  ["When the first errors appear and the harm can be demonstrated",1,"It helps, but the contract and the criteria will already be fixed."],
  ["Before the contract, when the requirements are drafted",2,"That is where it is decided what is measured, what is audited and who is consulted."],
  ["At the end: it is a technical matter that specialists should settle",0,"Deciding who gets inspected first is a public decision."]]},
 {c:"transformar", t:"What does most to change the rules of a public algorithm?", f:["Spanish judiciary council, note on the BOSCO judgment (in Spanish)", "https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/Noticias-Judiciales/ci.El-Tribunal-Supremo-condena-a-la-Administracion-a-facilitar-a-una-Fundacion-Ciudadana-el-codigo-fuente-de-la-aplicacion-informatica-que-acredita-a-los-beneficiarios-del-bono-social-electrico.formato2"], o:[
  ["Many people stop using the service at the same time",0,"People who depend on the service cannot leave it."],
  ["A complaint is widely shared on social media and reaches the press",1,"It gives visibility. Without a specific request and a recipient, it usually stops there."],
  ["An organisation requests information, documents cases and proposes safeguards",2,"That is how the BOSCO case moved forward: one access request and years of appeals up to Spain's Supreme Court."]]}
];

const CASOS=[
 ["You have four days left to appeal and nobody has answered your information request. What do you do?",[["Appeal now and add the reply when it arrives",1,"The appeal deadline keeps running: asking for information does not stop it by itself."],["Wait for the reply so I can write a better appeal",0,"You may lose the right to appeal. Asking for information does not stop the clock by itself."],["Send the request again to gain time",0,"Repeating the request gives you no extra days to appeal."]]],
 ["They reply: “The system decided”. What do you ask for now?",[["That they delete all the data they hold about me",0,"Deleting data does not change the decision and may leave you without evidence."],["A review by a person who can change it",1,"A review is useful if whoever does it is able to correct the result."],["That they send me the program's full source code",0,"It may matter in other cases, but it does not get anyone to review yours."]]],
 ["The bank says it cannot explain the decision because the program belongs to another company. Who do you complain to?",[["The company that made the program",0,"Your relationship is with the bank. Whoever uses the system answers for the decision."],["No one, because neither of them decides",0,"Someone chose to use that system to decide about you: the bank."],["The bank",1,"Whoever uses the system to decide about you is still responsible, even if they bought it."]]]
];

const CLAIMS = [
 ["In 2025 Spain's Supreme Court ruled in favour of those asking for the code of BOSCO, the program that checks who qualifies for the electricity discount for vulnerable households.",true,"Judgment of 11 September 2025, appeal 7878/2024. The request came from the Civio foundation.","https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/Noticias-Judiciales/ci.El-Tribunal-Supremo-condena-a-la-Administracion-a-facilitar-a-una-Fundacion-Ciudadana-el-codigo-fuente-de-la-aplicacion-informatica-que-acredita-a-los-beneficiarios-del-bono-social-electrico.formato2","Spanish judiciary council, CGPJ (in Spanish)"],
 ["The General Data Protection Regulation bans all automated decisions.",false,"There are exceptions: a contract, explicit consent or legal authorisation, with safeguards.","https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-no-ser-objeto-de-decisiones-individuales","AEPD (in Spanish)"],
 ["In the European Union, using AI in schools to recognise students' emotions is banned, except for medical or safety reasons.",true,"It is Article 5(1)(f) of the AI Act, which has applied since 2 February 2025. Spain's data protection agency recalls it in its guide for education.","https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727","Regulation (EU) 2024/1689"],
 ["European statistics already show that AI is destroying jobs across the economy as a whole.",false,"A report by the European Commission's science centre, with data up to 2025, sees no general loss of jobs. Nor does it rule one out as AI use grows.","https://doi.org/10.2760/7588639","AI and Skills, JRC, 2026, page 17"],
 ["If an AI assistant answers with confidence, it has checked the answer.",false,"Tone tells you nothing about checking. DigComp 3.0 asks people to recognise that a result may be inaccurate even if it seems plausible.","https://doi.org/10.2760/0001149","DigComp 3.0, competence 1.2"],
 ["The European Commission has fined a social network for its addictive design.",true,"TikTok, €1.91 billion, on 17 December 2026.","https://digital-strategy.ec.europa.eu/en/news/commission-fines-tiktok-eur191-billion-breaching-digital-services-act","European Commission"],
 ["By 2026 all obligations for high-risk AI in employment and public benefits already applied in the EU.",false,"They were postponed to 2 December 2027.","https://www.boe.es/doue/2026/1744/L00001-00041.pdf","Regulation (EU) 2026/1744 (in Spanish)"],
 ["In Spain, someone hired before October 2026 can ask their employer for information about the algorithms that affect their work.",true,"Royal Decree 723/2026. The employer has a maximum of 30 working days, or 10 for contracts of under four weeks that were running on 19 November 2026.","https://www.boe.es/buscar/act.php?id=BOE-A-2026-19200#dt","Spanish official gazette, BOE (in Spanish)"]
];

const POSTS = [
 ["Housing","How to read a rental contract without nasty surprises"],["Sport","The last-minute comeback, seen from the stands"],["Wellbeing","What science says about sleeping six hours"],["Comedy","My cat has learned to open the fridge"],["Politics","What is being voted on this week, in two minutes"],
 ["Housing","This neighbourhood is up 30% and nobody knows why"],["Sport","A strength routine with no equipment"],["Wellbeing","Three signs your tiredness isn't normal"],["Comedy","Voice notes from my mum, volume 14"],["Politics","The video the mayor doesn't want you to see"],
 ["Housing","Sharing a flat at 50"],["Sport","The signing nobody expected"],["Wellbeing","Anxiety: how to ask for a first appointment"],["Comedy","We translate office emails"],["Politics","Two people who disagree talk about taxes"],
 ["Housing","Cheap renovations that turn out expensive"],["Sport","A marathon at 70"],["Wellbeing","Reading a blood test step by step"],["Comedy","Proverbs that don't survive 2026"],["Politics","Who funds the campaigns"],
 ["Housing","Public guarantees: who can apply"],["Sport","Speed chess in the park"],["Wellbeing","Cooking with little salt"],["Comedy","A driving test narrated like a football match"],["Politics","How a parliamentary committee works"]
];
const TEMAS=["Housing","Sport","Wellbeing","Comedy","Politics"];
const DEDUCE={Housing:"that you may be looking for a home or worried about paying for one",Sport:"your approximate age and when you have free time",Wellbeing:"that you or someone close to you might have a health problem",Comedy:"that you come here to switch off, and at what times",Politics:"a likely political leaning"};

const GENTE=[["Nadia",300,185],["Iván",190,130],["Lola",405,120],["Omar",215,255],["Pau",400,250],["Rosa",80,85],["Tere",75,205],["Unai",300,45],["Vera",520,65],["Wil",535,190],["Zoe",500,300],["Abel",105,315]];
const LAZOS=[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[1,7],[2,7],[2,8],[2,9],[3,6],[3,11],[4,9],[4,10],[5,6],[6,11],[8,9],[9,10],[5,7],[7,8]];

const GARANT=[
 ["registro","Public register",1,"A public record of purpose, criteria and who is responsible."],
 ["explica","An explanation in every letter",2,"Understandable reasons for each decision."],
 ["humana","Human review with the power to change",3,"A person can correct the result."],
 ["auditoria","Yearly external audit",3,"Someone independent checks data and errors."],
 ["minimos","Minimum data",1,"Only what is necessary is requested."],
 ["prueba","A trial with the people who will use it",2,"It is tested with real families before opening."],
 ["incid","A channel for reporting problems",1,"A place to report faults, with a reply."],
 ["presencial","In person and by phone",2,"No one is left out for not using the internet."]
];
const SUCESOS=[
 ["Rosa has no internet and misses the deadline.",["presencial"],"You offer a counter and a phone line: Rosa applies in time.","Rosa is left out and nobody notices."],
 ["The system mixes up two files with the same name.",["humana"],"A person spots it and corrects the decision.","The error is signed off. No one has the power to change it."],
 ["A journalist asks which criteria it uses.",["registro","explica"],"The answer was already public.","The council takes months to reply and trust is lost."],
 ["Rents rise and the model still uses data from two years ago.",["auditoria"],"The audit finds the lag and forces an update.","The system works “fine” and distributes badly."],
 ["The database leaks. The form asked for nationality without needing it.",["minimos"],"That data was not there: the harm is smaller.","Data that was never needed is exposed."],
 ["The “cohabitation unit” box does not allow for single-parent families.",["prueba","incid"],"The problem shows up early and the box is rewritten.","Many tick it wrongly and lose the benefit."]
];

const RETOS=[
 ["reconocer","Count how many times today a screen offers you something you didn't look for."],
 ["juzgar","Ask an AI about something you know very well and look for its first mistake."],
 ["cuidar","Remove one permission an app doesn't need."],
 ["reclamar","Find the data protection email address of your bank or your electricity company."],
 ["deliberar","Ask someone which decision they would never leave to a machine. Listen without replying."],
 ["transformar","Find out whether your council publishes a register of the algorithms it uses."],
 ["reconocer","Turn off personalised recommendations in one app for a day."],
 ["juzgar","Before sharing a news story, find out who published it first."],
 ["cuidar","Ask permission before posting a photo that shows someone else."],
 ["reclamar","Ask at work whether any automatic system assigns shifts or tasks."],
 ["deliberar","For two minutes, defend the opposite of your own view on AI cameras."],
 ["transformar","Write in one sentence the safeguard you would demand of any public algorithm."]
];

const FUENTES=[
 ["DigComp 3.0, European Digital Competence Framework. European Commission (JRC).","https://doi.org/10.2760/0001149","Reference framework"],
 ["AILit, AI literacy framework for primary and secondary education. OECD and European Commission, 2026.","https://doi.org/10.1787/65cd27d4-en","Reference framework"],
 ["AI competency framework for students. UNESCO, 2024. Twelve blocks across three levels. One deals with citizenship in the era of AI.","https://doi.org/10.54675/JKJB9835","Reference framework"],
 ["AI competency framework for teachers. UNESCO, 2024. Fifteen blocks across three levels. The highest suggests debating the rights and obligations of citizens in the era of AI.","https://doi.org/10.54675/ZJTE2084","Reference framework"],
 ["Council of the EU conclusions on skills and competences to engage with AI (ST 15402/26), 19 November 2026. Among other things, they ask for the ability to verify results and to recognise when not to use AI. They are policy guidance for Member States, not obligations for citizens.","https://data.consilium.europa.eu/doc/document/ST-15402-2026-INIT/en/pdf","Reference framework"],
 ["Recommendation CM/Rec(2026)12 on artificial intelligence literacy. Committee of Ministers of the Council of Europe, 2 September 2026. It pays particular attention to the human dimension of AI. Its principles include contesting decisions and taking part in how AI is used. Not binding.","https://rm.coe.int/48802cde8e","Reference framework"],
 ["Stronger education foundations for all in the age of AI. European Commission Communication, COM(2026) 770, 5 November 2026. It announces plans, among them piloting an AI literacy certificate. It is not binding.","https://data.consilium.europa.eu/doc/document/ST-15439-2026-INIT/en/pdf","Context"],
 ["AI and Skills. European Commission (JRC), 2026. What is known about AI use at work and its effects on jobs, with data up to 2025.","https://doi.org/10.2760/7588639","Context"],
 ["Digital Monitoring, Algorithmic Management and the Platformisation of Work in Europe. European Commission (JRC), 2025. AIM-WORK survey of 70,316 people in the 27 EU countries.","https://doi.org/10.2760/9406086","Context"],
 ["Changing landscape of skills in the age of AI. European Training Foundation (ETF), 2026. It deals with employment, but also describes AI literacy as a civic capability.","https://doi.org/10.2816/7083675","Context"],
 ["AISHA, the project preparing the European AI Skills Academy, co-funded by the Digital Europe programme (2026-2030). It focuses on training for work and is not an EU institution. As of 29 December 2026 we have not found the competence framework it announces.","https://aisha-net.eu/","Context"],
 ["AI Competencies Across the Learning Continuum. AAMC, 2026. Made for medicine: here it only inspires the idea of levels and of deskilling.","https://www.aamc.org/about-us/medical-education/cbme/publication/ai-competencies-across-learning-continuum","Inspiration"],
 ["Future of Jobs Report 2027. World Economic Forum, 2026. Survey of 1,568 companies.","https://www.weforum.org/publications/the-future-of-jobs-report-2027/","Context"],
 ["Right not to be subject to automated individual decisions. AEPD (in Spanish).","https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-no-ser-objeto-de-decisiones-individuales","Rights"],
 ["Priority channel to request the urgent removal of sexual or violent photos or videos shared without permission. AEPD, Spain's data protection agency. In Spanish.","https://www.aepd.es/preguntas-frecuentes/15-canal-prioritario-para-contenidos-sensibles-en-internet","Rights"],
 ["Complaints about digital services. CNMC, Spain's markets and competition authority. It takes those about the Digital Services Act but does not settle individual cases. In Spanish.","https://cnmc.es/sectores-que-regulamos/servicios-digitales-dsa/reclamaciones","Rights"],
 ["Sexting. INCIBE, Spain's cybersecurity institute. What to do if intimate images are shared: keep evidence, ask for removal and report it. In Spanish.","https://www.incibe.es/menores/tematicas/sexting","Rights"],
 ["Guidelines for integrating artificial intelligence in schools. INTEF, Spanish Ministry of Education, 2026. They are recommendations: the rules of each education authority prevail. In Spanish.","https://intef.es/Noticias/orientaciones-integracion-ia/","Classroom"],
 ["Guide on the Use of Artificial Intelligence in Education, version 2.0. INTEF, Spanish Ministry of Education, September 2026. The declaration of use and the traffic light come from here; the guide takes the latter from Perkins and three co-authors (2024). They are recommendations. There is an English edition.","https://intef.es/Noticias/nueva-version-de-la-guia-sobre-el-uso-de-la-inteligencia-artificial-en-el-ambito-educativo/","Classroom"],
 ["Royal Decree 217/2022, minimum contents of Spain's lower secondary education (ESO). The descriptors in the secondary school sessions come from the exit profile in its annex I. In Spanish.","https://www.boe.es/buscar/act.php?id=BOE-A-2022-4975","Classroom"],
 ["Karatsiori, Atenas, Nerantzi and Abegglen (2026). To be (or not to be) a global citizen in an algorithmic world? Published under a CC BY 4.0 licence. The institutional self-assessment is adapted and shortened from its table 2.","https://doi.org/10.1007/s11159-025-10183-0","Classroom"],
 ["Rizal and six co-authors (2026). Artificial Intelligence for Health Citizenship Education. The four-phase session comes from here. A correlational study of 210 students in Indonesia: it does not show that the method causes improvement.","https://doi.org/10.59543/jidmis.v3.1414","Classroom"],
 ["Tleugazina, Ibrayeva and Nigmatullina (2026). The Rise of Uncertainty. Proposes interface competence as part of digital maturity. It is a theoretical proposal.","https://doi.org/10.1007/978-3-032-31407-9_26","Judge"],
 ["Berra, Arezki and Ben Hichou (2026). Learning-Based Algorithms and NLP for Adaptive E-Participation in Smart Cities.","https://doi.org/10.3390/a19111000","Participation"],
 ["Rafiq, Afzal, Niaz and Ul Ain (2026). Media and Information Literacy in Education: A Bibliometric Analysis.","https://doi.org/10.13187/ijmil.2026.1.86","Context"]
];
/* Where the approach comes from. Same works, in the same order, as datos.js. */
const ORIGEN={t:"Where the approach comes from",
 p:"By algorithmic citizenship we mean two things at once: being classified by algorithms, and the ability, individual and collective, to understand them, question them, seek redress and take part in governing them. The idea is not ours. These works inspired the approach, the questions and some of the labs; the last one is a precedent. The synthesis is ours, and so are any errors.",
 l:[
  {t:"Innerarity, Saura García and Calvo (2026). Algorithmic democracy: Ethical and political challenges of citizen participation and public opinion in a hyperdigitalised society",r:"Recerca. Revista de Pensament i Anàlisi, 31(2), 1-19",u:"https://doi.org/10.6035/recerca.10065",d:"The starting point comes from here: algorithms are not just tools of democracy but the infrastructure that organises participation. In Spanish."},
  {t:"Cheney-Lippold (2016). Jus Algoritmi: How the National Security Agency Remade Citizenship",r:"International Journal of Communication, 10, 1721-1742",u:"https://ijoc.org/index.php/ijoc/article/download/4480/1618",d:"It explains how the NSA treated a person as foreign if their data suggested so with 51% confidence. The other half of the idea comes from here: citizenship that a system assigns to you."},
  {t:"Betancourt Durango and three co-authors (2026). Prospective Citizen Responsibility in Algorithmically Mediated Societies",r:"Nuevo Derecho, 22(39), 9-46",u:"https://doi.org/10.25057/2500672x.2038",d:"We used its six principles to test the six competences; the correspondence is ours. It warns that this responsibility is not digital literacy but a moral and political category. In Spanish."},
  {t:"Boichak and Kasianenko (2026). Playful digital citizenship in wartime",r:"New Media & Society, 28(7), 3004-3028",u:"https://doi.org/10.1177/14614448261445078",d:"It studies how humour and play on social media respond to disinformation during Russia's invasion of Ukraine. The idea of citizenship as something you practise, also through play, comes from here."},
  {t:"Koc-Michalska and three co-authors (2026). A brave new democracy",r:"New Media & Society, 28(7), 2803-2811",u:"https://doi.org/10.1177/14614448261445072",d:"It reviews what social media, algorithms and AI do to politics and citizenship. It takes up the “liar's dividend”, a term from Chesney and Citron (2019): if anything could be fake, the truth can be denied too. The question in Judge comes from here."},
  {t:"Madorrán Ayerra and de Cock de Rameyen (2026). Putting your shoulder to the wheel: citizen participation in the face of the algorithmic turn in politics",r:"Recerca. Revista de Pensament i Anàlisi, 31(2), 1-29",u:"https://doi.org/10.6035/recerca.9279",d:"It defends meeting face to face to deliberate. That is why the third level of each competence takes place away from the screen. In Spanish."},
  {t:"Simchon and four co-authors (2025). A signal detection theory meta-analysis of psychological inoculation against misinformation",r:"Current Opinion in Psychology, 67, 102194",u:"https://doi.org/10.1016/j.copsyc.2025.102194",d:"It re-analyses 33 experiments with 37,025 participants: games and videos that warn about manipulation helped people tell reliable news from unreliable news without making them more distrustful. We have only read the abstract."},
  {t:"Seabrooke, Modirrousta-Galian and Higham (2025). Re-examining the bad news game",r:"Psychonomic Bulletin & Review, 33(1), 13",u:"https://doi.org/10.3758/s13423-025-02827-x",d:"With 150 participants of Indian nationality, the Bad News game did not improve that ability. That is why “How far do you trust yourself?” counts separately the false claims you believed and the true ones you dismissed. We have only read the abstract."},
  {t:"Amendola and four co-authors (2026). Algorithmic Citizenship and Educational Processes",r:"Journal of Inclusive Methodology and Technology in Learning and Teaching, 6(1)",u:"https://www.inclusiveteaching.it/index.php/inclusiveteaching/article/download/521/504",d:"A precedent: it proposes six dimensions of algorithmic citizenship literacy, one of them about rights, and does not define levels."}
 ],
 x:"Other works did not inspire the site, but they support a fact in a question or a lab:",y:"Of these we have read the abstract or the part cited.",
 a:[
  {t:"Nickerson (1998). Confirmation bias: A ubiquitous phenomenon in many guises",r:"Review of General Psychology, 2(2), 175-220",u:"https://doi.org/10.1037/1089-2680.2.2.175",d:"It reviews the evidence for confirmation bias: seeking or interpreting data in favour of what we already believe."},
  {t:"Marwick and boyd (2014). Networked privacy: How teenagers negotiate context in social media",r:"New Media & Society, 16(7), 1051-1067",u:"https://doi.org/10.1177/1461444814543995",d:"It explains that on social media privacy does not depend on each person alone, because others also share information about them."},
  {t:"Lum and Isaac (2016). To predict and serve?",r:"Significance, 13(5), 14-19",u:"https://doi.org/10.1111/j.1740-9713.2016.00960.x",d:"What happens when a predictive policing system learns from biased data."},
  {t:"Barocas, Hardt and Narayanan (2023). Fairness and machine learning",r:"MIT Press, “Classification” chapter",u:"https://fairmlbook.org/classification.html",d:"It proves that several ideas of fairness cannot be met at the same time when groups start from different situations."},
  {t:"Mai and three co-authors (2023). Warning: Humans cannot reliably detect speech deepfakes",r:"PLoS ONE, 18(8), e0285333",u:"https://doi.org/10.1371/journal.pone.0285333",d:"They asked 529 people to tell real voices from AI-generated ones. They spotted the fake ones 73% of the time."},
  {t:"Sharma and 18 co-authors (2024). Towards understanding sycophancy in language models",r:"International Conference on Learning Representations",u:"https://doi.org/10.48550/arXiv.2310.13548",d:"Five AI assistants tended to answer what matched the views of whoever was asking, even when it was not true. It is a study by Anthropic, a company that develops these assistants."}
 ]};
const WEF=[["AI literacy",53],["Analytical and systems thinking",45],["Curiosity and lifelong learning",39],["Active listening and empathy",30],["Business ethics and governance",29]];

/* What the EU asks for in 2026 and what is known about work. Points of ST 15402/26. Same order as C. */
const PIDE={t:"What the EU asks for, and what is missing",
 p:`The Council of the EU, which brings the governments together, approved <a href="https://data.consilium.europa.eu/doc/document/ST-15402-2026-INIT/en/pdf" target="_blank" rel="noopener">conclusions on skills and competences for AI</a> on 19 November 2026. They are not binding: they guide Member States. On our reading, they touch on four of the six competences.`,
 h:["Competence","What the Council asks for","Point"],
 l:[["“Algorithmic understanding”, and the ability to evaluate the impacts, outputs and limitations of AI.","10"],
  ["Verifying what AI generates and recognising when not to use it.","11"],
  ["Understanding what sharing data with AI implies, and how AI affects society and the environment.","11 and 20"],
  ["No direct equivalent",""],["No direct equivalent",""],
  ["Creating, designing and shaping AI. It does not mention taking part in the rules.","11"]],
 n:`<b>The gap appears again: the text does not mention how to complain, appeal or ask for an explanation of a decision.</b> It also asks the Commission for AI literacy frameworks for other stages of life, building on AILit, which is for schools (point 50). The Commission, in turn, wants to pilot an <a href="https://data.consilium.europa.eu/doc/document/ST-15439-2026-INIT/en/pdf" target="_blank" rel="noopener">AI literacy certificate</a> for learners from the school year 2027/2028, based on AILit. It is a plan, not a law.</p><p>The Council of Europe, which is not the EU and of which Spain is a member, goes one step further. Its <a href="https://rm.coe.int/48802cde8e" target="_blank" rel="noopener">recommendation on AI literacy</a>, of 2 September 2026, is not binding either. But it includes two principles that the EU text leaves out. People should be told about ways to contest an AI-related decision and obtain redress, and have access to them (appendix, point 24). They should also be able to take part in whether, when and how AI is used (appendix, point 30). It is addressed to governments and does not explain how to do it: that is what this website tries to do.`};
const TRABAJO=`<p>At work, algorithms do not just help: they also manage people. In the EU, 30% of workers had used AI for work in the past year, and an automatic system allocates the working time of 24%. Spain is among the countries where management by algorithm is most common (<a href="https://doi.org/10.2760/9406086" target="_blank" rel="noopener">AIM-WORK survey</a>, 2024 and 2025). Knowing how to use AI is not enough there: it helps to <a href="#norma">know what you can ask for</a>.</p><p>On jobs, a report by the European Commission's science centre, with data up to 2025, sees no general loss of jobs. It warns that it is too early to know what will happen as AI use grows (<a href="https://doi.org/10.2760/7588639" target="_blank" rel="noopener">AI and Skills</a>, 2026).</p><p>If a company or a public body uses AI, it must take measures to support the AI literacy of the staff who work with it. Article 4 of the AI Act has required this since February 2025. In July 2026 the duty was softened: it used to speak of “a sufficient level”, and now it makes clear that nobody has to be guaranteed a specific level (<a href="https://eur-lex.europa.eu/eli/reg/2026/1744/oj" target="_blank" rel="noopener">Regulation (EU) 2026/1744</a>). As of 30 December 2026, Spain still lacks the law that would set out who supervises this and what the penalties are (<a href="#agenda">Agenda</a>, news of 6 October).</p><p>In Spain, an employment contract gives you something more concrete. If your job changes, the company must pay for the training you need to adapt (<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a23" target="_blank" rel="noopener">Workers' Statute</a>, Article 23.1.d, in Spanish). We think this also covers the arrival of an AI tool, but it awaits legal review. You will find it in <a href="#norma">Which rule protects me?</a>, under a change of tasks or a dismissal.</p>`;

const AULA={
 espejo:{t:"Who classifies us",o:["Look at which apps you have opened today and bet on which ones order your content.","What did the system work out that nobody had told it? Which signal weighed more: what you tapped or how long you took?","Write one rule you would add to the app you use most."]},
 calibrar:{t:"Knowing how much we know",o:["Before starting, each person writes down how many of the eight they expect to get right.","Where were there more errors: believing false claims or dismissing true ones? What made you confident without good reason?","Write down what you will check next time before sharing."]},
 red:{t:"My data talks about you",o:["How many of your apps can read your contacts? Check in the settings.","Could Nadia have protected herself on her own? Who should protect her?","Write a group agreement about photos or contacts."]},
 carta:{t:"Asking for an explanation",o:["Share a decision that nobody explained to you.","Which part of the request would be hardest to refuse? What is missing for your case?","Write down who you would help to submit a request."]},
 linea:{t:"Who we leave out",o:["Show of hands: the same line for both neighbourhoods, yes or no?","Defend the opposite of what you voted for. What would change your mind?","Vote again and write down the best reason you heard from the other side."]},
 asamblea:{t:"Designing a public algorithm",o:["Find a procedure in your town that already uses an automatic decision, or could use one.","Who is not at this table and would lose out with your design?","Decide which real person or body you would send your proposal to."]}
};
const ESPEJO=[
 ["Voice","Who takes part in deciding which AI tools are used, and who has never been consulted?","Minutes or agreements that record that participation."],
 ["Autonomy","Does AI support dialogue and independent judgement, or replace them?","Examples of tasks where you decided not to use it."],
 ["Inclusion","Who fares worst when a procedure or a class depends on a digital tool?","Barriers you identified and what changed afterwards."],
 ["Trust","Can we explain to a family or a student which of their data each system uses?","A public list of systems, purposes and people responsible."],
 ["Environment","Do we count the environmental cost when we choose a tool?","An environmental criterion written into purchasing."],
 ["Knowledge","Which knowledge and languages are missing from what AI gives us back?","Your own materials that complete or correct those results."]
];
const ENV=[
 ["seco","Flat answer","Yes, you can apply. The deadline is 30 June.","You don't know where it comes from or what could be wrong. It just sounds good."],
 ["duda","Doubt on display","You can probably apply. I don't have this year's call: the 30 June deadline is last year's.","It is the same information, but now you know it is unconfirmed."],
 ["fuente","With a source and a next step","You can probably apply. The 30 June deadline is from the previous call. Check it on your council's website or phone them before deciding.","It tells you what to check and where. The decision comes back to you."]
];
/* Credit for a work next to the part of the site that comes from it or relies on it. */
const CREDITO={
 espejo:`Questions adapted and shortened from Table 2 of ${enlace("https://doi.org/10.1007/s11159-025-10183-0","Karatsiori, Atenas, Nerantzi and Abegglen (2026)")}, under a ${enlace("https://creativecommons.org/licenses/by/4.0/deed.en","CC BY 4.0")} licence.`,
 sesion:`The four phases and their timing follow ${enlace("https://doi.org/10.59543/jidmis.v3.1414","Rizal and six co-authors (2026)")}.`,
 envoltorio:`The idea of judging the screen too comes from ${enlace("https://doi.org/10.1007/978-3-032-31407-9_26","Tleugazina, Ibrayeva and Nigmatullina (2026)")}, who call it interface competence.`,
 red:`More on privacy that depends on other people: ${enlace("https://doi.org/10.1177/1461444814543995","Marwick and boyd (2014)")}. The rule in this simulation is our own.`,
 linea:`Something similar happens outside this game: when groups start from different situations, there are ideas of fairness that a useful system cannot meet at the same time. ${enlace("https://fairmlbook.org/classification.html","Barocas, Hardt and Narayanan (2023)")} prove it.`
};
const LEGAL=`<h1 tabindex="-1">Legal notice and privacy</h1><p class="lead">Who is behind this site, what happens to your data and what you can do with the content.</p>
<h2>Owner and contact</h2><p>Juan Sebastián Fernández-Prados, in a personal capacity. This site does not represent the position of any institution.</p><p>Email: <a href="mailto:jsprados@ual.es">jsprados@ual.es</a></p>
<h2>Your data</h2><ul class="fue"><li>The site has no sign-up, no cookies of its own and no advertising, and it does not send your answers to anyone.</li><li>Your progress, preferences, language and the list of items you have already seen are stored only in this browser. You can delete your progress with “Start over”, in <a href="#perfil">My card</a>, or everything from your browser settings.</li><li>What you type in “This happened to me” is not saved: it disappears when you leave that page.</li><li>The service that hosts the site may log technical data about your visit, such as your IP address, under its own policy.</li><li>If you write to the contact address, your address and message are used only to reply to you. You can use the same address to ask what is held, or to have it corrected or deleted, and you can complain to <a href="https://www.aepd.es/" target="_blank" rel="noopener">Spain's data protection agency (AEPD)</a>.</li></ul>
<h2>What this site is not</h2><p>It is not legal advice. The request templates have not had a legal review and the test has not been validated: it is not suitable for grading or selecting anyone.</p>
<h2>Use of AI</h2><p>The texts, the code, the logo and the English translation were prepared with AI. News and articles without human review carry a yellow mark. The legislation list in Framework has not been reviewed yet either.</p>
<h2>Rights over the content</h2><p>This site's own content is published under a <a href="https://creativecommons.org/licenses/by/4.0/deed.en" target="_blank" rel="license noopener">CC BY 4.0</a> licence: you can copy, adapt and share it, including commercially, if you credit the author, link to the licence and indicate any changes.</p><p>Suggested citation: Fernández-Prados, J. S. (2026). <i>Algorithmic Citizenship</i>. CC BY 4.0.</p><p>Third-party material keeps its own licence: the mirror for institutions adapts Table 2 of Karatsiori et al. (2026), published under CC BY 4.0. The names of UNESCO's blocks come from its framework for students, under a CC BY-SA 3.0 IGO licence. The DigComp 3.0 statements are quoted from the original, published by the European Commission under a CC BY 4.0 licence. The typefaces use the SIL Open Font License.</p>
<p class="peq nota">Text dated 30 December 2026, without legal review.</p>`;
const LANG="en", IDIOMA_CARTA=`<div class="seg" style="margin-bottom:.8rem"><button type="button" data-li="es" lang="es">Español</button><button type="button" data-li="en">English</button></div><p class="peq">Send the Spanish version to bodies in Spain. The English one helps you understand it.</p>`;
