'use strict';
/* --- Éditeur de disposition des touches (3 options) --- */
/* 1) Déplacer  2) Redimensionner  3) Solo / 2 joueurs séparés + sauvegarde */
const LAY_KEYS_SOLO=['stick','punch','kick','special','block','dodge','run','jump','ult','crouch','esc','left','right'];
const LAY_KEYS_TWO=['stick','punch','kick','special','block','dodge','run','jump','ult','crouch','esc','left','right','p2stick','p2punch','p2kick','p2special','p2block','p2dodge','p2run','p2jump','p2ult','p2crouch','p2esc','p2left','p2right'];
const LAY_LABEL={stick:'',punch:'',kick:'',special:'',block:'',dodge:'',run:'',jump:'',ult:'',crouch:'',esc:'',left:'',right:'',p2stick:'',p2punch:'',p2kick:'',p2special:'',p2block:'',p2dodge:'',p2run:'',p2jump:'',p2ult:'',p2crouch:'',p2esc:'',p2left:'',p2right:''};
let layMode='solo',layData={solo:{},two:{}},laySize={solo:{},two:{}},layDrag=null,laySelected=null,layScaleSolo=1,layScaleTwo=1;

loadBtnScales();loadLay();bindLayoutUI();

function defaultLay(mode){
  const d={};
  // Grille 3x3 des touches d'action (dodge/punch/kick, block/special/run, crouch/ult/jump), à
  // droite du joystick de chaque joueur. Colonnes et lignes RESSERRÉES au plus près (presque au
  // contact) tout en gardant un tout petit espace pour ne jamais faire chevaucher deux cercles.
  // Même disposition (mêmes colonnes) reprise à l'identique pour chaque joueur en combat à 2.
  if(mode==='solo'){
    d.stick={x:16,y:78};d.left={x:8,y:64};d.right={x:24,y:64};
    d.dodge={x:76,y:90};d.punch={x:83,y:90};d.kick={x:90,y:90};
    d.block={x:76,y:77};d.special={x:83,y:77};d.run={x:90,y:77};
    d.crouch={x:76,y:64};d.ult={x:83,y:64};d.jump={x:90,y:64};
    d.esc={x:62,y:77};
  }else{
    // Joueur 1 (moitié basse) : mêmes colonnes que le solo, lignes resserrées dans sa bande d'écran
    d.stick={x:16,y:86};d.left={x:8,y:76};d.right={x:24,y:76};
    d.dodge={x:76,y:90};d.punch={x:83,y:90};d.kick={x:90,y:90};
    d.block={x:76,y:80};d.special={x:83,y:80};d.run={x:90,y:80};
    d.crouch={x:76,y:70};d.ult={x:83,y:70};d.jump={x:90,y:70};
    d.esc={x:62,y:80};
    // Joueur 2 (moitié haute) : grille miroir exacte, même colonnes, lignes symétriques
    d.p2stick={x:16,y:14};d.p2left={x:8,y:24};d.p2right={x:24,y:24};
    d.p2dodge={x:76,y:10};d.p2punch={x:83,y:10};d.p2kick={x:90,y:10};
    d.p2block={x:76,y:20};d.p2special={x:83,y:20};d.p2run={x:90,y:20};
    d.p2crouch={x:76,y:30};d.p2ult={x:83,y:30};d.p2jump={x:90,y:30};
    d.p2esc={x:62,y:20};
  }
  return d;
}
function loadLay(){try{const d=JSON.parse(localStorage.getItem('cdp_lay')||'null');if(d)layData=d;const z=JSON.parse(localStorage.getItem('cdp_lay_size')||'null');if(z)laySize=z;const a=localStorage.getItem('cdp_btn_scale');if(a)layScaleSolo=+a||1;const b=localStorage.getItem('cdp_btn_scale_two');if(b)layScaleTwo=+b||1;}catch(e){}if(!layData.solo||!Object.keys(layData.solo).length)layData.solo=defaultLay('solo');if(!layData.two||!Object.keys(layData.two).length)layData.two=defaultLay('two');}
function saveLay(){try{localStorage.setItem('cdp_lay',JSON.stringify(layData));localStorage.setItem('cdp_lay_size',JSON.stringify(laySize));}catch(e){}if(layMode==='solo')applyBtnScale(layScaleSolo);else applyBtnScaleTwo(layScaleTwo);}
function keySize(mode,k){return (laySize[mode]&&laySize[mode][k])||1;}function setKeySize(mode,k,v){if(!laySize[mode])laySize[mode]={};laySize[mode][k]=clamp(+v||1,.55,1.8);}
function layoutPreviewFighters(){
  const ids=Object.keys(FIGHTERS).filter(k=>!k.startsWith('custom_')&&k!=='alien'&&k!=='alien2'&&k!=='alien3');
  return [ids[0]||'togo_0',ids[1]||ids[0]||'togo_0'];
}
function stopLayoutPreview(){
  M=null;paused=false;
  document.body.classList.remove('fight','train','demo','held','two');
  resetInputs();stopAllSound();resize();
}
function startLayoutPreview(mode){
  stopLayoutPreview();
  layMode=mode;
  try{goFull(mode==='two'?'portrait':'landscape');}catch(e){}
  const ids=layoutPreviewFighters();
  startMatch(ids[0],ids[1],1,null,{train:true,two:mode==='two'});
  paused=true;resetInputs();
  // Laisse le navigateur appliquer l'orientation et le vrai layout avant d'afficher l'éditeur.
  setTimeout(()=>{
    try{applyCustomLayout();}catch(e){}
    renderLayCanvas();updateSizeUI();
    const ed=$('#layoutEditor');if(ed)ed.classList.add('on');
  },180);
}
function openLayoutEditor(){
  loadLay();layMode='solo';laySelected=null;
  const solo=$('#laySolo'),two=$('#layTwo');
  if(solo){solo.classList.remove('alt');}if(two){two.classList.add('alt');}
  updateSizeUI();
  startLayoutPreview('solo');
}
function previewSource(k){const root=k.startsWith('p2')?'p2':'p1',key=k.replace(/^p2/,'');if(key==='stick')return root==='p2'?$('#p2stick'):$('#stick');return ctrlSel(root,key);}
function renderLayCanvas(){
 const box=$('#layoutCanvas');if(!box)return;box.innerHTML='';box.classList.toggle('twoPreview',layMode==='two');
 if(layMode==='two'){const a=document.createElement('div');a.className='previewHalf top';box.appendChild(a);const b=document.createElement('div');b.className='previewHalf bottom';box.appendChild(b);const m=document.createElement('div');m.className='previewDivider';box.appendChild(m);const l1=document.createElement('div');l1.className='previewLabel bottom';l1.textContent='P2 · HAUT';box.appendChild(l1);const l2=document.createElement('div');l2.className='previewLabel top';l2.textContent='P1 · BAS';box.appendChild(l2);}
 const data=layData[layMode]||defaultLay(layMode),keys=layMode==='solo'?LAY_KEYS_SOLO:LAY_KEYS_TWO;
 keys.forEach(k=>{const p=data[k]||{x:50,y:50},src=previewSource(k);if(!src)return;const el=document.createElement('div');el.className='lb '+(k.startsWith('p2')?'p2 ':'')+(k.includes('stick')?'stick ':'')+(k===laySelected?'selected':'');el.dataset.k=k;const sz=(layMode==='two'?Math.min(innerWidth*.16,innerHeight*.085):Math.min(innerHeight*.124,innerWidth*.15))*keySize(layMode,k);el.style.width=sz+'px';el.style.height=sz+'px';el.style.left=p.x+'%';el.style.top=p.y+'%';el.style.transform='translate(-50%,-50%)';if(k.includes('stick')){const knob=document.createElement('div');knob.className='knobPreview';el.appendChild(knob);}else{el.innerHTML=src.innerHTML||'';el.querySelectorAll('small').forEach(sm=>sm.remove());const cs=getComputedStyle(src);el.style.borderColor=cs.borderColor;el.style.background=cs.background;el.style.color=cs.color;}box.appendChild(el);});
 box.querySelectorAll('.lb').forEach(el=>{const onStart=ev=>{ev.preventDefault();laySelected=el.dataset.k;box.querySelectorAll('.lb').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');updateSizeUI();layDrag={el,k:el.dataset.k};onMove(ev);};const onMove=ev=>{if(!layDrag||layDrag.el!==el)return;const t=ev.touches?ev.touches[0]:ev,r=box.getBoundingClientRect();let x=((t.clientX-r.left)/r.width)*100,y=((t.clientY-r.top)/r.height)*100;x=Math.max(2,Math.min(98,x));y=Math.max(2,Math.min(98,y));el.style.left=x+'%';el.style.top=y+'%';if(!layData[layMode])layData[layMode]={};layData[layMode][layDrag.k]={x:Math.round(x*10)/10,y:Math.round(y*10)/10};positionLayoutTools();};el.onmousedown=onStart;el.ontouchstart=onStart;el._layMove=onMove;});
 if(!window._layBound){window._layBound=true;window.addEventListener('mousemove',ev=>{if(layDrag?.el?._layMove)layDrag.el._layMove(ev)});window.addEventListener('touchmove',ev=>{if(layDrag?.el?._layMove)layDrag.el._layMove(ev)},{passive:false});const end=()=>{layDrag=null;saveLay();};window.addEventListener('mouseup',end);window.addEventListener('touchend',end);}
}
function updateSizeUI(){
  const r=$('#layOneSize'),v=$('#layOneSizeV'),n=laySelected?keySize(layMode,laySelected):1;
  if(r)r.value=n;if(v)v.textContent=Math.round(n*100)+'%';
  positionLayoutTools();
}
function positionLayoutTools(){
  const box=$('#layoutTools');if(!box)return;
  const canvas=$('#layoutCanvas');
  const el=laySelected&&canvas?canvas.querySelector('.lb[data-k="'+laySelected+'"]'):null;
  if(!el){box.classList.remove('floating');box.style.left='1vw';box.style.top='1vh';box.style.right='auto';box.style.bottom='auto';return;}
  box.classList.add('floating');
  const r0=el.getBoundingClientRect(),bw=box.offsetWidth||220,bh=box.offsetHeight||40,vw=innerWidth,vh=innerHeight;
  // on colle le panneau juste au-dessus de la touche choisie (ou en dessous si ça déborde en haut), sans jamais sortir de l'écran
  let x=r0.left+r0.width/2-bw/2, y=r0.top-bh-10;
  if(y<4)y=r0.bottom+10;
  x=Math.max(4,Math.min(vw-bw-4,x));y=Math.max(4,Math.min(vh-bh-4,y));
  box.style.right='auto';box.style.bottom='auto';box.style.left=x+'px';box.style.top=y+'px';
}
function ctrlSel(root,k){
  if(k==='stick')return root==='p2'?$('#p2stick'):$('#stick');
  if(k==='p2stick')return $('#p2stick');
  const box=root==='p2'?$('#p2controls'):$('#controls');
  if(!box)return null;
  const key=k.replace(/^p2/,'');
  const map={punch:'.b.p',kick:'.b.k',special:'.b.s',ult:'.b.u',run:'.b.r',
    block:'.b[data-k="block"]',dodge:'.b[data-k="dodge"]',jump:'.b[data-k="jump"]',crouch:'.b[data-k="crouch"]',esc:'.b[data-k="esc"]',left:'.b[data-k="left"]',right:'.b[data-k="right"]'};
  return box.querySelector(map[key]||('.b[data-k="'+key+'"]'));
}
function applyCustomLayout(){
  loadLay();
  const two=!!(M&&M.two);
  const mode=two?'two':'solo';
  const data=layData[mode]||defaultLay(mode);
  const scale=two?layScaleTwo:layScaleSolo;
  if(two)applyBtnScaleTwo(scale);else applyBtnScale(scale);

  // Rendre les pads transparents au positionnement (boutons en absolute dans le conteneur)
  // IMPORTANT : en mode "two", une règle CSS force .pad en position:absolute!important
  // (zones P1/P2 séparées) ; sans !important ici, cette règle gagnait quand même et tous
  // les boutons se retrouvaient positionnés en % d'un pad minuscule (donc superposés/hors champ).
  // setProperty(...,'important') est indispensable pour neutraliser cette règle.
  ['#controls','#p2controls'].forEach(sel=>{
    const box=document.querySelector(sel);if(!box)return;
    box.querySelectorAll('.pad').forEach(p=>{
      p.style.setProperty('position','static','important');
      p.style.setProperty('display','block','important');
      p.style.setProperty('width','0','important');
      p.style.setProperty('height','0','important');
      p.style.setProperty('overflow','visible','important');
      p.style.setProperty('pointer-events','none','important');
    });
  });

  const keys=two?LAY_KEYS_TWO:LAY_KEYS_SOLO;
  keys.forEach(k=>{
    const isP2=k.startsWith('p2');
    const el=ctrlSel(isP2?'p2':'p1',k);
    if(!el||!data[k])return;
    const p=data[k];
    el.style.position='absolute';
    el.style.left=p.x+'%';
    const localY=two?(isP2?(p.y*2):((p.y-50)*2)):p.y;
    el.style.top=clamp(localY,2,98)+'%';
    el.style.right='auto';el.style.bottom='auto';
    el.style.transform=isP2&&k!=='p2stick'?'translate(-50%,-50%)':'translate(-50%,-50%)';
    el.style.zIndex='8';el.style.pointerEvents='auto';const ks=keySize(mode,k);if(k==='stick'||k==='p2stick'){const jvh=two?22:34;el.style.width=(jvh*scale*ks)+'vh';el.style.height=(jvh*scale*ks)+'vh';}else{el.style.width='calc(var(--bs) * '+ks+')';el.style.height='calc(var(--bs) * '+ks+')';el.style.minWidth='0';el.style.padding='0';}
  });
}
function resetControlLayout(){
  // enlever styles inline pour revenir au CSS
  document.querySelectorAll('#controls .b,#p2controls .b,#stick,#p2stick').forEach(el=>{
    el.style.position='';el.style.left='';el.style.top='';
    el.style.right='';el.style.bottom='';el.style.transform='';
    el.style.width='';el.style.height='';el.style.zIndex='';
  });
  document.querySelectorAll('#controls .pad,#p2controls .pad').forEach(p=>{
    p.style.position='';p.style.display='';p.style.width='';p.style.height='';p.style.overflow='';p.style.pointerEvents='';
  });
}
function bindLayoutUI(){const b=$('#bLayout');if(b)b.onclick=()=>{try{initAudio();}catch(e){}openLayoutEditor();};const solo=$('#laySolo'),two=$('#layTwo');if(solo)solo.onclick=()=>{laySelected=null;solo.classList.remove('alt');if(two)two.classList.add('alt');startLayoutPreview('solo');};if(two)two.onclick=()=>{laySelected=null;two.classList.remove('alt');if(solo)solo.classList.add('alt');startLayoutPreview('two');};const one=$('#layOneSize');if(one)one.oninput=()=>{if(!laySelected)return;setKeySize(layMode,laySelected,+one.value);updateSizeUI();renderLayCanvas();};const oneReset=$('#layOneReset');if(oneReset)oneReset.onclick=()=>{if(!laySelected)return;setKeySize(layMode,laySelected,1);updateSizeUI();renderLayCanvas();};const rst=$('#layReset');if(rst)rst.onclick=()=>{layData[layMode]=defaultLay(layMode);laySize[layMode]={};laySelected=null;renderLayCanvas();updateSizeUI();};const sav=$('#laySave');if(sav)sav.onclick=()=>{saveLay();try{sfx('go');}catch(e){}toast('✅ Disposition enregistrée — '+(layMode==='solo'?'Solo':'2 joueurs'));};const clo=$('#layClose');if(clo)clo.onclick=()=>{$('#layoutEditor')?.classList.remove('on');stopLayoutPreview();try{goFull('landscape');}catch(e){}show('options');};}
