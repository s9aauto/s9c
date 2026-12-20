// S9C 회귀 시험: 같은 화면을 "코드 위젯에 통째로 붙였을 때"와 "로더로 불러왔을 때" 똑같이 동작하는지 실제 크롬에서 대조한다.
//   준비: cd tools/test && npm install        실행: node equiv.mjs [페이지 이름]
//   크롬 위치는 CHROME 환경변수로 (기본 /usr/bin/google-chrome). 바깥 서버에는 접속하지 않는다(가짜 서버로 응답).
//   src/ 나 pages/ 를 고친 뒤 push 하기 전에 돌린다. 설정값은 시험용 가짜 값을 쓴다.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import crypto from 'crypto';
import * as acorn from 'acorn';

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const REPO = fileURLToPath(new URL('../../', import.meta.url));
const CFG = { mechPw: '13572468', careKey: '0000', adminPw: '24681357' };            // 시험용 가짜 값 (실제 값은 아임웹 위젯에만 있음)
const SUPA = 'https://sdzcpjogqvhqkrbvzoxx.supabase.co';
const CDN = 'https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/';
const UMD = fs.readFileSync(createRequire(import.meta.url).resolve('@supabase/supabase-js/dist/umd/supabase.js'), 'utf8');
const BASE_MS = Date.UTC(2026, 11, 20, 1, 0, 0);          // 고정 시각 (한국 시간 12-20 10:00)
const only = process.argv[2] || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mask = s => { let t = String(s); for (const v of Object.values(CFG)) if (v && v.length >= 6) t = t.split(v).join('«가림»'); return t; };
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 12);
const attr = s => String(s).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');

const ROOTDIV = {
  report: '<div id="s9report" style="min-height:60vh">보고서를 불러오는 중...</div>',
  approve: '<div id="s9approve" style="min-height:60vh">안내를 불러오는 중...</div>',
  admin_s9c: '<div id="s9admin" style="min-height:70vh">관리자 페이지를 불러오는 중...</div>',
  // 방문 관리자: 화면 틀은 아임웹에 있으므로 시험용 대역 화면(fixtures) + 설정 자리 div 를 쓴다
  visit_admin: fs.readFileSync(REPO + 'tools/test/fixtures/visit_admin.html', 'utf8') + '\n<div id="s9-visit_admin" data-cfg=\'' + attr(JSON.stringify({ adminPw: CFG.adminPw })) + '\' style="display:none"></div>',
};
const NEED = { check_point: ['mechPw'], km_check: ['careKey'], maintenance: [], warning_lights: [], index: [] };
// id 가 없는 화면은 여기 적은 요소들의 위치·크기를 비교한다
const GEO_SEL = { index: '.s9-topbar, .s9-topbar .s9brand img, .s9-topbar .s9nav a, .s9-topbar .s9auth a, .wrap, .wrap header, .wordmark-ko, .tagline, .gauge, .lede, .menu, .card, .card .icon, .card .title, .card .desc, .card .arrow, .wrap footer' };
const URLS = { index: '/', check_point: '/check_point', km_check: '/km_check', maintenance: '/maintenance', warning_lights: '/warning_lights',
  report: '/report?t=demo', approve: '/approve?t=abc123', admin_s9c: '/admin_s9c', visit_admin: '/visit_admin' };

function widgetA(name) {                       // 코드 위젯에 통째로 붙이는 방식
  if (ROOTDIV[name]) return ROOTDIV[name] + '\n<script src="' + CDN + 'pages/' + name + '.app.js"></script>';
  const keys = NEED[name];
  const cfg = keys.length ? '<script>window.S9_CFG=Object.assign(window.S9_CFG||{},' + JSON.stringify(Object.fromEntries(keys.map(k => [k, CFG[k]]))) + ');</script>\n' : '';
  return cfg + fs.readFileSync(REPO + 'src/' + name + '.html', 'utf8');
}
function widgetB(name, withCfg = true) {       // 새 방식 (아임웹에 붙일 줄)
  if (ROOTDIV[name]) return ROOTDIV[name] + '\n<script src="' + CDN + 'pages/' + name + '.js"></script>';
  const keys = NEED[name];
  if (!keys.length || !withCfg) return '<div id="s9-' + name + '"></div>\n<script src="' + CDN + 'pages/' + name + '.js"></script>';
  const cfg = JSON.stringify(Object.fromEntries(keys.map(k => [k, CFG[k]])));
  return '<div id="s9-' + name + '" data-cfg=\'' + attr(cfg) + '\'></div>\n<script>window.S9_CFG=Object.assign(window.S9_CFG||{},' + cfg + ');</script>\n<script src="' + CDN + 'pages/' + name + '.js"></script>';
}
function host(widget, late) {
  const head = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>S9C 사이트</title>'
    + '<style>body{margin:0;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#333}.site-hd{height:60px;background:#222;color:#fff}.site-ft{padding:20px;background:#eee}'
    + 'a{color:#06c}img{max-width:100%}</style></head><body><div class="site-hd">S9C 사이트 머리</div>';
  const foot = '<div class="site-ft">사이트 하단 정보</div>';
  if (!late) return head + '<div id="widget">' + widget + '</div>' + foot + '</body></html>';
  // 아임웹처럼 "위젯의 스크립트를 페이지가 다 뜬 뒤 따로 실행"하는 경우를 흉내 낸다
  return head + '<div id="widget"></div>' + foot + '<script>window.addEventListener("load",function(){setTimeout(function(){var w=document.getElementById("widget");w.innerHTML='
    + JSON.stringify(widget).replace(/<\/script/gi, '<\\/script') + ';var ss=[].slice.call(w.querySelectorAll("script"));(function n(i){if(i>=ss.length)return;var o=ss[i],s=document.createElement("script");'
    + 'for(var a=0;a<o.attributes.length;a++)s.setAttribute(o.attributes[a].name,o.attributes[a].value);if(o.src){s.onload=s.onerror=function(){n(i+1)};document.body.appendChild(s);o.remove();}'
    + 'else{s.text=o.textContent;document.body.appendChild(s);o.remove();n(i+1);}})(0);},300);});</script></body></html>';
}

/* ── 가짜 서버: 두 방식에 똑같이 응답한다 ── */
function backend(store, req) {
  const u = new URL(req.url()), m = req.method(), p = u.pathname;
  const J = (status, obj) => ({ status, contentType: 'application/json; charset=utf-8', body: typeof obj === 'string' ? obj : JSON.stringify(obj) });
  if (p === '/rest/v1/s9_store') {
    if (m === 'GET') {
      const k = u.searchParams.get('key') || '';
      let rows = [...store.entries()].map(([key, value]) => ({ key, value, updated_at: '2026-12-20T01:00:00+00:00' }));
      if (k.startsWith('eq.')) rows = rows.filter(r => r.key === k.slice(3));
      else if (k.startsWith('like.')) { const pre = k.slice(5).replace(/[*%]+$/, ''); rows = rows.filter(r => r.key.startsWith(pre)); }
      else if (k.startsWith('in.(')) { const set = k.slice(4, -1).split(',').map(x => x.replace(/^"|"$/g, '')); rows = rows.filter(r => set.includes(r.key)); }
      return J(200, rows);
    }
    try { const b = JSON.parse(req.postData() || '[]'); (Array.isArray(b) ? b : [b]).forEach(r => { if (r && r.key != null) store.set(r.key, r.value); }); } catch (e) {}
    return J(201, '');
  }
  if (p.startsWith('/rest/v1/vehicles')) return J(404, { code: 'PGRST205', details: null, hint: null, message: "Could not find the table 'public.vehicles' in the schema cache" });
  if (p === '/rest/v1/inspections') return m === 'GET' ? J(200, []) : J(201, [{ id: '00000000-0000-4000-8000-000000000001' }]);
  if (p.startsWith('/rest/v1/inspection_') || p === '/rest/v1/s9_cars') return m === 'GET' ? J(200, []) : J(201, []);
  if (p.startsWith('/rest/v1/rpc/')) return J(200, { ok: false, error: 'bad' });
  if (p === '/functions/v1/s9-care/car/exists') return J(200, { ok: true, exists: false });
  if (p === '/functions/v1/s9-care/car/load') return J(200, { ok: true, data: { plate: '12가3456', model: 'C250d', fuel: 'dsl', drive: '2wd', cond: 'mix', km: 65000, last: { eo: { km: 60000, date: '2026-06-01' } }, logs: [] } });
  if (p.startsWith('/functions/v1/')) return J(200, { ok: false });
  if (/\/findings\/[^/]+\/data\.json$/.test(p)) return J(200, { plate: '12가3456', model: 'C250d', item: '엔진오일 교환', date: '2026-12-20', text: '브레이크 패드 마모가 확인되어 교환을 권해 드립니다.', time: '10:00', phone: '010-0000-0000', media: [] });
  if (p.startsWith('/storage/v1/object/') && m === 'GET') return J(400, { statusCode: '404', error: 'not_found', message: 'Object not found' });
  if (p.startsWith('/storage/v1/object/')) return J(200, { Key: 'ok' });
  return J(200, {});
}

const INIT = (BASE) => {
  const RD = Date;
  function FD(...a) { if (!(this instanceof FD)) return new RD(BASE).toString(); return a.length ? new RD(...a) : new RD(BASE); }
  FD.prototype = RD.prototype; FD.now = () => BASE; FD.parse = RD.parse; FD.UTC = RD.UTC;
  window.Date = FD;
  let s = 123456789; Math.random = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
};

const SNAP = (name, geoSel) => {
  const src = document.getElementById('widget');
  const w = src.cloneNode(true);
  const slot = w.querySelector('#s9-' + name);
  if (slot) { while (slot.firstChild) slot.parentNode.insertBefore(slot.firstChild, slot); slot.remove(); }
  w.querySelectorAll('script').forEach(s => {
    const u = s.getAttribute('src') || '';
    if (s.hasAttribute('data-s9c-app') || /\/pages\/[\w.]+\.js/.test(u) || /^\s*window\.S9_CFG=/.test(s.textContent)) s.remove();
    else s.textContent = '';
  });
  const shadowOf = e => e.shadowRoot ? e.shadowRoot.innerHTML : null;
  const all = [...src.querySelectorAll('*')];
  return {
    html: w.innerHTML.replace(/\s+/g, ' ').trim(),
    values: [...src.querySelectorAll('input,select,textarea')].map(e => [e.id || e.name || e.getAttribute('data-el') || '', e.type, e.type === 'password' ? 'len' + e.value.length : e.value, !!e.checked]),
    shadow: all.concat([src]).map(shadowOf).filter(x => x !== null),
    bodyExtra: [...document.body.children].filter(e => e.id !== 'widget' && !e.classList.contains('site-hd') && !e.classList.contains('site-ft') && e.tagName !== 'SCRIPT')
      .map(e => e.outerHTML.replace(/\s+/g, ' ').slice(0, 4000) + (e.shadowRoot ? ' #shadow:' + e.shadowRoot.innerHTML : '')),
    head: [...document.head.children].filter(e => !e.hasAttribute('data-s9c-app')).map(e => e.tagName + ':' + (e.getAttribute('href') || e.getAttribute('src') || e.getAttribute('name') || e.textContent.length)),
    title: document.title,
    ls: JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])),
    geo: all.filter(e => e.id && e.id !== 's9-' + name).map(e => { const r = e.getBoundingClientRect(); return [e.id, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }),
    page: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
    vis: all.filter(e => e.id && e.id !== 's9-' + name).map(e => e.id + ':' + getComputedStyle(e).display),
    geo2: geoSel ? [...src.querySelectorAll(geoSel)].map(e => { const r = e.getBoundingClientRect(); return [e.tagName + '.' + String(e.className).split(' ')[0], Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), getComputedStyle(e).display]; }) : [],
    bodyCss: (cs => [cs.display, cs.flexDirection, cs.alignItems, cs.backgroundColor, cs.color])(getComputedStyle(document.body)),
  };
};

function topNames(code) {
  const out = [];
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  const pat = n => { if (!n) return; if (n.type === 'Identifier') out.push(n.name); else if (n.type === 'ObjectPattern') n.properties.forEach(p => pat(p.value || p.argument)); else if (n.type === 'ArrayPattern') n.elements.forEach(pat); else if (n.type === 'AssignmentPattern') pat(n.left); else if (n.type === 'RestElement') pat(n.argument); };
  for (const n of ast.body) {
    if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') out.push(n.id.name);
    else if (n.type === 'VariableDeclaration') n.declarations.forEach(d => pat(d.id));
  }
  return [...new Set(out)];
}
function mainScript(name) {
  const t = fs.readFileSync(REPO + 'src/' + name + '.html', 'utf8');
  const all = [...t.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  return all.sort((a, b) => b.length - a.length)[0] || '';
}

/* ── 화면 조작 ── */
const settle = async page => { await page.waitForNetworkIdle({ idleTime: 350, timeout: 15000 }).catch(() => {}); await sleep(120); };
const type = (page, sel, v) => page.$eval(sel, (el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
const click = async (page, sel) => { await page.waitForSelector(sel, { visible: true, timeout: 8000 }); await page.click(sel); };
const inShadow = (page, host, fn, ...args) => page.evaluate((host, fn, args) => (new Function('root', 'args', 'return (' + fn + ')(root, ...args)'))(document.querySelector(host).shadowRoot, args), host, fn.toString(), args);

const FLOWS = {
  async index(page, S) {
    await page.waitForSelector('.menu .card', { timeout: 20000 }); await settle(page); await S('처음 화면');
    await page.evaluate(() => window.scrollTo(0, 400)); await sleep(250); await S('스크롤 뒤(상단바 고정)');
    await page.hover('.menu .card:nth-child(2)'); await sleep(350); await S('카드에 마우스 올림');
  },
  async check_point(page, S, opt) {
    await page.waitForSelector('#f-plate', { timeout: 20000 }); await settle(page); await S('처음 화면');
    for (const [id, v] of [['f-plate', '12가 3456'], ['f-brand', '벤츠'], ['f-model', 'cls 350'], ['f-km', '85000'], ['f-name', '홍길동'], ['f-phone', '010-0000-0000']]) await type(page, '#' + id, v);
    await page.select('#f-gender', '남성'); await page.select('#f-age', '40대');
    await click(page, '#qcard .btn.pri'); await page.waitForSelector('#qcard .opt'); await settle(page); await S('1번 문항');
    for (let i = 0; i < 9; i++) {
      const n = await page.$$eval('#qcard .opts .opt', els => els.length);
      await click(page, '#qcard .opts .opt:nth-child(' + ((i % n) + 1) + ')');
      await click(page, '#qcard .btn.pri'); await sleep(50);
    }
    await page.waitForSelector('#qcard .result-title', { timeout: 8000 }); await settle(page); await S('진단 결과(저장)');
    await click(page, '#v-survey .mech-link'); await page.waitForSelector('#mech-login', { visible: true }); await S('정비사 로그인 화면');
    await type(page, '#mech-pw', '000000'); await click(page, '#mech-login .btn.pri'); await sleep(120); await S('틀린 비밀번호');
    if (opt.noCfg) { await type(page, '#mech-pw', ''); await click(page, '#mech-login .btn.pri'); await sleep(150); await S('설정 없음: 빈 비밀번호'); }
    await type(page, '#mech-pw', CFG.mechPw); await click(page, '#mech-login .btn.pri'); await sleep(200);
    if (opt.noCfg) {
      await S('설정 없음: 맞는 비밀번호도 거절'); await sleep(6600); await S('설정 없음: 6초 뒤 안내');
      return;
    }
    await page.waitForSelector('#mech-main', { visible: true, timeout: 5000 }); await settle(page); await S('로그인 뒤 고객 조회');
    await click(page, '#mech-list .rec'); await page.waitForSelector('#mech-detail', { visible: true, timeout: 5000 }); await settle(page); await S('설문 상세(상담 카드)');
    await page.evaluate(() => { window.__open = []; window.open = function (u) { window.__open.push(String(u)); return { location: {}, close() {}, document: { write() {}, close() {} } }; }; });
  },
  async km_check(page, S, opt) {
    await page.waitForSelector('#search-plate', { timeout: 20000 }); await settle(page); await S('처음 화면');
    await type(page, '#search-plate', '12가 3456'); await click(page, '#s1 .searchbar button'); await settle(page); await S('조회 뒤');
    for (const [id, v] of [['v-plate', '12가3456'], ['v-brand', '벤츠'], ['v-model', 'C250d'], ['v-year', '2022'], ['v-km', '70000'], ['v-name', '홍길동'], ['v-phone', '010-0000-0000']]) await type(page, '#' + id, v);
    await click(page, '#s1 > button.btn.btn-primary'); await page.waitForSelector('#s2.on', { timeout: 8000 }); await settle(page); await S('2단계(점검)');
    await click(page, '#btn-draft-save'); await settle(page); await sleep(900); await settle(page); await S('임시저장 뒤');
    if (opt.noCfg) { await sleep(6600); await S('설정 없음: 6초 뒤 안내'); }
  },
  async maintenance(page, S) {
    await page.waitForSelector('#s9-plateIn', { timeout: 20000 }); await settle(page); await S('처음 화면');
    await type(page, '#s9-plateIn', '12가 3456'); await click(page, '#s9care [data-act="lookup"]'); await settle(page); await S('조회 뒤');
  },
  async warning_lights(page, S) {
    await page.waitForSelector('#lightGrid .light', { timeout: 20000 }); await settle(page); await S('처음 화면');
    await click(page, '#lightGrid .light:nth-child(1)'); await sleep(450); await S('경고등 1 열림');
    await click(page, '#sheet .btn.pri'); await sleep(450); await click(page, '#lightGrid .light:nth-child(5)'); await sleep(450); await S('경고등 5 열림');
  },
  async report(page, S) {
    await page.waitForFunction(() => { const h = document.getElementById('s9report'); return h && h.shadowRoot && h.shadowRoot.innerHTML.length > 500; }, { timeout: 20000 });
    await settle(page); await S('예시 보고서');
  },
  async approve(page, S) {
    await page.waitForFunction(() => { const h = document.getElementById('s9approve'); return h && h.querySelector('button'); }, { timeout: 20000 });
    await settle(page); await S('안내 화면');
    await page.evaluate(() => document.querySelector('#s9approve button').click()); await settle(page); await S('동의 누른 뒤');
  },
  async visit_admin(page, S) {
    await page.waitForFunction(() => window.__S9_VISITADMIN_BUILD, { timeout: 20000 }); await settle(page); await S('접속 화면');
    await type(page, '#gate-pw', '000000'); await click(page, '#gate-btn'); await sleep(100); await S('틀린 비밀번호');
    await type(page, '#gate-pw', CFG.adminPw); await click(page, '#gate-btn'); await settle(page); await S('대시보드');
    await click(page, '#tab-rec'); await sleep(100); await S('설문 기록');
    await page.evaluate(() => openRec(1)); await sleep(80);
    await page.evaluate(async () => { document.getElementById('er-memo').value = '시험 메모'; await saveRec(1); }); await settle(page); await S('설문 메모 저장');
    await click(page, '#tab-veh'); await sleep(100);
    await page.evaluate(async () => { window.confirm = () => true; await delVeh(12); }); await settle(page); await S('등록 고객 삭제');
  },
  async admin_s9c(page, S) {
    await page.waitForFunction(() => { const h = document.getElementById('s9admin'); return h && h.shadowRoot && h.shadowRoot.querySelector('[data-el="code"]'); }, { timeout: 20000 });
    await settle(page); await S('접속 화면');
    await inShadow(page, '#s9admin', (root) => { const i = root.querySelector('[data-el="code"]'); i.value = '00000000'; i.dispatchEvent(new Event('input', { bubbles: true })); const b = root.querySelector('button'); b.click(); });
    await settle(page); await sleep(300); await S('틀린 접속 코드');
  },
};

async function run(browser, name, variant, vp) {
  const ctx = await browser.createBrowserContext();          // 실행마다 깨끗한 브라우저(저장소 비어 있음)
  const page = await ctx.newPage();
  await page.setViewport(vp);
  await page.emulateTimezone('Asia/Seoul');
  await page.evaluateOnNewDocument(INIT, BASE_MS);
  const store = new Map(), reqs = [], errors = [], other = [];
  if (name === 'visit_admin') {           // 지어낸 설문 3건 · 등록 고객 2명
    const rec = (id, plate, nm, a) => ({ id, ts: new Date(BASE_MS - id * 86400000 * 20).toISOString(), info: { plate, brand: 'BMW', model: '520d', km: '80000', name: nm, phone: '010-0000-0000', gender: '남성', age: '40대' }, answers: a, type: '장기관리 · 직접결정형', body: '', recos: [] });
    store.set('s9-records', JSON.stringify([rec(1, '12가3456', '홍길동', [0, 0, 0, 0, 0, 0, 0, 0, 0]), rec(2, '34나5678', '김철수', [1, 1, 1, 1, 1, 1, 1, 1, 1]), rec(3, '12가3456', '홍길동', [2, 0, 2, 2, 0, 0, 1, 2, 3])]));
    store.set('s9-vehicles', JSON.stringify([{ id: 11, plate: '12가3456', model: 'BMW 520d', name: '홍길동', phone: '010-0000-0000', gender: '남성', age: '40대', memo: '', createdAt: BASE_MS }, { id: 12, plate: '34나5678', model: '벤츠 C200', name: '김철수', phone: '010-0000-0000', gender: '남성', age: '50대', memo: '세차 금지', createdAt: BASE_MS }]));
  }
  const late = variant === 'C', noCfg = variant === 'D';
  const widget = variant === 'A' ? widgetA(name) : widgetB(name, !noCfg);
  await page.setRequestInterception(true);
  page.on('request', req => {
    const url = req.url(), m = req.method();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' };
    try {
      if (url.startsWith('data:') || url.startsWith('blob:')) return req.continue();
      if (url.startsWith('https://s9c.co.kr/')) return req.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: host(widget, late) });
      if (url.startsWith(CDN)) {
        const f = REPO + url.slice(CDN.length).split('?')[0];
        if (!fs.existsSync(f)) return req.respond({ status: 404, body: 'not found' });
        return req.respond({ status: 200, contentType: 'application/javascript; charset=utf-8', headers: cors, body: fs.readFileSync(f) });
      }
      if (url.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js')) return req.respond({ status: 200, contentType: 'application/javascript; charset=utf-8', headers: cors, body: UMD });
      if (url.startsWith(SUPA)) {
        if (m === 'OPTIONS') return req.respond({ status: 204, headers: cors, body: '' });
        reqs.push(m + ' ' + url.slice(SUPA.length) + ' ' + (req.postData() || ''));
        const r = backend(store, req);
        return req.respond({ status: r.status, contentType: r.contentType, headers: cors, body: r.body });
      }
      other.push(m + ' ' + url.split('?')[0]);
      if (/\.css(\?|$)|fonts\.googleapis|css2/.test(url)) return req.respond({ status: 200, contentType: 'text/css', headers: cors, body: '' });
      return req.respond({ status: 204, headers: cors, body: '' });
    } catch (e) { errors.push('가로채기 오류 ' + e.message); try { req.abort(); } catch (_) {} }
  });
  page.on('pageerror', e => errors.push('오류: ' + mask(e.message).slice(0, 200)));
  page.on('console', msg => { if (['error', 'warning', 'warn'].includes(msg.type())) errors.push(msg.type() + ': ' + mask(msg.text()).slice(0, 200)); });
  page.on('dialog', d => { errors.push('창: ' + mask(d.message()).slice(0, 120)); d.dismiss().catch(() => {}); });
  const snaps = [];
  // 화면 전환 애니메이션이 끝난 뒤에 찍는다 (도중에 찍으면 1px 씩 어긋남)
  const S = async label => {
    await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 3000))]));
    snaps.push([label, await page.evaluate(SNAP, name, GEO_SEL[name] || '')]);
  };
  let flowError = null;
  await page.goto('https://s9c.co.kr' + URLS[name], { waitUntil: 'load' });
  try { await FLOWS[name](page, S, { noCfg }); } catch (e) { flowError = mask(e.message).slice(0, 300); }
  // 전역 이름(함수·상수)이 같은지
  let globals = null;
  if (!ROOTDIV[name]) {
    const names = topNames(mainScript(name));
    globals = await page.evaluate(ns => ns.map(n => { try { return [n, (0, eval)('typeof ' + n)]; } catch (e) { return [n, 'ERR:' + e.name]; } }), names);
  }
  // 비밀값이 같은 값으로 쓰이는지 (값 대신 지문만 비교)
  let secretFp = null;
  if (name === 'check_point') secretFp = sha(await page.evaluate(() => { try { return typeof MECH_PW === 'function' ? MECH_PW() : MECH_PW; } catch (e) { return 'ERR'; } }));
  const winExtra = await page.evaluate(() => Object.getOwnPropertyNames(window).filter(k => /^S9|^s9/.test(k)).sort());
  await page.close(); await ctx.close();
  return { snaps, reqs, errors, other: [...new Set(other)], globals, secretFp, flowError, winExtra };
}

function firstDiff(a, b) {
  const sa = typeof a === 'string' ? a : JSON.stringify(a), sb = typeof b === 'string' ? b : JSON.stringify(b);
  let i = 0; while (i < sa.length && i < sb.length && sa[i] === sb[i]) i++;
  return '위치 ' + i + ' | 통째: …' + mask(sa.slice(Math.max(0, i - 60), i + 90)) + '… | 로더: …' + mask(sb.slice(Math.max(0, i - 60), i + 90)) + '…';
}

let pass = 0, fail = 0;
function check(label, ok, detail) { if (ok) pass++; else { fail++; console.log('  ✗ ' + label + (detail ? '\n      ' + detail : '')); } }

function compare(tag, A, B, opt = {}) {
  check(tag + ' 조작 끝까지 진행(통째로 붙임)', !A.flowError, A.flowError);
  check(tag + ' 조작 끝까지 진행(로더)', !B.flowError, B.flowError);
  check(tag + ' 화면 수 같음', A.snaps.length === B.snaps.length, A.snaps.length + ' vs ' + B.snaps.length);
  for (let i = 0; i < Math.min(A.snaps.length, B.snaps.length); i++) {
    const [la, a] = A.snaps[i], [, b] = B.snaps[i];
    for (const f of ['html', 'values', 'shadow', 'bodyExtra', 'head', 'title', 'ls', 'geo', 'geo2', 'bodyCss', 'page', 'vis']) {
      if (opt.skip && opt.skip.includes(f)) continue;
      const sa = JSON.stringify(a[f]), sb = JSON.stringify(b[f]);
      check(tag + ' [' + la + '] ' + f, sa === sb, sa === sb ? '' : firstDiff(sa, sb));
    }
  }
  check(tag + ' 서버 요청 순서·내용 같음 (' + A.reqs.length + '건)', JSON.stringify(A.reqs) === JSON.stringify(B.reqs), firstDiff(A.reqs, B.reqs));
  check(tag + ' 오류·경고 같음 (' + A.errors.length + '건)', JSON.stringify([...A.errors].sort()) === JSON.stringify([...B.errors].sort()), 'A=' + JSON.stringify(A.errors).slice(0, 400) + ' | B=' + JSON.stringify(B.errors).slice(0, 400));
  if (A.globals) {
    const ga = A.globals.filter(g => g[0] !== 'MECH_PW'), gb = B.globals.filter(g => g[0] !== 'MECH_PW');
    check(tag + ' 전역 함수·상수 ' + ga.length + '개 같음', JSON.stringify(ga) === JSON.stringify(gb), firstDiff(ga, gb));
    check(tag + ' 전역 이름이 모두 살아 있음', gb.every(g => g[1] !== 'undefined' && !g[1].startsWith('ERR')), JSON.stringify(gb.filter(g => g[1] === 'undefined' || g[1].startsWith('ERR'))).slice(0, 300));
  }
  if (A.secretFp && !opt.noCfg) check(tag + ' 정비사 비밀번호가 같은 값으로 쓰임(지문 비교)', A.secretFp === B.secretFp);
  const wa = A.winExtra.filter(k => k !== 'S9_CFG').join(','), wb = B.winExtra.filter(k => k !== 'S9_CFG').join(',');
  check(tag + ' window 에 새로 생긴 이름이 같음(S9_CFG 제외)', wa === wb, wa + ' vs ' + wb);
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--no-proxy-server', '--dns-prefetch-disable', '--disable-features=NetworkPrediction'] });
const MOBILE = { width: 390, height: 844, deviceScaleFactor: 1 }, DESK = { width: 1280, height: 900, deviceScaleFactor: 1 };
const names = Object.keys(URLS).filter(n => !only || n === only);
for (const name of names) {
  const t0 = Date.now();
  const before = [pass, fail];
  const A = await run(browser, name, 'A', MOBILE), B = await run(browser, name, 'B', MOBILE);
  compare(name + ' 휴대폰', A, B, name === 'check_point' ? {} : {});
  const Ad = await run(browser, name, 'A', DESK), Bd = await run(browser, name, 'B', DESK);
  compare(name + ' PC', Ad, Bd);
  if (!ROOTDIV[name] || true) {
    const C = await run(browser, name, 'C', MOBILE);                       // 스크립트가 늦게 따로 실행되는 사이트
    compare(name + ' 늦게 실행', A, C, { skip: ['head', 'bodyExtra'] });
  }
  if (NEED[name] && NEED[name].length) {
    const D = await run(browser, name, 'D', MOBILE);                       // 아임웹에 설정을 빠뜨린 경우
    const last = D.snaps[D.snaps.length - 1];
    check(name + ' 설정 없음: 조작 진행', !D.flowError, D.flowError);
    if (name === 'check_point') {
      const s3 = D.snaps.find(s => s[0] === '진단 결과(저장)');
      check('check_point 설정 없음: 설문은 끝까지 저장됨', !!s3 && D.reqs.some(r => r.startsWith('POST /rest/v1/s9_store')));
      const rej = D.snaps.find(s => s[0].startsWith('설정 없음: 맞는'));
      check('check_point 설정 없음: 로그인되지 않음', !!rej && rej[1].vis.includes('mech-main:none') && rej[1].vis.includes('mech-login:block'));
      const emp = D.snaps.find(s => s[0] === '설정 없음: 빈 비밀번호');
      check('check_point 설정 없음: 빈 비밀번호로도 로그인되지 않음', !!emp && emp[1].vis.includes('mech-main:none') && emp[1].vis.includes('mech-login:block') && D.secretFp === sha(null));
      check('check_point 설정 없음: 6초 뒤 안내 문구', !!last && last[1].html.includes('정비사 비밀번호 설정이 없습니다'));
      check('check_point 설정 없음: 경고 1건', D.errors.filter(e => e.includes('[S9C]')).length === 1, JSON.stringify(D.errors).slice(0, 300));
    } else {
      check('km_check 설정 없음: 점검 화면까지 진행', D.snaps.some(s => s[0] === '2단계(점검)'));
      check('km_check 설정 없음: 6초 뒤 안내 띠', !!last && last[1].html.includes('설정이 없어 일부 기능이 꺼져 있습니다'));
      const a = A.reqs.find(r => r.includes('/car/load')), d = D.reqs.find(r => r.includes('/car/load'));
      check('km_check 설정 없음: 내차관리 요청의 해시가 달라짐(키 없이 보냄)', !!a && !!d && a !== d);
    }
  }
  if (name === 'km_check') {
    const a = A.reqs.filter(r => r.includes('/car/load')), b = B.reqs.filter(r => r.includes('/car/load'));
    check('km_check 내차관리 열람 요청이 지금과 글자 하나까지 같음', a.length > 0 && JSON.stringify(a) === JSON.stringify(b), a.length + '건 vs ' + b.length + '건');
  }
  console.log((fail === before[1] ? '✓ ' : '✗ ') + name + ': 확인 ' + (pass - before[0] + fail - before[1]) + '개 중 실패 ' + (fail - before[1])
    + ' | 화면 ' + A.snaps.length + '개 · 서버 요청 ' + A.reqs.length + '건 · 오류 ' + A.errors.length + '건 | ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
  if (A.errors.length) console.log('    통째로 붙였을 때도 나는 오류·경고: ' + JSON.stringify([...new Set(A.errors)]).slice(0, 500));
  if (A.other.length) console.log('    그 밖의 바깥 요청: ' + A.other.join(' , ').slice(0, 400));
}
await browser.close();
console.log('\n합계: 통과 ' + pass + ' · 실패 ' + fail);
process.exit(fail ? 1 : 0);
