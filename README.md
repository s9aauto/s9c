# s9c — S9모터스 현장용 아임웹 페이지·위젯 (s9c.co.kr)

아임웹 코드 위젯에는 **로더 몇 줄**만 두고, 실제 화면·동작은 이 저장소 파일이 jsDelivr로 서빙됩니다.
파일을 고쳐 push 한 뒤 퍼지 주소를 한 번 열면 사이트에 반영됩니다 (아임웹은 손대지 않음).

> **공개 저장소입니다.** 비밀번호·키·토큰과 고객 정보(이름·연락처·차량번호)는 절대 넣지 마세요.
> push 하기 전에 `python3 tools/check_secrets.py` 를 한 번 돌립니다.

## 한눈에 보기

| 페이지 | 아임웹 주소 | 아임웹이 부르는 파일(로더) | 본체 | 고칠 파일 | 설정(키) |
|---|---|---|---|---|---|
| 메인 (차량관리 시스템 첫 화면 · 상단바) | `/` | `pages/index.js` | `pages/index.app.js` | `src/index.html` | 없음 |
| 고객방문 v10 (설문 · 정비사 페이지 · 상담 카드) | `/check_point` | `pages/check_point.js` | `pages/check_point.app.js` | `src/check_point.html` | `mechPw` |
| 주행거리별 체크리스트 (차량관리 점검 시스템) | `/km_check` | `pages/km_check.js` | `pages/km_check.app.js` | `src/km_check.html` | `careKey` |
| 내 차 관리하기 v11 | `/maintenance` | `pages/maintenance.js` | `pages/maintenance.app.js` | `src/maintenance.html` | 없음 |
| 계기판 경고등 가이드 (샘플) | `/warning_lights` | `pages/warning_lights.js` | `pages/warning_lights.app.js` | `src/warning_lights.html` | 없음 |
| 점검 보고서 뷰어 v2 (고객용) | `/report?t=점검ID` | `pages/report.js` | `pages/report.app.js` | `pages/report.app.js` | 없음 |
| 추가정비 동의 v3 (고객용) | `/approve?t=토큰` | `pages/approve.js` | `pages/approve.app.js` | `pages/approve.app.js` | 없음 |
| 관리자 페이지 v1 (설문 결과 전체 보기) | `/admin_s9c` | `pages/admin_s9c.js` | `pages/admin_s9c.app.js` | `pages/admin_s9c.app.js` | 없음 |
| 고객 방문 관리자 va2 (회원 전용) | `/visit_admin` | `pages/visit_admin.js` | `pages/visit_admin.app.js` | `pages/visit_admin.app.js` | `adminPw` |
| 정비사 수첩 v4.8 (차량관리 시스템) | `/service_book` | — (본체를 바로 부름) | `pages/notebook.app.js` | `pages/notebook.app.js` | 없음 |
| 입고 차량 현황판 (직원 전용, 로그인) | 메뉴 숨김 페이지 | — | `shop-board.css`, `shop-board.js` | 같은 파일 | 없음 |

새 페이지는 `pages/<아임웹 주소 이름>.js` 로 추가하고 위 표에 한 줄 적습니다.

## 아임웹 코드 위젯에 넣는 줄

키가 없는 페이지 — 2줄
```html
<div id="s9-maintenance"></div>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/maintenance.js"></script>
```
`maintenance` 자리에 `warning_lights` 를 넣으면 경고등 페이지, `index` 를 넣으면 메인입니다.

키가 있는 페이지 — 3줄 (키는 자리 div 와 설정 줄 두 곳에 같이 넣습니다. 아임웹이 한쪽을 지워도 동작)
```html
<div id="s9-check_point" data-cfg='{"mechPw":"(값)"}'></div>
<script>window.S9_CFG=Object.assign(window.S9_CFG||{},{"mechPw":"(값)"});</script>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/check_point.js"></script>
```
```html
<div id="s9-km_check" data-cfg='{"careKey":"(값)"}'></div>
<script>window.S9_CFG=Object.assign(window.S9_CFG||{},{"careKey":"(값)"});</script>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/km_check.js"></script>
```

보고서 · 동의 · 관리자 — 2줄 (자리 div 는 예전 그대로, 스크립트 주소만 바뀜)
```html
<div id="s9report" style="min-height:60vh">보고서를 불러오는 중...</div>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/report.js"></script>
```
```html
<div id="s9approve" style="min-height:60vh">안내를 불러오는 중...</div>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/approve.js"></script>
```
```html
<div id="s9admin" style="min-height:70vh">관리자 페이지를 불러오는 중...</div>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/admin_s9c.js"></script>
```

고객 방문 관리자 — 화면 뼈대(HTML)는 아임웹 코드 위젯에 있습니다. 위젯 안의 예전 스크립트 줄(`app-assets/visitadmin.js`)을 아래 3줄로 바꿉니다.
```html
<div id="s9-visit_admin" data-cfg='{"adminPw":"(값)"}' style="display:none"></div>
<script>window.S9_CFG=Object.assign(window.S9_CFG||{},{"adminPw":"(값)"});</script>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/visit_admin.js"></script>
```

정비사 수첩 — 화면 뼈대(HTML)는 아직 아임웹 코드 위젯에 있습니다. 위젯 안의 스크립트 주소 한 줄만 바꿉니다.
```html
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/notebook.app.js?v=48"></script>
```
- 수첩은 로더 없이 본체를 바로 부릅니다(지금과 같은 실행 순서). 그래서 고친 내용을 바로 보이게 하려면 예전처럼 끝의 `?v=` 숫자를 올립니다.
- 위젯의 화면 뼈대를 이 저장소로 옮기면 다른 페이지처럼 2줄이 됩니다(할 일).

## 키·비밀번호는 저장소에 넣지 않습니다

| 설정 이름 | 쓰는 페이지 | 뜻 | 없을 때 |
|---|---|---|---|
| `mechPw` | 고객방문 `/check_point` | 정비사 페이지 비밀번호 | 설문은 그대로 되고 정비사 로그인만 되지 않음. 6초 뒤 로그인 오류 문구가 "설정이 없습니다"로 바뀜 |
| `careKey` | 점검 `/km_check` | 내차관리 기록 열람 키 | 점검은 그대로 되고 내차관리 기록 연동만 빠짐. 6초 뒤 화면 위에 안내 띠 |
| `adminPw` | 고객 방문 관리자 `/visit_admin` | 관리자 화면 비밀번호 | 어떤 값을 넣어도 들어갈 수 없음. 접속 화면에 "설정이 없습니다" 문구 |

- 값은 **아임웹 코드 위젯에만** 둡니다. 키를 바꿀 때는 서버(Supabase)와 아임웹 위젯만 바꾸면 되고 저장소는 그대로입니다.
- 이 README 와 파일 머리말의 예시는 반드시 `(값)` 으로 적습니다. 실제 값을 적으면 `tools/check_secrets.py` 가 막습니다.
- Supabase 주소와 공개용 키(`sb_publishable_…`)는 원래 브라우저에 공개되는 값이라 코드에 그대로 둡니다.

## 파일 구조

```
pages/<이름>.js        로더 — 아임웹이 부르는 파일. 본체를 10분마다 바뀌는 주소(?t=)로 불러옴. 고치지 않음
pages/<이름>.app.js    본체 — 화면·스타일·동작
src/<이름>.html        화면 전체가 코드 위젯에 있던 5개 페이지의 원본 (비밀값만 뺀 것, 줄바꿈 CRLF 그대로)
tools/build_page.py    src/<이름>.html → pages/<이름>.app.js (+ 로더)
tools/check_secrets.py 공개하면 안 되는 값이 있는지 점검
tools/test/equiv.mjs   회귀 시험 — 통째로 붙였을 때와 로더로 불렀을 때를 실제 크롬에서 대조
tools/test/fixtures/   화면 틀이 아임웹에 남아 있는 페이지(방문 관리자)의 시험용 대역 화면
shop-board.css / .js   입고 차량 현황판 (루트에 그대로 — 아임웹이 이 주소를 부르고 있음)
```

- 로더를 따로 둔 이유: jsDelivr 는 `@main` 파일을 방문자 브라우저에 7일 동안 저장하게 합니다. 로더가 본체를 10분마다 바뀌는 주소로 부르므로, 고친 내용이 이미 다녀간 사람에게도 10분 안에 보입니다.
- 5개 페이지(`index` · `check_point` · `km_check` · `maintenance` · `warning_lights`)의 본체는 **원본 HTML 을 한 글자도 바꾸지 않고** 담은 것입니다. 본체가 원본을 자리 div 안에 그대로 넣고 `<script>` 를 원본 순서대로 실행하므로, 전역 함수와 인라인 `onclick` 이 예전과 똑같이 동작합니다.
- 원본은 **아임웹에서 운영 중인 판**입니다. `check_point` · `km_check` 는 2026-12-01 운영 판 기준(고객방문 → 점검리스트로 넘길 때 주소로도 정보 전달, 점검 화면 아래 빌드 표시 2612b)이고, 운영 중인 스크립트와 글자 단위로 같은지 확인했습니다.
- **아임웹을 이 저장소 링크로 바꾼 뒤에는 이 저장소에서만 고칩니다.** 아임웹 코드 위젯이나 Supabase Storage 의 예전 파일을 직접 고치면 여기와 어긋납니다. 어긋난 것을 발견하면 먼저 운영 판을 여기에 맞춘 뒤 작업합니다.
- 원본에서 바꾼 곳 (2026-12-20)
  - `check_point`: 정비사 비밀번호를 코드에 두지 않고 `mechPw` 설정에서 읽음(2줄)
  - `km_check`: 내차관리 열람 키를 코드에 두지 않고 `careKey` 설정에서 읽음(1줄), 주석 속 예시 차량번호를 가짜 번호로(1줄)
  - `notebook.app.js`: AI 인식 예시 문구 속 차량번호를 가짜 번호로(1줄)
  - `index` · `maintenance` · `warning_lights` · `report` · `approve` · `admin_s9c`: 바꾼 곳 없음
  - `visit_admin` (2026-12-21, va1 → va2): 운영 중이던 줄인 판을 읽기 좋게 편 뒤(뜻이 같은지 확인) ① 관리자 비밀번호를 코드에서 빼고 `adminPw` 설정에서 읽음 ② 저장·삭제 직전에 서버에서 최신 목록을 읽지 못하면 저장하지 않음 ③ 이미 지워진 기록은 서버에 다시 쓰지 않음

## 수정 → 반영 순서

화면 전체가 `src/` 에 있는 페이지 (index · check_point · km_check · maintenance · warning_lights)
1. `src/<이름>.html` 수정 (본체 `pages/<이름>.app.js` 는 직접 고치지 않습니다)
2. 본체 다시 만들기 — 각 본체 파일 맨 위 머리말에 그 페이지의 명령이 적혀 있습니다
   ```
   python3 tools/build_page.py page maintenance "S9C 내 차 관리하기 v11" --page /maintenance
   ```
3. `python3 tools/check_secrets.py` → (권장) 회귀 시험 → `git commit` → `git push`
4. **5분쯤 뒤** 퍼지 주소를 브라우저로 한 번 열기 (push 직후에 열면 jsDelivr 가 예전 내용을 다시 저장합니다)
   - 퍼지한 뒤에도 예전 내용이 나오면 한 번 더 엽니다. `@main` 주소와 `@<커밋 번호>` 주소의 내용이 같으면 반영된 것입니다.
   - `https://purge.jsdelivr.net/gh/s9aauto/s9c@main/pages/<이름>.app.js`
5. 최대 10분 안에 방문자 화면에 반영

JS 파일 하나로 된 페이지 (report · approve · admin_s9c · visit_admin)
1. `pages/<이름>.app.js` 수정 → `python3 tools/check_secrets.py` → commit → push
2. 5분쯤 뒤 `https://purge.jsdelivr.net/gh/s9aauto/s9c@main/pages/<이름>.app.js` 열기

퍼지를 안 하면 최대 12시간 뒤에 반영됩니다.

## 회귀 시험

```
cd tools/test && npm install      # 처음 한 번
node equiv.mjs                    # 전체 (약 2분)   ·   node equiv.mjs km_check  한 페이지만
```
- 같은 화면을 "코드 위젯에 통째로 붙였을 때"와 "로더로 불러왔을 때" 두 가지로 띄워 화면(HTML) · 입력값 · 요소 위치 · 서버 요청 · 오류 · 전역 함수가 같은지 봅니다(휴대폰 390px · PC 1280px, 스크립트가 늦게 실행되는 경우, 설정이 빠진 경우 포함).
- 실제 크롬이 필요합니다(`CHROME` 환경변수로 위치 지정). 바깥 서버에는 접속하지 않고 가짜 서버로 응답합니다. 설정값은 시험용 가짜 값을 씁니다.
- 화면 조작 순서는 `equiv.mjs` 의 `FLOWS` 에 있습니다. 페이지에 기능을 더하면 그 순서도 함께 늘립니다.

## 되돌리기

- 고친 내용 되돌리기: GitHub 에서 이전 커밋으로 revert → 5분 뒤 퍼지.
- 아임웹 쪽을 예전 방식으로 되돌리기: 코드 위젯에 예전 코드를 다시 붙여넣습니다. 예전 코드와 파일은 지우지 않고 보관합니다
  (보고서 · 동의 · 수첩의 예전 파일은 Supabase Storage `vehicle-reports/app/` 에 그대로 있습니다).

## 입고 차량 현황판

```html
<div id="s9board"></div>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.css">
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.js"></script>
```
push 후 퍼지: `https://purge.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.css` , `…/shop-board.js`

자료는 Supabase S9comms 의 `shop_staff`(직원) · `shop_visits`(입고 건) · `shop_visit_notes`(기록) · 보기 `shop_board` 에 있고,
공개 키로는 읽기·쓰기 모두 막혀 있습니다. 로그인한 등록 직원만 접근합니다 (RLS).

## 보안

- 이 저장소에는 공개용(publishable) 키만 있습니다. 비밀번호·관리자 키·열람 키는 아임웹 코드 위젯에만 둡니다.
- 고객 이름·연락처·차량번호를 예시로 쓰지 않습니다. 예시는 `12가3456` · `홍길동` · `010-0000-0000` 같은 가짜 값만 씁니다.
- 운영 메모(서버 설정, 점검 기록, 남은 과제)는 이 저장소에 적지 않습니다.
