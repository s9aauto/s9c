/* ═══════════════════════════════════════════════════════════
   S9 MOTORS 점검 보고서 뷰어 (고객용) — s9c-report.js  v2
   (v2: 보고서를 Shadow DOM 안에 그려 아임웹 사이트 CSS(.num 배지, .row 격자 등)와 충돌하지 않게 격리)
   ───────────────────────────────────────────────────────────
   km_check 에서 점검을 저장하면 Storage(inspection-reports)에
   <점검ID>.json 이 올라가고, 고객은 아래 링크 하나로 봅니다.
       https://s9c.co.kr/report?t=<점검ID>

   [설치 — 최초 1회]
   ① 이 파일을 Supabase Storage → vehicle-reports/app/ 에 업로드
   ② 아임웹에서 새 페이지 생성 — 페이지 주소(슬러그)를 반드시 report 로
      (최종 주소가 https://s9c.co.kr/report 가 되도록)
   ③ 그 페이지에 HTML 위젯 추가 후 아래 두 줄 입력:

   <div id="s9report" style="min-height:60vh">보고서를 불러오는 중...</div>
   <script src="https://sdzcpjogqvhqkrbvzoxx.supabase.co/storage/v1/object/public/vehicle-reports/app/s9c-report.js?v=2"></script>

   테스트: https://s9c.co.kr/report?t=demo  (예시 데이터로 화면 확인)
   ═══════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  var SUPA_URL = 'https://sdzcpjogqvhqkrbvzoxx.supabase.co';
  var JSON_BASE = SUPA_URL + '/storage/v1/object/public/inspection-reports/';
  var SHOP = { name:'S9 MOTORS', addr:'경기도 광명시 두길로10', tel:'010-4146-6461' };

  var box = document.getElementById('s9report');
  if(!box) return;
  /* 사이트(아임웹) CSS 가 보고서에 닿지 않도록 Shadow DOM 안에 그립니다 */
  var root = box.attachShadow ? box.attachShadow({ mode:'open' }) : box;
  var mount = document.createElement('div'); mount.className = 's9r';

  /* ── 판정 → 등급 ── */
  var GRADE = {
    '교환 완료':'good', '점검-양호':'good', '양호':'good', '정상':'good',
    '교환 권장':'warn', '점검-주의':'warn', '미세누유':'warn',
    '불량-수리필요':'bad', '점검요망':'bad', '누유':'bad'
  };
  function grade(a){ return GRADE[a] || 'good'; }
  function esc(s){ return String(s==null?'':s).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c];}); }
  function km(n){ return (+n||0).toLocaleString('ko-KR') + ' km'; }
  function d2(s){ return String(s||'').replace(/-/g,'.'); }
  function digits(s){ return String(s||'').replace(/[^0-9]/g,''); }

  /* ── 스타일 (Shadow DOM 안에만 적용 → 사이트 CSS와 서로 영향 없음) ── */
  var CSS = ''
  +':host{display:block}'
  +'.s9r{--bg:#F2F5F3;--surface:#fff;--fg:#1B2A23;--muted:#5F6F67;--line:#DCE4DF;--line-soft:#EAF0EC;'
  +'--brand:#0E2C20;--brand-2:#006039;--brand-dim:#9FBAAD;--gold:#A37E2C;--gold-soft:#F8F2E3;'
  +'--good:#0F7A4B;--good-soft:#E3F3EA;--warn:#B45309;--warn-soft:#FBEEDB;--bad:#B42318;--bad-soft:#FBE7E4;'
  +'font-family:"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;font-size:15px;line-height:1.55;'
  +'color:var(--fg);background:var(--bg);word-break:keep-all;overflow-wrap:break-word;-webkit-text-size-adjust:100%}'
  +'.s9r *{box-sizing:border-box;margin:0;padding:0}'
  +'.s9r h1,.s9r h2,.s9r h3{font-weight:700;line-height:1.3}'
  +'.s9r button{font:inherit;color:inherit}'
  +'.s9r .num{font-family:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}'
  /* 상단 밴드 */
  +'.s9r .band{background:var(--brand);color:#fff}'
  +'.s9r .band .in{max-width:600px;margin:0 auto;padding:22px 16px}'
  +'.s9r .eyebrow{font-family:"IBM Plex Mono",monospace;font-size:11px;letter-spacing:.28em;color:#D8B45E;font-weight:600}'
  +'.s9r .band h1{font-size:22px;margin-top:6px;letter-spacing:-.01em}'
  +'.s9r .veh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px}'
  +'.s9r .plate{display:inline-block;background:#fff;color:var(--brand);border-radius:8px;padding:5px 13px;font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:23px;letter-spacing:.08em;line-height:1.2}'
  +'.s9r .model{font-size:15px;font-weight:500}'
  +'.s9r .model small{display:block;font-size:12.5px;color:var(--brand-dim);font-weight:400;margin-top:2px}'
  +'.s9r .meta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}'
  +'.s9r .meta div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:8px 10px;min-width:0}'
  +'.s9r .meta span{display:block;font-size:11px;color:var(--brand-dim);letter-spacing:.04em}'
  +'.s9r .meta b{display:block;font-size:14px;font-weight:700;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.s9r .demo{display:inline-block;margin-left:8px;font-size:11px;background:#D8B45E;color:var(--brand);border-radius:99px;padding:2px 8px;font-weight:700;vertical-align:middle}'
  /* 본문 */
  +'.s9r .wrap{max-width:600px;margin:0 auto;padding:16px 16px 44px;display:flex;flex-direction:column;gap:22px}'
  +'.s9r section{display:flex;flex-direction:column;gap:10px;min-width:0}'
  +'.s9r .sec-h{display:flex;align-items:baseline;gap:10px}'
  +'.s9r .sec-h h2{font-size:16px}'
  +'.s9r .sec-h small{font-size:12px;color:var(--muted)}'
  +'.s9r .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}'
  +'.s9r .stat{border-radius:12px;padding:12px 12px 10px;border:1px solid var(--line);background:var(--surface);min-width:0}'
  +'.s9r .stat b{display:block;font-size:26px;line-height:1;font-weight:700;font-family:"IBM Plex Mono",monospace}'
  +'.s9r .stat span{display:block;font-size:12px;margin-top:6px;font-weight:500}'
  +'.s9r .stat.bad{background:var(--bad-soft);border-color:transparent;color:var(--bad)}'
  +'.s9r .stat.warn{background:var(--warn-soft);border-color:transparent;color:var(--warn)}'
  +'.s9r .stat.good{background:var(--good-soft);border-color:transparent;color:var(--good)}'
  +'.s9r .summary{background:var(--gold-soft);border-left:4px solid var(--gold);border-radius:0 12px 12px 0;padding:14px 16px}'
  +'.s9r .summary .lab{font-size:11.5px;letter-spacing:.06em;color:var(--gold);font-weight:700}'
  +'.s9r .summary p{margin:6px 0 0;font-size:15.5px;line-height:1.65;font-weight:500}'
  +'.s9r .summary .who{margin-top:8px;font-size:12.5px;color:var(--muted)}'
  +'.s9r .act{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:13px 14px 12px;display:flex;flex-direction:column;gap:8px;border-left-width:4px}'
  +'.s9r .act.bad{border-left-color:var(--bad)}.s9r .act.warn{border-left-color:var(--warn)}'
  +'.s9r .act .hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
  +'.s9r .act .hd h3{font-size:15.5px;flex:1;min-width:0}'
  +'.s9r .grp{font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:99px;padding:1px 7px}'
  +'.s9r .pill{font-size:11.5px;font-weight:700;border-radius:99px;padding:3px 9px;white-space:nowrap}'
  +'.s9r .pill.bad{background:var(--bad-soft);color:var(--bad)}.s9r .pill.warn{background:var(--warn-soft);color:var(--warn)}.s9r .pill.good{background:var(--good-soft);color:var(--good)}'
  +'.s9r .act .note{font-size:14px;line-height:1.6}'
  +'.s9r .act .nx{font-size:12.5px;color:var(--muted)}'
  +'.s9r .thumbs{display:flex;gap:6px;flex-wrap:wrap}'
  +'.s9r .thumbs button{width:62px;height:62px;border-radius:8px;overflow:hidden;border:1px solid var(--line);padding:0;background:var(--line-soft);cursor:pointer}'
  +'.s9r .thumbs img{width:100%;height:100%;object-fit:cover;display:block}'
  +'.s9r .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
  +'.s9r .ph{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow:hidden;min-width:0}'
  +'.s9r .ph button{display:block;width:100%;padding:0;border:0;background:var(--line-soft);cursor:pointer;aspect-ratio:4/3;max-width:100%}'
  +'.s9r .ph img{width:100%;height:100%;object-fit:cover;display:block;max-width:100%}'
  +'.s9r .ph figcaption{padding:9px 10px 10px;font-size:13px;line-height:1.5}'
  +'.s9r .ph .tag{display:inline-block;font-size:11px;color:var(--brand-2);background:var(--good-soft);border-radius:99px;padding:1px 7px;margin-bottom:4px;font-weight:600}'
  +'.s9r .ph .cap{display:block}.s9r .ph .cap.empty{color:var(--muted)}'
  +'.s9r details{background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow:hidden}'
  +'.s9r summary{list-style:none;cursor:pointer;padding:12px 14px;display:flex;align-items:center;gap:10px;font-weight:700;font-size:14.5px}'
  +'.s9r summary::-webkit-details-marker{display:none}'
  +'.s9r summary .cnts{margin-left:auto;display:flex;gap:4px}'
  +'.s9r summary .cnts i{font-style:normal;font-size:11px;font-weight:700;border-radius:99px;padding:1px 7px;min-width:22px;text-align:center}'
  +'.s9r summary .cnts i.bad{background:var(--bad-soft);color:var(--bad)}.s9r summary .cnts i.warn{background:var(--warn-soft);color:var(--warn)}.s9r summary .cnts i.good{background:var(--good-soft);color:var(--good)}'
  +'.s9r summary .chev{width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);transition:transform .15s;margin-left:4px}'
  +'.s9r details[open] summary .chev{transform:rotate(-135deg)}'
  +'.s9r .rows{padding:0 14px 6px;border-top:1px solid var(--line-soft)}'
  +'.s9r .row{display:grid;grid-template-columns:10px 1fr auto;gap:10px;align-items:baseline;padding:9px 0;border-bottom:1px dashed var(--line-soft)}'
  +'.s9r .row:last-child{border-bottom:0}'
  +'.s9r .row .dot{width:9px;height:9px;border-radius:50%;background:var(--good);position:relative;top:-1px}'
  +'.s9r .row.warn .dot{background:var(--warn)}.s9r .row.bad .dot{background:var(--bad)}'
  +'.s9r .row .nm{font-size:14px;min-width:0}'
  +'.s9r .row .nm small{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}'
  +'.s9r .row .st{font-size:13px;font-weight:700;color:var(--good);white-space:nowrap}'
  +'.s9r .row.warn .st{color:var(--warn)}.s9r .row.bad .st{color:var(--bad)}'
  +'.s9r .row.good .nm{color:var(--muted)}'
  +'.s9r .nextbox{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:4px 14px}'
  +'.s9r .nextbox .row{grid-template-columns:1fr auto}'
  +'.s9r .nextbox .row .st{color:var(--brand-2)}'
  +'.s9r .nextbox .hint{font-size:12.5px;color:var(--muted);padding:8px 0 10px}'
  +'.s9r .contact{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px}'
  +'.s9r .contact .who{font-size:13px;color:var(--muted)}.s9r .contact .who b{color:var(--fg)}'
  +'.s9r .contact .tel{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
  +'.s9r .contact .tel b{font-family:"IBM Plex Mono",monospace;font-size:19px;letter-spacing:.04em;user-select:all}'
  +'.s9r .btns{display:flex;gap:8px;flex-wrap:wrap}'
  +'.s9r .btn{border:1px solid var(--line);background:var(--surface);color:var(--fg);border-radius:10px;padding:10px 14px;font-weight:700;font-size:13.5px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;line-height:1.2}'
  +'.s9r .btn.pri{background:var(--brand-2);border-color:var(--brand-2);color:#fff}'
  +'.s9r .btn:focus-visible,.s9r .ph button:focus-visible,.s9r .thumbs button:focus-visible,.s9r summary:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'
  +'.s9r .foot{font-size:12px;color:var(--muted);line-height:1.7;border-top:1px solid var(--line);padding-top:14px}'
  +'.s9r .foot b{color:var(--fg)}'
  +'.s9r .err{max-width:600px;margin:0 auto;padding:60px 16px;text-align:center;color:var(--muted);line-height:1.8;font-size:14px}'
  +'@media (max-width:420px){.s9r .meta{grid-template-columns:1fr 1fr}.s9r .meta div:last-child{grid-column:1/-1}.s9r .band h1{font-size:20px}}'
  +'@media (prefers-reduced-motion:reduce){.s9r *{transition:none!important}}'
  /* 인쇄 (새 창에서 보고서만 인쇄) */
  +'@media print{.s9r{background:#fff}.s9r .band{-webkit-print-color-adjust:exact;print-color-adjust:exact}'
  +'.s9r .wrap{max-width:none;padding:12px 0}.s9r .grid{grid-template-columns:1fr 1fr 1fr}'
  +'.s9r .act,.s9r .ph,.s9r details,.s9r .summary,.s9r .nextbox,.s9r .contact{break-inside:avoid}'
  +'.s9r .btns,.s9r .thumbs{display:none!important}.s9r summary .chev{display:none}.s9r details{border-color:#bbb}}';

  /* 사진 확대 보기 (body 바로 아래에 붙임 — 사이트 레이아웃과 무관하게 전체화면) */
  var LB_CSS = ''
  +'#s9lb{position:fixed;inset:0;background:#060C09;color:#fff;z-index:2147483000;display:flex;flex-direction:column;'
  +'font-family:"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;font-size:14px;line-height:1.55}'
  +'#s9lb[hidden]{display:none}'
  +'#s9lb *{box-sizing:border-box;margin:0;padding:0}'
  +'#s9lb .top{position:absolute;left:0;right:0;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:12px 14px;pointer-events:none}'
  +'#s9lb .top *{pointer-events:auto}'
  +'#s9lb .cnt{font-family:"IBM Plex Mono",monospace;font-size:13px;color:#B9C8C0}'
  +'#s9lb .zh{font-size:12px;color:#B9C8C0;margin-left:auto}'
  +'#s9lb .x{margin-left:8px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:20px;line-height:1;cursor:pointer}'
  +'#s9lb .stage{flex:1;position:relative;overflow:hidden;touch-action:none;display:flex;align-items:center;justify-content:center;cursor:zoom-in;min-height:0}'
  +'#s9lb .stage.zoomed{cursor:grab}'
  +'#s9lb .stage img{max-width:100%;max-height:100%;display:block;user-select:none;-webkit-user-drag:none;transform-origin:center center;will-change:transform}'
  +'#s9lb .nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:26px;line-height:1;cursor:pointer;display:none}'
  +'#s9lb .nav.prev{left:10px}#s9lb .nav.next{right:10px}'
  +'@media (hover:hover){#s9lb .nav{display:block}}'
  +'#s9lb .cap{padding:12px 16px 18px;font-size:14px;line-height:1.55}'
  +'#s9lb .cap .tag{display:inline-block;font-size:11px;background:rgba(255,255,255,.14);color:#B9C8C0;border-radius:99px;padding:2px 8px;margin-bottom:5px}'
  +'#s9lb .cap .t{display:block}'
  +'#s9lb .cap a{color:#B9C8C0;font-size:12px}';

  function injectCss(target, id, text){
    var st = document.createElement('style'); st.id = id; st.textContent = text;
    target.appendChild(st);
  }
  if(!document.querySelector('link[href*="IBM+Plex+Sans+KR"]')){
    var lk = document.createElement('link'); lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500;600&display=swap';
    document.head.appendChild(lk);
  }
  injectCss(root, 's9report-css', CSS);
  root.appendChild(mount);
  mount.innerHTML = '<div class="err">보고서를 불러오는 중...</div>';
  /* 사진 확대 보기도 별도 Shadow DOM 에 (전체화면 오버레이) */
  var lbHost = document.createElement('div'); lbHost.id = 's9lb-host';
  document.body.appendChild(lbHost);
  var lbRoot = lbHost.attachShadow ? lbHost.attachShadow({ mode:'open' }) : lbHost;
  injectCss(lbRoot, 's9lb-css', LB_CSS);

  /* ── 예시 데이터 (?t=demo) ── */
  function demoPhoto(label, hue){
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">'
      +'<rect width="800" height="600" fill="hsl('+hue+',18%,24%)"/>'
      +'<circle cx="400" cy="300" r="150" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="14"/>'
      +'<rect x="24" y="524" width="'+(label.length*18+36)+'" height="48" rx="9" fill="rgba(0,0,0,.55)"/>'
      +'<text x="42" y="556" font-size="24" fill="#fff" font-family="sans-serif">'+label+'</text>'
      +'<text x="776" y="44" text-anchor="end" font-size="15" fill="rgba(255,255,255,.5)" font-family="monospace">DEMO</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }
  var DEMO = {
    v:2, id:'demo', type:'inspection', date:'2026-10-15', plate:'12가3456',
    vehicle:{ brand:'기아', model:'쏘렌토 2.2 디젤', year:2021, fuel:'디젤', drive:'2WD', cond:'혼합형' },
    km:48200, mech:'김정비', mechPhone:'010-0000-0000',
    summary:'브레이크액은 수분 함량이 높아 교환이 필요합니다. 앞 브레이크 패드는 잔량 3mm로 다음 방문 전에 교환을 권장드립니다. 엔진오일·필터는 오늘 교환했고, 오일팬 쪽 미세 누유는 당장 운행에 지장이 없어 다음 방문 때 다시 확인하겠습니다.',
    items:[
      { g:'소모품', name:'브레이크액', action:'불량-수리필요', note:'수분 함량 4% (교환 기준 3%). 제동 성능 저하로 이어질 수 있어 교환이 필요합니다.' },
      { g:'소모품', name:'브레이크 패드·디스크', action:'교환 권장', note:'앞 패드 잔량 약 3mm. 2,000 km 이내 교환을 권장드립니다.' },
      { g:'소모품', name:'에어컨필터', action:'점검-주의', note:'오염이 심합니다. 다음 방문 시 교환하면 좋습니다.' },
      { g:'소모품', name:'엔진오일·필터', action:'교환 완료', note:'5W-30 합성유 6.2L · 오일필터 교환', next:55200 },
      { g:'소모품', name:'변속기오일', action:'점검-양호', next:90000 },
      { g:'소모품', name:'디젤 연료필터', action:'점검-양호', next:80000 },
      { g:'소모품', name:'냉각수(최초 이후)', action:'점검-양호', next:98200 },
      { g:'기본 점검', sys:'하체 점검', name:'하체 유격', action:'양호' },
      { g:'기본 점검', sys:'하체 점검', name:'시운전 · 휠정렬 상태', action:'양호' },
      { g:'기본 점검', sys:'하체 점검', name:'시운전 · 하체 소음', action:'점검요망', note:'우측 앞 로어암 부싱 균열. 소음의 원인으로 보이며 교체 견적을 드리겠습니다.' },
      { g:'기본 점검', sys:'등화장치', name:'헤드라이트', action:'양호' },
      { g:'기본 점검', sys:'등화장치', name:'브레이크등', action:'양호' },
      { g:'기본 점검', sys:'벨트', name:'벨트 상태 (장력·균열·소음)', action:'양호' },
      { g:'기본 점검', sys:'공조장치', name:'에어컨 작동상태', action:'양호' },
      { g:'기본 점검', sys:'계기판', name:'계기판 경고등 점등 여부', action:'양호' },
      { g:'누유', name:'엔진오일', action:'미세누유', note:'오일팬 가스켓 부위에 오일 비침. 누적되면 가스켓 교환.' },
      { g:'누유', name:'냉각수', action:'정상' },
      { g:'누유', name:'오토(변속기)', action:'정상' },
      { g:'누유', name:'브레이크', action:'정상' },
      { g:'누유', name:'파워(스티어링)', action:'정상' }
    ],
    photos:[
      { url:demoPhoto('브레이크액 수분 테스트',28), tag:'소모품 · 브레이크액', caption:'브레이크액 수분 함량 4% — 교환 기준(3%)을 넘었습니다.' },
      { url:demoPhoto('앞 좌측 브레이크 패드',200), tag:'소모품 · 브레이크 패드·디스크', caption:'앞 좌측 패드 잔량 약 3mm. 신품 10mm 기준으로 교환 시기가 가까워졌습니다.' },
      { url:demoPhoto('우측 앞 로어암 부싱',150), tag:'기본 점검 · 하체 점검', caption:'로어암 부싱 고무에 균열. 요철 통과 시 소음의 원인으로 보입니다.' },
      { url:demoPhoto('오일팬 가스켓 부위',40), tag:'누유 · 엔진오일', caption:'오일팬 가스켓 라인에 오일 비침(미세 누유). 바닥에 떨어질 정도는 아닙니다.' }
    ]
  };

  /* ── 항목 ↔ 관련 사진 매칭 (태그에 항목명/계통명이 들어 있으면) ── */
  function relPhotos(it, photos){
    var keys = [it.name, it.sys].filter(Boolean).map(function(s){ return String(s).replace(/\s/g,''); });
    return photos.map(function(p,i){ return {p:p,i:i}; }).filter(function(x){
      var t = String(x.p.tag||'').replace(/\s/g,'');
      if(!t) return false;
      return keys.some(function(k){ return t.indexOf(k) > -1; });
    });
  }

  /* ── 본문 HTML ── */
  function bandHtml(d, isDemo){
    var v = d.vehicle || {};
    return '<div class="band"><div class="in">'
      +'<div class="eyebrow">S9 MOTORS</div>'
      +'<h1>차량 점검 보고서'+(isDemo?'<span class="demo">예시 데이터</span>':'')+'</h1>'
      +'<div class="veh"><span class="plate">'+esc(d.plate)+'</span>'
      +'<span class="model">'+esc([v.brand,v.model].filter(Boolean).join(' '))
      +'<small>'+esc([v.year?v.year+'년식':'',v.fuel,v.drive,v.cond].filter(Boolean).join(' · '))+'</small></span></div>'
      +'<div class="meta">'
      +'<div><span>점검일</span><b class="num">'+esc(d2(d.date))+'</b></div>'
      +'<div><span>주행거리</span><b class="num">'+esc(km(d.km))+'</b></div>'
      +'<div><span>담당 정비사</span><b>'+esc(d.mech||'-')+'</b></div>'
      +'</div></div></div>';
  }
  function groupsHtml(items, allOpen){
    var order = ['소모품','기본 점검','누유'], groups = {};
    items.forEach(function(it){ var g = it.g||'기타'; (groups[g] = groups[g]||[]).push(it); });
    var keys = order.filter(function(k){ return groups[k]; })
      .concat(Object.keys(groups).filter(function(k){ return order.indexOf(k) < 0; }));
    return keys.map(function(k){
      var list = groups[k], c = {bad:0,warn:0,good:0};
      list.forEach(function(it){ c[grade(it.action)]++; });
      var open = (allOpen || c.bad || c.warn) ? ' open' : '';
      return '<details'+open+'><summary>'+esc(k)+'<span class="cnts">'
        +(c.bad?'<i class="bad">'+c.bad+'</i>':'')+(c.warn?'<i class="warn">'+c.warn+'</i>':'')+'<i class="good">'+c.good+'</i>'
        +'</span><span class="chev"></span></summary><div class="rows">'
        +list.map(function(it){ var g = grade(it.action);
          return '<div class="row '+g+'"><span class="dot"></span><span class="nm">'+esc(it.sys?it.sys+' · ':'')+esc(it.name)
            +(it.note?'<small>'+esc(it.note)+'</small>':'')+'</span><span class="st">'+esc(it.action)+'</span></div>'; }).join('')
        +'</div></details>';
    }).join('');
  }
  function nextHtml(d, items){
    var due = items.filter(function(it){ return it.next; }).sort(function(a,b){ return a.next-b.next; });
    if(!due.length && !d.nextVisit) return '';
    return '<section><div class="sec-h"><h2>다음 점검 안내</h2></div><div class="nextbox">'
      +due.map(function(it){ return '<div class="row"><span class="nm">'+esc(it.name)+'</span><span class="st num">'+esc(km(it.next))+'</span></div>'; }).join('')
      +(d.nextVisit?'<div class="hint">다음 정기점검 권장 시기: <b>'+esc(d.nextVisit)+'</b></div>':'')
      +'</div></section>';
  }
  function bodyHtml(d, opts){
    opts = opts || {};
    var photos = d.photos||[], items = d.items||[];
    var cnt = {bad:0,warn:0,good:0};
    items.forEach(function(it){ cnt[grade(it.action)]++; });
    var needs = items.filter(function(it){ return grade(it.action) !== 'good'; })
      .sort(function(a,b){ return (grade(a.action)==='bad'?0:1) - (grade(b.action)==='bad'?0:1); });
    var tel = d.mechPhone && digits(d.mechPhone).length >= 9 ? d.mechPhone : SHOP.tel;
    var telD = digits(tel);

    return '<div class="wrap">'
    +'<section><div class="stats">'
    +'<div class="stat bad"><b>'+cnt.bad+'</b><span>조치 필요</span></div>'
    +'<div class="stat warn"><b>'+cnt.warn+'</b><span>주의 · 권장</span></div>'
    +'<div class="stat good"><b>'+cnt.good+'</b><span>양호</span></div></div>'
    +(d.summary?'<div class="summary"><div class="lab">정비사 종합 소견</div><p>'+esc(d.summary).replace(/\n/g,'<br>')+'</p>'
      +'<div class="who">담당 '+esc(d.mech||'')+' · '+esc(SHOP.name)+'</div></div>':'')
    +'</section>'

    +(needs.length?'<section><div class="sec-h"><h2>조치가 필요한 항목</h2><small>'+needs.length+'건 · 긴급한 순서</small></div>'
      +needs.map(function(it){ var g = grade(it.action), rp = relPhotos(it, photos);
        return '<div class="act '+g+'"><div class="hd"><h3>'+esc(it.name)+'</h3><span class="grp">'+esc(it.sys||it.g||'')+'</span><span class="pill '+g+'">'+esc(it.action)+'</span></div>'
          +(it.note?'<div class="note">'+esc(it.note)+'</div>':'')
          +(it.next?'<div class="nx">다음 교환 목표 <b class="num">'+esc(km(it.next))+'</b></div>':'')
          +(rp.length?'<div class="thumbs">'+rp.map(function(x){ return '<button type="button" data-ph="'+x.i+'" aria-label="사진 확대"><img src="'+esc(x.p.url)+'" alt="'+esc(x.p.caption||x.p.tag||'')+'" loading="lazy"></button>'; }).join('')+'</div>':'')
          +'</div>'; }).join('')
      +'</section>':'')

    +(photos.length?'<section><div class="sec-h"><h2>점검 사진</h2><small>'+photos.length+'장'+(opts.print?'':' · 누르면 확대됩니다')+'</small></div><div class="grid">'
      +photos.map(function(p,i){ return '<figure class="ph"><button type="button" data-ph="'+i+'" aria-label="사진 확대"><img src="'+esc(p.url)+'" alt="'+esc(p.caption||p.tag||'점검 사진')+'" loading="lazy"></button>'
        +'<figcaption>'+(p.tag?'<span class="tag">'+esc(p.tag)+'</span>':'')+'<span class="cap '+(p.caption?'':'empty')+'">'+esc(p.caption||'설명 없음')+'</span></figcaption></figure>'; }).join('')
      +'</div></section>':'')

    +'<section><div class="sec-h"><h2>전체 점검표</h2><small>'+items.length+'개 항목</small></div>'+groupsHtml(items, !!opts.print)+'</section>'
    +nextHtml(d, items)

    +'<section><div class="sec-h"><h2>문의</h2></div><div class="contact">'
    +'<div class="who">담당 정비사 <b>'+esc(d.mech||SHOP.name)+'</b>'+(d.mechPhone?'':' · 정비소 대표번호')+'</div>'
    +'<div class="tel"><b>'+esc(tel)+'</b><button class="btn" type="button" id="s9copyTel">번호 복사</button></div>'
    +'<div class="btns"><a class="btn pri" href="tel:'+telD+'">📞 전화하기</a><a class="btn" href="sms:'+telD+'">💬 문자하기</a>'
    +'<button class="btn" type="button" id="s9printBtn">🖨 인쇄 · PDF 저장</button></div>'
    +'<div class="foot"><b>'+esc(SHOP.name)+'</b> · '+esc(SHOP.addr)+' · '+esc(SHOP.tel)+'<br>'
    +'본 보고서는 S9 예방정비 표준 기준으로 작성되었으며, 제조사 취급설명서의 공식 주기가 다르면 취급설명서를 우선합니다.<br>'
    +'<span class="num">보고서 ID '+esc(d.id||'')+'</span></div>'
    +'</div></section>'
    +'</div>';
  }

  /* ── 인쇄: 보고서만 담은 새 창을 열어 인쇄 (사이트 메뉴·푸터 제외) ── */
  function printReport(d){
    var w = window.open('', '_blank');
    if(!w){ alert('팝업이 차단되어 인쇄 창을 열지 못했습니다. 브라우저의 팝업 허용 후 다시 눌러주세요.'); return; }
    var html = '<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      +'<title>S9 MOTORS 점검 보고서 · '+esc(d.plate)+'</title>'
      +'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500;600&display=swap">'
      +'<style>body{margin:0;background:#fff}'+CSS+'</style></head><body>'
      +'<div class="s9r">'+bandHtml(d,false)+bodyHtml(d,{print:true})+'</div>'
      +'<script>(function(){var imgs=[].slice.call(document.images);Promise.all(imgs.map(function(i){return (i.complete&&i.naturalWidth)?Promise.resolve():new Promise(function(r){i.onload=i.onerror=r;setTimeout(r,5000);});}))'
      +'.then(function(){setTimeout(function(){window.focus();window.print();},250);});})();<\/script></body></html>';
    w.document.open(); w.document.write(html); w.document.close();
  }

  /* ── 사진 확대 보기: 핀치 확대 · 두 번 탭 · 드래그 이동 · 좌우 넘기기 ── */
  var LB = (function(){
    var el = document.createElement('div'); el.id = 's9lb'; el.hidden = true;
    el.innerHTML = '<div class="top"><span class="cnt"></span><span class="zh">두 손가락으로 확대 · 두 번 탭</span><button class="x" type="button" aria-label="닫기">✕</button></div>'
      +'<div class="stage"><img alt=""><button class="nav prev" type="button" aria-label="이전">‹</button><button class="nav next" type="button" aria-label="다음">›</button></div>'
      +'<div class="cap"></div>';
    lbRoot.appendChild(el);
    var stage = el.querySelector('.stage'), img = el.querySelector('img'), cap = el.querySelector('.cap'), cnt = el.querySelector('.cnt');
    var idx = 0, scale = 1, tx = 0, ty = 0, photos = [];
    var ptrs = new Map(), start = null, pinch = null, lastTap = 0, moved = false;
    function apply(){ img.style.transform = 'translate('+tx+'px,'+ty+'px) scale('+scale+')'; stage.classList.toggle('zoomed', scale > 1.02); }
    function clamp(){ var r = stage.getBoundingClientRect();
      var mx = Math.max(0,(img.clientWidth*scale-r.width)/2), my = Math.max(0,(img.clientHeight*scale-r.height)/2);
      tx = Math.min(mx,Math.max(-mx,tx)); ty = Math.min(my,Math.max(-my,ty)); }
    function reset(){ scale = 1; tx = 0; ty = 0; apply(); }
    function show(i){ idx = (i+photos.length)%photos.length; var p = photos[idx];
      img.src = p.url; img.alt = p.caption||'';
      cnt.textContent = (idx+1)+' / '+photos.length;
      cap.innerHTML = (p.tag?'<span class="tag">'+esc(p.tag)+'</span>':'')+'<span class="t">'+esc(p.caption||'설명 없음')+'</span>'
        +(/^https?:/.test(p.url)?'<a href="'+esc(p.url)+'" target="_blank" rel="noopener">원본 사진 열기</a>':'');
      reset(); }
    function open(i){ if(!photos.length) return; el.hidden = false; document.documentElement.style.overflow = 'hidden'; show(i); el.querySelector('.x').focus(); }
    function close(){ el.hidden = true; document.documentElement.style.overflow = ''; }
    function zoomAt(px,py,s){ var r = stage.getBoundingClientRect(), cx = r.width/2, cy = r.height/2, s0 = scale;
      s = Math.min(5,Math.max(1,s));
      tx = (px-r.left)-cx-((px-r.left)-cx-tx)*(s/s0); ty = (py-r.top)-cy-((py-r.top)-cy-ty)*(s/s0); scale = s;
      if(scale <= 1){ tx = 0; ty = 0; } clamp(); apply(); }
    stage.addEventListener('pointerdown', function(e){
      if(e.target.classList.contains('nav')) return;
      stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); moved = false;
      if(ptrs.size === 1) start = {x:e.clientX,y:e.clientY,tx:tx,ty:ty,t:Date.now()};
      if(ptrs.size === 2){ var a = Array.from(ptrs.values()); pinch = {d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mx:(a[0].x+a[1].x)/2,my:(a[0].y+a[1].y)/2,s:scale,tx:tx,ty:ty}; }
    });
    stage.addEventListener('pointermove', function(e){
      if(!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(ptrs.size === 2 && pinch){ var a = Array.from(ptrs.values());
        var d = Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y), mx = (a[0].x+a[1].x)/2, my = (a[0].y+a[1].y)/2;
        var r = stage.getBoundingClientRect(), cx = r.width/2, cy = r.height/2, s = Math.min(5,Math.max(1,pinch.s*d/pinch.d));
        tx = (mx-r.left)-cx-((pinch.mx-r.left)-cx-pinch.tx)*(s/pinch.s); ty = (my-r.top)-cy-((pinch.my-r.top)-cy-pinch.ty)*(s/pinch.s); scale = s;
        if(scale <= 1){ tx = 0; ty = 0; } clamp(); apply(); moved = true; return; }
      if(ptrs.size === 1 && start){ var dx = e.clientX-start.x, dy = e.clientY-start.y;
        if(Math.hypot(dx,dy) > 8) moved = true;
        if(scale > 1.02){ tx = start.tx+dx; ty = start.ty+dy; clamp(); apply(); } else { tx = dx*.6; apply(); } }
    });
    function up(e){
      if(!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
      if(ptrs.size === 1){ var a = Array.from(ptrs.values())[0]; start = {x:a.x,y:a.y,tx:tx,ty:ty,t:Date.now()}; pinch = null; return; }
      if(ptrs.size > 0) return; pinch = null;
      if(start && scale <= 1.02){ var dx = e.clientX-start.x, dy = e.clientY-start.y;
        if(Math.abs(dx) > 60 && Math.abs(dy) < 80){ show(idx+(dx<0?1:-1)); start = null; return; }
        tx = 0; apply(); }
      if(!moved && start && Date.now()-start.t < 300){ var now = Date.now();
        if(now-lastTap < 320){ if(scale > 1.02) reset(); else zoomAt(e.clientX,e.clientY,2.6); lastTap = 0; } else lastTap = now; }
      start = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function(e){ e.preventDefault(); zoomAt(e.clientX,e.clientY,scale*(e.deltaY<0?1.15:1/1.15)); }, {passive:false});
    stage.addEventListener('dblclick', function(e){ e.preventDefault(); });
    el.querySelector('.x').addEventListener('click', close);
    el.querySelector('.prev').addEventListener('click', function(){ show(idx-1); });
    el.querySelector('.next').addEventListener('click', function(){ show(idx+1); });
    document.addEventListener('keydown', function(e){ if(el.hidden) return;
      if(e.key === 'Escape') close(); if(e.key === 'ArrowRight') show(idx+1); if(e.key === 'ArrowLeft') show(idx-1); });
    return { open:open, close:close, set:function(p){ photos = p; } };
  })();

  function render(d, isDemo){
    mount.innerHTML = bandHtml(d, isDemo) + bodyHtml(d, {});
    LB.set(d.photos||[]);
    Array.prototype.forEach.call(mount.querySelectorAll('[data-ph]'), function(b){
      b.addEventListener('click', function(){ LB.open(+b.getAttribute('data-ph')); });
    });
    var cp = mount.querySelector('#s9copyTel');
    if(cp) cp.addEventListener('click', function(){
      var tel = cp.previousElementSibling.textContent;
      var done = function(ok){ cp.textContent = ok ? '복사됨' : '선택됨'; setTimeout(function(){ cp.textContent = '번호 복사'; }, 1600); };
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(tel).then(function(){ done(true); }, function(){ sel(); }); }
      else sel();
      function sel(){ try{ var r = document.createRange(); r.selectNodeContents(cp.previousElementSibling); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }catch(e){} done(false); }
    });
    var pb = mount.querySelector('#s9printBtn');
    if(pb) pb.addEventListener('click', function(){ printReport(d); });
    document.title = 'S9 MOTORS 점검 보고서 · ' + (d.plate||'');
  }
  function showError(msg){
    mount.innerHTML = '<div class="err">'+msg+'<br>정비소에서 받은 링크로 다시 접속해 주세요.<br><br><b>'+esc(SHOP.name)+'</b> · '+esc(SHOP.tel)+'</div>';
  }

  /* ── 시작 ── */
  var t = new URLSearchParams(location.search).get('t') || '';
  if(t === 'demo'){ render(DEMO, true); return; }
  if(!/^[0-9a-fA-F-]{20,40}$/.test(t)){ showError('보고서 정보를 찾을 수 없습니다.'); return; }
  fetch(JSON_BASE + t + '.json?v=' + Date.now(), { cache:'no-store' })
    .then(function(r){ if(!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(function(d){ if(!d || !d.plate) throw new Error('bad'); render(d, false); })
    .catch(function(){ showError('보고서를 불러오지 못했습니다.'); });
})();
