'use strict';
/* --- Fenêtre de démonstration : voir un champion appliquer ses techniques --- */
const ULT_TXT={barrage:'rafale de coups filmée',slam:'saut écrasant',grabcine:'prise filmée avec projections',storm:'foudres qui s’abattent',beam:'rayon d’énergie'};
function demoInfo(pid,html){const f=FIGHTERS[pid];$('#dmName').textContent=f.name+' '+SEX(f.g);$('#dmInfo').innerHTML=html;}
function openDemo(pid,back){
  G.demoBack=back;G.demoPid=pid;
  startMatch(pid,pid==='sumo_0'?'boxe_0':'sumo_0',0,()=>{},{train:true,demo:true});
  M.dummy='idle';demoInfo(pid,'Choisis une technique à voir.');
}
function endDemo(){const back=G.demoBack;M=null;paused=false;document.body.classList.remove('fight','train','demo','held','two');resetInputs();stopAllSound();if(back)back();else toTitle();}
function demoReset(far){
  const p=M.p,e=M.e;M.timers=[];M.proj=[];M.fx=[];M.rings=[];M.ult=null;
  p.st='free';p.atk=null;p.hp=p.hpMax;p.hover=0;p.vx=0;p.y=GROUND;p.x=250;p.f=1;p.spCd=0;p.grabCd=0;
  e.st='free';e.atk=null;e.hp=e.hpMax;e.hover=0;e.vx=0;e.y=GROUND;e.x=far?520:320;e.f=-1;e.canEsc=false;e.inv=0;
}
function demoDo(kind,i){
  const pid=G.demoPid,f=FIGHTERS[pid];if(!M||!M.demo)return;
  const p=M.p,e=M.e;
  if(kind==='sp'){demoReset(['projectile','leap','charge','sky'].includes(f.sp.type));demoInfo(pid,'<b>★ '+f.sp.name+'</b><br>'+f.sp.desc+'<br>Recharge : '+f.sp.cd+' s.');startAtk(p,'special');}
  else if(kind==='gsp'){demoReset(false);demoInfo(pid,'<b>🖐 '+f.gsp.name+'</b><br>Après une prise : '+THROW_TXT[f.gsp.throw]+'. L’adversaire peut se dégager avant.');
    startClinch(p,e);e.canEsc=false;M.timers.push({t:.7,fn:()=>{if(M.p.st==='atk'&&M.p.atk&&M.p.atk.kind==='clinch')startAtk(M.p,'gsp');}});}
  else if(kind==='gm'){
    const keys=['pn','pf','pb','kn','kf','kb'],lab=['👊','▶+👊','◀+👊','🦶','▶+🦶','◀+🦶'],g=f.gm[keys[i]];
    demoReset(false);demoInfo(pid,'<b>🖐 '+g.name+'</b> ('+lab[i]+' après la prise)<br>Clique encore sur « Autres prises » pour voir la suivante.');
    startClinch(p,e);e.canEsc=false;M.timers.push({t:.5,fn:()=>{if(M.p.st==='atk'&&M.p.atk&&M.p.atk.kind==='clinch')startAtk(M.p,'gsp',null,null,g);}});
  }
  else if(kind==='ult'){demoReset(false);demoInfo(pid,'<b>⚡ '+f.ult.name+'</b><br>'+ULT_TXT[f.ult.type]+'. Environ 30 % de la vie de l’adversaire.');p.ult=100;startUlt(p,e);}
  else if(kind==='combo'){
    const c=f.combos[i];demoReset(false);
    const LT={P:'👊',K:'🦶',L:'⬇👊',S:'⬇🦶',U:'◀👊',R:'◀🦶'};
    demoInfo(pid,'<b>'+c.name+'</b><br>'+c.seq.split('').map(x=>LT[x]).join(' ')+'<br>Trois coups qui touchent, dans l’ordre.');
    p.cbuf='';p.chainOK=false;p.cbufT=0;
    const map={P:['punch',null],K:['kick',null],L:['punch','crouch'],S:['kick','crouch'],U:['punch','back'],R:['kick','back']};
    c.seq.split('').forEach((L,j)=>M.timers.push({t:.05+j*.5,fn:()=>{const P=M.p,E=M.e;P.st='free';P.atk=null;P.x=250;P.vx=0;E.st='free';E.atk=null;E.x=305;E.vx=0;E.hp=E.hpMax;
      if(j>0){P.chainOK=true;P.cbufT=.9;}startAtk(P,map[L][0],null,map[L][1]);}}));
  }
}
$('#dGm').onclick=()=>{G.gmI=((G.gmI||0)+1)%6;demoDo('gm',G.gmI);};
$('#dSp').onclick=()=>demoDo('sp');$('#dGsp').onclick=()=>demoDo('gsp');$('#dUlt').onclick=()=>demoDo('ult');
$('#dC0').onclick=()=>demoDo('combo',0);$('#dC1').onclick=()=>demoDo('combo',1);$('#dC2').onclick=()=>demoDo('combo',2);
$('#dClose').onclick=()=>endDemo();

/* --- Créateur de champion modulaire --- */
const SKINS=['#f5d9bf','#f1d3b6','#e0b58e','#c99568','#a86a3c','#8a5a3a','#6b3f26','#4a2a1c','#33190f','#73a857'];
const HAIRC=['#111111','#3a2a1a','#6a4a2a','#c9a45a','#8a8a8a','#f4ecd8','#d4432f','#1d4ed8','#2aa04a','#7e22ce'];
const EYEC=['#111111','#4a2a1c','#1d4ed8','#2aa04a','#d97706','#dc2626','#a855f7'];
const COLS=['#c0282d','#d4432f','#e07a1f','#f2c230','#2aa04a','#1f6f8b','#1d4ed8','#6a3fb5','#8a3d1c','#f4ecd8','#1a1a1a'];
const SHOEC=['#2b241d','#111111','#8a3d1c','#c98a2b','#f4ecd8','#1d4ed8','#c0282d'];

const HS_LIST=[
  ['short','Courts'],['bald','Rasés'],['fade','Dégradé'],['afro','Afro'],['knot','Chignon lutteur / Sumo'],
  ['pony','Queue de cheval'],['bun','Chignon haut'],['braids','Tresses'],['dreads','Dreadlocks'],
  ['mohawk','Crête'],['spiky','Pics'],['long','Longs']
];
const MUSCLE_LIST=[['slim','Fin / Sec'],['athletic','Athlétique'],['muscular','Musclé'],['ripped','Colosse sculpté']];
const BULK_LIST=[['0.85','Mince (0.85x)'],['1','Standard (1.0x)'],['1.22','Robuste (1.22x)'],['1.55','Massif / Sumo (1.55x)']];
const HEAD_LIST=[['oval','Ovale'],['square','Carrée (mâchoire forte)'],['round','Ronde'],['angular','Anguleuse']];
const EYE_LIST=[['normal','Déterminé'],['fierce','Féroce'],['calm','Calme'],['wide','Vif'],['glow','Lumineux']];
const FACIAL_LIST=[['none','Aucune'],['stubble','Barbe naissante'],['goatee','Bouc'],['beard','Barbe complète'],['mustache','Moustache']];
const PAINT_LIST=[['none','Aucune'],['stripes','Rayures rituelles'],['warpaint','Peinture de guerre'],['scar','Cicatrice']];
const TOP_STYLE_LIST=[['none','Torse nu'],['crop','Brassière / Bandeau'],['tunic','Tunique / T-shirt'],['gi','Kimono / Gi'],['armor','Plastron / Épaulière']];
const LEGS_LIST=[['short','Short de combat'],['full','Pantalon ajusté'],['wide','Pantalon ample'],['skirt','Pagne / Jupe'],['mawashi','Mawashi (Sumo)'],['kilt','Kilt']];
const SHOES_LIST=[['barefoot','Pieds nus'],['wraps','Bandages de combat'],['sandals','Sandales'],['boots','Bottes'],['sneakers','Baskets']];
const HAT_LIST=[['','Aucun'],['wrap','Foulard / Headwrap'],['conical','Chapeau conique'],['fez','Fez'],['turban','Turban'],['kufi','Kufi'],['fur','Bonnet fourrure'],['cap','Casquette']];
const WEAPON_LIST=[['','Mains nues'],['stick','Bâton / Bo'],['spear','Lance / Sagaie'],['blade','Sabre / Machette'],['tonfa','Tonfa'],['nunchaku','Nunchaku']];

let CR=null;

function applyBaseLookToCR(cr, did){
  const d=DISC[did]||DISC.evala, L=d.look;
  Object.assign(cr,{
    base:did, tech:did,
    skin:L.skin, hairColor:L.hair||'#111111',
    hs:L.hs==='alien'?'short':(L.hs||'short'),
    topStyle:L.top?'tunic':(cr.g==='f'?'crop':'none'),
    top:L.top||L.topF||null,
    legs:L.legs||'short',
    bottom:L.bottom||'#1f6f8b',
    belt:L.belt||null,
    shoes:'barefoot',
    feet:'#2b241d',
    hat:L.hat||'',
    hatc:L.hatc||L.accent||'#e9c46a',
    band:L.band||null,
    mask:L.mask||null,
    beads:L.beads||null,
    glove:L.glove||null,
    weapon:L.weapon||'',
    weaponCol:'#8a6238',
    bulk:String(d.bulk>=1.35?1.55:(d.bulk>=1.15?1.22:1))
  });
}

function defaultCR(cid){
  const did=discsOfCountry(cid)[0]||'evala';
  const cr={
    name:'', country:cid, base:did, g:'m', arch:'vif', tech:did,
    height:1, muscle:'athletic', bulk:'1', headType:'oval',
    eyeStyle:'normal', eyeColor:'#111111', facialHair:'none', facePaint:'none'
  };
  applyBaseLookToCR(cr, did);
  return cr;
}

function fillSelect(id,items,val){
  const s=$(id); if(!s) return;
  s.innerHTML='';
  items.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o);});
  s.value=val==null?'':val;
}

function swatches(id,list,key,none){
  const box=$(id); if(!box) return;
  box.innerHTML='';
  (none?[null].concat(list):list).forEach(v=>{
    const sp=document.createElement('span');
    if(v===null){sp.className='none';}else sp.style.background=v;
    if(CR[key]===v)sp.classList.add('on');
    sp.onclick=()=>{CR[key]=v;swatches(id,list,key,none);crPreview();};
    box.appendChild(sp);
  });
}

function crSync(){
  fillSelect('#crCountry',Object.keys(COUNTRIES).map(k=>[k,COUNTRIES[k].flag+' '+COUNTRIES[k].name]),CR.country);
  fillSelect('#crBase',Object.keys(DISC).filter(k=>DISC[k].c).map(k=>[k,DISC[k].people.split(' (')[0]+' — '+DISC[k].disc]),CR.base);
  fillSelect('#crTech',Object.keys(DISC).filter(k=>DISC[k].c).map(k=>[k,DISC[k].sp.name+' ('+DISC[k].people.split(' (')[0]+')']),CR.tech);
  fillSelect('#crArch',Object.keys(ARCH).map(k=>[k,ARCH[k].n+' : '+ARCH[k].t]),CR.arch);
  fillSelect('#crMuscle',MUSCLE_LIST,CR.muscle);
  fillSelect('#crBulk',BULK_LIST,String(CR.bulk));
  fillSelect('#crHead',HEAD_LIST,CR.headType);
  fillSelect('#crEyeStyle',EYE_LIST,CR.eyeStyle);
  fillSelect('#crFacial',FACIAL_LIST,CR.facialHair);
  fillSelect('#crPaint',PAINT_LIST,CR.facePaint);
  fillSelect('#crHs',HS_LIST,CR.hs);
  fillSelect('#crTopStyle',TOP_STYLE_LIST,CR.topStyle);
  fillSelect('#crLegs',LEGS_LIST,CR.legs);
  fillSelect('#crShoes',SHOES_LIST,CR.shoes);
  fillSelect('#crHat',HAT_LIST,CR.hat||'');
  fillSelect('#crWeapon',WEAPON_LIST,CR.weapon||'');

  $('#crSex').value=CR.g;
  $('#crName').value=CR.name;
  $('#crHeight').value=CR.height;
  $('#crHeightVal').textContent=Math.round(CR.height*100)+'%';

  swatches('#crSkin',SKINS,'skin');
  swatches('#crEyeCol',EYEC,'eyeColor');
  swatches('#crHair',HAIRC,'hairColor');
  swatches('#crTop',COLS,'top',true);
  swatches('#crBot',COLS,'bottom');
  swatches('#crBelt',COLS,'belt',true);
  swatches('#crFeet',SHOEC,'feet');
  swatches('#crHatCol',COLS,'hatc');
  swatches('#crBand',COLS,'band',true);
  swatches('#crMask',COLS,'mask',true);
  swatches('#crGlove',COLS,'glove',true);
  swatches('#crBeads',COLS,'beads',true);
  swatches('#crWeaponCol',SHOEC,'weaponCol');
  crPreview();
}

function crPreview(){
  try{FIGHTERS.custom_prev=buildCustom(CR,'custom_prev');portrait($('#crPrev'),'custom_prev');}catch(e){}
}

function openCreator(from){
  G.crFrom=from||'title';
  if(!CR)CR=defaultCR(G.country&&COUNTRIES[G.country]?G.country:'togo');
  crSync();show('creator');
}

function randomizeCR(){
  if(!CR)CR=defaultCR('togo');
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const cids=Object.keys(COUNTRIES);
  const cid=pick(cids), did=discsOfCountry(cid)[0]||'evala';
  CR.country=cid; CR.g=Math.random()<.5?'m':'f';
  CR.arch=pick(Object.keys(ARCH));
  applyBaseLookToCR(CR, did);
  CR.height=+(0.88+Math.random()*0.24).toFixed(2);
  CR.muscle=pick(MUSCLE_LIST)[0];
  CR.bulk=pick(BULK_LIST)[0];
  CR.headType=pick(HEAD_LIST)[0];
  CR.eyeStyle=pick(EYE_LIST)[0];
  CR.eyeColor=pick(EYEC);
  CR.facialHair=CR.g==='f'?'none':pick(FACIAL_LIST)[0];
  CR.facePaint=pick(PAINT_LIST)[0];
  CR.skin=pick(SKINS.slice(0,9));
  CR.hs=pick(HS_LIST)[0];
  CR.hairColor=pick(HAIRC);
  CR.topStyle=pick(TOP_STYLE_LIST)[0];
  CR.top=CR.topStyle==='none'?null:pick(COLS);
  CR.legs=pick(LEGS_LIST)[0];
  CR.bottom=pick(COLS);
  CR.belt=Math.random()<.7?pick(COLS):null;
  CR.shoes=pick(SHOES_LIST)[0];
  CR.feet=pick(SHOEC);
  CR.hat=Math.random()<.35?pick(HAT_LIST.slice(1))[0]:'';
  CR.hatc=pick(COLS);
  CR.band=Math.random()<.25?pick(COLS):null;
  CR.mask=Math.random()<.15?pick(COLS):null;
  CR.glove=Math.random()<.45?pick(COLS):null;
  CR.beads=Math.random()<.35?pick(COLS):null;
  CR.weapon=Math.random()<.3?pick(WEAPON_LIST.slice(1))[0]:'';
  CR.weaponCol=pick(SHOEC);
  crSync();
}

function bindCreator(){
  document.querySelectorAll('#crTabs .crtab').forEach(btn=>{
    btn.onclick=()=>{
      document.querySelectorAll('#crTabs .crtab').forEach(b=>b.classList.remove('on'));
      document.querySelectorAll('#crForm .crpane').forEach(p=>p.classList.remove('on'));
      btn.classList.add('on');
      const pane=$('#crForm .crpane[data-pane="'+btn.dataset.tab+'"]');
      if(pane)pane.classList.add('on');
    };
  });
  $('#crRand').onclick=()=>randomizeCR();
  $('#crName').oninput=e=>{CR.name=e.target.value;};
  $('#crCountry').onchange=e=>{CR.country=e.target.value;applyBaseLookToCR(CR,discsOfCountry(CR.country)[0]||'evala');crSync();};
  $('#crBase').onchange=e=>{applyBaseLookToCR(CR,e.target.value);crSync();};
  $('#crSex').onchange=e=>{CR.g=e.target.value;if(CR.g==='f'&&CR.topStyle==='none')CR.topStyle='crop';crSync();};
  $('#crArch').onchange=e=>{CR.arch=e.target.value;crPreview();};
  $('#crTech').onchange=e=>{CR.tech=e.target.value;crPreview();};
  $('#crHeight').oninput=e=>{CR.height=+e.target.value;$('#crHeightVal').textContent=Math.round(CR.height*100)+'%';crPreview();};
  $('#crMuscle').onchange=e=>{CR.muscle=e.target.value;crPreview();};
  $('#crBulk').onchange=e=>{CR.bulk=e.target.value;crPreview();};
  $('#crHead').onchange=e=>{CR.headType=e.target.value;crPreview();};
  $('#crEyeStyle').onchange=e=>{CR.eyeStyle=e.target.value;crPreview();};
  $('#crFacial').onchange=e=>{CR.facialHair=e.target.value;crPreview();};
  $('#crPaint').onchange=e=>{CR.facePaint=e.target.value;crPreview();};
  $('#crHs').onchange=e=>{CR.hs=e.target.value;crPreview();};
  $('#crTopStyle').onchange=e=>{CR.topStyle=e.target.value;if(CR.topStyle!=='none'&&!CR.top)CR.top=COLS[0];crSync();};
  $('#crLegs').onchange=e=>{CR.legs=e.target.value;crPreview();};
  $('#crShoes').onchange=e=>{CR.shoes=e.target.value;crPreview();};
  $('#crHat').onchange=e=>{CR.hat=e.target.value;crPreview();};
  $('#crWeapon').onchange=e=>{CR.weapon=e.target.value;crPreview();};
  $('#crBack').onclick=()=>{if(G.crFrom==='select'&&G.country){show('select');}else show('title');};
  $('#crSee').onclick=()=>{initAudio();crPreview();openDemo('custom_prev',()=>show('creator'));};
  $('#crSave').onclick=()=>{
    let arr=[];try{arr=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'[]');}catch(e){}
    const c=Object.assign({},CR,{name:(CR.name||'').trim()||'Champion'});
    arr.push(c);saveCustom(arr);loadCustom();
    CR=null;G.country='custom';buildChamps('custom');show('select');
  };
}
