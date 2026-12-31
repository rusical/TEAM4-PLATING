# -*- coding: utf-8 -*-
"""worker_template.js 의 __PLACEHOLDER__ 를 실제 파일 내용으로 치환해 worker.js 빌드."""
import base64, json, os

DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(DIR, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()
with open(os.path.join(DIR, "sarc.html"), "r", encoding="utf-8") as f:
    sarc_html = f.read().replace("./apple-touch-icon.png", "/apple-touch-icon.png").replace("./icon-192.png", "/icon-512.png")
with open(os.path.join(DIR, "sw.js"), "r", encoding="utf-8") as f:
    sw_js = f.read()
with open(os.path.join(DIR, "apple-touch-icon.png"), "rb") as f:
    apple_b64 = base64.b64encode(f.read()).decode("ascii")
with open(os.path.join(DIR, "icon-512.png"), "rb") as f:
    icon_b64 = base64.b64encode(f.read()).decode("ascii")
with open(os.path.join(DIR, "apple-touch-icon-dark.png"), "rb") as f:
    apple_dark_b64 = base64.b64encode(f.read()).decode("ascii")
with open(os.path.join(DIR, "icon-dark-512.png"), "rb") as f:
    icon_dark_b64 = base64.b64encode(f.read()).decode("ascii")
with open(os.path.join(DIR, "data", "electroless.json"), "r", encoding="utf-8") as f:
    el_json = json.load(f)
with open(os.path.join(DIR, "data", "silver-ah.json"), "r", encoding="utf-8") as f:
    ag_json = json.load(f)

with open(os.path.join(DIR, "worker_template.js"), "r", encoding="utf-8") as f:
    template = f.read()

repl = {
    "__HTML__": json.dumps(html, ensure_ascii=False),
    "__SARC_HTML__": json.dumps(sarc_html, ensure_ascii=False),
    "__SW_JS__": json.dumps(sw_js, ensure_ascii=False),
    "__APPLE_ICON_B64__": json.dumps(apple_b64),
    "__ICON_512_B64__": json.dumps(icon_b64),
    "__APPLE_ICON_DARK_B64__": json.dumps(apple_dark_b64),
    "__ICON_512_DARK_B64__": json.dumps(icon_dark_b64),
    "__DEFAULT_EL__": json.dumps(el_json, ensure_ascii=False),
    "__DEFAULT_AG__": json.dumps(ag_json, ensure_ascii=False),
}
worker_js = template
for k, v in repl.items():
    if k not in worker_js:
        raise SystemExit(f"placeholder missing in template: {k}")
    worker_js = worker_js.replace(k, v)
leftover = [k for k in repl if k in worker_js]
if leftover:
    raise SystemExit(f"unreplaced placeholders: {leftover}")

out_path = os.path.join(DIR, "worker.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(worker_js)
print(f"Built {out_path} ({len(worker_js)} bytes)")
