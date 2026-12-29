// Bump for every published change, including prayer and icon updates.
const VERSION = 'consecration-fiat-5';
const paths = [
  '/',
  '/index.html',
  '/manifest.json',
  '/styles/fiat.css',
  '/icons/fiat.svg',
  '/icons/favicon.svg',
  '/icons/favicon-16.png',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon.png',
  '/icons/marian-192.png',
  '/icons/marian-512.png',
  '/icons/marian-maskable.png',
  '/data/liturgical-calendar.json',
  '/data/england-wales.json',
  '/data/scripture.json',
  '/data/inline.json',
  '/data/sources.json',
  '/js/plugins/consecration.js',
  '/js/app.js',
  '/prayers/traditional/prayers.json',
  ...['events', 'journey', 'ui', 'state', 'plugin', 'router'].map((n) => '/js/core/' + n + '.js'),
  ...[
    'audio',
    'catchup',
    'install',
    'liturgical',
    'reader',
    'reftagger',
    'reminders',
    'settings',
    'streaks',
    'theme',
  ].map((n) => '/js/plugins/' + n + '.js'),
  '/js/modes/registry.js',
];
for (const mode of ['traditional', 'contemporary', 'lite', 'joseph']) {
  paths.push('/js/modes/' + mode + '.js');
  for (let day = 1; day <= 33; day++)
    paths.push('/prayers/' + mode + '/day-' + String(day).padStart(2, '0') + '.json');
}
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      // Keep the previous worker alive while its pages are open.
      await cache.addAll(paths.map((path) => new Request(path, { cache: 'reload' })));
      for (const req of await cache.keys()) {
        if (req.url.endsWith('.json')) await (await cache.match(req)).json();
      }
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys()) {
        if (
          (k.startsWith('consecration-fiat-') && k !== VERSION) ||
          ['shell-v2', 'content-v2', 'data-v2'].includes(k)
        )
          await caches.delete(k);
      }
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || !paths.includes(url.pathname))
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION);
      return (await cache.match(url.pathname)) || fetch(request);
    })(),
  );
});
self.addEventListener('message', (event) => {
  if (event.data === 'check')
    event.waitUntil(
      (async () => {
        const cache = await caches.open(VERSION);
        const keys = new Set((await cache.keys()).map((req) => new URL(req.url).pathname));
        event.ports[0].postMessage(paths.every((p) => keys.has(p)));
      })(),
    );
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});
