// CMTS 웹 배포 워커 — https://cmts.rusicalis.workers.dev
// · 정적 파일은 KV 네임스페이스(바인딩 CMTS_WEB · team4 와 같은 무료 KV)의 `webapp:v121/…` 키에 있다.
// · TEAM 4 서버(https://team4.rusicalis.workers.dev)는 브라우저에서 X-Sync-Key + CORS 로 직접 호출한다(중계 없음).
// · 기존 TEAM 4 워커/도메인은 건드리지 않는다 — 별도 스크립트 이름 `cmts`.
const PREFIX = "webapp:v121/";
const VERSION = "1.2.1";
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".cjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".pdf": "application/pdf",
  ".ps1": "text/plain; charset=utf-8",
  ".cmd": "text/plain; charset=utf-8",
};
function mimeOf(path) {
  const m = /\.[A-Za-z0-9]+$/.exec(path);
  return (m && MIME[m[0].toLowerCase()]) || "application/octet-stream";
}
function json(obj, status) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return json({ ok: false, message: "Method Not Allowed" }, 405);
    let p = "/";
    try { p = decodeURIComponent(url.pathname); } catch (e) { return json({ ok: false, message: "Bad path" }, 400); }
    if (p === "/health" || p === "/__health") {
      const files = await env.CMTS_WEB.get(PREFIX + "__files__");
      let count = 0; try { count = files ? Object.keys(JSON.parse(files)).length : 0; } catch (e) {}
      return json({ ok: true, name: "cmts-web", version: VERSION, files: count, serverNow: Date.now() });
    }
    if (p === "/favicon.ico") p = "/icon32.png";
    if (p === "/" || p === "") p = "/index.html";
    if (p.endsWith("/")) p += "index.html";
    if (p.includes("..") || p.includes("\\") || p.includes("\0")) return new Response("Bad Request", { status: 400 });
    const rel = p.slice(1);
    const key = PREFIX + rel;
    let body = null, meta = null;
    try {
      const got = await env.CMTS_WEB.getWithMetadata(key, "arrayBuffer");
      body = got && got.value; meta = got && got.metadata;
    } catch (e) { body = null; }
    if (!body) {
      // 확장자 없는 경로는 .html 폴백 시도
      try { const got2 = await env.CMTS_WEB.getWithMetadata(key + ".html", "arrayBuffer"); if (got2 && got2.value) { body = got2.value; meta = got2.metadata; p = p + ".html"; } } catch (e) {}
    }
    if (!body) {
      return new Response("<!doctype html><meta charset=utf-8><title>CMTS</title><h3>CMTS 웹 · 404</h3><p>파일을 찾을 수 없습니다: " + rel.replace(/[<>&]/g, "") + "</p><p><a href=\"/\">홈으로</a></p>", { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    const isHtml = /\.html$/i.test(p);
    const noCache = /\.(html|js|css|json)$/i.test(p);
    const headers = {
      "Content-Type": mimeOf(p),
      "Cache-Control": noCache ? "no-cache" : "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "X-CMTS-Web": VERSION,
    };
    if (meta && meta.etag) headers["ETag"] = String(meta.etag);
    if (request.method === "HEAD") return new Response(null, { status: 200, headers });
    return new Response(body, { status: 200, headers });
  },
};
