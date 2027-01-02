// TEAM 4 서비스 워커 (v2027-01-02.17) — 자체 Web Push 브리핑 알림 + 열린 창으로 실시간 동기화 신호(team4-push-sync) + 🚨 사이렌 열린 창 알림(team4-siren-alert · 위옹위옹 소리) + 불량 딥링크(team4-open-defect) + 팀 채팅·'나에게' 딥링크(team4-open-chat) — ack 시 새로고침 없음 · ack 없으면 navigate 폴백 + 네트워크 전용(캐시 없음 → 구버전 고착 방지)
// 2026-12-31.20: 하단 알림 아이콘 회색(#64748b/#94a3b8) · 배지 노란색(#facc15)+검은 글자(#111827) — index.html CSS만 변경
// 2026-12-31.19: '나에게'(self_chat) 알림은 앱 창이 열려 있고 포커스 중이어도·보낸 기기여도 절대 생략하지 않고 무조건 showNotification 을 호출한다.
// 2026-12-31.21: 근무시간표 인원별 흰색·연한 회색 교대 배경 — index.html CSS·attMergedRowsHTML만 변경
// 2026-12-31.22: 관리자 전용 개별 메뉴(요약·그래프·로그) — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2026-12-31.22)
// 2026-12-31.23: 관리자 전용 연차(잔여 자동 차감)·점검(교체 주기 D-day) 메뉴 추가 — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2026-12-31.23)
// 2027-01-01.1: 요약 개편(어제·오늘 근퇴 미입력 개별 알림 · 약품 탱크명 · 주의/초과 0명 카드 숨김) · 연차 입사일 자동 계산·달력 차감 · 관리자 메뉴에서 로그·점검 제거 — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.1)
// 2027-01-01.2: 관리자 전용 실적(MES) 탭 — MES 수주/완료 조회 · 품번/바코드 단가 · M/H 자동 산정 (D1 mes_sales_rows·mes_labor_hours·mes_sync_meta · /api/admin/mes/*) — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.2)
// 2027-01-01.4: 그래프 7종 개편(달력 6기간) · 좌우 스와이프 삭제 · 옵션 메뉴 공개 설정(팀원·라인장) — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.4)
// 2027-01-01.3: 연차 탭 전원 공개(관리자 황태성=전원 연차·수정 · 라인장·팀원=본인 연차만 읽기 전용 · GET /api/leave/self) · 황태성 카드 맨 위 고정 · 근퇴 탭 관리자 전용 인력 사용 시간 월별 달력 입력 — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.3)
// 2027-01-01.5: 실적 `종합` 카드 — 완료금액 · M/H · 근무시간만 표시(수주금액·건수·수량 컬럼 제거) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.5)
// 2027-01-01.6: 요약(admin-summary) 개편 — 확정 전에도 미확정 로딩바 수·공표·작표 표시 · 약품 이탈 초과 빨강·이하 파랑 점멸 · 미확인 알림 카드 — index.html·worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.6)
// 2027-01-01.7: CMTS 실시간 연동(gw_work_hours · sync_log · X-Sync-Key · /api/admin/gw-attendance/import · /api/admin/solution/import · /api/admin/sync/bundle · M/H 근무시간 gw 우선) + 요약 로딩바 한 줄 정리(parts 문구 제거) — index.html·worker_template.js·schema.sql 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.7)
// 2027-01-01.8: D1 읽기 최적화(공유 MES 롤업 · 도메인 리비전 · 메모리+KV 캐시 · 풀스캔 제거) — worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-01.8)
// 2027-01-02.1: 오로라 글래스 OS — 전 메뉴·도크·모달 유리 테마 통일 · 소프트 글래스 2D 아이콘 · 그래프 3D 다층 볼륨 채움 — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.1)
// 2027-01-02.6: 2027-01-02.1(오로라 글래스 OS) 원복 + 입력칸 구분만 개선 — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.6)
// 2027-01-02.7: 아이콘 18종 매트 클레이아트(WebP data URI) 교체 + 전 메뉴 알약(999px)→둥근 사각 통일 — index.html·sarc.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.7)
// 2027-01-02.8: 하단 메뉴 빨간 점 삭제 · 개별 배경 카드 제거(아이콘+글자만) · 전역 글씨체 Noto Sans KR 굵게 통일 — index.html·sarc.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.8)
// 2027-01-02.10: 그래프 점·선·규격 밴드 개선 + Calc(sarc) 오로라 글래스 통일 + 실적/그래프 기간 이동 통합 — index.html·sarc.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.10)
// 2027-01-02.11: 은판 버튼 정렬 · 클레이 아이콘 3종 교체 · 그래프 가시성 전면 개편(얇은 선·스택 막대·점 정리) · 스와치 둥근 선택 링 · 하단 메뉴 순서 문구 1줄 · 로딩바 표 안쪽 구분선 제거 · EDU v1.6.1 — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.11)
// 2027-01-02.12: 좌상단 브랜드 로고·글자 비율 정렬 및 연결 상태 점 표시 수정 — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.12)
// 2027-01-02.13: 로딩바 아이콘 교체(진행 슬라이더 바) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.13)
// 2027-01-02.14: CMTS [수신] MES 과거데이터 API(worker_template.js 만 변경 — sync/bundle labor 전체 · /api/admin/sync/sales) · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.14)
// 2027-01-02.15: 요약 페이지 약품 이탈 카드 점멸 복구 — 색만 칠하고 opacity 를 낮추던 admSpecPulse(오로라 글래스 backdrop-filter 카드 안에서 iOS Safari 에서 멈춤) → opacity 대신 칩 배경·테두리·글로우 + 카드 테두리/링 1.2s 점멸(초과 빨강 #dc2626/#f87171 · 이하 파랑 #2563eb/#60a5fa) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.15)
// 2027-01-02.17: 약품 메인 탱크 카드 규격 이탈 깜빡임 복구 — 2026-12-30.2 chemTcardBlink*(카드 background·box-shadow)는 2027-01-02.1 오로라 글래스 !important 배경·그림자에 덮여 멈춤 → ::before 이탈 색 틴트 + ::after 테두리 링·글로우 1.2s 호흡(초과 빨강 #dc2626/#f87171 · 이하 파랑 #2563eb/#60a5fa · 글자 100% 불변) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.17)
const SW_VERSION = 'v2027-01-02.17';
const DEFECT_ACK_MS = 700;   // 2026-12-30.16: 열린 창이 team4-open-defect-ack 를 보내기를 기다리는 시간(한 번 → 두 번까지 보냄)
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
  const isSelf = data.type === 'self_chat';
  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-512.png?v=2026123114',
    badge: data.badge || '/icon-512.png?v=2026123114',
    data: {
      url: data.url || '/?tab=loading',
      type: data.type || '',
      defectId: (data.defectId !== undefined && data.defectId !== null) ? String(data.defectId) : '',
      commentId: (data.commentId !== undefined && data.commentId !== null) ? String(data.commentId) : '',
      focus: data.focus || ((data.type === 'defect_comment' || data.type === 'defect_created' || data.type === 'defect_approved') ? 'comment' : ''),
      chatId: (data.chatId !== undefined && data.chatId !== null) ? String(data.chatId) : '',
      tag: data.tag || ''
    },
    tag: data.tag || 'team4-briefing',
    renotify: isSiren ? true : false,
    requireInteraction: isSiren ? true : false
  };
  // 2026-12-31.4: 🚨 사이렌 — 안드로이드 진동 강화(길게·여러 번) + 무음 아님 명시 + 다시 알림 + 터치 전까지 유지
  if (isSiren) {
    options.vibrate = [400, 150, 400, 150, 400, 150, 600];
    options.silent = false;
    options.renotify = true;
    options.requireInteraction = true;
  }
  // 2026-12-31.19: '나에게'(self_chat) — 화면을 보고 있거나 보낸 기기여도 무조건 알림을 띄운다(무음 아님 · 다시 알림 · 메모별 고유 tag)
  if (isSelf) {
    options.silent = false;
    options.renotify = true;
    options.tag = data.tag || ('team4-self-' + String((data.selfId !== undefined && data.selfId !== null) ? data.selfId : Date.now()));
  }
  // 2026-12-29.3: 알림을 먼저 바로 띄워 지연을 줄이고, 그 다음 열려 있는 앱 창에 신호를 보낸다.
  // 🚨 사이렌은 새로고침 신호(team4-push-sync) 대신 가벼운 team4-siren-alert 만 보내 열린 창에서 위옹위옹 소리·빨간 테두리를 띄운다(데이터 다시 불러오기 없음).
  // 2026-12-31.19: '나에게'(isSelf)는 앱 창의 열림·포커스 여부와 상관없이 showNotification 을 먼저 무조건 호출한다(숨김·생략 분기 없음).
  event.waitUntil((async () => {
    await self.registration.showNotification(title, options);
    try {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      if (isSiren) {
        // 2026-12-31.4: 열려 있는 TEAM 4 창/PWA → 위옹위옹 사이렌 소리 + 빨간 테두리·비차단 배너
        const smsg = { type: 'team4-siren-alert', title: title, body: data.body || '', tag: data.tag || '' };
        for (const c of clientList) {
          try { c.postMessage(smsg); } catch (e) {}
        }
        return;
      }
      const msg = { type: 'team4-push-sync', kind: data.type || data.kind || '', tag: data.tag || '', url: data.url || '', defectId: (data.defectId !== undefined && data.defectId !== null) ? String(data.defectId) : '', commentId: (data.commentId !== undefined && data.commentId !== null) ? String(data.commentId) : '', chatId: (data.chatId !== undefined && data.chatId !== null) ? String(data.chatId) : '' };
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

// 2026-12-30.16: 알림 클릭 — 불량 알림이면 열려 있는 앱 창에 team4-open-defect(defectId, commentId, focus, url) 를 보내
// 새로고침 없이 해당 불량 상세 → 댓글(입력칸)로 이동시킨다.
// iOS PWA(백그라운드에서 깨어나는 창)·일부 Android Chrome 은 잠든 창이 postMessage 를 놓칠 수 있으므로,
// 페이지가 team4-open-defect-ack 를 보내지 않으면 한 번 더 보내고, 그래도 없으면 해당 주소로 직접 이동(navigate)한다.
// 창이 없으면(콜드 스타트) openWindow(url) 로 연다 — 앱이 주소의 defectId 로 파라미터를 읽어 상세를 연다.
// 2026-12-30.17: ackType 을 받아 불량(team4-open-defect-ack) · 팀 채팅(team4-open-chat-ack) 모두 같은 방식으로 확인한다.
function swPostOpenDefect(client, msg, timeoutMs, ackType) {
  const wantAck = ackType || 'team4-open-defect-ack';
  return new Promise((resolve) => {
    let done = false;
    let ch = null;
    let timer = 0;
    const finish = (v) => {
      if (done) return;
      done = true;
      try { clearTimeout(timer); } catch (e) {}
      try { if (ch && ch.port1 && ch.port1.close) ch.port1.close(); } catch (e) {}
      resolve(v);
    };
    try {
      if (typeof MessageChannel === 'function') {
        ch = new MessageChannel();
        ch.port1.onmessage = (ev) => {
          try { if (ev && ev.data && ev.data.type === wantAck) finish(true); } catch (e) {}
        };
        client.postMessage(msg, [ch.port2]);
      } else {
        client.postMessage(msg);
      }
    } catch (e) {
      try { client.postMessage(msg); } catch (e2) {}
    }
    timer = setTimeout(() => finish(false), timeoutMs || DEFECT_ACK_MS);
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const nd = event.notification.data || {};
  const target = nd.url || '/';
  const defectId = (nd.defectId !== undefined && nd.defectId !== null) ? String(nd.defectId) : '';
  const commentId = (nd.commentId !== undefined && nd.commentId !== null) ? String(nd.commentId) : '';
  const focus = nd.focus || (defectId ? 'comment' : '');
  // 2026-12-30.17: 팀 채팅 알림(type team_chat · url /?tab=chat · chatId) — 채팅방으로 바로 연다
  const chatId = (nd.chatId !== undefined && nd.chatId !== null) ? String(nd.chatId) : '';
  const isChat = nd.type === 'team_chat' || chatId !== '' || String(target).indexOf('tab=chat') >= 0;
  event.waitUntil((async () => {
    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // 같은 출처 창 우선 · 포커스된 창이 있으면 그 창
    let client = null;
    for (const c of clientList) {
      let sameOrigin = true;
      try { sameOrigin = new URL(c.url).origin === self.location.origin; } catch (e) {}
      if (!sameOrigin) continue;
      if (!client) client = c;
      if (c.focused) { client = c; break; }
    }
    if (client) {
      try { if ('focus' in client) await client.focus(); } catch (e) {}
      if (isChat) {
        const cmsg = { type: 'team4-open-chat', chatId: chatId, url: target };
        let cacked = await swPostOpenDefect(client, cmsg, DEFECT_ACK_MS, 'team4-open-chat-ack');
        if (!cacked) cacked = await swPostOpenDefect(client, cmsg, DEFECT_ACK_MS, 'team4-open-chat-ack');   // 깨어나는 중인 창에 한 번 더
        if (!cacked) {
          let cmoved = false;
          if ('navigate' in client) { try { await client.navigate(target); cmoved = true; } catch (e) {} }
          if (!cmoved && self.clients.openWindow) { try { await self.clients.openWindow(target); } catch (e) {} }
        }
        return;
      }
      if (defectId) {
        const msg = { type: 'team4-open-defect', defectId: defectId, commentId: commentId, focus: focus || 'comment', url: target };
        let acked = await swPostOpenDefect(client, msg, DEFECT_ACK_MS);
        if (!acked) acked = await swPostOpenDefect(client, msg, DEFECT_ACK_MS);   // 깨어나는 중인 창에 한 번 더
        if (!acked) {
          // 페이지가 확인하지 못했다(잠든 iOS PWA · 구버전 페이지 등) → 주소로 직접 이동해 딥링크를 확실히 연다
          let moved = false;
          if ('navigate' in client) { try { await client.navigate(target); moved = true; } catch (e) {} }
          if (!moved && self.clients.openWindow) { try { await self.clients.openWindow(target); } catch (e) {} }
        }
        return;
      }
      if ('navigate' in client) { try { await client.navigate(target); } catch (e) {} }
      return;
    }
    if (self.clients.openWindow) { try { await self.clients.openWindow(target); } catch (e) {} }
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
