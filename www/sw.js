const BUILD = '20261213-0400';
const CACHE_NAME = 'cdp-cache-' + BUILD;
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/base.css',
  './css/controls.css',
  './css/hud.css',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/sprites/manifest.json',
  './src/core/config.js',
  './src/core/utils.js',
  './src/data/countries.js',
  './src/data/disciplines.js',
  './src/data/archetypes.js',
  './src/data/custom-fighters.js',
  './src/audio/audio-engine.js',
  './src/audio/music-ambient.js',
  './src/engine/input.js',
  './src/engine/combat.js',
  './src/engine/ai.js',
  './src/engine/match.js',
  './src/render/stages.js',
  './src/render/puppet.js',
  './src/render/sprite-engine.js',
  './src/render/camera-hud.js',
  './src/net/webrtc-p2p.js',
  './src/ui/menus.js',
  './src/ui/creator-demo.js',
  './src/ui/options.js',
  './src/ui/layout-editor.js',
  './src/ui/pwa.js',
  './src/main.js'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(
        CORE_ASSETS.map(u =>
          fetch(new Request(u, { cache: 'reload' }))
            .then(r => (r && r.ok ? cache.put(u, r) : null))
            .catch(() => {})
        )
      )
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && (event.data.type === 'SKIP_WAITING' || event.data === 'skip')) {
    self.skipWaiting();
  }
});

// Network-First avec no-store sur version.json / sw.js pour détecter les mises à jour GitHub immédiatement
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(() => new Response('{}', { headers: { 'Content-Type': 'application/json' } }))
    );
    return;
  }

  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.open(CACHE_NAME).then(c =>
          c.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? c.match('./index.html') : undefined))
        )
      )
  );
});
