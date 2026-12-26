/* Show themes and the extra charades lists. Adds to MELA_CONTENT.WORDS and MELA_INFO. */
(function (root) {
'use strict';
const node = typeof require !== 'undefined' && typeof module !== 'undefined';
const C = root.MELA_CONTENT || require('./content.js'), I = root.MELA_INFO || (node ? require('./info.js') : {});
/* Two lines make one Behrupiya pair. word|English|Hinglish */
const TH = {
got: ['Game of Thrones', `
Jon Snow|Brooding hero of the Night's Watch who knows nothing.|Night's Watch ka gambhir hero, jise kuch nahi pata.
Robb Stark|Eldest Stark son, crowned King in the North.|Stark ka bada beta, King in the North.
Daenerys Targaryen|Silver haired Mother of Dragons who wants the throne.|Safed baalon wali Mother of Dragons.
Cersei Lannister|Scheming queen who loves wine and power.|Chaalbaaz rani, wine aur taaqat ki shaukeen.
Tyrion Lannister|The cleverest Lannister. He drinks and he knows things.|Sabse chaalaak Lannister. Peeta hai aur sab jaanta hai.
Lord Varys|Bald spymaster with little birds everywhere.|Ganja jasoos, jiski chidiyan har jagah hain.
Arya Stark|Young Stark who trains as a faceless assassin with a list.|Chhoti Stark, badla lene ki list ke saath.
Brienne of Tarth|Tall, loyal warrior who always keeps her word.|Lambi, wafadaar yoddha, vaada nibhati hai.
Sansa Stark|Elder Stark sister who learns politics the hard way.|Badi Stark behen, politics mushkil se seekhi.
Margaery Tyrell|Charming rose of Highgarden who keeps marrying kings.|Highgarden ki rani, rajaon se shaadi karti rehti hai.
Jaime Lannister|Golden knight called Kingslayer who loses a hand.|Kingslayer, sunehra yoddha jiska haath kat jaata hai.
Ned Stark|Honourable lord of Winterfell. Do not get attached.|Winterfell ka imaandaar maalik. Zyada pyaar mat karna.
Joffrey|The spoilt, cruel boy king everybody hates.|Bigda hua zaalim raja, sabki nafrat.
Ramsay Bolton|Truly nasty villain with hungry dogs.|Bahut hi bura villain, bhookhe kutton ke saath.
The Hound|Scarred, grumpy fighter who loves chicken.|Jale chehre wala gussail yoddha, chicken ka deewana.
The Mountain|Gigantic, terrifying knight.|Pahaad jaisa khaufnaak yoddha.
Khal Drogo|Mighty horse lord of the Dothraki.|Dothraki ghudsawaaron ka sardaar.
Tormund|Red bearded wildling who tells tall tales.|Laal daadhi wala wildling, lambi lambi phenkta hai.
Samwell Tarly|Gentle, bookish friend of Jon Snow.|Jon Snow ka kitaabi, naram dost.
Hodor|Gentle giant who says only one word.|Bhola bhaala giant jo ek hi shabd bolta hai.
Winterfell|Grey castle that is home to the Starks.|Stark parivaar ka thanda quila.
King's Landing|Capital city and home of the throne.|Rajdhani, jahan throne rakha hai.
The Wall|Colossal wall of ice guarding the north.|North ki barf ki vishaal deewar.
Castle Black|Cold fortress where the Night's Watch lives.|Night's Watch ka thanda quila.
Iron Throne|Uncomfortable seat of swords that everyone fights over.|Talwaron ki kursi jiske liye sab ladte hain.
Iron Bank|Powerful bank that always gets its money back.|Bank jo apna paisa hamesha wapas leta hai.
White Walker|Icy creature that brings the dead back.|Barf ka raakshas jo murdon ko jagata hai.
Night King|Silent, icy leader of the army of the dead.|Murdon ki fauj ka khamosh sardaar.
Direwolf|Giant wolf, the animal of House Stark.|Bahut bada bhediya, Stark ka nishaan.
Dragon|Flying, fire breathing beast. There are three.|Aag ugalne wala udta jaanwar. Teen hain.
Red Wedding|The worst wedding ever. Most guests did not go home.|Sabse khatarnaak shaadi. Zyadatar mehmaan ghar nahi gaye.
Purple Wedding|A royal wedding where the king chokes.|Shaahi shaadi jahan raja ka dum ghut gaya.
Night's Watch|Men in black who swear to guard the Wall.|Kaale kapdon mein Wall ke rakhwaale.
Kingsguard|Seven knights in white who protect the king.|Raja ke saat safed kapdon wale rakshak.
Valyrian steel|Rare, very sharp metal that can kill White Walkers.|Durlabh, tez dhaatu jo White Walker ko maar sake.
Wildfire|Green liquid that explodes and burns on water.|Hara liquid jo paani par bhi jalta hai.`],
friends: ['Friends', `
Ross Geller|Dinosaur expert with three divorces.|Dinosaur expert, teen talaaq wala.
Chandler Bing|Sarcastic one with a job nobody understands.|Taane maarne wala, jiski naukri koi nahi samajhta.
Joey Tribbiani|Hungry, sweet actor. How you doin'?|Bhookha, pyaara actor. How you doin'?
Phoebe Buffay|Oddball masseuse who sings terrible songs.|Ajeeb gaane gaane wali masseuse.
Rachel Green|Runaway bride who goes from waitress to fashion.|Bhaagi hui dulhan, waitress se fashion tak.
Monica Geller|Super tidy, super competitive chef.|Safai aur jeet ki deewani chef.
Gunther|Bright blond cafe manager with a crush on Rachel.|Cafe manager, Rachel par fida.
Janice|Loud ex with an unforgettable laugh. Oh my God!|Zor se hansne wali ex. Oh my God!
Central Perk|The coffee house where they always get the sofa.|Coffee house, sofa hamesha inka.
Monica's apartment|Purple walls, big window, far too nice for the rent.|Baingani deewar aur itna bada ghar, kiraya kam.
Smelly Cat|Phoebe's most famous song.|Phoebe ka sabse mashhoor gaana.
Marcel the monkey|Ross's naughty pet in the first season.|Ross ka shaitaan paaltu bandar.
Unagi|What Ross thinks means total awareness. It is eel.|Ross ko lagta hai total awareness. Asal mein machhli hai.
Pivot|What Ross screams while moving a sofa upstairs.|Sofa seedhi par le jaate Ross ki cheekh.
Orange sofa|The big comfy seat in the middle of the cafe.|Cafe ke beech wala aaramdaayak sofa.
Joey's recliner|A beloved chair named Rosita.|Joey ki pyaari kursi, naam Rosita.
Thanksgiving turkey|Bird that ends up on somebody's head.|Turkey jo kisi ke sar par pahunch jaati hai.
Rachel's trifle|Dessert with beef in it by mistake. Joey loved it.|Galti se keema wala dessert. Joey ko pasand aaya.
Regina Phalange|Phoebe's favourite fake name.|Phoebe ka pasandeeda nakli naam.
Ken Adams|Joey's favourite fake name.|Joey ka pasandeeda nakli naam.
Dr Drake Ramoray|Joey's soap opera doctor who falls down a lift shaft.|Joey ka TV wala doctor jo lift shaft mein girta hai.
Princess Consuela Banana Hammock|The new name Phoebe picks for herself.|Phoebe ka khud chuna hua naya naam.
Paolo|Rachel's handsome Italian boyfriend with very little English.|Rachel ka Italian boyfriend, angrezi bahut kam.
Mr Heckles|Grumpy neighbour downstairs who hates noise.|Neeche wala chidchida padosi.
Geller Cup|A troll doll trophy fought over in a family football game.|Parivaar ke football match ki troll wali trophy.
Foosball table|The boys' favourite furniture, with chicks inside once.|Ladkon ki pasandeeda table.
Mike Hannigan|Piano playing nice guy who marries Phoebe.|Piano wala shareef ladka, Phoebe ka pati.
Richard Burke|Monica's older boyfriend with the moustache.|Monica ka umar mein bada, moochh wala boyfriend.
Emily Waltham|English bride who hears the wrong name at the altar.|English dulhan, jisne mandap mein galat naam suna.
Carol Willick|Ross's first wife and Ben's mother.|Ross ki pehli patni aur Ben ki maa.
Chick and duck|Two noisy birds kept by Joey and Chandler.|Joey aur Chandler ke do shor machane wale pakshi.
Hugsy the penguin|Joey's bedtime toy.|Joey ka sone wala khilona.
Holiday Armadillo|Ross's desperate festive costume.|Ross ka majboori wala tyohaar costume.
Leather trousers|Ross gets stuck in these on a date.|Date par Ross inmein phans gaya.
We were on a break|The argument that never ends.|Kabhi na khatam hone wali behas.
Joey doesn't share food|The one rule of eating with Joey.|Joey ke saath khane ka ek hi rule.`],
potter: ['Harry Potter', `
Harry Potter|The boy who lived, with round glasses and a scar.|Gol chashma aur maathe par nishaan wala ladka.
Ron Weasley|Red haired best friend who is terrified of spiders.|Laal baalon wala dost, makdi se darta hai.
Hermione Granger|Cleverest witch in the class, always has the answer.|Class ki sabse hoshiyaar jaadugarni.
Luna Lovegood|Dreamy, odd and very kind Ravenclaw girl.|Khoyi khoyi, ajeeb par pyaari Ravenclaw ladki.
Albus Dumbledore|Wise headmaster with a very long white beard.|Lambi safed daadhi wale samajhdaar headmaster.
Lord Voldemort|Dark wizard with no nose. Do not say his name.|Bina naak ka dark jaadugar. Naam mat lena.
Severus Snape|Potions teacher with greasy hair and a big secret.|Potions teacher, chipchipe baal aur bada raaz.
Professor McGonagall|Strict teacher who can turn into a cat.|Sakht teacher jo billi ban sakti hain.
Draco Malfoy|Blond school bully from Slytherin.|Slytherin ka ghamandi ladka. My father will hear about this.
Dudley Dursley|Harry's greedy, spoilt cousin.|Harry ka laalchi, bigda hua cousin.
Hagrid|Huge, kind gamekeeper who loves dangerous animals.|Bada sa narm dil wala, khatarnaak jaanwaron ka shaukeen.
Dobby|Loyal house elf who is freed by a sock.|Wafadaar elf, ek moze se aazaad hua.
Sirius Black|Harry's godfather, who escaped from prison as a dog.|Harry ka godfather, kutta banke jail se bhaaga.
Remus Lupin|Gentle teacher who has a problem with the full moon.|Naram teacher, poore chaand se pareshaani.
Hogwarts|School of magic in a Scottish castle.|Quile mein bana jaadu ka school.
Hogsmeade|Village of shops that pupils visit at weekends.|Jaadui dukaanon wala gaon.
Gryffindor|House of the brave, with a lion badge.|Bahaduron ka house, sher ka nishaan.
Slytherin|House of the ambitious, with a snake badge.|Chaalaakon ka house, saanp ka nishaan.
Hufflepuff|House of the kind and hard working, with a badger badge.|Mehnati aur narm dil logon ka house.
Ravenclaw|House of the clever, with an eagle badge.|Hoshiyaaron ka house, baaz ka nishaan.
Quidditch|Sport played on flying broomsticks.|Udte jhadoo par khela jaane wala khel.
Triwizard Tournament|Dangerous contest between three magic schools.|Teen jaadui schoolon ka khatarnaak muqabla.
Golden Snitch|Tiny winged ball worth 150 points.|Pankhon wali chhoti sunehri ball, 150 points.
Bludger|Heavy ball that tries to knock players off brooms.|Bhaari ball jo khiladiyon ko jhadoo se giraati hai.
Butterbeer|Warm, sweet, foamy drink.|Jhaag wala meetha drink.
Chocolate Frog|Sweet that jumps away and comes with a card.|Uchhalne wali chocolate, andar ek card.
Invisibility Cloak|Cloth that hides whoever is under it.|Odho aur gayab ho jao.
Marauder's Map|Shows everyone in the castle and where they are.|Naksha jo batata hai castle mein kaun kahan hai.
Hogwarts Express|Red steam train from platform nine and three quarters.|Platform paune das wali laal train.
Knight Bus|Purple triple decker for stranded wizards.|Baingani teen manzila jaadui bus.
Dementor|Hooded creature that sucks out happiness.|Khushi choosne wala nakaabposh.
Basilisk|Giant snake that kills with a look.|Nazar se maarne wala bahut bada saanp.
Hedwig|Harry's snowy white owl.|Harry ka safed ullu.
Buckbeak|Proud creature, half horse and half eagle.|Aadha ghoda, aadha baaz. Izzat do.
Sorting Hat|Talking hat that picks your house.|Bolne wali topi jo house chunti hai.
Elder Wand|The most powerful wand ever made.|Sabse taaqatwar jaadui chhadi.`],
shameless: ['Shameless', `
Frank Gallagher|Drunk dad who would sell his own sofa, with a child on it.|Sharaabi papa, jo sofa bhi bech de, bachche samet.
Kevin Ball|Lovable, muscly barman. Brain not included.|Pyaara, muscular barman. Dimaag alag se lena padega.
Fiona Gallagher|Eldest sister who runs the house on no money and no sleep.|Badi behen, bina paise aur bina neend ghar chalati hai.
Veronica Fisher|Best friend next door with an opinion on everyone's love life.|Padosan aur best friend, sabki love life par raay.
Lip Gallagher|The family genius, talented at ruining his chances.|Ghar ka genius, mauke barbaad karne mein bhi topper.
Ian Gallagher|Red haired brother who dreams of the army.|Laal baalon wala bhai, army ka sapna.
Carl Gallagher|Little troublemaker who somehow becomes a policeman.|Chhota shaitaan jo kisi tarah police ban jaata hai.
Debbie Gallagher|The organised little sister who grows up bossy.|Samajhdaar chhoti behen, badi hoke boss.
Mickey Milkovich|Tough neighbour with rude words on his knuckles.|Tagda padosi, ungliyon par gaali likhi hai.
Svetlana|Fierce Russian who always ends up owning the place.|Khatarnaak Russian, aakhir mein sab uska.
Sheila Jackson|Cheerful neighbour who is scared to leave her house.|Khush mizaaj padosan jo ghar se nikalne se darti hai.
Monica Gallagher|Mum who turns up, causes chaos and leaves again.|Mummy jo aati hain, tabaahi machati hain, chali jaati hain.
Jimmy Steve|Charming car thief with more names than socks.|Handsome gaadi chor, mozon se zyada naam.
Aunt Ginger|Dead for years, yet still collecting her pension.|Kab ki guzar gayi, pension phir bhi aa rahi hai.
The Alibi Room|Grubby bar where Frank's tab is older than the stools.|Ganda sa bar, Frank ka udhaar stool se bhi puraana.
Patsy's Pies|Diner where Fiona works and flirts.|Diner jahan Fiona kaam aur flirting dono karti hai.
South Side|The rough part of Chicago the family calls home.|Chicago ka ghareeb ilaaka, inka ghar.
Squirrel fund|Family savings hidden away for winter bills.|Sardi ke bill ke liye chhupa hua paisa.
Hangover|Your head's revenge for last night.|Kal raat ka badla, sar se.
Walk of shame|Going home at dawn in last night's clothes.|Subah subah kal raat ke kapdon mein ghar.
Bar tab|The bill you hoped everyone had forgotten.|Woh bill jo aap chahte the sab bhool jaayein.
Pub crawl|A tour of bars that ends on your hands and knees.|Bar se bar ka safar, ant mein ghutnon par.
Dodging the landlord|Lights off, everybody quiet, nobody is home.|Light band, sab chup, ghar pe koi nahi.
Dodging the police|Acting casual at a very fast walk.|Ekdum casual, bas bahut tez chaal.
One night stand|A romance with a shorter life than milk.|Doodh se bhi jaldi khatam hone wala romance.
Secret affair|Everybody knows. Even the postman.|Sabko pata hai. Postman ko bhi.
Bad ex|Proof that love is blind and stupid.|Saboot ki pyaar andha bhi hai aur bewakoof bhi.
Drunk text|Sent at 2am, regretted at 9am.|Raat 2 baje bheja, subah 9 baje pachhtaya.
Homemade beer|Tastes of socks. Works perfectly.|Moze ka swaad. Kaam poora karti hai.
Happy hour|When bad decisions are half price.|Jab galat faisle aadhe daam par milte hain.
Fake injury|A sore neck that heals when the cheque arrives.|Gardan ka dard jo cheque aate hi theek.
Stolen car|Borrowed without the asking part.|Udhaar li, bas poochha nahi.
Skinny dipping|Swimming when you forgot your costume on purpose.|Swimming, costume jaan boojh ke bhoole.
Strip poker|A card game where the loser gets cold.|Patton ka khel, haarne wale ko thand lagti hai.
Dive bar|A pub where your shoes stick to the floor.|Bar jahan joote farsh se chipak jaayein.
Awkward breakfast|Toast with someone whose name you have forgotten.|Toast, us insaan ke saath jiska naam yaad nahi.`]
};
for (const k in TH) {
  const w = TH[k][1].trim().split('\n').map(l => { const p = l.split('|'); I[p[0]] = [p[1], p[2]]; return p[0]; }), pairs = [];
  for (let i = 0; i < w.length; i += 2) pairs.push([w[i], w[i + 1]]);
  C.WORDS[k] = { en: TH[k][0], hi: TH[k][0], pairs, theme: 1, cheeky: k === 'shameless' ? 1 : 0 };
}
/* charades only */
C.WORDS.films2 = { en: 'More films', hi: 'Aur filmein', only: 'cha', pairs: [], words: ['Dilwale Dulhania Le Jayenge', 'Krrish', 'Koi Mil Gaya', 'PK', 'Queen', 'Barfi!', 'Singham', 'Jab We Met', 'Om Shanti Om', 'Drishyam', 'Andhadhun', 'Bajrangi Bhaijaan', 'Gully Boy', 'Pathaan', 'Jawan', 'Mr India', 'Chandni Chowk To China', 'Tumbbad', 'Piku', 'Dabangg', 'Devdas', 'Padmaavat', 'Bajirao Mastani', 'Don', 'Dhoom', 'Ghajini', 'Robot', 'Kantara', 'Kahaani', 'English Vinglish', 'Vicky Donor', 'Badhaai Ho', 'Lage Raho Munna Bhai', '12th Fail', 'Laapataa Ladies', 'Animal', 'Karan Arjun', 'Coolie No 1', 'Raja Hindustani', 'Bobby'] };
C.HI = {};
C.WORDS.acts = { en: 'Funny situations', hi: 'Ajeeb situations', only: 'cha', pairs: [], words: `
Bargaining with the sabziwala|Sabziwale se mol bhaav karna
Mum hunting for the TV remote|Mummy ka remote dhoondhna
Eating a pani puri that is too big|Bahut badi pani puri khana
Getting on a packed Mumbai local|Bhari hui Mumbai local mein chadhna
Tying a saree for the first time|Pehli baar saree baandhna
Riding a scooter in the rain|Baarish mein scooter chalana
A sleepy security guard|Neend mein doobta watchman
Uncle dancing at a wedding|Shaadi mein naachte uncle
Hiding your report card from Papa|Papa se report card chhupana
A mosquito at 3am|Raat 3 baje machhar
Making the perfect round roti|Ekdum gol roti banana
Holding a selfie stick at the Taj Mahal|Taj Mahal par selfie lena
Losing your chappal at the temple|Mandir mein chappal kho jaana
Cutting onions and crying|Pyaaz kaat ke rona
Trying to thread a needle|Sui mein dhaaga daalna
Sneaking into the house late|Raat ko chupke se ghar aana
A monkey stealing your chips|Bandar ka chips cheenna
Cycling uphill with a gas cylinder|Cylinder lekar chadhai par cycle
Pushing a broken down car|Kharaab gaadi ko dhakka
Waiting for the pressure cooker whistle|Cooker ki seeti ka intezaar
Phone falling in the toilet|Phone toilet mein girna
Taking a photo of your food first|Khane se pehle uski photo lena
Trying to stop a sneeze in an exam|Exam mein chheenk rokna
Bride pretending to cry|Dulhan ka nakli rona
Haldi in your eyes|Aankh mein haldi jaana
Flying a kite and falling over|Patang udaate hue girna
Eating a very hot samosa|Bahut garam samosa khana
Dentist and a scared patient|Dentist aur dara hua mareez
Umpire giving a wrong out|Umpire ka galat out dena
Doing yoga with Baba on TV|TV wale baba ke saath yoga
Pretending the call is on mute|Call pe mute hone ka natak karna
Squeezing into old jeans|Purani jeans mein ghusna
Papa parking the car with everyone giving directions|Papa ki parking aur sabki salaah
Trying to open an achaar jar|Achaar ka dhakkan kholna
Fighting for the window seat|Window seat ke liye ladna
A lizard falling on you|Upar chhipkali girna
Bathing with cold water in January|January mein thande paani se nahaana
Eating with chopsticks for the first time|Pehli baar chopsticks se khaana
A wedding horse that will not move|Ghodi jo hilne ka naam na le
Trying to swat a fly with a newspaper|Akhbaar se makkhi maarna
Dancing with a full plate in your hand|Bhari plate haath mein leke naachna
Hiding sweets from the ants|Cheentiyon se mithai bachana
Sleeping on a moving bus|Chalti bus mein sona
Waking up late for an exam|Exam ke din der se uthna
Holding an umbrella that flips inside out|Chhaata hawa mein ulta ho jaana
Teaching Dadi to use a smartphone|Dadi ko smartphone sikhana
Getting a haircut you hate|Kharaab haircut ho jaana
Crossing a busy Indian road|Bheed wali sadak paar karna
Stepping on cow dung in new shoes|Naye joote se gobar pe pair padna
Carrying ten shopping bags in one go|Ek hi baar mein das thaili uthana
Chasing a train with a suitcase|Suitcase leke train ke peeche bhaagna
Pulling a kurta over a big hairstyle|Hairstyle bachaate hue kurta pehenna
Getting stuck in a lift|Lift mein phans jaana
A goat eating your garland|Bakri ka aapki maala kha jaana
Lighting a rocket and running away|Rocket jala ke bhaagna
Finding a hair in the biryani|Biryani mein baal nikalna
Pretending to like a birthday gift|Gift pasand aane ka natak karna
Trying to catch the last gulab jamun in the syrup|Chaashni mein aakhri gulab jamun pakadna
Walking on hot sand without chappals|Garam ret pe nange pair chalna
Washing Holi colour off your face|Chehre se Holi ka rang chhudana`.trim().split('\n').map(l => { const p = l.split('|'); C.HI[p[0]] = p[1]; return p[0]; }) };
if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
