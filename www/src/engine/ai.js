'use strict';
function aiParams(lvl,am){
  const t=clamp(lvl/7,0,1),L=(a,b)=>a+(b-a)*t;
  return {react:L(.75,.08),defend:clamp(L(.12,.9)+(am.defend||0),0,.95),sp:L(.12,.75)+(am.sp||0),aggr:clamp(L(.35,.95)+(am.aggr||0),.1,.98),
    combo:L(.15,.85),grab:L(.08,.6),ult:L(.2,.7),esc:L(.25,.95),dmg:L(.7,1.25),hp:L(.85,1.35),spd:L(.85,1.12)};
}
function mkFighter(id,x,f,human,lvl){
  const d=FIGHTERS[id],am=d.aiMod||{},P=human?null:aiParams(lvl||0,am),hpMax=Math.round(d.hp*(P?P.hp:1));
  // Endurance : plus de vie / plus lourd = plus d’endurance ; agiles récupèrent plus vite
  const staMax=Math.round(90+(d.hp-100)*.6+(d.bulk||1)*15+(d.kres<.7?10:0));
  const staCost=d.spd>250?.7:(d.spd<210?1.2:1); // agiles consomment moins
  return {id,d,x,y:GROUND,vx:0,vy:0,f,hp:hpMax,hpMax,hpShow:hpMax,tuneDmg:P?P.dmg:1,tuneSpd:P?P.spd:1,canEsc:false,escAt:99,escClock:0,runBack:false,st:'free',stT:0,atk:null,spCd:d.sp.cd*.3,stun:0,combo:0,
    rot:0,anim:Math.random()*6,blocking:false,crouching:false,blockFlash:0,blockBackAge:99,counterArmed:0,inv:0,human,air:false,lie:0,buff:null,slowT:0,
    charge:0,pushT:0,grabCd:0,cbuf:'',cbufT:0,chainOK:false,ult:10,holdT:0,hover:0,running:false,
    sta:staMax,staMax,staCost,dodgeT:0,dodgeType:null,
    ai:human?null:{cd:.5,dir:0,blockT:0,plan:null,run:false,P}};
}
function ensureAI(a,lvl){
  if(!a)return;
  a.human=false;
  if(!a.ai||!a.ai.P){
    const am=(a.d&&a.d.aiMod)||{};
    const P=aiParams(lvl||2,am);
    a.ai={cd:.2+Math.random()*.3,dir:0,blockT:0,plan:null,run:false,P};
    a.tuneDmg=P.dmg;a.tuneSpd=P.spd;
  }
}

/* ---------- Intelligence artificielle ---------- */
function spOK(a,b,dist){
  const p=a.d.sp,base=(a.d.w+b.d.w)/2-10;
  switch(p.type){
    case 'grab':return dist<base+p.reach;
    case 'charge':return dist>90&&dist<320;
    case 'leap':return dist>110&&dist<300;
    case 'strike':return dist<base+p.reach+(p.lunge?40:0);
    case 'projectile':return dist>(p.low?120:170);
    case 'flurry':return dist<base+p.reach+20;
    case 'sky':return dist>60;
    case 'buff':return !a.buff&&dist<280;
    case 'counter':return dist<base+70&&b.st==='atk';
  }
  return false;
}
function letterIntent(it,a,L){
  it.punch=it.kick=false;it.crouch=false;
  switch(L){
    case 'P':it.punch=true;break;case 'K':it.kick=true;break;
    case 'L':it.crouch=true;it.punch=true;break;case 'S':it.crouch=true;it.kick=true;break;
    case 'U':it.dir=-a.f;it.punch=true;break;case 'R':it.dir=-a.f;it.kick=true;break;
  }
}
function aiIntent(a,b,dt){
  const it=NEUTRAL();
  if(!a||!a.ai||!a.ai.P)return it;
  const ai=a.ai,P=ai.P;
  if(M.phase!=='fight')return it;
  if(M.train){
    if(M.dummy==='guard'&&a.st==='free')it.block=true;
    if(M.dummy!=='fight')return it;
  }
  if(a.st==='held'){if(a.canEsc&&a.escClock>=a.escAt)it.esc=true;return it;}
  if(a.st==='atk'){
    const A=a.atk;
    if(A.kind==='clinch'){                    // tient l'adversaire un instant, puis prise spéciale ou ultime
      if(ai.cw==null)ai.cw=.3+Math.random()*1.1;
      if(A.t>=ai.cw){ai.cw=null;if(a.ult>=100&&Math.random()<P.ult)it.ult=true;
        else if(Math.random()<.4)it.special=true;
        else{it.punch=Math.random()<.55;it.kick=!it.punch;const dr=Math.random();if(dr<.33)it.dir=a.f;else if(dr<.66)it.dir=-a.f;}}
      return it;
    }
    if(A.hit&&NORMALS.includes(A.kind)&&ai.plan&&Math.random()<.4+P.combo*.5){
      const nx=ai.plan[a.cbuf.length];if(nx)letterIntent(it,a,nx);
    }
    return it;
  }
  if(a.st!=='free')return it;
  ai.cd-=dt;
  const dx=b.x-a.x,dist=Math.abs(dx),to=dx>=0?1:-1;
  const base=(a.d.w+b.d.w)/2-10,rngP=base+a.d.punch.reach,rngK=base+a.d.kick.reach;
  if(ai.blockT>0){ai.blockT-=dt;if(!a.air)it.block=true;return it;}
  if(b.st==='atk'&&!a.air&&dist<rngK+50&&Math.random()<P.defend*dt*6){ai.blockT=.3+Math.random()*.3;it.block=true;return it;}
  if(ai.cd>0){it.dir=ai.dir;it.run=!!ai.run&&ai.dir===to;return it;}
  ai.cd=P.react*(.6+Math.random()*.9);
  const r=Math.random(),st=a.d.sp.type;
  if(a.ult>=100&&dist<400&&Math.random()<P.ult){it.ult=true;return it;}
  if(a.spCd<=0&&spOK(a,b,dist)&&Math.random()<P.sp+((st==='projectile'||st==='sky'||st==='buff')?.45:0)){it.special=true;ai.dir=0;return it;}
  if(dist>rngK-6){
    ai.dir=r<P.aggr?to:0;ai.run=Math.random()<.1+P.grab*.9;
    it.dir=ai.dir;it.run=!!ai.run&&ai.dir===to;
    if(r>.95&&dist>150){it.jump=true;it.dir=to;it.run=false;}
  }else{
    ai.dir=0;ai.plan=null;ai.run=false;
    if(b.blocking&&dist<=rngP+8&&r<.45)it.brk=true;             // casse la garde d'un adversaire qui se protège
    else if(b.crouching&&r<.7){it.crouch=true;if(Math.random()<.5)it.punch=true;else it.kick=true;}   // coup bas contre un adversaire baissé
    else if(r<.5){                                               // attaque, souvent avec un plan de combo
      const plan=Math.random()<P.combo?a.d.combos[Math.floor(Math.random()*a.d.combos.length)].seq:null;
      ai.plan=plan;
      letterIntent(it,a,plan?plan[0]:['P','K','P','K','U','R'][Math.floor(Math.random()*6)]);
    }
    else if(r<.58){it.crouch=true;it.kick=true;}                 // balayage
    else if(r<.5+.18*P.grab*2){ai.dir=to;ai.run=true;ai.cd=.5;}   // fonce pour attraper
    else if(r<.76)ai.dir=-to;
    else if(r<.83){it.jump=true;it.dir=-to;}
    else if(r<.9)ai.blockT=.35;
    else it.punch=true;
    if(!it.jump&&it.dir===0)it.dir=ai.dir;
    it.run=!!ai.run&&it.dir===to;
  }
  return it;
}
