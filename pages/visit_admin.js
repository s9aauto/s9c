/* S9C 고객 방문 관리자 va2 — 로더 (아임웹 /visit_admin 코드 위젯이 부르는 파일)
     <div id="s9-visit_admin" data-cfg='{"adminPw":"(값)"}' style="display:none"></div>
     <script>window.S9_CFG=Object.assign(window.S9_CFG||{},{"adminPw":"(값)"});</script>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/s9c@main/pages/visit_admin.js"></script>
   · 화면·스타일·동작은 같은 폴더의 visit_admin.app.js 에 있습니다. 고칠 때는 그 파일을 고칩니다.
   · 이 파일은 visit_admin.app.js 를 10분마다 바뀌는 주소(?t=)로 불러옵니다
     (jsDelivr 가 @main 파일을 방문자 브라우저에 7일 동안 저장하게 하므로). 이 파일은 고치지 않습니다.
   · 비밀번호·키(adminPw)는 이 저장소에 없습니다. 아임웹 위젯의 자리 div(data-cfg)와 설정 줄 두 곳에만 둡니다. */
(function () {
  'use strict';
  var NAME = 'visit_admin', SLOT = 's9-visit_admin';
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
