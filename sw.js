const CACHE_VERSION = 'v2';
const SHELL_CACHE = `shell-${CACHE_VERSION}`;
const CONTENT_CACHE = `content-${CACHE_VERSION}`;
const DATA_CACHE = `data-${CACHE_VERSION}`;

const ALL_CACHES = [SHELL_CACHE, CONTENT_CACHE, DATA_CACHE];

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/styles/base.css',
  '/styles/theme.css',
  '/styles/animations.css',
  '/styles/layout.css',
  '/styles/components.css',
  '/js/app.js',
  '/js/core/events.js',
  '/js/core/plugin.js',
  '/js/core/router.js',
  '/js/core/state.js',
  '/js/modes/contemporary.js',
  '/js/modes/joseph.js',
  '/js/modes/lite.js',
  '/js/modes/registry.js',
  '/js/modes/traditional.js',
  '/js/plugins/audio.js',
  '/js/plugins/catchup.js',
  '/js/plugins/install.js',
  '/js/plugins/liturgical.js',
  '/js/plugins/reader.js',
  '/js/plugins/reftagger.js',
  '/js/plugins/reminders.js',
  '/js/plugins/settings.js',
  '/js/plugins/streaks.js',
  '/js/plugins/theme.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png',
];

// --- Reminder scheduling ---

let reminderTimer = null;

function scheduleReminder(timeStr) {
  clearTimeout(reminderTimer);

  const [hours, minutes] = (timeStr || '08:00').split(':').map(Number);

  function msUntilNext() {
    const now = new Date();
    const next = new Date();
    next.setHours(hours, minutes, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    return next - now;
  }

  function fire() {
    self.registration
      .showNotification('Consecration', {
        body: 'Your daily reading is waiting.',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
      })
      .catch(() => {});
    reminderTimer = setTimeout(fire, 24 * 60 * 60 * 1000);
  }

  reminderTimer = setTimeout(fire, msUntilNext());
}

function cancelReminder() {
  clearTimeout(reminderTimer);
  reminderTimer = null;
}

// --- Lifecycle ---

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !ALL_CACHES.includes(k)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// --- Fetch ---

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // External origins (e.g. Reftagger CDN): network-only, no caching
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;

  // Prayer JSON files: network-first, fall back to cache
  if (path.startsWith('/prayers/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CONTENT_CACHE).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Liturgical calendar: cache-first with background revalidation
  if (path === '/data/liturgical-calendar.json') {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            cache.put(request, response.clone());
            return response;
          })
          .catch(() => null);
        return cached ?? (await networkPromise);
      })
    );
    return;
  }

  // App shell, CSS, JS, icons, manifest: cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        caches.open(SHELL_CACHE).then((cache) => cache.put(request, response.clone()));
        return response;
      });
    })
  );
});

// --- Messages ---

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data?.type) return;

  if (data.type === 'SCHEDULE_REMINDER') {
    scheduleReminder(data.time);
  } else if (data.type === 'CANCEL_REMINDER') {
    cancelReminder();
  }
});
