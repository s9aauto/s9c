#!/usr/bin/env python3
"""S9C 아임웹 페이지를 jsDelivr 로더용 파일로 만드는 도구 (2026-12-20)

  ① 화면 전체가 코드 위젯에 들어 있던 페이지 (원본 HTML → 본체 + 로더)
     python3 tools/build_page.py page <이름> "<설명>" --page </아임웹 주소>
            [--need 설정이름=설명 ...] [--hint "선택자=문구"] [--banner]
       src/<이름>.html  →  pages/<이름>.app.js (본체) + pages/<이름>.js (로더)

  ② 이미 JS 파일 하나로 되어 있는 페이지 (본체는 pages/<이름>.app.js 에 그대로 두고 로더만 만듦)
     python3 tools/build_page.py loader <이름> <자리 id> "<설명>" --page </아임웹 주소> [--inner "<불러오는 중 문구>"] [--style "<자리 div 스타일>"] [--need 설정이름=설명 ...]
       →  pages/<이름>.js (로더)

 · 원본 HTML 은 한 글자도 바꾸지 않고 문자열로 담습니다(백틱 · ${ · 역슬래시만 이스케이프).
   줄바꿈은 LF 로 담습니다 — 브라우저도 페이지를 읽을 때 CRLF 를 LF 로 바꾸므로 동작은 같습니다.
 · 본체는 원본 HTML 을 자리 div 안에 그대로 넣고, <script> 를 원본 순서대로 하나씩 실행합니다
   (전역 함수와 인라인 onclick 이 원본과 똑같이 동작).
 · --need 로 적은 설정(비밀번호·키)은 저장소에 두지 않습니다. 아임웹 코드 위젯의 자리 div(data-cfg)와
   설정 줄(window.S9_CFG)에서 읽습니다. 설정이 6초 안에 보이지 않으면 --hint / --banner 로 알려 줍니다.
 · 만들기 전에 tools/check_secrets.py 를 돌려 비밀값처럼 보이는 것이 있으면 멈춥니다(공개 저장소).
"""
import argparse, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CDN = 'https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/'
PURGE = 'https://purge.jsdelivr.net/gh/s9aauto/s9c@main/pages/'


def js_template(text):
    """JS 템플릿 문자열(백틱) 안에 그대로 넣을 수 있게 이스케이프"""
    return text.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')


def stub_lines(slot_id, need, name, inner='', attr=''):
    """아임웹 코드 위젯에 넣는 줄 (값 자리는 (값) 으로 표시)"""
    lines = []
    if need:
        cfg = json.dumps({k: '(값)' for k, _ in need}, ensure_ascii=False, separators=(',', ':'))
        lines.append('<div id="%s" data-cfg=\'%s\'%s>%s</div>' % (slot_id, cfg, attr, inner))
        lines.append('<script>window.S9_CFG=Object.assign(window.S9_CFG||{},%s);</script>' % cfg)
    else:
        lines.append('<div id="%s"%s>%s</div>' % (slot_id, attr, inner))
    lines.append('<script src="%s%s.js"></script>' % (CDN, name))
    return lines


APP = r'''/* @@DESC@@ — 화면·스타일·동작 (아임웹 @@PAGE@@)
   tools/build_page.py 가 src/@@NAME@@.html 에서 만든 파일입니다. 이 파일은 직접 고치지 않습니다.
   고칠 때: src/@@NAME@@.html 수정 → @@CMD@@
   로더 @@NAME@@.js 가 이 파일을 10분마다 바뀌는 주소(?t=)로 불러옵니다.
   반영: push 하고 5분쯤 뒤 @@PURGE@@@@NAME@@.app.js 를 한 번 열기
   비밀번호·키는 이 저장소에 없습니다@@NEEDNOTE@@ */
(function () {
  var NAME = "@@NAME@@";
  var NEED = @@NEED@@;     // [설정 이름, 설명] — 아임웹 코드 위젯에서 읽는 값
  var HINT = @@HINT@@;     // 설정이 없을 때 [선택자, 문구] 로 알림
  var BANNER = @@BANNER@@;   // 설정이 없을 때 화면 위에 안내 띠를 띄울지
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

  /* ───────────── 원본 HTML (src/@@NAME@@.html 그대로) ───────────── */
  var HTML = `@@HTML@@`;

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
'''

LOADER = r'''/* @@DESC@@ — 로더 (아임웹 @@PAGE@@ 코드 위젯이 부르는 파일)
@@STUB@@
   · 화면·스타일·동작은 같은 폴더의 @@NAME@@.app.js 에 있습니다.@@EDITNOTE@@
   · 이 파일은 @@NAME@@.app.js 를 10분마다 바뀌는 주소(?t=)로 불러옵니다
     (jsDelivr 가 @main 파일을 방문자 브라우저에 7일 동안 저장하게 하므로). 이 파일은 고치지 않습니다.@@NEEDNOTE@@ */
(function () {
  'use strict';
  var NAME = '@@NAME@@', SLOT = '@@SLOT@@';
  var cs = document.currentScript;
  var base = (cs && cs.src) ? cs.src.replace(/[^\/?#]*([?#].*)?$/, '') : '@@CDN@@';
  if (!document.getElementById(SLOT)) {
    var slot = document.createElement('div'); slot.id = SLOT;
    if (cs && cs.parentNode && document.body && document.body.contains(cs)) cs.parentNode.insertBefore(slot, cs);
    else document.body.appendChild(slot);
  }
  if (document.querySelector('script[data-s9c-app="' + NAME + '"]')) return;
  var app = document.createElement('script');
  app.src = base + NAME + '.app.js?t=' + Math.floor(Date.now() / 600000);
  app.setAttribute('data-s9c-app', NAME);
  (document.head || document.documentElement).appendChild(app);
})();
'''


def fill(tpl, **kw):
    for k, v in kw.items():
        tpl = tpl.replace('@@' + k + '@@', v)
    if '@@' in tpl.split('var HTML = `')[0]:
        sys.exit('멈춤: 채우지 못한 자리가 남았습니다')
    return tpl


def write(path, text):
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    print('만듦:', os.path.relpath(path, ROOT), len(text.encode('utf-8')), 'B')


def check_secrets(paths):
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'check_secrets.py')] + paths)
    if r.returncode != 0:
        sys.exit('멈춤: 비밀값처럼 보이는 것이 있어 만들지 않았습니다')


def main():
    ap = argparse.ArgumentParser(description='S9C 페이지 → jsDelivr 로더용 파일')
    sub = ap.add_subparsers(dest='mode', required=True)
    p = sub.add_parser('page')
    p.add_argument('name'); p.add_argument('desc'); p.add_argument('--page', required=True)
    p.add_argument('--need', action='append', default=[]); p.add_argument('--hint'); p.add_argument('--banner', action='store_true')
    l = sub.add_parser('loader')
    l.add_argument('name'); l.add_argument('slot'); l.add_argument('desc'); l.add_argument('--page', required=True)
    l.add_argument('--inner', default=''); l.add_argument('--style', default='')
    l.add_argument('--need', action='append', default=[])   # 본체가 아임웹 위젯에서 읽는 설정 (이름=설명)
    a = ap.parse_args()
    cmd = 'python3 tools/build_page.py ' + ' '.join(json.dumps(x, ensure_ascii=False) if (' ' in x or '=' in x or '#' in x) else x for x in sys.argv[1:])

    if a.mode == 'loader':
        body = os.path.join(ROOT, 'pages', a.name + '.app.js')
        if not os.path.exists(body):
            sys.exit('멈춤: pages/%s.app.js 가 없습니다' % a.name)
        check_secrets([body])
        lneed = [x.split('=', 1) for x in a.need]
        stub = '\n'.join('     ' + s for s in stub_lines(a.slot, lneed, a.name, a.inner, (' style="%s"' % a.style) if a.style else ''))
        write(os.path.join(ROOT, 'pages', a.name + '.js'), fill(
            LOADER, DESC=a.desc, PAGE=a.page, STUB=stub, NAME=a.name, SLOT=a.slot, CDN=CDN,
            EDITNOTE=' 고칠 때는 그 파일을 고칩니다.',
            NEEDNOTE=('\n   · 비밀번호·키(%s)는 이 저장소에 없습니다. 아임웹 위젯의 자리 div(data-cfg)와 설정 줄 두 곳에만 둡니다.'
                      % ', '.join(k for k, _ in lneed)) if lneed else ''))
        return

    src = os.path.join(ROOT, 'src', a.name + '.html')
    check_secrets([src])
    html = open(src, 'rb').read().decode('utf-8').replace('\r\n', '\n').replace('\r', '\n')
    need = [x.split('=', 1) for x in a.need]
    hint = a.hint.split('=', 1) if a.hint else None
    neednote = ('. 아임웹 코드 위젯의 자리 div(data-cfg)와 설정 줄(window.S9_CFG)에서 읽습니다: '
                + ', '.join('%s(%s)' % (k, v) for k, v in need)) if need else '.'
    write(os.path.join(ROOT, 'pages', a.name + '.app.js'), fill(
        APP, DESC=a.desc, PAGE=a.page, NAME=a.name, CMD=cmd, PURGE=PURGE, NEEDNOTE=neednote,
        NEED=json.dumps(need, ensure_ascii=False), HINT=json.dumps(hint, ensure_ascii=False),
        BANNER='true' if a.banner else 'false', HTML=js_template(html)))
    stub = '\n'.join('     ' + s for s in stub_lines('s9-' + a.name, need, a.name))
    write(os.path.join(ROOT, 'pages', a.name + '.js'), fill(
        LOADER, DESC=a.desc, PAGE=a.page, STUB=stub, NAME=a.name, SLOT='s9-' + a.name, CDN=CDN,
        EDITNOTE=' 고칠 때는 src/%s.html 을 고치고 tools/build_page.py 로 다시 만듭니다.' % a.name,
        NEEDNOTE=('\n   · 비밀번호·키(%s)는 이 저장소에 없습니다. 아임웹 위젯의 자리 div(data-cfg)와 설정 줄 두 곳에만 둡니다.'
                  % ', '.join(k for k, _ in need)) if need else ''))


if __name__ == '__main__':
    main()
