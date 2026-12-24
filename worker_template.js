// TEAM 4 무전해 · 은도금 공정관리 Cloudflare Worker (KV 실시간 공유 + 자체 Web Push 브리핑 알림)
// 빌드: build_worker.py 가 이 템플릿의 __PLACEHOLDER__ 를 index.html/sarc.html/sw.js/data 로 치환해 worker.js 생성
const HTML = __HTML__;
const SARC_HTML = __SARC_HTML__;
const SW_JS = __SW_JS__;
const APPLE_ICON_B64 = __APPLE_ICON_B64__;
const ICON_512_B64 = __ICON_512_B64__;
const DEFAULT_EL = __DEFAULT_EL__;
const DEFAULT_AG = __DEFAULT_AG__;
function b64ToBytes(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function getEl(env) {
  if (!env.CMTS_DATA) return DEFAULT_EL;
  const raw = await env.CMTS_DATA.get("electroless");
  if (!raw) {
    await env.CMTS_DATA.put("electroless", JSON.stringify(DEFAULT_EL));
    return DEFAULT_EL;
  }
  return JSON.parse(raw);
}

async function getAg(env) {
  if (!env.CMTS_DATA) return DEFAULT_AG;
  const raw = await env.CMTS_DATA.get("silver");
  if (!raw) {
    await env.CMTS_DATA.put("silver", JSON.stringify(DEFAULT_AG));
    return DEFAULT_AG;
  }
  return JSON.parse(raw);
}

function recalcEl(el) {
  const recs = el.records || [];
  const turnL = el.turn_L || 180;
  let curBath = 1, curCum = 0, curCnt = 0;
  for (const r of recs) {
    if (r.type === "bath_reset") {
      curBath = r.bath || (curBath + 1);
      r.bath = curBath;
      curCum = 0; curCnt = 0;
    } else if (r.type === "entry") {
      const d = Number(r.daily_add || 0);
      curCum += d;
      curCnt += 1;
      r.bath = curBath;
      r.cum_add = curCum;
      r.turns = Math.round((curCum / turnL) * 100) / 100;
      r.count = curCnt;
    }
  }
  el.records = recs;
  return el;
}

/* ============================================================
   자체 Web Push (VAPID ES256 + RFC 8291 aes128gcm · 외부 의존성 0)
   KV 고정 키만 사용 (.list() 금지): push:admin_sub, push:config, push:last_sent_date, push:last_sched_date
   관리자 인증: 헤더 X-Admin-Pin-Hash == SHA-256(PIN) hex (평문 PIN 은 저장·노출하지 않음)
   ============================================================ */
const ADMIN_PIN_SHA256 = "d38ba283f5d2f3c273b4d0a4f12443dfea5450ae08a18e59d261bb69ffe7d1d6";
const VAPID_SUBJECT = "mailto:rusicalis@gmail.com";
const PUSH_DEFAULT_CONFIG = { enabled: true, mode: "both_ready", hour: 17, minute: 0, weekdaysOnly: true };
const KST_MS = 9 * 3600 * 1000;

// 2026~2027 대한민국 법정·대체·임시 공휴일(주말·공휴일 판별용). 새 연도는 여기에 날짜를 추가한다.
// 설/추석 연휴·대체공휴일, 삼일절·어린이날·부처님오신날·광복절·개천절 대체, 2026-06-03 지방선거 포함
const KR_HOLIDAYS = [
  // 2026
  "2026-01-01",
  "2026-02-16", "2026-02-17", "2026-02-18",
  "2026-03-01", "2026-03-02",
  "2026-05-05",
  "2026-05-24", "2026-05-25",
  "2026-06-03", "2026-06-06",
  "2026-08-15", "2026-08-17",
  "2026-09-24", "2026-09-25", "2026-09-26",
  "2026-10-03", "2026-10-05", "2026-10-09",
  "2026-12-25",
  // 2027
  "2027-01-01",
  "2027-02-05", "2027-02-06", "2027-02-07", "2027-02-08",
  "2027-03-01",
  "2027-05-05", "2027-05-13",
  "2027-06-06",
  "2027-08-15", "2027-08-16",
  "2027-09-14", "2027-09-15", "2027-09-16",
  "2027-10-03", "2027-10-04", "2027-10-09",
  "2027-12-25",
];
const KR_HOLIDAY_SET = new Set(KR_HOLIDAYS);

function utf8(str) { return new TextEncoder().encode(str); }
function concatBytes() {
  let len = 0;
  for (let i = 0; i < arguments.length; i++) len += arguments[i].length;
  const out = new Uint8Array(len);
  let off = 0;
  for (let i = 0; i < arguments.length; i++) { out.set(arguments[i], off); off += arguments[i].length; }
  return out;
}
function b64uEncode(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64uDecode(str) {
  const s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = s.length % 4 ? "=".repeat(4 - (s.length % 4)) : "";
  const bin = atob(s + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function fmtTurns(n) { return String(Math.round(Number(n) * 100) / 100); }
function fmtAh(n) { return String(Math.round(Number(n) * 10) / 10); }
function fmtComma(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

// KST(UTC+9) 기준 날짜/시각
function kstShift(ms) { return new Date((ms === undefined ? Date.now() : ms) + KST_MS); }
function kstDateStr(ms) {
  const d = kstShift(ms);
  return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
}
function kstHour(ms) { return kstShift(ms).getUTCHours(); }
function dayOfWeek(dateStr) { return new Date(dateStr + "T00:00:00Z").getUTCDay(); }
function isKoreanOffDay(dateStr) {
  const dow = dayOfWeek(dateStr);
  return dow === 0 || dow === 6 || KR_HOLIDAY_SET.has(dateStr);
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", utf8(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}
function safeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function isAdminPin(request, body) {
  const raw = (request && request.headers && request.headers.get("X-Admin-Pin-Hash")) || (body && body.pinHash) || "";
  return safeEqualStr(String(raw).trim().toLowerCase(), ADMIN_PIN_SHA256);
}

async function getPushConfig(env) {
  let cfg = {};
  try {
    const raw = env.CMTS_DATA ? await env.CMTS_DATA.get("push:config") : null;
    if (raw) cfg = JSON.parse(raw) || {};
  } catch (e) { cfg = {}; }
  const hour = Number(cfg.hour);
  const minute = Number(cfg.minute);
  return {
    enabled: cfg.enabled !== false,
    mode: cfg.mode === "schedule" ? "schedule" : "both_ready",
    hour: Number.isFinite(hour) ? Math.min(23, Math.max(0, Math.round(hour))) : PUSH_DEFAULT_CONFIG.hour,
    minute: Number.isFinite(minute) ? Math.min(59, Math.max(0, Math.round(minute))) : PUSH_DEFAULT_CONFIG.minute,
    weekdaysOnly: cfg.weekdaysOnly !== false,
  };
}

// ---------- VAPID JWT (ES256) ----------
async function importVapidSignKey(privateB64u, publicB64u) {
  const pub = b64uDecode(publicB64u);
  const d = b64uDecode(privateB64u);
  if (pub.length !== 65 || pub[0] !== 4 || d.length !== 32) throw new Error("VAPID 키 형식이 올바르지 않습니다");
  const jwk = {
    kty: "EC", crv: "P-256",
    x: b64uEncode(pub.slice(1, 33)),
    y: b64uEncode(pub.slice(33, 65)),
    d: b64uEncode(d),
    ext: true,
  };
  return crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}
async function makeVapidAuthHeader(endpoint, env) {
  const pub = env.VAPID_PUBLIC_KEY, priv = env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new Error("VAPID 키가 Worker secret에 설정되지 않았습니다");
  const key = await importVapidSignKey(priv, pub);
  const aud = new URL(endpoint).origin;
  const header = b64uEncode(utf8(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payload = b64uEncode(utf8(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: VAPID_SUBJECT })));
  const input = header + "." + payload;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, utf8(input)));
  return "vapid t=" + input + "." + b64uEncode(sig) + ", k=" + pub;
}

// ---------- RFC 8291 aes128gcm 암호화 ----------
async function hkdfSha256(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8);
  return new Uint8Array(bits);
}
async function encryptPushPayload(payloadStr, p256dhB64u, authB64u) {
  const uaPublic = b64uDecode(p256dhB64u);
  const authSecret = b64uDecode(authB64u);
  if (uaPublic.length !== 65 || uaPublic[0] !== 4 || authSecret.length !== 16) throw new Error("구독 키(p256dh/auth) 형식이 올바르지 않습니다");
  const asKeys = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey("raw", asKeys.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asKeys.privateKey, 256));
  const ikm = await hkdfSha256(authSecret, shared, concatBytes(utf8("WebPush: info\0"), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdfSha256(salt, ikm, utf8("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdfSha256(salt, ikm, utf8("Content-Encoding: nonce\0"), 12);
  const plain = concatBytes(utf8(payloadStr), new Uint8Array([2]));
  const cekKey = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, cekKey, plain));
  // 헤더: salt(16) || rs(4, 4096) || idlen(1, 65) || as_public(65)
  const head = new Uint8Array(21 + 65);
  head.set(salt, 0);
  new DataView(head.buffer).setUint32(16, 4096, false);
  head[20] = 65;
  head.set(asPublic, 21);
  return concatBytes(head, cipher);
}

async function sendWebPush(env, subscription, payloadObj) {
  if (!subscription || !subscription.endpoint || !subscription.keys || !subscription.keys.p256dh || !subscription.keys.auth) {
    return { ok: false, status: 0, error: "구독 정보가 올바르지 않습니다" };
  }
  if (!/^https:\/\//.test(String(subscription.endpoint))) return { ok: false, status: 0, error: "구독 endpoint 형식 오류" };
  let body, auth;
  try {
    body = await encryptPushPayload(JSON.stringify(payloadObj), subscription.keys.p256dh, subscription.keys.auth);
    auth = await makeVapidAuthHeader(subscription.endpoint, env);
  } catch (e) {
    return { ok: false, status: 0, error: String((e && e.message) || e) };
  }
  let res;
  try {
    res = await fetch(subscription.endpoint, {
      method: "POST",
      headers: {
        "Authorization": auth,
        "TTL": "86400",
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        "Urgency": "high",
      },
      body,
    });
  } catch (e) {
    return { ok: false, status: 0, error: "push 서버 연결 실패: " + String((e && e.message) || e) };
  }
  if (!res.ok && (res.status === 404 || res.status === 410)) {
    // 만료된 구독은 자동 정리(다음에 옵션에서 다시 켜면 됨)
    try { if (env.CMTS_DATA) await env.CMTS_DATA.delete("push:admin_sub"); } catch (e) {}
  }
  let text = "";
  if (!res.ok) { try { text = (await res.text()).slice(0, 200); } catch (e) {} }
  return { ok: res.ok, status: res.status, error: res.ok ? "" : ("HTTP " + res.status + (text ? " " + text : "")) };
}

// ---------- 일자별 입력 현황 ----------
function elLoadingParts(el, dateStr) {
  const map = (el && el.loadingBars && typeof el.loadingBars === "object" && !Array.isArray(el.loadingBars)) ? el.loadingBars : {};
  if (!Object.prototype.hasOwnProperty.call(map, dateStr)) return null;
  const v = map[dateStr];
  if (v === null || v === undefined || String(v).trim() === "") return { am: 0, pm: 0, ot: 0, manual: 0, base: 0, sum: 0 };
  if (typeof v === "object" && !Array.isArray(v)) {
    const am = Math.max(0, Math.round(Number(v.am) || 0));
    const pm = Math.max(0, Math.round(Number(v.pm) || 0));
    const ot = Math.max(0, Math.round(Number(v.ot) || 0));
    const manual = Math.max(0, Math.round(Number(v.manual) || 0));
    return { am, pm, ot, manual, base: am + pm + ot, sum: am + pm + ot + manual };
  }
  const n = Math.max(0, Math.round(Number(v) || 0));
  return { am: n, pm: 0, ot: 0, manual: 0, base: n, sum: n };
}

function elDayInfo(el, dateStr) {
  const recs = (el && el.records) || [];
  const mmdd = dateStr.slice(5);
  const entryOn = r => r && r.type === "entry" && (r.full_date === dateStr || (!r.full_date && r.date === mmdd && dateStr.startsWith("2026-")));
  const entries = recs.filter(entryOn);
  const last = entries[entries.length - 1] || null;
  const bathReset = recs.some(r => r && r.type === "bath_reset" && (r.full_date === dateStr || r.date === dateStr));
  const entryHasData = entries.some(r =>
    Number(r.daily_add) > 0 || Number(r.turns) > 0 || Number(r.cum_add) > 0 ||
    (r.um_10min !== null && r.um_10min !== undefined && String(r.um_10min).trim() !== "")
  );
  const lb = elLoadingParts(el, dateStr);
  let lbSum = 0, lbManual = 0, lbBase = 0, lbHas = false;
  if (lb) {
    lbHas = true; lbSum = lb.sum; lbManual = lb.manual; lbBase = lb.base;
  } else if (entries.length) {
    let s = 0, any = false;
    for (const r of entries) {
      if (r.loadingBars !== null && r.loadingBars !== undefined && String(r.loadingBars).trim() !== "") { s += Number(r.loadingBars) || 0; any = true; }
    }
    if (any) { lbHas = true; lbSum = s; lbBase = s; }
  }
  return {
    hasEntry: entries.length > 0,
    bathReset,
    dayAdd: entries.reduce((s, r) => s + (Number(r.daily_add) || 0), 0),
    turns: (last && last.turns !== null && last.turns !== undefined) ? Number(last.turns) : null,
    cumAdd: (last && last.cum_add !== null && last.cum_add !== undefined) ? Number(last.cum_add) : null,
    bath: last ? last.bath : null,
    lbSum, lbManual, lbBase, lbHas,
    done: bathReset || entryHasData || (lbHas && lbSum > 0),
  };
}

function agDayInfo(ag, dateStr) {
  const days = (ag && ag.days) || [];
  const day = days.find(d => d && d.date === dateStr) || null;
  const items = day ? (day.items || []) : [];
  const totalAh = day ? (Number(day.total_ah) || items.reduce((s, it) => s + (Number(it.ah) || 0), 0)) : 0;
  let lbSum = 0, lbParts = null, lbManual = false, lbAuto = 0;
  if (day) {
    lbAuto = Number(day.bars !== undefined && day.bars !== null ? day.bars : items.length) || 0;
    if (day.loadingBarsParts && typeof day.loadingBarsParts === "object" && !Array.isArray(day.loadingBarsParts)) {
      const am = Math.max(0, Math.round(Number(day.loadingBarsParts.am) || 0));
      const pm = Math.max(0, Math.round(Number(day.loadingBarsParts.pm) || 0));
      const ot = Math.max(0, Math.round(Number(day.loadingBarsParts.ot) || 0));
      lbParts = { am, pm, ot }; lbSum = am + pm + ot; lbManual = true;
    } else if (day.loadingBars !== null && day.loadingBars !== undefined) {
      lbSum = Math.max(0, Math.round(Number(day.loadingBars) || 0));
      lbManual = day.loadingBarsManual === true;
    } else {
      lbSum = lbAuto;
    }
  } else {
    const map = (ag && ag.loadingBarsByDate && typeof ag.loadingBarsByDate === "object") ? ag.loadingBarsByDate : {};
    if (Object.prototype.hasOwnProperty.call(map, dateStr)) {
      const v = map[dateStr];
      if (v && typeof v === "object" && !Array.isArray(v)) {
        const am = Math.max(0, Math.round(Number(v.am) || 0));
        const pm = Math.max(0, Math.round(Number(v.pm) || 0));
        const ot = Math.max(0, Math.round(Number(v.ot) || 0));
        lbParts = { am, pm, ot }; lbSum = am + pm + ot; lbManual = true;
      } else if (v !== null && v !== undefined && String(v).trim() !== "") {
        lbSum = Math.max(0, Math.round(Number(v) || 0)); lbManual = true;
      }
    }
  }
  const ym = dateStr.slice(0, 7);
  let monthAh = 0, monthDays = 0;
  for (const d of days) {
    if (!d || String(d.date || "").slice(0, 7) !== ym) continue;
    const it = d.items || [];
    const ah = Number(d.total_ah) || it.reduce((s, x) => s + (Number(x.ah) || 0), 0);
    if (ah > 0 || it.length > 0) { monthAh += ah; monthDays += 1; }
  }
  return {
    hasDay: !!day, itemsCount: items.length, totalAh,
    lbSum, lbParts, lbManual, lbAuto, monthAh, monthDays,
    done: items.length > 0 || totalAh > 0 || lbSum > 0,
  };
}

// ---------- 브리핑 알림 본문 ----------
async function buildBriefingPayload(env, dateStr, opts) {
  opts = opts || {};
  const [el, ag] = await Promise.all([getEl(env), getAg(env)]);
  const elInfo = elDayInfo(el, dateStr);
  const agInfo = agDayInfo(ag, dateStr);
  const mmdd = dateStr.slice(5, 7) + "/" + dateStr.slice(8, 10);
  const offDay = opts.offDay === true || isKoreanOffDay(dateStr);
  const elDone = elInfo.done, agDone = agInfo.done;

  let title = "TEAM 4 브리핑 (" + mmdd + ")";
  if (offDay) {
    const onlyOne = (elDone && !agDone) ? "무전해" : ((agDone && !elDone) ? "은도금" : "");
    title = "TEAM 4 브리핑 (" + mmdd + " 휴무" + (onlyOne ? " · " + onlyOne : "") + ")";
  }
  if (opts.test === true) title += " · 테스트";

  // 무전해: 당일 턴수 · 건욕 누적(있으면) · 로딩바(수작업 별도)
  let elLine;
  if (elInfo.hasEntry || elInfo.lbHas || elInfo.bathReset) {
    const bits = [];
    if (elInfo.turns !== null) {
      bits.push("무전해 " + fmtTurns(elInfo.turns) + "턴" + (elInfo.cumAdd !== null ? "(누적 " + fmtComma(elInfo.cumAdd) + "L)" : ""));
    } else if (elInfo.bathReset) {
      bits.push("무전해 건욕");
    } else {
      bits.push("무전해 기록");
    }
    if (elInfo.lbHas) bits.push("바 " + elInfo.lbSum + (elInfo.lbManual > 0 ? "(수작업" + elInfo.lbManual + ")" : ""));
    elLine = bits.join(" · ");
  } else {
    elLine = "무전해 미입력";
  }

  // 은도금: 당일 Ah · 로딩바(오전/오후/잔업 합계) · 월 누적 Ah (+2027-01-01부터 일평균)
  let agLine;
  if (agInfo.done) {
    const bits = [];
    bits.push("은도금 " + fmtAh(agInfo.totalAh) + "Ah");
    bits.push("바 " + agInfo.lbSum);
    const mm = Number(dateStr.slice(5, 7));
    bits.push(mm + "월 누적 " + fmtComma(agInfo.monthAh) + "Ah");
    if (dateStr >= "2027-01-01" && agInfo.monthDays > 0) {
      bits.push("일평균 " + fmtAh(agInfo.monthAh / agInfo.monthDays) + "Ah");
    }
    agLine = bits.join(" · ");
  } else {
    agLine = "은도금 미입력";
  }

  return {
    title,
    body: elLine + "\n" + agLine,
    url: "/?tab=loading",
    tag: "team4-briefing",
    icon: "/icon-512.png",
    badge: "/icon-512.png",
    date: dateStr,
    elDone,
    agDone,
  };
}

function parseLastSent(raw) {
  if (!raw) return null;
  try {
    const j = JSON.parse(raw);
    if (j && typeof j === "object" && j.date) return { date: String(j.date), lines: Array.isArray(j.lines) ? j.lines.map(String) : [] };
    return { date: String(raw), lines: [] };
  } catch (e) {
    return { date: String(raw), lines: [] };
  }
}

// ---------- 입력 직후 즉시 알림 ----------
// 평일(비공휴일): 무전해+은도금 둘 다 완료 시 1회 / 주말·공휴일: 한 라인만 완료돼도 라인별 1회씩
async function maybeSendEntryPush(env, dateStr) {
  try {
    if (!env.CMTS_DATA || !dateStr) return { sent: false, reason: "no_date" };
    const today = kstDateStr();
    if (dateStr !== today) return { sent: false, reason: "not_today" };
    const cfg = await getPushConfig(env);
    if (cfg.enabled === false) return { sent: false, reason: "disabled" };
    if (cfg.mode === "schedule") return { sent: false, reason: "schedule_mode" };
    const [subRaw, lastRaw] = await Promise.all([
      env.CMTS_DATA.get("push:admin_sub"),
      env.CMTS_DATA.get("push:last_sent_date"),
    ]);
    if (!subRaw) return { sent: false, reason: "no_sub" };
    const [el, ag] = await Promise.all([getEl(env), getAg(env)]);
    const elDone = elDayInfo(el, dateStr).done;
    const agDone = agDayInfo(ag, dateStr).done;
    const last = parseLastSent(lastRaw);
    const sameDay = !!(last && last.date === dateStr);
    const lines = sameDay ? last.lines.slice() : [];
    const offDay = isKoreanOffDay(dateStr);

    if (!offDay) {
      // 평일: 둘 다 입력 완료됐을 때 하루 1회
      if (!(elDone && agDone)) return { sent: false, reason: "not_both_ready" };
      if (sameDay && lines.length > 0) return { sent: false, reason: "already_sent" };
      const payload = await buildBriefingPayload(env, dateStr, { offDay: false });
      const res = await sendWebPush(env, JSON.parse(subRaw), payload);
      if (res.ok) await env.CMTS_DATA.put("push:last_sent_date", JSON.stringify({ date: dateStr, lines: ["both"], at: new Date().toISOString() }));
      return { sent: res.ok, reason: res.ok ? "sent_both_ready" : "push_failed", status: res.status, error: res.error || "" };
    }

    // 주말·공휴일: 하나만 입력돼도 즉시 · 같은 라인 재수정은 중복 발송 안 함
    const newly = [];
    if (elDone && !lines.includes("el")) newly.push("el");
    if (agDone && !lines.includes("ag")) newly.push("ag");
    if (!newly.length) return { sent: false, reason: (elDone || agDone) ? "already_sent_line" : "not_ready" };
    const nextLines = lines.concat(newly);
    const payload = await buildBriefingPayload(env, dateStr, { offDay: true });
    const res = await sendWebPush(env, JSON.parse(subRaw), payload);
    if (res.ok) await env.CMTS_DATA.put("push:last_sent_date", JSON.stringify({ date: dateStr, lines: nextLines, at: new Date().toISOString() }));
    return { sent: res.ok, reason: res.ok ? ("sent_offday_" + newly.join("_")) : "push_failed", status: res.status, error: res.error || "", lines: nextLines };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

// ---------- 크론(매시 정각 · mode === "schedule" 일 때만 발송) ----------
async function runScheduledPush(env, nowMs) {
  try {
    if (!env.CMTS_DATA) return { sent: false, reason: "no_kv" };
    const cfg = await getPushConfig(env);
    if (cfg.enabled === false) return { sent: false, reason: "disabled" };
    if (cfg.mode !== "schedule") return { sent: false, reason: "both_ready_mode" };
    const at = nowMs === undefined || nowMs === null ? Date.now() : nowMs;
    if (kstHour(at) !== cfg.hour) return { sent: false, reason: "not_hour" };
    const dateStr = kstDateStr(at);
    const dow = dayOfWeek(dateStr);
    if (cfg.weekdaysOnly && (dow === 0 || dow === 6)) return { sent: false, reason: "weekend" };
    const [subRaw, lastSched] = await Promise.all([
      env.CMTS_DATA.get("push:admin_sub"),
      env.CMTS_DATA.get("push:last_sched_date"),
    ]);
    if (lastSched === dateStr) return { sent: false, reason: "already_sent" };
    if (!subRaw) return { sent: false, reason: "no_sub" };
    const payload = await buildBriefingPayload(env, dateStr, { offDay: isKoreanOffDay(dateStr) });
    const res = await sendWebPush(env, JSON.parse(subRaw), payload);
    if (res.ok) await env.CMTS_DATA.put("push:last_sched_date", dateStr);
    return { sent: res.ok, reason: res.ok ? "sent_schedule" : "push_failed", status: res.status, error: res.error || "" };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === "/" || p === "/index.html") {
      return new Response(HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (p === "/sarc" || p === "/sarc.html") {
      return new Response(SARC_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (p === "/sw.js") {
      return new Response(SW_JS, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache, no-store, must-revalidate", "Service-Worker-Allowed": "/" } });
    }
    if (p === "/manifest.json") {
      return jsonResp({
        name: "TEAM 4 · 무전해·은도금 관리",
        short_name: "TEAM 4",
        start_url: "/",
        display: "standalone",
        background_color: "#f2f4f7",
        theme_color: "#f2f4f7",
        icons: [
          { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
        ]
      });
    }
    if (p === "/apple-touch-icon.png") {
      return new Response(b64ToBytes(APPLE_ICON_B64), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
    }
    if (p === "/icon-512.png") {
      return new Response(b64ToBytes(ICON_512_B64), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
    }

    if (p === "/api/data") {
      const [electroless, silver, settingsRaw] = await Promise.all([
        getEl(env),
        getAg(env),
        env.CMTS_DATA ? env.CMTS_DATA.get("settings") : null
      ]);
      const settings = settingsRaw ? JSON.parse(settingsRaw) : { silver_default_m: 12, silver_dm2_divisor: 1.2, silver_default_rows: 10 };
      return jsonResp({ ok: true, electroless, silver, settings });
    }

    if (p === "/api/settings" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const settings = {
        silver_default_m: Math.max(1, Number(body.silver_default_m) || 12),
        silver_dm2_divisor: Math.max(0.1, Number(body.silver_dm2_divisor) || 1.2),
        silver_default_rows: Math.min(50, Math.max(1, Math.round(Number(body.silver_default_rows) || 10)))
      };
      if (env.CMTS_DATA) await env.CMTS_DATA.put("settings", JSON.stringify(settings));
      return jsonResp({ ok: true, settings });
    }

    if (p === "/api/loading-bars" && request.method === "PUT") {
      // 로딩바 전용 탭 일괄 저장: 로딩바 수만 갱신(보충량·Ah·건욕 데이터는 그대로)
      // 신규 형식: 은도금 parts {am, pm, ot} · 무전해 parts {am, pm, ot, manual(수작업)} (합계 = 오전+오후+잔업+수작업)
      // 레거시 숫자(value)·revert·manual 없는 기존 무전해 parts 도 호환(manual 없음 → 0)
      const body = await request.json().catch(() => ({}));
      const clampLb = v => Math.max(0, Math.round(Number(v) || 0));
      const hasVal = v => !(v === null || v === undefined || String(v).trim() === "");
      const dateOk = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
      const partsOf = v => {
        if (v && typeof v === "object" && !Array.isArray(v)) {
          const am = clampLb(v.am), pm = clampLb(v.pm), ot = clampLb(v.ot), manual = clampLb(v.manual);
          return { isParts: true, am, pm, ot, manual, sum: am + pm + ot + manual };
        }
        if (!hasVal(v)) return { isParts: false, am: 0, pm: 0, ot: 0, manual: 0, sum: 0 };
        const n = clampLb(v);
        return { isParts: false, am: 0, pm: 0, ot: 0, manual: 0, sum: n };
      };
      const [el, ag] = await Promise.all([getEl(env), getAg(env)]);
      const silverList = Array.isArray(body.silver) ? body.silver : [];
      const elList = Array.isArray(body.electroless) ? body.electroless : [];
      if (!ag.days) ag.days = [];
      const silverAuto = day => Number(day.bars !== undefined && day.bars !== null ? day.bars : (day.items || []).length) || 0;
      for (const item of silverList) {
        const date = String((item && item.date) || "").trim();
        if (!dateOk(date)) continue;
        const day = ag.days.find(d => d.date === date);
        const manual = item.manual === true;
        if (item.parts && typeof item.parts === "object" && !Array.isArray(item.parts)) {
          const p = partsOf(item.parts);
          if (day) {
            if (p.am || p.pm || p.ot || p.manual) {
              day.loadingBarsParts = { am: p.am, pm: p.pm, ot: p.ot };
              day.loadingBars = p.am + p.pm + p.ot;
              day.loadingBarsManual = true;
            } else {
              delete day.loadingBarsParts;
              day.loadingBars = silverAuto(day);
              day.loadingBarsManual = false;
            }
            if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, date)) delete ag.loadingBarsByDate[date];
          } else {
            if (!ag.loadingBarsByDate || typeof ag.loadingBarsByDate !== "object") ag.loadingBarsByDate = {};
            if (p.am || p.pm || p.ot || p.manual) ag.loadingBarsByDate[date] = { am: p.am, pm: p.pm, ot: p.ot };
            else delete ag.loadingBarsByDate[date];
          }
        } else if (item.revert === true || !manual) {
          // 자동(A 입력 줄 수)으로 복귀
          if (day) {
            delete day.loadingBarsParts;
            day.loadingBars = silverAuto(day);
            day.loadingBarsManual = false;
          }
          if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, date)) delete ag.loadingBarsByDate[date];
        } else if (hasVal(item.value)) {
          // 구버전 클라이언트(단일 수동값) 호환
          if (day) {
            delete day.loadingBarsParts;
            day.loadingBars = clampLb(item.value);
            day.loadingBarsManual = true;
            if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, date)) delete ag.loadingBarsByDate[date];
          } else {
            if (!ag.loadingBarsByDate || typeof ag.loadingBarsByDate !== "object") ag.loadingBarsByDate = {};
            if (clampLb(item.value) > 0) ag.loadingBarsByDate[date] = clampLb(item.value);
            else delete ag.loadingBarsByDate[date];
          }
        }
      }
      for (const item of elList) {
        const date = String((item && item.date) || "").trim();
        if (!dateOk(date)) continue;
        if (!el.loadingBars || typeof el.loadingBars !== "object" || Array.isArray(el.loadingBars)) el.loadingBars = {};
        if (item.parts && typeof item.parts === "object" && !Array.isArray(item.parts)) {
          const p = partsOf(item.parts);
          el.loadingBars[date] = (p.am || p.pm || p.ot || p.manual) ? { am: p.am, pm: p.pm, ot: p.ot, manual: p.manual } : null;
        } else {
          el.loadingBars[date] = hasVal(item.value) ? clampLb(item.value) : null;
        }
      }
      if (env.CMTS_DATA && silverList.length) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
      if (env.CMTS_DATA && elList.length) await env.CMTS_DATA.put("electroless", JSON.stringify(el));
      if (ctx && ctx.waitUntil) {
        const todayK = kstDateStr();
        const touched = new Set();
        for (const it of [...silverList, ...elList]) { const d = String((it && it.date) || "").trim(); if (d === todayK) touched.add(d); }
        for (const d of touched) ctx.waitUntil(maybeSendEntryPush(env, d));
      }
      return jsonResp({ ok: true, silver: ag, electroless: el, saved: { silver: silverList.length, electroless: elList.length } });
    }

    if (p === "/api/electroless" && (request.method === "POST" || request.method === "PUT")) {
      const body = await request.json().catch(() => ({}));
      const dateStr = String(body.date || "").trim();
      const hasLB = ("loadingBars" in body) && body.loadingBars !== null && body.loadingBars !== undefined && body.loadingBars !== "";
      const lbVal = hasLB ? Math.max(0, Math.round(Number(body.loadingBars) || 0)) : null;
      const hasAny = body.bath_reset || body.a1_add !== null || body.a2_add !== null || body.a3_add !== null || body.daily_add !== null || body.um_10min !== null || hasLB;
      if (!dateStr || !hasAny) return jsonResp({ ok: false, message: "입력값이 없습니다." }, 400);

      const el = await getEl(env);
      const recs = el.records || [];
      const mmdd = dateStr.slice(5);
      const isEdit = request.method === "PUT" && Number.isInteger(body.edit_index) && recs[body.edit_index] && recs[body.edit_index].type === "entry";

      if (isEdit) {
        const r = recs[body.edit_index];
        r.date = mmdd;
        r.full_date = dateStr;
        r.month = Number(dateStr.slice(5, 7));
        r.day = Number(dateStr.slice(8, 10));
        r.a1_add = body.a1_add;
        r.a2_add = body.a2_add;
        r.a3_add = body.a3_add;
        const daily = Number(body.daily_add || 0);
        r.daily_add = daily || null;
        r.um_10min = body.um_10min;
        if ("loadingBars" in body) r.loadingBars = lbVal;
      } else {
        if (body.bath_reset) {
          let maxBath = 1;
          for (const r of recs) if (r.type === "bath_reset") maxBath = Math.max(maxBath, r.bath || 1);
          recs.push({ type: "bath_reset", bath: maxBath + 1, date: dateStr, full_date: dateStr, label: "건욕" });
        }
        const daily = Number(body.daily_add || 0);
        if (daily > 0 || body.um_10min !== null || body.a1_add !== null || body.a2_add !== null || body.a3_add !== null || hasLB) {
          // 건욕 직후가 아니면 같은 날짜 마지막 entry에 누적
          const last = recs[recs.length - 1];
          const sameDayIdx = (!body.bath_reset && last && last.type !== "bath_reset")
            ? recs.findLastIndex(r => r.type === "entry" && (r.full_date === dateStr || (!r.full_date && r.date === mmdd && Number(dateStr.slice(0,4)) === 2026)))
            : -1;
          const resetAfter = sameDayIdx >= 0 ? recs.slice(sameDayIdx + 1).some(r => r.type === "bath_reset") : false;
          if (sameDayIdx >= 0 && !resetAfter) {
            const cur = recs[sameDayIdx];
            const addVal = (a, b) => (a === null && b === null) ? null : (Number(a || 0) + Number(b || 0));
            cur.a1_add = addVal(cur.a1_add, body.a1_add);
            cur.a2_add = addVal(cur.a2_add, body.a2_add);
            cur.a3_add = addVal(cur.a3_add, body.a3_add);
            const sumDaily = Number(cur.daily_add || 0) + daily;
            cur.daily_add = sumDaily || null;
            if (body.um_10min !== null && body.um_10min !== undefined) cur.um_10min = body.um_10min;
            if (hasLB) cur.loadingBars = Number(cur.loadingBars || 0) + lbVal;
          } else {
            recs.push({
              type: "entry",
              bath: 1,
              date: mmdd,
              full_date: dateStr,
              month: Number(dateStr.slice(5, 7)),
              day: Number(dateStr.slice(8, 10)),
              a1_add: body.a1_add,
              a2_add: body.a2_add,
              a3_add: body.a3_add,
              daily_add: daily || null,
              cum_add: 0,
              turns: 0,
              count: 0,
              um_10min: body.um_10min,
              loadingBars: hasLB ? lbVal : null
            });
          }
        }
      }
      el.records = recs;
      recalcEl(el);
      if (env.CMTS_DATA) await env.CMTS_DATA.put("electroless", JSON.stringify(el));
      if (ctx && ctx.waitUntil) ctx.waitUntil(maybeSendEntryPush(env, dateStr));
      return jsonResp({ ok: true, electroless: el });
    }

    if (p === "/api/silver" && (request.method === "POST" || request.method === "PUT")) {
      const body = await request.json().catch(() => ({}));
      const dateStr = String(body.date || "").trim();
      const settingsRaw = env.CMTS_DATA ? await env.CMTS_DATA.get("settings") : null;
      const settings = settingsRaw ? JSON.parse(settingsRaw) : { silver_default_m: 12, silver_dm2_divisor: 1.2, silver_default_rows: 10 };
      const defM = Number(settings.silver_default_m) || 12;
      const dmDiv = Number(settings.silver_dm2_divisor) || 1.2;

      const rawItems = Array.isArray(body.items) ? body.items : [{ a: body.a, m: body.m, qty: body.qty, slot: body.slot }];
      const validItems = [];
      for (const it of rawItems) {
        const a = Number(it.a);
        const m = (it.m === null || it.m === undefined || it.m === "") ? defM : Number(it.m);
        if (!a || a <= 0 || !m || m <= 0) continue;
        const qty = (it.qty !== null && it.qty !== undefined && it.qty !== "") ? Number(it.qty) : null;
        // 구분(오전/오후/잔업) 보존, 없으면 오전
        const ah = Math.round((a * m / 60) * 10000) / 10000;
        const dm2 = Math.round((a / dmDiv) * 100) / 100;
        const slot = (it.slot === "pm" || it.slot === "ot") ? it.slot : "am";
        validItems.push({ a, m, ah, dm2, qty, slot });
      }
      if (!dateStr || (request.method === "POST" && validItems.length === 0)) {
        return jsonResp({ ok: false, message: "날짜와 A(암페어) 값을 최소 1개 이상 입력해 주세요." }, 400);
      }

      const ag = await getAg(env);
      const days = ag.days || [];
      let dayObj = days.find(d => d.date === dateStr);
      if (request.method === "PUT" && validItems.length === 0) {
        ag.days = days.filter(d => d.date !== dateStr);
        if (env.CMTS_DATA) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
        return jsonResp({ ok: true, silver: ag, added: 0 });
      }
      if (!dayObj) {
        const yr = Number(dateStr.slice(0, 4));
        const mm = Number(dateStr.slice(5, 7));
        const dd = Number(dateStr.slice(8, 10));
        dayObj = { date: dateStr, label: `${mm}/${dd}`, year: yr, month: mm, bars: 0, loadingBars: 0, loadingBarsManual: false, total_ah: 0, total_dm2: 0, total_qty: 0, items: [] };
        days.push(dayObj);
        days.sort((x, y) => x.date.localeCompare(y.date));
      }
      if (request.method === "PUT") dayObj.items = validItems;
      else dayObj.items.push(...validItems);
      dayObj.bars = dayObj.items.length;
      dayObj.total_ah = Math.round(dayObj.items.reduce((s, it) => s + it.ah, 0) * 1000) / 1000;
      dayObj.total_dm2 = Math.round(dayObj.items.reduce((s, it) => s + it.dm2, 0) * 100) / 100;
      dayObj.total_qty = dayObj.items.reduce((s, it) => s + (it.qty || 0), 0);
      // 로딩바 수: 수동 입력(loadingBarsManual=true)이면 그 값, 아니면 A 입력 줄 수로 자동 계산
      const hasLB = ("loadingBars" in body) && body.loadingBars !== null && body.loadingBars !== undefined && body.loadingBars !== "";
      const lbManual = body.loadingBarsManual === true;
      const mapLB = (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, dateStr)) ? ag.loadingBarsByDate[dateStr] : undefined;
      const mapObj = (mapLB && typeof mapLB === "object" && !Array.isArray(mapLB)) ? mapLB : null;
      const mapAm = mapObj ? Math.max(0, Math.round(Number(mapObj.am) || 0)) : 0;
      const mapPm = mapObj ? Math.max(0, Math.round(Number(mapObj.pm) || 0)) : 0;
      const mapOt = mapObj ? Math.max(0, Math.round(Number(mapObj.ot) || 0)) : 0;
      const dropMapLB = () => { if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, dateStr)) delete ag.loadingBarsByDate[dateStr]; };
      if (lbManual && hasLB) {
        delete dayObj.loadingBarsParts;
        dayObj.loadingBars = Math.max(0, Math.round(Number(body.loadingBars) || 0));
        dayObj.loadingBarsManual = true;
        dropMapLB();
      } else if (("loadingBars" in body) || ("loadingBarsManual" in body)) {
        delete dayObj.loadingBarsParts;
        dayObj.loadingBars = dayObj.bars;
        dayObj.loadingBarsManual = false;
        dropMapLB();
      } else if (dayObj.loadingBarsManual && dayObj.loadingBars !== null && dayObj.loadingBars !== undefined) {
        // 구버전 클라이언트: 기존 수동값 유지
      } else if (mapObj) {
        // 로딩바 탭에서 먼저 입력해 둔 오전/오후/잔업 값을 날짜 기록으로 옮김
        dayObj.loadingBarsParts = { am: mapAm, pm: mapPm, ot: mapOt };
        dayObj.loadingBars = mapAm + mapPm + mapOt;
        dayObj.loadingBarsManual = true;
        dropMapLB();
      } else if (mapLB !== undefined && mapLB !== null) {
        // 로딩바 탭에서 먼저 입력해 둔 수동값을 날짜 기록으로 옮김
        dayObj.loadingBars = Math.max(0, Math.round(Number(mapLB) || 0));
        dayObj.loadingBarsManual = true;
        dropMapLB();
      } else {
        delete dayObj.loadingBarsParts;
        dayObj.loadingBars = dayObj.bars;
        dayObj.loadingBarsManual = false;
      }

      ag.days = days;
      if (env.CMTS_DATA) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
      if (ctx && ctx.waitUntil) ctx.waitUntil(maybeSendEntryPush(env, dateStr));
      return jsonResp({ ok: true, silver: ag, added: validItems.length });
    }

    /* ---------- Web Push API (관리자 PIN 해시 필요 · KV 고정 키만 사용) ---------- */
    if (p === "/api/push/config" && request.method === "GET") {
      const cfg = await getPushConfig(env);
      const pinHdr = request.headers.get("X-Admin-Pin-Hash");
      let authorized = false, lastSent = null;
      if (pinHdr) {
        if (!(await isAdminPin(request))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
        authorized = true;
        const rawLast = env.CMTS_DATA ? await env.CMTS_DATA.get("push:last_sent_date") : null;
        if (rawLast) { try { lastSent = parseLastSent(rawLast); } catch (e) { lastSent = null; } }
      }
      const subRaw = env.CMTS_DATA ? await env.CMTS_DATA.get("push:admin_sub") : null;
      return jsonResp({
        ok: true,
        enabled: cfg.enabled, mode: cfg.mode, hour: cfg.hour, minute: cfg.minute, weekdaysOnly: cfg.weekdaysOnly,
        publicKey: env.VAPID_PUBLIC_KEY || "",
        subscribed: !!subRaw,
        authorized, lastSent,
      });
    }

    if (p === "/api/push/subscribe" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!env.CMTS_DATA) return jsonResp({ ok: false, message: "KV 저장소가 연결되지 않았습니다" }, 500);
      const sub = body.subscription || {};
      const endpoint = String(sub.endpoint || "").trim();
      const p256dh = String((sub.keys && sub.keys.p256dh) || "").trim();
      const auth = String((sub.keys && sub.keys.auth) || "").trim();
      if (!/^https:\/\//.test(endpoint) || endpoint.length > 2048 || !p256dh || !auth || p256dh.length > 256 || auth.length > 128) {
        return jsonResp({ ok: false, message: "구독 정보 형식이 올바르지 않습니다" }, 400);
      }
      const record = { endpoint, keys: { p256dh, auth }, ua: String(request.headers.get("User-Agent") || "").slice(0, 120), updatedAt: new Date().toISOString() };
      await env.CMTS_DATA.put("push:admin_sub", JSON.stringify(record));
      return jsonResp({ ok: true, subscribed: true });
    }

    if (p === "/api/push/subscribe" && request.method === "DELETE") {
      if (!(await isAdminPin(request))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (env.CMTS_DATA) await env.CMTS_DATA.delete("push:admin_sub");
      return jsonResp({ ok: true, subscribed: false });
    }

    if (p === "/api/push/settings" && request.method === "PUT") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!env.CMTS_DATA) return jsonResp({ ok: false, message: "KV 저장소가 연결되지 않았습니다" }, 500);
      const cur = await getPushConfig(env);
      const mode = body.mode === "schedule" ? "schedule" : (body.mode === "both_ready" ? "both_ready" : cur.mode);
      const hourN = (body.hour === undefined || body.hour === null || body.hour === "") ? cur.hour : Number(body.hour);
      const minN = (body.minute === undefined || body.minute === null || body.minute === "") ? cur.minute : Number(body.minute);
      const weekdaysOnly = body.weekdaysOnly === undefined ? cur.weekdaysOnly : body.weekdaysOnly === true;
      const enabled = body.enabled === undefined ? cur.enabled : body.enabled === true;
      if (!Number.isFinite(hourN) || hourN < 0 || hourN > 23 || !Number.isFinite(minN) || minN < 0 || minN > 59) {
        return jsonResp({ ok: false, message: "시각은 00:00~23:59 범위여야 합니다" }, 400);
      }
      const next = { enabled, mode, hour: Math.round(hourN), minute: Math.round(minN), weekdaysOnly };
      await env.CMTS_DATA.put("push:config", JSON.stringify(next));
      return jsonResp({ ok: true, config: next });
    }

    if (p === "/api/push/test" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      const subRaw = env.CMTS_DATA ? await env.CMTS_DATA.get("push:admin_sub") : null;
      if (!subRaw) return jsonResp({ ok: false, message: "먼저 '이 아이폰에서 알림 켜기'로 구독을 등록해 주세요" }, 400);
      const today = kstDateStr();
      const payload = await buildBriefingPayload(env, today, { offDay: isKoreanOffDay(today), test: true });
      const res = await sendWebPush(env, JSON.parse(subRaw), payload);
      if (!res.ok) return jsonResp({ ok: false, status: res.status, message: "발송 실패: " + (res.error || "오류"), title: payload.title, body: payload.body }, 502);
      return jsonResp({ ok: true, status: res.status, title: payload.title, body: payload.body });
    }

    if (p === "/api/push/last-sent" && request.method === "DELETE") {
      if (!(await isAdminPin(request))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (env.CMTS_DATA) await env.CMTS_DATA.delete("push:last_sent_date");
      return jsonResp({ ok: true });
    }

    return new Response("Not Found", { status: 404 });
  },

  async scheduled(event, env, ctx) {
    const p = runScheduledPush(env, event && event.scheduledTime ? event.scheduledTime : Date.now());
    if (ctx && ctx.waitUntil) ctx.waitUntil(p);
    else await p;
  }
};
