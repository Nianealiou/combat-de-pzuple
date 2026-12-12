'use strict';
/* ---------- Caméra et profondeur ---------- */
const cam={x:400,z:1};
function updateCamera(dt){
  if(!M||M.phase==='over'){cam.z+=(1-cam.z)*Math.min(1,dt*3);cam.x+=(400-cam.x)*Math.min(1,dt*3);return;}
  const a=M.p,b=M.e;let tz,tx;
  if(M.ult&&M.ult.who){const w=M.ult.who,o=w===a?b:a;tz=w.d.boss?1.75:1.55;tx=(w.x+o.x)/2;}
  else{const d=Math.abs(a.x-b.x);tz=clamp(1.3-d/650,1,1.3);tx=(a.x+b.x)/2;}
  cam.z+=(tz-cam.z)*Math.min(1,dt*(M.ult?7:3.5));cam.x+=(tx-cam.x)*Math.min(1,dt*5);
  const half=W/2/cam.z;cam.x=clamp(cam.x,half,W-half);
}
function drawStage(c,key,t){
  const S=STAGES[key]||STAGES.alien,par=cam.x-400;
  // Ciel
  const g=c.createLinearGradient(0,-260,0,GROUND);S.sky.forEach((col,i)=>g.addColorStop(i/(S.sky.length-1),col));
  c.fillStyle=g;c.fillRect(-500,-320,1800,GROUND+320);
  // Couche lointaine : nuages (réduite selon qualité)
  if(GFX.q>=1){
    c.save();c.translate(-par*.12,0);c.globalAlpha=.2;
    const nc=GFX.q>=2?7:3;
    for(let i=0;i<nc;i++){const cx=((t*8*(.3+i*.12))+i*180)%(W+200)-100;
      c.fillStyle='#fff';c.beginPath();c.ellipse(cx,30+i*16,55+i*10,12+i*2,0,0,7);c.fill();}
    c.globalAlpha=1;c.restore();
  }
  // Décor principal
  c.save();c.translate(-par*.28,0);c.translate(400,GROUND);c.scale(1.14,1.14);c.translate(-400,-GROUND);
  S.deco(c,t);c.restore();
  // Particules d’ambiance
  if(GFX.q>=1){
    const pCol=key==='alien'||key==='space'?'#c77dff':(key==='arctique'||key==='islande'||key==='siberie'?'#e0f0ff':(key==='volcan'?'#ff6a2a':'#fff8e0'));
    c.globalAlpha=.4;
    const np=GFX.q>=2?18:8;
    for(let i=0;i<np;i++){const px=(i*97+t*(18+(i%5)*4)+par*.05)%(W+80)-40,py=GROUND-15-(i*53+t*14)%(GROUND-50);
      circ(c,px,py,1+Math.sin(t*3+i)*.7,pCol);}
    c.globalAlpha=1;
  }
  if(GFX.q>=2&&key!=='alien'&&key!=='space')saucer(c,((t*14)%1000)-100-par*.1,64,.7,t,false);
  // Sol
  const f=c.createLinearGradient(0,GROUND-20,0,H+300);f.addColorStop(0,S.floor[0]);f.addColorStop(1,S.floor[1]);
  c.fillStyle=f;c.fillRect(-500,GROUND-20,1800,H-GROUND+320);
  if(GFX.q>=1){
    c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=2;
    const step=GFX.q>=2?1:2;
    for(let i=-16;i<=24;i+=step){c.beginPath();c.moveTo(400+(i-4)*60,GROUND-20);c.lineTo(400+(i-4)*160,H+300);c.stroke();}
  }
  rect(c,-500,GROUND-20,1800,3,'rgba(0,0,0,.28)');
  if(GFX.q>=2){c.globalAlpha=.06;c.fillStyle='#fff';c.fillRect(-500,GROUND-18,1800,8);c.globalAlpha=1;}
}
function drawReflections(c,order){
  if(GFX.q<2||(M&&M.two))return; // coûteux : désactivé en perf / 2P
  window.__noShadow=true;c.save();c.beginPath();c.rect(-100,GROUND+1,1000,240);c.clip();
  c.translate(0,2*GROUND+4);c.scale(1,-1);c.globalAlpha=.13;order.forEach(f=>drawFighter(c,f));c.restore();window.__noShadow=false;
}
function drawForeground(c,t){
  if(GFX.q<=0)return;
  const par=cam.x-400,ch=(M&&M.cheer>0)?Math.min(1,M.cheer):0;
  c.save();c.translate(-par*.45,0);
  const seats=GFX.q>=2?[[10,1],[120,.8],[700,.9],[790,1.05]]:[[10,1],[790,1.05]];
  seats.forEach(([x,s],i)=>{
    const bob=Math.abs(Math.sin(t*4+i))*ch*10;c.fillStyle='rgba(8,6,20,.85)';
    c.beginPath();c.arc(x,GROUND+70-bob,30*s,0,7);c.fill();c.fillRect(x-44*s,GROUND+94-bob,88*s,80);
  });
  c.restore();
}
function drawUltFx(c,t){
  const U=M.ult;
  M.rings.forEach(r=>{const k=r.t/.9,big=r.big?1.35:1;c.strokeStyle=rgba(r.col,1-k);c.lineWidth=(8*(1-k)+2)*big;c.beginPath();c.ellipse(r.x,GROUND,(40+k*260)*big,(10+k*40)*big,0,0,7);c.stroke();if(k<.5){c.strokeStyle=rgba('#ffffff',(.5-k)*.6);c.lineWidth=2;c.beginPath();c.ellipse(r.x,GROUND,(30+k*180)*big,(8+k*28)*big,0,0,7);c.stroke();}});
  if(!U)return;
  const a=U.who,k=Math.min(1,U.t*3),o=a===M.p?M.e:M.p,isBoss=!!a.d.boss;
  // aura multicolore + rayons (plus intense pour bosses)
  c.save();c.translate(a.x,a.y-a.d.h*.55);
  const layers=isBoss?5:3,rays=isBoss?28:18;
  for(let layer=0;layer<layers;layer++){
    const cols=[U.col,'#ffffff',shadeCol(U.col,.5),shadeCol(U.col,-.2),'#ff5ee1'];
    c.globalAlpha=(.28-.05*layer)*k;c.strokeStyle=cols[layer%cols.length];c.lineWidth=(isBoss?5:4)-layer*.6;
    for(let i=0;i<rays;i++){const an=i/rays*6.283+t*(.9+layer*.25),r1=40+layer*18+((t*300+i*37)%80),r2=r1+120+layer*35;
      c.beginPath();c.moveTo(Math.cos(an)*r1,Math.sin(an)*r1);c.lineTo(Math.cos(an)*r2,Math.sin(an)*r2);c.stroke();}
  }
  // particules orbitales (plus nombreuses pour bosses)
  c.globalAlpha=.8*k;
  const nOrb=isBoss?20:12;
  for(let i=0;i<nOrb;i++){const an=t*3.5+i*.4,rr=50+Math.sin(t*5+i)*22+(isBoss?15:0);
    circ(c,Math.cos(an)*rr,Math.sin(an)*rr,2.5+Math.sin(t*9+i)*2,i%2?U.col:'#ffffff');}
  // anneaux énergétiques (bosses)
  if(isBoss){
    c.globalAlpha=.35*k;
    for(let i=0;i<3;i++){const rk=((t*1.5+i*.4)%1);c.strokeStyle=rgba(U.col,1-rk);c.lineWidth=3;
      c.beginPath();c.ellipse(0,10,30+rk*90,12+rk*25,0,0,7);c.stroke();}
  }
  c.restore();
  // flash sol
  c.fillStyle=rgba(U.col,.15*k);c.beginPath();c.ellipse(a.x,GROUND,100+k*100,20,0,0,7);c.fill();
  const A=a.atk;
  if(A&&A.kind==='ult'&&A.beam){
    const y=a.y-a.d.h*.6,x1=a.x+a.f*(a.d.w*.5),x2=o.x,l=Math.min(x1,x2),wd=Math.abs(x2-x1),w=(isBoss?36:28)+Math.sin(t*40)*10;
    const g=c.createLinearGradient(l,y,l+wd,y);g.addColorStop(0,rgba(U.col,.25));g.addColorStop(.5,rgba(U.col,.95));g.addColorStop(1,rgba('#ffffff',.95));
    c.fillStyle=rgba(U.col,.35);c.fillRect(l,y-w*2,wd,w*4);
    c.fillStyle=g;c.fillRect(l,y-w/2,wd,w);
    c.fillStyle='#ffffff';c.fillRect(l,y-w/4,wd,w/2);
    for(let i=0;i<(isBoss?14:8);i++){const px=l+wd*(i/(isBoss?14:8))+(Math.sin(t*22+i)*12),py=y+(Math.random()-.5)*w;
      circ(c,px,py,2+Math.random()*3,'#ffffff');}
  }
  // trainée de lames pour alien2
  if(isBoss&&a.id==='alien2'&&A&&A.kind==='ult'){
    c.globalAlpha=.5*k;
    for(let i=0;i<6;i++){const px=a.x+Math.sin(t*8+i)*40,py=a.y-a.d.h*.5+Math.cos(t*6+i)*30;
      c.strokeStyle=U.col;c.lineWidth=3;c.beginPath();c.moveTo(px-15,py);c.lineTo(px+15,py-8);c.stroke();}
    c.globalAlpha=1;
  }
}
function vignette(c){
  if(GFX.q<=0)return;
  const g=c.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,W*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');
  c.fillStyle=g;c.fillRect(0,0,W,H);
}
/* ---------- HUD ---------- */
function hpBar(c,x,y,w,h,f,rev){
  const r=clamp(f.hp/f.hpMax,0,1),rs=clamp(f.hpShow/f.hpMax,0,1);
  c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-3,y-3,w+6,h+6);
  const fill=(v,col)=>{c.fillStyle=col;const ww=w*v;if(rev)c.fillRect(x+w-ww,y,ww,h);else c.fillRect(x,y,ww,h);};
  fill(rs,'#fff');fill(r,r>.3?'#F5B93A':'#D4432F');
  c.strokeStyle='#F4ECD8';c.lineWidth=2;c.strokeRect(x-3,y-3,w+6,h+6);
}
function spBar(c,x,y,w,f,rev){
  const r=clamp(1-f.spCd/f.d.sp.cd,0,1),ready=r>=1;
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x,y,w,7);
  c.fillStyle=ready?(Math.floor(now*4)%2?'#F5B93A':'#fff'):'#8B5CF6';
  const ww=w*r;if(rev)c.fillRect(x+w-ww,y,ww,7);else c.fillRect(x,y,ww,7);
}
function ultBar(c,x,y,w,f,rev){
  const r=clamp(f.ult/100,0,1),ready=r>=1;
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x,y,w,6);
  c.fillStyle=ready?(Math.floor(now*6)%2?'#ffffff':'#ff9f1c'):'#d4432f';
  const ww=w*r;if(rev)c.fillRect(x+w-ww,y,ww,6);else c.fillRect(x,y,ww,6);
  if(ready)txt(c,'ULTIME',x+w/2,y+16,11,'#ff9f1c');
}
function staBar(c,x,y,w,f,rev){
  if(f.sta==null)return;
  const r=clamp(f.sta/f.staMax,0,1);
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x,y,w,5);
  c.fillStyle=r>.3?'#19d3c5':'#e04040';
  const ww=w*r;if(rev)c.fillRect(x+w-ww,y,ww,5);else c.fillRect(x,y,ww,5);
}
function drawHUD(c){
  const p=M.p,e=M.e;
  hpBar(c,20,16,340,18,p,false);hpBar(c,440,16,340,18,e,true);
  if(M.duo&&M.e2){ // seconde barre pour le duo
    const r=clamp(M.e2.hp/M.e2.hpMax,0,1);
    c.fillStyle='rgba(0,0,0,.5)';c.fillRect(440,36,340,8);
    c.fillStyle=r>.3?'#c084fc':'#D4432F';c.fillRect(440+(340*(1-r)),36,340*r,8);
    txt(c,'×2',780,30,12,'#c084fc','right');
  }
  txt(c,p.d.flag+' '+p.d.name,20,48,15,'#fff','left');txt(c,e.d.name+(M.duo?' ×2':'')+' '+e.d.flag,780,48,15,'#fff','right');
  spBar(c,20,58,110,p,false);spBar(c,670,58,110,e,true);ultBar(c,20,68,110,p,false);ultBar(c,670,68,110,e,true);
  staBar(c,20,78,110,p,false);staBar(c,670,78,110,e,true);
  if(M.ult){const U=M.ult,k=Math.min(1,U.t*4);c.fillStyle='#000';c.fillRect(0,0,W,42*k);c.fillRect(0,H-42*k,W,42*k);c.globalAlpha=k;txt(c,U.name,400,H-22,30,U.col,'center','#000');c.globalAlpha=1;}
  if(M.train)txt(c,M.demo?'DÉMONSTRATION':'ENTRAÎNEMENT',400,118,20,'#8ecae6');else txt(c,M.time===Infinity?'∞':String(Math.ceil(Math.max(0,M.time))),400,30,30,'#F5B93A');
  for(let i=0;!M.train&&i<2;i++){
    circ(c,372-i*16,50,5,M.wins[0]>i?'#F5B93A':'rgba(0,0,0,.6)');circ(c,428+i*16,50,5,M.wins[1]>i?'#F5B93A':'rgba(0,0,0,.6)');
    c.strokeStyle='#F4ECD8';c.lineWidth=1.5;c.beginPath();c.arc(372-i*16,50,5,0,7);c.stroke();c.beginPath();c.arc(428+i*16,50,5,0,7);c.stroke();
  }
  if(M.spName){c.globalAlpha=Math.min(1,M.spName.t*3);txt(c,M.spName.text,400,116,22,M.spName.col,'center','#000');c.globalAlpha=1;}
  if(M.phase==='intro'){
    if(M.pt<1.1)txt(c,'MANCHE '+M.round,400,170,54,'#F5B93A');
    else txt(c,'COMBAT !',400,170,62,'#F4ECD8','center','#D4432F');
  }else if(M.phase==='end'){
    txt(c,M.endWhy==='ko'?'K.O.':'TEMPS ÉCOULÉ',400,160,M.endWhy==='ko'?72:48,'#D4432F','center','#F4ECD8');
    if(M.pt>.9){
      const done=M.wins[0]>=2||M.wins[1]>=2;
      const msg=done?(M.wins[0]>=2?'VICTOIRE !':'DÉFAITE'):(M.roundWinner===0?'Manche gagnée':'Manche perdue');
      txt(c,msg,400,222,36,M.roundWinner===0?'#F5B93A':'#F4ECD8');
    }
  }
}
function drawTwoCenterHUD(c,SW,half){
  const mid=half, pad=Math.max(8,SW*.055), w=Math.min(SW*.72,560), h=11;
  const drawOne=(f,y,rev)=>{
    const x=(SW-w)/2;
    c.save();
    if(rev){c.translate(SW/2,y);c.rotate(Math.PI);c.translate(-SW/2,-y);}
    hpBar(c,x,y,w,h,f,false);
    // Nom + petites jauges juste sous les PV, toujours centrées.
    txt(c,(f.d.flag||'')+' '+f.d.name,SW/2,y+18,Math.max(10,SW*.022),'#fff','center','#000');
    const bw=Math.min(w*.29,170), gap=8, total=bw*3+gap*2, sx=SW/2-total/2;
    spBar(c,sx,y+28,bw,f,false);
    ultBar(c,sx+bw+gap,y+28,bw,f,false);
    staBar(c,sx+(bw+gap)*2,y+28,bw,f,false);
    c.restore();
  };
  // P2 en haut, orienté vers le centre ; P1 en bas, orientation normale.
  drawOne(M.e,mid-54,true);
  drawOne(M.p,mid+34,false);
}
function drawWorld(c){
  // dessine la scène de combat (utilisé 1x ou 2x en mode two)
  drawStage(c,M?M.stage:menuStage,now);
  if(M&&M.ult){c.fillStyle='rgba(0,0,0,'+.5*Math.min(1,M.ult.t*3)+')';c.fillRect(-500,-320,1800,H+700);}
  if(!M){saucer(c,400,110,2.2,now,true);return;}
  M.fx.forEach(f=>{
    if(!f.done){const k=f.t/f.delay;c.strokeStyle=rgba(f.p.col,.4+.5*k);c.lineWidth=4;c.beginPath();c.ellipse(f.x,GROUND-4,f.p.rad*(1.1-.3*k),12,0,0,7);c.stroke();
      c.fillStyle=rgba(f.p.col,.12+.2*k);c.beginPath();c.ellipse(f.x,GROUND-4,f.p.rad*k,9*k,0,0,7);c.fill();}
    else{c.strokeStyle=rgba(f.p.col,.9);c.lineWidth=9;c.lineJoin='round';c.beginPath();let x=f.x+(Math.random()-.5)*30;c.moveTo(x,0);
      for(let y=30;y<GROUND;y+=34){x=f.x+(Math.random()-.5)*36;c.lineTo(x,y);}c.lineTo(f.x,GROUND);c.stroke();
      c.strokeStyle='#ffffff';c.lineWidth=3;c.stroke();}
  });
  drawReferee(c,now);
  const order=[M.p,M.e];
  if(M.duo&&M.e2)order.push(M.e2);
  // ceux qui attaquent devant
  order.sort((a,b)=>(a.st==='atk'?1:0)-(b.st==='atk'?1:0));
  drawReflections(c,order);
  order.forEach(f=>drawFighter(c,f));
  drawSlash(c,M.p);drawSlash(c,M.e);if(M.e2)drawSlash(c,M.e2);drawUltFx(c,now);
  M.proj.forEach(q=>{
    const col=q.col||'#ff5ee1';
    c.fillStyle=rgba(col,.3);c.beginPath();c.ellipse(q.x-Math.sign(q.vx)*q.r,q.y,q.r*2.6,q.r*(q.low?.9:1.1),0,0,7);c.fill();
    c.fillStyle=rgba(col,.55);c.beginPath();c.arc(q.x,q.y,q.r*1.4+Math.sin(q.t*30)*2,0,7);c.fill();
    circ(c,q.x,q.y,q.r,col);circ(c,q.x,q.y,q.r*.45,'#ffffff');
  });
  M.parts.forEach(q=>{
    const k=Math.max(0,q.life/(q.max||.4));
    if(q.ring){
      c.strokeStyle=rgba(q.col||'#fff',k*.9);
      c.lineWidth=2.5+3*k;
      c.beginPath();c.arc(q.x,q.y,q.sz*(1.2+(1-k)*2.8),0,7);c.stroke();
      if(k>.5){c.strokeStyle=rgba('#ffffff',(k-.5)*.8);c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,q.sz*(1+(1-k)*2),0,7);c.stroke();}
    }else if(q.star){
      c.globalAlpha=k;
      c.fillStyle='#fff';c.strokeStyle=q.col||'#ffd166';c.lineWidth=2;
      c.beginPath();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,r=i%2===0?q.sz*k:q.sz*k*.35;
        const px=q.x+Math.cos(a)*r,py=q.y+Math.sin(a)*r;
        if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();c.fill();c.stroke();
      c.globalAlpha=1;
    }else if(q.slash||q.streak){
      c.globalAlpha=k*.85;
      c.strokeStyle=q.col;c.lineWidth=(q.slash?5:2.5)*k;c.lineCap='round';
      const len=q.slash?28:12;
      c.beginPath();
      c.moveTo(q.x-q.vx*.02,q.y-q.vy*.02);
      c.lineTo(q.x+q.vx*.01,q.y+q.vy*.01);
      c.stroke();
      c.globalAlpha=1;
    }else if(q.dust){
      c.globalAlpha=k*.5;
      c.fillStyle=q.col;c.beginPath();c.ellipse(q.x,q.y,q.sz*2*k,q.sz*k,0,0,7);c.fill();
      c.globalAlpha=1;
    }else{
      c.globalAlpha=k;
      circ(c,q.x,q.y,q.sz*k+.5,q.col);
      if(q.spark){c.fillStyle='rgba(255,255,255,'+(k*.7)+')';c.beginPath();c.arc(q.x,q.y,q.sz*k*.4,0,7);c.fill();}
      c.globalAlpha=1;
    }
  });
  M.texts.forEach(t=>txt(c,t.text,t.x,t.y,16,t.col));
  drawForeground(c,now);
  drawWeatherFx(c,now);
}
function drawSplashFallback(c,t){
  // Secours visuel uniquement pour l'introduction : ne touche pas au moteur
  // de combat. Il garantit qu'une erreur graphique ponctuelle ne laisse pas
  // l'écran entièrement noir.
  const floor=GROUND;
  const pulse=.5+.5*Math.sin(t*5);
  const ax=250+Math.sin(t*1.35)*72;
  const bx=550+Math.sin(t*1.55+1.8)*72;
  const ay=floor-Math.abs(Math.sin(t*2.2))*28;
  const by=floor-Math.abs(Math.sin(t*2.0+1))*22;

  const g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#171044');g.addColorStop(.55,'#34216b');g.addColorStop(1,'#0b0820');
  c.fillStyle=g;c.fillRect(0,0,W,H);

  // Lueurs d'arène
  c.globalAlpha=.18+.08*pulse;
  c.fillStyle='#ff7a1a';c.beginPath();c.arc(150,110,90,0,Math.PI*2);c.fill();
  c.fillStyle='#19d3c5';c.beginPath();c.arc(650,105,100,0,Math.PI*2);c.fill();
  c.globalAlpha=1;

  c.fillStyle='#251a4d';c.fillRect(0,floor-20,W,H-floor+20);
  c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;
  for(let i=-4;i<10;i++){
    c.beginPath();c.moveTo(400+i*70,floor-20);c.lineTo(400+i*150,H);c.stroke();
  }

  function fighter(x,y,flip,body,accent,phase){
    c.save();c.translate(x,y);c.scale(flip? -1:1,1);
    const kick=Math.sin(phase)*12;
    c.strokeStyle=body;c.fillStyle=body;c.lineWidth=13;c.lineCap='round';
    c.beginPath();c.moveTo(0,-88);c.lineTo(0,-38);c.stroke();
    c.beginPath();c.moveTo(0,-70);c.lineTo(30,-52);c.stroke();
    c.beginPath();c.moveTo(0,-68);c.lineTo(-27,-50);c.stroke();
    c.beginPath();c.moveTo(0,-38);c.lineTo(20+kick,-5);c.stroke();
    c.beginPath();c.moveTo(0,-38);c.lineTo(-18-kick,-5);c.stroke();
    c.fillStyle=accent;c.beginPath();c.arc(0,-105,18,0,Math.PI*2);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(6,-108,3,0,Math.PI*2);c.fill();
    c.restore();
  }

  fighter(ax,ay,false,'#e5c08a','#ff7a1a',t*6);
  fighter(bx,by,true,'#9bd8d2','#19d3c5',t*6+2);

  // Coups/étincelles au centre pour que l'intro reste vivante même en secours.
  const cx=(ax+bx)/2, cy=floor-78+Math.sin(t*9)*8;
  c.globalAlpha=.35+.45*pulse;
  c.strokeStyle='#ffc83d';c.lineWidth=5;c.beginPath();
  c.moveTo(cx-30,cy-22);c.lineTo(cx+12,cy);c.lineTo(cx-8,cy+24);c.lineTo(cx+35,cy-2);c.stroke();
  c.globalAlpha=1;
  for(let i=0;i<12;i++){
    const a=t*4+i*.52, r=34+((i*17)%28);
    const px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r;
    c.fillStyle=i%2?'#ffc83d':'#19d3c5';c.fillRect(px-2,py-2,4,4);
  }

  txt(c,'COMBAT DES PEUPLES',400,62,34,'#ffc83d','center','#160b2b');
  txt(c,'DÉMONSTRATION IA',400,103,20,'#f6ecd7','center','#160b2b');
}

function draw(){
  const c=ctx;c.setTransform(DS,0,0,DS,0,0);
  c.clearRect(0,0,(M&&M.two)?innerWidth:W,(M&&M.two)?innerHeight:H);
  // Mode 2 joueurs : le canvas remplit tout le téléphone portrait. Chaque vue occupe 80% de sa moitié.
  if(M&&M.two){
    const SW=innerWidth,SH=innerHeight,half=SH/2;
    const regionH=half*.80;
    // Dézoomé un peu : la caméra était trop rapprochée en combat à 2 (les personnages remplissaient
    // toute la bande visible). Bornes et coefficients réduits pour dégager de la marge autour d'eux.
    const z=Math.min(.96,Math.max(.78,Math.min(SW/W*1.02,regionH/H*.94)));
    const view=(cy,flip,focusX)=>{
      c.save();
      c.beginPath();c.rect(0,cy-regionH/2,SW,regionH);c.clip();
      c.translate(SW/2,cy);
      if(M.shake>.3)c.translate((Math.random()-.5)*M.shake,(Math.random()-.5)*M.shake);
      if(flip)c.rotate(Math.PI);
      c.scale(z,z);c.translate(-focusX,-250);drawWorld(c);c.restore();
    };
    // Chaque moitié a sa propre perspective : P2 regarde depuis le haut,
    // P1 depuis le bas. Le personnage contrôlé est donc toujours du côté
    // de la caméra qui lui correspond.
    view(half*.5,true,M.e.x);
    view(half+half*.5,false,M.p.x);
    c.setTransform(DS,0,0,DS,0,0);
    c.strokeStyle='#F5B93A';c.lineWidth=Math.max(2,DS*2);
    c.beginPath();c.moveTo(0,half*DS);c.lineTo(SW*DS,half*DS);c.stroke();
    if(M.phase!=='over'){
      // En 2 joueurs, toutes les jauges sont regroupées autour du centre,
      // juste au-dessus / juste au-dessous du bouton Pause. Cela évite de
      // perdre les jauges dans les bords de chaque moitié.
      drawTwoCenterHUD(c,SW,half);
    }
    return;
  }
  // Mode normal (1 joueur)
  c.save();
  if(M&&M.shake>.3)c.translate((Math.random()-.5)*M.shake,(Math.random()-.5)*M.shake);
  c.translate(W/2,270);c.scale(cam.z,cam.z);c.translate(-cam.x,-270);
  drawWorld(c);
  c.restore();
  vignette(c);
  if(M&&M.flash){c.fillStyle=rgba(M.flash.col,Math.min(.3,M.flash.t*2));c.fillRect(0,0,W,H);}
  if(M&&M.phase!=='over')drawHUD(c);
}
