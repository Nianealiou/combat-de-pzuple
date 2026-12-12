'use strict';
/* --- Wi-Fi local court (codes courts via compression) --- */
const NET={pc:null,dc:null,role:'',open:false,inMatch:false,teamN:1,myTeam:null,otherTeam:null,remoteIntent:null,lastSnap:null,sendN:0};
function netClose(){try{if(NET.dc)NET.dc.close()}catch(e){}try{if(NET.pc)NET.pc.close()}catch(e){}NET.pc=NET.dc=null;NET.open=false;NET.inMatch=false;NET.myTeam=NET.otherTeam=null;}
function netSend(o){try{if(NET.dc&&NET.dc.readyState==='open')NET.dc.send(JSON.stringify(o));}catch(e){}}
// Point d'entrée commun une fois le canal ouvert (hôte ET invité) : l'hôte choisit le format
// (1 contre 1 ou relais 5 contre 5), chacun choisit ensuite ses champions, puis on échange les
// équipes ; l'hôte tranche le démarrage pour éviter que les deux côtés démarrent chacun de leur côté.
function netEnterPickScreen(){
  NET.dc.onmessage=ev=>{
    let m;try{m=JSON.parse(ev.data);}catch(e){return;}
    if(m.t==='format'){
      NET.teamN=m.n;NET.myTeam=[];NET.otherTeam=null;
      G.mode='net';G.country=null;buildCountries();show('country');
    }else if(m.t==='team'){
      NET.otherTeam=m.ids;
      if(NET.role==='host'&&NET.myTeam&&NET.myTeam.length===NET.teamN)netTryStartHost();
    }else if(m.t==='start'){
      netStartAsGuest(m.pid,m.eid,m);
    }else if(m.t==='i'){
      NET.remoteIntent=m.it;
    }else if(m.t==='st'){
      NET.lastSnap=m;
    }else if(m.t==='duelEnd'){
      NET.inMatch=false;
      if(m.team1){G.team1=m.team1;G.team2=m.team2;G.gIdx1=m.idx1;G.gIdx2=m.idx2;G.gLost1=m.lost1;G.gLost2=m.lost2;renderRoster();}
      if(!m.done){
        gauntletBreak((m.hostWon?'L’hôte':'Toi')+' reste en piste !',()=>{});
      }else{
        endScreen(m.hostLost?'Victoire en ligne !':'Défaite en ligne','Relais terminé.',
          [['Menu',()=>{netClose();hideRoster();toTitle();},true]]);
      }
    }
  };
  if(NET.role==='host'){
    endScreen('Format du combat en ligne','Choisis le format du combat :',[
      ['1 contre 1',()=>netBeginPicks(1)],
      ['5 contre 5 (relais)',()=>netBeginPicks(5)]
    ]);
  }else{
    endScreen('En attente…','L’hôte choisit le format du combat…',[]);
  }
}
function netBeginPicks(n){
  NET.teamN=n;NET.myTeam=[];NET.otherTeam=null;
  netSend({t:'format',n});
  G.mode='net';G.country=null;buildCountries();show('country');
}
function netTryStartHost(){
  if(!NET.myTeam||!NET.otherTeam||NET.myTeam.length!==NET.teamN)return;
  G.team1=NET.myTeam;G.team2=NET.otherTeam;G.gIdx1=0;G.gIdx2=0;G.gCarryHp=null;G.gCarrySide=null;G.gLost1=[];G.gLost2=[];
  netStartNetDuel();
}
function netStartNetDuel(){
  const n=NET.teamN||1;
  const pid=G.team1[G.gIdx1],eid=G.team2[G.gIdx2];
  NET.inMatch=true;
  netSend({t:'start',pid,eid,team1:n>1?G.team1:null,team2:n>1?G.team2:null,idx1:G.gIdx1,idx2:G.gIdx2,lost1:G.gLost1,lost2:G.gLost2});
  hideBreakOnly();renderRoster();
  startMatch(pid,eid,0,won=>{
    const survivorHp=won?M.p.hp:M.e.hp;
    if(won){G.gLost2[G.gIdx2]=true;G.gIdx2++;}else{G.gLost1[G.gIdx1]=true;G.gIdx1++;}
    G.gCarryHp=survivorHp;G.gCarrySide=won?'p':'e';
    const done=n<=1||G.gIdx1>=n||G.gIdx2>=n;
    NET.inMatch=false;
    if(done){
      const hostLost=n<=1?!won:(G.gIdx1>=n); // l'hôte a perdu si SON équipe (team1) est épuisée
      netSend({t:'duelEnd',hostWon:won,done:true,hostLost,team1:n>1?G.team1:null,team2:G.team2,idx1:G.gIdx1,idx2:G.gIdx2,lost1:G.gLost1,lost2:G.gLost2});
      renderRoster();
      endScreen(hostLost?'Défaite en ligne':'Victoire en ligne !','Relais terminé.',
        [['Menu',()=>{netClose();hideRoster();toTitle();},true]]);
    }else{
      netSend({t:'duelEnd',hostWon:won,done:false,team1:G.team1,team2:G.team2,idx1:G.gIdx1,idx2:G.gIdx2,lost1:G.gLost1,lost2:G.gLost2});
      renderRoster();
      // enchaîne tout de suite : message + compte à rebours de 3 s, puis duel suivant (pas d'écran de sortie)
      gauntletBreak((won?'Toi':'L’adversaire')+' reste en piste !',()=>netStartNetDuel());
    }
  },{net:true});
}
function hideBreakOnly(){const g=$('#gBreak');if(g){g.style.display='none';g.innerHTML='';}G.gbTok=(G.gbTok||0)+1;}
function netStartAsGuest(pid,eid,m){
  hideBreakOnly();
  if(m&&m.team1){G.team1=m.team1;G.team2=m.team2;G.gIdx1=m.idx1;G.gIdx2=m.idx2;G.gLost1=m.lost1;G.gLost2=m.lost2;renderRoster();}
  // L'invité n'exécute pas sa propre simulation : il affiche l'état envoyé par l'hôte (voir loop()),
  // et se contente d'envoyer ses propres intentions. On réutilise startMatch pour tout le décor
  // (fond, musique, HUD, caméra) déjà bien rodé en solo.
  NET.inMatch=true;
  startMatch(pid,eid,0,()=>{},{net:true});
}
function netRemoteIntent(){return NET.remoteIntent||NEUTRAL();}
function netSendInput(){
  if(M.phase!=='fight'&&M.phase!=='intro')return;
  const it=playerIntent(Math.min(.033,1/60),false);
  netSend({t:'i',it});
}
function fighterSnap(a){if(!a)return null;const{d,ai,...rest}=a;return rest;}
function netSendSnapshot(){
  NET.sendN=(NET.sendN+1)%2;if(NET.sendN)return; // ~30 Hz, suffisant sur Wi-Fi local
  netSend({t:'st',phase:M.phase,time:M.time,p:fighterSnap(M.p),e:fighterSnap(M.e)});
}
function applyNetSnapshot(s){
  if(!M||!M.p||!M.e)return;
  M.phase=s.phase;M.time=s.time;
  if(s.p)Object.assign(M.p,s.p);
  if(s.e)Object.assign(M.e,s.e);
}
async function zipStr(str){
  if(window.CompressionStream){try{const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(new TextEncoder().encode(str));w.close();
    const buf=await new Response(cs.readable).arrayBuffer();let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);
    return 'Z'+btoa(s).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');}catch(e){}}
  return 'R'+btoa(unescape(encodeURIComponent(str))).replace(/=+$/,'');
}
async function unzipStr(code){code=code.replace(/\s+/g,'');
  if(code[0]==='Z'){const b=atob(code.slice(1).replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer());}
  if(code[0]==='R')return decodeURIComponent(escape(atob(code.slice(1))));throw new Error('code invalide');
}
function openNet(){
  // Écran propre intégré (pas de div flottante cassée)
  let scr=document.getElementById('netScr');
  if(!scr){
    scr=document.createElement('div');scr.className='screen';scr.id='netScr';
    scr.innerHTML='<h2>Wi-Fi local</h2><p class="how">Même Wi-Fi ou partage de connexion. Aucun internet après l’échange du code.</p>'+
      '<div class="row"><button class="btn" id="netHost">Créer la partie</button><button class="btn teal" id="netJoin">Rejoindre</button></div>'+
      '<div id="netBody" style="margin-top:1.2vh;max-width:90vw;font-size:2.5vh;line-height:1.4;text-align:left;padding:0 3vw"></div>'+
      '<div class="row" style="margin-top:1.2vh"><button class="btn alt" id="netBack">← Retour</button></div>';
    document.body.appendChild(scr);
  }
  const body=$('#netBody');body.innerHTML='';
  show('netScr');
  $('#netBack').onclick=()=>{netClose();show('title');};
  $('#netHost').onclick=async()=>{
    body.innerHTML='<p>Création du code…</p>';
    try{
      netClose();const pc=new RTCPeerConnection({iceServers:[]});NET.pc=pc;NET.role='host';
      const dc=pc.createDataChannel('g',{ordered:true});NET.dc=dc;
      dc.onopen=()=>{body.innerHTML='<p style="color:var(--gold);font-size:3vh">✔ Connecté !</p>';setTimeout(()=>{netEnterPickScreen();},700);};
      dc.onclose=()=>{body.innerHTML+='<p style="color:#ff5a4a">Connexion perdue</p>';};
      await pc.setLocalDescription(await pc.createOffer());
      await new Promise(r=>{if(pc.iceGatheringState==='complete')r();else{const t=setTimeout(r,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r();}});}});
      const code=await zipStr(JSON.stringify(pc.localDescription));
      body.innerHTML='<p><b>1.</b> Donne ce code à l’autre joueur :</p>'+
        '<textarea id="netCode" readonly style="width:100%;height:7vh;font-size:2vh;background:#1b1440;color:#fff;border:2px solid var(--gold);border-radius:8px;padding:6px">'+code+'</textarea>'+
        '<div class="row" style="margin:.5vh 0"><button class="btn alt" id="netCopy">Copier le code</button></div>'+
        '<p><b>2.</b> Colle ici son code réponse :</p>'+
        '<textarea id="netAns" style="width:100%;height:6vh;font-size:2vh;background:#1b1440;color:#fff;border:2px solid var(--gold);border-radius:8px;padding:6px" placeholder="Code réponse…"></textarea>'+
        '<div class="row" style="margin-top:.6vh"><button class="btn" id="netAccept">Connecter</button></div>';
      $('#netCopy').onclick=()=>{const ta=$('#netCode');ta.select();try{navigator.clipboard.writeText(ta.value);}catch(e){}document.execCommand('copy');};
      $('#netAccept').onclick=async()=>{
        try{const d=JSON.parse(await unzipStr($('#netAns').value.trim()));await NET.pc.setRemoteDescription(d);body.innerHTML='<p>Connexion en cours…</p>';}
        catch(e){body.innerHTML+='<p style="color:#ff5a4a">Code invalide. Réessaie.</p>';}
      };
    }catch(e){body.innerHTML='<p style="color:#ff5a4a">Erreur : '+(e.message||'WebRTC indisponible')+'</p><p class="how">Utilise le mode « 2 joueurs même téléphone » à la place.</p>';}
  };
  $('#netJoin').onclick=()=>{
    body.innerHTML='<p><b>1.</b> Colle le code de l’hôte :</p>'+
      '<textarea id="netHostCode" style="width:100%;height:7vh;font-size:2vh;background:#1b1440;color:#fff;border:2px solid var(--gold);border-radius:8px;padding:6px" placeholder="Code de l’hôte…"></textarea>'+
      '<div class="row" style="margin-top:.6vh"><button class="btn" id="netDoJoin">Générer ma réponse</button></div>';
    $('#netDoJoin').onclick=async()=>{
      try{
        netClose();const pc=new RTCPeerConnection({iceServers:[]});NET.pc=pc;NET.role='guest';
        pc.ondatachannel=e=>{NET.dc=e.channel;e.channel.onopen=()=>{body.innerHTML='<p style="color:var(--gold);font-size:3vh">✔ Connecté !</p>';setTimeout(()=>{netEnterPickScreen();},700);};};
        await pc.setRemoteDescription(JSON.parse(await unzipStr($('#netHostCode').value.trim())));
        await pc.setLocalDescription(await pc.createAnswer());
        await new Promise(r=>{if(pc.iceGatheringState==='complete')r();else{const t=setTimeout(r,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r();}});}});
        const ans=await zipStr(JSON.stringify(pc.localDescription));
        body.innerHTML='<p><b>2.</b> Renvoie ce code à l’hôte :</p>'+
          '<textarea id="netAnsCode" readonly style="width:100%;height:7vh;font-size:2vh;background:#1b1440;color:#fff;border:2px solid var(--gold);border-radius:8px;padding:6px">'+ans+'</textarea>'+
          '<div class="row" style="margin:.5vh 0"><button class="btn alt" id="netCopy2">Copier</button></div>'+
          '<p class="how">Puis attends que l’hôte appuie sur Connecter…</p>';
        $('#netCopy2').onclick=()=>{const ta=$('#netAnsCode');ta.select();try{navigator.clipboard.writeText(ta.value);}catch(e){}document.execCommand('copy');};
      }catch(e){body.innerHTML='<p style="color:#ff5a4a">Code invalide ou erreur : '+(e.message||'')+'</p>';}
    };
  };
}
