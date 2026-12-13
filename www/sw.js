const CACHE_NAME = 'cdp-cache-v2';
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
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Stratégie Network-First pour détecter immédiatement les mises à jour GitHub,
// avec repli automatique sur le cache hors-ligne.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
