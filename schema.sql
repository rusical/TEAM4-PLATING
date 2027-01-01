-- TEAM 4 불량 공유 D1 스키마 (team4-defects)
-- Worker 첫 요청 시 worker_template.js의 ensureDefectSchema()가 동일 문장을 자동 실행한다.
-- 수동 적용: wrangler d1 execute team4-defects --file=schema.sql --remote (D1:Edit 권한 있는 토큰 필요)

CREATE TABLE IF NOT EXISTS defects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  line TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  keyword TEXT NOT NULL DEFAULT '',
  est_cause TEXT NOT NULL DEFAULT '',
  est_action TEXT NOT NULL DEFAULT '',
  final_cause TEXT NOT NULL DEFAULT '',
  final_action TEXT NOT NULL DEFAULT '',
  approved_comment_id INTEGER,
  status TEXT NOT NULL DEFAULT 'pending',
  image_key TEXT NOT NULL,
  thumb_key TEXT NOT NULL DEFAULT '',
  extra_photos TEXT NOT NULL DEFAULT '[]',
  approved_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_defects_created ON defects(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_defects_line_status ON defects(line, status);
CREATE INDEX IF NOT EXISTS idx_defects_keyword ON defects(keyword);
-- 2026-12-31.2: 불량 사진 최대 5장 — 2장째~ R2 키·썸네일 JSON 배열 (기존 테이블에도 멱등 추가)
-- ALTER TABLE defects ADD COLUMN extra_photos TEXT NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS defect_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  defect_id INTEGER NOT NULL REFERENCES defects(id) ON DELETE CASCADE,
  author TEXT NOT NULL DEFAULT '',
  cause_text TEXT NOT NULL DEFAULT '',
  action_text TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  photos_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);
-- 2026-12-30.19: 기존 D1 마이그레이션 (이미 있으면 무시)
-- ALTER TABLE defect_comments ADD COLUMN photos_json TEXT NOT NULL DEFAULT '[]';
CREATE INDEX IF NOT EXISTS idx_defect_comments_defect ON defect_comments(defect_id, created_at);

-- 2026-12-30.19: 댓글 사진 중 "원인 규명 사진"으로 채택한 사진 (불량별 · 사진 키 유니크)
-- photo_key = R2 키(defects/comments/YYYY/MM/<uuid>.jpg) · /api/defects/:id/cause-photos 로 채택/해제
CREATE TABLE IF NOT EXISTS defect_cause_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  defect_id INTEGER NOT NULL,
  comment_id INTEGER NOT NULL,
  photo_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(defect_id, photo_key)
);
CREATE INDEX IF NOT EXISTS idx_defect_cause_photos_defect ON defect_cause_photos(defect_id, created_at);

CREATE TABLE IF NOT EXISTS defect_keywords (
  keyword TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);

-- 웹푸시 구독(강한 일관성 저장소). worker_template.js ensurePushSchema()가 첫 요청 시 자동 생성하고,
-- 기존 KV(push:subs · push:admin_sub)는 첫 조회 때 이 표로 1회 마이그레이션된다.
CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  ua TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT '',
  device_key_hash TEXT NOT NULL DEFAULT '',
  member_name TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_push_subs_role ON push_subs(role);
CREATE INDEX IF NOT EXISTS idx_push_subs_device ON push_subs(device_key_hash);
-- 2026-12-29.4: 옵션 '내 이름'(push_subs.member_name) — 기존 DB는 worker_template.js ensurePushSchema()가 ALTER TABLE로 추가한다.

-- 자동 알림(로딩바 · 18:30 통합 브리핑 · 08:00 교육/시험 · 시험 결과 브리핑) 하루 1회 중복 방지 상태.
-- worker_template.js ensureSchedSchema()가 첫 접근 시 자동 생성한다.
CREATE TABLE IF NOT EXISTS notify_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

-- 2026-12-29: TEAM 4 달력 일정(누구나 등록/수정/삭제 · 매일 07:00 관리자·라인장 알림) + 앱 설정(PIN 해시 저장).
-- worker_template.js ensureCalendarSchema()가 첫 접근 시 자동 생성한다.
CREATE TABLE IF NOT EXISTS team_calendar_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_date TEXT NOT NULL,
  end_date TEXT NOT NULL DEFAULT '',
  event_time TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  memo TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT 'green',
  author TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_calendar_date ON team_calendar_events(event_date, event_time, id);
-- 기존 DB(달력 1차 버전)는 worker_template.js ensureCalendarSchema()가 ALTER TABLE로 end_date 를 추가한다.

-- 2026-12-29.3: 실시간 동기화 리비전(데이터/달력 변경마다 +1) — GET /api/sync-rev
CREATE TABLE IF NOT EXISTS sync_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

-- app_settings: admin_pin_hash · lead_pin_hash · last_calendar_notify_date (값은 SHA-256 해시 등 — 평문 PIN 저장 안 함)
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO defect_keywords(keyword, created_at) VALUES
  ('밀착불량', '2026-12-01T00:00:00.000Z'),
  ('핀홀', '2026-12-01T00:00:00.000Z'),
  ('얼룩', '2026-12-01T00:00:00.000Z'),
  ('변색', '2026-12-01T00:00:00.000Z'),
  ('두께불량', '2026-12-01T00:00:00.000Z'),
  ('전처리', '2026-12-01T00:00:00.000Z'),
  ('박리', '2026-12-01T00:00:00.000Z'),
  ('이물', '2026-12-01T00:00:00.000Z'),
  ('치수불량', '2026-12-01T00:00:00.000Z'),
  ('기타', '2026-12-01T00:00:00.000Z');

-- 2026-12-29.6: 약품투입 탭 — 탱크·분석항목·분석값·이벤트(건욕·반건욕·보충·투입·이슈) D1 테이블.
-- worker_template.js ensureChemSchema()가 첫 요청 시 동일 문장을 실행하고, 은도금 15탱크/39항목을 INSERT OR IGNORE 시드한다.
CREATE TABLE IF NOT EXISTS chem_tanks (
  tank_key TEXT PRIMARY KEY,
  line_id TEXT NOT NULL DEFAULT 'silver',
  tank_no TEXT NOT NULL DEFAULT '',
  tank_name TEXT NOT NULL DEFAULT '',
  tank_volume_l REAL,
  initial_bath_date TEXT NOT NULL DEFAULT '',
  bath_cycle_days INTEGER,
  max_partial_drain_pct REAL,
  default_chemical TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  sort_order INTEGER,
  is_hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_chem_tanks_line ON chem_tanks(line_id, tank_no);

CREATE TABLE IF NOT EXISTS chem_items (
  item_key TEXT PRIMARY KEY,
  tank_key TEXT NOT NULL DEFAULT '',
  line_id TEXT NOT NULL DEFAULT 'silver',
  item_name TEXT NOT NULL DEFAULT '',
  unit TEXT NOT NULL DEFAULT '',
  spec_min REAL,
  spec_max REAL,
  control_min REAL,
  control_max REAL,
  target_value REAL,
  chemical_name TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT '',
  control_line REAL,
  sort_order INTEGER
);
CREATE INDEX IF NOT EXISTS idx_chem_items_tank ON chem_items(tank_key, line_id);

CREATE TABLE IF NOT EXISTS chem_analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  line_id TEXT NOT NULL DEFAULT 'silver',
  tank_no TEXT NOT NULL DEFAULT '',
  item_name TEXT NOT NULL DEFAULT '',
  unit TEXT NOT NULL DEFAULT '',
  measured_at TEXT NOT NULL DEFAULT '',
  value REAL NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'mes',
  imported_at TEXT NOT NULL DEFAULT '',
  UNIQUE(line_id, tank_no, item_name, measured_at)
);
CREATE INDEX IF NOT EXISTS idx_chem_analyses_lookup ON chem_analyses(line_id, tank_no, measured_at);

CREATE TABLE IF NOT EXISTS chem_events (
  id TEXT PRIMARY KEY,
  line_id TEXT NOT NULL DEFAULT 'silver',
  tank_key TEXT NOT NULL DEFAULT '',
  tank_no TEXT NOT NULL DEFAULT '',
  event_type TEXT NOT NULL DEFAULT 'dose',
  event_date TEXT NOT NULL DEFAULT '',
  chemical_name TEXT NOT NULL DEFAULT '',
  amount REAL,
  unit TEXT NOT NULL DEFAULT '',
  memo TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_chem_events_date ON chem_events(line_id, tank_no, event_date);
CREATE INDEX IF NOT EXISTS idx_chem_events_tankkey ON chem_events(tank_key, event_date);

-- 2026-12-29.8: 약품투입 공정 연결(탱크 카드 사이 연결선) — 관리자 배치/명칭 편집에서 관리.
-- worker_template.js ensureChemSchema()가 첫 요청 시 동일 문장(CREATE TABLE IF NOT EXISTS)을 실행한다.
CREATE TABLE IF NOT EXISTS chem_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  line_id TEXT NOT NULL DEFAULT 'silver',
  from_tank TEXT NOT NULL DEFAULT '',
  to_tank TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT '',
  UNIQUE(line_id, from_tank, to_tank)
);
CREATE INDEX IF NOT EXISTS idx_chem_links_line ON chem_links(line_id, sort_order);

-- 2026-12-30.5: 페이지별 '이름 입력 중' 실시간 표시 — worker_template.js ensurePresenceSchema()가 첫 요청 시 자동 생성.
-- tab: electroless | silver | loading | chem | defects | calendar · 20초 지난 행은 만료(heartbeat 6초)
CREATE TABLE IF NOT EXISTS editing_presence (
  tab TEXT NOT NULL,
  device_id TEXT NOT NULL,
  name TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(tab, device_id)
);
CREATE INDEX IF NOT EXISTS idx_presence_updated ON editing_presence(updated_at);

-- 2026-12-30.6: 은판 무게 기록(날짜별 1건 UNIQUE) — worker_template.js ensureChemSchema()가 첫 요청 시 생성 + 25건 INSERT OR IGNORE 시드.
-- 사용량 = 직전(과거) 날짜의 total_kg(없으면 weight_kg) − 현재 날짜 weight_kg.
CREATE TABLE IF NOT EXISTS silver_plate_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  log_date TEXT NOT NULL UNIQUE,
  weight_kg REAL NOT NULL,
  added_kg REAL,
  total_kg REAL,
  note TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_silver_plate_logs_date ON silver_plate_logs(log_date);
-- 2026-12-30.6: chem_events.chem_name(약품명)·chem_tanks.group_name(탱크 그룹) — worker_template.js ensureChemSchema()가 ALTER TABLE 로 추가한다.

-- 2026-12-30.6: 근퇴 기록 — worker_template.js ensureAttendanceSchema()가 첫 요청 시 동일 문장을 실행한다.
-- 식사X 보정: 17:00은 그대로, 그 외 +30분(최대 23:59) · GET 은 admin/lead 만 전체+weeklyTotals, 일반은 본인만.
-- 2026-12-30.10: 관리자 특별연장근무제도 지정 주차 64시간 — PUT/POST /api/attendance/special-week (관리자 PIN).
CREATE TABLE IF NOT EXISTS attendance_special_weeks (
  week_start TEXT PRIMARY KEY,
  limit_hours INTEGER NOT NULL DEFAULT 64,
  updated_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS team_attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_date TEXT NOT NULL,
  line TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  in_time TEXT NOT NULL,
  raw_out_time TEXT NOT NULL,
  out_time TEXT NOT NULL,
  no_meal INTEGER NOT NULL DEFAULT 0,
  leave_type TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(work_date, name)
);
-- 2026-12-30.12: 기존 D1 테이블 마이그레이션 (이미 있으면 무시)
-- ALTER TABLE team_attendance ADD COLUMN leave_type TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_attendance_date ON team_attendance(work_date);

-- 2026-12-30.17: 💬 팀 채팅방 — worker_template.js ensureChatSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- 전 팀원 읽기·쓰기(PIN 없음) · reply_to_* 는 카톡식 '답장' 인용(원본 메시지 id·작성자·요약) · client_id 는 중복 전송 방지 키.
CREATE TABLE IF NOT EXISTS team_chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  client_id TEXT NOT NULL DEFAULT '',
  sender_id TEXT NOT NULL DEFAULT '',
  reply_to_id INTEGER,
  reply_to_author TEXT NOT NULL DEFAULT '',
  reply_to_text TEXT NOT NULL DEFAULT '',
  photos_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT ''
);
-- 2026-12-30.19: 채팅 사진 첨부 — photos_json 은 R2 키 배열(chat/YYYY/MM/<uuid>.jpg) · GET /api/chat/photo/<key>
-- ALTER TABLE team_chat_messages ADD COLUMN photos_json TEXT NOT NULL DEFAULT '[]';
CREATE INDEX IF NOT EXISTS idx_team_chat_created ON team_chat_messages(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_team_chat_client ON team_chat_messages(client_id);

-- 2026-12-31.17: 📝 '나에게' 분할 방(관리자 전용 · 나만 보임) — worker_template.js ensureSelfChatSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- 팀 채팅(team_chat_messages)과 완전히 분리된 표 — /api/chat · /api/notices · 엑셀(팀_채팅기록) 어디에도 섞이지 않는다.
-- 모든 /api/self-chat* 요청은 관리자 PIN 해시(isAdminPin) 필수 · notify_push=1 이면 role='admin' 기기 전부로 푸시(2026-12-31.19: 보낸 기기 포함).
-- 2026-12-31.19: acked_at — notify_push=1 메모는 0(미확인)으로 저장되고 '확인' 버튼(POST /api/self-chat/ack)을 눌러야만 acked_at=now 로 정리된다 · 조용한 메모(notify_push=0)는 저장 시 acked_at=now.
-- 사진은 R2 selfchat/YYYY/MM/<uuid>.jpg · GET /api/self-chat/photo/<key> (관리자 PIN 필수).
CREATE TABLE IF NOT EXISTS self_chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL DEFAULT '',
  photos_json TEXT NOT NULL DEFAULT '[]',
  reply_to_id INTEGER,
  reply_to_text TEXT NOT NULL DEFAULT '',
  notify_push INTEGER NOT NULL DEFAULT 0,
  acked_at INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_self_chat_created ON self_chat_messages(created_at DESC, id DESC);

-- 2026-12-31.22: 관리자 전용 '로그'(변경 감사 로그 · 되돌리기) — worker_template.js ensureAuditSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- action: create | update | delete | revert · target: silver_plate | attendance | chem_analysis | defect | loadingbar | ...
-- before_json / after_json = 변경 전·후 스냅샷(JSON) · reverted_at > 0 이면 이미 되돌린 기록 · created_at = epoch ms
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL DEFAULT '',
  target TEXT NOT NULL DEFAULT '',
  target_id TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  before_json TEXT NOT NULL DEFAULT '',
  after_json TEXT NOT NULL DEFAULT '',
  reverted_at INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_audit_target ON audit_logs(target, created_at DESC);

-- 2026-12-31.23: 관리자 전용 '연차'(연도별 부여 일수 · 사용/잔여 자동 계산) — worker_template.js ensureAdminExtraSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- granted_days = 연간 부여 일수(기본 15 · 관리자 수정) · used 는 team_attendance.leave_type 에서 자동 계산(annual=1일 · am_half/pm_half/legacy 반차=0.5일 · 휴가·조퇴는 otherLeave 로 분리)
-- PUT /api/admin/leave · GET /api/admin/leave?year=2026 — 전부 관리자 PIN 해시(isAdminPin) 필수 · 변경은 audit_logs(target 'leave') 에 기록
CREATE TABLE IF NOT EXISTS admin_leave_allocations (
  year INTEGER NOT NULL,
  member TEXT NOT NULL,
  granted_days REAL NOT NULL DEFAULT 15,
  note TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (year, member)
);

-- 2026-12-31.23: 관리자 전용 '점검'(설비 점검·교체 주기 타이머) — worker_template.js ensureAdminExtraSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- cycle_days = 주기(일) · last_done_date = 마지막 점검일(빈 값 = 미기록 · 가짜 점검 기록 없음) · 다음 예정일 = last_done_date + cycle_days · D-day 는 KST 오늘 기준
-- 표가 비어 있으면 샘플 6종을 한 번만 시드(app_settings 'admin_maint_seeded') · POST/PUT/POST :id/done/DELETE 모두 관리자 PIN 해시(isAdminPin) 필수 · audit_logs(target 'maint')
CREATE TABLE IF NOT EXISTS admin_maint_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  area TEXT DEFAULT '',
  cycle_days INTEGER NOT NULL,
  last_done_date TEXT DEFAULT '',
  note TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  updated_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_maint_sort ON admin_maint_items(sort_order, id);


-- 2027-01-01.1: 관리자 요약 '근퇴 미입력 개별 알림' 발송 기록 — worker_template.js ensureAttRemindSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- (work_date, member_name) 당 1행 · 재발송 시 sent_at 갱신 · 발송에 성공한 경우에만 기록(구독 기기 0대면 기록 안 함) · sent_by 는 'admin' 고정
-- POST /api/admin/attendance-remind (관리자 PIN 해시 isAdminPin 필수 · 해당 이름의 알림 구독 기기로만 웹 푸시 · alerts/team_chat 기록 없음)
CREATE TABLE IF NOT EXISTS att_remind_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_date TEXT NOT NULL,
  member_name TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  sent_by TEXT NOT NULL DEFAULT 'admin',
  device_count INTEGER NOT NULL DEFAULT 0,
  UNIQUE (work_date, member_name)
);
CREATE INDEX IF NOT EXISTS idx_att_remind_date ON att_remind_logs(work_date);

-- 2027-01-01.1: 관리자 전용 '연차' — 팀원별 입사일(연도 공통 1행). granted_days 자동 계산은 worker_template.js calcAnnualLeaveFromHireDate 가 수행한다.
-- admin_leave_allocations.is_manual 컬럼이 추가된다(멱등 ALTER · 1 = 관리자가 직접 넣은 수동 부여, 0 = 입사일 자동 계산 사용).
CREATE TABLE IF NOT EXISTS admin_leave_profiles (
  member TEXT PRIMARY KEY,
  hire_date TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);

-- 2027-01-01.2: 관리자 전용 '실적'(MES) — worker_template.js ensureMesSchema() 가 첫 요청 시 동일 문장을 자동 실행한다.
-- mes_sales_rows: MES 수주실적(수주일자 orderedDateTime · 작업완료 processCompletedDate · 품번 itemNo · 단가 platingUnitPrice · 수주금액 platingPrice)
--   또는 CMTS sales_all(orderSalesReportRows) 행을 정규화해 적재. row_key = orderNo|partNo|process|orderDate|qty|unitPrice|amount 해시(UPSERT 키, 완료일은 제외 → 나중에 완료일이 채워져도 같은 행 갱신).
--   line_id: plating(없으면 process) 에 '무전해·NNI·니켈' → electroless, '은' → silver, 그 외 → other
CREATE TABLE IF NOT EXISTS mes_sales_rows (
  row_key TEXT PRIMARY KEY,
  order_no TEXT NOT NULL DEFAULT '',
  order_date TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  completion_date TEXT NOT NULL DEFAULT '',
  customer TEXT NOT NULL DEFAULT '',
  part_no TEXT NOT NULL DEFAULT '',
  part_name TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL DEFAULT '',
  plating TEXT NOT NULL DEFAULT '',
  process TEXT NOT NULL DEFAULT '',
  line_id TEXT NOT NULL DEFAULT 'other',
  qty REAL NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT '',
  unit_price REAL NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0,
  surface_area REAL NOT NULL DEFAULT 0,
  surface_area_total REAL NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'mes',
  pulled_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_mes_sales_order_date ON mes_sales_rows(order_date);
CREATE INDEX IF NOT EXISTS idx_mes_sales_completion_date ON mes_sales_rows(completion_date);
CREATE INDEX IF NOT EXISTS idx_mes_sales_line ON mes_sales_rows(line_id);
CREATE INDEX IF NOT EXISTS idx_mes_sales_customer ON mes_sales_rows(customer);
CREATE INDEX IF NOT EXISTS idx_mes_sales_part_no ON mes_sales_rows(part_no);
CREATE INDEX IF NOT EXISTS idx_mes_sales_order_no ON mes_sales_rows(order_no);

-- 2027-01-01.2: MES 동기화 메타(key/value) — last_pull_at · last_source · last_count · last_from · last_to · last_status · last_error · last_import_at
CREATE TABLE IF NOT EXISTS mes_sync_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL DEFAULT 0
);

-- 2027-01-01.2: 라인별 '인력 사용 시간' 수기 입력(외주·파견) — line_id IN ('silver','electroless') · (work_date, line_id) 당 1행
-- 총근무시간 = 팀원(team_attendance work_minutes ÷ 60) + 인력(mes_labor_hours hours) · M/H = 완료금액 ÷ 총근무시간
CREATE TABLE IF NOT EXISTS mes_labor_hours (
  work_date TEXT NOT NULL,
  line_id TEXT NOT NULL,
  hours REAL NOT NULL DEFAULT 0,
  headcount REAL,
  note TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (work_date, line_id)
);

-- 2027-01-01.3: 새 테이블·컬럼 없음 (D1 스키마 변경 0)
-- · 연차 본인 조회 GET /api/leave/self 는 기존 admin_leave_allocations · admin_leave_profiles · team_attendance · team_calendar_events 를 읽기만 한다
-- · 인력 사용 시간 월별 달력 입력은 기존 mes_labor_hours(work_date, line_id, hours, headcount, note, updated_at) 를 그대로 PUT/DELETE 한다


-- 2027-01-01.7: 🔗 CMTS V1.1.134 실시간 연동 — 그룹웨어 「주차근무확인」 근무시간(gw_work_hours) · 동기화 이력(sync_log)
-- · CMTS attendance_all.rows 만 적재한다 — team_attendance · mes_sales_rows · mes_labor_hours · chem_* 스키마/데이터는 건드리지 않는다
-- · work_minutes = max(0, (clock_out - clock_in) - 겹침 12:00~13:00 - 겹침 17:00~17:30)  (CMTS worktime-core.js 와 동일)
-- · line_id = 'silver' | 'electroless' | ''(라인장·미매핑 → 팀 합계만, 억지 배분 금지)
CREATE TABLE IF NOT EXISTS gw_work_hours (
  work_date TEXT NOT NULL,
  staff_no TEXT NOT NULL,
  name TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  team TEXT NOT NULL DEFAULT '',
  line_id TEXT NOT NULL DEFAULT '',
  clock_in TEXT NOT NULL DEFAULT '',
  clock_out TEXT NOT NULL DEFAULT '',
  admin_start TEXT NOT NULL DEFAULT '',
  admin_end TEXT NOT NULL DEFAULT '',
  work_minutes INTEGER NOT NULL DEFAULT 0,
  admin_minutes INTEGER NOT NULL DEFAULT 0,
  overtime_minutes INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'cmts_gw',
  batch_id TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (work_date, staff_no)
);
CREATE INDEX IF NOT EXISTS idx_gw_work_hours_name ON gw_work_hours(name, work_date);
CREATE INDEX IF NOT EXISTS idx_gw_work_hours_line ON gw_work_hours(line_id, work_date);

-- 2027-01-01.7: 동기화 이력(언제 · 종류 · 건수 · 범위 · 클라이언트 · 메모)
CREATE TABLE IF NOT EXISTS sync_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  kind TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  from_date TEXT NOT NULL DEFAULT '',
  to_date TEXT NOT NULL DEFAULT '',
  client TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_sync_log_at ON sync_log(at DESC);

-- 2027-01-01.8: D1 읽기 최적화 캐시 무효화용 도메인 리비전 키 (새 테이블·컬럼 없음 — sync_state(key,value,updated_at) 행만 추가)
--   rev(전역 · 클라이언트 폴링) + rev_mes · rev_work · rev_labor · rev_lb · rev_plate · rev_chem · rev_all
--   bumpSyncRev(env, domains) 가 쓰기 시 함께 올리며, 관리자 캐시(t4cache:v1:*)는 이 리비전 서명이 다르면 절대 재사용하지 않는다.
--   KV 캐시 값: t4cache:v1:mesroll(공유 MES 롤업) · t4cache:v1:overview|trends|labor(응답 패밀리 맵) — D1 스키마 아님.
