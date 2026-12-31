// 삼국지 땅따먹기 서비스 워커. 같은 주소(github.io)의 다른 앱 캐시는 건드리지 않는다.
const CACHE = 'samgukji-land-v0.1.0-242f1e54d0', PREFIX = 'samgukji-land-';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  // 화면은 새 것을 먼저 받고, 안 되면 저장해 둔 것을 쓴다
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), old = await c.match('./index.html');
      const net = fetch(e.request).then(r => r.ok ? r : old || r);
      if (!old) return net;
      return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
    })());
    return;
  }
  if (u.pathname.endsWith('/version.json')) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
