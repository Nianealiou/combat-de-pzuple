'use strict';
/* =====================================================================
   PWA — Installation raccourci Android Chrome & Mise à jour GitHub
   ===================================================================== */
const LOCAL_BUILD = '20261213-0400';
let _deferredInstall = null;
let _waitingWorker = null;
let _remoteUpdate = null; // { build, version } si version.json sur GitHub est plus récent

function isAppInstalled() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches
      || window.matchMedia('(display-mode: fullscreen)').matches
      || window.navigator.standalone === true;
  } catch (e) {
    return false;
  }
}

function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
}

function applyPwaUpdate() {
  const btns = [document.getElementById('pwaBtn'), document.getElementById('pwaSplashBtn')].filter(Boolean);
  btns.forEach(b => { b.textContent = '⏳ Mise à jour...'; b.disabled = true; });

  if (_waitingWorker) {
    try { _waitingWorker.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
  }

  const doReload = () => {
    const url = new URL(location.href);
    url.searchParams.set('v', (_remoteUpdate && _remoteUpdate.build) || String(Date.now()));
    location.replace(url.toString());
  };

  if ('caches' in window) {
    caches.keys()
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .finally(() => {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations()
            .then(regs => Promise.all(regs.map(r => r.update().catch(() => {}))))
            .finally(doReload);
        } else {
          doReload();
        }
      });
  } else {
    doReload();
  }
}

async function triggerPwaInstall() {
  if (_deferredInstall) {
    try {
      _deferredInstall.prompt();
      const choice = await _deferredInstall.userChoice;
      if (choice && choice.outcome === 'accepted') {
        _deferredInstall = null;
        updatePwaBtn();
        if (typeof toast === 'function') toast('✅ Jeu installé sur l’écran d’accueil !', 3500);
      }
      return;
    } catch (e) {}
  }
  const msg = isIOS()
    ? 'Sur Safari : touchez Partager (□↑) puis « Sur l’écran d’accueil ».'
    : 'Menu ⋮ (en haut à droite) → « Ouvrir dans Chrome » puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
  if (typeof toast === 'function') toast(msg, 5500);
  else alert(msg);
}

function stylePwaButton(btn, mode) {
  if (!btn) return;
  if (mode === 'update') {
    const vTxt = _remoteUpdate && _remoteUpdate.version ? ' (v' + _remoteUpdate.version + ')' : '';
    btn.style.display = 'inline-flex';
    btn.textContent = '🔄 Mettre à jour' + vTxt;
    btn.style.borderColor = '#2aa04a';
    btn.style.color = '#ffffff';
    btn.style.background = 'rgba(42,160,74,.38)';
    btn.onclick = ev => { ev && ev.stopPropagation && ev.stopPropagation(); applyPwaUpdate(); };
  } else if (mode === 'install') {
    btn.style.display = 'inline-flex';
    btn.textContent = '📲 Installer le jeu';
    btn.style.borderColor = '#f5b93a';
    btn.style.color = '#f5b93a';
    btn.style.background = 'rgba(26,18,69,.72)';
    btn.onclick = ev => { ev && ev.stopPropagation && ev.stopPropagation(); triggerPwaInstall(); };
  } else {
    btn.style.display = 'none';
  }
}

function updatePwaBtn() {
  const mode = (_waitingWorker || _remoteUpdate)
    ? 'update'
    : (!isAppInstalled() ? 'install' : 'none');
  stylePwaButton(document.getElementById('pwaBtn'), mode);
  stylePwaButton(document.getElementById('pwaSplashBtn'), mode);
}

async function checkRemoteVersion() {
  try {
    const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.build && data.build !== LOCAL_BUILD) {
      _remoteUpdate = data;
      updatePwaBtn();
    }
  } catch (e) {}
}

function initPWA() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    _deferredInstall = e;
    updatePwaBtn();
  });

  window.addEventListener('appinstalled', () => {
    _deferredInstall = null;
    updatePwaBtn();
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      if (reg.waiting) {
        _waitingWorker = reg.waiting;
        updatePwaBtn();
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            _waitingWorker = nw;
            updatePwaBtn();
          }
        });
      });
      setInterval(() => {
        try { reg.update(); } catch (e) {}
        checkRemoteVersion();
      }, 60000);
    }).catch(() => {});

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkRemoteVersion();
  });

  updatePwaBtn();
  checkRemoteVersion();
}
