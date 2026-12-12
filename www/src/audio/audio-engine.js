'use strict';
let AC=null,muted=false,musicOn=true,master=null,noiseBuf=null,ambNodes=[],musTimer=null,musNode=null;
/* ---- Pack audio réel (facultatif) : vraies voix, arbitre, bruitages, foule, musique ----
   Clés : announce.round1 .. announce.fight .. | voice.<m|f|id_champion|id_peuple>.<atk|hurt|ko|win|special> |
          sfx.<hitL|hitH|block|swing|break|grab|thud|special|jump|bell|go|ko> | crowd.cheer | crowd.loop | music.<continent>
   S'il n'y a pas de clip pour une clé, le jeu utilise le son synthétisé. */
const PACK={},BUF={};let packDecoded=false;
function loadAudioPack(){const el=document.getElementById('audiopack');if(!el)return;try{Object.assign(PACK,JSON.parse(el.textContent||'{}'));}catch(e){}}
function dataToBuf(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;}
async function decodePack(){
  if(!AC||packDecoded)return;packDecoded=true;
  for(const k in PACK){BUF[k]=[];for(const u of PACK[k]){try{BUF[k].push(await AC.decodeAudioData(dataToBuf(u)));}catch(e){}}}
}
function hasClip(k){return !!(BUF[k]&&BUF[k].length);}
function playClip(k,o){
  if(!AC||muted||!hasClip(k))return false;
  o=o||{};const arr=BUF[k],s=AC.createBufferSource(),g=AC.createGain();
  s.buffer=o.idx!=null?arr[o.idx%arr.length]:arr[Math.floor(Math.random()*arr.length)];
  s.playbackRate.value=(o.rate||1)*(o.loop?1:.95+Math.random()*.1);
  g.gain.value=o.vol==null?.9:o.vol;s.loop=!!o.loop;
  s.connect(g);g.connect(master);s.start();
  if(o.loop)return s;
  return true;
}
try{muted=localStorage.getItem('cdp_muted')==='1';musicOn=localStorage.getItem('cdp_music')!=='0';}catch(e){}
function initAudio(){
  if(!AC){
    try{
      AC=new (window.AudioContext||window.webkitAudioContext)();
      master=AC.createGain();master.gain.value=1.7;master.connect(AC.destination); // son plus fort et clair
      const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noiseBuf=b;
    }catch(e){AC=null;}
  }
  if(AC&&AC.state==='suspended')AC.resume();
  if(AC){loadAudioPack();decodePack();if(!(typeof M!=='undefined'&&M))menuMusic();}
}
function tone(f,dur,type,vol,slide){
  if(!AC||muted)return;
  const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+dur);
  g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);
}
function noise(dur,vol,fq,q,type){
  if(!AC||muted)return;
  const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain();
  s.buffer=noiseBuf;g.gain.setValueAtTime(vol||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  if(fq){const f=AC.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=fq;f.Q.value=q||1;s.connect(f);f.connect(g);}else s.connect(g);
  g.connect(master);s.start(t);s.stop(t+dur+.02);
}
function sfx(k){
  if(playClip('sfx.'+k,{vol:1}))return;
  switch(k){
    case 'swing':noise(.08,.09,2800,1.2);tone(420,.06,'triangle',.05,-180);break;
    case 'jump':tone(280,.1,'sine',.08,350);tone(480,.08,'triangle',.04,200);noise(.06,.04,1200,1);break;
    case 'hitL': // impact léger (poing)
      noise(.07,.22,2200,.75);tone(240,.07,'square',.1,-130);tone(110,.05,'sine',.07,-50);
      tone(480,.03,'triangle',.04,-200);break;
    case 'hitH': // impact lourd
      noise(.18,.42,700,.5);tone(95,.2,'sawtooth',.2,-55);tone(55,.14,'sine',.16,-18);
      noise(.12,.14,2200,1.4);tone(180,.08,'triangle',.08,-80);break;
    case 'hitSlash': // pied / tranchant
      noise(.1,.2,3200,1.8);tone(380,.06,'sawtooth',.1,200);tone(220,.08,'triangle',.08,-100);
      noise(.06,.08,5000,2.5);tone(90,.06,'sine',.06,-30);break;
    case 'hitBody': // corps / médium
      noise(.12,.32,1100,.65);tone(140,.12,'square',.14,-70);tone(70,.1,'sine',.12,-25);
      tone(300,.04,'triangle',.05,-150);break;
    case 'hitBone': // os / sec
      noise(.08,.18,1800,1.1);tone(320,.05,'square',.12,-250);tone(160,.08,'triangle',.1,-90);
      tone(80,.06,'sine',.08,-40);break;
    case 'block':tone(580,.07,'triangle',.15,-250);noise(.06,.14,3500,2.2);tone(900,.04,'sine',.06,-400);break;
    case 'blockSoft':tone(640,.05,'triangle',.1,-200);noise(.04,.1,4000,2.5);tone(1100,.03,'sine',.04,-500);break;
    case 'blockHard':tone(420,.1,'triangle',.18,-180);noise(.1,.2,2800,1.8);tone(700,.06,'square',.08,-300);noise(.06,.08,5000,2);break;
    case 'counter':tone(300,.08,'square',.12,400);tone(600,.12,'triangle',.1,200);noise(.1,.12,2200,1.2);tone(150,.15,'sawtooth',.1,-40);break;
    case 'counterFail':noise(.12,.2,1500,.8);tone(90,.1,'sawtooth',.1,-30);break;
    case 'break':noise(.35,.38,600,.45);tone(80,.35,'sawtooth',.22,-40);tone(1400,.14,'square',.08,-900);tone(200,.2,'triangle',.1,-80);break;
    case 'grab':noise(.14,.18,550,.8);tone(150,.12,'triangle',.12,80);tone(90,.1,'sine',.08,40);break;
    case 'launch': // projection
      noise(.22,.28,480,.55);tone(110,.24,'sawtooth',.18,-45);tone(50,.2,'sine',.14,-12);
      tone(280,.12,'triangle',.07,180);noise(.1,.1,1800,1.2);break;
    case 'impact': // générique moyen
      noise(.12,.3,1000,.6);tone(130,.12,'square',.12,-60);tone(65,.1,'sine',.1,-20);break;
    case 'dodge':tone(520,.06,'sine',.07,400);noise(.05,.06,3000,2);tone(780,.05,'triangle',.04,250);break;
    case 'dodgeRev':tone(180,.12,'sawtooth',.1,500);tone(360,.1,'triangle',.08,300);noise(.12,.1,2000,1.2);tone(900,.08,'sine',.05,-100);break;
    case 'special':tone(200,.35,'sawtooth',.12,600);tone(400,.25,'triangle',.08,300);noise(.3,.12,1800,.8);tone(800,.15,'sine',.05,-200);break;
    case 'thud':noise(.14,.32,280,.8);tone(70,.2,'sine',.28,-25);tone(40,.15,'sine',.12,-10);break;
    case 'ko':noise(.55,.38,450,.5);tone(180,.8,'sawtooth',.2,-150);tone(90,.6,'sine',.16,-60);noise(.3,.15,2000,1);break;
    case 'bell':tone(880,.7,'sine',.18);tone(1320,.5,'sine',.1);tone(1760,.3,'sine',.05);break;
    case 'go':tone(440,.1,'square',.09);tone(660,.18,'square',.09);tone(880,.12,'triangle',.05);break;
  }
}
/* Style d’animation selon peuple / posture / genre */

/* Voix des champions : oscillateur + deux formants (voyelle). Plus aiguë pour les femmes. */
function voice(f,kind){
  if(!AC||muted||!f||!f.d)return;
  const d0=f.d,pv=d0.voice||{};
  const chain={atk:['atk'],hurt:['hurt','atk'],ko:['ko','hurt'],win:['win','atk'],special:['special','atk']}[kind]||['atk'];
  for(const kk of chain)for(const who of [f.id,d0.did,d0.g]){
    const key='voice.'+who+'.'+kk;
    if(hasClip(key)){playClip(key,{vol:.85,rate:clamp(pv.pitch||1,.85,1.15)*(kk!==kind?.93:1)});return;}
  }
  synthVoice(f,kind);
}
function synthVoice(f,kind){
  const t0=AC.currentTime,fem=f.d.g==='f',v=f.d.voice||{};
  const base=(fem?215:118)*(v.pitch||1);
  const vow={a:[800,1300],o:[520,900],i:[320,2200],u:[380,750],e:[550,1800]}[v.vow||'a'];
  const dur=kind==='ko'?.7:kind==='special'?.45:kind==='hurt'?.22:kind==='win'?.65:.17;
  const o=AC.createOscillator();o.type='sawtooth';
  const f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();
  f1.type=f2.type='bandpass';f1.frequency.value=vow[0];f2.frequency.value=vow[1];f1.Q.value=f2.Q.value=6;
  const p0=kind==='hurt'?base*1.3:base*(kind==='special'?.9:1.1);
  o.frequency.setValueAtTime(p0,t0);
  o.frequency.exponentialRampToValueAtTime(kind==='ko'?base*.5:(kind==='special'||kind==='win'?base*1.5:base*.85),t0+dur);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.32,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+dur);
  o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.connect(master);o.start(t0);o.stop(t0+dur+.05);
  noise(dur*.8,.05,vow[1],1.2);
}
/* Voix de l'arbitre : synthèse vocale du téléphone (français) */
const ANN={'Manche 1':'round1','Manche 2':'round2','Manche 3':'round3','Manche 4':'round4','Manche 5':'round5','Combat !':'fight',
  'Prêts ?':'ready','K.O. !':'ko','Temps écoulé':'time','Victoire !':'youwin','Défaite':'youlose'};
function announce(txt,onlyClip){
  if(muted)return;
  const k='announce.'+(ANN[txt]||'');
  if(ANN[txt]&&hasClip(k)){playClip(k,{vol:1});return;}
  if(onlyClip||!('speechSynthesis' in window))return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='fr-FR';u.rate=.95;u.pitch=.7;u.volume=1;speechSynthesis.speak(u);}catch(e){}
}
/* Foule : acclamations */
function cheer(power){
  if(!AC||muted)return;
  if(playClip('crowd.cheer',{vol:Math.min(1,.55*power+.2)}))return;
  const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=1100;f.Q.value=.7;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14*power,t+.12);g.gain.exponentialRampToValueAtTime(.001,t+1.2+power*.7);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+1.8);
}

function stopAllSound(){stopMusic();stopAmbient();try{if('speechSynthesis' in window)speechSynthesis.cancel();}catch(e){}}
function setMuted(m){
  muted=m;try{localStorage.setItem('cdp_muted',m?'1':'0');}catch(e){}
  const t='Son : '+(m?'non':'oui');$('#bSound').textContent=t;$('#bSound2').textContent=t;
  if(m)stopAllSound();
}
function setMusic(m){
  musicOn=m;try{localStorage.setItem('cdp_music',m?'1':'0');}catch(e){}
  const t='Musique : '+(m?'oui':'non');$('#bMusic').textContent=t;$('#bMusic2').textContent=t;
  if(!m)stopMusic();
}
