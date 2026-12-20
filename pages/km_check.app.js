/* S9C 주행거리별 체크리스트 (차량관리 점검 시스템) — 화면·스타일·동작 (아임웹 /km_check)
   tools/build_page.py 가 src/km_check.html 에서 만든 파일입니다. 이 파일은 직접 고치지 않습니다.
   고칠 때: src/km_check.html 수정 → python3 tools/build_page.py page km_check "S9C 주행거리별 체크리스트 (차량관리 점검 시스템)" --page /km_check --need "careKey=내차관리 열람 키" --banner
   로더 km_check.js 가 이 파일을 10분마다 바뀌는 주소(?t=)로 불러옵니다.
   반영: push 하고 5분쯤 뒤 https://purge.jsdelivr.net/gh/s9aauto/s9c@main/pages/km_check.app.js 를 한 번 열기
   비밀번호·키는 이 저장소에 없습니다. 아임웹 코드 위젯의 자리 div(data-cfg)와 설정 줄(window.S9_CFG)에서 읽습니다: careKey(내차관리 열람 키) */
(function () {
  var NAME = "km_check";
  var NEED = [["careKey", "내차관리 열람 키"]];     // [설정 이름, 설명] — 아임웹 코드 위젯에서 읽는 값
  var HINT = null;     // 설정이 없을 때 [선택자, 문구] 로 알림
  var BANNER = true;   // 설정이 없을 때 화면 위에 안내 띠를 띄울지
  var root = document.getElementById("s9-" + NAME);
  if (!root) { root = document.createElement("div"); root.id = "s9-" + NAME; document.body.appendChild(root); }
  if (root.getAttribute("data-s9-done")) return;
  root.setAttribute("data-s9-done", "1");

  /* 설정은 자리 div 의 data-cfg 에서 읽어 window.S9_CFG 에 합칩니다 (설정 줄 window.S9_CFG 도 그대로 씀) */
  function readCfg() {
    var v = root.getAttribute("data-cfg");
    if (!v) return;
    try { window.S9_CFG = Object.assign(window.S9_CFG || {}, JSON.parse(v)); }
    catch (e) { if (window.console) console.warn("[S9C] data-cfg 형식 오류", NAME); }
  }
  function missing() {
    readCfg();
    var c = window.S9_CFG || {};
    return NEED.filter(function (k) { return !c[k[0]]; });
  }
  readCfg();

  /* ───────────── 원본 HTML (src/km_check.html 그대로) ───────────── */
  var HTML = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>S9 MOTORS — 차량관리 점검 시스템</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<style>
  :root{
    --green:#006039; --green-dk:#0B3D2A; --green-deep:#0E2C20;
    --gold:#A37E2C;  --gold-lt:#C9A957;  --gold-bg:#F6F0DF;
    --ink:#22312A; --gray:#7A857F; --gray-lt:#AEB6B1;
    --line:#E4E7E4; --bg:#FFFFFF; --panel:#F7F8F7;
    --red:#B23A2E;
    --radius:10px;
  }
  *{box-sizing:border-box; margin:0; padding:0;}
  body{
    font-family:'IBM Plex Sans KR', sans-serif;
    background:var(--bg); color:var(--ink); line-height:1.6;
  }
  .mono{font-family:'IBM Plex Mono', monospace;}
  a{text-decoration:none; color:inherit;}

  /* ===== 중앙 레이아웃 ===== */
  main{max-width:680px; margin:0 auto; padding:28px 16px 40px;}

  /* ===== 점검리스트 (카드형) ===== */
  .ck-item{
    border:1.5px solid var(--line); border-radius:12px; background:#fff;
    padding:14px 16px; margin-bottom:10px;
  }
  .ck-item.due{border-color:var(--gold-lt); background:linear-gradient(180deg,#FFFCF4,#fff);}
  .ck-item.done{border-color:#BFE3CF; background:linear-gradient(180deg,#F6FBF8,#fff);}
  .ck-head{display:flex; align-items:flex-start; gap:10px; flex-wrap:wrap;}
  .ck-name{flex:1; min-width:150px;}
  .ck-name b{font-size:15px; font-weight:700; display:block;}
  .ck-cycle{font-size:11.5px; color:var(--gray); display:block; margin-top:1px;}
  .ck-hist{font-size:12px; color:var(--green); font-weight:500; margin-top:6px;
    background:#F0F8F3; border-radius:6px; padding:5px 9px; display:inline-block;}
  .pill{
    flex:none; font-size:12px; font-weight:700; padding:6px 12px; border-radius:99px;
    white-space:nowrap; line-height:1.3;
  }
  .pill.over{background:#FBECEA; color:var(--red); border:1px solid #F1B9B4;}
  .pill.due {background:var(--gold-bg); color:#8A6516; border:1px solid var(--gold-lt);}
  .pill.soon{background:#FFF4E0; color:#B54708; border:1px solid #F4D9A6;}
  .pill.done{background:#EAF7F0; color:var(--green); border:1px solid #BFE3CF;}
  .pill.norm{background:var(--panel); color:var(--gray); border:1px solid var(--line); font-weight:500;}
  .ck-ctrl{display:flex; gap:8px; margin-top:11px;}
  .ck-ctrl select{flex:0 0 44%; padding:9px 10px; font-size:13px; border-radius:8px;}
  .ck-ctrl input{flex:1; padding:9px 10px; font-size:13px; border-radius:8px;}
  @media(max-width:480px){ .ck-ctrl{flex-direction:column;} .ck-ctrl select{flex:1;} }

  /* ===== 누유 점검 (계통 밴드 + 세그먼트 버튼) ===== */
  .leak-group{border:1.5px solid var(--line); border-radius:12px; overflow:hidden; margin-bottom:10px; background:#fff;}
  .leak-head{
    display:flex; align-items:center; justify-content:space-between;
    padding:9px 14px; font-size:13.5px; font-weight:700;
    background:var(--gold-bg); color:#6B5A2E; border-bottom:1.5px solid var(--line);
  }
  .leak-group.alt .leak-head{background:#E7F0EB; color:var(--green);}
  .leak-head small{font-size:10.5px; font-weight:500; color:inherit; opacity:.65; letter-spacing:.06em;}
  .leak-row{
    display:flex; align-items:center; gap:10px; padding:10px 14px;
    border-bottom:1px dashed var(--line);
  }
  .leak-row:last-child{border-bottom:none;}
  .leak-row .lp{flex:1; font-size:13px; line-height:1.45; word-break:keep-all;}
  .seg{display:flex; flex:none; border:1.5px solid var(--line); border-radius:9px; overflow:hidden;}
  .seg button{
    border:none; background:#fff; font:inherit; font-size:12px; font-weight:500;
    padding:8px 12px; cursor:pointer; color:var(--gray); border-right:1px solid var(--line);
  }
  .seg button:last-child{border-right:none;}
  .seg button.on[data-v="정상"]{background:var(--green); color:#fff; font-weight:700;}
  .seg button.on[data-v="양호"]{background:var(--green); color:#fff; font-weight:700;}
  .seg button.on[data-v="미세누유"]{background:#F79009; color:#fff; font-weight:700;}
  .seg button.on[data-v="점검요망"]{background:var(--red); color:#fff; font-weight:700;}
  .seg button.on[data-v="누유"]{background:var(--red); color:#fff; font-weight:700;}
  /* 그룹 사진첨부 버튼 & 썸네일 */
  .leak-head .gp-btns{display:flex; gap:6px;}
  .leak-head button.gp{
    border:1.5px solid currentColor; background:#fff; color:inherit;
    font:inherit; font-size:11px; font-weight:700; padding:4px 9px;
    border-radius:7px; cursor:pointer; line-height:1.2;
  }
  .gphotos{display:flex; flex-wrap:wrap; gap:8px; padding:9px 14px;
    border-bottom:1px dashed var(--line); background:#FCFCFB;}
  .gth{position:relative; display:flex; flex-direction:column; width:150px; max-width:100%;}
  .gth img{width:100%; height:100px; object-fit:cover; border-radius:8px 8px 0 0;
    border:1.5px solid var(--line); border-bottom:none; display:block;}
  .gth input{border:1.5px solid var(--line); border-radius:0 0 8px 8px; font-size:12px; padding:6px 8px;}
  .gth button{
    position:absolute; top:-7px; right:-7px; width:20px; height:20px;
    border-radius:50%; border:none; background:var(--red); color:#fff;
    font-size:11px; line-height:1; cursor:pointer; padding:0;
  }
  .leak-tools{display:flex; justify-content:flex-end; margin-bottom:10px;}
  .leak-tools button{
    border:1.5px solid #BFE3CF; background:#F6FBF8; color:var(--green);
    font:inherit; font-size:12.5px; font-weight:700; padding:8px 14px; border-radius:8px; cursor:pointer;
  }
  @media(max-width:480px){
    .leak-row{flex-direction:column; align-items:stretch; gap:7px;}
    .seg button{flex:1; padding:9px 0;}
  }

  /* ===== 딥그린 헤더 카드 ===== */
  .hero{
    background:var(--green-deep); color:#fff;
    border-radius:var(--radius) var(--radius) 0 0;
    padding:18px 24px;
  }
  .hero .eyebrow{font-size:11px; letter-spacing:2px; color:var(--gold-lt); font-weight:700;}
  .hero h1{font-size:19px; font-weight:700; margin-top:2px;}
  .hero .sub{font-size:12px; color:#9DB4A8; margin-top:2px;}

  .shell{
    background:#fff; border:1px solid var(--line); border-top:none;
    border-radius:0 0 var(--radius) var(--radius);
    box-shadow:0 6px 18px rgba(14,44,32,.06);
    padding:26px 24px; margin-bottom:22px;
  }

  /* ===== 스텝 표시 ===== */
  .steps{display:flex; gap:6px; margin:18px 0 20px;}
  .steps button{
    flex:1; padding:9px 6px; border:1px solid var(--line); background:#fff;
    font:inherit; font-size:13px; font-weight:500; cursor:pointer;
    color:var(--gray); border-radius:24px;
  }
  .steps button.on{background:var(--green); border-color:var(--green); color:#fff; font-weight:700;}
  .steps button:disabled{opacity:.5; cursor:not-allowed;}
  .steps button:focus-visible{outline:2px solid var(--gold); outline-offset:2px;}

  section{display:none;}
  section.on{display:block;}

  h2.blk{font-size:16px; font-weight:700; margin-bottom:6px;}
  .desc{font-size:13px; color:var(--gray); margin-bottom:16px;}
  .desc b{color:var(--green);}

  /* ===== 폼 ===== */
  label{display:block; font-size:12.5px; color:var(--gray); margin-bottom:5px; font-weight:500;}
  input, select, textarea{
    width:100%; padding:11px 13px; border:1.5px solid var(--line); border-radius:8px;
    font:inherit; font-size:14px; background:#fff; color:var(--ink);
  }
  input::placeholder{color:var(--gray-lt);}
  input:focus, select:focus, textarea:focus{outline:none; border-color:var(--green);
    box-shadow:0 0 0 3px rgba(0,96,57,.12);}
  .grid{display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:14px;}
  .row{margin-bottom:14px;}

  .searchbar{display:flex; gap:10px;}
  .searchbar input{flex:1; text-align:center; font-size:16px;}

  .btn{
    display:inline-flex; align-items:center; justify-content:center;
    padding:11px 22px; border-radius:8px; border:none;
    font:inherit; font-weight:700; cursor:pointer; font-size:14px;
  }
  .btn-primary{background:var(--green); color:#fff;}
  .btn-primary:hover{background:var(--green-dk);}
  .btn-gold{background:var(--gold); color:#fff;}
  .btn-ghost{background:#fff; border:1.5px solid var(--line); color:var(--ink);}
  .btn:disabled{opacity:.45; cursor:not-allowed;}
  .btn:focus-visible{outline:2px solid var(--gold); outline-offset:2px;}

  /* 최근 차량번호 칩 */
  .chips{display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;}
  .chip{
    padding:6px 14px; border:1px solid var(--line); border-radius:20px;
    background:#fff; font-family:'IBM Plex Mono',monospace; font-size:13px;
    cursor:pointer; color:var(--ink);
  }
  .chip:hover{border-color:var(--green); color:var(--green);}
  .hint{font-size:12px; color:var(--gray-lt); margin-top:12px;}

  /* ===== 점검 리스트 ===== */
  table{width:100%; border-collapse:collapse; font-size:13px;}
  th{font-size:11.5px; color:var(--gray); text-align:left;
     border-bottom:2px solid var(--green); padding:6px 6px; font-weight:500;}
  td{border-bottom:1px solid var(--line); padding:9px 6px; vertical-align:top;}
  .due-txt{color:var(--gold); font-weight:700;}
  .ok-txt{color:var(--gray); }
  .badge{display:inline-block; font-size:10.5px; padding:2px 9px; border-radius:10px; font-weight:700;}
  .badge.due{background:var(--gold-bg); color:var(--gold); border:1px solid var(--gold-lt);}
  .badge.info{background:#E7F0EB; color:var(--green);}
  td select, td input{padding:7px 8px; font-size:12.5px; border-radius:6px;}

  .plate{
    display:inline-flex; align-items:center;
    background:#fff; border:2px solid var(--green); border-radius:8px;
    padding:3px 14px; font-family:'IBM Plex Mono',monospace;
    font-size:16px; font-weight:700; letter-spacing:2px; color:var(--green);
  }

  .notice{font-size:12.5px; color:#6B5A2E; background:var(--gold-bg);
    border-left:3px solid var(--gold);
    padding:9px 13px; border-radius:0 8px 8px 0; margin-top:12px;}
  .msg{margin-top:10px; font-size:13px; font-weight:500;}
  .msg.ok{color:var(--green);} .msg.err{color:var(--red);}

  /* ===== 사진 ===== */
  .photos{display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:10px; margin-top:12px;}
  .photo{border:1px solid var(--line); border-radius:8px; overflow:hidden; background:#fff;}
  .photo img{width:100%; height:110px; object-fit:cover; display:block;}
  .photo input{border:none; border-top:1px solid var(--line); border-radius:0; font-size:12px; padding:7px 9px;}
  .photo .del{width:100%; border:none; background:#FBF0EE; color:var(--red); font-size:12px; padding:5px; cursor:pointer;}
  .filebtn{
    display:inline-flex; align-items:center; gap:8px; cursor:pointer;
    padding:11px 18px; border:1.5px dashed var(--green); border-radius:8px;
    color:var(--green); font-size:13.5px; font-weight:700; background:#F4FAF7;
  }
  .filebtn input{display:none;}

  hr.sep{border:none; border-top:1px solid var(--line); margin:22px 0;}

  /* ===== 임시저장 바 ===== */
  .savebar{
    display:flex; align-items:center; gap:10px; flex-wrap:wrap;
    background:var(--panel); border:1px solid var(--line); border-radius:10px;
    padding:10px 12px; margin:14px 0 4px;
  }
  .savebar .stat{flex:1; min-width:150px; font-size:12.5px; color:var(--gray);}
  .savebar .stat b{color:var(--green); font-weight:700;}
  .savebar .stat.saving b{color:var(--gold);}
  .savebar .stat.fail b{color:var(--red);}
  .savebar button{
    padding:9px 16px; font-size:13px; border-radius:8px; cursor:pointer;
    border:1.5px solid var(--green); background:#fff; color:var(--green); font-weight:700;
    font-family:inherit;
  }
  .savebar button:hover{background:#F4FAF7;}
  .savebar button:disabled{opacity:.55; cursor:default;}

  /* 푸터 스타일 제거 — 사이트(아임웹) 공통 하단 영역을 그대로 사용 */

  @media (prefers-reduced-motion: reduce){ *{transition:none !important;} }
</style>
</head>
<body>

<main>
  <!-- ===== 딥그린 헤더 카드 ===== -->
  <div class="hero">
    <div class="eyebrow">S9 MOTORS</div>
    <h1>차량관리 점검 시스템</h1>
    <div class="sub">차량번호 하나로 · S9 예방정비 1만~30만km 스케줄 · 점검 후 보고서 링크 전송</div>
  </div>

  <div class="shell">
    <nav class="steps" aria-label="작업 단계">
      <button id="tab1" class="on" onclick="go(1)">1. 차량 조회·등록</button>
      <button id="tab2" onclick="go(2)" disabled>2. 점검 실시</button>
      <button id="tab3" onclick="go(3)" disabled>3. 보고서·전송</button>
    </nav>

    <!-- ================= STEP 1 ================= -->
    <section id="s1" class="on">
      <div id="draft-banner"></div>
      <h2 class="blk">차량번호로 시작하기</h2>
      <p class="desc">차량번호가 차량 관리의 기준입니다. 기본 정보와 <b>정비 기록</b>이
        차량번호로 자동 연결됩니다.</p>

      <div class="searchbar">
        <input id="search-plate" class="mono" placeholder="예: 12가 3456" autocomplete="off">
        <button class="btn btn-primary" onclick="searchVehicle()">조회</button>
      </div>
      <div class="chips" id="recent-chips"></div>
      <div class="hint">처음이시면 차량번호 입력 후 조회를 누르세요. 등록된 차량이 없으면 아래에서 새 차량으로 등록됩니다.</div>
      <div id="search-msg" class="msg"></div>
      <div class="chips" id="match-chips" style="margin-top:6px"></div>

      <hr class="sep">

      <h2 class="blk">차량·고객 정보
        <span id="edit-mode-badge" class="badge info" style="display:none">기존 차량 수정</span></h2>
      <p class="desc">브랜드 · 차종 · 년식 · 연료타입 · 주행거리와 고객 연락 정보를 입력합니다.</p>
      <div class="grid">
        <div class="row"><label>차량번호 *</label><input id="v-plate" class="mono" placeholder="12가3456"></div>
        <div class="row"><label>브랜드 *</label><input id="v-brand" placeholder="벤츠"></div>
        <div class="row"><label>차종 *</label><input id="v-model" placeholder="C250d"></div>
        <div class="row"><label>년식</label><input id="v-year" type="number" placeholder="2022"></div>
        <div class="row"><label>연료타입</label>
          <select id="v-fuel">
            <option>디젤</option><option>가솔린</option><option>LPG</option>
            <option>하이브리드</option><option>전기</option>
          </select>
        </div>
        <div class="row"><label>구동방식</label>
          <select id="v-drive"><option>2WD</option><option>AWD/4WD</option></select>
        </div>
        <div class="row"><label>운행조건</label>
          <select id="v-cond"><option>혼합형</option><option>장거리형</option><option>단거리·가혹형</option></select>
        </div>
        <div class="row"><label>주행거리 (km) *</label><input id="v-km" class="mono" type="number" placeholder="70000"></div>
        <div class="row"><label>성함 *</label><input id="v-name" placeholder="홍길동"></div>
        <div class="row"><label>연락처</label><input id="v-phone" class="mono" placeholder="010-1234-5678"></div>
        <div class="row"><label>이메일주소</label><input id="v-email" placeholder="customer@example.com"></div>
      </div>
      <button class="btn btn-primary" onclick="saveVehicle()">저장하고 점검 시작</button>
      <div id="save-msg" class="msg"></div>
    </section>

    <!-- ================= STEP 2 ================= -->
    <section id="s2">
      <h2 class="blk"><span id="hd-plate" class="plate">-</span></h2>
      <p class="desc" id="hd-info"></p>

      <div class="savebar">
        <div class="stat" id="save-stat">작성 내용은 자동으로 임시저장됩니다.</div>
        <button type="button" onclick="printFieldSheet()">🖨 수기 점검표 인쇄</button>
        <button type="button" id="btn-draft-save" onclick="manualSaveDraft()">💾 임시저장</button>
      </div>
      <div class="savebar" style="margin-top:8px;">
        <div class="stat">📷 <b>수기 점검표 자동입력(OCR)</b> — 작성한 점검표를 사진·캡쳐·카메라로 올리면 판독해 자동으로 채웁니다.</div>
        <button type="button" class="ocr-btn" onclick="document.getElementById('ocr-input').click()">📎 사진 첨부</button>
        <button type="button" class="ocr-btn" onclick="ocrFromClipboard()">📋 캡쳐 붙여넣기</button>
        <button type="button" class="ocr-btn" onclick="document.getElementById('ocr-input-cam').click()">📷 카메라 찍기</button>
      </div>
      <input id="ocr-input" type="file" accept="image/*" style="display:none"
             onchange="ocrFromPhoto(this.files && this.files[0]); this.value=''">
      <input id="ocr-input-cam" type="file" accept="image/*" capture="environment" style="display:none"
             onchange="ocrFromPhoto(this.files && this.files[0]); this.value=''">

      <div class="grid">
        <div class="row"><label>점검 시점 주행거리 (km)</label>
          <input id="i-km" class="mono" type="number" onchange="renderChecklist()"></div>
        <div class="row"><label>담당 정비사 이름 *</label><input id="i-mech" placeholder="김정비" autocomplete="off"></div>
        <div class="row"><label>담당 정비사 연락처 * (보고서의 문의 번호)</label><input id="i-mech-phone" class="mono" type="tel" placeholder="010-1234-5678" autocomplete="off"></div>
      </div>
      <div class="notice">주행거리와 기간 중 먼저 도래하는 조건을 적용합니다. 제조사 취급설명서가 최우선입니다.<br>정비사 이름·연락처는 이 기기에 기억되어 다음 점검부터 자동으로 채워집니다.</div>

      <hr class="sep">

      <h2 class="blk" id="ck-title">점검리스트</h2>
      <p class="desc">입력한 주행거리에 도래한 항목이 상단에 강조 표시됩니다. 정비이력이 있으면 이력 기준으로 계산됩니다.</p>
      <div id="ck-body"></div>
      <div class="notice" id="oil-note"></div>

      <hr class="sep">

      <h2 class="blk">기본 점검</h2>
      <p class="desc">하체·등화장치·벨트·공조·계기판을 <b>양호 / 점검요망</b>으로 판정합니다. 계통별로 사진을 첨부하고 코멘트를 적을 수 있습니다.</p>
      <div class="leak-tools">
        <button type="button" onclick="setAllNormal('gen-body','양호')">✓ 미점검 항목 모두 양호 처리</button>
      </div>
      <div id="gen-body"></div>

      <hr class="sep">

      <h2 class="blk">누유 점검</h2>
      <p class="desc">계통별 누유 여부를 <b>정상 / 미세 / 누유</b>로 판정합니다. 누유 부위 사진을 첨부하고 코멘트를 적어 주세요.</p>
      <div class="leak-tools">
        <button type="button" onclick="setAllNormal('leak-body','정상')">✓ 미점검 항목 모두 정상 처리</button>
      </div>
      <div id="leak-body"></div>
      <!-- 그룹별 사진첨부용 숨김 입력 -->
      <input id="photo-seg-cam" type="file" accept="image/*" capture="environment" multiple style="display:none" onchange="addPhotos(this.files, pendingSegTag);this.value=''">
      <input id="photo-seg-gal" type="file" accept="image/*" multiple style="display:none" onchange="addPhotos(this.files, pendingSegTag);this.value=''">

      <hr class="sep">

      <h2 class="blk">문제 소지 발생부분 사진</h2>
      <p class="desc">문제가 보이는 부위를 촬영하거나 앨범에서 선택해 첨부하세요. 사진마다 적은 코멘트가 보고서에 사진과 함께 표시되고, 고객은 사진을 눌러 확대해 볼 수 있습니다.</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <label class="filebtn">📷 카메라 촬영
          <input id="photo-input-cam" type="file" accept="image/*" capture="environment" multiple onchange="addPhotos(this.files);this.value=''">
        </label>
        <label class="filebtn">🖼 앨범에서 선택
          <input id="photo-input" type="file" accept="image/*" multiple onchange="addPhotos(this.files);this.value=''">
        </label>
        <label class="filebtn" onclick="pasteToPhotos()">📋 캡쳐 붙여넣기</label>
      </div>
      <div class="photos" id="photo-grid"></div>

      <hr class="sep">

      <h2 class="blk">종합 소견</h2>
      <div class="row" style="margin-top:10px;">
        <textarea id="i-summary" rows="3" placeholder="예: 프론트 브레이크 패드 잔량 30%, 다음 방문 시 교환 권장"></textarea>
      </div>
      <div class="savebar">
        <div class="stat" id="save-stat2">중간에 멈출 때는 임시저장을 눌러두세요. 차량번호로 다시 조회하면 이어서 작성할 수 있습니다.</div>
        <button type="button" onclick="manualSaveDraft()">💾 임시저장</button>
      </div>
      <button class="btn btn-primary" onclick="saveInspection()">점검 저장 → 보고서 만들기</button>
      <div id="insp-msg" class="msg"></div>
    </section>

    <!-- ================= STEP 3 ================= -->
    <section id="s3">
      <h2 class="blk">점검 보고서가 준비되었습니다</h2>
      <p class="desc">아래 링크를 고객에게 보내세요. 링크를 열면 점검 결과·사진(확대 가능)·코멘트가 바로 표시되고,
        페이지 안의 [인쇄 · PDF 저장] 버튼으로 PDF를 만들 수 있습니다.</p>
      <div class="row"><label>보고서 링크</label>
        <input id="pdf-link" class="mono" readonly onclick="this.select()"></div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
        <button class="btn btn-primary" onclick="copyLink()">링크 복사</button>
        <a id="btn-sms" class="btn btn-gold">문자로 보내기</a>
        <a id="btn-mail" class="btn btn-ghost">이메일로 보내기</a>
        <a id="btn-open" class="btn btn-ghost" target="_blank" rel="noopener">보고서 열기</a>
      </div>
      <div id="send-msg" class="msg"></div>
      <div class="notice">문자·이메일 버튼은 기기의 기본 메시지·메일 앱을 엽니다. 카카오톡으로 보낼 때는 [링크 복사] 후 대화방에 붙여넣으세요.</div>
      <div style="margin-top:16px;">
        <button class="btn btn-ghost" onclick="location.reload()">새 점검 시작</button>
      </div>
    </section>
  </div>
</main>

<!-- 푸터는 아임웹 사이트 공통 하단 영역을 사용합니다. (중복 방지를 위해 코드에서 제거) -->

<script>
/* ========== 0. Supabase 설정 ==========
   설문조사 앱과 같은 프로젝트를 사용합니다.
   차량 점검 테이블(vehicles/inspections 등)은 supabase_schema.sql 을
   SQL Editor 에서 한 번 실행해 생성해야 합니다. */
const SUPABASE_URL = "https://sdzcpjogqvhqkrbvzoxx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_LyJzLPc51UEWHtPtLJqqIg_ugA1D_78";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const REPORT_PAGE = 'https://s9c.co.kr/report';   // 고객용 보고서 뷰어 (아임웹 페이지 + s9c-report.js)
let visitId = '';                                   // 정비사 수첩에서 넘어온 방문 ID (보고서 JSON에 기록)

/* ── 담당 정비사 이름·연락처 기억 (이 기기) ── */
const MECH_KEY = 's9-mech';
function rememberedMech(){ try{ return JSON.parse(localStorage.getItem(MECH_KEY) || '{}') || {}; }catch(e){ return {}; } }
function rememberMech(){
  const name  = document.getElementById('i-mech').value.trim();
  const phone = document.getElementById('i-mech-phone').value.trim();
  try{ localStorage.setItem(MECH_KEY, JSON.stringify({ name, phone })); }catch(e){}
}
function fmtPhone(v){
  const d = String(v||'').replace(/[^0-9]/g,'');
  if(d.length === 11) return d.replace(/(\\d{3})(\\d{4})(\\d{4})/,'$1-$2-$3');
  if(d.length === 10) return d.replace(/(\\d{2,3})(\\d{3,4})(\\d{4})/,'$1-$2-$3');
  return v;
}
(function prefillMech(){
  const m = rememberedMech();
  if(m.name)  document.getElementById('i-mech').value = m.name;
  if(m.phone) document.getElementById('i-mech-phone').value = m.phone;
  ['i-mech','i-mech-phone'].forEach(id=>document.getElementById(id).addEventListener('change', rememberMech));
})();

/* ── 설문조사 앱(s9_store) 데이터 조회 — 고객성향 설문에서 입력한 고객정보 연동 ── */
function sbStoreHeaders(){
  const h = { apikey: SUPABASE_ANON_KEY, 'Content-Type':'application/json' };
  if (SUPABASE_ANON_KEY.indexOf('eyJ') === 0) h.Authorization = 'Bearer ' + SUPABASE_ANON_KEY;
  return h;
}
async function fetchStore(key){
  const url = SUPABASE_URL + '/rest/v1/s9_store?key=eq.' + encodeURIComponent(key) + '&select=value';
  const res = await fetch(url, { headers: sbStoreHeaders() });
  if(!res.ok) throw new Error('s9_store ' + res.status);
  const rows = await res.json();
  return rows.length && rows[0].value ? JSON.parse(rows[0].value) : [];
}
const normPlate = s => (s||'').replace(/\\s+/g,'').toLowerCase();

/* 브랜드·차종 정리: brand가 따로 있으면 그대로, 없으면 "벤츠 cls 350"처럼 합쳐진 차종을 첫 공백에서 분리 */
function splitVehicle(brand, model){
  brand = (brand||'').trim(); model = (model||'').trim();
  if(brand) return { brand, model };
  const sp = model.indexOf(' ');
  return sp > 0 ? { brand: model.slice(0, sp), model: model.slice(sp+1).trim() } : { brand:'', model };
}

/* ══════════ 내차관리하기(정비이력) 데이터 연동 ══════════
   내차관리 앱은 차량 데이터를 여러 방식으로 저장할 수 있어
   가능한 저장 위치를 순서대로 조회합니다.
   구조: { plate, model, fuel, drive, cond, km, last:{eo:87450,...}, logs:[{date,km,items:[{n,c}]}] } */
async function fetchCareCar(plate){
  const pk = normPlate(plate);
  // 1) s9_store 에 차량별 키로 저장된 경우
  for(const key of ['s9-car:'+pk, 's9-car-'+pk]){
    try{
      const one = await fetchStore(key);
      if(one && !Array.isArray(one) && (one.last || one.logs)) return one;
    }catch(e){}
  }
  // 2) s9_store 의 's9-cars' 통합 맵/배열
  try{
    const map = await fetchStore('s9-cars');
    if(map){
      if(Array.isArray(map)){
        const f = map.find(c => normPlate(c.plate) === pk);
        if(f) return f;
      }else{
        for(const k in map){
          const c = map[k];
          if(normPlate(k) === pk || (c && normPlate(c.plate) === pk)) return c;
        }
      }
    }
  }catch(e){}
  // 3) 내차관리 Edge Function 저장용 별도 테이블(s9_cars)이 있는 경우
  try{
    const url = SUPABASE_URL + '/rest/v1/s9_cars?select=*&plate=eq.' + encodeURIComponent(pk);
    const res = await fetch(url, { headers: sbStoreHeaders() });
    if(res.ok){
      const rows = await res.json();
      if(rows.length){
        const r = rows[0];
        const d = r.data ?? r.value ?? r;
        return typeof d === 'string' ? JSON.parse(d) : d;
      }
    }
  }catch(e){}
  // 4) s9-care 함수의 서버 저장 데이터 (관리자 마스터키 열람 — 함수 v3 이상 필요)
  try{
    const msg = 's9care|' + pk + '|' + String((window.S9_CFG && window.S9_CFG.careKey) || '');   // 내차관리 열람 키 — 저장소(공개)에 두지 않고 아임웹 코드 위젯 설정 careKey 에서 읽음
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(msg));
    const mh = Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
    const rs = await fetch(SUPABASE_URL + '/functions/v1/s9-care/car/load', {
      method:'POST', headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ plate: pk, pwHash: mh })
    });
    if(rs.ok){
      const j = await rs.json();
      if(j && j.data && (j.data.last || j.data.logs)) return j.data;
    }
  }catch(e){}
  return null;
}

/* 점검리스트 항목 ↔ 내차관리 소모품 ID 매핑 */
const CARE_MAP = {
  "엔진오일·필터":"eo",
  "에어컨필터":"ac",
  "변속기오일":"mo",
  "디젤 연료필터":"ff",
  "브레이크액":"bf",
  "디퍼런셜·트랜스퍼 오일":"df",
  "냉각수(최초 이후)":"co",
  "브레이크 패드·디스크":"bp",
};
const CARE_COND = { long:"장거리형", mix:"혼합형", hard:"단거리·가혹형" };
const CARE_FUEL = { gas:"가솔린", dsl:"디젤", hyb:"하이브리드", ev:"전기" };

let careData = null;
let retryInsp = null;   /* 저장 중간 실패 시 재시도용 */
async function loadCareData(plate){
  try{ careData = await fetchCareCar(plate); }
  catch(e){ careData = null; }
  return careData;
}
/* 소모품 ID 기준 마지막 교환 정보(last km + 이력 날짜) 추출 */
function careInfoFor(id){
  if(!careData || !id) return null;
  let lastKm = null, date = null;
  const l = careData.last && careData.last[id];
  if(l != null && l !== '') lastKm = +l || null;
  (careData.logs || []).forEach(log=>{
    const hit = (log.items || []).some(it =>
      (it && typeof it === 'object') ? it.c === id : false);
    if(hit){
      const lk = +log.km || 0;
      if(lastKm == null || lk >= lastKm){
        if(lk) lastKm = lk;
        date = log.date || date;
      }else if(!date){ date = log.date || null; }
    }
  });
  return lastKm != null ? { lastKm, date } : null;
}

/* ========== 1. 점검 스케줄 엔진 (엑셀 S9 기준) ==========
   운행조건별 주기(km): [장거리형, 혼합형, 단거리·가혹형] */
const SCHEDULE = [
  { name:"엔진오일·필터",        iv:[10000,7000,5000],   period:"12개월(가혹 6개월)", indep:true },
  { name:"에어컨필터",           iv:[15000,10000,7500],  period:"6~12개월" },
  { name:"변속기오일",           iv:[80000,50000,40000], period:"36~60개월" },
  { name:"디젤 연료필터",        iv:[60000,40000,30000], period:"24~36개월", dieselOnly:true },
  { name:"브레이크액",           iv:[50000,40000,30000], period:"24개월(기간 우선)" },
  { name:"디퍼런셜·트랜스퍼 오일",iv:[80000,60000,40000], period:"36~60개월", awdOnly:true },
  { name:"냉각수(최초 이후)",     iv:[50000,50000,40000], period:"24개월" },
  { name:"브레이크 패드·디스크",  iv:[10000,10000,5000],  period:"매 정비 시" },
];
const COND_IDX = { "장거리형":0, "혼합형":1, "단거리·가혹형":2 };
const ACTIONS = ["해당없음","점검-양호","점검-주의","교환 완료","교환 권장","불량-수리필요"];

/* ── 누유 점검 (계통별 단일 판정: 정상/미세/누유) ── */
const LEAK_CHECK = [
  { sys:"엔진오일", single:true },
  { sys:"냉각수", single:true },
  { sys:"오토(변속기)", single:true },
  { sys:"브레이크", single:true },
  { sys:"파워(스티어링)", single:true },
];

/* ── 기본 점검 내역 (작동·상태 점검) ── */
const GENERAL_CHECK = [
  { sys:"하체 점검",   rows:["하체 유격","시운전 · 휠정렬 상태","시운전 · 하체 소음"] },
  { sys:"등화장치",    rows:["헤드라이트","미등","브레이크등","비상등","방향지시등"] },
  { sys:"벨트",        rows:["벨트 상태 (장력·균열·소음)"] },
  { sys:"공조장치",    rows:["에어컨 작동상태","히터 작동상태"] },
  { sys:"계기판",      rows:["계기판 경고등 점등 여부"] },
];

let vehicle = null;
let lastRows = [];   // 마지막으로 그린 점검리스트 (다음 교환 km 계산용)
let photos  = [];
let _photosLeftBehind = 0;   // 이어하기 시 사진이 원래 기기에만 있는 경우, 그 장수 (저장 전 확인용)
let lastInspection = null;

function buildChecklist(km, cond, fuel, drive){
  const ci = COND_IDX[cond] ?? 1;
  const rows = [];
  for(const it of SCHEDULE){
    if(it.dieselOnly && fuel !== "디젤") continue;
    if(it.awdOnly && drive !== "AWD/4WD") continue;
    const iv = it.iv[ci];
    const care = careInfoFor(CARE_MAP[it.name]);

    if(care){
      /* ── 정비이력 기준: 마지막 교환 km + 주기로 계산 ── */
      const nextDue = care.lastKm + iv;
      const remain  = nextDue - km;
      const since   = km - care.lastKm;
      const soonGap = Math.max(1000, Math.round(iv * 0.1));
      let isDue = false, status = "", kind = "norm";
      if(remain <= 0){
        isDue = true; kind = "over";
        status = \`교환 요망 · \${(-remain).toLocaleString()}km 초과\`;
      }else if(remain <= soonGap){
        isDue = true; kind = "soon";
        status = \`교환 임박 · \${remain.toLocaleString()}km 남음\`;
      }else if(since >= 0 && since <= Math.round(iv * 0.2)){
        kind = "done";
        status = \`최근 교환 완료 · 다음 \${nextDue.toLocaleString()}km\`;
      }else{
        status = \`다음 \${nextDue.toLocaleString()}km · 남은 \${remain.toLocaleString()}km\`;
      }
      rows.push({ ...it, iv, isDue, nextDue, remain, status, kind,
        hist:{ lastKm:care.lastKm, date:care.date, done:kind==="done" } });
      continue;
    }

    /* ── 이력 없음: 기존 마일스톤 방식 ── */
    const cyclesDone = Math.floor(km / iv);
    const lastDue = cyclesDone * iv;
    const nextDue = (cyclesDone + 1) * iv;
    const over = km - lastDue;
    const isDue = cyclesDone > 0 && over <= 2000;
    const remain = nextDue - km;
    rows.push({ ...it, iv, isDue, nextDue, remain, hist:null, kind:isDue?"due":"norm",
      status: isDue ? "지금 교환/점검 도래" : \`다음 \${nextDue.toLocaleString()}km · 남은 \${remain.toLocaleString()}km\` });
  }
  rows.sort((a,b)=> (b.isDue?1:0)-(a.isDue?1:0));
  return rows;
}

/* ========== 2. 화면 전환 ========== */
function go(n){
  for(let i=1;i<=3;i++){
    document.getElementById('s'+i).classList.toggle('on', i===n);
    document.getElementById('tab'+i).classList.toggle('on', i===n);
  }
  window.scrollTo({top:0});
}

/* ========== 3. 최근 차량 칩 ========== */
async function loadRecentChips(){
  const g = document.getElementById('recent-chips');
  try{
    const { data } = await sb.from('vehicles')
      .select('plate_no').order('updated_at',{ascending:false}).limit(3);
    if(data && data.length){
      g.innerHTML = data.map(v=>
        \`<button class="chip" onclick="document.getElementById('search-plate').value='\${v.plate_no}';searchVehicle()">\${v.plate_no}</button>\`
      ).join('');
      return;
    }
  }catch(e){ /* 테이블 미생성 시 무시 */ }
  /* 점검 DB가 비어있으면 설문조사 등록 고객을 칩으로 표시 */
  try{
    const sv = await fetchStore('s9-vehicles');
    if(sv && sv.length){
      g.innerHTML = sv.slice(0,3).map(v=>
        \`<button class="chip" onclick="document.getElementById('search-plate').value='\${(v.plate||'').replace(/\\s/g,'')}';searchVehicle()">\${v.plate}</button>\`
      ).join('');
    }
  }catch(e){ /* 무시 */ }
}
loadRecentChips();

/* ========== 4. 차량 조회·등록 ========== */
async function searchVehicle(){
  const plate = document.getElementById('search-plate').value.replace(/\\s/g,'');
  const msg = document.getElementById('search-msg');
  if(!plate){ msg.className='msg err'; msg.textContent='차량번호를 입력하세요.'; return; }
  msg.className='msg'; msg.textContent='조회 중…';
  document.getElementById('draft-banner').innerHTML = '';   // 이전 조회의 배너 제거
  const mc = document.getElementById('match-chips'); if(mc) mc.innerHTML = '';   // 이전 부분일치 후보 제거
  _pendingDraft = null;

  /* 조회한 차량의 작성 중이던 점검이 있으면 먼저 안내 (등록 여부와 무관) */
  const draftHit = await offerDraftForPlate(plate);

  /* 1) 점검 앱에 등록된 차량 조회 */
  const isNoTable = e => e && /does not exist|Could not find the table|PGRST205/i.test(e.message||'');
  let data = null;
  try{
    const r = await sb.from('vehicles').select('*').eq('plate_no', plate).maybeSingle();
    if(r.error && !isNoTable(r.error)){
      msg.className='msg err';
      msg.textContent = r.error.message.includes('fetch')
        ? '서버 연결 실패 — 네트워크 상태를 확인하세요.'
        : '오류: '+r.error.message;
      document.getElementById('v-plate').value = plate;   // 오류가 나도 차량번호는 채워둔다
      return;
    }
    data = r.data;
  }catch(e){ /* vehicles 테이블 미생성 → 아래 폴백으로 진행 */ }
  /* 1-b) vehicles 테이블이 없으면 s9_store에 저장해 둔 등록 차량 조회 (저장 폴백과 짝) */
  if(!data){
    try{
      const alt = await fetchStore('s9-vehicle:' + normPlate(plate));
      if(alt && !Array.isArray(alt) && alt.plate_no) data = alt;
    }catch(e){}
  }
  if(data){
    msg.className='msg ok';
    msg.textContent = draftHit
      ? '등록 차량을 불러왔습니다. 작성 중이던 점검이 있어 위에 표시했습니다 — [이어서 하기]를 누르세요.'
      : '등록 차량을 불러왔습니다.';
    document.getElementById('edit-mode-badge').style.display='inline-block';
    fillForm(data);
    return;
  }

  /* 2) 없으면 → 고객성향 설문조사 데이터(s9_store)에서 고객정보 조회 */
  try{
    const [survVehicles, survRecords] = await Promise.all([
      fetchStore('s9-vehicles').catch(()=>[]),
      fetchStore('s9-records').catch(()=>[])
    ]);
    const pk = normPlate(plate);
    const sv = survVehicles.find(v => normPlate(v.plate) === pk);
    const sr = survRecords.find(r => normPlate(r.info && r.info.plate) === pk);
    const src = sv || (sr && sr.info);
    const cc = await loadCareData(plate);   /* 내차관리하기 데이터 (3번째 소스 + 이력 동기화용) */
    if(src || cc){
      const vm = (src && (src.brand || src.model))
        ? splitVehicle(src.brand, src.model)              // 고객방문 설문: v10부터 brand 별도, 이전 기록은 차종에서 분리
        : splitVehicle('', cc && cc.model);               // 내차관리 데이터
      document.getElementById('v-plate').value = plate;
      document.getElementById('v-brand').value = vm.brand;
      document.getElementById('v-model').value = vm.model;
      document.getElementById('v-name').value  = (src && src.name)  || (cc && cc.owner) || '';
      document.getElementById('v-phone').value = (src && src.phone) || (cc && cc.phone) || '';
      const survKm = String((src && src.km) || '').replace(/[^0-9]/g,'');   // 설문에서 입력한 주행거리
      if(survKm) document.getElementById('v-km').value = survKm;
      if(cc){
        if(CARE_FUEL[cc.fuel]) document.getElementById('v-fuel').value = CARE_FUEL[cc.fuel];
        document.getElementById('v-drive').value = cc.drive === 'awd' ? 'AWD/4WD' : '2WD';
        if(CARE_COND[cc.cond]) document.getElementById('v-cond').value = CARE_COND[cc.cond];
        if(cc.km) document.getElementById('v-km').value = cc.km;
        if(cc.email) document.getElementById('v-email').value = cc.email;
      }
      document.getElementById('edit-mode-badge').style.display='none';
      const parts=[];
      if(sr) parts.push(\`고객성향: \${sr.type}\`);
      if(cc) parts.push(\`내차관리 정비기록 \${(cc.logs||[]).length}건 연동\`);
      msg.className='msg ok';
      msg.textContent = \`고객 데이터를 불러왔습니다\${parts.length?' · '+parts.join(' · '):''}. 나머지 정보 확인 후 저장하세요.\`;
      return;
    }
  }catch(e){ /* 설문 데이터 조회 실패 시 신규 등록으로 진행 */ }

  /* 3) 완전일치가 없으면 → 부분일치 검색
        예: '7050' 만 입력해도 12가7050 처럼 번호에 7050이 포함된 차량을 찾습니다.
        1대면 자동으로 그 차량을 조회하고, 여러 대면 후보를 보여줘 선택하게 합니다. */
  try{
    const cands = await findPlateCandidates(plate);
    if(cands.length === 1 && normPlate(cands[0]) !== normPlate(plate)){
      document.getElementById('search-plate').value = cands[0];
      return searchVehicle();   // 찾은 전체 번호로 다시 조회 (자동 선택)
    }
    if(cands.length > 1){
      const box = document.getElementById('match-chips');
      if(box) box.innerHTML = cands.slice(0,8).map(p=>
        \`<button class="chip" onclick="selectPlateCandidate('\${p}')">\${p}</button>\`).join('');
      msg.className='msg ok';
      msg.textContent = \`'\${plate}' 가 포함된 차량 \${cands.length}대를 찾았습니다 — 아래 번호에서 선택하세요.\`;
      return;
    }
  }catch(e){ /* 부분일치 검색 실패 시 신규 등록 안내로 진행 */ }

  msg.className='msg'; msg.textContent='등록된 차량·설문 기록이 없습니다. 아래에서 새 차량으로 등록하세요.';
  document.getElementById('v-plate').value = plate;
  document.getElementById('edit-mode-badge').style.display='none';
}
/* 부분일치 후보 검색: 등록차량(vehicles 테이블 + s9_store 폴백) · 고객방문 설문 데이터에서
   입력값이 포함된 차량번호를 모두 모아 중복 없이 돌려줍니다. (2글자 이상 입력 시에만 동작) */
async function findPlateCandidates(q){
  const nq = normPlate(q);
  if(nq.length < 2) return [];
  const seen = {};
  const add = p => {
    const k = normPlate(p);
    if(k && k.includes(nq) && !seen[k]) seen[k] = String(p||'').replace(/\\s+/g,'');
  };
  /* 등록 차량 — vehicles 테이블 */
  try{
    const { data } = await sb.from('vehicles').select('plate_no').ilike('plate_no','%'+nq+'%').limit(20);
    (data||[]).forEach(v=>add(v.plate_no));
  }catch(e){}
  /* 등록 차량 — s9_store 폴백 (s9-vehicle:차량번호 키) */
  try{
    const url = SUPABASE_URL + '/rest/v1/s9_store?select=value&key=like.'
      + encodeURIComponent('s9-vehicle:*' + nq + '*');
    const res = await fetch(url, { headers: sbStoreHeaders() });
    if(res.ok){
      (await res.json()).forEach(row=>{
        try{ const v = JSON.parse(row.value); if(v && v.plate_no) add(v.plate_no); }catch(e){}
      });
    }
  }catch(e){}
  /* 고객방문 설문 데이터 */
  try{
    const [sv, srec] = await Promise.all([
      fetchStore('s9-vehicles').catch(()=>[]),
      fetchStore('s9-records').catch(()=>[])
    ]);
    (sv||[]).forEach(v=>add(v.plate));
    (srec||[]).forEach(r=>add(r.info && r.info.plate));
  }catch(e){}
  return Object.values(seen);
}
function selectPlateCandidate(p){
  document.getElementById('search-plate').value = p;
  searchVehicle();
}
function fillForm(v){
  const set=(id,val)=>document.getElementById(id).value = val ?? '';
  set('v-plate',v.plate_no); set('v-brand',v.brand); set('v-model',v.model);
  set('v-year',v.model_year); set('v-km',v.mileage_km);
  set('v-name',v.owner_name); set('v-phone',v.owner_phone); set('v-email',v.owner_email);
  document.getElementById('v-fuel').value = v.fuel_type;
  document.getElementById('v-drive').value = v.drivetrain;
  document.getElementById('v-cond').value = v.drive_condition;
}
async function saveVehicle(){
  const g=id=>document.getElementById(id).value.trim();
  const msg=document.getElementById('save-msg');
  const rec = {
    plate_no:g('v-plate').replace(/\\s/g,''), brand:g('v-brand'), model:g('v-model'),
    model_year:g('v-year')?+g('v-year'):null,
    fuel_type:g('v-fuel'), drivetrain:g('v-drive'), drive_condition:g('v-cond'),
    mileage_km:+g('v-km'||0),
    owner_name:g('v-name'), owner_phone:g('v-phone'), owner_email:g('v-email'),
    updated_at:new Date().toISOString()
  };
  if(!rec.plate_no || !rec.brand || !rec.model || !rec.owner_name || !rec.mileage_km){
    msg.className='msg err'; msg.textContent='차량번호, 브랜드, 차종, 성함, 주행거리는 필수입니다.'; return;
  }
  const { error } = await sb.from('vehicles').upsert(rec);
  if(error){
    /* vehicles 테이블이 없는 프로젝트에서는 s9_store에 차량별 키로 저장 (조회 폴백과 짝) */
    if(/does not exist|Could not find the table|PGRST205/i.test(error.message||'')){
      try{ await storeSet('s9-vehicle:' + normPlate(rec.plate_no), rec); }
      catch(e){ msg.className='msg err'; msg.textContent='저장 실패: '+(e&&e.message?e.message:e); return; }
    }else{
      msg.className='msg err'; msg.textContent='저장 실패: '+error.message; return;
    }
  }
  vehicle = rec;
  msg.className='msg ok'; msg.textContent='저장되었습니다.';
  document.getElementById('tab2').disabled = false;
  document.getElementById('hd-plate').textContent = rec.plate_no;
  document.getElementById('hd-info').textContent =
    \`\${rec.brand} \${rec.model} · \${rec.model_year??'-'}년식 · \${rec.fuel_type} · \${rec.drivetrain} · \${rec.drive_condition}\`;
  document.getElementById('i-km').value = rec.mileage_km;
  /* 내차관리하기 정비이력 불러오기 → 점검리스트 교환주기 동기화 */
  msg.textContent='저장 완료 · 정비이력 확인 중…';
  await loadCareData(rec.plate_no);
  if(careData && careData.km && careData.km > rec.mileage_km){
    document.getElementById('i-km').value = careData.km;   // 고객이 앱에 기록한 더 최신 주행거리
  }
  msg.textContent='저장되었습니다.';
  /* 이 차량의 작성 중이던 점검(이 기기·다른 기기)이 있으면 그대로 이어서 연다 */
  const found = await findDraftForPlate(rec.plate_no);
  if(found){
    msg.className='msg ok';
    msg.textContent = \`작성 중이던 점검 내용을 불러왔습니다 (\${draftWhen(found.d.ts)} 저장 · \${found.where}).\`;
    found.d.vehicle = { ...found.d.vehicle, ...rec };   // 방금 수정한 차량정보를 우선 적용
    await applyDraftState(found.d);
    return;
  }
  renderChecklist();
  go(2);
  saveDraft();   // 점검 시작 즉시 임시저장 개시
}

/* ========== 5. 점검리스트 ========== */
function renderChecklist(){
  if(!vehicle) return;
  const km = +document.getElementById('i-km').value || vehicle.mileage_km;
  const rows = buildChecklist(km, vehicle.drive_condition, vehicle.fuel_type, vehicle.drivetrain);
  lastRows = rows;
  document.getElementById('ck-title').textContent =
    \`\${km.toLocaleString()}km 시점 점검리스트 (\${vehicle.drive_condition})\`;
  const tb=document.getElementById('ck-body'); tb.innerHTML='';
  rows.forEach(r=>{
    const div=document.createElement('div');
    div.className='ck-item' + (r.isDue?' due':(r.kind==='done'?' done':''));
    const pillTxt = r.status;
    const histLine = r.hist
      ? \`<div class="ck-hist">🔧 마지막 교환 \${r.hist.lastKm.toLocaleString()}km\${r.hist.date?\` · \${r.hist.date}\`:''}</div>\`
      : '';
    div.innerHTML = \`
      <div class="ck-head">
        <div class="ck-name">
          <b>\${r.name}</b>
          <span class="ck-cycle">주기 \${r.iv.toLocaleString()}km · \${r.period}</span>
        </div>
        <span class="pill \${r.kind}">\${pillTxt}</span>
      </div>
      \${histLine}
      <div class="ck-ctrl">
        <select data-item="\${r.name}" class="ck-action">\${
          ACTIONS.map(a=>\`<option\${(r.kind==='done'&&a==='점검-양호')?' selected':''}>\${a}</option>\`).join('')
        }</select>
        <input data-note="\${r.name}" placeholder="메모" value="\${r.hist?\`이력: \${r.hist.lastKm.toLocaleString()}km 교환\${r.hist.date?' ('+r.hist.date+')':''}\`:''}">
      </div>\`;
    tb.appendChild(div);
  });
  const ci = COND_IDX[vehicle.drive_condition] ?? 1;
  const oilIv = SCHEDULE[0].iv[ci];
  const oilCare = careInfoFor('eo');
  const nextOil = oilCare ? oilCare.lastKm + oilIv : (Math.floor(km/oilIv)+1)*oilIv;
  let noteTxt = \`엔진오일은 \${oilIv.toLocaleString()}km 독립주기로 관리합니다. 다음 교환 목표: \${nextOil.toLocaleString()}km (또는 12개월 중 먼저 도래 시).\`;
  if(careData){
    const nHist = Object.keys(CARE_MAP).filter(n=>careInfoFor(CARE_MAP[n])).length;
    const nLog = (careData.logs||[]).length;
    noteTxt = \`🔗 내차관리하기 정비이력과 동기화됨 — 이력 확인된 소모품 \${nHist}건 · 정비기록 \${nLog}건. \` + noteTxt;
  }
  document.getElementById('oil-note').textContent = noteTxt;
  renderLeaks();
}

/* ── 세그먼트 점검 렌더링 (기본 점검 + 누유 점검 공용) ── */
let segsRendered = false;
let pendingSegTag = '';
function renderSegGroups(containerId, groups, states, tagPrefix){
  const box = document.getElementById(containerId);
  box.innerHTML = '';
  groups.forEach((g, gi)=>{
    const tag = \`\${tagPrefix}·\${g.sys}\`;
    const grp = document.createElement('div');
    grp.className = 'leak-group' + (gi%2===1 ? ' alt' : '');
    const rows = g.single ? ['__single__'] : g.rows;
    grp.innerHTML =
      \`<div class="leak-head">
         <span>\${g.sys}</span>
         <span class="gp-btns">
           <button type="button" class="gp" data-mode="cam" data-tag="\${tag}" title="카메라 촬영">📷 촬영</button>
           <button type="button" class="gp" data-mode="gal" data-tag="\${tag}" title="앨범에서 선택">🖼 앨범</button>
         </span>
       </div>
       <div class="gphotos" data-tagbox="\${tag}" style="display:none"></div>\` +
      rows.map(part=>{
        const isSingle = part === '__single__';
        const label = isSingle ? g.sys : \`\${g.sys} · \${part}\`;
        return \`
        <div class="leak-row">
          <span class="lp">\${isSingle ? '누유 상태 판정' : part}</span>
          <div class="seg" data-sys="\${g.sys}" data-part="\${isSingle ? '' : part}" data-label="\${label}">
            \${states.map(s=>\`<button type="button" data-v="\${s.v}">\${s.label}</button>\`).join('')}
          </div>
        </div>\`;
      }).join('');
    box.appendChild(grp);
  });
}
function renderLeaks(){
  if(segsRendered) return;   // 주행거리 재입력 시 선택값 유지
  segsRendered = true;
  renderSegGroups('gen-body', GENERAL_CHECK, [
    {v:'양호',label:'양호'}, {v:'점검요망',label:'점검요망'}
  ], '기본점검');
  renderSegGroups('leak-body', LEAK_CHECK, [
    {v:'정상',label:'정상'}, {v:'미세누유',label:'미세'}, {v:'누유',label:'누유'}
  ], '누유');
  renderSegPhotos();
  // 세그먼트 토글 + 그룹 사진버튼 (이벤트 위임)
  ['gen-body','leak-body'].forEach(id=>{
    document.getElementById(id).addEventListener('click', e=>{
      const gp = e.target.closest('button.gp');
      if(gp){
        pendingSegTag = gp.dataset.tag;
        document.getElementById(gp.dataset.mode==='cam' ? 'photo-seg-cam' : 'photo-seg-gal').click();
        return;
      }
      const btn = e.target.closest('.seg button');
      if(!btn) return;
      const seg = btn.parentElement;
      const wasOn = btn.classList.contains('on');
      seg.querySelectorAll('button').forEach(b=>b.classList.remove('on'));
      if(!wasOn) btn.classList.add('on');
    });
  });
}
function setAllNormal(containerId, normalVal){
  document.querySelectorAll('#'+containerId+' .seg').forEach(seg=>{
    if(!seg.querySelector('button.on')){
      const b = seg.querySelector(\`button[data-v="\${normalVal}"]\`);
      if(b) b.classList.add('on');
    }
  });
}
/* 그룹별 사진 썸네일 렌더링 */
function renderSegPhotos(){
  document.querySelectorAll('.gphotos').forEach(box=>{
    const tag = box.dataset.tagbox;
    const list = photos.map((p,i)=>({p,i})).filter(x=>x.p.tag===tag);
    box.innerHTML = list.map(x=>
      \`<span class="gth"><img src="\${x.p.thumb||x.p.dataUrl}" alt="\${tag} 사진">
        <input placeholder="코멘트 (고객에게 표시)" value="\${(x.p.caption||'').replace(/"/g,'&quot;')}" oninput="photos[\${x.i}].caption=this.value;saveDraftSoon()">
        <button type="button" onclick="photos.splice(\${x.i},1);renderPhotos();saveDraft()">✕</button></span>\`).join('');
    box.style.display = list.length ? 'flex' : 'none';
  });
}

/* ========== 6. 사진 첨부 (리사이즈 후 dataURL 보관 → 임시저장 가능) ========== */
function resizePhoto(file){
  return new Promise((resolve, reject)=>{
    const r = new FileReader();
    r.onerror = reject;
    r.onload = ()=>{
      const img = new Image();
      img.onerror = ()=>resolve({ full:String(r.result), thumb:String(r.result) });
      img.onload = ()=>{
        try{
          const mk = (max, q)=>{
            const sc = Math.min(1, max / Math.max(img.width, img.height));
            const cv = document.createElement('canvas');
            cv.width = Math.round(img.width * sc);
            cv.height = Math.round(img.height * sc);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            return cv.toDataURL('image/jpeg', q);
          };
          /* 원본은 보고서·업로드용(1280px), 썸네일은 화면 표시용(320px)
             → 화면에 큰 이미지를 여러 장 올리며 생기던 메모리 튕김 방지 */
          resolve({ full: mk(1280, .8), thumb: mk(320, .7) });
        }catch(e){ resolve({ full:String(r.result), thumb:String(r.result) }); }
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}
async function addPhotos(files, tag){
  for(const f of files){
    if(!f.type || !f.type.startsWith('image/')) continue;
    const p = await resizePhoto(f);
    photos.push({ dataUrl: p.full, thumb: p.thumb, caption: '', tag: tag || '' });
  }
  renderPhotos();
  saveDraft();
}
function renderPhotos(){
  const g=document.getElementById('photo-grid'); g.innerHTML='';
  photos.forEach((p,i)=>{
    if(p.tag) return;   // 계통별 사진은 해당 계통 아래에 표시
    const d=document.createElement('div'); d.className='photo';
    d.innerHTML=\`<img src="\${p.thumb||p.dataUrl}" alt="문제 부위 사진 \${i+1}">
      <input placeholder="코멘트 (고객에게 표시)" value="\${(p.caption||'').replace(/"/g,'&quot;')}" oninput="photos[\${i}].caption=this.value;saveDraftSoon()">
      <button class="del" onclick="photos.splice(\${i},1);renderPhotos();saveDraft()">삭제</button>\`;
    g.appendChild(d);
  });
  if(typeof renderSegPhotos === 'function') renderSegPhotos();
}

/* ========== 7. 점검 저장 → 사진 업로드 → PDF 생성/업로드 ========== */
async function saveInspection(){
  const msg=document.getElementById('insp-msg');
  const mech=document.getElementById('i-mech').value.trim();
  const mechPhone=fmtPhone(document.getElementById('i-mech-phone').value.trim());
  const km=+document.getElementById('i-km').value;
  if(!mech){ msg.className='msg err'; msg.textContent='담당 정비사 이름을 입력하세요.'; return; }
  const pd=mechPhone.replace(/[^0-9]/g,'');
  if(pd.length<9 || pd.length>11){ msg.className='msg err'; msg.textContent='담당 정비사 연락처를 입력하세요 (예: 010-1234-5678). 보고서의 문의 번호로 표시됩니다.'; return; }
  document.getElementById('i-mech-phone').value = mechPhone;
  rememberMech();
  /* 다른 기기에서 이어하기로 넘어와 사진이 빠진 채 저장되는 것을 방지 */
  if(!photos.length && _photosLeftBehind){
    if(!confirm(\`이 점검에는 원래 사진 \${_photosLeftBehind}장이 있었지만 이 기기에는 첨부되어 있지 않습니다.\\n사진 없이 보고서를 만들까요?\\n\\n[취소]를 누르면 사진을 다시 첨부한 뒤 저장할 수 있습니다.\`)) return;
  }

  let insp = null;
  try{
    msg.className='msg'; msg.textContent='저장 중… (1/4 점검 기록)';
    if(retryInsp){
      /* 직전 저장이 중간에 실패한 건 → 같은 기록을 재사용 (중복 생성 방지) */
      insp = retryInsp;
      await sb.from('inspections').update({
        mileage_km:km, mechanic_name:mech,
        summary:document.getElementById('i-summary').value.trim()
      }).eq('id', insp.id);
      await sb.from('inspection_items').delete().eq('inspection_id', insp.id);
      await sb.from('inspection_photos').delete().eq('inspection_id', insp.id);
    }else{
      const { data, error: e1 } = await sb.from('inspections').insert({
        plate_no:vehicle.plate_no, mileage_km:km, mechanic_name:mech,
        summary:document.getElementById('i-summary').value.trim()
      }).select().single();
      if(e1) throw e1;
      insp = data;
    }

    msg.textContent='저장 중… (2/4 점검 항목)';
    const items=[...document.querySelectorAll('.ck-action')].map(sel=>({
      inspection_id:insp.id, item_name:sel.dataset.item, action:sel.value,
      note:document.querySelector(\`[data-note="\${sel.dataset.item}"]\`).value.trim()
    })).filter(it=>it.action!=='해당없음' || it.note);
    // 기본 점검 + 누유 점검 결과 (선택된 항목만)
    const collectSeg = (containerId, prefix) =>
      [...document.querySelectorAll('#'+containerId+' .seg')].map(seg=>{
        const on = seg.querySelector('button.on');
        return on ? {
          inspection_id:insp.id,
          item_name:\`\${prefix} \${seg.dataset.label || seg.dataset.sys}\`,
          action:on.dataset.v, note:''
        } : null;
      }).filter(Boolean);
    items.push(...collectSeg('gen-body','[점검]'));
    items.push(...collectSeg('leak-body','[누유]'));
    if(items.length){
      const { error:e2 } = await sb.from('inspection_items').insert(items);
      if(e2) throw e2;
    }

    msg.textContent='저장 중… (3/4 사진 업로드)';
    const photoRecs=[];
    for(let i=0;i<photos.length;i++){
      const p=photos[i];
      const blob = await (await fetch(p.dataUrl)).blob();
      const path=\`\${insp.id}/\${Date.now()}_\${i}.jpg\`;
      const { error:eu } = await sb.storage.from('inspection-photos')
        .upload(path, blob, { contentType:'image/jpeg' });
      if(eu) throw eu;
      const { data:pub } = sb.storage.from('inspection-photos').getPublicUrl(path);
      photoRecs.push({ inspection_id:insp.id, photo_url:pub.publicUrl, caption:(p.caption||'').trim() || prettyTag(p.tag) || null, _tag:p.tag, _cap:(p.caption||'').trim() });
    }
    if(photoRecs.length){
      const { error:e3 } = await sb.from('inspection_photos').insert(photoRecs.map(r=>({ inspection_id:r.inspection_id, photo_url:r.photo_url, caption:r.caption })));
      if(e3) throw e3;
    }

    msg.textContent = '저장 중… (4/4 보고서 만들기)';

    /* 보고서 데이터(JSON) 한 장을 저장 → 고객은 s9c.co.kr/report?t=점검ID 로 봅니다
       upsert(덮어쓰기)는 쓰지 않습니다: Storage 의 덮어쓰기 검사는 select 정책을 요구하는데,
       보고서 버킷은 목록 조회를 막기 위해 select 정책 없이(insert 만) 운영합니다.
       점검 ID 는 매번 새로 발급되므로 같은 이름이 이미 있는 경우(재시도)만 그대로 둡니다. */
    const report = makeReportJson(insp, km, mech, mechPhone, photoRecs);
    const { error:e4 } = await sb.storage.from('inspection-reports')
      .upload(\`\${insp.id}.json\`, new Blob([JSON.stringify(report)], { type:'application/json' }),
              { contentType:'application/json' });
    if(e4 && !(String(e4.statusCode||'')==='409' || /already exists|Duplicate/i.test(e4.message||''))) throw e4;
    const shareUrl = REPORT_PAGE + '?t=' + insp.id;

    await sb.from('inspections').update({ pdf_url: shareUrl }).eq('id', insp.id);
    await sb.from('vehicles').update({ mileage_km:km, updated_at:new Date().toISOString() })
      .eq('plate_no', vehicle.plate_no);

    lastInspection = { ...insp, report_url: shareUrl };
    setupSendStep(shareUrl);
    clearDraft();   // 서버 저장 완료 → 임시저장 삭제
    /* 내차관리하기 동기화: 정비소 발행 이력을 s9_store에 게시 */
    try{ await publishShopLog(insp, items, km, mech, shareUrl); }catch(e){ console.warn('shoplog', e); }
    msg.className='msg ok'; msg.textContent='완료되었습니다.';
    retryInsp = null;
    document.getElementById('tab3').disabled=false;
    go(3);
  }catch(err){
    if(insp) retryInsp = insp;   /* 다음 저장 시도에서 이 기록을 재사용 */
    msg.className='msg err'; msg.textContent='오류: '+(err.message||err)+' — 다시 [점검 저장]을 눌러주세요.';
  }
}

/* ── 보고서 데이터(JSON) 생성 ──
   화면의 판정·메모·사진을 그대로 담습니다. 고객 성명·연락처는 넣지 않습니다(차량번호만 표시).
   구조: { v, id, type, date, plate, vehicle{brand,model,year,fuel,drive,cond}, km, mech, mechPhone,
           summary, items[{g,sys,name,action,note,next}], photos[{url,tag,caption}], visitId } */
function prettyTag(tag){
  return String(tag||'').replace(/^기본점검·/,'기본 점검 · ').replace(/^누유·/,'누유 · ');
}
function localToday(){
  const d = new Date();
  return \`\${d.getFullYear()}-\${String(d.getMonth()+1).padStart(2,'0')}-\${String(d.getDate()).padStart(2,'0')}\`;
}
function makeReportJson(insp, km, mech, mechPhone, photoRecs){
  const items = [];
  const rowsByName = {};
  (lastRows||[]).forEach(r=>{ rowsByName[r.name] = r; });
  /* 소모품 */
  document.querySelectorAll('.ck-action').forEach(sel=>{
    const name = sel.dataset.item, action = sel.value;
    if(action === '해당없음') return;
    const noteEl = document.querySelector(\`[data-note="\${name}"]\`);
    const note = noteEl ? noteEl.value.trim() : '';
    const it = { g:'소모품', name, action, note };
    /* 다음 교환 목표: 교환했거나 양호한 항목에만 표시 (주의·권장·불량은 '지금 조치'가 답) */
    const r = rowsByName[name];
    if(r && (action === '교환 완료' || action === '점검-양호')){
      const next = action === '교환 완료' ? km + r.iv : (r.nextDue || 0);
      if(next > km) it.next = next;
    }
    items.push(it);
  });
  /* 기본 점검 · 누유 */
  document.querySelectorAll('#gen-body .seg').forEach(seg=>{
    const on = seg.querySelector('button.on'); if(!on) return;
    items.push({ g:'기본 점검', sys:seg.dataset.sys, name:seg.dataset.part || seg.dataset.sys, action:on.dataset.v });
  });
  document.querySelectorAll('#leak-body .seg').forEach(seg=>{
    const on = seg.querySelector('button.on'); if(!on) return;
    items.push({ g:'누유', name:seg.dataset.sys, action:on.dataset.v });
  });
  const rep = {
    v:2, id:insp.id, type:'inspection', date:localToday(),
    plate:vehicle.plate_no,
    vehicle:{ brand:vehicle.brand, model:vehicle.model, year:vehicle.model_year || null,
              fuel:vehicle.fuel_type, drive:vehicle.drivetrain, cond:vehicle.drive_condition },
    km, mech, mechPhone,
    summary:document.getElementById('i-summary').value.trim(),
    items,
    photos:(photoRecs||[]).map(r=>({ url:r.photo_url, tag:prettyTag(r._tag), caption:r._cap || '' }))
  };
  if(visitId) rep.visitId = visitId;
  return rep;
}

/* ── 내차관리하기 동기화: 정비소 발행 이력 게시 ──
   s9_store 의 's9-shoplog:차량번호' 키에 내차관리 앱이 읽을 수 있는
   형식({date, km, items:[{n,c}], last:{eo:km,...}, reportUrl})으로 저장합니다.
   '교환 완료' 처리된 소모품은 last 에 담겨 고객 앱의 마지막 교환 km 를 갱신합니다. */
async function publishShopLog(insp, items, km, mech, reportUrl){
  const logItems = [];
  const last = {};
  items.forEach(it=>{
    if(it.item_name.startsWith('[누유]') || it.item_name.startsWith('[점검]')){
      // 이상 소견(점검요망·미세누유·누유)만 고객 이력에 노출
      if(it.action!=='양호' && it.action!=='정상')
        logItems.push({ n: it.item_name.replace(/^\\[[^\\]]+\\]\\s*/,'') + ' — ' + it.action, c: null });
      return;
    }
    if(it.action === '해당없음') return;
    const id = CARE_MAP[it.item_name] || null;
    logItems.push({ n: \`\${it.item_name} (\${it.action})\`, c: id });
    if(id && it.action === '교환 완료') last[id] = km;
  });
  const key = 's9-shoplog:' + normPlate(vehicle.plate_no);
  let arr = [];
  try{
    const ex = await fetchStore(key);
    if(Array.isArray(ex)) arr = ex;
  }catch(e){}
  arr = arr.filter(x => x.inspectionId !== insp.id);   // 재저장 시 중복 방지
  arr.unshift({
    inspectionId: insp.id,
    date: new Date().toISOString().slice(0,10),
    km, mech,
    items: logItems,
    last,
    reportUrl,
    src: 'shop'
  });
  await storeSet(key, arr.slice(0, 50));
}

/* ========== 8. 링크 전송 ========== */
function setupSendStep(url){
  document.getElementById('pdf-link').value = url;
  document.getElementById('btn-open').href = url;

  const subject = encodeURIComponent(\`[S9 MOTORS 점검 보고서] \${vehicle.plate_no} 차량 점검 결과\`);
  const body = encodeURIComponent(
    \`\${vehicle.owner_name ? vehicle.owner_name + ' 고객님, ' : ''}안녕하세요. S9 MOTORS입니다.\\n\` +
    \`\${vehicle.brand} \${vehicle.model} (\${vehicle.plate_no}) 차량 점검이 완료되었습니다.\\n\\n\` +
    \`점검 보고서: \${url}\\n(사진을 누르면 크게 볼 수 있습니다)\\n\\n감사합니다.\`);
  document.getElementById('btn-mail').href = \`mailto:\${vehicle.owner_email||''}?subject=\${subject}&body=\${body}\`;
  document.getElementById('btn-sms').href  = \`sms:\${(vehicle.owner_phone||'').replace(/-/g,'')}?&body=\${body}\`;

  const m = document.getElementById('send-msg');
  if(m){ m.className = 'msg ok'; m.textContent = '보고서가 저장되었습니다. 링크를 보내면 고객이 바로 열어볼 수 있습니다.'; }
}
async function copyLink(){
  const el = document.getElementById('pdf-link');
  const m = document.getElementById('send-msg');
  try{
    await navigator.clipboard.writeText(el.value);
    m.className = 'msg ok'; m.textContent = '링크를 복사했습니다.';
  }catch(e){
    el.focus(); el.select();
    m.className = 'msg'; m.textContent = '링크가 선택되었습니다 — 길게 눌러 복사하세요.';
  }
}

document.getElementById('search-plate').addEventListener('keydown',e=>{
  if(e.key==='Enter') searchVehicle();
});

/* ========== 9. 자동 임시저장 (화면 꺼짐·이탈 대비 + 차량번호별 이어하기) ========== */
/* 차량번호별로 따로 보관한다. 같은 기기에서 여러 차량을 번갈아 작업해도
   각 차량의 진행 내용이 서로 덮어써지지 않는다. */
const DRAFT_PREFIX   = 's9-inspect-draft:';          // + normPlate
const DRAFT_LAST_KEY = 's9-inspect-draft-last';      // 가장 최근에 만진 차량번호
const DRAFT_KEY      = 's9-inspect-draft';           // (구버전 단일 키 — 마이그레이션용)

function draftKeyOf(plate){ return DRAFT_PREFIX + normPlate(plate); }

/* 구버전(단일 키) 초안을 차량번호별 키로 이전 */
(function migrateOldDraft(){
  try{
    const raw = localStorage.getItem(DRAFT_KEY);
    if(!raw) return;
    const d = JSON.parse(raw);
    if(d && d.vehicle && d.vehicle.plate_no){
      localStorage.setItem(draftKeyOf(d.vehicle.plate_no), raw);
      localStorage.setItem(DRAFT_LAST_KEY, normPlate(d.vehicle.plate_no));
    }
    localStorage.removeItem(DRAFT_KEY);
  }catch(e){}
})();

/* 로컬에 저장된 특정 차량의 초안 읽기 */
function readLocalDraft(plate){
  try{
    const d = JSON.parse(localStorage.getItem(draftKeyOf(plate)) || 'null');
    return (d && d.vehicle) ? d : null;
  }catch(e){ return null; }
}
/* 가장 최근 초안 (페이지 첫 진입 배너용) */
function readLastLocalDraft(){
  try{
    const p = localStorage.getItem(DRAFT_LAST_KEY);
    return p ? readLocalDraft(p) : null;
  }catch(e){ return null; }
}

function collectDraft(){
  if(!vehicle) return null;
  const actions = {};
  document.querySelectorAll('.ck-action').forEach(sel=>{
    const noteEl = document.querySelector(\`[data-note="\${sel.dataset.item}"]\`);
    actions[sel.dataset.item] = { action: sel.value, note: noteEl ? noteEl.value : '' };
  });
  const segs = [];
  ['gen-body','leak-body'].forEach(cid=>{
    document.querySelectorAll('#'+cid+' .seg').forEach(seg=>{
      const on = seg.querySelector('button.on');
      if(on) segs.push({ c:cid, sys:seg.dataset.sys, part:seg.dataset.part, v:on.dataset.v });
    });
  });
  return {
    ts: Date.now(),
    vehicle,
    km: document.getElementById('i-km').value,
    mech: document.getElementById('i-mech').value,
    mechPhone: document.getElementById('i-mech-phone').value,
    summary: document.getElementById('i-summary').value,
    actions, segs, photos
  };
}
function draftTiers(d){
  return [
    d,   // 1순위: 원본 사진 포함 전체
    {...d, photosLite:true,   // 2순위: 용량 초과 시 축소본 사진으로라도 보존
      photos:(d.photos||[]).map(p=>({dataUrl:p.thumb||p.dataUrl, thumb:p.thumb||p.dataUrl, caption:p.caption, tag:p.tag}))},
    {...d, photos:[], photosDropped:(d.photos||[]).length}   // 3순위: 최후 수단
  ];
}
function writeDraftLocal(d){
  if(!d || !d.vehicle || !d.vehicle.plate_no) return false;
  const key = draftKeyOf(d.vehicle.plate_no);
  for(const t of draftTiers(d)){
    try{
      localStorage.setItem(key, JSON.stringify(t));
      localStorage.setItem(DRAFT_LAST_KEY, normPlate(d.vehicle.plate_no));
      return true;
    }catch(e){ /* 용량 초과 → 다음 단계(축소본)로 재시도 */ }
  }
  return false;
}
function saveDraft(){
  const d = collectDraft();
  if(!d) return;
  const ok = writeDraftLocal(d);
  setSaveStat(ok ? 'saved' : 'fail', d.ts);
  syncDraftSoon();   // 서버(Supabase) 동기화 → 다른 PC에서도 이어하기 가능
}
let _draftTimer = null;
function saveDraftSoon(){
  clearTimeout(_draftTimer);
  setSaveStat('saving');
  _draftTimer = setTimeout(saveDraft, 800);
}

/* ── 저장 상태 표시 ── */
let _lastSavedTs = 0;
function fmtTime(ts){
  const d = new Date(ts);
  return \`\${String(d.getHours()).padStart(2,'0')}:\${String(d.getMinutes()).padStart(2,'0')}\`;
}
function setSaveStat(state, ts){
  if(state === 'saved' && ts) _lastSavedTs = ts;
  const tail = _lastSavedTs ? \` (마지막 저장 \${fmtTime(_lastSavedTs)})\` : '';
  const map = {
    saving: ['saving', '<b>저장 중…</b>'],
    saved : ['',       \`<b>임시저장 완료</b> · \${_lastSavedTs?fmtTime(_lastSavedTs):''}\`],
    fail  : ['fail',   \`<b>저장 공간 부족</b> — 사진을 줄이거나 지금 점검을 마무리해 주세요.\${tail}\`],
    idle  : ['',       '작성 내용은 자동으로 임시저장됩니다.' + tail]
  };
  const [cls, html] = map[state] || map.idle;
  const el = document.getElementById('save-stat');
  if(el){ el.className = 'stat ' + cls; el.innerHTML = html; }
}

/* ── 수동 저장 버튼 ── */
async function manualSaveDraft(){
  const btn = document.getElementById('btn-draft-save');
  if(!vehicle){
    setSaveStat('idle');
    alert('먼저 1단계에서 차량을 저장한 뒤 점검을 시작하세요.');
    return;
  }
  if(btn) btn.disabled = true;
  setSaveStat('saving');
  const d = collectDraft();
  const ok = writeDraftLocal(d);
  setSaveStat(ok ? 'saved' : 'fail', d && d.ts);

  const s2 = document.getElementById('save-stat2');
  try{
    clearTimeout(_syncTimer);
    await syncDraftNow(true);                   // 서버에도 즉시 반영
    if(s2) s2.innerHTML = \`<b style="color:var(--green)">저장되었습니다.</b> 차량번호 <b style="color:var(--green)">\${vehicle.plate_no}</b> 로 조회하면 이어서 작성할 수 있습니다.\`;
  }catch(e){
    if(s2) s2.innerHTML = \`<b style="color:var(--gold)">이 기기에는 저장되었습니다.</b> 서버 연결이 없어 다른 기기에서는 이어하기가 안 됩니다.\`;
  }
  if(btn) btn.disabled = false;
}

/* ── 서버 동기화 (s9_store: 's9-draft:차량번호') ── */
async function storeSet(key, obj){
  const h = sbStoreHeaders(); h.Prefer = 'resolution=merge-duplicates';
  await fetch(SUPABASE_URL + '/rest/v1/s9_store', {
    method:'POST', headers:h,
    body: JSON.stringify([{ key, value: JSON.stringify(obj), updated_at: new Date().toISOString() }])
  });
}
let _syncTimer = null, _lastSync = 0;
function syncDraftSoon(){
  // 사진 포함 전송이라 네트워크 부담을 줄이기 위해 최소 5초 간격
  clearTimeout(_syncTimer);
  const wait = Math.max(0, 5000 - (Date.now() - _lastSync));
  _syncTimer = setTimeout(syncDraftNow, wait);
}
async function syncDraftNow(loud){
  const d = collectDraft();
  if(!d || !vehicle) return;
  _lastSync = Date.now();
  /* 서버에는 축소본 사진으로 저장 — 원본(1280px) 포함 전송은 용량 초과로 동기화가
     통째로 실패해 다른 기기에서 사진이 사라지는 문제가 있었습니다.
     축소본(320px)이면 용량이 1/15 수준이라 안정적으로 전송되고,
     다른 기기에서 이어하기 해도 사진이 축소본으로 복원됩니다. (원본은 이 기기 로컬에 유지) */
  const lite = { ...d, photosLite:true,
    photos:(d.photos||[]).map(p=>({ dataUrl:p.thumb||p.dataUrl, thumb:p.thumb||p.dataUrl,
                                    caption:p.caption, tag:p.tag })) };
  try{ await storeSet('s9-draft:' + normPlate(vehicle.plate_no), lite); }
  catch(e){
    /* 오프라인이면 로컬 임시저장으로 유지 — 수동 저장일 때만 호출부에 알림 */
    if(loud) throw e;
  }
}
/* 화면 꺼짐 순간엔 사진 제외 경량본을 keepalive로 전송 (브라우저가 요청을 끊지 않도록) */
function syncDraftBeacon(){
  const d = collectDraft();
  if(!d || !vehicle) return;
  try{
    const lite = { ...d, photos: [], photosOnServer: (d.photos||[]).length };
    const h = sbStoreHeaders(); h.Prefer = 'resolution=merge-duplicates';
    fetch(SUPABASE_URL + '/rest/v1/s9_store', {
      method:'POST', headers:h, keepalive:true,
      body: JSON.stringify([{ key:'s9-draft:'+normPlate(vehicle.plate_no),
        value: JSON.stringify(lite), updated_at:new Date().toISOString() }])
    });
  }catch(e){}
}

function clearDraft(plateForServer){
  let plate = plateForServer;
  if(!plate){
    const d = readLastLocalDraft();
    plate = (d && d.vehicle && d.vehicle.plate_no) || (vehicle && vehicle.plate_no);
  }
  if(plate){
    try{
      localStorage.removeItem(draftKeyOf(plate));
      if(localStorage.getItem(DRAFT_LAST_KEY) === normPlate(plate)) localStorage.removeItem(DRAFT_LAST_KEY);
    }catch(e){}
    storeSet('s9-draft:' + normPlate(plate), {}).catch(()=>{});   // 서버 초안도 비움
  }
  _lastSavedTs = 0;
  setSaveStat('idle');
  const b = document.getElementById('draft-banner');
  if(b) b.innerHTML = '';
}

/* 입력 변화 시 자동 저장 (점검 화면 내) */
document.getElementById('s2').addEventListener('input', saveDraftSoon);
document.getElementById('s2').addEventListener('change', saveDraftSoon);
document.getElementById('s2').addEventListener('click', e=>{
  if(e.target.closest('.seg button') || e.target.closest('.leak-tools button')) saveDraftSoon();
});
/* 화면 꺼짐·앱 전환·페이지 이탈 시: 로컬 즉시 저장 + 서버 경량 동기화 */
document.addEventListener('visibilitychange', ()=>{
  if(document.visibilityState==='hidden'){ saveDraftLocalOnly(); syncDraftBeacon(); }
});
window.addEventListener('pagehide', ()=>{ saveDraftLocalOnly(); syncDraftBeacon(); });
window.addEventListener('beforeunload', saveDraftLocalOnly);
function saveDraftLocalOnly(){
  const d = collectDraft();
  if(!d) return;
  writeDraftLocal(d);
}
/* 튕김(강제종료)은 이탈 이벤트가 발생하지 않을 수 있어 15초마다 자동 저장 */
setInterval(()=>{ if(vehicle) saveDraftLocalOnly(); }, 15000);

/* ── 초안 요약(몇 항목 작성했는지) ── */
function draftSummary(d){
  const parts = [];
  const n = Object.values(d.actions || {}).filter(v => v && v.action && v.action !== '해당없음').length;
  if(n) parts.push(\`점검항목 \${n}건\`);
  if((d.segs || []).length) parts.push(\`기본·누유 \${d.segs.length}건\`);
  if((d.photos || []).length) parts.push(\`사진 \${d.photos.length}장\`);
  if(d.mech) parts.push(\`담당 \${d.mech}\`);
  return parts.length ? parts.join(' · ') : '작성 시작 단계';
}
function draftWhen(ts){
  const w = new Date(ts);
  return \`\${w.getMonth()+1}/\${w.getDate()} \${String(w.getHours()).padStart(2,'0')}:\${String(w.getMinutes()).padStart(2,'0')}\`;
}

/* 임시저장 복원 배너 — 특정 초안 객체를 받아 1단계 상단에 표시 */
let _pendingDraft = null;
function renderDraftBanner(d, where){
  _pendingDraft = d;
  const b = document.getElementById('draft-banner');
  if(!b || !d || !d.vehicle) return;
  b.innerHTML = \`
    <div class="notice" style="margin:0 0 18px; border-color:var(--gold-lt); background:#FFFCF4;">
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="flex:1; min-width:200px;">💾 <b>\${d.vehicle.plate_no}</b> 차량의 <b>작성 중이던 점검</b>이 있습니다.<br>
          <span style="color:var(--gray); font-size:12px;">\${draftWhen(d.ts)} 저장\${where?\` · \${where}\`:''} · \${draftSummary(d)}</span></span>
        <button class="btn btn-primary" style="padding:8px 16px; font-size:13px;" onclick="resumePendingDraft()">이어서 하기</button>
        <button class="btn btn-ghost" style="padding:8px 14px; font-size:13px;"
          onclick="if(confirm('작성 중이던 점검 내용을 삭제할까요? 되돌릴 수 없습니다.')) clearDraft('\${d.vehicle.plate_no}')">삭제</button>
      </div>
    </div>\`;
}
async function resumePendingDraft(){
  if(_pendingDraft) await applyDraftState(_pendingDraft);
}
/* 페이지 첫 진입 시: 가장 최근 초안을 안내 */
function showDraftBanner(){
  const d = readLastLocalDraft();
  if(d) renderDraftBanner(d, '이 기기');
}
async function resumeDraft(){
  const d = readLastLocalDraft();
  if(d) await applyDraftState(d);
}

/* ── 차량번호로 조회했을 때 그 차량의 초안 찾기 (로컬 + 서버 중 최신) ── */
async function findDraftForPlate(plate){
  const local = readLocalDraft(plate);
  let server = null;
  try{
    const sd = await fetchStore('s9-draft:' + normPlate(plate));
    if(sd && sd.vehicle && sd.ts) server = sd;
  }catch(e){ /* 오프라인 → 로컬만 사용 */ }
  if(local && server) return server.ts > local.ts ? { d:server, where:'다른 기기' } : { d:local, where:'이 기기' };
  if(local)  return { d:local,  where:'이 기기' };
  if(server) return { d:server, where:'다른 기기' };
  return null;
}
/* 조회 직후 호출 — 초안이 있으면 배너로 안내 */
async function offerDraftForPlate(plate){
  const found = await findDraftForPlate(plate);
  if(!found) return false;
  renderDraftBanner(found.d, found.where);
  return true;
}
/* 초안 상태를 화면에 적용 (로컬·서버 공용) */
async function applyDraftState(d){
  vehicle = d.vehicle;
  fillForm({ plate_no:vehicle.plate_no, brand:vehicle.brand, model:vehicle.model,
    model_year:vehicle.model_year, mileage_km:vehicle.mileage_km,
    owner_name:vehicle.owner_name, owner_phone:vehicle.owner_phone, owner_email:vehicle.owner_email,
    fuel_type:vehicle.fuel_type, drivetrain:vehicle.drivetrain, drive_condition:vehicle.drive_condition });
  document.getElementById('tab2').disabled = false;
  document.getElementById('hd-plate').textContent = vehicle.plate_no;
  document.getElementById('hd-info').textContent =
    \`\${vehicle.brand} \${vehicle.model} · \${vehicle.model_year??'-'}년식 · \${vehicle.fuel_type} · \${vehicle.drivetrain} · \${vehicle.drive_condition}\`;
  document.getElementById('i-km').value = d.km || vehicle.mileage_km;
  document.getElementById('i-mech').value = d.mech || rememberedMech().name || '';
  document.getElementById('i-mech-phone').value = d.mechPhone || rememberedMech().phone || '';
  document.getElementById('i-summary').value = d.summary || '';
  await loadCareData(vehicle.plate_no);
  renderChecklist();
  // 저장된 조치/메모 복원 (renderChecklist가 기본값으로 덮어쓴 뒤 적용)
  Object.entries(d.actions || {}).forEach(([item, v])=>{
    const sel = document.querySelector(\`.ck-action[data-item="\${item}"]\`);
    const note = document.querySelector(\`[data-note="\${item}"]\`);
    if(sel) sel.value = v.action;
    if(note && v.note) note.value = v.note;
  });
  // 세그먼트(기본 점검·누유) 복원
  (d.segs || []).forEach(s=>{
    document.querySelectorAll('#'+s.c+' .seg').forEach(seg=>{
      if(seg.dataset.sys===s.sys && seg.dataset.part===s.part){
        seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.v===s.v));
      }
    });
  });
  photos = d.photos || [];
  renderPhotos();
  _photosLeftBehind = 0;
  if(d.photosLite && photos.length){
    document.getElementById('insp-msg').className='msg';
    document.getElementById('insp-msg').textContent =
      \`사진 \${photos.length}장이 축소본으로 복원되었습니다 (용량 관계로 화질이 낮을 수 있습니다).\`;
  }
  if(d.photosDropped){
    document.getElementById('insp-msg').className='msg err';
    document.getElementById('insp-msg').textContent =
      \`저장 공간 부족으로 사진 \${d.photosDropped}장은 보존하지 못했습니다. 다시 첨부해 주세요.\`;
  }
  if(d.photosOnServer && !photos.length){
    _photosLeftBehind = d.photosOnServer;
    document.getElementById('insp-msg').className='msg';
    document.getElementById('insp-msg').textContent =
      \`참고: 사진 \${d.photosOnServer}장은 원래 기기에 임시저장되어 있어 여기서는 다시 첨부해야 합니다.\`;
  }
  document.getElementById('draft-banner').innerHTML = '';
  _pendingDraft = null;
  _lastSavedTs = d.ts || Date.now();
  setSaveStat('saved', _lastSavedTs);
  writeDraftLocal(collectDraft());   // 서버에서 온 초안이면 이 기기에도 즉시 보관
  go(2);
}
showDraftBanner();

/* ========== 10. 수기 점검표 인쇄 · 사진(OCR) 자동입력 ==========
   현장에서 종이로 점검하고, 사진 한 장으로 결과를 자동 입력하는 흐름입니다.
   ① [🖨 수기 점검표 인쇄] — 현재 차량·주행거리 기준 점검리스트를 체크박스 양식으로 인쇄
   ② 현장에서 수기 작성 (✓ 체크 + 메모)
   ③ [📷 사진으로 자동입력] — 작성한 점검표를 촬영/업로드하면
      Edge Function(ocr-checklist, Claude 비전)이 판독해 화면에 자동 반영됩니다. */

function printFieldSheet(){
  if(!vehicle){ alert('먼저 1단계에서 차량을 저장한 뒤 인쇄하세요.'); return; }
  const km = +document.getElementById('i-km').value || vehicle.mileage_km || 0;
  const rows = (lastRows && lastRows.length)
    ? lastRows
    : buildChecklist(km, vehicle.drive_condition, vehicle.fuel_type, vehicle.drivetrain);
  const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const box = t => \`<span class="opt"><span class="bx"></span>\${esc(t)}</span>\`;

  const itemRows = rows.map(r => \`
    <tr>
      <td class="nm">\${esc(r.name)}<small>주기 \${r.iv.toLocaleString()}km · \${esc(r.period)}</small></td>
      <td class="ck">\${['교환 완료','교환 권장','점검-양호','점검-주의','불량-수리필요'].map(box).join('')}</td>
      <td class="memo"></td>
    </tr>\`).join('');

  const genRows = GENERAL_CHECK.map(g => g.rows.map((part,i) => \`
    <tr>
      \${i===0 ? \`<td class="sys" rowspan="\${g.rows.length}">\${esc(g.sys)}</td>\` : ''}
      <td class="nm2">\${esc(part)}</td>
      <td class="ck">\${['양호','점검요망'].map(box).join('')}</td>
      <td class="memo"></td>
    </tr>\`).join('')).join('');

  const leakRows = LEAK_CHECK.map(g => \`
    <tr>
      <td class="nm2">\${esc(g.sys)}</td>
      <td class="ck">\${['정상','미세','누유'].map(box).join('')}</td>
      <td class="memo"></td>
    </tr>\`).join('');

  const html = \`<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><title>수기 점검표 — \${esc(vehicle.plate_no)}</title>
<style>
  @page{ size:A4; margin:10mm 11mm; }
  *{ box-sizing:border-box; margin:0; padding:0; }
  body{ font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif; color:#000;
        font-size:10.5px; line-height:1.45; -webkit-print-color-adjust:exact; }
  .top{ display:flex; align-items:center; justify-content:space-between; gap:10px;
        border-bottom:2.5px solid #000; padding-bottom:7px; }
  .top .ttl b{ font-size:15px; display:block; letter-spacing:.5px; }
  .top .ttl span{ font-size:9.5px; color:#333; }
  .pl{ border:2.5px solid #000; border-radius:6px; padding:4px 14px; flex:none;
       font-family:Consolas,monospace; font-size:19px; font-weight:700; letter-spacing:3px; }
  table.info{ width:100%; border-collapse:collapse; margin-top:7px; }
  table.info th, table.info td{ border:1.2px solid #000; padding:4px 7px; text-align:left; }
  table.info th{ font-weight:700; width:12%; font-size:10px; white-space:nowrap; }
  table.info td{ width:21%; }
  td.write{ height:26px; }
  h2{ font-size:12px; margin:10px 0 4px; padding-left:7px; border-left:4px solid #000; }
  table.list{ width:100%; border-collapse:collapse; }
  table.list th{ border:1.2px solid #000; padding:3px 6px; font-size:9.5px; font-weight:700; }
  table.list td{ border:1.2px solid #000; padding:3px 6px; vertical-align:middle; }
  table.list thead{ display:table-header-group; }
  table.list tr{ break-inside:avoid; page-break-inside:avoid; }
  td.nm{ font-weight:700; font-size:10px; }
  td.nm small{ display:block; font-weight:400; font-size:8px; color:#444; }
  td.sys{ font-weight:700; font-size:10px; text-align:center; }
  td.nm2{ font-size:10px; }
  td.memo{ height:22px; }
  .opt{ display:inline-flex; align-items:center; margin:1.5px 7px 1.5px 0; font-size:9.5px; white-space:nowrap; }
  .bx{ width:11px; height:11px; border:1.6px solid #000; display:inline-block; margin-right:3px; flex:none; }
  .sum{ border:1.2px solid #000; margin-top:2px; padding:6px 8px 2px; }
  .sum .ln{ border-bottom:1px solid #777; height:20px; }
  .sum .ln:last-child{ border-bottom:none; }
  .foot{ margin-top:7px; font-size:8.5px; color:#333; }
  section{ break-inside:avoid; }
</style></head><body>
  <div class="top">
    <div class="ttl"><b>S9 MOTORS · 차량 점검표 (수기 작성용)</b>
      <span>작성 후 점검 시스템의 [📷 사진으로 자동입력]으로 촬영해 올리면 자동 입력됩니다.</span></div>
    <div class="pl">\${esc(vehicle.plate_no)}</div>
  </div>
  <table class="info">
    <tr><th>차종</th><td>\${esc(vehicle.brand)} \${esc(vehicle.model)}\${vehicle.model_year?\` (\${esc(vehicle.model_year)}년식)\`:''}</td>
        <th>연료/구동</th><td>\${esc(vehicle.fuel_type)} / \${esc(vehicle.drivetrain)} · \${esc(vehicle.drive_condition)}</td>
        <th>점검일</th><td class="write">\${esc(localToday())}</td></tr>
    <tr><th>주행거리(km)</th><td class="write"></td>
        <th>정비사 이름</th><td class="write"></td>
        <th>연락처</th><td class="write"></td></tr>
  </table>
  <section>
  <h2>소모품 점검 — 해당 칸에 ✓ 체크</h2>
  <table class="list">
    <thead><tr><th style="width:24%">항목</th><th>조치</th><th style="width:27%">메모</th></tr></thead>
    <tbody>\${itemRows}</tbody>
  </table>
  </section>
  <section>
  <h2>기본 점검</h2>
  <table class="list">
    <thead><tr><th style="width:11%">계통</th><th style="width:20%">점검항목</th><th>판정</th><th style="width:27%">비고</th></tr></thead>
    <tbody>\${genRows}</tbody>
  </table>
  </section>
  <section>
  <h2>누유 점검</h2>
  <table class="list">
    <thead><tr><th style="width:31%">계통</th><th>판정</th><th style="width:27%">비고</th></tr></thead>
    <tbody>\${leakRows}</tbody>
  </table>
  </section>
  <section>
  <h2>종합 소견</h2>
  <div class="sum"><div class="ln"></div><div class="ln"></div><div class="ln"></div></div>
  </section>
  <div class="foot">※ 체크는 ✓ 로 또박또박, 주행거리는 숫자만 크게 적어 주세요. 촬영할 때는 그림자 없이 정면에서 점검표 전체가 한 장에 나오게 찍어 주세요.</div>
</body></html>\`;

  /* 팝업 + document.write 인쇄는 일부 브라우저가 인쇄 미리보기를 다시 그릴 때
     <style>을 떨어뜨려 양식(테두리·체크박스)이 사라지는 문제가 있습니다.
     → Blob 문서를 숨은 iframe에 "완전히 로드"시킨 뒤(onload) 인쇄해 스타일을 보장합니다. */
  const blob = new Blob([html], { type:'text/html;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed; right:0; bottom:0; width:1px; height:1px; border:0; visibility:hidden;';
  f.src = url;
  f.onload = ()=>{
    let printed = false;
    try{ f.contentWindow.focus(); f.contentWindow.print(); printed = true; }catch(e){}
    if(!printed){
      /* iframe 인쇄가 막힌 환경(일부 모바일 브라우저) → 새 탭으로 열어 직접 인쇄 */
      const w = window.open(url, '_blank');
      if(!w) alert('팝업이 차단되었습니다. 이 사이트의 팝업을 허용한 뒤 다시 눌러 주세요.');
    }
    const cleanup = ()=>setTimeout(()=>{ try{ URL.revokeObjectURL(url); f.remove(); }catch(e){} }, 1500);
    try{ f.contentWindow.addEventListener('afterprint', cleanup, { once:true }); }catch(e){}
    setTimeout(cleanup, 120000);   // afterprint 이벤트가 오지 않는 브라우저 대비
  };
  document.body.appendChild(f);
}

/* ── OCR용 고해상 리사이즈 (손글씨 판독을 위해 긴 변 2000px) ── */
function resizeForOcr(file){
  return new Promise(resolve=>{
    const r = new FileReader();
    r.onerror = ()=>resolve(null);
    r.onload = ()=>{
      const img = new Image();
      img.onerror = ()=>resolve(String(r.result));
      img.onload = ()=>{
        try{
          const sc = Math.min(1, 2000 / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width  = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL('image/jpeg', .85));
        }catch(e){ resolve(String(r.result)); }
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}

/* ── 수기 점검표 사진 → OCR 자동입력 ── */
async function ocrFromPhoto(file){
  if(!file) return;
  if(!vehicle){ alert('먼저 1단계에서 차량을 저장한 뒤 사진을 올리세요.'); return; }
  const stat = document.getElementById('save-stat');
  const msg  = document.getElementById('insp-msg');
  const btns = document.querySelectorAll('.ocr-btn');
  btns.forEach(b => b.disabled = true);
  try{
    if(stat){ stat.className='stat saving'; stat.innerHTML='<b>📷 사진 인식 중…</b> 보통 10~20초 걸립니다.'; }
    if(msg){ msg.className='msg'; msg.textContent=''; }
    const dataUrl = await resizeForOcr(file);
    if(!dataUrl) throw new Error('사진을 읽지 못했습니다');
    const base64 = String(dataUrl).split(',')[1];
    const res = await fetch(SUPABASE_URL + '/functions/v1/ocr-checklist', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify({
        image: base64, media_type:'image/jpeg',
        /* 화면의 실제 항목명을 그대로 보내 OCR 결과가 1:1로 매칭되게 한다 */
        items: [...document.querySelectorAll('.ck-action')].map(s=>s.dataset.item),
        gen:   [...document.querySelectorAll('#gen-body .seg')].map(s=>s.dataset.label || s.dataset.sys),
        leak:  [...document.querySelectorAll('#leak-body .seg')].map(s=>s.dataset.label || s.dataset.sys),
        actions: ACTIONS.filter(a=>a!=='해당없음'),
        genStates: ['양호','점검요망'],
        leakStates: ['정상','미세','누유']
      })
    });
    const j = await res.json().catch(()=>({}));
    if(!res.ok || j.error) throw new Error(j.error || ('인식 서버 호출 실패 (' + res.status + ')'));
    applyOcrResult(j.result || {});
  }catch(e){
    if(stat){ stat.className='stat fail'; stat.innerHTML='<b>사진 인식 실패</b>'; }
    if(msg){ msg.className='msg err'; msg.textContent='사진 인식 실패: ' + (e.message || e) + ' — 다시 시도하거나 직접 입력해 주세요.'; }
  }
  btns.forEach(b => b.disabled = false);
}

/* ── 캡쳐(클립보드) 이미지 읽기 — OCR·문제부위 사진 공용 ── */
async function readClipboardImage(){
  /* 1) 표준 클립보드 API — 버튼을 누른 직후라 브라우저가 권한 창을 띄워줍니다 */
  try{
    if(navigator.clipboard && navigator.clipboard.read){
      const items = await navigator.clipboard.read();
      for(const it of items){
        const t = (it.types || []).find(tt => tt.startsWith('image/'));
        if(t) return await it.getType(t);
      }
    }
  }catch(e){ /* 권한 거부·미지원 브라우저 → 아래 붙여넣기 패널로 폴백 */ }
  /* 2) 폴백: Ctrl+V 를 직접 받는 패널 */
  return await pasteOverlay();
}
function pasteOverlay(){
  return new Promise(resolve=>{
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(14,44,32,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    ov.innerHTML = \`
      <div style="background:#fff;border-radius:12px;max-width:360px;width:100%;padding:22px;text-align:center;">
        <div style="font-size:30px;line-height:1;">📋</div>
        <b style="display:block;margin:8px 0 4px;font-size:15px;">캡쳐한 이미지를 붙여넣으세요</b>
        <div style="font-size:12.5px;color:#7A857F;line-height:1.55;">화면 캡쳐나 이미지 복사를 해둔 상태에서<br><b>Ctrl + V</b> (Mac은 ⌘V)를 누르세요.</div>
        <div id="paste-zone" contenteditable="true" spellcheck="false"
          style="margin-top:12px;border:1.5px dashed var(--gold);border-radius:8px;padding:14px 10px;font-size:12px;color:#8A6516;outline:none;background:#FFFCF4;">
          모바일은 여기를 길게 눌러 [붙여넣기]</div>
        <button type="button" style="margin-top:14px;padding:9px 20px;border:1.5px solid var(--line);border-radius:8px;background:#fff;cursor:pointer;font:inherit;font-weight:700;">취소</button>
      </div>\`;
    const done = b => {
      document.removeEventListener('paste', onPaste, true);
      ov.remove();
      resolve(b);
    };
    const onPaste = ev => {
      const its = (ev.clipboardData && ev.clipboardData.items) || [];
      for(const it of its){
        if(it.type && it.type.startsWith('image/')){
          ev.preventDefault();
          done(it.getAsFile());
          return;
        }
      }
      ev.preventDefault();   // 이미지가 아닌 내용(글자 등)은 받지 않음
      const z = ov.querySelector('#paste-zone');
      if(z) z.textContent = '이미지가 아닙니다 — 캡쳐(이미지 복사) 후 다시 붙여넣어 주세요.';
    };
    document.addEventListener('paste', onPaste, true);
    ov.querySelector('button').onclick = ()=>done(null);
    ov.addEventListener('mousedown', e=>{ if(e.target===ov) done(null); });
    document.body.appendChild(ov);
    const z = ov.querySelector('#paste-zone');
    if(z) try{ z.focus(); }catch(e){}
  });
}
/* ── 캡쳐 붙여넣기 → 수기 점검표 OCR ── */
async function ocrFromClipboard(){
  if(!vehicle){ alert('먼저 1단계에서 차량을 저장한 뒤 올려주세요.'); return; }
  const blob = await readClipboardImage();
  if(!blob){
    const m = document.getElementById('insp-msg');
    if(m){ m.className='msg'; m.textContent='클립보드에서 이미지를 찾지 못했습니다. 캡쳐(이미지 복사) 후 다시 눌러 주세요.'; }
    return;
  }
  ocrFromPhoto(blob);
}
/* ── 캡쳐 붙여넣기 → 문제 부위 사진 첨부 (진단기 화면 캡쳐 등) ── */
async function pasteToPhotos(){
  const blob = await readClipboardImage();
  const m = document.getElementById('insp-msg');
  if(!blob){
    if(m){ m.className='msg'; m.textContent='클립보드에서 이미지를 찾지 못했습니다. 캡쳐(이미지 복사) 후 다시 눌러 주세요.'; }
    return;
  }
  await addPhotos([blob]);
  if(m){ m.className='msg ok'; m.textContent='📋 캡쳐 이미지를 사진으로 첨부했습니다 — 코멘트를 적어 주세요.'; }
}

const _normTxt = s => String(s||'').replace(/[\\s·\\-()]/g,'');
function applyOcrResult(r){
  const msg = document.getElementById('insp-msg');
  /* 차량번호 교차 확인 — 다른 차의 점검표를 올리는 실수 방지 */
  if(r.plate && normPlate(r.plate) && vehicle && normPlate(r.plate) !== normPlate(vehicle.plate_no)){
    if(!confirm(\`사진 속 차량번호(\${r.plate})가 현재 차량(\${vehicle.plate_no})과 다릅니다.\\n그래도 이 점검에 적용할까요?\`)){
      setSaveStat('idle');
      if(msg){ msg.className='msg'; msg.textContent='적용을 취소했습니다.'; }
      return;
    }
  }
  let n = 0;
  /* 주행거리 → 그 주행거리 기준으로 점검리스트를 다시 그린 뒤 항목을 채운다 */
  const km = parseInt(String(r.km ?? '').replace(/[^0-9]/g,''), 10);
  if(km > 0){ document.getElementById('i-km').value = km; renderChecklist(); }
  /* 소모품 조치 + 메모 */
  const actMap = {}; ACTIONS.forEach(a => actMap[_normTxt(a)] = a);
  const sels = [...document.querySelectorAll('.ck-action')];
  (r.items || []).forEach(it=>{
    if(!it || !it.name) return;
    const sel = sels.find(s => _normTxt(s.dataset.item) === _normTxt(it.name));
    if(!sel) return;
    const a = actMap[_normTxt(it.action)];
    if(a){ sel.value = a; n++; }
    if(it.note){
      const ne = document.querySelector(\`[data-note="\${sel.dataset.item}"]\`);
      if(ne) ne.value = it.note;
    }
  });
  /* 기본 점검 · 누유 (세그먼트 버튼) */
  const segApply = (cid, list, vmap)=>{
    const segs = [...document.querySelectorAll('#' + cid + ' .seg')];
    (list || []).forEach(x=>{
      if(!x || !x.name) return;
      const seg = segs.find(s => _normTxt(s.dataset.label || s.dataset.sys) === _normTxt(x.name))
               || segs.find(s => s.dataset.part && _normTxt(s.dataset.part) === _normTxt(x.name));
      if(!seg) return;
      const v = vmap[_normTxt(x.v)];
      if(!v) return;
      const b = seg.querySelector(\`button[data-v="\${v}"]\`);
      if(b){ seg.querySelectorAll('button').forEach(bb=>bb.classList.remove('on')); b.classList.add('on'); n++; }
    });
  };
  segApply('gen-body',  r.gen,  { '양호':'양호', '점검요망':'점검요망', '주의':'점검요망', '불량':'점검요망' });
  segApply('leak-body', r.leak, { '정상':'정상', '없음':'정상', '미세':'미세누유', '미세누유':'미세누유', '누유':'누유' });
  /* 정비사·연락처·종합 소견 — 비어 있는 칸만 채운다 */
  const fillOcr = (id, val)=>{
    const el = document.getElementById(id);
    if(el && val && !String(el.value).trim()){ el.value = val; return true; }
    return false;
  };
  if(fillOcr('i-mech', (r.mech || '').trim())) n++;
  if(r.tel && fillOcr('i-mech-phone', fmtPhone(r.tel))) n++;
  if(fillOcr('i-summary', (r.summary || '').trim())) n++;
  saveDraft();
  if(msg){
    msg.className = n ? 'msg ok' : 'msg err';
    msg.textContent = n
      ? \`📷 사진에서 \${n}개 항목을 자동 입력했습니다 — 내용을 확인·수정한 뒤 [점검 저장 → 보고서 만들기]를 누르세요.\`
      : '사진에서 입력할 항목을 찾지 못했습니다. 체크 표시와 글씨가 선명하게 나오도록 정면에서 다시 촬영해 보세요.';
  }
}

/* ══════════ 고객방문 설문 → 점검 시스템 인계 ══════════
   고객방문 페이지의 상담카드에서 [주행거리별 점검리스트 보기]를 눌러 넘어온 경우,
   설문의 차량·고객정보(s9-kmcheck-handoff)를 읽어 차량번호 조회와 폼 입력을
   자동으로 처리합니다. 정비사는 내용 확인 후 [차량 저장]만 누르면 바로 점검을 시작할 수 있습니다. */
const HANDOFF_KEY = 's9-kmcheck-handoff';
const HANDOFF_TTL = 10*60*1000;   // 인계 후 10분 이내만 유효 (오래된 인계로 잘못 채워지는 것 방지)
const handoffFresh = h => !!(h && h.plate && h.ts && (Date.now()-h.ts) < HANDOFF_TTL);
async function readHandoff(){
  /* 같은 브라우저면 로컬에서 즉시, 임베드 도메인이 달라 로컬이 비어 있으면 서버에서 읽는다 */
  let h=null;
  try{ h = JSON.parse(localStorage.getItem(HANDOFF_KEY) || 'null'); }catch(e){}
  if(handoffFresh(h)) return h;
  try{
    const s = await fetchStore(HANDOFF_KEY);
    if(handoffFresh(s)) return s;
  }catch(e){ /* 오프라인 → 인계 없음으로 처리 */ }
  return null;
}
function clearHandoff(){
  try{ localStorage.removeItem(HANDOFF_KEY); }catch(e){}
  storeSet(HANDOFF_KEY, {}).catch(()=>{});   // 서버 인계값도 비움 (한 번만 적용)
}
/* 정비사 수첩(service_book)에서 새 창으로 열 때 붙는 파라미터:
   ?plate=&model=&km=&date=&name=&phone=&visit=   → 설문 인계보다 우선 적용 */
function readUrlHandoff(){
  const q = new URLSearchParams(location.search);
  const plate = (q.get('plate') || '').replace(/\\s+/g,'');
  if(!plate) return null;
  const h = { plate, brand:q.get('brand')||'', model:q.get('model')||'', name:q.get('name')||'', phone:q.get('phone')||'',
              km:q.get('km')||'', visit:q.get('visit')||'', from:(q.get('from')==='visit' ? '고객방문 설문' : 'service_book'), ts:Date.now() };
  try{ history.replaceState(null, '', location.pathname); }catch(e){}   // 새로고침 시 재적용 방지
  return h;
}
async function applyVisitHandoff(){
  const u = readUrlHandoff();
  const h = u || await readHandoff();
  if(!h) return;
  if(u) visitId = u.visit || '';
  else clearHandoff();
  const plate = (h.plate||'').replace(/\\s+/g,'');
  const sp2 = document.getElementById('search-plate');
  if(!sp2 || !plate) return;
  sp2.value = plate;
  await searchVehicle();   // 등록차량 → 설문(s9-records) → 내차관리 순으로 폼 자동 입력
  /* 조회로 채워지지 않은 칸은 설문 인계값으로 보완 (이미 값이 있으면 건드리지 않음) */
  const fillIfEmpty=(id,val)=>{
    const el=document.getElementById(id);
    if(el && !String(el.value||'').trim() && val) el.value = val;
  };
  fillIfEmpty('v-plate', plate);   // 조회가 어떤 경로로 끝나도 차량번호는 반드시 채운다
  if(h.brand || h.model || h.vehicle){
    const vm = splitVehicle(h.brand, h.model || h.vehicle);   // 고객방문 v10+: brand/model 분리, 구버전: model="벤츠 cls 350"
    fillIfEmpty('v-brand', vm.brand);
    fillIfEmpty('v-model', vm.model);
  }
  fillIfEmpty('v-name',  h.name);
  fillIfEmpty('v-phone', h.phone);
  if(h.km) fillIfEmpty('v-km', String(h.km).replace(/[^0-9]/g,''));
  const msg = document.getElementById('search-msg');
  if(msg){
    msg.className='msg ok';
    msg.textContent = (h.from === 'service_book' ? '📋 정비사 수첩에서 넘어온 차량입니다' : '📋 고객방문 설문에서 넘어온 차량입니다')
      + (h.surveyType ? \` (\${h.surveyType})\` : '')
      + ' — 정보 확인 후 [저장하고 점검 시작]을 누르면 바로 점검을 시작할 수 있습니다.';
  }
}
applyVisitHandoff();

/* ── (호환용) 예전 호출부를 위한 래퍼 — 로컬·서버 중 최신 초안을 적용 ── */
async function checkServerDraft(plate){
  const found = await findDraftForPlate(plate);
  if(!found) return false;
  await applyDraftState(found.d);
  return true;
}

/* ── 빌드 표시 — 화면 맨 아래에 작은 글씨로 빌드 번호를 보여 준다 ── */
window.__S9_KMCHECK_BUILD = '2612b';
try{
  const _bm = document.createElement('div');
  _bm.style.cssText = 'max-width:1180px;margin:0 auto;text-align:right;font-size:10.5px;color:#B8C2BC;padding:6px 4px 14px;';
  _bm.textContent = '점검 시스템 빌드 2612b · 외부 JS 정상 로드됨';
  document.body.appendChild(_bm);
  console.log('[S9] km_check build 2612b loaded');
}catch(e){}
</script>
</body>
</html>`;

  /* 원본을 자리 div 안에 그대로 넣고, <script> 는 원본 순서대로 하나씩 실행합니다.
     (innerHTML 로 넣은 <script> 는 실행되지 않으므로 같은 내용의 새 <script> 로 바꿔 끼움.
      바깥 파일(src)은 다 불러온 뒤 다음으로 넘어가고, 실패해도 원본처럼 다음 스크립트를 실행) */
  var tpl = document.createElement("template");
  tpl.innerHTML = HTML;
  var olds = Array.prototype.slice.call(tpl.content.querySelectorAll("script"));
  while (root.firstChild) root.removeChild(root.firstChild);
  root.appendChild(tpl.content);
  (function next(i) {
    if (i >= olds.length) { after(); return; }
    var o = olds[i], s = document.createElement("script");
    for (var a = 0; a < o.attributes.length; a++) s.setAttribute(o.attributes[a].name, o.attributes[a].value);
    if (o.getAttribute("src")) {
      s.async = false;
      s.onload = s.onerror = function () { next(i + 1); };
      o.parentNode.replaceChild(s, o);
    } else {
      s.text = o.textContent;
      o.parentNode.replaceChild(s, o);
      next(i + 1);
    }
  })(0);

  /* 설정이 6초 안에 보이지 않으면 알려 줍니다 (화면은 이미 떠 있고, 그 설정을 쓰는 기능만 동작하지 않음) */
  function after() {
    if (!NEED.length) return;
    var tries = 0;
    (function check() {
      var m = missing();
      if (!m.length) return;
      if (++tries < 24) { setTimeout(check, 250); return; }
      var names = m.map(function (k) { return k[1] + "(" + k[0] + ")"; }).join(", ");
      if (window.console) console.warn("[S9C] " + NAME + ": 아임웹 코드 위젯에 설정이 없습니다 — " + names);
      if (HINT) { var el = root.querySelector(HINT[0]); if (el) el.textContent = HINT[1]; }
      if (BANNER) {
        var w = document.createElement("div");
        w.setAttribute("style", "max-width:860px;margin:12px auto;padding:12px 16px;border:1px solid #fca5a5;border-radius:8px;background:#fef2f2;color:#991b1b;font-size:14px;line-height:1.5");
        w.textContent = "이 페이지의 설정이 없어 일부 기능이 꺼져 있습니다 (" + names + "). 아임웹 코드 위젯의 data-cfg 를 확인해 주세요.";
        root.insertBefore(w, root.firstChild);
      }
    })();
  }
})();
