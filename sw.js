const CACHE_NAME = 'garis-hidup-assets-v27';
const ASSETS = [
  './assets/icon-192.png',
  './assets/backgrounds/rumah_pagi.jpg',
  './assets/backgrounds/kamar_bayi.jpg',
  './assets/backgrounds/kelas_lama.jpg',
  './assets/backgrounds/kelas_modern.jpg',
  './assets/backgrounds/puskesmas.jpg',
  './assets/backgrounds/warnet.jpg',
  './assets/backgrounds/kantor.jpg',
  './assets/backgrounds/angkringan_malam.jpg',
  './assets/backgrounds/alun_alun.jpg',
  './assets/backgrounds/ibadah.jpg',
  './assets/backgrounds/penjara.jpg',
  './data/phone-apps-data.js',
  './data/visa-rules-data.js',
  './data/abroad-jobs-data.js',
  './engine/phone-engine.js',
  './engine/abroad-engine.js',
  './engine/wni-adult-engine.js',
  './engine/npc-evolution.js',
  './ui/phone-modals.js',
  './ui/grad-study-modal.js',
  './ui/abroad-emigration-ui.js',
  './ui/screens/career-tab.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  const isAssetPath = url.pathname.includes('/assets/');
  const isCodePath =
    url.pathname.includes('/data/')
    || url.pathname.includes('/engine/')
    || url.pathname.includes('/ui/')
    || url.pathname.includes('/styles/');
  if (isAssetPath) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
        }
        return res;
      }))
    );
  } else if (isCodePath) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
  }
});
