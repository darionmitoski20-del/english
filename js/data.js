/* Content for Izgovor. English text + Macedonian translation/explanations.
   Add a sentence: ["English sentence", "Македонски превод"] to a topic's p list. */

const TOPICS = [
{id:"day",name:"Daily basics",color:"#ff6b3d",tip:"Кратки реченици за секој ден. Најважната: „Can you say that again, please?“ Никој не се лути ако побараш да повторат.",
 gram:"I'd like = I would like (учтиво „сакам“). Секогаш користи го наместо „I want“ кога нарачуваш.",
 p:[["Hi, how are you doing?","Здраво, како си?"],
 ["Can you say that again, please?","Можеш ли да повториш, те молам?"],
 ["Sorry, I don't understand. Can you speak slower?","Извини, не разбирам. Можеш ли да зборуваш побавно?"],
 ["I'm still learning English.","Сè уште учам англиски."],
 ["What does that word mean?","Што значи тој збор?"],
 ["How much is this?","Колку чини ова?"],
 ["I'd like a large coffee, please.","Сакам едно големо кафе, ве молам."],
 ["Can I pay with a card?","Може ли да платам со картичка?"],
 ["Where is the nearest gas station?","Каде е најблиската бензинска?"],
 ["Have a good one!","Убав ден! (се вели при поздрав)"]]},

{id:"errands",name:"Doctor, bank, shop",color:"#2f9e6e",tip:"Кај доктор и банка не брзај. Кажи го прво името и зошто дојде, па чекај прашања.",
 gram:"I have a + проблем: I have a headache, I have a fever. Не „I am headache“.",
 p:[["Hi, I have an appointment at three.","Здраво, имам закажано во три."],
 ["I have a bad headache since yesterday.","Ме боли многу главата од вчера."],
 ["My back hurts when I lift things.","Ме боли грбот кога кревам работи."],
 ["Do you take my insurance?","Дали го примате моето осигурување?"],
 ["How often should I take this medicine?","Колку често треба да го пијам овој лек?"],
 ["I'd like to deposit this check.","Сакам да го уплатам овој чек."],
 ["I need to open a checking account.","Треба да отворам тековна сметка."],
 ["My card isn't working. Can you check it?","Картичката не ми работи. Може да проверите?"],
 ["Do you have this in a bigger size?","Дали го имате ова во поголема големина?"],
 ["I'd like to return this, I have the receipt.","Сакам да го вратам ова, ја имам сметката."]]},

{id:"phone",name:"Phone calls",color:"#3d7bff",tip:"На телефон не го гледаш лицето, па е потешко. Секогаш имај спремно: име, причина, и „Could you repeat that?“",
 gram:"Could you…? е поучтиво од Can you…? На телефон со непознати користи Could.",
 p:[["Hi, my name is Darion. I'm calling about my appointment.","Здраво, јас сум Дарион. Се јавувам за мојот термин."],
 ["Could you repeat that, please?","Може да повторите, ве молам?"],
 ["Could you spell that for me?","Може да ми го спелувате?"],
 ["Sorry, the line is bad. Can you hear me?","Извинете, линијата е лоша. Ме слушате ли?"],
 ["Can I call you back in ten minutes?","Може да ве повикам за десет минути?"],
 ["What's the best number to reach you?","На кој број најлесно ве добивам?"],
 ["I'd like to schedule an appointment for next week.","Сакам да закажам термин за следната недела."],
 ["Is there someone who can help me with this?","Има ли некој што може да ми помогне со ова?"],
 ["Okay, thank you for your help. Bye.","Добро, фала за помошта. Пријатно."]]},

{id:"boss",name:"Boss & coworkers",color:"#e0a100",tip:"Со шефот: кратко, јасно, учтиво. Ако не разбереш задача, прашај пак — тоа покажува дека си одговорен.",
 gram:"Минато време: finish → finished, pull → pulled. Кога кажуваш што си направил, додај -ed.",
 p:[["Good morning, what are we doing today?","Добро утро, што работиме денес?"],
 ["Just to make sure, you want it here?","Само да бидам сигурен, тука го сакаш?"],
 ["I finished the second floor. What's next?","Го завршив вториот кат. Што е следно?"],
 ["I'm running low on wire. Can we order more?","Ми снемува жица. Може да нарачаме уште?"],
 ["Can I take Friday off? I have an appointment.","Може да земам слободно в петок? Имам термин."],
 ["I'll be about fifteen minutes late today.","Ќе доцнам околу петнаесет минути денес."],
 ["Is it okay if I leave a little early?","Дали е во ред да заминам малку порано?"],
 ["Thanks for showing me that.","Фала што ми покажа."],
 ["I made a mistake here. I'll fix it right away.","Згрешив тука. Веднаш ќе го поправам."]]},

{id:"job",name:"On the jobsite",color:"#ff8f1f",tip:"На градилиште кажувај кратко и јасно. Безбедносните реченици кажувај гласно.",
 gram:"Is the power off? — прашање со is почнува со is. Одговор: Yes, it is / No, it isn't.",
 p:[["Can you hand me the wire strippers?","Може да ми ги додадеш клештите за лупење жица?"],
 ["Is the power off on this circuit?","Дали е исклучена струјата на ова коло?"],
 ["Watch out, that wire is live.","Внимавај, таа жица е под напон."],
 ["Where do you want this outlet?","Каде го сакаш овој штекер?"],
 ["I need more conduit and fittings.","Ми требаат уште цевки и фитинзи."],
 ["We finished pulling wire on the second floor.","Завршивме со влечење жица на вториот кат."],
 ["The inspector is coming tomorrow morning.","Инспекторот доаѓа утре наутро."],
 ["Can you check the panel schedule?","Може да ја провериш шемата на таблата?"],
 ["Let's take a break for lunch.","Ајде да направиме пауза за ручек."],
 ["I'll finish this tomorrow.","Ова ќе го завршам утре."]]},

{id:"gf",name:"With my girlfriend",color:"#ff4d8d",tip:"Зборувај полека и смирено. Насмевката се слуша и во гласот. Ако запнеш, кажи „How do you say…?“ — тоа е симпатично.",
 gram:"I missed you (минато) = ми недостигаше. I miss you (сега) = ми недостигаш.",
 p:[["How was your day?","Како ти помина денот?"],
 ["You look really beautiful today.","Многу убаво изгледаш денес."],
 ["Do you want to grab dinner tonight?","Сакаш да одиме на вечера вечерва?"],
 ["I really like spending time with you.","Многу ми е убаво да бидам со тебе."],
 ["I missed you.","Ми недостигаше."],
 ["What kind of movies do you like?","Какви филмови сакаш?"],
 ["Tell me more about your family.","Кажи ми повеќе за твоето семејство."],
 ["You always make me laugh.","Секогаш ме насмеваш."],
 ["I'm sorry, I didn't mean it that way.","Извини, не мислев така."],
 ["Text me when you get home.","Пиши ми кога ќе стигнеш дома."]]},

{id:"friends",name:"Her friends",color:"#a855f7",tip:"Со нејзините пријатели: прашувај за нив. Луѓето сакаат да зборуваат за себе — ти само слушаш и климаш.",
 gram:"So, what do you do? = Со што се занимаваш? (не „Што правиш?“)",
 p:[["Nice to meet you. I've heard a lot about you.","Мило ми е. Многу сум слушнал за тебе."],
 ["So, what do you do?","Па, со што се занимаваш?"],
 ["How do you two know each other?","Од каде се познавате вие двајца?"],
 ["I'm from Macedonia, it's in Europe, north of Greece.","Јас сум од Македонија, во Европа, северно од Грција."],
 ["I work in construction, I'm an electrician.","Работам во градежништво, електричар сум."],
 ["That's really cool. How long have you been doing that?","Тоа е многу кул. Колку долго го работиш тоа?"],
 ["Sorry, my English isn't perfect yet.","Извини, англискиот ми уште не е совршен."],
 ["This place is great. Do you come here often?","Ова место е супер. Често доаѓаш тука?"],
 ["We should all hang out again sometime.","Треба пак да се дружиме некогаш."]]},

{id:"talk",name:"Small talk",color:"#14b8a6",tip:"Американците сакаат кратки муабети: викенд, време, спорт. Прашај нешто назад и разговорот тече сам.",
 gram:"How are you? → Good, you? Не објаснувај сè. Кратко и прашај назад.",
 p:[["How was your weekend?","Како ти помина викендот?"],
 ["What did you do last night?","Што правеше синоќа?"],
 ["The weather is crazy today.","Времето е лудо денес."],
 ["Did you watch the game?","Го гледаше натпреварот?"],
 ["Where are you from originally?","Од каде си по потекло?"],
 ["That sounds great.","Тоа звучи супер."],
 ["No problem, take your time.","Нема проблем, полека."],
 ["I'm not sure, let me check.","Не сум сигурен, да проверам."],
 ["See you tomorrow, take care.","Се гледаме утре, чувај се."]]},

{id:"rescue",name:"Rescue phrases",color:"#ef4444",tip:"Реченици „спасители“ кога ќе запнеш. Научи ги напамет — со нив никогаш нема да останеш нем.",
 gram:"How do you say… in English? — кога не го знаеш зборот, опиши го или прашај.",
 p:[["Give me a second, let me think.","Дај ми секунда, да размислам."],
 ["How do you say this in English?","Како се вели ова на англиски?"],
 ["Sorry, I didn't catch that.","Извини, не го фатив тоа."],
 ["What I mean is…","Она што сакам да кажам е…"],
 ["Do you mean…?","Мислиш на…?"],
 ["Let me say it another way.","Да го кажам на друг начин."],
 ["Can you show me?","Може да ми покажеш?"],
 ["I know the word, it's on the tip of my tongue.","Го знам зборот, ми е на врвот на јазикот."]]},

{id:"slang",name:"A bit of slang",color:"#8b5cf6",tip:"Ова е за да ги разбираш. Ти можеш да кажуваш нормално — но ќе знаеш што значи кога ќе го чуеш.",
 gram:"gonna = going to, wanna = want to, gotta = got to. Само во говор, не во пишување.",
 p:[["What's up, man?","Што има, брат?"],
 ["I'm gonna grab some food.","Ќе земам нешто за јадење."],
 ["Do you wanna come with us?","Сакаш да дојдеш со нас?"],
 ["I gotta go, see you later.","Морам да одам, се гледаме."],
 ["No worries, it's all good.","Нема гајле, сè е во ред."],
 ["That's awesome!","Тоа е супер!"],
 ["I'm beat, it was a long day.","Скапан сум, беше долг ден."],
 ["My bad, I forgot.","Моја грешка, заборавив."]]},

{id:"th",name:"Sound: TH",color:"#0ea5e9",tip:"Стави го врвот на јазикот меѓу забите и пушти воздух. Не е „т“, „д“ ни „ф“.",
 gram:"Македонците често велат „тенк ју“ наместо thank you. Јазикот мора да излезе меѓу забите.",
 p:[["Thank you for the weather update.","Фала за прогнозата."],["I think this is the third time.","Мислам дека ова е трет пат."],["My brother thought about it.","Брат ми размислуваше за тоа."],["They said these things are free.","Рекоа дека овие работи се бесплатни."]]},
{id:"w",name:"Sound: W & V",color:"#06b6d4",tip:"За W заокружи ги усните како за „у“, забите не ги допираат усните. За V горните заби ја допираат долната усна.",
 gram:"„Вел“ наместо well веднаш звучи странски. W нема заби!",
 p:[["We went west on Wednesday.","Отидовме на запад во среда."],["Very well, I will wait.","Многу добро, ќе чекам."],["What a wonderful view.","Каков прекрасен поглед."],["Vivian wants a new van.","Вивијан сака ново комбе."]]},
{id:"r",name:"Sound: R",color:"#0284c7",tip:"Јазикот не трепери. Свиткај го малку назад и не го допирај непцето.",
 gram:"Македонското „р“ се тркала. Во американски англиски R е меко и долго.",
 p:[["Read the right report.","Прочитај го вистинскиот извештај."],["Our car is near the river.","Колата ни е до реката."],["Rachel runs every morning.","Рејчел трча секое утро."],["The red rose is really rare.","Црвената роза е многу ретка."]]},
{id:"i",name:"Sound: ship / sheep",color:"#0891b2",tip:"Ship е кратко и опуштено. Sheep е долго, со насмевка.",
 gram:"Во македонски има само едно „и“, па ship и sheep звучат исто. Внимавај на должината.",
 p:[["Sit in this seat.","Седни на ова седиште."],["He will leave it here.","Тој ќе го остави тука."],["Fill the cup and feel the heat.","Наполни ја шолјата и почувствувај ја топлината."],["This ship carries sheep.","Овој брод носи овци."]]}
];

/* Listening: hear the dialog, type one line, answer questions */
const DIALOGS = [
{id:"d1",title:"Ordering coffee",lines:[["A","Hi there, what can I get for you?"],["B","Can I get a large iced coffee, please?"],["A","Sure. Any milk or sugar?"],["B","Just a little milk, no sugar."],["A","That'll be four fifty."]],type:3,
 qs:[{q:"What size is the coffee?",o:["Small","Medium","Large"],a:2},{q:"How much does it cost?",o:["$4.15","$4.50","$14.50"],a:1}]},
{id:"d2",title:"Boss on the jobsite",lines:[["Boss","Morning. Today we're on the third floor."],["You","Okay. Do you want me to start with the outlets?"],["Boss","No, pull the wire first. Outlets after lunch."],["You","Got it. Do we have enough wire?"],["Boss","There are two more boxes in the truck."]],type:2,
 qs:[{q:"Which floor are they working on?",o:["Second","Third","Fourth"],a:1},{q:"When should he do the outlets?",o:["First","After lunch","Tomorrow"],a:1}]},
{id:"d3",title:"Calling the doctor",lines:[["Office","Dr. Lee's office, how can I help you?"],["You","Hi, I'd like to make an appointment. My back hurts."],["Office","Sure. Is Thursday at ten okay?"],["You","Sorry, I work in the morning. Anything after four?"],["Office","Thursday at four thirty works."]],type:1,
 qs:[{q:"Why does he need the doctor?",o:["Headache","Back pain","Fever"],a:1},{q:"What time is the appointment?",o:["10:00","4:00","4:30"],a:2}]},
{id:"d4",title:"Meeting her friend",lines:[["Jess","Hey! You must be Darion. I'm Jess."],["You","Nice to meet you, Jess. I've heard a lot about you."],["Jess","All good things, I hope! So where are you from?"],["You","Macedonia. It's in Europe, north of Greece."],["Jess","Oh cool, I've always wanted to go to Greece."]],type:3,
 qs:[{q:"Where does Jess want to go?",o:["Macedonia","Italy","Greece"],a:2},{q:"Did they meet before?",o:["Yes","No"],a:1}]},
{id:"d5",title:"At the bank",lines:[["Teller","Good afternoon. What can I do for you today?"],["You","Hi, I want to deposit this check, please."],["Teller","Of course. Can I see your ID?"],["You","Here you go."],["Teller","Thanks. It should be in your account by tomorrow."]],type:1,
 qs:[{q:"What does the teller ask for?",o:["Card","ID","Phone number"],a:1},{q:"When will the money be in the account?",o:["Today","Tomorrow","Next week"],a:1}]},
{id:"d6",title:"Weekend small talk",lines:[["Mike","Hey man, how was your weekend?"],["You","Pretty good. I took my girlfriend to dinner. How about you?"],["Mike","Not bad. I watched the Giants game. They lost again."],["You","Oh no. Maybe next week."],["Mike","Yeah, hopefully."]],type:2,
 qs:[{q:"What did Mike do?",o:["Went to dinner","Watched a game","Worked"],a:1},{q:"Did the Giants win?",o:["Yes","No"],a:1}]},
{id:"d7",title:"Returning a jacket",lines:[["Clerk","Hi, can I help you?"],["You","Yes, I'd like to return this jacket. It's too small."],["Clerk","Do you have the receipt?"],["You","Yes, here it is. Do you have it in a large?"],["Clerk","Let me check in the back."]],type:1,
 qs:[{q:"What is the problem with the jacket?",o:["Too big","Too small","Wrong color"],a:1},{q:"What size does he want?",o:["Medium","Large","Extra large"],a:1}]},
{id:"d8",title:"Date night plans",lines:[["Her","What do you want to do tonight?"],["You","How about Italian food and then a movie?"],["Her","Sounds perfect. What time?"],["You","I can pick you up at seven."],["Her","Great, see you then!"]],type:3,
 qs:[{q:"What food will they eat?",o:["Mexican","Italian","Chinese"],a:1},{q:"What time will he pick her up?",o:["6:00","7:00","8:00"],a:1}]}
];

/* Free speaking: answer in your own words */
const QUESTIONS = [
["What do you do for work?","Со што се занимаваш?","I'm an electrician. I work for a company that does electrical work in schools and big buildings."],
["How was your weekend?","Како ти помина викендот?","It was good. I relaxed at home on Saturday and went out with my girlfriend on Sunday."],
["Where are you from?","Од каде си?","I'm from Macedonia. It's a small country in Europe. Now I live in New Jersey."],
["What do you like to do in your free time?","Што сакаш да правиш во слободно време?","I like building apps on my computer, and I like going to the gym."],
["Why did you come to the US?","Зошто дојде во Америка?","I came for a better future and to learn new things."],
["What's your favorite food?","Која ти е омилена храна?","I love Macedonian food, like tavche gravche. Here I like burgers."],
["What did you do today?","Што правеше денес?","I worked all day on a jobsite. We pulled wire on the second floor."],
["What are your plans for the holidays?","Какви планови имаш за празниците?","I want to spend time with my girlfriend and maybe visit family."],
["What's the hardest thing about English for you?","Што ти е најтешко во англискиот?","When people talk fast, I don't understand everything. But I'm getting better."],
["Tell me about your family.","Кажи ми за твоето семејство.","My family is in Macedonia. I talk to them on the phone almost every day."],
["What is your dream for the future?","Кој е твојот сон за иднината?","I want to have my own business and build apps that help people."],
["Why do you like your job?","Зошто ја сакаш својата работа?","I like it because every day is different and I learn something new."]
];

/* AI characters for voice conversations */
const CHARACTERS = [
{id:"boss",name:"Mike",role:"Your foreman",color:"#e0a100",first:"Morning! Ready to work? We have a lot to do on the third floor today.",
 sys:"You are Mike, a friendly American foreman at an electrical contracting company. The user is an electrician on your crew."},
{id:"gf",name:"Emily",role:"Your girlfriend",color:"#ff4d8d",first:"Hey babe! How was your day?",
 sys:"You are Emily, the user's warm and caring American girlfriend, chatting in the evening."},
{id:"friend",name:"Jess",role:"Her best friend",color:"#a855f7",first:"Hey, you must be Darion! I've heard so much about you. Where are you from?",
 sys:"You are Jess, the user's girlfriend's best friend, meeting him for the first time at a restaurant. You are curious and talkative."},
{id:"doctor",name:"Sarah",role:"Doctor's office",color:"#2f9e6e",first:"Good morning, Dr. Lee's office. How can I help you?",
 sys:"You are Sarah, a receptionist at a doctor's office answering the phone. Help the user schedule an appointment and ask normal questions (name, date of birth, insurance, reason)."},
{id:"bank",name:"Tom",role:"Bank teller",color:"#3d7bff",first:"Hi there, what can I do for you today?",
 sys:"You are Tom, a bank teller. Help the user with normal bank tasks (deposit, card problems, opening an account)."},
{id:"cashier",name:"Ana",role:"Store cashier",color:"#ff6b3d",first:"Hi! Did you find everything okay?",
 sys:"You are Ana, a cashier at a clothing store. Handle purchases and returns."}
];

const QUOTES = [
["Mistakes mean you are trying.","Грешките значат дека се обидуваш."],
["Speak first, perfect later.","Прво зборувај, совршено подоцна."],
["Every expert was once a beginner.","Секој експерт бил еднаш почетник."],
["Your accent shows you speak more than one language.","Акцентот покажува дека зборуваш повеќе од еден јазик."],
["Small steps every day.","Мали чекори секој ден."],
["People care about your message, not your grammar.","Луѓето ги интересира што кажуваш, не граматиката."],
["You don't have to be perfect to be understood.","Не мора да си совршен за да те разберат."],
["Brave is not no fear. Brave is speaking anyway.","Храбар не значи без страв. Храбар значи да зборуваш и покрај стравот."],
["Today you are better than yesterday.","Денес си подобар од вчера."],
["Slow is smooth, smooth is fast.","Полека е мазно, мазно е брзо."]
];

const BODY_TIPS = [
["Зборувај побавно","Кога си нервозен, брзаш. Полека звучи посигурно и полесно те разбираат."],
["Погледни во очи","Не мора цело време. Доволно е при почеток и крај на реченицата."],
["Исправи се","Исправен грб и спуштени рамења = посилен глас и повеќе самодоверба."],
["Насмевни се","Насмевката го менува гласот и другиот е поопуштен со тебе."],
["Пауза е во ред","Тишина од 2 секунди не е проблем. Кажи „Let me think“ и размисли."],
["Дишење пред зборување","Еден длабок здив низ нос пред да почнеш. Гласот е помирен."],
["Не се извинувај премногу","Едно „sorry, my English“ е доволно. После тоа само зборувај."],
["Климај и реагирај","„Really?“, „Oh nice“, „I see“ — покажува дека слушаш и купува време."]
];

const CHALLENGES = [
"Кажи „Good morning, how are you?“ на 3 колеги на работа.",
"Нарачај кафе или храна само на англиски, без да покажуваш со прст.",
"Прашај го шефот едно прашање за работата на англиски.",
"Јави се на некое место (продавница, ресторан) и прашај до кога работат.",
"Кажи ѝ на девојката 3 реченици за твојот ден без да застануваш.",
"Прашај некој колега „How was your weekend?“ и прашај едно прашање назад.",
"Гледај 10 минути американско видео без титл и запиши 3 зборови што ги чу.",
"Искористи 2 реченици „спасители“ во вистински разговор."
];

const BADGES = [
{id:"first",name:"First words",mk:"Прва вежба",test:s=>s.attempts>=1},
{id:"perfect10",name:"Sharp tongue",mk:"10 совршени реченици",test:s=>s.perfect>=10},
{id:"streak3",name:"On fire",mk:"3 дена по ред",test:s=>s.streakMax>=3},
{id:"streak7",name:"Unstoppable",mk:"7 дена по ред",test:s=>s.streakMax>=7},
{id:"xp500",name:"Rising star",mk:"500 поени",test:s=>s.xp>=500},
{id:"xp2000",name:"Fluent soul",mk:"2000 поени",test:s=>s.xp>=2000},
{id:"talk1",name:"First chat",mk:"Прв AI разговор",test:s=>s.talks>=1},
{id:"listen5",name:"Big ears",mk:"5 дијалози слушани",test:s=>s.listens>=5},
{id:"journal3",name:"Storyteller",mk:"3 дневници",test:s=>s.journals>=3},
{id:"words25",name:"Word collector",mk:"25 зборови во речник",test:s=>s.words>=25},
{id:"brave",name:"Brave heart",mk:"Завршен предизвик од живот",test:s=>s.challenges>=1},
{id:"all",name:"Explorer",mk:"Вежба од секоја тема",test:s=>s.topics>=TOPICS.length}
];

const LEVELS = [0,100,250,500,800,1200,1700,2300,3000,4000,5200,6600,8200,10000];
const LEVEL_NAMES = ["Starter","Beginner","Talker","Chatter","Speaker","Confident","Fluent-ish","Smooth","Natural","Pro","Master","Legend","Hero","Native-like"];
