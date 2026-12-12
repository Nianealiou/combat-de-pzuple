'use strict';
/* ---------- Pose et dessin d'un combattant (poupée articulée) ---------- */
function rgba(h,a){const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
function ik(sx,sy,tx,ty,l1,l2,bend){
  let dx=tx-sx,dy=ty-sy,dist=Math.hypot(dx,dy);const max=l1+l2-.01;
  if(dist>max){const k=max/dist;dx*=k;dy*=k;dist=max;tx=sx+dx;ty=sy+dy;}
  if(dist<Math.abs(l1-l2)+.01)dist=Math.abs(l1-l2)+.01;
  const a=(l1*l1-l2*l2+dist*dist)/(2*dist),hh=Math.sqrt(Math.max(0,l1*l1-a*a)),ux=dx/dist,uy=dy/dist;
  return {ex:sx+ux*a-uy*hh*bend,ey:sy+uy*a+ux*hh*bend,tx,ty};
}
function computePose(a){
  const air=a.y<GROUND-1,st=a.st,bob=Math.sin(a.anim*4);
  let lean=0,hipY=-56,fF={x:16,y:0},fB={x:-14,y:0},hF={x:24,y:-98},hB={x:12,y:-88};
  if(st==='free'){
    if(air){hipY=-52;fF={x:16,y:-22};fB={x:-10,y:-12};hF={x:26,y:-100};hB={x:16,y:-92};}
    else if(a.blocking){hipY=-50;lean=-.05;hF={x:20,y:-102};hB={x:26,y:-92};fF={x:20,y:0};fB={x:-16,y:0};}
    else if(a.crouching){hipY=-24;lean=.55;hF={x:36,y:-58};hB={x:22,y:-50};fF={x:26,y:0};fB={x:-24,y:0};}
    else if(a.charge>0){hipY=-50;lean=-.05;hF={x:-8-6*a.charge,y:-92};hB={x:-14,y:-84};fF={x:22,y:0};fB={x:-20,y:0};}
    else if(a.running){
      const ph=a.anim*16,k=a.d.run.kind,sn=Math.sin(ph),cs=Math.cos(ph);
      lean=.32;hipY=-52;fF={x:14+sn*22,y:-Math.max(0,cs)*16};fB={x:-14-sn*22,y:-Math.max(0,-cs)*16};hF={x:18+sn*10,y:-84};hB={x:6-sn*10,y:-84};
      if(a.runBack){lean=-.12;hF={x:10,y:-92};hB={x:0,y:-88};}
      else switch(k){
        case 'charge':lean=.55;hipY=-46;fF={x:18+sn*10,y:-Math.max(0,cs)*10};fB={x:-16-sn*10,y:-Math.max(0,-cs)*10};hF={x:40,y:-84};hB={x:36,y:-92};break;
        case 'stomp':lean=.42;hipY=-48;hF={x:34,y:-80};hB={x:28,y:-72};fF={x:16+sn*12,y:-Math.max(0,cs)*12};fB={x:-14-sn*12,y:-Math.max(0,-cs)*12};break;
        case 'dash':lean=.4;hipY=-54;hF={x:24+sn*6,y:-94};hB={x:2,y:-92};break;
        case 'bob':hipY=-52-Math.abs(sn)*8;lean=.2;break;
        case 'glide':{const sw=Math.sin(a.anim*7);lean=.2+sw*.15;hipY=-42;fF={x:20+sw*20,y:0};fB={x:-16-sw*20,y:0};hF={x:22+sw*10,y:-70};hB={x:8-sw*10,y:-58};break;}
        case 'lunge':lean=.35;hipY=-50;hF={x:44,y:-86};hB={x:20,y:-84};break;
        case 'leap':hipY=-52-Math.abs(sn)*22;fF={x:22,y:-16-Math.abs(sn)*18};fB={x:-14,y:-10-Math.abs(sn)*14};lean=.3;break;
        case 'pounce':lean=.7;hipY=-36;hF={x:36,y:-50};hB={x:30,y:-44};fF={x:22+sn*14,y:-Math.max(0,cs)*10};fB={x:-14-sn*14,y:-Math.max(0,-cs)*10};break;
        case 'crawl':lean=.85;hipY=-30;hF={x:38,y:-30};hB={x:30,y:-26};fF={x:20+sn*12,y:0};fB={x:-14-sn*12,y:0};break;
      }
    }
    else if(Math.abs(a.vx)>20){const ph=a.anim*11;
      fF={x:16+Math.sin(ph)*15,y:-Math.max(0,Math.cos(ph))*9};fB={x:-14-Math.sin(ph)*15,y:-Math.max(0,-Math.cos(ph))*9};
      hipY=-56-Math.abs(Math.sin(ph))*2;lean=.06*Math.sign(a.vx*a.f);}
    else{
      const ph=a.anim;
      hipY=-56+bob*1.2;hF={x:24,y:-98+bob*1.5};hB={x:12,y:-88+bob*1.5};
      switch(a.d.stance){
        case 'bounce':{const s7=Math.sin(ph*7);hipY=-54-Math.abs(s7)*4;fF={x:18+s7*3,y:-Math.abs(s7)*3};fB={x:-16-s7*3,y:0};hF={x:28,y:-102};hB={x:18,y:-96};break;}
        case 'ginga':{const s3=Math.sin(ph*3);hipY=-46;lean=.12*s3;fF={x:16+s3*15,y:0};fB={x:-14-s3*15,y:0};hF={x:22+s3*8,y:-84};hB={x:10-s3*8,y:-70};break;}
        case 'sumo':{const s2=Math.max(0,Math.sin(ph*1.6));hipY=-44;fF={x:24,y:0};fB={x:-24,y:-s2*12};hF={x:30,y:-84};hB={x:26,y:-76};break;}
        case 'low':hipY=-48;lean=.2+bob*.02;hF={x:36,y:-76+bob*2};hB={x:30,y:-68};fF={x:22,y:0};fB={x:-20,y:0};break;
        case 'wide':hipY=-50;fF={x:22,y:0};fB={x:-22,y:0};hF={x:26,y:-92};hB={x:14,y:-90};break;
        case 'upright':hipY=-58;fF={x:12,y:0};fB={x:-10,y:0};hF={x:26,y:-106+bob};hB={x:10,y:-96+bob};break;
        case 'open':hipY=-54;hF={x:30,y:-100};hB={x:6,y:-96};break;
        case 'sway':{const s25=Math.sin(ph*2.5);hipY=-50;lean=.1*s25;fF={x:14+s25*8,y:0};fB={x:-14-s25*8,y:0};hF={x:26,y:-96+s25*4};hB={x:14,y:-92-s25*4};break;}
        case 'stick':hipY=-54;hF={x:32,y:-90};hB={x:20,y:-86};break;
      }
    }
  }else if(st==='atk'){
    const A=a.atk,p=A.p,su=p.su,T=A.kind==='special'?p.type:null;
    if(air){hipY=-52;fF={x:16,y:-22};fB={x:-10,y:-12};}
    if(A.low){hipY=-28;lean=.4;fF={x:26,y:0};fB={x:-24,y:0};hF={x:32,y:-56};hB={x:20,y:-50};}
    const f0=fF,h0=hF,b0=hB,l0=lean;let e;
    if(A.kind==='clinch'||A.kind==='ult'||A.kind==='ultrush')e=1;
    else if(T==='leap'){
      if(!A.launched)e=-.3*Math.min(1,A.t/su);else if(a.air)e=1;else e=Math.max(0,1-A.lt/p.re);
    }else if(T==='flurry'){
      const lt=p.hits[p.hits.length-1]+.1;
      e=A.t<p.hits[0]?-.3*(A.t/p.hits[0]):(A.t<lt?.5+.5*Math.sin(A.t*38):Math.max(0,1-(A.t-lt)/p.re));
    }else if(A.t<su*.6)e=-.3*(A.t/(su*.6));
    else if(A.t<su)e=-.3+1.3*((A.t-su*.6)/(su*.4));
    else if(A.t<su+p.ac)e=1;
    else e=Math.max(0,1-(A.t-su-p.ac)/p.re);
    switch(A.kind==='ult'?(A.t<.75?'up':(A.ultPose||'punch')):(A.kind==='ultrush'?A.rushPose:(p.pose||A.kind))){
      case 'punch':{
        const tgt={x:22+Math.max(p.reach,50)*1.05,y:A.low?-58:-98};
        if(T==='flurry'&&Math.floor(A.t*19)%2){hB=pl(b0,tgt,e);}else hF=pl(h0,tgt,e);
        lean=l0+.14*e;break;}
      case 'kick':fF=pl(f0,{x:14+Math.max(p.reach,60)*.78,y:-64},e);lean=l0-.2*e;break;
      case 'upper':hF=pl(h0,{x:30,y:-130},e);hB=pl(b0,{x:14,y:-92},e);lean=l0-.1*e;hipY=-56+6*e;break;
      case 'sweep':fF=pl(f0,{x:14+p.reach*.78,y:-8},e);hipY=-28;lean=.25-.3*e;break;
      case 'push':hF=pl(h0,{x:44,y:-88},e);hB=pl(b0,{x:40,y:-98},e);lean=.28*e;break;
      case 'grab':hF=pl(h0,{x:46,y:-92},e);hB=pl(b0,{x:42,y:-76},e);lean=.2*e;break;
      case 'cast':hF=pl(h0,{x:52,y:-96},e);hB=pl(b0,{x:46,y:-90},e);lean=-.05*e;break;
      case 'up':hF=pl(h0,{x:18,y:-134},e);hB=pl(b0,{x:-6,y:-130},e);lean=-.08*e;break;
      case 'counter':hipY=-48;lean=.06;hF=pl(h0,{x:34,y:-88},Math.min(1,e+.6));hB=pl(b0,{x:30,y:-78},Math.min(1,e+.6));break;
      case 'spin':fF=pl(f0,{x:14+Math.max(p.reach,60)*.78,y:-70},e);lean=-.55*e;hF=pl(h0,{x:10,y:-50},e);hB=pl(b0,{x:-6,y:-56},e);hipY=-52;break;
      case 'knee':fF=pl(f0,{x:34,y:-56},e);fB=pl(fB,{x:-6,y:-18},e);lean=.12*e;hF=pl(h0,{x:34,y:-100},e);break;
      case 'flykick':fF=pl(f0,{x:48,y:-46},e);fB=pl(fB,{x:-4,y:-30},e);lean=-.4*e;hF=pl(h0,{x:6,y:-70},e);break;
      /* --- Nouvelles poses innovantes --- */
      case 'whirl':{ // tornade : corps penché, jambes et bras en cercle
        const ang=e*6.28;fF=pl(f0,{x:20+Math.cos(ang)*28,y:-40+Math.sin(ang)*22},e);
        fB=pl(fB,{x:-12-Math.cos(ang)*22,y:-20-Math.sin(ang)*18},e);
        hF=pl(h0,{x:10+Math.sin(ang)*30,y:-90+Math.cos(ang)*20},e);
        hB=pl(b0,{x:-8-Math.sin(ang)*20,y:-70},e);lean=-.3*e;hipY=-50;break;}
      case 'axe': // coup de hache vertical (pied ou main)
        fF=pl(f0,{x:10+20*e,y:-110*e},e);hF=pl(h0,{x:20,y:-120*e},e);
        lean=-.15*e;hipY=-56+10*e;break;
      case 'cross': // crochet croisé avec rotation du buste
        hF=pl(h0,{x:48,y:-90},e);hB=pl(b0,{x:-20,y:-100},e);
        lean=.35*e;fF={x:22,y:0};fB={x:-18,y:-8*e};break;
      case 'cartwheel': // roue / cartwheel attack
        lean=-.9*e;hipY=-30-40*e;
        fF=pl(f0,{x:30,y:-80*e},e);fB=pl(fB,{x:-20,y:-60*e},e);
        hF=pl(h0,{x:20,y:-20},e);hB=pl(b0,{x:-10,y:-10},e);break;
      case 'elbow': // coude montant
        hF=pl(h0,{x:38,y:-120},e);hB=pl(b0,{x:20,y:-70},e);
        lean=.25*e;hipY=-52;break;
      case 'double': // double paume / double poing
        hF=pl(h0,{x:50,y:-96},e);hB=pl(b0,{x:44,y:-92},e);
        lean=.18*e;break;
      case 'backflip': // salto arrière + coup
        lean=-.7*e;hipY=-40-50*e;
        fF=pl(f0,{x:8,y:-90*e},e);fB=pl(fB,{x:-8,y:-70*e},e);
        hF=pl(h0,{x:6,y:-40},e);hB=pl(b0,{x:-10,y:-30},e);break;
      case 'serpent': // ondulation basse style serpent / silat
        lean=.6*e;hipY=-36;
        hF=pl(h0,{x:42,y:-50},e);hB=pl(b0,{x:30,y:-40},e);
        fF={x:28,y:0};fB={x:-22,y:-6*e};break;
      case 'hammer': // marteau à deux mains
        hF=pl(h0,{x:30,y:-130},e);hB=pl(b0,{x:24,y:-128},e);
        lean=-.2*e;hipY=-50;break;
      case 'blade': // taille d’arc (bâton / lame)
        hF=pl(h0,{x:20+40*e,y:-110+30*e},e);hB=pl(b0,{x:10,y:-80},e);
        lean=.1*e;fF={x:18,y:0};break;
    }
  }else if(st==='dodge'){
    const fam=a.dodgeAnim||'martial',rev=a.dodgeType==='reverse',t=a.stT;
    let u=rev?1-Math.max(0,a.dodgeT)/(a.dodgeDur||.45):1-Math.max(0,a.dodgeT)/(a.dodgeDur||.26);
    u=u*u*(3-2*u); // smoothstep
    const s=Math.sin(u*Math.PI),side=a.dodgeSide||1;
    if(rev){
      if(a.dodgeMode==='teleport'){
        // Pose neutre et resserrée : l'effet vient surtout du fondu (teleFade) et de l'éclat
        lean=0;hipY=-52-s*10;fF={x:12,y:-2};fB={x:-12,y:-2};hF={x:14,y:-98};hB={x:-4,y:-94};
      }else if(a.dodgeArc==='y'){
        // Vol / salto contrôlé
        lean=(-.25-0.55*s)*side;
        hipY=-48-s*(fam==='dance'?44:30);
        fF={x:14+8*s,y:-18-28*s};fB={x:-12-6*s,y:-12-20*s};
        hF={x:18+10*s*side,y:-92-10*s};hB={x:4-8*s*side,y:-86};
        if(fam==='alien'){hipY=-56-s*36;lean=0;hF={x:16,y:-108};hB={x:-4,y:-104};}
      }else{
        // Contournement hanche / glisse
        lean=.45*s*side;
        hipY=-48-s*6;
        fF={x:18+14*s*side,y:-s*4};fB={x:-18-12*s*side,y:0};
        hF={x:28+8*s*side,y:-90};hB={x:20,y:-82};
        if(fam==='serpent'){lean=.65*s*side;hipY=-34-s*8;hF={x:40,y:-52};hB={x:28,y:-44};fF={x:30,y:0};}
        if(fam==='heavy'){lean=.22*s*side;hipY=-46;hF={x:34,y:-84};hB={x:28,y:-78};}
        if(fam==='wrestle'){lean=.4*s*side;hipY=-44;hF={x:36,y:-80};}
      }
    }else{
      // Sur place : oscillation de hanche lisible ; le sens (dodgeSide2) change à chaque
      // déclenchement pour varier l'animation au lieu de toujours pencher du même côté
      const w=(a.dodgeSide2||1)*Math.sin(t*14)*Math.sin(Math.min(1,t*8)*Math.PI); // attaque/relâche
      if(fam==='dance'){lean=w*.4;hipY=-52-Math.abs(w)*8;fF={x:18+w*8,y:0};fB={x:-16-w*8,y:0};hF={x:24+w*10,y:-98};hB={x:10-w*8,y:-90};}
      else if(fam==='heavy'){lean=w*.14;hipY=-50;fF={x:20,y:0};fB={x:-22,y:0};hF={x:26,y:-90};hB={x:20,y:-86};}
      else if(fam==='serpent'){lean=.35+w*.2;hipY=-36;fF={x:28,y:0};fB={x:-22,y:0};hF={x:38,y:-54};hB={x:26,y:-46};}
      else if(fam==='alien'){lean=w*.18;hipY=-58-Math.abs(w)*4;fF={x:12,y:-4};fB={x:-12,y:-4};hF={x:18,y:-106};hB={x:2,y:-102};}
      else if(fam==='stick'){lean=w*.2;hipY=-54;fF={x:16,y:0};fB={x:-14,y:0};hF={x:32+w*8,y:-92};hB={x:18,y:-88};}
      else{lean=w*.28;hipY=-54-Math.abs(w)*3;fF={x:18+w*5,y:0};fB={x:-16-w*5,y:0};hF={x:14+w*12,y:-98};hB={x:8-w*6,y:-92};}
    }
  }else if(st==='held'){lean=-.2;hipY=-54;hF={x:10,y:-96};hB={x:-6,y:-90};fF={x:16,y:-8};fB={x:-14,y:-4};
  }else if(st==='hit'){
    const ha=a.hitAnim||'recoil';
    if(ha==='break'){lean=-.55;hipY=-50;hF={x:-18,y:-100};hB={x:-28,y:-80};fF={x:26,y:0};fB={x:-22,y:-6};}
    else if(ha==='stun'){lean=.1;hipY=-54;hF={x:8,y:-90};hB={x:-4,y:-86};fF={x:14,y:0};fB={x:-12,y:0};}
    else{lean=-.35;hipY=-54;hF={x:-4,y:-98};hB={x:-16,y:-84};fF={x:22,y:0};fB={x:-20,y:0};}
  }
  else if(st==='down'||st==='ko'){hF={x:16,y:-70};hB={x:0,y:-64};fF={x:10,y:-30};fB={x:-16,y:-14};}
  else if(st==='win'){
    hipY=-56+bob*2;
    if(a.d.win==='bow'){lean=.5*Math.min(1,a.stT*2);hipY=-52;hF={x:24,y:-60};hB={x:14,y:-56};}
    else if(a.d.win==='flex'){hF={x:34,y:-112+bob*3};hB={x:-14,y:-112-bob*3};}
    else{hF={x:24,y:-128+bob*4};hB={x:-4,y:-126-bob*4};}
  }
  const hr=a.d.head;
  const hip={x:-lean*12,y:hipY};
  const sh={x:hip.x+Math.sin(lean)*40,y:hip.y-Math.cos(lean)*40};
  const hd={x:sh.x+Math.sin(lean)*(hr+5),y:sh.y-Math.cos(lean)*(hr+5)};
  return {hip,sh,hd,fF,fB,hF,hB,hr};
}
const _shadeCache=new Map();
function shadeCol(col,k){ // éclaircit ou assombrit pour effet 3D (cache)
  if(!col||col[0]!=='#')return col;
  const key=col+'|'+k;
  let out=_shadeCache.get(key);
  if(out)return out;
  let r,g,b;
  if(col.length===7){
    const n=parseInt(col.slice(1),16);r=(n>>16)&255;g=(n>>8)&255;b=n&255;
  }else{r=g=b=128;}
  const f=v=>Math.max(0,Math.min(255,Math.round(v+(k>0?(255-v)*k:v*k))));
  out='rgb('+f(r)+','+f(g)+','+f(b)+')';
  if(_shadeCache.size>400)_shadeCache.clear();
  _shadeCache.set(key,out);
  return out;
}
function seg(c,x1,y1,x2,y2,w,col){
  c.lineCap='round';c.lineJoin='round';
  if(GFX.q<=0){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    return;
  }
  // Cylindre 3D : ombre + corps + reflet
  const dx=x2-x1,dy=y2-y1,ln=Math.hypot(dx,dy)||1;
  const px=-dy/ln,py=dx/ln;
  // ombre portée du membre
  c.strokeStyle=shadeCol(col,-.42);c.lineWidth=w+2.2;
  c.beginPath();c.moveTo(x1+px*.8,y1+py*.8);c.lineTo(x2+px*.8,y2+py*.8);c.stroke();
  // corps
  c.strokeStyle=col;c.lineWidth=w;
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  // reflet (côté lumière)
  if(GFX.q>=1){
    c.strokeStyle=shadeCol(col,.4);c.lineWidth=Math.max(1.1,w*.36);
    c.beginPath();c.moveTo(x1-px*1.15,y1-py*1.15);c.lineTo(x2-px*1.15,y2-py*1.15);c.stroke();
  }
  // fin reflet brillant haute qualité
  if(GFX.q>=2&&w>5){
    c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=Math.max(.8,w*.16);
    c.beginPath();c.moveTo(x1-px*1.6,y1-py*1.6);c.lineTo(x2-px*1.6,y2-py*1.6);c.stroke();
  }
}
function legDraw(c,I,hx,hy,w,L){
  const wideLeg=L.legs==='wide'?1.3:1;
  const top=(L.legs==='full'||L.legs==='wide'||L.legs==='short')?L.bottom:L.skin;
  const low=(L.legs==='full'||L.legs==='wide')?L.bottom:L.skin;
  seg(c,hx,hy,I.ex,I.ey,w*(L.legs==='short'?1.15:wideLeg),top);
  seg(c,I.ex,I.ey,I.tx,I.ty,w*.9*wideLeg,low);
  const sh=L.shoes||'barefoot',fc=L.feet||'#2b241d';
  if(sh==='boots'){
    seg(c,I.ex+(I.tx-I.ex)*.55,I.ey+(I.ty-I.ey)*.55,I.tx,I.ty,w*.98,fc);
    seg(c,I.tx-1,I.ty,I.tx+10,I.ty,w*.86,fc);
  }else if(sh==='sneakers'){
    seg(c,I.tx-1,I.ty,I.tx+10,I.ty,w*.88,fc);
    seg(c,I.tx-1,I.ty+2,I.tx+10,I.ty+2,2.2,'#f4ecd8');
  }else if(sh==='sandals'){
    seg(c,I.tx,I.ty,I.tx+9,I.ty,w*.78,L.skin);
    seg(c,I.tx-1,I.ty+2,I.tx+9.5,I.ty+2,2.2,fc);
    seg(c,I.tx+1,I.ty-4,I.tx+5,I.ty+1,1.6,fc);
  }else if(sh==='wraps'){
    seg(c,I.ex+(I.tx-I.ex)*.45,I.ey+(I.ty-I.ey)*.45,I.tx,I.ty,w*.92,fc);
    seg(c,I.tx,I.ty,I.tx+9,I.ty,w*.78,L.skin);
    seg(c,I.tx+1,I.ty-1,I.tx+6,I.ty+1,2.2,fc);
  }else{
    seg(c,I.tx,I.ty,I.tx+9,I.ty,w*.78,L.skin);
  }
}
function armDraw(c,I,sx,sy,w,L){
  const hasSleeve=L.topStyle==='gi'||L.topStyle==='tunic'||L.topStyle==='armor';
  const upperCol=hasSleeve?(L.top||L.topF||L.skin):L.skin;
  seg(c,sx,sy,I.ex,I.ey,w,upperCol);
  seg(c,I.ex,I.ey,I.tx,I.ty,w*.92,L.skin);
  circ(c,I.tx,I.ty,w*.68,L.glove||L.skin);
  if(L.glove)seg(c,I.ex+(I.tx-I.ex)*.5,I.ey+(I.ty-I.ey)*.5,I.tx,I.ty,w*.95,L.glove);
}
function hairBack(c,a,hd,hr,L){
  c.fillStyle=L.hair;
  switch(L.hs){
    case 'long':c.beginPath();c.ellipse(hd.x-hr*.75,hd.y+hr*.9,hr*.6,hr*1.6,.12,0,7);c.fill();break;
    case 'braids':for(let i=0;i<3;i++){const sw=Math.sin(a.anim*5+i)*2;seg(c,hd.x-hr*.5,hd.y-hr*.1+i*4,hd.x-hr*1.15-i*3+sw,hd.y+hr*1.7+i*3,3.4,L.hair);circ(c,hd.x-hr*1.15-i*3+sw,hd.y+hr*1.7+i*3,2,L.beads||L.accent);}break;
    case 'dreads':for(let i=0;i<4;i++){const sw=Math.sin(a.anim*4+i)*2.4;seg(c,hd.x-hr*.4,hd.y-hr*.3+i*3.2,hd.x-hr*1.3-i*2.5+sw,hd.y+hr*1.85+i*2.5,3.8,L.hair);}break;
    case 'pony':seg(c,hd.x-hr*.7,hd.y-hr*.6,hd.x-hr*1.9,hd.y+hr*.2+Math.sin(a.anim*6)*3,4.2,L.hair);break;
    case 'afro':circ(c,hd.x-2,hd.y-hr*.3,hr*1.35,L.hair);break;
  }
}
function drawHeadShape(c,hd,hr,L){
  const ht=L.headType||'oval';
  c.fillStyle=L.skin;
  if(ht==='square'){
    c.beginPath();c.roundRect?c.roundRect(hd.x-hr*.95,hd.y-hr*1.02,hr*1.9,hr*2.02,hr*.38):c.rect(hd.x-hr*.95,hd.y-hr*1.02,hr*1.9,hr*2.02);c.fill();
  }else if(ht==='round'){
    circ(c,hd.x,hd.y,hr*1.08,L.skin);
  }else if(ht==='angular'){
    c.beginPath();c.moveTo(hd.x-hr*.85,hd.y-hr*.85);c.lineTo(hd.x+hr*.92,hd.y-hr*.75);
    c.lineTo(hd.x+hr*.85,hd.y+hr*.45);c.lineTo(hd.x+hr*.15,hd.y+hr*1.12);
    c.lineTo(hd.x-hr*.78,hd.y+hr*.55);c.closePath();c.fill();
  }else{
    c.beginPath();c.ellipse(hd.x,hd.y,hr*.96,hr*1.06,0,0,7);c.fill();
  }
}
function drawEyes(c,a,hd,hr,L){
  const ec=L.eyeColor||'#111111',es=L.eyeStyle||'normal';
  if(a.st==='hit'||a.st==='ko'){seg(c,hd.x+3,hd.y-1,hd.x+8,hd.y-1,1.6,'#111111');return;}
  if(es==='glow'){
    circ(c,hd.x+hr*.46,hd.y-hr*.06,2.8,ec);
    circ(c,hd.x+hr*.46,hd.y-hr*.06,1.2,'#ffffff');
    seg(c,hd.x+1.5,hd.y-5.5,hd.x+8.5,hd.y-3,1.8,'#111111');
  }else if(es==='fierce'){
    c.fillStyle='#ffffff';c.beginPath();c.ellipse(hd.x+hr*.44,hd.y-hr*.04,3.1,1.6,0,0,7);c.fill();
    circ(c,hd.x+hr*.5,hd.y-hr*.04,1.6,ec);
    seg(c,hd.x+1.5,hd.y-6,hd.x+8.5,hd.y-2.2,2,'#111111');
  }else if(es==='calm'){
    seg(c,hd.x+hr*.25,hd.y-hr*.04,hd.x+hr*.7,hd.y-hr*.04,1.8,ec);
    seg(c,hd.x+2,hd.y-4.5,hd.x+8,hd.y-4.5,1.3,'#111111');
  }else if(es==='wide'){
    circ(c,hd.x+hr*.44,hd.y-hr*.06,2.8,'#ffffff');
    circ(c,hd.x+hr*.48,hd.y-hr*.06,1.6,ec);
    seg(c,hd.x+2,hd.y-6.2,hd.x+8,hd.y-5.2,1.3,'#111111');
  }else{
    circ(c,hd.x+hr*.45,hd.y-hr*.05,1.9,ec);
    seg(c,hd.x+2,hd.y-5,hd.x+8,hd.y-3,1.5,'#111111');
  }
}
function drawPuppet(c,a){
  const d=a.d,L=d.look,s=d.h/120,bk=d.bulk,P=computePose(a),fem=!!L.f;
  const musMul=L.muscle==='slim'?.86:(L.muscle==='muscular'?1.15:(L.muscle==='ripped'?1.28:1));
  const lw=9*Math.sqrt(bk)*Math.sqrt(musMul)*(fem?.92:1);
  const aw=7.5*Math.sqrt(bk)*musMul*(fem?.92:1);
  const tw=22*bk*(.88+musMul*.12)*(fem?.84:1);
  const lie=Math.min(1,Math.abs(a.rot)/(Math.PI/2));
  const hgt=Math.max(0,GROUND-a.y);
  if(!window.__noShadow&&GFX.q>=0){
    const sa=.22*Math.max(0,1-hgt/200)*(GFX.q>=2?.38:.28);
    c.fillStyle='rgba(0,0,0,'+sa+')';
    c.beginPath();c.ellipse(a.x+(a.f||1)*2,GROUND+2,d.w*(.52+lie*.55)*(1+hgt/400),6.5+lie*3,0,0,7);c.fill();
  }
  c.save();
  if(a.inv>0&&Math.floor(a.inv*20)%2)c.globalAlpha=.5;
  c.translate(a.x,a.y-lie*10-(a.hover||0));c.scale(a.f*s,s);c.rotate(a.rot);
  c.lineCap='round';c.lineJoin='round';
  if(a.revBlinkT>0&&Math.floor(a.revBlinkT*8)%2){
    const rc=(d.sp&&d.sp.col)||L.accent||'#ffffff';
    c.fillStyle=rgba(rc,.26);c.beginPath();c.ellipse(0,-64,46,86,0,0,7);c.fill();
    c.strokeStyle=rgba(rc,.6);c.lineWidth=2.6;c.beginPath();c.ellipse(0,-64,46,86,0,0,7);c.stroke();
  }
  if(d.boss){
    const col=d.ult?d.ult.col:'#a855f7',pu=.5+.5*Math.sin(a.anim*6);
    c.fillStyle=rgba(col,.12+.1*pu);c.beginPath();c.ellipse(0,-72,52+8*pu,90+6*pu,0,0,7);c.fill();
    c.strokeStyle=rgba(col,.25+.2*pu);c.lineWidth=2;c.beginPath();c.ellipse(0,-72,48+10*pu,86+8*pu,0,0,7);c.stroke();
    for(let i=0;i<5;i++){const an=a.anim*2.5+i*1.26,rr=40+Math.sin(a.anim*3+i)*8;
      circ(c,Math.cos(an)*rr,-70+Math.sin(an)*rr*.4,2.2,i%2?col:'#ffffff');}
  }
  if(a.st==='atk'&&a.atk&&a.atk.kind==='special'){
    const A=a.atk,g=clamp(A.t/(A.p.su||.2),0,1),act=A.t>=A.p.su?1:0;
    c.fillStyle=rgba(A.p.col,.18+.22*g+.12*act);c.beginPath();c.ellipse(0,-64,34+18*g+10*act,70+10*g,0,0,7);c.fill();
  }
  if(a.buff){const pu=.5+.5*Math.sin(a.anim*8);c.fillStyle=rgba(a.buff.col,.16+.12*pu);c.beginPath();c.ellipse(0,-64,40+6*pu,78,0,0,7);c.fill();}
  if(a.charge>0){c.strokeStyle=rgba('#ffd166',.3+.5*a.charge);c.lineWidth=3+3*a.charge;c.beginPath();c.ellipse(0,-64,26+18*a.charge,68,0,0,7);c.stroke();}
  if(a.slowT>0){c.fillStyle='rgba(168,218,220,.28)';c.beginPath();c.ellipse(0,-62,36,76,0,0,7);c.fill();}
  const {hip,sh,hd,hr}=P;
  const armF=ik(sh.x+2,sh.y+4,P.hF.x,P.hF.y,22,22,1),armB=ik(sh.x-2,sh.y+4,P.hB.x,P.hB.y,22,22,1);
  const legF=ik(hip.x+3,hip.y,P.fF.x,P.fF.y,30,30,-1),legB=ik(hip.x-3,hip.y,P.fB.x,P.fB.y,30,30,-1);
  hairBack(c,a,hd,hr,L);
  armDraw(c,armB,sh.x-2,sh.y+4,aw,L);
  legDraw(c,legB,hip.x-3,hip.y,lw,L);
  // tronc 3D (volume + morphologie sumo/musculature + vêtement)
  {
    const tx0=hip.x,ty0=hip.y,tx1=sh.x,ty1=sh.y;
    const mdx=tx1-tx0,mdy=ty1-ty0,ml=Math.hypot(mdx,mdy)||1;
    const nx=-mdy/ml,ny=mdx/ml;
    seg(c,tx0,ty0,tx1,ty1,tw,L.skin);
    if(bk>=1.35){circ(c,(tx0+tx1)*.5+2,(ty0+ty1)*.5+6,tw*.54,L.skin);}
    if(GFX.q>=1){
      c.strokeStyle=shadeCol(L.skin,.25);c.lineWidth=tw*.45;c.lineCap='round';
      c.beginPath();c.moveTo(tx0-nx*tw*.18,ty0-ny*tw*.18);c.lineTo(tx1-nx*tw*.18,ty1-ny*tw*.18);c.stroke();
    }
    const ts=L.topStyle||(L.top?'tunic':(fem?'crop':'none'));
    const tc=L.top||L.topF||L.accent;
    if(ts==='tunic'||ts==='gi'||ts==='armor'){
      seg(c,tx0+mdx*.08,ty0+mdy*.08,tx1,ty1,tw+1.4,tc);
      if(ts==='gi'){seg(c,tx1-3,ty1-4,tx0+mdx*.35,ty0+mdy*.35,3,'#f4ecd8');}
      if(ts==='armor'){circ(c,sh.x+2,sh.y,tw*.36,shadeCol(tc,.22));}
    }else if(ts==='crop'){
      seg(c,tx0+mdx*.45,ty0+mdy*.45,tx1,ty1,tw+1,tc);
    }
    if(L.paint&&GFX.q>=1){for(let k=0;k<3;k++){const u=.3+k*.22,px=tx0+mdx*u,py=ty0+mdy*u;seg(c,px-tw*.34,py+2,px+tw*.34,py-3,2.6,k===1?'#111111':L.paint);}}
    if(L.belt||L.bottom)seg(c,tx0,ty0,tx0+mdx*.2,ty0+mdy*.2,tw+2.5,L.belt||L.bottom);
    if(GFX.q>=1){
      circ(c,sh.x,sh.y,tw*.28,(ts!=='none'&&ts!=='crop')?tc:L.skin);
      circ(c,hip.x,hip.y,tw*.22,L.belt||L.bottom||L.skin);
    }
  }
  if(L.beads)for(let i=0;i<5;i++)circ(c,sh.x-tw*.36+i*tw*.18,sh.y+2+Math.sin(i/4*Math.PI)*5,1.9,L.beads);
  if(L.legs==='skirt'||L.legs==='mawashi'||L.legs==='kilt'){
    const sway=Math.sin(a.anim*6)*2-a.vx*.02,len=L.legs==='mawashi'?20:(fem?36:30);
    c.fillStyle=L.bottom;c.beginPath();c.moveTo(hip.x-12*bk,hip.y-4);c.lineTo(hip.x+12*bk,hip.y-4);
    c.lineTo(hip.x+15*bk+sway,hip.y+len);c.lineTo(hip.x-15*bk+sway,hip.y+len);c.closePath();c.fill();
    rect(c,hip.x-12*bk,hip.y-4,24*bk,4,L.accent||L.belt||L.bottom);
  }
  // tête + yeux + coiffures + barbe + couvre-chefs
  if(L.hs==='alien'){
    c.fillStyle=L.skin;c.beginPath();c.ellipse(hd.x,hd.y-2,hr,hr*1.25,0,0,7);c.fill();
    c.fillStyle='#0a0620';c.beginPath();c.ellipse(hd.x+6,hd.y,6.5,3.6,.5,0,7);c.ellipse(hd.x-4,hd.y,5.5,3.2,.5,0,7);c.fill();
    seg(c,hd.x-3,hd.y-hr*1.2,hd.x-9,hd.y-hr*1.2-15,1.6,L.skin);seg(c,hd.x+4,hd.y-hr*1.2,hd.x+10,hd.y-hr*1.2-14,1.6,L.skin);
    circ(c,hd.x-9,hd.y-hr*1.2-16,3,L.accent);circ(c,hd.x+10,hd.y-hr*1.2-15,3,L.accent);
  }else{
    drawHeadShape(c,hd,hr,L);
    if(L.mask){circ(c,hd.x,hd.y,hr+.5,L.mask);c.fillStyle='#ffffff';c.beginPath();c.ellipse(hd.x+hr*.45,hd.y-hr*.1,3.2,2.2,0,0,7);c.fill();seg(c,hd.x,hd.y-hr,hd.x,hd.y-hr*.2,2,L.accent||'#ffd166');}
    if(!L.mask&&L.hs!=='bald'&&L.hs!=='afro'){
      c.fillStyle=L.hair;c.beginPath();c.arc(hd.x,hd.y,hr+.6,Math.PI*1.05,Math.PI*2.05);c.closePath();c.fill();
    }
    if(L.hs==='fade'){c.fillStyle=L.hair;c.beginPath();c.arc(hd.x,hd.y-2,hr*.95,Math.PI*1.15,Math.PI*1.95);c.closePath();c.fill();}
    if(L.hs==='mohawk'){c.fillStyle=L.hair;c.beginPath();c.ellipse(hd.x-1,hd.y-hr-3,hr*.45,5.5,-.1,0,7);c.fill();}
    if(L.hs==='spiky'){c.fillStyle=L.hair;for(let i=-2;i<=2;i++)seg(c,hd.x+i*3,hd.y-hr*.8,hd.x+i*4.2,hd.y-hr-6,2.8,L.hair);}
    if(L.hs==='knot')circ(c,hd.x-3,hd.y-hr-4,5,L.hair);
    if(L.hs==='bun')circ(c,hd.x-hr*.3,hd.y-hr-3,hr*.42,L.hair);
    if(!L.mask&&L.facialHair&&L.facialHair!=='none'){
      if(L.facialHair==='stubble'){c.fillStyle=rgba(L.hair,.35);c.beginPath();c.arc(hd.x+1,hd.y+1,hr*.9,0,Math.PI*.85);c.fill();}
      else if(L.facialHair==='goatee'){seg(c,hd.x+hr*.2,hd.y+hr*.65,hd.x+hr*.45,hd.y+hr*1.15,4,L.hair);}
      else if(L.facialHair==='beard'){c.fillStyle=L.hair;c.beginPath();c.ellipse(hd.x+hr*.25,hd.y+hr*.78,hr*.62,hr*.75,0,0,7);c.fill();}
      else if(L.facialHair==='mustache'){seg(c,hd.x+hr*.2,hd.y+hr*.32,hd.x+hr*.85,hd.y+hr*.42,2.6,L.hair);}
    }
    if(L.band){seg(c,hd.x-hr,hd.y-hr*.35,hd.x+hr,hd.y-hr*.35,4,L.band);seg(c,hd.x-hr,hd.y-hr*.35,hd.x-hr-11,hd.y-hr*.35+6+Math.sin(a.anim*8)*2,3,L.band);}
    if(L.hat==='fur'){c.fillStyle='#6b4a2a';c.beginPath();c.ellipse(hd.x-1,hd.y-hr*.5,hr*1.2,hr*.85,0,Math.PI,0);c.fill();seg(c,hd.x-hr*1.15,hd.y-hr*.45,hd.x+hr*1.15,hd.y-hr*.45,4,'#8a6a4a');}
    if(L.hat==='wrap'||L.hat==='turban'){c.fillStyle=L.hatc||'#e9c46a';c.beginPath();c.ellipse(hd.x-2,hd.y-hr*.7,hr*1.2,hr*.75,-.15,0,7);c.fill();circ(c,hd.x-hr*1.1,hd.y-hr*.4,hr*.3,L.hatc||'#e9c46a');}
    if(L.hat==='conical'){c.fillStyle=L.hatc||'#d9b56b';c.beginPath();c.moveTo(hd.x-hr*1.5,hd.y-hr*.4);c.lineTo(hd.x,hd.y-hr*1.7);c.lineTo(hd.x+hr*1.5,hd.y-hr*.4);c.closePath();c.fill();}
    if(L.hat==='fez'){c.fillStyle=L.hatc||'#b91c1c';c.fillRect(hd.x-hr*.65,hd.y-hr*1.45,hr*1.3,hr*.85);}
    if(L.hat==='kufi'){c.fillStyle=L.hatc||'#f4ecd8';c.beginPath();c.ellipse(hd.x,hd.y-hr*.68,hr*.95,hr*.55,0,Math.PI,0);c.fill();}
    if(L.hat==='cap'){c.fillStyle=L.hatc||'#1d4ed8';c.beginPath();c.arc(hd.x,hd.y-hr*.2,hr*1.02,Math.PI,0);c.fill();seg(c,hd.x+hr*.3,hd.y-hr*.2,hd.x+hr*1.45,hd.y-hr*.1,3.2,L.hatc||'#1d4ed8');}
    if(L.paint){seg(c,hd.x+2,hd.y+3,hd.x+9,hd.y+4,1.8,L.paint);seg(c,hd.x+2,hd.y+6,hd.x+8,hd.y+7,1.8,'#111111');}
    if(L.facePaint==='scar'){seg(c,hd.x+hr*.2,hd.y-hr*.45,hd.x+hr*.6,hd.y+hr*.25,1.5,'#7f1d1d');}
    if(!L.mask)drawEyes(c,a,hd,hr,L);
  }
  legDraw(c,legF,hip.x+3,hip.y,lw,L);
  armDraw(c,armF,sh.x+2,sh.y+4,aw,L);
  if(d.did==='alien'){
    [armF,armB].forEach(arm=>{
      const dx=arm.tx-arm.ex,dy=arm.ty-arm.ey,ln=Math.hypot(dx,dy)||1,ux=dx/ln,uy=dy/ln,px=-uy,py=ux;
      c.fillStyle=L.accent;c.beginPath();
      c.moveTo(arm.tx+px*3,arm.ty+py*3);c.lineTo(arm.tx+ux*17,arm.ty+uy*17);c.lineTo(arm.tx-px*3,arm.ty-py*3);c.closePath();c.fill();
    });
    seg(c,hip.x-4,hip.y+4,hip.x-20,hip.y+28,4.4,L.skin);
    seg(c,hip.x-20,hip.y+28,hip.x-11,hip.y+48,3,L.skin);
    for(let i=0;i<3;i++)circ(c,sh.x-6+i*5,sh.y+8+i*7,2,L.accent);
  }else if(d.did==='alien2'){
    for(let i=0;i<7;i++){
      const an=-Math.PI*.9+i*(Math.PI*1.8/6),sx=hd.x+Math.cos(an)*hr*.95,sy=hd.y-2+Math.sin(an)*hr*1.15;
      seg(c,sx,sy,sx+Math.cos(an)*10,sy+Math.sin(an)*10,1.6,L.accent);
    }
  }else if(d.did==='alien3'){
    seg(c,hd.x-6,hd.y-hr*.9,hd.x-16,hd.y-hr*1.9,3.2,L.accent);
    seg(c,hd.x+7,hd.y-hr*.9,hd.x+17,hd.y-hr*1.9,3.2,L.accent);
    c.fillStyle=L.skin;c.beginPath();c.ellipse(hd.x-hr*1.1,hd.y+hr*.3,5,8,.3,0,7);c.ellipse(hd.x+hr*1.1,hd.y+hr*.3,5,8,-.3,0,7);c.fill();
    seg(c,hip.x-4,hip.y+4,hip.x-26,hip.y+34,6,L.skin);
    seg(c,hip.x-26,hip.y+34,hip.x-14,hip.y+58,4.5,L.skin);
  }
  if(L.weapon&&L.weapon!=='none'){
    const dx=armF.tx-armF.ex,dy=armF.ty-armF.ey,ln=Math.hypot(dx,dy)||1,ux=dx/ln,uy=dy/ln,wc=L.weaponCol||'#6a4a2a';
    if(L.weapon==='stick'){
      seg(c,armF.tx-ux*14,armF.ty-uy*14,armF.tx+ux*60,armF.ty+uy*60,4.6,wc);
      seg(c,armF.tx-ux*14,armF.ty-uy*14-1,armF.tx+ux*60,armF.ty+uy*60-1,1.6,shadeCol(wc,.35));
    }else if(L.weapon==='spear'){
      seg(c,armF.tx-ux*16,armF.ty-uy*16,armF.tx+ux*54,armF.ty+uy*54,3.8,wc);
      seg(c,armF.tx+ux*54,armF.ty+uy*54,armF.tx+ux*70,armF.ty+uy*70,5.2,'#cbd5e1');
    }else if(L.weapon==='blade'){
      seg(c,armF.tx-ux*6,armF.ty-uy*6,armF.tx+ux*8,armF.ty+uy*8,4.2,wc);
      seg(c,armF.tx+ux*8,armF.ty+uy*8,armF.tx+ux*48,armF.ty+uy*48-6,4.8,'#e2e8f0');
    }else if(L.weapon==='tonfa'){
      seg(c,armF.tx-ux*18,armF.ty-uy*18,armF.tx+ux*16,armF.ty+uy*16,4.4,wc);
    }else if(L.weapon==='nunchaku'){
      seg(c,armF.tx,armF.ty,armF.tx+ux*18,armF.ty+uy*18,3.8,wc);
      seg(c,armF.tx+ux*18,armF.ty+uy*18,armF.tx+ux*24,armF.ty+uy*24+16,2,'#94a3b8');
      seg(c,armF.tx+ux*24,armF.ty+uy*24+16,armF.tx+ux*36,armF.ty+uy*36+26,3.8,wc);
    }
  }
  if(a.blockFlash>0){c.strokeStyle='rgba(159,232,255,.85)';c.lineWidth=4;c.beginPath();c.arc(20,-80,48,-1,1);c.stroke();}
  c.restore();
}
/* Éclat coloré pendant la frappe */
function drawSlash(c,a){
  if(a.st!=='atk')return;
  const A=a.atk,p=A.p,T=A.kind==='special'?p.type:null;
  let act=false;
  if(T==='leap')act=A.launched&&a.air;
  else if(T==='projectile'||T==='sky'||T==='buff'||T==='counter'||T==='flurry')act=false;
  else act=A.t>=p.su&&A.t<p.su+p.ac;
  if(!act)return;
  const col=(p.col&&A.kind!=='punch'&&A.kind!=='kick'&&A.kind!=='sweep')?p.col:'#ffffff';
  const mid=a.d.h*(p.hy[0]+p.hy[1])/2;
  c.save();c.translate(a.x+a.f*(a.d.w/2),a.y-mid);c.scale(a.f,1);
  const r=p.reach*.95+8;
  c.lineCap='round';
  c.strokeStyle=rgba(col.length===7?col:'#ffffff',.55);c.lineWidth=A.kind==='special'?12:7;
  c.beginPath();c.arc(-6,0,r,-.9,.9);c.stroke();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3;c.beginPath();c.arc(-6,0,r,-.7,.7);c.stroke();
  c.restore();
}
function portrait(cnv,id){
  const c=cnv.getContext('2d'),k=cnv.height/150;
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,cnv.width/k,150);
  const f=mkFighter(id,cnv.width/k/2-4,1,true,0);f.anim=.8;
  c.save();c.translate(0,-(GROUND-140));drawFighter(c,f);c.restore();
  c.setTransform(1,0,0,1,0,0);
}
