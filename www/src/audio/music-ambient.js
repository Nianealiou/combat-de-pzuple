'use strict';
/* Ambiance des terrains : foule qui murmure + un fond propre au lieu (mer, vent, insectes...) */
const AMB={togo:[['bandpass',3200,3,.006,.2,.004]],senegal:[['lowpass',420,.5,.05,.12,.03]],nigeria:[['bandpass',3000,3,.005,.25,.004]],
  ethiopie:[['bandpass',2600,3,.005,.2,.004]],japon:[['bandpass',5200,4,.006,.3,.004]],chine:[['lowpass',300,.6,.03,.1,.02]],inde:[['bandpass',2800,3,.006,.2,.004]],
  thai:[['bandpass',3400,3,.006,.3,.004]],france:[['lowpass',260,.5,.02,.1,.01]],bretagne:[['lowpass',420,.5,.05,.1,.03]],russie:[['bandpass',360,.8,.03,.1,.02]],
  islande:[['bandpass',380,.8,.05,.12,.03]],turquie:[['bandpass',2800,3,.005,.2,.004]],siberie:[['bandpass',350,.8,.06,.1,.03]],arctique:[['bandpass',330,.8,.06,.1,.03]],
  steppe:[['bandpass',400,.8,.05,.1,.03]],usa:[['lowpass',200,.5,.03,.1,.01]],mexique:[['bandpass',3000,3,.005,.2,.004]],caraibes:[['lowpass',420,.5,.045,.14,.025]],
  bresil:[['lowpass',420,.5,.045,.14,.025]],xingu:[['bandpass',3600,3,.01,.3,.006]],andes:[['bandpass',420,.8,.05,.1,.03]],llanos:[['bandpass',3000,3,.006,.25,.004]],
  pampa:[['bandpass',400,.8,.05,.1,.03]],hawaii:[['lowpass',420,.5,.05,.12,.03]],alien:[['lowpass',140,.7,.06,.2,.03]],
  jungle:[['bandpass',3200,2.5,.01,.25,.006]],seoul:[['lowpass',500,.5,.03,.1,.02]],olympie:[['bandpass',400,.6,.03,.1,.02]],
  canaries:[['lowpass',420,.5,.04,.12,.025]],veld:[['bandpass',500,.7,.04,.1,.02]],
  volcan:[['lowpass',180,.8,.06,.15,.03]],temple:[['bandpass',600,.5,.03,.1,.02]],cascade:[['lowpass',500,.4,.05,.14,.03]],
  desert:[['bandpass',450,.6,.04,.1,.02]],space:[['lowpass',120,.7,.05,.18,.03]],dojo:[['bandpass',2800,2,.005,.2,.004]]};
function mkNoiseLayer(type,fq,q,gain,lfoHz,lfoDepth){
  const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;
  const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;
  const g=AC.createGain();g.gain.value=gain;
  if(lfoHz){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=lfoHz;lg.gain.value=lfoDepth;l.connect(lg);lg.connect(g.gain);l.start();ambNodes.push(l);}
  s.connect(f);f.connect(g);g.connect(master);s.start();ambNodes.push(s);
}
function stopAmbient(){ambNodes.forEach(n=>{try{n.stop();}catch(e){}});ambNodes=[];}
function startAmbient(stage){
  stopAmbient();if(!AC||muted)return;
  if(hasClip('crowd.loop')){const n=playClip('crowd.loop',{vol:.35,loop:true});if(n)ambNodes.push(n);}
  else mkNoiseLayer('bandpass',900,.6,.045,.3,.02);          // foule
  (AMB[stage]||[]).forEach(a=>mkNoiseLayer(...a));
}
/* Musique : un morceau différent pour chaque arène (gamme, rythme, instrument), qui monte en intensité de manche en manche.
   Priorité aux vrais morceaux fournis : music.<arène> > music.<continent> > music.all (plusieurs clips = un par manche). */
const SCALES={pentm:[0,3,5,7,10],pentM:[0,2,4,7,9],mixo:[0,2,4,5,7,9,10],dor:[0,2,3,5,7,9,10],hira:[0,2,3,7,8],bhair:[0,1,4,5,7,8,11],phryg:[0,1,4,5,7,8,10],blues:[0,3,5,6,7,10],lyd:[0,2,4,6,7,9,11],min:[0,2,3,5,7,8,10]};
const DR={
  afro:{k:'x..x..x.x..x..x.',s:'....x.......x..x',h:'x.xxx.xxx.xxx.xx',t:'..x...x..x..x...'},
  taiko:{k:'x.......x.x.....',s:'........x.......',h:'x...x...x...x.x.',t:'..x...x.....x.x.'},
  tabla:{k:'x...x.x.x...x.x.',s:'..x...x...x...x.',h:'x.x.x.x.x.x.x.x.',t:'.x..x..x.x..x...'},
  march:{k:'x...x...x...x...',s:'....x.......x...',h:'x.x.x.x.x.x.x.xx',t:'................'},
  rock:{k:'x..x....x.x.....',s:'....x.......x...',h:'xxxxxxxxxxxxxxxx',t:'..............x.'},
  samba:{k:'x..x..x..x..x..x',s:'..x...x...x...x.',h:'x.x.x.x.x.x.x.x.',t:'.x..x..x.x..x..x'},
  reggae:{k:'....x.......x...',s:'........x.......',h:'x.x.x.x.x.x.x.x.',t:'..x.....x.x.....'},
  slow:{k:'x.......x.......',s:'................',h:'..x...x...x...x.',t:'............x...'},
  latin:{k:'x..x..x...x.x...',s:'....x..x....x...',h:'x.x.x.x.x.x.x.xx',t:'.x...x..x...x...'},
  stomp:{k:'x...x...x...x...',s:'....x...x.......',h:'..x...x...x...x.',t:'x.......x.......'}
};
DR.brutal={k:'x.x.x...x.x.x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',t:'..x.x...x.x.x...'};
const TRK={
  menu:{bpm:84,root:45,sc:'pentm',dr:'slow',wave:'sine',seed:11,pad:1},
  togo:{bpm:112,root:43,sc:'mixo',dr:'afro',wave:'sine',seed:3,pluck:1},senegal:{bpm:118,root:45,sc:'pentm',dr:'afro',wave:'triangle',seed:5,pluck:1},
  nigeria:{bpm:108,root:41,sc:'mixo',dr:'afro',wave:'sine',seed:8,pluck:1},ethiopie:{bpm:96,root:43,sc:'phryg',dr:'tabla',wave:'triangle',seed:13},
  japon:{bpm:92,root:44,sc:'hira',dr:'taiko',wave:'sine',seed:2,pluck:1},chine:{bpm:100,root:46,sc:'pentM',dr:'taiko',wave:'triangle',seed:7,pluck:1},
  steppe:{bpm:104,root:40,sc:'pentm',dr:'stomp',wave:'sawtooth',seed:17},inde:{bpm:100,root:43,sc:'bhair',dr:'tabla',wave:'sawtooth',seed:19,drone:1},
  thai:{bpm:108,root:45,sc:'pentM',dr:'taiko',wave:'triangle',seed:23},france:{bpm:118,root:41,sc:'dor',dr:'march',wave:'square',seed:29},
  bretagne:{bpm:112,root:43,sc:'dor',dr:'march',wave:'triangle',seed:31},russie:{bpm:104,root:40,sc:'min',dr:'stomp',wave:'sawtooth',seed:37},
  siberie:{bpm:88,root:38,sc:'min',dr:'slow',wave:'sine',seed:41,pad:1},islande:{bpm:96,root:38,sc:'dor',dr:'stomp',wave:'triangle',seed:43,pad:1},
  turquie:{bpm:110,root:42,sc:'phryg',dr:'tabla',wave:'square',seed:47},usa:{bpm:100,root:40,sc:'blues',dr:'rock',wave:'sawtooth',seed:53},
  hawaii:{bpm:96,root:45,sc:'pentM',dr:'reggae',wave:'sine',seed:59,pluck:1},arctique:{bpm:84,root:39,sc:'pentm',dr:'slow',wave:'sine',seed:61,pad:1},
  mexique:{bpm:112,root:43,sc:'phryg',dr:'latin',wave:'square',seed:67},caraibes:{bpm:98,root:44,sc:'mixo',dr:'reggae',wave:'triangle',seed:71,pluck:1},
  bresil:{bpm:106,root:43,sc:'pentM',dr:'samba',wave:'square',seed:73,pluck:1},xingu:{bpm:100,root:40,sc:'pentm',dr:'afro',wave:'triangle',seed:79},
  andes:{bpm:94,root:45,sc:'pentm',dr:'latin',wave:'triangle',seed:83,pad:1},llanos:{bpm:110,root:42,sc:'mixo',dr:'latin',wave:'sine',seed:89,pluck:1},
  pampa:{bpm:102,root:41,sc:'min',dr:'stomp',wave:'sawtooth',seed:97},alien:{bpm:120,root:36,sc:'lyd',dr:'rock',wave:'sawtooth',seed:101,pad:1},
  // Boss 1 (fosse de lave) / Boss 2 (nécropole) / Boss 3 (abattoir final) : un peu rock/brutal, pour le fun
  fosse:{bpm:128,root:33,sc:'phryg',dr:'brutal',wave:'sawtooth',seed:103,pad:1},
  necropole:{bpm:140,root:31,sc:'blues',dr:'rock',wave:'square',seed:107,drone:1},
  abattoir:{bpm:152,root:29,sc:'min',dr:'brutal',wave:'sawtooth',seed:109,pad:1,drone:1}
};
function mkick(t){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(master);o.start(t);o.stop(t+.2);}
function msnare(t){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.12);}
function mhat(t){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.04);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.06);}
function mtom(t,fq){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(fq*1.7,t);o.frequency.exponentialRampToValueAtTime(fq,t+.13);g.gain.setValueAtTime(.11,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(master);o.start(t);o.stop(t+.26);}
function mnote(t,fq,dur,wave,vol,att){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=wave;o.frequency.value=fq;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.01));g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);}
function mfreq(root,sc,deg,off){const oct=Math.floor(deg/sc.length),d=deg%sc.length;return 440*Math.pow(2,(root+sc[d]+12*oct+(off||0)-69)/12);}
function lcg(seed){let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280;};}
function stopMusic(){if(musTimer){clearInterval(musTimer);musTimer=null;}if(musNode){try{musNode.stop();}catch(e){}musNode=null;}}
function menuMusic(){if(AC&&!muted&&musicOn&&!musTimer&&!musNode)startMusic('menu','menu',1);}
function startMusic(cont,stage,round){
  stopMusic();if(!AC||muted||!musicOn)return;
  round=round||1;
  for(const key of ['music.'+stage,'music.'+cont,'music.all']){
    if(hasClip(key)){musNode=playClip(key,{vol:.5,loop:true,idx:round-1});return;}
  }
  const T=TRK[stage]||TRK.togo,dr=DR[T.dr],sc=SCALES[T.sc],rng=lcg(T.seed);
  const mel=[],bass=[];
  for(let i=0;i<32;i++)mel.push(rng()<.55?Math.floor(rng()*sc.length*1.6):-1);      // mélodie sur 2 mesures
  for(let i=0;i<8;i++)bass.push(rng()<.6?0:Math.floor(rng()*sc.length));
  const hot=round>=2,fast=round>=3,step=60/(T.bpm*(fast?1.07:1))/4;
  let n=0,next=AC.currentTime+.1;
  function sched(k,t){
    const i=k%16,bar=Math.floor(k/16);
    if(dr.k[i]==='x')mkick(t);if(dr.s[i]==='x')msnare(t);
    if(dr.h[i]==='x'||(hot&&i%2===1))mhat(t);
    if(dr.t[i]==='x'||(fast&&i%4===3))mtom(t,90+(i%5)*14);
    if(i%2===0)mnote(t,mfreq(T.root,sc,bass[(k>>1)%8],-12),step*3,'triangle',.09,.005);
    const m=mel[k%32];
    if(m>=0&&(bar%4!==3||i<8))mnote(t,mfreq(T.root+12+(hot?12:0),sc,m,0),T.pluck?step*1.6:step*2.3,T.wave,T.wave==='sine'?.07:.045,T.pluck?.004:.02);
    if(T.pad&&i===0&&bar%2===0){[0,2,4].forEach(d=>mnote(t,mfreq(T.root+12,sc,d,0),step*30,'sine',.025,.6));}
    if(T.drone&&i===0)mnote(t,mfreq(T.root,sc,0,0),step*15,'sawtooth',.02,.3);
  }
  musTimer=setInterval(()=>{
    if(!AC||muted||!musicOn)return;
    while(next<AC.currentTime+.15){sched(n,next);next+=step;n++;}
  },40);
}
