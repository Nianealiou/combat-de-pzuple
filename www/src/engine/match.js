'use strict';
/* ---------- Déroulement du match ---------- */
const ROUND_WORD=['','Manche 1','Manche 2','Manche 3','Manche 4','Manche 5'];
function startMatch(pid,eid,lvl,cb,opts){
  opts=opts||{};
  const durSetting=(typeof SET!=='undefined'&&SET.duration)||70;
  const timeMax=durSetting==='inf'?Infinity:(+durSetting||70);
  const wxSetting=(typeof SET!=='undefined'&&SET.weather)||'auto';
  const weather=wxSetting==='auto'?WEATHER_LIST[Math.floor(Math.random()*WEATHER_LIST.length)]:wxSetting;
  M={pid,eid,lvl,cb,round:1,wins:[0,0],shake:0,hitstop:0,ts:1,stage:FIGHTERS[eid].stage,phase:'intro',pt:0,time:timeMax,timeMax,weather,
     p:null,e:null,proj:[],fx:[],parts:[],texts:[],endWhy:'',roundWinner:0,flash:null,spName:null,cheer:0,
     train:!!opts.train,dummy:'idle',trainKO:0,rings:[],ult:null,cont:'amnord',timers:[],demo:!!opts.demo,two:!!opts.two,adv:!!opts.adv,eid2:opts.eid2||null,net:!!opts.net};
  startRound();
  show(null);document.body.classList.add('fight');document.body.classList.toggle('train',M.train);document.body.classList.toggle('demo',M.demo);document.body.classList.toggle('two',M.two);document.body.classList.remove('held');paused=false;resize();
  if(M.two){try{goFull('portrait');}catch(e){}setTimeout(resize,120);}
  setTimeout(()=>{try{applyCustomLayout();}catch(e){}},50);
  // ambiance du terrain et musique du continent de l'adversaire
  const ct=COUNTRIES[FIGHTERS[eid].cid],cont=ct?ct.cont:'amnord';
  M.cont=cont;
  try{startAmbient(M.stage);}catch(e){}
  try{if(!opts.demo)startMusic(cont,M.stage,1);}catch(e){}
}
function startRound(){
  M.p=mkFighter(M.pid,W*.3,1,true,0);
  M.e=mkFighter(M.eid,W*.7,-1,!!M.two||!!M.net,M.lvl); // si two OU net, l'adversaire est un humain (local P2, ou distant via Wi-Fi)
  // Boss 2 (Vex’Rahl) : combat 2 contre 1 — un second clone rejoint le combat
  M.e2=null;M.duo=false;
  if(!M.two&&!M.train&&M.eid2){
    // combat 2 contre 1 voulu explicitement (deux adversaires différents) : utilisé pour le boss 2/3 du tournoi
    M.duo=true;
    M.e.x=W*.58;
    M.e2=mkFighter(M.eid2,W*.82,-1,false,Math.max(0,M.lvl-.6));
    M.e2.hp=Math.round(M.e2.hpMax*.85);M.e2.hpShow=M.e2.hp; // un peu moins de vie chacun, individuellement plus faibles que seuls
    M.e.hp=Math.round(M.e.hpMax*.85);M.e.hpShow=M.e.hp;
  }else if(!M.two&&!M.train&&(M.eid==='alien2'||(FIGHTERS[M.eid]&&FIGHTERS[M.eid].did==='alien2'))){
    M.duo=true;
    M.e.x=W*.58;
    M.e2=mkFighter(M.eid,W*.82,-1,false,M.lvl);
    M.e2.hp=Math.round(M.e2.hpMax*.85);M.e2.hpShow=M.e2.hp; // un peu moins de vie chacun
    M.e.hp=Math.round(M.e.hpMax*.85);M.e.hpShow=M.e.hp;
  }
  // Solo avancé : conserve une partie de la vie entre les vagues
  if(M.adv&&ADV&&ADV.hpCarry!=null&&M.round===1){
    M.p.hp=Math.max(1,Math.min(M.p.hpMax,ADV.hpCarry));
    M.p.hpShow=M.p.hp;
  }
  // Relais 5 contre 5 (combat à 2 sur le même téléphone OU en ligne) : le vainqueur du duel
  // précédent enchaîne SANS récupérer de vie (elle ne remonte pas) ; seule l'équipe qui vient de
  // perdre reçoit un champion frais. Côté réseau, seul l'hôte exécute cette simulation (l'invité
  // se contente d'afficher l'état reçu), donc M.net suffit ici.
  if((M.two||M.net)&&G.gCarryHp!=null&&M.round===1){
    const carried=G.gCarrySide==='e'?M.e:M.p;
    carried.hp=Math.max(1,Math.min(carried.hpMax,G.gCarryHp));
    carried.hpShow=carried.hp;
    G.gCarryHp=null;G.gCarrySide=null; // consommé : ne s'applique qu'à l'entrée dans ce duel
  }
  M.phase=M.train?'fight':'intro';M.pt=0;M.time=M.timeMax==null?70:M.timeMax;M.proj=[];M.fx=[];M.parts=[];M.texts=[];M.ts=1;M.goPlayed=false;M.readyPlayed=false;M.rings=[];M.ult=null;M.flash=null;M.spName=null;
  edge.jump=edge.punch=edge.kick=edge.special=0;
  if(!M.train){announce(ROUND_WORD[M.round]||'Manche');if(M.round>1)startMusic(M.cont,M.stage,M.round);}
}
function checkEnd(){
  if(M.train)return;
  const p=M.p,e=M.e,e2=M.e2;
  const pr=p.hp/p.hpMax;
  const er=e.hp/e.hpMax;
  const e2dead=!e2||e2.hp<=0;
  const edead=e.hp<=0;
  let w=-1,why='';
  if(M.duo){
    // 2 contre 1 : le joueur gagne seulement si les DEUX ennemis sont K.O.
    if(p.hp<=0){w=1;why='ko';}
    else if(edead&&e2dead){w=0;why='ko';}
    else if(M.time<=0){w=pr>=((e.hp+(e2?e2.hp:0))/((e.hpMax+(e2?e2.hpMax:1))))?0:1;why='time';}
  }else{
    if(p.hp<=0||e.hp<=0){w=pr>er?0:(er>pr?1:0);why='ko';}
    else if(M.time<=0){w=pr>=er?0:1;why='time';}
  }
  if(w<0)return;
  M.ult=null;M.phase='end';M.pt=0;M.endWhy=why;M.roundWinner=w;M.wins[w]++;M.proj=[];M.fx=[];
  M.ts=why==='ko'?.35:1;
  const win=w===0?p:e;
  win.atk=null;win.blocking=false;win.crouching=false;setSt(win,'win');
  if(e2&&w===0){e2.atk=null;if(e2.st!=='ko'&&e2.st!=='down')setSt(e2,'down');}
  if(why==='time'){const lose=w===0?e:p;lose.atk=null;if(lose.st==='atk')setSt(lose,'free');}
  sfx(why==='ko'?'ko':'bell');
  announce(why==='ko'?'K.O. !':'Temps écoulé');
  if(w===0||true)setTimeout(()=>{if(M&&M.phase==='end')voice(win,'win');},700);
}
function finishMatch(){
  const won=M.wins[0]>=2,cb=M.cb;
  M.phase='over';document.body.classList.remove('fight','held');stopAllSound();
  announce(won?'Victoire !':'Défaite');
  cb(won);
}
function updateMatch(dt){
  M.pt+=dt;
  if(M.shake>0)M.shake=Math.max(0,M.shake-dt*30);
  if(M.cheer>0)M.cheer-=dt;
  if(M.flash){M.flash.t-=dt;if(M.flash.t<=0)M.flash=null;}
  if(M.spName){M.spName.t-=dt;if(M.spName.t<=0)M.spName=null;}
  const stop=M.hitstop>0;
  if(stop)M.hitstop-=dt;
  const d=stop?0:dt*M.ts;
  const p=M.p,e=M.e;
  if(d>0){
    if(M.phase==='intro'){
      updateFighter(p,e,NEUTRAL(),d);updateFighter(e,p,NEUTRAL(),d);
      if(!M.readyPlayed&&M.pt>.55){M.readyPlayed=true;announce('Prêts ?',true);}
      if(!M.goPlayed&&M.pt>1.15){M.goPlayed=true;sfx('go');announce('Combat !');M.cheer=1.2;cheer(.7);}
      if(M.pt>1.9){M.phase='fight';M.pt=0;}
    }else if(M.phase==='fight'){
      if(!M.train&&!M.ult)M.time-=d;
      p.ult=Math.min(100,p.ult+d);e.ult=Math.min(100,e.ult+d);
      // Cible prioritaire pour le joueur : l’ennemi le plus proche encore debout
      let target=e;
      if(M.duo&&M.e2&&M.e2.hp>0){
        if(e.hp<=0)target=M.e2;
        else if(Math.abs(M.e2.x-p.x)<Math.abs(e.x-p.x))target=M.e2;
      }
      updateFighter(p,target,p.human?playerIntent(d,false):aiIntent(p,target,d),d);
      if(e.hp>0)updateFighter(e,p,M.two?playerIntent(d,true):(M.net?netRemoteIntent():(e.human?playerIntent(d,true):aiIntent(e,p,d))),d);
      else{e.vx*=.9;}
      if(M.duo&&M.e2){
        M.e2.ult=Math.min(100,M.e2.ult+d);
        if(M.e2.hp>0)updateFighter(M.e2,p,aiIntent(M.e2,p,d),d);
        separate(p,M.e2);if(e.hp>0)separate(e,M.e2);
      }
      separate(p,e);updProj(d);updFx(d);checkEnd();
      if(M.train){   // entraînement / démo : vie quasi-infinie, coups visibles
        if(M.demo){
          if(p.hp<p.hpMax*.15)p.hp=p.hpMax;
          if(e.hp<e.hpMax*.15)e.hp=e.hpMax;
        }else{
          p.hp=p.hpMax;
          if(e.hp<e.hpMax*.4)e.hp=e.hpMax;
        }
      }
    }else if(M.phase==='end'){
      updateFighter(p,e,NEUTRAL(),d);updateFighter(e,p,NEUTRAL(),d);separate(p,e);
      if(M.duo&&M.e2){updateFighter(M.e2,p,NEUTRAL(),d);separate(p,M.e2);}
      if(M.pt>.9)M.ts=1;
      if(M.pt>2.8){
        if(M.wins[0]>=2||M.wins[1]>=2)finishMatch();
        else{M.round++;startRound();}
      }
    }
  }
  if(!M)return;
  for(let i=M.timers.length-1;i>=0;i--){M.timers[i].t-=dt;if(M.timers[i].t<=0){const fn=M.timers[i].fn;M.timers.splice(i,1);fn();}}
  const held=M.p.st==='held'&&M.p.canEsc;
  document.body.classList.toggle('held',held);
  if(held)$('#escBtn').style.setProperty('--p',Math.max(0,Math.min(100,M.p.holdT/((M.e.atk&&M.e.atk.hold)||2)*100))+'%');
  // Joueur 2 (combat à 2 sur le même téléphone) : sa propre sortie de prise, indépendante de celle
  // du joueur 1 — avant, seul M.p était testé, donc le bouton du joueur 2 ne s'activait jamais.
  const held2=M.e.st==='held'&&M.e.canEsc;
  document.body.classList.toggle('held2',held2);
  if(held2)$('#p2escBtn').style.setProperty('--p',Math.max(0,Math.min(100,M.e.holdT/((M.p.atk&&M.p.atk.hold)||2)*100))+'%');
  updateCamera(dt);
  for(let i=M.rings.length-1;i>=0;i--){M.rings[i].t+=dt;if(M.rings[i].t>.9)M.rings.splice(i,1);}
  // effets visuels
  if(M.parts.length>gfxCapParts())M.parts.splice(0,M.parts.length-gfxCapParts());
  for(let i=M.parts.length-1;i>=0;i--){const q=M.parts[i];q.life-=dt;if(!q.ring&&!q.star){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.dust?200:q.slash?100:500)*dt;}if(q.life<=0)M.parts.splice(i,1);}
  for(let i=M.texts.length-1;i>=0;i--){const t=M.texts[i];t.t+=dt;t.y-=30*dt;if(t.t>.7)M.texts.splice(i,1);}
  [M.p,M.e].forEach(f=>{f.hpShow=f.hpShow>f.hp?Math.max(f.hp,f.hpShow-f.hpMax*.25*dt):f.hp;});
  if(M.e2)M.e2.hpShow=M.e2.hpShow>M.e2.hp?Math.max(M.e2.hp,M.e2.hpShow-M.e2.hpMax*.25*dt):M.e2.hp;
  // bouton spécial : compte à rebours
  const sb=$('#spBtn'),cd=M.p.spCd>0?Math.ceil(M.p.spCd):0,lab=cd>0?cd+' s':'Spécial';
  const ub=$('#ultBtn'),ready=M.p.ult>=100,ul=ready?'PRÊT':Math.floor(M.p.ult)+' %';
  if(ub._l!==ul){ub._l=ul;ub.querySelector('small').textContent=ul;ub.classList.toggle('ready',ready);ub.classList.toggle('cool',!ready);}
  if(sb._l!==lab){sb._l=lab;sb.querySelector('small').textContent=lab;sb.classList.toggle('cool',cd>0);}
}

/* --- Qualité graphique auto (0=perf, 1=équilibré, 2=beau) --- */
function gfxMul(){return GFX.q>=2?1:(GFX.q===1?.55:.3);}
function gfxCapParts(){return GFX.q>=2?160:(GFX.q===1?90:45);}
function gfxTick(dt){
  if(!GFX.auto)return;
  GFX.frames++;GFX.acc+=dt;
  if(GFX.acc>=1){
    GFX.fps=GFX.frames/GFX.acc;GFX.frames=0;GFX.acc=0;
    // 2 joueurs = double rendu → viser la perf
    const target=M&&M.two?48:52;
    if(GFX.fps<target-10&&GFX.q>0)GFX.q--;
    else if(GFX.fps>target+10&&GFX.q<2)GFX.q++;
    // 2P : garder au moins le niveau 1 (volume 3D visible)
  }
}
