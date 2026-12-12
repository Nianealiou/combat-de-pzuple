'use strict';
function txt(c,s,x,y,size,col,align,stroke){
  c.font='900 '+size+'px "Trebuchet MS",Arial,sans-serif';c.textAlign=align||'center';c.textBaseline='middle';
  c.lineWidth=size/6;c.strokeStyle=stroke||'#000';c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);
}
function tri(c,x1,y1,x2,y2,x3,y3,col){c.fillStyle=col;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();c.fill();}
function circ(c,x,y,r,col){
  // sphère 3D : lumière haut-gauche + ombre bas-droite
  if(GFX.q<=0||r<2.5){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();
    return;
  }
  const g=c.createRadialGradient(x-r*.38,y-r*.4,r*.08,x+r*.1,y+r*.15,r*1.05);
  g.addColorStop(0,shadeCol(col,.55));
  g.addColorStop(.35,col);
  g.addColorStop(.75,shadeCol(col,-.22));
  g.addColorStop(1,shadeCol(col,-.48));
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
  if(GFX.q>=2&&r>4){
    // spéculaire
    c.fillStyle='rgba(255,255,255,.28)';
    c.beginPath();c.ellipse(x-r*.28,y-r*.32,r*.28,r*.18,-.4,0,7);c.fill();
  }
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}

function saucer(c,x,y,s,t,beam){
  c.save();c.translate(x,y+Math.sin(t*2)*3);c.scale(s,s);
  if(beam){const g=c.createLinearGradient(0,10,0,GROUND);g.addColorStop(0,'rgba(180,255,230,.35)');g.addColorStop(1,'rgba(180,255,230,0)');
    c.fillStyle=g;c.beginPath();c.moveTo(-26,10);c.lineTo(26,10);c.lineTo(110,(GROUND-y)/s);c.lineTo(-110,(GROUND-y)/s);c.fill();}
  c.fillStyle='#8ee6d0';c.beginPath();c.ellipse(0,-8,26,17,0,Math.PI,0);c.fill();
  c.fillStyle='#b9c2d9';c.beginPath();c.ellipse(0,0,62,14,0,0,7);c.fill();
  c.fillStyle='#6f7aa0';c.beginPath();c.ellipse(0,6,50,7,0,0,Math.PI);c.fill();
  for(let i=-2;i<=2;i++)circ(c,i*22,2,3,((Math.floor(t*4)+i)%2)?'#ffd166':'#ff5ee1');
  c.restore();
}
const STAGES={
  togo:{sky:['#ffb454','#f2703a','#6a2c5e'],floor:['#8a4b2a','#4e2716'],deco(c,t){
    circ(c,560,250,62,'#ffe08a');
    [[120,0.9],[690,1.1]].forEach(([x,s])=>{c.fillStyle='#3a1a2e';c.fillRect(x-4*s,GROUND-120*s,8*s,100*s);
      c.beginPath();c.ellipse(x,GROUND-124*s,54*s,14*s,0,0,7);c.fill();});
    [[300,1],[420,.8]].forEach(([x,s])=>{rect(c,x-22*s,GROUND-52*s,44*s,34*s,'#3a1a2e');tri(c,x-30*s,GROUND-52*s,x+30*s,GROUND-52*s,x,GROUND-88*s,'#2a1222');});
    crowd(c,t,'#2a1222',GROUND-2,1);}},
  senegal:{sky:['#4fc3ff','#bdeaff'],floor:['#e6c78a','#a8854a'],deco(c,t){
    circ(c,180,90,40,'#fff6c0');
    rect(c,0,GROUND-64,W,44,'#1f8fc7');
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(i*70+((t*20)%70),GROUND-50);c.quadraticCurveTo(i*70+20+((t*20)%70),GROUND-58,i*70+40+((t*20)%70),GROUND-50);c.stroke();}
    c.fillStyle='#4a3020';c.beginPath();c.moveTo(640,GROUND-20);c.lineTo(626,GROUND-20);c.quadraticCurveTo(632,GROUND-100,624,GROUND-140);c.lineTo(660,GROUND-140);c.quadraticCurveTo(652,GROUND-100,658,GROUND-20);c.fill();
    [[615,-150,22],[642,-160,26],[668,-148,20]].forEach(([x,y,r])=>circ(c,x,GROUND+y,r,'#2f5a2a'));
    crowd(c,t,'#3b2418',GROUND-2,2);}},
  japon:{sky:['#3a2a6a','#e58aa0','#ffd9a8'],floor:['#7a5a3a','#3a2a1a'],deco(c,t){
    tri(c,380,GROUND-8,740,GROUND-8,560,GROUND-150,'#5a4a8a');tri(c,530,GROUND-104,590,GROUND-104,560,GROUND-150,'#f4ecd8');
    rect(c,110,GROUND-130,10,112,'#c8442b');rect(c,190,GROUND-130,10,112,'#c8442b');
    rect(c,96,GROUND-138,118,12,'#c8442b');rect(c,104,GROUND-112,102,7,'#c8442b');
    c.strokeStyle='#222';c.lineWidth=1.5;c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(400,90,800,40);c.stroke();
    for(let i=0;i<9;i++){const x=40+i*90,y=44+Math.sin(i/8*Math.PI)*22;circ(c,x,y+8,9,'#e0352b');}
    crowd(c,t,'#20142e',GROUND-2,3);}},
  chine:{sky:['#cfe3d4','#8fb8a0'],floor:['#6d6a58','#38362c'],deco(c,t){
    tri(c,-40,GROUND,220,GROUND,90,120,'#7fa38f');tri(c,160,GROUND,480,GROUND,320,80,'#6b917d');tri(c,420,GROUND,820,GROUND,640,110,'#7fa38f');
    for(let i=0;i<4;i++){const y=GROUND-30-i*36,w=100-i*18;rect(c,660-w/2*0.7,y,w*.7,30,'#b0342b');tri(c,660-w/2-8,y,660+w/2+8,y,660,y-18,'#2f2a26');}
    for(let i=0;i<8;i++)circ(c,60+i*105,50+Math.sin(t*2+i)*4,10,'#d4432f');
    crowd(c,t,'#2a2f28',GROUND-2,4);}},
  bresil:{sky:['#48b4ff','#ffe28a'],floor:['#e8c98a','#b08a4c'],deco(c,t){
    c.fillStyle='#2d6b4a';c.beginPath();c.ellipse(220,GROUND,190,120,0,Math.PI,0);c.fill();
    c.fillStyle='#3c8a5e';c.beginPath();c.ellipse(560,GROUND,150,170,0,Math.PI,0);c.fill();
    circ(c,700,80,36,'#fff2a0');
    [[80,1],[740,1.15]].forEach(([x,s])=>{c.strokeStyle='#5a3a1a';c.lineWidth=7*s;c.beginPath();c.moveTo(x,GROUND);c.quadraticCurveTo(x+16*s,GROUND-90*s,x+6*s,GROUND-150*s);c.stroke();
      c.strokeStyle='#2aa04a';c.lineWidth=5*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+6*s,GROUND-150*s);c.quadraticCurveTo(x+6*s+i*18*s,GROUND-170*s,x+6*s+i*26*s,GROUND-130*s);c.stroke();}});
    crowd(c,t,'#3a2a18',GROUND-2,5);}},
  thai:{sky:['#ff7b54','#ffcf6b'],floor:['#b58a4a','#5e4322'],deco(c,t){
    c.fillStyle='#d9a730';c.beginPath();c.moveTo(560,GROUND);c.quadraticCurveTo(540,GROUND-90,600,GROUND-130);c.quadraticCurveTo(660,GROUND-90,640,GROUND);c.fill();
    tri(c,592,GROUND-130,608,GROUND-130,600,GROUND-210,'#f2c230');
    rect(c,120,GROUND-70,110,52,'#9a3a20');tri(c,100,GROUND-70,250,GROUND-70,175,GROUND-112,'#e3b13a');tri(c,120,GROUND-70,230,GROUND-70,175,GROUND-98,'#c8442b');
    crowd(c,t,'#3a1c10',GROUND-2,6);}},
  alien:{sky:['#08051c','#2a1360'],floor:['#3b2a7a','#150d3a'],deco(c,t){
    for(let i=0;i<60;i++){const x=(i*137)%800,y=(i*71)%300;c.globalAlpha=.4+.5*Math.abs(Math.sin(t*1.5+i));circ(c,x,y,1.4,'#fff');}
    c.globalAlpha=1;
    const g=c.createRadialGradient(610,110,10,620,120,70);g.addColorStop(0,'#5fb0ff');g.addColorStop(1,'#1a3f9a');
    c.fillStyle='rgba(120,180,255,.25)';c.beginPath();c.arc(620,120,80,0,7);c.fill();
    c.fillStyle=g;c.beginPath();c.arc(620,120,66,0,7);c.fill();
    c.fillStyle='#3ea35a';c.beginPath();c.ellipse(600,110,18,10,.5,0,7);c.ellipse(645,140,22,12,-.3,0,7);c.fill();
    [90,710].forEach(x=>{const g2=c.createLinearGradient(x-20,0,x+20,0);g2.addColorStop(0,'#1a1245');g2.addColorStop(.5,'#4a3aa0');g2.addColorStop(1,'#1a1245');
      c.fillStyle=g2;c.fillRect(x-22,20,44,GROUND-20);rect(c,x-2,20,4,GROUND-20,'rgba(255,94,225,.7)');});
    crowd(c,t,'#2a1a5a',GROUND-2,7);}}
};

Object.assign(STAGES,{
  nigeria:{sky:['#ffcf70','#f28c38','#8a3b2a'],floor:['#b9793f','#6a4322'],deco(c,t){
    circ(c,150,120,55,'#ffe9a8');
    [[300,70,1],[430,90,1.3],[590,60,1]].forEach(([x,w,s])=>{rect(c,x,GROUND-70*s,w,70*s,'#a8623a');rect(c,x+8,GROUND-70*s,6,70*s,'#8a4d2c');tri(c,x-4,GROUND-70*s,x+w+4,GROUND-70*s,x+w/2,GROUND-70*s-16,'#6a4322');});
    [[80,1],[720,1.1]].forEach(([x,s])=>{c.strokeStyle='#4a3020';c.lineWidth=6*s;c.beginPath();c.moveTo(x,GROUND);c.lineTo(x+4,GROUND-110*s);c.stroke();
      c.strokeStyle='#2f6a2a';c.lineWidth=4*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+4,GROUND-110*s);c.quadraticCurveTo(x+4+i*14*s,GROUND-130*s,x+4+i*22*s,GROUND-100*s);c.stroke();}});
    crowd(c,t,'#3a1f14',GROUND-2,8);}},
  steppe:{sky:['#5aa9e6','#dff1ff'],floor:['#8aa35a','#4b5f2a'],deco(c,t){
    tri(c,-60,GROUND,300,GROUND,120,GROUND-110,'#6f9a6a');tri(c,240,GROUND,640,GROUND,470,GROUND-140,'#5f8a5c');tri(c,560,GROUND,900,GROUND,740,GROUND-100,'#6f9a6a');
    [[190,1],[330,.8],[640,1.1]].forEach(([x,s])=>{c.fillStyle='#f4ecd8';c.beginPath();c.ellipse(x,GROUND-4,48*s,38*s,0,Math.PI,0);c.fill();rect(c,x-48*s,GROUND-6*s,96*s,6*s,'#e0d2b0');rect(c,x-8*s,GROUND-26*s,16*s,22*s,'#b0342b');});
    tri(c,690,GROUND-40,700,GROUND-40,695,GROUND-90,'#c0282d');rect(c,693,GROUND-90,3,90,'#5a3a1a');
    crowd(c,t,'#2a3a22',GROUND-2,9);}},
  inde:{sky:['#ffd6a5','#ff9e6d','#7b3f61'],floor:['#c9a26b','#7a5a33'],deco(c,t){
    c.fillStyle='#f4ecd8';c.beginPath();c.ellipse(560,GROUND-70,72,64,0,Math.PI,0);c.fill();rect(c,488,GROUND-70,144,70,'#efe2c4');
    tri(c,552,GROUND-134,568,GROUND-134,560,GROUND-165,'#f2c230');
    [470,650].forEach(x=>{rect(c,x,GROUND-125,14,125,'#f4ecd8');circ(c,x+7,GROUND-129,10,'#f4ecd8');});
    [[110,1],[260,.85]].forEach(([x,s])=>{c.strokeStyle='#5a3a1a';c.lineWidth=6*s;c.beginPath();c.moveTo(x,GROUND);c.quadraticCurveTo(x+12*s,GROUND-70*s,x+4*s,GROUND-120*s);c.stroke();
      c.strokeStyle='#2a8a4a';c.lineWidth=4*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+4*s,GROUND-120*s);c.quadraticCurveTo(x+4*s+i*14*s,GROUND-140*s,x+4*s+i*22*s,GROUND-110*s);c.stroke();}});
    for(let i=0;i<9;i++)circ(c,40+i*90,46+Math.sin(t*2+i)*3,7,i%2?'#ff9f1c':'#e63946');
    crowd(c,t,'#3a1c2a',GROUND-2,10);}},
  france:{sky:['#89b8f0','#f7e6c8'],floor:['#9c8f7c','#5c5346'],deco(c,t){
    [[40,90,120],[140,80,150],[250,100,110],[640,90,140],[730,80,120]].forEach(([x,w,h])=>{rect(c,x,GROUND-h,w,h,'#e9dcc0');rect(c,x,GROUND-h,w,8,'#5a6a7a');
      for(let r=0;r<Math.floor(h/34);r++)for(let k=0;k<Math.floor(w/26);k++)rect(c,x+8+k*24,GROUND-h+18+r*32,10,16,'#7a8aa0');});
    tri(c,420,GROUND,560,GROUND,490,GROUND-250,'#4a4a52');tri(c,442,GROUND,538,GROUND,490,GROUND-200,'#8a8a94');
    rect(c,424,GROUND-70,132,6,'#4a4a52');rect(c,455,GROUND-140,70,5,'#4a4a52');
    crowd(c,t,'#2a2a3a',GROUND-2,11);}},
  bretagne:{sky:['#8fb4c9','#dfe9ee'],floor:['#8c8f7a','#4d5040'],deco(c,t){
    rect(c,0,GROUND-58,W,40,'#3f6f8f');c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(i*70+((t*15)%70),GROUND-44);c.quadraticCurveTo(i*70+20+((t*15)%70),GROUND-52,i*70+40+((t*15)%70),GROUND-44);c.stroke();}
    c.fillStyle='#5a6a5a';c.beginPath();c.moveTo(560,GROUND);c.lineTo(600,GROUND-120);c.lineTo(820,GROUND-110);c.lineTo(820,GROUND);c.fill();
    rect(c,650,GROUND-190,34,70,'#f4ecd8');rect(c,650,GROUND-170,34,12,'#c8442b');rect(c,650,GROUND-140,34,12,'#c8442b');
    rect(c,646,GROUND-208,42,18,'#3a3a44');tri(c,644,GROUND-208,690,GROUND-208,667,GROUND-230,'#c8442b');
    crowd(c,t,'#2a3040',GROUND-2,12);}},
  russie:{sky:['#9fb7d9','#dbe6f2'],floor:['#e6ecf3','#9aa8bb'],deco(c,t){
    rect(c,470,GROUND-90,130,90,'#b0342b');
    [[490,20],[535,28],[580,20]].forEach(([x,r],i)=>{rect(c,x-r/2+3,GROUND-90-r*1.4,r-6,r*1.4,'#d4a437');c.fillStyle=i===1?'#2a8a7a':'#c0282d';c.beginPath();c.ellipse(x,GROUND-90-r*1.4,r*.8,r*1.1,0,0,7);c.fill();circ(c,x,GROUND-90-r*2.5,3,'#f2c230');});
    [[110,1],[230,.8],[720,1.1]].forEach(([x,s])=>{rect(c,x,GROUND-130*s,9*s,130*s,'#f4f4f0');for(let i=0;i<5;i++)rect(c,x+1,GROUND-120*s+i*22*s,7*s,3*s,'#222');circ(c,x+4*s,GROUND-140*s,26*s,'rgba(255,255,255,.7)');});
    for(let i=0;i<40;i++)circ(c,(i*97+t*20)%800,(i*53+t*40)%330,1.6,'#ffffff');
    crowd(c,t,'#2a2f3a',GROUND-2,13);}},
  siberie:{sky:['#0b1b3a','#2c4f86'],floor:['#dbe7f3','#8aa0b8'],deco(c,t){
    for(let i=0;i<40;i++){c.globalAlpha=.5+.4*Math.abs(Math.sin(t+i));circ(c,(i*131)%800,(i*47)%200,1.3,'#fff');}c.globalAlpha=1;
    for(let k=0;k<3;k++){c.strokeStyle='rgba('+(k?'120,255,190':'80,255,220')+',.28)';c.lineWidth=26-k*6;c.beginPath();
      for(let x=0;x<=W;x+=20){const y=90+k*26+Math.sin(x/90+t*.8+k)*22;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    [[60,1],[150,.8],[640,1.1],[730,.9]].forEach(([x,s])=>{tri(c,x-30*s,GROUND,x+30*s,GROUND,x,GROUND-120*s,'#1c3a3a');tri(c,x-22*s,GROUND-50*s,x+22*s,GROUND-50*s,x,GROUND-125*s,'#e8f2f8');});
    crowd(c,t,'#20283a',GROUND-2,14);}},
  xingu:{sky:['#3f9f6a','#c8e6a0'],floor:['#b07a48','#6a4526'],deco(c,t){
    [[40,1],[170,.8],[620,1],[740,1.1]].forEach(([x,s])=>{rect(c,x,GROUND-160*s,16*s,160*s,'#4a3220');circ(c,x+8*s,GROUND-170*s,52*s,'#1f6a3a');circ(c,x-20*s,GROUND-150*s,34*s,'#2a8a4a');circ(c,x+34*s,GROUND-150*s,34*s,'#2a8a4a');});
    [[300,1],[470,.9]].forEach(([x,s])=>{c.fillStyle='#b8923a';c.beginPath();c.ellipse(x,GROUND-4,64*s,52*s,0,Math.PI,0);c.fill();rect(c,x-12*s,GROUND-26*s,24*s,24*s,'#3a2a14');});
    crowd(c,t,'#3a2414',GROUND-2,15);}},
  usa:{sky:['#1a1f4a','#6c4a8a'],floor:['#2e3a7a','#161c45'],deco(c,t){
    for(let i=0;i<20;i++){const x=i*42,h=60+((i*53)%110);rect(c,x,GROUND-h-10,36,h,'#141535');for(let r=0;r<Math.floor(h/18);r++)for(let k=0;k<3;k++)if((i+r*3+k)%3)rect(c,x+5+k*11,GROUND-h-4+r*16,6,9,'#ffd97a');}
    [40,70,100].forEach((y,i)=>{c.strokeStyle=['#d4432f','#f4ecd8','#1d4ed8'][i];c.lineWidth=5;c.beginPath();c.moveTo(0,GROUND-y);c.lineTo(W,GROUND-y);c.stroke();});
    crowd(c,t,'#0d0d22',GROUND-2,16);}},
  hawaii:{sky:['#ff8a5c','#ffd1a1','#6a3d7c'],floor:['#e9d3a1','#b89a62'],deco(c,t){
    circ(c,220,215,60,'#ffe9b0');
    rect(c,0,GROUND-62,W,42,'#2b7fa0');c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(i*70+((t*20)%70),GROUND-46);c.quadraticCurveTo(i*70+20+((t*20)%70),GROUND-54,i*70+40+((t*20)%70),GROUND-46);c.stroke();}
    tri(c,470,GROUND-20,800,GROUND-20,640,GROUND-170,'#5a2a2a');tri(c,610,GROUND-136,672,GROUND-136,640,GROUND-170,'#ff6a2a');
    [[90,1],[730,1.1]].forEach(([x,s])=>{c.strokeStyle='#5a3a1a';c.lineWidth=7*s;c.beginPath();c.moveTo(x,GROUND);c.quadraticCurveTo(x+16*s,GROUND-90*s,x+6*s,GROUND-150*s);c.stroke();
      c.strokeStyle='#2aa04a';c.lineWidth=5*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+6*s,GROUND-150*s);c.quadraticCurveTo(x+6*s+i*18*s,GROUND-170*s,x+6*s+i*26*s,GROUND-130*s);c.stroke();}});
    crowd(c,t,'#3a2418',GROUND-2,17);}}
});

/* ---------- 10 décors de plus (un par nouveau pays) ---------- */
Object.assign(STAGES,{
  ethiopie:{sky:['#ffd28a','#f2994a','#7a3b2a'],floor:['#b48a55','#6a4a2a'],deco(c,t){
    circ(c,620,150,50,'#ffe9a8');tri(c,-40,GROUND,260,GROUND,120,GROUND-90,'#8a5a3a');tri(c,180,GROUND,520,GROUND,360,GROUND-70,'#9a6a44');
    [[130,1],[560,1.1],[720,.9]].forEach(([x,s])=>{c.fillStyle='#3a2a1a';c.fillRect(x-3*s,GROUND-100*s,6*s,100*s);c.beginPath();c.ellipse(x,GROUND-104*s,52*s,13*s,0,0,7);c.fill();});
    for(let i=0;i<7;i++){c.fillStyle='rgba(120,70,40,.5)';c.beginPath();c.ellipse(60+i*115,GROUND-6,40,6,0,0,7);c.fill();}
    crowd(c,t,'#2a1a10',GROUND-2,21);}},
  islande:{sky:['#7aa6c4','#cfe4ee'],floor:['#4a4a52','#1c1c24'],deco(c,t){
    tri(c,-40,GROUND,300,GROUND,110,GROUND-150,'#dfe9f0');tri(c,240,GROUND,640,GROUND,420,GROUND-190,'#cbd9e4');tri(c,560,GROUND,900,GROUND,730,GROUND-130,'#dfe9f0');
    tri(c,90,GROUND-100,130,GROUND-100,110,GROUND-150,'#ffffff');
    for(let k=0;k<2;k++){c.strokeStyle='rgba(120,255,200,'+(.16+k*.06)+')';c.lineWidth=20-k*6;c.beginPath();for(let x=0;x<=W;x+=20){const y=60+k*24+Math.sin(x/90+t*.6+k)*16;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    crowd(c,t,'#20283a',GROUND-2,22);}},
  turquie:{sky:['#7cc4f0','#f7ecd0'],floor:['#7aa04a','#3f5a24'],deco(c,t){
    [[180,1],[560,1.25]].forEach(([x,s])=>{rect(c,x-50*s,GROUND-80*s,100*s,80*s,'#f4ecd8');c.fillStyle='#8fb3c9';c.beginPath();c.ellipse(x,GROUND-80*s,50*s,44*s,0,Math.PI,0);c.fill();
      rect(c,x-70*s,GROUND-130*s,10*s,130*s,'#f4ecd8');tri(c,x-73*s,GROUND-130*s,x-57*s,GROUND-130*s,x-65*s,GROUND-160*s,'#8fb3c9');
      rect(c,x+60*s,GROUND-130*s,10*s,130*s,'#f4ecd8');tri(c,x+57*s,GROUND-130*s,x+73*s,GROUND-130*s,x+65*s,GROUND-160*s,'#8fb3c9');});
    for(let i=0;i<9;i++)circ(c,40+i*90,44+Math.sin(t*2+i)*3,7,i%2?'#d4432f':'#f4ecd8');
    crowd(c,t,'#2a2a3a',GROUND-2,23);}},
  arctique:{sky:['#0b1b3a','#5a86b8','#dbe9f4'],floor:['#e8f0f6','#9fb4c8'],deco(c,t){
    for(let k=0;k<3;k++){c.strokeStyle='rgba(110,255,200,'+(.2+k*.05)+')';c.lineWidth=24-k*6;c.beginPath();for(let x=0;x<=W;x+=20){const y=70+k*26+Math.sin(x/100+t*.7+k)*20;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    c.fillStyle='#f4f8fb';c.beginPath();c.ellipse(560,GROUND-4,80,60,0,Math.PI,0);c.fill();rect(c,530,GROUND-30,60,30,'#2a3a5a');
    tri(c,60,GROUND,220,GROUND,140,GROUND-90,'#e4eef6');tri(c,640,GROUND,800,GROUND,720,GROUND-70,'#e4eef6');
    crowd(c,t,'#20283a',GROUND-2,24);}},
  mexique:{sky:['#1a1040','#5a2a70'],floor:['#3a2a6a','#171034'],deco(c,t){
    for(let i=0;i<14;i++){const x=30+i*56;circ(c,x,50+Math.sin(t*2+i)*4,8,['#ff006e','#ffd166','#06d6a0','#118ab2'][i%4]);}
    c.strokeStyle='#8a8aa0';c.lineWidth=2;c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(400,80,800,40);c.stroke();
    [40,70,100].forEach((y,i)=>{c.strokeStyle=['#ff006e','#f4ecd8','#ffd166'][i];c.lineWidth=5;c.beginPath();c.moveTo(0,GROUND-y);c.lineTo(W,GROUND-y);c.stroke();});
    rect(c,0,GROUND-18,W,4,'#ffd166');crowd(c,t,'#120a28',GROUND-2,25);}},
  caraibes:{sky:['#ff8a3d','#ffd166','#6a3d7c'],floor:['#eed9a4','#b89a62'],deco(c,t){
    circ(c,620,230,64,'#ffe6a8');rect(c,0,GROUND-62,W,42,'#1fa2c9');c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(i*70+((t*20)%70),GROUND-46);c.quadraticCurveTo(i*70+20+((t*20)%70),GROUND-54,i*70+40+((t*20)%70),GROUND-46);c.stroke();}
    [[90,1],[720,1.1]].forEach(([x,s])=>{c.strokeStyle='#5a3a1a';c.lineWidth=7*s;c.beginPath();c.moveTo(x,GROUND);c.quadraticCurveTo(x+16*s,GROUND-90*s,x+6*s,GROUND-150*s);c.stroke();
      c.strokeStyle='#2aa04a';c.lineWidth=5*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+6*s,GROUND-150*s);c.quadraticCurveTo(x+6*s+i*18*s,GROUND-170*s,x+6*s+i*26*s,GROUND-130*s);c.stroke();}});
    for(let i=0;i<10;i++)tri(c,40+i*80,40,60+i*80,40,50+i*80,70,['#d4432f','#f2c230','#1d4ed8'][i%3]);
    crowd(c,t,'#3a2418',GROUND-2,26);}},
  andes:{sky:['#5aa9e6','#e6f3ff'],floor:['#a08a5a','#5e4a2a'],deco(c,t){
    tri(c,-60,GROUND,320,GROUND,130,GROUND-190,'#8a7a9a');tri(c,120,GROUND,560,GROUND,350,GROUND-230,'#7a6a8a');tri(c,480,GROUND,880,GROUND,690,GROUND-170,'#8a7a9a');
    tri(c,105,GROUND-150,155,GROUND-150,130,GROUND-190,'#ffffff');tri(c,320,GROUND-185,380,GROUND-185,350,GROUND-230,'#ffffff');
    for(let i=0;i<5;i++)rect(c,420+i*40,GROUND-20-i*10,40,10,'#7a8a3a');
    crowd(c,t,'#3a2a2a',GROUND-2,27);}},
  llanos:{sky:['#ff7b3d','#ffd166','#5a3a6a'],floor:['#a0b04a','#5e6a24'],deco(c,t){
    circ(c,200,220,70,'#ffe6a8');
    [[120,1],[430,.9],[700,1.15]].forEach(([x,s])=>{c.strokeStyle='#4a3a1a';c.lineWidth=6*s;c.beginPath();c.moveTo(x,GROUND);c.lineTo(x+3*s,GROUND-120*s);c.stroke();
      c.strokeStyle='#2a6a2a';c.lineWidth=4*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+3*s,GROUND-120*s);c.quadraticCurveTo(x+3*s+i*14*s,GROUND-140*s,x+3*s+i*22*s,GROUND-110*s);c.stroke();}});
    for(let i=0;i<8;i++){c.fillStyle='rgba(60,80,20,.5)';c.beginPath();c.ellipse(50+i*100,GROUND-6,44,6,0,0,7);c.fill();}
    crowd(c,t,'#3a2a14',GROUND-2,28);}},
  pampa:{sky:['#7cc4f0','#f7ecd0'],floor:['#8fb04a','#4f6a24'],deco(c,t){
    rect(c,0,GROUND-50,W,30,'#9dc25a');
    rect(c,540,GROUND-90,150,70,'#f4ecd8');tri(c,530,GROUND-90,700,GROUND-90,615,GROUND-130,'#a0522d');rect(c,600,GROUND-60,26,40,'#5a3a1a');
    [[130,1],[300,.8]].forEach(([x,s])=>{rect(c,x-3*s,GROUND-80*s,6*s,80*s,'#4a3a1a');c.fillStyle='#3f7a2a';c.beginPath();c.ellipse(x,GROUND-90*s,44*s,26*s,0,0,7);c.fill();});
    for(let i=0;i<12;i++){c.strokeStyle='#7a5a2a';c.lineWidth=2;c.beginPath();c.moveTo(i*70,GROUND-14);c.lineTo(i*70,GROUND-32);c.stroke();}
    crowd(c,t,'#3a2a1a',GROUND-2,29);}},
  jungle:{sky:['#2a6a4a','#8fd9a8','#ffe08a'],floor:['#3a5a2a','#1a3018'],deco(c,t){
    for(let i=0;i<8;i++){const x=40+i*100;c.strokeStyle='#2a4a1a';c.lineWidth=10;c.beginPath();c.moveTo(x,GROUND);c.lineTo(x+Math.sin(t+i)*8,GROUND-140-i%3*20);c.stroke();
      c.fillStyle='#1a7a3a';c.beginPath();c.ellipse(x+Math.sin(t+i)*8,GROUND-150-i%3*20,40,28,0,0,7);c.fill();}
    for(let i=0;i<20;i++){c.fillStyle='rgba(255,200,50,.3)';c.beginPath();c.arc((i*73+t*30)%W,80+(i*41)%120,1.5,0,7);c.fill();}
    crowd(c,t,'#2a3a1a',GROUND-2,31);}},
  seoul:{sky:['#6a9fd4','#d0e8ff'],floor:['#8a8a9a','#4a4a5a'],deco(c,t){
    rect(c,100,GROUND-160,80,160,'#e8e8f0');rect(c,200,GROUND-220,60,220,'#d0d0e0');rect(c,500,GROUND-180,100,180,'#e0e0f0');
    tri(c,90,GROUND-160,190,GROUND-160,140,GROUND-200,'#c0282d');tri(c,490,GROUND-180,610,GROUND-180,550,GROUND-230,'#1d4ed8');
    for(let i=0;i<6;i++)circ(c,320+i*30,GROUND-30-Math.abs(Math.sin(t*2+i))*10,4,'#f2c230');
    crowd(c,t,'#3a3a4a',GROUND-2,32);}},
  olympie:{sky:['#87b8e8','#f5e6c8'],floor:['#c9b48a','#8a7a5a'],deco(c,t){
    [[120,1],[280,.9],[620,1.1]].forEach(([x,s])=>{rect(c,x,GROUND-110*s,18*s,110*s,'#f4ecd8');rect(c,x-8*s,GROUND-118*s,34*s,12*s,'#f4ecd8');});
    rect(c,380,GROUND-80,120,80,'#e8d8b0');tri(c,370,GROUND-80,510,GROUND-80,440,GROUND-120,'#c0282d');
    for(let i=0;i<5;i++){c.strokeStyle='#f2c230';c.lineWidth=2;c.beginPath();c.arc(440,GROUND-40,20+i*8,0,Math.PI);c.stroke();}
    crowd(c,t,'#5a4a3a',GROUND-2,33);}},
  canaries:{sky:['#4aa0e0','#ffe0a0'],floor:['#8a6a4a','#5a3a2a'],deco(c,t){
    tri(c,-40,GROUND,280,GROUND,80,GROUND-160,'#6a5a4a');tri(c,200,GROUND,520,GROUND,380,GROUND-200,'#5a4a3a');tri(c,480,GROUND,900,GROUND,700,GROUND-140,'#6a5a4a');
    circ(c,650,90,40,'#ffe8a0');
    for(let i=0;i<8;i++){c.fillStyle='#2a8a4a';c.beginPath();c.ellipse(60+i*90,GROUND-8,30,8,0,0,7);c.fill();}
    crowd(c,t,'#4a3a2a',GROUND-2,34);}},
  veld:{sky:['#f0c070','#e07030','#6a3a2a'],floor:['#a08040','#6a5020'],deco(c,t){
    [[150,1.2],[400,.9],[650,1]].forEach(([x,s])=>{c.strokeStyle='#5a3a1a';c.lineWidth=5*s;c.beginPath();c.moveTo(x,GROUND);c.lineTo(x+4,GROUND-90*s);c.stroke();
      c.fillStyle='#4a6a2a';c.beginPath();c.ellipse(x+4,GROUND-95*s,35*s,22*s,0,0,7);c.fill();});
    for(let i=0;i<15;i++){c.strokeStyle='#8a6a3a';c.lineWidth=1.5;c.beginPath();c.moveTo(i*55,GROUND-4);c.lineTo(i*55+Math.sin(t+i)*3,GROUND-18);c.stroke();}
    crowd(c,t,'#3a2a14',GROUND-2,35);}},
  /* --- Nouvelles arènes riches --- */
  volcan:{sky:['#1a0a08','#5a1a10','#c04020'],floor:['#3a2a22','#1a1008'],deco(c,t){
    // cratère + lave
    c.fillStyle='#2a1510';c.beginPath();c.ellipse(400,GROUND+10,280,40,0,0,7);c.fill();
    const lava=c.createRadialGradient(400,GROUND-20,10,400,GROUND-20,120);
    lava.addColorStop(0,'#ffcc40');lava.addColorStop(.4,'#ff4a10');lava.addColorStop(1,'#3a1008');
    c.fillStyle=lava;c.beginPath();c.ellipse(400,GROUND-8,100+Math.sin(t*3)*8,22,0,0,7);c.fill();
    // rochers
    [[80,1],[200,.8],[600,1.1],[720,.9]].forEach(([x,s])=>{c.fillStyle='#4a3028';c.beginPath();c.moveTo(x,GROUND);c.lineTo(x-30*s,GROUND-40*s);c.lineTo(x+10*s,GROUND-55*s);c.lineTo(x+40*s,GROUND);c.fill();});
    // cendres flottantes
    for(let i=0;i<20;i++){c.fillStyle='rgba(80,40,20,.5)';c.beginPath();c.arc((i*73+t*20)%W,40+(i*41)%160,1.5,0,7);c.fill();}
    // lueur
    c.fillStyle='rgba(255,80,20,.08)';c.fillRect(0,0,W,GROUND);
    crowd(c,t,'#2a1510',GROUND-2,40);}},
  temple:{sky:['#1a1040','#3a2080','#c08040'],floor:['#5a4a3a','#2a2018'],deco(c,t){
    // colonnes antiques
    [[100,1.2],[220,1],[580,1.1],[700,1]].forEach(([x,s])=>{rect(c,x,GROUND-130*s,18*s,130*s,'#d8c8a0');rect(c,x-6*s,GROUND-138*s,30*s,12*s,'#c8b890');rect(c,x-4*s,GROUND-8,26*s,8,'#c8b890');});
    // fronton
    rect(c,300,GROUND-100,200,80,'#e0d0b0');tri(c,290,GROUND-100,510,GROUND-100,400,GROUND-150,'#c8442b');
    // flambeaux
    [[150,1],[650,1]].forEach(([x])=>{rect(c,x-3,GROUND-70,6,50,'#3a2a1a');
      const f=c.createRadialGradient(x,GROUND-80,2,x,GROUND-80,18);f.addColorStop(0,'#ffe080');f.addColorStop(1,'rgba(255,80,0,0)');
      c.fillStyle=f;c.beginPath();c.arc(x,GROUND-80-Math.sin(t*8)*4,14,0,7);c.fill();});
    crowd(c,t,'#2a2018',GROUND-2,41);}},
  cascade:{sky:['#4a90c0','#a0d8f0','#e0f0ff'],floor:['#5a7a4a','#2a3a20'],deco(c,t){
    // falaise
    c.fillStyle='#6a7a6a';c.beginPath();c.moveTo(500,GROUND);c.lineTo(500,GROUND-180);c.lineTo(800,GROUND-160);c.lineTo(800,GROUND);c.fill();
    // cascade
    const wg=c.createLinearGradient(560,GROUND-160,620,GROUND);
    wg.addColorStop(0,'rgba(180,220,255,.7)');wg.addColorStop(1,'rgba(100,180,220,.3)');
    c.fillStyle=wg;c.fillRect(560,GROUND-160,50,160);
    for(let i=0;i<8;i++){c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2;c.beginPath();
      c.moveTo(565+i*6,GROUND-160);c.lineTo(568+i*5+Math.sin(t*4+i)*3,GROUND-20);c.stroke();}
    // bassin
    c.fillStyle='rgba(80,160,200,.4)';c.beginPath();c.ellipse(590,GROUND-5,80,18,0,0,7);c.fill();
    // arbres
    [[80,1],[200,.9],[350,1.1]].forEach(([x,s])=>{c.strokeStyle='#4a3a1a';c.lineWidth=6*s;c.beginPath();c.moveTo(x,GROUND);c.lineTo(x+2,GROUND-80*s);c.stroke();
      c.fillStyle='#2a7a3a';c.beginPath();c.ellipse(x+2,GROUND-90*s,40*s,28*s,0,0,7);c.fill();});
    crowd(c,t,'#2a3a20',GROUND-2,42);}},
  desert:{sky:['#f0c070','#e09040','#c06020'],floor:['#e0c080','#a08040'],deco(c,t){
    // dunes
    c.fillStyle='#d0b060';c.beginPath();c.moveTo(-50,GROUND);c.quadraticCurveTo(150,GROUND-60,350,GROUND);c.lineTo(350,GROUND);c.fill();
    c.fillStyle='#c0a050';c.beginPath();c.moveTo(250,GROUND);c.quadraticCurveTo(500,GROUND-80,750,GROUND);c.lineTo(750,GROUND);c.fill();
    // soleil
    circ(c,650,70,45,'#ffe8a0');c.fillStyle='rgba(255,200,80,.15)';c.beginPath();c.arc(650,70,80,0,7);c.fill();
    // oasis
    c.fillStyle='#2a6a3a';c.beginPath();c.ellipse(180,GROUND-5,50,12,0,0,7);c.fill();
    c.strokeStyle='#5a3a1a';c.lineWidth=4;c.beginPath();c.moveTo(160,GROUND);c.lineTo(155,GROUND-50);c.stroke();
    c.fillStyle='#1a5a2a';c.beginPath();c.ellipse(155,GROUND-55,25,18,0,0,7);c.fill();
    // mirage heat
    c.globalAlpha=.08;for(let i=0;i<5;i++){c.strokeStyle='#fff';c.beginPath();c.moveTo(0,GROUND-30-i*15);c.quadraticCurveTo(400,GROUND-40-i*15+Math.sin(t*2+i)*8,800,GROUND-30-i*15);c.stroke();}
    c.globalAlpha=1;
    crowd(c,t,'#6a4a20',GROUND-2,43);}},
  space:{sky:['#050210','#0a0825','#1a1040'],floor:['#1a1430','#0a0818'],deco(c,t){
    // étoiles
    for(let i=0;i<80;i++){const x=(i*97)%800,y=(i*53)%280;c.globalAlpha=.3+.6*Math.abs(Math.sin(t*1.2+i));circ(c,x,y,1+(i%3)*.5,'#fff');}
    c.globalAlpha=1;
    // planète
    const pg=c.createRadialGradient(650,100,10,660,110,70);pg.addColorStop(0,'#6a9fd4');pg.addColorStop(.6,'#2a4a8a');pg.addColorStop(1,'#0a1020');
    c.fillStyle=pg;c.beginPath();c.arc(650,100,60,0,7);c.fill();
    // anneau
    c.strokeStyle='rgba(200,180,100,.4)';c.lineWidth=4;c.beginPath();c.ellipse(650,100,90,18,-.3,0,7);c.stroke();
    // station
    rect(c,100,40,60,20,'#4a3a8a');rect(c,120,20,20,20,'#3a2a6a');circ(c,130,50,8,'#19d3c5');
    // nébuleuse
    c.fillStyle='rgba(180,80,200,.08)';c.beginPath();c.ellipse(300,120,150,60,.4,0,7);c.fill();
    crowd(c,t,'#1a1040',GROUND-2,44);}},
  dojo:{sky:['#2a1a10','#5a3a20'],floor:['#8a6a4a','#4a3a22'],deco(c,t){
    // tatami
    for(let i=0;i<10;i++){c.fillStyle=i%2?'#c8b080':'#b8a070';c.fillRect(i*80,GROUND-8,80,8);}
    // murs bois
    rect(c,0,GROUND-160,40,160,'#6a4a2a');rect(c,760,GROUND-160,40,160,'#6a4a2a');
    // bannière
    rect(c,300,20,200,50,'#c0282d');c.fillStyle='#f4ecd8';c.font='bold 22px Impact,sans-serif';c.textAlign='center';c.fillText('道',400,52);
    // lampions
    [[120,1],[680,1]].forEach(([x])=>{c.fillStyle='#e04020';c.beginPath();c.ellipse(x,60,18,22,0,0,7);c.fill();
      c.strokeStyle='#f2c230';c.lineWidth=2;c.beginPath();c.moveTo(x,40);c.lineTo(x,20);c.stroke();});
    // sakura
    for(let i=0;i<12;i++){c.fillStyle='rgba(255,180,200,.5)';c.beginPath();c.arc((i*70+t*15)%W,30+(i*40)%100,3,0,7);c.fill();}
    crowd(c,t,'#3a2a18',GROUND-2,45);}}
});
Object.assign(STAGES,{
  abattoir:{sky:['#2a0a0a','#5a1010','#0a0505'],floor:['#3a1414','#150606'],deco(c,t){
    circ(c,640,90,46,'#c81a1a');c.globalAlpha=.35;circ(c,640,90,60,'#ff2b2b');c.globalAlpha=1;
    [[140,1],[300,.85],[520,1.1],[700,.9]].forEach(([x,s])=>{
      c.strokeStyle='#1a1a1a';c.lineWidth=2;c.beginPath();c.moveTo(x,10);c.lineTo(x,GROUND-90*s);c.stroke();
      c.fillStyle='#7a1a1a';c.beginPath();c.ellipse(x,GROUND-60*s,20*s,42*s,0,0,7);c.fill();
      c.strokeStyle='#3a0a0a';c.lineWidth=1.4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x-14*s+i*8*s,GROUND-100*s);c.lineTo(x-14*s+i*8*s,GROUND-20*s);c.stroke();}
    });
    for(let i=0;i<10;i++){const x=(i*83+40)%W;circ(c,x,GROUND-6,7,'#e8dcc0');rect(c,x-1,GROUND-14,2,16,'#e8dcc0');}
    crowd(c,t,'#100404',GROUND-2,46);}},
  necropole:{sky:['#0a1a12','#1a2a1a','#2a1a2a'],floor:['#1a2418','#0a120a'],deco(c,t){
    circ(c,160,80,34,'#cfe0c8');c.globalAlpha=.5;for(let i=0;i<5;i++){c.fillStyle='#c8d8c0';c.beginPath();c.ellipse((i*150+t*8)%W,60+i*10,26,10,0,0,7);c.fill();}c.globalAlpha=1;
    [[70,1],[730,1.1]].forEach(([x,s])=>{c.strokeStyle='#141a10';c.lineWidth=8*s;c.beginPath();c.moveTo(x,GROUND);c.quadraticCurveTo(x+10*s,GROUND-90*s,x-10*s,GROUND-150*s);c.stroke();
      c.lineWidth=4*s;c.beginPath();c.moveTo(x,GROUND-60*s);c.lineTo(x+30*s,GROUND-110*s);c.stroke();c.beginPath();c.moveTo(x,GROUND-90*s);c.lineTo(x-28*s,GROUND-130*s);c.stroke();});
    [[260,1],[360,.8],[470,1.05],[600,.9]].forEach(([x,s])=>{rect(c,x-16*s,GROUND-40*s,32*s,40*s,'#3a3a34');c.fillStyle='#2a2a24';c.beginPath();c.arc(x,GROUND-40*s,16*s,Math.PI,0);c.fill();});
    const cx=(t*40)%(W+80)-40;c.fillStyle='#0a0a0a';c.beginPath();c.moveTo(cx,70);c.lineTo(cx-14,64);c.lineTo(cx,68);c.lineTo(cx+14,64);c.closePath();c.fill();
    crowd(c,t,'#0a140a',GROUND-2,47);}},
  fosse:{sky:['#3a0a02','#7a1a02','#160200'],floor:['#2a0e04','#0e0402'],deco(c,t){
    const g=c.createRadialGradient(400,GROUND-10,10,400,GROUND-10,220);g.addColorStop(0,'#ff6a1a');g.addColorStop(1,'rgba(255,106,26,0)');
    c.fillStyle=g;c.beginPath();c.arc(400,GROUND-10,220,0,7);c.fill();
    for(let i=0;i<10;i++){const x=i*82+10;tri(c,x,GROUND-10,x+18,GROUND-10,x+9,GROUND-46-((i%3)*10),'#1a1a1a');}
    for(let i=0;i<9;i++)rect(c,40+i*90,20,5,GROUND-60,'#0a0a0a');
    for(let i=0;i<6;i++){const x=(i*133+60)%W;circ(c,x,GROUND-6,8,'#d8c8a0');c.fillStyle='#1a1a1a';circ(c,x-3,GROUND-7,1.6,'#1a1a1a');circ(c,x+3,GROUND-7,1.6,'#1a1a1a');}
    crowd(c,t,'#1a0602',GROUND-2,48);}}
});

/* ---------- Spectateurs colorés qui réagissent aux beaux coups ---------- */
const CROWD_PAL=['#c0392b','#2980b9','#f1c40f','#27ae60','#8e44ad','#ecf0f1','#e67e22'];
function mixHex(a,b,k){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const m=s=>Math.round(((A>>s)&255)*(1-k)+((B>>s)&255)*k);return 'rgb('+m(16)+','+m(8)+','+m(0)+')';}
function crowd(c,t,col,y,seed){
  const ch=(typeof M!=='undefined'&&M&&M.cheer>0)?Math.min(1,M.cheer):0;
  for(let x=6;x<W;x+=15){
    const rr=Math.abs(Math.sin(x*12.9898+seed)*43758.5453%1);
    const bob=Math.max(0,Math.sin(t*5+x))*(rr>.5?3:0)+ch*Math.abs(Math.sin(t*12+x))*7;
    const body=mixHex(col,CROWD_PAL[Math.floor(rr*CROWD_PAL.length*3.7)%CROWD_PAL.length],.5);
    c.fillStyle=col;c.beginPath();c.arc(x,y-14-bob-rr*3,5.5,0,7);c.fill();
    c.fillStyle=body;c.fillRect(x-6,y-9-bob,12,9+bob);
    if(ch>.2&&rr>.35){c.strokeStyle=body;c.lineWidth=2.5;c.beginPath();c.moveTo(x+5,y-8-bob);c.lineTo(x+9,y-22-bob-ch*4);c.stroke();}
  }
}
/* ---------- L'arbitre ---------- */
function drawReferee(c,t){
  const ph=M.phase,x=400+Math.sin(t*.35)*26,y=GROUND-4,s=.58;
  c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';
  seg(c,-6,-42,-8,0,8,'#1a1a1a');seg(c,6,-42,8,0,8,'#1a1a1a');
  seg(c,0,-42,0,-84,22,'#f4f4f4');
  for(let i=0;i<4;i++)seg(c,-9,-52-i*9,9,-52-i*9,2.4,'#1a1a1a');
  circ(c,0,-98,11,'#d9a880');c.fillStyle='#1a1a1a';c.beginPath();c.arc(0,-98,11.5,Math.PI,2*Math.PI);c.fill();
  circ(c,0,-84,3.2,'#1a1a1a');
  // bras : lève la main au départ, croise les bras à la fin
  if(ph==='intro'&&M.pt>1.1){seg(c,8,-80,22,-118,7,'#f4f4f4');circ(c,22,-120,4.5,'#d9a880');seg(c,-8,-80,-16,-56,7,'#f4f4f4');}
  else if(ph==='end'){seg(c,-9,-78,12,-66,7,'#f4f4f4');seg(c,9,-78,-12,-66,7,'#f4f4f4');}
  else{seg(c,-9,-80,-16,-56,7,'#f4f4f4');seg(c,9,-80,16,-56,7,'#f4f4f4');}
  c.restore();
}

function drawWeatherFx(c,t){
  const wx=M&&M.weather;
  if(!wx||wx==='clear')return;
  if(wx==='rain'){
    c.strokeStyle='rgba(180,210,255,.35)';c.lineWidth=1.6;
    for(let i=0;i<46;i++){
      const seed=i*97.13;
      const x=((seed*13+t*620)%(W+120))-60;
      const y=((seed*31+t*900)%(H+40))-20;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y+22);c.stroke();
    }
  }else if(wx==='snow'){
    c.fillStyle='rgba(255,255,255,.85)';
    for(let i=0;i<34;i++){
      const seed=i*57.7;
      const x=((seed*11+Math.sin(t+i)*30+t*40)%(W+40))-20;
      const y=((seed*23+t*90)%(H+30))-15;
      c.beginPath();c.arc(x,y,1.6+(i%3),0,7);c.fill();
    }
  }else if(wx==='dry'){
    c.fillStyle='rgba(214,150,60,.07)';c.fillRect(0,0,W,H);
  }else if(wx==='humid'){
    c.fillStyle='rgba(140,180,200,.10)';c.fillRect(0,0,W,H);
  }
}
