/* S9C 고객방문 v10 (설문 · 정비사 페이지 · 상담 카드) — 로더 (아임웹 /check_point 코드 위젯이 부르는 파일)
     <div id="s9-check_point" data-cfg='{"mechPw":"(값)"}'></div>
     <script>window.S9_CFG=Object.assign(window.S9_CFG||{},{"mechPw":"(값)"});</script>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/check_point.js"></script>
   · 화면·스타일·동작은 같은 폴더의 check_point.app.js 에 있습니다. 고칠 때는 src/check_point.html 을 고치고 tools/build_page.py 로 다시 만듭니다.
   · 이 파일은 check_point.app.js 를 10분마다 바뀌는 주소(?t=)로 불러옵니다
     (jsDelivr 가 @main 파일을 방문자 브라우저에 7일 동안 저장하게 하므로). 이 파일은 고치지 않습니다.
   · 비밀번호·키(mechPw)는 이 저장소에 없습니다. 아임웹 위젯의 자리 div(data-cfg)와 설정 줄 두 곳에만 둡니다. */
(function () {
  'use strict';
  var NAME = 'check_point', SLOT = 's9-check_point';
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
