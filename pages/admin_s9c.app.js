/* ═══════════════════════════════════════════════════════════
   S9 MOTORS 관리자 페이지 (설문 결과 전체 보기) — s9c-admin.js  v1
   ───────────────────────────────────────────────────────────
   고객방문 설문 결과를 한곳에서 봅니다: 전체 표 · 검색/필터 · 통계 · 설문 상세 · CSV · 점검 시작.
   · 설문은 Supabase 의 설문 보관함(s9_surveys)에서 읽습니다. 보관함은 공개 키로 열리지 않고,
     접속 코드를 서버(함수 s9c_admin_surveys)가 확인한 뒤에만 내려줍니다.
   · 화면은 Shadow DOM 안에 그려 아임웹 사이트 CSS 와 서로 영향을 주지 않습니다. 전역 변수 없음.

   [설치 — 최초 1회]
   ① 이 파일을 Supabase Storage → vehicle-reports/app/ 에 업로드 (파일 이름 s9c-admin.js)
   ② 아임웹 페이지 s9c.co.kr/admin_s9c 에 HTML 위젯을 추가하고 아래 두 줄 입력:

   <div id="s9admin" style="min-height:70vh">관리자 페이지를 불러오는 중...</div>
   <script src="https://sdzcpjogqvhqkrbvzoxx.supabase.co/storage/v1/object/public/vehicle-reports/app/s9c-admin.js?v=1"></script>

   [고칠 때] 파일을 같은 이름으로 다시 올리고, 위 주소 끝의 ?v= 숫자를 하나 올립니다.
   ═══════════════════════════════════════════════════════════ */
(function(){
'use strict';

/* ───────────── 설정 (다른 S9 페이지와 같은 프로젝트·공개 키) ───────────── */
var SUPA_URL = 'https://sdzcpjogqvhqkrbvzoxx.supabase.co';
var SUPA_KEY = 'sb_publishable_LyJzLPc51UEWHtPtLJqqIg_ugA1D_78';
var KM_CHECK_URL = 'https://s9c.co.kr/km_check';
var HANDOFF_KEY  = 's9-kmcheck-handoff';   // 고객방문 → 점검 인계 키 (고객방문·점검 파일과 같은 계약)
var SESSION_KEY  = 's9admin-session';      // 이 탭에서만 유지되는 접속 상태 (접속 코드 원문은 저장하지 않음)
var PAGE_SIZE    = 100;

var host = document.getElementById('s9admin');
if(!host) return;
if(host.shadowRoot || host.getAttribute('data-s9admin')) return;   // 스크립트가 두 번 불려도 한 번만 그린다
host.setAttribute('data-s9admin','1');

/* ───────────── 설문 정의 — 고객방문(v10)의 Q · diagnose 와 반드시 같아야 한다 ─────────────
   응답은 선택지 번호로 저장되므로, 문항 순서나 선택지를 바꿀 때는 고객방문 파일과 함께 바꾼다. */
var Q = [
 {t:"S9모터스를 어떻게 알고 방문하셨나요?",
  o:["지인 소개","인터넷 검색 · SNS","지나가다 간판 보고","이전에 방문한 적 있음"]},
 {t:"차량 주차 환경은 어떤가요?",
  o:["실내 주차","실외 주차"]},
 {t:"주로 어떤 도로를 운행하시나요?",
  o:["시내 위주 (짧은 거리·잦은 정차)","고속도로 위주 (장거리)","시내·고속 반반"]},
 {t:"가장 최근에 받은 차량 점검은 무엇인가요?",
  o:["소모품 교환 (오일·타이어 등)","큰 정비 (엔진·미션 등 주요 수리)","잘 기억나지 않음"]},
 {t:"이 차량, 앞으로 어떻게 운행하실 계획인가요?",
  o:["오래 관리하며 탈 예정","당분간만 운행 (교체·매각 예정)"]},
 {t:"차량 용도를 알려주세요.",
  o:["개인 차량","회사(업무용) 차량"]},
 {t:"차량 정비 관련 결정은 누가 하시나요?",
  o:["제가 직접 결정합니다","결정하시는 다른 분이 계십니다"]},
 {t:"S9모터스까지 거리는 어느 정도인가요? (집 기준)",
  o:["10분 이내","10~30분","30분~1시간","1시간 이상"]},
 {t:"중요 전달사항 또는 점검 요청사항이 있으신가요?",
  o:["없음","소음","누유","관리 요청","경고등 점등","기타 (상담 시 말씀해 주세요)"]}
];
var Q_SHORT = ['방문 경로','주차 환경','주 운행 도로','최근 점검','운행 계획','차량 용도','정비 결정','방문 거리 (집 기준)','중요 전달사항 · 점검 요청사항'];
var REQ_I = 8;   // 점검 요청사항 문항 번호

function diagnose(a){
  a = a || [];
  var longTerm=a[4]===0, self=a[6]===0;
  var city=a[2]===0, hwy=a[2]===1, mixed=a[2]===2;
  var outdoor=a[1]===1, indoor=a[1]===0, biz=a[5]===1;
  var type, body, recos=[];
  if(longTerm && self){type="장기관리 · 직접결정형";
    body="차량을 오래 타실 계획이고 정비 결정도 직접 하시는 오너 드라이버입니다. 소모품 교환 주기를 정확히 지키면 10년 이상도 큰 고장 없이 운행할 수 있는 유형입니다.";}
  else if(longTerm && !self){type="장기관리 · 위탁결정형";
    body="차량은 오래 타실 계획이지만 정비 결정은 다른 분이 하시는 유형입니다. 상담·견적은 의사결정자분과 함께 진행하며, 정기점검 패키지로 관리 부담 없이 차량 상태를 유지하는 방식을 추천드립니다.";}
  else if(!longTerm && self){type="단기운행 · 실속형";
    body="당분간만 운행하실 계획이므로 과잉 정비 없이 안전에 직결되는 항목 위주의 실속 있는 관리가 적합합니다. 매각 시 감가에 영향을 주는 항목만 선별해 관리하시면 좋습니다.";}
  else{type="단기운행 · 최소관리형";
    body="교체·매각 전까지 필수 안전 항목만 관리하시면 되는 유형입니다. 정비 결정은 의사결정자분과 상의해 브레이크·타이어 등 안전 필수 항목만 점검해 드리겠습니다.";}
  if(city) recos.push(["시내 주행 위주 → 소모품 조기 교환 + 연식 기준 관리","짧은 거리·잦은 정차는 가혹 조건으로, 평균 교환 주기(km)를 표준보다 20~30% 앞당겨 관리하는 것이 좋습니다. 또한 주행거리가 적어도 연식이 지나면 반드시 해야 하는 관리 항목이 있으므로, 거리 기준과 함께 기간(연식) 기준 점검도 챙기는 것이 중요합니다."]);
  if(hwy) recos.push(["고속 주행 위주 → 타이어·브레이크 집중 점검","고속 장거리 운행은 타이어 마모와 브레이크 부하가 큽니다. 편마모와 패드 잔량을 정기 확인하세요."]);
  if(mixed) recos.push(["시내·고속 혼합 주행 → 표준 주기 관리 + 환절기 점검","시내와 고속을 고루 운행하시므로 표준 교환 주기를 기준으로 관리하되, 여름·겨울 환절기에 냉각수·배터리·타이어 상태를 함께 점검하면 좋습니다."]);
  if(outdoor) recos.push(["실외 주차 → 썬루프 배수구·에어컨필터·배터리 관리","썬루프 차량은 배수구멍이 막히면 실내로 물이 유입될 수 있어 주기적인 배수구 점검이 필요합니다. 에어컨 필터는 관리 주기를 좀 더 신경 써서 앞당기는 것이 좋습니다. 배터리는 혹한기 외부 온도가 낮을 때 방전 위험이 커지므로, 겨울철 배터리 상태와 연료필터 관리가 중요합니다."]);
  if(indoor) recos.push(["실내 주차 → 타이어 공기압·배터리 월 1회 확인","실내 주차는 도장·고무류 노화가 적은 좋은 환경입니다. 다만 주행 빈도가 낮을수록 타이어 공기압 저하와 배터리 방전이 생기기 쉬우니 월 1회 확인을 권합니다."]);
  if(biz) recos.push(["업무용 차량 → 정비 이력 증빙 관리","법인 경비 처리를 위해 정비 명세서를 차량관리 수첩에 보관해 드립니다."]);
  if(a[3]===0) recos.push(["최근 소모품 교환 → 교환 이력 기록 · 다음 주기 안내","최근 교환한 소모품의 일자·주행거리를 기록해 두면 다음 교환 시기를 정확히 안내해 드릴 수 있습니다."]);
  if(a[3]===1) recos.push(["최근 큰 정비 이력 → 수리 부위 사후 점검","주요 수리 이후에는 관련 부위 재점검으로 상태가 안정적인지 확인하는 것이 좋습니다."]);
  if(a[3]===2) recos.push(["최근 점검 이력 불명 → 기본 종합점검 권장","마지막 점검 시점이 불확실하므로 오일류·하체·소모품 무료 기본 점검부터 시작하시길 권합니다."]);
  if(a[4]!=null){
    if(longTerm) recos.push(["장기 관리 → 주행거리·연식 기준 예방 정비","주행거리와 연식 기준의 정기점검 주기표에 따라 예방 정비를 진행하면 큰 고장 없이 오래 운행할 수 있습니다."]);
    else recos.push(["단기 운행 → 안전 필수 항목 위주 실속 관리","교체·매각 전까지는 브레이크·타이어·등화류 등 안전에 직결되는 항목만 선별해 관리하고, 감가에 영향을 주는 항목만 추가로 챙기시면 됩니다."]);
  }
  if(a[6]!=null){
    if(self) recos.push(["직접 결정 → 항목별 우선순위·견적 상세 안내","정비 항목을 긴급·권장·선택으로 나누어 우선순위와 예상 비용을 상세히 안내해 드립니다."]);
    else recos.push(["정비 의사결정자 별도 → 상담 시 동반 안내","정비 항목·견적 안내 시 결정하시는 분께 함께 전달드리면 진행이 빠릅니다."]);
  }
  if(a[7]===2||a[7]===3) recos.push(["원거리 방문 고객 → 방문 시 종합 점검 권장","자주 방문하기 어려운 거리이므로, 한 번 방문 시 소모품·점검 항목을 묶어서 진행하면 방문 횟수를 줄일 수 있습니다."]);
  else if(a[7]!=null) recos.push(["근거리 고객 → 소모품 교환 시기별 가벼운 방문 관리","가까운 거리이므로 소모품 교환 시기마다 부담 없이 방문해 점검하는 관리가 적합합니다."]);
  if(a[8]!=null&&a[8]>0){var req=Q[8].o[a[8]];recos.push(["점검 요청 접수: "+req+" → 우선 점검","고객님이 전달하신 「"+req+"」 관련 사항을 입고 시 우선적으로 확인해 드리겠습니다."]);}
  return {type:type, body:body, recos:recos};
}

/* ───────────── 공통 도우미 ───────────── */
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function norm(s){ return String(s==null?'':s).replace(/\s+/g,'').toLowerCase(); }   // 차량번호 비교: 공백 제거 + 소문자
function p2(n){ return String(n).padStart(2,'0'); }
function fmtDate(t){ if(!t) return '-'; var d=new Date(t);
  return d.getFullYear()+'.'+p2(d.getMonth()+1)+'.'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes()); }
function ymd(d){ return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); }
function fmtKm(v){ var d=String(v==null?'':v).replace(/[^\d]/g,''); return d?Number(d).toLocaleString('ko-KR')+' km':''; }
function num(n){ return Number(n||0).toLocaleString('ko-KR'); }
function pct(n,total){ return total?Math.round(n/total*100):0; }
/* 응답 번호: 그 문항의 선택지 범위 안에 있는 정수일 때만 인정한다 (아니면 -1) */
function ansIdx(r,i){ var a=r.answers?r.answers[i]:null; return (typeof a==='number'&&a%1===0&&a>=0&&a<Q[i].o.length)?a:-1; }
function ansLabel(r,i){ var a=ansIdx(r,i); return a<0?'-':Q[i].o[a]; }

function headers(){
  /* 공개 키(sb_…)는 apikey 만, 구형 키(eyJ…)일 때만 Authorization 을 더한다 */
  var h={apikey:SUPA_KEY,'Content-Type':'application/json'};
  if(SUPA_KEY.indexOf('eyJ')===0) h.Authorization='Bearer '+SUPA_KEY;
  return h;
}
function rpc(fn,body){
  return fetch(SUPA_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:headers(),body:JSON.stringify(body),cache:'no-store'})
    .then(function(res){ if(!res.ok) throw new Error('서버 응답 '+res.status); return res.json(); });
}
function sha256hex(s){
  if(!(window.crypto&&window.crypto.subtle&&window.TextEncoder)) return Promise.reject(new Error('NO_CRYPTO'));
  return window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(buf){
    return Array.prototype.map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2);}).join('');
  });
}
/* 접속 코드는 원문 대신 해시로 바꿔 보낸다 (서버는 이 값을 한 번 더 해시해 비교) */
function codeHash(code){ return sha256hex('s9admin|'+code); }
function sessGet(){ try{ return sessionStorage.getItem(SESSION_KEY)||''; }catch(e){ return ''; } }
function sessSet(v){ try{ v?sessionStorage.setItem(SESSION_KEY,v):sessionStorage.removeItem(SESSION_KEY); }catch(e){} }

/* ───────────── 화면 뼈대 (Shadow DOM — 사이트 CSS 와 격리) ───────────── */
var CSS = ''
+':host{all:initial;display:block}'
+'.s9a{--bg:#F2F5F3;--surface:#fff;--fg:#1B2A23;--muted:#5F6F67;--line:#DCE4DF;--line-soft:#EAF0EC;'
+'--brand:#0E2C20;--brand-2:#006039;--brand-dim:#9FBAAD;--gold:#A37E2C;--gold-ink:#7A5C14;--gold-soft:#F8F2E3;--series:#006039;'
+'--warn:#9A4407;--warn-soft:#FBEEDB;--bad:#B42318;--bad-soft:#FBE7E4;'
+'position:relative;max-width:1180px;margin:0 auto;font-family:"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;'
+'font-size:14px;line-height:1.55;color:var(--fg);background:var(--bg);word-break:keep-all;overflow-wrap:break-word;-webkit-text-size-adjust:100%}'
+'.s9a *{box-sizing:border-box;margin:0;padding:0}'
+'.s9a button,.s9a input,.s9a select{font:inherit;color:inherit}'
+'.s9a .mono{font-family:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}'
+'.s9a .band{background:var(--brand);color:#fff;padding:20px 20px 18px;display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap}'
+'.s9a .band .ttl{flex:1;min-width:220px}'
+'.s9a .eyebrow{font-family:"IBM Plex Mono",monospace;font-size:11px;letter-spacing:.26em;color:#D8B45E;font-weight:600}'
+'.s9a .band h1{font-size:21px;font-weight:700;margin-top:4px;line-height:1.3}'
+'.s9a .band .sub{font-size:12px;color:var(--brand-dim);margin-top:3px}'
+'.s9a .band .acts{display:flex;gap:8px;flex-wrap:wrap}'
+'.s9a .btn{border:1px solid var(--line);background:var(--surface);color:var(--fg);border-radius:9px;padding:9px 14px;font-weight:700;font-size:13px;cursor:pointer;line-height:1.2;white-space:nowrap}'
+'.s9a .btn:disabled{opacity:.5;cursor:default}'
+'.s9a .btn.pri{background:var(--brand-2);border-color:var(--brand-2);color:#fff}'
+'.s9a .btn.dark{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);color:#fff}'
+'.s9a .btn:focus-visible,.s9a input:focus-visible,.s9a select:focus-visible,.s9a tr:focus-visible,.s9a summary:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'
+'.s9a .wrap{padding:16px 16px 40px;display:flex;flex-direction:column;gap:16px}'
+'.s9a .card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px}'
+'.s9a h2{font-size:15px;font-weight:700;line-height:1.3}'
+'.s9a h2 small{font-size:12px;font-weight:400;color:var(--muted);margin-left:8px}'
+'.s9a .msg{font-size:13px;margin-top:10px;min-height:20px}'
+'.s9a .msg.err{color:var(--bad)}.s9a .msg.ok{color:var(--brand-2)}'
/* 로그인 */
+'.s9a .login{max-width:380px;margin:36px auto;display:flex;flex-direction:column;gap:10px}'
+'.s9a .login p{font-size:13px;color:var(--muted)}'
+'.s9a input[type=password],.s9a input[type=text],.s9a input[type=search],.s9a input[type=date],.s9a select{width:100%;padding:10px 12px;border:1.5px solid var(--line);border-radius:9px;background:#fff;font-size:14px}'
+'.s9a input:focus,.s9a select:focus{border-color:var(--brand-2)}'
/* 필터 줄 */
+'.s9a .filters{display:flex;gap:8px;flex-wrap:wrap;align-items:center}'
+'.s9a .filters .f-q{flex:2 1 220px}.s9a .filters .f-s{flex:1 1 140px}.s9a .filters .f-d{flex:0 1 150px}'
+'.s9a .filters label.chk{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted);cursor:pointer;white-space:nowrap}'
+'.s9a .filters label.chk input{width:16px;height:16px;accent-color:var(--brand-2)}'
/* 수치 타일 */
+'.s9a .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}'
+'.s9a .kpi{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:13px 14px 12px;min-width:0}'
+'.s9a .kpi .lab{font-size:12px;color:var(--muted)}'
+'.s9a .kpi .val{font-size:27px;font-weight:700;line-height:1.15;margin-top:3px;font-family:"IBM Plex Sans KR",sans-serif;font-variant-numeric:tabular-nums}'
+'.s9a .kpi .val small{font-size:13px;font-weight:500;color:var(--muted);margin-left:3px}'
+'.s9a .kpi .sub{font-size:11.5px;color:var(--muted);margin-top:2px}'
/* 차트: 한 가지 색 막대, 값은 막대 끝에, 눈금선 없음 */
+'.s9a .charts{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
+'.s9a .qgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}'
+'.s9a .ch-t{font-size:13px;font-weight:700;margin-bottom:10px}'
+'.s9a .ch-t small{font-weight:400;color:var(--muted);margin-left:6px;font-size:11.5px}'
+'.s9a .bars{display:flex;flex-direction:column;gap:7px}'
+'.s9a .brow{display:grid;grid-template-columns:minmax(84px,38%) 1fr;gap:10px;align-items:center}'
+'.s9a .brow .bl{font-size:12.5px;color:var(--fg);line-height:1.35}'
+'.s9a .brow .bt{display:flex;align-items:center;gap:6px;min-width:0;border-left:1px solid var(--line)}'
+'.s9a .bar{height:14px;border-radius:0 4px 4px 0;background:var(--series);flex:none;min-width:0}'
+'.s9a .bar.zero{width:0}'
+'.s9a .brow .bv{font-size:12px;white-space:nowrap}'
+'.s9a .brow .bv i{font-style:normal;color:var(--muted);margin-left:3px}'
+'.s9a .cols{display:flex;align-items:flex-end;gap:2px;height:150px;border-bottom:1px solid var(--line);padding:0 4px}'
+'.s9a .colw{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}'
+'.s9a .colw .cv{font-size:12px;margin-bottom:3px}'
+'.s9a .col{width:100%;max-width:24px;border-radius:4px 4px 0 0;background:var(--series)}'
+'.s9a .colx{display:flex;gap:2px;padding:5px 4px 0}'
+'.s9a .colx span{flex:1;text-align:center;font-size:11.5px;color:var(--muted);min-width:0;line-height:1.3}'
+'.s9a .colx span i{display:block;font-style:normal;font-size:10.5px}'
+'.s9a .tip{position:absolute;z-index:5;pointer-events:none;background:var(--brand);color:#fff;border-radius:8px;padding:6px 9px;font-size:12px;line-height:1.4;max-width:240px;box-shadow:0 4px 14px rgba(14,44,32,.25)}'
+'.s9a .tip b{display:block;font-size:13px}'
+'.s9a .tip[hidden]{display:none}'
/* 표 */
+'.s9a .tbl-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--surface)}'
+'.s9a table{width:100%;border-collapse:collapse;font-size:13.5px;min-width:820px}'
+'.s9a th{position:sticky;top:0;background:#F7FAF8;text-align:left;font-size:12px;font-weight:700;color:var(--muted);padding:10px 12px;border-bottom:1px solid var(--line);white-space:nowrap}'
+'.s9a th button{border:0;background:none;font-weight:700;color:var(--muted);cursor:pointer;padding:0}'
+'.s9a th button .ar{margin-left:4px;color:var(--brand-2)}'
+'.s9a td{padding:10px 12px;border-bottom:1px solid var(--line-soft);vertical-align:middle}'
+'.s9a tbody tr{cursor:pointer}'
+'.s9a tbody tr:hover{background:#F7FAF8}'
+'.s9a tbody tr:last-child td{border-bottom:0}'
+'.s9a td.plate{font-weight:700;white-space:nowrap}'
+'.s9a td.dt,.s9a td.km{white-space:nowrap;color:var(--muted)}'
+'.s9a .tag{display:inline-block;font-size:11.5px;font-weight:700;border-radius:99px;padding:2px 9px;white-space:nowrap;background:var(--line-soft);color:var(--muted)}'
+'.s9a .tag.req{background:var(--warn-soft);color:var(--warn)}'
+'.s9a .tag.rev{background:var(--gold-soft);color:var(--gold-ink);margin-left:6px}'
+'.s9a .tfoot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px}'
+'.s9a .tfoot .cnt{flex:1;font-size:12.5px;color:var(--muted)}'
+'.s9a .empty{padding:36px 16px;text-align:center;color:var(--muted);font-size:13.5px}'
/* 상세 */
+'.s9a .dgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:10px;overflow:hidden;margin-top:12px}'
+'.s9a .dgrid div{background:var(--surface);padding:9px 12px;min-width:0}'
+'.s9a .dgrid span{display:block;font-size:11.5px;color:var(--muted)}'
+'.s9a .dgrid b{display:block;font-size:15px;font-weight:700;margin-top:1px}'
+'.s9a .typeband{margin-top:12px;background:var(--gold-soft);border-left:4px solid var(--gold);border-radius:0 10px 10px 0;padding:12px 14px}'
+'.s9a .typeband .lab{font-size:11.5px;color:var(--gold-ink);font-weight:700}'
+'.s9a .typeband b{display:block;font-size:17px;margin-top:2px}'
+'.s9a .typeband p{font-size:13.5px;margin-top:6px;line-height:1.65}'
+'.s9a .two{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}'
+'.s9a .reco{border-left:3px solid var(--gold);padding:1px 0 1px 11px;margin-top:10px}'
+'.s9a .reco b{display:block;font-size:13.5px}'
+'.s9a .reco span{display:block;font-size:12.5px;color:var(--muted);line-height:1.55;margin-top:1px}'
+'.s9a .qa{display:flex;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line);font-size:13px}'
+'.s9a .qa:last-child{border-bottom:0}'
+'.s9a .qa .q{flex:1;color:var(--muted)}.s9a .qa .a{font-weight:700;text-align:right;max-width:52%}'
+'.s9a .qa .a.req{color:var(--warn)}'
+'.s9a .hist{display:flex;flex-direction:column;gap:6px;margin-top:10px}'
+'.s9a .hist button{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:9px;padding:8px 12px;cursor:pointer;font-size:13px}'
+'.s9a .hist button[aria-current=true]{border-color:var(--brand-2);background:#F2F8F5;cursor:default}'
+'.s9a .dacts{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}'
+'.s9a .notice{border-color:var(--gold);background:var(--gold-soft)}'
+'.s9a .notice p{font-size:13px;margin-top:4px}'
+'.s9a .notice .dacts{margin-top:12px}'
+'.s9a details.set{background:var(--surface);border:1px solid var(--line);border-radius:12px}'
+'.s9a details.set summary{cursor:pointer;padding:12px 16px;font-size:13px;font-weight:700;color:var(--muted)}'
+'.s9a details.set .in{padding:0 16px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}'
+'.s9a details.set .in input{flex:1 1 170px}'
+'@media (max-width:860px){.s9a .kpis{grid-template-columns:1fr 1fr}.s9a .charts{grid-template-columns:1fr}.s9a .qgrid{grid-template-columns:1fr 1fr}.s9a .dgrid{grid-template-columns:1fr 1fr}.s9a .two{grid-template-columns:1fr}}'
+'@media (max-width:540px){.s9a .qgrid{grid-template-columns:1fr}.s9a .band h1{font-size:19px}'
+'.s9a input[type=password],.s9a input[type=text],.s9a input[type=search],.s9a input[type=date],.s9a select{font-size:16px}}'
+'@media (prefers-reduced-motion:reduce){.s9a *{transition:none!important}}';

host.textContent='';
var root = host.attachShadow ? host.attachShadow({mode:'open'}) : host;
var st = document.createElement('style'); st.textContent = CSS; root.appendChild(st);
var app = document.createElement('div'); app.className = 's9a'; root.appendChild(app);

/* 글꼴은 문서에 한 번만 불러온다 (Shadow DOM 안에서도 적용됨). 검색 로봇에는 노출하지 않는다. */
if(!document.querySelector('link[href*="IBM+Plex+Sans+KR"]')){
  var lk=document.createElement('link'); lk.rel='stylesheet';
  lk.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500;600&display=swap';
  document.head.appendChild(lk);
}
if(!document.querySelector('meta[name="robots"]')){
  var mt=document.createElement('meta'); mt.name='robots'; mt.content='noindex,nofollow'; document.head.appendChild(mt);
}

/* ───────────── 상태 ───────────── */
var S = {
  h:'', rows:[], byPlate:Object.create(null), loadedAt:null, busy:false, mustChange:false,
  f:{q:'', period:'all', from:'', to:'', type:'', req:'', revisit:false},
  sort:{key:'ts', dir:-1}, shown:PAGE_SIZE, view:[], detailId:null, scrollY:0
};
function $(sel){ return app.querySelector(sel); }
/* 차량번호·유형처럼 사람이 적은 글자를 키로 쓰는 사전 — constructor, __proto__ 같은 값이 와도 안전하도록 원형 없는 객체를 쓴다 */
function dict(){ return Object.create(null); }

/* ───────────── 데이터 ───────────── */
function prepRows(list){
  var by=dict();
  var rows=(list||[]).map(function(r){
    var o={id:r.id, ts:r.ts, plate:r.plate||'', name:r.name||'', phone:r.phone||'', brand:r.brand||'', model:r.model||'',
      km:r.km==null?'':String(r.km), gender:r.gender||'', age:r.age||'', answers:Array.isArray(r.answers)?r.answers:[], type:r.type||'',
      body:r.body||'', recos:Array.isArray(r.recos)?r.recos:[]};
    o._t=Date.parse(o.ts)||0;
    o._pn=norm(o.plate);
    o._veh=[o.brand,o.model].filter(Boolean).join(' ');
    o._q=norm([o.plate,o.name,o.phone,o.brand,o.model].join('|'));
    o._kmn=Number(String(o.km).replace(/[^\d]/g,''))||0;
    o._req=Math.max(0,ansIdx(o,REQ_I));          // 0 = 요청 없음, 1 이상 = 요청 선택지 번호
    if(o._pn) (by[o._pn]=by[o._pn]||[]).push(o);     // 차량번호가 비어 있으면 묶지 않는다
    return o;
  });
  Object.keys(by).forEach(function(k){ by[k].sort(function(a,b){return b._t-a._t;}); });
  S.rows=rows; S.byPlate=by;
}
function loadSurveys(h){
  return rpc('s9c_admin_surveys',{p_h:h}).then(function(d){
    if(!d||!d.ok){ var e=new Error(d&&d.error||'bad'); e.code=d&&d.error||'bad'; throw e; }
    prepRows(d.surveys); S.loadedAt=new Date(); S.h=h; S.mustChange=!!d.must_change; sessSet(h);
  });
}
function periodRange(){
  var f=S.f, now=new Date(), a=null, b=null;
  var day0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(), DAY=86400000;
  if(f.period==='today'){ a=day0; b=day0+DAY; }
  else if(f.period==='d7'){ a=day0-6*DAY; b=day0+DAY; }
  else if(f.period==='d30'){ a=day0-29*DAY; b=day0+DAY; }
  else if(f.period==='month'){ a=new Date(now.getFullYear(),now.getMonth(),1).getTime(); b=new Date(now.getFullYear(),now.getMonth()+1,1).getTime(); }
  else if(f.period==='prev'){ a=new Date(now.getFullYear(),now.getMonth()-1,1).getTime(); b=new Date(now.getFullYear(),now.getMonth(),1).getTime(); }
  else if(f.period==='custom'){
    if(f.from){ var x=f.from.split('-'); a=new Date(+x[0],+x[1]-1,+x[2]).getTime(); }
    if(f.to){ var y=f.to.split('-'); b=new Date(+y[0],+y[1]-1,+y[2]).getTime()+DAY; }
  }
  return [a,b];
}
function applyFilter(){
  var f=S.f, q=norm(f.q), pr=periodRange();
  var v=S.rows.filter(function(r){
    if(q && r._q.indexOf(q)<0) return false;
    if(pr[0]!=null && r._t<pr[0]) return false;
    if(pr[1]!=null && r._t>=pr[1]) return false;
    if(f.type && r.type!==f.type) return false;
    if(f.req==='any' && !r._req) return false;
    if(f.req==='none' && r._req) return false;
    if(/^\d+$/.test(f.req) && r._req!==+f.req) return false;
    if(f.revisit && (S.byPlate[r._pn]||[]).length<2) return false;
    return true;
  });
  var k=S.sort.key, d=S.sort.dir;
  v.sort(function(a,b){
    var x,y;
    if(k==='ts'){ x=a._t; y=b._t; }
    else if(k==='km'){ x=a._kmn; y=b._kmn; }
    else { x=String(a[k]||''); y=String(b[k]||''); return x.localeCompare(y,'ko')*d || (b._t-a._t); }
    return (x-y)*d || (b._t-a._t);
  });
  S.view=v;
}

/* ───────────── 로그인 화면 ───────────── */
function renderLogin(msg){
  app.innerHTML=''
  +'<div class="band"><div class="ttl"><div class="eyebrow">S9 MOTORS · ADMIN</div><h1>관리자 페이지</h1>'
  +'<div class="sub">고객방문 설문 결과 전체 보기</div></div></div>'
  +'<div class="wrap"><div class="card login">'
  +'<h2>접속 코드</h2><p>담당자만 볼 수 있는 화면입니다. 접속 코드를 입력해 주세요.</p>'
  +'<input type="password" data-el="code" autocomplete="off" placeholder="접속 코드" aria-label="접속 코드">'
  +'<button class="btn pri" type="button" data-act="login">접속</button>'
  +'<div class="msg err" data-el="lmsg" role="alert"></div>'
  +'</div></div>';
  if(msg) $('[data-el="lmsg"]').textContent=msg;
  var c=$('[data-el="code"]'); if(c) try{ c.focus(); }catch(e){}
}
function loginError(e){
  if(e&&e.code==='locked') return '여러 번 틀려 잠겼습니다. 5분 뒤에 다시 시도해 주세요.';
  if(e&&e.code==='bad') return '접속 코드가 올바르지 않습니다.';
  if(e&&e.message==='NO_CRYPTO') return '주소가 https:// 로 시작하는지 확인해 주세요. (그래도 안 되면 브라우저를 최신 버전으로 올려 주세요.)';
  return '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
}
function doLogin(){
  var inp=$('[data-el="code"]'), m=$('[data-el="lmsg"]'), b=$('[data-act="login"]');
  var code=inp?inp.value:'';
  if(!code){ m.textContent='접속 코드를 입력해 주세요.'; return; }
  if(S.busy) return; S.busy=true; b.disabled=true; m.textContent='';
  codeHash(code).then(loadSurveys).then(function(){ S.busy=false; openList(true); })
    .catch(function(e){ S.busy=false; renderLogin(loginError(e)); });
}
function logout(){ S.h=''; S.rows=[]; S.byPlate=dict(); sessSet(''); renderLogin(''); }
var EXPIRED_MSG='접속 코드가 바뀌었습니다. 다시 입력해 주세요.';

/* ───────────── 목록 화면 ───────────── */
function typeOptions(){
  var seen=dict(); S.rows.forEach(function(r){ if(r.type) seen[r.type]=(seen[r.type]||0)+1; });
  return Object.keys(seen).sort(function(a,b){return seen[b]-seen[a];});
}
function openList(reset){
  if(reset){ S.shown=PAGE_SIZE; }
  S.detailId=null;
  var f=S.f;
  app.innerHTML=''
  +'<div class="band"><div class="ttl"><div class="eyebrow">S9 MOTORS · ADMIN</div><h1>설문 결과</h1>'
  +'<div class="sub" data-el="loaded"></div></div>'
  +'<div class="acts"><button class="btn dark" type="button" data-act="refresh">새로고침</button>'
  +'<button class="btn dark" type="button" data-act="logout">로그아웃</button></div></div>'
  +'<div class="wrap">'
  +(S.mustChange?'<div class="card notice" data-el="notice"><h2>접속 코드를 바꿔 주세요</h2>'
    +'<p>지금 접속 코드는 처음 정해 둔 값으로, 정비사 비밀번호와 같습니다. 아는 사람이 많을 수 있으니 이 화면에서만 쓰는 새 코드로 바꾸는 것을 권합니다.</p>'
    +'<div class="dacts"><button class="btn pri" type="button" data-act="nchange">지금 바꾸기</button>'
    +'<button class="btn" type="button" data-act="nkeep">지금 코드 그대로 쓰기</button></div>'
    +'<div class="msg err" data-el="nmsg" role="alert" style="min-height:0;margin-top:6px"></div></div>':'')
  +'<div class="card"><div class="filters">'
  +'<input class="f-q" type="search" data-f="q" placeholder="차량번호 · 성함 · 연락처 · 차종 검색" aria-label="검색" value="'+esc(f.q)+'">'
  +'<select class="f-s" data-f="period" aria-label="기간">'
  +[['all','전체 기간'],['today','오늘'],['d7','최근 7일'],['d30','최근 30일'],['month','이번 달'],['prev','지난 달'],['custom','직접 지정']]
     .map(function(o){return '<option value="'+o[0]+'"'+(f.period===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')
  +'</select>'
  +'<input class="f-d" type="date" data-f="from" aria-label="시작일" value="'+esc(f.from)+'"'+(f.period==='custom'?'':' hidden')+'>'
  +'<input class="f-d" type="date" data-f="to" aria-label="종료일" value="'+esc(f.to)+'"'+(f.period==='custom'?'':' hidden')+'>'
  +'<select class="f-s" data-f="type" aria-label="진단 유형"><option value="">진단 유형 전체</option>'
  +typeOptions().map(function(t){return '<option value="'+esc(t)+'"'+(f.type===t?' selected':'')+'>'+esc(t)+'</option>';}).join('')
  +'</select>'
  +'<select class="f-s" data-f="req" aria-label="점검 요청사항"><option value="">요청사항 전체</option>'
  +'<option value="any"'+(f.req==='any'?' selected':'')+'>요청 있음</option>'
  +'<option value="none"'+(f.req==='none'?' selected':'')+'>요청 없음</option>'
  +Q[REQ_I].o.slice(1).map(function(o,i){return '<option value="'+(i+1)+'"'+(f.req===String(i+1)?' selected':'')+'>'+esc(o)+'</option>';}).join('')
  +'</select>'
  +'<label class="chk"><input type="checkbox" data-f="revisit"'+(f.revisit?' checked':'')+'>재방문 차량만</label>'
  +'<button class="btn" type="button" data-act="reset">초기화</button>'
  +'</div></div>'
  +'<div class="kpis" data-el="kpis"></div>'
  +'<div class="charts" data-el="charts"></div>'
  +'<div class="card"><h2>문항별 응답<small>지금 조건에 맞는 설문 기준</small></h2><div class="qgrid" data-el="qgrid" style="margin-top:14px"></div></div>'
  +'<div><div class="tbl-wrap" data-el="tbl"></div>'
  +'<div class="tfoot"><span class="cnt" data-el="cnt"></span>'
  +'<button class="btn" type="button" data-act="more" hidden>더 보기</button>'
  +'<button class="btn" type="button" data-act="csv">CSV 저장</button></div></div>'
  +'<details class="set"><summary>접속 코드 변경</summary><div class="in">'
  +'<input type="password" data-el="c-cur" placeholder="지금 접속 코드" autocomplete="off" aria-label="지금 접속 코드">'
  +'<input type="password" data-el="c-new" placeholder="새 접속 코드 (8자 이상)" autocomplete="new-password" aria-label="새 접속 코드">'
  +'<input type="password" data-el="c-new2" placeholder="새 접속 코드 확인" autocomplete="new-password" aria-label="새 접속 코드 확인">'
  +'<button class="btn" type="button" data-act="chcode">변경</button>'
  +'<div class="msg" data-el="cmsg" role="status" style="flex-basis:100%;margin-top:0"></div>'
  +'</div></details>'
  +'</div>'
  +'<div class="tip" data-el="tip" hidden></div>';
  refresh();
}
function refresh(){
  applyFilter();
  var ld=$('[data-el="loaded"]');
  if(ld) ld.textContent='보관된 설문 '+num(S.rows.length)+'건'+(S.loadedAt?' · '+fmtDate(S.loadedAt)+' 기준':'');
  renderKpis(); renderCharts(); renderQGrid(); renderTable();
}
function renderKpis(){
  var v=S.view, plates=dict(), req=0;
  v.forEach(function(r){ if(r._pn) plates[r._pn]=(plates[r._pn]||0)+1; if(r._req) req++; });
  var np=Object.keys(plates).length, rev=Object.keys(plates).filter(function(k){return plates[k]>1;}).length;
  function tile(lab,val,unit,sub){ return '<div class="kpi"><div class="lab">'+lab+'</div><div class="val">'+val+'<small>'+unit+'</small></div><div class="sub">'+sub+'</div></div>'; }
  $('[data-el="kpis"]').innerHTML=
     tile('설문',num(v.length),'건','전체 '+num(S.rows.length)+'건 중')
    +tile('차량',num(np),'대','차량번호 기준')
    +tile('재방문 차량',num(rev),'대','이 조건 안에서 설문 2회 이상')
    +tile('점검 요청 있음',num(req),'건',v.length?('설문의 '+pct(req,v.length)+'%'):'-');
}
/* 가로 막대: 선택지 이름 | 같은 기준선에서 자라는 막대 | 막대 끝에 건수·비율 */
function barList(items,total){
  var max=0; items.forEach(function(it){ if(it.n>max) max=it.n; });
  return '<div class="bars">'+items.map(function(it){
    var w=max?(it.n/max):0, p=pct(it.n,total);
    return '<div class="brow"><span class="bl">'+esc(it.label)+'</span><span class="bt">'
      +'<span class="bar'+(it.n?'':' zero')+'" aria-hidden="true" style="width:calc((100% - 78px) * '+w.toFixed(4)+')"'
      +' data-tip-v="'+it.n+'건 · '+p+'%" data-tip-l="'+esc(it.label)+'"></span>'
      +'<span class="bv">'+num(it.n)+'<i>'+p+'%</i></span></span></div>';
  }).join('')+'</div>';
}
function renderCharts(){
  var v=S.view, box=$('[data-el="charts"]');
  /* 월별 설문 수: 첫 달부터 마지막 달까지 빈 달도 채운다 (최근 12개월) */
  var by=dict(), minT=Infinity, maxT=-Infinity, cut12=false;
  v.forEach(function(r){ if(!r._t) return; var d=new Date(r._t), k=d.getFullYear()+'-'+p2(d.getMonth()+1);
    by[k]=(by[k]||0)+1; if(r._t<minT)minT=r._t; if(r._t>maxT)maxT=r._t; });
  var months=[];
  if(maxT>-Infinity){
    var a=new Date(minT), b=new Date(maxT), y=a.getFullYear(), m=a.getMonth();
    while(y<b.getFullYear()||(y===b.getFullYear()&&m<=b.getMonth())){ months.push(y+'-'+p2(m+1)); m++; if(m>11){m=0;y++;} }
    if(months.length>12){ months=months.slice(-12); cut12=true; }
  }
  var mx=0; months.forEach(function(k){ if((by[k]||0)>mx) mx=by[k]||0; });
  var colsHtml = months.length
    ? '<div class="cols" role="img" aria-label="월별 설문 수: '+months.map(function(k){ return k.slice(0,4)+'년 '+(+k.slice(5))+'월 '+(by[k]||0)+'건'; }).join(', ')+'">'
      +months.map(function(k){ var n=by[k]||0, hgt=mx?Math.round(n/mx*112):0;
        return '<div class="colw" aria-hidden="true"><span class="cv">'+num(n)+'</span><span class="col" style="height:'+hgt+'px"'
          +' data-tip-v="'+n+'건" data-tip-l="'+k.slice(0,4)+'년 '+(+k.slice(5))+'월"></span></div>'; }).join('')+'</div>'
      +'<div class="colx" aria-hidden="true">'+months.map(function(k,i){ var mm=+k.slice(5);
        return '<span>'+mm+'월'+((i===0||mm===1)?'<i>'+k.slice(0,4)+'</i>':'')+'</span>'; }).join('')+'</div>'
    : '<div class="empty">조건에 맞는 설문이 없습니다.</div>';
  /* 진단 유형: 많은 순 */
  var tc=dict(); v.forEach(function(r){ var t=r.type||'(유형 없음)'; tc[t]=(tc[t]||0)+1; });
  var types=Object.keys(tc).map(function(t){return {label:t,n:tc[t]};}).sort(function(a,b){return b.n-a.n;});
  box.innerHTML=
    '<div class="card"><div class="ch-t">월별 설문 수<small>건'+(cut12?' · 최근 12개월':'')+'</small></div>'+colsHtml+'</div>'
   +'<div class="card"><div class="ch-t">진단 유형<small>건 · 비율</small></div>'+(types.length?barList(types,v.length):'<div class="empty">조건에 맞는 설문이 없습니다.</div>')+'</div>';
}
function renderQGrid(){
  var v=S.view;
  $('[data-el="qgrid"]').innerHTML=Q.map(function(q,i){
    var cnt=q.o.map(function(){return 0;}), answered=0;
    v.forEach(function(r){ var a=ansIdx(r,i); if(a>=0){ cnt[a]++; answered++; } });
    return '<div><div class="ch-t">'+(i+1)+'. '+esc(Q_SHORT[i])+'<small>응답 '+num(answered)+'건</small></div>'
      +barList(q.o.map(function(o,k){return {label:o,n:cnt[k]};}),answered)+'</div>';   // 선택지는 설문지 순서 그대로
  }).join('');
}
function sortBtn(key,label){
  var on=S.sort.key===key;
  return '<button type="button" data-sort="'+key+'" aria-label="'+label+' 정렬">'+label+(on?'<span class="ar">'+(S.sort.dir>0?'▲':'▼')+'</span>':'')+'</button>';
}
function renderTable(){
  var v=S.view, box=$('[data-el="tbl"]'), shown=v.slice(0,S.shown);
  if(!v.length){ box.innerHTML='<div class="empty">조건에 맞는 설문이 없습니다.</div>'; }
  else{
    box.innerHTML='<table><thead><tr>'
      +'<th>'+sortBtn('ts','설문일시')+'</th><th>'+sortBtn('plate','차량번호')+'</th><th>'+sortBtn('name','성함')+'</th>'
      +'<th>연락처</th><th>브랜드 · 차종</th><th>'+sortBtn('km','주행거리')+'</th><th>'+sortBtn('type','진단 유형')+'</th><th>점검 요청</th>'
      +'</tr></thead><tbody>'
      +shown.map(function(r){
        var n=(S.byPlate[r._pn]||[]).length;
        return '<tr tabindex="0" data-id="'+esc(r.id)+'">'
          +'<td class="dt mono">'+esc(fmtDate(r._t))+'</td>'
          +'<td class="plate mono">'+esc(r.plate)+(n>1?'<span class="tag rev">'+n+'회</span>':'')+'</td>'
          +'<td>'+esc(r.name)+'</td><td class="mono">'+esc(r.phone)+'</td>'
          +'<td>'+(esc(r._veh)||'<span style="color:var(--muted)">-</span>')+'</td>'
          +'<td class="km mono">'+(esc(fmtKm(r.km))||'-')+'</td>'
          +'<td>'+esc(r.type)+'</td>'
          +'<td>'+(r._req?'<span class="tag req">'+esc(Q[REQ_I].o[r._req])+'</span>':'<span class="tag">없음</span>')+'</td></tr>';
      }).join('')+'</tbody></table>';
  }
  $('[data-el="cnt"]').textContent=v.length?(num(v.length)+'건 중 '+num(shown.length)+'건 표시'):'';
  var more=$('[data-act="more"]'); if(more) more.hidden=!(v.length>shown.length);
}

/* ───────────── 상세 화면 ───────────── */
function findRow(id){ for(var i=0;i<S.rows.length;i++) if(String(S.rows[i].id)===String(id)) return S.rows[i]; return null; }
function openDetail(id,keepScroll){
  var r=findRow(id); if(!r) return;
  if(!keepScroll){ try{ S.scrollY=window.pageYOffset||0; }catch(e){} }
  S.detailId=r.id;
  /* 응답이 온전하면 지금 규칙으로 다시 계산, 아니면 저장 당시 내용 (고객방문 recosOf 와 같은 규칙) */
  var full=(r.answers.length===Q.length);
  var d=full?diagnose(r.answers):{type:r.type, body:r.body, recos:r.recos.map(function(x){ return Array.isArray(x)?x:[String(x),'']; })};
  var hist=S.byPlate[r._pn]||[r];
  function cell(lab,val){ return '<div><span>'+lab+'</span><b>'+(esc(val)||'-')+'</b></div>'; }
  app.innerHTML=''
  +'<div class="band"><div class="ttl"><div class="eyebrow">S9 MOTORS · ADMIN</div><h1>설문 상세</h1>'
  +'<div class="sub">설문 제출 '+esc(fmtDate(r._t))+'</div></div>'
  +'<div class="acts"><button class="btn dark" type="button" data-act="back">← 목록으로</button></div></div>'
  +'<div class="wrap"><div class="card">'
  +'<div class="dgrid">'
  +'<div><span>차량번호</span><b class="mono">'+esc(r.plate)+'</b></div>'+cell('브랜드',r.brand)+cell('차종',r.model)+cell('주행거리',fmtKm(r.km))
  +cell('성함',r.name)+'<div><span>연락처</span><b class="mono">'+(esc(r.phone)||'-')+'</b></div>'+cell('성별 / 나이대',(r.gender||'-')+' / '+(r.age||'-'))+cell('이 차량의 설문',hist.length+'회')
  +'</div>'
  +'<div class="typeband"><div class="lab">진단 유형</div><b>'+esc(r.type||d.type)+'</b><p>'+esc(d.body)+'</p></div>'
  +'<div class="dacts"><button class="btn pri" type="button" data-act="kmcheck">주행거리별 점검리스트 시작</button></div>'
  +'<div class="two"><div><h2>권장 안내<small>'+d.recos.length+'개</small></h2>'
  +(d.recos.map(function(x){return '<div class="reco"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>';}).join('')||'<div class="empty">해당 없음</div>')
  +'</div><div><h2>설문 응답'+(full?'':'<small>문항 구성이 달라 저장 당시 안내를 그대로 보여 줍니다</small>')+'</h2><div style="margin-top:6px">'
  +Q.map(function(q,i){ var isReq=(i===REQ_I&&r._req);
      return '<div class="qa"><span class="q">'+esc(q.t)+'</span><span class="a'+(isReq?' req':'')+'">'+esc(ansLabel(r,i))+'</span></div>'; }).join('')
  +'</div>'
  +(hist.length>1?'<h2 style="margin-top:18px">이 차량의 설문 이력<small>'+hist.length+'회</small></h2><div class="hist">'
      +hist.map(function(x){ return '<button type="button" data-hist="'+esc(x.id)+'"'+(x.id===r.id?' aria-current="true"':'')+'>'
        +'<span class="mono">'+esc(fmtDate(x._t))+'</span><span>'+esc(x.type)+'</span>'+(x._req?'<span class="tag req">'+esc(Q[REQ_I].o[x._req])+'</span>':'')+'</button>'; }).join('')+'</div>':'')
  +'</div></div>'
  +'<div class="msg" data-el="dmsg" role="status"></div>'
  +'</div></div>';
  if(!keepScroll){ try{ host.scrollIntoView({block:'start'}); }catch(e){} }
}
function backToList(){ openList(false); try{ window.scrollTo(0,S.scrollY||0); }catch(e){} }

/* ── 점검 시작: 고객방문 상담 카드의 [주행거리별 점검리스트 보기]와 같은 인계 방식 ──
   인계값을 이 기기와 서버(s9_store) 양쪽에 남기고 점검 페이지를 새 창으로 연다.
   창은 클릭 즉시 먼저 확보해야 팝업 차단에 걸리지 않는다. */
function startKmCheck(){
  var r=findRow(S.detailId); if(!r) return;
  var w=null; try{ w=window.open('about:blank','_blank'); }catch(e){}
  var handoff={
    plate:String(r.plate||'').replace(/\s+/g,''), brand:String(r.brand||'').trim(), model:String(r.model||'').trim(),
    vehicle:[r.brand,r.model].filter(Boolean).join(' ').trim(), name:r.name||'', phone:r.phone||'', km:r.km||'',
    surveyType:r.type||'', from:'고객방문 설문', ts:Date.now()
  };
  try{ localStorage.setItem(HANDOFF_KEY,JSON.stringify(handoff)); }catch(e){}
  var hd=headers(); hd.Prefer='resolution=merge-duplicates';
  var go=function(){ if(w) w.location=KM_CHECK_URL; else window.open(KM_CHECK_URL,'_blank'); };
  fetch(SUPA_URL+'/rest/v1/s9_store',{method:'POST',headers:hd,
    body:JSON.stringify([{key:HANDOFF_KEY,value:JSON.stringify(handoff),updated_at:new Date().toISOString()}])})
    .then(go,go);   // 서버 저장이 실패해도 같은 기기에서는 로컬 인계값으로 이어진다
  var m=$('[data-el="dmsg"]'); if(m){ m.className='msg ok'; m.textContent='점검 페이지를 새 창으로 열었습니다. 차량·고객 정보가 자동으로 채워집니다.'; }
}

/* ───────────── CSV 저장 (지금 조건에 맞는 설문 전체) ───────────── */
function csvCell(v){
  var s=String(v==null?'':v);
  if(/^[=+\-@\t\r]/.test(s)) s="'"+s;      // 엑셀이 수식으로 실행하지 않게 막는다
  return '"'+s.replace(/"/g,'""')+'"';
}
function buildCsv(rows){
  var head=['설문일시','차량번호','성함','연락처','브랜드','차종','주행거리(km)','성별','나이대','진단 유형'].concat(Q_SHORT);
  var lines=[head.map(csvCell).join(',')];
  rows.forEach(function(r){
    lines.push([fmtDate(r._t),r.plate,r.name,r.phone,r.brand,r.model,String(r.km).replace(/[^\d]/g,''),r.gender,r.age,r.type]
      .concat(Q.map(function(q,i){return ansLabel(r,i);})).map(csvCell).join(','));
  });
  return '\uFEFF'+lines.join('\r\n');   // 엑셀이 한글을 바로 읽도록 맨 앞에 BOM
}
function downloadCsv(){
  var blob=new Blob([buildCsv(S.view)],{type:'text/csv;charset=utf-8'});
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='S9_설문결과_'+ymd(new Date())+'.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ try{ URL.revokeObjectURL(a.href); }catch(e){} },5000);
}

/* ───────────── 접속 코드 변경 ───────────── */
function clearNotice(){ S.mustChange=false; var n=$('[data-el="notice"]'); if(n) n.remove(); }
/* "지금 코드 그대로 쓰기": 같은 코드로 변경 요청을 보내 서버의 안내 표시만 끈다 */
function keepCode(btn){
  btn.disabled=true;
  rpc('s9c_admin_change_code',{p_h:S.h,p_new_h:S.h}).then(function(d){
    if(!d||!d.ok) throw new Error('keep');
    clearNotice();
  }).catch(function(){
    btn.disabled=false;
    var m=$('[data-el="nmsg"]'); if(m) m.textContent='처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  });
}
function changeCode(){
  var cur=$('[data-el="c-cur"]').value, n1=$('[data-el="c-new"]').value, n2=$('[data-el="c-new2"]').value, m=$('[data-el="cmsg"]');
  function say(t,ok){ m.className='msg '+(ok?'ok':'err'); m.textContent=t; }
  if(!cur||!n1) return say('지금 코드와 새 코드를 입력해 주세요.');
  if(n1.length<8) return say('새 접속 코드는 8자 이상으로 정해 주세요.');
  if(n1!==n2) return say('새 접속 코드가 서로 다릅니다.');
  Promise.all([codeHash(cur),codeHash(n1)]).then(function(hs){
    return rpc('s9c_admin_change_code',{p_h:hs[0],p_new_h:hs[1]}).then(function(d){
      if(!d||!d.ok) return say(d&&d.error==='locked'?'여러 번 틀려 잠겼습니다. 5분 뒤에 다시 시도해 주세요.':'지금 접속 코드가 올바르지 않습니다.');
      S.h=hs[1]; sessSet(hs[1]); clearNotice();
      $('[data-el="c-cur"]').value=''; $('[data-el="c-new"]').value=''; $('[data-el="c-new2"]').value='';
      say('접속 코드를 바꿨습니다. 다음 접속부터 새 코드를 사용하세요.',true);
    });
  }).catch(function(){ say('변경하지 못했습니다. 잠시 후 다시 시도해 주세요.'); });
}

/* ───────────── 이벤트 (위임 방식 — 인라인 onclick 없음) ───────────── */
app.addEventListener('click',function(e){
  var t=e.target, el;
  if((el=t.closest('[data-act]'))){
    var act=el.getAttribute('data-act');
    if(act==='login') doLogin();
    else if(act==='logout') logout();
    else if(act==='refresh'){
      el.disabled=true;
      loadSurveys(S.h).then(function(){ openList(false); }).catch(function(e2){
        if(e2&&e2.code==='bad'){ S.h=''; S.rows=[]; S.byPlate=dict(); sessSet(''); renderLogin(EXPIRED_MSG); return; }   // 접속 코드가 바뀐 경우
        el.disabled=false;
        var ld=$('[data-el="loaded"]'); if(ld) ld.textContent='새로고침 실패 — '+loginError(e2);
      });
    }
    else if(act==='reset'){ S.f={q:'',period:'all',from:'',to:'',type:'',req:'',revisit:false}; S.sort={key:'ts',dir:-1}; openList(true); }
    else if(act==='more'){ S.shown+=PAGE_SIZE; renderTable(); }
    else if(act==='csv') downloadCsv();
    else if(act==='back') backToList();
    else if(act==='kmcheck') startKmCheck();
    else if(act==='chcode') changeCode();
    else if(act==='nkeep') keepCode(el);
    else if(act==='nchange'){
      var dt=$('details.set'), ci=$('[data-el="c-cur"]');
      if(dt){ dt.open=true; try{ dt.scrollIntoView({block:'center'}); }catch(e3){} }
      if(ci){ try{ ci.focus(); }catch(e4){} }
    }
    return;
  }
  if((el=t.closest('[data-sort]'))){
    var k=el.getAttribute('data-sort');
    if(S.sort.key===k) S.sort.dir=-S.sort.dir; else S.sort={key:k,dir:(k==='ts'||k==='km')?-1:1};
    applyFilter(); renderTable(); return;
  }
  if((el=t.closest('[data-hist]'))){ if(el.getAttribute('aria-current')!=='true') openDetail(el.getAttribute('data-hist'),true); return; }
  if((el=t.closest('tr[data-id]'))){ openDetail(el.getAttribute('data-id')); return; }
});
app.addEventListener('keydown',function(e){
  var t=e.target;
  if(e.key==='Enter'){
    if(t.matches&&t.matches('[data-el="code"]')){ e.preventDefault(); doLogin(); }
    else if(t.matches&&t.matches('tr[data-id]')){ e.preventDefault(); openDetail(t.getAttribute('data-id')); }
  }
  if(e.key==='Escape'&&S.detailId!=null){ backToList(); }
});
function onFilter(e){
  var t=e.target, k=t.getAttribute&&t.getAttribute('data-f'); if(!k) return;
  var val=(t.type==='checkbox')?t.checked:t.value;
  if(S.f[k]===val) return;           // input·change 가 연달아 와도 한 번만 다시 그린다
  S.f[k]=val;
  if(k==='period'){
    var show=S.f.period==='custom';
    Array.prototype.forEach.call(app.querySelectorAll('[data-f="from"],[data-f="to"]'),function(x){ x.hidden=!show; });
  }
  S.shown=PAGE_SIZE; refresh();
}
app.addEventListener('input',onFilter);
app.addEventListener('change',onFilter);

/* 막대 위에 마우스를 올리면 값·비율을 보여준다 (같은 값은 막대 옆에도 글자로 적혀 있다) */
function showTip(el,x,y){
  var tip=$('[data-el="tip"]'); if(!tip) return;
  tip.textContent='';
  var b=document.createElement('b'); b.textContent=el.getAttribute('data-tip-v'); tip.appendChild(b);
  tip.appendChild(document.createTextNode(el.getAttribute('data-tip-l')));
  tip.hidden=false;
  var ar=app.getBoundingClientRect();
  var left=Math.max(4,Math.min(x-ar.left+12,ar.width-250)), top=y-ar.top+14;
  tip.style.left=left+'px'; tip.style.top=top+'px';
}
function hideTip(){ var tip=$('[data-el="tip"]'); if(tip) tip.hidden=true; }
app.addEventListener('pointermove',function(e){
  var el=e.target.closest&&e.target.closest('[data-tip-v]');
  if(el) showTip(el,e.clientX,e.clientY); else hideTip();
});
app.addEventListener('pointerleave',hideTip);

/* ───────────── 시작: 이 탭에서 이미 접속했으면 바로 연다 ───────────── */
var saved=sessGet();
if(saved){
  app.innerHTML='<div class="wrap"><div class="empty">설문을 불러오는 중...</div></div>';
  loadSurveys(saved).then(function(){ openList(true); }).catch(function(e){
    if(e&&e.code==='bad'){ sessSet(''); renderLogin(EXPIRED_MSG); }   // 접속 코드가 바뀌었으면 저장된 접속 상태를 지운다
    else renderLogin(loginError(e));                                  // 연결 문제·잠금이면 접속 상태는 두고 안내만
  });
}else{
  renderLogin('');
}
})();
