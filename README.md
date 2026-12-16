# TEAM 4 무전해 · 은도금 공정 관리 웹앱

모바일(iPhone Safari PWA) 및 PC에서 무전해 턴수(`DDDA`)와 은도금 `Ah`·표면적(`dm²`)을 실시간으로 기입·조회·엑셀 내보내기할 수 있는 TEAM 4 공정 관리 앱입니다.

## 주요 기능
- **무전해 입력 / 건욕 통계**: 일일 보충량(08:30 / 13:30 / 15:30), 누적 보충량, 턴수(Turn), 횟수, 도금속도(`µm/10min`), 건욕 기준 평균 통계
- **은도금 Ah**: A(암페어)·h(분)·EA(작업수량) 입력 시 `Ah = A × h / 60`, `dm² = A / 1.2` 자동 계산, 일별·월별·연간 집계 및 로딩바수 산출
- **실시간 공유**: Cloudflare Workers + KV 저장소를 통해 모든 접속자가 동일한 데이터를 실시간 공유
- **엑셀(.xlsx) 다운로드**: 무전해 턴수, 건욕 통계, 은도금 일별/상세/월별·연간 5개 시트 내보내기

## 접속 주소
- https://team4.rusicalis.workers.dev

## 파일 구성
- `index.html`: 프론트엔드 PWA 화면 및 엑셀 내보내기
- `build_worker.py` / `worker.js`: Cloudflare Worker 빌드 및 KV API
- `data/electroless.json`: 무전해 초기 데이터
- `data/silver-ah.json`: 은도금 Ah 초기 데이터
- `apple-touch-icon.png`, `icon-512.png`: 홈 화면 바로가기 아이콘
