// TEAM 4 서비스 워커 — 자체 Web Push 브리핑 알림 + 네트워크 전용(캐시 없음 → 구버전 고착 방지)
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('push', (event) => {
  let data = {};
  try {
    if (event.data) data = event.data.json();
  } catch (e) {
    try { data = { body: event.data ? event.data.text() : '' }; } catch (e2) { data = {}; }
  }
  const title = data.title || 'TEAM 4 브리핑';
  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-512.png?v=20261225',
    badge: data.badge || '/icon-512.png?v=20261225',
    data: { url: data.url || '/?tab=loading' },
    tag: data.tag || 'team4-briefing',
    renotify: false,
    requireInteraction: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil((async () => {
    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of clientList) {
      if ('focus' in c) {
        try {
          await c.focus();
          if ('navigate' in c) { try { await c.navigate(target); } catch (e) {} }
        } catch (e) {}
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});

// 캐시하지 않고 항상 네트워크에서 최신 응답을 받는다 (구버전 고착 방지)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  try {
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    event.respondWith(fetch(event.request));
  } catch (e) {}
});
