'use strict';
const inp={left:0,right:0,jump:0,crouch:0,block:0,punch:0,kick:0,special:0,run:0,ult:0,esc:0,dodge:0};
const edge={jump:0,punch:0,kick:0,special:0,ult:0,esc:0,dodge:0};    // « tampon » : mémorise l'appui 0,14 s
const inp2={left:0,right:0,jump:0,crouch:0,block:0,punch:0,kick:0,special:0,run:0,ult:0,esc:0,dodge:0};
const edge2={jump:0,punch:0,kick:0,special:0,ult:0,esc:0,dodge:0};
function setKey(k,v){
  if(!(k in inp))return;
  if(v&&!inp[k]&&(k in edge))edge[k]=.14;
  inp[k]=v?1:0;
}
function setKey2(k,v){
  if(!(k in inp2))return;
  if(v&&!inp2[k]&&(k in edge2))edge2[k]=.14;
  inp2[k]=v?1:0;
}
function resetInputs(){
  for(const k in inp)inp[k]=0;for(const k in edge)edge[k]=0;
  for(const k in inp2)inp2[k]=0;for(const k in edge2)edge2[k]=0;
  document.querySelectorAll('.b.on').forEach(b=>b.classList.remove('on'));
  const kn=document.getElementById('knob');if(kn)kn.style.transform='';
}
function bindPadButtons(root,useP2){
  root.querySelectorAll('.b').forEach(btn=>{
    const k=btn.dataset.k;if(!k)return;
    const down=e=>{e.preventDefault();initAudio();try{btn.setPointerCapture(e.pointerId);}catch(_){}
      if(useP2)setKey2(k,1);else setKey(k,1);btn.classList.add('on');};
    const up=e=>{e.preventDefault();if(useP2)setKey2(k,0);else setKey(k,0);btn.classList.remove('on');};
    btn.addEventListener('pointerdown',down);
    btn.addEventListener('pointerup',up);
    btn.addEventListener('pointercancel',up);
    btn.addEventListener('lostpointercapture',up);
  });
}
bindPadButtons(document.getElementById('controls'),false);
bindPadButtons(document.getElementById('p2controls'),true);
/* Joystick : gauche/droite pour bouger, haut = saut, bas = se baisser (les diagonales marchent) */
const stickEl=document.getElementById('stick'),knobEl=document.getElementById('knob');
let stickId=null;
function stickMove(e){
  const r=stickEl.getBoundingClientRect(),R=r.width/2,cx=r.left+R,cy=r.top+R;
  const dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy),k=d>R*.62?R*.62/d:1;
  knobEl.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
  // vers le haut, la zone horizontale devient plus sensible : sauter en avant ou en arrière est facile
  const up=dy<-R*.32,thr=dy<-R*.18?R*.1:R*.24;
  setKey('left',dx<-thr);setKey('right',dx>thr);setKey('jump',up);setKey('crouch',dy>R*.42);
}
stickEl.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();stickId=e.pointerId;try{stickEl.setPointerCapture(e.pointerId);}catch(_){}stickMove(e);});
stickEl.addEventListener('pointermove',e=>{if(e.pointerId===stickId){e.preventDefault();stickMove(e);}});
const stickEnd=e=>{if(e.pointerId===stickId){stickId=null;knobEl.style.transform='';['left','right','jump','crouch'].forEach(k=>setKey(k,0));}};
stickEl.addEventListener('pointerup',stickEnd);
stickEl.addEventListener('pointercancel',stickEnd);
stickEl.addEventListener('lostpointercapture',stickEnd);
// Stick Joueur 2 (moitié haute)
const stick2El=document.getElementById('p2stick'),knob2El=document.getElementById('p2knob');
let stick2Id=null;
function stick2Move(e){
  if(!stick2El)return;
  const r=stick2El.getBoundingClientRect(),R=r.width/2,cx=r.left+R,cy=r.top+R;
  const dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy),k=d>R*.62?R*.62/d:1;
  // #p2stick est tourné de 180° en CSS (body.two #p2stick{transform:rotate(180deg)}) : un translate()
  // posé sur son enfant (le knob) hérite de cette rotation à l'affichage. Sans le signe négatif ici,
  // le curseur visuel partait donc dans le sens opposé au doigt du joueur du haut. On inverse dx/dy
  // pour que le knob suive fidèlement le point touché, quel que soit l'axe.
  if(knob2El)knob2El.style.transform='translate('+(-dx*k)+'px,'+(-dy*k)+'px)';
  // pad retourné 180° : on inverse pour que ce soit naturel pour le joueur du haut
  const up=dy>R*.32,thr=dy>R*.18?R*.1:R*.24;
  setKey2('left',dx>thr);setKey2('right',dx<-thr);setKey2('jump',up);setKey2('crouch',dy<-R*.42);
}
if(stick2El){
  stick2El.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();stick2Id=e.pointerId;try{stick2El.setPointerCapture(e.pointerId);}catch(_){}stick2Move(e);});
  stick2El.addEventListener('pointermove',e=>{if(e.pointerId===stick2Id){e.preventDefault();stick2Move(e);}});
  const stick2End=e=>{if(e.pointerId===stick2Id){stick2Id=null;if(knob2El)knob2El.style.transform='';['left','right','jump','crouch'].forEach(k=>setKey2(k,0));}};
  stick2El.addEventListener('pointerup',stick2End);
  stick2El.addEventListener('pointercancel',stick2End);
  stick2El.addEventListener('lostpointercapture',stick2End);
}

const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',
  ArrowDown:'crouch',KeyS:'crouch',KeyL:'block',KeyJ:'punch',KeyK:'kick',KeyU:'special',KeyI:'special',ShiftLeft:'run',ShiftRight:'run',KeyO:'ult',KeyH:'ult',KeyE:'esc',Enter:'esc',KeyC:'dodge',KeyV:'dodge'};
addEventListener('keydown',e=>{const k=KEYS[e.code];if(k){e.preventDefault();setKey(k,1);}});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(k){e.preventDefault();setKey(k,0);}});
let holdP=0,holdK=0,brkLatch=0,dirMem=0,dirMemT=0,relPunch=0,relKick=0,relPunchCh=0,relKickCh=0,holdPMoved=0,holdKMoved=0;
let holdP2=0,holdK2=0,brkLatch2=0,dirMem2=0,dirMemT2=0,relPunch2=0,relKick2=0,relPunchCh2=0,relKickCh2=0,holdPMoved2=0,holdKMoved2=0;
const CHARGE_T=.42; // maintien pour attaque chargée
function playerIntent(dt,use2){
  const I=use2?inp2:inp,E=use2?edge2:edge;
  for(const k in E)if(E[k]>0)E[k]-=dt;
  let dir=(I.right?1:0)-(I.left?1:0);
  if(use2){
    if(dir){dirMem2=dir;dirMemT2=.16;}else if(dirMemT2>0)dirMemT2-=dt;
    // Charge poing / pied : un coup part toujours au relâchement du bouton, qu'on bouge le
    // joystick en même temps ou non ; seul le coup CHARGÉ exige d'être resté immobile pendant
    // tout l'appui (avant, tout mouvement remettait le compteur à 0 et pouvait empêcher
    // n'importe quel coup de partir si le joystick restait poussé jusqu'au relâchement).
    if(I.punch){holdP2+=dt;if(dir!==0)holdPMoved2=1;}
    else{if(holdP2>0){if(holdP2>=CHARGE_T&&!holdPMoved2)relPunchCh2=1;else relPunch2=1;if(holdP2>=.5&&!holdPMoved2)brkLatch2=.3;}holdP2=0;holdPMoved2=0;}
    if(I.kick){holdK2+=dt;if(dir!==0)holdKMoved2=1;}
    else{if(holdK2>0){if(holdK2>=CHARGE_T&&!holdKMoved2)relKickCh2=1;else relKick2=1;}holdK2=0;holdKMoved2=0;}
    if(brkLatch2>0)brkLatch2-=dt;
    const charge=Math.max(holdP2,holdK2)>=.18?clamp((Math.max(holdP2,holdK2)-.18)/.32,0,1):0;
    const jump=E.jump>0;
    const out={dir,jumpDir:dir||(dirMemT2>0?dirMem2:0),jump,crouch:!!I.crouch,block:!!I.block,charge,brk:brkLatch2>0,run:!!I.run,
      punch:!!relPunch2,kick:!!relKick2,chargedPunch:!!relPunchCh2,chargedKick:!!relKickCh2,
      special:E.special>0,ult:E.ult>0,esc:E.esc>0,dodge:E.dodge>0,dodgeHold:!!I.dodge,holdP:holdP2,holdK:holdK2};
    relPunch2=relKick2=relPunchCh2=relKickCh2=0;
    return out;
  }
  if(dir){dirMem=dir;dirMemT=.16;}else if(dirMemT>0)dirMemT-=dt;
  // Charge poing / pied : un coup part toujours au relâchement du bouton, qu'on bouge le
  // joystick en même temps ou non ; seul le coup CHARGÉ exige d'être resté immobile pendant
  // tout l'appui (avant, tout mouvement remettait le compteur à 0 et pouvait empêcher
  // n'importe quel coup de partir si le joystick restait poussé jusqu'au relâchement).
  if(I.punch){holdP+=dt;if(dir!==0)holdPMoved=1;}
  else{if(holdP>0){if(holdP>=CHARGE_T&&!holdPMoved)relPunchCh=1;else relPunch=1;if(holdP>=.5&&!holdPMoved)brkLatch=.3;}holdP=0;holdPMoved=0;}
  if(I.kick){holdK+=dt;if(dir!==0)holdKMoved=1;}
  else{if(holdK>0){if(holdK>=CHARGE_T&&!holdKMoved)relKickCh=1;else relKick=1;}holdK=0;holdKMoved=0;}
  if(brkLatch>0)brkLatch-=dt;
  const charge=Math.max(holdP,holdK)>=.18?clamp((Math.max(holdP,holdK)-.18)/.32,0,1):0;
  const jump=E.jump>0&&(typeof CTL==='undefined'||CTL!=='stick'||E.jump<=.09);
  const out={dir,jumpDir:dir||(dirMemT>0?dirMem:0),jump,crouch:!!I.crouch,block:!!I.block,charge,brk:brkLatch>0,run:!!I.run,
    punch:!!relPunch,kick:!!relKick,chargedPunch:!!relPunchCh,chargedKick:!!relKickCh,
    special:E.special>0,ult:E.ult>0,esc:E.esc>0,dodge:E.dodge>0,dodgeHold:!!I.dodge,holdP:holdP,holdK:holdK};
  relPunch=relKick=relPunchCh=relKickCh=0;
  return out;
}
const NEUTRAL=()=>({dir:0,jump:false,crouch:false,block:false,charge:0,brk:false,run:false,punch:false,kick:false,chargedPunch:false,chargedKick:false,special:false,ult:false,esc:false,dodge:false,dodgeHold:false});
