// TEAM 4 서비스 워커 (v2026-12-30.12) — 자체 Web Push 브리핑 알림 + 열린 창으로 실시간 동기화 신호(team4-push-sync) + 불량 댓글 딥링크(team4-open-defect) + 네트워크 전용(캐시 없음 → 구버전 고착 방지)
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
  const isSiren = data.type === 'siren';
  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-512.png?v=20261225',
    badge: data.badge || '/icon-512.png?v=20261225',
    data: {
      url: data.url || '/?tab=loading',
      type: data.type || '',
      defectId: (data.defectId !== undefined && data.defectId !== null) ? String(data.defectId) : '',
      commentId: (data.commentId !== undefined && data.commentId !== null) ? String(data.commentId) : '',
      focus: data.focus || (data.type === 'defect_comment' ? 'comment' : ''),
      tag: data.tag || ''
    },
    tag: data.tag || 'team4-briefing',
    renotify: isSiren ? true : false,
    requireInteraction: isSiren ? true : false
  };
  if (isSiren) options.vibrate = [200, 100, 200, 100, 200];
  // 2026-12-29.3: 알림을 먼저 바로 띄워 지연을 줄이고, 그 다음 열려 있는 앱 창에 신호를 보낸다.
  // 🚨 사이렌은 메시지 알림이라 창 새로고침 신호는 보내지 않는다.
  event.waitUntil((async () => {
    await self.registration.showNotification(title, options);
    if (isSiren) return;
    try {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const msg = { type: 'team4-push-sync', kind: data.type || data.kind || '', tag: data.tag || '', url: data.url || '', defectId: (data.defectId !== undefined && data.defectId !== null) ? String(data.defectId) : '', commentId: (data.commentId !== undefined && data.commentId !== null) ? String(data.commentId) : '' };
      for (const c of clientList) {
        try { c.postMessage(msg); } catch (e) {}
      }
    } catch (e) {}
  })());
});

// 구독이 재발급되면 같은 VAPID 키로 다시 등록한다 (지원 브라우저용 — iOS 는 이 이벤트를 보내지 않아 페이지 쪽에서도 복구한다).
// oldEndpoint 를 함께 보내 서버가 기존 역할(관리자)을 승계하게 한다.
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil((async () => {
    try {
      const oldSub = event.oldSubscription || null;
      const res = await fetch('/api/push/config', { cache: 'no-store' });
      const cfg = await res.json();
      const key = cfg && cfg.publicKey;
      if (!key) return;
      const padding = '='.repeat((4 - key.length % 4) % 4);
      const raw = atob((key + padding).replace(/-/g, '+').replace(/_/g, '/'));
      const appKey = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) appKey[i] = raw.charCodeAt(i);
      let sub = event.newSubscription;
      if (!sub) sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey });
      const sj = sub.toJSON();
      await fetch('/api/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'member', oldEndpoint: (oldSub && oldSub.endpoint) || '', subscription: { endpoint: sj.endpoint, keys: sj.keys } }) });
    } catch (e) {}
  })());
});

// 2026-12-29.5: 알림 클릭 — data.url 로 이동하고, 불량 댓글 알림이면 열려 있는 앱 창에
// team4-open-defect(defectId, focus) 를 바로 보내 새로고침 없이 해당 불량 상세 → 댓글로 이동시킨다.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const nd = event.notification.data || {};
  const target = nd.url || '/';
  const defectId = (nd.defectId !== undefined && nd.defectId !== null) ? String(nd.defectId) : '';
  const commentId = (nd.commentId !== undefined && nd.commentId !== null) ? String(nd.commentId) : '';
  const focus = nd.focus || (defectId ? 'comment' : '');
  event.waitUntil((async () => {
    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of clientList) {
      if ('focus' in c) {
        try {
          await c.focus();
          if (defectId) {
            try { c.postMessage({ type: 'team4-open-defect', defectId: defectId, commentId: commentId, focus: focus || 'comment', url: target }); } catch (e) {}
            return;
          }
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
