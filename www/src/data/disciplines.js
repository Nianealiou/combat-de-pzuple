'use strict';
const PB={su:.08,ac:.08,re:.16,dmg:2.5,reach:40,stun:.28,knock:110,hy:[.7,.98]};   // poing ~1.5%
const KB={su:.14,ac:.10,re:.26,dmg:4.2,reach:58,stun:.38,knock:210,hy:[.7,.98]};   // pied ~2.5%
const SW={su:.16,ac:.10,re:.34,dmg:3.3,reach:64,stun:.4,knock:200,hy:[0,.3]};     // balayage
const DISC={};
function D(id,c,o){D0(id,c,o);DISC[id].blockMul=Math.round(DISC[id].blockMul*.5*1000)/1000;}
function D0(id,c,o){
  DISC[id]=Object.assign({w:44,h:120,jump:1,kres:1,blockMul:.25,bulk:1,spd:240,head:13,hp:100},o,{id,c,
    punch:Object.assign({},PB,o.punch),kick:Object.assign({},KB,o.kick),sweep:Object.assign({},SW,o.sweep),
    sp:Object.assign({hy:[0,1],su:.2,ac:.1,re:.4,dmg:7.5,reach:50,knock:250,cd:6,col:'#ffffff',pose:'punch'},o.sp)}); // spécial ~4.5%
}
/* ---------- AFRIQUE ---------- */
D('evala','togo',{people:'Kabyè',disc:'Lutte Evala',hp:102,spd:205,w:46,kres:.8,blockMul:.28,jump:.95,
  punch:{dmg:7},kick:{dmg:10},
  sp:{type:'grab',throw:'over',name:'Ruse du chien',desc:'Attrape et projette par-dessus l’épaule. Ignore la garde.',su:.16,re:.5,dmg:22,reach:44,cd:7,pose:'grab',col:'#ffb347'},
  stars:[4,3,4,2],look:{skin:'#6b3f26',hair:'#171717',hs:'short',hsF:'braids',bottom:'#c98a2b',accent:'#f4ecd8',legs:'skirt',belt:'#8a3d1c',beads:'#f4ecd8',topF:'#c98a2b'},
  lore:'Evala : rite d’initiation des jeunes Kabyè, chaque juillet dans la Kara, au nord du Togo. On lutte pour prouver son courage. Le chien, fort, résistant et rusé, en est l’animal-modèle.',
  tip:'Sa prise ignore la garde : reste hors de portée, puis frappe quand il la rate.'});
D('adossa','togo',{people:'Tem',disc:'Adossa (endurance)',hp:96,spd:195,w:46,kres:.7,blockMul:.12,jump:.9,
  punch:{dmg:6,su:.1},kick:{dmg:9},
  sp:{type:'buff',name:'Maîtrise de soi',desc:'Se concentre : dégâts subis réduits de moitié pendant 6 s, un peu de vie regagnée.',su:.25,ac:.1,re:.3,dur:6,defMul:.75,dmgMul:1.1,spdMul:1,heal:14,cd:12,pose:'up',col:'#7ee0c0'},
  stars:[3,2,5,2],look:{skin:'#5a3420',hair:'#171717',hs:'short',hatF:'wrap',hatc:'#e9c46a',top:'#f4ecd8',bottom:'#2a6f4a',accent:'#f2c230',legs:'full',belt:'#f2c230',beads:'#f2c230'},
  lore:'Chez les Tem, la fête d’Adossa célèbre l’endurance et la maîtrise de soi : le courage se conjugue avec la discipline et la foi.',
  tip:'Il encaisse. Frappe-le bas (baisse-toi + pied) et attends la fin de sa concentration.'});
D('laamb','senegal',{people:'Wolof',disc:'Laamb (lutte avec frappes)',hp:100,spd:230,w:44,h:122,blockMul:.3,
  punch:{dmg:9,su:.09},kick:{dmg:8,reach:54},
  sp:{type:'projectile',low:true,name:'Onde du Làmb',desc:'Le tambour du Làmb : une onde de choc rase le sol. Il faut la sauter.',su:.28,ac:.1,re:.35,dmg:16,speed:380,r:16,cd:5.5,pose:'hammer',col:'#f5b93a',knock:260},
  stars:[5,3,3,3],look:{skin:'#4a2a1c',hair:'#151515',hs:'short',hsF:'braids',bottom:'#2f9a4e',accent:'#f2c230',legs:'short',belt:'#d4432f',beads:'#f2c230',topF:'#2f9a4e'},
  lore:'Le laamb : lutte sénégalaise avec frappes, rythmée par le tambour làmb et les chants-danses bakk. Sport national du Sénégal.',
  tip:'Son onde de choc rase le sol : saute-la, puis approche.'});
D('njom','senegal',{people:'Sérère',disc:'Njom (lutte de l’honneur)',hp:112,spd:215,w:46,kres:.8,blockMul:.25,
  punch:{dmg:6},kick:{dmg:9,reach:56},
  sp:{type:'counter',name:'Jom (l’honneur)',desc:'Il attend, mains ouvertes : si on le frappe, il renvoie le coup avec force.',su:.05,ac:.5,re:.35,dmg:28,cd:8,pose:'counter',col:'#ffd166',knock:380},
  stars:[4,3,4,3],look:{skin:'#3f2416',hair:'#151515',hs:'bald',hsF:'bun',bottom:'#b8412a',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',beads:'#8ecae6',topF:'#b8412a'},
  lore:'Le njom sérère est à l’origine de la lutte sénégalaise. Le « jom », c’est le cœur, l’honneur : on lutte pour lui avant de lutter pour gagner.',
  tip:'N’attaque pas quand il est en garde d’honneur : attends que sa position se relâche.'});
D('dambe','nigeria',{people:'Haoussa',disc:'Dambe',hp:95,spd:250,w:43,
  punch:{dmg:8,su:.07,reach:44},kick:{dmg:12,su:.12,reach:60},
  sp:{type:'flurry',name:'Assaut de la lance',desc:'Trois coups rapides de la « lance », le poing enroulé de corde.',su:.12,hits:[.12,.26,.4],dmg:7,last:14,re:.4,reach:46,lunge:120,cd:6,pose:'cross',col:'#ff6b3d',knock:300},
  stars:[3,5,2,3],look:{skin:'#5c3521',hair:'#151515',hs:'short',hsF:'pony',bottom:'#1f6f8b',accent:'#c8442b',legs:'short',belt:'#c8442b',glove:'#b08a4a',beads:'#c8442b',topF:'#c8442b'},
  lore:'Dambe : boxe des Haoussa, née chez les bouchers et les pêcheurs. Le poing fort est la « lance » (enroulé de corde), la main d’avant est le « bouclier ». Trois rounds, en musique.',
  tip:'Sa lance frappe fort : garde, puis réponds quand il termine son enchaînement.'});
D('gidigbo','nigeria',{people:'Yoruba',disc:'Gidigbo',hp:108,spd:225,w:45,
  punch:{dmg:7},kick:{dmg:10},
  sp:{type:'sky',name:'Foudre de Shango',desc:'Appelle la foudre : elle frappe là où l’adversaire se tient. Un cercle prévient.',su:.3,delay:.6,dmg:24,rad:46,re:.35,cd:8,pose:'up',col:'#ffe14d',knock:300},
  stars:[4,3,3,3],look:{skin:'#4b2b1a',hair:'#151515',hs:'short',hsF:'bun',hat:null,bottom:'#f4ecd8',accent:'#d4432f',legs:'short',belt:'#d4432f',beads:'#d4432f',topF:'#d4432f',hatc:'#d4432f'},
  lore:'Gidigbo : lutte yoruba qui mêle prises, poings, pieds, coudes et coups de tête. Shango, roi-orage d’Oyo, maître de la foudre, porte le rouge et le blanc.',
  tip:'Bouge quand le cercle jaune apparaît au sol : l’éclair tombe une demi-seconde après.'});
/* ---------- ASIE ---------- */
D('sumo','japon',{people:'Japonais',disc:'Sumo',hp:116,spd:125,w:72,h:128,bulk:1.9,jump:.7,kres:.4,blockMul:.12,head:14,
  punch:{dmg:8,su:.13,ac:.09,re:.22,reach:38},kick:{dmg:12,su:.2,re:.32,reach:50},
  sp:{type:'charge',slam:true,name:'Charge du Yokozuna',desc:'Fonce sans s’arrêter, attrape et écrase l’adversaire au sol.',su:.25,ac:.55,re:.6,dash:470,reach:34,dmg:20,knock:400,up:420,cd:9,armor:true,pose:'push',col:'#ffffff'},
  stars:[5,1,5,2],look:{skin:'#e2b48c',hair:'#111111',hs:'knot',hsF:'knot',bottom:'#2a2350',accent:'#c8a53a',legs:'mawashi',belt:'#2a2350'},
  lore:'Sumo : lutte japonaise sacrée. Le sel purifie le dohyo, le chignon et la ceinture mawashi font le rikishi. Pousser, saisir, expulser.',
  tip:'Reste mobile, saute par-dessus sa charge et frappe-le dans le dos.'});
D('karate','japon',{people:'Ryukyu (Okinawa)',disc:'Karaté d’Okinawa',hp:106,spd:260,w:42,h:118,
  punch:{dmg:6,su:.06,re:.12},kick:{dmg:10,su:.11,reach:60},
  sp:{type:'leap',name:'Mawashi-tobi',desc:'Bondit et frappe d’un coup de pied circulaire précis.',su:.1,re:.28,vx:400,vy:520,dmg:17,reach:52,knock:300,cd:5.5,pose:'whirl',col:'#e63946'},
  stars:[3,4,2,3],look:{skin:'#e0b48a',hair:'#111111',hs:'short',hsF:'pony',top:'#f4ecd8',bottom:'#f4ecd8',accent:'#111111',legs:'full',belt:'#111111'},
  lore:'Le karaté est né à Okinawa, royaume de Ryukyu, du « te » local mêlé aux arts chinois : kata, kiai et précision.',
  tip:'Il attaque en un éclair : garde, puis réponds vite.'});
D('wushu','chine',{people:'Han',disc:'Wushu (Shaolin)',hp:104,spd:285,w:40,h:118,jump:1.25,
  punch:{dmg:5,su:.06,re:.12},kick:{dmg:9,su:.1,re:.2,reach:64},
  sp:{type:'projectile',name:'Souffle du Dragon',desc:'Lance une vague de qi en forme de dragon.',su:.3,ac:.1,re:.35,dmg:14,speed:470,r:16,cd:5,pose:'cast',col:'#2ec4b6',knock:260},
  stars:[2,5,2,4],look:{skin:'#e8c39c',hair:'#111111',hs:'short',hsF:'bun',band:'#c0282d',top:'#c0282d',bottom:'#1e1e2a',accent:'#f2c230',legs:'full',belt:'#f2c230',feet:'#111111'},
  lore:'Wushu : arts martiaux chinois nés des monastères comme Shaolin. Les cinq animaux : tigre, grue, léopard, serpent, dragon.',
  tip:'Rapide et fragile : garde, puis punis. Saute ses vagues de qi.'});
D('bokh','mongolie',{people:'Mongols',disc:'Bökh',hp:104,spd:200,w:48,h:124,kres:.6,blockMul:.22,
  punch:{dmg:7},kick:{dmg:8},
  sp:{type:'grab',throw:'lift',name:'Mekh (levée)',desc:'Soulève l’adversaire et le fait retomber. Ignore la garde.',su:.2,re:.5,dmg:22,reach:44,cd:7.5,pose:'grab',col:'#8ecae6'},
  stars:[5,2,4,2],look:{skin:'#c98f63',hair:'#151515',hs:'short',hsF:'braids',stage:'steppe',top:'#c0282d',bottom:'#1f3a8a',accent:'#f2c230',legs:'short',belt:'#f2c230',feet:'#6b3a1a'},stage:'steppe',
  lore:'Bökh : la lutte des Mongols, l’un des « trois jeux virils » du Naadam. Danse de l’aigle avant et après le combat, veste ouverte et bottes gutal.',
  tip:'Il attrape : ne reste pas collé à lui, frappe de loin.'});
D('kalari','inde',{people:'Malayali (Kerala)',disc:'Kalaripayattu',hp:108,spd:270,w:42,h:118,jump:1.2,
  punch:{dmg:5,su:.06,re:.12},kick:{dmg:10,su:.11,reach:62},
  sp:{type:'charge',through:true,name:'Sarpa Vadivu (le serpent)',desc:'Glisse comme un serpent à travers l’adversaire, sans être arrêté.',su:.15,ac:.4,re:.4,dash:560,reach:34,dmg:17,knock:280,cd:6.5,pose:'serpent',col:'#3dd9a0'},
  stars:[3,5,2,4],look:{skin:'#7a4a2a',hair:'#111111',hs:'short',hsF:'bun',bottom:'#c8442b',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',beads:'#f2c230',topF:'#f4ecd8'},
  lore:'Kalaripayattu (Kerala) : « l’art du champ de bataille ». Ses postures imitent le sanglier, l’éléphant, le lion, le poisson, le serpent.',
  tip:'Il te traverse : saute ou garde, ne l’attends pas immobile.'});
D('kushti','inde',{people:'Pehlwans du Nord',disc:'Kushti (Pehlwani)',hp:108,spd:205,w:48,h:122,kres:.55,blockMul:.2,
  punch:{dmg:6},kick:{dmg:8},
  sp:{type:'grab',throw:'slam',name:'Prise de Hanuman',desc:'Projection puissante, lancée avec la force du dieu-singe. Ignore la garde.',su:.17,re:.5,dmg:23,reach:44,cd:7,pose:'grab',col:'#ff9f1c'},
  stars:[5,2,4,2],look:{skin:'#8a5632',hair:'#151515',hs:'short',hsF:'braids',bottom:'#e07a1f',accent:'#f4ecd8',legs:'skirt',belt:'#f4ecd8',beads:'#f4ecd8',topF:'#e07a1f'},
  lore:'Kushti : lutte indienne pratiquée sur la terre battue des akharas. Hanuman, dieu de la force, est vénéré par les pehlwans.',
  tip:'Lourd et ferme : bouge sans cesse et n’encaisse pas ses prises.'});
/* ---------- EUROPE ---------- */
D('savate','france',{people:'Français',disc:'Savate (boxe française)',hp:102,spd:265,w:42,h:122,
  punch:{dmg:5,su:.07,re:.13,reach:40},kick:{dmg:12,su:.1,re:.2,reach:70},
  sp:{type:'flurry',name:'Chassé-fouetté',desc:'Rafale de trois coups de pied rapides.',su:.14,hits:[.14,.28,.42],dmg:6,last:12,re:.4,reach:64,lunge:100,cd:6,pose:'kick',col:'#4361ee',knock:280},
  stars:[3,4,2,5],look:{skin:'#e8c09c',hair:'#4a3020',hs:'short',hsF:'pony',top:'#f4ecd8',bottom:'#1d4ed8',accent:'#d4432f',legs:'short',belt:'#d4432f',feet:'#111111',glove:'#d4432f'},
  lore:'Savate : boxe française née à Paris et à Marseille au XIXe siècle. On frappe des pieds chaussés et des poings gantés.',
  tip:'Ses coups de pied ont une grande allonge : rapproche-toi ou saute.'});
D('gouren','france',{people:'Bretons',disc:'Gouren (lutte bretonne)',hp:102,spd:215,w:46,kres:.8,
  punch:{dmg:5},kick:{dmg:9},
  sp:{type:'grab',throw:'trip',name:'Lamm !',desc:'Croche la chemise et fait tomber sur les deux épaules. Ignore la garde.',su:.15,re:.5,dmg:20,reach:44,cd:6.5,pose:'grab',col:'#c9ada7'},
  stars:[4,3,4,2],look:{skin:'#eec9a8',hair:'#8a5a2a',hs:'short',hsF:'pony',top:'#f4ecd8',bottom:'#1a1a1a',accent:'#f4ecd8',legs:'full',belt:'#8a4b2a'},stage:'bretagne',
  lore:'Gouren : lutte bretonne en chemise blanche (roched), pieds nus. Le lamm, chute sur les deux épaules, est la victoire parfaite. Le champion gagnait jadis un bélier vivant.',
  tip:'Reste hors de portée de ses bras et garde un œil sur ses jambes.'});
D('sambo','russie',{people:'Russes',disc:'Sambo',hp:106,spd:225,w:46,
  punch:{dmg:6},kick:{dmg:9},
  sp:{type:'grab',throw:'suplex',name:'Soulevé-jeté',desc:'Projection arrière spectaculaire. Ignore la garde.',su:.17,re:.5,dmg:23,reach:44,cd:7,pose:'grab',col:'#e63946'},
  stars:[4,3,3,3],look:{skin:'#eec9a8',hair:'#6a4a2a',hs:'short',hsF:'braids',top:'#c0282d',bottom:'#1a2a5a',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',feet:'#222222'},
  lore:'Sambo : art martial né en URSS dans les années 1920-1930, mêlant projections et clés. Veste rouge ou bleue.',
  tip:'Il projette : évite le corps à corps, frappe et recule.'});
D('khapsagay','russie',{people:'Sakha (Yakoutes)',disc:'Khapsagaï',hp:112,spd:245,w:44,
  punch:{dmg:6},kick:{dmg:8},
  sp:{type:'projectile',name:'Souffle du Pôle du Froid',desc:'Vague de givre : l’adversaire touché est ralenti.',su:.28,ac:.1,re:.35,dmg:12,speed:400,r:18,slow:2.5,cd:7,pose:'cast',col:'#a8dadc',knock:220},
  stars:[3,4,3,3],look:{skin:'#e0b58e',hair:'#151515',hs:'short',hsF:'braids',hat:'fur',top:'#1d4e89',bottom:'#f4ecd8',accent:'#e9c46a',legs:'full',belt:'#e9c46a',feet:'#5a3a1a'},stage:'siberie',
  lore:'Khapsagaï : lutte des Sakha, en Yakoutie, l’un des lieux habités les plus froids du monde. On perd dès qu’autre chose que les pieds touche le sol.',
  tip:'Le givre te ralentit : garde tes distances et saute ses vagues.'});
/* ---------- AMÉRIQUES ---------- */
D('capoeira','bresil',{people:'Afro-Brésiliens',disc:'Capoeira',hp:110,spd:260,w:42,h:116,jump:1.1,
  punch:{dmg:4,su:.07,re:.15,reach:38},kick:{dmg:11,su:.12,re:.22,reach:66},
  sp:{type:'strike',name:'Meia-lua de compasso',desc:'Coup de pied tournoyant à très longue portée.',su:.1,ac:.2,re:.4,dmg:15,reach:64,lunge:220,knock:300,cd:5,pose:'spin',col:'#ffd166'},
  stars:[3,4,2,5],look:{skin:'#8a5a3a',hair:'#181818',hs:'short',hsF:'braids',bottom:'#f4ecd8',accent:'#2aa04a',legs:'full',belt:'#2aa04a',topF:'#2aa04a'},
  lore:'Capoeira : art afro-brésilien qui mêle danse, acrobatie et combat, né dans les communautés de résistance. Le berimbau donne le rythme de la roda.',
  tip:'Reste hors de sa portée, puis punis la fin de ses attaques.'});
D('huka','bresil',{people:'Xingu (Kamayurá et voisins)',disc:'Huka-huka',hp:118,spd:235,w:46,jump:1.1,
  punch:{dmg:6},kick:{dmg:8},
  sp:{type:'leap',pounce:true,name:'Bond du jaguar',desc:'Bondit comme un jaguar et plaque l’adversaire au sol.',su:.15,re:.35,vx:390,vy:470,dmg:21,reach:46,knock:300,up:380,cd:7,pose:'cartwheel',col:'#ffa62b'},
  stars:[4,4,3,2],look:{skin:'#a86a3c',hair:'#111111',hs:'short',hsF:'long',bottom:'#f4ecd8',accent:'#c8102e',legs:'skirt',belt:'#f4ecd8',beads:'#f4ecd8',paint:'#c8102e',topF:'#f4ecd8'},stage:'xingu',
  lore:'Huka-huka : lutte des peuples du Xingu, en Amazonie, au Kuarup, cérémonie en hommage aux morts. On tourne à genoux en grognant comme le jaguar, puis on lutte. Hommes et femmes y combattent.',
  tip:'Il bondit : garde, ou recule pour le laisser retomber.'});
D('boxe','usa',{people:'Américains',disc:'Boxe',hp:106,spd:240,w:44,
  punch:{dmg:9,su:.07,re:.13,reach:46},kick:{dmg:6,su:.16,reach:50},
  sp:{type:'flurry',name:'Combo K.O.',desc:'Jab, direct, crochet : trois coups enchaînés.',su:.12,hits:[.12,.24,.38],dmg:7,last:15,re:.4,reach:50,lunge:110,cd:6,pose:'cross',col:'#ff4d4d',knock:320},
  stars:[4,4,3,3],look:{skin:'#8a5a3a',hair:'#111111',hs:'short',hsF:'pony',bottom:'#1d4ed8',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',glove:'#d4432f',topF:'#d4432f',feet:'#f4ecd8'},
  lore:'Boxe : le noble art, ses gants, son ring et ses légendes. Aux États-Unis, chaque quartier a sa salle et son rêve de ceinture.',
  tip:'Il n’a que ses poings : baisse-toi pour les éviter, puis balaie.'});
D('lua','usa',{people:'Hawaïens',disc:'Lua (Kuʻialua)',hp:106,spd:240,w:44,
  punch:{dmg:6},kick:{dmg:9},
  sp:{type:'grab',throw:'lock',name:'Hakihaki (brise-os)',desc:'Clé qui brise la garde et paralyse un instant.',su:.15,re:.45,dmg:20,reach:44,cd:7,pose:'grab',col:'#00b4d8'},
  stars:[3,4,3,3],look:{skin:'#a0673a',hair:'#111111',hs:'short',hsF:'long',bottom:'#c8442b',accent:'#f4ecd8',legs:'skirt',belt:'#f4ecd8',beads:'#2aa04a',topF:'#c8442b'},stage:'hawaii',
  lore:'Lua (Kuʻialua) : art martial hawaïen des guerriers koa. Bras brisés, clés, points de pression. On s’entraînait en surfant et en attrapant des lances.',
  tip:'Sa clé est terrible : ne le laisse pas t’approcher, reste en mouvement.'});
/* ---------- 10 peuples supplémentaires ---------- */
D('donga','ethiopie',{people:'Surma',disc:'Donga (combat au bâton)',hp:114,spd:235,w:44,h:122,
  punch:{dmg:6,su:.1,reach:58},kick:{dmg:7,reach:50},
  sp:{type:'strike',name:'Estoc de la donga',desc:'Coup de bâton en avant, longue portée.',su:.22,ac:.14,re:.4,dmg:9,reach:72,lunge:140,knock:260,cd:6.5,pose:'blade',col:'#c9a227'},
  stars:[4,4,3,5],look:{skin:'#3a2216',hair:'#111111',hs:'short',hsF:'braids',bottom:'#8a3d1c',accent:'#f4ecd8',legs:'skirt',belt:'#f4ecd8',beads:'#f4ecd8',paint:'#f4ecd8',weapon:'stick',topF:'#8a3d1c'},
  lore:'Donga : duel rituel au bâton chez les Surma, en Éthiopie. Le corps est peint à l’argile blanche, les bâtons sont longs.',
  tip:'Sa portée est grande : entre dans sa garde avec un saut ou une prise.'});
D('libanda','rdc',{people:'Mongo',disc:'Libanda (lutte du fleuve)',hp:106,spd:210,w:46,kres:.85,blockMul:.24,jump:.95,
  punch:{dmg:6},kick:{dmg:9},
  sp:{type:'grab',throw:'trip',name:'Chute du fleuve',desc:'Saisit puis fauche les deux jambes : l’adversaire s’écrase au sol.',su:.18,re:.46,dmg:20,reach:42,cd:6.5,pose:'grab',col:'#2f9a6e'},
  stars:[4,3,4,3],look:{skin:'#3f2416',hair:'#141414',hs:'short',hsF:'bun',bottom:'#c9832b',accent:'#e8c46a',legs:'skirt',belt:'#8a3d1c',beads:'#e8c46a',topF:'#c9832b'},
  lore:'Libanda : lutte traditionnelle du peuple Mongo (province de l’Équateur, RDC), pratiquée en cercle au son des tambours et des chants. Le but : jeter l’adversaire au sol en utilisant tout le corps.',
  tip:'Sa prise fauche les jambes au corps à corps : saute ou recule quand il s’approche.'});
D('schwingen','suisse',{people:'Suisses alémaniques',disc:'Schwingen (lutte suisse)',hp:112,spd:200,w:50,h:126,kres:.5,blockMul:.24,jump:.9,
  punch:{dmg:6},kick:{dmg:8},
  sp:{type:'grab',throw:'trip',name:'Brienzer',desc:'Saisit la culotte de son adversaire et le renverse sur la sciure.',su:.18,re:.46,dmg:21,reach:42,cd:6.5,pose:'grab',col:'#d33b3b'},
  stars:[5,2,4,3],look:{skin:'#e0b48a',hair:'#8a6a3a',hs:'short',bottom:'#c9a86a',accent:'#d33b3b',legs:'short',belt:'#f4ecd8',topF:'#f4ecd8'},
  lore:'Schwingen : lutte traditionnelle suisse, pratiquée sur un rond de sciure. Les lutteurs portent une culotte de toile par-dessus leur pantalon et saisissent celle de l’adversaire pour le plaquer au sol.',
  tip:'Il cherche la saisie au corps à corps : garde tes distances et frappe avant qu’il n’attrape.'});
D('jogopau','portugal',{people:'Portugais du Minho',disc:'Jogo do Pau (jeu du bâton)',hp:100,spd:225,w:44,h:122,blockMul:.2,
  punch:{dmg:5,reach:44},kick:{dmg:8},
  sp:{type:'strike',name:'Moulinet du Minho',desc:'Grand moulinet de bâton qui balaie tout devant lui.',su:.13,ac:.1,re:.3,dmg:14,reach:64,knock:240,cd:6,pose:'blade',col:'#2f8a4a',weapon:'stick'},
  stars:[4,4,3,4],look:{skin:'#d6a67a',hair:'#2a1a10',hs:'short',bottom:'#3a3a4a',accent:'#2f8a4a',legs:'full',belt:'#8a3d1c',weapon:'stick',topF:'#f4ecd8'},
  lore:'Jogo do Pau : art martial portugais du bâton, né dans le nord du pays (région du Minho), où le bâton long sert autant à se défendre qu’à duelliser.',
  tip:'Son bâton a une grande portée : entre dans sa garde avec une esquive ou un saut.'});
D('tahtib','egypte',{people:'Saïdis de Haute-Égypte',disc:'Tahtib (art du bâton)',hp:100,spd:225,w:44,h:122,blockMul:.2,
  punch:{dmg:5,reach:46},kick:{dmg:8},
  sp:{type:'strike',name:'Huit du nabboot',desc:'Grand huit du bâton devant le corps, à une vitesse qui siffle.',su:.12,ac:.1,re:.28,dmg:13,reach:64,knock:240,cd:6,pose:'blade',col:'#d9a441',weapon:'stick'},
  stars:[4,4,3,4],look:{skin:'#a06a3c',hair:'#111111',hs:'short',bottom:'#f4ecd8',accent:'#d9a441',legs:'full',belt:'#8a3d1c',weapon:'stick',topF:'#f4ecd8'},
  lore:'Tahtib : art du bâton de Haute-Égypte (Louxor, Assouan), hérité de l’Antiquité pharaonique et inscrit à l’UNESCO en 2016. Deux adversaires s’y affrontent avec un long bâton, sur la musique saïdie, dans le respect et la maîtrise.',
  tip:'Son bâton a une grande portée : entre dans sa garde avec une esquive ou un saut.'});
D('nuba','soudan',{people:'Nuba',disc:'Lutte nuba (Al-Sira’a)',hp:112,spd:205,w:50,h:126,kres:.55,blockMul:.24,jump:.9,
  punch:{dmg:6},kick:{dmg:7},
  sp:{type:'grab',throw:'slam',name:'L’Éventail',desc:'Fait tournoyer l’adversaire dans les airs avant de le projeter au sol.',su:.18,re:.46,dmg:21,reach:42,cd:6.5,pose:'grab',col:'#c9622a'},
  stars:[5,3,4,3],look:{skin:'#3a2216',hair:'#111111',hs:'bald',bottom:'#c9622a',accent:'#e8d8b0',legs:'short',belt:'#e8d8b0',beads:'#e8d8b0',topF:'#c9622a'},
  lore:'Lutte nuba : sport des peuples Nuba des monts Nuba (Kordofan-Sud, Soudan). Le but est de plaquer l’adversaire au sol ; pas de soumission, peu de blessures graves. Sport national du Soudan, né des fêtes de récolte.',
  tip:'Il cherche l’empoignade : frappe avant qu’il ne t’attrape ou recule quand il approche.'});
D('vovinam','vietnam',{people:'Vietnamiens',disc:'Vovinam (Việt Võ Đạo)',hp:98,spd:245,w:44,kres:.85,blockMul:.2,jump:1.1,
  punch:{dmg:6},kick:{dmg:10,reach:54},
  sp:{type:'leap',name:'Ciseaux volants',desc:'Saute et enserre l’adversaire des deux jambes pour le renverser.',su:.15,re:.34,vx:270,vy:390,dmg:16,reach:42,knock:240,cd:6.5,pose:'knee',col:'#d63b3b'},
  stars:[3,4,3,5],look:{skin:'#d1a274',hair:'#111111',hs:'short',bottom:'#2a4a8a',accent:'#f4c542',legs:'full',belt:'#f4c542',topF:'#2a4a8a'},
  lore:'Vovinam (Việt Võ Đạo) : art martial vietnamien fondé en 1938 par Nguyễn Lộc, mêlant techniques de mains, coups de pied acrobatiques et célèbres ciseaux de jambes.',
  tip:'Ses ciseaux le rendent dangereux en l’air : reste au sol et garde tes distances.'});
D('pahlevani','iran',{people:'Persans',disc:'Varzesh-e Bastani (sport des héros)',hp:110,spd:200,w:50,h:126,kres:.5,blockMul:.24,jump:.9,
  punch:{dmg:6},kick:{dmg:7},
  sp:{type:'grab',throw:'over',name:'Koshti pahlavani',desc:'Saisit et renverse l’adversaire par-dessus l’épaule, à la manière des héros du Shahnameh.',su:.18,re:.46,dmg:21,reach:42,cd:6.5,pose:'grab',col:'#2f8a6a'},
  stars:[5,2,4,3],look:{skin:'#c99a6a',hair:'#111111',hs:'short',bottom:'#8a1f2b',accent:'#e8c46a',legs:'short',belt:'#e8c46a',topF:'#8a1f2b'},
  lore:'Varzesh-e Bastani (« sport antique » ou « sport des héros ») : entraînement de guerriers persans pratiqué dans la zurkhaneh, la « maison de la force », au rythme du tambour zarb. Il culmine dans la lutte koshti pahlavani. Inscrit à l’UNESCO.',
  tip:'Il gagne au corps à corps : frappe de loin et esquive ses saisies.'});
D('angampora','srilanka',{people:'Cinghalais',disc:'Angampora (combat du corps)',hp:98,spd:240,w:44,kres:.8,blockMul:.2,jump:1.05,
  punch:{dmg:6},kick:{dmg:9,reach:52},
  sp:{type:'strike',name:'Point de pression',desc:'Frappe un point vital pour paralyser brièvement l’adversaire.',su:.14,ac:.1,re:.3,dmg:15,reach:38,knock:210,cd:6,pose:'punch',col:'#c9a227'},
  stars:[3,4,3,5],look:{skin:'#8a5a34',hair:'#111111',hs:'short',bottom:'#8a3d1c',accent:'#c9a227',legs:'short',belt:'#f4ecd8',beads:'#c9a227',topF:'#8a3d1c'},
  lore:'Angampora : art martial cinghalais qui mêle frappes, saisies et attaques sur points de pression (angam), avec des armes traditionnelles (illangam). Interdit sous l’administration britannique en 1818, il renaît depuis 1948. Ses origines exactes sont débattues.',
  tip:'Ses frappes ciblées font mal : bloque tôt et ne le laisse pas s’approcher.'});
D('chidaoba','georgie',{people:'Géorgiens',disc:'Chidaoba (lutte en veste)',hp:112,spd:205,w:50,h:126,kres:.5,blockMul:.24,jump:.9,
  punch:{dmg:6},kick:{dmg:7},
  sp:{type:'grab',throw:'suplex',name:'Prise de la chokha',desc:'Saisit la veste de son adversaire et le projette avec une prise inattendue.',su:.18,re:.46,dmg:21,reach:42,cd:6.5,pose:'grab',col:'#c22b3a'},
  stars:[5,2,4,3],look:{skin:'#d6a67a',hair:'#3a2a1a',hs:'short',bottom:'#f4ecd8',accent:'#c22b3a',legs:'short',belt:'#c22b3a',topF:'#f4ecd8'},
  lore:'Chidaoba : lutte traditionnelle géorgienne en veste (chokha), accompagnée de la zurna et du tambour doli. Ancien art de combat chevaleresque devenu spectacle, inscrit à l’UNESCO en 2018.',
  tip:'Ses prises de veste sont nombreuses : garde tes distances.'});
D('tranta','moldavie',{people:'Moldaves',disc:'Trânta (lutte moldave)',hp:110,spd:205,w:48,h:124,kres:.55,blockMul:.24,jump:.9,
  punch:{dmg:6},kick:{dmg:7},
  sp:{type:'grab',throw:'trip',name:'Croc-en-jambe de la fête',desc:'Fauche les jambes à la première prise et plaque l’adversaire au sol.',su:.18,re:.46,dmg:20,reach:42,cd:6.5,pose:'grab',col:'#d6a022'},
  stars:[4,3,4,3],look:{skin:'#e0b48a',hair:'#5a3a1a',hs:'short',bottom:'#3a3a6a',accent:'#d6a022',legs:'full',belt:'#c22b3a',topF:'#f4ecd8'},
  lore:'Trânta : lutte traditionnelle moldave, considérée comme un sport national, pratiquée dans les villages lors des fêtes. Les vainqueurs recevaient parfois des prix symboliques, comme un bélier.',
  tip:'Il vise les jambes : saute ou recule dès qu’il s’approche.'});
D('hopak','ukraine',{people:'Cosaques d’Ukraine',disc:'Hopak de combat (Boyovyi Hopak)',hp:102,spd:235,w:46,kres:.75,blockMul:.2,jump:1.1,
  punch:{dmg:6},kick:{dmg:10,reach:54},
  sp:{type:'leap',name:'Saut cosaque',desc:'Bond acrobatique de hopak, suivi d’un coup de pied plongeant.',su:.15,re:.32,vx:270,vy:400,dmg:15,reach:42,knock:240,cd:6.5,pose:'knee',col:'#2a6ad0'},
  stars:[3,5,3,4],look:{skin:'#e0b48a',hair:'#8a5a2a',hs:'short',bottom:'#2a6ad0',accent:'#f4c542',legs:'full',belt:'#c22b3a',topF:'#f4ecd8'},
  lore:'Hopak de combat (Boyovyi Hopak) : art martial cosaque ukrainien systématisé en 1985 par Volodymyr Pylat, à partir du hopak, danse des Cosaques zaporogues, de la lutte et de l’escrime au sabre.',
  tip:'Ses sauts sont spectaculaires : attends qu’il retombe pour punir.'});
D('tiremachet','haiti',{people:'Haïtiens',disc:'Tire Machèt (escrime de machette)',hp:100,spd:230,w:44,blockMul:.2,
  punch:{dmg:5,reach:44},kick:{dmg:8},
  sp:{type:'strike',name:'Machèt révolutionnaire',desc:'Enchaînement de machette rapide, héritier de 1791.',su:.13,ac:.1,re:.3,dmg:15,reach:58,knock:240,cd:6,pose:'blade',col:'#2a5ac0',weapon:'stick'},
  stars:[4,4,3,4],look:{skin:'#3a2216',hair:'#111111',hs:'short',bottom:'#2a5ac0',accent:'#d63b3b',legs:'short',belt:'#d63b3b',weapon:'stick',topF:'#2a5ac0'},
  lore:'Tire Machèt : escrime haïtienne à la machette, née chez les esclaves juste avant la révolution haïtienne (1791-1804), fusion du bâton africain et de l’escrime française. Transmise en secret dans les campagnes, notamment en Artibonite.',
  tip:'Sa machette a de la portée : esquive puis rentre dans sa garde.'});
D('sticklicking','barbade',{people:'Barbadiens',disc:'Stick licking (combat au bâton)',hp:100,spd:230,w:44,blockMul:.2,
  punch:{dmg:5,reach:44},kick:{dmg:8},
  sp:{type:'strike',name:'Coup de bâton du seitu',desc:'Bâton durci au feu, frappe rapide et précise.',su:.12,ac:.1,re:.28,dmg:13,reach:60,knock:230,cd:6,pose:'blade',col:'#f0b429',weapon:'stick'},
  stars:[4,4,3,4],look:{skin:'#3f2416',hair:'#111111',hs:'short',bottom:'#2a3a8a',accent:'#f0b429',legs:'short',belt:'#f0b429',weapon:'stick',topF:'#2a3a8a'},
  lore:'Stick licking : combat traditionnel au bâton de la Barbade, aux racines africaines, arrivé au XVIe siècle avec la traite. Les tournois, appelés seitus, se tenaient lors des fêtes ; encore visibles au Crop Over.',
  tip:'Son bâton frappe de loin : entre avec une esquive ou une garde haute.'});
D('danmye','martinique',{people:'Martiniquais',disc:'Danmyé (ladja)',hp:98,spd:245,w:44,kres:.85,blockMul:.2,jump:1.1,
  punch:{dmg:6},kick:{dmg:10,reach:54},
  sp:{type:'leap',name:'Ronde du lawonn',desc:'Roulade et coup de pied surprise, au rythme du tambour bèlè.',su:.14,re:.3,vx:260,vy:380,dmg:14,reach:42,knock:230,cd:6,pose:'knee',col:'#e0742a'},
  stars:[3,4,3,5],look:{skin:'#3a2216',hair:'#111111',hs:'short',bottom:'#f4ecd8',accent:'#e0742a',legs:'short',belt:'#e0742a',topF:'#f4ecd8'},
  lore:'Danmyé (ou ladja) : art martial martiniquais hérité des danses de combat africaines. Deux lutteurs, les majò, s’y affrontent à coups de pied, de tête et de mains au son du tambour bèlè, dans le cercle des spectateurs (le lawonn).',
  tip:'Il ruse et esquive : ne te précipite pas, surveille ses jambes.'});
D('mayole','guadeloupe',{people:'Guadeloupéens',disc:'Mayolè (combat au bâton)',hp:102,spd:225,w:46,blockMul:.22,
  punch:{dmg:6,reach:44},kick:{dmg:8},
  sp:{type:'strike',name:'Bâton du gwoka',desc:'Combat rythmé au bâton, au son du tambour ka.',su:.13,ac:.1,re:.3,dmg:14,reach:60,knock:240,cd:6,pose:'blade',col:'#2f9a5a',weapon:'stick'},
  stars:[4,3,4,4],look:{skin:'#3f2416',hair:'#111111',hs:'short',bottom:'#2f9a5a',accent:'#f4c542',legs:'short',belt:'#f4c542',weapon:'stick',topF:'#2f9a5a'},
  lore:'Mayolè : art de combat guadeloupéen d’origine africaine où deux combattants armés de bâtons s’affrontent au rythme du tambour. Son nom viendrait du mot mayombé, lié à la région du Congo.',
  tip:'Rapide et rythmé : casse son tempo avec des esquives.'});
D('takanakuy','perou',{people:'Quechuas de Chumbivilcas',disc:'Takanakuy (combat rituel)',hp:106,spd:220,w:46,kres:.7,blockMul:.22,
  punch:{dmg:8,su:.09},kick:{dmg:8},
  sp:{type:'strike',name:'Coup de Noël',desc:'Enchaînement de poings, comme au grand règlement de comptes annuel.',su:.14,ac:.12,re:.3,dmg:15,reach:36,knock:230,cd:6,pose:'punch',col:'#c22b6a'},
  stars:[4,3,4,3],look:{skin:'#a06a3c',hair:'#111111',hs:'short',bottom:'#c22b6a',accent:'#f4c542',legs:'full',belt:'#f4c542',beads:'#f4c542',topF:'#c22b6a'},
  lore:'Takanakuy (« se frapper » en quechua) : tradition des habitants de la province de Chumbivilcas (Cusco), le 25 décembre. On y règle ses différends à mains nues, dans un cercle de spectateurs, pour commencer l’année en paix.',
  tip:'Il frappe fort au poing : bloque et contre-attaque.'});
D('palin','chili',{people:'Mapuche',disc:'Palín (jeu de guerre mapuche)',hp:102,spd:230,w:44,blockMul:.2,
  punch:{dmg:5,reach:44},kick:{dmg:8},
  sp:{type:'strike',name:'Weño de guerre',desc:'Coup de crosse en rotation, hérité de l’entraînement des guerriers.',su:.13,ac:.1,re:.3,dmg:14,reach:60,knock:240,cd:6,pose:'blade',col:'#5a8a2a',weapon:'stick'},
  stars:[4,4,3,4],look:{skin:'#a06a3c',hair:'#111111',hs:'short',bottom:'#2a3a3a',accent:'#d63b3b',legs:'full',belt:'#d63b3b',weapon:'stick',topF:'#2a3a3a'},
  lore:'Palín : jeu rituel du peuple Mapuche (sud du Chili), joué avec une crosse, le weño, dans un champ orienté est-ouest. Il servait d’entraînement à la guerre et à régler les différends ; les Espagnols l’appelaient « chueca ». Sport national chilien depuis 2004.',
  tip:'Sa crosse balaie large : reste mobile et attaque après son geste.'});
D('moraingy','madagascar',{people:'Sakalava',disc:'Moraingy (boxe malgache)',hp:98,spd:245,w:44,kres:.85,blockMul:.2,
  punch:{dmg:8,su:.08},kick:{dmg:10,reach:52},
  sp:{type:'strike',name:'Coup du fagnorolahy',desc:'Enchaîne poing et coup de tête à bout portant.',su:.14,ac:.12,re:.3,dmg:14,reach:36,knock:220,cd:6,pose:'punch',col:'#e8622a'},
  stars:[3,5,3,4],look:{skin:'#4a2c1a',hair:'#141414',hs:'short',hsF:'braids',bottom:'#e8622a',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',beads:'#f4ecd8',topF:'#e8622a'},
  lore:'Moraingy : boxe traditionnelle malgache née chez les Sakalava (côte ouest de Madagascar), à mains nues, rythmée par les tambours. Les combattants sont appelés fagnorolahy, les combattantes fagnorovavy.',
  tip:'Rapide et agressif à courte distance : garde tes distances et contre ses enchaînements.'});
D('engolo','angola',{people:'Peuples du Cunene',disc:'Engolo (la danse du zèbre)',hp:96,spd:250,w:42,kres:.75,blockMul:.18,jump:1.15,
  punch:{dmg:5},kick:{dmg:11,reach:56},
  sp:{type:'leap',name:'Ruade du zèbre',desc:'Renversé sur les mains, il frappe des deux talons en cercle.',su:.16,re:.34,vx:260,vy:400,dmg:15,reach:44,knock:250,cd:6.5,pose:'knee',col:'#c9a227'},
  stars:[3,5,2,5],look:{skin:'#3a2216',hair:'#111111',hs:'short',bottom:'#8a3d1c',accent:'#c9a227',legs:'short',belt:'#f4ecd8',beads:'#c9a227',topF:'#8a3d1c'},
  lore:'Engolo, la « danse du zèbre » : art rituel des peuples du fleuve Cunene, dans le sud de l’Angola. Combats acrobatiques en cercle, souvent renversés sur les mains, considéré comme un ancêtre possible de la capoeira brésilienne.',
  tip:'Beaucoup d’acrobaties et d’esquives : reste patient, il finit par se découvrir en retombant.'});
D('arnis','philippines',{people:'Cebuano',disc:'Arnis (eskrima au bâton)',hp:100,spd:235,w:44,h:120,blockMul:.2,
  punch:{dmg:5,reach:44},kick:{dmg:8},
  sp:{type:'strike',name:'Redonda de Mactan',desc:'Moulinet de bâton en rafale, inspiré des guerriers de Mactan.',su:.12,ac:.1,re:.28,dmg:13,reach:62,knock:240,cd:6,pose:'blade',col:'#2f6fd0',weapon:'stick'},
  stars:[4,4,3,4],look:{skin:'#8a5a34',hair:'#111111',hs:'short',bottom:'#2f6fd0',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',beads:'#f4ecd8',weapon:'stick',topF:'#2f6fd0'},
  lore:'Arnis : art martial national des Philippines (aussi appelé eskrima ou kali), né parmi les Cebuano. On y manie le bâton de rotin comme une extension de la main, dans l’héritage des guerriers qui repoussèrent Magellan à Mactan en 1521.',
  tip:'Son bâton a une longue portée : esquive puis rentre dans sa garde pour l’en priver.'});
D('grima','colombie',{people:'Afro-colombiens du Cauca',disc:'Grima (esgrima de machete)',hp:104,spd:225,w:46,blockMul:.22,
  punch:{dmg:6},kick:{dmg:8},
  sp:{type:'strike',name:'Machete y bordón',desc:'Machette et bâton de défense combinés en un enchaînement tranchant.',su:.15,ac:.1,re:.32,dmg:16,reach:58,knock:250,cd:6.5,pose:'blade',col:'#7a8a3a',weapon:'stick'},
  stars:[4,3,4,3],look:{skin:'#4a2c1a',hair:'#111111',hs:'short',bottom:'#7a8a3a',accent:'#f4ecd8',legs:'short',belt:'#8a3d1c',beads:'#f4ecd8',weapon:'stick',topF:'#7a8a3a'},
  lore:'Grima (esgrima de machete y bordón) : art afro-colombien de la machette et du bâton, transmis à Puerto Tejada (Cauca) depuis l’époque de l’esclavage. Un art de résistance et de liberté.',
  tip:'Machette et bâton à double tranchant : ne reste jamais aligné trop longtemps face à lui.'});
D('mani','cuba',{people:'Afro-cubains',disc:'Maní (jeu de la guerre)',hp:100,spd:240,w:44,blockMul:.2,jump:1.05,
  punch:{dmg:6},kick:{dmg:9,reach:54},
  sp:{type:'leap',name:'Ronde des maniseros',desc:'Saut rythmé et frappe surprise, comme au son des tambours du maní.',su:.14,re:.3,vx:260,vy:380,dmg:13,reach:40,knock:230,cd:6,pose:'knee',col:'#d0932f'},
  stars:[3,4,3,4],look:{skin:'#3f2416',hair:'#111111',hs:'short',bottom:'#d0932f',accent:'#f4ecd8',legs:'short',belt:'#f4ecd8',beads:'#f4ecd8',topF:'#d0932f'},
  lore:'Maní (ou baile de maní) : jeu de combat et danse afro-cubain né dans les plantations, transmis en cercle au son des tambours. Les pratiquants sont appelés maniseros.',
  tip:'Son jeu de jambes déroute : reste concentré sur son buste pour anticiper la vraie frappe.'});
D('muaythai','thai',{people:'Thaïs',disc:'Muay Thaï',hp:104,spd:240,w:44,h:122,
  punch:{dmg:6,su:.07,re:.14},kick:{dmg:13,su:.13,re:.28,reach:62},
  sp:{type:'leap',name:'Genou volant',desc:'Saute et frappe avec le genou.',su:.1,re:.32,vx:380,vy:480,dmg:11,reach:40,knock:280,cd:6.5,pose:'knee',col:'#f2c230'},
  stars:[4,3,3,3],look:{skin:'#c99568',hair:'#111111',hs:'short',hsF:'pony',band:'#f2c230',bottom:'#1f4fd0',accent:'#f2c230',legs:'short',belt:'#f2c230',glove:'#c8442b',topF:'#c8442b'},
  lore:'Muay Thaï : la boxe thaïlandaise, « l’art des huit membres » : poings, coudes, genoux et tibias. Avant le combat, on salue ses maîtres (wai kru).',
  tip:'Ses coups de pied et ses genoux font mal : utilise la garde.'});
D('glima','islande',{people:'Islandais',disc:'Glíma',hp:120,spd:215,w:46,kres:.75,
  punch:{dmg:5},kick:{dmg:8},
  sp:{type:'counter',name:'Bragð (la ruse)',desc:'Il attend le coup et retourne l’adversaire au sol.',su:.05,ac:.5,re:.35,dmg:22,cd:8,pose:'counter',col:'#8ecae6',knock:360},
  stars:[4,3,4,2],look:{skin:'#eec9a8',hair:'#c9a45a',hs:'short',hsF:'braids',top:'#f4ecd8',bottom:'#2a3a6a',accent:'#8a5a2a',legs:'full',belt:'#8a5a2a',feet:'#3a2a1a'},
  lore:'Glíma : lutte islandaise, ceinturée à la taille et aux cuisses. On cherche le déséquilibre plutôt que la force. Selon la légende, Thor lutta un jour contre la vieillesse.',
  tip:'Ne le frappe pas quand il attend : provoque-le, ou attrape-le.'});
D('yagli','turquie',{people:'Turcs',disc:'Yağlı güreş (lutte à l’huile)',hp:106,spd:205,w:48,h:122,kres:.6,blockMul:.2,
  punch:{dmg:5},kick:{dmg:8},
  sp:{type:'grab',throw:'lift',name:'Prise huilée',desc:'Attrape malgré l’huile et soulève l’adversaire. Ignore la garde.',su:.17,re:.5,dmg:22,reach:44,cd:7,pose:'grab',col:'#f2c230'},
  stars:[5,2,4,2],look:{skin:'#c8946a',hair:'#1a1a1a',hs:'short',hsF:'bun',bottom:'#1a1a1a',accent:'#c8a53a',legs:'short',belt:'#c8a53a',topF:'#1a1a1a'},
  lore:'Yağlı güreş : la lutte à l’huile d’olive des Turcs. Le tournoi de Kırkpınar, à Edirne, est l’un des plus anciens du monde. Pantalon de cuir (kispet).',
  tip:'Il est glissant et lourd : frappe-le de loin, ne te laisse pas saisir.'});
D('inuit','canada',{people:'Inuit',disc:'Jeux inuits',hp:118,spd:240,w:44,jump:1.3,
  punch:{dmg:6},kick:{dmg:9,reach:62},
  sp:{type:'leap',name:'Coup de pied haut',desc:'Bond à pieds joints, frappe très haut.',su:.1,re:.3,vx:300,vy:640,dmg:18,reach:46,knock:300,cd:5.5,pose:'flykick',col:'#a8dadc'},
  stars:[3,4,3,3],look:{skin:'#c99568',hair:'#111111',hs:'short',hsF:'braids',top:'#1d4e89',bottom:'#3a2a1a',accent:'#f4ecd8',legs:'full',belt:'#f4ecd8',feet:'#f4ecd8',hat:'fur',topF:'#1d4e89'},
  lore:'Jeux inuits : épreuves de force et d’agilité de l’Arctique, comme le coup de pied haut, où l’on frappe à pieds joints un objet suspendu.',
  tip:'Il saute très haut : garde, ou recule au dernier moment.'});
D('lucha','mexique',{people:'Luchadores',disc:'Lucha libre',hp:112,spd:255,w:44,jump:1.25,
  punch:{dmg:6,su:.07},kick:{dmg:9},
  sp:{type:'leap',pounce:true,name:'Plancha volante',desc:'Se jette de haut sur l’adversaire.',su:.15,re:.4,vx:400,vy:600,dmg:23,reach:48,knock:320,up:400,cd:6.5,pose:'push',col:'#ff006e'},
  stars:[3,5,2,3],look:{skin:'#b0774a',hair:'#111111',hs:'bald',hsF:'bald',mask:'#ff006e',bottom:'#1d4ed8',accent:'#ffd166',legs:'full',belt:'#ffd166',feet:'#d4432f',glove:'#ffd166',topF:'#ff006e'},
  lore:'Lucha libre : le catch mexicain. Masques colorés, figures aériennes et prises spectaculaires. Le masque est un honneur qu’on ne retire pas.',
  tip:'Il vole : reste au sol, baisse-toi et punis sa chute.'});
D('kalinda','trinite',{people:'Afro-Trinidadiens',disc:'Kalinda (combat au bâton)',hp:104,spd:245,w:44,
  punch:{dmg:5.5,su:.08,reach:52},kick:{dmg:7},
  sp:{type:'flurry',name:'Rafale de kalinda',desc:'Trois coups de bâton rythmés comme un chant.',su:.12,hits:[.14,.3,.46],dmg:4.5,last:9,re:.4,reach:58,lunge:100,cd:6.5,pose:'blade',col:'#e63946',knock:240},
  stars:[3,4,3,4],look:{skin:'#6b4028',hair:'#111111',hs:'afro',hsF:'afro',top:'#f4ecd8',bottom:'#c0282d',accent:'#f2c230',legs:'short',belt:'#f2c230',weapon:'stick',topF:'#f2c230'},
  lore:'Kalinda : combat au bâton de Trinité-et-Tobago, accompagné de tambours et de chants. À la fois un duel et un spectacle.',
  tip:'Son bâton allonge ses coups : reste hors de portée ou baisse-toi.'});
D('tinku','bolivie',{people:'Quechua-Aymara',disc:'Tinku',hp:102,spd:225,w:46,kres:.7,
  punch:{dmg:7},kick:{dmg:9},
  sp:{type:'charge',armor:true,name:'Tinku (la rencontre)',desc:'Charge rituelle qui ne s’arrête pas sous les coups.',su:.2,ac:.45,re:.5,dash:500,reach:34,dmg:19,knock:380,cd:8,pose:'push',col:'#e07a1f'},
  stars:[4,3,4,2],look:{skin:'#a86a3c',hair:'#111111',hs:'short',hsF:'braids',top:'#c0282d',bottom:'#1f3a8a',accent:'#f2c230',legs:'full',belt:'#f2c230',hat:'wrap',hatc:'#c0282d',feet:'#5a3a1a',topF:'#c0282d'},
  lore:'Tinku : rencontre rituelle des communautés quechua et aymara, dans les Andes de Bolivie. On se bat en offrande, pour la fertilité de la terre.',
  tip:'Il charge sans reculer : saute ou contourne-le.'});
D('garrote','venezuela',{people:'Larenses',disc:'Juego de garrote',hp:118,spd:245,w:43,
  punch:{dmg:7,su:.08,reach:60},kick:{dmg:8},
  sp:{type:'buff',name:'Ritmo del garrote',desc:'Trouve le rythme : plus rapide et plus dur pendant 6 s.',su:.2,ac:.1,re:.3,dur:7,defMul:1,dmgMul:1.35,spdMul:1.35,heal:0,cd:11,pose:'up',col:'#00b4d8'},
  stars:[3,5,2,4],look:{skin:'#a86a3c',hair:'#111111',hs:'short',hsF:'pony',top:'#f4ecd8',bottom:'#3a2a1a',accent:'#d4432f',legs:'full',belt:'#d4432f',hat:'wrap',hatc:'#c8a53a',feet:'#5a3a1a',weapon:'stick',topF:'#d4432f'},
  lore:'Juego de garrote : escrime au bâton de la région de Lara, au Venezuela. Les duellistes suivent un rythme, comme dans une danse.',
  tip:'Quand il prend le rythme il devient dangereux : frappe avant, ou garde.'});
D('criolla','argentine',{people:'Gauchos',disc:'Esgrima criolla',hp:116,spd:245,w:43,
  punch:{dmg:6,su:.08},kick:{dmg:9,reach:60},
  sp:{type:'projectile',name:'Boleadoras',desc:'Lance des boules reliées qui entravent l’adversaire (ralenti).',su:.28,ac:.1,re:.35,dmg:13,speed:440,r:14,slow:2.2,cd:6.5,pose:'cast',col:'#c9a227',knock:220},
  stars:[3,4,2,4],look:{skin:'#c0865a',hair:'#3a2a1a',hs:'short',hsF:'braids',top:'#f4ecd8',bottom:'#3a3a5a',accent:'#c8442b',legs:'full',belt:'#c8442b',feet:'#3a2a1a',hat:'wrap',hatc:'#1a1a1a',topF:'#c8442b'},
  lore:'Esgrima criolla : escrime gaucho au couteau (facón) des pampas d’Argentine. Les gauchos lançaient aussi les boleadoras pour entraver le gibier.',
  tip:'Les boleadoras te ralentissent : saute-les.'});

/* ---------- 5 nouveaux peuples ---------- */
D('silat','malaisie',{people:'Malais',disc:'Silat',hp:106,spd:270,w:42,h:118,jump:1.15,
  punch:{dmg:5.5,su:.07,re:.13},kick:{dmg:9,su:.11,reach:60},
  sp:{type:'flurry',name:'Harimau (le tigre)',desc:'Rafale de griffes et de coups bas inspirée du tigre.',su:.13,hits:[.12,.24,.38],dmg:5,last:11,re:.38,reach:48,lunge:110,cd:6,pose:'serpent',col:'#e07a1f',knock:280},
  stars:[3,5,2,4],look:{skin:'#7a4a2a',hair:'#111111',hs:'short',hsF:'bun',band:'#c0282d',top:'#f4ecd8',bottom:'#1a1a1a',accent:'#c0282d',legs:'full',belt:'#c0282d',topF:'#c0282d'},
  lore:'Silat : art martial malais et indonésien. Les postures imitent les animaux : tigre, serpent, singe, aigle. Danse et combat se mêlent.',
  tip:'Rapide et bas : garde haute et réponds quand sa rafale se termine.'});
D('taekkyeon','coree',{people:'Coréens',disc:'Taekkyeon',hp:104,spd:265,w:42,h:120,jump:1.2,
  punch:{dmg:5,su:.07},kick:{dmg:11,su:.1,re:.2,reach:68},
  sp:{type:'leap',name:'Pumbagi (bond rythmé)',desc:'Bond fluide suivi d’un coup de pied circulaire.',su:.12,re:.3,vx:420,vy:500,dmg:14,reach:56,knock:300,cd:5.8,pose:'whirl',col:'#1d4ed8'},
  stars:[3,4,2,5],look:{skin:'#e8c09c',hair:'#111111',hs:'short',hsF:'pony',top:'#f4ecd8',bottom:'#1d4ed8',accent:'#c0282d',legs:'full',belt:'#c0282d',topF:'#1d4ed8'},
  lore:'Taekkyeon : art martial coréen inscrit à l’UNESCO. Posture basse, pas dansants, coups de pied fluides. On « joue » autant qu’on combat.',
  tip:'Ses coups de pied sont longs : reste collé ou saute par-dessus.'});
D('pankration','grece',{people:'Grecs',disc:'Pankration',hp:110,spd:230,w:46,kres:.7,blockMul:.22,
  punch:{dmg:7},kick:{dmg:9},
  sp:{type:'grab',throw:'slam',name:'Kleisis (clé mortelle)',desc:'Projection au sol inspirée des Jeux Olympiques antiques. Ignore la garde.',su:.18,re:.5,dmg:20,reach:44,cd:7,pose:'grab',col:'#f2c230'},
  stars:[4,3,4,3],look:{skin:'#e0b48a',hair:'#3a2a1a',hs:'short',hsF:'bun',top:'#f4ecd8',bottom:'#1a1a1a',accent:'#f2c230',legs:'short',belt:'#f2c230',topF:'#c0282d'},
  lore:'Pankration : combat total des Jeux Olympiques antiques. Poings, pieds, prises, tout était permis sauf les yeux et les parties.',
  tip:'Il cherche le corps à corps : frappe de loin et ne reste pas collé.'});
D('canaria','espagne',{people:'Canariens',disc:'Lucha canaria',hp:112,spd:210,w:48,kres:.55,blockMul:.2,
  punch:{dmg:6},kick:{dmg:8},
  sp:{type:'grab',throw:'trip',name:'Garabato',desc:'Croche de jambe typique des Canaries. Ignore la garde.',su:.16,re:.48,dmg:18,reach:44,cd:6.5,pose:'grab',col:'#f4ecd8'},
  stars:[5,2,4,2],look:{skin:'#c98f63',hair:'#2a1a10',hs:'short',hsF:'braids',top:'#f4ecd8',bottom:'#2a5a3a',accent:'#f2c230',legs:'short',belt:'#f2c230',topF:'#2a5a3a'},
  lore:'Lucha canaria : lutte des îles Canaries. On se tient par les poignets, pieds nus sur le sable, et on cherche à faire toucher le dos de l’adversaire.',
  tip:'Lourd et technique : ne reste pas à portée de ses bras.'});
D('nguni','afriquesud',{people:'Nguni (Zoulou / Xhosa)',disc:'Combat au bâton Nguni',hp:108,spd:240,w:44,
  punch:{dmg:6,su:.09,reach:52},kick:{dmg:8},
  sp:{type:'strike',name:'Iwisa (coup de massue)',desc:'Coup de bâton descendant puissant.',su:.2,ac:.12,re:.4,dmg:12,reach:70,lunge:130,knock:280,cd:6.5,pose:'axe',col:'#c8442b'},
  stars:[4,3,3,4],look:{skin:'#4a2a1c',hair:'#111111',hs:'short',hsF:'braids',bottom:'#c8442b',accent:'#f2c230',legs:'skirt',belt:'#f2c230',beads:'#f2c230',weapon:'stick',paint:'#f4ecd8',topF:'#c8442b'},
  lore:'Chez les Nguni (Zoulous, Xhosa…), le combat au bâton forme les jeunes guerriers. L’iwisa (massue) et le bouclier sont les armes traditionnelles.',
  tip:'Sa portée de bâton est grande : entre vite ou reste hors de portée.'});

/* ---------- Bosses Xylon (croquis : faible → fort) ---------- */
/* Boss 1 : guerrier insectoïde (mante, casque à antennes, griffes, armure) */
D('alien',null,{people:'Guerrier Xylon',disc:'Griffes de la mante',hp:185,spd:240,w:50,h:138,jump:1.2,kres:.55,blockMul:.26,head:14,
  punch:{dmg:9,su:.07,reach:48},kick:{dmg:12,reach:62},
  sp:{type:'flurry',name:'Griffes de mante',desc:'Rafale de griffes acérées inspirée de la mante religieuse.',su:.1,hits:[.1,.2,.32,.44],dmg:5.5,last:12,re:.35,reach:52,lunge:130,cd:5.2,pose:'serpent',col:'#7ee0c0',knock:300},
  stars:[4,5,4,4],look:{skin:'#6a9a7a',hair:'#2a3a2a',hs:'alien',top:'#3a5a4a',bottom:'#2a4a3a',accent:'#a0e8b0',legs:'full',belt:'#a0e8b0',feet:'#1a2a1a',glove:'#4a7a5a'},
  lore:'Zorg’Thak, guerrier-insecte. Casque à antennes, griffes tranchantes, armure organique.',
  tip:'Ses griffes sont rapides : garde haute et contre après la rafale.'});
/* Boss 2 : silhouette allongée, tête épineuse, très agile */
D('alien2',null,{people:'Général Xylon',disc:'Lames solaires',hp:215,spd:270,w:48,h:150,jump:1.25,kres:.4,blockMul:.2,head:16,
  punch:{dmg:10,su:.06,reach:50},kick:{dmg:14,reach:70},
  sp:{type:'leap',name:'Éclair d’épines',desc:'Bond éclair suivi d’une volée d’épines énergétiques.',su:.08,re:.28,vx:520,vy:480,dmg:18,reach:58,knock:340,cd:5,pose:'whirl',col:'#c084fc'},
  stars:[5,5,4,5],look:{skin:'#5a3a8a',hair:'#1a0a2e',hs:'alien',top:'#2a1a4a',bottom:'#1a0a2e',accent:'#e0a0ff',legs:'full',belt:'#e0a0ff',feet:'#0f0520'},
  lore:'Vex’Rahl, général aux membres allongés et tête hérissée d’épines. Vitesse extrême.',
  tip:'Très mobile : utilise l’esquive, ne le laisse pas enchaîner.'});
/* Boss 3 ULTIMA : dragon-démon cornu, mâchoires énormes, masse brute */
D('alien3',null,{people:'Empereur Xylon',disc:'Souffle du Léviathan',hp:280,spd:195,w:68,h:160,jump:.9,kres:.3,blockMul:.15,head:20,bulk:1.35,
  punch:{dmg:13,su:.11},kick:{dmg:16,reach:58},
  sp:{type:'sky',name:'Souffle du Léviathan',desc:'Rugit et invoque une pluie de météores-dragon.',su:.28,delay:.55,dmg:22,rad:60,re:.45,cd:7.5,pose:'hammer',col:'#f472b6',knock:400},
  stars:[5,3,5,5],look:{skin:'#2a1a3a',hair:'#111111',hs:'alien',top:'#3a2a5a',bottom:'#1a1020',accent:'#ff6a9a',legs:'full',belt:'#ff6a9a',feet:'#0a0610'},
  lore:'Kael’Zhul l’Ultima. Dragon-démon cornu, mâchoires monstrueuses. Le fléau final de la Terre.',
  tip:'Évite les météores, esquive ses charges. Frappe après le souffle.'});

/* ---------- Traits propres à chaque tradition : posture, prise, combos, voix, pose de victoire ---------- */
/* combos : suite de coups (P = poing, K = pied) qui déclenche un enchaînement final */
const EXTRA={
  evala:{stance:'low',throw:'over',win:'flex',voice:{pitch:.95,vow:'a'},combos:[['PPK','Croc du chien'],['KKP','Ruse de l’initié']]},
  adossa:{stance:'wide',throw:'trip',win:'bow',voice:{pitch:.9,vow:'o'},combos:[['PKP','Souffle maîtrisé'],['KKP','Endurance']]},
  laamb:{stance:'bounce',throw:'slam',win:'flex',voice:{pitch:1.05,vow:'a'},combos:[['PPK','Bakk enchaîné'],['PKK','Danse du làmb']]},
  njom:{stance:'low',throw:'over',win:'bow',voice:{pitch:.9,vow:'o'},combos:[['PKP','Honneur du Sine'],['KPP','Jom en action']]},
  dambe:{stance:'open',throw:'trip',win:'flex',voice:{pitch:1.1,vow:'e'},combos:[['PPK','Lance et chaîne'],['PKK','Bouclier brisé']]},
  gidigbo:{stance:'bounce',throw:'slam',win:'flex',voice:{pitch:1,vow:'o'},combos:[['PPK','Coude du tonnerre'],['KPK','Danse de Shango']]},
  donga:{stance:'stick',throw:'trip',win:'flex',voice:{pitch:1,vow:'u'},combos:[['PPK','Pluie de bâton'],['PKP','Estoc et balayage']]},
  sumo:{stance:'sumo',throw:'lift',win:'bow',voice:{pitch:.75,vow:'o'},combos:[['PPP','Pluie de tsuppari'],['PKP','Poussée du yokozuna']]},
  karate:{stance:'upright',throw:'trip',win:'bow',voice:{pitch:1.1,vow:'i'},combos:[['PPK','Gyaku-zuki et mawashi'],['KPP','Kata éclair']]},
  wushu:{stance:'upright',throw:'trip',win:'flex',voice:{pitch:1.15,vow:'i'},combos:[['PPK','Les cinq animaux'],['PKK','Tigre et grue']]},
  bokh:{stance:'low',throw:'lift',win:'flex',voice:{pitch:.8,vow:'o'},combos:[['PKP','Danse de l’aigle'],['KKP','Mekh du Naadam']]},
  kalari:{stance:'sway',throw:'trip',win:'flex',voice:{pitch:1.05,vow:'e'},combos:[['PPK','Forme du lion'],['KPK','Sanglier et éléphant']]},
  kushti:{stance:'low',throw:'slam',win:'flex',voice:{pitch:.85,vow:'o'},combos:[['PPK','Akhara'],['PKP','Force de Hanuman']]},
  muaythai:{stance:'upright',throw:'slam',win:'bow',voice:{pitch:1,vow:'e'},combos:[['PPK','Coude et genou'],['KKP','Tibia de fer']]},
  savate:{stance:'bounce',throw:'trip',win:'bow',voice:{pitch:1,vow:'e'},combos:[['KKP','Chassé et direct'],['PKK','Fouetté-revers']]},
  gouren:{stance:'low',throw:'trip',win:'flex',voice:{pitch:.95,vow:'u'},combos:[['PKP','Lamm en deux temps'],['KKP','Roched serré']]},
  sambo:{stance:'low',throw:'suplex',win:'flex',voice:{pitch:.85,vow:'o'},combos:[['PPK','Prise sombo'],['KPP','Clé et projection']]},
  khapsagay:{stance:'low',throw:'trip',win:'flex',voice:{pitch:.9,vow:'u'},combos:[['PKP','Vent du nord'],['KKP','Ysyakh']]},
  glima:{stance:'low',throw:'trip',win:'bow',voice:{pitch:.85,vow:'u'},combos:[['PKP','Ceinture serrée'],['KKP','Croche-pied viking']]},
  yagli:{stance:'low',throw:'lift',win:'flex',voice:{pitch:.85,vow:'o'},combos:[['PPK','Huile et poigne'],['PKP','Kispet']]},
  capoeira:{stance:'ginga',throw:'trip',win:'flex',voice:{pitch:1.05,vow:'a'},combos:[['KKP','Rabo de arraia'],['PKK','Ginga mortelle']]},
  huka:{stance:'low',throw:'slam',win:'flex',voice:{pitch:.9,vow:'o'},combos:[['PPK','Griffe du jaguar'],['KPP','Grognement du Xingu']]},
  boxe:{stance:'bounce',throw:'slam',win:'flex',voice:{pitch:1,vow:'a'},combos:[['PPP','Jab, jab, direct'],['PKP','Crochet du droit']]},
  lua:{stance:'low',throw:'lock',win:'flex',voice:{pitch:.95,vow:'a'},combos:[['PKP','Clé du koa'],['KPK','Pluie de Kū']]},
  inuit:{stance:'upright',throw:'slam',win:'flex',voice:{pitch:1,vow:'i'},combos:[['PPK','Bond de l’Arctique'],['KKP','Traîneau lancé']]},
  lucha:{stance:'bounce',throw:'suplex',win:'flex',voice:{pitch:1,vow:'a'},combos:[['PPK','Tornillo'],['KPK','Rebote']]},
  kalinda:{stance:'stick',throw:'trip',win:'flex',voice:{pitch:1,vow:'e'},combos:[['PPK','Chant du bâton'],['PKP','Roulement de tambour']]},
  tinku:{stance:'wide',throw:'slam',win:'flex',voice:{pitch:.9,vow:'u'},combos:[['PPK','Offrande'],['PKP','Rencontre des Andes']]},
  garrote:{stance:'stick',throw:'trip',win:'flex',voice:{pitch:1,vow:'a'},combos:[['PKP','Pas de garrote'],['PPK','Estocade larense']]},
  criolla:{stance:'stick',throw:'trip',win:'flex',voice:{pitch:.95,vow:'e'},combos:[['PPK','Facón et botte'],['KPP','Duel des pampas']]},
  alien:{stance:'sway',throw:'over',win:'flex',voice:{pitch:.6,vow:'e'},combos:[['PPK','Onde psychique'],['KKP','Frappe des étoiles']]},
  silat:{stance:'low',throw:'trip',win:'bow',voice:{pitch:1,vow:'a'},combos:[['PPK','Griffes du tigre'],['KPK','Pas du serpent']]},
  taekkyeon:{stance:'bounce',throw:'trip',win:'flex',voice:{pitch:1.05,vow:'e'},combos:[['KKP','Pumbagi enchaîné'],['PKR','Tourbillon coréen']]},
  pankration:{stance:'open',throw:'slam',win:'flex',voice:{pitch:.95,vow:'o'},combos:[['PPK','Poings d’Héraclès'],['KPP','Clé et frappe']]},
  canaria:{stance:'wide',throw:'trip',win:'bow',voice:{pitch:.9,vow:'a'},combos:[['PLU','Garabato'],['KKP','Sable et pieds']]},
  nguni:{stance:'stick',throw:'trip',win:'flex',voice:{pitch:1,vow:'u'},combos:[['PPK','Iwisa et bouclier'],['PKP','Danse du bâton']]},
  alien2:{stance:'sway',throw:'over',win:'flex',voice:{pitch:.55,vow:'e'},combos:[['PPK','Lame psychique'],['KKP','Frappe stellaire']]},
  alien3:{stance:'wide',throw:'slam',win:'flex',voice:{pitch:.5,vow:'o'},combos:[['PPK','Jugement'],['KKP','Nova']]}
};

/* ---------- 3 coups SECRETS par tradition (à découvrir) ---------- */
/* seq : lettres P/K/L/S/U/R  | pose + col pour l’animation */
const SECRETS={
  evala:[['PPP','Croc ancestral','serpent','#ffb347'],['KKK','Ruade des Lao','axe','#e07a1f'],['PKU','Ruse nocturne','elbow','#ffd166']],
  adossa:[['KKP','Souffle du baobab','cross','#7ee0c0'],['PLU','Racine vivante','serpent','#5cb88a'],['PPP','Paix brisée','hammer','#a8e6cf']],
  laamb:[['PKK','Bakk secret','whirl','#f5b93a'],['KKU','Danse interdite','cartwheel','#ffd166'],['PPP','Mbar en fureur','cross','#e63946']],
  njom:[['KPP','Jom caché','blade','#ffd166'],['PPU','Honneur silencieux','elbow','#c9a227'],['KKK','Sine éternel','axe','#f2c230']],
  dambe:[['PPK','Chaîne brisée','serpent','#ff6b3d'],['KPK','Poing de fer secret','cross','#e63946'],['PKU','Lance cachée','blade','#ffa07a']],
  gidigbo:[['PPP','Tonnerre sourd','hammer','#ffe14d'],['KKK','Danse interdite','whirl','#f5b93a'],['PKR','Shango en colère','axe','#ff9f1c']],
  donga:[['PKP','Bâton fantôme','blade','#c9a227'],['KKU','Pluie secrète','axe','#f2c230'],['PPP','Estoc ancestral','cross','#e0c36a']],
  sumo:[['PPP','Tsuppari divin','push','#ffffff'],['PKU','Yorikiri secret','lift','#e8e8e8'],['KKK','Séisme du dohyo','hammer','#c9ada7']],
  karate:[['PPK','Kata oublié','cross','#e63946'],['KPP','Kiai intérieur','blade','#ff6b6b'],['PKR','Mawashi secret','whirl','#c1121f']],
  wushu:[['PKK','Dragon endormi','serpent','#2ec4b6'],['PPP','Tigre de jade','cross','#00b4d8'],['KKU','Phénix','cartwheel','#7ee0c0']],
  bokh:[['PPU','Aigle nocturne','elbow','#8ecae6'],['KKK','Steppe gelée','axe','#a8dadc'],['PKP','Mekh secret','lift','#cae9ff']],
  kalari:[['KPK','Serpent d’ombre','serpent','#3dd9a0'],['PPP','Marma caché','blade','#2a9d8f'],['KKU','Vadivu secret','whirl','#80ed99']],
  kushti:[['PPK','Hanuman caché','cross','#ff9f1c'],['KPP','Akhara secret','hammer','#e07a1f'],['PKU','Gada fantôme','axe','#f4a261']],
  muaythai:[['PKK','Huitième arme','elbow','#f2c230'],['PPP','Coude ancestral','cross','#e9c46a'],['KKU','Genou du temple','hammer','#f4a261']],
  savate:[['KKP','Chassé secret','whirl','#4361ee'],['PPU','Direct fantôme','cross','#4cc9f0'],['PKR','Fouetté noir','blade','#7209b7']],
  gouren:[['PKP','Lamm secret','trip','#c9ada7'],['KKK','Roched ancestral','axe','#a8a29e'],['PPU','Ceinture d’ombre','elbow','#d6ccc2']],
  sambo:[['PPK','Ours endormi','cross','#e63946'],['KPP','Clé interdite','lock','#c1121f'],['PKU','Sibérie','slam','#ff6b6b']],
  khapsagay:[['KKP','Vent polaire','whirl','#a8dadc'],['PPP','Ysyakh secret','cross','#cae9ff'],['PKR','Blizzard','axe','#8ecae6']],
  glima:[['PKP','Bragð secret','trip','#8ecae6'],['KKU','Marteau caché','hammer','#a8dadc'],['PPP','Viking d’ombre','cross','#cae9ff']],
  yagli:[['PPU','Huile noire','elbow','#f2c230'],['KKK','Kispet secret','axe','#e9c46a'],['PKP','Étreinte fantôme','lift','#f4a261']],
  capoeira:[['KKP','Au secret','cartwheel','#ffd166'],['PKK','Rasteira d’ombre','sweep','#f5b93a'],['PPP','Ginga interdite','whirl','#e07a1f']],
  huka:[['PPK','Jaguar noir','serpent','#ffa62b'],['KPP','Xingu secret','slam','#e07a1f'],['PKU','Griffe ancestrale','elbow','#f4a261']],
  boxe:[['PPP','Direct fantôme','cross','#ff4d4d'],['PKP','Crochet secret','elbow','#e63946'],['KKU','Uppercut d’ombre','upper','#ff6b6b']],
  lua:[['PKP','Koa secret','lock','#00b4d8'],['KKK','Kū en fureur','axe','#0077b6'],['PPU','Brise-os caché','elbow','#90e0ef']],
  inuit:[['PPK','Banquise','cross','#a8dadc'],['KKP','Traîneau secret','slam','#cae9ff'],['PKR','Arctique','axe','#8ecae6']],
  lucha:[['PPK','Tornillo secret','whirl','#ff006e'],['KPK','Plancha d’ombre','slam','#ff4d6d'],['PPU','Rebote fantôme','cartwheel','#f72585']],
  kalinda:[['PKP','Tambour secret','blade','#e63946'],['PPP','Chant d’ombre','cross','#c1121f'],['KKU','Bâton ancestral','axe','#f4a261']],
  tinku:[['PPK','Offrande noire','cross','#e07a1f'],['PKP','Andes secrètes','hammer','#c8442b'],['KKK','Rencontre d’ombre','slam','#f4a261']],
  garrote:[['PKP','Garrote fantôme','blade','#00b4d8'],['PPP','Estocade secrète','cross','#0077b6'],['KKU','Danse d’ombre','whirl','#90e0ef']],
  criolla:[['PPK','Facón secret','blade','#c9a227'],['KPP','Pampa d’ombre','axe','#a68a00'],['PKR','Bola fantôme','whirl','#e9c46a']],
  silat:[['PPK','Tigre d’ombre','serpent','#e07a1f'],['KPK','Pas fantôme','whirl','#c8442b'],['PPU','Serpent noir','elbow','#f4a261']],
  taekkyeon:[['KKP','Pumbagi secret','whirl','#1d4ed8'],['PKR','Tourbillon d’ombre','cartwheel','#3b82f6'],['PPP','Rythme ancestral','cross','#60a5fa']],
  pankration:[['PPK','Héraclès secret','cross','#f2c230'],['KPP','Clé olympique d’ombre','lock','#e9c46a'],['PKU','Poings d’airain','hammer','#f4a261']],
  canaria:[['PLU','Garabato secret','serpent','#f4ecd8'],['KKP','Sable noir','sweep','#c9ada7'],['PPP','Île d’ombre','cross','#e9c46a']],
  nguni:[['PPK','Iwisa ancestral','axe','#c8442b'],['PKP','Bouclier d’ombre','blade','#e07a1f'],['KKU','Danse secrète','whirl','#f2c230']],
  alien:[['PPK','Onde noire','beam','#ff5ee1'],['KKP','Étoile morte','whirl','#c084fc'],['PPU','Psyché d’ombre','elbow','#e879f9']],
  alien2:[['PPK','Lame noire','blade','#a855f7'],['KKP','Épines d’ombre','whirl','#c084fc'],['PKU','Vortex secret','serpent','#e879f9']],
  alien3:[['PPK','Jugement noir','hammer','#f472b6'],['KKP','Nova d’ombre','slam','#fb7185'],['PPU','Léviathan','axe','#fda4af']]
};
function secretFinisher(pose,col){
  return {su:.14,ac:.14,re:.4,dmg:16,reach:62,stun:.5,knock:380,hy:[.15,.98],pose:pose||'whirl',col:col||'#ffd166',up:420,secret:true};
}

/* ---------- Coup ultime (1 par tradition) et prise spéciale (après la prise) ---------- */
/* type : barrage (rafale filmée) | slam (saut écrasant) | grabcine (prise filmée) | storm (foudres) | beam (rayon) */
const ULT={
  evala:['grabcine','Fureur des Lao','#ffb347',{hits:3}],adossa:['beam','Onde de sérénité','#7ee0c0'],laamb:['storm','Tonnerre des làmb','#f5b93a'],
  njom:['grabcine','Honneur du Sine','#ffd166',{hits:3}],dambe:['barrage','Lance de mille coups','#ff6b3d',{hand:'P'}],gidigbo:['storm','Colère de Shango','#ffe14d',{n:7}],
  donga:['barrage','Tempête de bâtons','#c9a227',{hand:'P'}],sumo:['slam','Tsunami du Yokozuna','#ffffff'],karate:['barrage','Kiai final','#e63946',{hand:'PK'}],
  wushu:['beam','Dragon céleste','#2ec4b6'],bokh:['grabcine','Vol de l’aigle','#8ecae6',{hits:3}],kalari:['barrage','Serpent d’or','#3dd9a0',{hand:'K'}],
  kushti:['grabcine','Courroux de Hanuman','#ff9f1c',{hits:4,dmg:9}],muaythai:['barrage','Les huit armes','#f2c230',{hand:'K'}],savate:['barrage','Tempête de fouettés','#4361ee',{hand:'K'}],
  gouren:['grabcine','Triple lamm','#c9ada7',{hits:3}],sambo:['grabcine','Ours de Sibérie','#e63946',{hits:3}],khapsagay:['storm','Blizzard du pôle','#a8dadc'],
  glima:['storm','Marteau de Thor','#8ecae6'],yagli:['grabcine','Étreinte d’huile','#f2c230',{hits:3}],capoeira:['barrage','Roda infernale','#ffd166',{hand:'K'}],
  huka:['slam','Grand jaguar','#ffa62b'],boxe:['barrage','Combo du champion','#ff4d4d',{hand:'P',hits:9}],lua:['grabcine','Brise-os des koa','#00b4d8',{hits:3}],
  inuit:['slam','Avalanche','#a8dadc'],lucha:['slam','Plancha finale','#ff006e'],kalinda:['barrage','Tambour de guerre','#e63946',{hand:'P'}],
  tinku:['slam','Rencontre sacrée','#e07a1f'],garrote:['barrage','Danse du garrote','#00b4d8',{hand:'PK'}],criolla:['storm','Pluie de boleadoras','#c9a227'],
  silat:['barrage','Danse du tigre','#e07a1f',{hand:'P'}],taekkyeon:['barrage','Pumbagi final','#1d4ed8',{hand:'K'}],
  pankration:['grabcine','Colère d’Héraclès','#f2c230',{hits:4}],canaria:['grabcine','Garabato final','#f4ecd8',{hits:3}],
  nguni:['barrage','Tempête d’iwisa','#c8442b',{hand:'P'}],
  alien:['beam','Nova psychique','#ff5ee1'],
  alien2:['barrage','Lames d’annihilation','#a855f7',{hand:'PK',hits:10}],
  alien3:['storm','Jugement cosmique','#f472b6',{n:9}]
};
const GNAME={evala:'Ruse du chien',adossa:'Renversement calme',laamb:'Projection mbër',njom:'Chute d’honneur',dambe:'Croche-pied à la chaîne',gidigbo:'Choc du tonnerre',
  donga:'Balayage du bâton',sumo:'Yorikiri',karate:'Projection du kata',wushu:'Chute du tigre',bokh:'Mekh (levée)',kalari:'Clé du serpent',kushti:'Prise de Hanuman',
  muaythai:'Clinch du genou',savate:'Balayage-prise',gouren:'Lamm !',sambo:'Soulevé-jeté',khapsagay:'Chute du nord',glima:'Bragð',yagli:'Prise huilée',capoeira:'Rasteira',
  huka:'Renversement du jaguar',boxe:'Clinch et crochet',lua:'Hakihaki',inuit:'Traîneau renversé',lucha:'Suplex mexicain',kalinda:'Croc de bâton',tinku:'Renversement des Andes',
  garrote:'Désarmement',criolla:'Bola-jet',silat:'Clé du serpent',taekkyeon:'Balayage rythmé',pankration:'Clé olympique',canaria:'Garabato',nguni:'Croche du bâton',alien:'Étreinte psychique',alien2:'Vortex de lames',alien3:'Attraction gravitationnelle'};
/* enchaînement supplémentaire par posture (P/K = poing/pied hauts, L/S = poing/pied bas, U = poing arrière, R = pied arrière) */
const STANCE_COMBO={low:['PLU','Remontée'],sumo:['LPU','Remontée'],upright:['PKR','Tourbillon'],bounce:['LPU','Remontée'],ginga:['KSR','Tourbillon'],stick:['LKU','Remontée'],
  wide:['PLR','Tourbillon'],open:['LPR','Tourbillon'],sway:['KSU','Remontée'],guard:['PKU','Remontée']};
function finisher(last,col){
  switch(last){
    case 'K':return {su:.12,ac:.12,re:.34,dmg:14,reach:68,stun:.4,knock:300,hy:[.2,.98],pose:'whirl',col,up:340};
    case 'P':return {su:.1,ac:.12,re:.34,dmg:13,reach:54,stun:.4,knock:300,hy:[.2,.98],pose:'cross',col,up:380};
    case 'L':return {su:.1,ac:.12,re:.34,dmg:12,reach:52,stun:.4,knock:260,hy:[.02,.55],pose:'serpent',col,up:300,low:true};
    case 'S':return {su:.14,ac:.12,re:.36,dmg:13,reach:70,stun:.4,knock:320,hy:[0,.38],pose:'sweep',col,up:340,low:true};
    case 'U':return {su:.12,ac:.12,re:.36,dmg:15,reach:46,stun:.4,knock:200,hy:[.25,1],pose:'elbow',col,up:540};
    default:return {su:.16,ac:.14,re:.36,dmg:15,reach:74,stun:.4,knock:420,hy:[.2,.98],pose:'axe',col,up:360};
  }
}
/* Course : chaque peuple ne court pas de la même façon (vitesse, allonge de prise, durée de la prise, armure pendant la course) */
const RUN_BASE={
  low:{kind:'stomp',mul:1.6,reach:10,hold:1.7},sumo:{kind:'charge',mul:1.4,reach:12,armor:.55,hold:1.8},upright:{kind:'dash',mul:2.0,reach:2,hold:1.4},
  bounce:{kind:'bob',mul:1.8,reach:6,hold:1.5},ginga:{kind:'glide',mul:1.9,reach:12,hold:1.5},sway:{kind:'glide',mul:1.85,reach:10,hold:1.5},
  stick:{kind:'lunge',mul:1.75,reach:16,hold:1.5},wide:{kind:'charge',mul:1.5,reach:8,armor:.7,hold:1.7},open:{kind:'dash',mul:1.9,reach:6,hold:1.5},
  guard:{kind:'sprint',mul:1.75,reach:6,hold:1.5}};
const RUN_X={
  lucha:{kind:'leap',mul:1.95,reach:14},huka:{kind:'pounce',mul:2.05,reach:12,hold:1.6},tinku:{kind:'charge',mul:1.55,reach:8,armor:.6,hold:1.7},
  wushu:{kind:'dash',mul:2.15,reach:0,hold:1.4},kushti:{kind:'stomp',mul:1.55,reach:12,hold:1.9},yagli:{kind:'stomp',mul:1.5,reach:12,hold:1.9},
  capoeira:{kind:'glide',mul:2.0,reach:14},kalari:{kind:'crawl',mul:2.1,reach:10},inuit:{kind:'bob',mul:1.85,reach:8},alien:{kind:'glide',mul:1.9,reach:12}};
const RUN_TXT={sprint:'course classique',stomp:'course lourde de lutteur (prise plus longue)',charge:'charge blindée (subit moins de dégâts en courant)',dash:'course éclair',
  bob:'course rebondissante',glide:'course glissée (esquive les coups bas)',lunge:'course en fente (grande allonge)',leap:'course bondissante',pounce:'course de fauve (esquive les coups bas)',crawl:'course rampante (esquive les coups bas)'};
function finalizeDisc(){
  for(const id in DISC){
    const d=DISC[id],x=EXTRA[id]||{},col=d.sp.col;
    d.stance=x.stance||'guard';d.win=x.win||'arms';d.voice=x.voice||{};
    d.run=Object.assign({},RUN_BASE[d.stance]||RUN_BASE.guard,RUN_X[id]||{});
    const pd=d.punch,kd=d.kick;
    d.lpunch={su:.07,ac:.08,re:.15,dmg:Math.max(1,Math.round(pd.dmg*.85)),reach:pd.reach,stun:pd.stun,knock:pd.knock,hy:[.05,.5],pose:'serpent'};
    d.upper={su:.12,ac:.1,re:.3,dmg:Math.round(pd.dmg*1.5)+2,reach:pd.reach+2,stun:.4,knock:180,hy:[.3,1],pose:'elbow',up:430};
    d.bkick={su:.16,ac:.12,re:.32,dmg:Math.round(kd.dmg*1.2)+1,reach:kd.reach+8,stun:.42,knock:380,hy:[.2,.98],pose:'whirl'};
    d.gsp={su:.4,ac:.1,re:.5,dmg:14,reach:70,hy:[0,1],knock:300,stun:.4,pose:'grab',throw:x.throw||'slam',col,name:GNAME[id]||'Projection',fromClinch:true};
    const GMK=(name,thr,dmg,su)=>({su,ac:.1,re:.45,dmg,reach:70,hy:[0,1],knock:280,stun:.4,pose:'grab',throw:thr,col,name,fromClinch:true});
    d.gm={pn:GMK('Écrasement','slam',12,.32),pf:GMK('Projection avant','toss',10,.28),pb:GMK('Projection arrière','suplex',13,.34),
          kn:GMK('Genoux','knee',9,.22),kf:GMK('Croche-pied','trip',9,.24),kb:GMK('Levée-lancer','lift',12,.36)};
    const u=ULT[id]||['barrage','Coup ultime','#ffffff'];
    d.ult=Object.assign({type:u[0],name:u[1],col:u[2]},u[3]||{});
    d.brk={su:.28,ac:.1,re:.45,dmg:10,reach:54,hy:[.15,.98],knock:220,stun:.4,pose:'double',breaks:true,col:'#ffd166'};
    const list=(x.combos||[['PPK','Enchaînement'],['KKP','Enchaînement final']]).slice();
    const sc=STANCE_COMBO[d.stance]||STANCE_COMBO.guard;list.push([sc[0],sc[1]+' '+d.people.split(' ')[0].toLowerCase()]);
    d.combos=list.map(([seq,name])=>({seq,name,p:finisher(seq[seq.length-1],col),secret:false}));
    // 3 coups secrets (cachés tant que SHOW_SECRETS n’est pas activé)
    const secs=SECRETS[id]||[];
    d.secrets=secs.map(([seq,name,pose,scol])=>({seq,name,p:secretFinisher(pose,scol||col),secret:true}));
    d.secrets.forEach(s=>d.combos.push(s)); // actifs en combat même si non affichés
  }
}
finalizeDisc();

