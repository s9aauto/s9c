/* 입고 차량 현황판 (S9모터스 직원 전용) — 위젯 본체.
   아임웹 코드 위젯에는 아래 3줄만 둡니다 (메뉴 숨김·검색 노출 끈 페이지):
     <div id="s9board"></div>
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.css">
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/shop-board.js"></script>
   보안: 이 파일에는 공개용(publishable) 키만 있습니다. 차량 자료는 로그인한 등록 직원만
   읽고 쓸 수 있게 DB 규칙(RLS)으로 막혀 있습니다. 비밀번호·관리자 키를 넣지 마세요. */
(function () {
  var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
  var holder = document.getElementById('s9board');
  if (!holder) return;
  holder.innerHTML = '<div class="sb-wrap"><p class="sb-muted">불러오는 중…</p></div>';
  function start() {
    if (!window.supabase || !window.supabase.createClient) { holder.innerHTML = '<div class="sb-wrap"><p class="sb-err">로그인 모듈을 불러오지 못했어요. 새로고침해 주세요.</p></div>'; return; }
    app();
  }
  if (window.supabase && window.supabase.createClient) start();
  else { var s = document.createElement('script'); s.src = SDK; s.onload = start; s.onerror = start; document.head.appendChild(s); }

function app() {
  var SB_URL = 'https://sdzcpjogqvhqkrbvzoxx.supabase.co';
  var SB_KEY = 'sb_publishable_LyJzLPc51UEWHtPtLJqqIg_ugA1D_78'; // 공개용 키(로그인 없이는 현황판 자료 접근 불가)
  var root = document.getElementById('s9board');
  if (!root) return;
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { storageKey: 's9-shop-board-auth', persistSession: true, autoRefreshToken: true } });

  var STATUSES = ['확인 필요','예약대기','견적 작성중','작업대기','작업중','부품대기','차량대기','출고대기','판매대기','출고 완료'];
  var KINDS = ['회의 메모','인수인계','작업 결과','부품'];
  var CHIP = { '작업중':['#E6EEFC','#1A4CB0'], '작업대기':['#EEF0F3','#3D4452'], '부품대기':['#FFF1DD','#8A4B00'], '차량대기':['#FFF1DD','#8A4B00'],
    '예약대기':['#EEF0F3','#3D4452'], '견적 작성중':['#F1EAFB','#5A2E99'], '출고대기':['#E3F4EA','#1C6B3D'], '판매대기':['#E3F4EA','#1C6B3D'],
    '확인 필요':['#FDECEC','#B42318'], '출고 완료':['#EEF0F3','#5B6270'] };
  // 며칠 동안 새 기록이 없으면 '멈춤'으로 표시할지 (상태별)
  var STALE = { '작업중':3, '작업대기':3, '확인 필요':1, '부품대기':7, '차량대기':7, '예약대기':7, '견적 작성중':7, '출고대기':7, '판매대기':30 };

  var S = { session: null, me: null, staff: [], rows: [], notes: [], tab: 'list', status: '진행 중', staffF: '', q: '', selId: null, kind: '회의 메모', msg: '', err: '' };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function today() { var d = new Date(Date.now() + 9 * 3600000); return d.toISOString().slice(0, 10); }
  function md(d) { return d ? String(d).slice(2).replace(/-/g, '.') : '—'; }
  function chip(s) { var c = CHIP[s] || ['#EEF0F3','#3D4452']; return '<span class="sb-chip" style="background:' + c[0] + ';color:' + c[1] + '">' + esc(s) + '</span>'; }
  function isStale(r) { var lim = STALE[r.status]; return lim != null && r.days_since_note != null && r.days_since_note >= lim; }
  function staffName(id) { for (var i = 0; i < S.staff.length; i++) if (S.staff[i].id === id) return S.staff[i].name; return ''; }
  function staffOptions(sel, allowEmpty) {
    var h = allowEmpty ? '<option value="">' + esc(allowEmpty) + '</option>' : '';
    S.staff.filter(function (s) { return s.active; }).forEach(function (s) { h += '<option value="' + esc(s.id) + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.name) + '</option>'; });
    return h;
  }
  function fail(e) { S.err = (e && e.message) ? '저장하지 못했어요: ' + e.message : '저장하지 못했어요.'; S.msg = ''; render(); }

  async function boot() {
    var r = await sb.auth.getSession();
    S.session = r.data && r.data.session;
    if (!S.session) return renderLogin('');
    var ok = await sb.rpc('shop_is_staff');
    if (ok.error || ok.data !== true) return renderLogin('이 계정은 현황판 직원으로 등록되어 있지 않아요. 대표님께 등록을 요청해 주세요.', true);
    var me = await sb.rpc('shop_my_staff_id');
    S.me = me.data;
    await loadAll();
  }
  async function loadAll() {
    var a = await sb.from('shop_staff').select('id,name,role,active').order('name');
    var b = await sb.from('shop_board').select('*').order('arrived_on', { ascending: false, nullsFirst: false });
    if (a.error || b.error) { S.err = '자료를 불러오지 못했어요. 다시 로그인해 주세요.'; }
    S.staff = a.data || []; S.rows = b.data || [];
    if (S.selId) await loadNotes(S.selId); else render();
  }
  async function loadNotes(id) {
    S.selId = id;
    var n = await sb.from('shop_visit_notes').select('id,note_date,kind,body,author_id,to_staff_id,created_at').eq('visit_id', id).order('note_date', { ascending: false }).order('created_at', { ascending: false });
    S.notes = n.data || [];
    render();
  }

  function renderLogin(note, signedIn) {
    root.innerHTML = '<div class="sb-wrap"><div class="sb-card sb-login">' +
      '<h1>입고 차량 현황판</h1><p class="sb-muted">S9모터스 직원 전용입니다. 등록된 계정으로 로그인해 주세요.</p>' +
      (note ? '<p class="sb-err">' + esc(note) + '</p>' : '') +
      (signedIn ? '<button type="button" class="sb-btn" data-act="logout">다른 계정으로 로그인</button>' :
      '<label class="sb-field">이메일<input id="sb-email" type="email" autocomplete="username"></label>' +
      '<label class="sb-field">비밀번호<input id="sb-pw" type="password" autocomplete="current-password"></label>' +
      '<button type="button" class="sb-btn sb-primary" data-act="login">로그인</button>' +
      '<p class="sb-muted">계정이나 비밀번호 문제는 대표님께 말씀해 주세요.</p>') +
      '</div></div>';
  }

  function filtered() {
    var q = S.q.trim().toLowerCase();
    return S.rows.filter(function (r) {
      if (S.status === '진행 중' ? r.status === '출고 완료' : (S.status !== '전체' && r.status !== S.status)) return false;
      if (S.staffF && r.staff_id !== S.staffF) return false;
      if (q && ((r.plate || '') + ' ' + (r.model || '') + ' ' + (r.reason || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }

  function render() {
    var active = S.rows.filter(function (r) { return r.status !== '출고 완료'; });
    var stale = active.filter(isStale);
    var meName = staffName(S.me);
    var h = '<div class="sb-wrap">';
    h += '<div class="sb-row sb-between"><div><h1>입고 차량 현황판</h1><p class="sb-muted">S9모터스 직원 전용 · 기록은 지워지지 않고 쌓여요</p></div>' +
      '<div class="sb-row"><span class="sb-muted">' + esc(meName) + ' 로그인 중</span>' +
      '<button type="button" class="sb-btn' + (S.tab === 'list' ? ' on' : '') + '" data-tab="list">전체 현황</button>' +
      '<button type="button" class="sb-btn' + (S.tab === 'meeting' ? ' on' : '') + '" data-tab="meeting">오늘 회의</button>' +
      '<button type="button" class="sb-btn' + (S.tab === 'new' ? ' on' : '') + '" data-tab="new">+ 입고 등록</button>' +
      '<button type="button" class="sb-btn" data-act="reload">새로고침</button>' +
      '<button type="button" class="sb-btn" data-act="logout">로그아웃</button></div></div>';
    if (S.err) h += '<p class="sb-err">' + esc(S.err) + '</p>';
    if (S.msg) h += '<p class="sb-ok">' + esc(S.msg) + '</p>';
    h += '<div class="sb-stats">' +
      '<div class="sb-stat">입고 중<b>' + active.length + '대</b></div>' +
      '<div class="sb-stat">작업중<b>' + active.filter(function (r) { return r.status === '작업중'; }).length + '대</b></div>' +
      '<div class="sb-stat">부품·차량 대기<b>' + active.filter(function (r) { return r.status === '부품대기' || r.status === '차량대기'; }).length + '대</b></div>' +
      '<div class="sb-stat warn">기록 멈춘 차량<b>' + stale.length + '대</b></div></div>';
    if (S.tab === 'list') h += renderList();
    else if (S.tab === 'meeting') h += renderMeeting(active);
    else h += renderNew();
    h += '</div>';
    root.innerHTML = h;
  }

  function renderList() {
    var rows = filtered();
    var h = '<div class="sb-main"><div class="sb-list"><div class="sb-row">';
    ['진행 중','전체'].concat(STATUSES).forEach(function (s) { h += '<button type="button" class="sb-pill' + (S.status === s ? ' on' : '') + '" data-status="' + esc(s) + '">' + esc(s) + '</button>'; });
    h += '</div><div class="sb-row"><select class="sb-sel" data-f="staff" aria-label="담당자">' + staffOptions(S.staffF, '담당자 전체') + '</select>' +
      '<input class="sb-sel" data-f="q" placeholder="차량번호·차종 찾기" value="' + esc(S.q) + '" aria-label="찾기"></div>';
    h += '<div class="sb-tablebox"><table><thead><tr><th>상태</th><th>차량번호</th><th>차종</th><th>담당</th><th>입고일</th><th>마지막 기록</th></tr></thead><tbody>';
    if (!rows.length) h += '<tr><td colspan="6" class="sb-muted">해당하는 차량이 없어요.</td></tr>';
    rows.forEach(function (r) {
      var st = isStale(r);
      h += '<tr data-id="' + esc(r.id) + '"' + (r.id === S.selId ? ' class="sel"' : '') + '><td>' + chip(r.status) + '</td>' +
        '<td><b>' + esc(r.plate || '번호 없음') + '</b></td><td>' + esc(r.model) + '</td><td>' + esc(r.staff_name || '—') + '</td><td>' + md(r.arrived_on) + '</td>' +
        '<td><div>' + esc(r.last_note_body || '') + '</div><div class="sb-age' + (st ? ' stale' : '') + '">' +
        (r.days_since_note == null ? '' : (r.days_since_note <= 0 ? '오늘 기록' : r.days_since_note + '일 전') + (st ? ' · 멈춤' : '')) + '</div></td></tr>';
    });
    h += '</tbody></table></div></div><div class="sb-detail">' + renderDetail() + '</div></div>';
    return h;
  }

  function renderDetail() {
    var r = null; for (var i = 0; i < S.rows.length; i++) if (S.rows[i].id === S.selId) r = S.rows[i];
    if (!r) return '<div class="sb-card"><p class="sb-muted">왼쪽 목록에서 차량을 누르면 기록을 보고 남길 수 있어요.</p></div>';
    var h = '<div class="sb-card" style="display:flex;flex-direction:column;gap:12px">';
    h += '<div class="sb-row sb-between"><div><h2 style="font-size:20px">' + esc(r.plate || '번호 없음') + '</h2><p class="sb-muted">' + esc(r.model) + ' · 입고 ' + md(r.arrived_on) + (r.released_on ? ' · 출고 ' + md(r.released_on) : '') + '</p></div>' + chip(r.status) + '</div>';
    h += '<div class="sb-row" style="flex-wrap:nowrap"><label class="sb-field" style="flex:1">상태<select data-f="vstatus">';
    STATUSES.forEach(function (s) { h += '<option' + (s === r.status ? ' selected' : '') + '>' + esc(s) + '</option>'; });
    h += '</select></label><label class="sb-field" style="flex:1">담당자<select data-f="vstaff">' + staffOptions(r.staff_id, '없음') + '</select></label></div>';
    h += '<div class="sb-box"><div class="sb-muted">입고 사유</div><div>' + esc(r.reason || '—') + '</div></div>';
    h += '<label class="sb-field">해야 할 것<textarea data-f="todo" rows="2" placeholder="예: 브레이크 패드 교체 후 검사">' + esc(r.todo || '') + '</textarea></label>' +
      '<div class="sb-row" style="justify-content:flex-end"><button type="button" class="sb-btn" data-act="savetodo">할 일 저장</button></div>';
    h += '<div class="sb-card" style="padding:12px;display:flex;flex-direction:column;gap:8px"><div class="sb-row">';
    KINDS.forEach(function (k) { h += '<button type="button" class="sb-pill' + (S.kind === k ? ' on' : '') + '" data-kind="' + esc(k) + '">' + esc(k) + '</button>'; });
    h += '</div>';
    if (S.kind === '인수인계') h += '<label class="sb-field">받는 사람<select data-f="to">' + staffOptions('', '선택') + '</select></label>';
    h += '<label class="sb-field">' + esc(S.kind) + ' 적기<textarea data-f="body" rows="3" placeholder="예: 부품 내일 오전 도착, 오후에 조립 예정"></textarea></label>' +
      '<div class="sb-row sb-between"><span class="sb-muted">저장하면 이름과 시각이 함께 남아요</span><button type="button" class="sb-btn sb-primary" data-act="addnote">기록 남기기</button></div></div>';
    h += '<div><div class="sb-muted" style="margin-bottom:4px">기록 (최신순)</div>';
    if (!S.notes.length) h += '<p class="sb-muted">아직 기록이 없어요.</p>';
    S.notes.forEach(function (n) {
      var who = staffName(n.author_id) || (n.kind === '엑셀 이관' ? '엑셀' : '');
      if (n.to_staff_id && n.kind === '인수인계') who += ' → ' + staffName(n.to_staff_id);
      h += '<div class="sb-note"><span class="d">' + md(n.note_date) + '</span><div style="min-width:0"><div class="sb-row" style="gap:6px"><span class="k">' + esc(n.kind) + '</span><span class="sb-muted">' + esc(who) + '</span></div><div style="white-space:pre-wrap">' + esc(n.body) + '</div></div></div>';
    });
    return h + '</div></div>';
  }

  function renderMeeting(active) {
    function item(r, line) { return '<button type="button" class="sb-item" data-open="' + esc(r.id) + '"><b>' + esc(r.plate || '번호 없음') + '</b> · ' + esc(r.model) + '<div class="sb-muted">' + esc(line) + '</div></button>'; }
    function grp(title, desc, list, fn) {
      var h = '<div class="sb-card sb-group"><h2>' + esc(title) + ' <span class="sb-muted">' + list.length + '대</span></h2><p class="sb-muted">' + esc(desc) + '</p>';
      if (!list.length) h += '<p class="sb-muted">없음</p>';
      list.forEach(function (r) { h += item(r, fn(r)); });
      return h + '</div>';
    }
    var who = function (r) { return r.staff_name || '담당 없음'; };
    var last = function (r) { return r.last_note_body ? ' · ' + r.last_note_body : ''; };
    var h = '<p class="sb-muted">' + today() + ' 기준. 차량을 누르면 기록 화면으로 가요.</p><div class="sb-groups">';
    h += grp('확인 필요', '상태가 정해지지 않은 차', active.filter(function (r) { return r.status === '확인 필요'; }), function (r) { return who(r) + last(r); });
    h += grp('오늘 손댈 차량', '작업중·작업대기', active.filter(function (r) { return r.status === '작업중' || r.status === '작업대기'; }), function (r) { return who(r) + ' · ' + (r.todo || r.last_note_body || r.reason || ''); });
    h += grp('기록이 멈춘 차량', '상태별 기준일(작업중 3일, 대기 7일, 판매 30일)을 넘긴 차, 오래된 순', active.filter(isStale).sort(function (a, b) { return b.days_since_note - a.days_since_note; }), function (r) { return r.days_since_note + '일째 기록 없음 · ' + r.status + ' · ' + who(r); });
    h += grp('부품·차량 대기', '부품대기·차량대기·예약대기·견적 작성중', active.filter(function (r) { return ['부품대기','차량대기','예약대기','견적 작성중'].indexOf(r.status) >= 0; }), function (r) { return r.status + ' · ' + who(r) + last(r); });
    h += grp('출고·판매 준비', '출고대기·판매대기', active.filter(function (r) { return r.status === '출고대기' || r.status === '판매대기'; }), function (r) { return r.status + ' · ' + who(r) + last(r); });
    return h + '</div>';
  }

  function renderNew() {
    var h = '<div class="sb-card" style="max-width:640px;display:flex;flex-direction:column;gap:10px"><h2>입고 등록</h2>' +
      '<p class="sb-muted">고객 이름·연락처는 적지 마세요. 차량과 작업 내용만 적어요.</p>' +
      '<div class="sb-row" style="flex-wrap:nowrap"><label class="sb-field" style="flex:1">차량번호<input data-n="plate" placeholder="예: 12가3456"></label>' +
      '<label class="sb-field" style="flex:1">차종 (필수)<input data-n="model" placeholder="예: 벤츠 W213 E300"></label></div>' +
      '<label class="sb-field">입고 사유<textarea data-n="reason" rows="2"></textarea></label>' +
      '<div class="sb-row" style="flex-wrap:nowrap"><label class="sb-field" style="flex:1">입고일<input data-n="arrived" type="date" value="' + today() + '"></label>' +
      '<label class="sb-field" style="flex:1">담당자<select data-n="staff">' + staffOptions(S.me, '없음') + '</select></label>' +
      '<label class="sb-field" style="flex:1">상태<select data-n="status">';
    STATUSES.slice(0, 9).forEach(function (s) { h += '<option' + (s === '작업대기' ? ' selected' : '') + '>' + esc(s) + '</option>'; });
    h += '</select></label></div><label class="sb-field">해야 할 것<textarea data-n="todo" rows="2"></textarea></label>' +
      '<div class="sb-row" style="justify-content:flex-end"><button type="button" class="sb-btn sb-primary" data-act="create">입고 등록</button></div></div>';
    return h;
  }

  function val(sel) { var el = root.querySelector(sel); return el ? el.value : ''; }

  root.addEventListener('click', async function (e) {
    var t = e.target.closest('[data-act],[data-tab],[data-status],[data-kind],[data-open],tr[data-id]');
    if (!t || !root.contains(t)) return;
    S.err = ''; S.msg = '';
    if (t.dataset.tab) { S.tab = t.dataset.tab; return render(); }
    if (t.dataset.status) { S.status = t.dataset.status; return render(); }
    if (t.dataset.kind) { S.kind = t.dataset.kind; return render(); }
    if (t.dataset.open) { S.tab = 'list'; S.status = '진행 중'; S.staffF = ''; S.q = ''; return loadNotes(t.dataset.open); }
    if (t.dataset.id) return loadNotes(t.dataset.id);
    var act = t.dataset.act;
    if (act === 'login') {
      var em = val('#sb-email').trim(), pw = val('#sb-pw');
      if (!em || !pw) return renderLogin('이메일과 비밀번호를 넣어 주세요.');
      t.disabled = true;
      var r = await sb.auth.signInWithPassword({ email: em, password: pw });
      if (r.error) return renderLogin('로그인하지 못했어요. 이메일과 비밀번호를 확인해 주세요.');
      return boot();
    }
    if (act === 'logout') { await sb.auth.signOut(); S.rows = []; S.notes = []; S.selId = null; return renderLogin(''); }
    if (act === 'reload') return loadAll();
    if (act === 'savetodo') {
      var u = await sb.from('shop_visits').update({ todo: val('[data-f="todo"]').trim() || null }).eq('id', S.selId);
      if (u.error) return fail(u.error);
      S.msg = '할 일을 저장했어요.'; return loadAll();
    }
    if (act === 'addnote') {
      var body = val('[data-f="body"]').trim();
      if (!body) { S.err = '내용을 적어 주세요.'; return render(); }
      var row = { visit_id: S.selId, kind: S.kind, body: body };
      if (S.kind === '인수인계') { var to = val('[data-f="to"]'); if (!to) { S.err = '받는 사람을 골라 주세요.'; return render(); } row.to_staff_id = to; }
      t.disabled = true;
      var ins = await sb.from('shop_visit_notes').insert(row);
      if (ins.error) return fail(ins.error);
      S.msg = '기록을 남겼어요.'; return loadAll();
    }
    if (act === 'create') {
      var model = val('[data-n="model"]').trim();
      if (!model) { S.err = '차종을 적어 주세요.'; return render(); }
      t.disabled = true;
      var v = { plate: val('[data-n="plate"]').trim() || null, model: model, reason: val('[data-n="reason"]').trim() || null,
        arrived_on: val('[data-n="arrived"]') || null, staff_id: val('[data-n="staff"]') || null, status: val('[data-n="status"]'), todo: val('[data-n="todo"]').trim() || null, source: '현황판 등록' };
      var c = await sb.from('shop_visits').insert(v).select('id').single();
      if (c.error) return fail(c.error);
      await sb.from('shop_visit_notes').insert({ visit_id: c.data.id, kind: '입고', body: '입고 등록' + (v.reason ? ': ' + v.reason : '') });
      S.tab = 'list'; S.status = '진행 중'; S.selId = c.data.id; S.msg = '입고를 등록했어요.'; return loadAll();
    }
  });

  root.addEventListener('change', async function (e) {
    var f = e.target.dataset && e.target.dataset.f;
    if (!f) return;
    S.err = ''; S.msg = '';
    if (f === 'staff') { S.staffF = e.target.value; return render(); }
    if (f === 'vstatus' || f === 'vstaff') {
      var patch = f === 'vstatus' ? { status: e.target.value } : { staff_id: e.target.value || null };
      if (f === 'vstatus' && e.target.value === '출고 완료') patch.released_on = today();
      var u = await sb.from('shop_visits').update(patch).eq('id', S.selId);
      if (u.error) return fail(u.error);
      S.msg = f === 'vstatus' ? '상태를 바꿨어요.' : '담당자를 바꿨어요.'; return loadAll();
    }
  });
  // 찾기: 한글 입력 중(조합 중)에는 화면을 다시 그리지 않음
  function onSearch(e) {
    if (!(e.target.dataset && e.target.dataset.f === 'q') || e.isComposing) return;
    S.q = e.target.value;
    var pos = e.target.selectionStart; render();
    var el = root.querySelector('[data-f="q"]'); if (el) { el.focus(); el.setSelectionRange(pos, pos); }
  }
  root.addEventListener('input', onSearch);
  root.addEventListener('compositionend', onSearch);

  boot();
}
})();
