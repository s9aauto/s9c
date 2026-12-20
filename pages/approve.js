/* S9C 추가정비 동의 v3 — 로더 (아임웹 /approve 코드 위젯이 부르는 파일)
     <div id="s9approve" style="min-height:60vh">안내를 불러오는 중...</div>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/approve.js"></script>
   · 화면·스타일·동작은 같은 폴더의 approve.app.js 에 있습니다. 고칠 때는 그 파일을 고칩니다.
   · 이 파일은 approve.app.js 를 10분마다 바뀌는 주소(?t=)로 불러옵니다
     (jsDelivr 가 @main 파일을 방문자 브라우저에 7일 동안 저장하게 하므로). 이 파일은 고치지 않습니다. */
(function () {
  'use strict';
  var NAME = 'approve', SLOT = 's9approve';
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
