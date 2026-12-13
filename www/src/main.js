'use strict';
/* =====================================================================
   MAIN BOOTSTRAP & GAME LOOP
   ===================================================================== */
/* --- Splash intro : combat démo en fond --- */
function startSplashDemo(){
  try{
    resize();
    const ids=Object.keys(FIGHTERS).filter(k=>{
      const f=FIGHTERS[k];
      if(!f||k.startsWith('custom'))return false;
      const d=f.did||'';
      return d!=='alien'&&d!=='alien2'&&d!=='alien3';
    });
    if(ids.length<2){console.warn('splash: fighters',ids.length);show('title');return;}
    const a=ids[Math.floor(Math.random()*ids.length)];
    let b=ids[Math.floor(Math.random()*ids.length)];
    if(b===a)b=ids[(ids.indexOf(a)+1)%ids.length];
    startMatch(a,b,4,null,{demo:true,train:true});
    if(!M||!M.p||!M.e){console.warn('splash: no M');show('title');return;}
    M.dummy='fight';
    M.demo=true;M.train=true;
    ensureAI(M.p,4);
    ensureAI(M.e,4);
    // IA plus agressive en démo
    [M.p,M.e].forEach(f=>{
      if(f.ai&&f.ai.P){f.ai.P.aggr=(f.ai.P.aggr||0)+.25;f.ai.cd=.1;}
      f.ult=50;f.hp=f.hpMax;f.sta=f.staMax;
      f.human=false;
    });
    M.phase='fight';M.pt=0;M.time=99;
    cam.x=(M.p.x+M.e.x)/2;cam.z=1.1;
    document.body.classList.add('demo','fight');
    document.body.classList.remove('two','held','train');
    document.body.classList.add('train'); // train pour vie infinie
    show('splash');
    // Force splash transparent
    const sp=$('#splash');
    if(sp){sp.style.background='transparent';sp.style.backgroundImage='none';}
    try{initAudio();startAmbient(M.stage||'togo');}catch(e){}
  }catch(err){
    console.error('splash demo',err);
    M=null;paused=false;
    document.body.classList.remove('fight','train','demo','held','two');
    try{resetInputs();}catch(e){}
    show('title');
  }
}
let _playLock=0;
function enterTitleFromSplash(ev){
  if(ev&&ev.type==='touchend'){try{ev.preventDefault();}catch(e){}}
  const nowMs=Date.now();
  if(nowMs-_playLock<250)return;
  _playLock=nowMs;
  try{initAudio();}catch(e){}
  M=null;paused=false;
  document.body.classList.remove('fight','train','demo','held','two');
  try{resetInputs();stopAllSound();}catch(e){}
  try{goFull('landscape');}catch(e){}
  try{toTitle();}catch(e){console.error('toTitle',e);show('title');}
  try{menuMusic();sfx('go');}catch(e){}
}
function bindPlayBtn(){
  const bp=document.getElementById('bPlay');
  if(!bp||bp.dataset.bound)return;
  bp.dataset.bound='1';
  bp.addEventListener('click',enterTitleFromSplash);
  bp.addEventListener('touchend',enterTitleFromSplash,{passive:false});
}
bindPlayBtn();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindPlayBtn);


// Initialisation des données, réglages et interface au chargement
window.__refreshPortraits = () => document.querySelectorAll('.card canvas').forEach(cv => portrait(cv, cv.dataset.id));
try{loadCustom();}catch(e){console.error(e);}
try{bindCreator();}catch(e){console.error(e);}
try{updateContinue();}catch(e){console.error(e);}
try{updateAdvHS();}catch(e){console.error(e);}
try{loadSprites();}catch(e){console.error(e);}
try{setMuted(muted);}catch(e){}
try{setMusic(musicOn);}catch(e){}
try{setCtl(CTL);}catch(e){}
try{setCtl2(CTL2);}catch(e){}
try{loadBtnScales();}catch(e){}
try{loadLay();}catch(e){}
try{bindLayoutUI();}catch(e){console.error(e);}
if (typeof initPWA === "function") initPWA();
PB.dmg = DMG_CFG.punch / DMG_SCALE;
KB.dmg = DMG_CFG.kick / DMG_SCALE;
SW.dmg = (DMG_CFG.kick * 0.8) / DMG_SCALE;
/* ---------- Boucle principale ---------- */
let last=performance.now();
function loop(t){
  const dt=Math.min(.033,(t-last)/1000);last=t;now=t/1000;
  gfxTick(dt);
  if(NET.inMatch&&NET.role==='guest'){
    // Combat en ligne, côté invité : l'hôte fait autorité sur la simulation (évite tout
    // désaccord entre les deux téléphones) ; on envoie juste nos intentions et on affiche
    // l'état reçu avec le même pipeline de rendu que le solo.
    try{netSendInput();}catch(e){}
    try{if(NET.lastSnap)applyNetSnapshot(NET.lastSnap);}catch(e){console.error('applyNetSnapshot',e);}
    try{draw();}catch(e){console.error('draw',e);}
  }else{
    try{
      if(M&&M.phase!=='over'&&!paused)updateMatch(dt);
      if(NET.inMatch&&NET.role==='host')netSendSnapshot();
    }catch(e){console.error('updateMatch',e);}
    try{
      draw();
    }catch(e){
      console.error('draw',e);
      if(document.body.classList.contains('demo') && document.querySelector('#splash')?.classList.contains('on')){
        try{
          const c=ctx;
          c.setTransform(DS,0,0,DS,0,0);
          c.clearRect(0,0,(M&&M.two)?innerWidth:W,(M&&M.two)?innerHeight:H);
          drawSplashFallback(c,now);
        }catch(fallbackErr){console.error('splash fallback',fallbackErr);}
      }
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
// Lancement : splash avec combat en fond
setTimeout(()=>{try{startSplashDemo();}catch(e){console.error(e);show('title');}},350);
setTimeout(()=>{if(!M||!M.demo){try{startSplashDemo();}catch(e){}}},900);


