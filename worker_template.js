// TEAM 4 무전해 · 은도금 공정관리 Cloudflare Worker (KV 실시간 공유 + 자체 Web Push 브리핑 알림)
// 빌드: build_worker.py 가 이 템플릿의 __PLACEHOLDER__ 를 index.html/sarc.html/sw.js/data 로 치환해 worker.js 생성
const HTML = __HTML__;
const SARC_HTML = __SARC_HTML__;
const SW_JS = __SW_JS__;
const APPLE_ICON_B64 = __APPLE_ICON_B64__;
const ICON_512_B64 = __ICON_512_B64__;
// 2026-12-31.14: 다크 모드(차콜 블랙) 전용 아이콘 — 라이트(실버)는 기존 기본 아이콘
const APPLE_ICON_DARK_B64 = __APPLE_ICON_DARK_B64__;
const ICON_512_DARK_B64 = __ICON_512_DARK_B64__;
const DEFAULT_EL = __DEFAULT_EL__;
const DEFAULT_AG = __DEFAULT_AG__;
// 2026-12-29.7: 앱 버전 + 업데이트 한 줄 요약 — 크론(*/5)이 TEAM4_VERSION 변경을 감지하면
// 라인장·팀원(관리자 제외)에게 1회 자동 Web Push(🆕 TEAM 4 업데이트)를 보낸다.
// 2027-01-01.5: 실적 `종합` 카드(완료금액 · M/H · 근무시간) + 그래프 Y축 압축·L/T spanGaps·라인별 토글·그래프 숨김·공정 현황표 기본 접힘(+mesLatest)
// 2027-01-01.7: CMTS 실시간 연동 — 그룹웨어 근무시간(gw_work_hours) 반영 · 동기화 API(X-Sync-Key) · 용액 가져오기 · M/H 근무시간 우선순위 · 요약 로딩바 parts 문구 제거
// 2027-01-01.8: D1 읽기 최적화 — 공유 MES 롤업(mes_sales_rows 1회 스캔) · 도메인 리비전(rev_mes/rev_work/rev_labor/rev_lb/rev_plate/rev_chem/rev_all) · 메모리+KV 캐시(실적·그래프·인력) · 캐시 히트 시 mes_sales_rows read 0
// 2027-01-01.9: 신규 메뉴(요약·그래프·연차·실적·인력 달력·메뉴 공개 설정) UI 전수 검토 — iOS Safari 날짜 입력칸 폭 가드(appearance:none 전역) · 은판 막대 라벨 솎아내기 · 한글 단어 줄바꿈 · 터치 영역 보강 (index.html 만 변경 · sw 캐시/푸시 로직 변경 없음)
// 2027-01-02.10: 곡선 그래프 점·선·규격 밴드 개선(모노톤 큐빅 2.4px · 작은 점+카드 링 · 마지막/선택/규격이탈 강조 · 단일 수직 그라디언트 영역 · 규격 밴드 tint) + Calc(sarc.html) 오로라 글래스/입력칸/둥근사각 통일 + 실적·그래프 기간 이동 바 통합(◀ 기간표시 ▶ · 1탭 연/월/일 선택 · 오늘 복귀 · 미래 비활성) — index.html·sarc.html 만 변경 · API/권한/바인딩/크론 0건
// 2027-01-02.11: 은판 버튼 한 줄 정렬 · 클레이 아이콘 3종(드럼통·한줄 바·삼각 플라스크) 교체 · 그래프 가시성 전면 개편(얇은 선·스택 막대·점 정리) · 강조 색상 스와치 둥근 선택 링 · 하단 메뉴 순서 문구 1줄 · 로딩바 표 안쪽 구분선 제거 · EDU v1.6.1 연동 — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.11)
// 2027-01-02.12: 좌상단 브랜드 로고·글자 비율 정렬 및 연결 상태 점 표시 수정 — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.12)
// 2027-01-02.13: 로딩바 아이콘 교체(진행 슬라이더 바) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.13)
// 2027-01-02.14: CMTS [수신] MES 과거데이터 API — sync/bundle 에 mes_labor_hours 전체(2025~2026) 포함 · GET /api/admin/sync/sales 로 mes_sales_rows 전체(2025~2026) 페이지 내보내기(연도·limit·offset · 리비전 캐시 · X-Sync-Key) — worker_template.js 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.14)
// 2027-01-02.15: 요약 페이지 약품 이탈 카드 점멸 복구 — 색만 칠하고 opacity 를 낮추던 admSpecPulse(오로라 글래스 backdrop-filter 카드 안에서 iOS Safari 에서 멈춤) → opacity 대신 칩 배경·테두리·글로우 + 카드 테두리/링 1.2s 점멸(초과 빨강 #dc2626/#f87171 · 이하 파랑 #2563eb/#60a5fa) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.15)
// 2027-01-02.16: CMTS 서버 원본 저장소 — 월별 근무·용역·L/T(cmts_monthly_metrics) · 대시보드 배치·옵션(cmts_state layout) · 문서작업·보고서(cmts_docs D1 + 본문·첨부 R2 cmts-docs/{id}/...) GET/PUT /api/admin/sync/monthly·layout · GET /api/admin/sync/docs · GET/PUT/DELETE /api/admin/sync/docs/:id · CORS(https://cmts.rusicalis.workers.dev · chrome-extension:// · whale-extension:// · null) · /api/sync-rev 에 lastPcSyncAt·lastMesAt·lastChemAt 추가 · 리비전 캐시(rev_cmts)로 히트 시 표 읽기 0행 · 업데이트 푸시 0건 (v2027-01-02.16)
// 2027-01-02.17: 약품 메인 탱크 카드 규격 이탈 깜빡임 복구 — 2026-12-30.2 chemTcardBlink*(카드 background·box-shadow)는 2027-01-02.1 오로라 글래스 !important 배경·그림자에 덮여 멈춤 → ::before 이탈 색 틴트 + ::after 테두리 링·글로우 1.2s 호흡(초과 빨강 #dc2626/#f87171 · 이하 파랑 #2563eb/#60a5fa · 글자 100% 불변) — index.html 만 변경 · sw 캐시/푸시 로직 변경 없음 (v2027-01-02.17)
const TEAM4_VERSION = "2027-01-02.17";
const TEAM4_UPDATE_NOTE = "약품 메인 탱크 카드 규격 이탈 깜빡임 복구";
// 2026-12-29.6: 관리자 전용 기능만 바뀐 배포는 업데이트 알림이 필요 없다 → false 로 두면
// last_version 만 갱신하고 lead·member 푸시는 보내지 않는다(팀원 대상 변경이면 true).
const TEAM4_NOTIFY_UPDATE = true;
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

/* ============================================================
   불량 공유 (D1 + R2) · 스키마 자동 초기화 · 푸시 역할 분리
   ============================================================ */
const DEFECT_KEYWORDS_SEED = ["밀착불량", "핀홀", "얼룩", "변색", "두께불량", "전처리", "박리", "이물", "치수불량", "기타"];
const DEFECT_LINES = ["은도금", "무전해"];
// 불량 작성자 명단(라인별) — 실명은 소스에 두지 않고 KV(CMTS_DATA)에만 저장한다.
const DEFECT_AUTHOR_LINES = ["라인장", "은도금", "무전해"];
const DEFECT_AUTHORS_KEY = "defect_authors";
const DEFECT_AUTHORS_UPDATED_KEY = "defect_authors_updated_at";
const DEFECT_AUTHORS_SYNCED_KEY = "defect_authors_synced_at";
const DEFECT_AUTHORS_SOURCE_KEY = "defect_authors_source_url";
const DEFECT_AUTHORS_TTL_MS = 6 * 60 * 60 * 1000;
const PUSH_SUBS_KEY = "push:subs";
const DEFECT_SCHEMA_STATEMENTS = [
  "CREATE TABLE IF NOT EXISTS defects (id INTEGER PRIMARY KEY AUTOINCREMENT, line TEXT NOT NULL, title TEXT NOT NULL, author TEXT NOT NULL DEFAULT '', keyword TEXT NOT NULL DEFAULT '', est_cause TEXT NOT NULL DEFAULT '', est_action TEXT NOT NULL DEFAULT '', final_cause TEXT NOT NULL DEFAULT '', final_action TEXT NOT NULL DEFAULT '', approved_comment_id INTEGER, status TEXT NOT NULL DEFAULT 'pending', image_key TEXT NOT NULL, thumb_key TEXT NOT NULL DEFAULT '', extra_photos TEXT NOT NULL DEFAULT '[]', approved_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_defects_created ON defects(created_at DESC, id DESC)",
  "CREATE INDEX IF NOT EXISTS idx_defects_line_status ON defects(line, status)",
  "CREATE INDEX IF NOT EXISTS idx_defects_keyword ON defects(keyword)",
  "CREATE TABLE IF NOT EXISTS defect_comments (id INTEGER PRIMARY KEY AUTOINCREMENT, defect_id INTEGER NOT NULL REFERENCES defects(id) ON DELETE CASCADE, author TEXT NOT NULL DEFAULT '', cause_text TEXT NOT NULL DEFAULT '', action_text TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', photos_json TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_defect_comments_defect ON defect_comments(defect_id, created_at)",
  "CREATE TABLE IF NOT EXISTS defect_keywords (keyword TEXT PRIMARY KEY, created_at TEXT NOT NULL)",
  // 2026-12-30.19: 댓글 사진 중 \"원인 규명 사진\"으로 채택한 사진(불량별 · 사진 키 유니크) — 댓글 사진 키는 defects/comments/...
  "CREATE TABLE IF NOT EXISTS defect_cause_photos (id INTEGER PRIMARY KEY AUTOINCREMENT, defect_id INTEGER NOT NULL, comment_id INTEGER NOT NULL, photo_key TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(defect_id, photo_key))",
  "CREATE INDEX IF NOT EXISTS idx_defect_cause_photos_defect ON defect_cause_photos(defect_id, created_at)",
];
let defectSchemaReady = false;
let defectSchemaPromise = null;
async function ensureDefectSchema(env) {
  if (!env || !env.DB || typeof env.DB.prepare !== "function") return false;
  if (defectSchemaReady) return true;
  if (!defectSchemaPromise) {
    defectSchemaPromise = (async () => {
      for (const sql of DEFECT_SCHEMA_STATEMENTS) {
        await env.DB.prepare(sql).run();
      }
      // 2026-12-30.19: 기존 defect_comments 테이블에 photos_json 컬럼 추가 (이미 있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE defect_comments ADD COLUMN photos_json TEXT NOT NULL DEFAULT '[]'").run(); } catch (e) {}
      // 2026-12-31.2: 기존 defects 테이블에 extra_photos 컬럼 추가 (최대 5장 중 2장째~ JSON 배열 · 이미 있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE defects ADD COLUMN extra_photos TEXT NOT NULL DEFAULT '[]'").run(); } catch (e) {}
      const cntRow = await env.DB.prepare("SELECT COUNT(*) AS c FROM defect_keywords").first();
      const kwCount = Number((cntRow && cntRow.c) || 0);
      if (kwCount === 0) {
        const seedAt = "2026-12-01T00:00:00.000Z";
        for (const kw of DEFECT_KEYWORDS_SEED) {
          await env.DB.prepare("INSERT OR IGNORE INTO defect_keywords(keyword, created_at) VALUES (?, ?)").bind(kw, seedAt).run();
        }
      }
      defectSchemaReady = true;
      return true;
    })().catch((e) => { defectSchemaPromise = null; throw e; });
  }
  return defectSchemaPromise;
}
function dbReady(env) { return !!(env && env.DB && typeof env.DB.prepare === "function"); }
function r2Ready(env) { return !!(env && env.DEFECTS_R2 && typeof env.DEFECTS_R2.get === "function" && typeof env.DEFECTS_R2.put === "function"); }
function storageNotReadyResp(env) {
  const miss = [];
  if (!dbReady(env)) miss.push("D1");
  if (!r2Ready(env)) miss.push("R2");
  return jsonResp({
    ok: false, code: "STORAGE_NOT_READY", missing: miss,
    message: miss.join("·") + " 저장소가 아직 연결되지 않았습니다. Cloudflare에서 D1·R2 바인딩이 연결되면 바로 사용할 수 있어요.",
  }, 503);
}
function nowIso() { return new Date().toISOString(); }
function cleanStr(v, max) {
  return String(v === null || v === undefined ? "" : v).replace(/\u0000/g, "").trim().slice(0, max || 500);
}
function truncateText(s, n) {
  const t = String(s === null || s === undefined ? "" : s).replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}
function parseImageDataUrl(s) {
  if (typeof s !== "string") return null;
  const m = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(s.trim());
  if (!m) return null;
  let type = m[1].toLowerCase();
  if (type === "jpg") type = "jpeg";
  let bin;
  try { bin = atob(m[2].replace(/\s+/g, "")); } catch (e) { return null; }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (!bytes.length) return null;
  const ext = type === "jpeg" ? "jpg" : type;
  return { bytes, contentType: "image/" + type, ext };
}
/* ---------- 2026-12-30.19: 공용 사진 첨부 헬퍼 (채팅·댓글 — 최대 4장 · 사진당 1.5MB · JPEG/PNG/WebP) ---------- */
const PHOTO_MAX_COUNT = 4;
const PHOTO_MAX_BYTES = Math.round(1.5 * 1024 * 1024);
function parsePhotoKeys(raw) {
  if (Array.isArray(raw)) return raw.filter((k) => typeof k === "string" && k);
  try {
    const a = JSON.parse(String(raw || "[]"));
    return Array.isArray(a) ? a.filter((k) => typeof k === "string" && k) : [];
  } catch (e) { return []; }
}
function parsePhotoPayload(rawList) {
  if (rawList === undefined || rawList === null) return { photos: [] };
  if (!Array.isArray(rawList)) return { error: "사진 목록 형식이 올바르지 않습니다" };
  if (rawList.length > PHOTO_MAX_COUNT) return { error: "사진은 한 번에 최대 4장까지 첨부할 수 있어요" };
  const photos = [];
  for (const raw of rawList) {
    const img = parseImageDataUrl(raw);
    if (!img) return { error: "사진은 JPEG/PNG/WebP 이미지만 첨부할 수 있어요" };
    if (img.bytes.length > PHOTO_MAX_BYTES) return { error: "사진 용량이 너무 큽니다 (사진당 1.5MB 이하)" };
    photos.push(img);
  }
  return { photos };
}
async function storePhotosR2(env, basePrefix, photos) {
  const ymd = kstDateStr().split("-");
  const keys = [];
  try {
    for (const img of photos) {
      const uid = (typeof crypto.randomUUID === "function") ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
      const key = basePrefix + "/" + ymd[0] + "/" + ymd[1] + "/" + uid + "." + img.ext;
      await env.DEFECTS_R2.put(key, img.bytes, { httpMetadata: { contentType: img.contentType, cacheControl: "public, max-age=31536000, immutable" } });
      keys.push(key);
    }
  } catch (e) {
    try { if (keys.length) await env.DEFECTS_R2.delete(keys); } catch (e2) {}
    throw e;
  }
  return keys;
}
function guessImageType(key) {
  const k = String(key || "").toLowerCase();
  if (k.endsWith(".png")) return "image/png";
  if (k.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}
function escapeLike(s) { return String(s).replace(/[\\%_]/g, (c) => "\\" + c); }
function normalizeCommentId(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}
const DEFECT_PHOTO_MAX = 5;
const DEFECT_PHOTO_MAX_BYTES = Math.round(2.5 * 1024 * 1024);
function parseDefectExtraPhotos(raw) {
  try {
    const a = JSON.parse(String(raw || "[]"));
    if (!Array.isArray(a)) return [];
    const out = [];
    for (const it of a) {
      if (typeof it === "string" && it) out.push({ key: it, thumb: it });
      else if (it && typeof it === "object" && typeof it.key === "string" && it.key) out.push({ key: it.key, thumb: (typeof it.thumb === "string" && it.thumb) ? it.thumb : it.key });
      if (out.length >= 10) break;
    }
    return out;
  } catch (e) { return []; }
}
// 2026-12-31.2: 불량 사진 최대 5장 — photos 배열(문자열 dataURL 또는 {image, thumb}) · 구형 image/thumb 도 그대로 허용
function parseDefectPhotoPayload(body) {
  let rawList = [];
  if (body && Array.isArray(body.photos)) rawList = body.photos;
  else if (body && body.image) rawList = [body.image];
  if (!rawList.length) return { error: "불량 사진을 선택해 주세요 (JPEG/PNG/WebP)" };
  if (rawList.length > DEFECT_PHOTO_MAX) return { error: "불량 사진은 최대 5장까지 첨부할 수 있어요." };
  const thumbsRaw = (body && Array.isArray(body.thumbs)) ? body.thumbs : ((body && body.thumb) ? [body.thumb] : []);
  const photos = [];
  for (let i = 0; i < rawList.length; i++) {
    const raw = rawList[i];
    const src = (typeof raw === "string") ? raw : (raw && typeof raw === "object" ? raw.image : "");
    const img = parseImageDataUrl(src);
    if (!img) return { error: i === 0 ? "불량 사진을 선택해 주세요 (JPEG/PNG/WebP)" : "사진은 JPEG/PNG/WebP 이미지만 첨부할 수 있어요" };
    if (img.bytes.length > DEFECT_PHOTO_MAX_BYTES) return { error: "사진 용량이 너무 큽니다 (2.5MB 이하)" };
    let thumb = null;
    if (raw && typeof raw === "object" && raw.thumb) thumb = parseImageDataUrl(raw.thumb);
    else if (thumbsRaw[i]) thumb = parseImageDataUrl(thumbsRaw[i]);
    if (!thumb || thumb.bytes.length > 1024 * 1024) thumb = img;
    photos.push({ img, thumb });
  }
  return { photos };
}
function normalizeDefect(r) {
  const imageKey = r.image_key || "";
  const thumbKey = r.thumb_key || imageKey;
  const extras = parseDefectExtraPhotos(r.extra_photos).filter((x) => x.key !== imageKey);
  const photos = [];
  if (imageKey) photos.push({ key: imageKey, url: "/api/defects/image/" + imageKey, thumb_key: thumbKey, thumb_url: thumbKey ? "/api/defects/image/" + thumbKey : "", cover: true });
  for (const x of extras) photos.push({ key: x.key, url: "/api/defects/image/" + x.key, thumb_key: x.thumb, thumb_url: "/api/defects/image/" + (x.thumb || x.key), cover: false });
  return {
    id: r.id, line: r.line, title: r.title || "", author: r.author || "",
    keyword: r.keyword || "", est_cause: r.est_cause || "", est_action: r.est_action || "",
    final_cause: r.final_cause || "", final_action: r.final_action || "",
    approved_comment_id: r.approved_comment_id === undefined ? null : r.approved_comment_id,
    status: r.status === "approved" ? "approved" : "pending",
    image_key: imageKey, thumb_key: thumbKey,
    image_url: imageKey ? "/api/defects/image/" + imageKey : "",
    thumb_url: thumbKey ? "/api/defects/image/" + thumbKey : "",
    extra_photos: extras.map((x) => x.key),
    photos,
    photo_count: photos.length,
    approved_at: r.approved_at || null,
    created_at: r.created_at || "", updated_at: r.updated_at || "",
    comment_count: Number(r.comment_count || 0),
    last_comment_at: r.last_comment_at || null,
  };
}
function normalizeComment(r) {
  const photoKeys = parsePhotoKeys(r.photos_json);
  return {
    id: r.id, defect_id: r.defect_id, author: r.author || "",
    cause_text: r.cause_text || "", action_text: r.action_text || "", body: r.body || "",
    photos: photoKeys.map((k) => ({ key: k, url: "/api/defects/image/" + k })),
    created_at: r.created_at || "",
  };
}
// 2026-12-30.19: 불량별 "원인 규명 사진" — 댓글 사진 중 채택된 것(작성자·댓글 날짜·메모 발췌 포함)
async function getDefectCausePhotos(env, defectId) {
  const res = await env.DB.prepare("SELECT cp.comment_id, cp.photo_key, cp.created_at AS adopted_at, c.author AS author, c.created_at AS comment_at, c.cause_text AS cause_text, c.action_text AS action_text, c.body AS body FROM defect_cause_photos cp LEFT JOIN defect_comments c ON c.id = cp.comment_id WHERE cp.defect_id = ? ORDER BY cp.created_at ASC, cp.id ASC").bind(defectId).all();
  const rows = ((res && res.results) || []);
  return rows.map((r) => {
    const key = String(r.photo_key || "");
    const noteSrc = String(r.cause_text || "").trim() || String(r.action_text || "").trim() || String(r.body || "").trim();
    return {
      photo_key: key, comment_id: Number(r.comment_id) || 0,
      url: "/api/defects/image/" + key,
      author: String(r.author || "익명"), comment_at: String(r.comment_at || ""),
      adopted_at: String(r.adopted_at || ""), note: truncateText(noteSrc, 80),
    };
  });
}
function parseDefectFilter(url) {
  const sp = url.searchParams;
  const line = sp.get("line") || "";
  const status = sp.get("status") || "";
  return {
    q: cleanStr(sp.get("q") || "", 100),
    keyword: cleanStr(sp.get("keyword") || "", 30),
    line: DEFECT_LINES.includes(line) ? line : "",
    status: (status === "approved" || status === "pending") ? status : "",
  };
}
async function listDefects(env, f, limit) {
  const where = [];
  const params = [];
  if (f.line) { where.push("d.line = ?"); params.push(f.line); }
  if (f.status) { where.push("d.status = ?"); params.push(f.status); }
  if (f.keyword) { where.push("d.keyword = ?"); params.push(f.keyword); }
  if (f.q) {
    const like = "%" + escapeLike(f.q) + "%";
    where.push("(d.title LIKE ? ESCAPE '\\' OR d.author LIKE ? ESCAPE '\\' OR d.keyword LIKE ? ESCAPE '\\' OR d.est_cause LIKE ? ESCAPE '\\' OR d.est_action LIKE ? ESCAPE '\\' OR d.final_cause LIKE ? ESCAPE '\\' OR d.final_action LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM defect_comments c WHERE c.defect_id = d.id AND (c.author LIKE ? ESCAPE '\\' OR c.cause_text LIKE ? ESCAPE '\\' OR c.action_text LIKE ? ESCAPE '\\' OR c.body LIKE ? ESCAPE '\\')))");
    for (let i = 0; i < 11; i++) params.push(like);
  }
  let sql = "SELECT d.*, (SELECT COUNT(*) FROM defect_comments c WHERE c.defect_id = d.id) AS comment_count, (SELECT MAX(c.created_at) FROM defect_comments c WHERE c.defect_id = d.id) AS last_comment_at FROM defects d";
  if (where.length) sql += " WHERE " + where.join(" AND ");
  sql += " ORDER BY d.created_at DESC, d.id DESC LIMIT " + Math.max(1, Math.min(2000, Number(limit) || 1000));
  const res = await env.DB.prepare(sql).bind(...params).all();
  return ((res && res.results) || []).map(normalizeDefect);
}
async function getDefectById(env, id) {
  const row = await env.DB.prepare("SELECT d.*, (SELECT COUNT(*) FROM defect_comments c WHERE c.defect_id = d.id) AS comment_count, (SELECT MAX(c.created_at) FROM defect_comments c WHERE c.defect_id = d.id) AS last_comment_at FROM defects d WHERE d.id = ?").bind(id).first();
  return row ? normalizeDefect(row) : null;
}
async function getDefectComments(env, id) {
  const res = await env.DB.prepare("SELECT * FROM defect_comments WHERE defect_id = ? ORDER BY created_at ASC, id ASC").bind(id).all();
  return ((res && res.results) || []).map(normalizeComment);
}

/* ---------- 불량 작성자 명단(라인별) — KV 저장 · 관리자 PIN 편집 · EDU 명단 원본 선택 동기화 ---------- */
function normalizeDefectAuthors(input) {
  const arr = Array.isArray(input) ? input : (input && Array.isArray(input.authors) ? input.authors : []);
  const out = [];
  const seen = new Set();
  for (const it of arr) {
    let line = "", name = "";
    if (typeof it === "string") { name = cleanStr(it, 30); }
    else if (it && typeof it === "object") { line = cleanStr(it.line, 20); name = cleanStr(it.name, 30); }
    if (!name) continue;
    if (!line) line = "기타";
    const k = line + "|" + name;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ line, name });
    if (out.length >= 100) break;
  }
  const rank = (l) => { const i = DEFECT_AUTHOR_LINES.indexOf(l); return i === -1 ? DEFECT_AUTHOR_LINES.length : i; };
  out.sort((a, b) => rank(a.line) - rank(b.line));
  return out;
}
async function readDefectAuthors(env) {
  const empty = { authors: [], updated_at: null, synced_at: null, source_url: "" };
  if (!env || !env.CMTS_DATA || typeof env.CMTS_DATA.get !== "function") return empty;
  const [raw, updated, synced, sourceUrl] = await Promise.all([
    env.CMTS_DATA.get(DEFECT_AUTHORS_KEY),
    env.CMTS_DATA.get(DEFECT_AUTHORS_UPDATED_KEY),
    env.CMTS_DATA.get(DEFECT_AUTHORS_SYNCED_KEY),
    env.CMTS_DATA.get(DEFECT_AUTHORS_SOURCE_KEY),
  ]);
  let authors = [];
  if (raw) { try { authors = normalizeDefectAuthors(JSON.parse(raw)); } catch (e) { authors = []; } }
  return { authors, updated_at: updated || null, synced_at: synced || null, source_url: sourceUrl || "" };
}
function validAuthorSourceUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  try { const u = new URL(s); return u.protocol === "https:" ? u.toString() : ""; } catch (e) { return ""; }
}
async function fetchDefectAuthorsFromSource(sourceUrl) {
  const src = validAuthorSourceUrl(sourceUrl);
  if (!src) return null;
  let target;
  try { target = new URL(src); target.searchParams.set("action", "roster"); } catch (e) { return null; }
  let timer = null;
  try {
    const ctrl = new AbortController();
    timer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 8000);
    const res = await fetch(target.toString(), { method: "GET", redirect: "follow", headers: { "Accept": "application/json" }, signal: ctrl.signal });
    if (!res.ok) return null;
    const text = await res.text();
    let j; try { j = JSON.parse(text); } catch (e) { return null; }
    if (!j || j.ok === false || !Array.isArray(j.roster)) return null;
    const authors = normalizeDefectAuthors(j.roster);
    return authors.length ? authors : null;
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
async function syncDefectAuthorsFromSource(env, sourceUrl) {
  if (!env || !env.CMTS_DATA) return null;
  const authors = await fetchDefectAuthorsFromSource(sourceUrl);
  if (!authors) return null;
  const now = nowIso();
  await env.CMTS_DATA.put(DEFECT_AUTHORS_KEY, JSON.stringify(authors));
  await env.CMTS_DATA.put(DEFECT_AUTHORS_SYNCED_KEY, now);
  await env.CMTS_DATA.put(DEFECT_AUTHORS_UPDATED_KEY, now);
  return authors;
}
function runPushInBackground(env, ctx, roles, payload) {
  const p = sendPushToRole(env, roles, payload).catch(() => []);
  if (ctx && typeof ctx.waitUntil === "function") { try { ctx.waitUntil(p); } catch (e) {} return p; }
  return p;
}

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
function kstMinute(ms) { return kstShift(ms).getUTCMinutes(); }
function kstMonthDayTime(ms) {
  const d = kstShift(ms);
  return String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + String(d.getUTCDate()).padStart(2, "0") + " " + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0");
}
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
// 관리자 PIN — D1 app_settings('admin_pin_hash')/KV(auth:admin_pin_hash) 사용자 변경값 우선, 없으면 기존 기본 해시.
const APP_SETTING_ADMIN_PIN = "admin_pin_hash";
const ADMIN_PIN_KEY = "auth:admin_pin_hash";
async function getAdminPinCustomHash(env) {
  if (!env) return "";
  const direct = String(await getAppSetting(env, APP_SETTING_ADMIN_PIN)).trim().toLowerCase();
  if (/^[0-9a-f]{64}$/.test(direct)) return direct;
  if (env.CMTS_DATA && typeof env.CMTS_DATA.get === "function") {
    try {
      const kv = String((await env.CMTS_DATA.get(ADMIN_PIN_KEY)) || "").trim().toLowerCase();
      if (/^[0-9a-f]{64}$/.test(kv)) return kv;
    } catch (e) {}
  }
  return "";
}
async function getAdminPinHash(env) {
  const custom = await getAdminPinCustomHash(env);
  if (custom) return custom;
  const envHash = String((env && env.ADMIN_PIN_HASH) || "").trim().toLowerCase();
  if (/^[0-9a-f]{64}$/.test(envHash)) return envHash;
  return ADMIN_PIN_SHA256;
}
async function isAdminPin(request, env, body) {
  const raw = (request && request.headers && request.headers.get("X-Admin-Pin-Hash")) || (body && body.pinHash) || "";
  const stored = await getAdminPinHash(env);
  const h = String(raw).trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(h)) return false;
  return safeEqualStr(h, stored);
}
// ---------- 푸시 구독 저장·역할(member/lead/admin) ----------
// 1순위 저장소는 D1(SQLite) `push_subs` 테이블 — 쓰기 직후 같은 요청/다른 요청에서 읽어도 최신 상태가 보장된다(강한 일관성).
//   기존 KV(push:subs · push:admin_sub) 는 첫 조회 때 D1 로 1회 마이그레이션하고, D1 을 못 쓸 때만 폴백으로 읽는다.
//   KV(push:subs)는 롤백 안전망으로만 미러링한다(읽기에는 쓰지 않음 → KV 최종 일관성으로 토글이 OFF 로 튀지 않음).
//   KV 고정 키만 사용(.list() 금지) 유지.
function normalizePushSub(s) {
  if (!s || typeof s !== "object") return null;
  const endpoint = String(s.endpoint || "").trim();
  const keys = s.keys || {};
  const p256dh = String(keys.p256dh || "").trim();
  const auth = String(keys.auth || "").trim();
  if (!/^https:\/\//.test(endpoint) || endpoint.length > 2048 || !p256dh || !auth || p256dh.length > 256 || auth.length > 128) return null;
  return {
    endpoint, keys: { p256dh, auth },
    role: (s.role === "member" || s.role === "lead") ? s.role : "admin",
    ua: String(s.ua || "").slice(0, 120),
    updatedAt: String(s.updatedAt || ""),
    deviceKeyHash: /^[0-9a-f]{64}$/.test(String(s.deviceKeyHash || "")) ? String(s.deviceKeyHash) : "",
    // 2026-12-29.4: 옵션 '내 이름' — 알림 구독 기기의 사용자 이름(명단 매칭·사이렌 발신자 표시에 사용)
    memberName: cleanStr(s.memberName !== undefined ? s.memberName : s.member_name, 30),
  };
}
const PUSH_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', ua TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT '', device_key_hash TEXT NOT NULL DEFAULT '', member_name TEXT NOT NULL DEFAULT '')",
  "CREATE INDEX IF NOT EXISTS idx_push_subs_role ON push_subs(role)",
  "CREATE INDEX IF NOT EXISTS idx_push_subs_device ON push_subs(device_key_hash)",
];
let pushSchemaReady = false;
let pushSchemaPromise = null;
let pushSubsLastStore = "";
async function ensurePushSchema(env) {
  if (!dbReady(env)) return false;
  if (pushSchemaReady) return true;
  if (!pushSchemaPromise) {
    pushSchemaPromise = (async () => {
      for (const sql of PUSH_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-29.4: 기존 push_subs 테이블에는 member_name 컬럼이 없다 — 안전하게 ALTER (이미 있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE push_subs ADD COLUMN member_name TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      pushSchemaReady = true;
      return true;
    })().catch(() => { pushSchemaPromise = null; return false; });
  }
  return pushSchemaPromise;
}
function pushRowToSub(r) {
  if (!r) return null;
  return normalizePushSub({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth }, role: r.role, ua: r.ua, updatedAt: r.updated_at, deviceKeyHash: r.device_key_hash, memberName: r.member_name });
}
async function readPushSubsD1(env) {
  const res = await env.DB.prepare("SELECT endpoint, p256dh, auth, role, ua, updated_at, device_key_hash, member_name FROM push_subs ORDER BY updated_at ASC").all();
  return ((res && res.results) || []).map(pushRowToSub).filter(Boolean);
}
async function insertPushSubD1(env, s) {
  await env.DB.prepare("INSERT OR REPLACE INTO push_subs (endpoint, p256dh, auth, role, ua, updated_at, device_key_hash, member_name) VALUES (?,?,?,?,?,?,?,?)")
    .bind(s.endpoint, s.keys.p256dh, s.keys.auth, s.role, s.ua || "", s.updatedAt || "", s.deviceKeyHash || "", s.memberName || "").run();
}
async function mirrorPushSubsToKV(env, list) {
  if (!env || !env.CMTS_DATA) return;
  try {
    const src = list || await readPushSubsD1(env);
    const clean = src.map(normalizePushSub).filter(Boolean).map((s) => ({ endpoint: s.endpoint, keys: s.keys, role: s.role, ua: s.ua, updatedAt: s.updatedAt, deviceKeyHash: s.deviceKeyHash || "", memberName: s.memberName || "" }));
    await env.CMTS_DATA.put(PUSH_SUBS_KEY, JSON.stringify(clean));
  } catch (e) {}
}
async function readPushSubsKV(env) {
  if (!env || !env.CMTS_DATA) return [];
  let arr = [];
  try {
    const raw = await env.CMTS_DATA.get(PUSH_SUBS_KEY);
    if (raw) { const j = JSON.parse(raw); if (Array.isArray(j)) arr = j; }
  } catch (e) { arr = []; }
  const out = [];
  const seen = new Set();
  for (const s of arr) {
    const n = normalizePushSub(s);
    if (n && !seen.has(n.endpoint)) { seen.add(n.endpoint); out.push(n); }
  }
  try {
    const legacyRaw = await env.CMTS_DATA.get("push:admin_sub");
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const n = normalizePushSub({ endpoint: legacy.endpoint, keys: legacy.keys, role: "admin", ua: legacy.ua, updatedAt: legacy.updatedAt, deviceKeyHash: legacy.deviceKeyHash, memberName: legacy.memberName });
      if (n && !seen.has(n.endpoint)) { seen.add(n.endpoint); out.unshift(n); }
    }
  } catch (e) {}
  return out;
}
async function readPushSubs(env) {
  if (dbReady(env)) {
    try {
      if (await ensurePushSchema(env)) {
        let rows = await readPushSubsD1(env);
        if (!rows.length) {
          // 최초 1회 마이그레이션: 기존 KV 구독(어제까지의 관리자 구독 포함)을 D1 로 옮긴다
          const legacy = await readPushSubsKV(env);
          if (legacy.length) {
            for (const s of legacy) {
              await env.DB.prepare("INSERT OR IGNORE INTO push_subs (endpoint, p256dh, auth, role, ua, updated_at, device_key_hash, member_name) VALUES (?,?,?,?,?,?,?,?)")
                .bind(s.endpoint, s.keys.p256dh, s.keys.auth, s.role, s.ua || "", s.updatedAt || "", s.deviceKeyHash || "", s.memberName || "").run();
            }
            rows = await readPushSubsD1(env);
          }
        }
        pushSubsLastStore = "d1";
        return rows;
      }
    } catch (e) { /* D1 오류 시 KV 로 폴백 */ }
  }
  pushSubsLastStore = "kv";
  return readPushSubsKV(env);
}
async function writePushSubs(env, list) {
  const clean = (list || []).map(normalizePushSub).filter(Boolean).map((s) => ({ endpoint: s.endpoint, keys: s.keys, role: s.role, ua: s.ua, updatedAt: s.updatedAt, deviceKeyHash: s.deviceKeyHash || "", memberName: s.memberName || "" }));
  if (dbReady(env)) {
    try {
      if (await ensurePushSchema(env)) {
        await env.DB.prepare("DELETE FROM push_subs").run();
        for (const s of clean) await insertPushSubD1(env, s);
        await mirrorPushSubsToKV(env, clean);
        return;
      }
    } catch (e) {}
  }
  if (!env || !env.CMTS_DATA) return;
  await env.CMTS_DATA.put(PUSH_SUBS_KEY, JSON.stringify(clean));
}
async function cleanupLegacyAdminSub(env, endpoint, oldEndpoint) {
  // 2026-12-31.16: admin 이 아닌 구독(lead·member)으로 내려간 기기는 KV 레거시 push:admin_sub 키도 같은 endpoint 면 삭제
  if (!env || !env.CMTS_DATA) return;
  try {
    const raw = await env.CMTS_DATA.get("push:admin_sub");
    if (!raw) return;
    const lg = JSON.parse(raw);
    if (lg && (lg.endpoint === endpoint || (oldEndpoint && lg.endpoint === oldEndpoint))) await env.CMTS_DATA.delete("push:admin_sub");
  } catch (e) {}
}
async function upsertPushSub(env, entry, opts) {
  const oldEndpoint = String((opts && opts.oldEndpoint) || "").trim();
  if (dbReady(env)) {
    try {
      if (await ensurePushSchema(env)) {
        await insertPushSubD1(env, entry);
        if (oldEndpoint && oldEndpoint !== entry.endpoint) await env.DB.prepare("DELETE FROM push_subs WHERE endpoint = ?").bind(oldEndpoint).run();
        if (opts && opts.cleanupLegacyAdmin) {
          // PIN 인증된 관리자 재등록: 같은 기기(UA)의 옛 레거시 관리자 구독(deviceKeyHash 없는 것)은 정리해 중복 발송·adminCount 착시를 없앤다
          await env.DB.prepare("DELETE FROM push_subs WHERE role = 'admin' AND endpoint <> ? AND device_key_hash = '' AND ua = ?").bind(entry.endpoint, entry.ua || "").run();
        }
        if (entry.role !== "admin") await cleanupLegacyAdminSub(env, entry.endpoint, oldEndpoint);
        await mirrorPushSubsToKV(env);
        return;
      }
    } catch (e) { /* D1 오류 시 KV 로 폴백 */ }
  }
  if (!env || !env.CMTS_DATA) return;
  let arr = [];
  try {
    const raw = await env.CMTS_DATA.get(PUSH_SUBS_KEY);
    if (raw) { const j = JSON.parse(raw); if (Array.isArray(j)) arr = j; }
  } catch (e) { arr = []; }
  arr = arr.filter((s) => s && s.endpoint !== entry.endpoint && !(oldEndpoint && s.endpoint === oldEndpoint));
  arr.push({ endpoint: entry.endpoint, keys: entry.keys, role: entry.role, ua: entry.ua, updatedAt: entry.updatedAt, deviceKeyHash: entry.deviceKeyHash || "", memberName: entry.memberName || "" });
  if (arr.length > 50) arr = arr.slice(arr.length - 50);
  await env.CMTS_DATA.put(PUSH_SUBS_KEY, JSON.stringify(arr));
  if (entry.role === "admin") {
    await env.CMTS_DATA.put("push:admin_sub", JSON.stringify({ endpoint: entry.endpoint, keys: entry.keys, ua: entry.ua, updatedAt: entry.updatedAt, role: "admin", deviceKeyHash: entry.deviceKeyHash || "", memberName: entry.memberName || "" }));
  } else {
    await cleanupLegacyAdminSub(env, entry.endpoint, oldEndpoint);
  }
}
async function removePushSubByEndpoint(env, endpoint) {
  if (!endpoint) return;
  if (dbReady(env)) {
    try {
      if (await ensurePushSchema(env)) {
        await env.DB.prepare("DELETE FROM push_subs WHERE endpoint = ?").bind(endpoint).run();
        await mirrorPushSubsToKV(env);
      }
    } catch (e) {}
  }
  if (!env || !env.CMTS_DATA) return;
  try {
    const raw = await env.CMTS_DATA.get(PUSH_SUBS_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        const next = arr.filter((s) => s && s.endpoint !== endpoint);
        if (next.length !== arr.length) await env.CMTS_DATA.put(PUSH_SUBS_KEY, JSON.stringify(next));
      }
    }
  } catch (e) {}
  try {
    const legacyRaw = await env.CMTS_DATA.get("push:admin_sub");
    if (legacyRaw) {
      const s = JSON.parse(legacyRaw);
      if (s && s.endpoint === endpoint) await env.CMTS_DATA.delete("push:admin_sub");
    }
  } catch (e) {}
}
async function getPushSubsByRole(env, role) {
  const subs = await readPushSubs(env);
  return subs.filter((s) => s.role === role);
}
async function getPushSubsByRoles(env, roles) {
  const set = new Set(Array.isArray(roles) ? roles : [roles]);
  const subs = await readPushSubs(env);
  return subs.filter((s) => set.has(s.role));
}
// 2026-12-29.4: 알림 활성 현황 — 팀 명단(10명) 기준으로 구독 기기의 member_name 을 매칭해 누가 알림을 켰는지/안 켰는지 계산한다.
// role 은 여러 기기가 같은 이름이면 admin > lead > member 순으로 대표값을 보여준다.
function buildRosterStatus(authors, subs) {
  const rosterNames = [];
  const seen = new Set();
  for (const a of (authors || [])) {
    const n = cleanStr(a && a.name, 30);
    if (n && !seen.has(n)) { seen.add(n); rosterNames.push(n); }
  }
  const rank = { admin: 3, lead: 2, member: 1 };
  const pickRole = (list) => {
    let role = null;
    for (const s of list) if (!role || (rank[s.role] || 0) > (rank[role] || 0)) role = s.role;
    return role;
  };
  const byName = new Map();
  let unnamedCount = 0;
  for (const s of (subs || [])) {
    const n = cleanStr(s && s.memberName, 30);
    if (!n) { unnamedCount++; continue; }
    if (!byName.has(n)) byName.set(n, []);
    byName.get(n).push(s);
  }
  const roster = rosterNames.map((name) => {
    const list = byName.get(name) || [];
    return { name, active: list.length > 0, role: list.length ? pickRole(list) : null, count: list.length };
  });
  const custom = [];
  for (const [name, list] of byName.entries()) {
    if (seen.has(name)) continue;
    custom.push({ name, role: pickRole(list), count: list.length });
  }
  custom.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  // 2026-12-29.10: 이름이 확인된 기기 수 / 전체 활성 기기 수 — '이름 미등록 기기'와 헷갈리지 않게 함께 돌려준다
  let namedCount = 0;
  for (const r of roster) if (r.active) namedCount += Number(r.count) || 0;
  for (const c of custom) namedCount += Number(c.count) || 0;
  return {
    roster, total: roster.length,
    activeCount: roster.filter((r) => r.active).length,
    unnamedCount, custom,
    namedCount, deviceCount: namedCount + unnamedCount,
  };
}
async function sendPushToSubs(env, subs, payloadObj) {
  const results = [];
  for (const sub of (subs || [])) {
    const res = await sendWebPush(env, sub, payloadObj);
    results.push({ endpoint: sub.endpoint, role: sub.role, ok: res.ok, status: res.status, error: res.error || "" });
    if (res.status === 404 || res.status === 410) {
      try { await removePushSubByEndpoint(env, sub.endpoint); } catch (e) {}
    }
  }
  return results;
}
async function sendPushToRole(env, roles, payloadObj) {
  const rolesArr = Array.isArray(roles) ? roles : [roles];
  const subs = (await readPushSubs(env)).filter((s) => rolesArr.includes(s.role));
  return sendPushToSubs(env, subs, payloadObj);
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


// ---------- 예약/반복 메시지 · 팀원 전체 알림 (D1 scheduled_pushes · push_history) ----------
// 발송 대상은 role === "member" 또는 role === "lead"(라인장) — 관리자(admin) 구독은 즉시 발송·예약 발송 모두에서 제외된다. (2026-12-29.12 라인장 포함)
// 스키마는 첫 접근 때 CREATE TABLE IF NOT EXISTS 로 자동 생성한다(수동 SQL 불필요).
const PUSH_SCHED_D1_SCHEMA = [
  // 2026-12-31.1: only_admin(관리자 전용 '나에게 보내기') — 1 이면 관리자(role=admin) 기기로만 발송 · 기존 예약 행은 0(전체)
  "CREATE TABLE IF NOT EXISTS scheduled_pushes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, repeat_type TEXT NOT NULL DEFAULT 'once', interval_days INTEGER NOT NULL DEFAULT 3, start_date TEXT NOT NULL, start_time TEXT NOT NULL, end_date TEXT NOT NULL DEFAULT '', enabled INTEGER NOT NULL DEFAULT 1, next_run_at INTEGER NOT NULL DEFAULT 0, last_sent_at TEXT NOT NULL DEFAULT '', last_sent_key TEXT NOT NULL DEFAULT '', only_admin INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_sched_push_due ON scheduled_pushes(enabled, next_run_at)",
  // 2026-12-31.17: only_admin(1 = 관리자 전용으로 나간 기록) — 공개 공지(/api/notices → alerts)에서 절대 보이지 않게 거른다
  "CREATE TABLE IF NOT EXISTS push_history (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL DEFAULT 'immediate', schedule_id INTEGER, title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, excluded_admin INTEGER NOT NULL DEFAULT 0, member_count INTEGER NOT NULL DEFAULT 0, only_admin INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_push_history_created ON push_history(created_at DESC, id DESC)",
  // 자동 알림 하루 1회 중복 방지 상태 (lb_notify_state:날짜 · briefing_1830:날짜 · edu_0800:날짜 · edu_exam_briefed:회차)
  "CREATE TABLE IF NOT EXISTS notify_state (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL)",
];
const REPEAT_TYPES = ["once", "daily", "weekly", "biweekly", "monthly", "interval_days"];
let schedSchemaReady = false;
let schedSchemaPromise = null;
async function ensureSchedSchema(env) {
  if (!dbReady(env)) return false;
  if (schedSchemaReady) return true;
  if (!schedSchemaPromise) {
    schedSchemaPromise = (async () => {
      for (const sql of PUSH_SCHED_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-31.1: 기존 scheduled_pushes 테이블에도 only_admin 컬럼 안전 추가 (이미 있으면 오류 무시 · 기존 행은 기본값 0 = 전체 발송)
      try { await env.DB.prepare("ALTER TABLE scheduled_pushes ADD COLUMN only_admin INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      // 2026-12-31.17: 기존 push_history 테이블에도 only_admin 컬럼 안전 추가 + 레거시 '나에게 보내기' 예약 발송 기록 2건(예약 8·9 — 이미 삭제된 관리자 전용 예약)을 숨김 표시(공개 공지 alerts 에서 제외)
      try { await env.DB.prepare("ALTER TABLE push_history ADD COLUMN only_admin INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      try { await env.DB.prepare("UPDATE push_history SET only_admin = 1 WHERE kind = 'scheduled' AND only_admin = 0 AND schedule_id IN (8, 9)").run(); } catch (e) {}
      schedSchemaReady = true;
      return true;
    })().catch(() => { schedSchemaPromise = null; return false; });
  }
  return schedSchemaPromise;
}
/* ---------- 2026-12-30.17: 💬 팀 채팅방 (D1 team_chat_messages · 전 팀원 읽기/보내기 · 답장 인용) ---------- */
// 알림 탭이 전 팀원에게 열리고, 팀원 누구나 카톡식 채팅방에서 메시지를 보낸다.
// 저장: D1 team_chat_messages(첫 접근 때 자동 생성) · 푸시: 보낸 사람 기기(endpoint)만 빼고 전 활성 구독(관리자·라인장·팀원).
// 예약 메시지(scheduled_pushes)는 종전처럼 관리자 PIN 전용이다.
const CHAT_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS team_chat_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', client_id TEXT NOT NULL DEFAULT '', sender_id TEXT NOT NULL DEFAULT '', reply_to_id INTEGER, reply_to_author TEXT NOT NULL DEFAULT '', reply_to_text TEXT NOT NULL DEFAULT '', photos_json TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL DEFAULT '')",
  "CREATE INDEX IF NOT EXISTS idx_team_chat_created ON team_chat_messages(created_at DESC, id DESC)",
  "CREATE INDEX IF NOT EXISTS idx_team_chat_client ON team_chat_messages(client_id)",
];
let chatSchemaReady = false;
let chatSchemaPromise = null;
async function ensureChatSchema(env) {
  if (!dbReady(env)) return false;
  if (chatSchemaReady) return true;
  if (!chatSchemaPromise) {
    chatSchemaPromise = (async () => {
      for (const sql of CHAT_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-30.19: 기존 team_chat_messages 테이블에 photos_json 컬럼 추가 (이미 있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE team_chat_messages ADD COLUMN photos_json TEXT NOT NULL DEFAULT '[]'").run(); } catch (e) {}
      chatSchemaReady = true;
      return true;
    })().catch((e) => { chatSchemaPromise = null; throw e; });
  }
  return chatSchemaPromise;
}
const CHAT_BODY_MAX = 1000;
const CHAT_KEEP_MAX = 5000;
const CHAT_REPLY_SNIPPET = 120;
function chatPhotoUrl(key) { return "/api/chat/photo/" + key; }
function chatRowToJson(r) {
  if (!r) return null;
  return {
    id: Number(r.id), author: String(r.author || ""), body: String(r.body || ""),
    client_id: String(r.client_id || ""), sender_id: String(r.sender_id || ""),
    reply_to_id: (r.reply_to_id === null || r.reply_to_id === undefined) ? null : Number(r.reply_to_id),
    reply_to_author: String(r.reply_to_author || ""), reply_to_text: String(r.reply_to_text || ""),
    photos: parsePhotoKeys(r.photos_json).map((k) => ({ key: k, url: chatPhotoUrl(k) })),
    created_at: String(r.created_at || ""),
  };
}
async function readChatMessages(env, opts) {
  opts = opts || {};
  const limit = Math.max(1, Math.min(200, Math.round(Number(opts.limit) || 60)));
  if (opts.after_id) {
    const res = await env.DB.prepare("SELECT * FROM team_chat_messages WHERE id > ? ORDER BY id ASC LIMIT ?").bind(opts.after_id, limit).all();
    return ((res && res.results) || []).map(chatRowToJson);
  }
  if (opts.before_id) {
    const res = await env.DB.prepare("SELECT * FROM team_chat_messages WHERE id < ? ORDER BY id DESC LIMIT ?").bind(opts.before_id, limit).all();
    return ((res && res.results) || []).reverse().map(chatRowToJson);
  }
  const res = await env.DB.prepare("SELECT * FROM team_chat_messages ORDER BY id DESC LIMIT ?").bind(limit).all();
  return ((res && res.results) || []).reverse().map(chatRowToJson);
}
// 팀 채팅 알림: 보낸 사람 기기(endpoint · deviceKey)는 빼고 모든 활성 구독(관리자·라인장·팀원)에게 병렬 발송.
// payload.type = "team_chat" · url = "/?tab=chat" → sw.js 가 알림 클릭 때 채팅방으로 바로 연다.
async function sendChatPush(env, msg, opts) {
  opts = opts || {};
  const all = await readPushSubs(env);
  const excludeEp = String(opts.excludeEndpoint || "").trim();
  const excludeHash = String(opts.excludeDeviceKeyHash || "");
  const targets = all.filter((s) => {
    if (!s || !s.endpoint) return false;
    if (excludeEp && s.endpoint === excludeEp) return false;
    if (excludeHash && s.deviceKeyHash && s.deviceKeyHash === excludeHash) return false;
    return true;
  });
  if (!targets.length) return { targetCount: 0, sent: 0, failed: 0 };
  const author = String(msg.author || "").slice(0, 30);
  let text = String(msg.body || "").replace(/\s+/g, " ").trim();
  // 2026-12-30.19: 사진 메시지 푸시 본문 — "📷 사진" 또는 "📷 사진 · 내용"
  if (Array.isArray(msg.photos) && msg.photos.length) text = text ? ("📷 사진 · " + text) : "📷 사진";
  const replyPrefix = msg.reply_to_id ? ("↩ " + truncateText(msg.reply_to_text || "", 40) + " · ") : "";
  const payload = {
    title: "💬 " + author,
    body: (replyPrefix + text).slice(0, 500),
    url: "/?tab=chat",
    tag: "team4-chat-" + msg.id,
    icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
    type: "team_chat",
    chatId: Number(msg.id),
    ts: Date.now(),
  };
  const results = await sendPushToSubsParallel(env, targets, payload, { ttl: 86400, urgency: "high" });
  const sent = results.filter((r) => r.ok).length;
  return { targetCount: targets.length, sent, failed: results.length - sent };
}
/* ---------- 2026-12-31.17: 📝 '나에게' 분할 방 (D1 self_chat_messages · 관리자 전용 · 나만 보임) ---------- */
// 팀 채팅(team_chat_messages)과 완전히 분리된 표 — /api/chat · /api/notices · 엑셀(팀_채팅기록) 어디에도 섞이지 않는다.
// 모든 /api/self-chat* 요청은 isAdminPin(관리자 PIN 해시) 필수 → 라인장·일반 팀원은 401. 푸시도 role === "admin" 기기로만(onlyAdmin: true).
// 사진은 R2 selfchat/... 에 저장하고 GET /api/self-chat/photo/<key> 도 관리자 PIN 이 있어야 내려준다(공개 /api/chat/photo/ 경로로는 절대 서빙하지 않음).
// 2026-12-31.19: acked_at 추가 — 알림 받기(notifyPush) 메모는 acked_at=0 으로 저장(미확인 배지 +1), '확인' 버튼(POST /api/self-chat/ack)을 눌러야만 acked_at=now 로 정리된다.
//   · 조용한 메모(notifyPush:false)는 저장 시 acked_at=now → 배지를 올리지 않는다.
//   · 보낸 기기를 포함한 모든 role==='admin' 기기로 푸시한다(2026-12-31.19 부터 보낸 기기 제외 없음).
const SELF_CHAT_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS self_chat_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL DEFAULT '', photos_json TEXT NOT NULL DEFAULT '[]', reply_to_id INTEGER, reply_to_text TEXT NOT NULL DEFAULT '', notify_push INTEGER NOT NULL DEFAULT 0, acked_at INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_self_chat_created ON self_chat_messages(created_at DESC, id DESC)",
];
let selfChatSchemaReady = false;
let selfChatSchemaPromise = null;
async function ensureSelfChatSchema(env) {
  if (!dbReady(env)) return false;
  if (selfChatSchemaReady) return true;
  if (!selfChatSchemaPromise) {
    selfChatSchemaPromise = (async () => {
      for (const sql of SELF_CHAT_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-31.19: 기존 표(.17/.18 생성분)에는 acked_at 컬럼이 없다 → 멱등 ALTER 로 추가(이미 있으면 중복 컬럼 오류를 무시)
      try { await env.DB.prepare("ALTER TABLE self_chat_messages ADD COLUMN acked_at INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      selfChatSchemaReady = true;
      return true;
    })().catch((e) => { selfChatSchemaPromise = null; throw e; });
  }
  return selfChatSchemaPromise;
}
// 2026-12-31.19: '나에게' 미확인 메모 수 — 알림 받기(notify_push=1) 이면서 아직 확인(acked_at)하지 않은 행만 센다.
async function countSelfUnacked(env) {
  if (!dbReady(env)) return 0;
  try {
    if (!(await ensureSelfChatSchema(env))) return 0;
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM self_chat_messages WHERE acked_at = 0 AND notify_push = 1").first();
    return Number((row && row.n) || 0);
  } catch (e) { return 0; }
}
const SELF_CHAT_BODY_MAX = 1000;
const SELF_CHAT_KEEP_MAX = 2000;
const SELF_CHAT_REPLY_SNIPPET = 120;
function selfChatPhotoUrl(key) { return "/api/self-chat/photo/" + key; }
function selfChatRowToJson(r) {
  if (!r) return null;
  return {
    id: Number(r.id), body: String(r.body || ""),
    photos: parsePhotoKeys(r.photos_json).map((k) => ({ key: k, url: selfChatPhotoUrl(k) })),
    reply_to_id: (r.reply_to_id === null || r.reply_to_id === undefined) ? null : Number(r.reply_to_id),
    reply_to_text: String(r.reply_to_text || ""),
    notify_push: Number(r.notify_push) ? 1 : 0,
    acked_at: Number(r.acked_at) || 0,
    created_at: String(r.created_at || ""),
  };
}
async function readSelfChatMessages(env, opts) {
  opts = opts || {};
  const limit = Math.max(1, Math.min(200, Math.round(Number(opts.limit) || 60)));
  if (opts.after_id) {
    const res = await env.DB.prepare("SELECT * FROM self_chat_messages WHERE id > ? ORDER BY id ASC LIMIT ?").bind(opts.after_id, limit).all();
    return ((res && res.results) || []).map(selfChatRowToJson);
  }
  if (opts.before_id) {
    const res = await env.DB.prepare("SELECT * FROM self_chat_messages WHERE id < ? ORDER BY id DESC LIMIT ?").bind(opts.before_id, limit).all();
    return ((res && res.results) || []).reverse().map(selfChatRowToJson);
  }
  const res = await env.DB.prepare("SELECT * FROM self_chat_messages ORDER BY id DESC LIMIT ?").bind(limit).all();
  return ((res && res.results) || []).reverse().map(selfChatRowToJson);
}
async function storeSelfChatPhotosR2(env, photos) {
  const ymd = kstDateStr().split("-");
  const keys = [];
  try {
    for (const img of photos) {
      const uid = (typeof crypto.randomUUID === "function") ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
      const key = "selfchat/" + ymd[0] + "/" + ymd[1] + "/" + uid + "." + img.ext;
      await env.DEFECTS_R2.put(key, img.bytes, { httpMetadata: { contentType: img.contentType, cacheControl: "private, no-store" } });
      keys.push(key);
    }
  } catch (e) {
    try { if (keys.length) await env.DEFECTS_R2.delete(keys); } catch (e2) {}
    throw e;
  }
  return keys;
}
/* ---------- 달력(일정) · 라인장 PIN · 앱 설정 (D1 team_calendar_events · app_settings) ---------- */
// 2026-12-29: 달력 일정은 팀원 모두 등록/수정/삭제할 수 있고, 라인장 PIN 은 엑셀 내보내기만 허용한다.
// 2026-12-29.3: 작성자별 자동 색상 팔레트(12색) — 명단 10명은 순서대로 서로 다른 색, 직접 입력한 이름은 이름 해시로 고정 색.
// 기존 색상 키(green·blue·orange·red·gray)도 팔레트에 포함되어 이전 일정과 호환된다.
const CAL_PALETTE = ["green", "blue", "orange", "red", "purple", "teal", "pink", "indigo", "amber", "brown", "cyan", "gray"];
const CAL_COLOR_KEYS = CAL_PALETTE;
const CAL_CONTENT_OPTS = ["오전반차", "오후반차", "연차", "조퇴", "휴가", "출장", "기타"];   // 2026-12-31.3: 반차 → 오전반차·오후반차 분할 (그 외 내용은 '입력'으로 직접 입력 · 기존 '반차' 일정은 그대로 표시)
const LEAD_PIN_KEY = "auth:lead_pin_hash";        // KV 미러(고정 키 — .list() 금지)
const APP_SETTING_LEAD_PIN = "lead_pin_hash";
const APP_SETTING_LAST_CAL = "last_calendar_notify_date";
const CALENDAR_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS team_calendar_events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_date TEXT NOT NULL, end_date TEXT NOT NULL DEFAULT '', event_time TEXT NOT NULL DEFAULT '', title TEXT NOT NULL, memo TEXT NOT NULL DEFAULT '', color TEXT NOT NULL DEFAULT 'green', author TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_calendar_date ON team_calendar_events(event_date, event_time, id)",
  "CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sync_state (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL)",
];
let calendarSchemaReady = false;
let calendarSchemaPromise = null;
async function ensureCalendarSchema(env) {
  if (!dbReady(env)) return false;
  if (calendarSchemaReady) return true;
  if (!calendarSchemaPromise) {
    calendarSchemaPromise = (async () => {
      for (const sql of CALENDAR_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-29.3: 기존 team_calendar_events(달력 1차 버전)에는 end_date 컬럼이 없다 — 안전하게 ALTER (이미 있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE team_calendar_events ADD COLUMN end_date TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      calendarSchemaReady = true;
      return true;
    })().catch((e) => { calendarSchemaPromise = null; throw e; });
  }
  return calendarSchemaPromise;
}
function calHashStr(s) {
  let h = 2166136261;
  const str = String(s || "");
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// 명단에 있으면 명단 순서 → 팔레트 색(10명 서로 다름), 없으면 이름 해시 → 팔레트 색(항상 같은 색).
function autoCalendarColor(author, rosterNames) {
  const name = String(author || "").trim();
  if (!name) return "";
  const list = Array.isArray(rosterNames) ? rosterNames : [];
  const idx = list.indexOf(name);
  if (idx >= 0) return CAL_PALETTE[idx % CAL_PALETTE.length];
  return CAL_PALETTE[calHashStr(name) % CAL_PALETTE.length];
}
async function calendarRosterNames(env) {
  try {
    const cur = await readDefectAuthors(env);
    const names = [];
    for (const a of ((cur && cur.authors) || [])) {
      const n = String((a && a.name) || "").trim();
      if (n && !names.includes(n)) names.push(n);
    }
    return names;
  } catch (e) { return []; }
}
async function resolveCalendarColor(env, author, rawColor) {
  const name = String(author || "").trim();
  if (!name) return CAL_COLOR_KEYS.includes(rawColor) ? rawColor : "green";
  return autoCalendarColor(name, await calendarRosterNames(env)) || "green";
}
function normalizeCalendarEvent(r) {
  if (!r) return null;
  const event_date = String(r.event_date || "");
  const rawEnd = String(r.end_date || "");
  // 기존 행(end_date 없음/빈 값)은 시작일과 같은 하루 일정으로 본다.
  const end_date = (event_date && validDateStr(rawEnd) && rawEnd >= event_date) ? rawEnd : event_date;
  return {
    id: Number(r.id),
    event_date,
    end_date,
    event_time: String(r.event_time || ""),
    title: String(r.title || ""),
    memo: String(r.memo || ""),
    color: CAL_COLOR_KEYS.includes(r.color) ? r.color : "green",
    author: String(r.author || ""),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}
function validateCalendarBody(body) {
  const b = body || {};
  const event_date = String(b.event_date || "").trim();
  if (!validDateStr(event_date)) return { error: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" };
  const rawEnd = (b.end_date === undefined || b.end_date === null) ? "" : String(b.end_date).trim();
  let end_date = event_date;
  if (rawEnd) {
    if (!validDateStr(rawEnd)) return { error: "종료일 형식이 올바르지 않아요 (YYYY-MM-DD)" };
    if (rawEnd < event_date) return { error: "종료일은 시작일보다 빠를 수 없어요" };
    end_date = rawEnd;
  }
  const title = cleanStr(b.title, 80);
  if (!title) return { error: "내용을 입력해 주세요" };
  const event_time = cleanStr(b.event_time, 5);
  if (event_time && !validTimeStr(event_time)) return { error: "시간 형식이 올바르지 않아요 (HH:MM)" };
  const memo = cleanStr(b.memo, 1000);
  const rawColor = cleanStr(b.color, 20);
  if (rawColor && !CAL_COLOR_KEYS.includes(rawColor)) return { error: "색상 값이 올바르지 않아요" };
  const color = rawColor || "green";
  const author = cleanStr(b.author, 20);
  return { value: { event_date, end_date, event_time, title, memo, color, author } };
}
async function listCalendarEvents(env, f) {
  f = f || {};
  const where = [];
  const params = [];
  if (f.month) {
    const mp = /^(\d{4})-(\d{2})$/.exec(f.month);
    const dim = mp ? new Date(Date.UTC(Number(mp[1]), Number(mp[2]), 0)).getUTCDate() : 31;
    const monthStart = f.month + "-01";
    const monthEnd = f.month + "-" + String(dim).padStart(2, "0");
    // 기간 일정 포함: 이 달과 하루라도 겹치면 반환 (시작일 <= 월말 AND (종료일|시작일) >= 월초)
    where.push("event_date <= ? AND COALESCE(NULLIF(end_date, ''), event_date) >= ?");
    params.push(monthEnd, monthStart);
  }
  if (f.date) {
    where.push("event_date <= ? AND COALESCE(NULLIF(end_date, ''), event_date) >= ?");
    params.push(f.date, f.date);
  }
  if (f.q) {
    const like = "%" + escapeLike(f.q) + "%";
    where.push("(title LIKE ? ESCAPE '\\' OR memo LIKE ? ESCAPE '\\' OR author LIKE ? ESCAPE '\\')");
    params.push(like, like, like);
  }
  let sql = "SELECT * FROM team_calendar_events";
  if (where.length) sql += " WHERE " + where.join(" AND ");
  if (f.q || f.date) sql += " ORDER BY event_date DESC, CASE WHEN event_time = '' THEN 1 ELSE 0 END ASC, event_time ASC, id DESC";
  else sql += " ORDER BY event_date ASC, CASE WHEN event_time = '' THEN 1 ELSE 0 END ASC, event_time ASC, id ASC";
  sql += " LIMIT " + (f.q ? 200 : 1000);
  const res = await env.DB.prepare(sql).bind(...params).all();
  return ((res && res.results) || []).map(normalizeCalendarEvent).filter(Boolean);
}
async function getCalendarEventById(env, id) {
  const row = await env.DB.prepare("SELECT * FROM team_calendar_events WHERE id = ?").bind(id).first();
  return row ? normalizeCalendarEvent(row) : null;
}
async function handleCalendarApi(request, env, ctx, url, p) {
  const method = request.method;
  if (!dbReady(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["D1"], message: "달력 저장소(D1)가 아직 연결되지 않았습니다" }, 503);
  await ensureCalendarSchema(env);
  if (p === "/api/calendar" && method === "GET") {
    const sp = url.searchParams;
    const month = cleanStr(sp.get("month") || "", 7);
    const date = cleanStr(sp.get("date") || "", 10);
    const q = cleanStr(sp.get("q") || "", 100);
    if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return jsonResp({ ok: false, message: "월 형식이 올바르지 않아요 (YYYY-MM)" }, 400);
    if (date && !validDateStr(date)) return jsonResp({ ok: false, message: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    const events = await listCalendarEvents(env, { month, date, q });
    return jsonResp({ ok: true, count: events.length, events });
  }
  if (p === "/api/calendar" && method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const v = validateCalendarBody(body);
    if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
    const now = nowIso();
    const s = v.value;
    // 색상은 작성자 기준 자동 부여 (명단 순서 → 팔레트, 직접 입력 이름은 해시 → 팔레트)
    s.color = await resolveCalendarColor(env, s.author, s.color);
    const ins = await env.DB.prepare("INSERT INTO team_calendar_events (event_date, end_date, event_time, title, memo, color, author, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)")
      .bind(s.event_date, s.end_date, s.event_time, s.title, s.memo, s.color, s.author, now, now).run();
    const id = Number(ins && ins.meta && ins.meta.last_row_id) || 0;
    const ev = id ? await getCalendarEventById(env, id) : null;
    if (!ev) return jsonResp({ ok: false, message: "일정 저장 후 조회에 실패했어요" }, 500);
    await bumpSyncRev(env, []);
    return jsonResp({ ok: true, event: ev, id: ev.id }, 201);
  }
  const mDetail = /^\/api\/calendar\/(\d+)$/.exec(p);
  if (mDetail) {
    const id = Number(mDetail[1]);
    if (method === "GET") {
      const ev = await getCalendarEventById(env, id);
      if (!ev) return jsonResp({ ok: false, message: "일정을 찾을 수 없습니다" }, 404);
      return jsonResp({ ok: true, event: ev });
    }
    if (method === "PUT") {
      let body;
      try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
      const cur = await getCalendarEventById(env, id);
      if (!cur) return jsonResp({ ok: false, message: "일정을 찾을 수 없습니다" }, 404);
      const v = validateCalendarBody(body);
      if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
      const s = v.value;
      s.color = await resolveCalendarColor(env, s.author, s.color);
      const now = nowIso();
      await env.DB.prepare("UPDATE team_calendar_events SET event_date = ?, end_date = ?, event_time = ?, title = ?, memo = ?, color = ?, author = ?, updated_at = ? WHERE id = ?")
        .bind(s.event_date, s.end_date, s.event_time, s.title, s.memo, s.color, s.author, now, id).run();
      const ev = await getCalendarEventById(env, id);
      await bumpSyncRev(env, []);
      return jsonResp({ ok: true, event: ev });
    }
    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM team_calendar_events WHERE id = ?").bind(id).run();
      await bumpSyncRev(env, []);
      return jsonResp({ ok: true, deleted: true, id });
    }
    return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
  }
  return jsonResp({ ok: false, message: "Not Found" }, 404);
}
/* ---------- 실시간 동기화용 리비전 (D1 sync_state · 데이터/달력이 바뀔 때마다 +1) ---------- */
// 무전해·은도금·로딩바·설정·달력 변경 시 bumpSyncRev()가 호출되고, 클라이언트는 15초마다 GET /api/sync-rev 로 값만 확인한다.
// 2027-01-01.8: 두 번째 인자 domains(배열) — 그 데이터에 의존하는 관리자 캐시의 '도메인 리비전'도 함께 올린다.
//   · domains 배열을 주면: 전역 rev + 해당 도메인 리비전만 올림 (관계없는 캐시는 유지 → D1 재계산 최소화)
//   · domains 생략/undefined: 전역 rev + rev_all(안전망 — 모든 관리자 캐시 무효화). 쓰기 지점 분류를 놓쳐도 오래된 값이 반환되지 않는다.
//   · domains = [] (달력·설정 등 관리자 캐시와 무관): 전역 rev 만 올림
async function bumpSyncRev(env, domains) {
  if (!dbReady(env)) return 0;
  try {
    await ensureCalendarSchema(env);
    const ts = nowIso();
    await env.DB.prepare("INSERT INTO sync_state (key, value, updated_at) VALUES ('rev', '1', ?) ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(sync_state.value AS INTEGER) + 1 AS TEXT), updated_at = excluded.updated_at")
      .bind(ts).run();
    const dkeys = Array.isArray(domains) ? Array.from(new Set(domains.map((d) => T4_REV[d]).filter(Boolean))) : [T4_REV.all];
    for (const k of dkeys) {
      await env.DB.prepare("INSERT INTO sync_state (key, value, updated_at) VALUES (?, '1', ?) ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(sync_state.value AS INTEGER) + 1 AS TEXT), updated_at = excluded.updated_at")
        .bind(k, ts).run();
    }
    const row = await env.DB.prepare("SELECT value, updated_at FROM sync_state WHERE key = 'rev'").first();
    return { rev: Number(row && row.value) || 0, updatedAt: String((row && row.updated_at) || "") };
  } catch (e) { return { rev: 0, updatedAt: "" }; }
}
/* 2027-01-02.16: 한 번의 키 조회로 rev + PC 동기화 시각(lastPcSyncAt·lastMesAt·lastChemAt·lastGwAt·lastDocsAt)을 함께 읽는다 — 05:00 백업이 PC 업로드 여부를 1회 조회로 판별 */
const T4_SYNC_META_KEYS = ["rev", "last_pc_sync_at", "last_mes_at", "last_chem_at", "last_gw_at", "last_docs_at", "last_monthly_at", "last_layout_at"];
async function getSyncRev(env) {
  const out = { rev: 0, updatedAt: "", lastPcSyncAt: 0, lastMesAt: 0, lastChemAt: 0, lastGwAt: 0, lastDocsAt: 0, lastMonthlyAt: 0, lastLayoutAt: 0 };
  if (!dbReady(env)) return out;
  try {
    await ensureCalendarSchema(env);
    const r = await env.DB.prepare("SELECT key, value, updated_at FROM sync_state WHERE key IN (" + T4_SYNC_META_KEYS.map(() => "?").join(",") + ")").bind(...T4_SYNC_META_KEYS).all();
    const byKey = {};
    for (const x of ((r && r.results) || [])) byKey[String(x.key)] = x;
    const revRow = byKey["rev"];
    out.rev = Number(revRow && revRow.value) || 0;
    out.updatedAt = String((revRow && revRow.updated_at) || "");
    const n = (k) => Number(byKey[k] && byKey[k].value) || 0;
    out.lastPcSyncAt = n("last_pc_sync_at"); out.lastMesAt = n("last_mes_at"); out.lastChemAt = n("last_chem_at"); out.lastGwAt = n("last_gw_at");
    out.lastDocsAt = n("last_docs_at"); out.lastMonthlyAt = n("last_monthly_at"); out.lastLayoutAt = n("last_layout_at");
    return out;
  } catch (e) { return out; }
}
/* 2027-01-02.16: PC(CMTS) 가 올린 시각을 sync_state 에 기록 — /api/sync-rev 가 즉시 내려준다 */
async function touchPcSync(env, kinds) {
  if (!dbReady(env)) return;
  try {
    await ensureCalendarSchema(env);
    const ms = Date.now();
    const map = { gw: "last_gw_at", mes: "last_mes_at", chem: "last_chem_at", docs: "last_docs_at", monthly: "last_monthly_at", layout: "last_layout_at" };
    const keys = ["last_pc_sync_at"];
    for (const k of (kinds || [])) { const key = map[k]; if (key && !keys.includes(key)) keys.push(key); }
    for (const key of keys) {
      await env.DB.prepare("INSERT INTO sync_state (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(key, String(ms), nowIso()).run();
    }
  } catch (e) {}
}
/* ============================================================
   2027-01-01.8: D1 읽기 최적화 — 도메인 리비전 + 2단 캐시(Isolate 메모리 + KV) + 공유 MES 롤업
   · Cloudflare 무료 한도 보호: D1 rows read 5,000,000/일 · KV read 100,000/일 · KV write 1,000/일
   · 캐시 유효성은 D1 sync_state 의 '도메인 리비전'으로만 판단한다(오래된 캐시 반환 금지):
     · rev_mes   mes_sales_rows · mes_sync_meta(mes/import · mes/pull)
     · rev_work  gw_work_hours · team_attendance · attendance_special_weeks
     · rev_labor mes_labor_hours
     · rev_lb    로딩바 KV(silver·electroless) · loading_bar_confirms
     · rev_plate silver_plate_logs
     · rev_chem  chem_*(해석 캐시 사용 시)
     · rev_all   도메인 미지정 쓰기(안전망) — 모든 관리자 캐시 무효화
   · 조회 순서: Isolate 메모리(짧은 TTL·리비전 일치) → KV(리비전 일치) → 계산(캐시 미스)
     · 같은 리비전에서 반복 요청하면 KV put 0회 — 리비전이 바뀐 뒤 첫 요청(또는 첫 계산)에서만 KV put 1회
     · 응답 본문은 문자열 그대로 저장해 캐시 미스/히트 결과가 바이트 단위로 같다
   ============================================================ */
const T4_CACHE_VERSION = 1;
const T4_CACHE_PREFIX = "t4cache:v1:";
const T4_MEM_TTL_MS = 5 * 60 * 1000;
const T4_MEM_MAX_ENTRIES = 64;
const T4_KV_FAMILY_MAX = 8;
const T4_KV_FAMILY_MAX_CHARS = 3000000;
const T4_KV_SINGLE_MAX_CHARS = 4000000;
const T4_REV = { mes: "rev_mes", work: "rev_work", labor: "rev_labor", lb: "rev_lb", plate: "rev_plate", chem: "rev_chem", cmts: "rev_cmts", all: "rev_all" };
const T4_JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const t4MemOwners = new WeakMap();
function t4MemStore(env) {
  const owner = (env && (env.CMTS_DATA || env.DB)) || null;
  if (!owner || (typeof owner !== "object" && typeof owner !== "function")) return null;
  let m = t4MemOwners.get(owner);
  if (!m) { m = new Map(); t4MemOwners.set(owner, m); }
  return m;
}
function t4MemGet(env, key, sig, now) {
  const m = t4MemStore(env); if (!m) return null;
  const e = m.get(key);
  if (!e || e.sig !== sig || !(e.exp > now)) return null;
  return e;
}
function t4MemSet(env, key, ent) {
  const m = t4MemStore(env); if (!m) return null;
  m.set(key, ent);
  if (m.size > T4_MEM_MAX_ENTRIES) { const first = m.keys().next().value; if (first !== undefined) m.delete(first); }
  return ent;
}
/* 테스트·복구용: 이 환경의 isolate 메모리 캐시만 비운다(KV 는 그대로) */
function t4CacheClearMem(env) { try { const m = t4MemStore(env); if (m) m.clear(); } catch (e) {} }
function t4KvOf(env) {
  if (!env || !env.CMTS_DATA) return null;
  const kv = env.CMTS_DATA;
  if (typeof kv.get !== "function" || typeof kv.put !== "function") return null;
  return kv;
}
/* 도메인 리비전 서명 — sync_state 점 조회(소량)만 한다. 날짜 의존 응답은 noDay=false 로 KST 날짜까지 서명에 넣는다(날짜가 바뀌면 자동 무효화) */
/* 2027-01-02.14: 리비전 값까지 한 번에 돌려주는 t4RevVals 로 분리 — sync/sales 응답의 revMes 와 캐시 서명을 같은 조회로 만든다 */
async function t4RevVals(env, domains) {
  const keys = [];
  for (const d of (domains || [])) { const k = T4_REV[d]; if (k && !keys.includes(k)) keys.push(k); }
  if (!keys.includes(T4_REV.all)) keys.push(T4_REV.all);
  const vals = {};
  try {
    if (dbReady(env) && typeof env.DB.prepare === "function") {
      await ensureCalendarSchema(env);
      const r = await env.DB.prepare("SELECT key, value FROM sync_state WHERE key IN (" + keys.map(() => "?").join(",") + ")").bind(...keys).all();
      for (const row of ((r && r.results) || [])) vals[String(row.key)] = String(row.value === null || row.value === undefined ? "0" : row.value);
    }
  } catch (e) {}
  return { keys, vals };
}
function t4RevSigOf(keys, vals, noDay) {
  return (noDay ? "" : ("d" + kstDateStr() + "|")) + keys.map((k) => k + "=" + ((vals || {})[k] || "0")).join("|");
}
async function t4RevSig(env, domains, noDay) {
  const rv = await t4RevVals(env, domains);
  return t4RevSigOf(rv.keys, rv.vals, noDay);
}
/* 응답 문자열 캐시(패밀리 1 KV 키 안에 변형별 {sig, at, body} 를 둔다 — KV 키 폭증 금지) */
async function t4CachedBody(env, family, variant, domains, compute) {
  const sig = await t4RevSig(env, domains, false);
  const now = Date.now();
  const memKey = family + "\u0001" + variant;
  const mh = t4MemGet(env, memKey, sig, now);
  if (mh) return mh.body;
  const kv = t4KvOf(env);
  const kvKey = T4_CACHE_PREFIX + family;
  let entries = {};
  if (kv) {
    try { const raw = await kv.get(kvKey); if (raw) { const d = JSON.parse(raw); if (d && d.entries && typeof d.entries === "object") entries = d.entries; } } catch (e) { entries = {}; }
  }
  const ent = entries[variant];
  if (ent && ent.sig === sig && typeof ent.body === "string") {
    t4MemSet(env, memKey, { sig, exp: now + T4_MEM_TTL_MS, body: ent.body });
    return ent.body;
  }
  const body = await compute();
  t4MemSet(env, memKey, { sig, exp: now + T4_MEM_TTL_MS, body });
  if (kv && typeof body === "string" && body.length <= T4_KV_SINGLE_MAX_CHARS) {
    const next = Object.assign({}, entries);
    next[variant] = { sig, at: now, body };
    let keys = Object.keys(next);
    keys.sort((a, b) => (Number(next[a].at) || 0) - (Number(next[b].at) || 0));
    while (keys.length > T4_KV_FAMILY_MAX) delete next[keys.shift()];
    let total = 0; for (const k of keys) total += (next[k].body || "").length;
    while (keys.length > 1 && total > T4_KV_FAMILY_MAX_CHARS) { const k = keys.shift(); total -= (next[k].body || "").length; delete next[k]; }
    try { await kv.put(kvKey, JSON.stringify({ v: T4_CACHE_VERSION, entries: next })); } catch (e) {}
  }
  return body;
}
/* 객체 캐시(공유 MES 롤업 등) — KV 에는 JSON 문자열, 메모리에는 파싱된 객체 */
async function t4CachedObj(env, name, domains, noDay, compute) {
  const sig = await t4RevSig(env, domains, noDay);
  const now = Date.now();
  const memKey = "\u0002" + name;
  const mh = t4MemGet(env, memKey, sig, now);
  if (mh && mh.obj) return mh.obj;
  const kv = t4KvOf(env);
  const kvKey = T4_CACHE_PREFIX + name;
  if (kv) {
    try {
      const raw = await kv.get(kvKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.sig === sig && typeof d.body === "string") {
          const obj = JSON.parse(d.body);
          t4MemSet(env, memKey, { sig, exp: now + T4_MEM_TTL_MS, obj });
          return obj;
        }
      }
    } catch (e) {}
  }
  const obj = await compute();
  t4MemSet(env, memKey, { sig, exp: now + T4_MEM_TTL_MS, obj });
  if (kv) {
    try {
      const body = JSON.stringify(obj);
      if (body.length <= T4_KV_SINGLE_MAX_CHARS) await kv.put(kvKey, JSON.stringify({ v: T4_CACHE_VERSION, sig, at: now, body }));
    } catch (e) {}
  }
  return obj;
}
/* ---------- 2026-12-30.5: 페이지별 '이름 입력 중' 실시간 표시 (D1 editing_presence) ---------- */
// 같은 탭(무전해·은도금·로딩바·약품·불량·달력·근퇴)에서 다른 사용자가 입력 중이면 그 페이지를 잠그고 "OO 입력 중" 인스턴트 알림을 띄운다.
// 2026-12-30.12: 페이지(tab)당 1인 편집 잠금 — 다른 기기의 활성 행이 있으면 POST active:true 를 거부(locked:true, 덮어쓰지 않음).
// 입력하는 동안 3.5초마다 updated_at 만 갱신(heartbeat)하고, blur·저장·탭 이동·페이지 종료 시 active:false 로 그 행을 지운다.
// 12초가 지난 행은 만료로 보고 조회에서 빼며(앱이 비정상 종료된 잔여 행), 실제 삭제는 드물게(2%) 한 번씩만 청소한다 — D1 쓰기 한도 보호.
const PRESENCE_TABS = ["electroless", "silver", "loading", "chem", "defects", "calendar", "attendance"];
const PRESENCE_TTL_MS = 12000;
const PRESENCE_SWEEP_MS = 10 * 60 * 1000;
const PRESENCE_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS editing_presence (tab TEXT NOT NULL, device_id TEXT NOT NULL, name TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY(tab, device_id))",
  "CREATE INDEX IF NOT EXISTS idx_presence_updated ON editing_presence(updated_at)",
];
let presenceSchemaReady = false;
let presenceSchemaPromise = null;
async function ensurePresenceSchema(env) {
  if (!dbReady(env)) return false;
  if (presenceSchemaReady) return true;
  if (!presenceSchemaPromise) {
    presenceSchemaPromise = (async () => {
      for (const sql of PRESENCE_D1_SCHEMA) await env.DB.prepare(sql).run();
      presenceSchemaReady = true;
      return true;
    })().catch(() => { presenceSchemaPromise = null; return false; });
  }
  return presenceSchemaPromise;
}
function normPresenceTab(v) {
  const t = String(v === null || v === undefined ? "" : v).trim().toLowerCase();
  return PRESENCE_TABS.includes(t) ? t : "";
}
function normPresenceDevice(v) {
  const d = String(v === null || v === undefined ? "" : v).trim();
  return /^[A-Za-z0-9_-]{4,64}$/.test(d) ? d : "";
}
function presenceNameOf(v) {
  const n = cleanStr(v, 20);
  return n || "누군가";
}
async function presenceActiveRows(env, now) {
  if (!dbReady(env)) return [];
  try {
    if (!(await ensurePresenceSchema(env))) return [];
    const r = await env.DB.prepare("SELECT tab, device_id, name, updated_at FROM editing_presence WHERE updated_at > ? ORDER BY updated_at DESC LIMIT 100").bind(Number(now) - PRESENCE_TTL_MS).all();
    return (r && r.results) || [];
  } catch (e) { return []; }
}
/* ---------- D1 app_settings(key/value) + KV 미러 · 라인장 PIN ---------- */
async function getAppSetting(env, key) {
  if (dbReady(env)) {
    try {
      if (await ensureCalendarSchema(env)) {
        const row = await env.DB.prepare("SELECT value FROM app_settings WHERE key = ?").bind(key).first();
        if (row && row.value !== undefined && row.value !== null) return String(row.value);
        return "";
      }
    } catch (e) {}
  }
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.get === "function") {
    try { return (await env.CMTS_DATA.get("app:" + key)) || ""; } catch (e) {}
  }
  return "";
}
async function setAppSetting(env, key, value) {
  const v = String(value === undefined || value === null ? "" : value);
  const now = new Date().toISOString();
  if (dbReady(env)) {
    try {
      if (await ensureCalendarSchema(env)) {
        await env.DB.prepare("INSERT INTO app_settings (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(key, v, now).run();
      }
    } catch (e) {}
  }
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.put === "function") {
    try { await env.CMTS_DATA.put("app:" + key, v); } catch (e) {}
  }
  return true;
}
async function deleteAppSetting(env, key) {
  if (dbReady(env)) {
    try { if (await ensureCalendarSchema(env)) await env.DB.prepare("DELETE FROM app_settings WHERE key = ?").bind(key).run(); } catch (e) {}
  }
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.delete === "function") {
    try { await env.CMTS_DATA.delete("app:" + key); } catch (e) {}
  }
}
// 기본 라인장 PIN 해시(SHA-256) — 평문 PIN 은 소스·저장소 어디에도 두지 않는다. 관리자가 옵션에서 변경/초기화할 수 있다.
const LEAD_PIN_DEFAULT_SHA256 = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";
async function getLeadPinCustomHash(env) {
  const direct = String(await getAppSetting(env, APP_SETTING_LEAD_PIN)).trim().toLowerCase();
  if (/^[0-9a-f]{64}$/.test(direct)) return direct;
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.get === "function") {
    try {
      const kv = String((await env.CMTS_DATA.get(LEAD_PIN_KEY)) || "").trim().toLowerCase();
      if (/^[0-9a-f]{64}$/.test(kv)) return kv;
    } catch (e) {}
  }
  return "";
}
async function getLeadPinHash(env) {
  const custom = await getLeadPinCustomHash(env);
  return custom || LEAD_PIN_DEFAULT_SHA256;
}
async function verifyLeadHash(env, raw) {
  const h = String(raw || "").trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(h)) return false;
  const stored = await getLeadPinHash(env);
  if (!stored) return false;
  return safeEqualStr(h, stored);
}
async function isLeadPin(request, env, body) {
  const raw = (request && request.headers && request.headers.get && request.headers.get("X-Lead-Pin-Hash")) || (body && body.leadPinHash) || "";
  return verifyLeadHash(env, raw);
}
async function isAdminOrLead(request, env, body) {
  if (await isAdminPin(request, env, body)) return true;
  return isLeadPin(request, env, body);
}

/* ============================================================
   2027-01-01.4: 메뉴 공개 설정 (app_settings 'menu_visibility_v1')
   · 관리자(황태성)는 항상 모든 메뉴를 본다 — 설정은 팀원(member) · 라인장(lead) 공개 여부만 정한다
   · 기본값: 요약·그래프·실적 = 팀원 X · 라인장 X / 연차 = 팀원 O · 라인장 O / 표준 메뉴 = 전부 O
   · GET /api/menu-visibility 는 공개 플래그만(민감 정보 없음) · PUT /api/admin/menu-visibility 는 관리자 PIN 필수 401
   ============================================================ */
const MENU_VIS_SETTING_KEY = "menu_visibility_v1";
const MENU_VIS_KEYS = ["admin-summary", "admin-charts", "admin-mes", "admin-leave", "electroless", "silver", "loading", "calc", "chem", "defects", "calendar", "attendance", "edu", "alerts"];
function menuVisibilityDefaults() {
  const out = {};
  for (const k of MENU_VIS_KEYS) out[k] = { member: true, lead: true };
  for (const k of ["admin-summary", "admin-charts", "admin-mes"]) out[k] = { member: false, lead: false };
  out["admin-leave"] = { member: true, lead: true };
  return out;
}
function normalizeMenuVisibility(raw) {
  const def = menuVisibilityDefaults();
  const src = (raw && typeof raw === "object") ? raw : {};
  const out = {};
  for (const k of MENU_VIS_KEYS) {
    const d = def[k];
    const v = src[k];
    let member = d.member, lead = d.lead;
    if (v && typeof v === "object") {
      if (typeof v.member === "boolean") member = v.member;
      if (typeof v.lead === "boolean") lead = v.lead;
    } else if (typeof v === "boolean") { member = v; lead = v; }
    out[k] = { member: !!member, lead: !!lead };
  }
  return out;
}
async function getMenuVisibility(env) {
  let raw = "";
  try { raw = await getAppSetting(env, MENU_VIS_SETTING_KEY); } catch (e) { raw = ""; }
  if (!raw) return { items: menuVisibilityDefaults(), updatedAt: 0 };
  try {
    const parsed = JSON.parse(raw);
    const src = (parsed && typeof parsed === "object" && parsed.items && typeof parsed.items === "object") ? parsed.items : parsed;
    return { items: normalizeMenuVisibility(src), updatedAt: Number(parsed && parsed.updatedAt) || 0 };
  } catch (e) { return { items: menuVisibilityDefaults(), updatedAt: 0 }; }
}
async function saveMenuVisibility(env, rawItems) {
  const items = normalizeMenuVisibility(rawItems);
  const updatedAt = Date.now();
  await setAppSetting(env, MENU_VIS_SETTING_KEY, JSON.stringify({ items, updatedAt }));
  return { items, updatedAt };
}
/* 관리자 PIN 은 항상 통과 · 라인장 PIN 은 lead 플래그가 true 일 때만 · PIN 없음(팀원)은 member 플래그가 true 일 때만 통과 */
async function requireRoleOrAdmin(request, env, body, key) {
  if (await isAdminPin(request, env, body)) return { ok: true, role: "admin" };
  const mv = await getMenuVisibility(env);
  const vis = (mv.items && mv.items[key]) || { member: false, lead: false };
  if (await isLeadPin(request, env, body)) return { ok: !!vis.lead, role: "lead" };
  return { ok: !!vis.member, role: "member" };
}
/* 연차 본인 조회(/api/leave/self): 관리자 PIN · 또는 공개된 팀원/라인장만 — 팀원 비공개면 403 */
async function leaveSelfAllowed(request, env) {
  if (await isAdminPin(request, env)) return true;
  const mv = await getMenuVisibility(env);
  const vis = (mv.items && mv.items["admin-leave"]) || { member: true, lead: true };
  if (await isLeadPin(request, env)) return !!(vis.lead || vis.member);
  return !!vis.member;
}

function validDateStr(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1) return false;
  return d <= new Date(Date.UTC(y, mo, 0)).getUTCDate();
}
function validTimeStr(s) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s || "")); }
// KST(UTC+9) 날짜·시각 → UTC epoch ms
function kstMsFromLocal(dateStr, timeStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  const t = /^(\d{2}):(\d{2})$/.exec(String(timeStr || ""));
  if (!m || !t) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(t[1]), Number(t[2]), 0, 0) - KST_MS;
}
function kstPartsOfMs(ms) {
  const d = new Date(ms + KST_MS);
  return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mi: d.getUTCMinutes() };
}
// 시작일(anchor) 기준 k개월 뒤 같은 날·같은 시각 — 그 달에 그 날이 없으면 말일로 맞춘다 (1/31 → 2/28 → 3/31).
function kstAddMonthsAnchored(baseMs, months) {
  const b = kstPartsOfMs(baseMs);
  const total = (b.y * 12 + (b.mo - 1)) + months;
  const ty = Math.floor(total / 12), tm = (total % 12) + 1;
  const lastDay = new Date(Date.UTC(ty, tm, 0)).getUTCDate();
  return Date.UTC(ty, tm - 1, Math.min(b.d, lastDay), b.hh, b.mi) - KST_MS;
}
function schedStepDays(s) {
  if (s.repeat_type === "daily") return 1;
  if (s.repeat_type === "weekly") return 7;
  if (s.repeat_type === "biweekly") return 14;
  if (s.repeat_type === "interval_days") return Math.max(1, Math.min(365, Math.round(Number(s.interval_days) || 1)));
  return 0;
}
// afterMs 이후(또는 같은 시각 포함, inclusive) 첫 발송 시각(UTC ms). end_date(KST 날짜, 포함)를 넘기면 0.
function schedNextOccurrence(s, afterMs, inclusive) {
  const base = kstMsFromLocal(s.start_date, s.start_time);
  if (!Number.isFinite(base)) return 0;
  const after = Number(afterMs) || 0;
  let cand = 0;
  if (s.repeat_type === "once") {
    cand = (inclusive ? base >= after : base > after) ? base : 0;
  } else if (s.repeat_type === "monthly") {
    const ap = kstPartsOfMs(after), bp = kstPartsOfMs(base);
    let k = Math.max(0, (ap.y - bp.y) * 12 + (ap.mo - bp.mo));
    cand = kstAddMonthsAnchored(base, k);
    let guard = 0;
    while ((inclusive ? cand < after : cand <= after) && guard++ < 2400) { k++; cand = kstAddMonthsAnchored(base, k); }
    if (inclusive ? cand < after : cand <= after) cand = 0;
  } else {
    const stepMs = schedStepDays(s) * 86400000;
    if (stepMs > 0) {
      const diff = after - base;
      const k = inclusive ? (diff <= 0 ? 0 : Math.ceil(diff / stepMs)) : (diff < 0 ? 0 : Math.floor(diff / stepMs) + 1);
      cand = base + k * stepMs;
    }
  }
  if (!cand) return 0;
  const end = String(s.end_date || "").trim();
  if (end && validDateStr(end) && kstDateStr(cand) > end) return 0;
  return cand;
}
function validateScheduleBody(body) {
  const srcBody = body || {};
  // 2026-12-29.3: 메시지는 내용만 입력한다 — 제목이 비면 기본 제목 "TEAM 4 알림"
  const title = cleanStr(srcBody.title, 80) || "TEAM 4 알림";
  const text = cleanStr(srcBody.body, 500);
  if (!text) return { error: "메시지 내용을 입력해 주세요" };
  const repeat = REPEAT_TYPES.includes(srcBody.repeat_type) ? srcBody.repeat_type : "";
  if (!repeat) return { error: "반복 주기를 선택해 주세요" };
  let interval = 3;
  if (repeat === "interval_days") {
    interval = Math.round(Number(srcBody.interval_days) || 0);
    if (!Number.isFinite(interval) || interval < 1 || interval > 365) return { error: "N일 간격은 1~365 사이여야 해요" };
  } else if (srcBody.interval_days !== undefined && srcBody.interval_days !== null && srcBody.interval_days !== "") {
    const n = Math.round(Number(srcBody.interval_days) || 0);
    interval = (Number.isFinite(n) && n >= 1 && n <= 365) ? n : 3;
  }
  const start_date = String(srcBody.start_date || "").trim();
  const start_time = String(srcBody.start_time || "").trim();
  if (!validDateStr(start_date)) return { error: "시작 날짜 형식이 올바르지 않아요" };
  if (!validTimeStr(start_time)) return { error: "시작 시간 형식이 올바르지 않아요" };
  let end_date = repeat === "once" ? "" : String(srcBody.end_date || "").trim();
  if (end_date) {
    if (!validDateStr(end_date)) return { error: "종료 날짜 형식이 올바르지 않아요" };
    if (end_date < start_date) return { error: "종료 날짜는 시작 날짜보다 앞설 수 없어요" };
  }
  // 2026-12-31.17: 예약 메시지 '나에게 보내기' 옵션 삭제 — 예약은 항상 전체 발송(only_admin = 0) 전용이다(DB 컬럼은 기존 테이블 호환용으로만 유지)
  return { value: { title, body: text, repeat_type: repeat, interval_days: interval, start_date, start_time, end_date, only_admin: 0 } };
}
function schedRowToJson(r) {
  if (!r) return null;
  const repeat = REPEAT_TYPES.includes(r.repeat_type) ? r.repeat_type : "once";
  return {
    id: Number(r.id),
    title: String(r.title || ""),
    body: String(r.body || ""),
    repeat_type: repeat,
    interval_days: Math.max(1, Number(r.interval_days) || 3),
    start_date: String(r.start_date || ""),
    start_time: String(r.start_time || ""),
    end_date: String(r.end_date || ""),
    enabled: Number(r.enabled) ? true : false,
    next_run_at: Number(r.next_run_at) || 0,
    last_sent_at: String(r.last_sent_at || ""),
    last_sent_key: String(r.last_sent_key || ""),
    only_admin: Number(r.only_admin) ? 1 : 0,   // 2026-12-31.1: 1 = 관리자만 수신('나에게 보내기')
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}
// 팀원·라인장(role === "member" || "lead") 발송 — 관리자 구독은 절대 포함하지 않는다. 관리자 수는 제외 인원으로 함께 돌려준다.
// 2026-12-29.12: 라인장도 같이 받게 — memberCount 는 호환성을 위해 member + lead 총 대상 수, leadCount 를 따로 함께 돌려준다.
// 2026-12-31.1: opts.onlyAdmin === true 이면 관리자(role === 'admin') 구독만 대상 — 예약 메시지 '나에게 보내기'
// 2026-12-31.15: '나에게 보내기'(only_admin=1)는 관리자(role === 'admin') 단독 — 라인장(lead)·일반 팀원(member) 완전 제외 (onlyAdmin 분기에는 lead 가 절대 포함되지 않는다)
async function sendMemberOnly(env, title, body, extra, opts) {
  const all = await readPushSubs(env);
  const onlyAdmin = !!(opts && opts.onlyAdmin);
  let members = onlyAdmin ? all.filter((s) => s.role === "admin") : all.filter((s) => s.role === "member" || s.role === "lead");
  // 2026-12-31.17: 보낸 사람 기기 제외(선택) — 2026-12-31.19 부터 '나에게' 방은 이 옵션을 쓰지 않는다(보낸 기기 포함 관리자 기기 전부로 무조건 발송). 일반 호출용 옵션만 남겨 둔다(관리자 역할 필터는 그대로 유지)
  const exEp = String((opts && opts.excludeEndpoint) || "").trim();
  const exHash = String((opts && opts.excludeDeviceKeyHash) || "").trim();
  if (exEp || exHash) members = members.filter((s) => { if (exEp && s.endpoint === exEp) return false; if (exHash && s.deviceKeyHash && s.deviceKeyHash === exHash) return false; return true; });
  const leadCount = all.filter((s) => s.role === "lead").length;
  const adminCount = all.filter((s) => s.role === "admin").length;
  const payload = Object.assign({
    title: String(title).slice(0, 120),
    body: String(body).slice(0, 1000),
    url: "/",
    tag: "team4-alert",
    icon: "/icon-512.png?v=2026123114",
    badge: "/icon-512.png?v=2026123114",
    type: "team_alert",
    ts: Date.now(),
  }, extra || {});
  let results = [];
  if (members.length) results = await sendPushToSubs(env, members, payload);
  const sent = results.filter((r) => r.ok).length;
  return { memberCount: members.length, leadCount, adminCount, sent, failed: results.length - sent, results, onlyAdmin };
}
async function addPushHistory(env, entry) {
  if (!dbReady(env)) return;
  try {
    if (!(await ensureSchedSchema(env))) return;
    await env.DB.prepare("INSERT INTO push_history (kind, schedule_id, title, body, sent, failed, excluded_admin, member_count, only_admin, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .bind(entry.kind || "immediate", (entry.schedule_id === undefined || entry.schedule_id === null) ? null : Number(entry.schedule_id), String(entry.title || "").slice(0, 120), String(entry.body || "").slice(0, 1500), Number(entry.sent) || 0, Number(entry.failed) || 0, Number(entry.excluded_admin) || 0, Number(entry.member_count) || 0, entry.only_admin ? 1 : 0, new Date().toISOString()).run();
    // 2026-12-29.9: 공지 팝업 기록이 계속 누적되도록 보존 한도를 200 → 2000건으로 늘린다(공지 팝업 페이징 대응)
    await env.DB.prepare("DELETE FROM push_history WHERE id NOT IN (SELECT id FROM push_history ORDER BY id DESC LIMIT 2000)").run();
  } catch (e) {}
}
async function readPushHistory(env, limit) {
  if (!dbReady(env)) return [];
  try {
    if (!(await ensureSchedSchema(env))) return [];
    const res = await env.DB.prepare("SELECT id, kind, schedule_id, title, body, sent, failed, excluded_admin, member_count, only_admin, created_at FROM push_history ORDER BY id DESC LIMIT ?").bind(Math.max(1, Math.min(50, Number(limit) || 12))).all();
    return ((res && res.results) || []).map((r) => ({
      id: Number(r.id), kind: r.kind, schedule_id: (r.schedule_id === null || r.schedule_id === undefined) ? null : Number(r.schedule_id),
      title: r.title, body: r.body, sent: Number(r.sent) || 0, failed: Number(r.failed) || 0,
      excluded_admin: Number(r.excluded_admin) || 0, member_count: Number(r.member_count) || 0, only_admin: Number(r.only_admin) ? 1 : 0, created_at: r.created_at,
    }));
  } catch (e) { return []; }
}
// 2026-12-29.9: 공지 팝업(알림 · 업데이트) — 모든 역할이 PIN 없이 읽는 공개 읽기 전용 목록.
// push_history 에서 구독자·발송 대상·기기 수 같은 내부 정보는 빼고 id·kind·제목·본문·시각만 돌려준다.
const NOTICE_KIND_LABEL = { immediate: "공지", scheduled: "예약", lb: "로딩바", briefing1830: "브리핑", edu0800: "교육", exambrief: "시험", calendar0700: "달력", siren: "긴급", app_update: "업데이트", chemsync: "약품·MES" };
function noticeVersionTs(version) {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(version || ""));
  return m ? Date.parse(m[1] + "T00:00:00+09:00") : 0;
}
async function readNoticePage(env, isUpdates, limit, offset) {
  if (!dbReady(env)) return { items: [], total: 0 };
  try {
    if (!(await ensureSchedSchema(env))) return { items: [], total: 0 };
    const where = isUpdates ? "kind = 'app_update'" : "kind <> 'app_update' AND only_admin = 0";
    const cnt = await env.DB.prepare("SELECT COUNT(*) AS n FROM push_history WHERE " + where).first();
    const total = Number((cnt && cnt.n) || 0);
    const res = await env.DB.prepare("SELECT id, kind, title, body, created_at FROM push_history WHERE " + where + " ORDER BY id DESC LIMIT ? OFFSET ?").bind(limit, offset).all();
    const items = ((res && res.results) || []).map((r) => {
      const kind = String(r.kind || "immediate");
      const ts = Date.parse(r.created_at || "") || 0;
      return {
        id: Number(r.id), kind, category: NOTICE_KIND_LABEL[kind] || "알림",
        title: String(r.title || "").slice(0, 120), body: String(r.body || "").slice(0, 1500),
        created_at: r.created_at || "", ts,
      };
    });
    return { items, total };
  } catch (e) { return { items: [], total: 0 }; }
}
async function countNoticeUnread(env, isUpdates, sinceMs) {
  if (!dbReady(env)) return 0;
  try {
    if (!(await ensureSchedSchema(env))) return 0;
    const iso = new Date(sinceMs).toISOString();
    const where = isUpdates ? "kind = 'app_update'" : "kind <> 'app_update' AND only_admin = 0";
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM push_history WHERE " + where + " AND created_at > ?").bind(iso).first();
    return Number((row && row.n) || 0);
  } catch (e) { return 0; }
}
// 2026-12-31.11: 팀 채팅 안 읽은 메시지 요약 — chat_since(ms) 이후에 만들어진 메시지 수(created_at 은 UTC ISO 문자열) + 최신 시각/ID.
//   📢 공지 배지가 주기적으로 부르는 /api/notices 에 함께 실려 간다 — 채팅 본문·사진 목록은 끌어오지 않는다.
//   team_chat_messages 는 첫 채팅 때 만들어지는 표라 없으면 ensureChatSchema 로 만들고, 실패해도 공지 응답은 그대로 나간다.
async function chatNoticeSummary(env, sinceMs) {
  const out = { unread: 0, latestTs: 0, latestId: 0 };
  if (!dbReady(env)) return out;
  try {
    if (!(await ensureChatSchema(env))) return out;
    const mx = await env.DB.prepare("SELECT MAX(id) AS id, MAX(created_at) AS mx FROM team_chat_messages").first();
    out.latestId = Number((mx && mx.id) || 0);
    out.latestTs = Date.parse((mx && mx.mx) || "") || 0;
    if (sinceMs !== null && sinceMs !== undefined && Number.isFinite(Number(sinceMs))) {
      const iso = new Date(Math.max(0, Math.round(Number(sinceMs)))).toISOString();
      const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM team_chat_messages WHERE created_at > ?").bind(iso).first();
      out.unread = Number((row && row.n) || 0);
    }
  } catch (e) {}
  return out;
}
// 2026-12-29.9: 공지 팝업(알림 · 업데이트) — 기본 10건씩 페이지(limit·offset / alerts_·updates_ 별도 지정 가능),
// alerts_since·updates_since(ms) 를 주면 그 시각 이후 새 항목 수(unread)도 같이 돌려준다.
async function buildNoticesPayload(env, sp) {
  const num = (k) => {
    const raw = sp && typeof sp.get === "function" ? sp.get(k) : null;
    if (raw === null || raw === undefined || String(raw).trim() === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  const clampLim = (v) => Math.max(1, Math.min(200, Math.round(v)));
  const gLim = num("limit");
  const gOff = num("offset");
  const aLim = clampLim(num("alerts_limit") !== null ? num("alerts_limit") : (gLim !== null ? gLim : 10));
  const uLim = clampLim(num("updates_limit") !== null ? num("updates_limit") : (gLim !== null ? gLim : 10));
  const aOff = Math.max(0, Math.round(num("alerts_offset") !== null ? num("alerts_offset") : (gOff !== null ? gOff : 0)));
  const uOff = Math.max(0, Math.round(num("updates_offset") !== null ? num("updates_offset") : (gOff !== null ? gOff : 0)));
  const aPage = await readNoticePage(env, false, aLim, aOff);
  const uPage = await readNoticePage(env, true, uLim, uOff);
  let updates = uPage.items;
  let updatesTotal = uPage.total;
  let builtinTs = 0;
  if (!updatesTotal) {
    // 기록이 비어 있어도 현재 버전의 내장 릴리스 노트 1건은 보여 준다
    builtinTs = noticeVersionTs(TEAM4_VERSION);
    const builtin = {
      id: "v" + TEAM4_VERSION, kind: "app_update", category: "업데이트",
      title: "🆕 TEAM 4 업데이트 (" + TEAM4_VERSION + ")",
      body: TEAM4_UPDATE_NOTE + " · 앱을 다시 열어 주세요.",
      version: TEAM4_VERSION, created_at: new Date(builtinTs || 0).toISOString(), ts: builtinTs || 0, builtin: true,
    };
    updatesTotal = 1;
    updates = uOff === 0 ? [builtin] : [];
  }
  const maxTs = (arr) => arr.reduce((m, x) => Math.max(m, Number(x.ts) || 0), 0);
  const maxId = (arr) => arr.reduce((m, x) => (typeof x.id === "number" ? Math.max(m, x.id) : m), 0);
  // 새 항목 수(unread) — since(ms) 를 준 탭만 계산
  const aSince = num("alerts_since");
  const uSince = num("updates_since");
  let unread = null;
  if (aSince !== null || uSince !== null) {
    let ua = 0, uu = 0;
    if (aSince !== null) ua = await countNoticeUnread(env, false, Math.max(0, Math.round(aSince)));
    if (uSince !== null) {
      if (builtinTs > 0) uu = (Math.max(0, Math.round(uSince)) < builtinTs) ? 1 : 0;
      else uu = await countNoticeUnread(env, true, Math.max(0, Math.round(uSince)));
    }
    unread = { alerts: ua, updates: uu };
  }
  // 2026-12-31.11: 팀 채팅 안 읽은 메시지 요약 — chat_since(ms) 이후 메시지 수 · 최신 시각/ID (헤더 📢 알림 배지가 알림 + 채팅을 함께 센다)
  const chat = await chatNoticeSummary(env, num("chat_since"));
  return {
    ok: true, serverNow: Date.now(),
    alerts: aPage.items, updates,
    total: { alerts: aPage.total, updates: updatesTotal },
    hasMore: { alerts: aOff + aPage.items.length < aPage.total, updates: uOff + updates.length < updatesTotal },
    counts: { alerts: aPage.items.length, updates: updates.length },
    unread,
    chat,
    latestTs: { alerts: maxTs(aPage.items), updates: maxTs(updates) },
    latestIds: { alerts: maxId(aPage.items), updates: maxId(updates) },
  };
}
// 크론(5분 간격)마다 호출: 발송 시각이 된 예약을 팀원에게만 보내고 다음 회차로 넘긴다.
// next_run_at(UTC ms)은 중복 방지 키 역할 — 보낸 회차는 next_run_at 을 즉시 다음 회차로 옮기고,
// last_sent_key 에 발송 회차를 남겨 같은 회차가 두 번 나가지 않게 한다. once 완료·end_date 초과 시 자동 비활성화.
async function runScheduledMessagePush(env, nowMs) {
  try {
    if (!dbReady(env)) return { sent: 0, reason: "no_db" };
    if (!(await ensureSchedSchema(env))) return { sent: 0, reason: "no_schema" };
    const at = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    const res = await env.DB.prepare("SELECT * FROM scheduled_pushes WHERE enabled = 1 AND next_run_at > 0 AND next_run_at <= ? ORDER BY next_run_at ASC LIMIT 20").bind(at).all();
    const due = (res && res.results) || [];
    if (!due.length) return { sent: 0, reason: "none_due" };
    let sentCount = 0;
    for (const row of due) {
      const s = schedRowToJson(row);
      const prevRun = Number(row.next_run_at) || 0;
      const key = s.id + ":" + prevRun;
      const nowIsoStr = new Date(at).toISOString();
      if (s.last_sent_key === key) {
        const nextAt = schedNextOccurrence(s, Math.max(at, prevRun), false) || 0;
        await env.DB.prepare("UPDATE scheduled_pushes SET next_run_at = ?, enabled = ?, updated_at = ? WHERE id = ?").bind(nextAt, nextAt ? 1 : 0, nowIsoStr, s.id).run();
        continue;
      }
      // 2026-12-31.1: only_admin === 1 이면 관리자(role === 'admin') 기기로만 발송 · 0 이면 기존 전체(팀원·라인장) 발송 그대로
      // 2026-12-31.15: only_admin=1 은 관리자 단독(라인장 완전 제외) — sendMemberOnly 가 role === "admin" 만 고른다
      const out = await sendMemberOnly(env, s.title, s.body, { tag: "team4-sched-" + s.id }, { onlyAdmin: Number(s.only_admin) === 1 });
      await addPushHistory(env, { kind: "scheduled", schedule_id: s.id, title: s.title, body: s.body, sent: out.sent, failed: out.failed, excluded_admin: out.adminCount, member_count: out.memberCount, only_admin: Number(s.only_admin) === 1 ? 1 : 0 });
      const nextAt = s.repeat_type === "once" ? 0 : (schedNextOccurrence(s, Math.max(at, prevRun), false) || 0);
      await env.DB.prepare("UPDATE scheduled_pushes SET next_run_at = ?, enabled = ?, last_sent_at = ?, last_sent_key = ?, updated_at = ? WHERE id = ?")
        .bind(nextAt, nextAt ? 1 : 0, nowIsoStr, key, nowIsoStr, s.id).run();
      if (out.sent > 0) sentCount++;
    }
    return { sent: sentCount, checked: due.length };
  } catch (e) {
    return { sent: 0, reason: "error", error: String((e && e.message) || e) };
  }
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

async function sendWebPush(env, subscription, payloadObj, opts) {
  opts = opts || {};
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
        "TTL": String(opts.ttl === undefined ? 86400 : opts.ttl),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        "Urgency": opts.urgency || "high",
      },
      body,
    });
  } catch (e) {
    return { ok: false, status: 0, error: "push 서버 연결 실패: " + String((e && e.message) || e) };
  }
  // 만료(404/410) 구독 정리는 sendPushToSubs 에서 endpoint 기준으로 처리한다.
  let text = "";
  if (!res.ok) { try { text = (await res.text()).slice(0, 200); } catch (e) {} }
  return { ok: res.ok, status: res.status, error: res.ok ? "" : ("HTTP " + res.status + (text ? " " + text : "")) };
}
// 2026-12-29.3: 긴급 알림은 모든 구독에게 병렬(Promise.allSettled)로 동시에 쏜다 — 한 명이 늦어도 다른 사람이 기다리지 않는다.
async function sendPushToSubsParallel(env, subs, payloadObj, opts) {
  const list = subs || [];
  const settled = await Promise.allSettled(list.map((sub) => sendWebPush(env, sub, payloadObj, opts)));
  const results = settled.map((s, i) => {
    const sub = list[i];
    const res = (s.status === "fulfilled") ? s.value : { ok: false, status: 0, error: String((s.reason && s.reason.message) || s.reason || "error") };
    return { endpoint: sub.endpoint, role: sub.role, ok: !!res.ok, status: res.status || 0, error: res.error || "" };
  });
  for (const r of results) {
    if (r.status === 404 || r.status === 410) {
      try { await removePushSubByEndpoint(env, r.endpoint); } catch (e) {}
    }
  }
  return results;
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
    } else if (day.loadingBarsManual === true && day.loadingBars !== null && day.loadingBars !== undefined) {
      // 레거시 단일 수동값 — 로딩바 화면은 오전 칸에 표시하므로 알림 구분도 오전으로 맞춘다
      lbSum = Math.max(0, Math.round(Number(day.loadingBars) || 0));
      lbManual = true;
      if (lbSum > 0) lbParts = { am: lbSum, pm: 0, ot: 0 };
    } else {
      // 2026-12-31.13: 자동(A 입력 줄 수) 모드 — A 입력 줄의 구분(slot: 오전/오후/잔업, 없으면 오전)을 세어
      // 구분값 {am, pm, ot} 을 채운다(로딩바 화면의 silverAutoParts 와 같은 규칙).
      // 이전에는 자동 모드에서 lbParts 가 null 이라 확정 알림이 "은도금 [확정] 5개" 처럼 구분 없이 나갔다.
      lbSum = lbAuto;
      const ap = { am: 0, pm: 0, ot: 0 };
      for (const it of items) { const s = (it && (it.slot === "pm" || it.slot === "ot")) ? it.slot : "am"; ap[s]++; }
      if (ap.am + ap.pm + ap.ot > 0) lbParts = ap;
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
        if (lbSum > 0) lbParts = { am: lbSum, pm: 0, ot: 0 };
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
// 당일 공표/작표 (은도금/무전해 각각 loadingBarsDoc[date] = {gongpyo, jakpyo}) — 미입력이면 null
function dayDocInfo(obj, dateStr) {
  const map = (obj && obj.loadingBarsDoc && typeof obj.loadingBarsDoc === "object" && !Array.isArray(obj.loadingBarsDoc)) ? obj.loadingBarsDoc : {};
  if (!Object.prototype.hasOwnProperty.call(map, dateStr)) return null;
  const d = map[dateStr];
  if (!d || typeof d !== "object") return null;
  const g = Math.max(0, Math.round(Number(d.gongpyo) || 0));
  const j = Math.max(0, Math.round(Number(d.jakpyo) || 0));
  return (g || j) ? { gongpyo: g, jakpyo: j } : null;
}
async function buildBriefingPayload(env, dateStr, opts) {
  opts = opts || {};
  const [el, ag] = await Promise.all([getEl(env), getAg(env)]);
  const elInfo = elDayInfo(el, dateStr);
  const agInfo = agDayInfo(ag, dateStr);
  const elDoc = dayDocInfo(el, dateStr);
  const agDoc = dayDocInfo(ag, dateStr);
  const docText = (d) => d ? ("공표 " + d.gongpyo + "/작표 " + d.jakpyo) : "";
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
    if (elDoc) bits.push(docText(elDoc));
    elLine = bits.join(" · ");
  } else if (elDoc) {
    elLine = "무전해 미입력 · " + docText(elDoc);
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
    if (agDoc) bits.push(docText(agDoc));
    agLine = bits.join(" · ");
  } else if (agDoc) {
    agLine = "은도금 미입력 · " + docText(agDoc);
  } else {
    agLine = "은도금 미입력";
  }

  return {
    title,
    body: elLine + "\n" + agLine,
    url: "/?tab=loading",
    tag: "team4-briefing",
    icon: "/icon-512.png?v=2026123114",
    badge: "/icon-512.png?v=2026123114",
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

// ---------- 자동 알림 중복 방지 상태 (D1 notify_state · KV 폴백) ----------
async function getNotifyState(env, key) {
  if (dbReady(env)) {
    try {
      if (await ensureSchedSchema(env)) {
        const row = await env.DB.prepare("SELECT value FROM notify_state WHERE key = ?").bind(key).first();
        if (row && row.value !== undefined && row.value !== null) { try { return JSON.parse(row.value); } catch (e) { return null; } }
        return null;
      }
    } catch (e) {}
  }
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.get === "function") {
    try { const raw = await env.CMTS_DATA.get("ns:" + key); if (raw) return JSON.parse(raw); } catch (e) {}
  }
  return null;
}
async function setNotifyState(env, key, value) {
  const val = JSON.stringify(value === undefined ? true : value);
  if (dbReady(env)) {
    try {
      if (await ensureSchedSchema(env)) {
        await env.DB.prepare("INSERT INTO notify_state (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(key, val, new Date().toISOString()).run();
        return true;
      }
    } catch (e) {}
  }
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.put === "function") {
    try { await env.CMTS_DATA.put("ns:" + key, val); return true; } catch (e) {}
  }
  return false;
}
async function deleteNotifyState(env, key) {
  if (dbReady(env)) {
    try { if (await ensureSchedSchema(env)) await env.DB.prepare("DELETE FROM notify_state WHERE key = ?").bind(key).run(); } catch (e) {}
  }
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.delete === "function") {
    try { await env.CMTS_DATA.delete("ns:" + key); } catch (e) {}
  }
}

// ---------- 로딩바 등록 알림 (관리자 전용 · 1라인/양라인 · 하루 1회씩) ----------
// PUT /api/loading-bars 저장 뒤 당일(KST) 로딩바가 등록된 라인을 보고
//  · 한 라인만 있으면 그 라인 알림 1회 · 두 라인이 모두 있으면 통합 알림 1회 (기존 라인 알림은 발송하지 않음)
//  · 같은 날 다시 저장·수정해도 이미 보낸 알림은 반복하지 않는다.
function lbPartsText(p, withManual) {
  if (!p) return "";
  const bits = [];
  if (p.am) bits.push("오전 " + p.am);
  if (p.pm) bits.push("오후 " + p.pm);
  if (p.ot) bits.push("잔업 " + p.ot);
  if (withManual && p.manual) bits.push("수작업 " + p.manual);
  return bits.length ? " (" + bits.join(" · ") + ")" : "";
}
function loadingBarDayStatus(ag, el, dateStr) {
  const agI = agDayInfo(ag, dateStr);
  const elI = elDayInfo(el, dateStr);
  const elP = elLoadingParts(el, dateStr);
  let elParts = null, elTotal = 0;
  if (elP) { elParts = { am: elP.am, pm: elP.pm, ot: elP.ot, manual: elP.manual }; elTotal = elP.sum; }
  else if (elI.lbHas || elI.lbSum > 0) { elTotal = elI.lbSum; }
  const sTotal = agI.lbSum;
  return {
    silver: { total: sTotal, parts: agI.lbParts || null, has: sTotal > 0 },
    electroless: { total: elTotal, parts: elParts, has: elTotal > 0 },
  };
}
/* 2026-12-30.1: 로딩바 라인별 요약 문구 (공용 헬퍼) — 18:30 통합 브리핑 '로딩바 수' 줄과 로딩바 등록 즉시 알림 본문이 같은 문구를 쓴다
   · 2026-12-29.17의 임시저장/최종저장 구분 표기는 팝업 폐기와 함께 제거 — 라인별 로딩바수만 표시
   · 예: "은도금 3개 (오전 2 · 오후 1) · 무전해 8개 (전체 …) · 합 11개" */
function loadingBarLineSummaryText(ag, el, dateStr) {
  const agI = agDayInfo(ag, dateStr);
  const elI = elDayInfo(el, dateStr);
  const elP = elLoadingParts(el, dateStr);
  const agNum = (agI.lbSum > 0 || agI.hasDay) ? agI.lbSum : null;
  const agTxt = agNum === null ? "미입력" : (agNum + "개" + (agI.lbParts ? lbPartsText(agI.lbParts, false) : ""));
  let elNum = null, elTxt = "미입력";
  if (elP) { elNum = elP.sum; elTxt = elP.sum + "개" + lbPartsText(elP, true); }
  else if (elI.lbHas) { elNum = elI.lbSum; elTxt = elI.lbSum + "개" + lbPartsText({ manual: elI.lbManual }, true); }
  const parts = ["은도금 " + agTxt, "무전해 " + elTxt];
  if (agNum !== null && elNum !== null) parts.push("합 " + (agNum + elNum) + "개");
  return parts.join(" · ");
}
async function notifyLoadingBarState(env, dateStr) {
  try {
    if (!env || !dateStr) return { sent: false, reason: "no_date" };
    const today = kstDateStr();
    if (dateStr !== today) return { sent: false, reason: "not_today" };
    const cfg = await getPushConfig(env);
    if (cfg.enabled === false) return { sent: false, reason: "disabled" };
    const [ag, el] = await Promise.all([getAg(env), getEl(env)]);
    const st = loadingBarDayStatus(ag, el, today);
    if (!st.silver.has && !st.electroless.has) return { sent: false, reason: "not_registered" };
    // 2026-12-30.1: 임시저장/최종저장 팝업 폐기 — 자동 저장은 알림 없음, 저장 버튼(수동) 저장은 기존 자동 판정 + 하루 1회 중복 차단 유지
    const stateKey = "lb_notify_state:" + today;
    let stRaw = await getNotifyState(env, stateKey);
    let state = {
      silverNotified: !!(stRaw && stRaw.silverNotified),
      elecNotified: !!(stRaw && stRaw.elecNotified),
      bothNotified: !!(stRaw && stRaw.bothNotified),
    };
    let kind = "";
    if (st.silver.has && st.electroless.has) {
      if (!state.bothNotified) kind = "both";
    } else if (st.silver.has) {
      if (!state.silverNotified && !state.bothNotified) kind = "silver";
    } else if (st.electroless.has) {
      if (!state.elecNotified && !state.bothNotified) kind = "electroless";
    }
    if (!kind) return { sent: false, reason: "already_notified" };
    // 2026-12-29.3: 로딩바 1라인·양라인 알림은 관리자(admin) + 라인장(lead) 모두 받는다 (일반 팀원 제외).
    const targets = await getPushSubsByRoles(env, ["admin", "lead"]);
    if (!targets.length) return { sent: false, reason: "no_target_sub" };
    let payload;
    if (kind === "silver") {
      payload = {
        title: "로딩바 등록 (은도금)",
        body: "은도금 로딩바 " + st.silver.total + "개" + lbPartsText(st.silver.parts, false),
        url: "/?tab=loading", tag: "team4-lb-ag-" + today, type: "loading_bar",
        icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
      };
    } else if (kind === "electroless") {
      payload = {
        title: "로딩바 등록 (무전해)",
        body: "무전해 로딩바 " + st.electroless.total + "개" + lbPartsText(st.electroless.parts, true),
        url: "/?tab=loading", tag: "team4-lb-el-" + today, type: "loading_bar",
        icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
      };
    } else {
      payload = {
        title: "로딩바 양라인 입력 완료",
        body: "은도금 " + st.silver.total + "개" + lbPartsText(st.silver.parts, false) +
          "\n무전해 " + st.electroless.total + "개" + lbPartsText(st.electroless.parts, true) +
          "\n총계 " + (st.silver.total + st.electroless.total) + "개",
        url: "/?tab=loading", tag: "team4-lb-both-" + today, type: "loading_bar",
        icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
      };
    }
    const results = await sendPushToSubs(env, targets, payload);
    const sent = results.filter((r) => r.ok).length;
    if (!sent) return { sent: false, reason: "push_failed" };
    if (kind === "silver") state.silverNotified = true;
    else if (kind === "electroless") state.elecNotified = true;
    else state = { silverNotified: true, elecNotified: true, bothNotified: true };
    state.updatedAt = new Date().toISOString();
    await setNotifyState(env, stateKey, state);
    await addPushHistory(env, { kind: "lb", title: payload.title, body: payload.body, sent, failed: results.length - sent, excluded_admin: 0, member_count: 0 });
    return { sent: true, kind, sentCount: sent };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

/* ---------- 2026-12-30.18: 로딩바 라인 확정 (D1 loading_bar_confirms) ----------
   · 로딩바 페이지 [은도금 확정]/[무전해 확정] 버튼을 누를 때만 오늘(KST) 그 라인을 '확정'으로 기록하고
     관리자·라인장(role === 'admin' | 'lead' — 사용자 확인: "관리자 알림은 라인장·관리자 2명", 현재 2대)에게 즉시 Web Push 를 보낸다. 일반 저장·자동 저장은 푸시 0건.
   · 1개 라인만 확정: 확정 라인은 [확정] 로딩바 수, 나머지 라인은 저장된 값을 [미확정]으로 함께 보낸다.
   · 두 라인 모두 확정: 다시 보내며 두 라인 모두 [확정]으로 표시한다. 다시 확정하면 최신 값으로 재발송한다.
   · 18:30 지정 시간 통합 브리핑은 폐기(2026-12-30.18). */
const LB_CONFIRM_LINES = ["silver", "electroless"];
const LB_CONFIRM_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS loading_bar_confirms (date TEXT NOT NULL, line TEXT NOT NULL, confirmed_at TEXT NOT NULL DEFAULT '', confirmed_by TEXT NOT NULL DEFAULT '', snapshot TEXT NOT NULL DEFAULT '', PRIMARY KEY(date, line))",
];
let lbConfirmSchemaReady = false;
let lbConfirmSchemaPromise = null;
async function ensureLbConfirmSchema(env) {
  if (!dbReady(env)) return false;
  if (lbConfirmSchemaReady) return true;
  if (!lbConfirmSchemaPromise) {
    lbConfirmSchemaPromise = (async () => {
      for (const sql of LB_CONFIRM_D1_SCHEMA) await env.DB.prepare(sql).run();
      lbConfirmSchemaReady = true;
      return true;
    })().catch(() => { lbConfirmSchemaPromise = null; return false; });
  }
  return lbConfirmSchemaPromise;
}
async function getLbConfirmMap(env, fromDate) {
  if (!dbReady(env)) return {};
  try {
    if (!(await ensureLbConfirmSchema(env))) return {};
    const r = await env.DB.prepare("SELECT date, line, confirmed_at, confirmed_by, snapshot FROM loading_bar_confirms WHERE date >= ? ORDER BY date DESC LIMIT 200").bind(String(fromDate || "2000-01-01")).all();
    const map = {};
    for (const row of ((r && r.results) || [])) {
      const d = String(row.date || ""), ln = String(row.line || "");
      if (!d || !LB_CONFIRM_LINES.includes(ln)) continue;
      let snap = null; try { snap = row.snapshot ? JSON.parse(row.snapshot) : null; } catch (e) {}
      if (!map[d]) map[d] = {};
      map[d][ln] = { at: String(row.confirmed_at || ""), by: String(row.confirmed_by || ""), total: snap ? (Number(snap.total) || 0) : 0, parts: (snap && snap.parts) ? snap.parts : null };
    }
    return map;
  } catch (e) { return {}; }
}
async function setLbConfirm(env, dateStr, line, by, snapshot) {
  if (!dbReady(env) || !dateStr || !LB_CONFIRM_LINES.includes(line)) return false;
  try {
    if (!(await ensureLbConfirmSchema(env))) return false;
    const at = new Date().toISOString();
    await env.DB.prepare("INSERT INTO loading_bar_confirms (date, line, confirmed_at, confirmed_by, snapshot) VALUES (?,?,?,?,?) ON CONFLICT(date, line) DO UPDATE SET confirmed_at = excluded.confirmed_at, confirmed_by = excluded.confirmed_by, snapshot = excluded.snapshot")
      .bind(dateStr, line, at, String(by || ""), JSON.stringify(snapshot || {})).run();
    return true;
  } catch (e) { return false; }
}
function lbConfirmLineText(st, line, confirmed) {
  const label = line === "silver" ? "은도금" : "무전해";
  const s = (st && st[line]) || { total: 0, parts: null, has: false };
  const mark = confirmed ? "[확정]" : "[미확정]";
  const total = Math.max(0, Math.round(Number(s.total) || 0));
  if (!s.has && total <= 0) return label + " " + mark + " 미입력";
  return label + " " + mark + " " + total + "개" + lbPartsText(s.parts, line === "electroless");
}
function buildLoadingBarConfirmPayload(st, confirmMap, dateStr, triggerLine, byName) {
  const conf = confirmMap || {};
  const sOk = !!conf.silver, eOk = !!conf.electroless;
  const mmdd = dateStr.slice(5, 7) + "/" + dateStr.slice(8, 10);
  let title, body;
  if (sOk && eOk) {
    title = "✅ 로딩바 확정 · 양라인 (" + mmdd + ")";
    // 2026-12-31.2: 두 라인 합계(총계) 줄 삭제 — 각 라인의 값·상태만 간결하게
    body = lbConfirmLineText(st, "silver", true) + "\n" + lbConfirmLineText(st, "electroless", true);
  } else {
    const cl = triggerLine === "electroless" ? "electroless" : "silver";
    const ol = cl === "silver" ? "electroless" : "silver";
    title = "✅ 로딩바 확정 · " + (cl === "silver" ? "은도금" : "무전해") + " (" + mmdd + ")";
    body = lbConfirmLineText(st, cl, true) + "\n" + lbConfirmLineText(st, ol, false);
  }
  if (byName) body += "\n확정자: " + byName;
  return {
    title, body, url: "/?tab=loading", tag: "team4-lb-confirm-" + dateStr, type: "loading_bar_confirm",
    icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
  };
}
// 로딩바 라인 확정 알림 — 관리자·라인장(role === 'admin' | 'lead' · 현재 2대) 전용 · 일반 팀원(member) 제외
async function notifyLoadingBarConfirm(env, dateStr, confirmMap, st, triggerLine, byName) {
  try {
    if (!env || !dateStr) return { sent: false, reason: "no_date" };
    const cfg = await getPushConfig(env);
    if (cfg.enabled === false) return { sent: false, reason: "disabled" };
    const targets = await getPushSubsByRoles(env, ["admin", "lead"]);
    if (!targets.length) return { sent: false, reason: "no_target_sub" };
    const payload = buildLoadingBarConfirmPayload(st, confirmMap, dateStr, triggerLine, byName);
    const results = await sendPushToSubs(env, targets, payload);
    const sent = results.filter((r) => r.ok).length;
    if (!sent) return { sent: false, reason: "push_failed", sentCount: 0 };
    await addPushHistory(env, { kind: "lb", title: payload.title, body: payload.body, sent, failed: results.length - sent, excluded_admin: 0, member_count: 0 });
    return { sent: true, sentCount: sent, title: payload.title, body: payload.body };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

// ---------- 18:30 KST 통합 브리핑 (관리자 전용 · 하루 1회) ----------
// 오늘 데이터: 은도금 Ah / 무전해 턴수 / 로딩바 수 / 공표·작표(은도금·무전해). 없으면 "미입력" 그대로 표기.
function buildIntegratedBriefingPayload(ag, el, dateStr, opts) {
  opts = opts || {};
  const agI = agDayInfo(ag, dateStr);
  const elI = elDayInfo(el, dateStr);
  const agDoc = dayDocInfo(ag, dateStr);
  const elDoc = dayDocInfo(el, dateStr);
  const elP = elLoadingParts(el, dateStr);
  const mmdd = dateStr.slice(5, 7) + "/" + dateStr.slice(8, 10);
  const title = "TEAM 4 통합 브리핑 (" + mmdd + ")" + (opts.test === true ? " · 테스트" : "");

  // 1) 은도금 Ah
  const agAh = (agI.hasDay && (agI.itemsCount > 0 || agI.totalAh > 0)) ? (fmtAh(agI.totalAh) + "Ah") : "미입력";
  // 2) 무전해 턴수
  const elTurns = elI.hasEntry ? (elI.turns !== null ? (fmtTurns(elI.turns) + "턴") : "미입력") : "미입력";
  // 3) 로딩바 수 (은도금 합계 / 무전해 합계(수작업 포함) / 합계) — 2026-12-29.17 공용 헬퍼(2026-12-30.1: 임시/최종 표기 제거)
  const lbLine = loadingBarLineSummaryText(ag, el, dateStr);
  // 4) 공표 / 작표 (은도금·무전해 각각 loadingBarsDoc[date])
  const docTxt = (d) => d ? (d.gongpyo + "/" + d.jakpyo) : "미입력";
  const docLine = (agDoc || elDoc) ? ("은도금 " + docTxt(agDoc) + " · 무전해 " + docTxt(elDoc)) : "미입력";

  const body = "은도금 Ah: " + agAh + "\n무전해 턴수: " + elTurns + "\n로딩바 수: " + lbLine + "\n공표/작표: " + docLine;
  return {
    title,
    body,
    url: "/?tab=loading",
    tag: "team4-briefing-1830",
    icon: "/icon-512.png?v=2026123114",
    badge: "/icon-512.png?v=2026123114",
    date: dateStr,
  };
}
async function runDaily1830Briefing(env, at, today) {
  // 2026-12-30.18: 18:30 지정 시간 로딩바 통합 브리핑 폐기 — 로딩바 알림은 [은도금 확정]/[무전해 확정] 버튼을 누를 때만 관리자에게 즉시 발송한다.
  return { sent: false, reason: "retired_1830" };
}

// ---------- TEAM 4 EDU 연동 (교육일·시험일 08:00 팀원 알림 · 시험 결과 관리자 브리핑) ----------
// EDU Apps Script URL 은 공개 저장소에 두지 않는다 — KV(defect_authors_source_url, EDU 명단 원본) 또는 Worker 변수 env.EDU_API_URL.
const EDU_AUTO_START_DEFAULT = "2027-01-04";
const EDU_LEGACY_START = "2026-12-07";
const EDU_OPEN_HOUR = 6; // 06:00 KST 자동 오픈
function eduTruthy(v, dflt) {
  if (v === true || v === "true" || v === 1 || v === "1") return true;
  if (v === false || v === "false" || v === 0 || v === "0") return false;
  return dflt === undefined ? false : !!dflt;
}
function eduNormDate(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v == null ? "" : v).trim());
  if (!m) return "";
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return "";
  return m[1] + "-" + m[2] + "-" + m[3];
}
function eduKstMsOf(y, mo, d, hh) { return Date.UTC(y, mo - 1, d, hh || 0, 0, 0) - KST_MS; }
function eduMonthMondays(y, mo) {
  const firstDow = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay();
  const firstMonday = 1 + ((8 - firstDow) % 7);
  const dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const out = []; let nth = 0;
  for (let d = firstMonday; d <= dim; d += 7) {
    nth++;
    out.push({ nth, date: y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0"), y, m: mo, d });
  }
  return out;
}
function eduWeekRole(nth) { return nth <= 2 ? "edu" : (nth === 3 ? "exam" : "skip"); }
function eduResolveStart(cfg) {
  const s = eduNormDate(cfg && cfg.autoStudyStart) || EDU_AUTO_START_DEFAULT;
  return s === EDU_LEGACY_START ? EDU_AUTO_START_DEFAULT : s;
}
function eduExamPeriodOfMonth(y, mo, durationDays, startDate) {
  const mons = eduMonthMondays(y, mo);
  let exam = null;
  for (const m of mons) if (m.nth === 3) exam = m;
  if (!exam) return null;
  if (exam.date < startDate) return null;
  const days = Math.max(1, Math.min(14, parseInt(durationDays, 10) || 2));
  const openMs = eduKstMsOf(exam.y, exam.m, exam.d, EDU_OPEN_HOUR);
  return { monthKey: y + "-" + String(mo).padStart(2, "0"), openDate: exam.date, openMs, closeMs: openMs + days * 86400000, durationDays: days };
}
function eduParseDateTimeMs(v, isClose) {
  const s = String(v == null ? "" : v).trim();
  if (!s) return 0;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s);
  if (!m) return 0;
  const hasTime = !!m[4];
  const hh = hasTime ? Number(m[4]) : (isClose ? 23 : 0);
  const mm = hasTime ? Number(m[5]) : (isClose ? 59 : 0);
  const ss = hasTime ? Number(m[6] || 0) : (isClose ? 59 : 0);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), hh, mm, ss) - KST_MS + (isClose ? 999 : 0);
}
function eduDefaultSession(ms) {
  const d = new Date((ms === undefined ? Date.now() : ms) + KST_MS);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const y = t.getUTCFullYear();
  const yearStart = new Date(Date.UTC(y, 0, 1));
  const week = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
  return y + "-W" + String(week).padStart(2, "0");
}
function eduNormalizeLine(v) {
  const s = String(v == null ? "" : v).trim();
  if (!s) return "기타";
  if (s.indexOf("라인장") >= 0) return "라인장";
  if (s.indexOf("은도금") >= 0 || (s.indexOf("은") >= 0 && s.indexOf("도금") >= 0)) return "은도금";
  if (s.indexOf("무전해") >= 0) return "무전해";
  return "기타";
}
async function getEduApiUrl(env) {
  if (env && env.EDU_API_URL) return String(env.EDU_API_URL);
  if (env && env.CMTS_DATA && typeof env.CMTS_DATA.get === "function") {
    try {
      const s = validAuthorSourceUrl(await env.CMTS_DATA.get(DEFECT_AUTHORS_SOURCE_KEY));
      if (s) return s;
    } catch (e) {}
  }
  return "";
}
async function fetchEduJson(env, action) {
  const base = await getEduApiUrl(env);
  if (!base) return null;
  let target;
  try { target = new URL(base); target.searchParams.set("action", action); } catch (e) { return null; }
  let timer = null;
  try {
    const ctrl = new AbortController();
    timer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 8000);
    const res = await fetch(target.toString(), { method: "GET", redirect: "follow", headers: { "Accept": "application/json" }, signal: ctrl.signal });
    if (!res.ok) return null;
    const text = await res.text();
    let j; try { j = JSON.parse(text); } catch (e) { return null; }
    if (!j || j.ok === false) return null;
    return j;
  } catch (e) { return null; } finally { if (timer) clearTimeout(timer); }
}
function normEduConfig(raw) {
  const c = (raw && raw.config) || {};
  return {
    autoStudySchedule: eduTruthy(c.autoStudySchedule, true),
    studyManualOverride: eduTruthy(c.studyManualOverride, false),
    autoStudyStart: eduResolveStart(c),
    autoQuizSchedule: eduTruthy(c.autoQuizSchedule, true),
    quizManualOverride: eduTruthy(c.quizManualOverride, false),
    quizDurationDays: Math.max(1, Math.min(14, Number(c.quizDurationDays) || 2)),
    quizOpen: eduTruthy(c.quizOpen, false),
    quizOpenAt: String(c.quizOpenAt || "").trim(),
    quizCloseAt: String(c.quizCloseAt || "").trim(),
    session: String(c.session || "").trim(),
    examType: String(c.examType || "").trim(),
  };
}
function isEduOpenDay(cfg, at, today) {
  if (!(cfg.autoStudySchedule && !cfg.studyManualOverride)) return false;
  const start = cfg.autoStudyStart || EDU_AUTO_START_DEFAULT;
  if (today < start) return false;
  const y = Number(today.slice(0, 4)), mo = Number(today.slice(5, 7));
  const hit = eduMonthMondays(y, mo).find((m) => m.date === today);
  if (!hit || eduWeekRole(hit.nth) !== "edu") return false;
  return eduKstMsOf(hit.y, hit.m, hit.d, EDU_OPEN_HOUR) <= at;
}
function isEduExamOpenDay(cfg, at, today) {
  if (cfg.autoQuizSchedule && !cfg.quizManualOverride) {
    const y = Number(today.slice(0, 4)), mo = Number(today.slice(5, 7));
    const p = eduExamPeriodOfMonth(y, mo, cfg.quizDurationDays, cfg.autoStudyStart || EDU_AUTO_START_DEFAULT);
    if (p && p.openDate === today && p.openMs <= at) return true;
  }
  if (cfg.quizOpen) {
    const openMs = eduParseDateTimeMs(cfg.quizOpenAt, false);
    if (openMs && kstDateStr(openMs) === today) return true;
  }
  return false;
}
function buildExamCycleCandidate(cfg, at, today) {
  const autoQuiz = cfg.autoQuizSchedule && !cfg.quizManualOverride;
  const y = Number(today.slice(0, 4)), mo = Number(today.slice(5, 7));
  let autoActive = null, autoLast = null;
  if (autoQuiz) {
    for (let i = -2; i <= 2; i++) {
      let yy = y, mm = mo + i;
      while (mm < 1) { mm += 12; yy--; }
      while (mm > 12) { mm -= 12; yy++; }
      const p = eduExamPeriodOfMonth(yy, mm, cfg.quizDurationDays, cfg.autoStudyStart || EDU_AUTO_START_DEFAULT);
      if (!p) continue;
      if (p.openMs <= at && at < p.closeMs) autoActive = p;
      else if (p.closeMs <= at && (!autoLast || p.closeMs > autoLast.closeMs)) autoLast = p;
    }
  }
  if (!autoQuiz && cfg.quizOpen) {
    const openMs = eduParseDateTimeMs(cfg.quizOpenAt, false);
    const closeMs = eduParseDateTimeMs(cfg.quizCloseAt, true);
    const sess = cfg.session || eduDefaultSession(at);
    return {
      key: "manual:" + sess + ":" + cfg.quizOpenAt + ":" + cfg.quizCloseAt,
      label: sess, session: sess, openMs: openMs || 0, closeMs: closeMs || 0,
      active: (!openMs || at >= openMs) && (!closeMs || at <= closeMs), manual: true,
    };
  }
  if (autoActive) return { key: "auto:" + autoActive.monthKey, label: autoActive.monthKey, session: autoActive.monthKey, openMs: autoActive.openMs, closeMs: autoActive.closeMs, active: true, manual: false };
  if (autoLast) return { key: "auto:" + autoLast.monthKey, label: autoLast.monthKey, session: autoLast.monthKey, openMs: autoLast.openMs, closeMs: autoLast.closeMs, active: false, manual: false };
  return null;
}
function fmtExamScore(n) { const v = Math.round((Number(n) || 0) * 10) / 10; return String(v); }

// 08:00 KST — 교육일·시험일 팀원(role === "member") 전용 알림. 일반 날짜에는 보내지 않는다.
async function runEduDayAlert(env, at, today) {
  try {
    const stateKey = "edu_0800:" + today;
    if (await getNotifyState(env, stateKey)) return { sent: false, reason: "already_sent" };
    const cfg = normEduConfig(await fetchEduJson(env, "config"));
    const isEdu = isEduOpenDay(cfg, at, today);
    const isExam = isEduExamOpenDay(cfg, at, today);
    if (!isEdu && !isExam) return { sent: false, reason: "not_edu_or_exam_day", isEdu, isExam };
    let title, body;
    if (isExam && isEdu) {
      title = "[TEAM 4] 오늘 도금 교육·시험";
      body = "오늘 도금 교육이 열렸고 시험이 시작되었습니다. EDU 탭에서 확인해 주세요.";
    } else if (isExam) {
      title = "[TEAM 4 시험] 오늘 시험이 시작되었습니다";
      body = "오늘 월간/통합 시험이 시작되었습니다. 마감 전 EDU 탭에서 응시해 주세요.";
    } else {
      title = "[TEAM 4 교육] 오늘 도금 교육이 열렸습니다";
      body = "앱의 EDU 탭에서 확인해 주세요.";
    }
    const out = await sendMemberOnly(env, title, body, { url: "/?tab=edu", tag: "team4-edu-0800-" + today, type: "edu_0800" });
    if (!out.memberCount) return { sent: false, reason: "no_member_sub", isEdu, isExam };
    if (out.sent > 0) {
      await setNotifyState(env, stateKey, { sent: true, isEdu, isExam, at: new Date(at).toISOString() });
      await addPushHistory(env, { kind: "edu0800", title, body, sent: out.sent, failed: out.failed, excluded_admin: out.adminCount, member_count: out.memberCount });
    }
    return { sent: out.sent > 0, title, isEdu, isExam, sentCount: out.sent, failed: out.failed, memberCount: out.memberCount };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

// 매 크론 틱 — 시험 기간이 끝났거나 모든 인원이 응시를 마치면 관리자에게 1회 브리핑 (총 응시/미응시/개인 점수)
async function runExamBriefingCheck(env, at, today) {
  try {
    const cfgRaw = await fetchEduJson(env, "config");
    if (!cfgRaw) return { sent: false, reason: "edu_unavailable" };
    const cfg = normEduConfig(cfgRaw);
    let cycle = buildExamCycleCandidate(cfg, at, today);
    if (cycle && cycle.active && cycle.manual) {
      const live = await getNotifyState(env, "edu_exam_live");
      if (!live || live.key !== cycle.key) await setNotifyState(env, "edu_exam_live", cycle);
    }
    if (!cycle) {
      // 수동 시험이 관리자에 의해 닫힌(quizOpen=false) 뒤에도 직전 회차를 이어서 평가 (닫힘 = 시험 종료)
      const live = await getNotifyState(env, "edu_exam_live");
      if (live && live.key && live.manual) cycle = Object.assign({}, live, { active: false, closedByAdmin: true });
    }
    if (!cycle) return { sent: false, reason: "no_exam" };
    if (cycle.openMs && at < cycle.openMs) return { sent: false, reason: "before_exam_start" };
    if (!cycle.active && !cycle.manual && at < (Number(cycle.closeMs) || 0)) return { sent: false, reason: "before_exam_end" };
    const briefKey = "edu_exam_briefed:" + cycle.key;
    if (await getNotifyState(env, briefKey)) return { sent: false, reason: "already_briefed" };
    const periodEnded = !!cycle.closedByAdmin || (!!cycle.closeMs && at >= cycle.closeMs);
    const session = String(cycle.session || "").trim();
    const [rosterRes, listRes] = await Promise.all([fetchEduJson(env, "roster"), fetchEduJson(env, "list")]);
    if (!rosterRes || !Array.isArray(rosterRes.roster)) return { sent: false, reason: "roster_unavailable" };
    const roster = rosterRes.roster.filter((r) => r && String(r.name || "").trim());
    if (!roster.length) return { sent: false, reason: "empty_roster" };
    const results = (listRes && Array.isArray(listRes.results)) ? listRes.results : [];
    const latest = new Map();
    for (const r of results) {
      if (!r) continue;
      if (session && String(r.session || "") !== session) continue;
      const nm = String(r.name || "").trim();
      if (!nm) continue;
      const k = nm + "|" + eduNormalizeLine(r.line);
      const prev = latest.get(k);
      if (!prev || String(r.timestamp || "") >= String(prev.timestamp || "")) latest.set(k, r);
    }
    const rows = roster.map((m) => {
      const nm = String(m.name || "").trim();
      const ln = eduNormalizeLine(m.line);
      let rec = latest.get(nm + "|" + ln) || null;
      if (!rec) { for (const [k, v] of latest.entries()) { if (k.indexOf(nm + "|") === 0) { rec = v; break; } } }
      return { name: nm, line: ln, rec };
    });
    const submittedRows = rows.filter((x) => x.rec);
    const absent = rows.filter((x) => !x.rec).map((x) => x.name);
    const allDone = rows.length > 0 && absent.length === 0;
    if (!allDone && !periodEnded) {
      return { sent: false, reason: "in_progress", submitted: submittedRows.length, total: rows.length };
    }
    const adminSubs = await getPushSubsByRole(env, "admin");
    if (!adminSubs.length) return { sent: false, reason: "no_admin_sub" };
    const header = allDone ? "시험 완료 브리핑 (전원 응시)" : "시험 마감 브리핑";
    const title = header + (cycle.label ? " · " + cycle.label : "");
    const scores = submittedRows.map((x) => x.name + " " + fmtExamScore(x.rec.score) + "점");
    const avg = submittedRows.length ? (submittedRows.reduce((s, x) => s + (Number(x.rec.score) || 0), 0) / submittedRows.length) : 0;
    const body = [
      "응시: " + submittedRows.length + " / " + rows.length + "명" + (submittedRows.length ? " · 평균 " + fmtExamScore(avg) + "점" : ""),
      "미응시: " + (absent.length ? absent.join(", ") : "없음"),
      "개인 점수: " + (scores.length ? scores.join(" · ") : "없음"),
    ].join("\n");
    const payload = {
      title, body, url: "/?tab=edu", tag: "team4-exam-briefing", type: "exam_briefing",
      icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
    };
    const results2 = await sendPushToSubs(env, adminSubs, payload);
    const sent = results2.filter((r) => r.ok).length;
    if (!sent) return { sent: false, reason: "push_failed" };
    await setNotifyState(env, briefKey, { sent: true, at: new Date(at).toISOString(), allDone, submitted: submittedRows.length, total: rows.length });
    if (cycle.manual) {
      const live = await getNotifyState(env, "edu_exam_live");
      if (live && live.key === cycle.key) await setNotifyState(env, "edu_exam_live", Object.assign({}, live, { active: false, briefed: true }));
    }
    await addPushHistory(env, { kind: "exambrief", title, body, sent, failed: results2.length - sent, excluded_admin: 0, member_count: 0 });
    return { sent: true, title, body, allDone, submitted: submittedRows.length, total: rows.length, absentCount: absent.length, sentCount: sent };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

/* ---------- 매일 07:00 KST 달력 일정 알림 (관리자 + 라인장 전용 · 일반 팀원 제외 · 하루 1회) ---------- */
function buildCalendarDayPushPayload(events, dateStr) {
  const mmdd = dateStr.slice(5, 7) + "/" + dateStr.slice(8, 10);
  const shortMd = (ds) => ds.slice(5, 7) + "/" + ds.slice(8, 10);
  const count = events.length;
  const title = "📅 오늘(" + mmdd + ") 일정 " + count + "건";
  const lines = events.slice(0, 6).map((ev) => {
    const t = ev.event_time ? ev.event_time + " " : "";
    const end = ev.end_date || ev.event_date;
    const rangeTxt = (end && end > ev.event_date) ? " (" + shortMd(ev.event_date) + "~" + shortMd(end) + ")" : "";
    return t + ev.title + rangeTxt + (ev.author ? " · " + ev.author : "");
  });
  if (count > 6) lines.push("외 " + (count - 6) + "건");
  return {
    title,
    body: lines.join("\n"),
    url: "/?open=calendar&date=" + dateStr,
    tag: "team4-calendar-" + dateStr,
    icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
    type: "calendar", date: dateStr,
  };
}
async function runCalendarDayAlert(env, at, today) {
  try {
    if (!dbReady(env)) return { sent: false, reason: "no_db" };
    if (!(await ensureCalendarSchema(env))) return { sent: false, reason: "no_schema" };
    const cfg = await getPushConfig(env);
    if (cfg.enabled === false) return { sent: false, reason: "disabled" };
    const stateKey = "calendar_0700:" + today;
    if (await getNotifyState(env, stateKey)) return { sent: false, reason: "already_notified", date: today };
    // 기간 일정 포함: 오늘이 시작일~종료일 안에 있는 모든 일정 (시작일 <= 오늘 AND (종료일|시작일) >= 오늘)
    const res = await env.DB.prepare("SELECT * FROM team_calendar_events WHERE event_date <= ? AND COALESCE(NULLIF(end_date, ''), event_date) >= ? ORDER BY CASE WHEN event_time = '' THEN 1 ELSE 0 END ASC, event_time ASC, event_date ASC, id ASC").bind(today, today).all();
    const events = ((res && res.results) || []).map(normalizeCalendarEvent).filter(Boolean);
    if (!events.length) {
      await setNotifyState(env, stateKey, { sent: false, reason: "no_events", count: 0, at: new Date(at).toISOString() });
      return { sent: false, reason: "no_events", count: 0 };
    }
    // 발송 대상: 관리자(admin) + 라인장(lead)만. 일반 팀원(member)은 절대 포함하지 않는다.
    const subs = await readPushSubs(env);
    const targets = subs.filter((s) => s.role === "admin" || s.role === "lead");
    if (!targets.length) {
      await setNotifyState(env, stateKey, { sent: false, reason: "no_target_sub", count: events.length, at: new Date(at).toISOString() });
      return { sent: false, reason: "no_target_sub", count: events.length };
    }
    const payload = buildCalendarDayPushPayload(events, today);
    const results = await sendPushToSubs(env, targets, payload);
    const sent = results.filter((r) => r.ok).length;
    await setNotifyState(env, stateKey, { sent: sent > 0, count: events.length, at: new Date(at).toISOString(), title: payload.title });
    await setAppSetting(env, APP_SETTING_LAST_CAL, today);
    await addPushHistory(env, { kind: "calendar0700", title: payload.title, body: payload.body, sent, failed: results.length - sent, excluded_admin: 0, member_count: 0 });
    return { sent: sent > 0, sentCount: sent, count: events.length, title: payload.title, body: payload.body, roles: targets.map((s) => s.role) };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

// 2026-12-29.12: 앱 업데이트는 Web Push 를 보내지 않는다(관리자·라인장·팀원 누구에게도 0건) —
// notify_state 'app_update:last_version' 이 현재 TEAM4_VERSION 과 다르면 버전을 기록하고,
// push_history(kind='app_update') 공지 행만 남겨 앱 '공지' 팝업의 업데이트 탭(NEW 배지·하단 토스트)에서만 보이게 한다.
async function runAppUpdateAlert(env) {
  const KEY = "app_update:last_version";
  try {
    const prev = await getNotifyState(env, KEY);
    const prevVer = prev && typeof prev === "object" ? String(prev.version || "") : String(prev || "");
    // 2026-12-30.16: 같은 버전이라도 업데이트 요약(TEAM4_UPDATE_NOTE)이 바뀌었으면 공지(업데이트 탭)를 한 번 더 기록한다 — 여전히 푸시 0건
    const prevNote = prev && typeof prev === "object" ? String(prev.note || "") : "";
    if (prevVer === TEAM4_VERSION && prevNote === TEAM4_UPDATE_NOTE) return { sent: false, reason: "same_version", version: TEAM4_VERSION };
    await setNotifyState(env, KEY, { version: TEAM4_VERSION, note: TEAM4_UPDATE_NOTE, at: Date.now() });
    const title = "🆕 TEAM 4 업데이트 (" + TEAM4_VERSION + ")";
    const body = TEAM4_UPDATE_NOTE + " · 앱을 다시 열어 주세요.";
    try { await addPushHistory(env, { kind: "app_update", title, body, sent: 0, failed: 0, excluded_admin: 0, member_count: 0 }); } catch (e) {}
    return { sent: false, reason: "notice_only", notice: true, noticeTitle: title, version: TEAM4_VERSION, prev: prevVer || null, title, body, sentCount: 0 };
  } catch (e) {
    return { sent: false, reason: "error", error: String((e && e.message) || e) };
  }
}

// 크론(*/5) 1회 호출: 07:00 달력 일정(관리자·라인장) · 08:00 교육·시험일 팀원 알림 · 시험 브리핑 · 앱 업데이트 알림 (18:30 통합 브리핑은 2026-12-30.18 폐기)
async function runAutomatedNotifications(env, at) {
  const hh = kstHour(at), mi = kstMinute(at), today = kstDateStr(at);
  const out = {};
  out.appUpdate = await runAppUpdateAlert(env);
  // 07:00~07:29 첫 틱에 1회만 — notify_state(calendar_0700:날짜)로 중복 방지
  if (hh === 7 && mi < 30) out.calendar0700 = await runCalendarDayAlert(env, at, today);
  if (hh === 8 && mi < 5) out.edu0800 = await runEduDayAlert(env, at, today);
  // 2026-12-30.18: 18:30 통합 브리핑 크론 폐기(로딩바 확정 버튼 즉시 알림으로 대체)
  out.examBriefing = await runExamBriefingCheck(env, at, today);
  return out;
}

// (레거시) 예전 both_ready/시간지정 브리핑 — 2026-12-28.7부터 로딩바 알림 + 18:30 통합 브리핑이 대신한다.
async function maybeSendEntryPush(env, dateStr) { return { sent: false, reason: "replaced_by_loadingbar_alert" }; }
async function runScheduledPush(env, nowMs) { return { sent: false, reason: "replaced_by_1830_briefing" }; }

/* ============================================================
   2026-12-29.6: 약품투입 탭 — 용액분석 · 건욕/반건욕 · 보충/투입/이슈 (D1 chem_*)
   - chem_tanks : 탱크 메타(부피·초기 건욕일·건욕 주기·기본 약품 등)
   - chem_items : 탱크별 분석항목(규격/관리 상·하한·목표값·약품명)
   - chem_analyses : 분석값(날짜별 · UNIQUE(line,tank,item,date) 업서트 · source mes|manual)
   - chem_events : 건욕·반건욕·보충·투입·이슈 기록(투입량+단위 포함)
   시드: 은도금 15탱크(b03..b62) · 39항목 — 검증된 solutionCards 키에서 추출(개인정보·비밀 없음)
   ============================================================ */
const CHEM_LINES = ["silver", "electroless"];
const CHEM_EVENT_TYPES = ["bath", "half_bath", "replenish", "dose", "issue", "rinse_bath"];
// 이벤트(투입량) 단위는 말/L/kg/g/mL/EA(+%)만, 분석항목 단위는 g/L·ppm·%·mils/... 등도 허용
const CHEM_UNIT_CANON = { "말": "말", l: "L", kg: "kg", g: "g", ml: "mL", ea: "EA", "%": "%" };
const CHEM_SEED_AT = "2026-12-29T00:00:00.000Z";
const CHEM_SEED_TANKS_SILVER = ["b03","b06","b09","b11","b14","b16","b19","b20","b21","b22","b50","b53","b56","b59","b62"];
const CHEM_SEED_ITEMS_SILVER = [
  ["b03","Al","g/L"],
  ["b03","Etchrate","mils/surfaces/hours"],
  ["b06","Al","g/L"],
  ["b06","Cu","g/L"],
  ["b06","HNO3","g/L"],
  ["b09","Al","ppm"],
  ["b09","Free NaCN","g/L"],
  ["b09","Substar ZN-3","%"],
  ["b11","60% HNO3","mL/L"],
  ["b11","Zn","ppm"],
  ["b14","Al","ppm"],
  ["b14","Free NaCN","g/L"],
  ["b14","Substar ZN-3","%"],
  ["b16","Cu metal","g/L"],
  ["b16","Free NaCN","g/L"],
  ["b16","KOH","g/L"],
  ["b16","Na2CO3","g/L"],
  ["b19","AgCN","g/L"],
  ["b19","KCN","g/L"],
  ["b20","AgCN","g/L"],
  ["b20","K2CO3","g/L"],
  ["b20","KCN","g/L"],
  ["b21","Ag","g/L"],
  ["b21","Free KCN","g/L"],
  ["b22","Ag","g/L"],
  ["b22","Free KCN","g/L"],
  ["b50","DP100","g/L"],
  ["b50","Free NaCN","g/L"],
  ["b53","Fe","g/L"],
  ["b53","TOP-SAN","g/L"],
  ["b56","AT-164","g/L"],
  ["b56","Cu","g/L"],
  ["b56","H2SO4","mL/L"],
  ["b59","Cu","ppm"],
  ["b59","Fe","g/L"],
  ["b59","HCl","g/L"],
  ["b59","NiCl2","g/L"],
  ["b62","Ag","g/L"],
  ["b62","Free KCN","g/L"],
];
const CHEM_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS chem_tanks (tank_key TEXT PRIMARY KEY, line_id TEXT NOT NULL DEFAULT 'silver', tank_no TEXT NOT NULL DEFAULT '', tank_name TEXT NOT NULL DEFAULT '', tank_volume_l REAL, initial_bath_date TEXT NOT NULL DEFAULT '', bath_cycle_days INTEGER, max_partial_drain_pct REAL, default_chemical TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT '', display_name TEXT NOT NULL DEFAULT '', sort_order INTEGER, is_hidden INTEGER NOT NULL DEFAULT 0)",
  "CREATE INDEX IF NOT EXISTS idx_chem_tanks_line ON chem_tanks(line_id, tank_no)",
  "CREATE TABLE IF NOT EXISTS chem_items (item_key TEXT PRIMARY KEY, tank_key TEXT NOT NULL DEFAULT '', line_id TEXT NOT NULL DEFAULT 'silver', item_name TEXT NOT NULL DEFAULT '', unit TEXT NOT NULL DEFAULT '', spec_min REAL, spec_max REAL, control_min REAL, control_max REAL, target_value REAL, chemical_name TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT '', control_line REAL, sort_order INTEGER)",
  "CREATE INDEX IF NOT EXISTS idx_chem_items_tank ON chem_items(tank_key, line_id)",
  "CREATE TABLE IF NOT EXISTS chem_analyses (id INTEGER PRIMARY KEY AUTOINCREMENT, line_id TEXT NOT NULL DEFAULT 'silver', tank_no TEXT NOT NULL DEFAULT '', item_name TEXT NOT NULL DEFAULT '', unit TEXT NOT NULL DEFAULT '', measured_at TEXT NOT NULL DEFAULT '', value REAL NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT 'mes', imported_at TEXT NOT NULL DEFAULT '', UNIQUE(line_id, tank_no, item_name, measured_at))",
  "CREATE INDEX IF NOT EXISTS idx_chem_analyses_lookup ON chem_analyses(line_id, tank_no, measured_at)",
  "CREATE TABLE IF NOT EXISTS chem_events (id TEXT PRIMARY KEY, line_id TEXT NOT NULL DEFAULT 'silver', tank_key TEXT NOT NULL DEFAULT '', tank_no TEXT NOT NULL DEFAULT '', event_type TEXT NOT NULL DEFAULT 'dose', event_date TEXT NOT NULL DEFAULT '', chemical_name TEXT NOT NULL DEFAULT '', amount REAL, unit TEXT NOT NULL DEFAULT '', memo TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT '')",
  "CREATE INDEX IF NOT EXISTS idx_chem_events_date ON chem_events(line_id, tank_no, event_date)",
  "CREATE INDEX IF NOT EXISTS idx_chem_events_tankkey ON chem_events(tank_key, event_date)",
  "CREATE TABLE IF NOT EXISTS chem_links (id INTEGER PRIMARY KEY AUTOINCREMENT, line_id TEXT NOT NULL DEFAULT 'silver', from_tank TEXT NOT NULL DEFAULT '', to_tank TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT '', UNIQUE(line_id, from_tank, to_tank))",
  "CREATE INDEX IF NOT EXISTS idx_chem_links_line ON chem_links(line_id, sort_order)",
  // 2026-12-30.6: 은판 무게 기록(날짜별 1건 UNIQUE) — 사용량은 직전(과거) 날짜 total_kg(없으면 weight_kg) − 현재 weight_kg 로 계산
  "CREATE TABLE IF NOT EXISTS silver_plate_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, log_date TEXT NOT NULL UNIQUE, weight_kg REAL NOT NULL, added_kg REAL, total_kg REAL, note TEXT NOT NULL DEFAULT '', author TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_silver_plate_logs_date ON silver_plate_logs(log_date)",
];
/* 2026-12-30.6: 은판 무게 기록 초기 시드 25건(사진 2026-12-30 이관) — INSERT OR IGNORE 라 기존 행을 덮지 않는다 */
const SILVER_PLATE_SEED_AT = "2026-12-30T00:00:00.000Z";
const CHEM_SILVER_PLATE_SEED = [
  ["2026-12-10", 17.72, null, null, ""],
  ["2026-11-30", 23.88, null, null, ""],
  ["2026-11-20", 15.91, null, 26.28, "은판 추가 9.25kg / 자투리 1.12kg, 총 26.28kg"],
  ["2026-11-10", 10.36, 20.06, 30.42, "도금조 추가 20.06kg, 총 30.42kg"],
  ["2026-10-30", 14.11, null, null, ""],
  ["2026-10-20", 18.87, null, null, ""],
  ["2026-10-10", 20.84, null, null, ""],
  ["2026-10-01", 22.81, null, 38.48, "도금조 9ea, 총 은판무게 38.48"],
  ["2026-09-20", 39.94, null, null, ""],
  ["2026-09-10", 42.66, null, null, ""],
  ["2026-08-28", 48.03, null, null, ""],
  ["2026-08-21", 49.71, null, null, ""],
  ["2026-08-10", 54.74, null, null, "은판추가 8장"],
  ["2026-07-27", 33.95, null, null, ""],
  ["2026-07-20", 38.33, null, null, ""],
  ["2026-07-06", 45.362, null, null, ""],
  ["2026-06-24", 49.832, null, null, "은판추가 7장"],
  ["2026-06-15", 31.158, null, null, ""],
  ["2026-06-08", 34.184, null, null, ""],
  ["2026-06-01", 37.014, null, null, ""],
  ["2026-05-25", 39.55, null, null, ""],
  ["2026-05-15", 41.992, null, null, ""],
  ["2026-05-08", 46.302, null, null, ""],
  ["2026-04-29", 49.912, null, null, "은판추가 10장"],
  ["2026-04-01", 36.23, null, null, ""]
];
/* 2026-12-30.6: 용액관리지시서 6장(2026-12-21~24) 기준 규격 전수 대조 교정 — 멱등 UPDATE(현재값과 다를 때만)
   · AG-B16 동 도금: Free NaCN 0~1 → 3~8 (지시서 3~8, 괄호 3~6) · CuCN 50 g/L(단일 목표·관리기준, 범위 없음) · NaCN 15~90 신규
   · AG-B20 은 도금: AgCN 50~70 → 30~70 · KCN(Free KCN) 50~70 → 50~150
   · NN1-B05 염산 산세: HCl 15~20 → 5~10 · 나머지(b06·b03·b19·b59·nn1-b08)는 지시서와 일치 확인 */
const CHEM_SPEC_CORRECTIONS = [
  { tank_no: "nn1-b05", item_name: "HCl", unit: "%", spec_min: 5, spec_max: 10 },
  { tank_no: "b16", item_name: "Free NaCN", unit: "g/L", spec_min: 3, spec_max: 8 },
  { tank_no: "b20", item_name: "AgCN", unit: "g/L", spec_min: 30, spec_max: 70 },
  { tank_no: "b20", item_name: "KCN", unit: "g/L", spec_min: 50, spec_max: 150 }
];
const CHEM_SPEC_ADD_ITEMS = [
  { tank_no: "b16", line_id: "silver", item_name: "NaCN", unit: "g/L", spec_min: 15, spec_max: 90, control_line: null, target_value: null },
  { tank_no: "b16", line_id: "silver", item_name: "CuCN", unit: "g/L", spec_min: null, spec_max: null, control_line: 50, target_value: 50 }
];
let chemSchemaReady = false;
let chemSchemaPromise = null;

function chemSlug(s) { return String(s === null || s === undefined ? "" : s).trim().toLowerCase().replace(/\s+/g, " "); }
function normChemLine(v) {
  const s = chemSlug(v);
  if (s === "silver" || s === "은도금" || s === "ag") return "silver";
  if (s === "electroless" || s === "electroless_nickel" || s === "electroless-nickel" || s === "무전해" || s === "무전해니켈" || s === "el") return "electroless";
  return "";
}
// MES tankNo("cte-ag1-b03") → 짧은 탱크 번호("b03"). 짧은 값은 그대로 둔다.
// 2026-12-29.6: 무전해니켈 "cte-nn1-b01" 이 은도금 "b01" 과 겹치지 않게 "nn1-b01" 로 접두사를 유지한다.
function normChemTankNo(raw) {
  const s = chemSlug(raw);
  if (!s) return "";
  if (/^nn1-b\d{1,4}$/.test(s)) return s;   // 이미 정규화된 무전해 탱크 번호는 그대로 유지(멱등)
  if (s.startsWith("cte-ag1-")) {
    const last = s.slice("cte-ag1-".length).replace(/[^a-z0-9_-]/g, "").slice(0, 20);
    if (!last) return "";
    return /^b/.test(last) ? last : ("b" + last);
  }
  if (s.startsWith("cte-nn1-")) {
    const last = s.slice("cte-nn1-".length).replace(/[^a-z0-9_-]/g, "").slice(0, 20);
    if (!last) return "";
    return ("nn1-" + last).slice(0, 24);
  }
  const m = /(?:^|[-_])([a-z]{1,2}\d{1,4})$/.exec(s);
  if (m && s.length > m[1].length) return m[1];
  return s.replace(/[^a-z0-9_-]/g, "").slice(0, 24);
}
function chemTankKey(tankNo) { return "v2||" + normChemTankNo(tankNo); }
function chemItemKey(tankNo, itemName, unit) { return "v2||" + normChemTankNo(tankNo) + "||" + chemSlug(itemName) + "||" + chemSlug(unit); }
function chemAddDays(dateStr, delta) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  if (!m) return "";
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + Number(delta)));
  return d.toISOString().slice(0, 10);
}
function chemCanonUnit(v) {
  const s = String(v === null || v === undefined ? "" : v).trim();
  if (!s) return "";
  const c = CHEM_UNIT_CANON[s.toLowerCase()];
  return c || null;
}
// 분석값·항목 단위용(관대): g/L·mg/L·mL/L·ppm·%·mils/surfaces/hours 등 허용
function chemCanonAnyUnit(v) {
  const s = String(v === null || v === undefined ? "" : v).trim();
  if (!s) return "";
  const low = s.toLowerCase().replace(/\s+/g, " ");
  if (CHEM_UNIT_CANON[low]) return CHEM_UNIT_CANON[low];
  if (low === "g/l") return "g/L";
  if (low === "mg/l") return "mg/L";
  if (low === "ml/l") return "mL/L";
  if (low === "ppm") return "ppm";
  if (low === "mils/sufaces/hours" || low === "mils/surfaces/hours") return "mils/surfaces/hours";
  if (/^[a-z0-9%./_-]{1,16}$/i.test(s)) return s.slice(0, 16);
  return null;
}
function chemNumOrNull(v) {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function chemIntOrNull(v) {
  const n = chemNumOrNull(v);
  return n === null ? null : Math.round(n);
}
function chemEventId() { return "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8); }

async function ensureChemSchema(env) {
  if (!dbReady(env)) return false;
  if (chemSchemaReady) return true;
  if (!chemSchemaPromise) {
    chemSchemaPromise = (async () => {
      for (const sql of CHEM_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-29.6: 기존 DB(초기 chem_tanks)에 관리자 배치·명칭 컬럼이 없으면 추가 (이미 있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE chem_tanks ADD COLUMN display_name TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      try { await env.DB.prepare("ALTER TABLE chem_tanks ADD COLUMN sort_order INTEGER").run(); } catch (e) {}
      // 2026-12-29.9: 관리자 숨김(메인 페이지에서 숨김) 컬럼 — 없으면 추가(멱등)
      try { await env.DB.prepare("ALTER TABLE chem_tanks ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      // 2026-12-29.10: 관리 기준 수치 1개(항목별 · 빨간 점선) 컬럼 — 없으면 추가(멱등)
      try { await env.DB.prepare("ALTER TABLE chem_items ADD COLUMN control_line REAL").run(); } catch (e) {}
      // 2026-12-29.17: 분석항목 표시 순서(탱크별 · 길게 눌러 드래그 · 전원 공유) 컬럼 — 없으면 추가(멱등)
      try { await env.DB.prepare("ALTER TABLE chem_items ADD COLUMN sort_order INTEGER").run(); } catch (e) {}
      // 2026-12-30.6: 약품명(chem_name) · 탱크 그룹(group_name) 컬럼 — 기존 데이터 무손실 안전 마이그레이션(멱등)
      try { await env.DB.prepare("ALTER TABLE chem_events ADD COLUMN chem_name TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      try { await env.DB.prepare("ALTER TABLE chem_tanks ADD COLUMN group_name TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      // 시드(멱등): 은도금 15탱크 + 39항목 — INSERT OR IGNORE 로 기존 값(메모·부피 등)을 덮지 않는다.
      const tankVals = CHEM_SEED_TANKS_SILVER.map((no) => {
        const key = chemTankKey(no);
        return "('" + key.replace(/'/g, "''") + "','silver','" + no + "','cte-ag1-" + no + "','" + CHEM_SEED_AT + "')";
      }).join(",");
      await env.DB.prepare("INSERT OR IGNORE INTO chem_tanks (tank_key, line_id, tank_no, tank_name, updated_at) VALUES " + tankVals).run();
      const itemVals = CHEM_SEED_ITEMS_SILVER.map(([no, name, unit]) => {
        const ik = chemItemKey(no, name, unit);
        const tk = chemTankKey(no);
        return "('" + ik.replace(/'/g, "''") + "','" + tk + "','silver','" + name.replace(/'/g, "''") + "','" + unit.replace(/'/g, "''") + "','" + CHEM_SEED_AT + "')";
      }).join(",");
      await env.DB.prepare("INSERT OR IGNORE INTO chem_items (item_key, tank_key, line_id, item_name, unit, updated_at) VALUES " + itemVals).run();
      // 2026-12-30.12: 은판 무게 기록 단순화 — 특이사항(note) 삭제 · 초기 시드는 note '' 로만 넣는다
      for (const [d, w, add, tot] of CHEM_SILVER_PLATE_SEED) {
        await env.DB.prepare("INSERT OR IGNORE INTO silver_plate_logs (log_date, weight_kg, added_kg, total_kg, note, author, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)")
          .bind(d, w, add, tot, "", "", SILVER_PLATE_SEED_AT, SILVER_PLATE_SEED_AT).run();
      }
      // 2026-12-30.12: 기존 25건의 note(특이사항) 일괄 '' 로 초기화 — 무게·추가·총무게·날짜는 그대로 (1회만, app_settings 플래그)
      try {
        const spCleared = await getAppSetting(env, "silver_plate_note_cleared_v1");
        if (spCleared !== "1") {
          try { await env.DB.prepare("UPDATE silver_plate_logs SET note = '' WHERE note <> ''").run(); } catch (e) {}
          try { await setAppSetting(env, "silver_plate_note_cleared_v1", "1"); } catch (e) {}
        }
      } catch (e) {}
      // 2026-12-30.6: 용액관리지시서 6장 기준 규격 교정(멱등 · 현재값과 다를 때만 UPDATE) + 누락 항목 2개(CuCN·NaCN) 추가
      const corrAt = nowIso();
      for (const c of CHEM_SPEC_CORRECTIONS) {
        const ik = chemItemKey(c.tank_no, c.item_name, c.unit);
        await env.DB.prepare("UPDATE chem_items SET spec_min = ?, spec_max = ?, updated_at = ? WHERE item_key = ? AND (spec_min IS NOT ? OR spec_max IS NOT ?)")
          .bind(c.spec_min, c.spec_max, corrAt, ik, c.spec_min, c.spec_max).run();
      }
      for (const a of CHEM_SPEC_ADD_ITEMS) {
        const ik = chemItemKey(a.tank_no, a.item_name, a.unit);
        const tk = chemTankKey(a.tank_no);
        await env.DB.prepare("INSERT OR IGNORE INTO chem_items (item_key, tank_key, line_id, item_name, unit, spec_min, spec_max, control_line, target_value, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
          .bind(ik, tk, a.line_id, a.item_name, a.unit, a.spec_min, a.spec_max, a.control_line, a.target_value, corrAt).run();
      }
      chemSchemaReady = true;
      return true;
    })().catch((e) => { chemSchemaPromise = null; throw e; });
  }
  return chemSchemaPromise;
}

function normalizeChemTank(r) {
  if (!r) return null;
  return {
    tank_key: String(r.tank_key || ""),
    line_id: String(r.line_id || "silver"),
    tank_no: String(r.tank_no || ""),
    tank_name: String(r.tank_name || ""),
    tank_volume_l: r.tank_volume_l === null || r.tank_volume_l === undefined ? null : Number(r.tank_volume_l),
    initial_bath_date: String(r.initial_bath_date || ""),
    bath_cycle_days: r.bath_cycle_days === null || r.bath_cycle_days === undefined ? null : Number(r.bath_cycle_days),
    max_partial_drain_pct: r.max_partial_drain_pct === null || r.max_partial_drain_pct === undefined ? null : Number(r.max_partial_drain_pct),
    default_chemical: String(r.default_chemical || ""),
    notes: String(r.notes || ""),
    display_name: String(r.display_name || ""),
    sort_order: r.sort_order === null || r.sort_order === undefined ? null : Number(r.sort_order),
    is_hidden: !!Number(r.is_hidden),
    // 2026-12-30.6: 탱크 그룹(같은 그룹끼리만 메인 연결선) — 없으면 ''
    group_name: String(r.group_name || ""),
    updated_at: String(r.updated_at || ""),
  };
}
function normalizeChemItem(r) {
  if (!r) return null;
  const tkParts = String(r.tank_key || "").split("||");
  return {
    item_key: String(r.item_key || ""),
    tank_key: String(r.tank_key || ""),
    tank_no: String(r.tank_no || (tkParts.length >= 2 ? tkParts[1] : "")),
    line_id: String(r.line_id || "silver"),
    item_name: String(r.item_name || ""),
    unit: String(r.unit || ""),
    spec_min: r.spec_min === null || r.spec_min === undefined ? null : Number(r.spec_min),
    spec_max: r.spec_max === null || r.spec_max === undefined ? null : Number(r.spec_max),
    control_min: r.control_min === null || r.control_min === undefined ? null : Number(r.control_min),
    control_max: r.control_max === null || r.control_max === undefined ? null : Number(r.control_max),
    target_value: r.target_value === null || r.target_value === undefined ? null : Number(r.target_value),
    chemical_name: String(r.chemical_name || ""),
    updated_at: String(r.updated_at || ""),
    control_line: r.control_line === null || r.control_line === undefined || r.control_line === "" ? null : Number(r.control_line),
    // 2026-12-29.17: 탱크별 분석항목 표시 순서(없으면 null → item_key 순)
    sort_order: r.sort_order === null || r.sort_order === undefined || r.sort_order === "" ? null : Number(r.sort_order),
  };
}
/* 2026-12-30.6: 용액 분석 경고등/이탈 판정 단일 규칙 (프론트 index.html chemSpecStatus 와 동일)
   · 유효 상한 = max(spec_max, control_line) — 둘 다 있을 때 control_line 이 규격상보다 바깥이면 그 값까지 정상
   · 유효 하한 = min(spec_min, control_line) — 둘 다 있을 때 control_line 이 규격하보다 바깥이면 그 값까지 정상
   · control_line 이 규격 안쪽이면 기존대로 spec_min~spec_max 유지 · 경계값(=상한, =하한)은 정상 · 규격이 아예 없으면 na(—) */
function chemSpecStatus(item, value) {
  const bnd = (x) => (x === null || x === undefined || x === "" ? NaN : Number(x));
  let sMin = bnd(item && item.spec_min);
  let sMax = bnd(item && item.spec_max);
  const ctrl = bnd(item && item.control_line);
  if (Number.isFinite(ctrl)) {
    if (Number.isFinite(sMax)) sMax = Math.max(sMax, ctrl);
    if (Number.isFinite(sMin)) sMin = Math.min(sMin, ctrl);
  }
  const val = Number(value);
  if (Number.isFinite(val)) {
    if (Number.isFinite(sMax) && val > sMax) return { cls: "out-spec", dir: "high", label: "▲ 규격이탈", out: true };
    if (Number.isFinite(sMin) && val < sMin) return { cls: "out-spec", dir: "low", label: "▼ 규격이탈", out: true };
  }
  const any = Number.isFinite(sMin) || Number.isFinite(sMax);
  return any ? { cls: "ok", dir: null, label: "정상", out: false } : { cls: "na", dir: null, label: "—", out: false };
}
function normalizeChemAnalysis(r) {
  if (!r) return null;
  return {
    line_id: String(r.line_id || "silver"),
    tank_no: String(r.tank_no || ""),
    item_name: String(r.item_name || ""),
    unit: String(r.unit || ""),
    measured_at: String(r.measured_at || ""),
    value: Number(r.value),
    source: String(r.source || "mes"),
  };
}
function normalizeChemEvent(r) {
  if (!r) return null;
  return {
    id: String(r.id || ""),
    line_id: String(r.line_id || "silver"),
    tank_key: String(r.tank_key || ""),
    tank_no: String(r.tank_no || ""),
    event_type: String(r.event_type || ""),
    event_date: String(r.event_date || ""),
    chemical_name: String(r.chemical_name || ""),
    chem_name: String(r.chem_name || ""),
    amount: r.amount === null || r.amount === undefined ? null : Number(r.amount),
    unit: String(r.unit || ""),
    memo: String(r.memo || ""),
    created_by: String(r.created_by || ""),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

function normalizeChemLink(r) {
  if (!r) return null;
  return {
    id: Number(r.id) || 0,
    line_id: String(r.line_id || "silver"),
    from_tank: String(r.from_tank || ""),
    to_tank: String(r.to_tank || ""),
    sort_order: Number(r.sort_order) || 0,
    created_at: String(r.created_at || ""),
  };
}
async function chemListLinks(env, line) {
  const sql = line && line !== "all"
    ? "SELECT * FROM chem_links WHERE line_id = ? ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM chem_links ORDER BY CASE WHEN line_id = 'silver' THEN 0 ELSE 1 END ASC, sort_order ASC, id ASC";
  const res = line && line !== "all" ? await env.DB.prepare(sql).bind(line).all() : await env.DB.prepare(sql).all();
  return ((res && res.results) || []).map(normalizeChemLink).filter(Boolean);
}

async function chemFindTank(env, tankKey, tankNo, lineId) {
  if (tankKey) {
    const row = await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_key = ?").bind(tankKey).first();
    if (row) return normalizeChemTank(row);
  }
  const no = normChemTankNo(tankNo);
  if (no) {
    const ln = normChemLine(lineId);
    const row = ln
      ? await env.DB.prepare("SELECT * FROM chem_tanks WHERE line_id = ? AND tank_no = ?").bind(ln, no).first()
      : await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_no = ?").bind(no).first();
    if (row) return normalizeChemTank(row);
  }
  return null;
}

/* ---------- 2026-12-30.6: 은판 무게 기록(silver_plate_logs) 헬퍼 ---------- */
function normalizeSilverPlate(r) {
  if (!r) return null;
  const num = (x) => (x === null || x === undefined || x === "" ? null : Number(x));
  return {
    id: Number(r.id) || 0,
    log_date: String(r.log_date || ""),
    weight_kg: num(r.weight_kg),
    added_kg: num(r.added_kg),
    total_kg: num(r.total_kg),
    note: String(r.note || ""),
    author: String(r.author || ""),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}
// 2026-12-30.12: 사용량 규칙 — 날짜 오름차순으로 각 행의 직전 기준값(prevBase)과 이번 측정 무게(weight_kg)의 차이 diff = round2(prevBase − currMeasured).
//   diff >= 0 → 사용량 = diff kg · diff < 0 (무게 증가 = 은판 추가) → 증가분 제외 사용량 0.00 kg (usage_increased: true)
//   2026-12-31.12: 2027-01-01 이후 기록은 새 공식(직전 기록의 added_kg > 0 → weight+added, 아니면 total_kg > 0 ? total_kg : weight_kg),
//     2026-12-31 이하 기록은 기존 공식(total_kg > 0 ? total_kg : weight_kg) 그대로 — 2027 첫 기록은 2026년 마지막 기록에서 이어진다.
// 가장 오래된 날짜는 null(—). 월별 사용량(usage_kg 합계 · 측정 건수 · 최신 월 우선) + 총합도 함께 반환.
function spRound2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
// 2026-12-31.12: 은판 사용량 기준값(직전 기록 → 기준 무게)
function spPrevBaseFor(prev, curDate) {
  if (!prev) return NaN;
  const w = Number(prev.weight_kg);
  const newRule = String(curDate || "") >= "2027-01-01";
  if (newRule) {
    const a = (prev.added_kg === null || prev.added_kg === undefined || String(prev.added_kg) === "") ? NaN : Number(prev.added_kg);
    if (Number.isFinite(a) && a > 0 && Number.isFinite(w)) return Math.round((w + a) * 1000) / 1000;
  }
  const t = (prev.total_kg === null || prev.total_kg === undefined || String(prev.total_kg) === "") ? NaN : Number(prev.total_kg);
  return (Number.isFinite(t) && t > 0) ? t : w;
}
function silverPlateWithUsage(rows) {
  const asc = (rows || []).map(normalizeSilverPlate).filter(Boolean).sort((a, b) => a.log_date.localeCompare(b.log_date));
  const out = [];
  for (let i = 0; i < asc.length; i++) {
    const cur = asc[i];
    let usage = null, increased = false;
    if (i > 0) {
      const prev = asc[i - 1];
      const base = spPrevBaseFor(prev, cur.log_date);
      if (Number.isFinite(base) && Number.isFinite(Number(cur.weight_kg))) {
        const diff = spRound2(base - Number(cur.weight_kg));
        if (diff >= 0) usage = diff;
        else { usage = 0; increased = true; }   // 증가분(은판 추가)은 사용량에서 제외
      }
    }
    out.push(Object.assign({}, cur, { usage_kg: usage, usage_increased: increased }));
  }
  // 월별 사용량 요약 (log_date YYYY-MM · 최신 월 우선 · 건별 사용량 합계)
  const mmap = new Map();
  for (const r of out) {
    const ym = String(r.log_date || "").slice(0, 7);
    if (!ym) continue;
    let m = mmap.get(ym);
    if (!m) { m = { ym, usage_kg: 0, count: 0 }; mmap.set(ym, m); }
    if (r.usage_kg !== null && r.usage_kg !== undefined) m.usage_kg += Number(r.usage_kg) || 0;
    m.count += 1;
  }
  const monthly = Array.from(mmap.values()).map((m) => ({ ym: m.ym, usage_kg: spRound2(m.usage_kg), count: m.count })).sort((a, b) => b.ym.localeCompare(a.ym));
  const monthlyTotal = { usage_kg: spRound2(monthly.reduce((s, m) => s + m.usage_kg, 0)), count: monthly.reduce((s, m) => s + m.count, 0) };
  return { logs: out.reverse(), monthly, monthlyTotal };   // logs: 최신 → 과거
}
function validateSilverPlateBody(b) {
  b = b || {};
  const log_date = cleanStr(b.log_date !== undefined ? b.log_date : b.date, 10);
  if (!validDateStr(log_date)) return { error: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" };
  const wRaw = b.weight_kg !== undefined ? b.weight_kg : b.weight;
  if (wRaw === null || wRaw === undefined || String(wRaw).trim() === "") return { error: "무게(kg)를 입력해 주세요" };
  const w = Number(wRaw);
  if (!Number.isFinite(w) || w < 0 || w > 100000) return { error: "무게(kg)는 0 이상의 숫자여야 해요" };
  const weight_kg = Math.round(w * 1000) / 1000;
  const aRaw = b.added_kg !== undefined ? b.added_kg : b.added;
  let added_kg = null;
  if (aRaw !== null && aRaw !== undefined && String(aRaw).trim() !== "") {
    const a = Number(aRaw);
    if (!Number.isFinite(a) || a < 0 || a > 100000) return { error: "추가 무게(kg)는 0 이상의 숫자여야 해요" };
    added_kg = Math.round(a * 1000) / 1000;
  }
  const tRaw = b.total_kg !== undefined ? b.total_kg : b.total;
  // 2026-12-31.12: 총 무게는 사용자가 보낸 값을 그대로 저장 — total_kg 키가 아예 없을 때만(구버전 클라이언트) added 가 있으면 weight+added 로 자동 채움
  //   키가 있는데 빈값/null 이면 사용자가 비운 것이므로 null 로 저장한다(자동 계산으로 되살리지 않음)
  const tProvided = (b.total_kg !== undefined && b.total_kg !== null) || (b.total !== undefined && b.total !== null) || Object.prototype.hasOwnProperty.call(b, 'total_kg') || Object.prototype.hasOwnProperty.call(b, 'total');
  let total_kg = null;
  if (tRaw !== null && tRaw !== undefined && String(tRaw).trim() !== "") {
    const t = Number(tRaw);
    if (!Number.isFinite(t) || t < 0 || t > 100000) return { error: "총 무게(kg)는 0 이상의 숫자여야 해요" };
    total_kg = Math.round(t * 1000) / 1000;
  } else if (!tProvided && added_kg !== null) {
    total_kg = Math.round((weight_kg + added_kg) * 1000) / 1000;
  }
  // 2026-12-30.12: 특이사항(note) 삭제 — 새로 저장·수정할 때도 note 는 항상 ''
  const note = "";
  const author = cleanStr(b.author, 20);
  return { value: { log_date, weight_kg, added_kg, total_kg, note, author } };
}
function validateChemEventBody(b) {
  b = b || {};
  const evType = cleanStr(b.event_type !== undefined ? b.event_type : b.type, 20);
  if (!CHEM_EVENT_TYPES.includes(evType)) return { error: "구분은 건욕·반건욕·보충·투입·이슈·수세조 건욕 중 하나여야 해요" };
  const event_date = cleanStr(b.event_date !== undefined ? b.event_date : b.date, 10);
  if (!validDateStr(event_date)) return { error: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" };
  // 2026-12-30.6: 수세조 건욕(rinse_bath)은 약품명·투입량·단위 없이 일자·특이사항·투입자만 기록
  if (evType === "rinse_bath") {
    const memo0 = cleanStr(b.memo, 500);
    const created_by0 = cleanStr(b.created_by !== undefined ? b.created_by : b.createdBy, 20);
    return { value: { event_type: evType, event_date, chemical_name: "", chem_name: "", amount: null, unit: "", memo: memo0, created_by: created_by0 } };
  }
  const chemical_name = cleanStr(b.chemical_name !== undefined ? b.chemical_name : b.chemicalName, 60);
  // 2026-12-30.6: 약품명 입력칸 전용 컬럼(chem_name) — 투입량·단위 앞 약품명
  const chem_name = cleanStr(b.chem_name !== undefined ? b.chem_name : (b.chemName !== undefined ? b.chemName : ""), 60);
  let amount = null;
  const rawAmt = b.amount;
  if (rawAmt !== null && rawAmt !== undefined && String(rawAmt).trim() !== "") {
    const n = Number(rawAmt);
    if (!Number.isFinite(n) || n < 0) return { error: "투입량은 0 이상의 숫자여야 해요" };
    amount = Math.round(n * 1000) / 1000;
  }
  const unitRaw = cleanStr(b.unit, 12);
  const unit = chemCanonUnit(unitRaw);
  if (unit === null) return { error: "단위는 말·L·kg·g·mL·EA 중 하나여야 해요" };
  const memo = cleanStr(b.memo, 500);
  const created_by = cleanStr(b.created_by !== undefined ? b.created_by : b.createdBy, 20);
  return { value: { event_type: evType, event_date, chemical_name, chem_name, amount, unit, memo, created_by } };
}

async function isChemSyncAuthorized(request, env, body) {
  if (await isAdminPin(request, env, body)) return true;
  const hdr = (request && request.headers && request.headers.get && request.headers.get("X-Sync-Key")) || (body && body.syncKey) || "";
  const k = String(hdr).trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(k)) return false;
  const stored = await getAdminPinHash(env);
  if (stored && safeEqualStr(k, stored)) return true;
  const envHash = String((env && env.ADMIN_PIN_HASH) || "").trim().toLowerCase();
  if (/^[0-9a-f]{64}$/.test(envHash) && safeEqualStr(k, envHash)) return true;
  return false;
}

async function handleChemApi(request, env, ctx, url, p) {
  const method = request.method;
  if (!dbReady(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["D1"], message: "약품투입 저장소(D1)가 아직 연결되지 않았습니다" }, 503);
  await ensureChemSchema(env);
  const sp = url.searchParams;

  /* ---------- GET /api/chem/today — 오늘(KST) 약품투입 기록 수 (하단 탭 has-today 용) ---------- */
  if (p === "/api/chem/today" && method === "GET") {
    const today = kstDateStr();
    const row = await env.DB.prepare("SELECT COUNT(*) AS cnt, MAX(updated_at) AS latest FROM chem_events WHERE event_date = ?").bind(today).first();
    return jsonResp({ ok: true, today, count: Number((row && row.cnt) || 0), latest: String((row && row.latest) || ""), serverNow: Date.now() });
  }

  /* ---------- 2026-12-30.6: GET/POST/PUT/DELETE /api/chem/silver-plate — 은판 무게 기록 ---------- */
  if (p === "/api/chem/silver-plate" && method === "GET") {
    const res = await env.DB.prepare("SELECT * FROM silver_plate_logs ORDER BY log_date DESC, id DESC").all();
    const spw = silverPlateWithUsage((res && res.results) || []);
    return jsonResp({ ok: true, logs: spw.logs, monthly: spw.monthly, monthlyTotal: spw.monthlyTotal, count: spw.logs.length });
  }
  if (p === "/api/chem/silver-plate" && (method === "POST" || method === "PUT")) {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const v = validateSilverPlateBody(body);
    if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
    const s = v.value;
    const now = nowIso();
    const cur = await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE log_date = ?").bind(s.log_date).first();
    if (cur) {
      await env.DB.prepare("UPDATE silver_plate_logs SET weight_kg = ?, added_kg = ?, total_kg = ?, note = ?, author = ?, updated_at = ? WHERE id = ?")
        .bind(s.weight_kg, s.added_kg, s.total_kg, s.note, s.author || String(cur.author || ""), now, Number(cur.id)).run();
      const row = await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE id = ?").bind(Number(cur.id)).first();
      await bumpSyncRev(env, ["plate"]);
      await recordAudit(env, request, body, { action: "update", target: "silver_plate", targetId: Number(cur.id), summary: admSilverPlateSummary("update", cur, row), before: normalizeSilverPlate(cur), after: normalizeSilverPlate(row) });
      return jsonResp({ ok: true, id: Number(cur.id), updated: true, log: normalizeSilverPlate(row) });
    }
    await env.DB.prepare("INSERT INTO silver_plate_logs (log_date, weight_kg, added_kg, total_kg, note, author, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)")
      .bind(s.log_date, s.weight_kg, s.added_kg, s.total_kg, s.note, s.author, now, now).run();
    const row = await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE log_date = ?").bind(s.log_date).first();
    await bumpSyncRev(env, ["plate"]);
    await recordAudit(env, request, body, { action: "create", target: "silver_plate", targetId: row ? Number(row.id) : 0, summary: admSilverPlateSummary("create", null, row), before: null, after: normalizeSilverPlate(row) });
    return jsonResp({ ok: true, id: row ? Number(row.id) : 0, updated: false, log: normalizeSilverPlate(row) }, 201);
  }
  if (p.startsWith("/api/chem/silver-plate/")) {
    let sid = Number(decodeURIComponent(p.slice("/api/chem/silver-plate/".length)));
    if (!Number.isFinite(sid) || sid <= 0) return jsonResp({ ok: false, message: "기록 ID가 올바르지 않아요" }, 400);
    const cur = await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE id = ?").bind(sid).first();
    if (!cur) return jsonResp({ ok: false, message: "기록을 찾을 수 없습니다" }, 404);
    if (method === "PUT") {
      let body;
      try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
      const v = validateSilverPlateBody(body);
      if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
      const s = v.value;
      const dup = await env.DB.prepare("SELECT id FROM silver_plate_logs WHERE log_date = ? AND id <> ?").bind(s.log_date, sid).first();
      if (dup) return jsonResp({ ok: false, message: "해당 날짜 기록이 이미 있어요" }, 409);
      const now = nowIso();
      await env.DB.prepare("UPDATE silver_plate_logs SET log_date = ?, weight_kg = ?, added_kg = ?, total_kg = ?, note = ?, author = ?, updated_at = ? WHERE id = ?")
        .bind(s.log_date, s.weight_kg, s.added_kg, s.total_kg, s.note, s.author || String(cur.author || ""), now, sid).run();
      const row = await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE id = ?").bind(sid).first();
      await bumpSyncRev(env, ["plate"]);
      await recordAudit(env, request, body, { action: "update", target: "silver_plate", targetId: sid, summary: admSilverPlateSummary("update", cur, row), before: normalizeSilverPlate(cur), after: normalizeSilverPlate(row) });
      return jsonResp({ ok: true, id: sid, log: normalizeSilverPlate(row) });
    }
    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM silver_plate_logs WHERE id = ?").bind(sid).run();
      await bumpSyncRev(env, ["plate"]);
      await recordAudit(env, request, null, { action: "delete", target: "silver_plate", targetId: sid, summary: admSilverPlateSummary("delete", cur, null), before: normalizeSilverPlate(cur), after: null });
      return jsonResp({ ok: true, deleted: true, id: sid });
    }
    return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
  }

  /* ---------- GET /api/chem/overview?line=silver|electroless|all&days=30 ---------- */
  if (p === "/api/chem/overview" && method === "GET") {
    const lineRaw = cleanStr(sp.get("line") || "all", 20);
    const isAll = chemSlug(lineRaw) === "all" || chemSlug(lineRaw) === "";
    const line = isAll ? "all" : normChemLine(lineRaw);
    if (!line) return jsonResp({ ok: false, message: "라인 값이 올바르지 않아요 (silver|electroless|all)" }, 400);
    const daysNum = Number(sp.get("days"));
    const days = (Number.isFinite(daysNum) && daysNum >= 1) ? Math.min(3650, Math.round(daysNum)) : 30;
    const today = kstDateStr();
    const from = chemAddDays(today, -days);
    const to = today;

    // 2026-12-29.6: 관리자 지정 sort_order(없으면 tank_no) 순 — 은도금을 먼저, 무전해니켈은 뒤에 표시하기 위해 line_id 정렬은 'silver' 우선
    const tankOrder = "ORDER BY CASE WHEN line_id = 'silver' THEN 0 ELSE 1 END ASC, CASE WHEN sort_order IS NULL THEN 1 ELSE 0 END ASC, sort_order ASC, tank_no ASC";
    const tankSql = line === "all"
      ? "SELECT * FROM chem_tanks " + tankOrder
      : "SELECT * FROM chem_tanks WHERE line_id = ? " + tankOrder;
    const tankRes = line === "all" ? await env.DB.prepare(tankSql).all() : await env.DB.prepare(tankSql).bind(line).all();
    const tanks = ((tankRes && tankRes.results) || []).map(normalizeChemTank).filter(Boolean);

    // 2026-12-29.17: 탱크별 분석항목 표시 순서 — 사용자가 길게 눌러 정한 sort_order 우선(없으면 item_key 순)
    const itemOrder = "ORDER BY tank_key ASC, CASE WHEN sort_order IS NULL THEN 1 ELSE 0 END ASC, sort_order ASC, item_key ASC";
    const itemSql = line === "all"
      ? "SELECT * FROM chem_items " + itemOrder
      : "SELECT * FROM chem_items WHERE line_id = ? " + itemOrder;
    const itemRes = line === "all" ? await env.DB.prepare(itemSql).all() : await env.DB.prepare(itemSql).bind(line).all();
    const items = ((itemRes && itemRes.results) || []).map(normalizeChemItem).filter(Boolean);

    const anSql = "SELECT line_id, tank_no, item_name, unit, measured_at, value, source FROM chem_analyses WHERE measured_at >= ? AND measured_at <= ?"
      + (line === "all" ? "" : " AND line_id = ?") + " ORDER BY measured_at ASC, id ASC LIMIT 20000";
    const anRes = line === "all"
      ? await env.DB.prepare(anSql).bind(from, to).all()
      : await env.DB.prepare(anSql).bind(from, to, line).all();
    const analyses = ((anRes && anRes.results) || []).map(normalizeChemAnalysis).filter(Boolean);

    const evSql = "SELECT * FROM chem_events WHERE event_date >= ? AND event_date <= ?"
      + (line === "all" ? "" : " AND line_id = ?") + " ORDER BY event_date ASC, created_at ASC, id ASC LIMIT 5000";
    const evRes = line === "all"
      ? await env.DB.prepare(evSql).bind(from, to).all()
      : await env.DB.prepare(evSql).bind(from, to, line).all();
    const events = ((evRes && evRes.results) || []).map(normalizeChemEvent).filter(Boolean);

    // 최근 건욕/반건욕 날짜 — 30일 밖의 마지막 건욕도 상태 배지에 필요
    const bathSql = "SELECT tank_key, MAX(event_date) AS latest_bath_date FROM chem_events WHERE event_type IN ('bath','half_bath')"
      + (line === "all" ? "" : " AND line_id = ?") + " GROUP BY tank_key";
    const bathRes = line === "all"
      ? await env.DB.prepare(bathSql).all()
      : await env.DB.prepare(bathSql).bind(line).all();
    const bathMap = new Map();
    for (const r of ((bathRes && bathRes.results) || [])) bathMap.set(String(r.tank_key || ""), String(r.latest_bath_date || ""));
    for (const t of tanks) t.latest_bath_date = bathMap.get(t.tank_key) || "";

    // 2026-12-30.14: 탱크별 최근 약품명 — 기간과 무관하게 가장 최근에 약품명이 입력된 이벤트(chem_name 우선 · 옛 chemical_name 포함)
    const chemNameSql = "SELECT tank_key, chem_name, chemical_name, event_date, event_type FROM ("
      + "SELECT tank_key, chem_name, chemical_name, event_date, event_type, ROW_NUMBER() OVER (PARTITION BY tank_key ORDER BY event_date DESC, created_at DESC, id DESC) AS rn "
      + "FROM chem_events WHERE TRIM(COALESCE(chem_name, '')) <> '' OR TRIM(COALESCE(chemical_name, '')) <> ''"
      + (line === "all" ? "" : " AND line_id = ?") + ") WHERE rn = 1";
    const chemNameRes = line === "all"
      ? await env.DB.prepare(chemNameSql).all()
      : await env.DB.prepare(chemNameSql).bind(line).all();
    const chemNameMap = new Map();
    for (const r of ((chemNameRes && chemNameRes.results) || [])){
      const nm = String(r.chem_name || "").trim() || String(r.chemical_name || "").trim();
      if (nm) chemNameMap.set(String(r.tank_key || ""), { name: nm, date: String(r.event_date || ""), type: String(r.event_type || "") });
    }
    for (const t of tanks){
      const lc = chemNameMap.get(t.tank_key);
      t.latest_chem_name = lc ? lc.name : "";
      t.latest_chem_date = lc ? lc.date : "";
      t.latest_chem_type = lc ? lc.type : "";
    }

    const todayRow = await env.DB.prepare("SELECT COUNT(*) AS cnt, MAX(updated_at) AS latest FROM chem_events WHERE event_date = ?").bind(today).first();
    const todayChemCount = Number((todayRow && todayRow.cnt) || 0);
    const todayLatest = String((todayRow && todayRow.latest) || "");

    // 2026-12-29.8: 공정 연결(chem_links) — 탱크 카드 사이 연결선 (없으면 빈 배열)
    let links = [];
    try { links = await chemListLinks(env, line); } catch (e) { links = []; }

    return jsonResp({ ok: true, today, days, from, to, tanks, items, analyses, events, links, todayChemCount, todayLatest, serverNow: Date.now() });
  }

  /* ---------- GET /api/chem/history?line=&tank_no=&item_name=&from=&to= — 전체 기간 이력 ---------- */
  if (p === "/api/chem/history" && method === "GET") {
    const lineRaw = cleanStr(sp.get("line") || "all", 20);
    const isAll = chemSlug(lineRaw) === "all" || chemSlug(lineRaw) === "";
    const line = isAll ? "all" : normChemLine(lineRaw);
    if (!line) return jsonResp({ ok: false, message: "라인 값이 올바르지 않아요 (silver|electroless|all)" }, 400);
    const tankNo = normChemTankNo(sp.get("tank_no") || sp.get("tank") || "");
    const itemName = cleanStr(sp.get("item_name") || sp.get("item") || "", 60);
    const fromRaw = cleanStr(sp.get("from") || "", 10);
    const toRaw = cleanStr(sp.get("to") || "", 10);
    if (fromRaw && !validDateStr(fromRaw)) return jsonResp({ ok: false, message: "시작일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    if (toRaw && !validDateStr(toRaw)) return jsonResp({ ok: false, message: "종료일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);

    const aWhere = []; const aArgs = [];
    if (line !== "all") { aWhere.push("line_id = ?"); aArgs.push(line); }
    if (tankNo) { aWhere.push("tank_no = ?"); aArgs.push(tankNo); }
    if (itemName) { aWhere.push("LOWER(item_name) = ?"); aArgs.push(chemSlug(itemName)); }
    if (fromRaw) { aWhere.push("measured_at >= ?"); aArgs.push(fromRaw); }
    if (toRaw) { aWhere.push("measured_at <= ?"); aArgs.push(toRaw); }
    let aSql = "SELECT line_id, tank_no, item_name, unit, measured_at, value, source FROM chem_analyses";
    if (aWhere.length) aSql += " WHERE " + aWhere.join(" AND ");
    aSql += " ORDER BY measured_at ASC, id ASC LIMIT 20000";
    const anRes = await env.DB.prepare(aSql).bind(...aArgs).all();
    const analyses = ((anRes && anRes.results) || []).map(normalizeChemAnalysis).filter(Boolean);

    const eWhere = []; const eArgs = [];
    if (line !== "all") { eWhere.push("line_id = ?"); eArgs.push(line); }
    if (tankNo) { eWhere.push("tank_no = ?"); eArgs.push(tankNo); }
    if (itemName) {
      // 항목 필터는 분석값에만 적용 — 이력(건욕·보충·투입)은 탱크 단위 기록이라 함께 보여준다.
    }
    if (fromRaw) { eWhere.push("event_date >= ?"); eArgs.push(fromRaw); }
    if (toRaw) { eWhere.push("event_date <= ?"); eArgs.push(toRaw); }
    let eSql = "SELECT * FROM chem_events";
    if (eWhere.length) eSql += " WHERE " + eWhere.join(" AND ");
    eSql += " ORDER BY event_date ASC, created_at ASC, id ASC LIMIT 5000";
    const evRes = await env.DB.prepare(eSql).bind(...eArgs).all();
    const events = ((evRes && evRes.results) || []).map(normalizeChemEvent).filter(Boolean);

    return jsonResp({ ok: true, line, tank_no: tankNo, item_name: itemName, from: fromRaw, to: toRaw, analyses, events, count: { analyses: analyses.length, events: events.length } });
  }

  /* ---------- POST /api/chem/events — 건욕·반건욕·보충·투입·이슈 기록 추가 (누구나) ---------- */
  if (p === "/api/chem/events" && method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const v = validateChemEventBody(body);
    if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
    const tank = await chemFindTank(env, cleanStr(body.tank_key !== undefined ? body.tank_key : body.tankKey, 60),
      body.tank_no !== undefined ? body.tank_no : body.tankNo, body.line_id !== undefined ? body.line_id : body.line);
    if (!tank) return jsonResp({ ok: false, message: "탱크를 먼저 추가해 주세요" }, 400);
    const now = nowIso();
    const id = chemEventId();
    const s = v.value;
    await env.DB.prepare("INSERT INTO chem_events (id, line_id, tank_key, tank_no, event_type, event_date, chemical_name, chem_name, amount, unit, memo, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id, tank.line_id, tank.tank_key, tank.tank_no, s.event_type, s.event_date, s.chemical_name, s.chem_name || "", s.amount, s.unit, s.memo, s.created_by, now, now).run();
    const row = await env.DB.prepare("SELECT * FROM chem_events WHERE id = ?").bind(id).first();
    await bumpSyncRev(env, ["chem"]);
    return jsonResp({ ok: true, event: normalizeChemEvent(row), id }, 201);
  }

  /* ---------- PUT/DELETE /api/chem/events/:id ---------- */
  if (p.startsWith("/api/chem/events/")) {
    let eid = "";
    try { eid = decodeURIComponent(p.slice("/api/chem/events/".length)); } catch (e) { eid = ""; }
    if (!eid || eid.length > 80) return jsonResp({ ok: false, message: "기록 ID가 올바르지 않아요" }, 400);
    if (method === "PUT") {
      let body;
      try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
      const cur = await env.DB.prepare("SELECT * FROM chem_events WHERE id = ?").bind(eid).first();
      if (!cur) return jsonResp({ ok: false, message: "기록을 찾을 수 없습니다" }, 404);
      const v = validateChemEventBody(body);
      if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
      const s = v.value;
      let tank = null;
      if (body.tank_key !== undefined || body.tankKey !== undefined || body.tank_no !== undefined || body.tankNo !== undefined) {
        tank = await chemFindTank(env, cleanStr(body.tank_key !== undefined ? body.tank_key : body.tankKey, 60),
          body.tank_no !== undefined ? body.tank_no : body.tankNo, body.line_id !== undefined ? body.line_id : body.line);
        if (!tank) return jsonResp({ ok: false, message: "탱크를 먼저 추가해 주세요" }, 400);
      }
      const line_id = tank ? tank.line_id : String(cur.line_id || "silver");
      const tank_key = tank ? tank.tank_key : String(cur.tank_key || "");
      const tank_no = tank ? tank.tank_no : String(cur.tank_no || "");
      const created_by = s.created_by || String(cur.created_by || "");
      const now = nowIso();
      await env.DB.prepare("UPDATE chem_events SET line_id = ?, tank_key = ?, tank_no = ?, event_type = ?, event_date = ?, chemical_name = ?, chem_name = ?, amount = ?, unit = ?, memo = ?, created_by = ?, updated_at = ? WHERE id = ?")
        .bind(line_id, tank_key, tank_no, s.event_type, s.event_date, s.chemical_name, s.chem_name || "", s.amount, s.unit, s.memo, created_by, now, eid).run();
      const row = await env.DB.prepare("SELECT * FROM chem_events WHERE id = ?").bind(eid).first();
      await bumpSyncRev(env, ["chem"]);
      return jsonResp({ ok: true, event: normalizeChemEvent(row) });
    }
    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM chem_events WHERE id = ?").bind(eid).run();
      await bumpSyncRev(env, ["chem"]);
      return jsonResp({ ok: true, deleted: true, id: eid });
    }
    return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
  }

  /* ---------- PATCH /api/chem/tanks — 관리자 전용: 탱크 카드 배치(sort_order)·표시 명칭(display_name) 저장 ---------- */
  // tank_no 는 MES 키라 불변 — MES sync 는 tank_name 만 갱신하고 display_name/sort_order 는 건드리지 않는다.
  if (p === "/api/chem/tanks" && method === "PATCH") {
    if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞아야 배치·명칭을 바꿀 수 있어요" }, 401);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const list = Array.isArray(body.tanks) ? body.tanks : ((body.tank_key || body.tankKey) ? [body] : []);
    if (!list.length) return jsonResp({ ok: false, message: "변경할 탱크가 없습니다" }, 400);
    if (list.length > 200) return jsonResp({ ok: false, message: "한 번에 200개까지 저장할 수 있어요" }, 400);
    const now = nowIso();
    let n = 0;
    for (const raw of list) {
      if (!raw || typeof raw !== "object") continue;
      const key = cleanStr(raw.tank_key !== undefined ? raw.tank_key : raw.tankKey, 60);
      if (!key) continue;
      const cur = await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_key = ?").bind(key).first();
      if (!cur) return jsonResp({ ok: false, message: "탱크를 찾을 수 없습니다: " + key }, 404);
      const hasName = Object.prototype.hasOwnProperty.call(raw, "display_name") || Object.prototype.hasOwnProperty.call(raw, "displayName");
      const hasSort = Object.prototype.hasOwnProperty.call(raw, "sort_order") || Object.prototype.hasOwnProperty.call(raw, "sortOrder");
      const hasHidden = Object.prototype.hasOwnProperty.call(raw, "is_hidden") || Object.prototype.hasOwnProperty.call(raw, "isHidden");
      const hasGroup = Object.prototype.hasOwnProperty.call(raw, "group_name") || Object.prototype.hasOwnProperty.call(raw, "groupName");
      const display_name = hasName ? cleanStr(raw.display_name !== undefined ? raw.display_name : raw.displayName, 60) : String(cur.display_name || "");
      const group_name = hasGroup ? cleanStr(raw.group_name !== undefined ? raw.group_name : raw.groupName, 20) : String(cur.group_name || "");
      let is_hidden = Number(cur.is_hidden) ? 1 : 0;
      if (hasHidden) {
        const hv = raw.is_hidden !== undefined ? raw.is_hidden : raw.isHidden;
        is_hidden = (hv === true || hv === 1 || hv === "1" || hv === "true") ? 1 : 0;
      }
      let sort_order = (cur.sort_order === null || cur.sort_order === undefined) ? null : Number(cur.sort_order);
      if (hasSort) {
        const so = raw.sort_order !== undefined ? raw.sort_order : raw.sortOrder;
        if (so === null || so === undefined || String(so).trim() === "") sort_order = null;
        else {
          const nn = Number(so);
          if (!Number.isFinite(nn) || nn < 0 || nn > 9999) return jsonResp({ ok: false, message: "순서 값이 올바르지 않아요" }, 400);
          sort_order = Math.round(nn);
        }
      }
      await env.DB.prepare("UPDATE chem_tanks SET display_name = ?, sort_order = ?, is_hidden = ?, group_name = ?, updated_at = ? WHERE tank_key = ?").bind(display_name, sort_order, is_hidden, group_name, now, key).run();
      n++;
    }
    if (!n) return jsonResp({ ok: false, message: "변경할 탱크가 없습니다" }, 400);
    await bumpSyncRev(env, ["chem"]);
    const res = await env.DB.prepare("SELECT * FROM chem_tanks ORDER BY CASE WHEN line_id = 'silver' THEN 0 ELSE 1 END ASC, CASE WHEN sort_order IS NULL THEN 1 ELSE 0 END ASC, sort_order ASC, tank_no ASC").all();
    const tanks = ((res && res.results) || []).map(normalizeChemTank).filter(Boolean);
    return jsonResp({ ok: true, updated: n, tanks });
  }

  /* ---------- 2026-12-29.8: 공정 연결(chem_links) — GET 은 누구나, POST/PUT/DELETE 는 관리자 PIN ---------- */
  if (p === "/api/chem/links" && method === "GET") {
    const lineRaw = cleanStr(sp.get("line") || "all", 20);
    const isAll = chemSlug(lineRaw) === "all" || chemSlug(lineRaw) === "";
    const line = isAll ? "all" : normChemLine(lineRaw);
    if (!line) return jsonResp({ ok: false, message: "라인 값이 올바르지 않아요 (silver|electroless|all)" }, 400);
    const links = await chemListLinks(env, line);
    return jsonResp({ ok: true, line, links, count: links.length });
  }
  if (p === "/api/chem/links" && method === "POST") {
    if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞아야 공정 연결을 바꿀 수 있어요" }, 401);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const line = normChemLine(body.line_id !== undefined ? body.line_id : body.line);
    if (!line) return jsonResp({ ok: false, message: "라인 값이 올바르지 않아요 (silver|electroless)" }, 400);
    const fromT = normChemTankNo(body.from_tank !== undefined ? body.from_tank : body.fromTank);
    const toT = normChemTankNo(body.to_tank !== undefined ? body.to_tank : body.toTank);
    if (!fromT || !toT) return jsonResp({ ok: false, message: "출발·도착 탱크를 선택해 주세요" }, 400);
    if (fromT === toT) return jsonResp({ ok: false, message: "같은 탱크는 연결할 수 없어요" }, 400);
    const fromTank = await chemFindTank(env, "", fromT, line);
    const toTank = await chemFindTank(env, "", toT, line);
    if (!fromTank || !toTank) return jsonResp({ ok: false, message: "탱크를 찾을 수 없어요" }, 400);
    const dup = await env.DB.prepare("SELECT id FROM chem_links WHERE line_id = ? AND from_tank = ? AND to_tank = ?").bind(line, fromTank.tank_no, toTank.tank_no).first();
    if (dup) return jsonResp({ ok: false, message: "이미 연결된 공정이에요", duplicate: true }, 409);
    const mxRow = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS mx FROM chem_links WHERE line_id = ?").bind(line).first();
    const sort_order = Number((mxRow && mxRow.mx) || 0) + 1;
    const now = nowIso();
    const ins = await env.DB.prepare("INSERT INTO chem_links (line_id, from_tank, to_tank, sort_order, created_at) VALUES (?,?,?,?,?)").bind(line, fromTank.tank_no, toTank.tank_no, sort_order, now).run();
    await bumpSyncRev(env, ["chem"]);
    const id = Number((ins && ins.meta && ins.meta.last_row_id) || 0);
    const links = await chemListLinks(env, "all");
    const link = links.find((l) => String(l.id) === String(id)) || { id, line_id: line, from_tank: fromTank.tank_no, to_tank: toTank.tank_no, sort_order, created_at: now };
    return jsonResp({ ok: true, link, links }, 201);
  }
  if (p === "/api/chem/links" && method === "PUT") {
    // 한 라인의 연결 목록 전체 교체(replace) — 관리자 PIN 필요
    if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞아야 공정 연결을 바꿀 수 있어요" }, 401);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const line = normChemLine(body.line_id !== undefined ? body.line_id : body.line);
    if (!line) return jsonResp({ ok: false, message: "라인 값이 올바르지 않아요 (silver|electroless)" }, 400);
    const rawList = Array.isArray(body.links) ? body.links : [];
    if (rawList.length > 100) return jsonResp({ ok: false, message: "한 번에 100개까지 저장할 수 있어요" }, 400);
    const clean = []; const seen = new Set();
    for (const raw of rawList) {
      if (!raw || typeof raw !== "object") continue;
      const fromT = normChemTankNo(raw.from_tank !== undefined ? raw.from_tank : raw.fromTank);
      const toT = normChemTankNo(raw.to_tank !== undefined ? raw.to_tank : raw.toTank);
      if (!fromT || !toT || fromT === toT) return jsonResp({ ok: false, message: "연결은 서로 다른 두 탱크여야 해요: " + fromT + " → " + toT }, 400);
      const fromTank = await chemFindTank(env, "", fromT, line);
      const toTank = await chemFindTank(env, "", toT, line);
      if (!fromTank || !toTank) return jsonResp({ ok: false, message: "탱크를 찾을 수 없어요: " + fromT + " → " + toT }, 400);
      const key = fromTank.tank_no + "→" + toTank.tank_no;
      if (seen.has(key)) continue;
      seen.add(key);
      clean.push([fromTank.tank_no, toTank.tank_no]);
    }
    const now = nowIso();
    await env.DB.prepare("DELETE FROM chem_links WHERE line_id = ?").bind(line).run();
    let n = 0;
    for (const [a, b] of clean) {
      await env.DB.prepare("INSERT INTO chem_links (line_id, from_tank, to_tank, sort_order, created_at) VALUES (?,?,?,?,?)").bind(line, a, b, n + 1, now).run();
      n++;
    }
    await bumpSyncRev(env, ["chem"]);
    const links = await chemListLinks(env, "all");
    return jsonResp({ ok: true, line, updated: n, links });
  }
  if (p.startsWith("/api/chem/links/") && method === "DELETE") {
    if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞아야 공정 연결을 지울 수 있어요" }, 401);
    let lid = 0;
    try { lid = Number(decodeURIComponent(p.slice("/api/chem/links/".length))); } catch (e) { lid = 0; }
    if (!Number.isFinite(lid) || lid <= 0) return jsonResp({ ok: false, message: "연결 ID가 올바르지 않아요" }, 400);
    const cur = await env.DB.prepare("SELECT * FROM chem_links WHERE id = ?").bind(lid).first();
    if (!cur) return jsonResp({ ok: false, message: "연결을 찾을 수 없어요" }, 404);
    await env.DB.prepare("DELETE FROM chem_links WHERE id = ?").bind(lid).run();
    await bumpSyncRev(env, ["chem"]);
    const links = await chemListLinks(env, "all");
    return jsonResp({ ok: true, deleted: true, id: lid, links });
  }

  /* ---------- 2026-12-29.10: PUT /api/chem/item-control — 항목별 관리 기준 수치 1개 저장/초기화 (누구나 · 약품투입 기록과 동일) ---------- */
  if (p === "/api/chem/item-control" && method === "PUT") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const itemKey = cleanStr(body.item_key !== undefined ? body.item_key : body.itemKey, 160);
    if (!itemKey) return jsonResp({ ok: false, message: "항목을 선택해 주세요" }, 400);
    const cur = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(itemKey).first();
    if (!cur) return jsonResp({ ok: false, message: "항목을 찾을 수 없습니다" }, 404);
    const rawVal = body.control_line !== undefined ? body.control_line : (body.controlLine !== undefined ? body.controlLine : body.value);
    let control_line = null;
    if (rawVal !== null && rawVal !== undefined && String(rawVal).trim() !== "") {
      const n = Number(rawVal);
      if (!Number.isFinite(n)) return jsonResp({ ok: false, message: "관리 기준은 숫자여야 해요" }, 400);
      control_line = Math.round(n * 10000) / 10000;
    }
    const now = nowIso();
    await env.DB.prepare("UPDATE chem_items SET control_line = ?, updated_at = ? WHERE item_key = ?").bind(control_line, now, itemKey).run();
    await bumpSyncRev(env, ["chem"]);
    const row = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(itemKey).first();
    return jsonResp({ ok: true, item: normalizeChemItem(row), control_line });
  }

  /* ---------- 2026-12-29.17: PATCH /api/chem/items/order — 탱크 상세 분석항목 표시 순서 저장 (누구나 · 전원 공유) ----------
     · 요청: { tank_key|tankKey|tank_no|tankNo(선택), item_keys|itemKeys|itemIds|ids|order: [item_key...] }
             또는 { items: [{ item_key|itemKey|id, sort_order|sortOrder }] } (배열 순서대로 1..n)
     · 같은 탱크의 항목만 바꿀 수 있고, sort_order 를 1..n 으로 저장한 뒤 sync_rev 를 올려 다른 사용자도 15초 안에 같은 순서로 본다
     · 권한: "용액 관련 변경은 전원 공유" — 관리자 PIN 없이 누구나 저장 가능(control_line·기록 추가와 동일) */
  if (p === "/api/chem/items/order" && method === "PATCH") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    if (!body || typeof body !== "object") return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400);
    let entries = [];
    if (Array.isArray(body.items)) {
      for (const raw of body.items) {
        if (typeof raw === "string") { const k = cleanStr(raw, 160); if (k) entries.push({ key: k, sort_order: null }); continue; }
        if (!raw || typeof raw !== "object") continue;
        const k = cleanStr(raw.item_key !== undefined ? raw.item_key : (raw.itemKey !== undefined ? raw.itemKey : raw.id), 160);
        if (!k) continue;
        const soRaw = raw.sort_order !== undefined ? raw.sort_order : raw.sortOrder;
        let so = null;
        if (soRaw !== null && soRaw !== undefined && String(soRaw).trim() !== "") {
          const nn = Number(soRaw);
          if (!Number.isFinite(nn) || nn < 0 || nn > 9999) return jsonResp({ ok: false, message: "순서 값이 올바르지 않아요" }, 400);
          so = Math.round(nn);
        }
        entries.push({ key: k, sort_order: so });
      }
    } else {
      const arr = [body.item_keys, body.itemKeys, body.itemIds, body.item_ids, body.ids, body.order].find((x) => Array.isArray(x));
      if (arr) for (const raw of arr) {
        const k = cleanStr(raw && typeof raw === "object" ? (raw.item_key !== undefined ? raw.item_key : (raw.itemKey !== undefined ? raw.itemKey : raw.id)) : raw, 160);
        if (k) entries.push({ key: k, sort_order: null });
      }
    }
    if (!entries.length) return jsonResp({ ok: false, message: "변경할 분석항목이 없습니다" }, 400);
    if (entries.length > 200) return jsonResp({ ok: false, message: "한 번에 200개까지 저장할 수 있어요" }, 400);
    // 중복 제거(먼저 나온 순서 유지)
    const seen = new Set(); const uniq = [];
    for (const e of entries) { if (seen.has(e.key)) continue; seen.add(e.key); uniq.push(e); }
    const reqTankKey = cleanStr(body.tank_key !== undefined ? body.tank_key : body.tankKey, 80);
    const reqTankNo = body.tank_no !== undefined ? body.tank_no : body.tankNo;
    let reqTank = null;
    if (reqTankKey || (reqTankNo !== undefined && reqTankNo !== null && String(reqTankNo).trim() !== "")) {
      reqTank = await chemFindTank(env, reqTankKey, reqTankNo, body.line_id !== undefined ? body.line_id : body.line);
      if (!reqTank) return jsonResp({ ok: false, message: "탱크를 찾을 수 없습니다" }, 404);
    }
    const rows = [];
    for (const e of uniq) {
      const row = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(e.key).first();
      if (!row) return jsonResp({ ok: false, message: "분석항목을 찾을 수 없습니다: " + e.key }, 404);
      rows.push(row);
    }
    const tankKey = String(rows[0].tank_key || "");
    for (const row of rows) {
      if (String(row.tank_key || "") !== tankKey) return jsonResp({ ok: false, message: "같은 탱크의 분석항목만 순서를 바꿀 수 있어요" }, 400);
    }
    if (reqTank && tankKey !== reqTank.tank_key) return jsonResp({ ok: false, message: "선택한 탱크의 분석항목이 아니에요" }, 400);
    for (let i = 0; i < uniq.length; i++) {
      const so = uniq[i].sort_order === null ? (i + 1) : uniq[i].sort_order;
      await env.DB.prepare("UPDATE chem_items SET sort_order = ? WHERE item_key = ?").bind(so, uniq[i].key).run();
    }
    await bumpSyncRev(env, ["chem"]);
    const res = await env.DB.prepare("SELECT * FROM chem_items WHERE tank_key = ? ORDER BY CASE WHEN sort_order IS NULL THEN 1 ELSE 0 END ASC, sort_order ASC, item_key ASC").bind(tankKey).all();
    const items = ((res && res.results) || []).map(normalizeChemItem).filter(Boolean);
    return jsonResp({ ok: true, updated: uniq.length, tank_key: tankKey, items });
  }

  /* ---------- PUT /api/chem/tanks/:key — 탱크 메타 수정/추가 (부피·건욕주기·초기건욕일·약품·메모) ---------- */
  if (p.startsWith("/api/chem/tanks/") && method === "PUT") {
    let key = "";
    try { key = decodeURIComponent(p.slice("/api/chem/tanks/".length)); } catch (e) { key = ""; }
    key = chemSlug(key);
    if (!/^v2\|\|[a-z0-9_-]{1,24}$/.test(key)) return jsonResp({ ok: false, message: "탱크 키 형식이 올바르지 않아요 (v2||b03)" }, 400);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const tankNo = key.slice("v2||".length);
    const cur = await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_key = ?").bind(key).first();
    const has = (k) => Object.prototype.hasOwnProperty.call(body, k);
    const strField = (k, max, dflt) => (has(k) ? cleanStr(body[k], max) : dflt);
    const numField = (k, dflt, min, max) => {
      if (!has(k)) return dflt;
      const n = chemNumOrNull(body[k]);
      if (n === null) return null;
      if ((min !== undefined && n < min) || (max !== undefined && n > max)) return undefined;
      return n;
    };
    let line_id;
    if (cur) line_id = has("line_id") || has("line") ? normChemLine(has("line_id") ? body.line_id : body.line) : String(cur.line_id || "silver");
    else line_id = normChemLine(has("line_id") ? body.line_id : body.line);
    if (!line_id) return jsonResp({ ok: false, message: "라인을 선택해 주세요 (silver|electroless)" }, 400);
    const tank_name = strField("tank_name", 60, cur ? cur.tank_name : tankNo);
    const tank_volume_l = numField("tank_volume_l", cur ? cur.tank_volume_l : null, 0, 1000000);
    if (tank_volume_l === undefined) return jsonResp({ ok: false, message: "탱크 부피(L)는 0 이상의 숫자여야 해요" }, 400);
    let initial_bath_date = strField("initial_bath_date", 10, cur ? cur.initial_bath_date : "");
    if (initial_bath_date && !validDateStr(initial_bath_date)) return jsonResp({ ok: false, message: "초기 건욕일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    const cycleRaw = numField("bath_cycle_days", cur ? cur.bath_cycle_days : null, 0, 3650);
    if (cycleRaw === undefined) return jsonResp({ ok: false, message: "건욕 주기는 0~3650일 사이여야 해요" }, 400);
    const bath_cycle_days = cycleRaw === null ? null : Math.round(cycleRaw);
    const drainRaw = numField("max_partial_drain_pct", cur ? cur.max_partial_drain_pct : null, 0, 100);
    if (drainRaw === undefined) return jsonResp({ ok: false, message: "최대 부분배수(%)는 0~100 사이여야 해요" }, 400);
    const max_partial_drain_pct = drainRaw;
    const default_chemical = strField("default_chemical", 60, cur ? cur.default_chemical : "");
    const notes = strField("notes", 500, cur ? cur.notes : "");
    const group_name = has("group_name") || has("groupName")
      ? cleanStr(has("group_name") ? body.group_name : body.groupName, 20)
      : (cur ? String(cur.group_name || "") : "");
    const now = nowIso();
    if (cur) {
      await env.DB.prepare("UPDATE chem_tanks SET line_id = ?, tank_name = ?, tank_volume_l = ?, initial_bath_date = ?, bath_cycle_days = ?, max_partial_drain_pct = ?, default_chemical = ?, notes = ?, group_name = ?, updated_at = ? WHERE tank_key = ?")
        .bind(line_id, tank_name, tank_volume_l, initial_bath_date, bath_cycle_days, max_partial_drain_pct, default_chemical, notes, group_name, now, key).run();
    } else {
      await env.DB.prepare("INSERT INTO chem_tanks (tank_key, line_id, tank_no, tank_name, tank_volume_l, initial_bath_date, bath_cycle_days, max_partial_drain_pct, default_chemical, notes, group_name, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(key, line_id, tankNo, tank_name, tank_volume_l, initial_bath_date, bath_cycle_days, max_partial_drain_pct, default_chemical, notes, group_name, now).run();
    }
    const row = await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_key = ?").bind(key).first();
    await bumpSyncRev(env, ["chem"]);
    return jsonResp({ ok: true, tank: normalizeChemTank(row), created: !cur });
  }

  /* ---------- POST /api/chem/analyses — 분석값 수동/일괄 업서트 ---------- */
  if (p === "/api/chem/analyses" && method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const list = Array.isArray(body.analyses) ? body.analyses : [body];
    if (!list.length) return jsonResp({ ok: false, message: "분석값이 없습니다" }, 400);
    if (list.length > 1000) return jsonResp({ ok: false, message: "한 번에 1000건까지 저장할 수 있어요" }, 400);
    const now = nowIso();
    let n = 0;
    const auditBatch = [];
    for (const raw of list) {
      if (!raw || typeof raw !== "object") continue;
      const tankNo = normChemTankNo(raw.tank_no !== undefined ? raw.tank_no : raw.tankNo);
      if (!tankNo) continue;
      const measured_at = cleanStr(raw.measured_at !== undefined ? raw.measured_at : raw.date, 10);
      if (!validDateStr(measured_at)) continue;
      const value = chemNumOrNull(raw.value);
      if (value === null) continue;
      let item_name = cleanStr(raw.item_name !== undefined ? raw.item_name : raw.item, 60);
      const unitC = chemCanonAnyUnit(raw.unit);
      if (unitC === null) continue;
      let unit = unitC;
      if (!item_name) continue;
      // 시드 항목이 있으면 표시 이름·단위를 정규화해 매칭한다
      const ik = chemItemKey(tankNo, item_name, unit);
      const itRow = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(ik).first();
      let line_id = normChemLine(raw.line_id !== undefined ? raw.line_id : raw.line);
      if (itRow) { item_name = String(itRow.item_name); unit = String(itRow.unit); if (!line_id) line_id = String(itRow.line_id || "silver"); }
      if (!line_id) {
        const tRow = await env.DB.prepare("SELECT line_id FROM chem_tanks WHERE tank_no = ?").bind(tankNo).first();
        line_id = tRow ? String(tRow.line_id || "silver") : "silver";
      }
      const source = (raw.source === "manual" || raw.source === "mes") ? raw.source : "manual";
      const prevAn = await env.DB.prepare("SELECT line_id, tank_no, item_name, unit, measured_at, value, source FROM chem_analyses WHERE line_id = ? AND tank_no = ? AND item_name = ? AND measured_at = ?").bind(line_id, tankNo, item_name, measured_at).first();
      await env.DB.prepare("INSERT INTO chem_analyses (line_id, tank_no, item_name, unit, measured_at, value, source, imported_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(line_id, tank_no, item_name, measured_at) DO UPDATE SET value = excluded.value, unit = excluded.unit, source = excluded.source, imported_at = excluded.imported_at")
        .bind(line_id, tankNo, item_name, unit, measured_at, value, source, now).run();
      if (!prevAn || Number(prevAn.value) !== Number(value)) {
        auditBatch.push({ action: prevAn ? "update" : "create", target: "chem_analysis", targetId: line_id + "|" + tankNo + "|" + item_name + "|" + measured_at,
          summary: "약품 " + tankNo + " " + item_name + " " + (prevAn ? (Number(prevAn.value) + "→") : "") + value + (unit ? " " + unit : ""),
          before: prevAn ? { line_id, tank_no: tankNo, item_name, unit: prevAn.unit || unit, measured_at, value: Number(prevAn.value), source: prevAn.source || "manual" } : null,
          after: { line_id, tank_no: tankNo, item_name, unit, measured_at, value: Number(value), source } });
      }
      n++;
    }
    if (!n) return jsonResp({ ok: false, message: "저장할 수 있는 분석값이 없습니다" }, 400);
    await bumpSyncRev(env, ["chem"]);
    try {
      if (auditBatch.length && auditBatch.length <= 20) { for (const a of auditBatch) await recordAudit(env, request, body, a); }
      else if (auditBatch.length > 20) await recordAudit(env, request, body, { action: "update", target: "chem_analysis", targetId: "batch", summary: "약품 분석값 " + auditBatch.length + "건 저장", before: null, after: null });
    } catch (e) {}
    return jsonResp({ ok: true, upserted: n });
  }

  /* ---------- POST /api/chem/sync — CMTS·MES 자동 수집 일괄 업서트 (관리자 PIN 또는 X-Sync-Key) ---------- */
  if (p === "/api/chem/sync" && method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    if (!(await isChemSyncAuthorized(request, env, body))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
    const now = nowIso();
    const out = { tanks: 0, items: 0, analyses: 0, events: 0, skipped: 0 };
    const tanksIn = Array.isArray(body.tanks) ? body.tanks : [];
    const itemsIn = Array.isArray(body.items) ? body.items : [];
    const analysesIn = Array.isArray(body.analyses) ? body.analyses : [];
    const eventsIn = Array.isArray(body.events) ? body.events : [];
    if (tanksIn.length > 500 || itemsIn.length > 2000 || analysesIn.length > 20000 || eventsIn.length > 2000) {
      return jsonResp({ ok: false, message: "한 번에 동기화할 수 있는 건수를 초과했어요" }, 400);
    }

    /* ---------- 2026-12-29.10: MES 탱크 추가·이름 변경·삭제 후보(diff) 감지 ----------
       · 추가  : D1 에 없는 tank_key → 추가 + diff.added
       · 변경  : MES 가 tank_name 을 명시했고 기존 tank_name 과 다름 → tank_name 만 갱신(사용자 display_name 보존) + diff.renamed
       · 누락  : fullSnapshot:true 또는 line 을 명시했을 때만 — D1 에서 지우지 않고 missing 후보로만 반환(분석값·이력 보존)
       · diff 가 있으면 push_history(kind='chemsync') 에 자동 공지 1건 기록 → 앱 '공지 → 알림' 팝업에 나타난다 */
    const diff = { added: [], renamed: [], missing: [] };
    const syncLineRaw = normChemLine(body.line !== undefined ? body.line : body.line_id);
    const fullSnap = body.fullSnapshot === true || body.full_snapshot === true || body.fullSnapshot === 1 || body.fullSnapshot === "1" || body.fullSnapshot === "true";
    const incomingByKey = new Map();
    const touchedLines = new Set();
    for (const t of tanksIn) {
      if (!t || typeof t !== "object") continue;
      const tankNo = normChemTankNo(t.tank_no !== undefined ? t.tank_no : (t.tankNo !== undefined ? t.tankNo : t.tank_key));
      if (!tankNo) continue;
      const key = chemTankKey(tankNo);
      const cur = await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_key = ?").bind(key).first();
      const line_id = normChemLine(t.line_id !== undefined ? t.line_id : t.line) || (cur ? String(cur.line_id || "silver") : "silver");
      incomingByKey.set(key, { tankNo, key, cur, line_id, raw: t });
      touchedLines.add(line_id);
    }
    for (const info of incomingByKey.values()) {
      const { tankNo, key, cur, line_id, raw } = info;
      if (!cur) {
        const nm = cleanStr(raw.tank_name !== undefined ? raw.tank_name : (raw.tankName !== undefined ? raw.tankName : ""), 60) || ("cte-ag1-" + tankNo);
        diff.added.push({ tank_key: key, line_id, tank_no: tankNo, tank_name: nm });
      } else {
        let newName = "";
        if (Object.prototype.hasOwnProperty.call(raw, "tank_name")) newName = cleanStr(raw.tank_name, 60);
        else if (Object.prototype.hasOwnProperty.call(raw, "tankName")) newName = cleanStr(raw.tankName, 60);
        const oldName = String(cur.tank_name || "");
        if (newName && newName !== oldName) diff.renamed.push({ tank_key: key, line_id: String(cur.line_id || line_id), tank_no: tankNo, from: oldName, to: newName });
      }
    }
    if (fullSnap || syncLineRaw) {
      const checkLines = fullSnap ? Array.from(touchedLines) : [syncLineRaw];
      for (const ln of checkLines) {
        if (!ln) continue;
        const rows = await env.DB.prepare("SELECT * FROM chem_tanks WHERE line_id = ?").bind(ln).all();
        for (const r of ((rows && rows.results) || [])) {
          const k = String(r.tank_key || "");
          if (!k || incomingByKey.has(k)) continue;
          diff.missing.push({ tank_key: k, line_id: ln, tank_no: String(r.tank_no || ""), tank_name: String(r.tank_name || ""), display_name: String(r.display_name || "") });
        }
      }
    }
    const hasDiff = diff.added.length > 0 || diff.renamed.length > 0 || diff.missing.length > 0;
    if (body.dryRun === true || body.dryRun === "true" || body.dryRun === 1 || body.dryRun === "1") {
      return jsonResp({ ok: true, dryRun: true, diff, synced: out, total: 0 });
    }

    for (const t of tanksIn) {
      if (!t || typeof t !== "object") { out.skipped++; continue; }
      const tankNo = normChemTankNo(t.tank_no !== undefined ? t.tank_no : (t.tankNo !== undefined ? t.tankNo : t.tank_key));
      if (!tankNo) { out.skipped++; continue; }
      const key = chemTankKey(tankNo);
      const cur = await env.DB.prepare("SELECT * FROM chem_tanks WHERE tank_key = ?").bind(key).first();
      const line_id = normChemLine(t.line_id !== undefined ? t.line_id : t.line) || (cur ? String(cur.line_id || "silver") : "silver");
      const pick = (keys, curVal, dflt) => {
        for (const k of keys) if (Object.prototype.hasOwnProperty.call(t, k) && t[k] !== undefined) return t[k];
        return curVal !== undefined && curVal !== null ? curVal : dflt;
      };
      const tank_name = cleanStr(pick(["tank_name", "tankName"], cur && cur.tank_name, "cte-ag1-" + tankNo), 60) || ("cte-ag1-" + tankNo);
      const tank_volume_l = chemNumOrNull(pick(["tank_volume_l", "tankVolumeL", "tankVolume"], cur && cur.tank_volume_l, null));
      let initial_bath_date = cleanStr(pick(["initial_bath_date", "initialBathDate"], cur && cur.initial_bath_date, ""), 10);
      if (initial_bath_date && !validDateStr(initial_bath_date)) initial_bath_date = "";
      const bath_cycle_days = chemIntOrNull(pick(["bath_cycle_days", "bathCycleDays", "bathCycle"], cur && cur.bath_cycle_days, null));
      const max_partial_drain_pct = chemNumOrNull(pick(["max_partial_drain_pct", "maxPartialDrainPct", "maxPartialDrainPercent"], cur && cur.max_partial_drain_pct, null));
      const default_chemical = cleanStr(pick(["default_chemical", "defaultChemical", "defaultChemicalName"], cur && cur.default_chemical, ""), 60);
      const notes = cleanStr(pick(["notes", "tankProcessNotes"], cur && cur.notes, ""), 500);
      await env.DB.prepare("INSERT INTO chem_tanks (tank_key, line_id, tank_no, tank_name, tank_volume_l, initial_bath_date, bath_cycle_days, max_partial_drain_pct, default_chemical, notes, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(tank_key) DO UPDATE SET line_id = excluded.line_id, tank_name = excluded.tank_name, tank_volume_l = excluded.tank_volume_l, initial_bath_date = excluded.initial_bath_date, bath_cycle_days = excluded.bath_cycle_days, max_partial_drain_pct = excluded.max_partial_drain_pct, default_chemical = excluded.default_chemical, notes = excluded.notes, updated_at = excluded.updated_at")
        .bind(key, line_id, tankNo, tank_name, tank_volume_l, initial_bath_date, bath_cycle_days, max_partial_drain_pct, default_chemical, notes, now).run();
      out.tanks++;
    }

    for (const it of itemsIn) {
      if (!it || typeof it !== "object") { out.skipped++; continue; }
      let parsedTank = "", parsedItem = "", parsedUnit = "";
      const rawKey = cleanStr(it.item_key !== undefined ? it.item_key : it.itemKey, 120);
      if (rawKey && rawKey.includes("||")) {
        const parts = rawKey.split("||");
        if (parts.length >= 4) { parsedTank = parts[1]; parsedItem = parts[2]; parsedUnit = parts[3]; }
      }
      const tankNo = normChemTankNo(it.tank_no !== undefined ? it.tank_no : (it.tankNo !== undefined ? it.tankNo : parsedTank));
      const item_name = cleanStr(it.item_name !== undefined ? it.item_name : (it.item !== undefined ? it.item : (it.itemName !== undefined ? it.itemName : parsedItem)), 60);
      const unitRaw = it.unit !== undefined ? it.unit : parsedUnit;
      const unit = chemCanonAnyUnit(unitRaw);
      if (!tankNo || !item_name || unit === null) { out.skipped++; continue; }
      const key = chemItemKey(tankNo, item_name, unit);
      const cur = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(key).first();
      let line_id = normChemLine(it.line_id !== undefined ? it.line_id : it.line);
      if (!line_id && cur) line_id = String(cur.line_id || "silver");
      if (!line_id) {
        const tRow = await env.DB.prepare("SELECT line_id FROM chem_tanks WHERE tank_no = ?").bind(tankNo).first();
        line_id = tRow ? String(tRow.line_id || "silver") : "silver";
      }
      const pick = (keys, curVal, dflt) => {
        for (const k of keys) if (Object.prototype.hasOwnProperty.call(it, k) && it[k] !== undefined) return it[k];
        return curVal !== undefined && curVal !== null ? curVal : dflt;
      };
      const spec_min = chemNumOrNull(pick(["spec_min", "specMin"], cur && cur.spec_min, null));
      const spec_max = chemNumOrNull(pick(["spec_max", "specMax"], cur && cur.spec_max, null));
      const control_min = chemNumOrNull(pick(["control_min", "controlMin"], cur && cur.control_min, null));
      const control_max = chemNumOrNull(pick(["control_max", "controlMax"], cur && cur.control_max, null));
      const target_value = chemNumOrNull(pick(["target_value", "targetValue", "target"], cur && cur.target_value, null));
      const chemical_name = cleanStr(pick(["chemical_name", "chemicalName"], cur && cur.chemical_name, ""), 60);
      const canonicalName = cur ? String(cur.item_name) : item_name;
      const canonicalUnit = cur ? String(cur.unit) : unit;
      const tank_key = chemTankKey(tankNo);
      await env.DB.prepare("INSERT INTO chem_items (item_key, tank_key, line_id, item_name, unit, spec_min, spec_max, control_min, control_max, target_value, chemical_name, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(item_key) DO UPDATE SET line_id = excluded.line_id, item_name = excluded.item_name, unit = excluded.unit, spec_min = excluded.spec_min, spec_max = excluded.spec_max, control_min = excluded.control_min, control_max = excluded.control_max, target_value = excluded.target_value, chemical_name = excluded.chemical_name, updated_at = excluded.updated_at")
        .bind(key, tank_key, line_id, canonicalName, canonicalUnit, spec_min, spec_max, control_min, control_max, target_value, chemical_name, now).run();
      out.items++;
    }

    // 2026-12-29.18: 이번 sync 로 들어온 항목별 최신 분석값을 모아 규격 판정(규격 바깥만 규격 이탈 알림)
    const latestSynced = new Map();
    for (const a of analysesIn) {
      if (!a || typeof a !== "object") { out.skipped++; continue; }
      const tankNo = normChemTankNo(a.tank_no !== undefined ? a.tank_no : (a.tankNo !== undefined ? a.tankNo : (a.tank !== undefined ? a.tank : "")));
      const measured_at = cleanStr(a.measured_at !== undefined ? a.measured_at : (a.date !== undefined ? a.date : a.measuredAt), 10);
      const value = chemNumOrNull(a.value !== undefined ? a.value : a.resultValue);
      if (!tankNo || !validDateStr(measured_at) || value === null) { out.skipped++; continue; }
      let item_name = cleanStr(a.item_name !== undefined ? a.item_name : (a.item !== undefined ? a.item : (a.itemName !== undefined ? a.itemName : "")), 60);
      const unit = chemCanonAnyUnit(a.unit);
      if (!item_name || unit === null) { out.skipped++; continue; }
      let line_id = normChemLine(a.line_id !== undefined ? a.line_id : a.line);
      const ik = chemItemKey(tankNo, item_name, unit);
      const itRow = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(ik).first();
      if (itRow) { item_name = String(itRow.item_name); if (!line_id) line_id = String(itRow.line_id || "silver"); }
      if (!line_id) {
        const tRow = await env.DB.prepare("SELECT line_id FROM chem_tanks WHERE tank_no = ?").bind(tankNo).first();
        line_id = tRow ? String(tRow.line_id || "silver") : "silver";
      }
      const unitFinal = itRow ? String(itRow.unit) : unit;
      const source = (a.source === "manual" || a.source === "mes") ? a.source : "mes";
      await env.DB.prepare("INSERT INTO chem_analyses (line_id, tank_no, item_name, unit, measured_at, value, source, imported_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(line_id, tank_no, item_name, measured_at) DO UPDATE SET value = excluded.value, unit = excluded.unit, source = excluded.source, imported_at = excluded.imported_at")
        .bind(line_id, tankNo, item_name, unitFinal, measured_at, value, source, now).run();
      out.analyses++;
      if (itRow) {
        const prevS = latestSynced.get(ik);
        if (!prevS || measured_at >= prevS.measured_at) {
          latestSynced.set(ik, { line_id, tank_no: tankNo, item_name, unit: unitFinal, measured_at, value, itemRow: itRow });
        }
      }
    }
    // 2026-12-30.6: 규격 판정은 항상 '제일 최신 분석값' 기준 — 이번 payload 의 최신값이 아니라 DB 전체에서 그 항목의 최신 측정값을 다시 읽어 판정(과거 이탈 무시)
    const oosList = [];
    for (const e of latestSynced.values()) {
      let latestRow = null;
      try {
        latestRow = await env.DB.prepare("SELECT measured_at, value FROM chem_analyses WHERE line_id = ? AND tank_no = ? AND item_name = ? AND unit = ? ORDER BY measured_at DESC, id DESC LIMIT 1")
          .bind(e.line_id, e.tank_no, e.item_name, e.unit).first();
      } catch (err) { latestRow = null; }
      const latestVal = latestRow ? Number(latestRow.value) : e.value;
      const latestDate = latestRow ? String(latestRow.measured_at || e.measured_at) : e.measured_at;
      const jud = chemSpecStatus(e.itemRow, latestVal);
      if (!jud.out) continue;
      oosList.push({
        line_id: e.line_id, tank_no: e.tank_no, item_name: e.item_name, unit: e.unit,
        measured_at: latestDate, value: latestVal, dir: jud.dir, label: jud.label,
        spec_min: chemNumOrNull(e.itemRow.spec_min), spec_max: chemNumOrNull(e.itemRow.spec_max),
      });
    }

    for (const ev of eventsIn) {
      if (!ev || typeof ev !== "object") { out.skipped++; continue; }
      const v = validateChemEventBody(ev);
      if (v.error) { out.skipped++; continue; }
      let tank = await chemFindTank(env, cleanStr(ev.tank_key !== undefined ? ev.tank_key : ev.tankKey, 60),
        ev.tank_no !== undefined ? ev.tank_no : ev.tankNo, ev.line_id !== undefined ? ev.line_id : ev.line);
      const tankNo = tank ? tank.tank_no : normChemTankNo(ev.tank_no !== undefined ? ev.tank_no : ev.tankNo);
      if (!tankNo) { out.skipped++; continue; }
      const line_id = tank ? tank.line_id : (normChemLine(ev.line_id !== undefined ? ev.line_id : ev.line) || "silver");
      const tank_key = tank ? tank.tank_key : chemTankKey(tankNo);
      let id = cleanStr(ev.id, 80).replace(/[^A-Za-z0-9_.:-]/g, "");
      if (!id) id = chemEventId();
      const s = v.value;
      const created_by = s.created_by || cleanStr(ev.createdBy, 20) || "CMTS";
      const created_at = cleanStr(ev.created_at !== undefined ? ev.created_at : ev.createdAt, 40) || now;
      const updated_at = cleanStr(ev.updated_at !== undefined ? ev.updated_at : ev.updatedAt, 40) || now;
      await env.DB.prepare("INSERT INTO chem_events (id, line_id, tank_key, tank_no, event_type, event_date, chemical_name, amount, unit, memo, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET line_id = excluded.line_id, tank_key = excluded.tank_key, tank_no = excluded.tank_no, event_type = excluded.event_type, event_date = excluded.event_date, chemical_name = excluded.chemical_name, amount = excluded.amount, unit = excluded.unit, memo = excluded.memo, created_by = excluded.created_by, updated_at = excluded.updated_at")
        .bind(id, line_id, tank_key, tankNo, s.event_type, s.event_date, s.chemical_name, s.amount, s.unit, s.memo, created_by, created_at, updated_at).run();
      out.events++;
    }

    const touched = out.tanks + out.items + out.analyses + out.events;
    if (touched > 0) await bumpSyncRev(env, ["chem"]);
    if (hasDiff || oosList.length) {
      // 2026-12-29.10: 삭제 후보(missing)는 지우지 않고 계속 남으므로, 마지막으로 알린 집합과 같으면 다시 알리지 않는다(KV 서명)
      let realMissing = diff.missing;
      if (realMissing.length && env.CMTS_DATA) {
        try {
          const sig = realMissing.map((x) => x.tank_key).sort().join(',');
          const prevSig = (await env.CMTS_DATA.get('chem:sync:missing_sig')) || '';
          await env.CMTS_DATA.put('chem:sync:missing_sig', sig);
          if (sig === prevSig) realMissing = [];
        } catch (e) {}
      }
      const parts = [];
      if (diff.added.length) parts.push("추가 " + diff.added.map((x) => x.tank_no + (x.tank_name ? " " + x.tank_name : "")).join(", "));
      if (diff.renamed.length) parts.push("이름 변경 " + diff.renamed.map((x) => x.tank_no + " " + (x.from || "?") + " → " + x.to).join(", "));
      if (realMissing.length) parts.push("MES 삭제 후보 " + realMissing.map((x) => x.tank_no + (x.tank_name ? " " + x.tank_name : "")).join(", ") + " (이력 보존)");
      // 2026-12-29.18: 규격 바깥 값만 규격 이탈로 알림 문구에 추가 (규격 안쪽·관리기준 위/아래는 문구 없음)
      if (oosList.length) {
        parts.push("규격 이탈 " + oosList.map((x) => {
          const rng = (x.spec_min !== null || x.spec_max !== null)
            ? " (규격 " + (x.spec_min === null ? "" : x.spec_min) + "~" + (x.spec_max === null ? "" : x.spec_max) + (x.dir === "high" ? " 초과" : " 미만") + ")"
            : "";
          return x.tank_no + " " + x.item_name + " " + x.value + (x.unit ? " " + x.unit : "") + " " + x.label + rng;
        }).join(", "));
      }
      if (parts.length) {
      const title = (diff.added.length || diff.renamed.length || realMissing.length) ? "🧪 MES 약품 탱크 변경" : "🧪 MES 약품 규격 이탈";
      const noticeBody = parts.join(" · ").slice(0, 1500);
      let dup = false;
      try {
        const last = await env.DB.prepare("SELECT body, created_at FROM push_history WHERE kind = 'chemsync' ORDER BY id DESC LIMIT 1").first();
        if (last && String(last.body || "") === noticeBody) {
          const tms = Date.parse(last.created_at || "");
          if (Number.isFinite(tms) && (Date.now() - tms) < 24 * 3600 * 1000) dup = true;
        }
      } catch (e) {}
      if (!dup) {
        await addPushHistory(env, { kind: "chemsync", title, body: noticeBody, sent: 0, failed: 0, excluded_admin: 0, member_count: 0 });
        if (body.push === true) {
          try { await sendPushToRole(env, ["admin", "lead"], { title, body: noticeBody, tag: "team4-chemsync", url: "/?tab=chem", type: "chemsync" }); } catch (e) {}
        }
      }
      }
    }
    return jsonResp({ ok: true, source: cleanStr(body.source, 40) || "cmts", synced: out, total: touched, diff, outOfSpec: oosList });
  }

  return jsonResp({ ok: false, message: "Not Found" }, 404);
}

/* ============================================================
   2026-12-30.6: 근퇴 기록 API (D1 team_attendance)
   · GET    /api/attendance?name= — admin/lead 는 전체 + weeklyTotals, 일반 팀원은 name 기준 본인 기록만 · specialWeeks 포함
   · PUT/POST /api/attendance — (work_date, name) UPSERT · 서버에서 out_time 보정(식사X) · bumpSyncRev
   · DELETE /api/attendance/:id — 본인 또는 admin/lead 만 삭제
   · PUT/POST /api/attendance/special-week — 관리자·라인장 PIN 허용 · 관리자 특별연장근무제도 지정 주차 64시간 (attendance_special_weeks) · 2026-12-31.3
   · 식사X 보정: 미체크 out_time = raw_out_time / 체크 시 17:00은 그대로, 그 외 +30분 (최대 23:59 clamp)
   · 2026-12-30.10: 근무 = (퇴근−출근) − 점심 1시간(12:00~13:00 겹친 만큼) · 08:00 이전 출근은 그 차이만큼 근무 포함
   · 잔업 = max(0, 근무 − 480분) · 주간: 주 근무 / 잔업 합계 / 기준 한도(52h 또는 특별연장 64h) / 잔여(한도−주 근무, 음수 가능)
   ============================================================ */
const ATTENDANCE_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS team_attendance (id INTEGER PRIMARY KEY AUTOINCREMENT, work_date TEXT NOT NULL, line TEXT NOT NULL DEFAULT '', name TEXT NOT NULL, in_time TEXT NOT NULL, raw_out_time TEXT NOT NULL, out_time TEXT NOT NULL, no_meal INTEGER NOT NULL DEFAULT 0, leave_type TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE(work_date, name))",
  "CREATE INDEX IF NOT EXISTS idx_attendance_date ON team_attendance(work_date)",
  "CREATE TABLE IF NOT EXISTS attendance_special_weeks (week_start TEXT PRIMARY KEY, limit_hours INTEGER NOT NULL DEFAULT 64, updated_by TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL)",
];
let attendanceSchemaReady = false;
let attendanceSchemaPromise = null;
async function ensureAttendanceSchema(env) {
  if (!dbReady(env)) return false;
  if (attendanceSchemaReady) return true;
  if (!attendanceSchemaPromise) {
    attendanceSchemaPromise = (async () => {
      for (const sql of ATTENDANCE_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2026-12-30.12: 기존 테이블에 leave_type 컬로 추가(이미 있으면 무시) — 기존 기록 무손실
      try { await env.DB.prepare("ALTER TABLE team_attendance ADD COLUMN leave_type TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      attendanceSchemaReady = true;
      return true;
    })().catch(() => { attendanceSchemaPromise = null; return false; });
  }
  return attendanceSchemaPromise;
}
/* 2026-12-30.22: 근태 구분 — ''(일반) · am_half(오전반차) · pm_half(오후반차) · annual(연차) · early(조퇴) · vacation(휴가) */
const ATT_LEAVE_TYPES = ["", "am_half", "pm_half", "annual", "early", "vacation"];
const ATT_VACATION_MAX_DAYS = 60;   // 휴가 기간 최대 60일
function attNormLeave(v) { const s = String(v === null || v === undefined ? "" : v).trim().toLowerCase(); return ATT_LEAVE_TYPES.includes(s) ? s : ""; }
function attLunchOverlap(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.min(b, ATT_LUNCH_END) - Math.max(a, ATT_LUNCH_START));
}
function attParseTime(v) {
  const s = String(v === null || v === undefined ? "" : v).trim();
  if (!s) return "";
  let h = NaN, mi = NaN;
  let m = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (m) { h = Number(m[1]); mi = Number(m[2]); }
  else {
    m = /^(\d{3,4})$/.exec(s.replace(/\D/g, ""));
    if (m) { const d = m[1]; h = Number(d.slice(0, d.length - 2)); mi = Number(d.slice(-2)); }
  }
  if (!Number.isFinite(h) || !Number.isFinite(mi) || h < 0 || h > 23 || mi < 0 || mi > 59) return "";
  return String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0");
}
function attToMin(hhmm) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
}
function attFromMin(mins) {
  const c = Math.max(0, Math.min(23 * 60 + 59, Math.round(mins)));
  return String(Math.floor(c / 60)).padStart(2, "0") + ":" + String(c % 60).padStart(2, "0");
}
function attOutTime(rawOut, noMeal) {
  const r = attParseTime(rawOut);
  if (!r) return "";
  if (!noMeal) return r;
  if (r === "17:00") return r;   // 2026-12-30.10: 17:00 퇴근은 식사X 체크 실수여도 그대로 17:00
  return attFromMin(attToMin(r) + 30);
}
function attMinutes(inTime, outTime) {
  const a = attToMin(attParseTime(inTime)), b = attToMin(attParseTime(outTime));
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, b - a);
}
/* 2026-12-30.10: 근무·잔업 — 08:00~17:00 점심 1시간 제외 = 8시간 정규 · 08:00 이전 출근은 그 차이만큼 근무 포함 · 8시간 초과분 = 잔업 */
const ATT_LUNCH_START = 12 * 60, ATT_LUNCH_END = 13 * 60;
const ATT_STD_WORK_MIN = 8 * 60;
const ATT_WEEK_LIMIT_HOURS = 52;
const ATT_SPECIAL_LIMIT_HOURS = 64;
/* 2026-12-30.12: 근태 구분별 근무시간 (프론트 index.html 과 동일 공식)
   annual → 0 · 그 외(일반 · 오전반차 · 오후반차 · 조퇴)는 실제 입력된 출근~퇴근으로 계산
   (반차도 자동 채운 시각을 사용자가 수정할 수 있으므로 고정 상수 없이 실제 in/out 사용)
   점심(12:00~13:00) 겹친 분만 차감(lunchOverlap · 최대 60분) */
function attWorkMinutes(inTime, outTime, leaveType) {
  const lt = attNormLeave(leaveType);
  if (lt === "annual" || lt === "vacation") return 0;
  const a = attToMin(attParseTime(inTime)), b = attToMin(attParseTime(outTime));
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  const span = Math.max(0, b - a);
  return Math.max(0, span - attLunchOverlap(a, b));
}
function attOvertimeMinutes(inTime, outTime, leaveType) {
  return Math.max(0, attWorkMinutes(inTime, outTime, leaveType) - ATT_STD_WORK_MIN);
}
function attHoursOf(mins) { return Math.round((Math.max(0, Number(mins) || 0) / 60) * 100) / 100; }
function attFmtMinutes(mins) { const m = Math.max(0, Math.round(Number(mins) || 0)); return Math.floor(m / 60) + "시간 " + (m % 60) + "분"; }
function attWeekBounds(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  if (!m) return { from: "", to: "" };
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  const diff = (d.getUTCDay() + 6) % 7;   // 월요일 시작
  const from = new Date(d.getTime() - diff * 86400000).toISOString().slice(0, 10);
  const to = new Date(d.getTime() - diff * 86400000 + 6 * 86400000).toISOString().slice(0, 10);
  return { from, to };
}
function normalizeAttendance(r) {
  if (!r) return null;
  return {
    id: Number(r.id) || 0,
    work_date: String(r.work_date || ""),
    line: String(r.line || ""),
    name: String(r.name || ""),
    in_time: String(r.in_time || ""),
    raw_out_time: String(r.raw_out_time || ""),
    out_time: String(r.out_time || ""),
    no_meal: !!Number(r.no_meal),
    leave_type: attNormLeave(r.leave_type),
    minutes: attMinutes(r.in_time, r.out_time),
    work_minutes: attWorkMinutes(r.in_time, r.out_time, r.leave_type),
    overtime_minutes: attOvertimeMinutes(r.in_time, r.out_time, r.leave_type),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}
function attSpecialLimitMap(rows) {
  const m = new Map();
  for (const r of (rows || [])) if (r && r.week_start) m.set(String(r.week_start), Math.max(1, Number(r.limit_hours) || ATT_SPECIAL_LIMIT_HOURS));
  return m;
}
function attWeeklyTotals(records, from, to, specialMap) {
  const spH = specialMap && specialMap.get(from) ? specialMap.get(from) : 0;
  const limitH = spH || ATT_WEEK_LIMIT_HOURS;
  const limitMin = limitH * 60;
  const agg = new Map();
  for (const r of (records || [])) {
    if (from && r.work_date < from) continue;
    if (to && r.work_date > to) continue;
    let a = agg.get(r.name);
    if (!a) { a = { name: r.name, line: r.line || "", minutes: 0, work_minutes: 0, overtime_minutes: 0, days: 0 }; agg.set(r.name, a); }
    a.minutes += Number(r.minutes) || 0;
    a.work_minutes += Number(r.work_minutes) || 0;
    a.overtime_minutes += Number(r.overtime_minutes) || 0;
    a.days += 1;
    if (!a.line && r.line) a.line = r.line;
  }
  const out = Array.from(agg.values()).map((a) => {
    const rem = limitMin - a.work_minutes;
    return Object.assign({}, a, {
      hours: attHoursOf(a.work_minutes),
      overtime_hours: attHoursOf(a.overtime_minutes),
      limit_hours: limitH, limit_minutes: limitMin,
      remaining_minutes: rem, remaining_hours: Math.round((rem / 60) * 100) / 100, remaining_negative: rem < 0,
      special: !!spH,
      text: attFmtMinutes(a.work_minutes), overtime_text: attFmtMinutes(a.overtime_minutes),
      remaining_text: (rem < 0 ? "-" : "") + attFmtMinutes(Math.abs(rem)),
    });
  });
  out.sort((x, y) => (y.work_minutes - x.work_minutes) || String(x.name).localeCompare(String(y.name)));
  return out;
}
async function attReadSpecialWeeks(env) {
  const res = await env.DB.prepare("SELECT * FROM attendance_special_weeks ORDER BY week_start DESC").all();
  return ((res && res.results) || []).map((r) => ({
    week_start: String(r.week_start || ""),
    limit_hours: Math.max(1, Number(r.limit_hours) || ATT_SPECIAL_LIMIT_HOURS),
    updated_by: String(r.updated_by || ""),
    updated_at: String(r.updated_at || ""),
  }));
}
async function attLookupLine(env, name) {
  try {
    const au = await readDefectAuthors(env);
    for (const a of ((au && au.authors) || [])) {
      if (a && String(a.name || "").trim() === name) return String(a.line || "");
    }
  } catch (e) {}
  return "";
}
async function handleAttendanceApi(request, env, ctx, url, p) {
  const method = request.method;
  if (!dbReady(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["D1"], message: "근태 저장소(D1)가 아직 연결되지 않았습니다" }, 503);
  await ensureAttendanceSchema(env);
  const sp = url.searchParams;
  const adminOk = await isAdminPin(request, env);
  const leadOk = adminOk ? false : await isLeadPin(request, env);
  const privOk = adminOk || leadOk;

  if (p === "/api/attendance" && method === "GET") {
    const weekRef = validDateStr(sp.get("week")) ? cleanStr(sp.get("week"), 10) : kstDateStr();
    const wb = attWeekBounds(weekRef);
    const specialWeeks = await attReadSpecialWeeks(env);
    const smap = attSpecialLimitMap(specialWeeks);
    const res = await env.DB.prepare("SELECT * FROM team_attendance ORDER BY work_date DESC, id DESC").all();
    const all = ((res && res.results) || []).map(normalizeAttendance).filter(Boolean);
    if (privOk) {
      return jsonResp({ ok: true, mode: "all", week: wb, records: all, weeklyTotals: attWeeklyTotals(all, wb.from, wb.to, smap), specialWeeks, serverNow: Date.now() });
    }
    const name = cleanStr(sp.get("name") || request.headers.get("X-User-Name") || "", 20);
    const mine = name ? all.filter((r) => r.name === name) : [];
    return jsonResp({ ok: true, mode: "self", name, week: wb, records: mine, weeklyTotals: attWeeklyTotals(mine, wb.from, wb.to, smap), specialWeeks, serverNow: Date.now() });
  }

  if (p === "/api/attendance" && (method === "PUT" || method === "POST")) {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    body = body || {};
    const work_date = cleanStr(body.work_date !== undefined ? body.work_date : body.date, 10);
    if (!validDateStr(work_date)) return jsonResp({ ok: false, message: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    const name = cleanStr(body.name, 20);
    if (!name) return jsonResp({ ok: false, message: "이름이 필요해요 (옵션 → 내 이름)" }, 400);
    const leave_type = attNormLeave(body.leave_type !== undefined ? body.leave_type : body.leaveType);
    let in_time = attParseTime(body.in_time !== undefined ? body.in_time : body.inTime);
    let raw_out_time = attParseTime(body.raw_out_time !== undefined ? body.raw_out_time : (body.out_time !== undefined ? body.out_time : body.outTime));
    const nm = body.no_meal !== undefined ? body.no_meal : body.noMeal;
    let no_meal = (nm === true || nm === 1 || nm === "1" || nm === "true") ? 1 : 0;
    let out_time = "";
    // 2026-12-30.12: 근태 구분별 서버 정규화 (프론트와 동일 규칙)
    //   · 반차(am_half/pm_half)도 자동 채운 시각을 사용자가 수정할 수 있으므로 서버는 받은 시각 그대로 사용
    if (leave_type === "annual" || leave_type === "vacation") {
      // 연차 · 휴가 — 시간 없이 하루 넘김 · 근무 0h
      in_time = ""; raw_out_time = ""; out_time = ""; no_meal = 0;
    } else {
      if (!in_time) return jsonResp({ ok: false, message: "출근 시간 형식이 올바르지 않아요 (예: 08:00 / 0800)" }, 400);
      if (!raw_out_time) return jsonResp({ ok: false, message: "퇴근 시간 형식이 올바르지 않아요 (예: 19:00 / 1900)" }, 400);
      // pm_half · early 는 식사X 미적용 (out_time = raw_out_time)
      if (leave_type === "pm_half" || leave_type === "early") no_meal = 0;
      out_time = attOutTime(raw_out_time, no_meal);
    }
    let line = cleanStr(body.line, 20);
    if (!line) line = await attLookupLine(env, name);
    const now = nowIso();
    const cur = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date = ? AND name = ?").bind(work_date, name).first();
    if (cur) {
      await env.DB.prepare("UPDATE team_attendance SET line = ?, in_time = ?, raw_out_time = ?, out_time = ?, no_meal = ?, leave_type = ?, updated_at = ? WHERE id = ?")
        .bind(line, in_time, raw_out_time, out_time, no_meal, leave_type, now, Number(cur.id)).run();
    } else {
      await env.DB.prepare("INSERT INTO team_attendance (work_date, line, name, in_time, raw_out_time, out_time, no_meal, leave_type, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
        .bind(work_date, line, name, in_time, raw_out_time, out_time, no_meal, leave_type, now, now).run();
    }
    const row = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date = ? AND name = ?").bind(work_date, name).first();
    await bumpSyncRev(env, ["work"]);
    try {
      const bRec = cur ? normalizeAttendance(cur) : null;
      const aRec = normalizeAttendance(row);
      if (!cur || !attAuditSame(bRec, aRec)) await recordAudit(env, request, body, { action: cur ? "update" : "create", target: "attendance", targetId: aRec ? aRec.id : 0, summary: admAttendanceSummary(bRec, aRec), before: bRec, after: aRec });
    } catch (e) {}
    return jsonResp({ ok: true, updated: !!cur, record: normalizeAttendance(row) }, cur ? 200 : 201);
  }

  if (p === "/api/attendance/vacation-range" && (method === "PUT" || method === "POST")) {
    // 2026-12-30.22: 휴가 기간 저장 — start_date ~ end_date 모든 날짜에 leave_type='vacation' 행을 UPSERT
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    body = body || {};
    const start = cleanStr(body.start_date !== undefined ? body.start_date : (body.start !== undefined ? body.start : body.from), 10);
    const end = cleanStr(body.end_date !== undefined ? body.end_date : (body.end !== undefined ? body.end : body.to), 10);
    if (!validDateStr(start)) return jsonResp({ ok: false, message: "시작일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    if (!validDateStr(end)) return jsonResp({ ok: false, message: "종료일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    if (end < start) return jsonResp({ ok: false, message: "종료일은 시작일보다 빠를 수 없어요" }, 400);
    const name = cleanStr(body.name, 20);
    if (!name) return jsonResp({ ok: false, message: "이름이 필요해요 (옵션 → 내 이름)" }, 400);
    const dates = [];
    let cur = start, guard = 0;
    while (cur <= end && guard++ <= 400) {
      dates.push(cur);
      const d = new Date(cur + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() + 1);
      cur = d.toISOString().slice(0, 10);
    }
    if (!dates.length) return jsonResp({ ok: false, message: "기간을 선택해 주세요" }, 400);
    if (dates.length > ATT_VACATION_MAX_DAYS) return jsonResp({ ok: false, message: "휴가는 최대 " + ATT_VACATION_MAX_DAYS + "일까지 저장할 수 있어요" }, 400);
    let line = cleanStr(body.line, 20);
    if (!line) line = await attLookupLine(env, name);
    const now = nowIso();
    const beforeRows = [];
    for (const ds of dates) {
      const row = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date = ? AND name = ?").bind(ds, name).first();
      if (row) beforeRows.push(normalizeAttendance(row));
      if (row) {
        await env.DB.prepare("UPDATE team_attendance SET line = ?, in_time = '', raw_out_time = '', out_time = '', no_meal = 0, leave_type = 'vacation', updated_at = ? WHERE id = ?")
          .bind(line || "", now, Number(row.id)).run();
      } else {
        await env.DB.prepare("INSERT INTO team_attendance (work_date, line, name, in_time, raw_out_time, out_time, no_meal, leave_type, created_at, updated_at) VALUES (?,?,?,'','','',0,'vacation',?,?)")
          .bind(ds, line || "", name, now, now).run();
      }
    }
    await bumpSyncRev(env, ["work"]);
    const res = await env.DB.prepare("SELECT * FROM team_attendance WHERE name = ? AND work_date >= ? AND work_date <= ? ORDER BY work_date ASC").bind(name, start, end).all();
    const records = ((res && res.results) || []).map(normalizeAttendance).filter(Boolean);
    await recordAudit(env, request, body, { action: "update", target: "attendance", targetId: name + ":" + start + "~" + end, summary: "근퇴 " + name + " 휴가 " + start + "~" + end + " (" + dates.length + "일)", before: { kind: "attendance_range", name, start, end, rows: beforeRows }, after: { kind: "attendance_range", name, start, end, rows: records } });
    return jsonResp({ ok: true, count: dates.length, start_date: start, end_date: end, name, records }, 201);
  }

  if (p === "/api/attendance/special-week" && (method === "PUT" || method === "POST")) {
    // 2026-12-31.3: 특별연장 64시간 ON/OFF — 관리자 + 라인장 허용 (일반 팀원·미인증은 401)
    if (!privOk) return jsonResp({ ok: false, message: "관리자 또는 라인장 PIN이 필요해요" }, 401);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    body = body || {};
    const wIn = cleanStr(body.weekStart !== undefined ? body.weekStart : (body.week_start !== undefined ? body.week_start : body.week), 10);
    if (!validDateStr(wIn)) return jsonResp({ ok: false, message: "주차 시작일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    const ws = attWeekBounds(wIn).from;
    const enRaw = body.enabled !== undefined ? body.enabled : body.enable;
    const enabled = (enRaw === true || enRaw === 1 || enRaw === "1" || enRaw === "true");
    const now = nowIso();
    const prevSpRow = await env.DB.prepare("SELECT * FROM attendance_special_weeks WHERE week_start = ?").bind(ws).first().catch(() => null);
    if (enabled) {
      let lh = Number(body.limitHours !== undefined ? body.limitHours : (body.limit_hours !== undefined ? body.limit_hours : ATT_SPECIAL_LIMIT_HOURS));
      if (!Number.isFinite(lh)) lh = ATT_SPECIAL_LIMIT_HOURS;
      lh = Math.max(1, Math.min(168, Math.round(lh)));
      const by = cleanStr(body.by !== undefined ? body.by : body.name, 20) || "관리자";
      await env.DB.prepare("INSERT INTO attendance_special_weeks (week_start, limit_hours, updated_by, updated_at) VALUES (?,?,?,?) ON CONFLICT(week_start) DO UPDATE SET limit_hours = excluded.limit_hours, updated_by = excluded.updated_by, updated_at = excluded.updated_at").bind(ws, lh, by, now).run();
    } else {
      await env.DB.prepare("DELETE FROM attendance_special_weeks WHERE week_start = ?").bind(ws).run();
    }
    await bumpSyncRev(env, ["work"]);
    const specialWeeks = await attReadSpecialWeeks(env);
    const row = await env.DB.prepare("SELECT * FROM attendance_special_weeks WHERE week_start = ?").bind(ws).first();
    const special = row ? { week_start: ws, limit_hours: Math.max(1, Number(row.limit_hours) || ATT_SPECIAL_LIMIT_HOURS), updated_by: String(row.updated_by || ""), updated_at: String(row.updated_at || "") } : null;
    try {
      const spBefore = prevSpRow ? { kind: "attendance_special_week", week_start: ws, limit_hours: Math.max(1, Number(prevSpRow.limit_hours) || ATT_SPECIAL_LIMIT_HOURS), updated_by: String(prevSpRow.updated_by || ""), updated_at: String(prevSpRow.updated_at || "") } : null;
      const spAfter = special ? { kind: "attendance_special_week", week_start: special.week_start, limit_hours: special.limit_hours, updated_by: special.updated_by, updated_at: special.updated_at } : null;
      await recordAudit(env, request, body, { action: enabled ? (prevSpRow ? "update" : "create") : "delete", target: "attendance", targetId: ws, summary: "특별연장 " + ws + " " + (enabled ? ((spAfter ? spAfter.limit_hours : ATT_SPECIAL_LIMIT_HOURS) + "h 켬") : "끔"), before: spBefore, after: spAfter });
    } catch (e) {}
    return jsonResp({ ok: true, week_start: ws, special, specialWeeks });
  }

  if (p.startsWith("/api/attendance/") && method === "DELETE") {
    let id = Number(decodeURIComponent(p.slice("/api/attendance/".length)));
    if (!Number.isFinite(id) || id <= 0) return jsonResp({ ok: false, message: "기록 ID가 올바르지 않아요" }, 400);
    const cur = await env.DB.prepare("SELECT * FROM team_attendance WHERE id = ?").bind(id).first();
    if (!cur) return jsonResp({ ok: false, message: "기록을 찾을 수 없습니다" }, 404);
    if (!privOk) {
      const who = cleanStr(sp.get("name") || request.headers.get("X-User-Name") || "", 20);
      if (!who || who !== String(cur.name || "")) return jsonResp({ ok: false, message: "본인 또는 관리자·라인장만 삭제할 수 있어요" }, 403);
    }
    await env.DB.prepare("DELETE FROM team_attendance WHERE id = ?").bind(id).run();
    await bumpSyncRev(env, ["work"]);
    try { await recordAudit(env, request, null, { action: "delete", target: "attendance", targetId: id, summary: admAttendanceSummary(normalizeAttendance(cur), null), before: normalizeAttendance(cur), after: null }); } catch (e) {}
    return jsonResp({ ok: true, deleted: true, id });
  }

  return jsonResp({ ok: false, message: "Not Found" }, 404);
}

/* ============================================================
   불량 공유 API
   - 공개: 목록·상세·키워드·이미지·등록·댓글
   - 관리자(PIN 해시) 필수: 승인·수정·삭제·승인해제·export-meta·init
   ============================================================ */
async function handleDefectsApi(request, env, ctx, url, p) {
  const method = request.method;
  const ensure = async () => {
    if (!dbReady(env)) return false;
    await ensureDefectSchema(env);
    return true;
  };
  const pinOk = async (body) => await isAdminPin(request, env, body);

  // 스키마 초기화(관리자 PIN) — 첫 요청에서도 자동 실행됨
  if (p === "/api/defects/init" && method === "POST") {
    if (!(await pinOk())) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
    if (!dbReady(env)) return storageNotReadyResp(env);
    await ensureDefectSchema(env);
    return jsonResp({ ok: true, schema: true, keywords: DEFECT_KEYWORDS_SEED });
  }

  if (p === "/api/defects/keywords" && method === "GET") {
    if (!(await ensure())) return storageNotReadyResp(env);
    const rows = ((await env.DB.prepare("SELECT keyword FROM defect_keywords ORDER BY created_at ASC, keyword ASC").all()) || {}).results || [];
    const cntRows = ((await env.DB.prepare("SELECT keyword, COUNT(*) AS cnt FROM defects WHERE keyword <> '' GROUP BY keyword").all()) || {}).results || [];
    const countMap = new Map();
    for (const r of cntRows) countMap.set(String(r.keyword || ""), Number(r.cnt) || 0);
    const list = [];
    const seen = new Set();
    for (const r of rows) {
      const k = String(r.keyword || "").trim();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      list.push({ keyword: k, count: countMap.get(k) || 0 });
    }
    for (const [k, c] of countMap.entries()) {
      if (k && !seen.has(k)) { seen.add(k); list.push({ keyword: k, count: c }); }
    }
    return jsonResp({ ok: true, seeds: DEFECT_KEYWORDS_SEED, keywords: list });
  }

  // 작성자 명단(라인별) — 공개 조회. KV 스냅샷을 돌려주고, 원본 URL이 있으면 6시간마다 자동 동기화(실패 시 스냅샷 유지)
  if (p === "/api/defects/authors" && method === "GET") {
    if (!env.CMTS_DATA) return jsonResp({ ok: false, message: "작성자 명단 저장소(KV)가 연결되지 않았습니다" }, 503);
    const cur = await readDefectAuthors(env);
    let authors = cur.authors;
    let syncedAt = cur.synced_at;
    let source = authors.length ? "kv" : "none";
    const syncedMs = cur.synced_at ? Date.parse(cur.synced_at) : NaN;
    const stale = !Number.isFinite(syncedMs) || (Date.now() - syncedMs > DEFECT_AUTHORS_TTL_MS);
    if (cur.source_url && (!authors.length || stale)) {
      const fresh = await syncDefectAuthorsFromSource(env, cur.source_url).catch(() => null);
      if (fresh) { authors = fresh; syncedAt = nowIso(); source = "edu-sheet"; }
    }
    return jsonResp({ ok: true, authors, count: authors.length, updated_at: cur.updated_at, synced_at: syncedAt, source });
  }

  // 작성자 명단 저장(관리자 PIN) — body { authors: [{ line, name }] }
  if (p === "/api/defects/authors" && method === "PUT") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    if (!(await pinOk(body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
    if (!env.CMTS_DATA) return jsonResp({ ok: false, message: "작성자 명단 저장소(KV)가 연결되지 않았습니다" }, 503);
    const authors = normalizeDefectAuthors(body.authors);
    if (!authors.length) return jsonResp({ ok: false, message: "작성자 명단이 비어 있습니다" }, 400);
    const now = nowIso();
    await env.CMTS_DATA.put(DEFECT_AUTHORS_KEY, JSON.stringify(authors));
    await env.CMTS_DATA.put(DEFECT_AUTHORS_UPDATED_KEY, now);
    if (body.source_url !== undefined) {
      const src = validAuthorSourceUrl(body.source_url);
      if (src) await env.CMTS_DATA.put(DEFECT_AUTHORS_SOURCE_KEY, src);
      else await env.CMTS_DATA.delete(DEFECT_AUTHORS_SOURCE_KEY);
    }
    return jsonResp({ ok: true, authors, count: authors.length, updated_at: now });
  }

  // 작성자 명단 원본(교육 명단)에서 지금 동기화(관리자 PIN) — body { source_url? }
  if (p === "/api/defects/authors/sync" && method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { body = {}; }
    if (!(await pinOk(body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
    if (!env.CMTS_DATA) return jsonResp({ ok: false, message: "작성자 명단 저장소(KV)가 연결되지 않았습니다" }, 503);
    const cur = await readDefectAuthors(env);
    const sourceUrl = validAuthorSourceUrl(body.source_url) || cur.source_url;
    if (!sourceUrl) return jsonResp({ ok: false, message: "동기화할 원본 URL이 설정되어 있지 않아요" }, 400);
    const authors = await syncDefectAuthorsFromSource(env, sourceUrl);
    if (!authors) return jsonResp({ ok: false, message: "원본 명단을 불러오지 못했어요" }, 502);
    if (sourceUrl !== cur.source_url) await env.CMTS_DATA.put(DEFECT_AUTHORS_SOURCE_KEY, sourceUrl);
    return jsonResp({ ok: true, authors, count: authors.length, synced_at: nowIso(), source: "edu-sheet" });
  }

  if (p === "/api/defects/export-meta" && method === "GET") {
    // 엑셀 내보내기용 메타 — 관리자 PIN 또는 라인장 PIN 모두 허용 (엑셀만 추가 부여)
    // 2026-12-30.22: with=comments → 불량별 댓글·원인 규명 사진을 함께 싣는다
    if (!(await isAdminOrLead(request, env))) return jsonResp({ ok: false, message: "관리자 또는 라인장 PIN이 맞지 않아요" }, 401);
    if (!(await ensure())) return storageNotReadyResp(env);
    const f = parseDefectFilter(url);
    const defects = await listDefects(env, f, 2000);
    const withRaw = String(url.searchParams.get("with") || "").toLowerCase();
    const withComments = withRaw.split(",").map((x) => x.trim()).includes("comments");
    if (withComments) {
      try {
        const cRes = await env.DB.prepare("SELECT * FROM defect_comments ORDER BY defect_id ASC, created_at ASC, id ASC").all();
        const cByDef = new Map();
        for (const row of ((cRes && cRes.results) || [])) {
          const c = normalizeComment(row);
          const id = Number(c.defect_id) || 0;
          if (!cByDef.has(id)) cByDef.set(id, []);
          cByDef.get(id).push(c);
        }
        const cpRes = await env.DB.prepare("SELECT cp.defect_id, cp.comment_id, cp.photo_key, cp.created_at AS adopted_at, c.author AS author, c.created_at AS comment_at, c.cause_text AS cause_text, c.action_text AS action_text, c.body AS body FROM defect_cause_photos cp LEFT JOIN defect_comments c ON c.id = cp.comment_id ORDER BY cp.defect_id ASC, cp.created_at ASC, cp.id ASC").all();
        const cpByDef = new Map();
        const adoptedByDef = new Map();
        for (const r of ((cpRes && cpRes.results) || [])) {
          const id = Number(r.defect_id) || 0;
          const key = String(r.photo_key || "");
          const noteSrc = String(r.cause_text || "").trim() || String(r.action_text || "").trim() || String(r.body || "").trim();
          const cp = { photo_key: key, comment_id: Number(r.comment_id) || 0, url: "/api/defects/image/" + key, author: String(r.author || "익명"), comment_at: String(r.comment_at || ""), adopted_at: String(r.adopted_at || ""), note: truncateText(noteSrc, 80) };
          if (!cpByDef.has(id)) cpByDef.set(id, []);
          cpByDef.get(id).push(cp);
          if (!adoptedByDef.has(id)) adoptedByDef.set(id, new Set());
          adoptedByDef.get(id).add(key);
        }
        for (const d of defects) {
          const id = Number(d.id) || 0;
          const cmts = cByDef.get(id) || [];
          const adopted = adoptedByDef.get(id) || new Set();
          for (const c of cmts) {
            c.photo_count = (c.photos || []).length;
            c.adopted_count = (c.photos || []).filter((ph) => adopted.has(ph.key)).length;
          }
          d.comments = cmts;
          d.cause_photos = cpByDef.get(id) || [];
          d.comment_count = Math.max(Number(d.comment_count) || 0, cmts.length);
        }
      } catch (e) {
        for (const d of defects) { if (!d.comments) d.comments = []; if (!d.cause_photos) d.cause_photos = []; }
      }
    }
    return jsonResp({ ok: true, generated_at: nowIso(), filter: f, count: defects.length, with: withComments ? "comments" : "", defects });
  }

  if (p.startsWith("/api/defects/image/") && method === "GET") {
    if (!r2Ready(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["R2"], message: "R2 저장소가 아직 연결되지 않았습니다" }, 503);
    let key = "";
    try { key = decodeURIComponent(p.slice("/api/defects/image/".length)); } catch (e) { key = ""; }
    if (!/^defects\/[A-Za-z0-9_\-.\/]+$/.test(key) || key.includes("..")) return jsonResp({ ok: false, message: "잘못된 이미지 경로" }, 400);
    let obj = null;
    try { obj = await env.DEFECTS_R2.get(key); } catch (e) { obj = null; }
    if (!obj) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
    const meta = obj.httpMetadata || {};
    const headers = {
      "Content-Type": meta.contentType || guessImageType(key),
      "Cache-Control": meta.cacheControl || "public, max-age=31536000, immutable",
    };
    return new Response(obj.body, { headers });
  }

  if (p === "/api/defects" && method === "GET") {
    if (!(await ensure())) return storageNotReadyResp(env);
    const f = parseDefectFilter(url);
    const defects = await listDefects(env, f, 1000);
    return jsonResp({ ok: true, count: defects.length, defects });
  }

  if (p === "/api/defects" && method === "POST") {
    if (!dbReady(env) || !r2Ready(env)) return storageNotReadyResp(env);
    await ensure();
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    // 필수값은 라인·사진 2개만. 제목/작성자/키워드/예상 원인·대안은 비워도 등록되고 관리자가 나중에 수정한다.
    const line = cleanStr(body.line, 10);
    if (!DEFECT_LINES.includes(line)) return jsonResp({ ok: false, message: "라인은 은도금 또는 무전해만 선택할 수 있어요" }, 400);
    const now = nowIso();
    const title = cleanStr(body.title, 120) || (line + " 불량 (" + kstMonthDayTime() + ")");
    const author = cleanStr(body.author, 40) || "익명";
    const keyword = cleanStr(body.keyword, 30);
    const est_cause = cleanStr(body.est_cause, 2000);
    const est_action = cleanStr(body.est_action, 2000);
    // 2026-12-31.2: 불량 사진 1~5장 — 1장째는 대표(cover: image_key/thumb_key), 2장째~는 R2 에 저장하고 extra_photos(JSON) 로
    const parsedPhotos = parseDefectPhotoPayload(body);
    if (parsedPhotos.error) return jsonResp({ ok: false, message: parsedPhotos.error }, 400);
    const photoList = parsedPhotos.photos || [];
    const ymd = kstDateStr().split("-");
    const makeUid = () => (typeof crypto.randomUUID === "function") ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
    const storedKeys = [];
    let imageKey = "", thumbKey = "", extraList = [];
    try {
      for (let i = 0; i < photoList.length; i++) {
        const img = photoList[i].img, thumb = photoList[i].thumb;
        const uid = makeUid();
        const ikey = "defects/" + ymd[0] + "/" + ymd[1] + "/" + uid + "." + img.ext;
        const tkey = "defects/" + ymd[0] + "/" + ymd[1] + "/" + uid + "_t." + thumb.ext;
        await env.DEFECTS_R2.put(ikey, img.bytes, { httpMetadata: { contentType: img.contentType, cacheControl: "public, max-age=31536000, immutable" } });
        storedKeys.push(ikey);
        await env.DEFECTS_R2.put(tkey, thumb.bytes, { httpMetadata: { contentType: thumb.contentType, cacheControl: "public, max-age=31536000, immutable" } });
        storedKeys.push(tkey);
        if (i === 0) { imageKey = ikey; thumbKey = tkey; }
        else extraList.push({ key: ikey, thumb: tkey });
      }
    } catch (e) {
      try { if (storedKeys.length) await env.DEFECTS_R2.delete(storedKeys); } catch (e2) {}
      return jsonResp({ ok: false, message: "사진 저장(R2) 실패: " + String((e && e.message) || e) }, 502);
    }
    const extraJson = JSON.stringify(extraList);
    let inserted = null;
    try {
      if (keyword) await env.DB.prepare("INSERT OR IGNORE INTO defect_keywords(keyword, created_at) VALUES (?, ?)").bind(keyword, now).run();
      const r = await env.DB.prepare("INSERT INTO defects (line,title,author,keyword,est_cause,est_action,final_cause,final_action,approved_comment_id,status,image_key,thumb_key,extra_photos,approved_at,created_at,updated_at) VALUES (?,?,?,?,?,?,'','',NULL,'pending',?,?,?,NULL,?,?)").bind(line, title, author, keyword, est_cause, est_action, imageKey, thumbKey, extraJson, now, now).run();
      const newId = (r && r.meta && (r.meta.last_row_id !== undefined && r.meta.last_row_id !== null)) ? Number(r.meta.last_row_id) : null;
      if (!newId) throw new Error("등록 ID 확인 실패");
      inserted = await getDefectById(env, newId);
      if (!inserted) throw new Error("등록 후 조회 실패");
    } catch (e) {
      try { if (storedKeys.length) await env.DEFECTS_R2.delete(storedKeys); } catch (e2) {}
      return jsonResp({ ok: false, message: "저장(D1) 실패: " + String((e && e.message) || e) }, 500);
    }
    // 제목·키워드·원인이 비어 있어도 자연스럽게 읽히는 푸시 문구
    const pushDetail = inserted.est_cause ? truncateText(inserted.est_cause, 90) : (inserted.keyword ? inserted.keyword : "사진을 확인하고 원인·대안을 남겨 주세요");
    runPushInBackground(env, ctx, ["member", "admin"], {
      title: "🚨 불량 등록 · " + line,
      body: inserted.title + (author ? " (" + author + ")" : "") + "\n" + pushDetail,
      // 2026-12-30.16: 불량 알림 딥링크 통일 — 3종(등록·댓글·승인) 모두 defectId + focus=comment 로 상세→댓글 입력칸까지 연다
      url: "/?tab=defects&defectId=" + encodeURIComponent(String(inserted.id)) + "&focus=comment",
      tag: "team4-defect-" + inserted.id,
      icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
      type: "defect_created", defectId: inserted.id, focus: "comment",
    });
    return jsonResp({ ok: true, defect: inserted, id: inserted.id }, 201);
  }

  const mDetail = /^\/api\/defects\/(\d+)$/.exec(p);
  if (mDetail) {
    if (method === "GET") {
      if (!(await ensure())) return storageNotReadyResp(env);
      const id = Number(mDetail[1]);
      const defect = await getDefectById(env, id);
      if (!defect) return jsonResp({ ok: false, message: "불량을 찾을 수 없습니다" }, 404);
      const comments = await getDefectComments(env, id);
      const causePhotos = await getDefectCausePhotos(env, id);
      return jsonResp({ ok: true, defect, comments, cause_photos: causePhotos });
    }
    if (method === "PATCH") {
      let body;
      try { body = await request.json(); } catch (e) { body = {}; }
      if (!(await pinOk(body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!(await ensure())) return storageNotReadyResp(env);
      const id = Number(mDetail[1]);
      const cur = await getDefectById(env, id);
      if (!cur) return jsonResp({ ok: false, message: "불량을 찾을 수 없습니다" }, 404);
      const defectBeforeRaw = await env.DB.prepare("SELECT * FROM defects WHERE id = ?").bind(id).first().catch(() => null);
      const now = nowIso();
      const title = body.title !== undefined ? cleanStr(body.title, 120) : cur.title;
      if (!title) return jsonResp({ ok: false, message: "불량명을 입력해 주세요" }, 400);
      const line = body.line !== undefined ? cleanStr(body.line, 10) : cur.line;
      if (!DEFECT_LINES.includes(line)) return jsonResp({ ok: false, message: "라인은 은도금 또는 무전해만 선택할 수 있어요" }, 400);
      const author = body.author !== undefined ? (cleanStr(body.author, 40) || "익명") : cur.author;
      const keyword = body.keyword !== undefined ? cleanStr(body.keyword, 30) : cur.keyword;
      const est_cause = body.est_cause !== undefined ? cleanStr(body.est_cause, 2000) : cur.est_cause;
      const est_action = body.est_action !== undefined ? cleanStr(body.est_action, 2000) : cur.est_action;
      let final_cause = body.final_cause !== undefined ? cleanStr(body.final_cause, 2000) : cur.final_cause;
      let final_action = body.final_action !== undefined ? cleanStr(body.final_action, 2000) : cur.final_action;
      const status = body.status !== undefined ? (body.status === "approved" ? "approved" : "pending") : cur.status;
      let approved_comment_id = body.approved_comment_id !== undefined ? normalizeCommentId(body.approved_comment_id) : cur.approved_comment_id;
      let approved_at = cur.approved_at;
      if (status === "pending") {
        // 승인 해제 → 공식 원인·대안/승인 정보 초기화
        final_cause = ""; final_action = ""; approved_comment_id = null; approved_at = null;
      } else {
        if (!final_cause) return jsonResp({ ok: false, message: "공식 원인을 입력해 주세요" }, 400);
        approved_at = (body.status === "approved" || !cur.approved_at) ? now : cur.approved_at;
      }
      if (keyword) await env.DB.prepare("INSERT OR IGNORE INTO defect_keywords(keyword, created_at) VALUES (?, ?)").bind(keyword, now).run();
      await env.DB.prepare("UPDATE defects SET line=?, title=?, author=?, keyword=?, est_cause=?, est_action=?, final_cause=?, final_action=?, approved_comment_id=?, status=?, approved_at=?, updated_at=? WHERE id=?").bind(line, title, author, keyword, est_cause, est_action, final_cause, final_action, approved_comment_id, status, approved_at, now, id).run();
      const updated = await getDefectById(env, id);
      try {
        const defectAfterRaw = await env.DB.prepare("SELECT * FROM defects WHERE id = ?").bind(id).first();
        const sum = (cur.status !== updated.status) ? ("불량 #" + id + (updated.status === "approved" ? " 승인 · " : " 승인 해제 · ") + truncateText(updated.title, 30)) : ("불량 #" + id + " 수정 · " + truncateText(updated.title, 30));
        await recordAudit(env, request, body, { action: "update", target: "defect", targetId: id, summary: sum, before: defectBeforeRaw || null, after: defectAfterRaw || null });
      } catch (e) {}
      return jsonResp({ ok: true, defect: updated });
    }
    if (method === "DELETE") {
      if (!(await pinOk())) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!(await ensure())) return storageNotReadyResp(env);
      const id = Number(mDetail[1]);
      const cur = await getDefectById(env, id);
      if (!cur) return jsonResp({ ok: true, deleted: false, message: "이미 삭제된 불량입니다" });
      const defectBeforeRawDel = await env.DB.prepare("SELECT * FROM defects WHERE id = ?").bind(id).first().catch(() => null);
      // 2026-12-30.19: 댓글 사진·원인 규명 사진도 함께 정리
      const commentsBefore = await getDefectComments(env, id);
      await env.DB.prepare("DELETE FROM defect_cause_photos WHERE defect_id = ?").bind(id).run();
      await env.DB.prepare("DELETE FROM defect_comments WHERE defect_id = ?").bind(id).run();
      await env.DB.prepare("DELETE FROM defects WHERE id = ?").bind(id).run();
      if (r2Ready(env)) {
        const commentPhotoKeys = [];
        for (const c of commentsBefore) for (const p of (c.photos || [])) if (p && p.key) commentPhotoKeys.push(p.key);
        const defectPhotoKeys = [];
        for (const ph of (cur.photos || [])) { if (ph && ph.key) defectPhotoKeys.push(ph.key); if (ph && ph.thumb_key) defectPhotoKeys.push(ph.thumb_key); }
        const keys = [...new Set([cur.image_key, cur.thumb_key, ...defectPhotoKeys, ...commentPhotoKeys].filter(Boolean))];
        if (keys.length) { try { await env.DEFECTS_R2.delete(keys); } catch (e) {} }
      }
      try { await recordAudit(env, request, null, { action: "delete", target: "defect", targetId: id, summary: "불량 #" + id + " 삭제 · " + truncateText(cur.title, 30), before: defectBeforeRawDel || null, after: null }); } catch (e) {}
      return jsonResp({ ok: true, deleted: true });
    }
    return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
  }

  const mComments = /^\/api\/defects\/(\d+)\/comments$/.exec(p);
  if (mComments && method === "POST") {
    if (!(await ensure())) return storageNotReadyResp(env);
    const id = Number(mComments[1]);
    const defect = await getDefectById(env, id);
    if (!defect) return jsonResp({ ok: false, message: "불량을 찾을 수 없습니다" }, 404);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const author = cleanStr(body.author, 40) || "익명";
    const cause_text = cleanStr(body.cause_text, 2000);
    const action_text = cleanStr(body.action_text, 2000);
    const memo = cleanStr(body.body, 4000);
    // 2026-12-30.19: 댓글 사진 첨부(최대 4장) — 사진만 올려도 등록된다
    const parsedPhotos = parsePhotoPayload(body && body.photos);
    if (parsedPhotos.error) return jsonResp({ ok: false, message: parsedPhotos.error }, 400);
    const photoImgs = parsedPhotos.photos;
    if (!cause_text && !action_text && !memo && !photoImgs.length) return jsonResp({ ok: false, message: "댓글 내용(원인·대안 또는 메모)을 입력하거나 사진을 첨부해 주세요" }, 400);
    if (photoImgs.length && !r2Ready(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["R2"], message: "R2 저장소가 아직 연결되지 않았습니다" }, 503);
    let photoKeys = [];
    if (photoImgs.length) {
      try { photoKeys = await storePhotosR2(env, "defects/comments", photoImgs); }
      catch (e) { return jsonResp({ ok: false, message: "사진 저장(R2) 실패: " + String((e && e.message) || e) }, 502); }
    }
    const now = nowIso();
    let r;
    try {
      r = await env.DB.prepare("INSERT INTO defect_comments (defect_id, author, cause_text, action_text, body, photos_json, created_at) VALUES (?,?,?,?,?,?,?)").bind(id, author, cause_text, action_text, memo, JSON.stringify(photoKeys), now).run();
    } catch (e) {
      if (photoKeys.length) { try { await env.DEFECTS_R2.delete(photoKeys); } catch (e2) {} }
      return jsonResp({ ok: false, message: "댓글을 저장하지 못했어요" }, 500);
    }
    const newId = (r && r.meta && r.meta.last_row_id !== undefined) ? Number(r.meta.last_row_id) : null;
    const row = newId ? await env.DB.prepare("SELECT * FROM defect_comments WHERE id = ?").bind(newId).first() : null;
    const comment = row ? normalizeComment(row) : { id: newId, defect_id: id, author, cause_text, action_text, body: memo, photos: photoKeys.map((k) => ({ key: k, url: "/api/defects/image/" + k })), created_at: now };
    const summaryBits = [];
    if (photoImgs.length) summaryBits.push("📷 사진 " + photoImgs.length + "장");
    if (cause_text) summaryBits.push("원인 " + truncateText(cause_text, 60));
    if (action_text) summaryBits.push("대안 " + truncateText(action_text, 60));
    if (!cause_text && !action_text && memo) summaryBits.push(truncateText(memo, 90));
    // 2026-12-29.5: 알림 클릭 → 해당 불량 상세의 댓글 위치로 바로 이동 (defectId + focus=comment)
    runPushInBackground(env, ctx, ["member", "admin"], {
      title: "💬 불량 댓글 · " + truncateText(defect.title, 40),
      body: author + ": " + summaryBits.join(" / "),
      url: "/?tab=defects&defectId=" + encodeURIComponent(String(id)) + "&focus=comment",
      tag: "team4-defect-c-" + id,
      icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
      type: "defect_comment", defectId: id, commentId: comment ? comment.id : "", focus: "comment",
    });
    return jsonResp({ ok: true, comment, defect_id: id }, 201);
  }

  const mApprove = /^\/api\/defects\/(\d+)\/approve$/.exec(p);
  if (mApprove && method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { body = {}; }
    if (!(await pinOk(body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
    if (!(await ensure())) return storageNotReadyResp(env);
    const id = Number(mApprove[1]);
    const cur = await getDefectById(env, id);
    if (!cur) return jsonResp({ ok: false, message: "불량을 찾을 수 없습니다" }, 404);
    const defectBeforeRawAp = await env.DB.prepare("SELECT * FROM defects WHERE id = ?").bind(id).first().catch(() => null);
    const commentId = normalizeCommentId(body.comment_id);
    let comment = null;
    if (commentId) {
      comment = await env.DB.prepare("SELECT * FROM defect_comments WHERE id = ? AND defect_id = ?").bind(commentId, id).first();
      if (!comment) return jsonResp({ ok: false, message: "선택한 댓글을 찾을 수 없습니다" }, 400);
    }
    const causeSrc = body.cause !== undefined ? body.cause : (body.final_cause !== undefined ? body.final_cause : (comment ? comment.cause_text : ""));
    const actionSrc = body.action !== undefined ? body.action : (body.final_action !== undefined ? body.final_action : (comment ? comment.action_text : ""));
    const final_cause = cleanStr(causeSrc, 2000);
    const final_action = cleanStr(actionSrc, 2000);
    if (!final_cause) return jsonResp({ ok: false, message: "공식 원인을 입력해 주세요" }, 400);
    const keyword = body.keyword !== undefined ? cleanStr(body.keyword, 30) : cur.keyword;
    if (!keyword) return jsonResp({ ok: false, message: "핵심 키워드를 선택해 주세요" }, 400);
    const now = nowIso();
    await env.DB.prepare("INSERT OR IGNORE INTO defect_keywords(keyword, created_at) VALUES (?, ?)").bind(keyword, now).run();
    await env.DB.prepare("UPDATE defects SET final_cause=?, final_action=?, keyword=?, approved_comment_id=?, status='approved', approved_at=?, updated_at=? WHERE id=?").bind(final_cause, final_action, keyword, commentId, now, now, id).run();
    const updated = await getDefectById(env, id);
    try {
      const defectAfterRawAp = await env.DB.prepare("SELECT * FROM defects WHERE id = ?").bind(id).first();
      await recordAudit(env, request, body, { action: "update", target: "defect", targetId: id, summary: "불량 #" + id + " 승인 · " + truncateText(cur.title, 30), before: defectBeforeRawAp || null, after: defectAfterRawAp || null });
    } catch (e) {}
    const comments = await getDefectComments(env, id);
    const causePhotosAfterApprove = await getDefectCausePhotos(env, id);
    runPushInBackground(env, ctx, ["member", "admin"], {
      title: "✅ 불량 승인 · " + truncateText(cur.title, 40),
      body: "[원인] " + truncateText(final_cause, 80) + (final_action ? "\n[대안] " + truncateText(final_action, 80) : ""),
      url: "/?tab=defects&defectId=" + encodeURIComponent(String(id)) + "&focus=comment",
      tag: "team4-defect-a-" + id,
      icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
      type: "defect_approved", defectId: id, commentId: commentId || "", focus: "comment",
    });
    return jsonResp({ ok: true, defect: updated, comments, cause_photos: causePhotosAfterApprove });
  }

  // 2026-12-30.19: 댓글 사진 → "원인 규명 사진" 채택/해제 (불량별 · 댓글 사진 키 검증)
  const mCausePhotos = /^\/api\/defects\/(\d+)\/cause-photos$/.exec(p);
  if (mCausePhotos && (method === "POST" || method === "PUT")) {
    if (!(await ensure())) return storageNotReadyResp(env);
    const id = Number(mCausePhotos[1]);
    const defect = await getDefectById(env, id);
    if (!defect) return jsonResp({ ok: false, message: "불량을 찾을 수 없습니다" }, 404);
    let body;
    try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, message: "요청 형식이 올바르지 않습니다" }, 400); }
    const commentId = Number(body && body.commentId);
    const photoKey = cleanStr(body && body.photoKey, 300);
    const adopt = !(body && (body.adopt === false || body.adopt === 0 || body.adopt === "0" || body.adopt === "false"));
    if (!Number.isFinite(commentId) || commentId <= 0) return jsonResp({ ok: false, message: "댓글 정보가 올바르지 않습니다" }, 400);
    if (!/^defects\/comments\/[A-Za-z0-9_\-.\/]+$/.test(photoKey) || photoKey.includes("..")) return jsonResp({ ok: false, message: "사진 경로가 올바르지 않습니다" }, 400);
    const cmt = await env.DB.prepare("SELECT * FROM defect_comments WHERE id = ? AND defect_id = ?").bind(Math.round(commentId), id).first();
    if (!cmt) return jsonResp({ ok: false, message: "선택한 댓글을 찾을 수 없습니다" }, 404);
    if (!parsePhotoKeys(cmt.photos_json).includes(photoKey)) return jsonResp({ ok: false, message: "이 댓글에 없는 사진입니다" }, 400);
    if (adopt) {
      await env.DB.prepare("INSERT OR IGNORE INTO defect_cause_photos (defect_id, comment_id, photo_key, created_at) VALUES (?,?,?,?)").bind(id, Math.round(commentId), photoKey, nowIso()).run();
    } else {
      await env.DB.prepare("DELETE FROM defect_cause_photos WHERE defect_id = ? AND photo_key = ?").bind(id, photoKey).run();
    }
    return jsonResp({ ok: true, adopted: adopt, photo_key: photoKey, comment_id: Math.round(commentId), cause_photos: await getDefectCausePhotos(env, id) });
  }

  return jsonResp({ ok: false, message: "Not Found" }, 404);
}


/* ---------- 2026-12-31.22: 감사 로그 요약 문구 헬퍼 ---------- */
function admSpWeight(r) {
  if (!r) return null;
  const t = (r.total_kg === null || r.total_kg === undefined || String(r.total_kg).trim() === "") ? NaN : Number(r.total_kg);
  if (Number.isFinite(t) && t > 0) return t;
  const w = Number(r.weight_kg);
  return Number.isFinite(w) ? w : null;
}
function admFmtKg(v) { return (v === null || v === undefined || !Number.isFinite(Number(v))) ? "—" : String(Math.round(Number(v) * 100) / 100); }
function admSilverPlateSummary(action, beforeRow, afterRow) {
  const d = String((afterRow && afterRow.log_date) || (beforeRow && beforeRow.log_date) || "");
  if (action === "delete") return "은판 " + d + " 기록 삭제 (총무게 " + admFmtKg(admSpWeight(beforeRow)) + ")";
  const nv = admFmtKg(admSpWeight(afterRow));
  if (action === "create" || !beforeRow) return "은판 " + d + " 기록 추가 (총무게 " + nv + ")";
  return "은판 " + d + " 총무게 " + admFmtKg(admSpWeight(beforeRow)) + "→" + nv;
}
const ATT_LEAVE_LABEL_KO = { am_half: "오전반차", pm_half: "오후반차", annual: "연차", early: "조퇴", vacation: "휴가" };
function attAuditRangeText(r) {
  if (!r) return "";
  const lt = attNormLeave(r.leave_type);
  if (lt) return ATT_LEAVE_LABEL_KO[lt] || lt;
  if (!r.in_time && !r.out_time) return "시간 없음";
  return (r.in_time || "--:--") + "~" + (r.out_time || "--:--");
}
function admAttendanceSummary(beforeRec, afterRec) {
  const r = afterRec || beforeRec || {};
  const who = r.name || "", d = r.work_date || "";
  if (!afterRec) return "근퇴 " + who + " " + d + " 기록 삭제 (" + attAuditRangeText(beforeRec) + ")";
  if (!beforeRec) return "근퇴 " + who + " " + d + " " + attAuditRangeText(afterRec) + " 기록 추가";
  return "근퇴 " + who + " " + d + " " + attAuditRangeText(beforeRec) + "→" + attAuditRangeText(afterRec);
}
function attAuditSame(b, a) {
  if (!b || !a) return false;
  return String(b.in_time || "") === String(a.in_time || "") && String(a.raw_out_time || "") === String(b.raw_out_time || "")
    && String(b.out_time || "") === String(a.out_time || "") && !!b.no_meal === !!a.no_meal && String(b.leave_type || "") === String(a.leave_type || "");
}
/* ============================================================
   2026-12-31.22: 관리자(admin) 전용 요약 · 그래프 · 로그 (audit_logs + /api/admin/*)
   · 모든 /api/admin/* 는 isAdminPin(관리자 PIN 해시) 필수 — 무PIN · 틀린 PIN · 라인장 PIN 모두 401
   · audit_logs: 쓰기 기록마다 actor/role/action/target/target_id/summary/before_json/after_json/reverted_at/created_at
   · 기록은 best-effort(try/catch) — 감사 기록 때문에 원래 저장이 실패하지 않는다
   ============================================================ */
const AUDIT_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT '', action TEXT NOT NULL DEFAULT '', target TEXT NOT NULL DEFAULT '', target_id TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', before_json TEXT NOT NULL DEFAULT '', after_json TEXT NOT NULL DEFAULT '', reverted_at INTEGER DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0)",
  "CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC, id DESC)",
  "CREATE INDEX IF NOT EXISTS idx_audit_target ON audit_logs(target, created_at DESC)",
];
let auditSchemaReady = false;
let auditSchemaPromise = null;
async function ensureAuditSchema(env) {
  if (!dbReady(env)) return false;
  if (auditSchemaReady) return true;
  if (!auditSchemaPromise) {
    auditSchemaPromise = (async () => {
      for (const sql of AUDIT_D1_SCHEMA) await env.DB.prepare(sql).run();
      auditSchemaReady = true;
      return true;
    })().catch(() => { auditSchemaPromise = null; return false; });
  }
  return auditSchemaPromise;
}
const AUDIT_ROLE_LABEL = { admin: "관리자", lead: "라인장", member: "팀원" };
const AUDIT_REVERT_TARGETS = ["silver_plate", "attendance", "chem_analysis", "defect"];
async function auditRoleOf(request, env, body) {
  try {
    if (await isAdminPin(request, env, body)) return "admin";
    if (await isLeadPin(request, env, body)) return "lead";
  } catch (e) {}
  return "member";
}
function auditActorOf(request, role, body, extra) {
  const pick = (v) => cleanStr(v, 25);
  const b = body || {};
  const named = pick(extra && extra.name) || pick(b.author) || pick(b.name) || pick(b.created_by) || pick(b.createdBy) || pick(b.by) || pick(b.confirmedBy) || pick(b.senderName)
    || cleanStr((request && request.headers && request.headers.get) ? request.headers.get("X-User-Name") : "", 25);
  if (named) return named;
  return AUDIT_ROLE_LABEL[role] || "팀원";
}
async function recordAudit(env, request, body, entry) {
  try {
    if (!dbReady(env)) return 0;
    if (!(await ensureAuditSchema(env))) return 0;
    const role = await auditRoleOf(request, env, body);
    const actor = auditActorOf(request, role, body, entry);
    const now = Date.now();
    const bj = (entry.before === undefined || entry.before === null) ? "" : JSON.stringify(entry.before);
    const aj = (entry.after === undefined || entry.after === null) ? "" : JSON.stringify(entry.after);
    const r = await env.DB.prepare("INSERT INTO audit_logs (actor, role, action, target, target_id, summary, before_json, after_json, reverted_at, created_at) VALUES (?,?,?,?,?,?,?,?,0,?)")
      .bind(actor, role, String(entry.action || "update"), String(entry.target || ""),
        String(entry.targetId === undefined || entry.targetId === null ? "" : entry.targetId),
        cleanStr(entry.summary, 300), bj, aj, now).run();
    return Number(r && r.meta && r.meta.last_row_id) || 0;
  } catch (e) { return 0; }
}
function auditRowToJson(r) {
  if (!r) return null;
  const parse = (s) => { if (!s) return null; try { const v = JSON.parse(s); return (v && typeof v === "object") ? v : null; } catch (e) { return null; } };
  const created = Number(r.created_at) || 0;
  return {
    id: Number(r.id) || 0, actor: String(r.actor || ""), role: String(r.role || ""), action: String(r.action || ""),
    target: String(r.target || ""), target_id: String(r.target_id || ""), summary: String(r.summary || ""),
    before: parse(r.before_json), after: parse(r.after_json),
    reverted_at: Number(r.reverted_at) || 0, created_at: created,
    created_at_iso: created ? new Date(created).toISOString() : "",
  };
}
async function readAdminAudit(env, sp) {
  const limitRaw = Number(sp.get("limit"));
  const limit = (Number.isFinite(limitRaw) && limitRaw > 0) ? Math.min(200, Math.round(limitRaw)) : 50;
  const offRaw = Number(sp.get("offset"));
  const offset = (Number.isFinite(offRaw) && offRaw > 0) ? Math.min(100000, Math.round(offRaw)) : 0;
  const targetRaw = cleanStr(sp.get("target") || "", 40).toLowerCase();
  const target = /^[a-z_]+$/.test(targetRaw) ? targetRaw : "";
  if (!(await ensureAuditSchema(env))) return { ok: true, items: [], total: 0, limit, offset, hasMore: false, target };
  const where = target ? " WHERE target = ?" : "";
  const args = target ? [target] : [];
  const cntRow = await env.DB.prepare("SELECT COUNT(*) AS c FROM audit_logs" + where).bind(...args).first();
  const total = Number((cntRow && cntRow.c) || 0);
  const res = await env.DB.prepare("SELECT * FROM audit_logs" + where + " ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?").bind(...args, limit, offset).all();
  const items = ((res && res.results) || []).map(auditRowToJson);
  return { ok: true, items, total, limit, offset, hasMore: (offset + items.length) < total, target };
}

/* ---------- 되돌리기: 대상별 before 스냅샷 복원 ---------- */
async function admRevertSilverPlate(env, log) {
  const id = Number(log.target_id) || 0;
  const before = log.before;
  if (!before) {
    if (id > 0) await env.DB.prepare("DELETE FROM silver_plate_logs WHERE id = ?").bind(id).run();
    return { ok: true };
  }
  const added = (before.added_kg === undefined) ? null : before.added_kg;
  const total = (before.total_kg === undefined) ? null : before.total_kg;
  const cur = id > 0 ? await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE id = ?").bind(id).first() : null;
  if (cur) {
    await env.DB.prepare("UPDATE silver_plate_logs SET log_date = ?, weight_kg = ?, added_kg = ?, total_kg = ?, note = ?, author = ?, updated_at = ? WHERE id = ?")
      .bind(before.log_date, before.weight_kg, added, total, before.note || "", before.author || "", nowIso(), id).run();
    return { ok: true };
  }
  const byDate = before.log_date ? await env.DB.prepare("SELECT * FROM silver_plate_logs WHERE log_date = ?").bind(before.log_date).first() : null;
  if (byDate) {
    await env.DB.prepare("UPDATE silver_plate_logs SET weight_kg = ?, added_kg = ?, total_kg = ?, note = ?, author = ?, updated_at = ? WHERE id = ?")
      .bind(before.weight_kg, added, total, before.note || "", before.author || "", nowIso(), Number(byDate.id)).run();
    return { ok: true };
  }
  await env.DB.prepare("INSERT INTO silver_plate_logs (id, log_date, weight_kg, added_kg, total_kg, note, author, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .bind(id > 0 ? id : null, before.log_date, before.weight_kg, added, total, before.note || "", before.author || "", before.created_at || nowIso(), nowIso()).run();
  return { ok: true };
}
async function admRevertAttendance(env, log) {
  const before = log.before;
  const afterObj = log.after;
  const isRange = !!(before && before.kind === "attendance_range");
  const isSpecial = !!((before && before.kind === "attendance_special_week") || (afterObj && afterObj.kind === "attendance_special_week"));
  if (isSpecial) {
    const ws = String((before && before.week_start) || (afterObj && afterObj.week_start) || log.target_id || "");
    if (!ws) return { error: "주차 정보를 찾을 수 없어요" };
    if (before) {
      await env.DB.prepare("INSERT INTO attendance_special_weeks (week_start, limit_hours, updated_by, updated_at) VALUES (?,?,?,?) ON CONFLICT(week_start) DO UPDATE SET limit_hours = excluded.limit_hours, updated_by = excluded.updated_by, updated_at = excluded.updated_at")
        .bind(ws, Math.max(1, Number(before.limit_hours) || ATT_SPECIAL_LIMIT_HOURS), before.updated_by || "", nowIso()).run();
    } else {
      await env.DB.prepare("DELETE FROM attendance_special_weeks WHERE week_start = ?").bind(ws).run();
    }
    return { ok: true };
  }
  if (isRange || (afterObj && afterObj.kind === "attendance_range")) {
    const meta = isRange ? before : afterObj;
    const name = meta.name, start = meta.start, end = meta.end;
    const rows = (before && Array.isArray(before.rows)) ? before.rows : [];
    await env.DB.prepare("DELETE FROM team_attendance WHERE name = ? AND work_date >= ? AND work_date <= ?").bind(name, start, end).run();
    for (const r of rows) {
      await env.DB.prepare("INSERT INTO team_attendance (id, work_date, line, name, in_time, raw_out_time, out_time, no_meal, leave_type, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
        .bind(Number(r.id) || null, r.work_date, r.line || "", r.name, r.in_time || "", r.raw_out_time || "", r.out_time || "", r.no_meal ? 1 : 0, r.leave_type || "", r.created_at || nowIso(), nowIso()).run();
    }
    return { ok: true };
  }
  const id = Number(log.target_id) || 0;
  if (!before) {
    if (id > 0) await env.DB.prepare("DELETE FROM team_attendance WHERE id = ?").bind(id).run();
    return { ok: true };
  }
  const wd = before.work_date, nm = before.name;
  const conflict = id > 0 ? await env.DB.prepare("SELECT id FROM team_attendance WHERE work_date = ? AND name = ? AND id <> ?").bind(wd, nm, id).first() : null;
  if (conflict) return { error: "같은 날짜·이름의 다른 기록이 있어 되돌릴 수 없어요" };
  const cur = id > 0 ? await env.DB.prepare("SELECT * FROM team_attendance WHERE id = ?").bind(id).first() : null;
  if (cur) {
    await env.DB.prepare("UPDATE team_attendance SET work_date = ?, line = ?, name = ?, in_time = ?, raw_out_time = ?, out_time = ?, no_meal = ?, leave_type = ?, updated_at = ? WHERE id = ?")
      .bind(wd, before.line || "", nm, before.in_time || "", before.raw_out_time || "", before.out_time || "", before.no_meal ? 1 : 0, before.leave_type || "", nowIso(), id).run();
    return { ok: true };
  }
  await env.DB.prepare("INSERT INTO team_attendance (id, work_date, line, name, in_time, raw_out_time, out_time, no_meal, leave_type, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
    .bind(id > 0 ? id : null, wd, before.line || "", nm, before.in_time || "", before.raw_out_time || "", before.out_time || "", before.no_meal ? 1 : 0, before.leave_type || "", before.created_at || nowIso(), nowIso()).run();
  return { ok: true };
}
async function admRevertChemAnalysis(env, log) {
  const before = log.before, after = log.after;
  const src = before || after;
  if (!src) return { error: "분석값 정보를 찾을 수 없어요" };
  if (!before) {
    await env.DB.prepare("DELETE FROM chem_analyses WHERE line_id = ? AND tank_no = ? AND item_name = ? AND measured_at = ?")
      .bind(src.line_id || "silver", src.tank_no || "", src.item_name || "", src.measured_at || "").run();
    return { ok: true };
  }
  await env.DB.prepare("INSERT INTO chem_analyses (line_id, tank_no, item_name, unit, measured_at, value, source, imported_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(line_id, tank_no, item_name, measured_at) DO UPDATE SET value = excluded.value, unit = excluded.unit, source = excluded.source, imported_at = excluded.imported_at")
    .bind(before.line_id || "silver", before.tank_no || "", before.item_name || "", before.unit || "", before.measured_at || "", Number(before.value) || 0, before.source || "manual", nowIso()).run();
  return { ok: true };
}
async function admRevertDefect(env, log) {
  const id = Number(log.target_id) || 0;
  const before = log.before;
  if (!before) {
    if (id > 0) {
      try { await env.DB.prepare("DELETE FROM defect_cause_photos WHERE defect_id = ?").bind(id).run(); } catch (e) {}
      try { await env.DB.prepare("DELETE FROM defect_comments WHERE defect_id = ?").bind(id).run(); } catch (e) {}
      await env.DB.prepare("DELETE FROM defects WHERE id = ?").bind(id).run();
    }
    return { ok: true };
  }
  const cur = id > 0 ? await env.DB.prepare("SELECT id FROM defects WHERE id = ?").bind(id).first() : null;
  const aci = (before.approved_comment_id === undefined) ? null : before.approved_comment_id;
  const st = before.status === "approved" ? "approved" : "pending";
  if (cur) {
    await env.DB.prepare("UPDATE defects SET line=?, title=?, author=?, keyword=?, est_cause=?, est_action=?, final_cause=?, final_action=?, approved_comment_id=?, status=?, image_key=?, thumb_key=?, extra_photos=?, approved_at=?, updated_at=? WHERE id=?")
      .bind(before.line || "은도금", before.title || "", before.author || "", before.keyword || "", before.est_cause || "", before.est_action || "", before.final_cause || "", before.final_action || "", aci, st, before.image_key || "", before.thumb_key || "", before.extra_photos || "[]", before.approved_at || null, nowIso(), id).run();
    return { ok: true };
  }
  await env.DB.prepare("INSERT INTO defects (id, line, title, author, keyword, est_cause, est_action, final_cause, final_action, approved_comment_id, status, image_key, thumb_key, extra_photos, approved_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(id > 0 ? id : null, before.line || "은도금", before.title || "", before.author || "", before.keyword || "", before.est_cause || "", before.est_action || "", before.final_cause || "", before.final_action || "", aci, st, before.image_key || "", before.thumb_key || "", before.extra_photos || "[]", before.approved_at || null, before.created_at || nowIso(), nowIso()).run();
  return { ok: true };
}
async function handleAdminAuditRevert(request, env, body, id) {
  if (!(await ensureAuditSchema(env))) return jsonResp({ ok: false, message: "감사 로그 저장소를 사용할 수 없어요" }, 503);
  const row = await env.DB.prepare("SELECT * FROM audit_logs WHERE id = ?").bind(id).first();
  if (!row) return jsonResp({ ok: false, message: "기록을 찾을 수 없습니다" }, 404);
  const log = auditRowToJson(row);
  if (log.reverted_at > 0) return jsonResp({ ok: false, message: "이미 되돌린 기록이에요", reverted: true }, 409);
  if (log.action === "revert") return jsonResp({ ok: false, message: "되돌리기 기록은 다시 되돌릴 수 없어요" }, 409);
  if (!AUDIT_REVERT_TARGETS.includes(log.target)) return jsonResp({ ok: false, message: "이 기록은 되돌리기를 지원하지 않아요" }, 409);
  let restore;
  try {
    if (log.target === "silver_plate") restore = await admRevertSilverPlate(env, log);
    else if (log.target === "attendance") restore = await admRevertAttendance(env, log);
    else if (log.target === "chem_analysis") restore = await admRevertChemAnalysis(env, log);
    else if (log.target === "defect") restore = await admRevertDefect(env, log);
    else restore = { error: "이 기록은 되돌리기를 지원하지 않아요" };
  } catch (e) {
    restore = { error: "되돌리지 못했어요: " + String((e && e.message) || e), status: 409 };
  }
  if (restore && restore.error) return jsonResp({ ok: false, message: restore.error }, restore.status || 409);
  const now = Date.now();
  await env.DB.prepare("UPDATE audit_logs SET reverted_at = ? WHERE id = ?").bind(now, id).run();
  const newId = await recordAudit(env, request, body, {
    action: "revert", target: log.target, targetId: log.target_id,
    summary: "되돌리기 · " + log.summary,
    before: log.after, after: log.before, name: "관리자",
  });
  try { await bumpSyncRev(env); } catch (e) {}
  const newRow = newId ? await env.DB.prepare("SELECT * FROM audit_logs WHERE id = ?").bind(newId).first() : null;
  return jsonResp({ ok: true, id, reverted_at: now, restored: true, target: log.target, log: auditRowToJson(newRow) });
}

/* ============================================================
   2026-12-31.23: 관리자(admin) 전용 연차 · 점검 (admin_leave_allocations · admin_maint_items)
   · 모든 /api/admin/leave* · /api/admin/maint* 는 isAdminPin(관리자 PIN 해시) 필수 — 무PIN · 틀린 PIN · 라인장 PIN 401
   · 연차 사용일 = D1 team_attendance 의 연도별 leave_type — 연차(annual)=1일 · 오전/오후반차(am_half/pm_half · legacy 반차)=0.5일 자동 차감
     휴가(vacation)·조퇴(early)·기타는 연차에서 빼고 otherLeave 로 따로 보여 준다(숨기지 않음)
   · 점검 항목은 표가 완전히 비어 있을 때만(count 0) 샘플 6종을 시드한다(마지막 점검일 빈 값 = 미기록, 가짜 점검 기록 없음)
   · 연차 부여 변경·점검 추가/수정/완료/삭제는 audit_logs(target 'leave' / 'maint') 에 best-effort 기록
   ============================================================ */
const ADMIN_EXTRA_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS admin_leave_allocations (year INTEGER NOT NULL, member TEXT NOT NULL, granted_days REAL NOT NULL DEFAULT 15, note TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL, is_manual INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (year, member))",
  "CREATE TABLE IF NOT EXISTS admin_leave_profiles (member TEXT PRIMARY KEY, hire_date TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS admin_maint_items (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, area TEXT DEFAULT '', cycle_days INTEGER NOT NULL, last_done_date TEXT DEFAULT '', note TEXT DEFAULT '', sort_order INTEGER DEFAULT 0, updated_at INTEGER NOT NULL, created_at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_maint_sort ON admin_maint_items(sort_order, id)",
];
let adminExtraSchemaReady = false;
let adminExtraSchemaPromise = null;
async function ensureAdminExtraSchema(env) {
  if (!dbReady(env)) return false;
  if (adminExtraSchemaReady) return true;
  if (!adminExtraSchemaPromise) {
    adminExtraSchemaPromise = (async () => {
      for (const sql of ADMIN_EXTRA_D1_SCHEMA) await env.DB.prepare(sql).run();
      // 2027-01-01.1: 기존 admin_leave_allocations(.23)에 is_manual 컬럼이 없으면 추가 (있으면 오류 무시)
      try { await env.DB.prepare("ALTER TABLE admin_leave_allocations ADD COLUMN is_manual INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {}
      adminExtraSchemaReady = true;
      return true;
    })().catch(() => { adminExtraSchemaPromise = null; return false; });
  }
  return adminExtraSchemaPromise;
}

/* ---------- 연차 · 휴가 잔여 (연도별 · 입사일 자동 계산 · 근퇴+달력 차감) ---------- */
const ADM_LEAVE_DEFAULT_GRANTED = 15;
/* 2027-01-01.3: 관리자 = 황태성(본인) — 연차 명단 맨 위(index 0)에 항상 포함·고정 */
const ADMIN_LEAVE_TOP_MEMBER = "황태성";
/* 연차에서 차감하는 근태 구분 — 연차 1일 · 반차(오전/오후 · legacy '반차') 0.5일. 휴가·조퇴·기타는 otherLeave 로 분리 */
const ADM_LEAVE_WEIGHT = { annual: 1, "연차": 1, am_half: 0.5, pm_half: 0.5, "반차": 0.5, "오전반차": 0.5, "오후반차": 0.5 };
const ADM_LEAVE_LABEL = { annual: "연차", am_half: "오전반차", pm_half: "오후반차", "반차": "반차", "연차": "연차", "오전반차": "오전반차", "오후반차": "오후반차", vacation: "휴가", early: "조퇴" };
function admRound2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function admFmtDays(n) { const v = admRound2(n); return (Math.abs(v - Math.round(v)) < 0.001) ? String(Math.round(v)) : String(v); }
function admParseYear(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  const y = Math.round(n);
  return (y >= 2000 && y <= 2100) ? y : 0;
}
function admYmdParts(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y: y, m: mo, d: d };
}
/* 근로기준법 제60조 기준 자동 연차 일수
   · 1년 미만: 완료 개월 수만큼(최대 11일)
   · 1년 이상: 15일 + (완료 연수 - 1)/2 마다 1일 가산(최대 25일)
   · refDate: 지난 해 = 12-31 · 올해 = 오늘 · 다음 해 = 01-01 */
function calcAnnualLeaveFromHireDate(hireDate, yearRaw, todayStr) {
  const hs = String(hireDate || "").trim();
  const hire = admYmdParts(hs);
  const year = admParseYear(yearRaw);
  if (!hire || !year) return null;
  const ts = String(todayStr || "").trim();
  const today = admYmdParts(ts) ? ts : kstDateStr();
  const curYear = Number(today.slice(0, 4));
  const yearEnd = year + "-12-31";
  if (hs > yearEnd) return null;
  const refDate = year < curYear ? yearEnd : (year === curYear ? today : (year + "-01-01"));
  const ref = admYmdParts(refDate);
  if (!ref) return null;
  if (hs > refDate) return { days: 0, completedYears: 0, completedMonths: 0, rule: "입사 전" };
  let completedYears = ref.y - hire.y;
  if (ref.m < hire.m || (ref.m === hire.m && ref.d < hire.d)) completedYears -= 1;
  let completedMonths = (ref.y - hire.y) * 12 + (ref.m - hire.m);
  if (ref.d < hire.d) completedMonths -= 1;
  if (completedMonths < 0) completedMonths = 0;
  if (completedYears < 1) {
    const days = Math.min(11, Math.max(0, completedMonths));
    return { days: days, completedYears: 0, completedMonths: completedMonths, rule: "만 " + completedMonths + "개월 · " + days + "일 (1년 미만 월차)" };
  }
  const days = Math.min(25, 15 + Math.floor((completedYears - 1) / 2));
  const extra = days - 15;
  const rule = "만 " + completedYears + "년 · " + days + "일 (기본 15" + (extra > 0 ? " + 가산 " + extra : "") + ")";
  return { days: days, completedYears: completedYears, completedMonths: completedMonths, rule: rule };
}
function admDaysBetween(fromStr, toStr) {
  const a = admYmdParts(fromStr), b = admYmdParts(toStr);
  if (!a || !b) return null;
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
}
function admLeaveRawType(r) { return String((r && r.leave_type) || "").trim(); }
function admLeaveKey(r) { return admLeaveRawType(r).toLowerCase(); }
function admLeaveDaysOf(r) { const k = admLeaveKey(r); return Object.prototype.hasOwnProperty.call(ADM_LEAVE_WEIGHT, k) ? ADM_LEAVE_WEIGHT[k] : 0; }
function admLeaveLabelOf(r) { const k = admLeaveKey(r); return ADM_LEAVE_LABEL[k] || admLeaveRawType(r) || "기타"; }
/* 달력 일정 제목 → 연차/반차/휴가 구분 (제목에 '연차' 등이 들어가면 인정 — 예: '배현혁 연차') */
function admCalLeaveInfo(ev) {
  const title = String((ev && ev.title) || "").replace(/\s+/g, "");
  if (!title) return null;
  if (title.indexOf("오전반차") >= 0) return { type: "am_half", label: "오전반차", days: 0.5 };
  if (title.indexOf("오후반차") >= 0) return { type: "pm_half", label: "오후반차", days: 0.5 };
  if (title.indexOf("연차") >= 0) return { type: "annual", label: "연차", days: 1 };
  if (title.indexOf("반차") >= 0) return { type: "반차", label: "반차", days: 0.5 };
  if (title.indexOf("휴가") >= 0) return { type: "vacation", label: "휴가", days: 0 };
  if (title.indexOf("조퇴") >= 0) return { type: "early", label: "조퇴", days: 0 };
  return null;
}
function admExpandDateRange(fromStr, toStr, minStr, maxStr) {
  const out = [];
  let cur = (fromStr && fromStr > minStr) ? fromStr : minStr;
  const end = (toStr && toStr < maxStr) ? toStr : maxStr;
  let guard = 0;
  while (cur <= end && guard++ < 400) { out.push(cur); cur = chemAddDays(cur, 1); }
  return out;
}

async function buildAdminLeave(env, yearRaw) {
  const today = kstDateStr();
  const year = admParseYear(yearRaw) || Number(today.slice(0, 4));
  const from = year + "-01-01", to = year + "-12-31";
  let allocs = [];
  try { const r = await env.DB.prepare("SELECT * FROM admin_leave_allocations WHERE year = ?").bind(year).all(); allocs = (r && r.results) || []; } catch (e) {}
  const allocMap = new Map();
  for (const a of allocs) { const nm = String(a.member || "").trim(); if (nm) allocMap.set(nm, a); }
  let profiles = [];
  try { const r = await env.DB.prepare("SELECT * FROM admin_leave_profiles").all(); profiles = (r && r.results) || []; } catch (e) {}
  const profileMap = new Map();
  for (const p of profiles) { const nm = String((p && p.member) || "").trim(); if (nm) profileMap.set(nm, String((p && p.hire_date) || "").trim()); }
  let attRows = [];
  try {
    await ensureAttendanceSchema(env);
    const r = await env.DB.prepare("SELECT work_date, name, leave_type FROM team_attendance WHERE work_date >= ? AND work_date <= ? ORDER BY work_date ASC, id ASC").bind(from, to).all();
    attRows = (r && r.results) || [];
  } catch (e) {}
  let calRows = [];
  try {
    await ensureCalendarSchema(env);
    const r = await env.DB.prepare("SELECT * FROM team_calendar_events WHERE event_date <= ? AND COALESCE(NULLIF(end_date, ''), event_date) >= ? ORDER BY event_date ASC, id ASC").bind(to, from).all();
    calRows = ((r && r.results) || []).map(normalizeCalendarEvent).filter(Boolean);
  } catch (e) {}
  /* 명단 = 활성 로스터(불량 작성자 동기화) → 부여 기록 → 입사일 프로필 → 근퇴 기록 → 달력 작성자 순 — 어느 쪽도 빠지지 않게 합친다 */
  const order = [];
  const lineOf = new Map();
  const addName = (nm, line) => { const n = String(nm || "").trim(); if (!n || lineOf.has(n)) return; lineOf.set(n, String(line || "")); order.push(n); };
  try { const au = await readDefectAuthors(env); for (const a of ((au && au.authors) || [])) addName(a && a.name, a && a.line); } catch (e) {}
  for (const a of allocs) addName(a.member, "");
  for (const p of profiles) addName(p && p.member, "");
  for (const r of attRows) addName(r.name, "");
  for (const ev of calRows) { if (admCalLeaveInfo(ev)) addName(ev.author, ""); }
  /* 2027-01-01.3: 관리자(황태성)는 로스터·근퇴·달력 기록이 전혀 없어도 항상 포함하고, 명단 맨 위(index 0)에 고정한다 */
  {
    const top = ADMIN_LEAVE_TOP_MEMBER;
    const ti = order.indexOf(top);
    if (ti > 0) { order.splice(ti, 1); order.unshift(top); }
    else if (ti < 0) { order.unshift(top); if (!lineOf.has(top)) lineOf.set(top, ""); }
  }
  const byName = new Map();
  for (const nm of order) byName.set(nm, { name: nm, line: lineOf.get(nm) || "", alloc: allocMap.get(nm) || null, used: 0, records: [], other: [] });
  const attKeys = new Set();
  for (const r of attRows) {
    const nm = String(r.name || "").trim();
    const date = String(r.work_date || "");
    if (!nm || !date) continue;
    attKeys.add(date + "|" + nm);
    const raw = admLeaveRawType(r);
    if (!raw) continue;
    const m = byName.get(nm);
    if (!m) continue;
    const days = admLeaveDaysOf(r);
    if (days > 0) {
      m.used = admRound2(m.used + days);
      m.records.push({ date: date, type: admLeaveKey(r), label: admLeaveLabelOf(r), days: days });
    } else {
      m.other.push({ date: date, type: admLeaveKey(r), label: admLeaveLabelOf(r) });
    }
  }
  /* 달력 일정도 차감 — 같은 날 같은 사람이 근퇴에 이미 기록돼 있으면 근퇴를 우선하고 달력은 건너뛴다(중복 차감 금지) */
  const calSeen = new Set();
  for (const ev of calRows) {
    const info = admCalLeaveInfo(ev);
    if (!info) continue;
    const nm = String(ev.author || "").trim();
    const m = byName.get(nm);
    if (!m) continue;
    const dates = admExpandDateRange(ev.event_date, ev.end_date || ev.event_date, from, to);
    for (const d of dates) {
      const key = d + "|" + nm;
      if (attKeys.has(key) || calSeen.has(key)) continue;
      calSeen.add(key);
      if (info.days > 0) {
        m.used = admRound2(m.used + info.days);
        m.records.push({ date: d, type: info.type, label: info.label, days: info.days });
      } else {
        m.other.push({ date: d, type: info.type, label: info.label });
      }
    }
  }
  const members = order.map((nm) => {
    const m = byName.get(nm);
    const alloc = m.alloc;
    const hireDate = profileMap.get(nm) || "";
    const autoCalc = hireDate ? calcAnnualLeaveFromHireDate(hireDate, year, today) : null;
    const manual = !!(alloc && Number(alloc.is_manual) === 1);
    let granted, isAuto = false;
    if (hireDate && autoCalc && !manual) {
      granted = admRound2(autoCalc.days); isAuto = true;
    } else {
      granted = (alloc && Number.isFinite(Number(alloc.granted_days))) ? admRound2(Number(alloc.granted_days)) : ADM_LEAVE_DEFAULT_GRANTED;
    }
    const tenureLabel = autoCalc ? (autoCalc.rule === "입사 전" ? "입사 전" : (autoCalc.completedYears >= 1 ? ("만 " + autoCalc.completedYears + "년") : ("만 " + autoCalc.completedMonths + "개월"))) : "";
    const used = admRound2(m.used);
    m.records.sort((a, b) => (a.date < b.date ? 1 : (a.date > b.date ? -1 : 0)));
    m.other.sort((a, b) => (a.date < b.date ? 1 : (a.date > b.date ? -1 : 0)));
    return {
      name: m.name, line: m.line, granted, used, remaining: admRound2(granted - used),
      note: alloc ? String(alloc.note || "") : "", hasAllocation: !!alloc,
      hireDate, autoCalc, tenureLabel, isAuto, isManual: manual,
      records: m.records, otherLeave: m.other.length, otherLeaveRecords: m.other,
    };
  });
  const totalGranted = admRound2(members.reduce((s, m) => s + m.granted, 0));
  const totalUsed = admRound2(members.reduce((s, m) => s + m.used, 0));
  const totalRemaining = admRound2(totalGranted - totalUsed);
  const summary = { totalGranted, totalUsed, totalRemaining, memberCount: members.length };
  return { year, today, defaultGranted: ADM_LEAVE_DEFAULT_GRANTED, members, summary, totalGranted, totalUsed, totalRemaining };
}
/* 2027-01-01.3: 연차 본인 조회(읽기 전용) — 이름 1명의 카드만 돌려준다.
   · 다른 팀원 이름 · 팀 합계(totalGranted/totalUsed/totalRemaining) · members[] · summary 를 절대 포함하지 않는다.
   · 이름이 비면 needName: true 로 안내만 한다. */
async function buildSelfLeave(env, yearRaw, nameRaw) {
  const name = cleanStr(nameRaw, 30);
  if (!name) return { ok: false, needName: true, message: "옵션 → 내 이름에서 본인을 선택해 주세요." };
  const today = kstDateStr();
  const year = admParseYear(yearRaw) || Number(String(today).slice(0, 4));
  const data = await buildAdminLeave(env, year);
  const found = (data.members || []).find((x) => x.name === name) || null;
  const m = found || {
    name: name, line: "", granted: ADM_LEAVE_DEFAULT_GRANTED, used: 0, remaining: ADM_LEAVE_DEFAULT_GRANTED,
    note: "", hasAllocation: false, hireDate: "", autoCalc: null, tenureLabel: "", isAuto: false, isManual: false,
    records: [], otherLeave: 0, otherLeaveRecords: [],
  };
  return {
    ok: true, year: year, today: today,
    member: {
      name: m.name, line: m.line || "", granted: admRound2(m.granted), used: admRound2(m.used), remaining: admRound2(m.remaining),
      note: m.note || "", hasAllocation: !!m.hasAllocation, hireDate: m.hireDate || "", autoCalc: m.autoCalc || null,
      tenureLabel: m.tenureLabel || "", isAuto: !!m.isAuto, isManual: !!m.isManual,
      records: m.records || [], otherLeave: m.otherLeave || 0, otherLeaveRecords: m.otherLeaveRecords || [],
    },
  };
}
async function handleAdminLeavePut(request, env, body) {
  if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "연차 저장소를 사용할 수 없어요" }, 503);
  const b = body || {};
  const year = admParseYear(b.year);
  if (!year) return jsonResp({ ok: false, message: "연도를 확인해 주세요" }, 400);
  const member = cleanStr(b.member, 30);
  if (!member) return jsonResp({ ok: false, message: "이름을 확인해 주세요" }, 400);
  const now = Date.now();
  const today = kstDateStr();
  /* 입사일 (선택) — "" 이면 입사일 비움(수동/기본값 복귀) */
  const hasHireField = Object.prototype.hasOwnProperty.call(b, "hireDate") || Object.prototype.hasOwnProperty.call(b, "hire_date");
  let hireProvided = false, hireDate = "";
  if (hasHireField) {
    const raw = b.hireDate !== undefined ? b.hireDate : b.hire_date;
    hireDate = String(raw === null || raw === undefined ? "" : raw).trim();
    if (hireDate && !admYmdParts(hireDate)) return jsonResp({ ok: false, message: "입사일 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
    hireProvided = true;
  }
  let prevProfile = null;
  try { prevProfile = await env.DB.prepare("SELECT * FROM admin_leave_profiles WHERE member = ?").bind(member).first(); } catch (e) {}
  const prevHire = String((prevProfile && prevProfile.hire_date) || "").trim();
  const effectiveHire = hireProvided ? hireDate : prevHire;
  if (hireProvided) {
    if (prevProfile) await env.DB.prepare("UPDATE admin_leave_profiles SET hire_date = ?, updated_at = ? WHERE member = ?").bind(hireDate, now, member).run();
    else await env.DB.prepare("INSERT INTO admin_leave_profiles (member, hire_date, updated_at) VALUES (?,?,?)").bind(member, hireDate, now).run();
  }
  const useAuto = b.useAuto === true || b.useAuto === "true" || b.use_auto === true || b.use_auto === "true";
  const gProvided = b.grantedDays !== undefined || b.granted_days !== undefined;
  let prev = null;
  try { prev = await env.DB.prepare("SELECT * FROM admin_leave_allocations WHERE year = ? AND member = ?").bind(year, member).first(); } catch (e) {}
  const prevG = prev ? admRound2(Number(prev.granted_days)) : ADM_LEAVE_DEFAULT_GRANTED;
  const prevManual = !!(prev && Number(prev.is_manual) === 1);
  let note = (b.note === undefined || b.note === null) ? (prev ? String(prev.note || "") : "") : cleanStr(b.note, 200);
  const autoCalc = effectiveHire ? calcAnnualLeaveFromHireDate(effectiveHire, year, today) : null;
  let granted = prevG, isManual = prevManual, writeAlloc = false;
  if (useAuto) {
    if (!effectiveHire || !autoCalc) return jsonResp({ ok: false, message: "입사일을 먼저 넣어 주세요 (자동 계산은 입사일이 필요해요)" }, 400);
    granted = admRound2(autoCalc.days); isManual = 0; writeAlloc = true;
  } else if (gProvided) {
    const gRaw = Number(b.grantedDays !== undefined ? b.grantedDays : b.granted_days);
    if (!Number.isFinite(gRaw) || gRaw < 0 || gRaw > 366) return jsonResp({ ok: false, message: "부여 일수는 0~366 사이 숫자로 넣어 주세요" }, 400);
    granted = admRound2(gRaw); isManual = 1; writeAlloc = true;
  } else if (prev) {
    // 부여 일수 없이 입사일·메모만 바뀐 경우 — 기존 부여/수동 여부는 그대로 두고 메모만 갱신
    if (b.note !== undefined && note !== String(prev.note || "")) writeAlloc = true;
  } else if (!hireProvided) {
    return jsonResp({ ok: false, message: "부여 일수 또는 입사일을 넣어 주세요" }, 400);
  }
  if (writeAlloc) {
    if (prev) {
      await env.DB.prepare("UPDATE admin_leave_allocations SET granted_days = ?, note = ?, is_manual = ?, updated_at = ? WHERE year = ? AND member = ?").bind(granted, note, isManual ? 1 : 0, now, year, member).run();
    } else {
      await env.DB.prepare("INSERT INTO admin_leave_allocations (year, member, granted_days, note, is_manual, updated_at) VALUES (?,?,?,?,?,?)").bind(year, member, granted, note, isManual ? 1 : 0, now).run();
    }
  }
  const data = await buildAdminLeave(env, year);
  const item = (data.members || []).find((m) => m.name === member) || null;
  const finalGranted = item ? item.granted : granted;
  const hireChanged = hireProvided && hireDate !== prevHire;
  if (writeAlloc || hireChanged) {
    const before = { granted: prev ? prevG : null, note: prev ? String(prev.note || "") : "", isManual: prev ? prevManual : false, hireDate: prevHire };
    const after = { granted: finalGranted, note: note, isManual: !!(item ? item.isManual : isManual), hireDate: effectiveHire, isAuto: !!(item && item.isAuto) };
    let summary = "연차 " + member + " " + year + " 부여 " + admFmtDays(prevG) + "→" + admFmtDays(finalGranted) + "일" + (note ? (" · " + note) : "");
    if (hireChanged) summary += " · 입사일 " + (prevHire || "미등록") + "→" + (hireDate || "미등록");
    if (item && item.isAuto) summary += " · 자동 계산";
    else if (isManual) summary += " · 수동";
    try {
      await recordAudit(env, request, b, {
        action: prev ? "update" : "create", target: "leave", targetId: year + ":" + member,
        summary: summary, before: before, after: after,
      });
    } catch (e) {}
  }
  return jsonResp({ ok: true, year, member, granted: finalGranted, note: note, isAuto: !!(item && item.isAuto), hireDate: effectiveHire, autoCalc: item ? item.autoCalc : autoCalc, item: item || { name: member, granted: finalGranted, used: 0, remaining: finalGranted, note: note, hasAllocation: true, hireDate: effectiveHire, autoCalc: autoCalc, isAuto: false, records: [], otherLeave: 0, otherLeaveRecords: [] } });
}

/* ---------- 설비 점검 · 교체 주기 (타이머 · D-day) ---------- */
const ADM_MAINT_SEED = [
  { name: "필터 교체", area: "공통", cycle_days: 14, note: "샘플 · 수정·삭제 가능" },
  { name: "히터 점검", area: "공통", cycle_days: 30, note: "샘플 · 수정·삭제 가능" },
  { name: "정류기 점검", area: "공통", cycle_days: 30, note: "샘플 · 수정·삭제 가능" },
  { name: "전극 점검", area: "공통", cycle_days: 30, note: "샘플 · 수정·삭제 가능" },
  { name: "건욕·용액 교체", area: "공통", cycle_days: 90, note: "샘플 · 수정·삭제 가능" },
  { name: "배기·덕트 점검", area: "공통", cycle_days: 90, note: "샘플 · 수정·삭제 가능" },
];
const ADM_MAINT_SEED_KEY = "admin_maint_seeded";   // 한 번 시드하면 기록 — 관리자가 전부 지워도 샘플이 다시 살아나지 않는다
async function admMaintSeedIfEmpty(env) {
  try {
    const c = await env.DB.prepare("SELECT COUNT(*) AS c FROM admin_maint_items").first();
    if (Number((c && c.c) || 0) > 0) return false;
    let seededOnce = "";
    try { seededOnce = String((await getAppSetting(env, ADM_MAINT_SEED_KEY)) || ""); } catch (e) {}
    if (seededOnce === "1") return false;
    const now = Date.now();
    let i = 0;
    for (const s of ADM_MAINT_SEED) {
      await env.DB.prepare("INSERT INTO admin_maint_items (name, area, cycle_days, last_done_date, note, sort_order, updated_at, created_at) VALUES (?,?,?,?,?,?,?,?)")
        .bind(s.name, s.area, s.cycle_days, "", s.note, i++, now, now).run();
    }
    try { await setAppSetting(env, ADM_MAINT_SEED_KEY, "1"); } catch (e) {}
    return true;
  } catch (e) { return false; }
}
function admMaintStateOf(dDay) { return dDay === null ? "unset" : (dDay < 0 ? "overdue" : (dDay <= 7 ? "dueSoon" : "ok")); }
function admMaintJson(r, today) {
  const last = validDateStr(r.last_done_date) ? String(r.last_done_date) : "";
  const cycle = Math.max(1, Math.round(Number(r.cycle_days) || 0));
  const nextDueDate = last ? chemAddDays(last, cycle) : null;
  const dDay = last ? admDaysBetween(today, nextDueDate) : null;
  return {
    id: Number(r.id) || 0, name: String(r.name || ""), area: String(r.area || ""), cycle_days: cycle,
    last_done_date: last, note: String(r.note || ""), sort_order: Number(r.sort_order) || 0,
    updated_at: Number(r.updated_at) || 0, created_at: Number(r.created_at) || 0,
    nextDueDate, dDay, state: admMaintStateOf(dDay),
  };
}
async function buildAdminMaint(env) {
  const today = kstDateStr();
  const seeded = await admMaintSeedIfEmpty(env);
  const r = await env.DB.prepare("SELECT * FROM admin_maint_items ORDER BY sort_order ASC, id ASC").all();
  const items = ((r && r.results) || []).map((x) => admMaintJson(x, today));
  const summary = { total: items.length, overdue: 0, dueSoon: 0, ok: 0, unset: 0 };
  for (const it of items) summary[it.state] = (summary[it.state] || 0) + 1;
  return { today, seeded, items, summary };
}
function admMaintParseFields(body, existing) {
  const src = body || {};
  const has = (k) => Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined;
  const name = has("name") ? cleanStr(src.name, 60) : (existing ? String(existing.name || "") : "");
  if (!name) return { error: "항목명을 넣어 주세요" };
  const area = has("area") ? cleanStr(src.area, 40) : (existing ? String(existing.area || "") : "");
  const cyRaw = has("cycle_days") ? src.cycle_days : (has("cycleDays") ? src.cycleDays : (existing ? existing.cycle_days : 30));
  const cy = Number(cyRaw);
  if (!Number.isFinite(cy) || cy < 1 || cy > 3650) return { error: "주기는 1~3650일 사이 숫자로 넣어 주세요" };
  const cycle_days = Math.round(cy);
  const ldRaw = has("last_done_date") ? src.last_done_date : (has("lastDoneDate") ? src.lastDoneDate : (existing ? existing.last_done_date : ""));
  const ld = cleanStr(ldRaw, 10);
  if (ld && !validDateStr(ld)) return { error: "마지막 점검일은 YYYY-MM-DD 형식으로 넣어 주세요" };
  const note = has("note") ? cleanStr(src.note, 200) : (existing ? String(existing.note || "") : "");
  const soRaw = has("sort_order") ? src.sort_order : (existing ? existing.sort_order : undefined);
  const soN = Number(soRaw);
  const sort_order = (soRaw === undefined || soRaw === null || soRaw === "" || !Number.isFinite(soN)) ? (existing ? (Number(existing.sort_order) || 0) : 0) : Math.round(soN);
  return { name, area, cycle_days, last_done_date: ld, note, sort_order };
}
async function handleAdminMaintCreate(request, env, body) {
  if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "점검 저장소를 사용할 수 없어요" }, 503);
  const f = admMaintParseFields(body, null);
  if (f.error) return jsonResp({ ok: false, message: f.error }, 400);
  const now = Date.now();
  const r = await env.DB.prepare("INSERT INTO admin_maint_items (name, area, cycle_days, last_done_date, note, sort_order, updated_at, created_at) VALUES (?,?,?,?,?,?,?,?)")
    .bind(f.name, f.area, f.cycle_days, f.last_done_date, f.note, f.sort_order, now, now).run();
  const id = Number(r && r.meta && r.meta.last_row_id) || 0;
  const row = await env.DB.prepare("SELECT * FROM admin_maint_items WHERE id = ?").bind(id).first();
  const today = kstDateStr();
  const item = admMaintJson(row, today);
  try {
    await recordAudit(env, request, body, { action: "create", target: "maint", targetId: String(id), summary: "점검 항목 추가 · " + f.name + " (" + f.cycle_days + "일)", before: null, after: item });
  } catch (e) {}
  const data = await buildAdminMaint(env);
  return jsonResp(Object.assign({ ok: true, item }, { summary: data.summary, today }), 201);
}
async function handleAdminMaintUpdate(request, env, body, id) {
  if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "점검 저장소를 사용할 수 없어요" }, 503);
  const cur = await env.DB.prepare("SELECT * FROM admin_maint_items WHERE id = ?").bind(id).first();
  if (!cur) return jsonResp({ ok: false, message: "점검 항목을 찾을 수 없어요" }, 404);
  const f = admMaintParseFields(body, cur);
  if (f.error) return jsonResp({ ok: false, message: f.error }, 400);
  const now = Date.now();
  await env.DB.prepare("UPDATE admin_maint_items SET name = ?, area = ?, cycle_days = ?, last_done_date = ?, note = ?, sort_order = ?, updated_at = ? WHERE id = ?")
    .bind(f.name, f.area, f.cycle_days, f.last_done_date, f.note, f.sort_order, now, id).run();
  const row = await env.DB.prepare("SELECT * FROM admin_maint_items WHERE id = ?").bind(id).first();
  const today = kstDateStr();
  const before = admMaintJson(cur, today);
  const item = admMaintJson(row, today);
  try {
    await recordAudit(env, request, body, { action: "update", target: "maint", targetId: String(id), summary: "점검 항목 수정 · " + f.name + " (" + f.cycle_days + "일" + (f.last_done_date ? (" · 마지막 " + f.last_done_date) : "") + ")", before, after: item });
  } catch (e) {}
  const data = await buildAdminMaint(env);
  return jsonResp(Object.assign({ ok: true, item }, { summary: data.summary, today }));
}
async function handleAdminMaintDone(request, env, body, id) {
  if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "점검 저장소를 사용할 수 없어요" }, 503);
  const cur = await env.DB.prepare("SELECT * FROM admin_maint_items WHERE id = ?").bind(id).first();
  if (!cur) return jsonResp({ ok: false, message: "점검 항목을 찾을 수 없어요" }, 404);
  const today = kstDateStr();
  const b = body || {};
  const dIn = cleanStr(b.date !== undefined ? b.date : b.last_done_date, 10);
  const date = validDateStr(dIn) ? dIn : today;
  const now = Date.now();
  await env.DB.prepare("UPDATE admin_maint_items SET last_done_date = ?, updated_at = ? WHERE id = ?").bind(date, now, id).run();
  const row = await env.DB.prepare("SELECT * FROM admin_maint_items WHERE id = ?").bind(id).first();
  const item = admMaintJson(row, today);
  try {
    await recordAudit(env, request, body, { action: "update", target: "maint", targetId: String(id), summary: "점검 완료 · " + String(cur.name || "") + " (" + date + ")", before: { last_done_date: String(cur.last_done_date || "") }, after: { last_done_date: date } });
  } catch (e) {}
  const data = await buildAdminMaint(env);
  return jsonResp(Object.assign({ ok: true, item }, { summary: data.summary, today }));
}
async function handleAdminMaintDelete(request, env, body, id) {
  if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "점검 저장소를 사용할 수 없어요" }, 503);
  const cur = await env.DB.prepare("SELECT * FROM admin_maint_items WHERE id = ?").bind(id).first();
  if (!cur) return jsonResp({ ok: false, message: "점검 항목을 찾을 수 없어요" }, 404);
  await env.DB.prepare("DELETE FROM admin_maint_items WHERE id = ?").bind(id).run();
  try {
    await recordAudit(env, request, body, { action: "delete", target: "maint", targetId: String(id), summary: "점검 항목 삭제 · " + String(cur.name || "") + " (" + Number(cur.cycle_days) + "일)", before: admMaintJson(cur, kstDateStr()), after: null });
  } catch (e) {}
  const data = await buildAdminMaint(env);
  return jsonResp(Object.assign({ ok: true, id }, { summary: data.summary, today: data.today }));
}

/* ---------- /api/admin/summary — 실시간 1화면 요약 ---------- */
// 2027-01-01.1: 근퇴 미입력 개별 알림 기록(att_remind_logs) — 발송에 성공한 경우에만 기록 · 하루 1명 1행(재발송 시 sent_at 갱신)
const ATT_REMIND_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS att_remind_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, work_date TEXT NOT NULL, member_name TEXT NOT NULL, sent_at TEXT NOT NULL, sent_by TEXT NOT NULL DEFAULT 'admin', device_count INTEGER NOT NULL DEFAULT 0, UNIQUE(work_date, member_name))",
  "CREATE INDEX IF NOT EXISTS idx_att_remind_date ON att_remind_logs(work_date)",
];
async function ensureAttRemindSchema(env) {
  if (!dbReady(env)) return false;
  try { for (const sql of ATT_REMIND_D1_SCHEMA) await env.DB.prepare(sql).run(); return true; } catch (e) { return false; }
}
async function attRemindedMap(env, dateStr) {
  const out = {};
  try {
    const r = await env.DB.prepare("SELECT member_name, sent_at, device_count FROM att_remind_logs WHERE work_date = ?").bind(dateStr).all();
    for (const row of ((r && r.results) || [])) {
      const nm = String((row && row.member_name) || "").trim();
      if (nm) out[nm] = { sentAt: String((row && row.sent_at) || ""), deviceCount: Number((row && row.device_count) || 0) };
    }
  } catch (e) {}
  return out;
}
function attDayDigest(dateStr, recs, teamNames, reminded) {
  const recByName = new Map();
  const presentNames = [], leaveNames = [];
  for (const r of recs) { recByName.set(r.name, r); if (r.leave_type) leaveNames.push(r.name); else presentNames.push(r.name); }
  const missingNames = teamNames.filter((n) => !recByName.has(n));
  return {
    date: dateStr, isOffDay: isKoreanOffDay(dateStr), total: teamNames.length,
    present: presentNames.length, leave: leaveNames.length, missing: missingNames.length,
    presentNames, leaveNames, missingNames, reminded: reminded || {},
  };
}
/* 근퇴 미입력 개별 알림 — 해당 이름으로 등록된 알림 구독 기기에게만 보낸다(전체 방송 · 관리자/라인장 대체 발송 절대 없음) */
async function handleAttendanceRemind(request, env, body) {
  if (!(await ensureAttRemindSchema(env))) return jsonResp({ ok: false, message: "알림 기록 저장소를 사용할 수 없어요" }, 503);
  const b = body || {};
  const date = cleanStr(b.date, 10);
  if (!validDateStr(date)) return jsonResp({ ok: false, message: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
  const name = cleanStr(b.name, 30);
  if (!name) return jsonResp({ ok: false, message: "이름을 확인해 주세요" }, 400);
  try { await ensurePushSchema(env); } catch (e) {}
  const all = await readPushSubs(env);
  const want = name.trim().toLowerCase();
  const subs = (all || []).filter((sub) => String((sub && sub.memberName) || "").trim().toLowerCase() === want);
  if (!subs.length) {
    return jsonResp({ ok: false, noSub: true, date, name, message: name + "님의 알림 구독 기기가 없어요 (옵션 → 내 이름·알림 설정 필요)" }, 200);
  }
  const payload = {
    title: "근퇴 입력 안내",
    body: date + " 근퇴를 입력해 주세요.",
    url: "/?tab=attendance",
    tag: "team4-att-remind-" + date + "-" + name,
    type: "att_remind",
  };
  let results = [];
  try { results = await sendPushToSubsParallel(env, subs, payload, { urgency: "high", ttl: 86400 }); } catch (e) { results = []; }
  const sent = results.filter((r) => r && r.ok).length;
  const failed = results.length - sent;
  if (sent < 1) {
    return jsonResp({ ok: false, sent: 0, failed, date, name, message: "알림 발송에 실패했어요 (구독 기기 만료 등)" }, 200);
  }
  const sentAt = nowIso();
  await env.DB.prepare("INSERT INTO att_remind_logs (work_date, member_name, sent_at, sent_by, device_count) VALUES (?,?,?,?,?) ON CONFLICT(work_date, member_name) DO UPDATE SET sent_at = excluded.sent_at, sent_by = excluded.sent_by, device_count = excluded.device_count")
    .bind(date, name, sentAt, "admin", sent).run();
  return jsonResp({ ok: true, sent, failed, date, name, sentAt, deviceCount: sent });
}
async function buildAdminSummary(env, params, role) {
  const sp = (params && typeof params.get === "function") ? params : null;
  const today = kstDateStr();
  const yesterday = chemAddDays(today, -1);
  /* 1) 오늘 · 어제 근퇴 (휴일·주말 포함 판별 · reminded = 그날 그 이름에게 알림 보낸 기록) */
  try { await ensureAttendanceSchema(env); } catch (e) {}
  try { await ensureAttRemindSchema(env); } catch (e) {}
  let todayRecs = [], yesterdayRecs = [], weekRecs = [];
  const wb = attWeekBounds(today);
  try { const r = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date = ? ORDER BY id ASC").bind(today).all(); todayRecs = ((r && r.results) || []).map(normalizeAttendance).filter(Boolean); } catch (e) {}
  try { const r = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date = ? ORDER BY id ASC").bind(yesterday).all(); yesterdayRecs = ((r && r.results) || []).map(normalizeAttendance).filter(Boolean); } catch (e) {}
  try { const r = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date >= ? AND work_date <= ? ORDER BY work_date ASC, id ASC").bind(wb.from, wb.to).all(); weekRecs = ((r && r.results) || []).map(normalizeAttendance).filter(Boolean); } catch (e) {}
  let rosterNames = [];
  try { const au = await readDefectAuthors(env); rosterNames = ((au && au.authors) || []).map((a) => String((a && a.name) || "").trim()).filter(Boolean); } catch (e) {}
  const teamNameSet = new Set(rosterNames);
  for (const r of weekRecs) if (r && r.name) teamNameSet.add(r.name);
  for (const r of yesterdayRecs) if (r && r.name) teamNameSet.add(r.name);
  for (const r of todayRecs) if (r && r.name) teamNameSet.add(r.name);
  const teamNames = Array.from(teamNameSet);
  const todayReminded = await attRemindedMap(env, today);
  const yesterdayReminded = await attRemindedMap(env, yesterday);
  const todayAtt = attDayDigest(today, todayRecs, teamNames, todayReminded);
  const yesterdayAtt = attDayDigest(yesterday, yesterdayRecs, teamNames, yesterdayReminded);
  const attendance = Object.assign({}, todayAtt, { yesterday: yesterdayAtt });
  /* 2) 로딩바 확정 (오늘 · 어제) */
  let ag = { days: [] }, el = { records: [] };
  try { ag = await getAg(env); } catch (e) {}
  try { el = await getEl(env); } catch (e) {}
  const confMap = await getLbConfirmMap(env, yesterday);
  /* 2027-01-01.6: 확정 버튼을 누르기 전(confirmed === false)에도 그날 입력된 로딩바 수(live total) · 공표(publicCount) · 작표(workCount) · parts(오전/오후/잔업/수작업)를 함께 돌려준다 */
  const lbOf = (d) => {
    const st = loadingBarDayStatus(ag, el, d);
    const c = confMap[d] || {};
    const agDoc = dayDocInfo(ag, d);
    const elDoc = dayDocInfo(el, d);
    const mk = (line, doc) => {
      const c0 = c[line] || null;
      const conf = !!(c0 && c0.at);
      const sl = st[line] || {};
      const liveTotal = Math.max(0, Math.round(Number(sl.total) || 0));
      const confTotal = conf ? Math.max(0, Math.round(Number(c0.total) || 0)) : 0;
      const parts = (conf && c0.parts) ? c0.parts : (sl.parts || null);
      return {
        confirmed: conf, by: (c0 && c0.by) || "", at: (c0 && c0.at) || "",
        total: conf ? (confTotal || liveTotal) : liveTotal,
        has: !!sl.has,
        parts: parts || null,
        publicCount: doc ? Math.max(0, Math.round(Number(doc.gongpyo) || 0)) : 0,
        workCount: doc ? Math.max(0, Math.round(Number(doc.jakpyo) || 0)) : 0,
      };
    };
    return { date: d, silver: mk("silver", agDoc), electroless: mk("electroless", elDoc) };
  };
  const loadingBar = { today: lbOf(today), yesterday: lbOf(yesterday) };
  /* 3) 약품 규격 이탈 (항목별 최신 분석값 vs 규격 · 탱크 표시명 = display_name || tank_name) */
  let chem = { checked: 0, outOfSpecCount: 0, items: [] };
  try {
    if (await ensureChemSchema(env)) {
      const itemRes = await env.DB.prepare("SELECT * FROM chem_items").all();
      const itemsByKey = new Map();
      for (const r of ((itemRes && itemRes.results) || [])) {
        const it = normalizeChemItem(r);
        if (it) itemsByKey.set(String(it.tank_no || "").toLowerCase() + "|" + chemSlug(it.item_name), it);
      }
      const tankRes = await env.DB.prepare("SELECT tank_key, line_id, tank_no, tank_name, display_name FROM chem_tanks").all();
      const tankByLineNo = new Map(), tankByNo = new Map();
      for (const t of ((tankRes && tankRes.results) || [])) {
        const no = String((t && t.tank_no) || "").trim().toLowerCase();
        const dispRaw = String((t && t.display_name) || "").trim();
        const nameRaw = String((t && t.tank_name) || "").trim();
        const disp = dispRaw || nameRaw;
        if (!no || !disp) continue;
        if (t.line_id) tankByLineNo.set(String(t.line_id) + "|" + no, disp);
        if (!tankByNo.has(no) || dispRaw) tankByNo.set(no, disp);
      }
      const anRes = await env.DB.prepare("SELECT a.line_id, a.tank_no, a.item_name, a.unit, a.measured_at, a.value, a.source FROM chem_analyses a JOIN (SELECT line_id, tank_no, item_name, MAX(measured_at) AS mx FROM chem_analyses GROUP BY line_id, tank_no, item_name) b ON a.line_id = b.line_id AND a.tank_no = b.tank_no AND a.item_name = b.item_name AND a.measured_at = b.mx ORDER BY a.measured_at DESC, a.id DESC").all();
      const seen = new Set();
      let checked = 0; const oos = [];
      for (const r of ((anRes && anRes.results) || [])) {
        const key = String(r.line_id || "") + "|" + String(r.tank_no || "") + "|" + chemSlug(r.item_name);
        if (seen.has(key)) continue; seen.add(key);
        const it = itemsByKey.get(String(r.tank_no || "").toLowerCase() + "|" + chemSlug(r.item_name));
        if (!it) continue;
        checked++;
        const st = chemSpecStatus(it, r.value);
        if (st.out) {
          const tNo = String(r.tank_no || "").trim().toLowerCase();
          const tLine = String(r.line_id || it.line_id || "silver");
          const tankDisplay = tankByLineNo.get(tLine + "|" + tNo) || tankByNo.get(tNo) || "";
          oos.push({ line_id: tLine, tank_no: String(r.tank_no || ""), tank_name: tankDisplay, tank_display_name: tankDisplay, item_name: String(r.item_name || it.item_name || ""), unit: String(r.unit || it.unit || ""), value: Number(r.value), measured_at: String(r.measured_at || ""), dir: st.dir, label: st.label, spec_min: it.spec_min, spec_max: it.spec_max, control_line: it.control_line });
        }
      }
      chem = { checked, outOfSpecCount: oos.length, items: oos };
    }
  } catch (e) {}
  /* 4) 미승인 불량 */
  let pendingDefects = 0;
  try { if (await ensureDefectSchema(env)) { const r = await env.DB.prepare("SELECT COUNT(*) AS c FROM defects WHERE status = 'pending'").first(); pendingDefects = Number((r && r.c) || 0); } } catch (e) {}
  /* 5) 주간 48h/52h (64h 동일 비율 48/52) 주의·초과 */
  let specialWeeks = [];
  try { specialWeeks = await attReadSpecialWeeks(env); } catch (e) {}
  const smap = attSpecialLimitMap(specialWeeks);
  const totals = attWeeklyTotals(weekRecs, wb.from, wb.to, smap);
  const wkMembers = [];
  for (const t of totals) {
    const limitMin = Number(t.limit_minutes) || (ATT_WEEK_LIMIT_HOURS * 60);
    const warnMin = limitMin * 48 / 52;
    const state = t.work_minutes > limitMin ? "over" : (t.work_minutes >= warnMin ? "warn" : "ok");
    if (state === "ok") continue;
    wkMembers.push({ name: t.name, line: t.line || "", hours: t.hours, work_minutes: t.work_minutes, overtime_hours: t.overtime_hours, limit_hours: t.limit_hours, limit_minutes: limitMin, remaining_minutes: t.remaining_minutes, remaining_hours: t.remaining_hours, remaining_text: t.remaining_text, state, special: !!t.special });
  }
  wkMembers.sort((a, b) => (a.state === b.state ? (b.work_minutes - a.work_minutes) : (a.state === "over" ? -1 : 1)));
  const workHours = {
    weekStart: wb.from, weekEnd: wb.to, warnRatio: "48/52",
    warnCount: wkMembers.filter((m) => m.state === "warn").length,
    overCount: wkMembers.filter((m) => m.state === "over").length,
    attentionCount: wkMembers.length,
    members: wkMembers,
  };
  /* 6) '나에게' 미확인 + 최근 팀 채팅 */
  let selfUnacked = 0, latestChatAt = "", latestChatId = 0, chatCount = 0;
  try { if (await ensureSelfChatSchema(env)) selfUnacked = await countSelfUnacked(env); } catch (e) {}
  try { if (await ensureChatSchema(env)) { const r = await env.DB.prepare("SELECT MAX(created_at) AS m, MAX(id) AS id, COUNT(*) AS c FROM team_chat_messages").first(); latestChatAt = String((r && r.m) || ""); latestChatId = Number((r && r.id) || 0); chatCount = Number((r && r.c) || 0); } } catch (e) {}
  /* 7) 2027-01-01.6: 미확인 알림 — 공지(unread alerts · since 이후) · 팀 채팅(unread · since 이후) · 나에게(미확인, 관리자만)
     · 클라이언트가 마지막으로 읽은 시각(alerts_since · chat_since ms)을 주면 그 시각 이후 새 항목 수를 센다(헤더 배지와 같은 함수·같은 기준).
     · since 가 없으면 0 — 값 없이 새 알림 수를 추정하지 않는다. */
  const admNumParam = (k) => {
    const raw = sp ? sp.get(k) : null;
    if (raw === null || raw === undefined || String(raw).trim() === "") return null;
    const n = Number(raw);
    return (Number.isFinite(n) && n >= 0) ? Math.round(n) : null;
  };
  const alertsSince = admNumParam("alerts_since");
  const chatSince = admNumParam("chat_since");
  let unreadAlerts = 0, unreadTeamChat = 0;
  try { if (alertsSince !== null) unreadAlerts = await countNoticeUnread(env, false, alertsSince); } catch (e) {}
  try { if (chatSince !== null) unreadTeamChat = Number((await chatNoticeSummary(env, chatSince)).unread) || 0; } catch (e) {}
  const isAdminRole = (role === undefined || role === null || role === "admin");
  const unread = { alerts: unreadAlerts, teamChat: unreadTeamChat, selfChat: isAdminRole ? selfUnacked : 0 };
  return {
    serverNow: Date.now(), today, yesterday,
    attendance, loadingBar, chem,
    defects: { pending: pendingDefects },
    workHours,
    chat: { selfUnacked, latestChatAt, latestChatId, count: chatCount },
    unread,
  };
}

/* ============================================================
   2027-01-01.4: 그래프 7종 — 달력 기준 6기간(1주·1개월·3개월·상반기·하반기·올해)
   · period: GET /api/admin/trends?mode=week|month|quarter|h1|h2|year&anchor=YYYY-MM-DD (기본 week · 오늘)
   · 1주 = 월~일(anchor 포함 주) · 1개월 = 1일~말일 · 3개월 = 분기(Q1~Q4) · 상반기 01-01~06-30 · 하반기 07-01~12-31 · 올해 01-01~12-31
   · ‹/› 이동: 1주 ±7일 · 1개월 ±1개월 · 3개월 ±3개월 · 상반기/하반기/올해 ±1년
   · 그래프 7종: ① 일별 공정 현황(입고·완료·재공) ② 수주금액 ③ 리드 타임(L/T) ④ 로딩바 수(은도금·무전해만) ⑤ 근무시간(개인별·팀/라인별+용역) ⑥ M/H(용역 포함/제외) ⑦ 은판 사용량(막대)
   · 은도금 Ah · 잔업(h) 는 제외. 세부 공정 5단계(전라인·샌드·마스킹·도금·포장)는 MES 공정진행 연동 대기 컬럼(null)으로 구조만 유지.
   ============================================================ */
const ADM_TREND_MODES = ["week", "month", "quarter", "h1", "h2", "year"];
const ADM_PROCESS_STAGES = ["전라인", "샌드", "마스킹", "도금", "포장"];
function admPad2(n) { return String(n).padStart(2, "0"); }
function admIsoAddDays(ymd, delta) {
  const p = admYmdParts(ymd); if (!p) return "";
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + delta));
  return dt.getUTCFullYear() + "-" + admPad2(dt.getUTCMonth() + 1) + "-" + admPad2(dt.getUTCDate());
}
function admMonthLastDay(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function admYmdOf(y, m, d) { return y + "-" + admPad2(m) + "-" + admPad2(d); }
function admCalRange(modeRaw, anchorRaw, todayRaw) {
  let mode = String(modeRaw === null || modeRaw === undefined ? "" : modeRaw).trim().toLowerCase();
  const alias = { "7d": "week", "1주": "week", "week": "week", "30d": "month", "1개월": "month", "month": "month", "90d": "quarter", "3개월": "quarter", "quarter": "quarter", "h1": "h1", "상반기": "h1", "h2": "h2", "하반기": "h2", "ytd": "year", "year": "year", "올해": "year" };
  mode = alias[mode] || "week";
  const today = validDateStr(todayRaw) ? String(todayRaw) : kstDateStr();
  const anchor = validDateStr(anchorRaw) ? String(anchorRaw) : today;
  const p = admYmdParts(anchor);
  let from = "", to = "", prevFrom = "", prevTo = "";
  if (mode === "week") {
    const dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();   // 0=일요일
    const back = (dow + 6) % 7;                                       // 월요일까지 되돌릴 일수
    from = admIsoAddDays(anchor, -back); to = admIsoAddDays(from, 6);
    prevFrom = admIsoAddDays(from, -7); prevTo = admIsoAddDays(from, -1);
  } else if (mode === "month") {
    from = admYmdOf(p.y, p.m, 1); to = admYmdOf(p.y, p.m, admMonthLastDay(p.y, p.m));
    const py = p.m === 1 ? p.y - 1 : p.y, pm = p.m === 1 ? 12 : p.m - 1;
    prevFrom = admYmdOf(py, pm, 1); prevTo = admYmdOf(py, pm, admMonthLastDay(py, pm));
  } else if (mode === "quarter") {
    const q = Math.floor((p.m - 1) / 3), sm = q * 3 + 1, em = sm + 2;
    from = admYmdOf(p.y, sm, 1); to = admYmdOf(p.y, em, admMonthLastDay(p.y, em));
    let psm = sm - 3, pey = p.y; if (psm < 1) { psm += 12; pey -= 1; }
    prevFrom = admYmdOf(pey, psm, 1); prevTo = admYmdOf(pey, psm + 2, admMonthLastDay(pey, psm + 2));
  } else if (mode === "h1") {
    from = p.y + "-01-01"; to = p.y + "-06-30"; prevFrom = (p.y - 1) + "-01-01"; prevTo = (p.y - 1) + "-06-30";
  } else if (mode === "h2") {
    from = p.y + "-07-01"; to = p.y + "-12-31"; prevFrom = (p.y - 1) + "-07-01"; prevTo = (p.y - 1) + "-12-31";
  } else {
    from = p.y + "-01-01"; to = p.y + "-12-31"; prevFrom = (p.y - 1) + "-01-01"; prevTo = (p.y - 1) + "-12-31";
  }
  return { mode, anchor, from, to, prevFrom, prevTo };
}
function admShiftAnchor(modeRaw, anchorRaw, dir, todayRaw) {
  const r = admCalRange(modeRaw, anchorRaw, todayRaw);
  const step = (Number(dir) < 0) ? -1 : 1;
  const p = admYmdParts(r.from);
  if (r.mode === "week") return admIsoAddDays(r.anchor, 7 * step);
  if (r.mode === "month") {
    let y = p.y, m = p.m + step;
    if (m < 1) { m = 12; y -= 1; } else if (m > 12) { m = 1; y += 1; }
    return admYmdOf(y, m, 1);
  }
  if (r.mode === "quarter") {
    let y = p.y, m = p.m + 3 * step;
    if (m < 1) { m += 12; y -= 1; } else if (m > 12) { m -= 12; y += 1; }
    return admYmdOf(y, m, 1);
  }
  return (p.y + step) + r.from.slice(4);
}
function admTrendStat(vals) {
  const arr = (vals || []).filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
  const act = arr.filter((v) => Number(v) > 0);
  const total = Math.round(arr.reduce((s, v) => s + Number(v), 0) * 100) / 100;
  const avg = act.length ? Math.round((act.reduce((s, v) => s + Number(v), 0) / act.length) * 100) / 100 : 0;
  const latest = arr.length ? Number(arr[arr.length - 1]) : 0;
  const max = arr.length ? Math.max(...arr.map(Number)) : 0;
  return { total, avg, latest: Math.round(latest * 100) / 100, max: Math.round(max * 100) / 100, activeDays: act.length, points: arr.length };
}
function admTrendRound(v, d) { const p = Math.pow(10, d === undefined ? 2 : d); return Math.round((Number(v) || 0) * p) / p; }
function admBlankLineCounts() { return { silver: 0, electroless: 0, other: 0 }; }
function admLineSum(m) { return (Number(m.silver) || 0) + (Number(m.electroless) || 0) + (Number(m.other) || 0); }
async function buildAdminTrends(env, params) {
  const sp = (params && typeof params.get === "function") ? params : null;
  const modeRaw = sp ? (sp.get("mode") || sp.get("range") || "") : (typeof params === "string" ? params : "");
  const anchorRaw = sp ? (sp.get("anchor") || "") : "";
  const today = kstDateStr();
  const rg = admCalRange(modeRaw || "week", anchorRaw, today);
  const { mode, anchor, from, to, prevFrom, prevTo } = rg;
  const dates = [];
  { let cur = from, guard = 0; while (cur <= to && guard++ < 800) { dates.push(cur); cur = admIsoAddDays(cur, 1); } }
  try { await ensureMesSchema(env); } catch (e) {}
  try { await ensureAttendanceSchema(env); } catch (e) {}

  /* ---- MES: 일별 입고(수주) · 완료 (라인별) — 2027-01-01.8: 공유 롤업(loadMesRollup) 재사용 (요청당 mes_sales_rows read 0) ---- */
  const roll = await loadMesRollup(env);
  const rollDays = (roll && roll.days) || [];
  const intake = new Map(), complete = new Map();
  {
    for (const g of rollDays) {
      const od = g[0], cd = g[1], lid = g[2], cnt = g[3];
      if (od && od >= from && od <= to) { const m = intake.get(od) || admBlankLineCounts(); m[lid] += cnt; intake.set(od, m); }
      if (cd && cd >= from && cd <= to) { const m = complete.get(cd) || admBlankLineCounts(); m[lid] += cnt; complete.set(cd, m); }
    }
  }
  const mesBaselineAt = async (cut) => {
    const o = admBlankLineCounts(), c = admBlankLineCounts();
    for (const g of rollDays) {
      if (g[0] && g[0] < cut) o[g[2]] += g[3];
      if (g[1] && g[1] < cut) c[g[2]] += g[3];
    }
    return { order: o, complete: c };
  };
  const baseFrom = await mesBaselineAt(from);
  const basePrevFrom = await mesBaselineAt(prevFrom);
  const basePrevEnd = await mesBaselineAt(admIsoAddDays(prevTo, 1));
  const wip = {
    silver: Math.max(0, baseFrom.order.silver - baseFrom.complete.silver),
    electroless: Math.max(0, baseFrom.order.electroless - baseFrom.complete.electroless),
    other: Math.max(0, baseFrom.order.other - baseFrom.complete.other),
  };
  const procTotals = { all: { intake: 0, complete: 0, wip: 0 }, silver: { intake: 0, complete: 0, wip: 0 }, electroless: { intake: 0, complete: 0, wip: 0 } };
  const procSeries = dates.map((d) => {
    const im = intake.get(d) || admBlankLineCounts(), cm = complete.get(d) || admBlankLineCounts();
    for (const k of ["silver", "electroless", "other"]) wip[k] = Math.max(0, wip[k] + im[k] - cm[k]);
    const allI = admLineSum(im), allC = admLineSum(cm), allW = admLineSum(wip);
    procTotals.all.intake += allI; procTotals.all.complete += allC; procTotals.all.wip = allW;
    procTotals.silver.intake += im.silver; procTotals.silver.complete += cm.silver; procTotals.silver.wip = wip.silver;
    procTotals.electroless.intake += im.electroless; procTotals.electroless.complete += cm.electroless; procTotals.electroless.wip = wip.electroless;
    const stages = {};
    for (const st of ADM_PROCESS_STAGES) stages[st] = null;   // MES operationProgressList/wipFlowList 연결 대기
    return {
      date: d,
      all: { intake: allI, complete: allC, wip: allW },
      silver: { intake: im.silver, complete: cm.silver, wip: wip.silver },
      electroless: { intake: im.electroless, complete: cm.electroless, wip: wip.electroless },
      stages,
    };
  });
  if (!dates.length) { procTotals.all.wip = admLineSum(wip); procTotals.silver.wip = wip.silver; procTotals.electroless.wip = wip.electroless; }
  const prevWip = {
    silver: Math.max(0, basePrevEnd.order.silver - basePrevEnd.complete.silver),
    electroless: Math.max(0, basePrevEnd.order.electroless - basePrevEnd.complete.electroless),
    other: Math.max(0, basePrevEnd.order.other - basePrevEnd.complete.other),
  };
  const prevDelta = (endKey, startKey) => ({ silver: endKey.order.silver - startKey.order.silver, electroless: endKey.order.electroless - startKey.order.electroless, other: endKey.order.other - startKey.order.other });
  const prevIntake = prevDelta(basePrevEnd, basePrevFrom);
  const prevComplete = { silver: basePrevEnd.complete.silver - basePrevFrom.complete.silver, electroless: basePrevEnd.complete.electroless - basePrevFrom.complete.electroless, other: basePrevEnd.complete.other - basePrevFrom.complete.other };
  const prevTotals = {
    all: { intake: admLineSum(prevIntake), complete: admLineSum(prevComplete), wip: admLineSum(prevWip) },
    silver: { intake: prevIntake.silver, complete: prevComplete.silver, wip: prevWip.silver },
    electroless: { intake: prevIntake.electroless, complete: prevComplete.electroless, wip: prevWip.electroless },
  };
  // 2027-01-01.5: 실적 최신일 — 일별 공정 현황 표 안내("실적 최신일: YYYY-MM-DD")용 (공유 롤업에서 최대 완료일)
  let mesLatest = "";
  for (const g of rollDays) { if (g[1] > mesLatest) mesLatest = g[1]; }
  const process = {
    stages: ADM_PROCESS_STAGES, stageAvailable: false, stageNote: "MES 공정 진행 연동 대기",
    mesLatest: mesLatest,
    series: procSeries, totals: procTotals, prev: prevTotals,
  };

  /* ---- ② 수주금액 (은도금 · 무전해 · 4팀 전체) ---- */
  const oaMap = new Map();
  {
    for (const g of rollDays) {
      const d = g[0]; if (!d || d < from || d > to) continue;
      const m = oaMap.get(d) || { silver: 0, electroless: 0, other: 0 };
      m[g[2]] += g[4]; oaMap.set(d, m);
    }
  }
  const oaSeries = dates.map((d) => {
    const m = oaMap.get(d) || { silver: 0, electroless: 0, other: 0 };
    return { date: d, silver: Math.round(m.silver), electroless: Math.round(m.electroless), total: Math.round(m.silver + m.electroless + m.other) };
  });
  const orderAmount = {
    series: oaSeries,
    stat: {
      silver: admTrendStat(oaSeries.map((x) => x.silver)),
      electroless: admTrendStat(oaSeries.map((x) => x.electroless)),
      total: admTrendStat(oaSeries.map((x) => x.total)),
    },
  };

  /* ---- ③ 리드 타임 (L/T, 일) — 완료일 - 수주일 (음수·무효 날짜 제외) ---- */
  const ltMap = new Map();
  {
    for (const g of rollDays) {
      const d = g[1]; if (!d || d < from || d > to) continue;
      const m = ltMap.get(d) || { silver: { sd: 0, c: 0 }, electroless: { sd: 0, c: 0 }, other: { sd: 0, c: 0 } };
      m[g[2]].sd += g[6]; m[g[2]].c += g[7]; ltMap.set(d, m);
    }
  }
  const ltAcc = { silver: { sd: 0, c: 0 }, electroless: { sd: 0, c: 0 }, total: { sd: 0, c: 0 } };
  const ltSeries = dates.map((d) => {
    const m = ltMap.get(d) || { silver: { sd: 0, c: 0 }, electroless: { sd: 0, c: 0 }, other: { sd: 0, c: 0 } };
    const allSd = m.silver.sd + m.electroless.sd + m.other.sd, allC = m.silver.c + m.electroless.c + m.other.c;
    ltAcc.silver.sd += m.silver.sd; ltAcc.silver.c += m.silver.c;
    ltAcc.electroless.sd += m.electroless.sd; ltAcc.electroless.c += m.electroless.c;
    ltAcc.total.sd += allSd; ltAcc.total.c += allC;
    return {
      date: d,
      silver: m.silver.c > 0 ? admTrendRound(m.silver.sd / m.silver.c, 2) : null,
      electroless: m.electroless.c > 0 ? admTrendRound(m.electroless.sd / m.electroless.c, 2) : null,
      total: allC > 0 ? admTrendRound(allSd / allC, 2) : null,
    };
  });
  const leadTime = {
    series: ltSeries,
    avg: {
      silver: ltAcc.silver.c > 0 ? admTrendRound(ltAcc.silver.sd / ltAcc.silver.c, 2) : null,
      electroless: ltAcc.electroless.c > 0 ? admTrendRound(ltAcc.electroless.sd / ltAcc.electroless.c, 2) : null,
      total: ltAcc.total.c > 0 ? admTrendRound(ltAcc.total.sd / ltAcc.total.c, 2) : null,
    },
    counts: { silver: ltAcc.silver.c, electroless: ltAcc.electroless.c, total: ltAcc.total.c },
  };

  /* ---- ④ 로딩바 수 (은도금 · 무전해만 — 합계 계열 없음) ---- */
  let ag = { days: [] }, el = { records: [] };
  try { ag = await getAg(env); } catch (e) {}
  try { el = await getEl(env); } catch (e) {}
  const lbSeries = dates.map((d) => {
    const st = loadingBarDayStatus(ag, el, d);
    return {
      date: d,
      silver: Math.max(0, Math.round(Number(st.silver && st.silver.total) || 0)),
      electroless: Math.max(0, Math.round(Number(st.electroless && st.electroless.total) || 0)),
    };
  });
  const loading = {
    series: lbSeries,
    stat: { silver: admTrendStat(lbSeries.map((x) => x.silver)), electroless: admTrendStat(lbSeries.map((x) => x.electroless)) },
  };

  /* ---- 근퇴 · 인력 시간 (일별 · 이름별) ---- */
  /* 2027-01-01.7: gw_work_hours(그룹웨어) 우선 → team_attendance 폴백 · 같은 (날짜, 이름) 중복 계상 금지 */
  const dayWork = new Map();
  const memberMap = new Map();
  try {
    const merged = await loadMergedWorkRows(env, from, to);
    for (const r of merged) {
      const d = String(r.work_date || ""); if (!d) continue;
      const mins = Number(r.mins) || 0;
      if (!mins) continue;
      const lineTxt = r.line_id === "silver" ? "은도금" : (r.line_id === "electroless" ? "무전해" : "");
      const w = dayWork.get(d) || { silverMin: 0, electrolessMin: 0, teamMin: 0, silverLabor: 0, electrolessLabor: 0 };
      w.teamMin += mins;
      if (r.line_id === "silver") w.silverMin += mins; else if (r.line_id === "electroless") w.electrolessMin += mins;
      dayWork.set(d, w);
      if (r.name && mins > 0) {
        let mm = memberMap.get(r.name);
        if (!mm) { mm = { name: r.name, line: lineTxt, totalMin: 0, byDate: new Map() }; memberMap.set(r.name, mm); }
        if (!mm.line && lineTxt) mm.line = lineTxt;
        mm.totalMin += mins; mm.byDate.set(d, (mm.byDate.get(d) || 0) + mins);
      }
    }
  } catch (e) {}
  try {
    const rl = await env.DB.prepare("SELECT work_date, line_id, hours FROM mes_labor_hours WHERE work_date >= ? AND work_date <= ? ORDER BY work_date ASC, line_id ASC").bind(from, to).all();
    for (const x of ((rl && rl.results) || [])) {
      const d = String(x.work_date || ""); if (!d) continue;
      const w = dayWork.get(d) || { silverMin: 0, electrolessMin: 0, teamMin: 0, silverLabor: 0, electrolessLabor: 0 };
      const h = Number(x.hours) || 0;
      if (x.line_id === "silver") w.silverLabor += h; else if (x.line_id === "electroless") w.electrolessLabor += h;
      dayWork.set(d, w);
    }
  } catch (e) {}
  const blankWork = () => ({ silverMin: 0, electrolessMin: 0, teamMin: 0, silverLabor: 0, electrolessLabor: 0 });
  /* ⑤ 근무시간 — 개인별 */
  const members = Array.from(memberMap.values()).sort((a, b) => (b.totalMin - a.totalMin) || String(a.name).localeCompare(String(b.name), "ko"));
  const indivMembers = members.map((m) => ({
    name: m.name, line: m.line || "",
    total: admTrendRound(m.totalMin / 60, 2),
    values: dates.map((d) => admTrendRound((m.byDate.get(d) || 0) / 60, 2)),
  }));
  /* ⑤ 근무시간 — 팀·라인별 (용역 시간 항상 포함) */
  const whTeamSeries = dates.map((d) => {
    const w = dayWork.get(d) || blankWork();
    const silverAtt = admTrendRound(w.silverMin / 60, 2), electrolessAtt = admTrendRound(w.electrolessMin / 60, 2), teamAtt = admTrendRound(w.teamMin / 60, 2);
    const silverLabor = admTrendRound(w.silverLabor, 2), electrolessLabor = admTrendRound(w.electrolessLabor, 2);
    return {
      date: d,
      silver: admTrendRound(silverAtt + silverLabor, 2),
      electroless: admTrendRound(electrolessAtt + electrolessLabor, 2),
      total: admTrendRound(teamAtt + silverLabor + electrolessLabor, 2),
      silverAtt, electrolessAtt, teamAtt, silverLabor, electrolessLabor,
    };
  });
  const workHours = {
    individual: { members: indivMembers },
    team: {
      series: whTeamSeries,
      stat: {
        silver: admTrendStat(whTeamSeries.map((x) => x.silver)),
        electroless: admTrendStat(whTeamSeries.map((x) => x.electroless)),
        total: admTrendStat(whTeamSeries.map((x) => x.total)),
      },
    },
  };

  /* ⑥ M/H (원/h) — 완료금액 ÷ 근무시간 (용역시간 포함/제외) · 0시간이면 null */
  const amtMap = new Map();
  {
    for (const g of rollDays) {
      const d = g[1]; if (!d || d < from || d > to) continue;
      const m = amtMap.get(d) || { silver: 0, electroless: 0, other: 0 };
      m[g[2]] += g[4]; amtMap.set(d, m);
    }
  }
  const mhRate = (amt, hrs) => (hrs > 0 ? Math.round(amt / hrs) : null);
  const mhAcc = { silver: { amt: 0, h: 0, hNo: 0 }, electroless: { amt: 0, h: 0, hNo: 0 }, total: { amt: 0, h: 0, hNo: 0 } };
  const mhSeries = dates.map((d) => {
    const w = dayWork.get(d) || blankWork();
    const m = amtMap.get(d) || { silver: 0, electroless: 0, other: 0 };
    const silverAtt = w.silverMin / 60, electrolessAtt = w.electrolessMin / 60, teamAtt = w.teamMin / 60;
    const h = { silver: silverAtt + w.silverLabor, electroless: electrolessAtt + w.electrolessLabor };
    h.total = teamAtt + w.silverLabor + w.electrolessLabor;
    const hNo = { silver: silverAtt, electroless: electrolessAtt, total: teamAtt };
    const amt = { silver: Number(m.silver) || 0, electroless: Number(m.electroless) || 0 };
    amt.total = amt.silver + amt.electroless;
    mhAcc.silver.amt += amt.silver; mhAcc.silver.h += h.silver; mhAcc.silver.hNo += hNo.silver;
    mhAcc.electroless.amt += amt.electroless; mhAcc.electroless.h += h.electroless; mhAcc.electroless.hNo += hNo.electroless;
    mhAcc.total.amt += amt.total; mhAcc.total.h += h.total; mhAcc.total.hNo += hNo.total;
    return {
      date: d,
      silver: mhRate(amt.silver, h.silver), electroless: mhRate(amt.electroless, h.electroless), total: mhRate(amt.total, h.total),
      silverNo: mhRate(amt.silver, hNo.silver), electrolessNo: mhRate(amt.electroless, hNo.electroless), totalNo: mhRate(amt.total, hNo.total),
      silverAmount: Math.round(amt.silver), electrolessAmount: Math.round(amt.electroless), totalAmount: Math.round(amt.total),
      silverHours: admTrendRound(h.silver, 2), electrolessHours: admTrendRound(h.electroless, 2), totalHours: admTrendRound(h.total, 2),
    };
  });
  const mhPeriod = {
    withLabor: { silver: mhRate(mhAcc.silver.amt, mhAcc.silver.h), electroless: mhRate(mhAcc.electroless.amt, mhAcc.electroless.h), total: mhRate(mhAcc.total.amt, mhAcc.total.h) },
    noLabor: { silver: mhRate(mhAcc.silver.amt, mhAcc.silver.hNo), electroless: mhRate(mhAcc.electroless.amt, mhAcc.electroless.hNo), total: mhRate(mhAcc.total.amt, mhAcc.total.hNo) },
    amount: { silver: Math.round(mhAcc.silver.amt), electroless: Math.round(mhAcc.electroless.amt), total: Math.round(mhAcc.total.amt) },
    hoursWith: { silver: admTrendRound(mhAcc.silver.h, 2), electroless: admTrendRound(mhAcc.electroless.h, 2), total: admTrendRound(mhAcc.total.h, 2) },
    hoursNo: { silver: admTrendRound(mhAcc.silver.hNo, 2), electroless: admTrendRound(mhAcc.electroless.hNo, 2), total: admTrendRound(mhAcc.total.hNo, 2) },
  };
  const mh = { series: mhSeries, period: mhPeriod };

  /* ⑦ 은판 사용량 (kg) — 측정 단위 막대 (기간 내 측정 기록) */
  let spRows = [];
  try { const r = await env.DB.prepare("SELECT * FROM silver_plate_logs ORDER BY log_date ASC, id ASC").all(); spRows = ((r && r.results) || []); } catch (e) {}
  const spw = silverPlateWithUsage(spRows);
  const spSeries = [];
  for (const l of (spw.logs || [])) {
    const d = String(l.log_date || ""); if (!d || d < from || d > to) continue;
    spSeries.push({
      date: d,
      usage_kg: (l.usage_kg === null || l.usage_kg === undefined) ? null : Number(l.usage_kg),
      weight_kg: Number(l.weight_kg) || 0,
      total_kg: (l.total_kg === null || l.total_kg === undefined) ? null : Number(l.total_kg),
      added_kg: (l.added_kg === null || l.added_kg === undefined) ? null : Number(l.added_kg),
      increased: !!l.usage_increased,
    });
  }
  spSeries.sort((a, b) => (a.date < b.date ? -1 : (a.date > b.date ? 1 : 0)));
  const silverPlate = {
    series: spSeries,
    stat: admTrendStat(spSeries.map((x) => x.usage_kg)),
    count: spSeries.length,
    measuredCount: spSeries.filter((x) => x.usage_kg !== null).length,
  };

  return {
    mode, anchor, from, to, prevFrom, prevTo, dayCount: dates.length, dates,
    process, orderAmount, leadTime, loading, workHours, mh, silverPlate,
  };
}

/* ============================================================
   2027-01-01.7: 🔗 CMTS V1.1.134 실시간 연동 — 그룹웨어 근무시간(gw_work_hours) · 동기화 인증 · 용액 가져오기 · 번들
   · gw_work_hours : WSS 「주차근무확인」 스냅샷(CMTS attendance_all.rows)만 적재 — team_attendance 는 절대 수정하지 않는다
   · sync_log      : 동기화 이력(언제 · 누가 · 몇 건)
   · 인증          : X-Sync-Key(SHA-256 hex = Worker Secret SYNC_KEY_HASH, 또는 토큰 원문의 SHA-256 이 SYNC_KEY_HASH) ∥ X-Admin-Pin-Hash(isAdminPin)
   · 근무 분 계산   : max(0, (out-in) − 겹침(12:00~13:00) − 겹침(17:00~17:30)) — CMTS worktime-core.js workMinutesBetween 과 동일
   · 근무시간 우선순위: gw_work_hours(work_minutes>0) → team_attendance 폴백 · 같은 (날짜, 이름) 중복 계상 금지
   ============================================================ */
const GW_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS gw_work_hours (work_date TEXT NOT NULL, staff_no TEXT NOT NULL, name TEXT NOT NULL, department TEXT NOT NULL DEFAULT '', team TEXT NOT NULL DEFAULT '', line_id TEXT NOT NULL DEFAULT '', clock_in TEXT NOT NULL DEFAULT '', clock_out TEXT NOT NULL DEFAULT '', admin_start TEXT NOT NULL DEFAULT '', admin_end TEXT NOT NULL DEFAULT '', work_minutes INTEGER NOT NULL DEFAULT 0, admin_minutes INTEGER NOT NULL DEFAULT 0, overtime_minutes INTEGER NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT 'cmts_gw', batch_id TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (work_date, staff_no))",
  "CREATE INDEX IF NOT EXISTS idx_gw_work_hours_name ON gw_work_hours(name, work_date)",
  "CREATE INDEX IF NOT EXISTS idx_gw_work_hours_line ON gw_work_hours(line_id, work_date)",
  "CREATE TABLE IF NOT EXISTS sync_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, kind TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, from_date TEXT NOT NULL DEFAULT '', to_date TEXT NOT NULL DEFAULT '', client TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '')",
  "CREATE INDEX IF NOT EXISTS idx_sync_log_at ON sync_log(at DESC)",
];
let gwSchemaReady = false;
let gwSchemaPromise = null;
async function ensureGwSchema(env) {
  if (!dbReady(env)) return false;
  if (gwSchemaReady) return true;
  if (!gwSchemaPromise) {
    gwSchemaPromise = (async () => {
      for (const sql of GW_D1_SCHEMA) await env.DB.prepare(sql).run();
      gwSchemaReady = true;
      return true;
    })().catch(() => { gwSchemaPromise = null; return false; });
  }
  return gwSchemaPromise;
}
/* 2027-01-01.7: 동기화 인증 — X-Sync-Key(64-hex) 가 SYNC_KEY_HASH 와 같거나, 원문 토큰의 SHA-256 이 SYNC_KEY_HASH 인 경우 · 관리자 PIN 해시도 허용 */
async function isSyncAuthorized(request, env, body) {
  if (await isAdminPin(request, env, body)) return true;
  const hdr = (request && request.headers && request.headers.get && request.headers.get("X-Sync-Key")) || (body && body.syncKey) || "";
  const k = String(hdr).trim().toLowerCase();
  if (!k || k.length > 200) return false;
  const envHash = String((env && env.SYNC_KEY_HASH) || "").trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(envHash)) return false;
  if (safeEqualStr(k, envHash)) return true;                 // 이미 해시된 값(64-hex)을 그대로 보낸 경우
  try { if (safeEqualStr(await sha256Hex(k), envHash)) return true; } catch (e) {}   // 원문 토큰을 보낸 경우
  return false;
}
/* 그룹웨어 시각 → 분 (HH:MM · H:MM · HHMM) */
function gwToMin(hhmm) {
  const s = String(hhmm === null || hhmm === undefined ? "" : hhmm).trim();
  if (!s) return null;
  let h = NaN, mi = NaN;
  let m = /^(\d{1,2}):(\d{2})/.exec(s);
  if (m) { h = Number(m[1]); mi = Number(m[2]); }
  else {
    m = /^(\d{3,4})$/.exec(s);
    if (m) { const d = m[1]; h = Number(d.slice(0, d.length - 2)); mi = Number(d.slice(-2)); }
  }
  if (!Number.isFinite(h) || !Number.isFinite(mi) || h < 0 || h > 23 || mi < 0 || mi > 59) return null;
  return h * 60 + mi;
}
function gwNormTime(v) {
  const mm = gwToMin(v);
  if (mm === null) return "";
  return String(Math.floor(mm / 60)).padStart(2, "0") + ":" + String(mm % 60).padStart(2, "0");
}
function gwOverlapMin(a1, a2, b1, b2) { return Math.max(0, Math.min(a2, b2) - Math.max(a1, b1)); }
/* CMTS worktime-core.js workMinutesBetween 과 동일한 식 — 점심 12:00~13:00 · 17:00~17:30 겹침 차감 */
function gwWorkMinutesBetween(startMin, endMin) {
  if (startMin === null || endMin === null || endMin <= startMin) return 0;
  let m = endMin - startMin;
  m -= gwOverlapMin(startMin, endMin, 12 * 60, 13 * 60);
  m -= gwOverlapMin(startMin, endMin, 17 * 60, 17 * 60 + 30);
  return Math.max(0, m);
}
/* 라인 값 정규화 — 'silver' | 'electroless' | ''(그 외·라인장·미매핑 → 팀 합계만, 억지 배분 금지) */
function gwLineIdOf(raw) {
  const s = String(raw === null || raw === undefined ? "" : raw).trim();
  if (!s) return "";
  const low = s.toLowerCase();
  if (low === "silver" || low === "ag" || s === "은도금" || s === "은") return "silver";
  if (low === "electroless" || low === "electroless_nickel" || low === "electroless-nickel" || s === "무전해" || s === "무전해니켈") return "electroless";
  return "";
}
/* 이름 → line_id : KV defect_authors(라인장=팀 합계만) 우선, 요청 roster 가 있으면 그 값으로 덮어쓴다 */
async function gwRosterLineMap(env, roster) {
  const map = new Map();
  try {
    const au = await readDefectAuthors(env);
    for (const a of ((au && au.authors) || [])) {
      const nm = cleanStr(a && a.name, 30); if (!nm) continue;
      const lineTxt = String((a && a.line) || "").trim();
      if (!lineTxt) continue;
      map.set(nm, gwLineIdOf(lineTxt));   // '라인장' → '' (팀 합계만)
    }
  } catch (e) {}
  if (Array.isArray(roster)) {
    for (const r of roster) {
      if (!r || typeof r !== "object") continue;
      const nm = cleanStr(r.name, 30); if (!nm) continue;
      if (r.line_id === undefined && r.line === undefined) continue;
      map.set(nm, gwLineIdOf(r.line_id !== undefined ? r.line_id : r.line));
    }
  }
  return map;
}
async function gwInsertSyncLog(env, kind, count, from, to, client, note) {
  try {
    await env.DB.prepare("INSERT INTO sync_log (at, kind, count, from_date, to_date, client, note) VALUES (?,?,?,?,?,?,?)")
      .bind(Date.now(), String(kind || ""), Number(count) || 0, String(from || ""), String(to || ""), String(client || ""), String(note || "").slice(0, 200)).run();
  } catch (e) {}
}
function gwMonthListOf(rows) {
  const set = new Set();
  for (const r of rows) { const m = String(r.work_date || "").slice(0, 7); if (/^\d{4}-\d{2}$/.test(m)) set.add(m); }
  return Array.from(set).sort();
}
const GW_UPSERT_SQL = "INSERT INTO gw_work_hours (work_date, staff_no, name, department, team, line_id, clock_in, clock_out, admin_start, admin_end, work_minutes, admin_minutes, overtime_minutes, source, batch_id, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(work_date, staff_no) DO UPDATE SET name = excluded.name, department = excluded.department, team = excluded.team, line_id = CASE WHEN excluded.line_id <> '' THEN excluded.line_id ELSE gw_work_hours.line_id END, clock_in = excluded.clock_in, clock_out = excluded.clock_out, admin_start = excluded.admin_start, admin_end = excluded.admin_end, work_minutes = excluded.work_minutes, admin_minutes = excluded.admin_minutes, overtime_minutes = excluded.overtime_minutes, source = excluded.source, batch_id = excluded.batch_id, updated_at = excluded.updated_at";

/* ---------- POST /api/admin/gw-attendance/import — CMTS attendance_all.rows(310행/월) → gw_work_hours ---------- */
async function handleGwAttendanceImport(request, env, body) {
  if (!(await ensureGwSchema(env))) return jsonResp({ ok: false, message: "근무시간 저장소를 사용할 수 없어요" }, 503);
  try { await ensureMesSchema(env); } catch (e) {}
  const b = body || {};
  const rowsIn = Array.isArray(b.rows) ? b.rows : ((b.payload && Array.isArray(b.payload.rows)) ? b.payload.rows : null);
  if (!Array.isArray(rowsIn)) return jsonResp({ ok: false, message: "rows 배열이 필요해요" }, 400);
  if (rowsIn.length > 1000) return jsonResp({ ok: false, message: "한 번에 최대 1,000행까지 올릴 수 있어요 (나눠서 보내 주세요)" }, 413);
  const batchId = cleanStr(b.batchId !== undefined ? b.batchId : b.batch_id, 60) || ("gw_" + Date.now().toString(36));
  const client = cleanStr(b.client, 40) || "cmts";
  const rosterMap = await gwRosterLineMap(env, b.roster);
  const now = Date.now();
  const norm = []; let skipped = 0;
  for (const raw of rowsIn) {
    if (!raw || typeof raw !== "object") { skipped++; continue; }
    const date = mesNormDate(raw.date !== undefined ? raw.date : raw.work_date);
    const name = cleanStr(raw.name, 30);
    if (!validDateStr(date) || !name) { skipped++; continue; }
    const staffNo = cleanStr(raw.staffNo !== undefined ? raw.staffNo : (raw.staff_no !== undefined ? raw.staff_no : raw.empNo), 30) || name;
    const clockIn = gwNormTime(raw.clockIn !== undefined ? raw.clockIn : raw.clock_in);
    const clockOut = gwNormTime(raw.clockOut !== undefined ? raw.clockOut : raw.clock_out);
    const adminStart = gwNormTime(raw.adminStart !== undefined ? raw.adminStart : raw.admin_start);
    const adminEnd = gwNormTime(raw.adminEnd !== undefined ? raw.adminEnd : raw.admin_end);
    const workMin = gwWorkMinutesBetween(gwToMin(clockIn), gwToMin(clockOut));
    const adminMin = gwWorkMinutesBetween(gwToMin(adminStart), gwToMin(adminEnd));
    const overtimeMin = Math.max(0, workMin - 480);
    const lineId = rosterMap.has(name) ? rosterMap.get(name) : "";
    norm.push({
      work_date: date, staff_no: staffNo, name,
      department: cleanStr(raw.department, 40), team: cleanStr(raw.team, 40),
      line_id: lineId, clock_in: clockIn, clock_out: clockOut, admin_start: adminStart, admin_end: adminEnd,
      work_minutes: workMin, admin_minutes: adminMin, overtime_minutes: overtimeMin,
      source: "cmts_gw", batch_id: batchId, updated_at: now,
    });
  }
  if (!norm.length) return jsonResp({ ok: false, message: "가져올 수 있는 행이 없어요" }, 400);
  const months = gwMonthListOf(norm);
  // pruneMonth:true — 이번 배치에 없는 같은 달 행만 삭제(기본 false = 아무것도 지우지 않음)
  const prune = b.pruneMonth === true || b.pruneMonth === "true" || b.pruneMonth === 1 || b.pruneMonth === "1";
  if (prune) {
    for (const ym of months) {
      try {
        const cur = await env.DB.prepare("SELECT work_date, staff_no FROM gw_work_hours WHERE substr(work_date,1,7) = ?").bind(ym).all();
        const keep = new Set(norm.filter((r) => r.work_date.slice(0, 7) === ym).map((r) => r.work_date + "|" + r.staff_no));
        const del = ((cur && cur.results) || []).filter((r) => !keep.has(String(r.work_date) + "|" + String(r.staff_no)));
        for (let i = 0; i < del.length; i += 100) {
          const stmts = del.slice(i, i + 100).map((r) => env.DB.prepare("DELETE FROM gw_work_hours WHERE work_date = ? AND staff_no = ?").bind(r.work_date, r.staff_no));
          if (typeof env.DB.batch === "function") await env.DB.batch(stmts); else for (const st of stmts) await st.run();
        }
      } catch (e) {}
    }
  }
  let upserted = 0;
  const CHUNK = 100;
  for (let i = 0; i < norm.length; i += CHUNK) {
    const part = norm.slice(i, i + CHUNK);
    const stmts = part.map((r) => env.DB.prepare(GW_UPSERT_SQL).bind(r.work_date, r.staff_no, r.name, r.department, r.team, r.line_id, r.clock_in, r.clock_out, r.admin_start, r.admin_end, r.work_minutes, r.admin_minutes, r.overtime_minutes, r.source, r.batch_id, r.updated_at));
    if (typeof env.DB.batch === "function") await env.DB.batch(stmts);
    else for (const st of stmts) await st.run();
    upserted += part.length;
  }
  let from = validDateStr(b.from) ? String(b.from) : "";
  let to = validDateStr(b.to) ? String(b.to) : "";
  for (const r of norm) { if (!from || r.work_date < from) from = r.work_date; if (!to || r.work_date > to) to = r.work_date; }
  let rowCount = 0;
  try { const c = await env.DB.prepare("SELECT COUNT(*) AS c FROM gw_work_hours").first(); rowCount = Number(c && c.c) || 0; } catch (e) {}
  try {
    await mesMetaSet(env, "gw_last_import_at", String(now));
    await mesMetaSet(env, "gw_last_count", String(upserted));
    await mesMetaSet(env, "gw_from", from);
    await mesMetaSet(env, "gw_to", to);
    await mesMetaSet(env, "gw_batch", batchId);
  } catch (e) {}
  await gwInsertSyncLog(env, "gw_attendance", upserted, from, to, client, batchId);
  try { await bumpSyncRev(env, ["work"]); } catch (e) {}
  try { await touchPcSync(env, ["gw"]); } catch (e) {}
  return jsonResp({ ok: true, upserted, skipped, rowCount, from, to, months, batchId });
}

/* ---------- GET /api/admin/gw-attendance/summary?year=&month= — 월/일/인원/라인 합계(감사·검증용) ---------- */
async function buildGwSummary(env, yearRaw, monthRaw) {
  const today = kstDateStr();
  let year = Math.round(Number(yearRaw));
  if (!Number.isFinite(year) || year < 2000 || year > 2100) year = Number(String(today).slice(0, 4)) || 2026;
  const monthN = Math.round(Number(monthRaw));
  const byMonth = Number.isFinite(monthN) && monthN >= 1 && monthN <= 12;
  const from = byMonth ? (year + "-" + String(monthN).padStart(2, "0") + "-01") : (year + "-01-01");
  const to = byMonth ? mesMonthEnd(year, monthN) : (year + "-12-31");
  let rows = [];
  try {
    const r = await env.DB.prepare("SELECT work_date, staff_no, name, line_id, clock_in, clock_out, admin_start, admin_end, work_minutes, admin_minutes, overtime_minutes FROM gw_work_hours WHERE work_date >= ? AND work_date <= ? ORDER BY work_date ASC, name ASC").bind(from, to).all();
    rows = (r && r.results) || [];
  } catch (e) { rows = []; }
  const hrs = (m) => Math.round((Number(m) / 60) * 100) / 100;
  const byLine = { silver: { workMinutes: 0, adminMinutes: 0 }, electroless: { workMinutes: 0, adminMinutes: 0 }, team: { workMinutes: 0, adminMinutes: 0 } };
  const byMember = new Map(), byDate = new Map();
  let workMinutes = 0, adminMinutes = 0, overtimeMinutes = 0, activeDays = 0;
  for (const r of rows) {
    const wm = Number(r.work_minutes) || 0, am = Number(r.admin_minutes) || 0, om = Number(r.overtime_minutes) || 0;
    workMinutes += wm; adminMinutes += am; overtimeMinutes += om;
    byLine.team.workMinutes += wm; byLine.team.adminMinutes += am;
    const lid = gwLineIdOf(r.line_id);
    if (lid === "silver") { byLine.silver.workMinutes += wm; byLine.silver.adminMinutes += am; }
    else if (lid === "electroless") { byLine.electroless.workMinutes += wm; byLine.electroless.adminMinutes += am; }
    const nm = String(r.name || "");
    const mm = byMember.get(nm) || { name: nm, staffNo: String(r.staff_no || ""), lineId: lid, days: 0, workMinutes: 0, adminMinutes: 0, overtimeMinutes: 0 };
    if (wm > 0) { mm.days++; activeDays++; }
    mm.workMinutes += wm; mm.adminMinutes += am; mm.overtimeMinutes += om;
    byMember.set(nm, mm);
    const d = String(r.work_date || "");
    const dd = byDate.get(d) || { date: d, workMinutes: 0, adminMinutes: 0 };
    dd.workMinutes += wm; dd.adminMinutes += am; byDate.set(d, dd);
  }
  for (const k of ["silver", "electroless", "team"]) {
    byLine[k].workHours = hrs(byLine[k].workMinutes);
    byLine[k].adminHours = hrs(byLine[k].adminMinutes);
  }
  const members = Array.from(byMember.values())
    .map((m) => Object.assign({}, m, { workHours: hrs(m.workMinutes), adminHours: hrs(m.adminMinutes) }))
    .sort((a, b) => (b.workMinutes - a.workMinutes) || String(a.name).localeCompare(String(b.name), "ko"));
  const days = Array.from(byDate.values()).map((d) => Object.assign({}, d, { workHours: hrs(d.workMinutes) }));
  return {
    ok: true, year, month: byMonth ? monthN : null, from, to, rowCount: rows.length,
    activeRowCount: activeDays, workMinutes, workHours: hrs(workMinutes),
    adminMinutes, adminHours: hrs(adminMinutes), overtimeMinutes, overtimeHours: hrs(overtimeMinutes),
    byLine, byMember: members, byDate: days,
  };
}

/* ---------- POST /api/admin/solution/import — CMTS 용액 판독본 → chem_tanks/items/analyses ---------- */
function solParseRange(txt) {
  const s = String(txt === null || txt === undefined ? "" : txt).trim();
  if (!s) return null;
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*(?:~|〜|∼|–|-|to)\s*(-?\d+(?:\.\d+)?)\s*$/.exec(s);
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[2]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return { min: Math.min(a, b), max: Math.max(a, b) };
}
function solNormDate(v, refYear) {
  const s = String(v === null || v === undefined ? "" : v).trim();
  if (!s) return "";
  let y = "", mo = "", d = "";
  let m = /^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})$/.exec(s);
  if (m) { y = m[1]; mo = m[2]; d = m[3]; }
  else if ((m = /^(\d{1,2})[.\-\/](\d{1,2})$/.exec(s)) && refYear) { y = String(refYear); mo = m[1]; d = m[2]; }
  else if ((m = /^(\d{4})(\d{2})(\d{2})$/.exec(s))) { y = m[1]; mo = m[2]; d = m[3]; }
  else return "";
  const out = y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  return validDateStr(out) ? out : "";
}
/* 4팀(은도금 CTE-AG1 · 무전해니켈 CTE-NN1)가 아닌 탱크 번호는 '' — 아노다이징(CTE-CR1·EN1·AA*) 등은 절대 들어오지 않는다 */
function solLineFromTankNo(tankNoRaw) {
  const s = String(tankNoRaw === null || tankNoRaw === undefined ? "" : tankNoRaw).trim().toLowerCase();
  if (/^cte-ag/i.test(s)) return "silver";
  if (/^cte-(nn|el)/i.test(s)) return "electroless";
  return "";
}
async function handleSolutionImport(request, env, body) {
  if (!(await ensureChemSchema(env))) return jsonResp({ ok: false, message: "용액 저장소를 사용할 수 없어요" }, 503);
  const b = body || {};
  const label = cleanStr(b.datasetLabel !== undefined ? b.datasetLabel : (b.dataset_label !== undefined ? b.dataset_label : b.label), 60);
  const itemsIn = Array.isArray(b.items) ? b.items : [];
  if (!itemsIn.length) return jsonResp({ ok: false, message: "items 배열이 필요해요" }, 400);
  if (itemsIn.length > 2000) return jsonResp({ ok: false, message: "한 번에 최대 2,000항목까지 올릴 수 있어요" }, 413);
  const capMs = Date.parse(String(b.capturedAt || ""));
  const refYear = Number.isFinite(capMs) ? Number(kstDateStr(capMs).slice(0, 4)) : Number(kstDateStr().slice(0, 4));
  const now = nowIso();
  const out = { tanks: 0, items: 0, analyses: 0, skippedItems: 0, skippedPoints: 0 };
  const labelLow = label.toLowerCase();
  // 아노다이징(전사·타팀) 데이터셋은 통째로 무시 — 4팀 저장소에 절대 넣지 않는다
  if (labelLow.includes("아노다이징") || labelLow.includes("anodiz")) {
    return jsonResp({ ok: true, datasetLabel: label, ignored: true, message: "아노다이징(비4팀) 데이터셋은 무시했어요", tanks: 0, items: 0, analyses: 0, skippedItems: itemsIn.length, skippedPoints: 0 });
  }
  const tankSeen = new Set();
  const itemCache = new Map();
  for (const raw of itemsIn) {
    if (!raw || typeof raw !== "object") { out.skippedItems++; continue; }
    const tankNoRaw = cleanStr(raw.tankNo !== undefined ? raw.tankNo : (raw.tank_no !== undefined ? raw.tank_no : raw.tank), 60);
    let lineId = solLineFromTankNo(tankNoRaw);
    if (!lineId) { out.skippedItems++; continue; }   // 4팀 라인(CTE-AG · CTE-NN) 외 = 무시
    const lt = gwLineIdOf(raw.lineType !== undefined ? raw.lineType : (raw.line_type !== undefined ? raw.line_type : raw.line));
    if (lt) lineId = lt;
    const tankNo = normChemTankNo(tankNoRaw);
    if (!tankNo) { out.skippedItems++; continue; }
    const tankName = cleanStr(raw.tankName !== undefined ? raw.tankName : raw.tank_name, 60);
    const itemName = cleanStr(raw.item !== undefined ? raw.item : (raw.item_name !== undefined ? raw.item_name : raw.itemName), 60);
    const unit = chemCanonAnyUnit(raw.unit);
    if (!itemName || unit === null) { out.skippedItems++; continue; }
    const tankKey = chemTankKey(tankNo);
    if (!tankSeen.has(tankKey)) {
      tankSeen.add(tankKey);
      await env.DB.prepare("INSERT INTO chem_tanks (tank_key, line_id, tank_no, tank_name, updated_at) VALUES (?,?,?,?,?) ON CONFLICT(tank_key) DO UPDATE SET line_id = excluded.line_id, tank_name = CASE WHEN excluded.tank_name <> '' THEN excluded.tank_name ELSE chem_tanks.tank_name END, updated_at = excluded.updated_at")
        .bind(tankKey, lineId, tankNo, tankName || tankNo, now).run();
      out.tanks++;
    }
    const itemKey = chemItemKey(tankNo, itemName, unit);
    let itRow = itemCache.get(itemKey);
    if (itRow === undefined) { itRow = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(itemKey).first(); itemCache.set(itemKey, itRow || null); }
    const specParsed = solParseRange(raw.specText !== undefined ? raw.specText : raw.spec_text);
    let spec_min = specParsed ? specParsed.min : null, spec_max = specParsed ? specParsed.max : null;
    if (!specParsed && raw.spec && typeof raw.spec === "object") { spec_min = chemNumOrNull(raw.spec.min); spec_max = chemNumOrNull(raw.spec.max); }
    const ctrlParsed = solParseRange(raw.controlText !== undefined ? raw.controlText : raw.control_text);
    let ctrl_min = ctrlParsed ? ctrlParsed.min : null, ctrl_max = ctrlParsed ? ctrlParsed.max : null;
    if (!ctrlParsed && raw.control && typeof raw.control === "object") { ctrl_min = chemNumOrNull(raw.control.min); ctrl_max = chemNumOrNull(raw.control.max); }
    if (!itRow) {
      await env.DB.prepare("INSERT INTO chem_items (item_key, tank_key, line_id, item_name, unit, spec_min, spec_max, control_min, control_max, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(item_key) DO NOTHING")
        .bind(itemKey, tankKey, lineId, itemName, unit, spec_min, spec_max, ctrl_min, ctrl_max, now).run();
      itRow = await env.DB.prepare("SELECT * FROM chem_items WHERE item_key = ?").bind(itemKey).first();
      itemCache.set(itemKey, itRow || null);
    } else {
      // 기존 항목 — 규격·관리값은 비어 있을 때만 채운다(관리자가 고친 값 유지)
      await env.DB.prepare("UPDATE chem_items SET spec_min = COALESCE(spec_min, ?), spec_max = COALESCE(spec_max, ?), control_min = COALESCE(control_min, ?), control_max = COALESCE(control_max, ?), updated_at = ? WHERE item_key = ?")
        .bind(spec_min, spec_max, ctrl_min, ctrl_max, now, itemKey).run();
    }
    out.items++;
    const canonName = itRow ? String(itRow.item_name || itemName) : itemName;
    const canonUnit = itRow ? String(itRow.unit || unit) : unit;
    const canonLine = itRow ? String(itRow.line_id || lineId) : lineId;
    const meas = Array.isArray(raw.measurements) ? raw.measurements : [];
    for (const mp of meas) {
      if (!mp || typeof mp !== "object") { out.skippedPoints++; continue; }
      const dateStr = solNormDate(mp.date !== undefined ? mp.date : mp.measured_at, refYear);
      const val = chemNumOrNull(mp.value !== undefined ? mp.value : mp.v);
      if (!dateStr || val === null) { out.skippedPoints++; continue; }
      await env.DB.prepare("INSERT INTO chem_analyses (line_id, tank_no, item_name, unit, measured_at, value, source, imported_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(line_id, tank_no, item_name, measured_at) DO UPDATE SET value = excluded.value, unit = excluded.unit, source = excluded.source, imported_at = excluded.imported_at")
        .bind(canonLine, tankNo, canonName, canonUnit, dateStr, val, "mes", now).run();
      out.analyses++;
    }
  }
  if (out.tanks + out.items + out.analyses > 0) {
    await bumpSyncRev(env, ["chem"]);
    await gwInsertSyncLog(env, "solution_import", out.analyses, "", "", cleanStr(b.client, 40) || "cmts", label + (b.capturedAt ? " " + String(b.capturedAt).slice(0, 24) : ""));
    try { await touchPcSync(env, ["chem"]); } catch (e) {}
  }
  return jsonResp(Object.assign({ ok: true, datasetLabel: label, capturedAt: cleanStr(b.capturedAt, 40) }, out));
}

/* ---------- GET /api/admin/sync/bundle?scope=all|gw|sales|chem|att&since= — CMTS·PC 수신용 번들 ---------- */
async function buildSyncBundle(env, url) {
  const sp = url && url.searchParams ? url.searchParams : null;
  const scopeRaw = String((sp && sp.get("scope")) || "all").toLowerCase();
  const scope = ["all", "gw", "sales", "chem", "att"].includes(scopeRaw) ? scopeRaw : "all";
  const sinceN = Number(sp ? (sp.get("since") || 0) : 0);
  const since = Number.isFinite(sinceN) && sinceN > 0 ? Math.round(sinceN) : 0;
  const sinceIso = since ? new Date(since).toISOString() : "";
  const now = Date.now();
  try { await ensureGwSchema(env); } catch (e) {}
  try { await ensureMesSchema(env); } catch (e) {}
  try { await ensureChemSchema(env); } catch (e) {}
  try { await ensureAttendanceSchema(env); } catch (e) {}
  const revInfo = await getSyncRev(env);
  const out = { ok: true, scope, serverNow: now, rev: (revInfo && revInfo.rev) || 0, revUpdatedAt: (revInfo && revInfo.updatedAt) || "" };

  if (scope === "all" || scope === "gw") {
    const gw = { from: "", to: "", rowCount: 0, total: {}, rows: [] };
    try {
      const where = since ? " WHERE updated_at >= ?" : "";
      const r = since
        ? await env.DB.prepare("SELECT work_date, staff_no, name, department, team, line_id, clock_in, clock_out, admin_start, admin_end, work_minutes, admin_minutes, overtime_minutes, source, batch_id, updated_at FROM gw_work_hours" + where + " ORDER BY work_date ASC, staff_no ASC LIMIT 6000").bind(since).all()
        : await env.DB.prepare("SELECT work_date, staff_no, name, department, team, line_id, clock_in, clock_out, admin_start, admin_end, work_minutes, admin_minutes, overtime_minutes, source, batch_id, updated_at FROM gw_work_hours ORDER BY work_date ASC, staff_no ASC LIMIT 6000").all();
      for (const x of ((r && r.results) || [])) {
        gw.rows.push({
          work_date: String(x.work_date || ""), staff_no: String(x.staff_no || ""), name: String(x.name || ""),
          department: String(x.department || ""), team: String(x.team || ""), line_id: String(x.line_id || ""),
          clock_in: String(x.clock_in || ""), clock_out: String(x.clock_out || ""), admin_start: String(x.admin_start || ""), admin_end: String(x.admin_end || ""),
          work_minutes: Number(x.work_minutes) || 0, admin_minutes: Number(x.admin_minutes) || 0, overtime_minutes: Number(x.overtime_minutes) || 0,
          source: String(x.source || ""), batch_id: String(x.batch_id || ""), updated_at: Number(x.updated_at) || 0,
        });
      }
      gw.rowCount = gw.rows.length;
      if (gw.rows.length) { gw.from = gw.rows[0].work_date; gw.to = gw.rows[gw.rows.length - 1].work_date; }
      const tot = await env.DB.prepare("SELECT COUNT(*) AS c, COALESCE(SUM(work_minutes),0) AS wm, COALESCE(SUM(admin_minutes),0) AS am, COALESCE(SUM(overtime_minutes),0) AS om, MIN(work_date) AS mn, MAX(work_date) AS mx, MAX(updated_at) AS mu FROM gw_work_hours").first();
      gw.total = { rowCount: Number(tot && tot.c) || 0, workMinutes: Number(tot && tot.wm) || 0, adminMinutes: Number(tot && tot.am) || 0, overtimeMinutes: Number(tot && tot.om) || 0, from: String((tot && tot.mn) || ""), to: String((tot && tot.mx) || ""), updatedAt: Number(tot && tot.mu) || 0 };
    } catch (e) {}
    out.gw = gw;
  }

  if (scope === "all" || scope === "sales") {
    const meta = await mesMetaAll(env);
    const mesOut = { meta, rowCount: 0, minOrderDate: "", maxOrderDate: "", maxCompletionDate: "", latestCompletion: "" };
    try {
      /* 2027-01-01.8: mes_sales_rows 풀스캔 대신 공유 롤업의 통계를 쓴다 (캐시 히트 시 read 0) */
      const roll = await loadMesRollup(env);
      const st = (roll && roll.stat) || { rowCount: 0, minOrderDate: "", maxOrderDate: "", maxCompletionDate: "" };
      mesOut.rowCount = Number(st.rowCount) || 0; mesOut.minOrderDate = String(st.minOrderDate || ""); mesOut.maxOrderDate = String(st.maxOrderDate || ""); mesOut.maxCompletionDate = String(st.maxCompletionDate || ""); mesOut.latestCompletion = String(st.maxCompletionDate || "");
      /* 2027-01-02.14: 연도별 건수·수주금액 + 전체 행 export 안내(행 자체는 GET /api/admin/sync/sales 페이지로 — 번들 비대 방지) */
      const ys = t4SalesYearsFromRoll(roll);
      mesOut.years = ys.years;
      mesOut.export = {
        endpoint: "/api/admin/sync/sales", method: "GET", auth: "X-Sync-Key",
        defaultLimit: T4_SALES_EXPORT_DEFAULT_LIMIT, maxLimit: T4_SALES_EXPORT_MAX_LIMIT,
        totalRows: mesOut.rowCount, years: ys.years.map((e) => e.year),
        parameters: { year: "YYYY(선택 · 생략/all=전체) — order_date 기준", limit: "1~2000 (기본 2000)", offset: "0 이상 (기본 0)" },
        rowFields: T4_SALES_EXPORT_ROW_FIELDS,
      };
    } catch (e) {}
    out.mes = mesOut;
  }

  if (scope === "all" || scope === "chem") {
    const chemOut = { tanks: [], items: [], analyses: [], events: [], rev: (revInfo && revInfo.rev) || 0 };
    try {
      const rt = await env.DB.prepare("SELECT * FROM chem_tanks ORDER BY CASE WHEN line_id = 'silver' THEN 0 ELSE 1 END ASC, tank_no ASC").all();
      chemOut.tanks = ((rt && rt.results) || []).map(normalizeChemTank).filter(Boolean);
    } catch (e) {}
    try {
      const ri = await env.DB.prepare("SELECT * FROM chem_items ORDER BY tank_key ASC, item_key ASC").all();
      chemOut.items = ((ri && ri.results) || []).map(normalizeChemItem).filter(Boolean);
    } catch (e) {}
    try {
      const ra = sinceIso
        ? await env.DB.prepare("SELECT line_id, tank_no, item_name, unit, measured_at, value, source FROM chem_analyses WHERE imported_at >= ? ORDER BY measured_at ASC, id ASC LIMIT 20000").bind(sinceIso).all()
        : await env.DB.prepare("SELECT line_id, tank_no, item_name, unit, measured_at, value, source FROM chem_analyses ORDER BY measured_at ASC, id ASC LIMIT 20000").all();
      chemOut.analyses = ((ra && ra.results) || []).map(normalizeChemAnalysis).filter(Boolean);
    } catch (e) {}
    try {
      const re = await env.DB.prepare("SELECT * FROM chem_events ORDER BY event_date ASC, created_at ASC, id ASC LIMIT 5000").all();
      chemOut.events = ((re && re.results) || []).map(normalizeChemEvent).filter(Boolean);
    } catch (e) {}
    out.chem = chemOut;
  }

  if (scope === "all" || scope === "att") {
    const to = kstDateStr(now); const from = chemAddDays(to, -60);
    const attOut = { from, to, count: 0, rows: [] };
    try {
      const r = await env.DB.prepare("SELECT * FROM team_attendance WHERE work_date >= ? AND work_date <= ? ORDER BY work_date ASC, id ASC").bind(from, to).all();
      attOut.rows = ((r && r.results) || []).map(normalizeAttendance).filter(Boolean);
      attOut.count = attOut.rows.length;
    } catch (e) {}
    out.att = attOut;
  }

  if (scope === "all" || scope === "sales") {
    /* 2027-01-02.14: mes_labor_hours 전체(2025~2026 · 행 수 극소)를 번들에 그대로 포함 — 기존 400일 제한 제거 · from/to/count 추가(하위 호환: rows 유지) */
    const laborOut = { from: "", to: "", count: 0, rows: [] };
    try {
      const r = await env.DB.prepare("SELECT work_date, line_id, hours, headcount, note, updated_at FROM mes_labor_hours ORDER BY work_date DESC, line_id ASC").all();
      laborOut.rows = ((r && r.results) || []).map((x) => ({ workDate: String(x.work_date || ""), lineId: String(x.line_id || ""), hours: Number(x.hours) || 0, headcount: (x.headcount === null || x.headcount === undefined) ? null : Number(x.headcount), note: String(x.note || ""), updatedAt: Number(x.updated_at) || 0 }));
      laborOut.count = laborOut.rows.length;
      for (const x of laborOut.rows) {
        if (!x.workDate) continue;
        if (!laborOut.to || x.workDate > laborOut.to) laborOut.to = x.workDate;
        if (!laborOut.from || x.workDate < laborOut.from) laborOut.from = x.workDate;
      }
    } catch (e) {}
    out.labor = laborOut;
  }
  return out;
}

/* ---------- 2027-01-02.14: GET /api/admin/sync/sales — CMTS·새 PC [수신]용 mes_sales_rows 전체(2025~2026) 페이지 export ----------
   · 인증: isSyncAuthorized(X-Sync-Key 또는 관리자 PIN 해시) — 무인증·틀린 키·라인장 PIN 401
   · 파라미터: year(선택 YYYY · order_date 기준 · 생략/all = 전체) · limit(기본 2000 · 최대 2000) · offset(기본 0)
   · 정렬: order_date ASC, row_key ASC (페이지 경계 고정 — 중복·누락 0)
   · 캐시: 도메인 리비전(rev_mes·rev_all) 기준 Isolate 메모리(5분) + KV `t4cache:v1:sales:<year|all>:<limit>:<offset>` 에 응답 문자열 그대로
           → 같은 리비전에서 재요청·전체 재수신은 mes_sales_rows D1 read 0 (첫 요청에서만 페이지당 1회 · 전체 1회 = 7페이지 ≈ 14,000행)
   · 행 필드는 /api/admin/mes/import 입력과 같은 이름(camelCase) + row_key·dup_seq — 그대로 다시 올리면 왕복 복원(중복 행 dup_seq 보존) */
const T4_SALES_EXPORT_DEFAULT_LIMIT = 2000;
const T4_SALES_EXPORT_MAX_LIMIT = 2000;
const T4_SALES_EXPORT_ROW_FIELDS = ["row_key", "dup_seq", "orderNo", "orderDate", "dueDate", "completionDate", "customer", "partNo", "partName", "material", "plating", "process", "lineId", "qty", "unit", "unitPrice", "amount", "surfaceArea", "surfaceAreaTotal", "source", "pulledAt"];
const T4_SALES_EXPORT_COLUMNS = "row_key, order_no, order_date, due_date, completion_date, customer, part_no, part_name, material, plating, process, line_id, qty, unit, unit_price, amount, surface_area, surface_area_total, source, pulled_at";
function t4SalesExportRow(r) {
  const rk = String((r && r.row_key) || "");
  const dm = /-(\d+)$/.exec(rk);
  return {
    row_key: rk, dup_seq: dm ? (Number(dm[1]) || 0) : 0,
    orderNo: String(r.order_no || ""), orderDate: String(r.order_date || ""), dueDate: String(r.due_date || ""), completionDate: String(r.completion_date || ""),
    customer: String(r.customer || ""), partNo: String(r.part_no || ""), partName: String(r.part_name || ""), material: String(r.material || ""),
    plating: String(r.plating || ""), process: String(r.process || ""), lineId: String(r.line_id || "other"),
    qty: Number(r.qty) || 0, unit: String(r.unit || ""), unitPrice: Number(r.unit_price) || 0, amount: Number(r.amount) || 0,
    surfaceArea: Number(r.surface_area) || 0, surfaceAreaTotal: Number(r.surface_area_total) || 0,
    source: String(r.source || ""), pulledAt: Number(r.pulled_at) || 0,
  };
}
/* 공유 롤업(캐시)에서 order_date 연도별 건수·수주금액 — mes_sales_rows 추가 read 0 */
function t4SalesYearsFromRoll(roll) {
  const map = {}; let totalRows = 0;
  for (const g of ((roll && roll.days) || [])) {
    const cnt = Number(g[3]) || 0; totalRows += cnt;
    const od = String(g[0] || ""); const y = od.slice(0, 4);
    if (!/^\d{4}$/.test(y)) continue;
    const e = map[y] || (map[y] = { year: y, rowCount: 0, orderAmount: 0, minOrderDate: "", maxOrderDate: "" });
    e.rowCount += cnt; e.orderAmount += Number(g[4]) || 0;
    if (!e.minOrderDate || od < e.minOrderDate) e.minOrderDate = od;
    if (!e.maxOrderDate || od > e.maxOrderDate) e.maxOrderDate = od;
  }
  const years = Object.keys(map).sort().map((y) => { const e = map[y]; e.orderAmount = Math.round(e.orderAmount); return e; });
  return { years, totalRows };
}
async function handleSyncSalesExport(request, env, url) {
  const sp = url && url.searchParams ? url.searchParams : null;
  const yearRaw = String((sp && sp.get("year")) || "").trim();
  let year = "";
  if (yearRaw && yearRaw.toLowerCase() !== "all") {
    if (!/^\d{4}$/.test(yearRaw) || Number(yearRaw) < 2000 || Number(yearRaw) > 2100) return jsonResp({ ok: false, message: "year는 YYYY 형식(예: 2025 · 2026)이어야 해요 (생략 · all = 전체)" }, 400);
    year = yearRaw;
  }
  const qLimit = sp ? sp.get("limit") : null;
  let limit = Math.trunc(Number(qLimit === null || qLimit === "" ? T4_SALES_EXPORT_DEFAULT_LIMIT : qLimit));
  if (!Number.isFinite(limit) || limit <= 0) limit = T4_SALES_EXPORT_DEFAULT_LIMIT;
  if (limit > T4_SALES_EXPORT_MAX_LIMIT) limit = T4_SALES_EXPORT_MAX_LIMIT;
  const qOffset = sp ? sp.get("offset") : null;
  let offset = Math.trunc(Number(qOffset === null || qOffset === "" ? 0 : qOffset));
  if (!Number.isFinite(offset) || offset < 0) offset = 0;

  const rv = await t4RevVals(env, ["mes"]);
  const sig = t4RevSigOf(rv.keys, rv.vals, true);
  const revMes = Number(rv.vals[T4_REV.mes]) || 0;
  const now = Date.now();
  const variant = (year || "all") + ":" + limit + ":" + offset;
  const memKey = "t4sales\u0001" + variant;
  const hdr = (cache) => Object.assign({}, T4_JSON_HEADERS, { "X-Team4-Cache": cache, "X-Team4-Server-Now": String(now) });
  const mh = t4MemGet(env, memKey, sig, now);
  if (mh && typeof mh.body === "string") return new Response(mh.body, { status: 200, headers: hdr("HIT") });
  const kv = t4KvOf(env);
  const kvKey = T4_CACHE_PREFIX + "sales:" + (year || "all") + ":" + limit + ":" + offset;
  if (kv) {
    try {
      const raw = await kv.get(kvKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.sig === sig && typeof d.body === "string") {
          t4MemSet(env, memKey, { sig, exp: now + T4_MEM_TTL_MS, body: d.body });
          return new Response(d.body, { status: 200, headers: hdr("KV") });
        }
      }
    } catch (e) {}
  }
  const roll = await loadMesRollup(env);
  const ys = t4SalesYearsFromRoll(roll);
  const total = year ? ((ys.years.find((e) => e.year === year) || {}).rowCount || 0) : ys.totalRows;
  let rows = [];
  try {
    if (year) {
      const r = await env.DB.prepare("SELECT " + T4_SALES_EXPORT_COLUMNS + " FROM mes_sales_rows WHERE order_date >= ? AND order_date <= ? ORDER BY order_date ASC, row_key ASC LIMIT ? OFFSET ?").bind(year + "-01-01", year + "-12-31", limit, offset).all();
      rows = ((r && r.results) || []).map(t4SalesExportRow);
    } else {
      const r = await env.DB.prepare("SELECT " + T4_SALES_EXPORT_COLUMNS + " FROM mes_sales_rows ORDER BY order_date ASC, row_key ASC LIMIT ? OFFSET ?").bind(limit, offset).all();
      rows = ((r && r.results) || []).map(t4SalesExportRow);
    }
  } catch (e) { rows = []; }
  const nextOffset = offset + rows.length;
  const hasMore = rows.length > 0 && nextOffset < total;
  const body = JSON.stringify({
    ok: true, year: year || null, limit, offset,
    count: rows.length, total, totalAll: ys.totalRows,
    hasMore, nextOffset: hasMore ? nextOffset : null,
    years: ys.years, revMes, serverNow: now, rows,
  });
  t4MemSet(env, memKey, { sig, exp: now + T4_MEM_TTL_MS, body });
  if (kv && body.length <= T4_KV_SINGLE_MAX_CHARS) {
    try { await kv.put(kvKey, JSON.stringify({ v: T4_CACHE_VERSION, sig, at: now, body })); } catch (e) {}
  }
  return new Response(body, { status: 200, headers: hdr("MISS") });
}

/* 2027-01-01.7: 근무시간 병합 — gw_work_hours(work_minutes>0) 우선 · 같은 (날짜|이름) 은 team_attendance 로 다시 세지 않는다 */
async function loadMergedWorkRows(env, from, to) {
  const out = []; const used = new Set();
  try { await ensureGwSchema(env); } catch (e) {}
  try {
    const rgw = await env.DB.prepare("SELECT work_date, name, line_id, work_minutes FROM gw_work_hours WHERE work_date >= ? AND work_date <= ?").bind(from, to).all();
    for (const r of ((rgw && rgw.results) || [])) {
      const d = String(r.work_date || ""); const nm = String(r.name || "").trim();
      const mins = Number(r.work_minutes) || 0;
      if (!d || !nm || mins <= 0) continue;
      used.add(d + "|" + nm);
      out.push({ work_date: d, name: nm, mins, line_id: gwLineIdOf(r.line_id), source: "gw" });
    }
  } catch (e) {}
  try {
    const ra = await env.DB.prepare("SELECT work_date, name, line, in_time, out_time, leave_type FROM team_attendance WHERE work_date >= ? AND work_date <= ?").bind(from, to).all();
    for (const r of ((ra && ra.results) || [])) {
      const d = String(r.work_date || ""); const nm = String(r.name || "").trim();
      if (!d || !nm) continue;
      if (used.has(d + "|" + nm)) continue;
      const mins = attWorkMinutes(r.in_time, r.out_time, r.leave_type);
      if (!mins) continue;
      out.push({ work_date: d, name: nm, mins, line_id: mesAttLineId(r.line), source: "att" });
    }
  } catch (e) {}
  return out;
}

/* ============================================================
   2027-01-01.2: 📈 관리자(admin) 전용 `실적`(MES) — MES 수주/완료 조회 · 품번/바코드 단가 · M/H 자동 산정
   · D1: mes_sales_rows · mes_sync_meta · mes_labor_hours (첫 요청에 멱등 생성)
   · 모든 /api/admin/mes/* 는 isAdminPin 필수 — 무PIN · 틀린 PIN · 라인장 PIN 모두 401
   · MES 자격증명은 Worker Secret(env.MES_LOGIN_ID / env.MES_PASSWORD / env.MES_OAUTH_BASIC) 또는 요청 본문 1회성만 사용.
     비밀번호·OTP·토큰은 D1·응답·로그에 남기지 않는다(액세스 토큰만 KV `mes:session:v1` TTL 캐시).
   · 수주금액 = order_date(수주일자) 기준 amount 합계 · 완료금액 = completion_date(작업완료) 기준 amount 합계
   · line_id: plating(없으면 process) 에 '무전해·NNI·니켈' → electroless, '은' → silver, 그 외 → other
   · 총근무시간 = 팀원(team_attendance work_minutes/60) + 인력(mes_labor_hours hours) · M/H = 완료금액 ÷ 총근무시간 (원/h 정수, 0시간이면 null)
   ============================================================ */
const MES_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS mes_sales_rows (row_key TEXT PRIMARY KEY, order_no TEXT NOT NULL DEFAULT '', order_date TEXT NOT NULL DEFAULT '', due_date TEXT NOT NULL DEFAULT '', completion_date TEXT NOT NULL DEFAULT '', customer TEXT NOT NULL DEFAULT '', part_no TEXT NOT NULL DEFAULT '', part_name TEXT NOT NULL DEFAULT '', material TEXT NOT NULL DEFAULT '', plating TEXT NOT NULL DEFAULT '', process TEXT NOT NULL DEFAULT '', line_id TEXT NOT NULL DEFAULT 'other', qty REAL NOT NULL DEFAULT 0, unit TEXT NOT NULL DEFAULT '', unit_price REAL NOT NULL DEFAULT 0, amount REAL NOT NULL DEFAULT 0, surface_area REAL NOT NULL DEFAULT 0, surface_area_total REAL NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT 'mes', pulled_at INTEGER NOT NULL DEFAULT 0)",
  "CREATE INDEX IF NOT EXISTS idx_mes_sales_order_date ON mes_sales_rows(order_date)",
  "CREATE INDEX IF NOT EXISTS idx_mes_sales_completion_date ON mes_sales_rows(completion_date)",
  "CREATE INDEX IF NOT EXISTS idx_mes_sales_line ON mes_sales_rows(line_id)",
  "CREATE INDEX IF NOT EXISTS idx_mes_sales_customer ON mes_sales_rows(customer)",
  "CREATE INDEX IF NOT EXISTS idx_mes_sales_part_no ON mes_sales_rows(part_no)",
  "CREATE INDEX IF NOT EXISTS idx_mes_sales_order_no ON mes_sales_rows(order_no)",
  "CREATE TABLE IF NOT EXISTS mes_sync_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS mes_labor_hours (work_date TEXT NOT NULL, line_id TEXT NOT NULL, hours REAL NOT NULL DEFAULT 0, headcount REAL, note TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL, PRIMARY KEY (work_date, line_id))",
];
let mesSchemaReady = false;
let mesSchemaPromise = null;
async function ensureMesSchema(env) {
  if (!dbReady(env)) return false;
  if (mesSchemaReady) return true;
  if (!mesSchemaPromise) {
    mesSchemaPromise = (async () => {
      for (const sql of MES_D1_SCHEMA) await env.DB.prepare(sql).run();
      mesSchemaReady = true;
      return true;
    })().catch(() => { mesSchemaPromise = null; return false; });
  }
  return mesSchemaPromise;
}

const MES_SALES_COLUMNS = "row_key, order_no, order_date, due_date, completion_date, customer, part_no, part_name, material, plating, process, line_id, qty, unit, unit_price, amount, surface_area, surface_area_total, source, pulled_at";
const MES_API_BASE = "https://api.cotec.co.kr";
const MES_OAUTH_BASE = MES_API_BASE + "/authentication/oauth";
const MES_SESSION_KV_KEY = "mes:session:v1";
const MES_LABOR_LINES = ["silver", "electroless"];
const MES_LINE_LABEL = { silver: "은도금", electroless: "무전해", other: "기타", total: "팀 전체" };

function mesRound(n, d) { const p = Math.pow(10, d === undefined ? 2 : d); return Math.round((Number(n) || 0) * p) / p; }
function mesToNum(v) {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}
function mesNormDate(v) {
  const s = String(v === null || v === undefined ? "" : v).trim();
  if (!s) return "";
  let m = /^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/.exec(s);
  if (m) return m[1] + "-" + String(m[2]).padStart(2, "0") + "-" + String(m[3]).padStart(2, "0");
  m = /^(\d{4})(\d{2})(\d{2})$/.exec(s);
  if (m) return m[1] + "-" + m[2] + "-" + m[3];
  return "";
}
/* 라인 매핑 규칙(화면에 그대로 표기): plating(비면 process) 값에 '무전해·NNI·니켈' → electroless, '은' → silver, 그 외 → other */
function mesLineFromPlating(plating, process) {
  const norm = (v) => String(v === null || v === undefined ? "" : v).toLowerCase().replace(/\s+/g, "");
  let p = norm(plating);
  if (!p) p = norm(process);
  if (!p) return "other";
  if (p.includes("무전해") || p.includes("nni") || p.includes("니켈") || p.includes("electroless") || p.includes("nickel")) return "electroless";
  if (p.includes("은") || p.includes("silver")) return "silver";
  return "other";
}
function mesHashStr(s) {
  let h1 = 0x811c9dc5, h2 = 0x9e3779b9 | 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c; h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = (h2 + Math.imul(c + i, 0x85ebca6b)) >>> 0; h2 ^= h2 >>> 13;
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}
/* 행 고유키 — 완료일은 빼서 나중에 완료일이 채워져도 같은 행을 갱신(UPSERT)한다.
   같은 값이 정확히 겹치는 행(MES 도 동일 수주라인을 여러 줄로 내려줄 수 있음)은 dup_seq 를 붙여 따로 보존한다(첫 줄은 접미사 없음). */
function mesRowKeyOf(r) {
  const base = "m" + mesHashStr([r.order_no, r.part_no, r.process, r.order_date, String(r.qty), String(r.unit_price), String(r.amount)].join("|"));
  const q = Number(r && r.dup_seq) || 0;
  return q > 0 ? (base + "-" + q) : base;
}
/* 한 번에 들어온 행들 안에서 완전히 같은 행이 몇 번째인지 dup_seq 로 붙인다 — 재적재해도 같은 키가 나와 멱등 */
function mesAssignDupSeq(rows) {
  const seen = new Map();
  for (const r of rows) {
    const base = mesRowKeyOf({ order_no: r.order_no, part_no: r.part_no, process: r.process, order_date: r.order_date, qty: r.qty, unit_price: r.unit_price, amount: r.amount, dup_seq: 0 });
    const c = seen.get(base) || 0;
    // 2027-01-01.7: 클라이언트가 전역 dup_seq 를 실어 보내면 그 값을 존중(청크 경계 중복 보존) — 없을 때만 0부터 자동 번호
    const given = (r.dup_seq !== undefined && r.dup_seq !== null && r.dup_seq !== "" && Number.isFinite(Number(r.dup_seq)) && Number(r.dup_seq) >= 0) ? Math.round(Number(r.dup_seq)) : null;
    const q = given === null ? c : given;
    seen.set(base, Math.max(c, q + 1));
    r.dup_seq = q;
    r.row_key = mesRowKeyOf({ order_no: r.order_no, part_no: r.part_no, process: r.process, order_date: r.order_date, qty: r.qty, unit_price: r.unit_price, amount: r.amount, dup_seq: q });
  }
  return rows;
}
/* MES API(row: salesResultReport/select/list) · CMTS sales_all(row) 공통 정규화 */
function mesNormSalesRow(raw, source, nowMs) {
  if (!raw || typeof raw !== "object") return null;
  const pickStr = (...keys) => {
    for (const k of keys) {
      const v = raw[k];
      if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
    }
    return "";
  };
  const pickNum = (...keys) => {
    for (const k of keys) {
      const v = raw[k];
      if (v !== undefined && v !== null && String(v).trim() !== "") {
        const n = mesToNum(v);
        if (n !== null) return n;
      }
    }
    return null;
  };
  const orderDate = mesNormDate(pickStr("orderDate", "orderedDateTime", "order_date", "received"));
  const completionDate = mesNormDate(pickStr("completionDate", "processCompletedDate", "completion_date", "completeDate", "workCompleteDate"));
  const partNo = pickStr("partNo", "itemNo", "item_no", "part_no").toUpperCase();
  const partName = pickStr("partName", "itemName", "item_name", "part_name");
  const customer = pickStr("customer", "orderClientName", "clientName", "customerName");
  const plating = pickStr("plating", "platingName", "plating_name");
  const process = pickStr("fullProcess", "combineOperation", "process", "operationName", "mainProcessTitle");
  const qty = pickNum("qty", "modifyItemQty", "itemQty", "orderQty", "quantity") || 0;
  const unitPrice = pickNum("unitPrice", "platingUnitPrice", "orderedUnitPrice", "unit_price") || 0;
  let amount = pickNum("amount", "platingPrice", "salesAmount", "orderAmount", "totalAmount");
  if (amount === null) amount = qty * unitPrice;
  const surfaceArea = pickNum("surfaceArea", "surface_area") || 0;
  const surfaceAreaTotal = pickNum("surfaceAreaTotal", "surfaceAreaSum", "surface_area_total") || 0;
  if (!partNo && !partName && !customer) return null;
  const row = {
    order_no: pickStr("orderNo", "salesOrderNo", "customOrderNo", "order_no"),
    order_date: orderDate,
    due_date: mesNormDate(pickStr("dueDate", "completeRequestDate", "deliveryDate", "due_date")),
    completion_date: completionDate,
    customer,
    part_no: partNo,
    part_name: partName,
    material: pickStr("material", "materialName", "rawMaterial"),
    plating,
    process,
    line_id: mesLineFromPlating(plating, process),
    qty,
    unit: pickStr("unit", "itemUnit") || "EA",
    unit_price: unitPrice,
    amount,
    surface_area: surfaceArea,
    surface_area_total: surfaceAreaTotal,
    source: String(source || "mes"),
    pulled_at: Number(nowMs) || Date.now(),
  };
  // 2027-01-01.7: CMTS 가 보낸 전역 dup_seq(중복 순번) 보존 — 없으면 0(기본 키)
  const dupIn = raw.dup_seq !== undefined ? raw.dup_seq : (raw.dupSeq !== undefined ? raw.dupSeq : null);
  if (dupIn !== null && dupIn !== "" && Number.isFinite(Number(dupIn)) && Number(dupIn) >= 0) row.dup_seq = Math.round(Number(dupIn));
  row.row_key = mesRowKeyOf(row);
  return row;
}
function mesRowOut(r) {
  if (!r) return null;
  return {
    key: r.row_key, orderNo: r.order_no || "", orderDate: r.order_date || "", dueDate: r.due_date || "", completionDate: r.completion_date || "",
    customer: r.customer || "", partNo: r.part_no || "", partName: r.part_name || "", material: r.material || "",
    plating: r.plating || "", process: r.process || "", lineId: r.line_id || "other",
    qty: Number(r.qty) || 0, unit: r.unit || "", unitPrice: Number(r.unit_price) || 0, amount: Number(r.amount) || 0,
    surfaceArea: Number(r.surface_area) || 0, surfaceAreaTotal: Number(r.surface_area_total) || 0, source: r.source || "",
  };
}
/* 트래블러 바코드 문자열 → 수주번호/품번 후보 추출 (완전 일치는 조회 SQL 에서 다시 판정) */
function mesExtractBarcodeKeys(raw) {
  const out = { raw: String(raw === null || raw === undefined ? "" : raw).trim(), orderNo: "", partNo: "", tokens: [] };
  if (!out.raw) return out;
  const cleaned = out.raw.replace(/[\u0000-\u001f]/g, "").replace(/^\*+|\*+$/g, "").trim();
  const parts = cleaned.split(/[\s|,;]+/).map((t) => t.replace(/^\*+|\*+$/g, "").trim()).filter(Boolean);
  const seen = new Set();
  for (const t0 of [cleaned].concat(parts)) {
    const t = t0.replace(/^[A-Za-z_]+[-]?\s*[:=]\s*/, "").trim();
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.tokens.push(t);
    const digits = t.replace(/[^0-9]/g, "");
    if (!out.orderNo && digits.length >= 10 && (digits.length === t.length || /^[A-Za-z]{0,4}[-_]?\d{10,20}$/.test(t))) out.orderNo = digits;
    if (!out.partNo && !/\s/.test(t) && t.length >= 4 && t.length <= 40 && /[A-Za-z]/.test(t) && /\d/.test(t)) out.partNo = t.toUpperCase();
  }
  return out;
}

async function mesMetaAll(env) {
  try {
    const res = await env.DB.prepare("SELECT key, value, updated_at FROM mes_sync_meta").all();
    const out = {};
    for (const r of ((res && res.results) || [])) out[r.key] = { value: String(r.value || ""), updated_at: Number(r.updated_at) || 0 };
    return out;
  } catch (e) { return {}; }
}
async function mesMetaSet(env, key, value) {
  try {
    await env.DB.prepare("INSERT INTO mes_sync_meta (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(key, String(value), Date.now()).run();
  } catch (e) {}
}
const MES_UPSERT_SQL = "INSERT INTO mes_sales_rows (" + MES_SALES_COLUMNS + ") VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(row_key) DO UPDATE SET order_no = excluded.order_no, order_date = excluded.order_date, due_date = excluded.due_date, completion_date = excluded.completion_date, customer = excluded.customer, part_no = excluded.part_no, part_name = excluded.part_name, material = excluded.material, plating = excluded.plating, process = excluded.process, line_id = excluded.line_id, qty = excluded.qty, unit = excluded.unit, unit_price = excluded.unit_price, amount = excluded.amount, surface_area = excluded.surface_area, surface_area_total = excluded.surface_area_total, source = excluded.source, pulled_at = excluded.pulled_at";
async function mesUpsertRows(env, rows) {
  let n = 0;
  const CHUNK = 100;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const part = rows.slice(i, i + CHUNK);
    const stmts = part.map((r) => env.DB.prepare(MES_UPSERT_SQL).bind(r.row_key, r.order_no, r.order_date, r.due_date, r.completion_date, r.customer, r.part_no, r.part_name, r.material, r.plating, r.process, r.line_id, r.qty, r.unit, r.unit_price, r.amount, r.surface_area, r.surface_area_total, r.source, r.pulled_at));
    if (typeof env.DB.batch === "function") await env.DB.batch(stmts);
    else for (const s of stmts) await s.run();
    n += part.length;
  }
  return n;
}

/* ---------- 기간 집계 (수주/완료 금액·건수·수량, 라인별) ---------- */
function mesEmptyLineAgg() { return { orderAmount: 0, orderCount: 0, orderQty: 0, completeAmount: 0, completeCount: 0, completeQty: 0 }; }
function mesEmptyLines() { return { silver: mesEmptyLineAgg(), electroless: mesEmptyLineAgg(), other: mesEmptyLineAgg(), total: mesEmptyLineAgg() }; }
function mesAddLineAgg(lines, lineId, side, amt, cnt, qty) {
  const keys = [lineId === "silver" ? "silver" : (lineId === "electroless" ? "electroless" : "other"), "total"];
  for (const k of keys) {
    const t = lines[k];
    if (side === "order") { t.orderAmount += amt; t.orderCount += cnt; t.orderQty += qty; }
    else { t.completeAmount += amt; t.completeCount += cnt; t.completeQty += qty; }
  }
}
function mesRoundLines(lines) {
  const out = {};
  for (const k of ["silver", "electroless", "other", "total"]) {
    const t = lines[k];
    out[k] = { orderAmount: Math.round(t.orderAmount), completeAmount: Math.round(t.completeAmount), orderCount: t.orderCount, completeCount: t.completeCount, orderQty: mesRound(t.orderQty, 2), completeQty: mesRound(t.completeQty, 2) };
  }
  return out;
}
function mesYearBounds(year) { return { from: year + "-01-01", to: year + "-12-31" }; }
function mesMonthEnd(year, m) {
  const last = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return year + "-" + String(m).padStart(2, "0") + "-" + String(last).padStart(2, "0");
}
/* M/H: 일별 완료금액 · 팀원 근퇴시간 · 인력시간 → 기간별 합산 */
function mesMhBlock(silverAmt, elecAmt, silverMin, elecMin, teamMin, silverLabor, elecLabor) {
  const sAtt = mesRound(silverMin / 60, 2), eAtt = mesRound(elecMin / 60, 2), tAtt = mesRound(teamMin / 60, 2);
  const sTot = mesRound(silverMin / 60 + silverLabor, 2), eTot = mesRound(elecMin / 60 + elecLabor, 2), tTot = mesRound(teamMin / 60 + silverLabor + elecLabor, 2);
  const mhOf = (amt, hrs) => (hrs > 0 ? Math.round(amt / hrs) : null);
  return {
    silver: { completeAmount: Math.round(silverAmt), attHours: sAtt, laborHours: mesRound(silverLabor, 2), totalHours: sTot, mh: mhOf(silverAmt, sTot) },
    electroless: { completeAmount: Math.round(elecAmt), attHours: eAtt, laborHours: mesRound(elecLabor, 2), totalHours: eTot, mh: mhOf(elecAmt, eTot) },
    team: { completeAmount: Math.round(silverAmt + elecAmt), attHours: tAtt, laborHours: mesRound(silverLabor + elecLabor, 2), totalHours: tTot, mh: mhOf(silverAmt + elecAmt, tTot) },
  };
}
/* 일별 맵으로 기간 합산 */
function mesMhRange(dayMap, from, to) {
  let sAmt = 0, eAmt = 0, sMin = 0, eMin = 0, tMin = 0, sLab = 0, eLab = 0, attDays = 0, laborDays = 0;
  for (const d of Object.keys(dayMap)) {
    if (d < from || d > to) continue;
    const x = dayMap[d];
    sAmt += x.silverAmount; eAmt += x.electrolessAmount;
    sMin += x.silverAttMin; eMin += x.electrolessAttMin; tMin += x.teamAttMin;
    sLab += x.silverLabor; eLab += x.electrolessLabor;
    if (x.teamAttMin > 0) attDays++;
    if (x.silverLabor + x.electrolessLabor > 0) laborDays++;
  }
  const out = mesMhBlock(sAmt, eAmt, sMin, eMin, tMin, sLab, eLab);
  out.attDays = attDays; out.laborDays = laborDays;
  return out;
}
/* 팀원 근퇴 줄 → 라인 판정: '은' 포함 → silver, '무전해' 포함 → electroless, 그 외(라인장 등) → 팀 전체에만 합산 */
function mesAttLineId(line) {
  const s = String(line === null || line === undefined ? "" : line).trim();
  if (!s) return "";
  if (s.includes("은")) return "silver";
  if (s.includes("무전해") || s.toLowerCase().includes("electroless")) return "electroless";
  return "";
}
function mesBlankDay() { return { silverAmount: 0, electrolessAmount: 0, silverAttMin: 0, electrolessAttMin: 0, teamAttMin: 0, silverLabor: 0, electrolessLabor: 0 }; }

/* ---------- 2027-01-01.8: 공유 MES 롤업 — mes_sales_rows 를 통째로 읽는 유일한 지점 ----------
   · SELECT ... GROUP BY order_date, completion_date, line_id 한 번 + 고객사 목록 한 번 = 데이터가 바뀔 때만 1회
   · 결과(일별 셀)를 KV `t4cache:v1:mesroll` + isolate 메모리에 캐시(리비전 rev_mes) → 실적·그래프·동기화 번들·고객사 목록이 같은 1건을 재사용
   · days 셀: [order_date, completion_date, line, count, amount, qty, ltSumDays, ltCount]  (line ∈ silver|electroless|other)
   · LT(일)는 완료일·수주일이 모두 있고 완료일 >= 수주일인 행만 합산 — 기존 SQL `julianday(completion_date) - julianday(order_date)` 와 같은 조건 */
async function loadMesRollup(env) {
  return t4CachedObj(env, "mesroll", ["mes"], true, async () => {
    try { await ensureMesSchema(env); } catch (e) {}
    const days = [];
    try {
      const r = await env.DB.prepare("SELECT order_date AS od, completion_date AS cd, line_id AS ln, COUNT(*) AS c, COALESCE(SUM(amount), 0) AS amt, COALESCE(SUM(qty), 0) AS qty, COALESCE(SUM(CASE WHEN completion_date <> '' AND order_date <> '' AND julianday(order_date) IS NOT NULL AND julianday(completion_date) IS NOT NULL AND julianday(completion_date) >= julianday(order_date) THEN julianday(completion_date) - julianday(order_date) ELSE 0 END), 0) AS ltsd, COALESCE(SUM(CASE WHEN completion_date <> '' AND order_date <> '' AND julianday(order_date) IS NOT NULL AND julianday(completion_date) IS NOT NULL AND julianday(completion_date) >= julianday(order_date) THEN 1 ELSE 0 END), 0) AS ltc FROM mes_sales_rows GROUP BY order_date, completion_date, line_id ORDER BY order_date, completion_date, line_id").all();
      for (const x of ((r && r.results) || [])) {
        const ln = x.ln === "silver" ? "silver" : (x.ln === "electroless" ? "electroless" : "other");
        days.push([String(x.od || ""), String(x.cd || ""), ln, Number(x.c) || 0, Number(x.amt) || 0, Number(x.qty) || 0, Number(x.ltsd) || 0, Number(x.ltc) || 0]);
      }
    } catch (e) {}
    let customers = [];
    try {
      const rcu = await env.DB.prepare("SELECT customer, COUNT(*) AS cnt, MAX(order_date) AS lastDate FROM mes_sales_rows WHERE customer <> '' GROUP BY customer ORDER BY cnt DESC LIMIT 300").all();
      customers = ((rcu && rcu.results) || []).map((r) => [String(r.customer || ""), Number(r.cnt) || 0, String(r.lastDate || "")]);
    } catch (e) {}
    let stat = { rowCount: 0, minOrderDate: "", maxOrderDate: "", maxCompletionDate: "" };
    if (days.length) {
      let cnt = 0, mn = null, mx = null, mc = null;
      for (const g of days) {
        cnt += g[3];
        if (mn === null || g[0] < mn) mn = g[0];
        if (mx === null || g[0] > mx) mx = g[0];
        if (mc === null || g[1] > mc) mc = g[1];
      }
      stat = { rowCount: cnt, minOrderDate: mn || "", maxOrderDate: mx || "", maxCompletionDate: mc || "" };
    }
    return { v: 1, days, customers, stat };
  });
}

async function buildMesOverview(env, yearRaw, dateRaw) {
  const today = kstDateStr();
  let year = Math.round(Number(yearRaw));
  if (!Number.isFinite(year) || year < 2000 || year > 2100) year = Number(String(today).slice(0, 4)) || 2026;
  const curYear = Number(String(today).slice(0, 4));
  let date = validDateStr(dateRaw) ? String(dateRaw) : "";
  const yb = mesYearBounds(year);

  /* 2027-01-01.8: mes_sales_rows 는 공유 롤업으로만 읽는다 — 캐시 히트 시 이 API 의 mes_sales_rows read 0회 */
  const roll = await loadMesRollup(env);
  const days = (roll && roll.days) || [];

  // 기본 선택일: 오늘(같은 해) 또는 그 해 마지막 완료일, 없으면 오늘
  if (!date) {
    const lim = year === curYear ? today : yb.to;
    let latest = "";
    for (const g of days) { const d = g[1]; if (d && d >= yb.from && d <= lim && d > latest) latest = d; }
    date = latest || (year === curYear ? today : yb.to);
  }

  // 연간 월별 (수주일 기준 / 완료일 기준)
  const monOrder = {}, monComplete = {};
  for (let m = 1; m <= 12; m++) { monOrder[m] = mesEmptyLines(); monComplete[m] = mesEmptyLines(); }
  for (const g of days) {
    const od = g[0], cd = g[1], line = g[2], cnt = g[3], amt = g[4], qty = g[5];
    if (od >= yb.from && od <= yb.to) { const m = Number(String(od).slice(5, 7)); if (m >= 1 && m <= 12) mesAddLineAgg(monOrder[m], line, "order", amt, cnt, qty); }
    if (cd >= yb.from && cd <= yb.to) { const m = Number(String(cd).slice(5, 7)); if (m >= 1 && m <= 12) mesAddLineAgg(monComplete[m], line, "complete", amt, cnt, qty); }
  }

  const combineLines = (mFrom, mTo) => {
    const out = mesEmptyLines();
    for (let m = mFrom; m <= mTo; m++) {
      for (const k of ["silver", "electroless", "other", "total"]) {
        out[k].orderAmount += monOrder[m][k].orderAmount; out[k].orderCount += monOrder[m][k].orderCount; out[k].orderQty += monOrder[m][k].orderQty;
        out[k].completeAmount += monComplete[m][k].completeAmount; out[k].completeCount += monComplete[m][k].completeCount; out[k].completeQty += monComplete[m][k].completeQty;
      }
    }
    return mesRoundLines(out);
  };

  // 선택일 하루 집계 (수주일 = date · 완료일 = date)
  const dayLines = mesEmptyLines();
  for (const g of days) {
    if (g[0] === date) mesAddLineAgg(dayLines, g[2], "order", g[4], g[3], g[5]);
    if (g[1] === date) mesAddLineAgg(dayLines, g[2], "complete", g[4], g[3], g[5]);
  }

  // M/H용 일별 맵 (완료금액 · 근퇴 분 · 인력 시간)
  const dayMap = {};
  const ensureDay = (d) => (dayMap[d] || (dayMap[d] = mesBlankDay()));
  for (const g of days) {
    const d = g[1]; if (!d || d < yb.from || d > yb.to) continue;
    const x = ensureDay(d);
    if (g[2] === "silver") x.silverAmount += g[4];
    else if (g[2] === "electroless") x.electrolessAmount += g[4];
  }
  /* 2027-01-01.7: gw_work_hours(그룹웨어) 우선 → team_attendance 폴백 · 같은 (날짜, 이름) 중복 계상 금지 */
  try {
    const merged = await loadMergedWorkRows(env, yb.from, yb.to);
    for (const r of merged) {
      const mins = Number(r.mins) || 0;
      if (!mins) continue;
      const x = ensureDay(r.work_date);
      x.teamAttMin += mins;
      if (r.line_id === "silver") x.silverAttMin += mins;
      else if (r.line_id === "electroless") x.electrolessAttMin += mins;
    }
  } catch (e) {}
  let laborRows = [];
  try {
    const rl = await env.DB.prepare("SELECT work_date, line_id, hours, headcount, note, updated_at FROM mes_labor_hours WHERE work_date >= ? AND work_date <= ? ORDER BY work_date DESC, line_id ASC").bind(yb.from, yb.to).all();
    laborRows = ((rl && rl.results) || []).map((r) => ({ workDate: String(r.work_date || ""), lineId: String(r.line_id || ""), hours: Number(r.hours) || 0, headcount: (r.headcount === null || r.headcount === undefined) ? null : Number(r.headcount), note: String(r.note || ""), updatedAt: Number(r.updated_at) || 0 }));
    for (const r of laborRows) {
      const x = ensureDay(r.workDate);
      if (r.lineId === "silver") x.silverLabor += r.hours;
      else if (r.lineId === "electroless") x.electrolessLabor += r.hours;
    }
  } catch (e) {}

  const yearTo = (year === curYear) ? today : yb.to;
  const monthEndThis = Number(date.slice(5, 7));
  const monthFrom = date.slice(0, 7) + "-01";
  const monthTo = (year === curYear && today.slice(0, 7) === date.slice(0, 7)) ? today : mesMonthEnd(year, monthEndThis);
  const monthIdx = Number(date.slice(5, 7));

  const periods = {
    day: { key: "day", label: "일", from: date, to: date, lines: mesRoundLines(dayLines) },
    month: { key: "month", label: "당월", from: monthFrom, to: monthTo, lines: combineLines(monthIdx, monthIdx) },
    half: { key: "half", label: "상반기", from: yb.from, to: year + "-06-30", lines: combineLines(1, 6) },
    year: { key: "year", label: "올해", from: yb.from, to: yearTo, lines: combineLines(1, 12) },
  };
  const mh = {
    day: Object.assign({ from: date, to: date }, mesMhRange(dayMap, date, date)),
    month: Object.assign({ from: monthFrom, to: monthTo }, mesMhRange(dayMap, monthFrom, monthTo)),
    half: Object.assign({ from: yb.from, to: year + "-06-30" }, mesMhRange(dayMap, yb.from, year + "-06-30")),
    year: Object.assign({ from: yb.from, to: yearTo }, mesMhRange(dayMap, yb.from, yearTo)),
  };
  const months = [];
  for (let m = 1; m <= 12; m++) {
    const from = year + "-" + String(m).padStart(2, "0") + "-01";
    const to = mesMonthEnd(year, m);
    months.push({
      month: m, from, to,
      lines: combineLines(m, m),
      mh: Object.assign({ from, to }, mesMhRange(dayMap, from, to)),
    });
  }

  // meta + 커버리지 (커버리지·고객사는 공유 롤업에서 — mes_sales_rows 추가 조회 0)
  const meta = await mesMetaAll(env);
  let stat = { rowCount: 0, minOrderDate: "", maxOrderDate: "", maxCompletionDate: "" };
  if (roll && roll.stat) stat = Object.assign({}, roll.stat);
  let customers = ((roll && roll.customers) || []).map((c) => ({ name: String(c[0] || ""), count: Number(c[1]) || 0, lastDate: String(c[2] || "") }));
  let latestDate = "";
  { const lim = year === curYear ? today : yb.to; let best = ""; for (const g of days) { const d = g[1]; if (d <= lim && d > best) best = d; } latestDate = best; }

  return {
    today, year, date, latestDate, curYear,
    meta: {
      lastPullAt: Number(meta.last_pull_at ? meta.last_pull_at.value : 0) || 0,
      lastSource: meta.last_source ? meta.last_source.value : "",
      lastCount: Number(meta.last_count ? meta.last_count.value : 0) || 0,
      lastFrom: meta.last_from ? meta.last_from.value : "",
      lastTo: meta.last_to ? meta.last_to.value : "",
      lastStatus: meta.last_status ? meta.last_status.value : "",
      lastError: meta.last_error ? meta.last_error.value : "",
      lastImportAt: Number(meta.last_import_at ? meta.last_import_at.value : 0) || 0,
      ...stat,
    },
    config: { credentials: !!(env.MES_LOGIN_ID && env.MES_PASSWORD), oauthBasic: !!env.MES_OAUTH_BASIC },
    periods, months, mh, labor: laborRows, customers,
  };
}

/* ---------- 품번/바코드 단가 조회 ---------- */
async function buildMesLookup(env, qRaw) {
  const q = String(qRaw === null || qRaw === undefined ? "" : qRaw).trim().slice(0, 80);
  const parsed = mesExtractBarcodeKeys(q);
  const out = { q, parsed, matches: [], priceHistory: [], partNo: "", partName: "", customer: "", total: 0 };
  if (!q) return out;
  const like = "%" + escapeLike(q.toUpperCase()) + "%";
  const likeRaw = "%" + escapeLike(q) + "%";
  const seen = new Set();
  const pushRows = (rows) => { for (const r of (rows || [])) { if (!seen.has(r.row_key)) { seen.add(r.row_key); out.matches.push(mesRowOut(r)); } } };
  try {
    const terms = [];
    if (parsed.orderNo) terms.push(parsed.orderNo);
    if (parsed.partNo) terms.push(parsed.partNo);
    terms.push(q);
    for (const t of Array.from(new Set(terms))) {
      const tt = t.replace(/^\*+|\*+$/g, "").trim();
      if (!tt) continue;
      const up = tt.toUpperCase();
      if (out.matches.length < 30) {
        const r1 = await env.DB.prepare("SELECT " + MES_SALES_COLUMNS + " FROM mes_sales_rows WHERE order_no = ? OR order_no = ? ORDER BY order_date DESC, completion_date DESC LIMIT 30").bind(tt, tt.replace(/[^0-9]/g, "")).all().catch(() => null);
        pushRows(r1 && r1.results);
      }
      if (out.matches.length < 30) {
        const r2 = await env.DB.prepare("SELECT " + MES_SALES_COLUMNS + " FROM mes_sales_rows WHERE part_no = ? ORDER BY order_date DESC, completion_date DESC LIMIT 30").bind(up).all().catch(() => null);
        pushRows(r2 && r2.results);
      }
    }
    if (!out.matches.length) {
      const r3 = await env.DB.prepare("SELECT " + MES_SALES_COLUMNS + " FROM mes_sales_rows WHERE part_no LIKE ? ESCAPE '\\' OR part_name LIKE ? ESCAPE '\\' OR order_no LIKE ? ESCAPE '\\' ORDER BY order_date DESC, completion_date DESC LIMIT 30").bind("%" + escapeLike(q.toUpperCase()) + "%", likeRaw, "%" + escapeLike(q) + "%").all().catch(() => null);
      pushRows(r3 && r3.results);
    }
  } catch (e) {}
  let total = out.matches.length;
  if (out.matches.length) {
    const top = out.matches[0];
    out.partNo = top.partNo; out.partName = top.partName; out.customer = top.customer;
    try {
      const cntRow = await env.DB.prepare("SELECT COUNT(*) AS c FROM mes_sales_rows WHERE part_no = ?").bind(top.partNo).first().catch(() => null);
      total = Number(cntRow && cntRow.c) || out.matches.length;
      // 과거 단가 변동 이력 — 같은 단가가 이어지는 구간은 하나로 합친다(최신 → 과거)
      const hist = await env.DB.prepare("SELECT order_date, completion_date, unit_price, customer, qty FROM mes_sales_rows WHERE part_no = ? ORDER BY order_date DESC, completion_date DESC, row_key ASC LIMIT 400").bind(top.partNo).all().catch(() => null);
      const rows = ((hist && hist.results) || []);
      const asc = rows.slice().reverse();
      const changes = [];
      let lastPrice = null;
      for (const r of asc) {
        const p = Number(r.unit_price) || 0;
        if (lastPrice === null || p !== lastPrice) { changes.push({ date: String(r.order_date || r.completion_date || ""), unitPrice: p }); lastPrice = p; }
      }
      out.priceHistory = changes.reverse();
      if (out.priceHistory.length > 30) out.priceHistory = out.priceHistory.slice(0, 30);
    } catch (e) {}
  }
  out.total = total;
  return out;
}

/* ---------- 업체별 수주·완료 집계 ---------- */
async function buildMesCustomer(env, nameRaw, fromRaw, toRaw) {
  const name = String(nameRaw === null || nameRaw === undefined ? "" : nameRaw).trim().slice(0, 80);
  const today = kstDateStr();
  const from = validDateStr(fromRaw) ? String(fromRaw) : (today.slice(0, 4) + "-01-01");
  const to = validDateStr(toRaw) ? String(toRaw) : today;
  const out = { name, from, to, order: { amount: 0, count: 0, qty: 0 }, complete: { amount: 0, count: 0, qty: 0 }, byLine: mesEmptyLines(), recent: [] };
  if (!name) return out;
  try {
    const ro = await env.DB.prepare("SELECT line_id, SUM(amount) AS amt, COUNT(*) AS cnt, SUM(qty) AS qty FROM mes_sales_rows WHERE customer = ? AND order_date >= ? AND order_date <= ? GROUP BY line_id").bind(name, from, to).all();
    for (const r of ((ro && ro.results) || [])) {
      const amt = Number(r.amt) || 0, cnt = Number(r.cnt) || 0, qty = Number(r.qty) || 0;
      out.order.amount += amt; out.order.count += cnt; out.order.qty += qty;
      mesAddLineAgg(out.byLine, r.line_id, "order", amt, cnt, qty);
    }
    const rc = await env.DB.prepare("SELECT line_id, SUM(amount) AS amt, COUNT(*) AS cnt, SUM(qty) AS qty FROM mes_sales_rows WHERE customer = ? AND completion_date >= ? AND completion_date <= ? GROUP BY line_id").bind(name, from, to).all();
    for (const r of ((rc && rc.results) || [])) {
      const amt = Number(r.amt) || 0, cnt = Number(r.cnt) || 0, qty = Number(r.qty) || 0;
      out.complete.amount += amt; out.complete.count += cnt; out.complete.qty += qty;
      mesAddLineAgg(out.byLine, r.line_id, "complete", amt, cnt, qty);
    }
    const rrec = await env.DB.prepare("SELECT " + MES_SALES_COLUMNS + " FROM mes_sales_rows WHERE customer = ? AND (order_date BETWEEN ? AND ? OR completion_date BETWEEN ? AND ?) ORDER BY order_date DESC, completion_date DESC LIMIT 12").bind(name, from, to, from, to).all();
    out.recent = ((rrec && rrec.results) || []).map(mesRowOut);
  } catch (e) {}
  out.order.amount = Math.round(out.order.amount); out.complete.amount = Math.round(out.complete.amount);
  out.order.qty = mesRound(out.order.qty, 2); out.complete.qty = mesRound(out.complete.qty, 2);
  out.byLine = mesRoundLines(out.byLine);
  return out;
}

/* ---------- 인력 사용 시간 (라인별 수기 입력) ---------- */
async function buildMesLabor(env, yearRaw) {
  const today = kstDateStr();
  let year = Math.round(Number(yearRaw));
  if (!Number.isFinite(year) || year < 2000 || year > 2100) year = Number(String(today).slice(0, 4)) || 2026;
  const yb = mesYearBounds(year);
  let rows = [], att = [];
  try {
    const r = await env.DB.prepare("SELECT work_date, line_id, hours, headcount, note, updated_at FROM mes_labor_hours WHERE work_date >= ? AND work_date <= ? ORDER BY work_date DESC, line_id ASC").bind(yb.from, yb.to).all();
    rows = ((r && r.results) || []).map((x) => ({ workDate: String(x.work_date || ""), lineId: String(x.line_id || ""), hours: Number(x.hours) || 0, headcount: (x.headcount === null || x.headcount === undefined) ? null : Number(x.headcount), note: String(x.note || ""), updatedAt: Number(x.updated_at) || 0 }));
  } catch (e) {}
  /* 2027-01-01.7: gw_work_hours(그룹웨어) 우선 → team_attendance 폴백 */
  try {
    const merged = await loadMergedWorkRows(env, yb.from, yb.to);
    const map = {};
    for (const r of merged) {
      const d = String(r.work_date || ""); if (!d) continue;
      const mins = Number(r.mins) || 0;
      if (!mins) continue;
      const e = map[d] || (map[d] = { date: d, silverMinutes: 0, electrolessMinutes: 0, teamMinutes: 0 });
      e.teamMinutes += mins;
      if (r.line_id === "silver") e.silverMinutes += mins;
      else if (r.line_id === "electroless") e.electrolessMinutes += mins;
    }
    att = Object.keys(map).sort().reverse().map((d) => ({ date: d, silverHours: mesRound(map[d].silverMinutes / 60, 2), electrolessHours: mesRound(map[d].electrolessMinutes / 60, 2), teamHours: mesRound(map[d].teamMinutes / 60, 2) }));
  } catch (e) {}
  return { year, rows, attendance: att };
}
async function handleMesLaborPut(request, env, body) {
  const work_date = validDateStr(body && (body.work_date || body.workDate || body.date)) ? String(body.work_date || body.workDate || body.date) : "";
  if (!work_date) return jsonResp({ ok: false, message: "날짜 형식이 올바르지 않아요 (YYYY-MM-DD)" }, 400);
  const line_id = String((body && (body.line_id || body.lineId)) || "").trim();
  if (!MES_LABOR_LINES.includes(line_id)) return jsonResp({ ok: false, message: "라인은 silver(은도금) · electroless(무전해) 중 하나여야 해요" }, 400);
  const hours = mesToNum(body && (body.hours !== undefined ? body.hours : body.hours_h));
  if (hours === null || hours < 0 || hours > 48) return jsonResp({ ok: false, message: "인력 사용 시간은 0~48시간 사이로 넣어 주세요" }, 400);
  let headcount = mesToNum(body && (body.headcount !== undefined ? body.headcount : body.headCount));
  if (headcount !== null && (headcount < 0 || headcount > 99)) return jsonResp({ ok: false, message: "인원은 0~99명 사이로 넣어 주세요" }, 400);
  const note = cleanStr(body && body.note, 200);
  const now = Date.now();
  try {
    await env.DB.prepare("INSERT INTO mes_labor_hours (work_date, line_id, hours, headcount, note, updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(work_date, line_id) DO UPDATE SET hours = excluded.hours, headcount = excluded.headcount, note = excluded.note, updated_at = excluded.updated_at").bind(work_date, line_id, mesRound(hours, 2), headcount, note, now).run();
  } catch (e) { return jsonResp({ ok: false, message: "인력 사용 시간을 저장하지 못했어요" }, 500); }
  try { await recordAudit(env, request, body, { target: "mes_labor", action: "update", who: "관리자", before: null, after: { work_date, line_id, hours: mesRound(hours, 2), headcount, note }, summary: work_date + " " + (MES_LINE_LABEL[line_id] || line_id) + " 인력 " + mesRound(hours, 2) + "h" }); } catch (e) {}
  /* 2027-01-01.8: 인력 시간 변경 → 실적/그래프/인력 캐시 즉시 무효화 */
  try { await bumpSyncRev(env, ["labor"]); } catch (e) {}
  return jsonResp({ ok: true, row: { workDate: work_date, lineId: line_id, hours: mesRound(hours, 2), headcount, note, updatedAt: now } });
}
async function handleMesLaborDelete(request, env, url, body) {
  const work_date = validDateStr((body && (body.work_date || body.workDate || body.date)) || url.searchParams.get("work_date") || url.searchParams.get("date")) ? String((body && (body.work_date || body.workDate || body.date)) || url.searchParams.get("work_date") || url.searchParams.get("date")) : "";
  const line_id = String((body && (body.line_id || body.lineId)) || url.searchParams.get("line_id") || url.searchParams.get("lineId") || "").trim();
  if (!work_date || !MES_LABOR_LINES.includes(line_id)) return jsonResp({ ok: false, message: "날짜와 라인(silver|electroless)이 필요해요" }, 400);
  try {
    const r = await env.DB.prepare("DELETE FROM mes_labor_hours WHERE work_date = ? AND line_id = ?").bind(work_date, line_id).run();
    const changes = Number(r && r.meta && r.meta.changes) || 0;
    if (changes) { try { await recordAudit(env, request, body, { target: "mes_labor", action: "delete", who: "관리자", before: { work_date, line_id }, after: null, summary: work_date + " " + (MES_LINE_LABEL[line_id] || line_id) + " 인력 기록 삭제" }); } catch (e) {} }
    if (changes) { try { await bumpSyncRev(env, ["labor"]); } catch (e) {} }
    return jsonResp({ ok: true, deleted: changes, work_date, line_id });
  } catch (e) { return jsonResp({ ok: false, message: "삭제하지 못했어요" }, 500); }
}

/* ---------- MES 가져오기 (직접 조회) ---------- */
async function mesSessionRead(env) {
  try { if (!env.CMTS_DATA) return null; const raw = await env.CMTS_DATA.get(MES_SESSION_KV_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
async function mesSessionWrite(env, sess) {
  try { if (env.CMTS_DATA) await env.CMTS_DATA.put(MES_SESSION_KV_KEY, JSON.stringify(sess), { expirationTtl: 7 * 24 * 3600 }); } catch (e) {}
}
async function mesSessionClear(env) { try { if (env.CMTS_DATA) await env.CMTS_DATA.delete(MES_SESSION_KV_KEY); } catch (e) {} }
function mesJwtExpMs(token) {
  try {
    const p = String(token || "").split(".");
    if (p.length < 2) return 0;
    let b = p[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
    const j = JSON.parse(atob(b));
    return j && j.exp ? Number(j.exp) * 1000 : 0;
  } catch (e) { return 0; }
}
function mesFindTokens(obj) {
  const out = {};
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    for (const [k, v] of Object.entries(o)) {
      const kk = k.toLowerCase().replace(/[_-]/g, "");
      if (typeof v === "string" && v) {
        if ((kk === "accesstoken" || kk === "authtoken") && !out.access) out.access = v;
        else if (kk === "refreshtoken" && !out.refresh) out.refresh = v;
      } else if ((kk === "userid" || kk === "id") && (typeof v === "number" || typeof v === "string") && !out.userId) out.userId = String(v);
      else if (kk === "code" && typeof v === "string" && !out.code) out.code = v;
      walk(v);
    }
  };
  walk(obj);
  return out;
}
async function mesOauthCall(env, params, basic) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(MES_OAUTH_BASE + "/token?" + q, { method: "POST", headers: { Authorization: "Basic " + basic, Accept: "application/json" } });
  let json = null; try { json = await res.json(); } catch (e) { json = null; }
  return { status: res.status, json };
}
async function mesApiGet(token, pathWithQuery) {
  const res = await fetch(MES_API_BASE + pathWithQuery, { headers: { Authorization: "Bearer " + token, Accept: "application/json" } });
  let json = null; const text = await res.text().catch(() => "");
  try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
  return { status: res.status, json, text: text ? text.slice(0, 300) : "" };
}
function mesDateDot(ymd) { return String(ymd || "").replace(/-/g, "."); }

async function buildMesPull(env, body) {
  const today = kstDateStr();
  const status = { ok: false, code: "", message: "" };
  try {
    const basic = String(env.MES_OAUTH_BASIC || "").trim() || (env.MES_OAUTH_USER && env.MES_OAUTH_PASS ? btoa(env.MES_OAUTH_USER + ":" + env.MES_OAUTH_PASS) : "");
    if (!basic) return Object.assign(status, { code: "NO_OAUTH_BASIC", message: "Worker Secret MES_OAUTH_BASIC 이 설정되지 않았어요 (관리자 설정 필요)" });
    let sess = await mesSessionRead(env) || {};
    let token = sess.access && (sess.exp || mesJwtExpMs(sess.access)) > Date.now() + 60000 ? sess.access : "";
    // 1) 캐시 토큰 → 2) refresh_token → 3) 아이디/비밀번호(요청 1회성 또는 Worker Secret)
    if (!token && sess.refresh) {
      const rr = await mesOauthCall(env, { grant_type: "refresh_token", refresh_token: sess.refresh }, basic);
      const tk = mesFindTokens(rr.json || {});
      if (rr.status === 200 && tk.access) { token = tk.access; sess = Object.assign({}, sess, { access: tk.access, refresh: tk.refresh || sess.refresh, exp: mesJwtExpMs(tk.access) || (Date.now() + 25 * 60000) }); }
    }
    if (!token) {
      const username = String((body && body.username) || env.MES_LOGIN_ID || "").trim();
      const password = String((body && body.password) || env.MES_PASSWORD || "");
      if (!username || !password) return Object.assign(status, { code: "NEED_LOGIN", message: "MES 아이디/비밀번호가 필요해요 (모달에서 한 번 입력하면 토큰만 7일 캐시돼요)" });
      const lr = await mesOauthCall(env, { username, password, grant_type: "password" }, basic);
      const tk = mesFindTokens(lr.json || {});
      if (lr.status !== 200 || !tk.access) {
        await mesMetaSet(env, "last_status", "login_failed"); await mesMetaSet(env, "last_error", "로그인 실패(" + lr.status + ")");
        return Object.assign(status, { code: "LOGIN_FAILED", message: "MES 로그인에 실패했어요 (아이디/비밀번호 확인 · HTTP " + lr.status + ")", status: lr.status });
      }
      token = tk.access;
      sess = { access: tk.access, refresh: tk.refresh || "", userId: tk.userId || "", exp: mesJwtExpMs(tk.access) || (Date.now() + 25 * 60000), otpOk: false, at: Date.now() };
    }
    // OTP — 토큰 발급과 별개 단계(GET /authentication/oauth/verify-otp/{userId}/{otpCode})
    const otp = String((body && (body.otp || body.otpCode)) || "").replace(/\D/g, "");
    if (otp.length === 6) {
      if (!sess.userId) {
        try {
          const pr = await mesApiGet(token, "/authentication/oauth/permission-key");
          const idm = JSON.stringify(pr.json || {}).match(/"userId"\s*:\s*"?(\d+)/);
          if (idm) sess.userId = idm[1];
        } catch (e) {}
      }
      if (!sess.userId) return Object.assign(status, { code: "OTP_NEED_ID", message: "토큰 응답에 userId 가 없어 OTP 확인을 할 수 없어요" });
      const vr = await mesApiGet(token, "/authentication/oauth/verify-otp/" + encodeURIComponent(sess.userId) + "/" + otp);
      const vj = vr.json || {};
      const okOtp = vr.status === 200 && ((vj.code && String(vj.code) === "00000") || vj.data === true);
      if (!okOtp) {
        await mesMetaSet(env, "last_status", "otp_failed"); await mesMetaSet(env, "last_error", "OTP 확인 실패");
        return Object.assign(status, { code: "OTP_FAILED", message: "MES OTP 6자리가 맞지 않았어요 (인증 도구의 현재 6자리)" });
      }
      sess.otpOk = true;
    }
    await mesSessionWrite(env, sess);

    // 기간(기본: 최근 24개월 or 마지막 수집 다음날 ~ 오늘)
    const meta = await mesMetaAll(env);
    let from = validDateStr(body && body.from) ? String(body.from) : "";
    let to = validDateStr(body && body.to) ? String(body.to) : today;
    if (!from) {
      const last = meta.last_to ? String(meta.last_to.value || "") : "";
      if (last) {
        const d = new Date(last + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - 35);   // 완료일 갱신 여유 35일
        from = d.toISOString().slice(0, 10);
      } else {
        const d = new Date(to + "T00:00:00Z"); d.setUTCFullYear(d.getUTCFullYear() - 2);
        from = d.toISOString().slice(0, 10);
      }
    }
    if (from > to) return Object.assign(status, { code: "BAD_RANGE", message: "시작일이 종료일보다 늦어요" });
    const chunks = [];
    let cy = Number(from.slice(0, 4)), cm = Number(from.slice(5, 7));
    const ey = Number(to.slice(0, 4)), em = Number(to.slice(5, 7));
    while ((cy < ey || (cy === ey && cm <= em)) && chunks.length < 36) {
      const cFrom = cy + "-" + String(cm).padStart(2, "0") + "-01";
      let cTo = mesMonthEnd(cy, cm);
      if (cFrom < from) chunks.push({ from: from, to: cTo > to ? to : cTo }); else chunks.push({ from: cFrom, to: cTo > to ? to : cTo });
      cm++; if (cm > 12) { cm = 1; cy++; }
    }
    if (!chunks.length) return Object.assign(status, { code: "BAD_RANGE", message: "기간을 확인해 주세요" });

    let pulled = 0, upserted = 0, failedChunk = null, notFound = 0;
    const kinds = {};
    for (const ck of chunks) {
      const rangeDot = mesDateDot(ck.from) + "~" + mesDateDot(ck.to);
      let r = await mesApiGet(token, "/sales/api/salesResultReport/select/list?orderedDateTime=" + encodeURIComponent(rangeDot));
      let rows = (r.json && Array.isArray(r.json.data)) ? r.json.data : null;
      if (!rows) {
        // 다른 인코딩 후보: param=JSON · 하이픈 날짜
        const pj = encodeURIComponent(JSON.stringify({ orderedDateTime: rangeDot }));
        const r2 = await mesApiGet(token, "/sales/api/salesResultReport/select/list?param=" + pj);
        rows = (r2.json && Array.isArray(r2.json.data)) ? r2.json.data : null;
        if (rows) r = r2;
      }
      if (!rows) {
        const dash = ck.from + "~" + ck.to;
        const r3 = await mesApiGet(token, "/sales/api/salesResultReport/select/list?orderedDateTime=" + encodeURIComponent(dash));
        rows = (r3.json && Array.isArray(r3.json.data)) ? r3.json.data : null;
        if (rows) r = r3;
      }
      if (!rows) {
        const code = (r.json && r.json.code) ? String(r.json.code) : ("HTTP " + r.status);
        const msg = (r.json && (r.json.msg || r.json.message)) ? String(r.json.msg || r.json.message) : (r.text || "");
        const st = r.status;
        if (st === 401 || st === 403 || /A0230|A0231|A0301|A0401|OTP/i.test(code + " " + msg)) {
          await mesSessionClear(env);
          await mesMetaSet(env, "last_status", "auth_failed"); await mesMetaSet(env, "last_error", code + " " + String(msg).slice(0, 120));
          return Object.assign(status, { code: "OTP_REQUIRED", message: "MES 인증이 필요해요 — OTP 6자리를 입력해 주세요 (" + code + ")" , otpHint: true });
        }
        if (/404/.test(code) || st === 404) { notFound++; failedChunk = { from: ck.from, to: ck.to, code, msg: String(msg).slice(0, 120) }; continue; }
        failedChunk = { from: ck.from, to: ck.to, code, msg: String(msg).slice(0, 120) };
        continue;
      }
      const now = Date.now();
      const norm = [];
      for (const raw of rows) { const n = mesNormSalesRow(raw, "mes", now); if (n) norm.push(n); }
      mesAssignDupSeq(norm);
      if (norm.length) { upserted += await mesUpsertRows(env, norm); pulled += rows.length; }
      kinds[ck.from.slice(0, 4)] = (kinds[ck.from.slice(0, 4)] || 0) + rows.length;
    }
    if (failedChunk && !upserted) {
      await mesMetaSet(env, "last_status", "pull_failed"); await mesMetaSet(env, "last_error", (failedChunk.code + " " + failedChunk.msg).slice(0, 200));
      return Object.assign(status, { code: notFound && chunks.length === 1 ? "ENDPOINT_NOT_FOUND" : "PULL_FAILED", message: "MES 조회 실패 — " + failedChunk.code + " " + failedChunk.msg, chunk: failedChunk });
    }
    await mesMetaSet(env, "last_pull_at", String(Date.now()));
    await mesMetaSet(env, "last_source", "mes");
    await mesMetaSet(env, "last_count", String(upserted));
    await mesMetaSet(env, "last_from", from); await mesMetaSet(env, "last_to", to);
    await mesMetaSet(env, "last_status", failedChunk ? "partial" : "ok");
    await mesMetaSet(env, "last_error", failedChunk ? ((failedChunk.code + " " + failedChunk.msg).slice(0, 200)) : "");
    if (upserted > 0) { try { await bumpSyncRev(env, ["mes"]); } catch (e) {} }
    return Object.assign(status, { ok: true, from, to, chunks: chunks.length, pulled, upserted, failedChunk, notFound });
  } catch (e) {
    await mesMetaSet(env, "last_status", "error"); await mesMetaSet(env, "last_error", String((e && e.message) || e).slice(0, 200));
    return Object.assign(status, { code: "ERROR", message: "MES 가져오기 오류: " + String((e && e.message) || e) });
  }
}

/* ---------- CMTS JSON 가져오기 (sales_all / 배열) ---------- */
function mesExtractImportRows(payload) {
  if (!payload) return null;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.rows)) return payload.rows;
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.payload && Array.isArray(payload.payload.orderSalesReportRows)) return payload.payload.orderSalesReportRows;
  if (payload.payload && Array.isArray(payload.payload.rows)) return payload.payload.rows;
  if (payload.payload && Array.isArray(payload.payload.data)) return payload.payload.data;
  return null;
}
async function handleMesImport(request, env, body) {
  const rows = mesExtractImportRows(body);
  if (!Array.isArray(rows)) return jsonResp({ ok: false, message: "rows 배열(또는 sales_all JSON)이 필요해요" }, 400);
  if (rows.length > 800) return jsonResp({ ok: false, message: "한 번에 최대 800행까지 올릴 수 있어요 (나눠서 보내 주세요)" }, 413);
  const now = Date.now();
  const norm = [];
  let skipped = 0;
  for (const raw of rows) { const n = mesNormSalesRow(raw, "cmts_json", now); if (n) norm.push(n); else skipped++; }
  if (!norm.length) return jsonResp({ ok: false, message: "가져올 수 있는 행이 없어요" }, 400);
  mesAssignDupSeq(norm);
  try {
    const up = await mesUpsertRows(env, norm);
    await mesMetaSet(env, "last_import_at", String(now));
    await mesMetaSet(env, "last_source", "cmts_json");
    await mesMetaSet(env, "last_count", String(up));
    // 2027-01-01.7: 마지막 업로드 범위(last_from·last_to)도 기록
    try {
      let f = validDateStr(body && body.from) ? String(body.from) : ""; let t = validDateStr(body && body.to) ? String(body.to) : "";
      if (!f || !t) { for (const r of norm) { const d = r.order_date || r.completion_date || ""; if (!d) continue; if (!f || d < f) f = d; if (!t || d > t) t = d; } }
      if (f) await mesMetaSet(env, "last_from", f);
      if (t) await mesMetaSet(env, "last_to", t);
    } catch (e) {}
    await gwInsertSyncLog(env, "mes_import", up, "", "", cleanStr(body && body.client, 40) || "cmts", "");
    /* 2027-01-01.8: MES 적재 → 공유 롤업·실적/그래프/요약 캐시 즉시 무효화 */
    try { await bumpSyncRev(env, ["mes"]); } catch (e) {}
    try { await touchPcSync(env, ["mes"]); } catch (e) {}
    let stat = { rowCount: 0, maxOrderDate: "", maxCompletionDate: "" };
    try {
      const rs = await env.DB.prepare("SELECT COUNT(*) AS c, MAX(order_date) AS mx, MAX(completion_date) AS mc FROM mes_sales_rows").first();
      if (rs) stat = { rowCount: Number(rs.c) || 0, maxOrderDate: String(rs.mx || ""), maxCompletionDate: String(rs.mc || "") };
    } catch (e) {}
    return jsonResp({ ok: true, received: rows.length, upserted: up, skipped, ...stat });
  } catch (e) { return jsonResp({ ok: false, message: "저장하지 못했어요: " + String((e && e.message) || e) }, 500); }
}

/* ============================================================
   2027-01-02.16: CMTS 서버 원본 저장소 (D1 + R2 · 무료 한도 보호)
   · cmts_monthly_metrics : 월별 근무시간·용역시간·L/T  → GET/PUT /api/admin/sync/monthly
   · cmts_state(layout)   : 대시보드 배치 · CMTS 옵션   → GET/PUT /api/admin/sync/layout
   · cmts_docs (D1 메타) + R2 `cmts-docs/{id}/body.json` · `cmts-docs/{id}/att/{name}` (본문·첨부)
       GET /api/admin/sync/docs (목록) · GET/PUT/DELETE /api/admin/sync/docs/:id
   · 인증  : X-Sync-Key 또는 관리자 PIN 해시(isSyncAuthorized) — 무인증 401
   · CORS  : https://cmts.rusicalis.workers.dev · chrome-extension:// · whale-extension:// · null 만 허용
   · 캐시  : T4_REV.cmts = rev_cmts — 같은 리비전이면 Isolate 메모리/KV 캐시(표 읽기 0행)
   ============================================================ */
const CMTS_DOCS_R2_PREFIX = "cmts-docs/";
const CMTS_DOCS_MAX_BODY_CHARS = 8 * 1024 * 1024;
const CMTS_MONTHLY_MAX_ROWS = 4000;
const CMTS_SYNC_D1_SCHEMA = [
  "CREATE TABLE IF NOT EXISTS cmts_monthly_metrics (year INTEGER NOT NULL, month INTEGER NOT NULL, line_id TEXT NOT NULL, hours REAL NOT NULL DEFAULT 0, service_hours REAL NOT NULL DEFAULT 0, lt_days REAL NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT '', PRIMARY KEY (year, month, line_id))",
  "CREATE TABLE IF NOT EXISTS cmts_state (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '', rev INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS cmts_docs (id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', folder TEXT NOT NULL DEFAULT '', meta TEXT NOT NULL DEFAULT '{}', rev INTEGER NOT NULL DEFAULT 1, body_key TEXT NOT NULL DEFAULT '', body_size INTEGER NOT NULL DEFAULT 0, attachment_count INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0)",
  "CREATE INDEX IF NOT EXISTS idx_cmts_docs_updated ON cmts_docs(updated_at DESC)",
];
let cmtsSchemaReady = false;
let cmtsSchemaPromise = null;
async function ensureCmtsSchema(env) {
  if (!dbReady(env)) return false;
  if (cmtsSchemaReady) return true;
  if (!cmtsSchemaPromise) {
    cmtsSchemaPromise = (async () => {
      for (const sql of CMTS_SYNC_D1_SCHEMA) await env.DB.prepare(sql).run();
      cmtsSchemaReady = true; return true;
    })().catch(() => { cmtsSchemaPromise = null; return false; });
  }
  return cmtsSchemaPromise;
}
function cmtsNum0(v) { const n = chemNumOrNull(v); return (n === null || n < 0) ? 0 : n; }
function cmtsMonthlyRowOut(r) {
  return { year: Number(r.year) || 0, month: Number(r.month) || 0, line_id: String(r.line_id || ""), hours: Number(r.hours) || 0, service_hours: Number(r.service_hours) || 0, lt_days: Number(r.lt_days) || 0, updated_at: Number(r.updated_at) || 0, source: String(r.source || "") };
}
async function handleSyncMonthlyGet(request, env, url) {
  const body = await t4CachedBody(env, "cmts_monthly", "all", ["cmts"], async () => {
    const rows = [];
    try {
      const r = await env.DB.prepare("SELECT year, month, line_id, hours, service_hours, lt_days, updated_at, source FROM cmts_monthly_metrics ORDER BY year ASC, month ASC, line_id ASC").all();
      for (const x of ((r && r.results) || [])) rows.push(cmtsMonthlyRowOut(x));
    } catch (e) {}
    let updatedAt = rows.reduce((m, x) => Math.max(m, x.updated_at || 0), 0);
    try { const rv = await getSyncRev(env); if (rv.lastMonthlyAt) updatedAt = rv.lastMonthlyAt; } catch (e) {}
    return JSON.stringify({ ok: true, rows, count: rows.length, updatedAt, serverNow: Date.now() });
  });
  return new Response(body, { status: 200, headers: Object.assign({}, T4_JSON_HEADERS, { "X-Team4-Cache": "rev" }) });
}
async function handleSyncMonthlyPut(request, env, body) {
  if (!(await ensureCmtsSchema(env))) return jsonResp({ ok: false, message: "월별 지표 저장소를 사용할 수 없어요" }, 503);
  const b = body || {};
  const list = Array.isArray(b.rows) ? b.rows : ((b.year !== undefined && b.month !== undefined) ? [b] : null);
  if (!Array.isArray(list)) return jsonResp({ ok: false, message: "rows 배열이 필요해요" }, 400);
  if (list.length > CMTS_MONTHLY_MAX_ROWS) return jsonResp({ ok: false, message: "한 번에 최대 4,000행까지 올릴 수 있어요" }, 413);
  const source = cleanStr(b.source, 40) || "cmts";
  const mode = String(b.mode || "merge").toLowerCase() === "replace" ? "replace" : "merge";
  const now = Date.now();
  if (mode === "replace") { try { await env.DB.prepare("DELETE FROM cmts_monthly_metrics").run(); } catch (e) {} }
  let upserted = 0, skipped = 0;
  for (const raw of list) {
    if (!raw || typeof raw !== "object") { skipped++; continue; }
    const year = Math.round(Number(raw.year)); const month = Math.round(Number(raw.month));
    const line = cleanStr(raw.line_id !== undefined ? raw.line_id : raw.line, 20);
    if (!Number.isFinite(year) || year < 2000 || year > 2100 || !Number.isFinite(month) || month < 1 || month > 12 || !line) { skipped++; continue; }
    const hours = cmtsNum0(raw.hours), serviceHours = cmtsNum0(raw.service_hours !== undefined ? raw.service_hours : raw.serviceHours), ltDays = cmtsNum0(raw.lt_days !== undefined ? raw.lt_days : raw.ltDays);
    const src = cleanStr(raw.source, 40) || source;
    await env.DB.prepare("INSERT INTO cmts_monthly_metrics (year, month, line_id, hours, service_hours, lt_days, updated_at, source) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(year, month, line_id) DO UPDATE SET hours = excluded.hours, service_hours = excluded.service_hours, lt_days = excluded.lt_days, updated_at = excluded.updated_at, source = excluded.source")
      .bind(year, month, line, hours, serviceHours, ltDays, now, src).run();
    upserted++;
  }
  if (upserted > 0 || mode === "replace") {
    try { await bumpSyncRev(env, ["cmts"]); } catch (e) {}
    await touchPcSync(env, ["monthly"]);
    await gwInsertSyncLog(env, "cmts_monthly", upserted, "", "", cleanStr(b.client, 40) || source, mode);
  }
  return jsonResp({ ok: true, upserted, skipped, mode, updatedAt: now, count: upserted });
}
const CMTS_LAYOUT_STATE_KEY = "layout";
async function handleSyncLayoutGet(request, env, url) {
  const body = await t4CachedBody(env, "cmts_layout", "layout", ["cmts"], async () => {
    let layout = {}; let rev = 0, updatedAt = 0;
    try {
      const row = await env.DB.prepare("SELECT value, rev, updated_at FROM cmts_state WHERE key = ?").bind(CMTS_LAYOUT_STATE_KEY).first();
      if (row) { rev = Number(row.rev) || 0; updatedAt = Number(row.updated_at) || 0; try { layout = JSON.parse(String(row.value || "{}")) || {}; } catch (e) { layout = {}; } }
    } catch (e) {}
    return JSON.stringify({ ok: true, layout, rev, updatedAt, serverNow: Date.now() });
  });
  return new Response(body, { status: 200, headers: Object.assign({}, T4_JSON_HEADERS, { "X-Team4-Cache": "rev" }) });
}
async function handleSyncLayoutPut(request, env, body) {
  if (!(await ensureCmtsSchema(env))) return jsonResp({ ok: false, message: "배치·옵션 저장소를 사용할 수 없어요" }, 503);
  const b = body || {};
  const incoming = b.layout !== undefined ? b.layout : (b.value !== undefined ? b.value : b.data);
  if (incoming === undefined || incoming === null || typeof incoming !== "object" || Array.isArray(incoming)) return jsonResp({ ok: false, message: "layout 객체가 필요해요" }, 400);
  if (JSON.stringify(incoming).length > 1000000) return jsonResp({ ok: false, message: "layout 이 너무 큽니다 (최대 1MB)" }, 413);
  const now = Date.now();
  let next = incoming;
  if (b.replace !== true) {
    try {
      const row = await env.DB.prepare("SELECT value FROM cmts_state WHERE key = ?").bind(CMTS_LAYOUT_STATE_KEY).first();
      if (row && row.value) { const cur = JSON.parse(String(row.value)); if (cur && typeof cur === "object" && !Array.isArray(cur)) next = Object.assign({}, cur, incoming); }
    } catch (e) {}
  }
  const merged = JSON.stringify(next);
  await env.DB.prepare("INSERT INTO cmts_state (key, value, rev, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, rev = cmts_state.rev + 1, updated_at = excluded.updated_at").bind(CMTS_LAYOUT_STATE_KEY, merged, now).run();
  let rev = 0; try { const row = await env.DB.prepare("SELECT rev FROM cmts_state WHERE key = ?").bind(CMTS_LAYOUT_STATE_KEY).first(); rev = Number(row && row.rev) || 0; } catch (e) {}
  try { await bumpSyncRev(env, ["cmts"]); } catch (e) {}
  await touchPcSync(env, ["layout"]);
  await gwInsertSyncLog(env, "cmts_layout", Object.keys(next).length, "", "", cleanStr(b.client, 40) || "cmts", "rev " + rev);
  return jsonResp({ ok: true, rev, updatedAt: now, keys: Object.keys(next), layout: next });
}
function cmtsDocIdOf(raw) {
  const s = String(raw === null || raw === undefined ? "" : raw).trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(s) || s.includes("..")) return "";
  return s;
}
function cmtsSafeAttName(raw) {
  const s = cleanStr(raw, 120).replace(/[\\/:*?"<>|]/g, "_").replace(/\.\.+/g, ".");
  if (!s || s === "." || s.length > 100) return "";
  return s;
}
function cmtsB64Bytes(data) {
  let s = String(data === null || data === undefined ? "" : data);
  const m = /^data:[^,]*;base64,/i.exec(s);
  if (m) s = s.slice(m[0].length);
  s = s.replace(/\s+/g, "");
  if (!s || !/^[A-Za-z0-9+/=_-]+$/.test(s)) return null;
  try { s = s.replace(/-/g, "+").replace(/_/g, "/"); const bin = atob(s); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; } catch (e) { return null; }
}
function cmtsDocMetaOut(r) {
  let meta = {}; try { meta = JSON.parse(String(r.meta || "{}")) || {}; } catch (e) { meta = {}; }
  return { id: String(r.id || ""), title: String(r.title || ""), folder: String(r.folder || ""), meta, rev: Number(r.rev) || 0, bodyKey: String(r.body_key || ""), size: Number(r.body_size) || 0, attachments: Number(r.attachment_count) || 0, deleted: Number(r.deleted) ? 1 : 0, createdAt: Number(r.created_at) || 0, updatedAt: Number(r.updated_at) || 0 };
}
async function handleSyncDocsList(request, env, url) {
  const body = await t4CachedBody(env, "cmts_docs_list", "all", ["cmts"], async () => {
    const docs = [];
    try {
      const r = await env.DB.prepare("SELECT id, title, folder, meta, rev, body_key, body_size, attachment_count, deleted, created_at, updated_at FROM cmts_docs ORDER BY updated_at DESC LIMIT 1000").all();
      for (const x of ((r && r.results) || [])) docs.push(cmtsDocMetaOut(x));
    } catch (e) {}
    const updatedAt = docs.reduce((m, x) => Math.max(m, x.updatedAt || 0), 0);
    return JSON.stringify({ ok: true, docs, count: docs.length, updatedAt, serverNow: Date.now() });
  });
  return new Response(body, { status: 200, headers: Object.assign({}, T4_JSON_HEADERS, { "X-Team4-Cache": "rev" }) });
}
async function handleSyncDocGet(request, env, id, attName) {
  if (!(await ensureCmtsSchema(env))) return jsonResp({ ok: false, message: "문서 저장소를 사용할 수 없어요" }, 503);
  let row = null;
  try { row = await env.DB.prepare("SELECT * FROM cmts_docs WHERE id = ?").bind(id).first(); } catch (e) {}
  if (!row) return jsonResp({ ok: false, message: "문서를 찾을 수 없어요", code: "DOC_NOT_FOUND" }, 404);
  if (attName) {
    const nm = cmtsSafeAttName(attName);
    if (!nm || !r2Ready(env)) return jsonResp({ ok: false, message: "첨부를 찾을 수 없어요" }, 404);
    const obj = await env.DEFECTS_R2.get(`${CMTS_DOCS_R2_PREFIX}${id}/att/${nm}`);
    if (!obj) return jsonResp({ ok: false, message: "첨부를 찾을 수 없어요" }, 404);
    const hdrs = { "Content-Type": (obj.httpMetadata && obj.httpMetadata.contentType) || "application/octet-stream", "Cache-Control": "private, no-store" };
    return new Response(obj.body, { status: 200, headers: hdrs });
  }
  const doc = cmtsDocMetaOut(row);
  let body = null;
  if (r2Ready(env)) {
    try {
      const obj = await env.DEFECTS_R2.get(`${CMTS_DOCS_R2_PREFIX}${id}/body.json`);
      if (obj) { const txt = await obj.text(); try { body = JSON.parse(txt); } catch (e) { body = txt; } }
    } catch (e) {}
  }
  let attachments = [];
  try {
    if (r2Ready(env)) {
      const prefix = `${CMTS_DOCS_R2_PREFIX}${id}/att/`;
      const lst = await env.DEFECTS_R2.list({ prefix, limit: 200 });
      attachments = ((lst && lst.objects) || []).map((o) => ({ name: String(o.key || "").slice(prefix.length), size: Number(o.size) || 0, uploaded: o.uploaded ? (o.uploaded instanceof Date ? o.uploaded.toISOString() : String(o.uploaded)) : "" }));
    }
  } catch (e) {}
  return jsonResp({ ok: true, doc: Object.assign({}, doc, { body, attachments }) });
}
async function handleSyncDocPut(request, env, id, body) {
  if (!(await ensureCmtsSchema(env))) return jsonResp({ ok: false, message: "문서 저장소를 사용할 수 없어요" }, 503);
  if (!r2Ready(env)) return jsonResp({ ok: false, message: "R2 저장소를 사용할 수 없어요" }, 503);
  const b = body || {};
  const now = Date.now();
  let cur = null;
  try { cur = await env.DB.prepare("SELECT * FROM cmts_docs WHERE id = ?").bind(id).first(); } catch (e) {}
  const baseRaw = b.baseRev !== undefined ? b.baseRev : b.base_rev;
  const baseRev = baseRaw === undefined || baseRaw === null || baseRaw === "" ? null : Number(baseRaw);
  if (cur && baseRev !== null && Number.isFinite(baseRev) && baseRev > 0 && Number(cur.rev) !== baseRev && b.force !== true) {
    return jsonResp({ ok: false, conflict: true, message: "서버에 더 최신 수정본이 있어요", rev: Number(cur.rev) || 0, updatedAt: Number(cur.updated_at) || 0 }, 409);
  }
  const hasBody = b.body !== undefined;
  const bodyJson = hasBody ? JSON.stringify(b.body) : null;
  if (bodyJson && bodyJson.length > CMTS_DOCS_MAX_BODY_CHARS) return jsonResp({ ok: false, message: "본문이 너무 큽니다 (최대 8MB)" }, 413);
  const title = cleanStr(b.title, 200) || (cur ? String(cur.title || "") : "") || id;
  const folder = cleanStr(b.folder, 120) || (cur ? String(cur.folder || "") : "");
  let meta = {};
  if (b.meta && typeof b.meta === "object") meta = b.meta;
  else if (cur) { try { meta = JSON.parse(String(cur.meta || "{}")) || {}; } catch (e) { meta = {}; } }
  const metaJson = JSON.stringify(meta);
  let attCount = cur ? Number(cur.attachment_count) || 0 : 0;
  const atts = Array.isArray(b.attachments) ? b.attachments : [];
  let attSaved = 0;
  for (const a of atts.slice(0, 50)) {
    if (!a || typeof a !== "object") continue;
    const nm = cmtsSafeAttName(a.name); if (!nm) continue;
    const bytes = cmtsB64Bytes(a.data !== undefined ? a.data : (a.base64 !== undefined ? a.base64 : a.dataUrl));
    if (!bytes || bytes.length > 6 * 1024 * 1024) continue;
    const ct = cleanStr(a.contentType || a.type, 80) || "application/octet-stream";
    await env.DEFECTS_R2.put(`${CMTS_DOCS_R2_PREFIX}${id}/att/${nm}`, bytes, { httpMetadata: { contentType: ct, cacheControl: "private, no-store" } });
    attSaved++;
  }
  if (Array.isArray(b.removeAttachments)) { for (const raw of b.removeAttachments.slice(0, 100)) { const nm = cmtsSafeAttName(raw); if (!nm) continue; try { await env.DEFECTS_R2.delete(`${CMTS_DOCS_R2_PREFIX}${id}/att/${nm}`); attCount = Math.max(0, attCount - 1); } catch (e) {} } }
  if (attSaved) attCount += attSaved;
  const bodyKey = hasBody ? `${CMTS_DOCS_R2_PREFIX}${id}/body.json` : (cur ? String(cur.body_key || "") : "");
  if (hasBody) await env.DEFECTS_R2.put(bodyKey, bodyJson, { httpMetadata: { contentType: "application/json; charset=utf-8", cacheControl: "private, no-store" } });
  const size = hasBody ? bodyJson.length : (cur ? Number(cur.body_size) || 0 : 0);
  if (cur) {
    await env.DB.prepare("UPDATE cmts_docs SET title = ?, folder = ?, meta = ?, rev = rev + 1, body_key = ?, body_size = ?, attachment_count = ?, deleted = 0, updated_at = ? WHERE id = ?").bind(title, folder, metaJson, bodyKey, size, attCount, now, id).run();
  } else {
    await env.DB.prepare("INSERT INTO cmts_docs (id, title, folder, meta, rev, body_key, body_size, attachment_count, deleted, created_at, updated_at) VALUES (?,?,?,?,1,?,?,?,0,?,?)").bind(id, title, folder, metaJson, bodyKey, size, attCount, now, now).run();
  }
  let rev = 1; try { const r = await env.DB.prepare("SELECT rev FROM cmts_docs WHERE id = ?").bind(id).first(); rev = Number(r && r.rev) || 1; } catch (e) {}
  try { await bumpSyncRev(env, ["cmts"]); } catch (e) {}
  await touchPcSync(env, ["docs"]);
  await gwInsertSyncLog(env, "cmts_docs", 1, "", "", cleanStr(b.client, 40) || "cmts", (cur ? "put " : "new ") + id + " rev " + rev);
  return jsonResp({ ok: true, id, rev, updatedAt: now, size, attachments: attCount, title, folder });
}
async function handleSyncDocDelete(request, env, id, body) {
  if (!(await ensureCmtsSchema(env))) return jsonResp({ ok: false, message: "문서 저장소를 사용할 수 없어요" }, 503);
  let cur = null; try { cur = await env.DB.prepare("SELECT * FROM cmts_docs WHERE id = ?").bind(id).first(); } catch (e) {}
  if (!cur) return jsonResp({ ok: true, id, deleted: 0, message: "이미 없는 문서예요" });
  const now = Date.now();
  try { await env.DB.prepare("UPDATE cmts_docs SET deleted = 1, rev = rev + 1, updated_at = ? WHERE id = ?").bind(now, id).run(); } catch (e) {}
  try {
    if (r2Ready(env)) {
      const prefix = `${CMTS_DOCS_R2_PREFIX}${id}/`;
      const lst = await env.DEFECTS_R2.list({ prefix, limit: 1000 });
      const keys = ((lst && lst.objects) || []).map((o) => o.key).filter(Boolean);
      if (keys.length) await env.DEFECTS_R2.delete(keys);
    }
  } catch (e) {}
  try { await bumpSyncRev(env, ["cmts"]); } catch (e) {}
  await touchPcSync(env, ["docs"]);
  await gwInsertSyncLog(env, "cmts_docs_delete", 1, "", "", cleanStr(body && body.client, 40) || "cmts", id);
  return jsonResp({ ok: true, id, deleted: 1, rev: (Number(cur.rev) || 0) + 1, updatedAt: now });
}
/* ---------- 2027-01-02.16: CORS — 웹 CMTS · 확장 · null(샌드박스)만 허용 ---------- */
function t4CorsHeaders(request) {
  const o = (request && request.headers && typeof request.headers.get === "function" ? request.headers.get("Origin") : "") || "";
  if (!o) return null;
  let ok = "";
  if (o === "https://cmts.rusicalis.workers.dev" || o === "null") ok = o;
  else if (/^(chrome-extension|whale-extension|moz-extension):\/\/[a-z0-9]{1,64}$/i.test(o)) ok = o;
  if (!ok) return null;
  return {
    "Access-Control-Allow-Origin": ok,
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Sync-Key, X-Admin-Pin-Hash, X-Team4-Client",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

export default {
  /* 2027-01-02.16: CORS 프리플라이트(OPTIONS 204) + 허용 Origin 응답에 CORS 헤더 부착 래퍼 */
  async fetch(request, env, ctx) {
    const cors = t4CorsHeaders(request);
    if (cors && request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const res = await this.__route(request, env, ctx);
    if (!cors || !res) return res;
    try {
      const h = new Headers(res.headers);
      for (const k of Object.keys(cors)) h.set(k, cors[k]);
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    } catch (e) { return res; }
  },
  async __route(request, env, ctx) {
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
          { src: "/apple-touch-icon-light.png?v=2026123114", sizes: "180x180", type: "image/png" },
          { src: "/apple-touch-icon-dark.png?v=2026123114", sizes: "180x180", type: "image/png" },
          { src: "/icon-light-512.png?v=2026123114", sizes: "512x512", type: "image/png", purpose: "any maskable" },
          { src: "/icon-dark-512.png?v=2026123114", sizes: "512x512", type: "image/png", purpose: "any maskable" }
        ]
      });
    }
    // 2026-12-31.14: 기본(apple-touch-icon.png · icon-512.png) = 라이트(실버) · 라이트/다크 전용 경로 추가
    if (p === "/apple-touch-icon.png" || p === "/apple-touch-icon-light.png") {
      return new Response(b64ToBytes(APPLE_ICON_B64), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
    }
    if (p === "/apple-touch-icon-dark.png") {
      return new Response(b64ToBytes(APPLE_ICON_DARK_B64), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
    }
    if (p === "/icon-512.png" || p === "/icon-light-512.png") {
      return new Response(b64ToBytes(ICON_512_B64), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
    }
    if (p === "/icon-dark-512.png") {
      return new Response(b64ToBytes(ICON_512_DARK_B64), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
    }

    if (p === "/api/data") {
      const [electroless, silver, settingsRaw, revInfo] = await Promise.all([
        getEl(env),
        getAg(env),
        env.CMTS_DATA ? env.CMTS_DATA.get("settings") : null,
        getSyncRev(env)
      ]);
      const settings = settingsRaw ? JSON.parse(settingsRaw) : { silver_default_m: 12, silver_dm2_divisor: 1.2, silver_default_rows: 10 };
      // 2026-12-30.16: 데이터와 함께 서버 rev 를 보낸다 — 클라이언트가 첫 렌더 전에 SYNC.rev 를 알아 초안 savedRev 를 정확히 비교한다
      // 2026-12-30.18: 최근 45일 로딩바 라인 확정 상태(lbConfirms)도 함께 보낸다
      const lbConfirms = await getLbConfirmMap(env, kstDateStr(Date.now() - 45 * 86400000));
      return jsonResp({ ok: true, electroless, silver, settings, rev: (revInfo && revInfo.rev) ? revInfo.rev : 0, lbConfirms });
    }

    // 2026-12-29.3: 실시간 동기화용 경량 리비전 — 15초 폴링은 이 작은 응답만 읽고, 값이 바뀌었을 때만 /api/data 를 다시 받는다.
    // 2026-12-30.5: 같은 폴링에 '입력 중' 목록(presence)도 함께 실어 보너스 요청 없이 인스턴트 감지한다.
    if (p === "/api/sync-rev" && request.method === "GET") {
      const r = await getSyncRev(env);
      const now = Date.now();
      const rows = await presenceActiveRows(env, now);
      return jsonResp({
        ok: true, rev: r.rev, updatedAt: r.updatedAt, serverNow: now,
        /* 2027-01-02.16: CMTS PC 업로드 시각 — 05:00 백업이 1초 안에 PC 업로드 여부를 판별 */
        lastPcSyncAt: r.lastPcSyncAt || 0, lastMesAt: r.lastMesAt || 0, lastChemAt: r.lastChemAt || 0, lastGwAt: r.lastGwAt || 0,
        lastDocsAt: r.lastDocsAt || 0, lastMonthlyAt: r.lastMonthlyAt || 0, lastLayoutAt: r.lastLayoutAt || 0,
        presence: rows.map((x) => ({ tab: x.tab, deviceId: x.device_id, name: String(x.name || ""), updatedAt: Number(x.updated_at) || 0, ageMs: Math.max(0, now - (Number(x.updated_at) || 0)) })),
      });
    }

    /* ---------- 2026-12-30.12: 페이지별 1인 편집 잠금 (D1 editing_presence · 12초 만료 · 본인 제외) ---------- */
    if (p === "/api/presence" && (request.method === "POST" || request.method === "PUT")) {
      const body = await request.json().catch(() => ({}));
      const tab = normPresenceTab(body && body.tab);
      const deviceId = normPresenceDevice((body && body.deviceId) || (body && body.device_id));
      if (!tab) return jsonResp({ ok: false, message: "탭 정보가 올바르지 않습니다" }, 400);
      if (!deviceId) return jsonResp({ ok: false, message: "기기 정보가 올바르지 않습니다" }, 400);
      const rawActive = body && body.active;
      const active = !(rawActive === false || rawActive === 0 || rawActive === "false" || rawActive === "0");
      if (!(await ensurePresenceSchema(env))) return jsonResp({ ok: false, message: "저장소를 사용할 수 없어요" }, 503);
      const now = Date.now();
      try {
        if (active) {
          const name = presenceNameOf(body && body.name);
          const staleBefore = now - PRESENCE_TTL_MS;
          // 다른 기기의 활성 잠금이 없을 때만 원자적으로 UPSERT (단일 SQL 문 — 경합 시 한쪽만 성공)
          const claimSql = "INSERT INTO editing_presence (tab, device_id, name, updated_at) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM editing_presence WHERE tab = ? AND device_id <> ? AND updated_at > ?) ON CONFLICT(tab, device_id) DO UPDATE SET name = excluded.name, updated_at = excluded.updated_at";
          let res = await env.DB.prepare(claimSql).bind(tab, deviceId, name, now, tab, deviceId, staleBefore).run();
          let changes = Number(res && res.meta && res.meta.changes) || 0;
          if (!changes) {
            let holderRow = await env.DB.prepare("SELECT tab, device_id, name, updated_at FROM editing_presence WHERE tab = ? AND device_id <> ? AND updated_at > ? ORDER BY updated_at DESC LIMIT 1").bind(tab, deviceId, staleBefore).first();
            if (!holderRow) {
              // 직전 잠금이 막 풀린 경합 — 한 번만 재시도
              res = await env.DB.prepare(claimSql).bind(tab, deviceId, name, now, tab, deviceId, staleBefore).run();
              changes = Number(res && res.meta && res.meta.changes) || 0;
              if (!changes) holderRow = await env.DB.prepare("SELECT tab, device_id, name, updated_at FROM editing_presence WHERE tab = ? AND device_id <> ? AND updated_at > ? ORDER BY updated_at DESC LIMIT 1").bind(tab, deviceId, staleBefore).first();
            }
            if (!changes) {
              const h = holderRow || { tab, device_id: "", name: "누군가", updated_at: now };
              const holder = { tab: h.tab || tab, deviceId: String(h.device_id || ""), name: presenceNameOf(h.name), updatedAt: Number(h.updated_at) || now, ageMs: Math.max(0, now - (Number(h.updated_at) || now)) };
              return jsonResp({ ok: false, locked: true, tab, active: true, holder, serverNow: now, ttlMs: PRESENCE_TTL_MS }, 200);
            }
          }
          if (Math.random() < 0.02) { try { await env.DB.prepare("DELETE FROM editing_presence WHERE updated_at < ?").bind(now - PRESENCE_SWEEP_MS).run(); } catch (e) {} }
        } else {
          await env.DB.prepare("DELETE FROM editing_presence WHERE tab = ? AND device_id = ?").bind(tab, deviceId).run();
        }
      } catch (e) {
        return jsonResp({ ok: false, message: "입력 상태를 저장하지 못했어요" }, 500);
      }
      return jsonResp({ ok: true, locked: false, tab, active, serverNow: now, ttlMs: PRESENCE_TTL_MS });
    }
    if (p === "/api/presence" && request.method === "GET") {
      const tab = normPresenceTab(url.searchParams.get("tab"));
      const deviceId = normPresenceDevice(url.searchParams.get("deviceId") || url.searchParams.get("device_id"));
      if (!tab) return jsonResp({ ok: false, message: "탭 정보가 올바르지 않습니다" }, 400);
      const now = Date.now();
      const rows = await presenceActiveRows(env, now);
      const list = rows
        .filter((r) => String(r.tab) === tab && String(r.device_id) !== deviceId)
        .map((r) => ({ tab: r.tab, deviceId: r.device_id, name: String(r.name || ""), updatedAt: Number(r.updated_at) || 0, ageMs: Math.max(0, now - (Number(r.updated_at) || 0)) }));
      const holder = list.length ? list.reduce((a, b) => (b.updatedAt > a.updatedAt ? b : a)) : null;
      return jsonResp({ ok: true, tab, serverNow: now, ttlMs: PRESENCE_TTL_MS, list, holder });
    }

    /* ---------- 2026-12-30.19: 💬 팀 채팅방 사진 서빙 (R2 chat/... — 불량 사진과 같은 방식) ---------- */
    if (p.startsWith("/api/chat/photo/") && request.method === "GET") {
      if (!r2Ready(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["R2"], message: "R2 저장소가 아직 연결되지 않았습니다" }, 503);
      let key = "";
      try { key = decodeURIComponent(p.slice("/api/chat/photo/".length)); } catch (e) { key = ""; }
      if (!/^chat\/[A-Za-z0-9_\-.\/]+$/.test(key) || key.includes("..")) return jsonResp({ ok: false, message: "잘못된 이미지 경로" }, 400);
      let obj = null;
      try { obj = await env.DEFECTS_R2.get(key); } catch (e) { obj = null; }
      if (!obj) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
      const meta = obj.httpMetadata || {};
      return new Response(obj.body, { headers: {
        "Content-Type": meta.contentType || guessImageType(key),
        "Cache-Control": meta.cacheControl || "public, max-age=31536000, immutable",
      } });
    }

    /* ---------- 2026-12-30.17: 💬 팀 채팅방 — 전 팀원이 읽고 보낸다 (PIN 없음 · 예약 메시지는 종전처럼 관리자 PIN 전용) ---------- */
    if (p === "/api/chat/messages" && request.method === "GET") {
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      try { if (!(await ensureChatSchema(env))) return jsonResp({ ok: false, message: "채팅 저장소를 사용할 수 없어요" }, 503); } catch (e) { return jsonResp({ ok: false, message: "채팅 저장소를 사용할 수 없어요" }, 503); }
      const numQ = (k) => { const raw = url.searchParams.get(k); const n = Number(raw); return (raw !== null && raw !== "" && Number.isFinite(n) && n > 0) ? Math.round(n) : 0; };
      const afterId = numQ("after_id"), beforeId = numQ("before_id");
      const limit = Math.max(1, Math.min(200, Math.round(Number(url.searchParams.get("limit")) || 60)));
      let messages = [];
      try { messages = await readChatMessages(env, { after_id: afterId, before_id: beforeId, limit }); }
      catch (e) { return jsonResp({ ok: false, message: "채팅을 불러오지 못했어요" }, 500); }
      let latestId = 0, hasMore = false;
      try {
        const maxRow = await env.DB.prepare("SELECT MAX(id) AS m FROM team_chat_messages").first();
        latestId = Number((maxRow && maxRow.m) || 0);
        if (!afterId && messages.length === limit) {
          const older = await env.DB.prepare("SELECT id FROM team_chat_messages WHERE id < ? LIMIT 1").bind(messages[0].id).first();
          hasMore = !!(older && older.id);
        }
      } catch (e) {}
      return jsonResp({ ok: true, messages, latestId, hasMore, serverNow: Date.now() });
    }
    if (p === "/api/chat/messages" && request.method === "POST") {
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      try { if (!(await ensureChatSchema(env))) return jsonResp({ ok: false, message: "채팅 저장소를 사용할 수 없어요" }, 503); } catch (e) { return jsonResp({ ok: false, message: "채팅 저장소를 사용할 수 없어요" }, 503); }
      const body = await request.json().catch(() => ({}));
      const author = cleanStr(body && body.author, 30);
      if (!author) return jsonResp({ ok: false, message: "옵션 → 내 이름을 먼저 설정해 주세요" }, 400);
      const text = cleanStr(body && body.body, CHAT_BODY_MAX);
      // 2026-12-30.19: 사진 첨부(최대 4장) — 사진만 보내도 되고 사진+내용도 된다
      const parsedPhotos = parsePhotoPayload(body && body.photos);
      if (parsedPhotos.error) return jsonResp({ ok: false, message: parsedPhotos.error }, 400);
      const photoImgs = parsedPhotos.photos;
      if (!text && !photoImgs.length) return jsonResp({ ok: false, message: "메시지 내용이나 사진을 첨부해 주세요" }, 400);
      if (photoImgs.length && !r2Ready(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["R2"], message: "R2 저장소가 아직 연결되지 않았습니다" }, 503);
      const rawClient = String((body && body.clientId) || "").trim();
      const clientId = /^[A-Za-z0-9_-]{6,80}$/.test(rawClient) ? rawClient : "";
      const senderId = cleanStr(body && body.senderId, 64);
      if (clientId) {
        const dup = await env.DB.prepare("SELECT * FROM team_chat_messages WHERE client_id = ? ORDER BY id ASC LIMIT 1").bind(clientId).first().catch(() => null);
        if (dup) return jsonResp({ ok: true, duplicate: true, message: chatRowToJson(dup), pushed: false });
      }
      let replyToId = null, replyToAuthor = "", replyToText = "";
      const rid = Number(body && body.replyToId);
      if (Number.isFinite(rid) && rid > 0) {
        const orig = await env.DB.prepare("SELECT * FROM team_chat_messages WHERE id = ?").bind(Math.round(rid)).first().catch(() => null);
        if (orig) {
          replyToId = Number(orig.id);
          replyToAuthor = cleanStr(orig.author, 30);
          // 2026-12-30.19: 사진 메시지 답장 인용 — 사진이 있으면 "📷 사진" (+ 내용 요약)
          const origBody = String(orig.body || "");
          const origHasPhotos = parsePhotoKeys(orig.photos_json).length > 0;
          const quoteSrc = origHasPhotos ? (origBody.trim() ? ("📷 사진 · " + origBody.trim()) : "📷 사진") : origBody;
          replyToText = truncateText(quoteSrc, CHAT_REPLY_SNIPPET);
        }
      }
      // 2026-12-30.19: 사진을 R2(chat/YYYY/MM/...)에 저장
      let photoKeys = [];
      if (photoImgs.length) {
        try { photoKeys = await storePhotosR2(env, "chat", photoImgs); }
        catch (e) { return jsonResp({ ok: false, message: "사진 저장(R2) 실패: " + String((e && e.message) || e) }, 502); }
      }
      const createdAt = new Date().toISOString();
      let ins;
      try {
        ins = await env.DB.prepare("INSERT INTO team_chat_messages (author, body, client_id, sender_id, reply_to_id, reply_to_author, reply_to_text, photos_json, created_at) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(author, text, clientId, senderId, replyToId, replyToAuthor, replyToText, JSON.stringify(photoKeys), createdAt).run();
      } catch (e) {
        if (photoKeys.length) { try { await env.DEFECTS_R2.delete(photoKeys); } catch (e2) {} }
        return jsonResp({ ok: false, message: "메시지를 저장하지 못했어요" }, 500);
      }
      const id = Number(ins && ins.meta && ins.meta.last_row_id) || 0;
      const row = id ? await env.DB.prepare("SELECT * FROM team_chat_messages WHERE id = ?").bind(id).first() : null;
      const msg = chatRowToJson(row) || { id, author, body: text, client_id: clientId, sender_id: senderId, reply_to_id: replyToId, reply_to_author: replyToAuthor, reply_to_text: replyToText, photos: photoKeys.map((k) => ({ key: k, url: chatPhotoUrl(k) })), created_at: createdAt };
      if (id && id % 50 === 0) {
        try { await env.DB.prepare("DELETE FROM team_chat_messages WHERE id NOT IN (SELECT id FROM team_chat_messages ORDER BY id DESC LIMIT ?)").bind(CHAT_KEEP_MAX).run(); } catch (e) {}
      }
      // 알림 발송: 응답을 막지 않고 waitUntil 로 병렬 발송(보낸 사람 기기 endpoint · deviceKey 제외)
      const excludeEndpoint = String((body && body.excludeEndpoint) || "").trim();
      const rawDevKey = String((body && body.excludeDeviceKey) || "").trim();
      const pushTask = (async () => {
        try {
          const excludeDeviceKeyHash = rawDevKey ? await sha256Hex(rawDevKey) : "";
          return await sendChatPush(env, msg, { excludeEndpoint, excludeDeviceKeyHash });
        } catch (e) { return { targetCount: 0, sent: 0, failed: 0 }; }
      })();
      if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(pushTask);
      else await pushTask;
      return jsonResp({ ok: true, message: msg });
    }

    /* ---------- 2026-12-31.17: 📝 '나에게' 분할 방 — 관리자 PIN 전용 · self_chat_messages 별도 표 · 푸시는 role === "admin" 기기로만 ---------- */
    if (p.startsWith("/api/self-chat/photo/") && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!r2Ready(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["R2"], message: "R2 저장소가 아직 연결되지 않았습니다" }, 503);
      let key = "";
      try { key = decodeURIComponent(p.slice("/api/self-chat/photo/".length)); } catch (e) { key = ""; }
      if (!key.startsWith("selfchat/") || key.includes("..") || !/^selfchat\/[A-Za-z0-9_\-.\/]+$/.test(key)) return jsonResp({ ok: false, message: "잘못된 이미지 경로" }, 400);
      let obj = null;
      try { obj = await env.DEFECTS_R2.get(key); } catch (e) { obj = null; }
      if (!obj) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
      const meta = obj.httpMetadata || {};
      return new Response(obj.body, { headers: { "Content-Type": meta.contentType || guessImageType(key), "Cache-Control": "private, no-store" } });
    }
    if (p === "/api/self-chat" && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      try { if (!(await ensureSelfChatSchema(env))) return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); } catch (e) { return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); }
      const numQ = (k) => { const raw = url.searchParams.get(k); const n = Number(raw); return (raw !== null && raw !== "" && Number.isFinite(n) && n > 0) ? Math.round(n) : 0; };
      const afterId = numQ("after_id"), beforeId = numQ("before_id");
      const limit = Math.max(1, Math.min(200, Math.round(Number(url.searchParams.get("limit")) || 60)));
      let messages = [];
      try { messages = await readSelfChatMessages(env, { after_id: afterId, before_id: beforeId, limit }); }
      catch (e) { return jsonResp({ ok: false, message: "나에게 메시지를 불러오지 못했어요" }, 500); }
      let latestId = 0, hasMore = false;
      try {
        const maxRow = await env.DB.prepare("SELECT MAX(id) AS m FROM self_chat_messages").first();
        latestId = Number((maxRow && maxRow.m) || 0);
        if (!afterId && messages.length === limit) {
          const older = await env.DB.prepare("SELECT id FROM self_chat_messages WHERE id < ? LIMIT 1").bind(messages[0].id).first();
          hasMore = !!(older && older.id);
        }
      } catch (e) {}
      // 2026-12-31.19: 미확인 메모 수(확인 버튼 전까지 배지 유지) — 관리자 PIN 요청에만 내려준다
      const unackedCount = await countSelfUnacked(env);
      return jsonResp({ ok: true, messages, latestId, hasMore, unackedCount, serverNow: Date.now() });
    }
    // 2026-12-31.19: '확인' 버튼 — 미확인 '나에게' 메모를 전부 확인 처리(acked_at=now) · 관리자 PIN 필수(라인장·팀원 401)
    if (p === "/api/self-chat/ack" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      try { if (!(await ensureSelfChatSchema(env))) return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); } catch (e) { return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); }
      const ackedAt = Date.now();
      let acked = 0;
      try {
        const r = await env.DB.prepare("UPDATE self_chat_messages SET acked_at = ? WHERE acked_at = 0").bind(ackedAt).run();
        acked = Number((r && r.meta && r.meta.changes) || 0);
      } catch (e) { return jsonResp({ ok: false, message: "확인 처리하지 못했어요" }, 500); }
      return jsonResp({ ok: true, acked, ackedAt, unackedCount: 0 });
    }
    if (p === "/api/self-chat" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      try { if (!(await ensureSelfChatSchema(env))) return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); } catch (e) { return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); }
      const text = cleanStr(body && body.body, SELF_CHAT_BODY_MAX);
      const parsedPhotos = parsePhotoPayload(body && body.photos);
      if (parsedPhotos.error) return jsonResp({ ok: false, message: parsedPhotos.error }, 400);
      const photoImgs = parsedPhotos.photos;
      if (!text && !photoImgs.length) return jsonResp({ ok: false, message: "메시지 내용이나 사진을 첨부해 주세요" }, 400);
      if (photoImgs.length && !r2Ready(env)) return jsonResp({ ok: false, code: "STORAGE_NOT_READY", missing: ["R2"], message: "R2 저장소가 아직 연결되지 않았습니다" }, 503);
      let replyToId = null, replyToText = "";
      const rid = Number(body && body.replyToId);
      if (Number.isFinite(rid) && rid > 0) {
        const orig = await env.DB.prepare("SELECT * FROM self_chat_messages WHERE id = ?").bind(Math.round(rid)).first().catch(() => null);
        if (orig) {
          replyToId = Number(orig.id);
          const origBody = String(orig.body || "");
          const origHasPhotos = parsePhotoKeys(orig.photos_json).length > 0;
          const quoteSrc = origHasPhotos ? (origBody.trim() ? ("📷 사진 · " + origBody.trim()) : "📷 사진") : origBody;
          replyToText = truncateText(quoteSrc, SELF_CHAT_REPLY_SNIPPET);
        }
      }
      let photoKeys = [];
      if (photoImgs.length) {
        try { photoKeys = await storeSelfChatPhotosR2(env, photoImgs); }
        catch (e) { return jsonResp({ ok: false, message: "사진 저장(R2) 실패: " + String((e && e.message) || e) }, 502); }
      }
      // 알림 받기 기본 ON — false/0/'false'/'0' 일 때만 조용한 메모(푸시 0)
      const np = body ? body.notifyPush : undefined;
      const notifyPush = !(np === false || np === 0 || np === "0" || np === "false" || np === "off");
      const createdAt = new Date().toISOString();
      // 2026-12-31.19: 알림 받기 메모는 acked_at=0(미확인 → 배지 +1 · 확인 버튼 전까지 유지) · 조용한 메모는 저장 시점에 확인 처리(배지 0)
      const ackedAt = notifyPush ? 0 : Date.now();
      let ins;
      try {
        ins = await env.DB.prepare("INSERT INTO self_chat_messages (body, photos_json, reply_to_id, reply_to_text, notify_push, acked_at, created_at) VALUES (?,?,?,?,?,?,?)")
          .bind(text, JSON.stringify(photoKeys), replyToId, replyToText, notifyPush ? 1 : 0, ackedAt, createdAt).run();
      } catch (e) {
        if (photoKeys.length) { try { await env.DEFECTS_R2.delete(photoKeys); } catch (e2) {} }
        return jsonResp({ ok: false, message: "메시지를 저장하지 못했어요" }, 500);
      }
      const id = Number(ins && ins.meta && ins.meta.last_row_id) || 0;
      const row = id ? await env.DB.prepare("SELECT * FROM self_chat_messages WHERE id = ?").bind(id).first() : null;
      const msg = selfChatRowToJson(row) || { id, body: text, photos: photoKeys.map((k) => ({ key: k, url: selfChatPhotoUrl(k) })), reply_to_id: replyToId, reply_to_text: replyToText, notify_push: notifyPush ? 1 : 0, acked_at: ackedAt, created_at: createdAt };
      if (id && id % 50 === 0) {
        try { await env.DB.prepare("DELETE FROM self_chat_messages WHERE id NOT IN (SELECT id FROM self_chat_messages ORDER BY id DESC LIMIT ?)").bind(SELF_CHAT_KEEP_MAX).run(); } catch (e) {}
      }
      // 알림: 관리자(role === "admin") 기기 전부 — 2026-12-31.19 부터 보낸 기기(endpoint·deviceKey)도 제외하지 않는다(화면을 보고 있어도·보낸 기기여도 무조건 도착)
      //   라인장·일반 팀원 절대 제외 · 공개 공지(push_history)에 기록하지 않음
      if (notifyPush) {
        const pushText = Array.isArray(msg.photos) && msg.photos.length ? (text ? ("📷 사진 · " + text) : "📷 사진") : text;
        const pushBody = ((replyToId ? ("↩ " + truncateText(replyToText, 40) + " · ") : "") + pushText).slice(0, 500);
        const pushTask = (async () => {
          try {
            return await sendMemberOnly(env, "📝 나에게", pushBody, { tag: "team4-self-" + id, url: "/?tab=chat&room=self", type: "self_chat", selfId: id, chatId: id }, { onlyAdmin: true });
          } catch (e) { return { sent: 0, failed: 0 }; }
        })();
        if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(pushTask);
        else await pushTask;
      }
      // 2026-12-31.19: 미확인 수를 응답에 함께 — 보낸 직후 배지 즉시 +1(notifyPush ON) / 조용한 메모는 변화 없음
      const unackedCount = await countSelfUnacked(env);
      return jsonResp({ ok: true, message: msg, pushed: notifyPush, unackedCount });
    }
    const selfChatM = /^\/api\/self-chat\/(\d+)$/.exec(p);
    if (selfChatM && request.method === "DELETE") {
      const id = Number(selfChatM[1]);
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      try { if (!(await ensureSelfChatSchema(env))) return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); } catch (e) { return jsonResp({ ok: false, message: "나에게 저장소를 사용할 수 없어요" }, 503); }
      const row = await env.DB.prepare("SELECT * FROM self_chat_messages WHERE id = ?").bind(id).first().catch(() => null);
      if (!row) return jsonResp({ ok: false, message: "메시지를 찾을 수 없어요" }, 404);
      await env.DB.prepare("DELETE FROM self_chat_messages WHERE id = ?").bind(id).run();
      const keys = parsePhotoKeys(row.photos_json);
      if (keys.length && r2Ready(env)) { try { await env.DEFECTS_R2.delete(keys); } catch (e) {} }
      return jsonResp({ ok: true, deleted: id });
    }

    // 2026-12-29.9: 공지 팝업(알림 · 업데이트) — 로그인·PIN 없이 읽기 전용(팀원·라인장·관리자 모두 같은 목록)
    // 2026-12-31.19: 관리자 PIN 해시(X-Admin-Pin-Hash)가 맞는 요청에만 '나에게' 미확인 수(unackedCount)를 함께 내려준다 — 비관리자·무PIN 응답에는 이 필드가 없다
    if (p === "/api/notices" && request.method === "GET") {
      const payload = await buildNoticesPayload(env, url.searchParams);
      try { if (await isAdminPin(request, env)) payload.unackedCount = await countSelfUnacked(env); } catch (e) {}
      return jsonResp(payload);
    }

    if (p === "/api/settings" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const settings = {
        silver_default_m: Math.max(1, Number(body.silver_default_m) || 12),
        silver_dm2_divisor: Math.max(0.1, Number(body.silver_dm2_divisor) || 1.2),
        silver_default_rows: Math.min(50, Math.max(1, Math.round(Number(body.silver_default_rows) || 10)))
      };
      if (env.CMTS_DATA) await env.CMTS_DATA.put("settings", JSON.stringify(settings));
      await bumpSyncRev(env, []);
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
      // 공표/작표 (기존 데이터·평균 계산에 영향 없음) — 2026-12-30.1: 당일뿐 아니라 과거 날짜 기록도 수정할 수 있게 docs[] 배열 지원
      //  · body.doc = { date, ag:{gongpyo,jakpyo}, el:{gongpyo,jakpyo} } (구버전 호환) · body.docs = [ {date, ag, el}, ... ]
      const docList = [];
      if (body.doc && typeof body.doc === "object" && dateOk(String(body.doc.date || "").trim())) docList.push(body.doc);
      if (Array.isArray(body.docs)) for (const d of body.docs) if (d && typeof d === "object" && dateOk(String(d.date || "").trim())) docList.push(d);
      const docDates = [];
      if (docList.length) {
        const normDoc = (d) => ({ gongpyo: clampLb(d && d.gongpyo), jakpyo: clampLb(d && d.jakpyo) });
        if (!ag.loadingBarsDoc || typeof ag.loadingBarsDoc !== "object" || Array.isArray(ag.loadingBarsDoc)) ag.loadingBarsDoc = {};
        if (!el.loadingBarsDoc || typeof el.loadingBarsDoc !== "object" || Array.isArray(el.loadingBarsDoc)) el.loadingBarsDoc = {};
        for (const dd of docList) {
          const docDate = String(dd.date).trim();
          if (docDates.includes(docDate)) continue;
          docDates.push(docDate);
          const agDoc = normDoc(dd.ag);
          const elDoc = normDoc(dd.el);
          if (agDoc.gongpyo || agDoc.jakpyo) ag.loadingBarsDoc[docDate] = agDoc; else delete ag.loadingBarsDoc[docDate];
          if (elDoc.gongpyo || elDoc.jakpyo) el.loadingBarsDoc[docDate] = elDoc; else delete el.loadingBarsDoc[docDate];
        }
      }
      const docTouched = docDates.length > 0;
      /* 2026-12-31.22: 변경 감사 로그용 — 바뀌기 전 로딩바 수 스냅샷(best-effort) */
      const auditDates = [];
      const auditPushDate = (d) => { const v = String(d || "").trim(); if (dateOk(v) && !auditDates.includes(v)) auditDates.push(v); };
      for (const it of silverList) auditPushDate(it && it.date);
      for (const it of elList) auditPushDate(it && it.date);
      for (const dd of docDates) auditPushDate(dd);
      if (body.confirm === "silver" || body.confirm === "electroless") auditPushDate(kstDateStr());
      const auditBeforeLb = {};
      for (const d of auditDates) { const st0 = loadingBarDayStatus(ag, el, d); auditBeforeLb[d] = { silver: Math.max(0, Math.round(Number(st0.silver && st0.silver.total) || 0)), electroless: Math.max(0, Math.round(Number(st0.electroless && st0.electroless.total) || 0)) }; }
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
      // 2026-12-30.18: 일반 저장(자동·수동 저장 버튼·예비 저장)은 서버 저장만 — 푸시 0건.
      //  · body.confirm === 'silver' | 'electroless' (로딩바 [은도금 확정]/[무전해 확정] 버튼) 일 때만 오늘(KST) 그 라인을 확정으로 기록하고
      //    관리자·라인장(role === 'admin' | 'lead' · 현재 2대)에게 즉시 Web Push 를 보낸다 (1라인 확정 → 확정/미확정 함께 · 양라인 확정 → 둘 다 확정으로 재알림 · 재확정 시 최신 값으로 재발송).
      if (env.CMTS_DATA && (silverList.length || docTouched)) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
      if (env.CMTS_DATA && (elList.length || docTouched)) await env.CMTS_DATA.put("electroless", JSON.stringify(el));
      await bumpSyncRev(env, ["lb"]);
      const todayK = kstDateStr();
      const confirmLine = (body.confirm === "silver" || body.confirm === "electroless") ? body.confirm : "";
      let confirmState = null, confirmPush = null, confirmAuditSummary = "";
      if (confirmLine) {
        const confirmedBy = cleanStr(body.confirmBy, 20);
        const st = loadingBarDayStatus(ag, el, todayK);
        const snapped = st[confirmLine] || { total: 0, parts: null, has: false };
        const savedConfirm = await setLbConfirm(env, todayK, confirmLine, confirmedBy, { total: snapped.total, parts: snapped.parts || null });
        const cmap = await getLbConfirmMap(env, todayK);
        confirmState = (cmap && cmap[todayK]) || {};
        if (savedConfirm) confirmPush = await notifyLoadingBarConfirm(env, todayK, confirmState, st, confirmLine, confirmedBy);
        confirmAuditSummary = "로딩바 " + todayK + " " + (confirmLine === "silver" ? "은도금" : "무전해") + " 확정 " + Math.max(0, Math.round(Number(snapped.total) || 0)) + "개" + (confirmedBy ? " · " + confirmedBy : "");
      }
      /* 2026-12-31.22: 로딩바 저장·확정 감사 로그(best-effort · 실제로 바뀐 경우만) */
      try {
        const segs = [];
        const afterLb = {};
        for (const d of auditDates) {
          const st2 = loadingBarDayStatus(ag, el, d);
          const b0 = auditBeforeLb[d] || { silver: 0, electroless: 0 };
          const a0 = { silver: Math.max(0, Math.round(Number(st2.silver && st2.silver.total) || 0)), electroless: Math.max(0, Math.round(Number(st2.electroless && st2.electroless.total) || 0)) };
          afterLb[d] = a0;
          if (b0.silver !== a0.silver || b0.electroless !== a0.electroless) segs.push(d + " 은도금 " + b0.silver + "→" + a0.silver + " · 무전해 " + b0.electroless + "→" + a0.electroless);
        }
        let lbSummary = confirmAuditSummary;
        if (segs.length) lbSummary = lbSummary ? (lbSummary + " / " + segs.join(" · ")) : ("로딩바 " + segs.join(" · "));
        else if (!lbSummary && docTouched) lbSummary = "로딩바 " + docDates[0] + " 공표·작표 저장";
        if (lbSummary) await recordAudit(env, request, body, { action: "update", target: "loadingbar", targetId: auditDates.slice(0, 4).join(","), summary: lbSummary, before: auditBeforeLb, after: afterLb });
      } catch (e) {}
      const lbConfirms = await getLbConfirmMap(env, kstDateStr(Date.now() - 45 * 86400000));
      return jsonResp({ ok: true, silver: ag, electroless: el, saveMode: "auto", lbConfirms, confirm: confirmState, push: confirmPush, saved: { silver: silverList.length, electroless: elList.length, docDate: docDates[0] || null } });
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
      // 2026-12-30.1: 자동 저장(mode:'set') — 같은 날짜 entry를 누적이 아니라 현재 입력값으로 '대입'으로 덮어씁니다.
      //  · edit_index 가 있으면 그 기록을 수정(과거 기록 포함) · 같은 날짜 entry 가 마지막 bath_reset 뒤에 있으면 그 기록을 수정, 없으면 새 entry 생성
      //  · bath_reset 체크 → 새 건욕 기록 추가 후 새 entry · body.auto === true → 푸시 알림 없음
      if (String(body.mode || "").trim().toLowerCase() === "set") {
        const toNumOrNull = (v) => (v === null || v === undefined || String(v).trim() === "") ? null : (Number.isFinite(Number(v)) ? Number(v) : null);
        const a1 = toNumOrNull(body.a1_add), a2 = toNumOrNull(body.a2_add), a3 = toNumOrNull(body.a3_add), um = toNumOrNull(body.um_10min);
        const dailyIn = toNumOrNull(body.daily_add);
        const daily = dailyIn !== null ? dailyIn : ((a1 || 0) + (a2 || 0) + (a3 || 0));
        const anyVal = a1 !== null || a2 !== null || a3 !== null || um !== null || dailyIn !== null;
        const editIdxOk = Number.isInteger(body.edit_index) && recs[body.edit_index] && recs[body.edit_index].type === "entry";
        const didReset = body.bath_reset === true || body.bath_reset === 1 || body.bath_reset === "true";
        let targetIdx = editIdxOk ? body.edit_index : -1;
        if (targetIdx < 0 && didReset) {
          let maxBath = 1;
          for (const r of recs) if (r.type === "bath_reset") maxBath = Math.max(maxBath, r.bath || 1);
          recs.push({ type: "bath_reset", bath: maxBath + 1, date: dateStr, full_date: dateStr, label: "건욕" });
        } else if (targetIdx < 0) {
          const idx = recs.findLastIndex(r => r.type === "entry" && (r.full_date === dateStr || (!r.full_date && r.date === mmdd && Number(dateStr.slice(0, 4)) === 2026)));
          const resetAfter = idx >= 0 ? recs.slice(idx + 1).some(r => r.type === "bath_reset") : false;
          if (idx >= 0 && !resetAfter) targetIdx = idx;
        }
        if (targetIdx >= 0) {
          const r = recs[targetIdx];
          r.date = mmdd; r.full_date = dateStr; r.month = Number(dateStr.slice(5, 7)); r.day = Number(dateStr.slice(8, 10));
          r.a1_add = a1; r.a2_add = a2; r.a3_add = a3;
          r.daily_add = daily || null; r.um_10min = um;
          if ("loadingBars" in body) r.loadingBars = lbVal;
        } else if (anyVal) {
          recs.push({ type: "entry", bath: 1, date: mmdd, full_date: dateStr, month: Number(dateStr.slice(5, 7)), day: Number(dateStr.slice(8, 10)), a1_add: a1, a2_add: a2, a3_add: a3, daily_add: daily || null, cum_add: 0, turns: 0, count: 0, um_10min: um, loadingBars: hasLB ? lbVal : null });
        } else if (!didReset) {
          return jsonResp({ ok: true, electroless: el, saved: 0, mode: "set" });
        }
        el.records = recs;
        recalcEl(el);
        if (env.CMTS_DATA) await env.CMTS_DATA.put("electroless", JSON.stringify(el));
        await bumpSyncRev(env, ["lb"]);
        // 2026-12-30.2: 무전해 저장은 푸시 알림 없음 — 저장 시 알림은 로딩바 페이지 저장 버튼(PUT /api/loading-bars 수동)으로만 제한
        return jsonResp({ ok: true, electroless: el, saved: 1, mode: "set" });
      }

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
      await bumpSyncRev(env, ["lb"]);
      // 2026-12-30.2: 무전해 저장은 푸시 알림 없음 — 저장 시 알림은 로딩바 페이지 저장 버튼(PUT /api/loading-bars 수동)으로만 제한
      return jsonResp({ ok: true, electroless: el });
    }

    if (p === "/api/silver" && (request.method === "POST" || request.method === "PUT")) {
      const body = await request.json().catch(() => ({}));
      const dateStr = String(body.date || "").trim();
      const settingsRaw = env.CMTS_DATA ? await env.CMTS_DATA.get("settings") : null;
      const settings = settingsRaw ? JSON.parse(settingsRaw) : { silver_default_m: 12, silver_dm2_divisor: 1.2, silver_default_rows: 10 };
      const defM = Number(settings.silver_default_m) || 12;
      const dmDiv = Number(settings.silver_dm2_divisor) || 1.2;

      // 2026-12-29.5: dm² 입력 → A = dm² × 전류밀도(cd), Ah = A × h / 60.
      // dm² 가 없고 A 만 오는 예전 클라이언트/레거시 요청은 기존 방식(A → dm² = A / cd) 그대로 계산한다.
      const rawItems = Array.isArray(body.items) ? body.items : [{ a: body.a, dm2: body.dm2, m: body.m, qty: body.qty, slot: body.slot, cd: body.cd }];
      const validItems = [];
      for (const it of rawItems) {
        const m = (it.m === null || it.m === undefined || it.m === "") ? defM : Number(it.m);
        if (!m || m <= 0) continue;
        // 2026-12-29.3: 칸마다 저장 시점의 h(분)·전류밀도(dm² 계수)를 그 값으로 고정 저장한다.
        // 행이 자기 자신의 cd 를 보내면 그 값을 쓰고(기존 기록 보존), 새 빈 칸만 현재 옵션 기본값(dmDiv)을 쓴다.
        const cdRaw = it.cd;
        const cdIn = (cdRaw === null || cdRaw === undefined || cdRaw === "") ? NaN : Number(cdRaw);
        const cd = (Number.isFinite(cdIn) && cdIn > 0) ? Math.round(cdIn * 10000) / 10000 : dmDiv;
        const qty = (it.qty !== null && it.qty !== undefined && it.qty !== "") ? Number(it.qty) : null;
        const dm2In = (it.dm2 === null || it.dm2 === undefined || it.dm2 === "") ? NaN : Number(it.dm2);
        const aIn = (it.a === null || it.a === undefined || it.a === "") ? NaN : Number(it.a);
        let a, dm2;
        if (Number.isFinite(dm2In) && dm2In > 0) {
          // 입력 = dm² → A 를 계산 (2026-12-30.2: A 는 정수까지만 — Math.round)
          // 2026-12-30.11: 새 클라이언트는 dm² 도 Math.round 정수로 보낸다 — 여기서는 받은 dm² 를 소수 2자리 그대로 보관(과거 소수점 기록 무손실·구버전 클라이언트 호환)
          a = Math.round(dm2In * cd);
          dm2 = Math.round(dm2In * 100) / 100;
        } else if (Number.isFinite(aIn) && aIn > 0) {
          // 레거시(A 입력) 호환 — A 정수 유지 · dm² 는 소수 2자리 보관(기존 기록 보존)
          a = Math.round(aIn);
          dm2 = Math.round((a / cd) * 100) / 100;
        } else continue;
        if (!(a > 0)) continue;
        // 구분(오전/오후/잔업) 보존, 없으면 오전
        const ah = Math.round((a * m / 60) * 10000) / 10000;
        const slot = (it.slot === "pm" || it.slot === "ot") ? it.slot : "am";
        validItems.push({ a, m, ah, dm2, qty, slot, cd });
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
        const drev = await bumpSyncRev(env, ["lb"]);
        return jsonResp({ ok: true, silver: ag, added: 0, rev: (drev && drev.rev) ? drev.rev : undefined });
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
      const srev = await bumpSyncRev(env, ["lb"]);
      // 2026-12-30.2: 은도금 Ah 저장은 자동 저장이든 수동 저장 버튼이든 푸시 알림 0건 — 저장 알림은 로딩바 페이지 저장 버튼으로만
      // 2026-12-30.16: 저장 후 서버 rev 를 같이 돌려준다 — 클라이언트가 바로 반영해 초안·동기화 판정이 정확해진다
      return jsonResp({ ok: true, silver: ag, added: validItems.length, rev: (srev && srev.rev) ? srev.rev : undefined });
    }

    /* ---------- Web Push API (관리자 PIN 해시 필요 · KV 고정 키만 사용) ---------- */
    /* ---------- 🚨 긴급 사이렌 (누구나 호출 · 전 팀원(관리자·라인장·일반)에게 즉시 병렬 발송 · 60초 쿨다운) ---------- */
    // 2026-12-29.3: "회장님 출몰" — 최소 지연을 위해 Urgency:high · TTL:60 · 병렬 발송 · 기록/상태 저장은 응답 뒤 waitUntil
    if (p === "/api/push/siren" && request.method === "POST") {
      try {
        // 2026-12-29.4: 누른 사람 이름(옵션 '내 이름')이 있으면 본문에 붙인다 — "회장님 출몰 · <이름>", 없으면 기존 "회장님 출몰"
        const body = await request.json().catch(() => ({}));
        const senderName = cleanStr(body && body.senderName, 30);
        const cfg = await getPushConfig(env);
        if (cfg.enabled === false) return jsonResp({ ok: false, message: "알림이 꺼져 있어요" }, 503);
        const SIREN_COOLDOWN_MS = 60 * 1000;
        const now = Date.now();
        const last = await getNotifyState(env, "siren:last");
        const lastAt = Number(last && last.at) || 0;
        if (lastAt && now - lastAt < SIREN_COOLDOWN_MS) {
          const retryAfterSec = Math.max(1, Math.ceil((SIREN_COOLDOWN_MS - (now - lastAt)) / 1000));
          return jsonResp({ ok: false, cooldown: true, retryAfterSec, message: "🚨 긴급 알림은 1분에 한 번만 보낼 수 있어요 · " + retryAfterSec + "초 후에 다시" }, 429);
        }
        // 2026-12-29.16: "회장님 출몰" 긴급 알림 발송 대상을 전 팀원(관리자·라인장·일반)으로 변경 — 모든 활성 구독 기기
        const targets = await readPushSubs(env);
        if (!targets.length) return jsonResp({ ok: false, message: "전 팀원 알림 구독이 없어요" }, 400);
        // 2026-12-31.5: "회장님 출몰" 은 2회 · 10초 간격 — 1차 즉시, 2차 10초 뒤(ctx.waitUntil 로 재발송)
        // 태그를 siren-1-<ts> / siren-2-<ts> 로 달리해 iOS·Android·워치가 두 알림을 모두 표시(덮어쓰기·합치기 방지)한다.
        const payload = {
          title: "🚨 긴급 알림",
          body: senderName ? ("회장님 출몰 · " + senderName) : "회장님 출몰",
          url: "/",
          tag: "team4-siren-1-" + now,
          icon: "/icon-512.png?v=2026123114", badge: "/icon-512.png?v=2026123114",
          type: "siren",
        };
        const results = await sendPushToSubsParallel(env, targets, payload, { ttl: 60, urgency: "high" });
        const sent = results.filter((r) => r.ok).length;
        if (!sent) return jsonResp({ ok: false, message: "긴급 알림 전송에 실패했어요" }, 502);
        // 2차 지연: 기본 10초 — 테스트에서는 env.SIREN_SECOND_DELAY_MS 로 짧게 덮어쓴다
        const secondDelayMs = (env && env.SIREN_SECOND_DELAY_MS !== undefined && Number.isFinite(Number(env.SIREN_SECOND_DELAY_MS)))
          ? Math.max(0, Number(env.SIREN_SECOND_DELAY_MS)) : 10000;
        // 기록·쿨다운 상태는 응답을 막지 않고 뒤에서 저장 + 10초 뒤 2차 재발송
        const tail = (async () => {
          try { await setNotifyState(env, "siren:last", { at: now, sent, secondAt: now + secondDelayMs }); } catch (e) {}
          try { await addPushHistory(env, { kind: "siren", title: payload.title, body: payload.body, sent, failed: results.length - sent, excluded_admin: 0, member_count: 0 }); } catch (e) {}
          try {
            await new Promise((r) => setTimeout(r, secondDelayMs));
            // 2026-12-29.16: 2차 재발송도 전 팀원(관리자·라인장·일반) 구독 기기 전부
            const targets2 = await readPushSubs(env);
            if (targets2.length) {
              const payload2 = Object.assign({}, payload, { tag: "team4-siren-2-" + (now + secondDelayMs) });
              const res2 = await sendPushToSubsParallel(env, targets2, payload2, { ttl: 60, urgency: "high" });
              const sent2 = res2.filter((r) => r.ok).length;
              try { await addPushHistory(env, { kind: "siren", title: payload2.title, body: payload2.body + " · 2차 재발송", sent: sent2, failed: res2.length - sent2, excluded_admin: 0, member_count: 0 }); } catch (e) {}
            }
          } catch (e) {}
        })();
        if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(tail);
        return jsonResp({ ok: true, sent, failed: results.length - sent, title: payload.title, body: payload.body, retryAfterSec: Math.round(SIREN_COOLDOWN_MS / 1000), repeatInSec: Math.round(secondDelayMs / 1000), repeatCount: 2 });
      } catch (e) {
        return jsonResp({ ok: false, message: "긴급 알림 전송 오류" }, 500);
      }
    }

    if (p === "/api/push/config" && request.method === "GET") {
      const cfg = await getPushConfig(env);
      const pinHdr = request.headers.get("X-Admin-Pin-Hash");
      let authorized = false, lastSent = null;
      if (pinHdr) {
        if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
        authorized = true;
        const rawLast = env.CMTS_DATA ? await env.CMTS_DATA.get("push:last_sent_date") : null;
        if (rawLast) { try { lastSent = parseLastSent(rawLast); } catch (e) { lastSent = null; } }
      }
      const subs = await readPushSubs(env);
      const adminCount = subs.filter((s) => s.role === "admin").length;
      const leadCount = subs.filter((s) => s.role === "lead").length;
      const memberCount = subs.filter((s) => s.role === "member").length;
      const ep = String(url.searchParams.get("endpoint") || "").trim();
      let deviceRole = null;
      if (ep) { const hit = subs.find((s) => s.endpoint === ep); deviceRole = hit ? hit.role : null; }
      return jsonResp({
        ok: true,
        enabled: cfg.enabled, mode: cfg.mode, hour: cfg.hour, minute: cfg.minute, weekdaysOnly: cfg.weekdaysOnly,
        publicKey: env.VAPID_PUBLIC_KEY || "",
        subscribed: adminCount > 0,
        adminCount, leadCount, memberCount, deviceRole,
        authorized, lastSent,
        store: pushSubsLastStore || "",
      });
    }

    if (p === "/api/push/subscribe" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      // role 미지정(구버전 클라이언트)은 PIN 필수 + admin 으로 처리. member 는 PIN 없이, lead 는 라인장 PIN 으로 구독.
      const roleReq = (body.role === "member" || body.role === "lead") ? body.role : (body.role === "admin" ? "admin" : "");
      const pinOk = await isAdminPin(request, env, body);
      const leadOk = pinOk ? false : await isLeadPin(request, env, body);
      if ((roleReq === "admin" || !roleReq) && !pinOk) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (roleReq === "lead" && !pinOk && !leadOk) return jsonResp({ ok: false, message: "라인장 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env) && !env.CMTS_DATA) return jsonResp({ ok: false, message: "저장소가 연결되지 않았습니다" }, 500);
      const sub = body.subscription || {};
      const endpoint = String(sub.endpoint || "").trim();
      const p256dh = String((sub.keys && sub.keys.p256dh) || "").trim();
      const auth = String((sub.keys && sub.keys.auth) || "").trim();
      if (!/^https:\/\//.test(endpoint) || endpoint.length > 2048 || !p256dh || !auth || p256dh.length > 256 || auth.length > 128) {
        return jsonResp({ ok: false, message: "구독 정보 형식이 올바르지 않습니다" }, 400);
      }
      const oldRaw = String(body.oldEndpoint || "").trim();
      const oldEndpoint = (/^https:\/\//.test(oldRaw) && oldRaw.length <= 2048) ? oldRaw : "";
      const deviceKey = String(body.deviceKey || "").trim().slice(0, 128);
      const deviceKeyHash = deviceKey ? await sha256Hex(deviceKey) : "";
      // 역할 결정:
      //  ① 관리자 PIN 이 인증된 기기(관리자 잠금 해제 상태)에서 알림을 켜면 일반 토글이어도 admin — 관리자 폰이 토글 재등록·구독 재발급을 거치며 member 로 내려앉지 않게
      //  ② 라인장 PIN 이 인증되면(role=lead + 라인장 PIN) 반드시 lead — 2026-12-31.16: 이전에 admin 이던 기기도 라인장 재인증 시 lead 로 내린다(라인장은 라인장 기능만)
      //  ③ PIN 이 없으면 같은 기기(같은 endpoint · oldEndpoint · deviceKey)의 기존 admin/lead 역할을 승계한다 (자동 재구독 member 가 일반 팀원으로 떨어지지 않게)
      //  ④ 그 외에는 요청대로(member).
      const prevSubs = await readPushSubs(env);
      const prev = prevSubs.find((s) => s.endpoint === endpoint)
        || (oldEndpoint ? prevSubs.find((s) => s.endpoint === oldEndpoint) : null)
        || (deviceKeyHash ? prevSubs.find((s) => s.deviceKeyHash && s.deviceKeyHash === deviceKeyHash) : null);
      let role;
      if (pinOk) role = "admin";
      else if (roleReq === "lead" && leadOk) role = "lead";
      else if (roleReq === "member") {
        if (prev && prev.role === "admin") role = "admin";
        else if (leadOk || (prev && prev.role === "lead")) role = "lead";
        else role = "member";
      }
      else role = "admin";
      const record = {
        endpoint, keys: { p256dh, auth }, role,
        ua: String(request.headers.get("User-Agent") || "").slice(0, 120),
        updatedAt: new Date().toISOString(),
        deviceKeyHash: deviceKeyHash || (prev && prev.deviceKeyHash) || "",
        // 2026-12-29.4: 기기 이름 — 새로 보내면 그 값, 안 보내면 기존 이름 유지
        memberName: cleanStr(body.memberName, 30) || (prev && prev.memberName) || "",
      };
      await upsertPushSub(env, record, { oldEndpoint, cleanupLegacyAdmin: !!(pinOk && role === "admin") });
      return jsonResp({ ok: true, subscribed: true, role, memberName: record.memberName });
    }

    // 2026-12-29.4: 옵션 '내 이름' 변경을 기존 구독 행에 즉시 반영(해제·재구독 없이) — { endpoint, memberName }
    if (p === "/api/push/name" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const endpoint = String(body.endpoint || "").trim();
      if (!/^https:\/\//.test(endpoint) || endpoint.length > 2048) return jsonResp({ ok: false, message: "구독 정보 형식이 올바르지 않습니다" }, 400);
      const memberName = cleanStr(body.memberName, 30);
      if (dbReady(env)) {
        try {
          if (await ensurePushSchema(env)) {
            const row = await env.DB.prepare("SELECT endpoint FROM push_subs WHERE endpoint = ?").bind(endpoint).first();
            if (!row) return jsonResp({ ok: false, message: "알림 구독을 찾을 수 없어요" }, 404);
            await env.DB.prepare("UPDATE push_subs SET member_name = ?, updated_at = ? WHERE endpoint = ?")
              .bind(memberName, new Date().toISOString(), endpoint).run();
            await mirrorPushSubsToKV(env);
            return jsonResp({ ok: true, updated: true, endpoint, memberName });
          }
        } catch (e) { /* D1 오류 시 KV 로 폴백 */ }
      }
      if (!env.CMTS_DATA) return jsonResp({ ok: false, message: "저장소가 연결되지 않았습니다" }, 500);
      let found = false;
      try {
        const raw = await env.CMTS_DATA.get(PUSH_SUBS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        if (Array.isArray(arr)) {
          for (const s of arr) { if (s && s.endpoint === endpoint) { s.memberName = memberName; found = true; } }
          if (found) await env.CMTS_DATA.put(PUSH_SUBS_KEY, JSON.stringify(arr));
        }
      } catch (e) {}
      if (!found) {
        try {
          const rawLegacy = await env.CMTS_DATA.get("push:admin_sub");
          if (rawLegacy) {
            const lg = JSON.parse(rawLegacy);
            if (lg && lg.endpoint === endpoint) { lg.memberName = memberName; await env.CMTS_DATA.put("push:admin_sub", JSON.stringify(lg)); found = true; }
          }
        } catch (e) {}
      }
      if (!found) return jsonResp({ ok: false, message: "알림 구독을 찾을 수 없어요" }, 404);
      return jsonResp({ ok: true, updated: true, endpoint, memberName });
    }

    if (p === "/api/push/subscribe" && request.method === "DELETE") {
      const body = await request.json().catch(() => ({}));
      const ep = String(body.endpoint || url.searchParams.get("endpoint") || "").trim();
      if (ep) {
        // 자기 기기 endpoint 를 제시하면 PIN 없이 해제 가능 (일반 사용자 알림 끄기)
        if (!/^https:\/\//.test(ep)) return jsonResp({ ok: false, message: "구독 정보 형식이 올바르지 않습니다" }, 400);
        await removePushSubByEndpoint(env, ep);
        return jsonResp({ ok: true, subscribed: false });
      }
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (env.CMTS_DATA) {
        await env.CMTS_DATA.delete("push:admin_sub");
        const subs = await readPushSubs(env);
        await writePushSubs(env, subs.filter((s) => s.role !== "admin"));
      }
      return jsonResp({ ok: true, subscribed: false });
    }

    if (p === "/api/push/settings" && request.method === "PUT") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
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
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      const adminSubs = await getPushSubsByRole(env, "admin");
      if (!adminSubs.length) return jsonResp({ ok: false, message: "먼저 옵션에서 관리자 알림을 켜 주세요" }, 400);
      const today = kstDateStr();
      const [agT, elT] = await Promise.all([getAg(env), getEl(env)]);
      const payload = buildIntegratedBriefingPayload(agT, elT, today, { test: true });
      const results = await sendPushToSubs(env, adminSubs, payload);
      const okRes = results.find((r) => r.ok);
      if (!okRes) {
        const first = results[0] || { status: 0, error: "no_sub" };
        return jsonResp({ ok: false, status: first.status, message: "발송 실패: " + (first.error || "오류"), title: payload.title, body: payload.body }, 502);
      }
      return jsonResp({ ok: true, status: okRes.status, title: payload.title, body: payload.body, sent: results.filter((r) => r.ok).length });
    }

    /* ---------- 팀원·라인장 전체 알림(즉시) · 예약/반복 메시지 (관리자 PIN 필수 · 발송 대상은 일반 팀원 + 라인장 · 관리자 제외) ---------- */
    if (p === "/api/push/broadcast" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env) && !env.CMTS_DATA) return jsonResp({ ok: false, message: "저장소가 연결되지 않았습니다" }, 500);
      const title = cleanStr(body.title, 80) || "TEAM 4 알림";
      const text = cleanStr(body.body, 500);
      if (!text) return jsonResp({ ok: false, message: "메시지 내용을 입력해 주세요" }, 400);
      const out = await sendMemberOnly(env, title, text, { tag: "team4-alert-" + Date.now() });
      await addPushHistory(env, { kind: "immediate", title, body: text, sent: out.sent, failed: out.failed, excluded_admin: out.adminCount, member_count: out.memberCount });
      if (out.memberCount === 0) return jsonResp({ ok: false, message: "발송할 팀원·라인장 구독이 없어요 (관리자 " + out.adminCount + "명 제외)", sent: 0, failed: 0, excludedAdmin: out.adminCount, memberCount: 0, leadCount: out.leadCount }, 400);
      if (out.sent === 0) return jsonResp({ ok: false, message: "팀원·라인장 " + out.memberCount + "명 모두 발송 실패", sent: 0, failed: out.failed, excludedAdmin: out.adminCount, memberCount: out.memberCount, leadCount: out.leadCount }, 502);
      return jsonResp({ ok: true, sent: out.sent, failed: out.failed, excludedAdmin: out.adminCount, memberCount: out.memberCount, leadCount: out.leadCount });
    }

    if (p === "/api/push/schedules" && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      await ensureSchedSchema(env);
      const res = await env.DB.prepare("SELECT * FROM scheduled_pushes ORDER BY enabled DESC, CASE WHEN next_run_at > 0 THEN next_run_at ELSE 9000000000000 END ASC, id DESC").all();
      const schedules = ((res && res.results) || []).map(schedRowToJson);
      const allSubs = await readPushSubs(env);
      const au = await readDefectAuthors(env);
      const rosterStatus = buildRosterStatus(au.authors, allSubs);
      return jsonResp({
        ok: true, schedules,
        history: await readPushHistory(env, 20),
        memberCount: allSubs.filter((s) => s.role === "member").length,
        teamCount: allSubs.filter((s) => s.role === "member" || s.role === "lead").length,
        adminCount: allSubs.filter((s) => s.role === "admin").length,
        leadCount: allSubs.filter((s) => s.role === "lead").length,
        rosterStatus,
        serverNow: Date.now(),
      });
    }

    if (p === "/api/push/schedules" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      await ensureSchedSchema(env);
      const v = validateScheduleBody(body);
      if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
      const s = v.value;
      const nowMs = Date.now();
      const base = kstMsFromLocal(s.start_date, s.start_time);
      // 2026-12-31.3: 시작 시각이 지금/지난 시간(base <= now)이면 등록과 동시에 즉시 발송
      //   · 1회(once): 즉시 발송 후 enabled=0 · next_run_at=0 → 크론이 같은 예약을 다시 보내지 않는다
      //   · 반복(daily/weekly/...): 즉시 1회 발송 후 next_run_at 을 다음 미래 회차로 옮겨 크론 중복 발송 없음
      const immediate = Number.isFinite(base) && base <= nowMs;
      let nextRunAt = 0, enabled = 1;
      if (immediate) {
        if (s.repeat_type === "once") {
          nextRunAt = 0; enabled = 0;
        } else {
          nextRunAt = schedNextOccurrence(s, nowMs, false) || 0;
          enabled = nextRunAt ? 1 : 0;
          if (!nextRunAt && s.end_date && kstDateStr(nowMs) > s.end_date) return jsonResp({ ok: false, message: "종료 날짜가 지났거나 다음 발송 시각이 없어요" }, 400);
        }
      } else {
        nextRunAt = schedNextOccurrence(s, nowMs, true) || 0;
        if (!nextRunAt) return jsonResp({ ok: false, message: "종료 날짜가 지났거나 다음 발송 시각이 없어요" }, 400);
        enabled = 1;
      }
      const nowStr = new Date().toISOString();
      const ins = await env.DB.prepare("INSERT INTO scheduled_pushes (title, body, repeat_type, interval_days, start_date, start_time, end_date, enabled, next_run_at, last_sent_at, last_sent_key, only_admin, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(s.title, s.body, s.repeat_type, s.interval_days, s.start_date, s.start_time, s.end_date, enabled, nextRunAt, immediate ? nowStr : "", "", 0, nowStr, nowStr).run();
      const id = Number(ins && ins.meta && ins.meta.last_row_id) || 0;
      let sentCount = 0, failedCount = 0;
      if (immediate && id) {
        // 2026-12-31.17: 예약 메시지는 항상 전체 발송(팀원·라인장 · 관리자 제외) — '나에게 보내기' 옵션은 삭제되어 only_admin=0 고정
        const out = await sendMemberOnly(env, s.title, s.body, { tag: "team4-sched-" + id });
        sentCount = out.sent; failedCount = out.failed;
        await addPushHistory(env, { kind: "scheduled", schedule_id: id, title: s.title, body: s.body, sent: out.sent, failed: out.failed, excluded_admin: out.adminCount, member_count: out.memberCount });
        await env.DB.prepare("UPDATE scheduled_pushes SET last_sent_key = ?, last_sent_at = ?, updated_at = ? WHERE id = ?").bind(id + ":" + base, nowStr, nowStr, id).run();
      }
      const row = id ? await env.DB.prepare("SELECT * FROM scheduled_pushes WHERE id = ?").bind(id).first() : null;
      return jsonResp({ ok: true, id, schedule: schedRowToJson(row), sent_immediately: immediate, sent_count: sentCount, failed_count: failedCount });
    }

    if (p === "/api/push/history" && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      return jsonResp({ ok: true, history: await readPushHistory(env, 30) });
    }

    const schedM = /^\/api\/push\/schedules\/(\d+)$/.exec(p);
    if (schedM && request.method === "PUT") {
      const id = Number(schedM[1]);
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      await ensureSchedSchema(env);
      const curRaw = await env.DB.prepare("SELECT * FROM scheduled_pushes WHERE id = ?").bind(id).first();
      if (!curRaw) return jsonResp({ ok: false, message: "예약을 찾을 수 없어요" }, 404);
      const cur = schedRowToJson(curRaw);
      const hasContentEdit = ["title", "body", "repeat_type", "interval_days", "start_date", "start_time", "end_date"].some((k) => Object.prototype.hasOwnProperty.call(body, k));
      // 2026-12-31.17: 예약 메시지 '나에게 보내기' 옵션 삭제 — only_admin 은 항상 0(전체 발송)으로 저장한다(레거시 only_admin=1 행도 수정 시 전체로 정리)
      const wantEnabled = Object.prototype.hasOwnProperty.call(body, "enabled") ? (body.enabled === true || body.enabled === 1 || body.enabled === "true") : cur.enabled;
      const merged = Object.assign({}, cur, body);
      const v = hasContentEdit ? validateScheduleBody(merged) : { value: Object.assign({}, cur, { only_admin: 0 }) };
      if (v.error) return jsonResp({ ok: false, message: v.error }, 400);
      const next = v.value;
      const enabled = wantEnabled;
      let nextRunAt = Number(cur.next_run_at) || 0;
      if (hasContentEdit || (enabled && (!cur.enabled || !nextRunAt))) {
        nextRunAt = schedNextOccurrence(next, Date.now(), true) || 0;
        if (enabled && !nextRunAt) {
          const base = kstMsFromLocal(next.start_date, next.start_time);
          const message = (next.repeat_type === "once" && base < Date.now()) ? "이미 지난 시각이에요. 시작 날짜·시간을 앞으로 지정해 주세요" : "종료 날짜가 지났거나 다음 발송 시각이 없어요";
          return jsonResp({ ok: false, message }, 400);
        }
      }
      const upd = new Date().toISOString();
      await env.DB.prepare("UPDATE scheduled_pushes SET title=?, body=?, repeat_type=?, interval_days=?, start_date=?, start_time=?, end_date=?, only_admin=?, enabled=?, next_run_at=?, updated_at=? WHERE id=?")
        .bind(next.title, next.body, next.repeat_type, next.interval_days, next.start_date, next.start_time, next.end_date, 0, enabled ? 1 : 0, nextRunAt, upd, id).run();
      const row = await env.DB.prepare("SELECT * FROM scheduled_pushes WHERE id = ?").bind(id).first();
      return jsonResp({ ok: true, schedule: schedRowToJson(row) });
    }

    if (schedM && request.method === "DELETE") {
      const id = Number(schedM[1]);
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      await ensureSchedSchema(env);
      await env.DB.prepare("DELETE FROM scheduled_pushes WHERE id = ?").bind(id).run();
      return jsonResp({ ok: true, deleted: id });
    }

    if (p === "/api/push/last-sent" && request.method === "DELETE") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (env.CMTS_DATA) await env.CMTS_DATA.delete("push:last_sent_date");
      const todayR = kstDateStr();
      await deleteNotifyState(env, "lb_notify_state:" + todayR);
      await deleteNotifyState(env, "briefing_1830:" + todayR);
      await deleteNotifyState(env, "calendar_0700:" + todayR);
      return jsonResp({ ok: true });
    }

    /* ---------- 인증: 라인장 PIN(엑셀 전용) · 관리자 PIN 변경 — 평문 PIN 은 저장하지 않는다 ---------- */
    if (p === "/api/auth/lead/verify" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const raw = request.headers.get("X-Lead-Pin-Hash") || body.pinHash || body.leadPinHash || "";
      if (!(await verifyLeadHash(env, raw))) return jsonResp({ ok: false, message: "라인장 PIN이 맞지 않아요" }, 401);
      return jsonResp({ ok: true, role: "lead" });
    }
    if (p === "/api/auth/lead") {
      if (request.method === "GET") {
        const custom = await getLeadPinCustomHash(env);
        return jsonResp({ ok: true, set: true, custom: !!custom });
      }
      if (request.method === "PUT") {
        const body = await request.json().catch(() => ({}));
        if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
        const h = String(body.pinHash || "").trim().toLowerCase();
        if (!/^[0-9a-f]{64}$/.test(h)) return jsonResp({ ok: false, message: "PIN 해시 형식이 올바르지 않아요" }, 400);
        if (h === (await getAdminPinHash(env))) return jsonResp({ ok: false, message: "관리자 PIN과 라인장 PIN은 서로 다르게 설정해 주세요" }, 400);
        await setAppSetting(env, APP_SETTING_LEAD_PIN, h);
        if (env.CMTS_DATA) { try { await env.CMTS_DATA.put(LEAD_PIN_KEY, h); } catch (e) {} }
        return jsonResp({ ok: true, set: true, custom: true });
      }
      if (request.method === "DELETE") {
        if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
        await deleteAppSetting(env, APP_SETTING_LEAD_PIN);
        if (env.CMTS_DATA) { try { await env.CMTS_DATA.delete(LEAD_PIN_KEY); } catch (e) {} }
        return jsonResp({ ok: true, set: true, custom: false });
      }
      return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
    }
    if (p === "/api/auth/admin") {
      if (request.method === "PUT") {
        const body = await request.json().catch(() => ({}));
        if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "현재 관리자 PIN이 맞지 않아요" }, 401);
        const h = String(body.pinHash || "").trim().toLowerCase();
        if (!/^[0-9a-f]{64}$/.test(h)) return jsonResp({ ok: false, message: "PIN 해시 형식이 올바르지 않아요" }, 400);
        if (h === (await getLeadPinHash(env))) return jsonResp({ ok: false, message: "관리자 PIN과 라인장 PIN은 서로 다르게 설정해 주세요" }, 400);
        await setAppSetting(env, APP_SETTING_ADMIN_PIN, h);
        if (env.CMTS_DATA) { try { await env.CMTS_DATA.put(ADMIN_PIN_KEY, h); } catch (e) {} }
        return jsonResp({ ok: true, custom: true });
      }
      if (request.method === "DELETE") {
        if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "현재 관리자 PIN이 맞지 않아요" }, 401);
        await deleteAppSetting(env, APP_SETTING_ADMIN_PIN);
        if (env.CMTS_DATA) { try { await env.CMTS_DATA.delete(ADMIN_PIN_KEY); } catch (e) {} }
        return jsonResp({ ok: true, custom: false });
      }
      return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
    }
    if (p === "/api/auth/pins" && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      return jsonResp({ ok: true, admin_custom: !!(await getAdminPinCustomHash(env)), lead_custom: !!(await getLeadPinCustomHash(env)) });
    }

    /* ---------- 달력(일정) API — 누구나 조회·등록·수정·삭제 ---------- */
    if (p === "/api/calendar" || p.startsWith("/api/calendar/")) {
      return await handleCalendarApi(request, env, ctx, url, p);
    }

    /* ---------- 약품투입(용액분석·건욕·투약) API (D1 chem_*) ---------- */
    if (p === "/api/chem" || p.startsWith("/api/chem/")) {
      return await handleChemApi(request, env, ctx, url, p);
    }

    /* ---------- 2026-12-30.6: 근퇴 기록 API (D1 team_attendance) ---------- */
    if (p === "/api/attendance" || p.startsWith("/api/attendance/")) {
      return await handleAttendanceApi(request, env, ctx, url, p);
    }

    /* ---------- 불량 공유 API (사진 R2 · 메타 D1 · 관리자 PIN 검증) ---------- */
    if (p === "/api/defects" || p.startsWith("/api/defects/")) {
      return await handleDefectsApi(request, env, ctx, url, p);
    }

    /* ---------- 2027-01-01.1: 관리자 전용 근퇴 미입력 개별 알림 — 관리자 PIN 필수(무PIN · 틀린 PIN · 라인장 401) · 해당 인원 기기로만 발송(전체 방송 0) ---------- */
    if (p === "/api/admin/attendance-remind" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAttendanceRemind(request, env, body);
    }
    /* ---------- 2026-12-31.22: 관리자(admin) 전용 요약 · 그래프 · 로그 API — 전부 관리자 PIN 해시 필수(무PIN · 틀린 PIN · 라인장 401) ---------- */
    /* ---------- 2027-01-01.4: 메뉴 공개 설정 — GET 공개 플래그(읽기 전용) · PUT 관리자 PIN 필수 ---------- */
    if (p === "/api/menu-visibility" && request.method === "GET") {
      const mv = await getMenuVisibility(env);
      return jsonResp({ ok: true, items: mv.items, updatedAt: mv.updatedAt });
    }
    if (p === "/api/admin/menu-visibility" && request.method === "PUT") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      const saved = await saveMenuVisibility(env, (body && body.items) || body || {});
      return jsonResp({ ok: true, items: saved.items, updatedAt: saved.updatedAt });
    }
    if (p === "/api/admin/summary" && request.method === "GET") {
      const admAcc = await requireRoleOrAdmin(request, env, null, "admin-summary");
      if (!admAcc.ok) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      const admSummary = await buildAdminSummary(env, url.searchParams, admAcc.role);
      return jsonResp(Object.assign({ ok: true }, admSummary));
    }
    if (p === "/api/admin/trends" && request.method === "GET") {
      if (!(await requireRoleOrAdmin(request, env, null, "admin-charts")).ok) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      /* 2027-01-01.8: 기간·기준일·도메인 리비전 기준 캐시(메모리 + KV) — 히트 시 D1 대용량 read 0 */
      const tMode = String(url.searchParams.get("mode") || url.searchParams.get("range") || "").trim().toLowerCase();
      const tAnchor = String(url.searchParams.get("anchor") || "").trim();
      const trendsBody = await t4CachedBody(env, "trends", "#" + tMode + "|" + tAnchor, ["mes", "work", "labor", "lb", "plate"], async () => {
        const admTrends = await buildAdminTrends(env, url.searchParams);
        return JSON.stringify(Object.assign({ ok: true }, admTrends));
      });
      return new Response(trendsBody, { status: 200, headers: T4_JSON_HEADERS });
    }
    if (p === "/api/admin/audit" && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return jsonResp(await readAdminAudit(env, url.searchParams));
    }
    const admRevertM = /^\/api\/admin\/audit\/(\d+)\/revert$/.exec(p);
    if (admRevertM && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAdminAuditRevert(request, env, body, Number(admRevertM[1]));
    }
    /* ---------- 2026-12-31.23: 관리자(admin) 전용 연차 · 점검 API — 전부 관리자 PIN 해시 필수(무PIN · 틀린 PIN · 라인장 401) ---------- */
    if (p === "/api/admin/leave" && request.method === "GET") {
      /* 2027-01-01.4: 관리자 PIN 항상 통과 · 라인장 PIN 은 admin-leave lead 공개 시 읽기 허용 · 팀원은 본인 조회(/api/leave/self)만 */
      const lvAcc = await requireRoleOrAdmin(request, env, null, "admin-leave");
      if (!lvAcc.ok || lvAcc.role === "member") return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "연차 저장소를 사용할 수 없어요" }, 503);
      return jsonResp(Object.assign({ ok: true }, await buildAdminLeave(env, url.searchParams.get("year"))));
    }
    if (p === "/api/admin/leave" && (request.method === "PUT" || request.method === "POST")) {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAdminLeavePut(request, env, body);
    }
    /* ---------- 2027-01-01.3: 연차 본인 조회(읽기 전용 · 본인 1명 카드만) API ----------
       · GET /api/leave/self?year=YYYY&name=이름 — PIN 없이 이름 1명의 연차 카드만 반환(다른 사람·팀 합계 0)
       · POST/PUT/DELETE/PATCH → 405 (라인장·팀원은 연차를 수정할 수 없다 — 수정은 /api/admin/leave 관리자 PIN 전용) */
    if (p === "/api/leave/self" || p.startsWith("/api/leave/self/")) {
      if (request.method !== "GET") return jsonResp({ ok: false, message: "연차 본인 조회는 읽기 전용이에요" }, 405);
      if (p !== "/api/leave/self") return jsonResp({ ok: false, message: "Not Found" }, 404);
      /* 2027-01-01.4: 메뉴 공개 설정 — admin-leave 팀원 공개가 꺼져 있으면 403 (관리자·공개된 라인장은 허용) */
      if (!(await leaveSelfAllowed(request, env))) return jsonResp({ ok: false, message: "연차 메뉴가 공개되지 않았어요" }, 403);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "연차 저장소를 사용할 수 없어요" }, 503);
      return jsonResp(await buildSelfLeave(env, url.searchParams.get("year"), url.searchParams.get("name")));
    }
    if (p === "/api/admin/maint" && request.method === "GET") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (!(await ensureAdminExtraSchema(env))) return jsonResp({ ok: false, message: "점검 저장소를 사용할 수 없어요" }, 503);
      return jsonResp(Object.assign({ ok: true }, await buildAdminMaint(env)));
    }
    if (p === "/api/admin/maint" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAdminMaintCreate(request, env, body);
    }
    const admMaintDoneM = /^\/api\/admin\/maint\/(\d+)\/done$/.exec(p);
    if (admMaintDoneM && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAdminMaintDone(request, env, body, Number(admMaintDoneM[1]));
    }
    const admMaintIdM = /^\/api\/admin\/maint\/(\d+)$/.exec(p);
    if (admMaintIdM && request.method === "PUT") {
      const body = await request.json().catch(() => ({}));
      if (!(await isAdminPin(request, env, body))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAdminMaintUpdate(request, env, body, Number(admMaintIdM[1]));
    }
    if (admMaintIdM && request.method === "DELETE") {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleAdminMaintDelete(request, env, null, Number(admMaintIdM[1]));
    }
    /* ---------- 2027-01-01.2: 관리자(admin) 전용 실적(MES) API — 전부 관리자 PIN 해시 필수(무PIN · 틀린 PIN · 라인장 401) ---------- */
    if (p.startsWith("/api/admin/mes/")) {
      /* 2027-01-01.4: 읽기(GET)는 requireRoleOrAdmin(admin-mes 공개 설정) · 쓰기(import/pull/labor 저장·삭제)는 관리자 PIN 전용 */
      if (request.method === "GET") {
        if (!(await requireRoleOrAdmin(request, env, null, "admin-mes")).ok) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      } else {
        /* 2027-01-01.7: POST /api/admin/mes/import 는 동기화 키(X-Sync-Key)도 허용 — CMTS 800행 청크 업로드 */
        let okWrite = await isAdminPin(request, env);
        if (!okWrite && p === "/api/admin/mes/import" && request.method === "POST") okWrite = await isSyncAuthorized(request, env, null);
        if (!okWrite) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      }
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (!(await ensureMesSchema(env))) return jsonResp({ ok: false, message: "실적 저장소를 사용할 수 없어요" }, 503);

      if (p === "/api/admin/mes/overview" && request.method === "GET") {
        /* 2027-01-01.8: 연도·선택일·도메인 리비전 기준 캐시 — 히트 시 mes_sales_rows read 0 */
        const ovY = url.searchParams.get("year") || "";
        const ovD = url.searchParams.get("date") || "";
        const ovBody = await t4CachedBody(env, "overview", "#" + ovY + "|" + ovD, ["mes", "work", "labor"], async () => {
          const ov = await buildMesOverview(env, url.searchParams.get("year"), url.searchParams.get("date"));
          return JSON.stringify(Object.assign({ ok: true }, ov));
        });
        return new Response(ovBody, { status: 200, headers: T4_JSON_HEADERS });
      }
      if (p === "/api/admin/mes/lookup" && request.method === "GET") {
        return jsonResp(Object.assign({ ok: true }, await buildMesLookup(env, url.searchParams.get("q") || url.searchParams.get("barcode") || "")));
      }
      if (p === "/api/admin/mes/customers" && request.method === "GET") {
        const q = cleanStr(url.searchParams.get("q"), 40).toUpperCase();
        let rows = [];
        try {
          if (!q) {
            /* 2027-01-01.8: 검색어 없는 전체 목록은 공유 롤업의 고객사 집계 그대로 (mes_sales_rows 재스캔 0) */
            const roll = await loadMesRollup(env);
            rows = ((roll && roll.customers) || []).map((x) => ({ name: String(x[0] || ""), count: Number(x[1]) || 0, lastDate: String(x[2] || "") }));
          } else {
            const r = await env.DB.prepare("SELECT customer, COUNT(*) AS cnt, MAX(order_date) AS lastDate FROM mes_sales_rows WHERE customer <> '' AND upper(customer) LIKE ? ESCAPE '\\' ORDER BY cnt DESC LIMIT 30").bind("%" + escapeLike(q) + "%").all();
            rows = ((r && r.results) || []).map((x) => ({ name: String(x.customer || ""), count: Number(x.cnt) || 0, lastDate: String(x.lastDate || "") }));
          }
        } catch (e) {}
        return jsonResp({ ok: true, customers: rows });
      }
      if (p === "/api/admin/mes/customer" && request.method === "GET") {
        return jsonResp(Object.assign({ ok: true }, await buildMesCustomer(env, url.searchParams.get("name") || "", url.searchParams.get("from") || "", url.searchParams.get("to") || "")));
      }
      if (p === "/api/admin/mes/labor" && request.method === "GET") {
        /* 2027-01-01.8: 연도·도메인 리비전 기준 캐시(메모리 + KV) */
        const lbY = url.searchParams.get("year") || "";
        const lbBody = await t4CachedBody(env, "labor", "#" + lbY, ["work", "labor"], async () => {
          const lb = await buildMesLabor(env, url.searchParams.get("year"));
          return JSON.stringify(Object.assign({ ok: true }, lb));
        });
        return new Response(lbBody, { status: 200, headers: T4_JSON_HEADERS });
      }
      if (p === "/api/admin/mes/labor" && (request.method === "PUT" || request.method === "POST")) {
        const body = await request.json().catch(() => ({}));
        return await handleMesLaborPut(request, env, body || {});
      }
      if (p === "/api/admin/mes/labor" && request.method === "DELETE") {
        const body = await request.json().catch(() => ({}));
        return await handleMesLaborDelete(request, env, url, body || {});
      }
      if (p === "/api/admin/mes/import" && request.method === "POST") {
        const body = await request.json().catch(() => null);
        return await handleMesImport(request, env, body);
      }
      if (p === "/api/admin/mes/pull" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const res = await buildMesPull(env, body || {});
        return jsonResp(res, res.ok ? 200 : 200);
      }
      return jsonResp({ ok: false, message: "Not Found" }, 404);
    }
    /* ---------- 2027-01-01.7: 🔗 CMTS 실시간 동기화 API — 동기화 키(X-Sync-Key) 또는 관리자 PIN 해시 ---------- */
    if (p === "/api/admin/gw-attendance/import" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!(await isSyncAuthorized(request, env, body))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleGwAttendanceImport(request, env, body || {});
    }
    if (p === "/api/admin/gw-attendance/summary" && request.method === "GET") {
      if (!(await isSyncAuthorized(request, env, null))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (!(await ensureGwSchema(env))) return jsonResp({ ok: false, message: "근무시간 저장소를 사용할 수 없어요" }, 503);
      return jsonResp(await buildGwSummary(env, url.searchParams.get("year"), url.searchParams.get("month")));
    }
    if (p === "/api/admin/solution/import" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!(await isSyncAuthorized(request, env, body))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return await handleSolutionImport(request, env, body || {});
    }
    if (p === "/api/admin/sync/sales" && request.method === "GET") {
      if (!(await isSyncAuthorized(request, env, null))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (!(await ensureMesSchema(env))) return jsonResp({ ok: false, message: "실적 저장소를 사용할 수 없어요" }, 503);
      return await handleSyncSalesExport(request, env, url);
    }
    if (p === "/api/admin/sync/bundle" && request.method === "GET") {
      if (!(await isSyncAuthorized(request, env, null))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      return jsonResp(await buildSyncBundle(env, url));
    }
    /* ---------- 2027-01-02.16: CMTS 서버 원본 저장소 — 월별 지표 · 대시보드 배치/옵션 · 문서(목록·본문·첨부) ---------- */
    if (p === "/api/admin/sync/monthly" || p === "/api/admin/sync/layout" || p === "/api/admin/sync/docs" || p.startsWith("/api/admin/sync/docs/")) {
      if (!(await isSyncAuthorized(request, env, null))) return jsonResp({ ok: false, message: "동기화 권한이 없어요", code: "SYNC_UNAUTHORIZED" }, 401);
      if (!dbReady(env)) return jsonResp({ ok: false, message: "D1 저장소가 연결되지 않았습니다" }, 503);
      if (request.method !== "GET") { try { await ensureCmtsSchema(env); } catch (e) {} }
      if (p === "/api/admin/sync/monthly") {
        if (request.method === "GET") { try { await ensureCmtsSchema(env); } catch (e) {} return await handleSyncMonthlyGet(request, env, url); }
        if (request.method === "PUT" || request.method === "POST") { const body = await request.json().catch(() => null); if (!body || typeof body !== "object") return jsonResp({ ok: false, message: "JSON 본문이 필요해요" }, 400); return await handleSyncMonthlyPut(request, env, body); }
        return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
      }
      if (p === "/api/admin/sync/layout") {
        if (request.method === "GET") { try { await ensureCmtsSchema(env); } catch (e) {} return await handleSyncLayoutGet(request, env, url); }
        if (request.method === "PUT" || request.method === "POST") { const body = await request.json().catch(() => null); if (!body || typeof body !== "object") return jsonResp({ ok: false, message: "JSON 본문이 필요해요" }, 400); return await handleSyncLayoutPut(request, env, body); }
        return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
      }
      if (p === "/api/admin/sync/docs") {
        if (request.method === "GET") { try { await ensureCmtsSchema(env); } catch (e) {} return await handleSyncDocsList(request, env, url); }
        return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
      }
      /* /api/admin/sync/docs/:id  (GET ?att=name 첨부 내려받기 · PUT 저장 · DELETE) */
      const rest = p.slice("/api/admin/sync/docs/".length);
      let idRaw = rest, attName = "";
      try { idRaw = decodeURIComponent(rest.split("/")[0] || ""); if (rest.includes("/")) attName = decodeURIComponent(rest.slice(rest.indexOf("/") + 1)); } catch (e) {}
      const docQueryAtt = (url.searchParams.get("att") || url.searchParams.get("attachment") || attName || "").trim();
      const docId = cmtsDocIdOf(idRaw);
      if (!docId) return jsonResp({ ok: false, message: "문서 ID 형식이 올바르지 않아요 (영문·숫자·._- 1~80자)" }, 400);
      if (request.method === "GET") return await handleSyncDocGet(request, env, docId, docQueryAtt);
      if (request.method === "PUT" || request.method === "POST") { const body = await request.json().catch(() => null); if (!body || typeof body !== "object" || Array.isArray(body)) return jsonResp({ ok: false, message: "JSON 본문이 필요해요" }, 400); return await handleSyncDocPut(request, env, docId, body); }
      if (request.method === "DELETE") { const body = await request.json().catch(() => ({})); return await handleSyncDocDelete(request, env, docId, body || {}); }
      return jsonResp({ ok: false, message: "Method Not Allowed" }, 405);
    }
    if (p === "/api/admin" || p.startsWith("/api/admin/")) {
      if (!(await isAdminPin(request, env))) return jsonResp({ ok: false, message: "관리자 PIN이 맞지 않아요" }, 401);
      return jsonResp({ ok: false, message: "Not Found" }, 404);
    }

    return new Response("Not Found", { status: 404 });
  },

  async scheduled(event, env, ctx) {
    const at = event && event.scheduledTime ? event.scheduledTime : Date.now();
    const p = (async () => {
      const auto = await runAutomatedNotifications(env, at);
      const messages = await runScheduledMessagePush(env, at);
      return { auto, messages };
    })();
    if (ctx && ctx.waitUntil) ctx.waitUntil(p);
    else await p;
  }
};

// 2026-12-29.18: 단일 규격 판정 함수 (단위 테스트에서 직접 검증 · 프론트 chemSpecStatus 와 동일 규칙)
export { chemSpecStatus, calcAnnualLeaveFromHireDate, isKoreanOffDay, mesLineFromPlating, mesRowKeyOf, mesExtractBarcodeKeys, mesNormSalesRow, admCalRange, admShiftAnchor, menuVisibilityDefaults, normalizeMenuVisibility, gwWorkMinutesBetween, gwLineIdOf, gwNormTime, solNormDate, solParseRange, mesAssignDupSeq, bumpSyncRev, t4CacheClearMem, t4SalesExportRow, t4SalesYearsFromRoll };
