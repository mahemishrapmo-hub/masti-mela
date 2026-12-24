/* One line on what each word means. Format is word|English|Hinglish. */
(function (root) {
'use strict';
const TXT = `
Pani puri|Crisp hollow puris filled with spicy mint water, eaten in one bite.|Kurkuri puri mein teekha pudina paani, ek hi baar mein munh mein.
Dahi puri|Crisp puris filled with potato, chutney and sweet yoghurt.|Puri mein aloo, chutney aur meetha dahi.
Vada pav|Spicy potato fritter in a soft bun. Mumbai's own burger.|Pav ke andar teekha batata vada. Mumbai ka burger.
Pav bhaji|Buttery mashed vegetable curry eaten with toasted buns.|Makkhan wali masaledar sabzi, garam pav ke saath.
Samosa|Fried triangle of pastry stuffed with spiced potato.|Tikona, tala hua, andar masaledar aloo.
Kachori|Round, flaky fried pastry stuffed with spiced dal or onion.|Gol khasta poori, andar dal ya pyaaz ka masala.
Bhel puri|Puffed rice tossed with onion, sev and tangy chutneys.|Murmure, pyaaz, sev aur khatti meethi chutney ka mix.
Sev puri|Flat crisp puris topped with potato, chutney and lots of sev.|Chapti puri par aloo, chutney aur dher saari sev.
Chole bhature|Spicy chickpeas with big puffy fried bread.|Masaledar chole aur phoole hue bade bhature.
Chole kulche|Spicy chickpeas with soft, flat baked bread.|Masaledar chole aur naram kulche.
Momos|Steamed dumplings from the Himalayas, served with fiery red chutney.|Pahaadon se aaye bhaap wale dumpling, teekhi laal chutney ke saath.
Spring roll|Thin fried roll filled with vegetables or noodles.|Patla kurkura roll, andar sabzi ya noodles.
Aloo tikki|Shallow fried potato patty topped with chutney.|Tawe par sika aloo ka cutlet, upar chutney.
Ragda pattice|Potato patties drowned in white pea curry.|Aloo ki pattice par safed matar ka ragda.
Jalebi|Orange spirals of fried batter soaked in sugar syrup.|Chaashni mein doobi narangi gol gol mithai.
Imarti|Flower shaped cousin of the jalebi, made from urad dal.|Jalebi ki phool jaisi behen, urad dal se bani.
Bhutta|Corn on the cob roasted on coals, rubbed with lemon and salt.|Koyle par bhuna makka, nimbu aur namak ke saath.
Moongphali|Roasted peanuts, sold in paper cones in winter.|Bhuni hui peanuts, sardiyon mein kaagaz ke cone mein.
Kulfi|Dense, slow frozen Indian ice cream, often on a stick.|Gaadhi desi ice cream, aksar dandi par.
Falooda|Cold rose milk with noodles, basil seeds and ice cream.|Thanda gulaabi doodh, sevai, sabja aur ice cream.
Dabeli|Kutchi bun stuffed with sweet and spicy potato, peanuts and pomegranate.|Kutch ka pav, andar meetha teekha aloo, peanuts aur anaar.
Egg roll|Kolkata street wrap of paratha with a layer of egg.|Kolkata ka roll, paratha ke saath anda.
Kathi roll|Paratha wrapped around grilled kebab or paneer.|Paratha mein lipta kebab ya paneer.
Gola|Crushed ice on a stick, soaked in bright coloured syrup.|Dandi par barf ka choora, rangeen sharbat ke saath.
Papdi chaat|Flat crackers with potato, yoghurt and chutneys.|Papdi par aloo, dahi aur chutney.
Dahi vada|Soft lentil dumplings soaked in yoghurt.|Dahi mein doobe naram dal ke vade.
Rajma chawal|Red kidney bean curry with rice. A Sunday classic in the north.|Rajma aur chawal. Sunday ka pakka plan.
Kadhi chawal|Tangy yoghurt and gram flour curry with rice.|Dahi aur besan ki khatti kadhi, chawal ke saath.
Idli|Soft white steamed cakes of rice and lentils.|Chawal aur dal ke naram safed bhaap wale cake.
Dhokla|Spongy, tangy steamed snack from Gujarat.|Gujarat ka naram, khatta, spongy nashta.
Dosa|Thin crisp pancake of fermented rice and lentils.|Chawal aur dal ka patla kurkura chilla.
Uttapam|Thick soft pancake with onion and tomato on top.|Mota naram dosa, upar pyaaz aur tamatar.
Poha|Flattened rice cooked with onion, turmeric and peanuts.|Chivda, pyaaz, haldi aur peanuts ka nashta.
Upma|Savoury semolina porridge with mustard seeds and curry leaves.|Sooji ka namkeen nashta, rai aur kadi patta ke saath.
Khichdi|Soft rice and dal cooked together. What you eat when ill.|Dal chawal ek saath. Bimaar pado toh yahi milti hai.
Pulao|Rice cooked with whole spices and vegetables.|Khade masale aur sabzi ke saath bane chawal.
Aloo paratha|Flatbread stuffed with spiced potato, best with butter.|Aloo bhara paratha, makkhan ke saath best.
Gobi paratha|Flatbread stuffed with grated, spiced cauliflower.|Masaledar gobi bhara paratha.
Roti|Everyday round flatbread of wheat flour.|Roz ki gol gehun ki roti.
Naan|Soft, chewy bread baked in a clay tandoor.|Tandoor mein bani naram roti.
Palak paneer|Cubes of fresh cheese in a green spinach gravy.|Hari palak ki gravy mein paneer.
Matar paneer|Cubes of fresh cheese with green peas in tomato gravy.|Tamatar ki gravy mein matar aur paneer.
Dal makhani|Black lentils slow cooked with butter and cream.|Kaali dal, makkhan aur cream mein dheere dheere paki.
Dal tadka|Yellow lentils finished with sizzling spiced ghee.|Peeli dal par garam ghee ka tadka.
Papad|Thin, crackly lentil wafer served beside a meal.|Khane ke saath patla kurkura papad.
Achaar|Spicy pickle of mango, lime or chilli in oil.|Tel mein aam, nimbu ya mirchi ka teekha pickle.
Raita|Cool yoghurt side dish with cucumber or boondi.|Thanda dahi, kheera ya boondi ke saath.
Lassi|Thick churned yoghurt drink, sweet or salty.|Dahi ka gaadha drink, meetha ya namkeen.
Thepla|Soft spiced Gujarati flatbread that travels to every holiday.|Gujarati masala roti, har trip par saath jaati hai.
Methi paratha|Flatbread kneaded with fenugreek leaves.|Methi ke patton wala paratha.
Sambar|South Indian lentil and vegetable stew with tamarind.|Dal, sabzi aur imli ka South Indian sambar.
Rasam|Thin, peppery, sour South Indian soup.|Patla, khatta, kaali mirch wala South Indian soup.
Baingan bharta|Aubergine roasted over fire, then mashed with spices.|Aag par bhuna baingan, masale ke saath mash.
Aloo gobi|Dry curry of potato and cauliflower.|Aloo aur gobi ki sookhi sabzi.
Gulab jamun|Fried milk dumplings soaked in rose syrup.|Khoye ke gol laddu jaise, gulaab ki chaashni mein.
Rasgulla|Spongy white cheese balls in light syrup.|Chhene ke safed spongy gole, halki chaashni mein.
Ladoo|Round sweet ball of flour, ghee and sugar. No celebration without it.|Besan, ghee aur cheeni ka gola. Iske bina khushi adhoori.
Peda|Soft, flat sweet made from thickened milk.|Khoye ki naram chapti mithai.
Kaju katli|Thin cashew diamonds, often with silver foil.|Kaju ki patli barfi, chaandi ke vark ke saath.
Barfi|Square fudge made from thickened milk and sugar.|Khoya aur cheeni ki chaukor mithai.
Rasmalai|Soft cheese discs in chilled saffron milk.|Kesar wale thande doodh mein naram chhena.
Kheer|Rice slowly simmered in sweet milk.|Meethe doodh mein paka chawal.
Gajar halwa|Winter pudding of grated carrot, milk and ghee.|Sardiyon ka gajar, doodh aur ghee ka halwa.
Sooji halwa|Warm semolina pudding with ghee, often served as prasad.|Ghee mein bhuni sooji ka halwa, aksar prasad mein.
Soan papdi|Flaky sweet that melts away and gets regifted every Diwali.|Reshe wali mithai jo har Diwali ghar ghar ghoomti hai.
Mysore pak|Rich ghee and gram flour fudge from Karnataka.|Karnataka ki ghee aur besan wali mithai.
Ghevar|Honeycomb disc soaked in syrup, made for Teej in Rajasthan.|Rajasthan ki jaalidaar mithai, Teej par banti hai.
Malpua|Sweet fried pancake dipped in syrup.|Chaashni mein dooba meetha pancake.
Sandesh|Delicate Bengali sweet of fresh cheese and sugar.|Chhene aur cheeni ki Bengali mithai.
Shrikhand|Strained sweet yoghurt with saffron and cardamom.|Chhana hua meetha dahi, kesar aur elaichi ke saath.
Basundi|Thick, sweet, slowly reduced milk with nuts.|Dheere dheere gaadha kiya meetha doodh, meve ke saath.
Petha|Translucent sweet made from ash gourd. Agra is famous for it.|Agra ki mashhoor mithai, safed kaddu se bani.
Chikki|Hard, crunchy bar of peanuts and jaggery.|Moongphali aur gud ki kadak patti.
Shah Rukh Khan|Bollywood star famous for romance and open arms. Known as King Khan.|Romance aur khuli baahon wale star. King Khan.
Salman Khan|Bollywood action star, known as Bhai, often without a shirt.|Bollywood ke Bhai, shirt aksar gayab.
Amitabh Bachchan|Veteran star with the deep voice. Hosted Kaun Banega Crorepati.|Gehri awaaz wale mahanayak. Kaun Banega Crorepati ke host.
Dharmendra|Classic action hero, Veeru in Sholay.|Purane action hero, Sholay ke Veeru.
Rajinikanth|Tamil superstar loved for impossible style and stunts.|Tamil superstar, style aur namumkin stunt ke raja.
Kamal Haasan|Tamil actor known for playing many roles and heavy disguises.|Tamil actor, kai roles aur zabardast makeup ke liye mashhoor.
Deepika Padukone|Actor from Om Shanti Om and Padmaavat, once a badminton player.|Om Shanti Om aur Padmaavat ki star, pehle badminton khelti thi.
Priyanka Chopra|Miss World 2000 who became a Bollywood and Hollywood star.|Miss World 2000, phir Bollywood aur Hollywood dono mein star.
Alia Bhatt|Actor from Raazi and Gangubai Kathiawadi.|Raazi aur Gangubai Kathiawadi ki star.
Kiara Advani|Actor from Kabir Singh and Shershaah.|Kabir Singh aur Shershaah ki star.
Ranveer Singh|High energy actor from Gully Boy, famous for wild clothes.|Gully Boy ke star, ajeeb kapdon ke shaukeen.
Ranbir Kapoor|Actor from Barfi and Rockstar, from the Kapoor film family.|Barfi aur Rockstar ke star, Kapoor khandaan se.
Akshay Kumar|Action and comedy star nicknamed Khiladi.|Action aur comedy ke Khiladi.
Ajay Devgn|Star of Singham, who first appeared standing across two motorbikes.|Singham ke star, pehli entry do bikes par khade hoke.
Madhuri Dixit|Dancing star of the nineties. Think Ek Do Teen.|Nabbe ke dashak ki dancing queen. Ek Do Teen yaad hai?
Juhi Chawla|Bubbly nineties star and former Miss India.|Nabbe ki chulbuli star aur purani Miss India.
Hrithik Roshan|Star of Krrish, known for liquid smooth dancing.|Krrish ke star, dance mein haddi hi nahi.
Tiger Shroff|Action star known for flips and martial arts.|Flip aur martial arts wale action star.
Allu Arjun|Telugu star of Pushpa, known for dance and swagger.|Pushpa ke Telugu star, dance aur swag ke liye mashhoor.
Prabhas|Telugu star who played Baahubali.|Telugu star jo Baahubali bane.
Kareena Kapoor|Actor who played the chatty Geet in Jab We Met.|Jab We Met ki baatooni Geet.
Karisma Kapoor|Nineties star of Raja Hindustani, Kareena's elder sister.|Raja Hindustani ki star, Kareena ki badi behen.
Paresh Rawal|Comic genius who played Baburao in Hera Pheri.|Hera Pheri ke Baburao, comedy ke ustaad.
Johnny Lever|Comedy actor and one of India's first stand up stars.|Comedy actor, India ke pehle stand up stars mein se ek.
Govinda|Nineties comedy hero with bright shirts and brilliant dancing.|Chamkeele shirt aur zabardast dance wale comedy hero.
Mithun Chakraborty|The original Disco Dancer.|Asli Disco Dancer.
Pankaj Tripathi|Calm, dry actor who was Kaleen Bhaiya in Mirzapur.|Mirzapur ke Kaleen Bhaiya, ekdum shaant andaaz.
Nawazuddin Siddiqui|Intense actor from Gangs of Wasseypur and Sacred Games.|Gangs of Wasseypur aur Sacred Games ke dumdaar actor.
Sholay|1975 classic. Two crooks take on the bandit Gabbar Singh.|1975 ki film. Jai aur Veeru banaam Gabbar Singh.
Deewaar|1975 drama. One brother is a smuggler, the other a policeman.|1975 ki film. Ek bhai smuggler, doosra police.
Lagaan|Villagers play cricket against the British to cancel a tax.|Gaon wale lagaan maaf karane ko angrezon se cricket khelte hain.
Chak De India|A disgraced coach leads the women's hockey team to glory.|Coach Kabir Khan aur women's hockey team ki jeet.
Dangal|A father trains his daughters to become champion wrestlers.|Ek pita apni betiyon ko pehelwan banata hai.
Sultan|A wrestler from Haryana fights his way back.|Haryana ke pehelwan ki wapsi.
3 Idiots|Three engineering students and one very odd genius. All is well.|Teen engineering ke dost aur ek genius. All is well.
Munna Bhai MBBS|A gangster pretends to be a medical student.|Ek gunda doctor banne medical college pahunchta hai.
Hera Pheri|Three broke men get a kidnapper's phone call by mistake.|Teen kangaal aur ek galat kidnapping call.
Welcome|A decent man falls for the sister of a gangster.|Ek shareef ladka aur gangster ki behen.
Baahubali|Epic about a lost prince. Why did Kattappa kill him?|Khoye hue rajkumar ki kahani. Kattappa ne kyun maara?
RRR|Two freedom fighters become friends. Home of the song Naatu Naatu.|Do krantikaari dost. Naatu Naatu wali film.
Dil Chahta Hai|Three friends grow up, fall out and visit Goa.|Teen dost, Goa trip aur badi hoti zindagi.
Zindagi Na Milegi Dobara|Three friends face their fears on a road trip in Spain.|Teen dost, Spain ki road trip aur apne darr ka saamna.
Kabhi Khushi Kabhie Gham|Rich family drama with tears, songs and a helicopter.|Ameer parivaar, aansoo, gaane aur helicopter.
Kuch Kuch Hota Hai|A little girl reunites her father with his college best friend.|Chhoti Anjali apne papa ko college wali dost se milati hai.
Golmaal|Comedy series about a gang of lovable fools.|Ullu doston ke gang wali comedy series.
Dhamaal|Four idiots race to find hidden treasure under a big W.|Chaar bewakoof aur bade W ke neeche khazana.
Pushpa|A labourer rises through red sandalwood smuggling. Jhukega nahi.|Laal chandan ki smuggling. Jhukega nahi.
KGF|A boy from the streets sets out to rule a gold mine.|Sadak ka ladka sone ki khadaan ka raja banne nikalta hai.
Mughal-E-Azam|1960 epic. A prince loves a court dancer against his father's will.|1960 ki film. Shehzada Salim aur Anarkali ka pyaar.
Jodhaa Akbar|Romance of a Mughal emperor and a Rajput princess.|Mughal badshah aur Rajput rajkumari ka pyaar.
Taare Zameen Par|A teacher helps a boy with dyslexia shine.|Ek teacher dyslexia wale bachche ki madad karta hai.
Chhichhore|Hostel friends relive their days as lovable losers.|Hostel ke loser doston ki yaadein.
Bhool Bhulaiyaa|Haunted palace mystery with the dancing Manjulika.|Bhootiya mahal aur naachti Manjulika.
Stree|A ghost takes the men of a small town. O stree kal aana.|Mardon ko uthane wali bhootni. O stree kal aana.
Rohit Sharma|Opening batter nicknamed Hitman, with three ODI double centuries.|Hitman opener, ODI mein teen double century.
Virat Kohli|Aggressive batter and former captain, king of the run chase.|Josheela batter aur purane captain, chase ke king.
Sachin Tendulkar|Batting great with one hundred international centuries.|Sau international century wale Master Blaster.
Rahul Dravid|Patient batter nicknamed The Wall.|Sabr wale batter, naam hi The Wall.
MS Dhoni|Calm wicketkeeper captain who hit the winning six in 2011.|Captain Cool, 2011 ka winning six.
Rishabh Pant|Wicketkeeper batter who plays outrageous shots.|Ajeeb aur zabardast shots wale wicketkeeper batter.
Kapil Dev|All rounder who captained India to the 1983 World Cup.|1983 World Cup jeetne wale captain.
Hardik Pandya|Big hitting fast bowling all rounder.|Bade chhakke aur fast bowling wale all rounder.
Jasprit Bumrah|Fast bowler with a strange action and deadly yorkers.|Alag action aur khatarnaak yorker wale bowler.
Mohammed Shami|Fast bowler with a perfect seam and lots of World Cup wickets.|Seedhi seam aur World Cup ke dher saare wicket.
Yuvraj Singh|Hit six sixes in one over in 2007.|2007 mein ek over mein chhe chhakke.
Suresh Raina|Left handed batter and brilliant fielder, loved in Chennai.|Left handed batter aur kamaal ke fielder, Chennai ke laadle.
Anil Kumble|Leg spinner who took all ten wickets in one innings.|Ek innings mein dason wicket lene wale spinner.
Harbhajan Singh|Off spinner nicknamed the Turbanator.|Turbanator naam ke off spinner.
Virender Sehwag|Fearless opener who scored a triple century at top speed.|Bekhauf opener, tez raftaar triple century.
Gautam Gambhir|Gritty opener who made 97 in the 2011 World Cup final.|2011 World Cup final mein 97 banane wale opener.
Smriti Mandhana|Elegant left handed opener for the women's team.|Women's team ki shaandaar left handed opener.
Harmanpreet Kaur|Power hitter and captain who made 171 not out in 2017.|2017 mein 171 not out banane wali captain.
Ravindra Jadeja|All rounder who celebrates by twirling his bat like a sword.|Bat ko talwar jaise ghumane wale all rounder.
Ravichandran Ashwin|Clever off spinner with more than 500 Test wickets.|500 se zyada Test wicket wale chaalaak spinner.
Sunil Gavaskar|Opening great, the first to reach 10,000 Test runs.|Test mein 10,000 run banane wale pehle batter.
Ravi Shastri|Former all rounder, coach and booming commentator.|Purane all rounder, coach aur dumdaar commentator.
Diwali|Festival of lights with diyas, sweets and fireworks.|Diye, mithai aur pataakhon wala roshni ka tyohaar.
Dussehra|Marks Rama's win over Ravana, whose giant effigy is burnt.|Ram ki jeet. Raavan ka bada putla jalta hai.
Holi|Spring festival of coloured powder and water fights.|Rang, gulaal aur paani ka tyohaar.
Rang Panchami|A second day of colours, five days after Holi.|Holi ke paanch din baad phir se rang.
Navratri|Nine nights of worship, fasting and garba.|Nau raatein, vrat aur garba.
Durga Puja|Bengal's biggest festival, with grand statues of the goddess.|Bengal ka sabse bada tyohaar, Maa Durga ke pandal.
Raksha Bandhan|Sisters tie a thread on their brothers and get presents.|Behen raakhi baandhti hai, bhai gift deta hai.
Bhai Dooj|Sisters bless their brothers with a tilak, just after Diwali.|Diwali ke baad behen bhai ko tilak lagati hai.
Lohri|Punjabi winter bonfire with peanuts, popcorn and songs.|Punjab ka alaav, moongphali, popcorn aur gaane.
Makar Sankranti|January harvest festival of kites and sesame sweets.|January ka tyohaar, patang aur til ke laddu.
Onam|Kerala's harvest festival of flower carpets and boat races.|Kerala ka tyohaar, phoolon ki rangoli aur boat race.
Pongal|Tamil harvest festival named after a dish that boils over.|Tamil fasal ka tyohaar, ubalte pongal ke naam par.
Ganesh Chaturthi|Ganesha idols are welcomed home, then immersed in water.|Bappa ghar aate hain, phir visarjan hota hai.
Janmashtami|Krishna's birthday, when teams climb to smash a pot of curd.|Krishna ka janamdin, dahi handi todte hain.
Eid|Celebration at the end of Ramadan with prayers, sevai and gifts.|Ramzan ke baad namaaz, sevai aur eidi.
Baisakhi|April harvest festival and Sikh new year in Punjab.|April mein Punjab ki fasal aur khushi ka tyohaar.
Bihu|Assam's festival of music, dance and farming.|Assam ka naach gaane aur kheti ka tyohaar.
Karva Chauth|Wives fast all day until they see the moon.|Patniyan chaand dikhne tak vrat rakhti hain.
Teej|Monsoon festival of swings, mehendi and green clothes.|Saawan ke jhoole, mehendi aur hare kapde.
Mumbai|City of films, local trains and never enough space.|Film, local train aur jagah ki kami wala shehar.
Delhi|The capital, with old forts, chaat and serious traffic.|Rajdhani. Quile, chaat aur traffic.
Jaipur|Rajasthan's Pink City, full of palaces and bazaars.|Rajasthan ka Gulaabi shehar, mahal aur bazaar.
Jodhpur|Rajasthan's Blue City under the huge Mehrangarh Fort.|Mehrangarh quile ke neeche Neela shehar.
Ahmedabad|Gujarat's biggest city, known for textiles and kites.|Gujarat ka sabse bada shehar, kapda aur patang.
Surat|Gujarati city that cuts most of the world's diamonds.|Duniya ke zyadatar heere yahin tarashte hain.
Kolkata|City of the Howrah Bridge, rosogolla and yellow taxis.|Howrah Bridge, rosogolla aur peeli taxi wala shehar.
Chennai|Tamil Nadu's capital, with Marina Beach and filter coffee.|Tamil Nadu ki rajdhani, Marina Beach aur filter coffee.
Lucknow|City of nawabs, kebabs and very polite speech.|Nawab, kebab aur tehzeeb ka shehar.
Agra|Home of the Taj Mahal and petha.|Taj Mahal aur petha ka shehar.
Bengaluru|India's tech city, with gardens and legendary traffic.|Tech ka shehar, baagh aur mashhoor traffic.
Hyderabad|City of the Charminar, pearls and biryani.|Charminar, moti aur biryani ka shehar.
Shimla|Himalayan hill town and old British summer capital.|Pahaadi shehar, angrezon ki garmiyon ki rajdhani.
Manali|Himalayan resort for snow, honeymoons and adventure.|Barf, honeymoon aur adventure wali pahaadi jagah.
Varanasi|Ancient holy city of ghats on the Ganga.|Ganga ke ghaaton wala pracheen shehar.
Prayagraj|City where the Ganga meets the Yamuna. It hosts the Kumbh Mela.|Ganga aur Yamuna ka sangam, Kumbh Mela yahin hota hai.
Amritsar|Punjab's home of the Golden Temple.|Punjab mein Golden Temple ka shehar.
Chandigarh|Planned city that is the capital of two states.|Plan karke bana shehar, do rajyon ki rajdhani.
Udaipur|Romantic city of lakes and palaces in Rajasthan.|Rajasthan ka jheelon aur mahalon wala shehar.
Mysuru|Karnataka city with a palace lit by thousands of bulbs.|Karnataka ka shehar, hazaaron bulb se jagmagata mahal.
Kochi|Kerala port known for Chinese fishing nets.|Kerala ka bandargaah, Chinese fishing nets ke liye mashhoor.
Goa|Beach state of parties, churches and fish curry.|Beach, party, church aur fish curry.
Pune|University city near Mumbai, proud of its culture and naps.|Padhai aur dopahar ki neend wala shehar.
Nagpur|City of oranges, near the centre of India.|Santron ka shehar, India ke beech mein.
Vadodara|Gujarati city of the Laxmi Vilas Palace and huge garba nights.|Laxmi Vilas Palace aur bade garba wala shehar.
Rajkot|Lively city in Saurashtra where Gandhi spent his childhood.|Saurashtra ka shehar, Gandhiji ka bachpan yahin beeta.
Taj Mahal|White marble tomb built by Shah Jahan for his wife Mumtaz.|Shah Jahan ne Mumtaz ke liye banaya safed makbara.
Red Fort|Mughal fort in Delhi where the Prime Minister speaks each 15 August.|Dilli ka laal quila, 15 August ka bhaashan yahin hota hai.
India Gate|War memorial arch in the middle of Delhi.|Dilli mein shaheedon ki yaad mein bana gate.
Gateway of India|Stone arch on the Mumbai waterfront.|Mumbai mein samundar kinare bana bada gate.
Hawa Mahal|Pink palace in Jaipur with hundreds of tiny windows.|Jaipur ka gulaabi mahal, saikdon chhoti khidkiyan.
Amer Fort|Hilltop fort near Jaipur with a glittering hall of mirrors.|Jaipur ke paas pahaadi quila, andar Sheesh Mahal.
Qutub Minar|Tall medieval brick tower in Delhi.|Dilli ki oonchi puraani eent ki minar.
Charminar|Monument in Hyderabad with four towers.|Hyderabad ki chaar minaron wali imaarat.
Golden Temple|Holiest Sikh shrine, which feeds thousands free every day.|Sikhon ka sabse pavitra gurudwara, roz hazaaron ka langar.
Lotus Temple|Bahai temple in Delhi shaped like a flower.|Dilli mein kamal ke phool jaisa mandir.
Dal Lake|Srinagar lake full of houseboats and shikaras.|Srinagar ki jheel, houseboat aur shikara.
Kerala backwaters|Quiet canals and lagoons lined with palm trees.|Nariyal ke pedon ke beech shaant nehrein.
Ajanta caves|Ancient Buddhist caves with famous wall paintings.|Puraani Buddhist gufaayein, deewar par paintings.
Ellora caves|Caves with a whole temple carved out of one rock.|Gufaayein, jahan ek hi chattaan se poora mandir bana.
Rann of Kutch|Vast white salt desert in Gujarat.|Gujarat ka safed namak ka registan.
Jaisalmer desert|Golden sand dunes and camel rides in Rajasthan.|Rajasthan ki sunehri ret aur oont ki sawari.
Howrah Bridge|Huge steel bridge in Kolkata, put together with rivets.|Kolkata ka bada steel ka pul.
Bandra Worli Sea Link|Long cable bridge over the sea in Mumbai.|Mumbai mein samundar ke upar lamba pul.
Marine Drive|Curved seafront in Mumbai that glitters like a necklace at night.|Mumbai ka samundar kinara, raat ko haar jaisa chamakta hai.
Juhu beach|Busy Mumbai beach known for snacks and film star homes.|Mumbai ka beach, chaat aur film stars ke ghar.
Statue of Unity|The world's tallest statue, of Sardar Patel in Gujarat.|Duniya ki sabse oonchi murti, Sardar Patel ki.
Sabarmati Ashram|Gandhi's riverside home, where the salt march began.|Gandhiji ka ashram, Dandi March yahin se shuru hua.
Amul|Dairy cooperative known for butter and the polka dot girl.|Makkhan aur polka dot wali ladki ke liye mashhoor dairy.
Mother Dairy|Milk and ice cream brand with booths across Delhi.|Dilli mein doodh aur ice cream ke booth.
Haldiram|Namkeen and sweets giant that began in Bikaner.|Bikaner se shuru hui namkeen aur mithai ki company.
Bikaji|Snack brand named after Bikaner, famous for bhujia.|Bikaner ki bhujia wali company.
Parle-G|Cheap glucose biscuit with a child on the packet, made for chai.|Bachche ki photo wala biscuit, chai ka saathi.
Marie|Plain round biscuit that aunties call healthy.|Gol saada biscuit, aunty log ka healthy option.
Boat|Indian brand of headphones and earphones.|Headphone aur earphone ka Indian brand.
Noise|Indian brand of smartwatches and earbuds.|Smartwatch aur earbuds ka Indian brand.
Zomato|Food delivery app with a red logo and cheeky notifications.|Laal logo wali khana delivery app, mazedaar notification.
Swiggy|Food delivery app with an orange logo.|Narangi logo wali khana delivery app.
Ola|Indian app for booking cabs and autos.|Cab aur auto book karne ki Indian app.
Rapido|App best known for booking a motorbike ride.|Bike taxi ke liye mashhoor app.
Titan|Tata's watch brand with a famous Mozart tune.|Tata ki ghadi, Mozart wali tune ke saath.
Fastrack|Younger, trendier watch and accessory brand from Titan.|Titan ka jawaan, stylish brand.
Tata|Giant group that makes everything from salt to cars.|Namak se lekar gaadi tak sab banane wala group.
Mahindra|Group known for tractors and tough SUVs.|Tractor aur mazboot SUV wali company.
Blinkit|App that brings groceries in minutes. Once called Grofers.|Minton mein saamaan. Pehle naam Grofers tha.
Zepto|Speedy grocery app started by two teenagers.|Do teenager ne shuru ki tez grocery app.
Dabur|Old Ayurvedic company, maker of a famous chyawanprash.|Chyawanprash wali puraani Ayurvedic company.
Patanjali|Ayurvedic products brand linked with Baba Ramdev.|Baba Ramdev se judi Ayurvedic company.
Fevicol|White glue famous for very funny adverts.|Safed gond, mazedaar ads ke liye mashhoor.
Fevikwik|Instant glue in a tiny tube. Mind your fingers.|Chhoti tube, turant chipkaaye. Ungli bachao.
Paytm|Payment app whose speaker announces money in shops.|Payment app, dukaan mein speaker bolta hai.
PhonePe|Purple payment app used to send money by phone.|Baingani rang ki payment app.
Nykaa|Beauty and make up shopping app.|Makeup aur beauty ki shopping app.
Mamaearth|Brand of natural style skin, hair and baby products.|Skin, baal aur baby products ka brand.
Zerodha|App for buying and selling shares.|Share kharidne bechne ki app.
Groww|App for mutual funds and shares.|Mutual fund aur share ki app.
Thums Up|Strong Indian cola with macho adverts.|Strong desi cola, macho ads ke saath.
Limca|Cloudy lemon and lime fizzy drink.|Nimbu wala thanda drink.
Hajmola|Tangy digestive tablets that children eat like sweets.|Chatpati haazme ki goli, bachche toffee jaise khate hain.
Pan Pasand|Boiled sweet that tastes like paan.|Paan ke swaad wali toffee.
Pressure cooker|Sealed pot that whistles when the dal is nearly done.|Seeti maarne wala bartan, dal ka saathi.
Kadhai|Deep round pan for frying and curries.|Talne aur sabzi banane ka gehra bartan.
Belan|Rolling pin for rotis, feared by naughty children.|Roti belne ka danda, shaitaan bachchon ka darr.
Chimta|Metal tongs for turning rotis on the flame.|Roti palatne ka chimta.
Steel dabba|Shiny steel storage box that never contains what you hoped.|Steel ka dabba, andar kabhi biscuit nahi hota.
Tiffin|Stacked lunch box carried to school or work.|School ya office le jaane wala khane ka dabba.
Matka|Round clay pot that keeps water cool.|Paani thanda rakhne wala mitti ka ghada.
Surahi|Clay jug with a long thin neck.|Lambi gardan wala mitti ka jug.
Jhadoo|Broom for sweeping floors.|Farsh saaf karne ki cheez.
Pocha|Wet cloth or mop for wiping floors.|Farsh ponchhne ka geela kapda.
Charpai|Light bed with a frame of woven rope.|Rassi se buni halki khaat.
Jhoola|A swing, often indoors in Gujarati homes.|Jhoolne ke liye, Gujarati gharon mein andar bhi.
Balti|Bucket, usually for a bath.|Nahane ke paani ka bucket.
Lota|Small round metal pot for pouring water.|Paani daalne ka chhota gol bartan.
Mixer grinder|Loud electric machine for chutneys and masala.|Chutney aur masala peesne ki shor wali machine.
Sil batta|Flat stone and roller for grinding chutney by hand.|Haath se chutney peesne ka patthar.
Diya|Small clay oil lamp.|Mitti ka chhota deepak.
Agarbatti|Incense stick burnt for prayer and scent.|Pooja mein jalne wali khushboodar batti.
Chappal|Flat sandal, also a mother's long range missile.|Pair mein pehno, ya mummy ki missile.
Jutti|Embroidered flat shoe from Punjab.|Punjab ki kadhai wali jooti.
Rajai|Thick cotton quilt for winter.|Sardiyon ki moti razaai.
Chaddar|Thin bed sheet or light cover.|Patli bichhane ya odhne ki chaadar.
Masala dabba|Round tin with small bowls of everyday spices.|Roz ke masalon ka gol dabba.
Achaar jar|Big jar where pickle matures in the sun.|Dhoop mein achaar pakne wali barni.
Saree|Long unstitched cloth draped around the body.|Lamba bina sila kapda, jo lapeta jaata hai.
Lehenga|Long full skirt worn at weddings.|Shaadi mein pehni jaane wali ghaghra jaisi skirt.
Kurta|Loose long shirt without a collar.|Dheela lamba bina collar ka kurta.
Sherwani|Long buttoned coat worn by grooms.|Dulhe ka lamba button wala coat.
Dhoti|Unstitched cloth wrapped and tucked between the legs.|Kamar par lapeta kapda, pairon ke beech se khonsa.
Lungi|Comfortable cloth wrapped around the waist like a skirt.|Kamar par lapeta aaramdaayak kapda. Lungi dance!
Dupatta|Long scarf worn with a suit or lehenga.|Suit ya lehenge ke saath ki lambi chunni.
Shawl|Warm wrap for the shoulders. Kashmir's are famous.|Kandhon par garam kapda, Kashmir ki mashhoor.
Pagdi|Turban tied from a long cloth.|Lambe kapde se bandhi sar ki pagdi.
Topi|Cap, such as the white Gandhi topi.|Sar ki topi, jaise Gandhi topi.
Payal|Silver anklet that jingles as you walk.|Pair ka chhan chhan karne wala gehna.
Chudi|Bangles worn in stacks on the wrist.|Kalai par pehni jaane wali choodiyan.
Bindi|Coloured dot worn on the forehead.|Maathe par lagne wala tika.
Maang tikka|Jewel that hangs from the hair parting to the forehead.|Baalon ki maang se maathe par latakta gehna.
Jhumka|Bell shaped earrings that swing.|Ghanti jaise jhoolte kaan ke gehne.
Nath|Nose ring, often large and worn by brides.|Naak ka gehna, dulhan ki badi nath.
Mojari|Handmade leather shoe with a curled toe.|Mudi hui nok wali haath se bani jooti.
Kolhapuri chappal|Handmade flat leather sandal from Maharashtra.|Maharashtra ki haath se bani chamde ki chappal.
Salwar kameez|Long tunic with loose trousers.|Lambi kameez aur dheeli salwar.
Anarkali|Long flowing dress that flares from the chest.|Ghere wala lamba suit.
Auto rickshaw|Three wheeled taxi whose meter is always broken.|Teen pahiye, aur meter hamesha kharaab.
E-rickshaw|Quiet battery powered three wheeler.|Battery se chalne wala shaant rickshaw.
Mumbai local|Packed city train that people hang out of.|Khachakhach bhari Mumbai ki train.
Delhi Metro|Clean, cool underground train across Delhi.|Dilli ki saaf, thandi metro.
Rajdhani Express|Fast long distance train to Delhi, with meals.|Dilli jaane wali tez train, khana saath mein.
Vande Bharat|Sleek modern Indian train with automatic doors.|Nayi tez Indian train, automatic darwaze.
Tonga|Light carriage pulled by a horse.|Ghode se kheenchi gaadi.
Bullock cart|Slow wooden cart pulled by bulls.|Bailon ki dheemi lakdi ki gaadi.
Ambassador|Round old car once used by every minister.|Puraani gol gaadi, har neta ki pasand.
Maruti 800|Small car that was the first for millions of families.|Laakhon parivaaron ki pehli chhoti gaadi.
Bullet|Heavy Royal Enfield motorbike with a deep thump.|Dhak dhak karne wali Royal Enfield bike.
Splendor|Simple Hero motorbike that runs on almost no petrol.|Kam petrol wali Hero ki bike.
Activa|Honda scooter found in every lane.|Har gali mein milne wala Honda scooter.
Chetak scooter|Classic Bajaj scooter. Hamara Bajaj!|Bajaj ka puraana scooter. Hamara Bajaj!
Houseboat|Floating home for tourists in Kashmir or Kerala.|Paani par tairta ghar, Kashmir ya Kerala mein.
Shikara|Colourful wooden boat on Dal Lake.|Dal Lake ki rangeen lakdi ki naav.
Cycle rickshaw|Three wheeler powered by the driver's legs.|Pedal maar ke chalne wala rickshaw.
Tempo|Small goods van that carries impossible loads.|Chhoti maal gaadi, namumkin saamaan ke saath.
Truck|Painted lorry that says Horn OK Please.|Rangeen gaadi, peeche likha Horn OK Please.
Bengal tiger|Striped big cat and India's national animal.|Dhaari wala sher, India ka national animal.
Asiatic lion|Lion that survives in the wild only around Gir in Gujarat.|Sirf Gujarat ke Gir ilaake mein bacha babbar sher.
Peacock|India's national bird, with a huge shimmering tail.|Mor, India ka national bird, chamakti poonchh.
Parrot|Green bird that copies what you say.|Hara tota, aapki nakal karta hai.
Elephant|Largest land animal, with a trunk and a long memory.|Haathi. Soond wala sabse bada zameeni jaanwar.
Rhino|Heavy animal with a horn on its nose, found in Assam.|Gainda. Naak par seeng, Assam mein milta hai.
Cow|Gentle milk giver who owns every Indian road.|Doodh deti hai, sadak uski apni hai.
Buffalo|Large black animal that gives rich milk and loves mud.|Bhains. Gaadha doodh aur keechad ka shauk.
Camel|Humped desert animal that lasts days without water.|Oont. Registan ka jahaaz, kai din bina paani.
Horse|Fast animal for riding, racing and wedding entrances.|Ghoda. Race aur baraat, dono mein.
Langur|Grey monkey with a black face and a very long tail.|Kaala chehra aur lambi poonchh wala bandar.
Monkey|Clever climber that steals your chips.|Bandar. Aapke chips cheen lega.
Mongoose|Small furry hunter that fights snakes.|Nevla. Saanp se ladne wala chhota jaanwar.
Squirrel|Small striped animal that runs up trees with nuts.|Gilehri. Ped par chadhti, akhrot chhupati.
Cobra|Venomous snake that spreads a hood when angry.|Zehreela saanp jo gusse mein phan phailata hai.
Python|A huge snake that squeezes its prey. Not venomous.|Ajgar. Bahut bada saanp, shikaar ko dabata hai. Zehreela nahi.
Crow|Clever black bird with a harsh call.|Kaala chaalaak pakshi, kaav kaav.
Koel|Shy bird with a sweet rising call in summer.|Garmiyon mein kuhu kuhu gaane wala pakshi.
Nilgai|Large blue grey antelope often seen in farm fields.|Kheton mein dikhne wala neela sa bada hiran.
Blackbuck|Antelope with long twisted horns.|Kaala hiran, lambe ghoome hue seeng.
Sparrow|Tiny brown bird that chirps around houses.|Chhoti bhoori chidiya, ghar ke aas paas.
Pigeon|Grey bird that lives on every balcony uninvited.|Kabootar. Bina bulaye har balcony mein.
Street dog|Friendly stray that guards the whole lane.|Gali ka kutta, poore mohalle ka guard.
Billi|A cat. She does what she wants.|Billi. Apni marzi ki maalkin.
Kabaddi|Raiders tag opponents while chanting in a single breath.|Ek saans mein kabaddi bolte hue chhoo ke bhaago.
Kho kho|Chasing game where a team sits in a row and swaps with a kho.|Line mein baitho, kho bolo, aur pakdo.
Ludo|Board game of dice, four colours and broken friendships.|Dice, chaar rang aur tooti dosti.
Snakes and ladders|Board game where ladders lift you and snakes drop you.|Seedhi upar le jaaye, saanp neeche.
Carrom|Flick discs into corner pockets on a wooden board.|Lakdi ke board par striker se goti daalo.
Chess|Board game of kings, queens and long silences.|Raja, wazir aur lambi khamoshi.
Gilli danda|Hit a small stick into the air with a big stick.|Bade dande se chhoti gilli uchhaalo.
Pitthu|Knock down a stack of stones, then rebuild it before being hit.|Pattharon ka dher giraao, phir jaldi se jodo.
Gully cricket|Cricket in a narrow lane with its own strange rules.|Gali ka cricket, apne hi ajeeb rules.
Box cricket|Cricket played inside a netted cage.|Net ke andar khela jaane wala cricket.
Antakshari|Sing a song starting with the last letter of the previous one.|Pichhle gaane ke aakhri akshar se naya gaana.
Dumb charades|Act out a film or word without speaking.|Bina bole film ya shabd ki acting.
Rummy|Card game of making sets and runs.|Patton se set aur sequence banao.
Teen patti|Three card betting game played at Diwali.|Diwali wala teen patton ka khel.
Patang|Paper kite flown from rooftops.|Chhat se udne wali kaagaz ki patang.
Lattoo|Wooden top spun with a string.|Rassi se ghoomne wala lakdi ka lattoo.
Kanche|Glass marbles flicked along the ground.|Zameen par ungli se maare jaane wale kaanch ke gole.
Gitte|Toss and catch small stones with one hand.|Chhote patthar uchhaalo aur ek haath se pakdo.
Kushti|Traditional wrestling in a mud pit.|Mitti ke akhaade ki pehelwani.
Tambola|Indian bingo, called at every kitty party.|Kitty party wala number ka khel. Housie!
Baraat|The groom's noisy dancing procession.|Dulhe ka naachta gaata juloos.
Vidaai|Tearful goodbye when the bride leaves her family home.|Dulhan ki rone wali vidaai.
Mehendi|Henna patterns drawn on the hands.|Haathon par mehendi ke design.
Haldi|Turmeric paste smeared on the couple before the wedding.|Shaadi se pehle haldi lagane ki rasam.
Sangeet|Night of songs and badly rehearsed family dances.|Gaane aur parivaar ke kachche pakke dance ki raat.
Garba|Circular Gujarati dance with claps and spins.|Gol ghoom ke taali wala Gujarati naach.
Band baaja|Brass band in shiny uniforms leading the baraat.|Baraat ke aage chamkeeli vardi wala band.
DJ|Person who plays party songs far too loudly.|Zor zor se party ke gaane bajane wala.
Dulha|The groom.|Jiski shaadi hai, woh ladka.
Dulhan|The bride.|Jiski shaadi hai, woh ladki.
Mangalsutra|Black bead necklace that marks a married woman.|Kaale motiyon ka haar, shaadi ki nishaani.
Varmala|Flower garlands the couple put on each other.|Dulha dulhan ek doosre ko pehnate hain.
Ghodi|The mare the groom rides, usually looking nervous.|Dulhe ki sawari, dulha thoda ghabraya hua.
Vintage car|Old fashioned car hired for a grand entrance.|Shaandaar entry ke liye puraani gaadi.
Joota chupai|The bride's side steals the groom's shoes for ransom.|Saaliyan dulhe ke joote churati hain, paise lekar deti hain.
Ring ceremony|Engagement party where the couple swap rings.|Sagaai, jahan anguthi pehnate hain.
Pandit ji|Priest who leads the wedding rituals.|Shaadi ke mantra padhne wale.
Caterer|The person responsible for all the paneer.|Saare paneer ki zimmedaari inki.
Buffet counter|Long table of food with a longer queue.|Khane ki lambi table, usse lambi line.
Chaat counter|The most crowded corner of any wedding.|Shaadi ka sabse bheed wala kona.
Phoofa ji|Father's sister's husband, famous for being offended.|Bua ke pati, har shaadi mein naaraaz.
Chacha ji|Father's younger brother, usually dancing.|Papa ke chhote bhai, aksar naachte hue.
Tabla|Pair of small hand drums in classical music.|Haath se bajne wale do chhote drum.
Dholak|Two sided folk drum played at weddings.|Shaadi mein bajne wala do taraf ka drum.
Sitar|Long necked string instrument made famous by Ravi Shankar.|Lambi gardan wala taar ka saaz, Ravi Shankar se mashhoor.
Veena|Ancient string instrument held by the goddess Saraswati.|Maa Saraswati ke haath wala saaz.
Bansuri|Bamboo flute played by Krishna.|Krishna ki baans ki bansuri.
Shehnai|Reed pipe that sounds like a wedding.|Shaadi ki dhun wala saaz.
Bhangra|High energy Punjabi dance with shoulders and jumps.|Kandhe uchhaal ke Punjabi naach.
Kathak|North Indian classical dance of spins and ankle bells.|Chakkar aur ghungroo wala shastriya naach.
Bharatanatyam|Classical dance from Tamil Nadu with sharp poses.|Tamil Nadu ka shastriya naach, saaf mudraayein.
Harmonium|Small hand pumped keyboard used in bhajans.|Haath se hawa bharne wala keyboard, bhajan mein.
Santoor|Kashmiri string instrument played with tiny hammers.|Kashmir ka saaz, chhoti hathodi se bajta hai.
Lata Mangeshkar|Legendary film singer called the Nightingale of India.|Swar Kokila, film gaanon ki legend.
Asha Bhosle|Versatile singer of Dum Maro Dum, and Lata's sister.|Dum Maro Dum wali singer, Lata ji ki behen.
Kishore Kumar|Playful film singer who could yodel.|Yodel karne wale mastmaula singer.
Mohammed Rafi|Golden voiced playback singer of the fifties and sixties.|Pachaas aur saath ke dashak ki sunehri awaaz.
Arijit Singh|Singer behind every heartbreak song, such as Tum Hi Ho.|Har dil toote gaane ki awaaz. Tum Hi Ho.
Sonu Nigam|Smooth singer of Kal Ho Naa Ho.|Kal Ho Naa Ho wale singer.
A R Rahman|Composer who won two Oscars for Slumdog Millionaire.|Slumdog Millionaire ke liye do Oscar wale composer.
Pritam|Composer of many Bollywood party and love songs.|Bollywood ke dher saare hit gaanon ke composer.
Dhol|Big loud drum beaten with sticks.|Dandiyon se bajne wala bada drum.
Nagada|Huge kettle drum used at temples and festivals.|Mandir aur tyohaar ka bada nagada.
Ghoomar|Graceful twirling dance from Rajasthan.|Rajasthan ka ghoomne wala naach.
Lavani|Powerful, flirty folk dance from Maharashtra.|Maharashtra ka josheela lok naach.
Tiffin break|The short break when everyone steals your lunch.|Woh break jab sab aapka tiffin kha jaate hain.
PT period|Lesson for exercise and sport.|Khel kood wala period.
Class monitor|Pupil who writes names on the board.|Board par naam likhne wala student.
Head boy|Senior pupil who represents the school.|School ka sabse senior student leader.
Unit test|Small exam that covers a few chapters.|Do chaar chapter ka chhota exam.
Board exam|The big public exam in classes ten and twelve.|Dasvi aur barahvi ka bada exam.
Tuition|Private lessons after school.|School ke baad ki private padhai.
Coaching class|Crowded institute for entrance exams.|Entrance exam ki tayyari wali bheed bhari class.
Murga punishment|Old punishment of squatting and holding your ears.|Kaan pakad ke murga banna.
Bench par khade|Being made to stand on the bench as punishment.|Saza mein bench par khada hona.
Geometry box|Tin with a compass, protractor and broken pencil.|Compass, protractor aur tooti pencil ka dabba.
Pencil pouch|Soft zip case for pens and pencils.|Pen pencil rakhne ki zip wali thaili.
Annual day|School stage show for proud parents.|School ka stage show, mummy papa khush.
Sports day|Day of races, including the lemon and spoon.|Daud, relay aur nimbu chamach race ka din.
Report card|Paper with marks that must be signed at home.|Marks wala kaagaz, ghar par sign karana hai.
Parents meeting|When teachers tell your parents everything.|Jab teacher mummy papa ko sab bata deti hai.
Chalk|White stick for writing on a blackboard, and for throwing.|Blackboard par likhne, aur phenkne ke liye.
Duster|Block that wipes the board, or flies at the back row.|Board saaf kare, ya last bench par ude.
Assembly prayer|Morning prayer said by the whole school in lines.|Subah line mein khade hokar prarthana.
National anthem|Jana Gana Mana. Everyone stands.|Jana Gana Mana. Sab khade hote hain.
Dilwale Dulhania Le Jayenge|Raj wins over Simran's strict father. Famous train ending.|Raj aur Simran. Jaa Simran, jee le apni zindagi.
Krrish|India's masked superhero who runs very fast.|Mask wala desi superhero.
Koi Mil Gaya|A boy befriends a blue alien called Jadoo.|Rohit aur neela alien Jadoo.
PK|An alien lands on Earth and asks awkward questions.|Alien zameen par, ajeeb sawaal poochta hai.
Queen|A jilted bride goes on her honeymoon alone.|Shaadi tooti, Rani akeli honeymoon par.
Barfi!|A cheerful deaf man falls in love in Darjeeling.|Darjeeling ka hansmukh Barfi aur uska pyaar.
Singham|An honest policeman who roars at villains.|Imaandaar police wala jo dahaadta hai.
Jab We Met|A chatty girl misses a train and changes a sad man's life.|Geet ki train chhooti, Aditya ki zindagi badli.
Om Shanti Om|A film extra is reborn as a superstar.|Junior artist ka superstar banke punarjanm.
Drishyam|A father builds the perfect alibi. 2 October.|Pita ka perfect alibi. 2 October ko kya hua tha?
Andhadhun|A pianist who pretends to be blind sees a murder.|Andha banne wala pianist khoon dekh leta hai.
Bajrangi Bhaijaan|A kind man takes a lost little girl home to Pakistan.|Bajrangi khoyi hui Munni ko Pakistan ghar chhodta hai.
Gully Boy|A boy from Dharavi becomes a rapper. Apna time aayega.|Dharavi ka ladka rapper banta hai. Apna time aayega.
Pathaan|A spy action film with a comeback for King Khan.|Jasoos wali action film, King Khan ki wapsi.
Jawan|A man of many disguises hijacks a metro to fix the system.|Kai roop wala hero metro hijack karta hai.
Mr India|A man with a watch that makes him invisible. Mogambo khush hua.|Gayab karne wali ghadi. Mogambo khush hua.
Chandni Chowk To China|A cook from Delhi is mistaken for a kung fu hero.|Dilli ka cook, China mein kung fu hero.
Tumbbad|Horror about greed and a monster guarding gold.|Laalach, sona aur ek raakshas ki darawni kahani.
Piku|A daughter, her constipated father and a road trip to Kolkata.|Beti, kabz wale papa aur Kolkata ki road trip.
Dabangg|A cheeky policeman hangs his sunglasses on his collar.|Chulbul Pandey, chashma collar ke peeche.
`;
const M = {}; TXT.trim().split('\n').forEach(l => { const p = l.split('|'); M[p[0]] = [p[1], p[2]]; });
root.MELA_INFO = Object.assign(root.MELA_INFO || {}, M);
if (typeof module !== 'undefined') module.exports = root.MELA_INFO;
})(typeof window !== 'undefined' ? window : globalThis);
