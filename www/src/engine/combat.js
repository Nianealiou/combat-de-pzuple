'use strict';
function animStyle(a){
  const st=a.d.stance||'guard',g=a.d.g||'m',did=a.d.did||'',bulk=a.d.bulk||1;
  const fem=g==='f';
  // familles de mouvement
  let fam='martial';
  if(st==='ginga'||did==='capoeira')fam='dance';
  else if(st==='sumo'||st==='wide'||bulk>=1.2)fam='heavy';
  else if(st==='stick'||did==='donga'||did==='kalinda'||did==='nguni'||did==='garrote')fam='stick';
  else if(st==='low'||st==='open')fam='wrestle';
  else if(st==='sway'||did==='alien'||did==='alien2'||did==='alien3')fam='alien';
  else if(st==='bounce'||st==='upright')fam='striker';
  else if(st==='serpent'||did==='silat'||did==='kalari')fam='serpent';
  return {st,g,did,bulk,fem,fam};
}
/* Esquive à revers : 3 types de déplacement bien distincts (saut par-dessus, contournement au
   sol, téléportation), choisis selon le personnage (discipline, genre, gabarit, vitesse) plutôt
   qu'un seul mouvement recoloré. L'animation varie donc vraiment, pas seulement son habillage. */
function pickDodgeMode(a,S){
  if(S.fam==='alien')return 'teleport';                       // extraterrestres : phase / disparition
  if(S.fam==='dance'||S.fam==='striker')return 'leap';        // très mobiles : bond par-dessus l'adversaire
  if(S.fam==='heavy'||S.fam==='wrestle'||S.fam==='serpent'||S.fam==='stick')return 'circle'; // gabarits/luttes/bâton : contournement au sol
  const spd=a.d.spd||200;
  if(spd>=250)return 'leap';
  if((S.bulk||1)>=1.15)return 'circle';
  // Cas neutres ("martial") : on égalise selon des traits propres au personnage (pays/discipline/
  // genre) pour que deux combattants proches en stats n'aient pas toujours la même esquive.
  const key=(S.did||a.id||'')+(a.d.people||''),h=[...String(key)].reduce((s,c)=>s+c.charCodeAt(0),0);
  return (h+(S.fem?1:0))%2===0?'leap':'circle';
}

function gainUlt(att,def,dmg){if(att&&att.ult!=null)att.ult=Math.min(100,att.ult+dmg*1.1);if(def&&def.ult!=null)def.ult=Math.min(100,def.ult+dmg*.7);}
function canGrab(b){return !b.air&&b.st!=='ko'&&b.st!=='down'&&b.st!=='held'&&b.st!=='win';}
function escapeGrab(b,a){        // b se dégage de la prise de a : aucun dégât, a est repoussé
  b.canEsc=false;b.hover=0;b.holdT=0;setSt(b,'free');b.inv=.45;
  const dir=b.x>=a.x?1:-1;b.vx=dir*300;
  if(a.st==='atk'&&a.atk&&a.atk.kind==='clinch'){a.atk=null;setSt(a,'hit');a.stun=.35;a.vx=-dir*240;a.grabCd=2.4;}
  floatText(b.x,b.y-b.d.h-8,'DÉGAGÉ !','#8ecae6');sfx('block');burst(b.x,b.y-b.d.h*.5,'#8ecae6',10);M.hitstop=.05;
}
function releaseHeld(b,a){if(b.st==='held'){setSt(b,'free');b.hover=0;b.holdT=0;b.inv=.35;b.vx=a?a.f*140:0;}}


function setSt(a,s){a.st=s;a.stT=0;}
function hitRect(a,p){
  const x1=a.x+a.f*(a.d.w/2-10),x2=a.x+a.f*(a.d.w/2+p.reach);
  return {l:Math.min(x1,x2),r:Math.max(x1,x2),t:a.y-a.d.h*p.hy[1],b:a.y-a.d.h*p.hy[0]};
}
function hurtRect(b){const hh=b.crouching?Math.min(b.d.h*.6,76):b.d.h;return {l:b.x-b.d.w*.42,r:b.x+b.d.w*.42,t:b.y-hh,b:b.y};}
function overlap(A,B){return A.l<B.r&&A.r>B.l&&A.t<B.b&&A.b>B.t;}

function burst(x,y,col,n){
  impactFx(x,y,col,n||10,'spark');
}
/* Effets d’impact riches : spark | heavy | block | break | launch | slash | star */
function impactFx(x,y,col,n,type,withSound){
  if(!M)return;
  type=type||'spark';col=col||'#fff4c2';n=n||10;
  const qm=gfxMul();
  if(withSound!==false){
    const snd={spark:'hitL',slash:'hitSlash',heavy:'hitH',launch:'launch',block:'blockSoft',break:'break',star:'hitBody'}[type]||'impact';
    sfx(snd);
  }
  const ringLife=type==='heavy'||type==='launch'||type==='break'?.28:.16;
  const ringSz=type==='heavy'||type==='launch'?22:(type==='break'?18:12);
  M.parts.push({x,y,vx:0,vy:0,life:ringLife,max:ringLife,col:'#ffffff',sz:ringSz,ring:true});
  if(qm>.4&&(type==='heavy'||type==='launch'||type==='break')){
    M.parts.push({x,y,vx:0,vy:0,life:ringLife*1.3,max:ringLife*1.3,col:col,sz:ringSz*1.4,ring:true});
    M.rings.push({x:x,t:0,col:col,big:type==='launch'||type==='heavy'});
  }
  if(qm>.35)M.parts.push({x,y,vx:0,vy:0,life:.1,max:.1,col:'#ffffff',sz:type==='heavy'?10:6,star:true});
  const base=type==='heavy'||type==='launch'?n+8:(type==='slash'?n+4:n);
  const count=Math.max(2,Math.round(base*qm));
  for(let i=0;i<count;i++){
    const an=Math.random()*6.283;
    let sp=100+Math.random()*240;
    if(type==='heavy'||type==='launch')sp=140+Math.random()*320;
    if(type==='block')sp=60+Math.random()*140;
    const life=.22+Math.random()*(type==='heavy'?.3:.18);
    const sz=(type==='heavy'?3:2)+Math.random()*2.5;
    M.parts.push({x:x+(Math.random()-.5)*8,y:y+(Math.random()-.5)*8,
      vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-50-Math.random()*40,
      life:life,max:life+.12,col:Math.random()<.25?'#ffffff':col,sz:sz,
      streak:qm>.6&&(type==='slash'||type==='heavy'),
      spark:type==='spark'||type==='heavy'});
  }
  if(qm>.55&&(type==='slash'||type==='heavy')){
    for(let i=0;i<(GFX.q>=2?3:1);i++){
      const an=-.8+Math.random()*1.6+(i*.4);
      M.parts.push({x,y,vx:Math.cos(an)*400,vy:Math.sin(an)*200-80,life:.1,max:.1,col:col,sz:8,streak:true,slash:true});
    }
  }
  if(qm>.5&&(type==='heavy'||type==='launch'||type==='break')){
    for(let i=0;i<(GFX.q>=2?4:2);i++){
      const side=Math.random()<.5?-1:1;
      M.parts.push({x:x+side*Math.random()*30,y:GROUND-2,vx:side*(40+Math.random()*80),vy:-(30+Math.random()*50),
        life:.3,max:.45,col:'rgba(200,180,140,.9)',sz:2+Math.random()*2,dust:true});
    }
  }
  // plafond particules
  const cap=gfxCapParts();
  while(M.parts.length>cap)M.parts.shift();
}
function floatText(x,y,text,col){M.texts.push({x,y,t:0,text,col});}

/* kind: punch | kick | special | brk | gsp ; mod: 'crouch'/'back' ; fin: combo ; charged: projection lourde */
function startAtk(a,kind,fin,mod,pOver,charged){
  let p,k=kind,low=false;
  if(kind==='punch'||kind==='kick'){
    if(!a.air){
      if(mod==='crouch')k=kind==='punch'?'lpunch':'sweep';
      else if(mod==='back')k=kind==='punch'?'upper':'bkick';
    }
    if(!fin&&!charged){
      const Lt=LETTER[k];
      a.cbuf=(a.cbufT>0&&a.chainOK)?(a.cbuf+Lt).slice(-3):Lt;a.cbufT=.9;a.chainOK=false;
      const cb=a.d.combos.find(c=>a.cbuf.endsWith(c.seq));
      if(cb){fin=cb;a.cbuf='';}
    }
  }
  if(fin){p=fin.p;k='combo';low=!!p.low;}
  else{
    p=kind==='special'?a.d.sp:a.d[k];
    if(k==='lpunch'||k==='sweep')low=true;
  }
  if(pOver){p=pOver;k=kind;}
  if(charged&&(kind==='punch'||kind==='kick')){
    // Attaque chargée : projette très loin
    p=Object.assign({},p||a.d[kind],{
      su:.18,ac:.12,re:.45,
      dmg:Math.round((p?p.dmg:8)*1.6)+2,
      reach:(p?p.reach:40)+8,
      stun:.55,knock:720,up:280,
      pose:kind==='punch'?'cross':'axe',
      col:a.d.sp?a.d.sp.col:'#ffd166',
      charged:true
    });
    k=kind;fin=null;
    M.spName={text:kind==='punch'?'POING CHARGÉ':'PIED CHARGÉ',col:p.col,t:1,mine:a.human};
    M.flash={col:p.col,t:.12};
  }
  a.crouching=false;a.charge=0;a.running=false;a.st='atk';a.stT=0;
  a.atk={kind:k,p,t:0,hit:false,launched:false,lt:0,fired:false,cast:false,i:0,low,charged:!!charged};
  if(a.human){edge.punch=edge.kick=edge.special=0;if(kind==='brk')brkLatch=0;}
  if(kind==='special'){
    a.spCd=p.cd;sfx('special');voice(a,'special');
    M.spName={text:p.name,col:p.col,t:1.2,mine:a.human};M.flash={col:p.col,t:.14};
  }else if(kind==='gsp'){
    sfx('special');voice(a,'special');M.spName={text:p.name,col:p.col,t:1.2,mine:a.human};M.flash={col:p.col,t:.14};
  }else if(fin){
    sfx('special');voice(a,'special');
    const isSec=!!fin.secret||!!(p&&p.secret);
    M.spName={text:(isSec?'✦ ':'')+fin.name,col:p.col,t:isSec?1.6:1.1,mine:a.human};
    if(isSec){M.flash={col:p.col,t:.2};M.shake=Math.max(M.shake||0,6);burst(a.x,a.y-a.d.h*.5,p.col,16);
      try{const k='cdp_sec_'+(a.d.did||a.id),found=JSON.parse(localStorage.getItem(k)||'[]');
        if(!found.includes(fin.seq)){found.push(fin.seq);localStorage.setItem(k,JSON.stringify(found));}
      }catch(e){}
    }
  }else if(kind==='brk'){sfx('swing');voice(a,'atk');}
  else{sfx('swing');if(Math.random()<.4)voice(a,'atk');}
  if(!a.air)a.vx=0;
}
/* ----- Prise : on court sur l'adversaire, il est bloqué 2 s, on peut lancer la prise spéciale ----- */
function startClinch(a,b){
  a.crouching=false;a.charge=0;a.running=false;a.vx=0;a.grabCd=1.8;
  const hold=a.d.run.hold||1.5;
  a.st='atk';a.stT=0;
  a.atk={kind:'clinch',p:{su:0,ac:0,re:0,dmg:0,reach:0,hy:[0,1],pose:'grab',col:'#ffffff'},t:0,hit:true,launched:false,lt:0,fired:false,cast:false,i:0,low:false,hold};
  b.atk=null;b.blocking=false;b.crouching=false;b.charge=0;b.running=false;setSt(b,'held');b.holdT=hold;b.vx=0;b.hover=0;
  b.canEsc=true;b.escClock=0;b.escAt=99;
  if(b.ai&&Math.random()<b.ai.P.esc)b.escAt=.25+Math.random()*Math.max(.15,(hold-.5)*(1-b.ai.P.esc*.5));   // l'IA réagit d'autant plus vite qu'elle est forte
  b.f=a.x>=b.x?1:-1;b.x=a.x+a.f*((a.d.w+b.d.w)*.42);clampF(b);
  sfx('grab');floatText(a.x,a.y-a.d.h-8,'PRISE !','#ffffff');M.hitstop=.06;
  if(a.human){edge.special=0;edge.punch=edge.kick=0;floatText(a.x,a.y-a.d.h-28,'★ Prise spéciale !','#ffd166');}
  if(b.human)floatText(b.x,b.y-b.d.h-44,'Dégage-toi !','#8ecae6');
}
/* ----- Coup ultime : jauge pleine, animation filmée propre à chaque tradition ----- */
function buildUlt(a,u,b){
  const S=.75,ev=[],T=b.hpMax*(DMG_CFG.ult/100)*(a.d.ultMul||1)*(a.tuneDmg||1),r=x=>Math.max(1,Math.round(T*x));
  // Séquences cinématiques spéciales pour les bosses Xylon
  if(a.d.boss&&a.id==='alien'){
    // Zorg’Thak : lévitation + rayon concentré multi-couches
    ev.push({t:S,fn:'rise'});
    ev.push({t:S+.35,fn:'beamon'});
    for(let i=0;i<8;i++)ev.push({t:S+.45+i*.1,fn:'hit',dmg:r(.55/8),pose:'cast'});
    ev.push({t:S+1.35,fn:'final',dmg:r(.45),knock:450,pose:'cast'});
    ev.push({t:S+1.5,fn:'beamoff'});
    return ev;
  }
  if(a.d.boss&&a.id==='alien2'){
    // Vex’Rahl : téléportations multiples + rafale de lames
    const n=12;
    for(let i=0;i<n;i++){
      ev.push({t:S+i*.09,fn:'tp'});
      ev.push({t:S+i*.09+.03,fn:'hit',dmg:r(.6/n),pose:i%2?'kick':'punch'});
    }
    ev.push({t:S+n*.09+.15,fn:'final',dmg:r(.4),pose:'spin',knock:480});
    return ev;
  }
  if(a.d.boss&&a.id==='alien3'){
    // Empereur : lévitation + pluie de météores + impact final
    ev.push({t:S,fn:'rise'});
    const n=10;
    for(let i=0;i<n;i++)ev.push({t:S+.4+i*.13,fn:'bolt',dmg:r(.5/n),off:(i%2?1:-1)*(15+i*8)});
    ev.push({t:S+.4+n*.13+.15,fn:'drop'});
    ev.push({t:S+.4+n*.13+.4,fn:'final',dmg:r(.5),knock:500,pose:'push'});
    return ev;
  }
  switch(u.type){
    case 'barrage':{const n=u.hits||8;ev.push({t:S,fn:'tp'});
      for(let i=0;i<n;i++)ev.push({t:S+.05+i*.11,fn:'hit',dmg:r(.68/n),pose:(u.hand==='K'||(u.hand==='PK'&&i%2))?'kick':'punch'});
      ev.push({t:S+.05+n*.11+.12,fn:'final',dmg:r(.32),pose:'kick',knock:400});break;}
    case 'slam':ev.push({t:S,fn:'rise'},{t:S+.5,fn:'drop'},{t:S+.72,fn:'final',dmg:r(1),knock:380});break;
    case 'grabcine':{const n=u.hits||3;ev.push({t:S,fn:'tp'},{t:S+.05,fn:'lift'});
      for(let i=0;i<n;i++)ev.push({t:S+.35+i*.4,fn:'hit',dmg:r(.5/n),slam:true});
      ev.push({t:S+.35+n*.4+.1,fn:'final',dmg:r(.5),knock:420});break;}
    case 'storm':{const n=u.n||6;
      for(let i=0;i<n;i++)ev.push({t:S+i*.14,fn:'bolt',dmg:r(.55/n),off:(i%2?1:-1)*(10+i*6)});
      ev.push({t:S+n*.14+.12,fn:'boltfinal',dmg:r(.45),knock:380});break;}
    default:{ev.push({t:S,fn:'beamon'});
      for(let i=0;i<6;i++)ev.push({t:S+.1+i*.12,fn:'hit',dmg:r(.7/6),pose:'cast'});
      ev.push({t:S+.92,fn:'final',dmg:r(.3),knock:420,pose:'cast'},{t:S+1.0,fn:'beamoff'});}
  }
  return ev;
}
/* ----- Ultime en deux temps : le champion fonce, tente de toucher ; si l'adversaire ne garde pas, la cinématique se lance ----- */
function startUltRush(a,b){
  const u=a.d.ult;a.crouching=false;a.charge=0;a.running=false;a.vx=0;
  a.st='atk';a.stT=0;
  a.atk={kind:'ultrush',p:{su:0,ac:0,re:0,dmg:0,reach:0,hy:[0,1],pose:'punch',col:u.col},t:0,hit:true,low:false,rushPose:u.hand==='K'?'kick':'punch'};
  floatText(a.x,a.y-a.d.h-8,'ULTIME !',u.col);sfx('special');voice(a,'atk');M.flash={col:u.col,t:.1};
  if(a.human){edge.ult=0;edge.special=0;edge.punch=edge.kick=0;}
}
function ultFail(a,why){          // l'ultime rate : on garde un tiers de la jauge et on recule d'un bond
  a.ult=35;a.atk=null;a.hover=0;
  floatText(a.x,a.y-a.d.h-8,why==='block'?'BLOQUÉ !':'RATÉ !','#ffffff');sfx('block');
  setSt(a,'hit');a.stun=.4;a.vx=-a.f*280;a.vy=-300;a.y-=1;a.air=true;
}
function ultRushState(a,b,dt){
  const A=a.atk,u=a.d.ult;A.t+=dt;a.vx=a.f*640;
  M.parts.push({x:a.x-a.f*20,y:a.y-a.d.h*(.2+Math.random()*.6),vx:-a.f*60,vy:0,life:.25,max:.25,col:u.col,sz:3});
  if(b.st!=='ko'&&b.st!=='down'&&b.st!=='held'&&overlap(hitRect(a,{reach:50,hy:[.05,.98]}),hurtRect(b))){
    const Dk=b.atk;
    if(b.st==='atk'&&Dk&&Dk.p.type==='counter'&&Dk.t>=Dk.p.su&&Dk.t<Dk.p.su+Dk.p.ac){       // contre : l'ultime échoue et l'attaquant est renversé
      applyHit(a,b,{dmg:0,reach:0,hy:[0,1],knock:0},'punch');a.ult=35;return;
    }
    if(b.blocking&&!b.air&&b.st==='free'){b.blockFlash=.2;burst(b.x+b.f*b.d.w*.5,b.y-b.d.h*.6,'#9fe8ff',8);ultFail(a,'block');return;}
    startUlt(a,b);return;
  }
  if(A.t>.9||(a.f>0?a.x>b.x+50:a.x<b.x-50)||a.x<=LEFTB+a.d.w/2+2||a.x>=RIGHTB-a.d.w/2-2)ultFail(a,'miss');
}
function startUlt(a,b){
  const u=a.d.ult;a.ult=0;a.crouching=false;a.charge=0;a.running=false;a.vx=0;
  const evs=buildUlt(a,u,b);
  a.st='atk';a.stT=0;
  a.atk={kind:'ult',p:{su:.75,ac:0,re:.4,dmg:0,reach:0,hy:[0,1],pose:'up',col:u.col},t:0,hit:true,low:false,evs,endT:evs[evs.length-1].t+.6,ultPose:null,beam:false};
  if(b.st!=='held'){b.atk=null;b.blocking=false;b.crouching=false;b.charge=0;b.running=false;setSt(b,'held');b.vx=0;b.hover=0;}
  b.canEsc=false;b.holdT=9;
  M.ult={who:a,t:0,name:u.name,col:u.col,type:u.type};M.spName=null;
  sfx('special');voice(a,'special');M.flash={col:u.col,t:.22};M.cheer=1.6;cheer(.9);
  if(a.human){edge.special=0;edge.ult=0;edge.punch=edge.kick=0;}
}
function ultHit(att,def,dmg,final,knock){
  if(def.st==='ko'||def.st==='down')return;
  const col=att.d.ult.col;
  def.hp=Math.max(M.train?1:0,def.hp-dmg);
  burst(def.x,def.y-def.d.h*.6,col,final?26:9);sfx(final?'hitH':'hitL');M.shake=Math.max(M.shake,final?15:5);
  if(final){M.flash={col,t:.18};M.hitstop=.14;}
  else if(Math.random()<.45)voice(def,'hurt');
  if(def.hp<=0){koState(def,att);return;}
  if(final){def.holdT=0;def.hover=0;def.y-=1;def.air=true;downState(def);def.vx=att.f*(knock||380);def.vy=-380;}
}
function addBolt(a,x,col){M.fx.push({x,t:0,delay:0,own:a,p:{col,rad:0,dmg:0},done:false});}
function runUlt(a,b,e){
  const A=a.atk,u=a.d.ult;
  switch(e.fn){
    case 'tp':a.x=b.x-a.f*((a.d.w+b.d.w)*.4);clampF(a);burst(a.x,a.y-40,u.col,10);break;
    case 'rise':a.x=b.x-a.f*30;clampF(a);a.vy=-1050;a.y-=1;A.ultPose='flykick';break;
    case 'drop':a.vy=1700;A.ultPose='push';break;
    case 'lift':b.hover=60;A.ultPose='grab';break;
    case 'hit':A.ultPose=e.pose||A.ultPose||'punch';if(e.slam)b.hover=b.hover>0?0:60;ultHit(a,b,e.dmg,false);break;
    case 'bolt':addBolt(a,b.x+e.off,u.col);ultHit(a,b,e.dmg,false);A.ultPose='up';break;
    case 'boltfinal':addBolt(a,b.x,u.col);ultHit(a,b,e.dmg,true,e.knock);break;
    case 'beamon':A.beam=true;A.ultPose='cast';break;
    case 'beamoff':A.beam=false;break;
    case 'final':A.ultPose=e.pose||(u.type==='slam'?'push':'punch');
      if(u.type==='slam'){a.y=GROUND;a.vy=0;M.rings.push({x:b.x,t:0,col:u.col});}
      ultHit(a,b,e.dmg,true,e.knock);break;
  }
}
function ultState(a,b,dt){
  const A=a.atk;A.t+=dt;a.vx=0;
  if(M.ult)M.ult.t+=dt;
  while(A.evs.length&&A.t>=A.evs[0].t)runUlt(a,b,A.evs.shift());
  if(!A.evs.length&&A.t>=A.endT){
    if(a.y<GROUND-1){a.y=GROUND;a.vy=0;a.air=false;}
    releaseHeld(b,a);M.ult=null;setSt(a,'free');a.atk=null;a.inv=.25;a.grabCd=1;
  }
}
function downState(d){d.atk=null;setSt(d,'down');d.lie=0;d.blocking=false;d.crouching=false;d.charge=0;d.hover=0;d.holdT=0;}
function koState(d,att){d.atk=null;d.hover=0;d.holdT=0;setSt(d,'ko');d.vx=att.f*260;d.vy=-380;d.y-=1;d.air=true;d.blocking=false;d.crouching=false;d.charge=0;
  voice(d,'ko');cheer(1);M.cheer=1.6;}

function applyHit(att,def,p,kind){
  if(def.st==='ko'||def.st==='down'||def.inv>0||M.phase!=='fight')return 'none';
  if(def.st==='held'&&!p.fromClinch)return 'none';
  const cy=def.y-def.d.h*.6,col=p.col||'#fff4c2';
  const front=(att.x-def.x)*def.f>0||kind==='sky';
  const mA=(att.buff?att.buff.dmgMul:1)*(att.tuneDmg||1),mD=def.buff?def.buff.defMul:1;
  // course glissée / rampante / de fauve : passe sous les coups bas
  if(def.running&&!def.runBack&&['glide','crawl','pounce'].includes(def.d.run.kind)&&p.hy&&p.hy[1]<=.55&&kind!=='projectile'&&kind!=='sky')return 'none';
  // 1) contre : le défenseur attendait ce coup
  const Dk=def.atk;
  if(def.st==='atk'&&Dk&&Dk.p.type==='counter'&&Dk.t>=Dk.p.su&&Dk.t<Dk.p.su+Dk.p.ac&&front&&kind!=='projectile'&&kind!=='sky'){
    Dk.hit=true;Dk.t=Dk.p.su+Dk.p.ac;
    att.hp=Math.max(M.train?1:0,att.hp-Math.max(.6,Dk.p.dmg*(def.buff?def.buff.dmgMul:1)*DMG_SCALE));
    burst(att.x,att.y-att.d.h*.6,Dk.p.col,14);floatText(def.x,def.y-def.d.h-8,'CONTRE !',Dk.p.col);
    sfx('special');M.hitstop=.12;M.shake=8;M.flash={col:Dk.p.col,t:.16};cheer(.6);M.cheer=1;
    if(att.hp<=0)koState(att,def);
    else{att.atk=null;downState(att);att.vx=def.f*Dk.p.knock*att.d.kres;att.vy=-300;att.y-=1;att.air=true;}
    return 'counter';
  }
  // 2) coup qui brise la garde (brk)
  if(p.breaks&&def.blocking&&!def.air&&def.st==='free'&&front){
    const Sd=animStyle(def);
    def.blocking=false;def.atk=null;setSt(def,'hit');def.hitAnim='break';def.stun=.95;def.vx=att.f*200;def.combo=1;
    def.hp=Math.max(1,def.hp-Math.max(.6,p.dmg*.5*mA*mD*DMG_SCALE));
    impactFx(def.x,cy,'#ffd166',18,'break');floatText(def.x,def.y-def.d.h-8,'GARDE BRISÉE','#ffd166');voice(def,'hurt');M.hitstop=.14;M.shake=8;M.flash={col:'#ffd166',t:.14};cheer(.5);M.cheer=1;
    if(Sd.fam==='heavy')def.vy=-80;
    return 'break';
  }

  // 3a) CONTRE : garde + arrière + endurance >= 45% → projection puissante
  if(def.blocking&&!def.air&&def.st==='free'&&front&&kind!=='grab'){
    const canCounter=def.sta>=def.staMax*.45&&def.counterArmed>0&&def.blockBackAge<50;
    if(canCounter){
      def.blocking=false;def.counterArmed=0;def.blockBackAge=99;
      def.sta=Math.max(0,def.sta-def.staMax*.25); // coût du contre
      att.atk=null;if(att.st==='atk')setSt(att,'hit');
      // Projection FORTE
      att.stun=.55;att.hitAnim='recoil';
      att.vx=def.f*520;att.vy=-380;att.y-=1;att.air=true;
      att.hp=Math.max(M.train?1:0,att.hp-Math.max(6,Math.round((def.d.kick.dmg||8)*1.1*(def.tuneDmg||1)*DMG_SCALE)));
      def.f=att.x>=def.x?1:-1;
      def.st='atk';def.stT=0;
      def.atk={kind:'kick',p:Object.assign({},def.d.kick,{su:.03,ac:.12,re:.32,dmg:Math.max(6,Math.round((def.d.kick.dmg||8)*.9)),knock:480,up:360,pose:'kick',col:'#ffd166',charged:true}),t:0,hit:true,launched:false,lt:0,fired:false,cast:false,i:0,low:false,charged:true};
      floatText(def.x,def.y-def.d.h-12,'CONTRE !','#ffd166');
      sfx('counter');voice(def,'atk');impactFx(att.x,cy,'#ffd166',18,'heavy',false);M.hitstop=.14;M.shake=9;M.flash={col:'#ffd166',t:.16};
      if(att.hp<=0)koState(att,def);
      return 'counter';
    }
  }

  // 3) garde — consomme de l’endurance ; si 0 → garde annulée
  if(def.blocking&&!def.air&&def.st==='free'&&front&&kind!=='grab'){
    const charged=!!p.charged;
    const Sa=animStyle(att),Sd=animStyle(def);
    const dmg=Math.max(.5,p.dmg*mA*mD*def.d.blockMul*DMG_SCALE*(charged?1.15:1));
    def.hp=Math.max(1,def.hp-dmg);gainUlt(att,def,dmg*.4);
    // Coût d’endurance à chaque coup reçu en garde
    if(def.sta!=null){
      def.sta=Math.max(0,def.sta-6*def.staCost*(charged?1.6:1));
      if(def.sta<=0){
        def.blocking=false;def.blockFlash=.05;
        floatText(def.x,def.y-def.d.h-8,'GARDE BRISÉE (épuisé)','#ff8a65');
        sfx('break');
      }
    }
    const attBulk=att.d.bulk||1,defBulk=def.d.bulk||1;
    const push=charged?Math.min(420,(p.knock||100)*.85*def.d.kres):Math.min(200,(p.knock||100)*.45*def.d.kres);
    if(charged&&attBulk>defBulk*1.05){
      // plus fort → garde cassée
      def.blocking=false;def.blockFlash=.05;setSt(def,'hit');def.hitAnim='break';def.stun=.5;
      def.vx=att.f*push;def.vy=Sd.fam==='heavy'?-40:-100;def.y-=1;def.air=true;
      floatText(def.x,def.y-def.d.h-8,'GARDE CASSÉE','#ffd166');
      voice(def,'hurt');M.hitstop=.12;M.shake=7;M.flash={col:'#ffd166',t:.12};
      impactFx(def.x,cy,'#ffd166',16,'break');
      return 'break';
    }
    // garde tenue (poussée plus forte si chargée)
    def.blockFlash=charged?.28:.18;def.vx=att.f*push;
    if(kind!=='projectile'&&kind!=='charge'&&kind!=='sky')att.vx=-att.f*(charged?20:40);
    const bCol=charged?'#b8e0ff':'#9fe8ff';
    impactFx(def.x+def.f*def.d.w*.5,cy,bCol,charged?12:6,'block',false);
    floatText(def.x,def.y-def.d.h-8,charged?'GARDE (poussé)':'GARDE',bCol);
    sfx(charged?'blockHard':'blockSoft');M.hitstop=charged?.08:.05;
    // léger recul vertical si défenseur léger
    if(charged&&Sd.fam!=='heavy'){def.vy=-30;def.y-=1;def.air=true;}
    return 'block';
  }
  // 4) coup au but
  const runArmor=def.running&&!def.runBack&&def.d.run.armor;
  const armored=(def.st==='atk'&&def.atk&&def.atk.p.armor)||!!runArmor;
  def.combo=def.st==='hit'?def.combo+1:1;
  let dmg=Math.max(.8,p.dmg*mA*mD*Math.pow(.85,def.combo-1)*DMG_SCALE);
  if(armored)dmg=Math.max(.6,dmg*(runArmor||.5));
  def.hp=Math.max(M.train?1:0,def.hp-dmg);gainUlt(att,def,dmg);
  const light=kind==='punch'||kind==='lpunch'||kind==='flurryhit';
  const isSp=!(kind==='punch'||kind==='kick'||kind==='lpunch'||kind==='flurryhit');
  const big=isSp&&kind!=='sweep'&&kind!=='grab'&&kind!=='upper'&&kind!=='bkick';
  M.hitstop=light?.05:(kind==='kick'?.07:(big||p.charged?0.14:0.08));
  M.shake=Math.max(M.shake,light?2:(kind==='kick'?4:(big||p.charged?10:5)));
  const ix=def.x-att.f*def.d.w*.2;
  if(p.charged)impactFx(ix,cy,col||'#ffd166',16,'launch');
  else if(big||isSp)impactFx(ix,cy,isSp?col:'#fff4c2',14,'heavy');
  else if(kind==='kick'||kind==='bkick')impactFx(ix,cy,'#fff4c2',10,'slash');
  else impactFx(ix,cy,'#fff4c2',7,'spark');
  if(big||p.charged){M.flash={col:col||'#ffd166',t:p.charged?0.14:0.1};cheer(.5);M.cheer=.9;}
  if(!light||Math.random()<.4)voice(def,'hurt');
  if(p.slow)def.slowT=p.slow;
  if(def.hp<=0){koState(def,att);return 'ko';}
  if(armored)return 'armor';
  const knock=(p.knock||100)*def.d.kres;
  if(kind==='grab'){
    const t=p.throw||'slam';
    const Sa=animStyle(att);
    if(t==='lock'){def.atk=null;setSt(def,'hit');def.hitAnim='stun';def.stun=1.0;def.vx=0;sfx('grab');}
    else if(t==='knee'){def.atk=null;setSt(def,'hit');def.hitAnim='recoil';def.stun=.6;def.vx=att.f*150;def.hover=0;M.shake=Math.max(M.shake,6);sfx('hitH');}
    else{
      def.y-=1;def.air=true;downState(def);def.hitAnim='launch';sfx('launch');
      if(t==='over'){def.x=att.x+att.f*18;def.vx=-att.f*(Sa.fam==='heavy'?260:320);def.vy=Sa.fem?-580:-520;}
      else if(t==='suplex'){def.x=att.x+att.f*18;def.vx=-att.f*240;def.vy=-680;def.rot=Math.PI;}
      else if(t==='lift'){def.x=att.x+att.f*att.d.w*.4;def.vx=att.f*(Sa.fam==='heavy'?180:250);def.vy=-820;}
      else if(t==='toss'){def.x=att.x+att.f*20;def.vx=att.f*460;def.vy=-300;}
      else if(t==='slam'){def.x=att.x+att.f*att.d.w*.6;def.vx=att.f*70;def.vy=-400;M.shake=12;sfx('thud');}
      else{def.vx=att.f*280;def.vy=-260;} // trip
      burst(def.x,def.y-40,(att.d.sp&&att.d.sp.col)||'#fff',10);
    }
    cheer(.4);M.cheer=.8;
  }else if(p.charged){
    // Projection chargée : envoie au bout du terrain, style selon l’attaquant
    const Sa=animStyle(att);
    def.atk=null;def.y-=1;def.air=true;downState(def);def.hitAnim='launch';
    let kx=knock*1.35,ky=p.up||340;
    if(Sa.fam==='heavy'){kx*=.85;ky*=.7;}
    else if(Sa.fam==='dance'||Sa.fem){kx*=1.05;ky*=1.2;}
    else if(Sa.fam==='alien'){kx*=1.15;ky*=1.1;}
    else if(Sa.fam==='stick'){kx*=1.1;ky*=.9;}
    def.vx=att.f*Math.min(780,kx);def.vy=-ky;
    impactFx(def.x,cy,(p.col||'#ffd166'),16,'launch');M.shake=Math.max(M.shake,8);
    floatText(def.x,def.y-def.d.h-10,'PROJECTION !',p.col||'#ffd166');
  }else if(def.air||isSp||def.combo>=3){
    def.vx=att.f*knock*1.1;def.vy=-(p.up||300);def.y-=1;def.air=true;downState(def);def.hitAnim='launch';
    if(p.slam)M.shake=12;
  }else{
    def.atk=null;setSt(def,'hit');def.hitAnim='recoil';def.stun=p.stun;def.vx=att.f*knock;
  }
  return 'hit';
}
function spawnProj(a,p){
  const x=a.x+a.f*(a.d.w/2+14),y=p.low?a.y-16:a.y-a.d.h*.62;
  M.proj.push({x,y,vx:a.f*p.speed,own:a,p,t:0,r:p.r||12,col:p.col,low:!!p.low});
  burst(x,y,p.col,6);
}
function enemyTargets(own){
  // listes de cibles possibles pour projectiles / foudres
  if(own===M.p){
    const t=[];if(M.e&&M.e.hp>0)t.push(M.e);if(M.e2&&M.e2.hp>0)t.push(M.e2);return t;
  }
  return [M.p];
}
function updProj(dt){
  for(let i=M.proj.length-1;i>=0;i--){
    const q=M.proj[i];q.t+=dt;q.x+=q.vx*dt;
    const tgs=enemyTargets(q.own),sg=Math.sign(q.vx);
    let dead=false;
    for(const tg of tgs){
      if(overlap({l:q.x-q.r,r:q.x+q.r,t:q.y-q.r,b:q.y+q.r},hurtRect(tg))){
        const src={x:q.x-sg*30,f:sg,d:q.own.d,buff:q.own.buff,tuneDmg:q.own.tuneDmg};
        if(applyHit(src,tg,q.p,'projectile')!=='none'){dead=true;break;}
      }
    }
    if(q.x<-30||q.x>W+30)dead=true;
    if(dead)M.proj.splice(i,1);
  }
}
function updFx(dt){    // foudres retardées (Foudre de Shango…)
  for(let i=M.fx.length-1;i>=0;i--){
    const f=M.fx[i];f.t+=dt;
    if(!f.done&&f.t>=f.delay){
      f.done=true;sfx('hitH');M.shake=Math.max(M.shake,7);M.flash={col:f.p.col,t:.12};
      for(const tg of enemyTargets(f.own)){
        if(Math.abs(tg.x-f.x)<f.p.rad&&tg.y>=GROUND-70){
          applyHit({x:f.x-30*f.own.f,f:f.own.f,d:f.own.d,buff:f.own.buff,tuneDmg:f.own.tuneDmg},tg,f.p,'sky');
        }
      }
      burst(f.x,GROUND-10,f.p.col,14);
    }
    if(f.t>f.delay+.3)M.fx.splice(i,1);
  }
}
function onLand(a){
  if(a.st==='free')a.vx*=.2;
  if(a.st==='down'||a.st==='ko'){sfx('thud');M.shake=Math.max(M.shake,3);}
}

/* Cible « derrière l'adversaire ». Si l'adversaire est acculé au bord, il n'y a pas de place derrière
   lui : avant, la cible était ramenée DANS l'adversaire (le personnage fonçait dessus et restait
   bloqué). On écarte alors l'adversaire du mur juste assez pour pouvoir passer réellement derrière. */
function revTarget(a,b){
  const gap=(a.d.w+b.d.w)*.6,lo=LEFTB+a.d.w/2,hi=RIGHTB-a.d.w/2;
  let t=b.x-b.f*gap;
  if(t<lo||t>hi){
    const over=t<lo?lo-t:t-hi;
    b.x=clamp(b.x+(t<lo?over:-over),LEFTB+b.d.w/2,RIGHTB-b.d.w/2);
    t=clamp(b.x-b.f*gap,lo,hi);
  }
  return t;
}
function isBehind(a,b){return (a.x-b.x)*b.f<0;}
function startDodge(a,b,reverse){
  const cost=reverse?a.staMax*.70:(12*a.staCost);
  if(a.sta<cost){floatText(a.x,a.y-a.d.h-8,'Fatigué !','#8ecae6');return;}
  a.sta-=cost;
  a.blocking=false;a.crouching=false;a.charge=0;a.running=false;a.vx=0;a.vy=0;
  a.st='dodge';a.stT=0;a.inv=.36;
  const S=animStyle(a),col=(a.d.sp&&a.d.sp.col)||'#19d3c5';
  if(reverse){
    // Prise à revers : se placer CLAIREMENT derrière l’adversaire, avec 3 façons d'y arriver
    a.dodgeType='reverse';a.dodgeAnim=S.fam;
    const mode=pickDodgeMode(a,S);a.dodgeMode=mode;
    a.dodgeOx=b.x;
    a.dodgeFrom=a.x;
    // derrière = côté opposé au face de l’adversaire — bridé aux limites du ring, sinon un
    // adversaire acculé au bord envoyait la cible hors-scène et le mouvement semblait "bloqué"
    a.dodgeTo=revTarget(a,b); // derrière b
    // côté de l’arc : passer par le côté libre
    a.dodgeSide=(a.x<b.x?1:-1);
    a.y=GROUND;a.air=false;a.rot=0;a.teleFade=0;
    let lab;
    if(mode==='teleport'){
      a.dodgeArc=null;a.dodgeH=0;a.dodgeDur=.30;
      lab='TÉLÉPORTATION !';
    }else if(mode==='leap'){
      a.dodgeArc='y';a.dodgeDur=.40;
      a.dodgeH=S.fam==='dance'?100:(S.fam==='alien'?85:70);
      lab=({dance:'VOLE DERRIÈRE !',striker:'SAUT À REVERS !'}[S.fam])||'SAUT DERRIÈRE !';
    }else{ // circle
      a.dodgeArc='z';a.dodgeDur=S.fam==='heavy'?.52:.44;
      a.dodgeH=S.fam==='serpent'?22:12;
      lab=({heavy:'CONTOUR !',wrestle:'HANCHE REVERS !',serpent:'GLISSE DERRIÈRE !',stick:'PAS CIRCULAIRE !'}[S.fam])||'CONTOURNEMENT !';
    }
    a.dodgeT=a.dodgeDur;
    floatText(a.x,a.y-a.d.h-12,lab,col);
    if(mode==='teleport'){sfx('dodgeRev');burst(a.x,a.y-40,col,14);M.flash={col,t:.08};}
    else{sfx('dodgeRev');burst(a.x,a.y-40,col,10);M.flash={col,t:.1};}
  }else{
    // Esquive SUR PLACE : hanche uniquement, pas de recul, avec un léger biais de côté qui
    // change à chaque déclenchement pour que l'animation ne soit jamais identique deux fois de suite
    a.dodgeType='side';a.dodgeAnim=S.fam;
    a.dodgeSide2=Math.random()<.5?1:-1;
    a.dodgeDur=S.fam==='heavy'?.30:(S.fam==='dance'?.20:.24);
    a.dodgeT=a.dodgeDur;
    a.vx=0;a.vy=0;a.air=false;a.rot=0;
    sfx('dodge');burst(a.x,a.y-a.d.h*.5,col,4);
  }
  if(a.human){edge.dodge=0;}
}
function freeState(a,b,it,dt){
  const sp=a.d.spd*(a.buff?a.buff.spdMul:1)*(a.slowT>0?.5:1)*(a.tuneSpd||1),R=a.d.run;
  // Esquive : relâchement rapide = esquive latérale ; maintien = prise à revers.
  // On suit la durée RÉELLE d'appui (dodgeHoldT) au lieu de ne juger qu'à l'instant du clic :
  // ainsi, si le joueur continue d'appuyer, la prise à revers se déclenche dès que les conditions
  // (proximité, endurance) deviennent vraies, même si elles ne l'étaient pas pile au moment du clic —
  // avant, un appui maintenu trop tôt (hors de portée) ne redonnait jamais sa chance ensuite.
  if(it.dodgeHold&&a.st==='free'&&!a.air){
    a.dodgeHoldT=(a.dodgeHoldT||0)+dt;
    const dist=Math.abs(b.x-a.x),close=dist<(a.d.w+b.d.w)*.95+90; // portée allongée : plus tolérant sur la distance
    if(a.dodgeHoldT>=.12&&close&&a.sta>=a.staMax*.70){startDodge(a,b,true);a.dodgeHoldT=0;return;}
  }else if(a.dodgeHoldT){
    // Bouton relâché sans avoir atteint la prise à revers : esquive latérale simple de secours
    if(a.st==='free'&&!a.air)startDodge(a,b,false);
    a.dodgeHoldT=0;
  }
  if(!a.air){
    a.f=b.x>=a.x?1:-1;
    // Garde : nécessite de l’endurance (>0)
    a.blocking=!!it.block&&a.sta>0;
    if(it.block&&a.sta<=0){a.blocking=false;if(a.human&&Math.random()<.02)floatText(a.x,a.y-a.d.h-6,'ÉPUISÉ','#8ecae6');}
    // Contre : garde + arrière + endurance >= 45%
    if(a.blocking){
      a.vx*=Math.max(0,1-dt*10);
      const back=it.dir!==0&&it.dir!==a.f;
      const canCounter=a.sta>=a.staMax*.45;
      if(back&&canCounter){
        // maintien arrière pendant la garde = contre armé
        a.blockBackAge=(a.blockBackAge>50?0:a.blockBackAge)+dt;
        a.counterArmed=.2; // maintenu tant que arrière + garde
      }else if(back&&!canCounter){
        a.blockBackAge=99;a.counterArmed=0;
      }else{
        a.blockBackAge=99;a.counterArmed=0;
      }
    }else{
      a.blockBackAge=99;a.counterArmed=0;
    }
    if(!a.blocking){
      a.crouching=!!it.crouch;
      // Charge uniquement si on ne se déplace pas (point 8)
      a.charge=(it.dir===0?(it.charge||0):0);
      const back=it.dir!==0&&it.dir!==a.f;
      if(a.crouching){a.vx*=Math.max(0,1-dt*12);}
      else{
        const runOn=!!it.run&&it.dir!==0,fwd=it.dir===a.f;
        a.running=runOn;a.runBack=runOn&&!fwd;
        a.vx=it.dir*(runOn?Math.min(sp*(fwd?R.mul:R.mul*.85),480):sp*(back?.8:1));
        // prise : il faut COURIR vers l'adversaire et le toucher
        const dist=Math.abs(b.x-a.x),contact=(a.d.w+b.d.w)*.42+16+(R.reach||0);
        if(runOn&&fwd&&dist<contact&&canGrab(b)&&a.grabCd<=0){startClinch(a,b);return;}
        if(it.jump){a.vy=-JUMP*a.d.jump;a.vx=(it.jumpDir||it.dir)*sp*.95;a.y-=1;a.air=true;if(a.human)edge.jump=0;sfx('jump');return;}
      }
      const mod=a.crouching?'crouch':(back?'back':null);
      if(it.ult&&a.ult>=100){startUltRush(a,b);return;}
      if(it.brk)startAtk(a,'brk');
      else if(it.chargedPunch)startAtk(a,'punch',null,mod,null,true);
      else if(it.chargedKick)startAtk(a,'kick',null,mod,null,true);
      else if(it.punch)startAtk(a,'punch',null,mod);
      else if(it.kick)startAtk(a,'kick',null,mod);
      else if(it.special&&a.spCd<=0)startAtk(a,'special');
    }
  }else{
    if(it.chargedPunch)startAtk(a,'punch',null,null,null,true);
    else if(it.chargedKick)startAtk(a,'kick',null,null,null,true);
    else if(it.punch)startAtk(a,'punch');else if(it.kick)startAtk(a,'kick');
  }
}
function atkState(a,b,it,dt){
  const A=a.atk,p=A.p,su=p.su,T=A.kind==='special'?p.type:null;
  let active=false,done=false;
  if(A.kind==='clinch'){
    A.t+=dt;a.vx=0;
    if(b.st!=='held'){setSt(a,'free');a.atk=null;return;}
    if(it&&it.ult&&a.ult>=100){startUlt(a,b);return;}
    if(it&&it.special){b.canEsc=false;startAtk(a,'gsp');return;}
    if(it&&(it.punch||it.kick)){          // choix de la projection : direction + poing ou pied
      const fwd=it.dir!==0&&it.dir===a.f,bck=it.dir!==0&&it.dir!==a.f;
      b.canEsc=false;startAtk(a,'gsp',null,null,a.d.gm[(it.punch?'p':'k')+(fwd?'f':(bck?'b':'n'))]);return;
    }
    if(A.t>=A.hold){releaseHeld(b,a);setSt(a,'free');a.atk=null;}
    return;
  }
  if(A.kind==='ult'){ultState(a,b,dt);return;}
  if(A.kind==='ultrush'){ultRushState(a,b,dt);return;}
  A.t+=dt;
  if(A.kind==='gsp'&&b.st==='held'){
    b.holdT=Math.max(b.holdT,.8);
    const lf=(p.throw==='over'||p.throw==='suplex'||p.throw==='lift')?60:28;b.hover=Math.min(lf,lf*A.t/su);
  }
  if(T==='leap'){
    if(!A.launched&&A.t>=su){A.launched=true;a.vy=-p.vy;a.vx=a.f*p.vx;a.y-=1;a.air=true;}
    if(A.launched&&!a.air){A.lt+=dt;a.vx*=Math.max(0,1-dt*10);}
    active=A.launched&&a.air;
    done=A.launched&&!a.air&&A.lt>=p.re;
  }else if(T==='flurry'){
    const n=p.hits.length;
    if(A.i<n&&A.t>=p.hits[A.i]){
      const last=A.i===n-1;A.i++;
      if(!a.air)a.vx=a.f*p.lunge;
      sfx('swing');
      if(overlap(hitRect(a,p),hurtRect(b))){
        applyHit(a,b,last?Object.assign({},p,{dmg:p.last}):Object.assign({},p,{knock:60,stun:.3}),last?'flurry':'flurryhit');
      }
    }
    if(!a.air)a.vx*=Math.max(0,1-dt*5);
    active=A.t>=p.hits[0]&&A.t<p.hits[n-1]+.1;
    done=A.t>=p.hits[n-1]+p.re;
  }else{
    active=A.t>=su&&A.t<su+p.ac;
    done=A.t>=su+p.ac+p.re;
    if(!a.air){
      if(T==='charge'){a.vx=active?a.f*p.dash:(A.t<su?0:a.vx*Math.max(0,1-dt*8));}
      else if(p.lunge&&active){a.vx=a.f*p.lunge;}
      else if(A.t>=su+p.ac)a.vx*=Math.max(0,1-dt*10);
    }
    if(T==='projectile'&&!A.fired&&A.t>=su){A.fired=true;spawnProj(a,p);}
    if(T==='sky'&&!A.cast&&A.t>=su){A.cast=true;M.fx.push({x:b.x,t:0,delay:p.delay,own:a,p,done:false});}
    if(T==='buff'&&!A.cast&&A.t>=su){
      A.cast=true;a.buff={t:p.dur,dmgMul:p.dmgMul||1,defMul:p.defMul||1,spdMul:p.spdMul||1,col:p.col};
      if(p.heal)a.hp=Math.min(a.hpMax,a.hp+p.heal*DMG_SCALE);
      floatText(a.x,a.y-a.d.h-8,'AURA !',p.col);burst(a.x,a.y-a.d.h*.5,p.col,16);
    }
  }
  // traînée colorée des coups spéciaux et des enchaînements
  if(p.col&&A.kind!=='punch'&&A.kind!=='kick'&&A.kind!=='sweep'&&(active||T==='buff')){
    const hr=hitRect(a,p);
    M.parts.push({x:(hr.l+hr.r)/2+(Math.random()-.5)*20,y:(hr.t+hr.b)/2+(Math.random()-.5)*30,vx:-a.f*40,vy:-20,life:.3,max:.3,col:p.col,sz:3.5});
  }
  const melee=T!=='projectile'&&T!=='sky'&&T!=='buff'&&T!=='counter'&&T!=='flurry';
  if(melee&&active&&!A.hit){
    if(overlap(hitRect(a,p),hurtRect(b))){
      const res=applyHit(a,b,p,A.kind==='gsp'?'grab':(A.kind==='special'?T:A.kind));
      if(res!=='none'){A.hit=true;if(NORMALS.includes(A.kind))a.chainOK=true;if(T==='charge'&&!p.through)A.t=su+p.ac;}
    }
  }
  // enchaînement : si le coup a touché, on peut annuler la fin dans le coup suivant
  if(A.hit&&NORMALS.includes(A.kind)&&A.t>=su+p.ac*.4&&it){
    const back=it.dir!==0&&it.dir!==a.f,mod=it.crouch?'crouch':(back?'back':null);
    if(it.punch){startAtk(a,'punch',null,mod);return;}
    if(it.kick){startAtk(a,'kick',null,mod);return;}
  }
  if(a.st==='atk'&&done){if(A.kind==='gsp'&&b.st==='held')releaseHeld(b,a);setSt(a,'free');a.atk=null;}
}
function updateFighter(a,b,it,dt){
  a.anim+=dt;a.stT+=dt;
  if(a.spCd>0)a.spCd-=dt;
  if(a.grabCd>0)a.grabCd-=dt;
  if(a.cbufT>0){a.cbufT-=dt;if(a.cbufT<=0)a.cbuf='';}
  if(a.blockFlash>0)a.blockFlash-=dt;
  if(a.inv>0)a.inv-=dt;
  if(a.revBlinkT>0)a.revBlinkT-=dt;
  if(a.slowT>0)a.slowT-=dt;
  if(a.buff){a.buff.t-=dt;if(a.buff.t<=0)a.buff=null;}
  // Régénération d’endurance (plus rapide si agile / pas en action)
  if(a.sta<a.staMax&&a.st==='free'&&!a.blocking){
    const regen=(a.d.spd>250?28:18)*dt;
    a.sta=Math.min(a.staMax,a.sta+regen);
  }
  a.air=a.y<GROUND-.5||a.vy<0;
  if(a.air){a.vy+=GRAV*dt;a.y+=a.vy*dt;if(a.y>=GROUND){a.y=GROUND;a.vy=0;a.air=false;onLand(a);}}
  a.blocking=false;a.crouching=false;a.charge=0;a.running=false;a.runBack=false;
  if(a.st!=='held'&&a.hover>0)a.hover=0;
  switch(a.st){
    case 'free':freeState(a,b,it,dt);break;
    case 'atk':atkState(a,b,it,dt);break;
    case 'dodge':
      a.dodgeT-=dt;a.inv=Math.max(a.inv,a.dodgeT+.05);
      if(a.dodgeType==='reverse'&&a.dodgeMode==='teleport'){
        // Téléportation : disparition sur place, puis réapparition instantanée derrière l'adversaire
        const total=a.dodgeDur||.30,half=.42;
        let u=1-Math.max(0,a.dodgeT)/total;
        // On vise la position ACTUELLE de l'adversaire (pas celle du déclenchement) tant qu'on n'a
        // pas encore réapparu, pour être certain d'arriver bien derrière lui même s'il a bougé.
        if(u<half){a.dodgeTo=revTarget(a,b);}
        if(u<half){
          a.x=a.dodgeFrom;a.y=GROUND;a.air=false;a.rot=0;
          a.teleFade=Math.min(1,u/half);a.dodgeGhost=0;
        }else{
          if(a.teleFade>0){burst(a.dodgeTo,a.y-30,(a.d.sp&&a.d.sp.col)||'#19d3c5',12);M.flash={col:(a.d.sp&&a.d.sp.col)||'#19d3c5',t:.06};}
          a.teleFade=Math.max(0,1-(u-half)/(1-half));
          a.x=a.dodgeTo;a.y=GROUND;a.air=false;a.rot=0;
        }
        if(a.dodgeT<=0){
          a.x=a.dodgeTo;a.y=GROUND;a.air=false;a.vx=0;a.vy=0;a.rot=0;a.teleFade=0;a.dodgeGhost=0;
          a.f=(b.x>=a.x?1:-1);clampF(a);
          setSt(a,'free');a.dodgeType=null;a.dodgeAnim=null;a.dodgeMode=null;
          if(isBehind(a,b)){a.inv=Math.max(a.inv,1.5);a.revBlinkT=1.5;} // invincibilité 1,5s UNIQUEMENT si on est bien derrière l'adversaire
          burst(a.x,a.y-20,(a.d.sp&&a.d.sp.col)||'#19d3c5',10);
          sfx('dodge');
        }
      }else if(a.dodgeType==='reverse'){
        const total=a.dodgeDur||.44;
        let u=1-Math.max(0,a.dodgeT)/total;
        // On recale la cible sur la position ACTUELLE de l'adversaire tant que le mouvement n'est
        // pas presque fini (85%) : garantit d'arriver derrière lui « à coup sûr » même s'il se
        // déplace pendant la manœuvre. On fige la cible sur la dernière ligne droite pour éviter
        // un saut visuel brusque juste avant l'arrivée.
        if(u<.85){a.dodgeTo=revTarget(a,b);}
        // smoothstep puis ease out pour arriver net derrière
        u=u*u*(3-2*u);
        const side=a.dodgeSide||1;
        const h=a.dodgeH||70;
        const isCircle=a.dodgeMode==='circle';
        // Le contournement s'écarte bien plus largement sur le côté (vraie boucle au sol tout
        // autour de l'adversaire) ; le saut reste une trajectoire plus directe et aérienne, par-dessus.
        const bow=isCircle?.62:.35;
        const midX=(a.dodgeFrom+a.dodgeTo)/2+side*Math.abs(a.dodgeTo-a.dodgeFrom)*bow;
        // Bézier quadratique From -> mid -> To
        const o=1-u;
        const prevX=a.x;
        a.x=o*o*a.dodgeFrom+2*o*u*midX+u*u*a.dodgeTo;
        if(isCircle){
          // Foulées au sol (deux petits rebonds) plutôt qu'un grand saut : on longe le sol en
          // courbant largement autour de l'adversaire au lieu de passer par-dessus lui.
          a.y=GROUND-Math.abs(Math.sin(Math.PI*u*2))*h;
          a.air=false;
          a.rot=Math.sin(Math.PI*u)*0.14*side; // penche dans le virage, pas de flip
        }else{
          a.y=GROUND-Math.sin(Math.PI*u)*h;
          a.air=a.y<GROUND-1;
          a.rot=Math.sin(Math.PI*u)*0.35*side;
        }
        a.vx=0;a.vy=0;
        // traînée : petit décalage visuel opposé au sens du déplacement, pour lisibilité du mouvement
        a.dodgeGhost=clamp((prevX-a.x)*2.2,-16,16);
        if(a.dodgeT<=0){
          a.x=a.dodgeTo;a.y=GROUND;a.air=false;a.vx=0;a.vy=0;a.rot=0;a.dodgeGhost=0;
          // face à l’adversaire (derrière lui, position actuelle)
          a.f=(b.x>=a.x?1:-1);clampF(a);
          setSt(a,'free');a.dodgeType=null;a.dodgeAnim=null;a.dodgeMode=null;
          if(isBehind(a,b)){a.inv=Math.max(a.inv,1.5);a.revBlinkT=1.5;} // invincibilité 1,5s UNIQUEMENT si on est bien derrière l'adversaire
          burst(a.x,a.y-20,(a.d.sp&&a.d.sp.col)||'#19d3c5',8);
          sfx('dodge');
        }
      }else{
        // Sur place : hanche uniquement, aucun déplacement X, léger flou de mouvement sur le côté engagé
        a.vx=0;a.vy=0;a.y=GROUND;a.air=false;
        const w=Math.sin(a.stT*14)*Math.sin(Math.min(1,a.stT*8)*Math.PI);
        a.rot=w*0.14;
        a.dodgeGhost=-(a.dodgeSide2||1)*10*Math.abs(w);
        if(a.dodgeT<=0){setSt(a,'free');a.dodgeType=null;a.dodgeAnim=null;a.dodgeMode=null;a.rot=0;a.dodgeGhost=0;}
      }
      break;
    case 'hit':
      a.vx*=Math.max(0,1-dt*(a.hitAnim==='break'?5:7));
      if(a.hitAnim==='break')a.rot=Math.sin(a.stT*22)*.15;
      if(a.stT>=a.stun){setSt(a,'free');a.combo=0;a.hitAnim=null;a.rot=0;}
      break;
    case 'down':
      if(!a.air){a.lie+=dt;a.vx*=Math.max(0,1-dt*8);if(a.lie>.8){setSt(a,'free');a.inv=.5;a.combo=0;}}
      break;
    case 'ko':if(!a.air)a.vx*=Math.max(0,1-dt*8);break;
    case 'win':a.vx=0;break;
    case 'held':a.vx=0;a.holdT-=dt;a.escClock+=dt;
      if(it&&it.esc&&a.canEsc){escapeGrab(a,b);break;}
      if(a.holdT<=0){setSt(a,'free');a.hover=0;a.inv=.35;}break;
  }
  const lying=a.st==='down'||a.st==='ko';
  if(a.st!=='dodge')a.rot+=((lying?-Math.PI/2:0)-a.rot)*Math.min(1,dt*(lying?10:14));
  a.x=clamp(a.x+a.vx*dt,LEFTB+a.d.w/2,RIGHTB-a.d.w/2);
}
function clampF(a){a.x=clamp(a.x,LEFTB+a.d.w/2,RIGHTB-a.d.w/2);}
function separate(a,b){
  if(Math.abs(a.y-b.y)>60)return;
  if(a.st==='down'||a.st==='ko'||b.st==='down'||b.st==='ko'||a.st==='held'||b.st==='held')return;
  if((a.st==='atk'&&(a.atk.p.through||a.atk.kind==='ult'||a.atk.kind==='ultrush'))||(b.st==='atk'&&(b.atk.kind==='ult'||b.atk.kind==='ultrush')))return;
  if((a.st==='atk'&&a.atk.p.through)||(b.st==='atk'&&b.atk.p.through))return;
  const min=(a.d.w+b.d.w)*.42,dx=b.x-a.x,ad=Math.abs(dx);
  if(ad>=min)return;
  const dir=dx===0?a.f:Math.sign(dx),push=min-ad,wa=b.d.bulk/(a.d.bulk+b.d.bulk);
  a.x-=dir*push*wa;b.x+=dir*push*(1-wa);clampF(a);clampF(b);
  const lo=dir>0?a:b,hi=dir>0?b:a;
  if(hi.x-lo.x<min-.5){hi.x=lo.x+min;clampF(hi);if(hi.x-lo.x<min-.5){lo.x=hi.x-min;clampF(lo);}}
}

