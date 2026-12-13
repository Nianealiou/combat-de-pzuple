'use strict';
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));}

/* ---- Relais 5 contre 5 : interface commune (local + en ligne) ---- */
let toastTok=0;
function toast(msg,ms){
  const el=$('#toast');if(!el)return;
  el.textContent=msg;el.classList.add('on');
  const tok=++toastTok;
  setTimeout(()=>{if(tok===toastTok)el.classList.remove('on');},ms||1800);
}
function hideRoster(){const r=$('#roster');if(r)r.style.display='none';const g=$('#gBreak');if(g){g.style.display='none';g.innerHTML='';}G.gbTok=(G.gbTok||0)+1;}
function renderRoster(){
  const r=$('#roster');if(!r)return;
  const t1=G.team1,t2=G.team2;
  if(!t1||!t2||t1.length<2){r.style.display='none';return;}
  r.style.display='block';
  const mk=(team,idx,lost)=>team.map((id,i)=>{const f=FIGHTERS[id]||{name:'?'};
    return '<div class="rt'+(i===idx?' cur':'')+(lost&&lost[i]?' lost':'')+'" title="'+f.name+'">'+((COUNTRIES[f.c]&&COUNTRIES[f.c].flag)||f.flag||'')+'<small>'+f.name.slice(0,4)+'</small></div>';}).join('');
  $('#rosA').innerHTML=mk(t1,G.gIdx1,G.gLost1);
  $('#rosB').innerHTML=mk(t2,G.gIdx2,G.gLost2);
}
// Enchaîne directement le duel suivant : message + compte à rebours de 3 s, sans écran de sortie
function gauntletBreak(msg,next){
  const el=$('#gBreak');if(!el){next&&next();return;}
  const tok=(G.gbTok=(G.gbTok||0)+1);
  const two=document.body.classList.contains('two');
  let n=3;
  const inner=c=>'<div><div class="gm">'+msg+'</div><div class="gc">'+c+'</div><div class="gs">Duel suivant…</div></div>';
  const paint=c=>{el.innerHTML=two?('<div class="gh flip">'+inner(c)+'</div><div class="gh">'+inner(c)+'</div>'):inner(c);};
  el.style.display='flex';
  const tick=()=>{
    if(G.gbTok!==tok)return; // annulé (ex. l'hôte a déjà relancé)
    if(n<=0){el.style.display='none';el.innerHTML='';next&&next();return;}
    paint(n);n--;setTimeout(tick,1000);
  };
  tick();
}
function toTitle(){
  hideRoster();
  M=null;paused=false;document.body.classList.remove('fight','train','demo','held','two');resize();resetInputs();stopAllSound();try{goFull('landscape');}catch(e){}
  menuStage=['alien','togo','japon','bresil','volcan','temple','cascade','desert','space','dojo','jungle','olympie','abattoir','necropole','fosse'][rnd(15)];
  updateContinue();updateAdvHS();show('title');menuMusic();
}
const SEX=g=>g==='f'?'♀':'♂';

/* --- Choix du pays (5 continents, 20 pays) --- */
function customIds(){return Object.keys(FIGHTERS).filter(k=>k.startsWith('custom_')&&k!=='custom_prev');}
function buildCountries(){
  const box=$('#clist');box.innerHTML='';
  if(customIds().length){
    const b=document.createElement('button');b.className='cbtn';b.style.marginBottom='1vh';
    b.innerHTML='<b>⭐ Mes champions</b><small>'+customIds().length+' champion(s) créé(s)</small>';
    b.onclick=()=>{initAudio();G.country='custom';buildChamps('custom');show('select');};
    box.appendChild(b);
  }
  for(const ck in CONT){
    const h=document.createElement('div');h.className='cont';h.textContent=CONT[ck];box.appendChild(h);
    const row=document.createElement('div');row.className='crow';box.appendChild(row);
    Object.keys(COUNTRIES).filter(k=>COUNTRIES[k].cont===ck).forEach(cid=>{
      const ct=COUNTRIES[cid],ppl=discsOfCountry(cid).map(k=>DISC[k].people.split(' (')[0]).join(' · ');
      const b=document.createElement('button');b.className='cbtn';
      b.innerHTML='<b>'+ct.flag+' '+ct.name+'</b><small>'+ppl+'</small>';
      b.onclick=()=>{initAudio();G.country=cid;buildChamps(cid);show('select');};
      row.appendChild(b);
    });
  }
}
/* --- Choix du champion (portrait dessiné par le jeu) --- */
function buildChamps(cid){
  const g=$('#cards');g.innerHTML='';
  const ids=cid==='custom'?customIds():champsOfCountry(cid);
  $('#selTitle').textContent=cid==='custom'?'⭐ Mes champions':COUNTRIES[cid].flag+' '+COUNTRIES[cid].name+' : choisis ton champion';
  if(!ids.length)g.innerHTML='<p>Tu n’as pas encore créé de champion.</p>';
  ids.forEach(id=>{
    const d=FIGHTERS[id],el=document.createElement('button');
    el.className='card';el.dataset.id=id;
    let stats='';d.stars.forEach((v,i)=>{stats+='<div class="st"><b>'+NAMES_STAT[i]+'</b><u><i style="--v:'+v+'"></i></u></div>';});
    el.innerHTML='<canvas width="90" height="150"></canvas><div class="ci"><div class="cn">'+d.name+' '+SEX(d.g)+'</div>'+
      '<div class="cs">'+d.people+' · '+d.disc+'</div><div class="arch">'+d.archName+' : '+d.archText+'</div>'+stats+
      '<div class="cp">★ '+d.sp.name+'</div><div class="cst2">'+d.story+'</div></div><span class="demo" data-demo="1">▶ Voir</span>'+(d.custom?'<span class="del" data-del="1">✖</span>':'');
    el.addEventListener('click',ev=>{
      initAudio();
      if(ev.target.dataset&&ev.target.dataset.demo){openDemo(id,()=>show('select'));return;}
      if(ev.target.dataset&&ev.target.dataset.del){
        if(confirm('Supprimer ce champion ?')){
          const idx=parseInt(id.split('_')[1],10);let arr=[];
          try{arr=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'[]');}catch(e){}
          arr.splice(idx,1);saveCustom(arr);loadCustom();buildChamps('custom');
        }
        return;
      }
      G.pick=id;
      g.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x===el));
      $('#pickInfo').textContent='★ '+d.sp.name+' : '+d.sp.desc;
      $('#bGo').disabled=false;
    });
    g.appendChild(el);
    const pc=el.querySelector('canvas');pc.dataset.id=id;portrait(pc,id);
  });
  G.pick=null;$('#bGo').disabled=true;$('#pickInfo').textContent='Touche un champion pour le choisir.';
  if($('#bDiff'))$('#bDiff').style.display=''; // difficulté toujours visible
  syncDiffUI();
}

/* --- Fenêtre des commandes (avant le combat) --- */
const THROW_TXT={over:'projection par-dessus l’épaule',slam:'écrasement au sol',lift:'levée puis chute',trip:'croche-pied',suplex:'projection arrière',lock:'clé qui paralyse'};
const STANCE_TXT={guard:'garde classique',low:'posture basse de lutteur',sumo:'posture large de sumo',upright:'posture droite et précise',bounce:'petits rebonds',
  ginga:'balancement (ginga)',stick:'porte un bâton',wide:'posture large et calme',open:'main d’avant tendue en bouclier',sway:'ondulation fluide'};
function kline(a,b){return '<div class="k"><i>'+a+'</i><span>'+b+'</span></div>';}
function briefKeys(){
  const pad=CTL==='pad';
  return '<h3>Commandes</h3>'+
    kline(pad?'◀ ▶':'Joystick','Se déplacer. « Arrière » = la direction qui s’éloigne de l’adversaire')+
    kline(pad?'⬆':'Joystick ↑','Sauter. Avec une direction : saut en avant ou en arrière')+
    kline(pad?'⬇':'Joystick ↓','Se baisser : esquive les coups hauts (poing, pied)')+
    kline('👊','Poing haut. ⬇ + 👊 = poing bas. Arrière + 👊 = poing arrière (remontant, lance en l’air)')+
    kline('🦶','Pied haut. ⬇ + 🦶 = pied bas (balayage). Arrière + 🦶 = pied arrière (tournoyant, très puissant)')+
    kline('Combos','Enchaîne des coups qui touchent (poing = P, pied = K, bas = L / S, arrière = U / R) : chaque champion a 3 combos')+
    kline('🛡','Garde : peu de dégâts. + joystick ARRIÈRE au moment du coup = CONTRE (pied). Trop tôt/tard = garde annulée !')+
    kline('👊 maintenu','0,5 s puis relâche : coup chargé qui <b>brise la garde</b>')+
    kline('🏃','Courir avec une direction. Vers l’adversaire jusqu’au contact = <b>PRISE</b> : il est bloqué, appuie sur ★ pour la prise spéciale. En arrière = recul rapide')+
    kline('🖐','<b>Sortie de prise</b> : le bouton grisé se réveille quand on te tient. Appuie dessus avant la fin du cercle (1,5 s) : tu te dégages, sans dégâts')+
    kline('Après la prise','Tu as 1,5 s. 👊 = écraser · ▶+👊 = projeter devant · ◀+👊 = projeter derrière · 🦶 = genoux · ▶+🦶 = croche-pied · ◀+🦶 = lever et lancer · ★ = prise spéciale du champion')+
    kline('★','Coup spécial du champion (se recharge)')+
    kline('⚡','<b>Ultime</b> (jauge pleine) : ton champion fonce sur l’adversaire. S’il le touche et que l’adversaire ne garde pas, l’ultime filmé se lance. S’il bloque, esquive ou contre, ça rate et tu recules d’un bond');
}
function briefMoves(f){
  const LT={P:'👊',K:'🦶',L:'⬇👊',S:'⬇🦶',U:'◀👊',R:'◀🦶'};
  const seqTxt=q=>q.split('').map(x=>LT[x]||x).join(' ');
  const normals=f.combos.filter(c=>!c.secret);
  const secrets=(f.secrets||f.combos.filter(c=>c.secret));
  let secHtml='';
  if(SHOW_SECRETS){
    secHtml='<h3 style="margin-top:1vh;color:#ff5ee1">✦ Coups secrets (mode test)</h3>'+
      secrets.map(c=>kline(seqTxt(c.seq),'✦ '+c.name)).join('');
  }else{
    secHtml='<div style="margin-top:.8vh;opacity:.7"><b>✦ Secrets :</b> 3 coups cachés à découvrir en combat…</div>';
  }
  return '<h3>'+f.name+' '+SEX(f.g)+'</h3>'+
    '<div><b>Style :</b> '+f.disc+' ('+(STANCE_TXT[f.stance]||'')+')</div>'+
    '<div><b>Personnalité :</b> '+f.archName+', '+f.archText+'</div>'+
    '<div><b>★ '+f.sp.name+' :</b> '+f.sp.desc+' (recharge '+f.sp.cd+' s)</div>'+
    '<div><b>🏃 Course :</b> '+RUN_TXT[f.run.kind]+' (vitesse ×'+f.run.mul+')</div>'+
    '<div><b>🖐 Prise spéciale :</b> '+f.gsp.name+' ('+THROW_TXT[f.gsp.throw]+')</div>'+
    '<div><b>⚡ Ultime :</b> '+f.ult.name+'</div>'+
    '<div><b>💥 Charge :</b> Maintiens 👊 ou 🦶 ~0,4 s puis relâche → projection loin</div>'+
    '<h3 style="margin-top:1vh">Combos</h3>'+
    normals.map(c=>kline(seqTxt(c.seq),c.name)).join('')+
    secHtml;
}
function openBrief(pid,next,back,goLabel){
  G.curPid=pid;
  $('#brTitle').textContent='Commandes et test';
  $('#brKeys').innerHTML=briefKeys();$('#brMoves').innerHTML=briefMoves(FIGHTERS[pid]);
  $('#brGo').textContent=goLabel||'Combattre';
  $('#brGo').onclick=()=>{G.briefed[pid]=1;next();};
  $('#brBack').onclick=()=>back();
  $('#brTrain').onclick=()=>startTraining(pid,()=>openBrief(pid,next,back,goLabel));
  show('brief');
}
function ensureBrief(pid,next){
  if(G.briefed[pid])next();else openBrief(pid,next,()=>show('select'));
}
/* --- Entraînement : un mannequin, une vie infinie --- */
function startTraining(pid,back){
  G.trainBack=back;
  const dummy=pid==='sumo_0'?'boxe_0':'sumo_0';
  startMatch(pid,dummy,0,()=>{},{train:true});
  $('#trDummy').textContent='Mannequin : passif';
}
function endTraining(){
  const back=G.trainBack;M=null;paused=false;document.body.classList.remove('fight','train');resetInputs();stopAllSound();
  if(back)back();else toTitle();
}
$('#trDummy').onclick=()=>{
  if(!M||!M.train)return;
  const order=['idle','guard','fight'],lab={idle:'passif',guard:'garde',fight:'combat'};
  M.dummy=order[(order.indexOf(M.dummy)+1)%3];
  $('#trDummy').textContent='Mannequin : '+lab[M.dummy];
};
$('#trEnd').onclick=()=>endTraining();

/* --- Face à face --- */
function sideHTML(d){return '<div class="vn">'+d.flag+' '+d.name+' '+SEX(d.g)+'</div><div class="vc">'+d.country+' · '+d.people+'</div><div class="vsp">'+d.archName+' · ★ '+d.sp.name+'</div>';}
function showVersus(pid,eid,label,go){
  const p=FIGHTERS[pid],e=FIGHTERS[eid];
  $('#vsLabel').textContent=label;$('#vsP').innerHTML=sideHTML(p);$('#vsE').innerHTML=sideHTML(e);
  $('#vsLore').textContent=e.lore;$('#vsTip').textContent='Conseil : '+e.tip;
  menuStage=e.stage;
  menuMusic();
  $('#vsGo').onclick=()=>{initAudio();go();};
  $('#vsKeys').onclick=()=>openBrief(pid,()=>show('versus'),()=>show('versus'),'Retour au combat');
  show('versus');
}
const DIFFS=[[1.5,'Facile'],[3.2,'Normal'],[5.0,'Difficile'],[6.5,'Cauchemar']];
G.diff=3.2; // défaut = Normal (plus dur qu’avant)
const stars=l=>{const n=clamp(Math.round(l/6*4)+1,1,5);return '★'.repeat(n)+'☆'.repeat(5-n);};
function launch(pid,eid,lvl,label,after,eid2){
  showVersus(pid,eid,label+' · difficulté '+stars(lvl)+(eid2?' · 2 contre 1 : '+FIGHTERS[eid2].name:''),()=>{
    startMatch(pid,eid,lvl,won=>after(won,()=>launch(pid,eid,lvl,label,after,eid2)),{eid2});
  });
}
function endScreen(title,text,buttons){
  $('#endT').textContent=title;$('#endP').textContent=text;
  const b=$('#endB');b.innerHTML='';
  buttons.forEach(([label,fn,alt])=>{const x=document.createElement('button');x.className='btn'+(alt?' alt':'');x.textContent=label;x.onclick=fn;b.appendChild(x);});
  show('endScr');menuMusic();
}

/* --- Tournoi : 11 combats, difficulté croissante : pays (3), continent (3), monde (4), Xylon --- */
function champOf(did){return did+'_'+rnd(3);}
function champOfCountry(cid){const ds=discsOfCountry(cid);return champOf(ds[rnd(ds.length)]);}
const SAVE_KEY='cdp_save';
function saveTour(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({pid:T.pid,cid:T.cid,cont:T.cont,steps:T.steps,i:T.i}));}catch(e){}}
function clearTour(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}
function loadTour(){try{const t=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(t&&FIGHTERS[t.pid]&&t.steps.every(x=>FIGHTERS[x.eid]))return t;}catch(e){}return null;}
function updateContinue(){const t=loadTour(),b=$('#bCont');if(!b)return;const ok=t&&FIGHTERS[t.pid];b.style.display=ok?'':'none';if(ok)b.textContent='Continuer : '+FIGHTERS[t.pid].name+' (combat '+(t.i+1)+'/'+t.steps.length+')';}
function startTournament(pid){
  const me=FIGHTERS[pid],cid=me.cid,cont=COUNTRIES[cid].cont;let steps=[];
  const fresh=gen=>{let e=gen(),n=0;while((steps.some(s=>s.eid===e)||e===pid)&&n++<10)e=gen();return e;};
  const lab='Championnat national : '+COUNTRIES[cid].flag+' '+COUNTRIES[cid].name;
  // 1) national (3 combats) : les autres peuples du pays, puis des champions du même peuple, puis une qualification
  shuffle(discsOfCountry(cid).filter(k=>k!==me.did)).forEach(k=>steps.push({eid:champOf(k),phase:'pays',label:lab}));
  shuffle([0,1,2].map(i=>me.did+'_'+i).filter(x=>x!==pid)).forEach(x=>{if(steps.length<3)steps.push({eid:x,phase:'pays',label:lab});});
  while(steps.length<3){const o=shuffle(Object.keys(COUNTRIES).filter(k=>COUNTRIES[k].cont===cont&&k!==cid))[0];steps.push({eid:fresh(()=>champOfCountry(o)),phase:'pays',label:lab+' (qualification)'});}
  steps=steps.slice(0,3);
  // 2) continent (3 combats) : tous les autres pays du continent
  const rivals=shuffle(Object.keys(COUNTRIES).filter(k=>COUNTRIES[k].cont===cont&&k!==cid)),cl=['quart de finale','demi-finale','finale'];
  rivals.forEach((k,i)=>steps.push({eid:fresh(()=>champOfCountry(k)),phase:'continent',label:CONT_LABEL[cont]+' · '+(cl[i+(3-rivals.length)]||'finale')}));
  // 3) monde (4 combats) : un champion de chaque autre continent
  const others=shuffle(Object.keys(CONT).filter(k=>k!==cont)),wl=['huitième de finale','quart de finale','demi-finale','finale'];
  others.forEach((k,i)=>{const cs=Object.keys(COUNTRIES).filter(x=>COUNTRIES[x].cont===k);
    steps.push({eid:fresh(()=>champOfCountry(cs[rnd(cs.length)])),phase:'monde',label:'Championnat du monde · '+wl[i+(4-others.length)]});});
  // 4) les trois bosses Xylon
  steps.push({eid:'alien',phase:'boss',label:'Boss 1/3 : Zorg’Thak, Guerrier Xylon'});
  steps.push({eid:'alien',eid2:'alien2',phase:'boss',label:'Boss 2/3 : Zorg’Thak revient avec Vex’Rahl (2 contre 1)'});
  steps.push({eid:'alien3',phase:'boss',label:'Boss final : Empereur Kael’Zhul, deux fois plus grand et monstrueux'});
  // difficulté croissante, bosses très durs
  steps.forEach((st,i)=>{
    if(st.eid2)st.lvl=5.8;                 // combat 2 contre 1 : chacun un peu moins fort individuellement
    else if(st.eid==='alien')st.lvl=5.5;
    else if(st.eid==='alien2')st.lvl=6.2;
    else if(st.eid==='alien3')st.lvl=7.0;
    else st.lvl=+(1.8 + i/(steps.length-4)*4.2).toFixed(2);
  });
  T={pid,cid,cont,steps,i:0};saveTour();
  ensureBrief(pid,nextFight);
}
function nextFight(){
  const s=T.steps[T.i],n=T.steps.length,boss=s.phase==='boss';
  const isFinal=s.eid==='alien3';
  launch(T.pid,s.eid,s.lvl,s.label+' · combat '+(T.i+1)+'/'+n,(won,retry)=>{
    if(!won){endScreen('Défaite…','Relève-toi, champion. La Terre compte sur toi. Ta progression est sauvegardée.',[['Réessayer',retry],['Menu',toTitle,true]]);return;}
    if(isFinal){clearTour();endScreen('La Terre est sauvée !','Tu as vaincu l’Empereur Xylon et ses généraux. Les envahisseurs repartent, honorés par leur défaite. Les peuples du monde entier te doivent leur liberté.',[['Menu principal',toTitle]]);return;}
    const nx=T.steps[T.i+1],nf=FIGHTERS[nx.eid];let title='Victoire !',txt='Combat '+(T.i+2)+' sur '+n+'. Prochain adversaire : '+nf.name+(nf.people?(' ('+nf.people.split(' (')[0]+')'):'')+'.';
    if(nx.phase!==s.phase){
      if(s.phase==='pays'){title='Champion national !';txt='Tu portes les couleurs de '+COUNTRIES[T.cid].flag+' '+COUNTRIES[T.cid].name+'. Prochaine étape : '+CONT_LABEL[T.cont]+'.';}
      else if(s.phase==='continent'){title='Champion du continent !';txt='Tu es le champion '+CONT_DE[T.cont]+'. Prochaine étape : le championnat du monde.';}
      else if(s.phase==='monde'){title='Champion du monde !';txt='Trois guerriers Xylon t’attendent : le Champion, le Général, puis l’Empereur.'}
    }
    T.i++;saveTour();
    endScreen(title,txt,[['Combat suivant',()=>nextFight()],['Menu (progression sauvegardée)',toTitle,true]]);
  },s.eid2);
}
function startQuick(pid){
  const me=FIGHTERS[pid],pool=Object.keys(DISC).filter(k=>DISC[k].c&&k!==me.did);
  const go=()=>launch(pid,champOf(pool[rnd(pool.length)]),G.diff,'Combat rapide',(won)=>{
    endScreen(won?'Victoire !':'Défaite…',won?'Bien joué !':'Tu feras mieux la prochaine fois.',
      [['Rejouer',go],['Changer de champion',()=>{buildChamps(G.country);show('select');},true],['Menu',toTitle,true]]);
  });
  ensureBrief(pid,go);
}

/* =====================================================================
   MODE SOLO AVANCÉ — survie en 12 vagues, score, élites & bosses
   ===================================================================== */
const ADV_SAVE='cdp_adv_hs';
function loadAdvHS(){try{return JSON.parse(localStorage.getItem(ADV_SAVE)||'{"score":0,"waves":0,"name":"—"}');}catch(e){return{score:0,waves:0,name:'—'};}}
function saveAdvHS(score,waves,name){
  const cur=loadAdvHS();
  if(score>(cur.score||0))try{localStorage.setItem(ADV_SAVE,JSON.stringify({score,waves,name}));}catch(e){}
}
let ADV=null;
function buildAdvWaves(pid){
  const me=FIGHTERS[pid],pool=Object.keys(DISC).filter(k=>DISC[k].c&&k!==me.did);
  const pick=()=>{let e=champOf(pool[rnd(pool.length)]),n=0;while(e===pid&&n++<8)e=champOf(pool[rnd(pool.length)]);return e;};
  const waves=[];
  // Vagues 1-3 : échauffement
  for(let i=0;i<3;i++)waves.push({eid:pick(),lvl:1.5+i*.4,phase:'warm',label:'Vague '+(i+1)+' · Échauffement'});
  // Vagues 4-6 : pression
  for(let i=0;i<3;i++)waves.push({eid:pick(),lvl:2.8+i*.5,phase:'pressure',label:'Vague '+(i+4)+' · Pression'});
  // Vague 7 : Boss 1
  waves.push({eid:'alien',lvl:5.0,phase:'elite',label:'Vague 7 · Élite : Zorg’Thak'});
  // Vagues 8-10 : enfer
  for(let i=0;i<3;i++)waves.push({eid:pick(),lvl:4.2+i*.45,phase:'hell',label:'Vague '+(i+8)+' · Enfer'});
  // Vague 11 : Boss 2
  waves.push({eid:'alien2',lvl:6.0,phase:'elite',label:'Vague 11 · Élite : Vex’Rahl ×2'});
  // Vague 12 : Ultima
  waves.push({eid:'alien3',lvl:7.0,phase:'final',label:'Vague 12 · Ultime : Kael’Zhul'});
  return waves;
}
function startAdvanced(pid){
  const waves=buildAdvWaves(pid);
  ADV={pid,waves,i:0,score:0,combo:0,hpCarry:null};
  ensureBrief(pid,nextAdvFight);
}
function nextAdvFight(){
  if(!ADV)return;
  const w=ADV.waves[ADV.i],n=ADV.waves.length;
  const label=w.label+' · score '+ADV.score;
  showVersus(ADV.pid,w.eid,label,()=>{
    startMatch(ADV.pid,w.eid,w.lvl,won=>{
      if(!won){
        saveAdvHS(ADV.score,ADV.i,FIGHTERS[ADV.pid].name);
        const hs=loadAdvHS();
        endScreen('Survie terminée',
          'Vagues réussies : '+ADV.i+'/'+n+'\nScore : '+ADV.score+'\nRecord : '+hs.score+' ('+hs.name+', '+hs.waves+' vagues)',
          [['Rejouer',()=>startAdvanced(ADV.pid)],['Menu',toTitle,true]]);
        return;
      }
      // Score : base + bonus vie restante + bonus KO rapide
      const p=M&&M.p,hpBonus=p?Math.round((p.hp/p.hpMax)*80):40;
      const wavePts=100+ADV.i*25+(w.phase==='elite'?150:0)+(w.phase==='final'?300:0);
      ADV.score+=wavePts+hpBonus;
      ADV.combo++;
      // Carry HP partiel (récupère 35 % de la vie manquante)
      if(p)ADV.hpCarry=Math.min(p.hpMax,p.hp+Math.round((p.hpMax-p.hp)*.35));
      if(ADV.i>=n-1){
        ADV.score+=500; // bonus clear
        saveAdvHS(ADV.score,n,FIGHTERS[ADV.pid].name);
        endScreen('Solo avancé réussi !',
          'Tu as survécu aux 12 vagues.\nScore final : '+ADV.score+'\nCombo de victoires : '+ADV.combo,
          [['Rejouer',()=>startAdvanced(ADV.pid)],['Menu',toTitle,true]]);
        return;
      }
      ADV.i++;
      const nx=ADV.waves[ADV.i];
      endScreen('Vague '+ADV.i+' réussie !',
        'Score : '+ADV.score+' (+'+(wavePts+hpBonus)+')\nProchain : '+nx.label+'\nVie partiellement restaurée.',
        [['Continuer',()=>nextAdvFight()],['Menu',toTitle,true]]);
    },{adv:true});
  });
}
/* fin mode solo avancé */

/* --- Multi local 2 joueurs même téléphone --- */
function startTwoLocal(p1,p2){
  // Combat simple 1 contre 1 (le relais 5 contre 5 passe par startGauntletDuel ci-dessous)
  G.mode='two';
  showVersus(p1,p2,'Combat local · 2 joueurs',()=>{
    goFull('portrait');
    startMatch(p1,p2,0,won=>{
      endScreen(won?'Joueur 1 gagne !':'Joueur 2 gagne !','Combat local terminé.',
        [['Rejouer',()=>startTwoLocal(p1,p2)],['Menu',toTitle,true]]);
    },{two:true});
  });
}
/* Relais 5 contre 5 : chaque joueur a choisi 5 champions différents (G.team1/G.team2).
   Le vainqueur d'un duel ENCHAÎNE avec le champion suivant de l'équipe perdante en conservant
   sa vie actuelle (elle ne remonte pas) ; l'équipe vaincue fait entrer un champion frais.
   Le relais se termine quand une équipe a épuisé ses 5 champions : verdict final affiché. */
function startGauntletDuel(first){
  const n=G.twoTeam||1;
  const p1=G.team1[G.gIdx1],p2=G.team2[G.gIdx2];
  const label='Relais 5 contre 5 · Joueur 1 : champion '+(G.gIdx1+1)+'/'+n+' · Joueur 2 : champion '+(G.gIdx2+1)+'/'+n;
  const go=()=>{
    renderRoster();
    goFull('portrait');
    startMatch(p1,p2,0,won=>{
      const survivorHp=won?M.p.hp:M.e.hp;
      if(won){G.gLost2[G.gIdx2]=true;G.gIdx2++;}else{G.gLost1[G.gIdx1]=true;G.gIdx1++;}
      G.gCarryHp=survivorHp;G.gCarrySide=won?'p':'e';
      renderRoster();
      if(G.gIdx1>=n||G.gIdx2>=n){
        const j1win=G.gIdx2>=n;
        G.gCarryHp=null;G.gCarrySide=null;
        endScreen(j1win?'Le Joueur 1 remporte le relais !':'Le Joueur 2 remporte le relais !',
          'Verdict : Joueur 1 a vaincu '+G.gIdx2+'/'+n+' champions adverses, Joueur 2 a vaincu '+G.gIdx1+'/'+n+' champions adverses.',
          [['Rejouer',()=>{hideRoster();chooseTwoFormat();}],['Menu',()=>{hideRoster();toTitle();},true]]);
      }else{
        gauntletBreak((won?'Joueur 1':'Joueur 2')+' reste en piste !',()=>startGauntletDuel(false));
      }
    },{two:true});
  };
  if(first)showVersus(p1,p2,label,go);else go();
}

function doPause(){if(!M||M.phase==='over'||paused)return;paused=true;resetInputs();const r=$('#roster');if(r)r.dataset.wasOn=r.style.display==='block'?'1':'';if(r)r.style.display='none';show('pauseScr');}
$('#pauseBtn').addEventListener('click',doPause);
$('#bResume').onclick=()=>{paused=false;show(null);const r=$('#roster');if(r&&r.dataset.wasOn)r.style.display='block';};
$('#bQuit').onclick=()=>{if(M&&M.train){paused=false;endTraining();}else toTitle();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)doPause();});
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(paused){paused=false;show(null);const r=$('#roster');if(r&&r.dataset.wasOn)r.style.display='block';}else doPause();}});

// Option cachée : 7 clics sur le titre → menu testeur (coups secrets + combat direct contre un boss)
function openTesterMenu(){
  endScreen('Menu testeur','Accès réservé aux tests — combat direct contre n’importe quel boss :',[
    [SHOW_SECRETS?'Coups secrets : ON (cliquer pour désactiver)':'Coups secrets : OFF (cliquer pour activer)',()=>{
      SHOW_SECRETS=!SHOW_SECRETS;
      try{localStorage.setItem('cdp_show_secrets',SHOW_SECRETS?'1':'0');}catch(e){}
      openTesterMenu();
    }],
    ['Combattre Boss 1 · Zorg’Thak',()=>{G.testerBoss={eid:'alien',lvl:5.4};G.country=null;buildCountries();show('country');}],
    ['Combattre Boss 2 · Vex’Rahl (2 contre 1)',()=>{G.testerBoss={eid:'alien2',lvl:6.2};G.country=null;buildCountries();show('country');}],
    ['Combattre Boss 3 · Kael’Zhul l’Ultima',()=>{G.testerBoss={eid:'alien3',lvl:7.0};G.country=null;buildCountries();show('country');}],
    ['Retour',toTitle,true]
  ]);
}
(function(){
  let n=0,t=0;
  const h1=document.querySelector('#title h1');
  if(h1)h1.addEventListener('click',()=>{
    const now=Date.now();if(now-t>2000)n=0;t=now;n++;
    if(n>=7){n=0;openTesterMenu();}
  });
})();

