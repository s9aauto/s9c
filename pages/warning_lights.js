/* S9C 계기판 경고등 가이드 (샘플) — 로더 (아임웹 /warning_lights 코드 위젯이 부르는 파일)
     <div id="s9-warning_lights"></div>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/warning_lights.js"></script>
   · 화면·스타일·동작은 같은 폴더의 warning_lights.app.js 에 있습니다. 고칠 때는 src/warning_lights.html 을 고치고 tools/build_page.py 로 다시 만듭니다.
   · 이 파일은 warning_lights.app.js 를 10분마다 바뀌는 주소(?t=)로 불러옵니다
     (jsDelivr 가 @main 파일을 방문자 브라우저에 7일 동안 저장하게 하므로). 이 파일은 고치지 않습니다. */
(function () {
  'use strict';
  var NAME = 'warning_lights', SLOT = 's9-warning_lights';
  var cs = document.currentScript;
  var base = (cs && cs.src) ? cs.src.replace(/[^\/?#]*([?#].*)?$/, '') : 'https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/';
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
