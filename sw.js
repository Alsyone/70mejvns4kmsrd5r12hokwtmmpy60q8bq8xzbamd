const CACHE_NAME = 'nst-pro-v2.7.2.2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  'https://jsdelivr.net',
  'https://jsdelivr.net',
  'https://jsdelivr.net',
  'https://jsdelivr.net',
  'https://jsdelivr.net'
];

// Установка и кэширование оболочки
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Удаление старых версий кэша при обновлении
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Перехват запросов: статику берём из кэша, биржу (Binance) пропускаем напрямую в сеть
self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (url.includes('binance.com') || url.includes('binance.vision') || event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
