'use strict';
const ARCH={
  vif:{n:'Vif',t:'rapide et nerveux, moins solide',hp:.97,spd:1.12,dmg:.96,st:[0,1,-1,0],ai:{aggr:.1}},
  colosse:{n:'Colosse',t:'lourd, très solide et puissant, plus lent',hp:1.08,spd:.93,dmg:1.06,kres:.85,st:[1,-1,1,0],ai:{}},
  technicien:{n:'Technicien',t:'précis : son coup spécial revient plus vite',cd:.8,reach:4,st:[0,0,0,1],ai:{sp:.15}},
  feroce:{n:'Féroce',t:'frappe fort mais se protège moins bien',dmg:1.12,hp:.96,block:1.3,st:[1,0,0,0],ai:{aggr:.15}},
  zen:{n:'Zen',t:'calme, sa garde est excellente',hp:1.05,spd:.97,block:.7,st:[0,0,1,0],ai:{defend:.15}},
  ruse:{n:'Rusé',t:'saute haut, esquive et surprend',jump:1.1,spd:1.05,cd:.9,st:[0,1,0,0],ai:{defend:.05,sp:.1}},
  endurant:{n:'Endurant',t:'encaisse beaucoup, frappe un peu moins',hp:1.15,spd:.95,dmg:.94,st:[0,0,1,0],ai:{}},
  acrobate:{n:'Acrobate',t:'bondit partout, un peu fragile',jump:1.2,spd:1.06,hp:.97,st:[0,1,-1,0],ai:{aggr:.05}}
};

/* ---------- Construction d'un champion à partir d'une tradition ---------- */
const FEM_HAIR=['pony','braids','bun','long'];
function buildFighter(id,did,o){
  const d0=DISC[did],cid=o.country||d0.c,ct=COUNTRIES[cid]||{name:'Armada Xylon',flag:'👽',stage:'alien'},A=ARCH[o.arch]||{},idx=o.idx||0;
  const d=Object.assign({},d0);
  d.punch=Object.assign({},d0.punch);d.kick=Object.assign({},d0.kick);d.sweep=Object.assign({},d0.sweep);
  d.lpunch=Object.assign({},d0.lpunch);d.upper=Object.assign({},d0.upper);d.bkick=Object.assign({},d0.bkick);d.gsp=Object.assign({},d0.gsp);d.gm={};for(const k in d0.gm)d.gm[k]=Object.assign({},d0.gm[k]);d.ult=Object.assign({},d0.ult);
  d.brk=Object.assign({},d0.brk);d.run=Object.assign({},d0.run);d.sp=Object.assign({},o.sp||d0.sp);d.ultMul=1;
  d.stars=d0.stars.map((v,i)=>clamp(v+((A.st&&A.st[i])||0),1,5));
  if(A.hp)d.hp=Math.round(d.hp*A.hp);
  if(A.spd)d.spd=Math.round(d.spd*A.spd);
  if(A.dmg){d.ultMul=A.dmg;[d.punch,d.kick,d.lpunch,d.upper,d.bkick,d.gsp].concat(Object.values(d.gm)).forEach(p=>{p.dmg=Math.max(1,Math.round(p.dmg*A.dmg));});d.sp.dmg=Math.round(d.sp.dmg*A.dmg);if(d.sp.last)d.sp.last=Math.round(d.sp.last*A.dmg);}
  if(A.kres)d.kres=d.kres*A.kres;
  if(A.block)d.blockMul=d.blockMul*A.block;
  if(A.jump)d.jump=d.jump*A.jump;
  if(A.cd)d.sp.cd=+(d.sp.cd*A.cd).toFixed(1);
  if(A.reach){d.punch.reach+=A.reach;d.kick.reach+=A.reach;d.lpunch.reach+=A.reach;d.bkick.reach+=A.reach;}
  d.aiMod=A.ai||{};
  // apparence : varie selon le sexe et le numéro du champion
  const L=Object.assign({},d0.look);
  if(o.g==='f'){L.f=true;L.hs=FEM_HAIR[(FEM_HAIR.indexOf(d0.look.hsF||'pony')+idx)%4];if(L.hatF)L.hat=L.hatF;}
  else if(d0.look.hs==='short'&&idx===1)L.hs='afro';
  else if(d0.look.hs==='short'&&idx===2)L.hs='bald';
  if(idx===1){L.skin=shade(L.skin,0,.04);if(L.accent)L.accent=shade(L.accent,30,0);if(L.belt===d0.look.accent)L.belt=L.accent;}
  if(idx===2){L.skin=shade(L.skin,0,-.05);if(L.accent)L.accent=shade(L.accent,-30,0);if(L.belt===d0.look.accent)L.belt=L.accent;}
  return Object.assign(d,{id,did,name:o.name,g:o.g,arch:o.arch,archName:A.n||'',archText:A.t||'',story:o.story,look:L,flag:ct.flag,country:ct.name,cid,
    stage:o.stage||d0.stage||ct.stage});
}
const CHAMPS={
 evala:[['Kpatcha','m','colosse','Fils de forgeron de Pya, il s’est entraîné trois mois en retraite. Il veut porter l’honneur des Lao-Haut.'],['Essowè','f','vif','Elle a grandi en regardant ses frères lutter à l’Evala. Cette année, elle entre dans l’arène et défie la tradition.'],['Pyabalo','m','ruse','Berger des montagnes, il lutte comme il traque : en silence, puis d’un seul bond.']],
 adossa:[['Fousséni','m','endurant','Discret et infatigable, il a appris à contrôler son souffle à Sokodé. Rien ne le fait céder.'],['Aïssatou','f','zen','Gardienne des chants d’Adossa, elle transforme chaque coup reçu en énergie. Elle ne recule jamais.'],['Bassirou','m','technicien','Enseignant le jour, champion la nuit : il croit que la patience est la première des forces.']],
 laamb:[['Modou','m','feroce','Ancien pêcheur de Dakar, il entre dans l’arène au son des tambours et des bakk, les gris-gris aux bras.'],['Awa','f','acrobate','Championne des plages de Yoff, elle s’entraîne dans les vagues. Son bakk fait trembler les tribunes.'],['Cheikh','m','technicien','Il compose ses propres bakk avant chaque combat et chante plus fort que le tambour.']],
 njom:[['Boukar','m','zen','Héritier d’une lignée de lutteurs du Sine, il combat pour le jom : l’honneur avant la victoire.'],['Codou','f','technicien','Chanteuse de kim njom et lutteuse, elle sait qu’un vrai combat commence par le respect de l’adversaire.'],['Mbaye','m','colosse','Ancien pêcheur du Saloum, ses bras ont tiré des filets de mille kilos.']],
 dambe:[['Sani','m','vif','Boucher de Kano, il frappe de la « lance » depuis l’enfance. Les amulettes de sa mère ne le quittent jamais.'],['Hadiza','f','feroce','Elle défie les habitudes du ring de dambe : rapide, précise, le poing fort toujours prêt.'],['Abubakar','m','endurant','Vieux champion de Zaria revenu pour un dernier tour de ring.']],
 gidigbo:[['Femi','m','acrobate','Lutteur d’Ibadan, il invoque Shango avant chaque combat : « Que le tonnerre me guide ! »'],['Folake','f','technicien','Fille d’un tambourinaire d’Oyo, elle mêle danse et combat et porte le rouge et le blanc de Shango.'],['Tunde','m','colosse','Forgeron d’Oshogbo : quand il frappe, on entend le marteau de Shango.']],
 donga:[['Tulu','m','feroce','Jeune guerrier surma, il a gagné ses bâtons avant de savoir écrire son nom.'],['Nakuma','f','vif','Peinte à l’argile blanche, elle danse autour de l’adversaire avant de frapper.'],['Lokoro','m','zen','Ancien du village : il n’a jamais frappé le premier.']],
 libanda:[['Bofenda','m','colosse','Pêcheur du fleuve Congo à Mbandaka, il lutte depuis l’enfance sur le sable du Pont Kasa-Vubu.'],['Bolingo','f','vif','Fille de tambourinaire, elle entre dans le cercle au rythme du tam-tam et ne recule jamais.'],['Ekofo','m','technicien','Ancien champion du dimanche à Mbandaka, il connaît chaque prise du libanda transmise par son grand-père.']],
 schwingen:[['Ueli','m','colosse','Berger de l’Emmental, il n’a jamais perdu une fête de lutte de son village.'],['Anja','f','technicien','Championne de sa vallée, elle maîtrise chaque prise de culotte.'],['Res','m','zen','Ancien roi de la lutte, il apprend la patience aux jeunes sur la sciure.']],
 jogopau:[['Tiago','m','feroce','Berger du Minho, il a appris le bâton long avec son grand-père.'],['Inês','f','vif','Pratiquante de jogo do pau à Braga, son moulinet est plus rapide que l’œil.'],['Álvaro','m','technicien','Mestre du nord du pays, il ne lève jamais son bâton sans raison.']],
 tahtib:[['Mahmoud','m','technicien','Maître du tahtib à Louxor, il a appris le bâton à dix ans dans son village.'],['Nour','f','vif','Elle brave la tradition et tourne son bâton mieux que ses frères.'],['Sayed','m','zen','Sheikh du cercle de Qena : il ne frappe jamais avant de saluer.']],
 nuba:[['Kuku','m','colosse','Lutteur des monts Nuba, il est venu à Khartoum avec sa famille et le drapeau de son clan.'],['Amna','f','feroce','Fille de lutteur, elle s’entraîne avec les garçons depuis l’âge de sept ans.'],['Tia','m','vif','Surnommé l’Éventail, il fait tournoyer ses adversaires avant de les plaquer.']],
 vovinam:[['Minh','m','vif','Jeune champion de Hô Chi Minh-Ville, ses ciseaux de jambes sont légendaires.'],['Lan','f','technicien','Ceinture bleue de Hanoï, elle enchaîne coups de pied et projections.'],['Hùng','m','zen','Maître de l’école de Hué, il enseigne le Việt Võ Đạo depuis quarante ans.']],
 pahlevani:[['Rostam','m','colosse','Pahlevan de Téhéran, il porte le nom du héros du Shahnameh.'],['Shirin','f','technicien','Gardienne de la tradition, elle s’entraîne à la zurkhaneh malgré les regards.'],['Davood','m','zen','Morshed de la zurkhaneh, il conduit les rituels au son du zarb.']],
 angampora:[['Ravindu','m','feroce','Élève d’un maître de Kegalle, il connaît chaque point de pression.'],['Sanduni','f','vif','Elle apprend l’angam depuis l’enfance dans la maduwa de son village.'],['Mahasen','m','zen','Vieux maître du courant Korathota, gardien d’un savoir presque perdu.']],
 chidaoba:[['Giorgi','m','colosse','Lutteur de Tbilissi, il porte la chokha comme ses ancêtres chevaliers.'],['Nino','f','technicien','Championne de sa région, elle fait mordre la poussière aux plus grands.'],['Levan','m','zen','Ancien champion, il enseigne l’honneur du krug aux plus jeunes.']],
 tranta:[['Ion','m','colosse','Lutteur d’un village de Moldavie, il rêve de gagner le bélier de la fête.'],['Maria','f','vif','Elle bat tous les garçons de l’école depuis ses dix ans.'],['Vasile','m','technicien','Ancien champion du village, il connaît chaque croc-en-jambe.']],
 hopak:[['Taras','m','feroce','Descendant d’une famille cosaque, il saute plus haut que son ombre.'],['Oksana','f','vif','Danseuse et combattante, elle fait de chaque hopak un duel.'],['Bohdan','m','zen','Maître d’escrime au sabre, il transmet l’art cosaque de père en fils.']],
 tiremachet:[['Alfred','m','technicien','Fermier du Sud, il enseigne la machette de bois près de Jacmel.'],['Marie-Claire','f','vif','Elle apprend le Tire Machèt en secret dans son village d’Artibonite.'],['Toussaint','m','colosse','Il porte le nom du héros de 1791 et ne recule jamais.']],
 sticklicking:[['Sammy','m','technicien','Passionné du bâton de son île, il lutte pour faire revivre le seitu.'],['Rihanna-Joy','f','vif','Elle a découvert le stick licking au Crop Over de Bridgetown.'],['Elvis','m','zen','Vieux maître de la méthode Johnson, gardien du savoir oral.']],
 danmye:[['Ti Émile','m','zen','Maître du bèlè et du danmyé à Sainte-Marie, où la tradition se transmet.'],['Marlène','f','vif','Majò du lawonn, elle danse le combat au son du tambour.'],['Ruddy','m','feroce','Lutteur de rue, il a appris le ladja de son grand-père.']],
 mayole:[['Gaby','m','technicien','Maître de bâton de Pointe-à-Pitre, il combat au rythme du ka.'],['Solange','f','vif','Elle joue du bâton comme d’un instrument, sans jamais perdre le tempo.'],['Max','m','colosse','Descendant d’une lignée de mayolè de Basse-Terre.']],
 takanakuy:[['Fernando','m','feroce','Chumbivilcano masqué, il défie enfin son voisin le jour de Noël.'],['Rosa','f','vif','Elle brave la tradition et monte dans le cercle en robe brodée.'],['Ricardo','m','colosse','Combattant de Santo Tomás, il a tout réglé à mains nues.']],
 palin:[['Lautaro','m','feroce','Joueur de palín de Temuco, il porte le nom d’un grand chef mapuche.'],['Millaray','f','vif','Fleur d’or en mapudungun, elle mène l’équipe des femmes du palín.'],['Ñancu','m','zen','Ancien de la communauté, il transmet la crosse et les rituels.']],
 moraingy:[['Rado','m','feroce','Pêcheur de la côte sakalava, il monte sur le cercle dès que les tambours résonnent.'],['Hanta','f','vif','Fagnorovavy respectée à Mahajanga, elle enchaîne coups de poing et coups de pied avec grâce.'],['Zo','m','technicien','Ancien du village d’Analalava, il forme les jeunes fagnorolahy chaque dimanche.']],
 engolo:[['Kiluanji','m','colosse','Berger du fleuve Cunene, il s’entraîne renversé sur les mains face au bétail.'],['Njinga','f','vif','Elle porte le nom d’une reine guerrière et danse-combat sans jamais poser les deux pieds au sol.'],['Mbumba','m','zen','Vieux gardien du rite, il n’attaque qu’après avoir imité trois fois la ruade du zèbre.']],
 arnis:[['Diego','m','feroce','Pêcheur de Mactan, il manie le bâton de rotin comme ses ancêtres face aux envahisseurs.'],['Luningning','f','technicien','Championne d’eskrima à Cebu, son nom veut dire « éclat de lumière ».'],['Bagani','m','colosse','« Guerrier » en visayan : il ne quitte jamais son bâton, même pour dormir.']],
 grima:[['Camilo','m','colosse','Coupeur de canne à Puerto Tejada, la machette ne quitte jamais sa ceinture.'],['Yolanda','f','vif','Maîtresse de grima du Cauca, elle manie machette et bordón comme une seule arme.'],['Duván','m','technicien','Il apprend la grima de son grand-père, dernier maître du quartier.']],
 mani:[['Yosvani','m','feroce','Maniseros de Matanzas, il entre dans le cercle au premier appel du tambour.'],['Yailín','f','vif','Danseuse-combattante de La Habana, personne ne prévoit son prochain pas.'],['Reinier','m','zen','Ancien du batey, il enseigne le maní aux enfants du quartier chaque dimanche.']],
 sumo:[['Daichi','m','colosse','Rikishi de Ryogoku, il purifie le dohyo de sel avant chaque combat. Rien ne le déplace.'],['Mio','f','zen','Championne de sumo amateur, elle a fait tomber des géants. Son calme est plus lourd que leur poids.'],['Ryota','m','technicien','Ancien judoka devenu rikishi, il gagne par la ruse autant que par le poids.']],
 karate:[['Kenji','m','technicien','Élève d’un vieux maître de Naha, il répète le même kata depuis dix ans. Sa précision est légendaire.'],['Mai','f','vif','Née à Okinawa, elle a hérité du dojo de sa grand-mère. Son kiai résonne jusqu’à la mer.'],['Seiryu','m','zen','Gardien d’un dojo de Shuri, il ne bouge qu’au dernier moment.']],
 wushu:[['Chen','m','acrobate','Élevé dans un monastère de Songshan, il maîtrise les cinq animaux : tigre, grue, léopard, serpent et dragon.'],['Lian','f','vif','Championne d’acrobatie, elle enchaîne les sauts sans jamais toucher la poussière.'],['Wei','m','technicien','Ancien moine, il dit que le vrai combat est intérieur.']],
 bokh:[['Bold','m','colosse','Titan du Naadam, il ouvre chaque combat par la danse de l’aigle.'],['Sarnai','f','technicien','Héritière de la légende de la lutteuse qui gagna un Naadam déguisée : elle prouve que la force n’a pas de genre.'],['Batu','m','endurant','Éleveur des steppes, il soulève un poulain pour s’échauffer.']],
 kalari:[['Othenan','m','technicien','Inspiré des héros des ballades du Kerala, il s’entraîne au kalari dès l’aube.'],['Archa','f','acrobate','Inspirée des guerrières des ballades du Kerala, elle danse entre les postures du serpent et du lion.'],['Kunjan','m','ruse','Maître de kalari du Malabar : chaque geste imite un animal, chaque animal cache un secret.']],
 kushti:[['Balwant','m','colosse','Il vit dans un akhara, dort sur la terre battue et prie Hanuman avant l’aube.'],['Harpreet','f','endurant','Fille d’un vieux pehlwan, elle s’est entraînée dans la terre de l’akhara familial, malgré les regards.'],['Jaggi','m','feroce','Fils de laitier, il s’entraîne en tirant des charrues dans la boue.']],
 muaythai:[['Somchai','m','feroce','Champion de stade à Bangkok, il salue ses maîtres avant chaque round puis n’a plus aucune pitié.'],['Ploy','f','vif','Elle a grandi dans une salle de province et frappe des coudes comme d’autres murmurent un secret.'],['Anan','m','technicien','Il compte chaque geste : ses genoux tombent toujours au bon moment.']],
 savate:[['François','m','technicien','Marin marseillais devenu tireur de savate, ses pieds sont plus rapides que ses poings.'],['Margaux','f','vif','Élégante et redoutable, elle vient des salles de boxe et d’escrime de Paris.'],['Étienne','m','ruse','Boxeur des quais : il n’a jamais reculé, seulement contourné.']],
 gouren:[['Yann','m','colosse','Lutteur du Finistère, il rêve de rapporter le maout, le bélier des champions.'],['Enora','f','zen','Elle prête serment en breton avant chaque combat et n’a jamais perdu sur la sciure.'],['Gwenaël','m','endurant','Sonneur de biniou et lutteur, il entre sur la palenn en musique.']],
 sambo:[['Dmitri','m','endurant','Ancien militaire moscovite, il a la prise d’un ours et le calme d’un joueur d’échecs.'],['Katia','f','technicien','Championne de Saint-Pétersbourg, elle retourne le poids de l’adversaire contre lui.'],['Ivan','m','feroce','Venu de Sibérie, il n’a retenu qu’une règle : ne jamais lâcher.']],
 khapsagay:[['Nyurgun','m','vif','Nommé d’après le héros des épopées olonkho, il vient du pays du grand froid.'],['Sardaana','f','zen','Elle a lutté à l’Ysyakh, la fête du solstice d’été, sous le soleil de minuit.'],['Aisen','m','colosse','Éleveur de chevaux yakoutes, il lutte dans le froid comme d’autres marchent.']],
 glima:[['Bjarni','m','colosse','Marin de Reykjavik, ceinture serrée, il sourit avant la chute.'],['Sigrún','f','technicien','Championne des fêtes d’été, elle lit l’équilibre de l’adversaire comme un poème.'],['Gunnar','m','endurant','Éleveur de moutons, il a lutté contre le vent avant de lutter contre les hommes.']],
 yagli:[['Mehmet','m','colosse','Pehlivan d’Edirne, il rêve du titre de Baş Pehlivan et de la ceinture d’or.'],['Elif','f','technicien','Elle s’entraîne à l’huile d’olive depuis l’enfance et glisse entre les prises.'],['Emre','m','feroce','Fils de berger, il a de l’huile plein les mains et de la colère plein le cœur.']],
 capoeira:[['Thiago','m','acrobate','Roda après roda, il a appris à danser avec le danger. Son berimbau ne le quitte jamais.'],['Camila','f','technicien','Maîtresse d’une roda de Salvador, elle esquive comme le vent et frappe comme la vague.'],['Rafael','m','ruse','Mestre d’un quartier de Bahia, il gagne d’abord par le sourire.']],
 huka:[['Kuat','m','vif','Nommé d’après le Soleil des mythes du Xingu, il lutte au Kuarup en imitant le jaguar.'],['Iaê','f','ruse','Nommée d’après la Lune, elle lutte au Kuarup : au Xingu, les femmes luttent aussi.'],['Aruã','m','colosse','Chef de village, il porte le grognement du jaguar dans la poitrine.']],
 tinku:[['Yupanqui','m','endurant','Descendu des hauts plateaux, il combat en offrande à la terre.'],['Killa','f','zen','Son nom veut dire « lune » en quechua : elle attend, puis déferle.'],['Amaru','m','feroce','Son nom veut dire « serpent » : il attaque sans prévenir.']],
 boxe:[['James','m','feroce','Gamin de Brooklyn, il a gagné ses premiers combats dans une salle de quartier.'],['Jasmine','f','vif','Championne des Golden Gloves de Chicago : jab de fer, jeu de jambes de danseuse.'],['Marcus','m','technicien','Gamin de Detroit, il a appris la boxe dans un sous-sol d’église.']],
 lua:[['Kekoa','m','endurant','Son prénom signifie « guerrier ». Il s’entraîne en surfant et en attrapant des lances.'],['Leilani','f','technicien','Élève d’une kumu lua, elle a appris que le hula et le lua partagent le même rythme.'],['Kai','m','acrobate','Surfeur de Maui, il dit que la vague est son premier maître de lua.']],
 inuit:[['Tuktu','m','acrobate','Chasseur de l’Arctique, il saute plus haut que la glace ne craque.'],['Ivalu','f','zen','Couturière et championne : chaque geste est précis comme un point de couture.'],['Siku','m','colosse','Son nom veut dire « glace » : il ne plie pas.']],
 lucha:[['Diego','m','feroce','Enfant de Guadalajara, né dans l’arène : sa mère vendait des masques.'],['Lupita','f','vif','Masquée et légère, elle vole de corde en corde.'],['Alejandro','m','acrobate','Il n’a jamais retiré son masque, même pour dormir.']],
 kalinda:[['Marlon','m','vif','Chef de bande de Port-of-Spain, il ouvre le combat par un chant.'],['Keisha','f','technicien','Elle mène le rythme au tambour, puis au bâton.'],['Devon','m','colosse','Il taille ses bâtons dans le bois des collines.']],
 garrote:[['Simón','m','technicien','Maître d’un village de Lara, il compte les pas comme un musicien.'],['Yaritza','f','acrobate','Elle danse le garrote depuis l’enfance, les yeux fermés.'],['Ramón','m','ruse','Il fait semblant de perdre le rythme, puis frappe.']],
 criolla:[['Facundo','m','feroce','Gaucho des pampas, il tranche l’air comme il tranche le vent.'],['Milagros','f','technicien','Elle a appris l’escrime au couteau de sa grand-mère estanciera.'],['Ignacio','m','ruse','Le lasso dans une main, la ruse dans l’autre.']],
 silat:[['Rahim','m','vif','Maître de silat de Melaka, il danse comme le tigre avant de frapper.'],['Siti','f','technicien','Elle a appris le silat de sa grand-mère dans les rizières.'],['Azman','m','ruse','Il feint la retraite, puis frappe comme le serpent.']],
 taekkyeon:[['Min-ho','m','acrobate','Pratiquant de Séoul, il transforme chaque pas en coup de pied.'],['Hye-jin','f','vif','Championne de taekkyeon, elle joue autant qu’elle combat.'],['Ji-hoon','m','technicien','Il a étudié les anciennes formes avant de monter sur le dojang.']],
 pankration:[['Leonidas','m','feroce','Nommé d’après le roi de Sparte, il ne recule jamais.'],['Helena','f','colosse','Elle s’entraîne dans les ruines d’Olympie.'],['Nikos','m','technicien','Il connaît chaque prise du pankration antique.']],
 canaria:[['Ayoze','m','endurant','Lutteur de Tenerife, pieds nus sur le sable volcanique.'],['Nayra','f','zen','Elle attend le bon moment, puis fait basculer l’adversaire.'],['Benito','m','colosse','Sa prise de poignet est légendaire dans les îles.']],
 nguni:[['Thabo','m','feroce','Jeune zoulou formé au bâton dès l’enfance.'],['Nomsa','f','vif','Elle chante pendant le combat, comme les ancêtres.'],['Sipho','m','colosse','Son iwisa a abattu plus d’un rival dans le kraal.']]
};
const FIGHTERS={};
for(const did in CHAMPS)CHAMPS[did].forEach((c,i)=>{FIGHTERS[did+'_'+i]=buildFighter(did+'_'+i,did,{name:c[0],g:c[1],arch:c[2],story:c[3],idx:i});});
FIGHTERS.alien=buildFighter('alien','alien',{name:'Zorg’Thak',g:'m',story:'Guerrier-insecte de l’armada. Casque à antennes, griffes de mante.',stage:'fosse'});
FIGHTERS.alien.boss=true;
FIGHTERS.alien2=buildFighter('alien2','alien2',{name:'Vex’Rahl',g:'m',story:'Général aux membres allongés et tête d’épines. Vitesse mortelle.',stage:'necropole'});
FIGHTERS.alien2.boss=true;
FIGHTERS.alien3=buildFighter('alien3','alien3',{name:'Kael’Zhul l’Ultima',g:'m',story:'Dragon-démon cornu. L’Empereur. Le fléau final de la Terre.',stage:'abattoir'});
FIGHTERS.alien3.boss=true;
const NAMES_STAT=['Force','Vitesse','Vie','Allonge'];
function champsOfCountry(cid){const r=[];Object.keys(DISC).filter(k=>DISC[k].c===cid).forEach(k=>{for(let i=0;i<3;i++)r.push(k+'_'+i);});return r;}
function discsOfCountry(cid){return Object.keys(DISC).filter(k=>DISC[k].c===cid);}
