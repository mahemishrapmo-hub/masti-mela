/* Sabse Zyada Kaun. Each line is award tag | English | Hinglish. English follows "Who's most likely to", Hinglish follows "Sabse zyada chance kiska hai". */
(function (root) {
'use strict';
const read = s => s.trim().split('\n').map(l => { const p = l.split('|'); return { t: p[0], q: [p[1], p[2]] }; });
const FAMILY = read(`
kanjoos|carry a steel dabba to a wedding buffet|shaadi ke buffet mein steel ka dabba le jaane ka
kanjoos|ask for free dhaniya with ten rupees of sabzi|das rupaye ki sabzi pe free dhaniya maangne ka
kanjoos|haggle in a shop with a fixed price board|fixed price wali dukaan mein bhi mol bhaav karne ka
kanjoos|cut open the toothpaste tube for the last bit|toothpaste ka tube kaat ke aakhri bit nikaalne ka
kanjoos|vanish when the restaurant bill arrives|bill aate hi gaayab ho jaane ka
kanjoos|regift a Diwali box without checking for the name tag|Diwali ka gift bina naam dekhe aage tika dene ka
kanjoos|wash and reuse a disposable plate|disposable plate dho ke dobara use karne ka
kanjoos|send a UPI request for seven rupees|saat rupaye ke liye UPI request bhejne ka
kanjoos|bring home every shampoo sachet from the hotel|hotel ke saare shampoo sachet ghar laane ka
bhukkad|attend a wedding only for the paneer|sirf paneer ke liye shaadi mein jaane ka
bhukkad|ask for one more sukhi puri, then two more|ek aur sukhi puri maangne ka, phir do aur
bhukkad|plan dinner while still eating lunch|lunch khaate khaate dinner plan karne ka
bhukkad|eat the prasad before the puja is over|puja khatam hone se pehle prasad kha jaane ka
bhukkad|finish the train food before the train moves|train chalne se pehle train ka khaana khatam karne ka
bhukkad|hide the last gulab jamun from the guests|mehmaanon se aakhri gulab jamun chhupane ka
bhukkad|start a diet on Monday and end it on Monday|Monday ko diet shuru karke Monday ko hi khatam karne ka
bhukkad|fight a cousin over the corner piece of barfi|barfi ke bade tukde ke liye cousin se ladne ka
bhukkad|order Maggi at a five star hotel|five star hotel mein Maggi order karne ka
late|say "five minutes away" while still in the bath|nahaate hue "bas paanch minute mein pahuncha" bolne ka
late|reach the wedding after the bidaai|bidaai ke baad shaadi mein pahunchne ka
late|miss a train while buying chai on the platform|platform pe chai lete lete train chhod dene ka
late|wish you happy birthday a week later|ek hafte baad happy birthday bolne ka
late|make the whole car wait while they find a slipper|chappal dhoondte hue poori gaadi ko wait karwane ka
late|be late to their own wedding|apni hi shaadi mein late pahunchne ka
late|pay the electricity bill after the lights go out|batti gul hone ke baad bijli ka bill bharne ka
late|arrive for lunch at teatime|lunch ke liye chai ke time pahunchne ka
nautanki|cry harder than the bride at the bidaai|bidaai mein dulhan se zyada rone ka
nautanki|call a mild cold their last days on earth|halke zukaam ko apne aakhri din batane ka
nautanki|say "nobody loves me in this house" over one roti|ek roti ke chakkar mein "is ghar mein mera koi nahi" bolne ka
nautanki|faint at the sight of an injection|injection dekh ke behosh hone ka
nautanki|turn a lizard in the bathroom into a family emergency|bathroom ki chhipkali ko family emergency bana dene ka
nautanki|walk out of an argument, then return for their charger|jhagde se uth ke chale jaane ka, phir charger lene wapas aane ka
nautanki|act ill to get out of a family function|family function se bachne ke liye bimaar banne ka
nautanki|give a full speech when asked to say two words|do shabd bolne ko kaho toh poora bhaashan dene ka
gossip|know the neighbour's news before the neighbour|padosi ki khabar padosi se pehle jaanne ka
gossip|say "don't tell anyone" to twelve people|baarah logon ko "kisi ko batana mat" bolne ka
gossip|stand on the balcony to hear a fight better|jhagda theek se sunne ke liye balcony mein khade hone ka
gossip|ask a stranger on a train their salary|train mein anjaan aadmi se salary poochne ka
gossip|leak a surprise party|surprise party ka raaz khol dene ka
gossip|ask a child for their exam marks before saying hello|namaste se pehle bachche se marks poochne ka
gossip|know which cousin is not speaking to which|kaunsa cousin kis se baat nahi karta, yeh sab jaanne ka
gossip|start with "I don't gossip, but"|"main gossip nahi karta, par" se baat shuru karne ka
jugaad|fix everything in the house with one roll of tape|ek tape se poora ghar theek karne ka
jugaad|dry socks behind the fridge|fridge ke peeche moze sukhaane ka
jugaad|hang clothes on a treadmill|treadmill pe kapde sukhaane ka
jugaad|get five people on one scooter|ek scooter pe paanch log bithane ka
jugaad|turn an old T-shirt into a pochha|purani T-shirt ka pochha bana dene ka
jugaad|find a "contact" in any government office|har sarkari daftar mein "jaan pehchaan" nikaal lene ka
jugaad|slap the TV remote until it works|TV remote ko thappad maar ke chalane ka
jugaad|store daal in an ice cream tub and fool everyone|ice cream ke dabbe mein daal rakh ke sabko ullu banane ka
jugaad|save a train seat by throwing a hanky through the window|khidki se rumaal phenk ke seat pakki karne ka
aalsi|call someone from the next room to switch off the fan|pankha band karne ke liye doosre kamre se kisi ko bulane ka
aalsi|sleep through a baraat with a full brass band|band baaje wali baraat mein bhi sote rehne ka
aalsi|order food rather than walk to the kitchen|kitchen tak jaane ke bajaye khaana order karne ka
aalsi|wear pyjamas on a video call with a shirt on top|video call pe upar shirt aur neeche pajama pehenne ka
aalsi|join a gym and visit it twice|gym join karke do baar jaane ka
aalsi|hide in the bathroom when there is housework|ghar ka kaam aate hi bathroom mein chhupne ka
aalsi|nap at a wedding on three plastic chairs|shaadi mein teen kursiyan jod ke so jaane ka
aalsi|keep all their clothes on "the chair"|saare kapde "us wali kursi" pe rakhne ka
filmy|dance to Nagin on the road in front of the baraat|baraat ke aage sadak pe Nagin dance karne ka
filmy|run along a train platform in slow motion|platform pe slow motion mein bhaagne ka
filmy|answer a serious question with a film dialogue|serious sawaal ka jawab filmy dialogue mein dene ka
filmy|sing at antakshari long after everyone has stopped|sabke rukne ke baad bhi antakshari mein gaate rehne ka
filmy|spread their arms like Shah Rukh in a mustard field|sarson ke khet mein Shah Rukh jaise baahein phailane ka
filmy|cry at a film they have seen twenty times|bees baar dekhi hui film pe phir rone ka
filmy|get thrown out of a cinema for whistling|seeti bajane pe cinema hall se nikaale jaane ka
filmy|play their own background music while walking in|apni entry pe khud background music bajane ka
phone|send forty good morning flowers before 6 am|subah chhe baje se pehle chaalis good morning phool bhejne ka
phone|believe a WhatsApp forward about free recharge|free recharge wale WhatsApp forward pe yakeen karne ka
phone|shout on a call as if the phone is not needed|phone pe aise chillane ka jaise phone ki zaroorat hi nahi
phone|take fifty photos of food while it goes cold|khaane ki pachaas photo lene ka jab tak woh thanda ho jaye
phone|post a private message in the family group|private message family group mein daal dene ka
phone|search for the phone while talking on it|phone pe baat karte hue phone dhoondne ka
phone|video call with the camera on their forehead|video call pe sirf maatha dikhane ka
phone|share an OTP with a very polite scammer|tameez wale scammer ko OTP bata dene ka
phone|read a message and reply in four working days|message padh ke chaar din baad reply karne ka
gussa|argue with the auto driver over five rupees|paanch rupaye ke liye auto wale se ladne ka
gussa|shout at the cricket umpire through the TV|TV pe dikhne wale umpire pe chillane ka
gussa|flip the board when losing at Ludo|Ludo haarne pe board palat dene ka
gussa|honk at a red light|red light pe horn bajane ka
gussa|say "call your manager" within one minute|ek minute mein "manager ko bulao" bolne ka
gussa|fight someone who cut the queue|line todne wale se bhid jaane ka
gussa|stay angry all day because the chai was cold|chai thandi thi isliye din bhar gussa rehne ka
gussa|hold a grudge from a wedding in 2009|2009 ki shaadi ki baat aaj tak dil pe rakhne ka
gadbad|go to the wrong wedding and eat anyway|galat shaadi mein jaake bhi khaana kha lene ka
gadbad|get into a stranger's car thinking it is their cab|cab samajh ke kisi aur ki gaadi mein baith jaane ka
gadbad|put salt in the kheer|kheer mein namak daal dene ka
gadbad|touch the feet of someone younger by mistake|galti se apne se chhote ke pair chhoo lene ka
gadbad|come home from the temple in someone else's slippers|mandir se kisi aur ki chappal pehen ke aane ka
gadbad|get lost with Google Maps switched on|Google Maps chalu hone ke baad bhi kho jaane ka
gadbad|burn water|paani jala dene ka
gadbad|lock the keys inside the house|chaabi ghar ke andar hi lock kar dene ka
shaukeen|wear sunglasses at a night wedding|raat ki shaadi mein kaala chashma pehenne ka
shaukeen|come back from one foreign trip with an accent|ek foreign trip ke baad accent leke lautne ka
shaukeen|leave the plastic on the new car seats for years|nayi gaadi ki seat se saalon tak plastic na hataane ka
shaukeen|change outfits three times in one function|ek function mein teen baar kapde badalne ka
shaukeen|mention their cousin in America every ten minutes|har das minute mein America wale cousin ki baat karne ka
shaukeen|stand next to someone else's car for a photo|kisi aur ki gaadi ke saath photo khichwane ka
shaukeen|say "I know the owner" at every restaurant|har restaurant mein "owner apna dost hai" bolne ka
shaukeen|make a big wedding entry on a crane|shaadi mein crane se entry maarne ka
kanjoos|keep plastic bags inside a bigger plastic bag|thaili ke andar thaili jama karne ka
kanjoos|switch off the fan while someone is still sitting there|kisi ke baithe hote hue bhi pankha band karne ka
kanjoos|check the bill three times over one papad|ek papad ke liye bill teen baar check karne ka
kanjoos|water down the hand wash until it is just water|handwash mein paani milaate milaate sirf paani kar dene ka
bhukkad|open the fridge every ten minutes hoping for something new|har das minute mein fridge khol ke kuch naya dhoondhne ka
bhukkad|judge a whole wedding by the ice cream counter|poori shaadi ko ice cream counter se judge karne ka
bhukkad|eat the last slice and put the empty box back|aakhri piece kha ke khaali dabba wapas rakh dene ka
bhukkad|steal a fry after saying "I'm not hungry"|"mujhe bhookh nahi" bol ke doosre ke fries khaane ka
late|set nine alarms and sleep through all of them|nau alarm laga ke bhi sote rehne ka
late|start packing after the cab has arrived|cab aane ke baad packing shuru karne ka
late|join a call just as everyone says bye|sabke bye bolte hi call join karne ka
nautanki|say "do whatever you want" and mean the exact opposite|"jo karna hai karo" bol ke ulta matlab rakhne ka
nautanki|limp only when somebody is looking|sirf kisi ke dekhne pe langda ke chalne ka
nautanki|write a will after one bad pani puri|ek kharaab pani puri ke baad vasiyat likhne ka
gossip|hear a whisper from three rooms away|teen kamre door se phusphusahat sun lene ka
gossip|zoom in on a wedding photo to check who was not invited|shaadi ki photo zoom karke dekhne ka ki kisko nahi bulaya
gossip|open the door slowly to see the neighbour's parcel|padosi ka parcel dekhne ke liye dheere se darwaza kholne ka
jugaad|iron a shirt with a hot steel pan|garam bartan se shirt press karne ka
jugaad|use a hanger as a TV antenna|hanger ko TV ka antenna banane ka
jugaad|wedge a folded newspaper under every shaky table|har hilti table ke neeche akhbaar lagane ka
jugaad|carry a full sized fridge on a cycle|cycle pe poora fridge le jaane ka
aalsi|call someone from the next room to bring water|bagal wale kamre se paani ke liye phone karne ka
aalsi|order food from the shop downstairs|neeche wali dukaan se bhi online order karne ka
aalsi|sleep through an earthquake|bhookamp mein bhi sote rehne ka
filmy|look out of a rainy car window like it is a sad song|baarish mein car ki khidki se sad song wala look dene ka
filmy|pause for a dramatic turn before leaving a room|kamre se nikalne se pehle palat ke dekhne ka
filmy|say "picture abhi baaki hai" in an office meeting|office meeting mein "picture abhi baaki hai" bolne ka
phone|take a call on speaker in a quiet train|shaant train mein speaker pe baat karne ka
phone|make a family group called "Only Family 2"|"Only Family 2" naam ka group banane ka
phone|type for ten minutes and then send "ok"|das minute type karke sirf "ok" bhejne ka
gussa|have a full argument with Google Maps|Google Maps se jhagda karne ka
gussa|leave the family group and come back by dinner|family group chhod ke dinner tak wapas aane ka
gussa|slam a door, then open it to slam it better|darwaza patakne ke baad dobara khol ke aur zor se patakne ka
gadbad|wave back at someone who was waving at someone else|kisi aur ko kiya hua hi apna samajh ke haath hilane ka
gadbad|push a door that says pull|"pull" likhe darwaze ko dhakka dene ka
gadbad|send the shopping list to their boss|sabzi ki list boss ko bhej dene ka
gadbad|sit on the birthday cake|birthday cake ke upar baith jaane ka
shaukeen|take a business class selfie and sit in economy|economy mein baith ke business class wali selfie lene ka
shaukeen|own more perfume than clothes|kapdon se zyada perfume rakhne ka
shaukeen|pronounce croissant differently every time|croissant ko har baar alag tareeke se bolne ka
`);
const SPICY = read(`
aashiq|text an ex at 2 am|raat do baje ex ko message karne ka
aashiq|stalk an ex and like a photo from 2016 by mistake|ex ko stalk karte hue 2016 ki photo galti se like karne ka
aashiq|fall in love at every wedding they attend|har shaadi mein pyaar ho jaane ka
aashiq|get back with the ex everyone warned them about|usi ex ke paas wapas jaane ka jiske baare mein sabne mana kiya tha
aashiq|save a lover's number as "Raju Plumber"|lover ka number "Raju Plumber" naam se save karne ka
aashiq|flirt with the waiter for free papad|free papad ke liye waiter se flirt karne ka
aashiq|run away from their own arranged marriage|apni hi arranged marriage se bhaag jaane ka
aashiq|have three dating apps and zero dates|teen dating app aur ek bhi date na hone ka
aashiq|write shayari for someone they met yesterday|kal mile insaan ke liye aaj shayari likhne ka
aashiq|call the new partner by the old partner's name|naye wale ko purane wale ke naam se bulane ka
aashiq|get caught kissing on the terrace by the watchman|chhat pe kiss karte hue watchman se pakde jaane ka
aashiq|say "I love you" on the first date|pehli hi date pe "I love you" bolne ka
sharabi|cry about their school crush after two pegs|do peg ke baad school wale crush pe rone ka
sharabi|say "I'm not drunk" while hugging a pole|khambe ko gale laga ke "mujhe nahi chadhi" bolne ka
sharabi|chew a whole packet of elaichi before going home|ghar jaane se pehle poora packet elaichi chabane ka
sharabi|order a round for everyone, then lose their wallet|sabke liye drinks mangwa ke wallet kho dene ka
sharabi|start speaking perfect English after three drinks|teen drink ke baad angrezi bolne ka
sharabi|drunk call the boss and resign|nashe mein boss ko call karke resign karne ka
sharabi|wake up next to a half eaten kebab|aadhe khaaye kebab ke saath so ke uthne ka
sharabi|dance on a table to an item song|item song pe table pe chadh ke naachne ka
sharabi|turn up to the haldi with a hangover|hangover ke saath haldi mein pahunchne ka
sharabi|hide a bottle inside a Bisleri at a family function|family function mein Bisleri ki bottle mein daaru chhupane ka
raaz|have a second Instagram account nobody knows about|chupke se doosra Instagram account chalane ka
raaz|delete their chats before handing over the phone|phone dene se pehle chats delete karne ka
raaz|have a tattoo their mother has not found|aisa tattoo hone ka jo mummy ko nahi pata
raaz|tell the family it is a work trip when it is Goa|Goa jaake ghar pe office trip bolne ka
raaz|get married secretly and tell everyone a year later|chupke se shaadi karke ek saal baad batane ka
raaz|have a crush on someone in this room|isi kamre mein kisi pe crush hone ka
raaz|panic when someone opens their photo gallery|gallery khulte hi ghabra jaane ka
raaz|know everybody's secrets and sell them for biryani|sabke raaz jaan ke biryani ke badle bech dene ka
raaz|climb in through a window at 4 am|subah chaar baje khidki se ghar mein ghusne ka
raaz|have a past that would shock the rishta aunty|aise past ka jo rishte wali aunty ko behosh kar de
raaz|send a screenshot of a chat to the person in it|jiski burai ki usi ko screenshot bhej dene ka
raaz|clear their browser history twice a day|din mein do baar browser history saaf karne ka
besharam|walk around the house in just a towel with guests over|mehmaanon ke saamne sirf towel mein ghoomne ka
besharam|fart in a lift and look at someone else|lift mein paad ke doosre ko dekhne ka
besharam|swear in front of their in-laws in the first five minutes|paanch minute mein sasural walon ke saamne gaali dene ka
besharam|ask the honeymoon couple how it went|honeymoon se laute couple se "kaisa raha?" poochne ka
besharam|skinny dip in Goa and lose their clothes|Goa mein bina kapdon ke nahaane aur kapde kho dene ka
besharam|flirt with a friend's cousin at the sangeet|sangeet mein dost ke cousin se flirt karne ka
besharam|tell a dirty joke when Dadi walks in|Dadi ke aate hi ganda joke sunane ka
besharam|go commando at a wedding in a dhoti|shaadi mein dhoti ke neeche kuch na pehenne ka
besharam|read their romantic chats out loud for laughs|apni romantic chats sabko zor se padh ke sunane ka
besharam|rate everyone's exes out of ten|sabke ex ko das mein se number dene ka
besharam|kiss someone for a free holiday|free holiday ke liye kisi ko kiss karne ka
besharam|sleep naked and forget the cook has a key|bina kapdon ke sone ka aur bhoolne ka ki cook ke paas chaabi hai
nautanki|fake a breakup for attention|attention ke liye jhootha breakup karne ka
nautanki|make a sad reel after every fight|har jhagde ke baad sad reel banane ka
nautanki|threaten to join an ashram after a breakup|breakup ke baad ashram jaane ki dhamki dene ka
gossip|find out who you dated before you tell them|aapke batane se pehle aapki dating history pata karne ka
aashiq|say "we're just friends" and blush|"hum sirf dost hain" bol ke sharma jaane ka
aashiq|learn a whole new language for a crush|crush ke liye poori nayi bhaasha seekhne ka
aashiq|send a heart to the family group by mistake|galti se family group mein dil wala message bhejne ka
aashiq|go on a date and bring a cousin along|date pe cousin ko saath le jaane ka
aashiq|check when their ex was last online|ex ka last seen check karne ka
sharabi|become everybody's best friend after one beer|ek beer ke baad sabka best friend ban jaane ka
sharabi|order butter chicken at 3 am and sleep before it comes|raat teen baje butter chicken mangwa ke so jaane ka
sharabi|give a wedding speech that has to be stopped|shaadi mein aisa bhaashan dene ka ki mic chheenna pade
sharabi|make promises at night and deny them by breakfast|raat ko vaade karke subah mukar jaane ka
raaz|have a password too embarrassing to say out loud|aisa password rakhne ka jo kisi ko bata na sakein
raaz|turn the phone face down the moment it buzzes|phone bajte hi ulta rakh dene ka
raaz|have a nickname they will never explain|aise nickname ka jiska matlab kabhi na batayein
raaz|say "I'll tell you when the kids are asleep"|"bachche so jaayein phir bataunga" bolne ka
besharam|dance on a table at their own engagement|apni hi sagai mein table pe naachne ka
besharam|wink at the pandit during the pheras|pheron ke beech pandit ji ko aankh maarne ka
besharam|wear something at the beach that ends up in the family group|beach pe aisa pehenne ka ki photo family group mein aa jaye
besharam|ask a couple when the good news is coming|couple se "good news kab?" poochne ka
besharam|burp loudly on a first date and take a bow|pehli date pe zor se dakaar leke jhuk ke salaam karne ka
nautanki|change their profile picture to black after a small fight|chhote se jhagde ke baad DP kaali karne ka
gossip|know who is secretly dating at any wedding|shaadi mein kaun kisko chupke se date kar raha hai, yeh jaanne ka
`);
/* award name, then what it is for in English and Hinglish */
const TITLES = {
  kanjoos: ['Sabse Bada Kanjoos', 'Guards every rupee', 'Ek ek rupaya ginne wala'], bhukkad: ['Bhukkad No. 1', 'Lives for the buffet', 'Buffet ke liye jeene wala'], late: ['Late Lateef', 'Always five minutes away', 'Hamesha bas paanch minute door'],
  nautanki: ['Nautanki Samrat', 'Deserves an acting award', 'Acting ka award banta hai'], gossip: ['Mohalla News Channel', 'Breaking news all day', 'Din bhar breaking news'], jugaad: ['Jugaad Engineer', 'Can fix it with tape', 'Tape se sab theek'],
  aalsi: ['Kumbhkaran', 'Do not disturb', 'Uthana mana hai'], filmy: ['Full Filmy', 'Life is a film', 'Zindagi ek film hai'], phone: ['WhatsApp Professor', 'Forwarded many times', 'Forwarded many times'],
  gussa: ['Gussa King', 'Boils faster than chai', 'Chai se pehle ubalta hai'], gadbad: ['Gadbad Ghotala', 'A walking accident', 'Chalta phirta hungama'], shaukeen: ['Shaukeen Shehzada', 'All show, all day', 'Dikhawa full on'],
  aashiq: ['Sadak Chhaap Aashiq', 'In love again', 'Phir se pyaar ho gaya'], sharabi: ['Tunn Express', 'Definitely not drunk', 'Bilkul nahi chadhi'], raaz: ['Raazon Ka Raja', 'Hiding something', 'Kuch toh chhupa raha hai'], besharam: ['Besharam No. 1', 'No shame at all', 'Sharam bech khaayi']
};
/* for people whose top award went to someone with more votes, then for people nobody voted for */
const EXTRA = [['Chhupa Rustam', 'Guilty, but hides it well', 'Doshi hai, par chhupa leta hai'], ['Baal Baal Bacha', 'Just escaped a worse award', 'Bade award se bach gaya'], ['Second Hero', 'Always one vote short', 'Hamesha ek vote kam'], ['Mixed Masala', 'A bit guilty of everything', 'Har cheez mein thoda doshi'], ['Under Investigation', 'The mohalla is watching', 'Mohalla dekh raha hai'], ['Public Ki Nazar Mein', 'People have noticed', 'Logon ne note kar liya'], ['Agla Number', 'Next time for sure', 'Agli baar pakka']];
const CLEAN = [['Doodh Ka Dhula', 'Not a single vote', 'Ek bhi vote nahi'], ['Mr India', 'Nobody even noticed', 'Kisi ko dikha hi nahi'], ['Sharma Ji Ka Beta', 'Too perfect to accuse', 'Ilzaam lagana namumkin'], ['Sant Aadmi', 'Suspiciously innocent', 'Kuch zyada hi masoom'], ['Clean Chit', 'Case dismissed', 'Case khaarij'], ['Sanskaari', 'The family favourite', 'Ghar ka laadla'], ['Seedha Saadha', 'Not guilty, or very clever', 'Masoom, ya bahut chaalaak']];
const K = { QS: FAMILY.map((x, i) => ({ id: 'f' + i, ...x })).concat(SPICY.map((x, i) => ({ id: 's' + i, spicy: 1, ...x }))), TITLES, EXTRA, CLEAN };
root.MELA_KAUN = K; if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
