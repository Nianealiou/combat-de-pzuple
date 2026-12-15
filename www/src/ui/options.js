'use strict';
function setCtl(m){
  CTL=m;document.body.classList.toggle('stick',m==='stick');
  try{localStorage.setItem('cdp_ctl',m);}catch(e){}
  const t='Commandes : '+(m==='stick'?'Joystick':'Croix');$('#bCtl').textContent=t;$('#bCtl2').textContent=t;
  const b1=$('#bCtlP1');if(b1)b1.textContent='Joueur 1 : '+(m==='stick'?'Joystick':'Croix');
  resetInputs();
}
// Commandes du joueur 2 (combat à 2) : choix indépendant de celui du joueur 1
function setCtl2(m){
  CTL2=m;document.body.classList.toggle('stick2',m==='stick');
  try{localStorage.setItem('cdp_ctl2',m);}catch(e){}
  const b2=$('#bCtlP2');if(b2)b2.textContent='Joueur 2 : '+(m==='stick'?'Joystick':'Croix');
  resetInputs();
}
function goFull(orient){
  // orient: 'portrait' | 'landscape' | null
  const el=document.documentElement;
  const lock=()=>{
    if(!orient)return;
    try{screen.orientation.lock(orient);}catch(e){
      try{screen.orientation.lock(orient+'-primary');}catch(e2){}
    }
  };
  if(el.requestFullscreen&&!document.fullscreenElement){
    el.requestFullscreen().then(lock).catch(()=>{lock();});
  }else{
    lock();
  }
}
function applyBtnScale(v){
  v=clamp(+v||1,.6,1.6);
  document.documentElement.style.setProperty('--btn-scale',String(v));
  try{localStorage.setItem('cdp_btn_scale',String(v));}catch(e){}
  const el=$('#optBtnV');if(el)el.textContent=Math.round(v*100)+'%';
  const range=$('#optBtn');if(range)range.value=v;
}
function applyBtnScaleTwo(v){
  v=clamp(+v||1,.6,1.6);
  document.documentElement.style.setProperty('--btn-scale-two',String(v));
  try{localStorage.setItem('cdp_btn_scale_two',String(v));}catch(e){}
  const el=$('#optBtnTwoV');if(el)el.textContent=Math.round(v*100)+'%';
  const range=$('#optBtnTwo');if(range)range.value=v;
}
function loadBtnScales(){
  try{
    const a=localStorage.getItem('cdp_btn_scale');if(a)applyBtnScale(a);
    const b=localStorage.getItem('cdp_btn_scale_two');if(b)applyBtnScaleTwo(b);
  }catch(e){}
}
function updateAdvHS(){
  const el=$('#advHS');if(!el)return;
  const hs=loadAdvHS();
  el.textContent=hs.score>0?('Solo avancé — Record : '+hs.score+' pts · '+hs.waves+' vagues ('+hs.name+')'):'Solo avancé — 12 vagues, score, bosses élite';
}

/* --- Boutons --- */
function safeOn(id, fn){
  const el=document.getElementById(id);
  if(el)el.onclick=ev=>{try{fn(ev);}catch(err){console.error('btn:'+id,err);}};
}
function bindTitleButtons(){
  safeOn('bTour',()=>{try{initAudio();}catch(e){}try{goFull('landscape');}catch(e){}try{sfx('go');}catch(e){}G.mode='tournoi';buildCountries();show('country');});
  safeOn('bAdv',()=>{try{initAudio();}catch(e){}try{goFull('landscape');}catch(e){}try{sfx('go');}catch(e){}G.mode='avance';buildCountries();show('country');});
  safeOn('bQuick',()=>{try{initAudio();}catch(e){}try{goFull('landscape');}catch(e){}try{sfx('go');}catch(e){}G.mode='rapide';buildCountries();show('country');});
  safeOn('bCreate',()=>{try{initAudio();}catch(e){}openCreator('title');});
  safeOn('bCont',()=>{try{initAudio();}catch(e){}try{goFull();}catch(e){}const t=loadTour();if(!t)return;T=t;G.briefed[T.pid]=1;G.mode='tournoi';nextFight();});
  safeOn('bOpt',()=>{try{initAudio();}catch(e){}openOptions();});
  safeOn('b2P',()=>{try{initAudio();}catch(e){}chooseTwoFormat();});
  safeOn('bNet',()=>{try{initAudio();}catch(e){}try{goFull();}catch(e){}openNet();});
  document.querySelectorAll('#titleDiffRow button[data-diff]').forEach(b=>{
    b.onclick=()=>setDiff(b.dataset.diff);
  });
}
window.bindTitleButtons=bindTitleButtons;
bindTitleButtons();
function syncDiffUI(){
  const lab=(DIFFS.find(d=>d[0]===G.diff)||DIFFS[1])[1];
  if($('#bDiff'))$('#bDiff').textContent='Difficulté : '+lab;
  document.querySelectorAll('#titleDiffRow button[data-diff], #optDiffRow button[data-diff]').forEach(b=>{
    b.className=(+b.dataset.diff===G.diff)?'btn sm':'btn alt sm';
  });
}
function setDiff(v){
  G.diff=+v;
  try{localStorage.setItem('cdp_diff',String(G.diff));}catch(e){}
  syncDiffUI();
}
$('#bDiff').onclick=()=>{const k=(DIFFS.findIndex(d=>d[0]===G.diff)+1)%DIFFS.length;setDiff(DIFFS[k][0]);};
document.querySelectorAll('#titleDiffRow button[data-diff]').forEach(b=>{
  b.onclick=()=>setDiff(b.dataset.diff);
});
try{const sd=localStorage.getItem('cdp_diff');if(sd)G.diff=+sd;}catch(e){}
syncDiffUI();
$('#bCreate2').onclick=()=>{initAudio();openCreator('select');};
$('#bCBack').onclick=()=>show('title');
$('#bBack').onclick=()=>show('country');

$('#bSound').onclick=()=>{initAudio();setMuted(!muted);};
$('#bSound2').onclick=()=>{initAudio();setMuted(!muted);};
$('#bMusic').onclick=()=>{initAudio();setMusic(!musicOn);};
$('#bMusic2').onclick=()=>{initAudio();setMusic(!musicOn);if(musicOn&&M){startMusic(M.cont,M.stage,M.round);}};
$('#bCtl').onclick=()=>setCtl(CTL==='pad'?'stick':'pad');
if($('#bCtlP1'))$('#bCtlP1').onclick=()=>setCtl(CTL==='pad'?'stick':'pad');
if($('#bCtlP2'))$('#bCtlP2').onclick=()=>setCtl2(CTL2==='pad'?'stick':'pad');
$('#bCtl2').onclick=()=>setCtl(CTL==='pad'?'stick':'pad');
/* Multi local / Wi-Fi */
safeOn('bOpt',()=>{try{initAudio();}catch(e){}openOptions();});
safeOn('b2P',()=>{try{initAudio();}catch(e){}chooseTwoFormat();});
function chooseTwoFormat(){
  endScreen('2 joueurs · même téléphone','Choisissez le format du combat :',[
    ['1 contre 1',()=>startTwoPicks(1)],
    ['5 contre 5 (relais)',()=>startTwoPicks(5)],
    ['Retour',toTitle,true]
  ]);
}
function startTwoPicks(n){
  G.mode='two';G.twoTeam=n;G.picks=[];
  G.twoStep=1;
  G.country=null;buildCountries();show('country');
}
safeOn('bNet',()=>{try{initAudio();}catch(e){}try{goFull();}catch(e){}openNet();});
function openOptions(){
  const o=DMG_CFG;
  $('#optPunch').value=o.punch;$('#optPunchV').textContent=o.punch+'%';
  $('#optKick').value=o.kick;$('#optKickV').textContent=o.kick+'%';
  $('#optSp').value=o.special;$('#optSpV').textContent=o.special+'%';
  $('#optUlt').value=o.ult;$('#optUltV').textContent=o.ult+'%';
  $('#optGrab').value=o.grab;$('#optGrabV').textContent=o.grab+'%';
  if(master)$('#optVol').value=master.gain.value;$('#optVolV').textContent=(master?master.gain.value:1.4).toFixed(1);
  try{
    const bs=localStorage.getItem('cdp_btn_scale');if(bs&&$('#optBtn'))$('#optBtn').value=bs;
    const bt=localStorage.getItem('cdp_btn_scale_two');if(bt&&$('#optBtnTwo'))$('#optBtnTwo').value=bt;
  }catch(e){}
  applyBtnScale($('#optBtn')?$('#optBtn').value:1);
  applyBtnScaleTwo($('#optBtnTwo')?$('#optBtnTwo').value:1);
  document.querySelectorAll('#optDiffRow button').forEach(b=>{
    b.onclick=()=>setDiff(b.dataset.diff);
  });
  syncDiffUI();
  document.querySelectorAll('#optWeatherRow button[data-weather]').forEach(b=>{
    b.onclick=()=>setWeather(b.dataset.weather);
  });
  syncWeatherUI();
  if(SET.duration==='inf'){$('#optDur').value=70;$('#optDurV').textContent='Illimité';}
  else{$('#optDur').value=SET.duration;$('#optDurV').textContent=SET.duration+'s';}
  show('options');
}
function syncWeatherUI(){
  document.querySelectorAll('#optWeatherRow button[data-weather]').forEach(b=>{
    b.className=(b.dataset.weather===SET.weather)?'btn sm':'btn alt sm';
  });
}
function setWeather(w){
  SET.weather=w;try{localStorage.setItem('cdp_weather',w);}catch(e){}
  syncWeatherUI();
}
['optPunch','optKick','optSp','optUlt','optGrab','optVol','optBtn','optBtnTwo','optDur'].forEach(id=>{
  const el=$('#'+id);if(!el)return;
  el.oninput=()=>{const v=+el.value;const map={optPunch:'punch',optKick:'kick',optSp:'special',optUlt:'ult',optGrab:'grab'};
    if(map[id]){DMG_CFG[map[id]]=v;$('#'+id+'V').textContent=v+'%';}
    else if(id==='optVol'){$('#optVolV').textContent=v.toFixed(1);if(master)master.gain.value=v;}
    else if(id==='optBtn')applyBtnScale(v);
    else if(id==='optBtnTwo')applyBtnScaleTwo(v);
    else if(id==='optDur'){SET.duration=v;$('#optDurV').textContent=v+'s';try{localStorage.setItem('cdp_duration',String(v));}catch(e){}}
  };
});
$('#optDurInf').onclick=()=>{
  SET.duration='inf';$('#optDurV').textContent='Illimité';
  try{localStorage.setItem('cdp_duration','inf');}catch(e){}
};
$('#optBack').onclick=()=>show('title');
$('#optSave').onclick=()=>{
  // Applique les % aux bases pour le prochain combat
  PB.dmg=DMG_CFG.punch/DMG_SCALE;KB.dmg=DMG_CFG.kick/DMG_SCALE;SW.dmg=(DMG_CFG.kick*.8)/DMG_SCALE;
  // Les spéciaux et ultimes utilisent les valeurs à la construction
  try{localStorage.setItem('cdp_dmg',JSON.stringify(DMG_CFG));}catch(e){}
  show('title');
};

$('#bGo').onclick = () => {
  if (!G.pick) return;
  initAudio();
  if (G.testerBoss) {
    const tb = G.testerBoss;
    launch(G.pick, tb.eid, tb.lvl, 'Test développeur · ' + FIGHTERS[tb.eid].name, (won, retry) => {
      endScreen(won ? 'Victoire de test !' : 'Défaite de test', 'Combat direct contre ' + FIGHTERS[tb.eid].name + '.',
        [['Rejouer', retry], ['Autre boss', () => { G.testerBoss = null; openTesterMenu(); }], ['Menu', toTitle, true]]);
    });
    return;
  }
  if (G.mode === 'net') {
    const n = NET.teamN || 1;
    if (n > 1 && NET.myTeam && NET.myTeam.includes(G.pick)) {
      toast('⚠️ Déjà dans ton équipe : choisis un champion différent.');
      return;
    }
    if (!NET.myTeam) NET.myTeam = [];
    NET.myTeam.push(G.pick);
    if (NET.myTeam.length < n) {
      toast('✅ Champion ' + NET.myTeam.length + '/' + n + ' choisi — au suivant !');
      G.country = null; buildCountries(); show('country');
      return;
    }
    netSend({ t: 'team', ids: NET.myTeam });
    endScreen('En attente…', 'Ton équipe est prête. On attend l’autre joueur…', []);
    if (NET.role === 'host' && NET.otherTeam) netTryStartHost();
    return;
  }
  if (G.mode === 'two') {
    const n = G.twoTeam || 1;
    if (n <= 1) {
      G.picks.push(G.pick);
      if (G.picks.length === 1) {
        toast('✅ Joueur 1 prêt ! Au tour du Joueur 2 de choisir.');
        G.country = null; buildCountries(); show('country');
      } else {
        startTwoLocal(G.picks[0], G.picks[1]);
      }
      return;
    }
    const teamNo = G.picks.length < n ? 1 : 2;
    const startIdx = teamNo === 1 ? 0 : n;
    const teamSoFar = G.picks.slice(startIdx);
    if (teamSoFar.includes(G.pick)) {
      toast('⚠️ Déjà choisi pour cette équipe : choisis-en un différent.');
      return;
    }
    G.picks.push(G.pick);
    if (G.picks.length < n * 2) {
      if (G.picks.length === n) toast('✅ Équipe du Joueur 1 complète (5/5) ! Au tour du Joueur 2.');
      else toast('✅ Champion ' + (teamNo === 1 ? G.picks.length : G.picks.length - n) + '/' + n + ' choisi — au suivant !');
      G.country = null; buildCountries(); show('country');
    } else {
      G.team1 = G.picks.slice(0, n); G.team2 = G.picks.slice(n);
      G.gIdx1 = 0; G.gIdx2 = 0; G.gCarryHp = null; G.gCarrySide = null; G.gLost1 = []; G.gLost2 = [];
      startGauntletDuel(true);
    }
    return;
  }
  if (G.mode === 'tournoi') startTournament(G.pick);
  else if (G.mode === 'avance') startAdvanced(G.pick);
  else startQuick(G.pick);
};
