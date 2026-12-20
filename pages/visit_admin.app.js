/* ═══════════════════════════════════════════════════════
   S9 MOTORS 고객 방문 관리자 — visit_admin.app.js  (빌드 va2)
   아임웹 /visit_admin (회원 전용 페이지) · 화면 틀과 스타일은 아임웹 코드 위젯에 있습니다.
   ───────────────────────────────────────────────────────
   va2 (2026-12-21) — 운영 중이던 va1(2026-12-01, Storage app-assets/visitadmin.js)을 읽기 좋게 편 것에 아래만 고침.
     (편 것이 va1 과 뜻이 같은지는 둘을 같은 방식으로 다시 줄여 글자 단위로 확인)
   · 관리자 비밀번호를 코드에서 뺌 — 아임웹 코드 위젯의 설정(adminPw)에서 읽음. 이 저장소에는 값이 없음
   · 저장·삭제 직전에 서버에서 최신 목록을 읽지 못하면 저장하지 않음
     (va1 은 이 브라우저에 남은 예전 사본으로 서버를 덮어써서, 그사이 들어온 설문·고객이 사라질 수 있었음)
   · 이미 지워진 기록을 지우려 하면 서버에 다시 쓰지 않음
   ───────────────────────────────────────────────────────
   [아임웹 코드 위젯] 예전 스크립트 줄(app-assets/visitadmin.js)을 아래 3줄로 바꿉니다. (값) 자리에 관리자 비밀번호.
     <div id="s9-visit_admin" data-cfg='{"adminPw":"(값)"}' style="display:none"></div>
     <script>window.S9_CFG=Object.assign(window.S9_CFG||{},{"adminPw":"(값)"});</script>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/visit_admin.js"></script>
   설문 문항(Q)·진단 규칙(diagnose)은 고객방문(src/check_point.html)과 같아야 합니다. 한쪽을 바꾸면 함께 바꿉니다.
   ═══════════════════════════════════════════════════════ */
const SUPABASE_URL = "https://sdzcpjogqvhqkrbvzoxx.supabase.co", SUPABASE_ANON_KEY = "sb_publishable_LyJzLPc51UEWHtPtLJqqIg_ugA1D_78", KEY_SURVEY = "s9-records", KEY_VEHICLE = "s9-vehicles";

/* 관리자 비밀번호 — 저장소(공개)에 두지 않는다 (va2).
   아임웹 코드 위젯의 설정 줄(window.S9_CFG) 또는 자리 div(#s9-visit_admin 의 data-cfg)에서 읽는다.
   설정이 없으면 null → 어떤 값을 넣어도 들어갈 수 없다. */
function ADMIN_PW() {
  let v = (window.S9_CFG || {}).adminPw;
  if (!v) {
    try {
      const el = document.getElementById("s9-visit_admin");
      v = el ? JSON.parse(el.getAttribute("data-cfg") || "{}").adminPw : null;
    } catch {
      v = null;
    }
  }
  return v ? String(v) : null;
}

function storeHeaders() {
  const h = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json"
  };
  return SUPABASE_ANON_KEY.indexOf("eyJ") === 0 && (h.Authorization = "Bearer " + SUPABASE_ANON_KEY), 
  h;
}

async function fetchStore(key) {
  const res = await fetch(SUPABASE_URL + "/rest/v1/s9_store?key=eq." + encodeURIComponent(key) + "&select=value", {
    headers: storeHeaders()
  });
  if (!res.ok) throw new Error("s9_store " + res.status);
  const rows = await res.json();
  return rows.length && rows[0].value ? JSON.parse(rows[0].value) : [];
}

async function storeSet(key, obj) {
  const res = await fetch(SUPABASE_URL + "/rest/v1/s9_store", {
    method: "POST",
    headers: {
      ...storeHeaders(),
      Prefer: "resolution=merge-duplicates"
    },
    body: JSON.stringify([ {
      key: key,
      value: JSON.stringify(obj),
      updated_at: (new Date).toISOString()
    } ])
  });
  if (!res.ok) throw new Error("저장 실패 (" + res.status + ")");
}

async function loadList(key) {
  try {
    const list = await fetchStore(key);
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
    return Array.isArray(list) ? list : [];
  } catch {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  }
}

/* 저장·삭제 전용 (va2): 서버에서 방금 읽은 목록만 돌려준다. 읽지 못하면 예외 → 저장하지 않는다.
   loadList 는 서버 읽기가 실패하면 이 브라우저에 남은 예전 사본을 돌려주는데, 그 사본으로 저장하면
   그사이 들어온 설문·고객이 서버에서 사라진다. 화면 표시에는 loadList, 저장에는 loadFresh 를 쓴다. */
async function loadFresh(key) {
  const list = await fetchStore(key);
  if (!Array.isArray(list)) throw new Error("목록 형식 오류");
  try {
    localStorage.setItem(key, JSON.stringify(list));   // 읽은 목록을 이 브라우저에 사본으로 둔다 (va1 의 loadList 와 같은 동작)
  } catch {}
  return list;
}

const NO_FRESH = "서버에서 최신 자료를 읽지 못해 저장하지 않았습니다. 잠시 뒤 다시 눌러 주세요.";

const loadRecords = () => loadList(KEY_SURVEY), loadVehicles = () => loadList(KEY_VEHICLE), saveRecords = l => storeSet(KEY_SURVEY, l), saveVehicles = l => storeSet(KEY_VEHICLE, l), Q = [ {
  t: "S9모터스를 어떻게 알고 방문하셨나요?",
  o: [ "지인 소개", "인터넷 검색 · SNS", "지나가다 간판 보고", "이전에 방문한 적 있음" ]
}, {
  t: "차량 주차 환경은 어떤가요?",
  o: [ "실내 주차", "실외 주차" ]
}, {
  t: "주로 어떤 도로를 운행하시나요?",
  o: [ "시내 위주 (짧은 거리·잦은 정차)", "고속도로 위주 (장거리)", "시내·고속 반반" ]
}, {
  t: "가장 최근에 받은 차량 점검은 무엇인가요?",
  o: [ "소모품 교환 (오일·타이어 등)", "큰 정비 (엔진·미션 등 주요 수리)", "잘 기억나지 않음" ]
}, {
  t: "이 차량, 앞으로 어떻게 운행하실 계획인가요?",
  o: [ "오래 관리하며 탈 예정", "당분간만 운행 (교체·매각 예정)" ]
}, {
  t: "차량 용도를 알려주세요.",
  o: [ "개인 차량", "회사(업무용) 차량" ]
}, {
  t: "차량 정비 관련 결정은 누가 하시나요?",
  o: [ "제가 직접 결정합니다", "결정하시는 다른 분이 계십니다" ]
}, {
  t: "S9모터스까지 거리는 어느 정도인가요? (집 기준)",
  o: [ "10분 이내", "10~30분", "30분~1시간", "1시간 이상" ]
}, {
  t: "중요 전달사항 또는 점검 요청사항이 있으신가요?",
  o: [ "없음", "소음", "누유", "관리 요청", "경고등 점등", "기타 (상담 시 말씀해 주세요)" ]
} ], Q_SHORT = [ "방문 계기", "주차 환경", "운행 도로", "최근 점검", "운행 계획", "차량 용도", "정비 결정권", "방문 거리", "점검 요청" ];

function diagnose(a) {
  const longTerm = a[4] === 0, self = a[6] === 0;
  let type, body;
  return longTerm && self ? (type = "장기관리 · 직접결정형", body = "차량을 오래 타실 계획이고 정비 결정도 직접 하시는 오너 드라이버입니다. 소모품 교환 주기를 정확히 지키면 10년 이상도 큰 고장 없이 운행할 수 있는 유형입니다.") : longTerm && !self ? (type = "장기관리 · 위탁결정형", 
  body = "차량은 오래 타실 계획이지만 정비 결정은 다른 분이 하시는 유형입니다. 상담·견적은 의사결정자분과 함께 진행하며, 정기점검 패키지로 관리 부담 없이 차량 상태를 유지하는 방식을 추천드립니다.") : !longTerm && self ? (type = "단기운행 · 실속형", 
  body = "당분간만 운행하실 계획이므로 과잉 정비 없이 안전에 직결되는 항목 위주의 실속 있는 관리가 적합합니다. 매각 시 감가에 영향을 주는 항목만 선별해 관리하시면 좋습니다.") : (type = "단기운행 · 최소관리형", 
  body = "교체·매각 전까지 필수 안전 항목만 관리하시면 되는 유형입니다. 정비 결정은 의사결정자분과 상의해 브레이크·타이어 등 안전 필수 항목만 점검해 드리겠습니다."), 
  {
    type: type,
    body: body
  };
}

const $ = id => document.getElementById(id), esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), norm = s => (s || "").replace(/\s+/g, "").toLowerCase(), fmtDT = ts => {
  const d = new Date(ts);
  return isNaN(d) ? "-" : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}, fmtD = ts => fmtDT(ts).slice(0, 10);

let _toastT = null;

function toast(msg, err) {
  const t = $("toast");
  t && (t.textContent = msg, t.className = "toast show" + (err ? " err" : ""), clearTimeout(_toastT), 
  _toastT = setTimeout(() => t.className = "toast", 2600));
}

function gateOk() {
  try {
    return sessionStorage.getItem("s9-admin-ok") === "1";
  } catch {
    return !1;
  }
}

function adminLogin() {
  const pw = ADMIN_PW();
  if (pw !== null && $("gate-pw").value === pw) {
    try {
      sessionStorage.setItem("s9-admin-ok", "1");
    } catch {}
    $("gate").style.display = "none", $("app").style.display = "block", initData();
  } else {
    if (pw === null) $("gate-err").textContent = "관리자 비밀번호 설정이 없습니다. 아임웹 코드 위젯의 설정 줄(data-cfg)을 확인해 주세요.";
    $("gate-err").style.display = "block";
  }
}

function adminLogout() {
  try {
    sessionStorage.removeItem("s9-admin-ok");
  } catch {}
  location.reload();
}

let records = [], vehicles = [], period = "all", qSel = 0;

const charts = {};

function showTab(n) {
  [ "dash", "rec", "veh" ].forEach(k => {
    $("tab-" + k).classList.toggle("on", k === n), $("sec-" + k).style.display = k === n ? "block" : "none";
  }), n === "dash" && renderDash(), n === "rec" && renderRecList(), n === "veh" && renderVehList();
}

async function initData() {
  $("load-stat").textContent = "데이터 불러오는 중…", [records, vehicles] = await Promise.all([ loadRecords(), loadVehicles() ]), 
  $("load-stat").textContent = `설문 ${records.length}건 · 등록 고객 ${vehicles.length}명 · ${fmtDT(Date.now())} 기준`, 
  showTab("dash");
}

async function refreshAll() {
  [records, vehicles] = await Promise.all([ loadRecords(), loadVehicles() ]), $("load-stat").textContent = `설문 ${records.length}건 · 등록 고객 ${vehicles.length}명 · ${fmtDT(Date.now())} 기준`, 
  toast("🔄 최신 데이터로 새로고침했습니다");
}

function periodFilter(list) {
  if (period === "all") return list;
  const now = Date.now(), from = period === "30" ? now - 30 * 864e5 : period === "90" ? now - 90 * 864e5 : new Date((new Date).getFullYear(), 0, 1).getTime();
  return list.filter(r => {
    const t = new Date(r.ts).getTime();
    return t && t >= from;
  });
}

function setPeriod(p) {
  period = p, document.querySelectorAll("#period-row .chip").forEach(b => b.classList.toggle("on", b.dataset.p === p)), 
  renderDash();
}

function countBy(list, fn) {
  const m = {};
  return list.forEach(r => {
    const k = fn(r);
    k != null && k !== "" && (m[k] = (m[k] || 0) + 1);
  }), m;
}

const PALETTE = [ "#006039", "#A37E2C", "#0E2C20", "#C9A957", "#5E8C76", "#8A6516", "#9DB4A8", "#D8CBA8", "#44624F", "#B8976B" ];

function renderChart(cv, tbl, kind, labels, data, opt) {
  opt = opt || {};
  const total = data.reduce((a, b) => a + b, 0);
  tbl && ($(tbl).innerHTML = labels.length ? `\n    <table class="dtab"><tr><th>항목</th><th>건수</th><th>비율</th></tr>\n    ${labels.map((l, i) => `<tr><td><span class="sw" style="background:${PALETTE[i % PALETTE.length]}"></span>${esc(l)}</td>\n      <td>${data[i]}</td><td>${total ? Math.round(data[i] / total * 100) : 0}%</td></tr>`).join("")}\n    <tr class="sum"><td>합계</td><td>${total}</td><td>100%</td></tr></table>` : '<p class="empty">기간 내 데이터가 없습니다.</p>');
  const el = $(cv);
  if (el) {
    if (charts[cv] && (charts[cv].destroy(), delete charts[cv]), !labels.length) {
      el.style.display = "none";
      return;
    }
    if (typeof Chart > "u") {
      if (el.style.display = "none", tbl) {
        const mx = Math.max(...data, 1);
        $(tbl).insertAdjacentHTML("afterbegin", `<div class="cssbars">${labels.map((l, i) => `\n        <div class="cb-row"><span class="cb-l">${esc(l)}</span>\n        <span class="cb-bar"><i style="width:${Math.round(data[i] / mx * 100)}%;background:${PALETTE[i % PALETTE.length]}"></i></span>\n        <b>${data[i]}</b></div>`).join("")}</div>`);
      }
      return;
    }
    el.style.display = "block", charts[cv] = new Chart(el, {
      type: kind,
      data: {
        labels: labels,
        datasets: [ {
          data: data,
          backgroundColor: labels.map((_, i) => PALETTE[i % PALETTE.length]),
          borderWidth: kind === "doughnut" ? 2 : 0,
          borderColor: "#fff",
          ...kind === "line" ? {
            borderColor: "#006039",
            backgroundColor: "rgba(0,96,57,.12)",
            fill: !0,
            tension: .3,
            pointBackgroundColor: "#A37E2C"
          } : {}
        } ]
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        indexAxis: opt.horizontal ? "y" : "x",
        plugins: {
          legend: {
            display: kind === "doughnut",
            position: "bottom",
            labels: {
              font: {
                family: "'IBM Plex Sans KR',sans-serif",
                size: 11
              },
              boxWidth: 10
            }
          }
        },
        scales: kind === "doughnut" ? {} : {
          x: {
            ticks: {
              font: {
                size: 10
              }
            },
            grid: {
              display: opt.horizontal
            }
          },
          y: {
            ticks: {
              font: {
                size: 10
              },
              precision: 0
            },
            beginAtZero: !0,
            grid: {
              display: !opt.horizontal
            }
          }
        }
      }
    });
  }
}

function renderDash() {
  const list = periodFilter(records), monthFrom = new Date;
  monthFrom.setDate(1), monthFrom.setHours(0, 0, 0, 0);
  const thisMonth = records.filter(r => new Date(r.ts) >= monthFrom).length, plateCnt = countBy(records, r => norm(r.info && r.info.plate)), revisit = Object.values(plateCnt).filter(n => n >= 2).length;
  $("kpis").innerHTML = `\n    <div class="kpi"><b>${records.length}</b><span>총 설문</span></div>\n    <div class="kpi"><b>${list.length}</b><span>선택 기간</span></div>\n    <div class="kpi"><b>${thisMonth}</b><span>이번 달</span></div>\n    <div class="kpi"><b>${vehicles.length}</b><span>등록 고객</span></div>\n    <div class="kpi"><b>${revisit}</b><span>재방문 차량 (설문 2회↑)</span></div>`;
  const visit = Q[0].o.map((o, i) => list.filter(r => r.answers && r.answers[0] === i).length);
  renderChart("cv-visit", "tb-visit", "doughnut", Q[0].o, visit);
  const gm = countBy(list, r => r.info && r.info.gender);
  renderChart("cv-gender", "tb-gender", "doughnut", Object.keys(gm), Object.values(gm));
  const AGES = [ "20대", "30대", "40대", "50대", "60대 이상" ], am = countBy(list, r => r.info && r.info.age), ageL = AGES.filter(a => am[a]).concat(Object.keys(am).filter(a => !AGES.includes(a)));
  renderChart("cv-age", "tb-age", "bar", ageL, ageL.map(a => am[a]));
  const tm = countBy(list, r => r.type);
  renderChart("cv-type", "tb-type", "doughnut", Object.keys(tm), Object.values(tm));
  const months = [], mNow = new Date;
  mNow.setDate(1);
  for (let i = 11; i >= 0; i--) {
    const d = new Date(mNow.getFullYear(), mNow.getMonth() - i, 1);
    months.push({
      k: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      l: `${String(d.getFullYear()).slice(2)}.${String(d.getMonth() + 1).padStart(2, "0")}`
    });
  }
  const mm = countBy(records, r => {
    const d = new Date(r.ts);
    return isNaN(d) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  renderChart("cv-month", "tb-month", "line", months.map(m => m.l), months.map(m => mm[m.k] || 0));
  const bm = countBy(list, r => {
    const b = (r.info && r.info.brand || "").trim();
    return b ? b.toUpperCase() : null;
  }), top = Object.entries(bm).sort((a, b) => b[1] - a[1]).slice(0, 8);
  renderChart("cv-brand", "tb-brand", "bar", top.map(t => t[0]), top.map(t => t[1]), {
    horizontal: !0
  }), $("q-sel").innerHTML = Q.map((q, i) => `<option value="${i}" ${i === qSel ? "selected" : ""}>Q${i + 1}. ${esc(Q_SHORT[i])}</option>`).join(""), 
  $("q-title").textContent = Q[qSel].t;
  const qd = Q[qSel].o.map((o, i) => list.filter(r => r.answers && r.answers[qSel] === i).length);
  renderChart("cv-q", "tb-q", "bar", Q[qSel].o, qd, {
    horizontal: !0
  });
}

function pickQ(v) {
  qSel = +v, renderDash();
}

let recFilterTxt = "";

function renderRecList() {
  const q = norm(recFilterTxt), list = records.filter(r => {
    if (!q) return !0;
    const i = r.info || {};
    return norm(i.plate).includes(q) || norm(i.name).includes(q) || norm(i.phone).includes(q) || norm(r.type).includes(q);
  });
  $("rec-count").textContent = `${list.length}건`, $("rec-list").innerHTML = list.length ? list.map(r => {
    const i = r.info || {};
    return `<div class="row" onclick="openRec(${r.id})">\n      <div class="r-main"><b>${esc(i.plate || "-")}</b> <span>${esc(i.brand || "")} ${esc(i.model || "")}</span>\n        ${r.adminMemo ? '<em class="memo-badge">📌 특이사항</em>' : ""}</div>\n      <div class="r-sub">${esc(i.name || "-")} · ${esc(i.phone || "-")} · ${esc(r.type || "-")}</div>\n      <div class="r-date">${fmtDT(r.ts)}</div>\n    </div>`;
  }).join("") : '<p class="empty">조건에 맞는 설문 기록이 없습니다.</p>', $("rec-detail").style.display = "none", 
  $("rec-listwrap").style.display = "block";
}

function recSearch(v) {
  recFilterTxt = v, renderRecList();
}

function openRec(id) {
  const r = records.find(x => x.id === id);
  if (!r) return;
  const i = r.info || {};
  $("rec-listwrap").style.display = "none", $("rec-detail").style.display = "block", 
  $("rec-detail").innerHTML = `\n    <button class="btn ghost sm" onclick="renderRecList()">← 목록으로</button>\n    <div class="card">\n      <div class="card-h">설문 기록 · ${fmtDT(r.ts)} <span class="type-badge">${esc(r.type || "-")}</span></div>\n      <h3>고객 정보 수정</h3>\n      <div class="grid4">\n        ${[ [ "plate", "차량번호" ], [ "brand", "브랜드" ], [ "model", "차종" ], [ "km", "주행거리(km)" ], [ "name", "성함" ], [ "phone", "연락처" ], [ "gender", "성별" ], [ "age", "나이대" ] ].map(([k, l]) => `\n          <label class="fld"><b>${l}</b><input id="er-${k}" value="${esc(i[k] || "")}"></label>`).join("")}\n      </div>\n      <h3>설문 응답 (수정 시 진단 유형 자동 재계산)</h3>\n      <div class="ansgrid">\n        ${Q.map((q, qi) => `\n          <label class="fld"><b>Q${qi + 1}. ${esc(Q_SHORT[qi])}</b>\n            <select id="ea-${qi}">\n              <option value="">(무응답)</option>\n              ${q.o.map((o, oi) => `<option value="${oi}" ${r.answers && r.answers[qi] === oi ? "selected" : ""}>${esc(o)}</option>`).join("")}\n            </select></label>`).join("")}\n      </div>\n      <h3>특이사항 (관리자 메모 — 고객에게 보이지 않습니다)</h3>\n      <textarea id="er-memo" rows="3" placeholder="예: VIP 고객 · 통화는 오후만 가능 · 하체 소음 재방문 예정">${esc(r.adminMemo || "")}</textarea>\n      <div class="btnrow">\n        <button class="btn pri" onclick="saveRec(${r.id})">💾 저장</button>\n        <button class="btn danger" onclick="delRec(${r.id})">🗑 이 기록 삭제</button>\n      </div>\n    </div>`;
}

async function saveRec(id) {
  let latest;
  try {
    latest = await loadFresh(KEY_SURVEY);
  } catch (e) {
    toast(NO_FRESH, 1);
    return;
  }
  const r = latest.find(x => x.id === id);
  if (!r) {
    toast("이미 삭제된 기록입니다", 1), records = latest, renderRecList();
    return;
  }
  r.info = r.info || {}, [ "plate", "brand", "model", "km", "name", "phone", "gender", "age" ].forEach(k => r.info[k] = $("er-" + k).value.trim());
  const ans = Q.map((q, qi) => {
    const v = $("ea-" + qi).value;
    return v === "" ? null : +v;
  });
  if (r.answers = ans, ans[4] != null && ans[6] != null) {
    const d = diagnose(ans);
    r.type = d.type, r.body = d.body;
  }
  const memo = $("er-memo").value.trim();
  memo ? r.adminMemo = memo : delete r.adminMemo, r.editedAt = (new Date).toISOString();
  try {
    await saveRecords(latest), records = latest, toast("✅ 저장되었습니다"), openRec(id);
  } catch (e) {
    toast("저장 실패: " + e.message, 1);
  }
}

async function delRec(id) {
  if (!confirm(`이 설문 기록을 삭제할까요?\n삭제 후 되돌릴 수 없습니다.`)) return;
  let latest;
  try {
    latest = await loadFresh(KEY_SURVEY);
  } catch (e) {
    toast(NO_FRESH, 1);
    return;
  }
  const next = latest.filter(x => x.id !== id);
  if (next.length === latest.length) {
    toast("이미 삭제된 기록입니다", 1), records = latest, renderRecList();
    return;
  }
  try {
    await saveRecords(next), records = next, toast("삭제되었습니다"), renderRecList();
  } catch (e) {
    toast("삭제 실패: " + e.message, 1);
  }
}

function exportCSV() {
  const q = norm(recFilterTxt), list = records.filter(r => {
    if (!q) return !0;
    const i = r.info || {};
    return norm(i.plate).includes(q) || norm(i.name).includes(q) || norm(i.phone).includes(q) || norm(r.type).includes(q);
  }), head = [ "제출일시", "차량번호", "브랜드", "차종", "주행거리", "성함", "연락처", "성별", "나이대", "진단유형", ...Q_SHORT.map((s, i) => `Q${i + 1} ${s}`), "특이사항" ], cell = v => (v = String(v ?? ""), 
  /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v), rows = list.map(r => {
    const i = r.info || {};
    return [ fmtDT(r.ts), i.plate, i.brand, i.model, i.km, i.name, i.phone, i.gender, i.age, r.type, ...Q.map((qq, qi) => r.answers && r.answers[qi] != null ? qq.o[r.answers[qi]] : ""), r.adminMemo || "" ].map(cell).join(",");
  }), csv = "\ufeff" + head.map(cell).join(",") + `\n` + rows.join(`\n`), a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ csv ], {
    type: "text/csv;charset=utf-8"
  })), a.download = `S9_설문기록_${fmtD(Date.now()).replace(/\./g, "")}.csv`, a.click(), 
  setTimeout(() => URL.revokeObjectURL(a.href), 3e3);
}

let vehFilterTxt = "";

function renderVehList() {
  const q = norm(vehFilterTxt), list = vehicles.filter(v => !q || norm(v.plate).includes(q) || norm(v.name).includes(q) || norm(v.phone).includes(q));
  $("veh-count").textContent = `${list.length}명`, $("veh-list").innerHTML = list.length ? list.map(v => `\n    <div class="row" onclick="openVeh(${v.id})">\n      <div class="r-main"><b>${esc(v.plate || "-")}</b> <span>${esc(v.model || "")}</span>\n        ${v.memo ? '<em class="memo-badge">📌 특이사항</em>' : ""}</div>\n      <div class="r-sub">${esc(v.name || "-")} · ${esc(v.phone || "-")} · ${esc(v.gender || "")} ${esc(v.age || "")}</div>\n      <div class="r-date">등록 ${fmtD(v.createdAt || v.id)}</div>\n    </div>`).join("") : '<p class="empty">등록된 고객이 없습니다.</p>', 
  $("veh-detail").style.display = "none", $("veh-listwrap").style.display = "block";
}

function vehSearch(v) {
  vehFilterTxt = v, renderVehList();
}

function openVeh(id) {
  const v = vehicles.find(x => x.id === id);
  if (!v) return;
  const related = records.filter(r => norm(r.info && r.info.plate) === norm(v.plate));
  $("veh-listwrap").style.display = "none", $("veh-detail").style.display = "block", 
  $("veh-detail").innerHTML = `\n    <button class="btn ghost sm" onclick="renderVehList()">← 목록으로</button>\n    <div class="card">\n      <div class="card-h">등록 고객 · ${esc(v.plate || "-")}</div>\n      <div class="grid4">\n        ${[ [ "plate", "차량번호" ], [ "model", "차종(브랜드 포함)" ], [ "name", "성함" ], [ "phone", "연락처" ], [ "gender", "성별" ], [ "age", "나이대" ] ].map(([k, l]) => `\n          <label class="fld"><b>${l}</b><input id="ev-${k}" value="${esc(v[k] || "")}"></label>`).join("")}\n      </div>\n      <h3>특이사항 (고객관리 메모)</h3>\n      <textarea id="ev-memo" rows="3" placeholder="예: 부품 직접 가져오는 고객 · 세차 금지 요청">${esc(v.memo || "")}</textarea>\n      ${related.length ? `<p class="fine">이 차량의 설문 기록 ${related.length}건 — [설문 기록] 탭에서 차량번호로 검색하면 볼 수 있습니다.</p>` : ""}\n      <div class="btnrow">\n        <button class="btn pri" onclick="saveVeh(${v.id})">💾 저장</button>\n        <button class="btn danger" onclick="delVeh(${v.id})">🗑 삭제</button>\n      </div>\n    </div>`;
}

async function saveVeh(id) {
  let latest;
  try {
    latest = await loadFresh(KEY_VEHICLE);
  } catch (e) {
    toast(NO_FRESH, 1);
    return;
  }
  const v = latest.find(x => x.id === id);
  if (!v) {
    toast("이미 삭제된 고객입니다", 1), vehicles = latest, renderVehList();
    return;
  }
  [ "plate", "model", "name", "phone", "gender", "age" ].forEach(k => v[k] = $("ev-" + k).value.trim()), 
  v.memo = $("ev-memo").value.trim();
  try {
    await saveVehicles(latest), vehicles = latest, toast("✅ 저장되었습니다"), openVeh(id);
  } catch (e) {
    toast("저장 실패: " + e.message, 1);
  }
}

async function delVeh(id) {
  if (!confirm(`이 고객 카드를 삭제할까요?\n(설문 기록은 삭제되지 않습니다)`)) return;
  let latest;
  try {
    latest = await loadFresh(KEY_VEHICLE);
  } catch (e) {
    toast(NO_FRESH, 1);
    return;
  }
  const next = latest.filter(x => x.id !== id);
  if (next.length === latest.length) {
    toast("이미 삭제된 고객입니다", 1), vehicles = latest, renderVehList();
    return;
  }
  try {
    await saveVehicles(next), vehicles = next, toast("삭제되었습니다"), renderVehList();
  } catch (e) {
    toast("삭제 실패: " + e.message, 1);
  }
}

gateOk() ? ($("gate").style.display = "none", $("app").style.display = "block", 
initData()) : ($("gate").style.display = "flex", $("gate-pw").addEventListener("keydown", e => {
  e.key === "Enter" && adminLogin();
})), window.__S9_VISITADMIN_BUILD = "va2";

try {
  const b = document.createElement("div");
  b.style.cssText = "max-width:1180px;margin:0 auto;text-align:right;font-size:10.5px;color:#B8C2BC;padding:6px 4px 14px;", 
  b.textContent = "관리자 페이지 빌드 va2 · 외부 JS 정상 로드됨", document.body.appendChild(b), console.log("[S9] visit_admin build va2 loaded");
} catch {}
