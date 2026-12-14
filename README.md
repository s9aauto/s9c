# s9c — S9모터스 현장용 아임웹 위젯 (s9c.co.kr)

아임웹 코드 위젯에는 로더 3줄만 두고, 실제 화면·동작은 이 저장소 파일이 jsDelivr로 서빙됩니다.
파일을 고쳐 push 한 뒤 아래 퍼지 주소를 브라우저로 한 번 열면 사이트에 반영됩니다 (아임웹은 손대지 않음).

| 위젯 | 아임웹 페이지 | 파일 |
|---|---|---|
| 입고 차량 현황판 (직원 전용, 로그인) | s9c.co.kr 메뉴 숨김 페이지 | `shop-board.css`, `shop-board.js` |

## 입고 차량 현황판 로더
```html
<div id="s9board"></div>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.css">
<script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.js"></script>
```

## 수정 반영 (캐시 퍼지)
push 후 브라우저에서 한 번씩 열기:
- https://purge.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.css
- https://purge.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.js

퍼지를 안 하면 최대 12시간 뒤에 반영됩니다. 되돌리기는 GitHub 에서 이전 커밋으로 revert 후 다시 퍼지.

## 보안
- 이 저장소는 공개입니다. 코드에는 공개용(publishable) 키만 두고, 비밀번호·관리자 키·차량 자료는 절대 넣지 않습니다.
- 자료는 Supabase S9comms 의 `shop_staff`(직원) · `shop_visits`(입고 건) · `shop_visit_notes`(기록) · 보기 `shop_board` 에 있고,
  공개 키로는 읽기·쓰기 모두 막혀 있습니다. 로그인한 등록 직원만 접근합니다 (RLS).
