# -*- coding: utf-8 -*-
import base64, json, os

DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(DIR, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()
with open(os.path.join(DIR, "sarc.html"), "r", encoding="utf-8") as f:
    sarc_html = f.read().replace("./apple-touch-icon.png", "/apple-touch-icon.png").replace("./icon-192.png", "/icon-512.png")
with open(os.path.join(DIR, "apple-touch-icon.png"), "rb") as f:
    apple_b64 = base64.b64encode(f.read()).decode("ascii")
with open(os.path.join(DIR, "icon-512.png"), "rb") as f:
    icon_b64 = base64.b64encode(f.read()).decode("ascii")
with open(os.path.join(DIR, "data", "electroless.json"), "r", encoding="utf-8") as f:
    el_json = json.load(f)
with open(os.path.join(DIR, "data", "silver-ah.json"), "r", encoding="utf-8") as f:
    ag_json = json.load(f)

worker_js = f'''// TEAM 4 무전해 · 은도금 공정관리 Cloudflare Worker (KV 실시간 공유)
const HTML = {json.dumps(html, ensure_ascii=False)};
const SARC_HTML = {json.dumps(sarc_html, ensure_ascii=False)};
const APPLE_ICON_B64 = "{apple_b64}";
const ICON_512_B64 = "{icon_b64}";
const DEFAULT_EL = {json.dumps(el_json, ensure_ascii=False)};
const DEFAULT_AG = {json.dumps(ag_json, ensure_ascii=False)};

function b64ToBytes(b64) {{
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}}

function jsonResp(obj, status = 200) {{
  return new Response(JSON.stringify(obj), {{
    status,
    headers: {{ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }},
  }});
}}

async function getEl(env) {{
  if (!env.CMTS_DATA) return DEFAULT_EL;
  const raw = await env.CMTS_DATA.get("electroless");
  if (!raw) {{
    await env.CMTS_DATA.put("electroless", JSON.stringify(DEFAULT_EL));
    return DEFAULT_EL;
  }}
  return JSON.parse(raw);
}}

async function getAg(env) {{
  if (!env.CMTS_DATA) return DEFAULT_AG;
  const raw = await env.CMTS_DATA.get("silver");
  if (!raw) {{
    await env.CMTS_DATA.put("silver", JSON.stringify(DEFAULT_AG));
    return DEFAULT_AG;
  }}
  return JSON.parse(raw);
}}

function recalcEl(el) {{
  const recs = el.records || [];
  const turnL = el.turn_L || 180;
  let curBath = 1, curCum = 0, curCnt = 0;
  for (const r of recs) {{
    if (r.type === "bath_reset") {{
      curBath = r.bath || (curBath + 1);
      r.bath = curBath;
      curCum = 0; curCnt = 0;
    }} else if (r.type === "entry") {{
      const d = Number(r.daily_add || 0);
      curCum += d;
      curCnt += 1;
      r.bath = curBath;
      r.cum_add = curCum;
      r.turns = Math.round((curCum / turnL) * 100) / 100;
      r.count = curCnt;
    }}
  }}
  el.records = recs;
  return el;
}}

export default {{
  async fetch(request, env) {{
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === "/" || p === "/index.html") {{
      return new Response(HTML, {{ headers: {{ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }} }});
    }}
    if (p === "/sarc" || p === "/sarc.html") {{
      return new Response(SARC_HTML, {{ headers: {{ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }} }});
    }}
    if (p === "/manifest.json") {{
      return jsonResp({{
        name: "TEAM 4 · 무전해·은도금 관리",
        short_name: "TEAM 4",
        start_url: "/",
        display: "standalone",
        background_color: "#f2f4f7",
        theme_color: "#f2f4f7",
        icons: [
          {{ src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }},
          {{ src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }}
        ]
      }});
    }}
    if (p === "/apple-touch-icon.png") {{
      return new Response(b64ToBytes(APPLE_ICON_B64), {{ headers: {{ "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" }} }});
    }}
    if (p === "/icon-512.png") {{
      return new Response(b64ToBytes(ICON_512_B64), {{ headers: {{ "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" }} }});
    }}

    if (p === "/api/data") {{
      const [electroless, silver, settingsRaw] = await Promise.all([
        getEl(env),
        getAg(env),
        env.CMTS_DATA ? env.CMTS_DATA.get("settings") : null
      ]);
      const settings = settingsRaw ? JSON.parse(settingsRaw) : {{ silver_default_m: 12, silver_dm2_divisor: 1.2, silver_default_rows: 10 }};
      return jsonResp({{ ok: true, electroless, silver, settings }});
    }}

    if (p === "/api/settings" && request.method === "POST") {{
      const body = await request.json().catch(() => ({{}}));
      const settings = {{
        silver_default_m: Math.max(1, Number(body.silver_default_m) || 12),
        silver_dm2_divisor: Math.max(0.1, Number(body.silver_dm2_divisor) || 1.2),
        silver_default_rows: Math.min(50, Math.max(1, Math.round(Number(body.silver_default_rows) || 10)))
      }};
      if (env.CMTS_DATA) await env.CMTS_DATA.put("settings", JSON.stringify(settings));
      return jsonResp({{ ok: true, settings }});
    }}

    if (p === "/api/loading-bars" && request.method === "PUT") {{
      // 로딩바 전용 탭 일괄 저장: 로딩바 수만 갱신(보충량·Ah·건욕 데이터는 그대로)
      // 신규 형식: 은도금 parts {{am, pm, ot}} · 무전해 parts {{am, pm, ot, manual(수작업)}} (합계 = 오전+오후+잔업+수작업)
      // 레거시 숫자(value)·revert·manual 없는 기존 무전해 parts 도 호환(manual 없음 → 0)
      const body = await request.json().catch(() => ({{}}));
      const clampLb = v => Math.max(0, Math.round(Number(v) || 0));
      const hasVal = v => !(v === null || v === undefined || String(v).trim() === "");
      const dateOk = d => /^\d{{4}}-\d{{2}}-\d{{2}}$/.test(d);
      const partsOf = v => {{
        if (v && typeof v === "object" && !Array.isArray(v)) {{
          const am = clampLb(v.am), pm = clampLb(v.pm), ot = clampLb(v.ot), manual = clampLb(v.manual);
          return {{ isParts: true, am, pm, ot, manual, sum: am + pm + ot + manual }};
        }}
        if (!hasVal(v)) return {{ isParts: false, am: 0, pm: 0, ot: 0, manual: 0, sum: 0 }};
        const n = clampLb(v);
        return {{ isParts: false, am: 0, pm: 0, ot: 0, manual: 0, sum: n }};
      }};
      const [el, ag] = await Promise.all([getEl(env), getAg(env)]);
      const silverList = Array.isArray(body.silver) ? body.silver : [];
      const elList = Array.isArray(body.electroless) ? body.electroless : [];
      if (!ag.days) ag.days = [];
      const silverAuto = day => Number(day.bars !== undefined && day.bars !== null ? day.bars : (day.items || []).length) || 0;
      for (const item of silverList) {{
        const date = String((item && item.date) || "").trim();
        if (!dateOk(date)) continue;
        const day = ag.days.find(d => d.date === date);
        const manual = item.manual === true;
        if (item.parts && typeof item.parts === "object" && !Array.isArray(item.parts)) {{
          const p = partsOf(item.parts);
          if (day) {{
            if (p.am || p.pm || p.ot || p.manual) {{
              day.loadingBarsParts = {{ am: p.am, pm: p.pm, ot: p.ot }};
              day.loadingBars = p.am + p.pm + p.ot;
              day.loadingBarsManual = true;
            }} else {{
              delete day.loadingBarsParts;
              day.loadingBars = silverAuto(day);
              day.loadingBarsManual = false;
            }}
            if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, date)) delete ag.loadingBarsByDate[date];
          }} else {{
            if (!ag.loadingBarsByDate || typeof ag.loadingBarsByDate !== "object") ag.loadingBarsByDate = {{}};
            if (p.am || p.pm || p.ot || p.manual) ag.loadingBarsByDate[date] = {{ am: p.am, pm: p.pm, ot: p.ot }};
            else delete ag.loadingBarsByDate[date];
          }}
        }} else if (item.revert === true || !manual) {{
          // 자동(A 입력 줄 수)으로 복귀
          if (day) {{
            delete day.loadingBarsParts;
            day.loadingBars = silverAuto(day);
            day.loadingBarsManual = false;
          }}
          if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, date)) delete ag.loadingBarsByDate[date];
        }} else if (hasVal(item.value)) {{
          // 구버전 클라이언트(단일 수동값) 호환
          if (day) {{
            delete day.loadingBarsParts;
            day.loadingBars = clampLb(item.value);
            day.loadingBarsManual = true;
            if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, date)) delete ag.loadingBarsByDate[date];
          }} else {{
            if (!ag.loadingBarsByDate || typeof ag.loadingBarsByDate !== "object") ag.loadingBarsByDate = {{}};
            if (clampLb(item.value) > 0) ag.loadingBarsByDate[date] = clampLb(item.value);
            else delete ag.loadingBarsByDate[date];
          }}
        }}
      }}
      for (const item of elList) {{
        const date = String((item && item.date) || "").trim();
        if (!dateOk(date)) continue;
        if (!el.loadingBars || typeof el.loadingBars !== "object" || Array.isArray(el.loadingBars)) el.loadingBars = {{}};
        if (item.parts && typeof item.parts === "object" && !Array.isArray(item.parts)) {{
          const p = partsOf(item.parts);
          el.loadingBars[date] = (p.am || p.pm || p.ot || p.manual) ? {{ am: p.am, pm: p.pm, ot: p.ot, manual: p.manual }} : null;
        }} else {{
          el.loadingBars[date] = hasVal(item.value) ? clampLb(item.value) : null;
        }}
      }}
      if (env.CMTS_DATA && silverList.length) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
      if (env.CMTS_DATA && elList.length) await env.CMTS_DATA.put("electroless", JSON.stringify(el));
      return jsonResp({{ ok: true, silver: ag, electroless: el, saved: {{ silver: silverList.length, electroless: elList.length }} }});
    }}

    if (p === "/api/electroless" && (request.method === "POST" || request.method === "PUT")) {{
      const body = await request.json().catch(() => ({{}}));
      const dateStr = String(body.date || "").trim();
      const hasLB = ("loadingBars" in body) && body.loadingBars !== null && body.loadingBars !== undefined && body.loadingBars !== "";
      const lbVal = hasLB ? Math.max(0, Math.round(Number(body.loadingBars) || 0)) : null;
      const hasAny = body.bath_reset || body.a1_add !== null || body.a2_add !== null || body.a3_add !== null || body.daily_add !== null || body.um_10min !== null || hasLB;
      if (!dateStr || !hasAny) return jsonResp({{ ok: false, message: "입력값이 없습니다." }}, 400);

      const el = await getEl(env);
      const recs = el.records || [];
      const mmdd = dateStr.slice(5);
      const isEdit = request.method === "PUT" && Number.isInteger(body.edit_index) && recs[body.edit_index] && recs[body.edit_index].type === "entry";

      if (isEdit) {{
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
      }} else {{
        if (body.bath_reset) {{
          let maxBath = 1;
          for (const r of recs) if (r.type === "bath_reset") maxBath = Math.max(maxBath, r.bath || 1);
          recs.push({{ type: "bath_reset", bath: maxBath + 1, date: dateStr, full_date: dateStr, label: "건욕" }});
        }}
        const daily = Number(body.daily_add || 0);
        if (daily > 0 || body.um_10min !== null || body.a1_add !== null || body.a2_add !== null || body.a3_add !== null || hasLB) {{
          // 건욕 직후가 아니면 같은 날짜 마지막 entry에 누적
          const last = recs[recs.length - 1];
          const sameDayIdx = (!body.bath_reset && last && last.type !== "bath_reset")
            ? recs.findLastIndex(r => r.type === "entry" && (r.full_date === dateStr || (!r.full_date && r.date === mmdd && Number(dateStr.slice(0,4)) === 2026)))
            : -1;
          const resetAfter = sameDayIdx >= 0 ? recs.slice(sameDayIdx + 1).some(r => r.type === "bath_reset") : false;
          if (sameDayIdx >= 0 && !resetAfter) {{
            const cur = recs[sameDayIdx];
            const addVal = (a, b) => (a === null && b === null) ? null : (Number(a || 0) + Number(b || 0));
            cur.a1_add = addVal(cur.a1_add, body.a1_add);
            cur.a2_add = addVal(cur.a2_add, body.a2_add);
            cur.a3_add = addVal(cur.a3_add, body.a3_add);
            const sumDaily = Number(cur.daily_add || 0) + daily;
            cur.daily_add = sumDaily || null;
            if (body.um_10min !== null && body.um_10min !== undefined) cur.um_10min = body.um_10min;
            if (hasLB) cur.loadingBars = Number(cur.loadingBars || 0) + lbVal;
          }} else {{
            recs.push({{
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
            }});
          }}
        }}
      }}
      el.records = recs;
      recalcEl(el);
      if (env.CMTS_DATA) await env.CMTS_DATA.put("electroless", JSON.stringify(el));
      return jsonResp({{ ok: true, electroless: el }});
    }}

    if (p === "/api/silver" && (request.method === "POST" || request.method === "PUT")) {{
      const body = await request.json().catch(() => ({{}}));
      const dateStr = String(body.date || "").trim();
      const settingsRaw = env.CMTS_DATA ? await env.CMTS_DATA.get("settings") : null;
      const settings = settingsRaw ? JSON.parse(settingsRaw) : {{ silver_default_m: 12, silver_dm2_divisor: 1.2, silver_default_rows: 10 }};
      const defM = Number(settings.silver_default_m) || 12;
      const dmDiv = Number(settings.silver_dm2_divisor) || 1.2;

      const rawItems = Array.isArray(body.items) ? body.items : [{{ a: body.a, m: body.m, qty: body.qty, slot: body.slot }}];
      const validItems = [];
      for (const it of rawItems) {{
        const a = Number(it.a);
        const m = (it.m === null || it.m === undefined || it.m === "") ? defM : Number(it.m);
        if (!a || a <= 0 || !m || m <= 0) continue;
        const qty = (it.qty !== null && it.qty !== undefined && it.qty !== "") ? Number(it.qty) : null;
        // 구분(오전/오후/잔업) 보존, 없으면 오전
        const ah = Math.round((a * m / 60) * 10000) / 10000;
        const dm2 = Math.round((a / dmDiv) * 100) / 100;
        const slot = (it.slot === "pm" || it.slot === "ot") ? it.slot : "am";
        validItems.push({{ a, m, ah, dm2, qty, slot }});
      }}
      if (!dateStr || (request.method === "POST" && validItems.length === 0)) {{
        return jsonResp({{ ok: false, message: "날짜와 A(암페어) 값을 최소 1개 이상 입력해 주세요." }}, 400);
      }}

      const ag = await getAg(env);
      const days = ag.days || [];
      let dayObj = days.find(d => d.date === dateStr);
      if (request.method === "PUT" && validItems.length === 0) {{
        ag.days = days.filter(d => d.date !== dateStr);
        if (env.CMTS_DATA) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
        return jsonResp({{ ok: true, silver: ag, added: 0 }});
      }}
      if (!dayObj) {{
        const yr = Number(dateStr.slice(0, 4));
        const mm = Number(dateStr.slice(5, 7));
        const dd = Number(dateStr.slice(8, 10));
        dayObj = {{ date: dateStr, label: `${{mm}}/${{dd}}`, year: yr, month: mm, bars: 0, loadingBars: 0, loadingBarsManual: false, total_ah: 0, total_dm2: 0, total_qty: 0, items: [] }};
        days.push(dayObj);
        days.sort((x, y) => x.date.localeCompare(y.date));
      }}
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
      const dropMapLB = () => {{ if (ag.loadingBarsByDate && Object.prototype.hasOwnProperty.call(ag.loadingBarsByDate, dateStr)) delete ag.loadingBarsByDate[dateStr]; }};
      if (lbManual && hasLB) {{
        delete dayObj.loadingBarsParts;
        dayObj.loadingBars = Math.max(0, Math.round(Number(body.loadingBars) || 0));
        dayObj.loadingBarsManual = true;
        dropMapLB();
      }} else if (("loadingBars" in body) || ("loadingBarsManual" in body)) {{
        delete dayObj.loadingBarsParts;
        dayObj.loadingBars = dayObj.bars;
        dayObj.loadingBarsManual = false;
        dropMapLB();
      }} else if (dayObj.loadingBarsManual && dayObj.loadingBars !== null && dayObj.loadingBars !== undefined) {{
        // 구버전 클라이언트: 기존 수동값 유지
      }} else if (mapObj) {{
        // 로딩바 탭에서 먼저 입력해 둔 오전/오후/잔업 값을 날짜 기록으로 옮김
        dayObj.loadingBarsParts = {{ am: mapAm, pm: mapPm, ot: mapOt }};
        dayObj.loadingBars = mapAm + mapPm + mapOt;
        dayObj.loadingBarsManual = true;
        dropMapLB();
      }} else if (mapLB !== undefined && mapLB !== null) {{
        // 로딩바 탭에서 먼저 입력해 둔 수동값을 날짜 기록으로 옮김
        dayObj.loadingBars = Math.max(0, Math.round(Number(mapLB) || 0));
        dayObj.loadingBarsManual = true;
        dropMapLB();
      }} else {{
        delete dayObj.loadingBarsParts;
        dayObj.loadingBars = dayObj.bars;
        dayObj.loadingBarsManual = false;
      }}

      ag.days = days;
      if (env.CMTS_DATA) await env.CMTS_DATA.put("silver", JSON.stringify(ag));
      return jsonResp({{ ok: true, silver: ag, added: validItems.length }});
    }}

    return new Response("Not Found", {{ status: 404 }});
  }}
}};
'''

out_path = os.path.join(DIR, "worker.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(worker_js)
print(f"Built {{out_path}} ({{len(worker_js)}} bytes)")
