'use strict';
/* =====================================================================
   PWA — Installation raccourci Android Chrome & Mise à jour GitHub
   ===================================================================== */
let _deferredInstall = null;
let _waitingWorker = null;

function isAppInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || window.navigator.standalone === true;
}

function updatePwaBtn() {
  const btn = document.getElementById('pwaBtn');
  if (!btn) return;
  if (_waitingWorker) {
    btn.style.display = '';
    btn.textContent = '🔄 Mettre à jour le jeu';
    btn.style.borderColor = '#2aa04a';
    btn.style.color = '#ffffff';
    btn.style.background = 'rgba(42,160,74,.28)';
    btn.onclick = () => {
      btn.textContent = 'Mise à jour...';
      _waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    };
  } else if (_deferredInstall && !isAppInstalled()) {
    btn.style.display = '';
    btn.textContent = '📲 Installer le jeu';
    btn.style.borderColor = '#f5b93a';
    btn.style.color = '#f5b93a';
    btn.style.background = '';
    btn.onclick = async () => {
      try {
        _deferredInstall.prompt();
        const choice = await _deferredInstall.userChoice;
        if (choice && choice.outcome === 'accepted') {
          _deferredInstall = null;
          updatePwaBtn();
        }
      } catch (e) {}
    };
  } else {
    btn.style.display = 'none';
  }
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
      // Vérifie régulièrement s'il y a une nouvelle version sur GitHub
      setInterval(() => { try { reg.update(); } catch (e) {} }, 60000);
    }).catch(() => {});

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }

  updatePwaBtn();
}
