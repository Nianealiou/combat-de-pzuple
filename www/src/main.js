'use strict';
/* =====================================================================
   MAIN BOOTSTRAP & GAME LOOP
   ===================================================================== */
window._enteredTitle = false;

/* --- Splash intro : combat démo en fond --- */
function startSplashDemo(){
  if (window._enteredTitle) return;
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
    if (!window._enteredTitle) {
      show('splash');
      const sp=$('#splash');
      if(sp){sp.style.background='transparent';sp.style.backgroundImage='none';}
    }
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
  window._enteredTitle = true;
  if(ev&&ev.type==='touchend'){try{ev.preventDefault();}catch(e){}}
  const nowMs=Date.now();
  if(nowMs-_playLock<200)return;
  _playLock=nowMs;
  // Transition DOM immédiate pour ne jamais rester bloqué sur le splash
  try{
    const sp=document.getElementById('splash'), tt=document.getElementById('title');
    if(sp)sp.classList.remove('on');
    if(tt)tt.classList.add('on');
  }catch(e){}
  M=null;paused=false;
  document.body.classList.remove('fight','train','demo','held','two');
  try{initAudio();}catch(e){}
  try{resetInputs();stopAllSound();}catch(e){}
  try{goFull('landscape');}catch(e){}
  try{if(typeof bindTitleButtons==='function')bindTitleButtons();}catch(e){}
try{
  const fb=(id,fn)=>{const el=document.getElementById(id);if(el&&!el.onclick)el.onclick=ev=>{try{fn(ev);}catch(err){console.error('fb:'+id,err);}};};
  fb('bTour',()=>{try{initAudio();}catch(e){}try{goFull('landscape');}catch(e){}G.mode='tournoi';buildCountries();show('country');});
  fb('bAdv',()=>{try{initAudio();}catch(e){}try{goFull('landscape');}catch(e){}G.mode='avance';buildCountries();show('country');});
  fb('bQuick',()=>{try{initAudio();}catch(e){}try{goFull('landscape');}catch(e){}G.mode='rapide';buildCountries();show('country');});
  fb('bCreate',()=>{try{initAudio();}catch(e){}openCreator('title');});
  fb('bOpt',()=>{try{initAudio();}catch(e){}openOptions();});
  fb('b2P',()=>{try{initAudio();}catch(e){}chooseTwoFormat();});
  fb('bNet',()=>{try{initAudio();}catch(e){}openNet();});
}catch(e){}
  try{if(typeof updatePwaBtn==='function')updatePwaBtn();}catch(e){}
  try{toTitle();}catch(e){console.error('toTitle',e);try{show('title');}catch(_){}}
  try{menuMusic();sfx('go');}catch(e){}
}
window.enterTitleFromSplash=enterTitleFromSplash;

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
setTimeout(()=>{if(!window._enteredTitle){try{startSplashDemo();}catch(e){console.error(e);show('title');}}},60);
setTimeout(()=>{if(!window._enteredTitle&&(!M||!M.demo)){try{startSplashDemo();}catch(e){}}},900);
