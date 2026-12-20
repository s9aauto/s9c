/* S9C 내 차 관리하기 v11 — 화면·스타일·동작 (아임웹 /maintenance)
   tools/build_page.py 가 src/maintenance.html 에서 만든 파일입니다. 이 파일은 직접 고치지 않습니다.
   고칠 때: src/maintenance.html 수정 → python3 tools/build_page.py page maintenance "S9C 내 차 관리하기 v11" --page /maintenance
   로더 maintenance.js 가 이 파일을 10분마다 바뀌는 주소(?t=)로 불러옵니다.
   반영: push 하고 5분쯤 뒤 https://purge.jsdelivr.net/gh/s9aauto/s9c@main/pages/maintenance.app.js 를 한 번 열기
   비밀번호·키는 이 저장소에 없습니다. */
(function () {
  var NAME = "maintenance";
  var NEED = [];     // [설정 이름, 설명] — 아임웹 코드 위젯에서 읽는 값
  var HINT = null;     // 설정이 없을 때 [선택자, 문구] 로 알림
  var BANNER = false;   // 설정이 없을 때 화면 위에 안내 띠를 띄울지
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

  /* ───────────── 원본 HTML (src/maintenance.html 그대로) ───────────── */
  var HTML = `<!-- ═══════════════════════════════════════════════════════════
  S9 MOTORS 내 차 관리하기 · 임베드 버전 v11 (자랑하기 + 정비이력 전체 + PDF 리포트)
  변경: 엔진 에어필터 제거 · 기어오일 추가 · 디젤 클리닝 4종 추가
  아임웹 [코드/HTML 위젯]에 이 파일 내용 전체를 그대로 붙여넣으세요.
  모든 스타일과 스크립트가 #s9care 내부로 격리되어
  사이트 상단 메뉴·헤더에 영향을 주지 않습니다.
═══════════════════════════════════════════════════════════ -->
<div id="s9care">
<style>
#s9care{
  --s9-ink:#101828; --s9-sub:#667085; --s9-bg:#F2F4F7; --s9-line:#E4E7EC;
  --s9-signal:#006039; --s9-gold:#A37E2C; --s9-gold-soft:#F6EFE0; --s9-gold-line:#E2D3AC;
  --s9-amber:#F79009; --s9-red:#E23A2E; --s9-green:#12B76A;
  --s9-panel:#0A231A; --s9-panel-line:#1E4033; --s9-r:16px;
  font-family:'GmarketSans','Noto Sans KR',system-ui,sans-serif;
  font-weight:300; color:var(--s9-ink); line-height:1.4;
  width:100%; max-width:430px; margin:0 auto;
}
#s9care *,#s9care *::before,#s9care *::after{box-sizing:border-box}
#s9care .s9-frame{
  background:var(--s9-bg); border:1px solid var(--s9-line);
  border-radius:20px; overflow:clip; display:flex; flex-direction:column;
}
#s9care .s9-head{background:var(--s9-panel); color:#fff; padding:18px 20px 16px; margin:0}
#s9care .s9-head .en{font-weight:700;font-size:12px;letter-spacing:.14em;color:#D8B45E;margin:0 0 2px}
#s9care .s9-head .t{font-size:15px;font-weight:700;margin:0}
#s9care .s9-head .s{font-size:11px;color:#9DB3A7;font-weight:300;margin:0}
#s9care .s9-main{padding:16px 16px 24px; margin:0}
#s9care h2.s9-sec{font-size:18px;font-weight:700;letter-spacing:-.3px;margin:6px 2px 4px;padding:0;color:var(--s9-ink)}
#s9care p.s9-desc{font-size:13px;color:var(--s9-sub);margin:0 2px 14px;padding:0;line-height:1.55;word-break:keep-all}
#s9care .s9-card{background:#fff;border:1px solid var(--s9-line);border-radius:var(--s9-r);padding:16px;margin:0 0 12px}
#s9care .s9-fine{font-size:11px;color:var(--s9-sub);margin:10px 0 0;line-height:1.5;word-break:keep-all}
#s9care input[type=text],#s9care input[type=number]{
  width:100%;padding:12px;border:1.5px solid var(--s9-line);border-radius:12px;
  font-size:14px;font-family:inherit;background:#fff;color:var(--s9-ink);margin:0;line-height:1.3
}
#s9care select{
  width:100%;padding:12px;border:1.5px solid var(--s9-line);border-radius:12px;
  font-size:14px;font-weight:500;font-family:inherit;background:#fff;color:var(--s9-ink);margin:0;
  -webkit-appearance:none;appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23667085' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 12px center
}
#s9care button{font-family:inherit;line-height:1.3}
#s9care .s9-btn-ghost{width:100%;padding:14px;border-radius:12px;background:#fff;border:1.5px solid var(--s9-line);color:var(--s9-sub);font-size:14px;font-weight:700;cursor:pointer;margin-top:6px}
#s9care .s9-btnGold{width:100%;padding:14px;border-radius:12px;border:none;background:var(--s9-gold);color:#fff;font-size:15px;font-weight:700;cursor:pointer}
#s9care .s9-imgBtns{display:flex;gap:8px}
#s9care .s9-imgBtns .s9-btnGold{flex:1;padding:14px 8px;font-size:14px}
#s9care .s9-imgBtns #s9-btnAlbum.s9-half{background:#fff;color:var(--s9-gold);border:1.5px solid var(--s9-gold)}
#s9care .s9-fld{display:block;margin:0 0 10px}
#s9care .s9-fld b{font-size:12px;font-weight:700;color:var(--s9-signal);display:block;margin-bottom:5px;letter-spacing:.03em}
#s9care .s9-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#s9care .s9-plateRow{display:flex;gap:7px}
#s9care .s9-plateRow input{flex:1;font-size:16px;font-weight:500;text-align:center;letter-spacing:.05em}
#s9care .s9-plateRow button{width:86px;flex:none;padding:12px;border-radius:12px;border:none;background:var(--s9-signal);color:#fff;font-size:14px;font-weight:700;cursor:pointer}
#s9care .s9-chiprow{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#s9care .s9-chip{border:1.5px solid var(--s9-line);border-radius:99px;background:#fff;padding:7px 12px;font-size:12px;font-weight:500;color:var(--s9-ink);cursor:pointer}
#s9care .s9-pwCard{margin-top:12px;border:1.5px solid var(--s9-gold-line);background:linear-gradient(180deg,#FFFDF7,#fff);border-radius:12px;padding:13px}
#s9care .s9-pwCard .m{font-size:12.5px;font-weight:500;color:var(--s9-ink);margin:0 0 9px;line-height:1.55;word-break:keep-all}
#s9care .s9-pwCard input[type=password]{width:100%;padding:11px 12px;border:1.5px solid var(--s9-line);border-radius:10px;font-size:14px;font-family:inherit;margin:0 0 7px;letter-spacing:.15em}
#s9care .s9-pwCard button{width:100%;padding:12px;border-radius:10px;border:none;background:var(--s9-signal);color:#fff;font-size:14px;font-weight:700;cursor:pointer}
#s9care .s9-pwCard input[type=email],#s9care .s9-pwCard input[type=tel],#s9care .s9-pwCard input[type=text]{width:100%;padding:11px 12px;border:1.5px solid var(--s9-line);border-radius:10px;font-size:14px;font-family:inherit;margin:0 0 7px}
#s9care .s9-linkBtn{display:block;width:100%;background:none !important;border:none !important;color:var(--s9-gold) !important;font-size:12px;font-weight:500;text-decoration:underline;cursor:pointer;margin-top:9px;padding:4px !important;text-align:center}
#s9care .s9-logEdit{background:#FFFDF7;border:1.5px solid var(--s9-gold-line);border-radius:14px;padding:13px;margin:0 0 8px}
#s9care .s9-logEdit label{display:block;font-size:11px;font-weight:700;color:var(--s9-signal);margin:0 0 4px}
#s9care .s9-logEdit input{width:100%;padding:9px 10px;border:1.5px solid var(--s9-line);border-radius:9px;font-size:13px;font-family:inherit;margin:0 0 9px}
#s9care .s9-logEdit .bt{display:flex;gap:7px}
#s9care .s9-logEdit .bt button{flex:1;padding:10px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;border:none}
#s9care .s9-logEdit .bt .sv{background:var(--s9-signal);color:#fff}
#s9care .s9-logEdit .bt .cc{background:#fff;border:1.5px solid var(--s9-line);color:var(--s9-sub)}
#s9care .s9-log .e{border:none;background:none;color:#C0C7D0;font-size:14px;cursor:pointer;flex:none;padding:2px 4px}
#s9care .s9-log .tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}
#s9care .s9-tag{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:500;line-height:1.2;padding:5px 9px;border-radius:99px;border:1px solid var(--s9-line);background:#F8FAFB;color:var(--s9-sub);word-break:keep-all}
#s9care .s9-tag.c{border-color:#BFE3CF;background:#F0FAF4;color:#0B6B44}
#s9care .s9-tag.c::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--s9-green);flex:none}
#s9care .s9-log .meta{font-size:10.5px;color:#98A2B3;margin-top:6px}
#s9care .s9-veh{
  background:linear-gradient(135deg,#14382A,#0A231A);color:#fff;border-radius:18px;
  padding:18px;margin:0 0 12px;position:relative;overflow:hidden
}
#s9care .s9-veh::before{content:"S9C";position:absolute;right:-8px;bottom:-18px;font-size:64px;font-weight:700;color:#ffffff0a;letter-spacing:-4px}
#s9care .s9-veh .plate{font-size:12px;color:#9DB3A7;margin:0 0 2px}
#s9care .s9-veh h3{font-size:19px;font-weight:700;letter-spacing:-.3px;margin:0 0 12px;color:#fff}
#s9care .s9-veh .row{display:flex;gap:18px;flex-wrap:wrap}
#s9care .s9-veh .row div b{font-size:15px;font-weight:700;display:block;color:#fff}
#s9care .s9-veh .row div span{font-size:11px;color:#9DB3A7}
#s9care .s9-surveyTag{
  display:inline-flex;align-items:center;gap:6px;background:#ffffff14;border:1px solid #ffffff22;
  border-radius:99px;padding:5px 11px;font-size:11px;font-weight:500;color:#D8B45E;margin-top:12px
}
#s9care .s9-cluster{
  background:radial-gradient(120% 140% at 50% -20%, #14382A 0%, var(--s9-panel) 60%);
  border:1px solid var(--s9-panel-line); border-radius:20px; padding:18px 16px 16px;
  margin:0 0 12px; position:relative; overflow:hidden;
}
#s9care .s9-cluster::after{
  content:""; position:absolute; inset:auto 0 0 0; height:1px;
  background:linear-gradient(90deg,transparent,#A37E2C66,transparent)
}
#s9care .s9-cluster .lbl{font-size:10.5px;color:#5F8272;letter-spacing:.18em;font-weight:700;text-align:center;margin:0 0 13px}
#s9care .s9-condRow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#s9care .s9-cond{
  background:#0E2C20;border:1.5px solid var(--s9-panel-line);border-radius:14px;
  padding:12px 6px 11px;display:flex;flex-direction:column;align-items:center;gap:5px;
  cursor:pointer;transition:all .12s;color:#8FA89B
}
#s9care .s9-cond:active{transform:scale(.96)}
#s9care .s9-cond b{font-size:12.5px;font-weight:700;color:#C7D6CE}
#s9care .s9-cond span{font-size:9.5px;line-height:1.3;text-align:center;word-break:keep-all}
#s9care .s9-cond.sel{border-color:#D8B45E;background:#173C2C;box-shadow:0 0 14px #D8B45E22 inset}
#s9care .s9-cond.sel b{color:#D8B45E}
#s9care .s9-condNote{font-size:10.5px;color:#5F8272;text-align:center;margin-top:11px;line-height:1.5;word-break:keep-all}
#s9care .s9-condNote b{color:#D8B45E;font-weight:700}
#s9care .s9-kmRow{display:flex;gap:7px;align-items:center}
#s9care .s9-kmRow input{flex:1}
#s9care .s9-kmRow button{width:74px;flex:none;padding:12px;border-radius:12px;border:none;background:var(--s9-signal);color:#fff;font-size:13px;font-weight:700;cursor:pointer}
#s9care .s9-alert{border:1.5px solid #F1B9B4;background:linear-gradient(180deg,#FFF6F5,#fff);border-radius:var(--s9-r);padding:15px;margin:0 0 12px}
#s9care .s9-alert.warnOnly{border-color:#F4D9A6;background:linear-gradient(180deg,#FFFBF2,#fff)}
#s9care .s9-alert .ttl{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:700;margin:0 0 10px}
#s9care .s9-alert .ttl .n{background:var(--s9-red);color:#fff;font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px}
#s9care .s9-al{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1.5px solid #F1B9B4;background:#fff;border-radius:12px;margin:0 0 7px}
#s9care .s9-al.soon{border-color:#F4D9A6}
#s9care .s9-al .cb{width:20px;height:20px;border-radius:6px;flex:none;display:grid;place-items:center;color:#fff;font-size:12px;background:var(--s9-red)}
#s9care .s9-al.soon .cb{background:var(--s9-amber)}
#s9care .s9-al .bx{flex:1;min-width:0}
#s9care .s9-al .bx b{font-size:13.5px;display:block}
#s9care .s9-al .bx span{font-size:11px;color:var(--s9-sub);line-height:1.5;display:block}
#s9care .s9-ok{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#087443;background:#F0FDF5;border:1px solid #C9F0DA;border-radius:12px;padding:11px 13px;margin:0 0 12px;word-break:keep-all}
#s9care .s9-cRow{display:flex;align-items:center;gap:9px;padding:11px 0;border-bottom:1px dashed var(--s9-line)}
#s9care .s9-cRow:last-child{border-bottom:none}
#s9care .s9-cRow .st{width:10px;height:10px;border-radius:50%;flex:none;background:#D0D5DD;margin-top:2px}
#s9care .s9-cRow .st.ok{background:var(--s9-green)}
#s9care .s9-cRow .st.soon{background:var(--s9-amber)}
#s9care .s9-cRow .st.need{background:var(--s9-red)}
#s9care .s9-cRow .nm{flex:1;min-width:0}
#s9care .s9-cRow .nm b{font-size:13px;font-weight:500;display:block}
#s9care .s9-cRow .nm span{font-size:10.5px;color:var(--s9-sub);line-height:1.5;display:block}
#s9care .s9-cRow .nm .conv{font-size:10px;color:var(--s9-gold);font-weight:500}
#s9care .s9-cRow input{width:92px;padding:8px 9px;font-size:13px;border-radius:9px;text-align:right;flex:none}
#s9care .s9-cRow .u{font-size:10.5px;color:var(--s9-sub);flex:none}
#s9care .s9-log{background:#fff;border:1px solid var(--s9-line);border-radius:14px;padding:12px 14px;margin:0 0 8px;display:flex;gap:12px;align-items:flex-start}
#s9care .s9-log .d{font-size:11px;color:var(--s9-sub);flex:0 0 66px;line-height:1.4;padding-top:2px}
#s9care .s9-log .b{flex:1;min-width:0}
#s9care .s9-log .b h5{font-size:13.5px;font-weight:700;line-height:1.45;word-break:keep-all;margin:0}
#s9care .s9-log .b span{font-size:11.5px;color:var(--s9-sub)}
#s9care .s9-log .x{border:none;background:none;color:#C0C7D0;font-size:15px;cursor:pointer;flex:none;padding:2px 4px}
#s9care .s9-empty{font-size:12.5px;color:var(--s9-sub);text-align:center;padding:20px 0}
#s9care .s9-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--s9-panel);color:#fff;font-size:13px;font-weight:500;padding:11px 18px;border-radius:99px;z-index:99999;display:none;max-width:86%;text-align:center}
#s9care .s9-toast.on{display:block}
#s9care .s9-spin{width:26px;height:26px;border:3px solid var(--s9-gold-line);border-top-color:var(--s9-gold);border-radius:50%;margin:0 auto 10px;animation:s9spin 1s linear infinite}
@keyframes s9spin{to{transform:rotate(360deg)}}
#s9care .s9-bragBtn{display:block;width:100%;margin-top:13px;padding:12px;border-radius:12px;border:1px solid #D8B45E55;background:linear-gradient(135deg,#A37E2C,#8A6A22);color:#fff;font-size:13.5px;font-weight:700;cursor:pointer;letter-spacing:.02em}
#s9care .s9-scoreCard{background:radial-gradient(130% 130% at 50% -10%, #14382A 0%, #0A231A 62%);border:1px solid #1E4033;border-radius:20px;padding:22px 18px 18px;color:#fff;text-align:center;position:relative;overflow:hidden;margin:0 0 12px}
#s9care .s9-scoreCard::before{content:"S9C";position:absolute;right:-10px;bottom:-24px;font-size:84px;font-weight:700;color:#ffffff08;letter-spacing:-5px}
#s9care .s9-scoreCard .lb{font-size:10.5px;letter-spacing:.22em;color:#D8B45E;font-weight:700}
#s9care .s9-scoreCard .pl{font-size:13px;color:#C7D6CE;margin-top:6px}
#s9care .s9-stars{position:relative;display:inline-block;font-size:26px;letter-spacing:4px;color:#3A5648;margin-top:10px;line-height:1}
#s9care .s9-stars .f{position:absolute;left:0;top:0;overflow:hidden;white-space:nowrap;color:#E7C263}
#s9care .s9-scoreNum{font-size:56px;font-weight:700;color:#E7C263;line-height:1.05;margin-top:6px}
#s9care .s9-scoreNum small{font-size:16px;color:#8FA89B;font-weight:300}
#s9care .s9-tier{display:inline-block;border:1px solid #D8B45E88;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:700;color:#E7C263;margin-top:10px}
#s9care .s9-scoreMeta{font-size:11px;color:#8FA89B;margin-top:13px;line-height:1.6;border-top:1px solid #ffffff14;padding-top:11px;word-break:keep-all}
#s9care .s9-why .row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px dashed var(--s9-line)}
#s9care .s9-why .row:last-child{border-bottom:none}
#s9care .s9-why .nm{flex:1;min-width:0}
#s9care .s9-why .nm b{font-size:12.5px;font-weight:700;display:block}
#s9care .s9-why .nm span{font-size:10.5px;color:var(--s9-sub);line-height:1.45;display:block;word-break:keep-all}
#s9care .s9-why .bar{width:86px;height:7px;border-radius:99px;background:#EEE3C8;flex:none;overflow:hidden}
#s9care .s9-why .bar i{display:block;height:100%;background:linear-gradient(90deg,#C9A24B,#A37E2C);border-radius:99px}
#s9care .s9-why .pt{font-size:11.5px;font-weight:700;color:var(--s9-gold);flex:none;width:44px;text-align:right}
#s9care .s9-cvWrap{border:1px solid var(--s9-line);border-radius:14px;overflow:hidden;background:#fff}
#s9care .s9-cvWrap canvas{display:block;width:100%;height:auto}
#s9care .s9-pdfPrev{border:1px solid var(--s9-line);border-radius:14px;overflow:hidden;overflow-y:auto;max-height:540px;background:#E9EDF1;-webkit-overflow-scrolling:touch}
#s9care .s9-pdfPrev canvas{display:block;width:calc(100% - 20px);height:auto;margin:10px auto;box-shadow:0 2px 10px rgba(16,24,40,.12);background:#fff}
#s9care .s9-hide{display:none !important}
</style>

<div class="s9-frame">
<div class="s9-head">
  <p class="en">S9 MOTORS</p>
  <p class="t">내 차 관리하기</p>
  <p class="s">차량번호 하나로 · 내 운행조건에 맞춘 소모품 주기 환산</p>
</div>
<div class="s9-main">

<!-- ① 차량번호 조회 -->
<div id="s9-secLookup">
  <h2 class="s9-sec">차량번호로 시작하기</h2>
  <p class="s9-desc">차량번호가 내 차 관리의 기준입니다. 방문 시 작성하신 <b>고객성향 설문</b>과 정비 기록이 차량번호로 자동 연결됩니다.</p>
  <div class="s9-card">
    <div class="s9-plateRow">
      <input type="text" id="s9-plateIn" placeholder="예: 12가 3456" autocomplete="off">
      <button type="button" data-act="lookup">조회</button>
    </div>
    <div class="s9-chiprow" id="s9-recentChips"></div>
    <div id="s9-pwBox"></div>
    <p class="s9-fine">처음이시면 차량번호 입력 후 조회를 누르세요. 비밀번호를 정한 뒤 새 차량으로 등록됩니다.</p>
  </div>
</div>

<!-- ② 차량 관리 화면 -->
<div id="s9-secCar" class="s9-hide">
  <div class="s9-veh" id="s9-vehCard"></div>

  <div class="s9-card">
    <b style="font-size:13.5px;display:block;margin-bottom:10px">차종 선택</b>
    <label class="s9-fld"><b>차종(모델명)</b>
      <input type="text" id="s9-carModel" placeholder="예: 쏘렌토 MQ4" data-set="model"></label>
    <div class="s9-row2">
      <label class="s9-fld"><b>연료</b>
        <select id="s9-carFuel" data-set="fuel">
          <option value="gas">가솔린</option>
          <option value="dsl">디젤</option>
          <option value="hyb">하이브리드</option>
          <option value="ev">전기차</option>
        </select></label>
      <label class="s9-fld"><b>구동방식</b>
        <select id="s9-carDrive" data-set="drive">
          <option value="2wd">2WD (전륜/후륜)</option>
          <option value="awd">AWD / 4WD</option>
        </select></label>
    </div>
  </div>

  <div class="s9-card">
    <b style="font-size:13.5px;display:block;margin-bottom:4px">연락처</b>
    <p class="s9-fine" style="margin:0 0 10px">비밀번호를 잊었을 때 본인 확인(인증번호 발송)에 사용됩니다.</p>
    <label class="s9-fld"><b>이메일</b>
      <input type="email" id="s9-ctEmail" placeholder="예: name@naver.com"></label>
    <label class="s9-fld"><b>휴대폰번호</b>
      <input type="tel" id="s9-ctPhone" placeholder="예: 010-1234-5678 (문자인증 도입 예정)"></label>
    <button type="button" class="s9-btn-ghost" style="margin-top:0" data-act="saveContact">연락처 저장</button>
  </div>

  <div class="s9-cluster">
    <div class="lbl">DRIVING CONDITION · 소모품 주기 환산</div>
    <div class="s9-condRow">
      <button type="button" class="s9-cond" data-cond="long">
        <b>장거리형</b><span>고속·국도 위주<br>완화 주기</span></button>
      <button type="button" class="s9-cond" data-cond="mix">
        <b>혼합형</b><span>시내+장거리<br>S9 기본 주기</span></button>
      <button type="button" class="s9-cond" data-cond="hard">
        <b>단거리·가혹형</b><span>시내·정체·단거리<br>단축 주기</span></button>
    </div>
    <div class="s9-condNote" id="s9-condNote"></div>
  </div>

  <div class="s9-card" style="padding:14px 16px">
    <b style="font-size:13px;display:block;margin-bottom:8px">현재 주행거리</b>
    <div class="s9-kmRow">
      <input type="number" id="s9-careKm" placeholder="계기판 주행거리 (km)">
      <button type="button" data-act="setKm">저장</button>
    </div>
  </div>

  <div class="s9-card" style="border:1.5px solid var(--s9-gold-line);background:linear-gradient(180deg,#FFFDF7,#fff)">
    <b style="font-size:13.5px;display:block">정비이력 AI 자동입력</b>
    <p class="s9-fine" style="margin:6px 0 12px">어느 정비소에서 받았든 영수증·문자내역·정비앱 화면을 촬영해 올리면 <b style="color:var(--s9-gold)">정비 항목과 주행거리를 인식</b>해 마지막 교체 시점과 정비이력을 자동으로 채워드립니다. 여러 장도 한번에 가능합니다.</p>
    <div id="s9-careDrop">
      <div class="s9-imgBtns">
        <button type="button" class="s9-btnGold" id="s9-btnCam" data-act="pickCam" style="display:none">📷 &nbsp;카메라로 촬영</button>
        <button type="button" class="s9-btnGold" id="s9-btnAlbum" data-act="pickImg">📷 &nbsp;정비내역 사진 올리기</button>
      </div>
      <div style="text-align:center;font-size:11.5px;color:var(--s9-sub);margin-top:9px">PC에서는 캡쳐 후 <b style="color:var(--s9-gold)">Ctrl + V</b> 붙여넣기도 됩니다</div>
    </div>
    <div id="s9-careLoad" style="display:none;text-align:center;padding:14px 0 4px">
      <div class="s9-spin"></div>
      <div style="font-size:12.5px;color:var(--s9-sub)">정비 내역을 읽고 있습니다...</div>
    </div>
    <div id="s9-careResult"></div>
    <input type="file" accept="image/*" multiple id="s9-careImg" style="display:none">
    <input type="file" accept="image/*" capture="environment" id="s9-careCam" style="display:none">
  </div>

  <div id="s9-careAlert"></div>
  <div class="s9-card">
    <b style="font-size:13.5px;display:block;margin-bottom:4px">소모품별 마지막 교체 주행거리</b>
    <p class="s9-fine" style="margin:0 0 6px">주기는 선택하신 <b style="color:var(--s9-gold)" id="s9-condWord2">운행조건</b>에 맞춰 자동 환산됩니다. 교체했던 시점의 주행거리를 입력해 두면 다음 교체 시기를 계산해 드립니다.</p>
    <div id="s9-careList"></div>
  </div>

  <h2 class="s9-sec" style="font-size:15px;margin-top:16px">정비이력</h2>
  <div id="s9-logList"></div>

  <p class="s9-fine">※ 교체 주기는 대한민국 운행조건별 차량관리 스케줄 기준 S9모터스 권장값이며, 제조사 취급설명서의 공식 주기가 다르면 취급설명서를 우선합니다. 브레이크액·냉각수 등은 주행거리와 기간(년) 중 먼저 도래하는 조건을 적용하세요.</p>
  <button type="button" class="s9-btn-ghost" data-act="switchCar">로그아웃 · 다른 차량 조회</button>
</div>

<!-- ③ 내 차 관리 자랑하기 -->
<div id="s9-secBrag" class="s9-hide">
  <h2 class="s9-sec">내 차 관리 자랑하기</h2>
  <p class="s9-desc">관리 점수·별점 카드로 SNS 공유 · 매매 시 히스토리 증명</p>
  <div id="s9-bragBody"></div>

  <div class="s9-card">
    <b style="font-size:13.5px;display:block;margin-bottom:8px">정비이력 전체 <span id="s9-bragLogCnt" style="color:var(--s9-gold)"></span></b>
    <div id="s9-bragLogs"></div>
  </div>

  <div class="s9-card">
    <b style="font-size:13.5px;display:block;margin-bottom:4px">차량 관리 리포트 (PDF)</b>
    <p class="s9-fine" style="margin:0 0 10px">아래 뷰어에서 리포트를 미리 보고, 버튼으로 PDF 파일로 저장할 수 있습니다. 중고차 매매·보증 상담 시 관리 증빙으로 활용하세요.</p>
    <div class="s9-pdfPrev" id="s9-pdfPrev"></div>
    <button type="button" class="s9-btnGold" style="margin-top:10px" data-act="dlPdf">📄 &nbsp;PDF 파일로 저장하기</button>
  </div>

  <div class="s9-card">
    <b style="font-size:13.5px;display:block;margin-bottom:4px">SNS 자랑 카드</b>
    <p class="s9-fine" style="margin:0 0 10px">인스타그램·페이스북에 바로 올릴 수 있는 4:5 이미지입니다.</p>
    <div class="s9-cvWrap"><canvas id="s9-bragCv" width="1080" height="1350"></canvas></div>
    <button type="button" class="s9-btnGold" style="margin-top:10px" data-act="dlCard">📥 &nbsp;이미지 저장하기</button>
  </div>
  <button type="button" class="s9-btn-ghost" data-act="hideBrag">← 내 차 관리로 돌아가기</button>
</div>

</div><!-- /s9-main -->
</div><!-- /s9-frame -->
<div class="s9-toast" id="s9-toast"></div>
</div><!-- /#s9care -->

<script>
(function(){
"use strict";
/* ═══ S9 MOTORS 내 차 관리하기 (임베드 격리 버전) ═══
   전역 오염 없음 · 인라인 onclick 없음 · 이벤트 위임 방식 */
var ROOT=document.getElementById('s9care');
if(!ROOT)return;

/* ★★★ AI 자동입력 설정 ★★★
   실제 홈페이지에서 AI 영수증 인식을 쓰려면 Cloudflare Worker 프록시 주소를 넣으세요.
   (함께 드린 s9-ai-proxy_cloudflare-worker.js 설치 후 발급되는 주소)
   예: var S9_AI_ENDPOINT='https://s9-ai-proxy.내계정.workers.dev';
   비워두면("") Claude 아티팩트 안에서만 AI 인식이 동작하고,
   홈페이지에서는 안내 문구가 표시됩니다. 나머지 기능은 모두 정상 동작합니다. */
/* ★ Supabase Edge Function 주소로 변경하세요.
   Supabase 대시보드 → Edge Functions → s9-care 에 표시되는 URL입니다.
   형식: https://프로젝트ID.supabase.co/functions/v1/s9-care */
var S9_AI_ENDPOINT='https://sdzcpjogqvhqkrbvzoxx.supabase.co/functions/v1/s9-care';

var KEY_CARS='s9-cars', KEY_SURVEY='s9-records';
/* Claude 아티팩트 환경 감지: 아티팩트 안에서는 키 없이 직접 호출이 가능 */
var IN_ARTIFACT=!!(window.storage&&window.storage.get);

/* ── 서버 저장 모드 ──
   Worker v2(저장기능 포함)가 배포되어 있으면 차량 데이터를 서버(KV)에 저장해
   핸드폰/PC 어디서든 같은 기록을 보게 됩니다.
   서버 연결이 안 되면 자동으로 "이 기기 저장 모드"로 동작합니다. */
var SRV=(!IN_ARTIFACT && S9_AI_ENDPOINT)?S9_AI_ENDPOINT.replace(/\\/+$/,''):'';
var sessHash=null;   /* 로그인 세션 (비밀번호 해시) */
async function api(path,body){
  var rs=await fetch(SRV+path,{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  var d=null; try{d=await rs.json();}catch(e){}
  if(!rs.ok||!d||d.error)throw new Error((d&&d.error&&d.error.message)||'서버 오류');
  return d;
}
function q(id){return document.getElementById('s9-'+id);}
/* 모바일에서는 카메라 촬영 버튼을 함께 표시 */
(function(){
  var isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
  if(isMobile){
    var b=q('btnCam'),a=q('btnAlbum');
    if(b)b.style.display='';
    if(a){a.innerHTML='🖼️ &nbsp;앨범에서 선택';a.classList.add('s9-half');}
  }
})();
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});}
function fmt(n){return Number(n||0).toLocaleString('ko-KR');}
function nrm(s){return String(s||'').replace(/\\s+/g,'').toLowerCase();}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}

/* ── 저장소: window.storage(아티팩트) 우선, 없으면 localStorage ── */
async function loadJSON(key,fb){
  try{
    if(window.storage&&window.storage.get){
      try{var r=await window.storage.get(key,true); if(r&&r.value)return JSON.parse(r.value);}catch(e){}
      return fb;
    }
    var v=localStorage.getItem(key); if(v)return JSON.parse(v);
  }catch(e){}
  return fb;
}
async function saveJSON(key,obj){
  var v=JSON.stringify(obj);
  try{ if(window.storage&&window.storage.set){await window.storage.set(key,v,true);return;} }catch(e){}
  try{ localStorage.setItem(key,v); }catch(e){}
}

/* ═══ 운행조건별 소모품 주기표 cyc:[장거리, 혼합, 가혹] ═══ */
var CONS=[
 {id:'eo', name:'엔진오일 · 오일필터', cyc:[10000,7000,5000], per:'최대 12개월 / 가혹 6개월',
  keys:['엔진오일','오일필터','오일교환','오일 교환','엔진 오일']},
 {id:'ac', name:'에어컨(캐빈) 필터', cyc:[15000,10000,7500], per:'6~12개월 · 계절/미세먼지 시 단축',
  keys:['에어컨필터','에어컨 필터','히터필터','캐빈필터','향균필터','항균필터']},
 {id:'tr', name:'타이어 위치교환', cyc:[10000,10000,10000], per:'12개월',
  keys:['타이어위치','위치교환','타이어 로테이션','로테이션']},
 {id:'bp', name:'브레이크 패드·디스크 점검', cyc:[10000,10000,5000], per:'매 정비 시 잔량 확인',
  keys:['브레이크패드','브레이크 패드','패드교환','패드 교환','디스크']},
 {id:'bf', name:'브레이크액', cyc:[50000,40000,30000], per:'24개월 조건 우선',
  keys:['브레이크오일','브레이크 오일','브레이크액']},
 {id:'ff', name:'디젤 연료필터', cyc:[60000,40000,30000], per:'24~36개월 · 수분경고 시 즉시', fuel:['dsl'],
  keys:['연료필터','연료 필터']},
 {id:'ik', name:'흡기 클리닝', cyc:[60000,50000,40000], per:'디젤 전용 · 출력저하·매연 시 단축', fuel:['dsl'],
  keys:['흡기클리닝','흡기 클리닝','흡기세척','인테이크클리닝']},
 {id:'ij', name:'인젝터 클리닝', cyc:[60000,50000,40000], per:'디젤 전용 · 부조·시동꺼짐 시 점검', fuel:['dsl'],
  keys:['인젝터클리닝','인젝터 클리닝','인젝터세척','인젝터크리닝']},
 {id:'eg', name:'EGR쿨러 클리닝', cyc:[60000,50000,40000], per:'디젤 전용 · 카본 누적 시 단축', fuel:['dsl'],
  keys:['EGR','이지알','EGR쿨러','EGR클리닝','이지알쿨러']},
 {id:'dp', name:'DPF 클리닝', cyc:[90000,80000,70000], per:'디젤 전용 · 경고등·재생 빈번 시 즉시', fuel:['dsl'],
  keys:['DPF','디피에프','매연필터','매연저감장치','DPF클리닝']},
 {id:'mo', name:'변속기(미션) 오일', cyc:[80000,50000,40000], per:'36~60개월', fuel:['gas','dsl','hyb'],
  keys:['미션오일','미션 오일','변속기오일','변속기 오일','ATF','CVT']},
 {id:'go', name:'기어오일', cyc:[80000,50000,40000], per:'변속기 오일과 동일 주기 적용', fuel:['gas','dsl','hyb'],
  keys:['기어오일','기어 오일','수동미션오일','수동변속기오일']},
 {id:'ro', name:'감속기 오일 점검', cyc:[40000,40000,40000], per:'전기차 전용 · 누유/오염 확인', fuel:['ev'],
  keys:['감속기','감속기오일']},
 {id:'df', name:'디퍼런셜·트랜스퍼 오일', cyc:[80000,60000,40000], per:'36~60개월 · 침수 시 즉시', awd:true,
  keys:['디퍼런셜','데후오일','데후 오일','트랜스퍼']},
 {id:'co', name:'냉각수 (최초 이후/이력불명)', cyc:[50000,50000,40000], per:'24개월 · 최초 순정은 매뉴얼 우선', fuel:['gas','dsl','hyb'],
  keys:['냉각수','부동액']},
 {id:'sp', name:'점화플러그', cyc:[120000,100000,80000], per:'차종별 7만~16만km · 터보는 단축', fuel:['gas','hyb'],
  keys:['점화플러그','점화 플러그','플러그교환']}
];
var CONDIDX={long:0,mix:1,hard:2};
var CONDNAME={long:'장거리형',mix:'혼합형',hard:'단거리·가혹형'};
var FUELNM={gas:'가솔린',dsl:'디젤',hyb:'하이브리드',ev:'전기차'};

function matchCons(name){
  var n=nrm(name);
  var order=CONS.slice().sort(function(a,b){return (a.id==='eo'?1:0)-(b.id==='eo'?1:0);});
  for(var i=0;i<order.length;i++){
    var c=order[i];
    for(var k=0;k<c.keys.length;k++){ if(n.indexOf(nrm(c.keys[k]))>-1)return c.id; }
  }
  return null;
}

/* ═══ 상태 ═══ */
var CARS={}, cur=null;
function blank(plate){return {plate:plate, model:'', fuel:'gas', drive:'2wd', cond:'mix', condSrc:'', condLocked:false, km:0, last:{}, logs:[], updated:Date.now()};}
function car(){return CARS[cur];}
async function persist(){
  if(car())car().updated=Date.now();
  await saveJSON(KEY_CARS,CARS);   /* 로컬 백업 (오프라인 대비) */
  if(SRV&&cur&&sessHash){
    try{ await api('/car/save',{plate:cur,pwHash:sessHash,data:car()}); }
    catch(e){ /* 일시적 연결 실패 시 로컬 백업으로 유지 */ }
  }
}

async function boot(){
  CARS=await loadJSON(KEY_CARS,{})||{};
  renderChips();
  try{
    var p=new URLSearchParams(location.search).get('plate');
    if(p){q('plateIn').value=p; lookup();}
  }catch(e){}
}

function renderChips(){
  var list=Object.keys(CARS).map(function(k){return CARS[k];})
    .sort(function(a,b){return (b.updated||0)-(a.updated||0);}).slice(0,4);
  /* 개인정보 보호: 차량번호만 표시 (차종 등 상세는 비밀번호 확인 후) */
  q('recentChips').innerHTML=list.map(function(c){
    return '<button type="button" class="s9-chip" data-plate="'+esc(c.plate)+'">'+esc(c.plate)+'</button>';
  }).join('');
}

/* ═══ 비밀번호 (원문 저장 안 함 · SHA-256 해시) ═══ */
async function hashPw(np,pw){
  var msg='s9care|'+np+'|'+pw;
  try{
    if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
      var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(msg));
      return Array.prototype.map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2);}).join('');
    }
  }catch(e){}
  /* 구형 브라우저 폴백 (djb2) */
  var h=5381; for(var i=0;i<msg.length;i++){h=((h<<5)+h+msg.charCodeAt(i))|0;}
  return 'f'+(h>>>0).toString(16);
}

var pendPlate=null, pendPlateRaw='';

function showPwBox(mode,extra){
  var box=q('pwBox');
  if(mode==='new'){
    box.innerHTML='<div class="s9-pwCard">'+
      '<p class="m">🔒 <b>'+esc(pendPlateRaw)+'</b> — 처음 등록하는 차량입니다.<br>비밀번호와 연락처를 입력해주세요.</p>'+
      '<input type="password" id="s9-pw1" placeholder="비밀번호 (4자 이상)" autocomplete="new-password">'+
      '<input type="password" id="s9-pw2" placeholder="비밀번호 확인" autocomplete="new-password">'+
      '<input type="email" id="s9-regEmail" placeholder="이메일 — 비밀번호 찾기에 사용" autocomplete="email">'+
      '<input type="tel" id="s9-regPhone" placeholder="휴대폰번호 (선택)" autocomplete="tel">'+
      '<button type="button" data-act="regPw">등록하기</button></div>';
  }else if(mode==='reset1'){
    box.innerHTML='<div class="s9-pwCard">'+
      '<p class="m">🔑 <b>'+esc(pendPlateRaw)+'</b> — 비밀번호 재설정<br>등록하신 이메일로 6자리 인증번호를 보내드립니다.</p>'+
      '<button type="button" data-act="resetReq">인증번호 이메일로 받기</button>'+
      '<button type="button" class="s9-linkBtn" data-act="backVerify">← 비밀번호 입력으로 돌아가기</button></div>';
  }else if(mode==='reset2'){
    box.innerHTML='<div class="s9-pwCard">'+
      '<p class="m">📧 <b>'+esc(extra||'')+'</b> 으로 인증번호를 보냈습니다. (5분 유효)<br>인증번호와 새 비밀번호를 입력해주세요.</p>'+
      '<input type="text" id="s9-rstCode" placeholder="인증번호 6자리" inputmode="numeric" maxlength="6" autocomplete="one-time-code">'+
      '<input type="password" id="s9-pw1" placeholder="새 비밀번호 (4자 이상)" autocomplete="new-password">'+
      '<input type="password" id="s9-pw2" placeholder="새 비밀번호 확인" autocomplete="new-password">'+
      '<button type="button" data-act="resetConfirm">비밀번호 변경</button>'+
      '<button type="button" class="s9-linkBtn" data-act="resetReq">인증번호 다시 받기</button></div>';
  }else if(mode==='migrate'){
    box.innerHTML='<div class="s9-pwCard">'+
      '<p class="m">🔒 <b>'+esc(pendPlateRaw)+'</b> — 등록된 차량입니다.<br>보안 강화를 위해 이번 한 번만 비밀번호를 설정해주세요. (4자 이상)</p>'+
      '<input type="password" id="s9-pw1" placeholder="새 비밀번호" autocomplete="new-password">'+
      '<input type="password" id="s9-pw2" placeholder="비밀번호 확인" autocomplete="new-password">'+
      '<button type="button" data-act="regPw">비밀번호 설정하고 열기</button></div>';
  }else{
    box.innerHTML='<div class="s9-pwCard">'+
      '<p class="m">🔒 <b>'+esc(pendPlateRaw)+'</b> — 등록된 차량입니다. 비밀번호를 입력하세요.</p>'+
      '<input type="password" id="s9-pw1" placeholder="비밀번호" autocomplete="current-password">'+
      '<button type="button" data-act="chkPw">확인</button>'+
      (SRV?'<button type="button" class="s9-linkBtn" data-act="forgotPw">비밀번호를 잊으셨나요?</button>':'<p class="s9-fine" style="margin-top:8px">비밀번호를 잊으셨다면 S9모터스로 문의해 주세요.</p>')+'</div>';
  }
  var f=q('pw1'); if(f)f.focus();
}
function clearPwBox(){ q('pwBox').innerHTML=''; pendPlate=null; pendPlateRaw=''; }

/* ═══ ① 차량번호 조회 → 비밀번호 인증 → 설문 연동 ═══ */
async function lookup(){
  var plate=q('plateIn').value.trim();
  if(!plate)return toast('차량번호를 입력하세요');
  pendPlate=nrm(plate); pendPlateRaw=plate;
  if(SRV){
    /* 서버 저장 모드: 서버 기준으로 등록 여부 판단 → 어느 기기든 동일 */
    try{
      var r=await api('/car/exists',{plate:pendPlate});
      if(r.exists)showPwBox('verify'); else showPwBox('new');
      return;
    }catch(e){
      toast('서버 연결 실패 · 이 기기 저장 모드로 동작합니다');
    }
  }
  var ex=CARS[pendPlate];
  if(!ex)showPwBox('new');
  else if(!ex.pwHash)showPwBox('migrate');  /* 비밀번호 기능 이전에 등록된 차량 */
  else showPwBox('verify');
}

function validEmail(e){return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(String(e||''));}

async function regPw(){
  var p1=(q('pw1')||{}).value||'', p2=(q('pw2')||{}).value||'';
  if(p1.length<4)return toast('비밀번호는 4자 이상으로 정해주세요');
  if(p1!==p2)return toast('비밀번호가 서로 다릅니다');
  var em=((q('regEmail')||{}).value||'').trim();
  var ph=((q('regPhone')||{}).value||'').trim();
  var np=pendPlate;
  var h=await hashPw(np,p1);
  if(SRV){
    if(!validEmail(em))return toast('올바른 이메일 주소를 입력해주세요');
    /* 이 기기에 남아있던 기존 기록이 있으면 서버로 함께 이전 */
    var seed=CARS[np]||blank(pendPlateRaw);
    delete seed.pwHash;
    seed.email=em; seed.phone=ph;
    try{
      await api('/car/register',{plate:np,pwHash:h,data:seed,email:em,phone:ph});
    }catch(e){ return toast(e.message||'등록 실패'); }
    CARS[np]=seed; sessHash=h;
    await enterCar(np,true);
    return;
  }
  if(em&&!validEmail(em))return toast('올바른 이메일 주소를 입력해주세요');
  var isNew=!CARS[np];
  if(isNew)CARS[np]=blank(pendPlateRaw);
  CARS[np].pwHash=h;
  if(em)CARS[np].email=em; if(ph)CARS[np].phone=ph;
  await enterCar(np,isNew);
}

/* ═══ 비밀번호 찾기 (이메일 인증) ═══ */
async function resetReq(){
  if(!SRV||!pendPlate)return;
  try{
    var r=await api('/car/reset/request',{plate:pendPlate});
    showPwBox('reset2', r.masked||'등록된 이메일');
    toast('인증번호를 발송했습니다');
  }catch(e){ toast(e.message||'발송 실패'); }
}
async function resetConfirm(){
  var code=((q('rstCode')||{}).value||'').trim();
  var p1=(q('pw1')||{}).value||'', p2=(q('pw2')||{}).value||'';
  if(!/^\\d{6}$/.test(code))return toast('인증번호 6자리를 입력해주세요');
  if(p1.length<4)return toast('새 비밀번호는 4자 이상으로 정해주세요');
  if(p1!==p2)return toast('새 비밀번호가 서로 다릅니다');
  var h=await hashPw(pendPlate,p1);
  try{
    await api('/car/reset/confirm',{plate:pendPlate,code:code,newPwHash:h});
    toast('비밀번호가 변경되었습니다. 새 비밀번호로 열어주세요.');
    showPwBox('verify');
  }catch(e){ toast(e.message||'변경 실패'); }
}

/* ═══ 연락처 저장 ═══ */
async function saveContact(){
  var em=((q('ctEmail')||{}).value||'').trim();
  var ph=((q('ctPhone')||{}).value||'').trim();
  if(!validEmail(em))return toast('올바른 이메일 주소를 입력해주세요');
  if(SRV&&sessHash){
    try{ await api('/car/contact',{plate:cur,pwHash:sessHash,email:em,phone:ph}); }
    catch(e){ return toast(e.message||'연락처 저장 실패'); }
  }
  car().email=em; car().phone=ph;
  await persist(); toast('연락처가 저장되었습니다');
}

async function chkPw(){
  var p1=(q('pw1')||{}).value||'';
  if(!p1)return toast('비밀번호를 입력하세요');
  var np=pendPlate;
  var h=await hashPw(np,p1);
  if(SRV){
    try{
      var r=await api('/car/load',{plate:np,pwHash:h});
      var d=r.data||{};
      if(!d.plate)d.plate=pendPlateRaw;
      CARS[np]=d; sessHash=h;
      await enterCar(np,false);
    }catch(e){ toast(e.message||'확인 실패'); }
    return;
  }
  if(h!==CARS[np].pwHash)return toast('비밀번호가 올바르지 않습니다');
  await enterCar(np,false);
}

async function enterCar(np,isNew){
  cur=np; editIdx=null;
  var c=car();
  try{
    var recs=await loadJSON(KEY_SURVEY,[]);
    var rec=null;
    (recs||[]).some(function(r){ if(r&&r.info&&nrm(r.info.plate)===np){rec=r;return true;} return false; });
    if(rec){
      var a=rec.answers||[];
      var map={0:'hard',1:'long',2:'mix'};
      if(map[a[2]]!==undefined && !c.condLocked){ c.cond=map[a[2]]; }
      var roadTxt=['시내 위주','고속도로 위주','시내·고속 반반'][a[2]]||'-';
      c.condSrc=(rec.info.name?rec.info.name+'님 ':'')+'설문 ('+String(rec.ts||'').slice(0,10)+') · "'+roadTxt+'" 응답 기준';
      if(rec.info.model && !c.model)c.model=rec.info.model;
      c.owner=rec.info.name||'';
      c.outdoor=(a[1]===1);
    }
  }catch(e){}
  await persist(); renderChips(); clearPwBox();
  q('secLookup').classList.add('s9-hide');
  q('secCar').classList.remove('s9-hide');
  renderAll();
  toast(isNew?'새 차량으로 등록되었습니다':'차량 정보를 불러왔습니다');
}
function switchCar(){
  cur=null; editIdx=null; sessHash=null;   /* 세션(로그인) 종료 */
  q('secBrag').classList.add('s9-hide');
  q('secCar').classList.add('s9-hide');
  q('secLookup').classList.remove('s9-hide');
  q('plateIn').value=''; clearPwBox(); renderChips();
}

/* ═══ 렌더링 ═══ */
function items(){
  var c=car();
  return CONS.filter(function(x){
    if(x.fuel && x.fuel.indexOf(c.fuel)===-1)return false;
    if(x.awd && c.drive!=='awd')return false;
    return true;
  });
}
function cycOf(x){return x.cyc[CONDIDX[car().cond]];}
function status(x){
  var c=car(), last=c.last[x.id];
  if(last==null||last==='')return {st:'none'};
  if(!c.km)return {st:'none'};
  var cyc=cycOf(x), due=(+last)+cyc, remain=due-(+c.km||0);
  var gap=Math.max(1000,Math.round(cyc*0.1));
  return {st:remain<=0?'need':(remain<=gap?'soon':'ok'), remain:remain, due:due, last:+last, cyc:cyc};
}

function renderAll(){
  var c=car(); if(!c)return;
  q('vehCard').innerHTML=
    '<p class="plate">차량번호</p>'+
    '<h3>'+esc(c.plate)+(c.model?' · '+esc(c.model):'')+'</h3>'+
    '<div class="row">'+
      '<div><b>'+FUELNM[c.fuel]+'</b><span>연료</span></div>'+
      '<div><b>'+(c.drive==='awd'?'AWD/4WD':'2WD')+'</b><span>구동</span></div>'+
      '<div><b>'+(c.km?fmt(c.km)+' km':'—')+'</b><span>현재 주행거리</span></div>'+
      '<div><b style="color:#D8B45E">'+CONDNAME[c.cond]+'</b><span>운행조건</span></div>'+
    '</div>'+
    (c.condSrc?'<div class="s9-surveyTag">📋 '+esc(c.condSrc)+(c.outdoor?' · 실외주차':'')+'</div>':'')+
    '<button type="button" class="s9-bragBtn" data-act="showBrag">🏆 내 차 관리 자랑하기</button>';
  q('carModel').value=c.model||''; q('carFuel').value=c.fuel; q('carDrive').value=c.drive;
  q('ctEmail').value=c.email||''; q('ctPhone').value=c.phone||'';
  if(c.km)q('careKm').value=c.km;
  var conds=ROOT.querySelectorAll('.s9-cond');
  for(var i=0;i<conds.length;i++){ conds[i].classList.toggle('sel',conds[i].getAttribute('data-cond')===c.cond); }
  q('condNote').innerHTML = (c.condSrc && !c.condLocked)
    ? '설문 응답으로 <b>'+CONDNAME[c.cond]+'</b>이 자동 적용되었습니다. 필요하면 직접 변경할 수 있습니다.'
    : '<b>'+CONDNAME[c.cond]+'</b> 주기가 적용 중입니다. 예: 엔진오일 '+fmt(CONS[0].cyc[CONDIDX[c.cond]])+' km';
  q('condWord2').textContent=CONDNAME[c.cond];
  renderList(); renderAlert(); renderLogs();
}

function renderList(){
  var c=car();
  q('careList').innerHTML=items().map(function(x){
    var s=status(x), cyc=cycOf(x), base=x.cyc[1];
    var conv = cyc!==base ? ' <span class="conv">(기본 '+fmt(base)+' → '+CONDNAME[c.cond]+' 환산)</span>' : '';
    var tail = s.st==='ok' ? ' · '+fmt(s.remain)+' km 남음'
      : s.st==='soon' ? ' · <b style="color:#B54708">'+fmt(s.remain)+' km 남음</b>'
      : s.st==='need' ? ' · <b style="color:var(--s9-red)">'+fmt(-s.remain)+' km 초과</b>' : '';
    return '<div class="s9-cRow">'+
      '<div class="st '+(s.st==='need'?'need':s.st==='soon'?'soon':s.st==='ok'?'ok':'')+'"></div>'+
      '<div class="nm"><b>'+esc(x.name)+'</b>'+
        '<span>'+fmt(cyc)+' km 마다'+conv+tail+'<br>'+esc(x.per)+'</span></div>'+
      '<input type="number" value="'+(c.last[x.id]!=null?c.last[x.id]:'')+'" placeholder="교체 km" data-last="'+x.id+'">'+
      '<span class="u">km</span></div>';
  }).join('');
}

function renderAlert(){
  var c=car();
  if(!c.km){ q('careAlert').innerHTML=''; return; }
  var need=[],soon=[];
  items().forEach(function(x){var s=status(x); if(s.st==='need')need.push({x:x,s:s}); else if(s.st==='soon')soon.push({x:x,s:s});});
  if(!need.length&&!soon.length){
    q('careAlert').innerHTML='<div class="s9-ok">✅ <b>소모품 상태 양호</b> — '+CONDNAME[c.cond]+' 기준으로 지금 교체가 필요한 항목이 없습니다.</div>'; return;
  }
  function li(o,cls,ic){
    return '<div class="s9-al '+cls+'"><div class="cb">'+ic+'</div>'+
    '<div class="bx"><b>'+esc(o.x.name)+'</b>'+
    '<span>마지막 교체 '+fmt(o.s.last)+' km · '+CONDNAME[c.cond]+' 주기 '+fmt(o.s.cyc)+' km → 교체 시점 '+fmt(o.s.due)+' km · '+
    (o.s.remain<=0?'<b style="color:var(--s9-red)">'+fmt(-o.s.remain)+' km 초과</b>':'<b style="color:#B54708">'+fmt(o.s.remain)+' km 남음</b>')+
    '</span></div></div>';
  }
  q('careAlert').innerHTML='<div class="s9-alert '+(need.length?'':'warnOnly')+'">'+
    '<div class="ttl">'+(need.length?'🔴 지금 필요한 정비 <span class="n">'+need.length+'</span>':'🟡 교체 임박 소모품 <span class="n" style="background:var(--s9-amber)">'+soon.length+'</span>')+'</div>'+
    need.map(function(o){return li(o,'','✓');}).join('')+soon.map(function(o){return li(o,'soon','!');}).join('')+
    '<p class="s9-fine" style="margin-top:4px">S9모터스로 예약하시면 위 항목을 한 번 방문으로 정비해 드립니다. ☎ 문의·예약 환영</p></div>';
}

/* ═══ 정비이력: 정렬 + 수정 ═══ */
var editIdx=null;
function dateVal(l){
  var t=Date.parse(String(l.date||''));
  return isNaN(t)?0:t;
}
function sortLogs(c){
  (c.logs||[]).sort(function(a,b){
    var d=dateVal(b)-dateVal(a);          /* 1순위: 최신 날짜 */
    if(d!==0)return d;
    return (+b.km||0)-(+a.km||0);         /* 2순위: 높은 주행거리 */
  });
}

/* 항목 정규화: 구버전 문자열 / 신버전 {n,c} 모두 지원 */
function normItem(it){
  if(it&&typeof it==='object')return {n:String(it.n||''),c:it.c||null};
  var n=String(it||'');
  return {n:n,c:matchCons(n)};
}
function itemNames(l){
  return (l.items||[]).map(function(it){return normItem(it).n;});
}
function consName(id){
  var f=null; CONS.some(function(x){if(x.id===id){f=x;return true;}return false;});
  return f?f.name:null;
}

function renderLogs(){
  var c=car(); sortLogs(c);
  var logs=c.logs||[];
  q('logList').innerHTML = logs.length
    ? logs.map(function(l,i){
        if(i===editIdx){
          return '<div class="s9-logEdit">'+
          '<label>정비 날짜</label><input type="text" id="s9-editDate" value="'+esc(l.date||'')+'" placeholder="YYYY-MM-DD">'+
          '<label>주행거리 (km)</label><input type="number" id="s9-editKm" value="'+(l.km!=null?l.km:'')+'" placeholder="예: 87450">'+
          '<label>정비 내용 (쉼표로 구분)</label><input type="text" id="s9-editItems" value="'+esc(itemNames(l).join(', '))+'" placeholder="예: 엔진오일, 에어컨필터">'+
          '<div class="bt"><button type="button" class="sv" data-act="saveLog">저장</button>'+
          '<button type="button" class="cc" data-act="cancelLog">취소</button></div></div>';
        }
        /* 소모품(분류됨) 먼저, 기타 작업 뒤로 정렬해 태그로 표시 */
        var its=(l.items||[]).map(normItem);
        its.sort(function(a,b){return (b.c?1:0)-(a.c?1:0);});
        var seen={};
        var tags=its.map(function(it){
          var label=it.c?(consName(it.c)||it.n):it.n;
          if(it.c){ if(seen[it.c])return ''; seen[it.c]=1; }   /* 같은 소모품 중복 태그 제거 */
          return '<span class="s9-tag'+(it.c?' c':'')+'" title="'+esc(it.n)+'">'+esc(label)+'</span>';
        }).join('');
        var nCat=Object.keys(seen).length, nEtc=its.filter(function(x){return !x.c;}).length;
        return '<div class="s9-log">'+
        '<div class="d">'+esc(l.date||'날짜 미상')+'<br>'+(l.km?fmt(l.km)+' km':'')+'</div>'+
        '<div class="b"><div class="tags">'+(tags||'<span class="s9-tag">정비</span>')+'</div>'+
        '<div class="meta">'+(l.src==='ai'?'AI 자동입력':l.src==='edit'?'수정됨':'직접 입력')+
        ' · 소모품 '+nCat+'건'+(nEtc?' · 기타 '+nEtc+'건':'')+'</div></div>'+
        '<button type="button" class="e" data-editlog="'+i+'" title="수정">✎</button>'+
        '<button type="button" class="x" data-dellog="'+i+'" title="삭제">✕</button></div>';
      }).join('')
    : '<div class="s9-empty">아직 정비이력이 없습니다. 위에서 영수증 사진을 올리면 자동으로 쌓입니다.</div>';
}

function saveLogEdit(){
  var c=car(); if(editIdx==null||!c.logs[editIdx])return;
  var l=c.logs[editIdx];
  var d=(q('editDate')||{}).value||''; d=d.trim();
  if(d && !/^\\d{4}-\\d{2}-\\d{2}$/.test(d)){
    /* 2024.5.3 / 2024/05/03 등도 허용해 변환 */
    var mm=d.match(/^(\\d{2,4})[.\\-\\/년\\s]+(\\d{1,2})[.\\-\\/월\\s]+(\\d{1,2})/);
    if(mm){
      var y=mm[1].length===2?'20'+mm[1]:mm[1];
      d=y+'-'+('0'+mm[2]).slice(-2)+'-'+('0'+mm[3]).slice(-2);
    }else{ return toast('날짜는 YYYY-MM-DD 형식으로 입력해주세요'); }
  }
  var kmv=(q('editKm')||{}).value;
  var items=((q('editItems')||{}).value||'').split(',').map(function(s){return s.trim();}).filter(Boolean)
    .map(function(n){return {n:n,c:matchCons(n)};});
  l.date=d||null;
  l.km=kmv===''?null:(+kmv||null);
  l.items=items.length?items:l.items;
  l.src='edit';
  editIdx=null;
  persist(); renderAll(); toast('정비이력이 수정되었습니다');
}

/* ═══ 내 차 관리 자랑하기 (S9 CAR CARE SCORE) ═══ */
function monthsBetween(a,b){ return Math.max(0,(b-a)/(30.44*24*3600*1000)); }

function careScore(){
  var c=car(), its=items();
  var total=its.length||1;
  var recorded=its.filter(function(x){var v=c.last[x.id];return v!=null&&v!=='';});
  /* ① 소모품 기록률 /20 */
  var p1=Math.round(recorded.length/total*20);
  /* ② 소모품 상태 /30 : 주기 준수 정도 */
  var p2=0;
  if(c.km&&recorded.length){
    var sum=0;
    recorded.forEach(function(x){
      var st=status(x).st;
      sum+= st==='ok'?1 : st==='soon'?0.7 : st==='need'?0.3 : 0.5;
    });
    p2=Math.round(sum/recorded.length*30);
  }
  /* ③ 정비 기록 /25 : 10건 이상 만점 */
  var logs=(c.logs||[]);
  var p3=Math.min(25,Math.round(logs.length/10*25));
  /* ④ 관리 기간 /15 : 첫~최근 기록 24개월 이상 만점 */
  var ds=logs.map(dateVal).filter(function(t){return t>0;});
  var p4=0;
  if(ds.length>=2){
    var span=monthsBetween(Math.min.apply(null,ds),Math.max.apply(null,ds));
    p4=Math.min(15,Math.round(span/24*15));
  }else if(ds.length===1){p4=2;}
  /* ⑤ 최근 관리 /10 : 마지막 정비 후 경과 */
  var p5=0;
  if(ds.length){
    var m=monthsBetween(Math.max.apply(null,ds),Date.now());
    p5= m<=3?10 : m<=6?8 : m<=12?5 : m<=24?2 : 0;
  }
  var totalPt=p1+p2+p3+p4+p5;
  var tier= totalPt>=90?'퍼펙트 케어 오너' : totalPt>=75?'프로 케어 오너' : totalPt>=60?'성실 케어 오너' : totalPt>=40?'케어 성장 중' : '케어 입문';
  return {p1:p1,p2:p2,p3:p3,p4:p4,p5:p5,total:totalPt,tier:tier,
    nRec:recorded.length,nItems:total,nLogs:logs.length};
}

function renderBrag(){
  var c=car(), sc=careScore();
  var starPct=(sc.total/100*100);
  var meta='정비기록 '+sc.nLogs+'건 · 관리 소모품 '+sc.nRec+'/'+sc.nItems+'종 · 주행 '+(c.km?fmt(c.km)+' km':'—')+' · '+CONDNAME[c.cond]+' 기준';
  function row(nm,desc,pt,max){
    return '<div class="row"><div class="nm"><b>'+nm+'</b><span>'+desc+'</span></div>'+
    '<div class="bar"><i style="width:'+Math.round(pt/max*100)+'%"></i></div>'+
    '<div class="pt">'+pt+'/'+max+'</div></div>';
  }
  q('bragBody').innerHTML=
    '<div class="s9-scoreCard">'+
    '<div class="lb">S9 CAR CARE SCORE</div>'+
    '<div class="pl">'+esc(c.plate)+(c.model?' · '+esc(c.model):'')+'</div>'+
    '<div class="s9-stars">★★★★★<span class="f" style="width:'+starPct+'%">★★★★★</span></div>'+
    '<div class="s9-scoreNum">'+sc.total+'<small> /100</small></div>'+
    '<div class="s9-tier">'+sc.tier+'</div>'+
    '<div class="s9-scoreMeta">'+meta+'</div>'+
    '</div>'+
    '<div class="s9-card s9-why">'+
    '<b style="font-size:13.5px;display:block;margin-bottom:2px">점수 산정 근거</b>'+
    row('소모품 기록률', sc.nRec+' / '+sc.nItems+'개 항목의 교체 시점이 기록됨', sc.p1,20)+
    row('소모품 상태','현재 주행거리 기준 교체주기 준수 정도', sc.p2,30)+
    row('정비 기록','등록된 정비이력 '+sc.nLogs+'건 (10건 이상 만점)', sc.p3,25)+
    row('관리 기간','첫 기록부터 최근 기록까지의 기간 (24개월 이상 만점)', sc.p4,15)+
    row('최근 관리','마지막 정비 후 경과 기간', sc.p5,10)+
    '<p class="s9-fine" style="margin-top:8px">※ S9모터스 「내 차 관리하기」에 기록된 정비 데이터 기준입니다. 기록이 쌓일수록 점수가 올라갑니다.</p>'+
    '</div>';
  drawBragCard(sc);
}

function drawStar(ctx,cx,cy,r,fill){
  ctx.save();
  ctx.beginPath();
  for(var i=0;i<10;i++){
    var ang=-Math.PI/2 + i*Math.PI/5;
    var rr=(i%2===0)?r:r*0.45;
    var x=cx+Math.cos(ang)*rr, y=cy+Math.sin(ang)*rr;
    i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
  }
  ctx.closePath();
  ctx.strokeStyle='#E7C263'; ctx.lineWidth=4; ctx.stroke();
  if(fill>0){
    ctx.clip();
    ctx.fillStyle='#E7C263';
    ctx.fillRect(cx-r,cy-r,2*r*Math.max(0,Math.min(1,fill)),2*r);
  }
  ctx.restore();
}

function drawBragCard(sc){
  var c=car(), cv=q('bragCv'); if(!cv)return;
  var x=cv.getContext('2d'), W=1080, H=1350;
  /* 배경 */
  var g=x.createRadialGradient(W/2,-100,100,W/2,H/2,1200);
  g.addColorStop(0,'#17402F'); g.addColorStop(0.6,'#0A231A'); g.addColorStop(1,'#071A13');
  x.fillStyle=g; x.fillRect(0,0,W,H);
  /* 골드 라인 프레임 */
  x.strokeStyle='#A37E2C88'; x.lineWidth=3; x.strokeRect(40,40,W-80,H-80);
  x.textAlign='center';
  /* 헤더 */
  x.fillStyle='#D8B45E'; x.font='700 34px sans-serif';
  x.fillText('S 9   C A R   C A R E   S C O R E', W/2, 150);
  x.fillStyle='#C7D6CE'; x.font='300 40px sans-serif';
  x.fillText((c.plate||'')+(c.model?' · '+c.model:''), W/2, 225);
  /* 별점 */
  var ratio=sc.total/100*5, cy=330;
  for(var i=0;i<5;i++){
    var f=Math.max(0,Math.min(1,ratio-i));
    drawStar(x, W/2+(i-2)*110, cy, 42, f);
  }
  /* 점수 */
  x.fillStyle='#E7C263'; x.font='700 230px sans-serif';
  x.fillText(String(sc.total), W/2, 650);
  x.fillStyle='#8FA89B'; x.font='300 44px sans-serif';
  x.fillText('/ 100', W/2, 715);
  /* 등급 배지 */
  x.font='700 42px sans-serif';
  var tw=x.measureText(sc.tier).width+90;
  x.strokeStyle='#D8B45E'; x.lineWidth=3;
  roundRect(x,(W-tw)/2,760,tw,84,42); x.stroke();
  x.fillStyle='#E7C263'; x.fillText(sc.tier, W/2, 817);
  /* 메타 */
  x.fillStyle='#8FA89B'; x.font='300 32px sans-serif';
  x.fillText('정비기록 '+sc.nLogs+'건  ·  관리 소모품 '+sc.nRec+'/'+sc.nItems+'종', W/2, 940);
  x.fillText('주행 '+(c.km?fmt(c.km)+' km':'—')+'  ·  '+CONDNAME[c.cond]+' 기준', W/2, 990);
  /* 구분선 */
  x.strokeStyle='#ffffff22'; x.lineWidth=2;
  x.beginPath(); x.moveTo(160,1060); x.lineTo(W-160,1060); x.stroke();
  /* 푸터 */
  x.fillStyle='#D8B45E'; x.font='700 40px sans-serif';
  x.fillText('S9 MOTORS', W/2, 1140);
  x.fillStyle='#8FA89B'; x.font='300 30px sans-serif';
  x.fillText('내 차 관리하기 · s9c.co.kr', W/2, 1195);
  x.fillText(today()+' 기준', W/2, 1245);
}
function roundRect(x,px,py,w,h,r){
  x.beginPath();
  x.moveTo(px+r,py); x.arcTo(px+w,py,px+w,py+h,r); x.arcTo(px+w,py+h,px,py+h,r);
  x.arcTo(px,py+h,px,py,r); x.arcTo(px,py,px+w,py,r); x.closePath();
}

/* ── 자랑하기: 정비이력 전체 (읽기 전용) ── */
function renderBragLogs(){
  var c=car(); sortLogs(c);
  var logs=c.logs||[];
  q('bragLogCnt').textContent=logs.length?('· '+logs.length+'건'):'';
  q('bragLogs').innerHTML = logs.length
    ? logs.map(function(l){
        var its=(l.items||[]).map(normItem);
        its.sort(function(a,b){return (b.c?1:0)-(a.c?1:0);});
        var seen={};
        var tags=its.map(function(it){
          var label=it.c?(consName(it.c)||it.n):it.n;
          if(it.c){ if(seen[it.c])return ''; seen[it.c]=1; }
          return '<span class="s9-tag'+(it.c?' c':'')+'" title="'+esc(it.n)+'">'+esc(label)+'</span>';
        }).join('');
        return '<div class="s9-log">'+
        '<div class="d">'+esc(l.date||'날짜 미상')+'<br>'+(l.km?fmt(l.km)+' km':'')+'</div>'+
        '<div class="b"><div class="tags">'+(tags||'<span class="s9-tag">정비</span>')+'</div></div>'+
        '</div>';
      }).join('')
    : '<div class="s9-empty">아직 정비이력이 없습니다.</div>';
}

/* ── 차량 관리 리포트 (A4 캔버스 → 뷰어 + PDF) ── */
var REPORT_PAGES=[];
function wrapText(x,t,maxW){
  var out=[],line='';
  String(t||'').split('').forEach(function(ch){
    if(x.measureText(line+ch).width>maxW){ out.push(line); line=ch; }
    else line+=ch;
  });
  if(line)out.push(line);
  return out.length?out:[''];
}
function newPage(){
  var cv=document.createElement('canvas'); cv.width=1240; cv.height=1754;
  var x=cv.getContext('2d');
  x.fillStyle='#FFFFFF'; x.fillRect(0,0,1240,1754);
  REPORT_PAGES.push(cv);
  return x;
}
function pageFooter(x,n,total){
  x.fillStyle='#98A2B3'; x.font='300 22px sans-serif'; x.textAlign='center';
  x.fillText('S9 MOTORS 차량 관리 리포트 · '+today()+' 발행 · '+n+' / '+total, 620, 1710);
}
function stName(st){ return st==='ok'?'양호':st==='soon'?'임박':st==='need'?'초과':'미기록'; }
function stColor(st){ return st==='ok'?'#0B6B44':st==='soon'?'#B54708':st==='need'?'#E23A2E':'#98A2B3'; }

function buildReport(){
  REPORT_PAGES=[];
  var c=car(), sc=careScore();
  /* ── 1페이지: 표지 + 소모품 현황 ── */
  var x=newPage();
  x.fillStyle='#0A231A'; x.fillRect(0,0,1240,190);
  x.textAlign='left';
  x.fillStyle='#D8B45E'; x.font='700 26px sans-serif'; x.fillText('S 9   M O T O R S', 90, 85);
  x.fillStyle='#FFFFFF'; x.font='700 46px sans-serif'; x.fillText('차량 관리 리포트', 90, 145);
  x.textAlign='right'; x.fillStyle='#8FA89B'; x.font='300 24px sans-serif';
  x.fillText('발행일 '+today(), 1150, 145); x.textAlign='left';
  /* 차량 정보 */
  var y=260;
  x.fillStyle='#101828'; x.font='700 40px sans-serif';
  x.fillText((c.plate||'')+(c.model?'  ·  '+c.model:''), 90, y);
  y+=55;
  x.fillStyle='#667085'; x.font='300 26px sans-serif';
  x.fillText(FUELNM[c.fuel]+'  ·  '+(c.drive==='awd'?'AWD/4WD':'2WD')+'  ·  '+CONDNAME[c.cond]+' 주기 적용  ·  현재 '+(c.km?fmt(c.km)+' km':'주행거리 미입력'), 90, y);
  /* 점수 요약 박스 */
  y+=45;
  x.fillStyle='#F6EFE0'; x.fillRect(90,y,1060,110);
  x.strokeStyle='#E2D3AC'; x.lineWidth=2; x.strokeRect(90,y,1060,110);
  x.fillStyle='#A37E2C'; x.font='700 44px sans-serif';
  x.fillText('CARE SCORE  '+sc.total+' / 100', 120, y+70);
  x.font='700 30px sans-serif';
  x.fillText(sc.tier, 620, y+68);
  x.fillStyle='#667085'; x.font='300 24px sans-serif';
  x.fillText('정비기록 '+sc.nLogs+'건 · 소모품 기록 '+sc.nRec+'/'+sc.nItems+'종', 620, y+100-68+66);
  /* 소모품 현황 표 */
  y+=170;
  x.fillStyle='#101828'; x.font='700 30px sans-serif';
  x.fillText('소모품 현황 ('+CONDNAME[c.cond]+' 환산 주기)', 90, y);
  y+=25;
  var cols=[90,470,650,860,1060,1150]; /* 항목|주기|마지막|다음|상태 */
  x.fillStyle='#F2F4F7'; x.fillRect(90,y,1060,56);
  x.fillStyle='#475467'; x.font='700 24px sans-serif';
  x.fillText('항목',cols[0]+16,y+38); x.fillText('주기',cols[1]+10,y+38);
  x.fillText('마지막 교체',cols[2]+10,y+38); x.fillText('다음 교체',cols[3]+10,y+38);
  x.fillText('상태',cols[4]+10,y+38);
  y+=56;
  items().forEach(function(it){
    var st=status(it), cyc=cycOf(it), lastV=c.last[it.id];
    x.strokeStyle='#E4E7EC'; x.lineWidth=1;
    x.beginPath(); x.moveTo(90,y+58); x.lineTo(1150,y+58); x.stroke();
    x.fillStyle='#101828'; x.font='300 24px sans-serif';
    var nm=it.name.length>15?it.name.slice(0,15)+'…':it.name;
    x.fillText(nm,cols[0]+16,y+38);
    x.fillText(fmt(cyc)+' km',cols[1]+10,y+38);
    x.fillText((lastV!=null&&lastV!=='')?fmt(lastV)+' km':'—',cols[2]+10,y+38);
    x.fillText(st.due?fmt(st.due)+' km':'—',cols[3]+10,y+38);
    x.fillStyle=stColor(st.st); x.font='700 24px sans-serif';
    x.fillText(stName(st.st),cols[4]+10,y+38);
    y+=58;
  });
  y+=40;
  x.fillStyle='#98A2B3'; x.font='300 20px sans-serif';
  x.fillText('※ 대한민국 운행조건별 차량관리 스케줄 기준 S9모터스 권장 주기이며, 제조사 취급설명서가 우선합니다.', 90, y);

  /* ── 2페이지~: 정비이력 전체 ── */
  var logs=(c.logs||[]).slice(); /* 이미 정렬됨 */
  var xp=newPage(), py=0;
  function histHeader(x2){
    x2.fillStyle='#0A231A'; x2.fillRect(0,0,1240,110);
    x2.fillStyle='#D8B45E'; x2.font='700 24px sans-serif'; x2.textAlign='left';
    x2.fillText('S 9   M O T O R S', 90, 50);
    x2.fillStyle='#FFFFFF'; x2.font='700 34px sans-serif';
    x2.fillText('정비이력 전체 ('+logs.length+'건) · '+(c.plate||''), 90, 92);
    return 170;
  }
  py=histHeader(xp);
  if(!logs.length){
    xp.fillStyle='#98A2B3'; xp.font='300 28px sans-serif';
    xp.fillText('등록된 정비이력이 없습니다.', 90, py+40);
  }
  logs.forEach(function(l,idx){
    var txt=itemNames(l).join(', ')||'정비';
    xp.font='300 26px sans-serif';
    var lines=wrapText(xp, txt, 700);
    var rowH=Math.max(64, lines.length*36+26);
    if(py+rowH>1640){ pageFooter(xp,0,0); xp=newPage(); py=histHeader(xp); }
    xp.fillStyle=(idx%2===0)?'#F8FAFB':'#FFFFFF';
    xp.fillRect(90,py,1060,rowH);
    xp.fillStyle='#101828'; xp.font='700 26px sans-serif'; xp.textAlign='left';
    xp.fillText(l.date||'날짜 미상', 110, py+42);
    xp.fillStyle='#667085'; xp.font='300 24px sans-serif';
    xp.fillText(l.km?fmt(l.km)+' km':'', 110, py+42+32);
    xp.fillStyle='#101828'; xp.font='300 26px sans-serif';
    lines.forEach(function(ln,i){ xp.fillText(ln, 400, py+42+i*36); });
    xp.fillStyle='#98A2B3'; xp.font='300 20px sans-serif';
    xp.fillText(l.src==='ai'?'AI 자동입력':l.src==='edit'?'수정됨':'직접 입력', 1010, py+42);
    py+=rowH+8;
  });
  /* 푸터 페이지 번호 */
  REPORT_PAGES.forEach(function(cv,i){
    pageFooter(cv.getContext('2d'), i+1, REPORT_PAGES.length);
  });
  /* 뷰어에 표시 */
  var pv=q('pdfPrev'); pv.innerHTML='';
  REPORT_PAGES.forEach(function(cv){ pv.appendChild(cv); });
}

/* ── jsPDF 로드 + PDF 저장 ── */
var jsPdfReady=null;
function loadJsPdf(){
  if(window.jspdf&&window.jspdf.jsPDF)return Promise.resolve();
  if(jsPdfReady)return jsPdfReady;
  jsPdfReady=new Promise(function(res,rej){
    var sc=document.createElement('script');
    sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    sc.onload=res; sc.onerror=function(){rej(new Error('PDF 모듈 로드 실패'));};
    document.head.appendChild(sc);
  });
  return jsPdfReady;
}
async function dlPdf(){
  if(!REPORT_PAGES.length)buildReport();
  try{
    await loadJsPdf();
    var J=window.jspdf.jsPDF;
    var pdf=new J({orientation:'p',unit:'mm',format:'a4'});
    REPORT_PAGES.forEach(function(cv,i){
      if(i>0)pdf.addPage();
      pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297);
    });
    pdf.save('S9_리포트_'+String(car().plate||'').replace(/\\s+/g,'')+'.pdf');
    toast('PDF가 저장되었습니다');
  }catch(e){
    toast((e&&e.message)||'PDF 저장 실패');
  }
}

function showBrag(){ renderBrag(); renderBragLogs(); buildReport(); q('secCar').classList.add('s9-hide'); q('secBrag').classList.remove('s9-hide'); try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){} }
function hideBrag(){ q('secBrag').classList.add('s9-hide'); q('secCar').classList.remove('s9-hide'); }
function dlCard(){
  var cv=q('bragCv'); if(!cv)return;
  try{
    var a=document.createElement('a');
    a.download='S9_CarCare_'+String(car().plate||'').replace(/\\s+/g,'')+'.png';
    a.href=cv.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
    toast('이미지가 저장되었습니다');
  }catch(e){ toast('저장 실패: 길게 눌러 이미지 저장을 이용해주세요'); }
}

/* ═══ 정비이력 AI 자동입력 ═══ */
/* ── AI 인식 프롬프트 v2 ──
   인식이 틀리는 사례가 나오면 아래 [동의어], [규칙], [예시]에 그 사례를 추가하세요.
   예시를 늘리는 것이 사실상의 "학습"입니다. */
var PROMPT=[
'당신은 한국 자동차 정비 영수증 판독 전문가입니다. 이미지(정비 영수증, 견적서, 명세서, 문자내역, 정비앱 화면)에서 정비 기록을 추출합니다.',
'반드시 아래 JSON만 출력하세요. 설명·마크다운·백틱 금지.',
'{"records":[{"date":"YYYY-MM-DD 또는 null","km":숫자 또는 null,"items":[{"name":"원문 그대로의 항목명","cat":"카테고리ID 또는 null"}]}]}',
'',
'[카테고리ID와 동의어] 각 정비 항목을 아래 ID 중 하나로 분류(cat). 해당 없으면 null.',
'- eo: 엔진오일, 오일필터, 엔진O/L, E/G오일, 엔진오일교환, 오일에레멘트, 합성유, 5W30 등 오일 규격만 적힌 경우 포함',
'- ac: 에어컨필터, 캐빈필터, 히터필터, 향균/항균필터, 콤비필터',
'- tr: 타이어 위치교환, 로테이션, 타이어교환·펑크수리도 tr',
'- bp: 브레이크패드, 라이닝, 브레이크디스크, 패드교환',
'- bf: 브레이크액, 브레이크오일, 브레이크플루이드, DOT3/DOT4',
'- ff: 연료필터, 연료휠타(주로 디젤)',
'- ik: 흡기클리닝, 흡기세척, 인테이크클리닝, 흡기라인클리닝',
'- ij: 인젝터클리닝, 인젝터세척, 인젝터크리닝',
'- eg: EGR쿨러클리닝, EGR클리닝, 이지알쿨러, EGR세척',
'- dp: DPF클리닝, DPF세척, 매연필터클리닝, 매연저감장치, 디피에프',
'- mo: 미션오일, 미숀오일, 변속기오일, ATF, CVT오일, 오토미션오일',
'- go: 기어오일, 수동미션오일, 수동변속기오일',
'- ro: 감속기오일(전기차)',
'- df: 디퍼런셜오일, 데후오일, 데프오일, 트랜스퍼오일, 액슬오일',
'- co: 냉각수, 부동액, 쿨런트, LLC',
'- sp: 점화플러그, 플러그, 점화코일과 함께 교환된 플러그',
'주의: 와이퍼, 배터리, 벨트, 에어클리너(엔진 에어필터), 하체수리, 판금도색 등 위 목록에 없는 작업은 cat:null로 두되 name에는 기록.',
'',
'[km 판독 규칙]',
'- "주행거리", "누적거리", "KM", "㎞" 라벨 옆 숫자가 km. 쉼표 제거 후 숫자만 (예: "123,456km" → 123456).',
'- 금액(원, ₩), 전화번호(010-, 02-), 차량번호, 부품단가와 절대 혼동하지 말 것. 금액은 보통 천원 단위 쉼표+원 표기.',
'- 승용차 주행거리는 보통 1,000~400,000 범위. 이 범위를 크게 벗어나면 null.',
'- 주행거리 표기가 아예 없으면 null. 추측 금지.',
'',
'[날짜 판독 규칙]',
'- "정비일", "작성일", "출고일", "일자" 우선. 2024.5.3 / 24-05-03 / 2024년5월3일 → 모두 YYYY-MM-DD로 변환.',
'- 두자리 연도는 20XX로 해석. 날짜가 없으면 null.',
'',
'[기타 규칙]',
'- 영수증이 여러 건(여러 날짜)이면 records에 각각 분리.',
'- 항목명이 흐려도 문맥상 유추 가능하면 분류하고, 정말 불확실하면 cat:null.',
'- 부품과 공임이 같은 작업으로 나뉘어 적혀 있으면 하나의 항목으로 합침 (예: "엔진오일" + "오일교환공임" → eo 하나).',
'',
'[예시] 입력: "◆◆카센터 / 2024.11.02 / 주행 87,450km / 엔진오일(합성) 45,000 / 오일휠타 8,000 / 흡기클리닝 120,000 / 와이퍼(운) 9,000"',
'출력: {"records":[{"date":"2024-11-02","km":87450,"items":[{"name":"엔진오일(합성)+오일휠타","cat":"eo"},{"name":"흡기클리닝","cat":"ik"},{"name":"와이퍼(운)","cat":null}]}]}'
].join('\\n');

/* 사진 전처리: 너무 큰 사진은 긴 변 1800px로 축소 + JPEG 변환 (인식 안정 + 용량 절감) */
function prepImage(file){
  return new Promise(function(res,rej){
    var r=new FileReader();
    r.onerror=rej;
    r.onload=function(){
      var img=new Image();
      img.onerror=function(){ res({data:String(r.result).split(',')[1], mt:file.type}); };
      img.onload=function(){
        try{
          var max=1800, w=img.width, h=img.height;
          if(w<=max&&h<=max&&file.type==='image/jpeg'){
            res({data:String(r.result).split(',')[1], mt:file.type}); return;
          }
          var sc=Math.min(1,max/Math.max(w,h));
          var cv=document.createElement('canvas');
          cv.width=Math.round(w*sc); cv.height=Math.round(h*sc);
          cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
          var url=cv.toDataURL('image/jpeg',0.88);
          res({data:url.split(',')[1], mt:'image/jpeg'});
        }catch(e){ res({data:String(r.result).split(',')[1], mt:file.type}); }
      };
      img.src=String(r.result);
    };
    r.readAsDataURL(file);
  });
}

async function recognize(files){
  if(!car())return toast('먼저 차량번호를 조회하세요');
  /* 호출 대상 결정: 프록시 주소 > 아티팩트 직접 호출 > 미설정 안내 */
  var endpoint = S9_AI_ENDPOINT ? S9_AI_ENDPOINT : (IN_ARTIFACT ? 'https://api.anthropic.com/v1/messages' : '');
  if(!endpoint){
    q('careResult').innerHTML='<div style="border:1.5px solid #F4D9A6;background:#FFFBF2;border-radius:12px;padding:12px;font-size:12.5px;color:#B54708;line-height:1.7;margin-top:8px">'+
      '⚙️ <b>AI 인식 준비 중입니다</b><br>홈페이지에서 AI 자동입력을 사용하려면 관리자가 AI 중계 서버(프록시) 연결을 완료해야 합니다.'+
      '<br><span style="color:var(--s9-sub)">지금은 아래 <b>소모품별 마지막 교체 주행거리</b>에 직접 입력해 주시면 동일하게 관리됩니다.</span></div>';
    return;
  }
  var imgs=[];
  for(var i=0;i<files.length;i++){
    var f=files[i];
    if(!f.type||f.type.indexOf('image/')!==0)continue;
    imgs.push(await prepImage(f));
  }
  if(!imgs.length)return toast('이미지 파일을 올려주세요');
  q('careDrop').style.display='none'; q('careLoad').style.display='block'; q('careResult').innerHTML='';
  try{
    var content=imgs.map(function(i){return {type:'image',source:{type:'base64',media_type:i.mt,data:i.data}};});
    content.push({type:'text',text:PROMPT});
    var rs=await fetch(endpoint,{method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:2000,messages:[{role:'user',content:content}]})});
    var d=await rs.json();
    if(!d.content)throw new Error((d.error&&d.error.message)||'AI 응답 오류');
    var tx=d.content.map(function(c){return c.text||'';}).join('').replace(/\`\`\`json|\`\`\`/g,'').trim();
    var parsed=JSON.parse(tx);
    await applyRecs(parsed.records||[]);
  }catch(e){
    var msg=String(e&&e.message||e);
    if(/failed to fetch|networkerror|load failed/i.test(msg)){
      msg='AI 서버에 연결하지 못했습니다. 프록시 주소(S9_AI_ENDPOINT) 설정과 허용 도메인(ALLOWED_ORIGINS)을 확인해 주세요.';
    }
    q('careResult').innerHTML='<div style="border:1.5px solid #F1B9B4;background:#FFF6F5;border-radius:12px;padding:12px;font-size:12.5px;color:#B42318;line-height:1.6;margin-top:8px">⚠️ 인식 실패: '+esc(msg)+'<br><span style="color:var(--s9-sub)">사진이 선명한지 확인 후 다시 시도하거나, 아래에서 직접 입력해 주세요.</span></div>';
  }finally{
    q('careLoad').style.display='none'; q('careDrop').style.display='block'; q('careImg').value='';
  }
}

async function applyRecs(recs){
  var c=car(); var hit=[]; var maxKm=0;
  recs.forEach(function(r){
    var km=+r.km||0; if(km>maxKm)maxKm=km;
    var names=[];
    (r.items||[]).forEach(function(it){
      /* AI가 분류한 카테고리(cat) 우선, 없으면 키워드 매칭 보조 */
      var id=null;
      if(it.cat){ CONS.some(function(x){if(x.id===it.cat){id=x.id;return true;}return false;}); }
      if(!id)id=matchCons(it.name);
      names.push({n:it.name,c:id||null});   /* 태그형 표시를 위한 구조 저장 */
      if(!id||!km)return;
      var curLast=+c.last[id]||0;
      if(km>=curLast){
        c.last[id]=km;
        var found=null; CONS.some(function(x){if(x.id===id){found=x;return true;}return false;});
        hit.push({name:found?found.name:'',km:km});
      }
    });
    if(names.length){ c.logs.unshift({date:r.date||today(), km:km||null, items:names, src:'ai'}); }
  });
  c.logs=c.logs.slice(0,100);
  if(maxKm>(+c.km||0))c.km=maxKm;
  await persist(); renderAll();
  if(!hit.length){
    q('careResult').innerHTML='<div style="border:1.5px solid #F4D9A6;background:#FFFBF2;border-radius:12px;padding:12px;font-size:12.5px;color:#B54708;line-height:1.6;margin-top:8px">인식은 했지만 소모품 목록과 일치하는 항목 또는 주행거리를 찾지 못했습니다. 정비이력에는 기록했으니, 마지막 교체 주행거리는 아래에서 직접 입력해 주세요.</div>';
    return;
  }
  q('careResult').innerHTML='<div style="border:1.5px solid #C9F0DA;background:#F0FDF5;border-radius:12px;padding:12px;font-size:12.5px;color:#087443;line-height:1.7;margin-top:8px">'+
    '✅ <b>자동 입력 완료</b><br>'+hit.map(function(h){return '· '+esc(h.name)+' — '+fmt(h.km)+' km';}).join('<br>')+
    '<br><span style="color:var(--s9-sub)">정비이력에도 기록되었습니다. 잘못 인식된 값은 아래에서 수정할 수 있습니다.</span></div>';
  toast('정비 내역이 자동 입력되었습니다');
}

/* ═══ 이벤트 위임 (인라인 onclick 미사용) ═══ */
ROOT.addEventListener('click',function(e){
  var t=e.target.closest ? e.target.closest('[data-act],[data-cond],[data-plate],[data-dellog],[data-editlog]') : null;
  if(!t||!ROOT.contains(t))return;
  if(t.hasAttribute('data-plate')){ q('plateIn').value=t.getAttribute('data-plate'); lookup(); return; }
  if(t.hasAttribute('data-cond')){
    car().cond=t.getAttribute('data-cond'); car().condLocked=true;
    persist(); renderAll(); return;
  }
  if(t.hasAttribute('data-editlog')){ editIdx=+t.getAttribute('data-editlog'); renderLogs(); return; }
  if(t.hasAttribute('data-dellog')){
    var di=+t.getAttribute('data-dellog');
    if(editIdx===di)editIdx=null; else if(editIdx!=null&&di<editIdx)editIdx--;
    car().logs.splice(di,1);
    persist(); renderAll(); return;
  }
  var act=t.getAttribute('data-act');
  if(act==='lookup')lookup();
  else if(act==='regPw')regPw();
  else if(act==='chkPw')chkPw();
  else if(act==='forgotPw')showPwBox('reset1');
  else if(act==='backVerify')showPwBox('verify');
  else if(act==='resetReq')resetReq();
  else if(act==='resetConfirm')resetConfirm();
  else if(act==='saveContact')saveContact();
  else if(act==='showBrag')showBrag();
  else if(act==='hideBrag')hideBrag();
  else if(act==='dlCard')dlCard();
  else if(act==='dlPdf')dlPdf();
  else if(act==='saveLog')saveLogEdit();
  else if(act==='cancelLog'){ editIdx=null; renderLogs(); }
  else if(act==='switchCar')switchCar();
  else if(act==='pickImg')q('careImg').click();
  else if(act==='pickCam')q('careCam').click();
  else if(act==='setKm'){
    var k=+q('careKm').value||0; if(!k)return toast('주행거리를 입력하세요');
    car().km=k; persist(); renderAll(); toast('주행거리가 저장되었습니다');
  }
});
/* 비밀번호 입력칸에서 Enter로 진행 */
ROOT.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;
  var id=e.target&&e.target.id;
  if(id==='s9-pw1'||id==='s9-pw2'||id==='s9-rstCode'){
    e.preventDefault();
    if(q('rstCode'))resetConfirm();
    else if(q('pw2'))regPw();
    else chkPw();
  }
});
ROOT.addEventListener('change',function(e){
  var t=e.target;
  if(t.hasAttribute('data-set')){ car()[t.getAttribute('data-set')]=t.value; persist(); renderAll(); return; }
  if(t.hasAttribute('data-last')){
    var v=t.value; car().last[t.getAttribute('data-last')]=(v===''?'':(+v||0));
    persist(); renderAll(); return;
  }
  if(t.id==='s9-careImg'||t.id==='s9-careCam'){ recognize(Array.prototype.slice.call(t.files)); t.value=''; }
});
q('plateIn').addEventListener('keydown',function(e){ if(e.key==='Enter'){e.preventDefault();lookup();} });
document.addEventListener('paste',function(e){
  if(!cur)return;
  var fs=[]; var cf=(e.clipboardData&&e.clipboardData.files)||[];
  for(var i=0;i<cf.length;i++){ if(cf[i].type.indexOf('image/')===0)fs.push(cf[i]); }
  if(fs.length)recognize(fs);
});

function toast(m){
  var t=q('toast'); t.textContent=m; t.classList.add('on');
  clearTimeout(toast._t); toast._t=setTimeout(function(){t.classList.remove('on');},2200);
}

if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',boot); } else { boot(); }
})();
</script>`;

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
