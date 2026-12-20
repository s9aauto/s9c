/* ═══════════════════════════════════════════════════════
   S9 MOTORS 추가정비 안내(고객 동의) 페이지 — s9c-approve.js  v3
   (v3: 상호·주소·연락처 통일 — S9 MOTORS · 경기도 광명시 두길로10 · 010-4146-6461)
   ───────────────────────────────────────────────────────
   Supabase Storage는 HTML 파일을 화면으로 보여주지 않으므로(정책),
   안내 페이지는 s9c.co.kr 안에 두고 내용만 서버에서 불러옵니다.

   [설치 — 최초 1회]
   ① 이 파일을 Supabase Storage → vehicle-reports/app/ 에 업로드
   ② 아임웹에서 새 페이지 생성 — 페이지 주소(슬러그)를 반드시 approve 로
      (최종 주소가 https://s9c.co.kr/approve 가 되도록)
   ③ 그 페이지에 HTML 위젯 추가 후 아래 두 줄 입력:

   <div id="s9approve" style="min-height:60vh">안내를 불러오는 중...</div>
   <script src="https://sdzcpjogqvhqkrbvzoxx.supabase.co/storage/v1/object/public/vehicle-reports/app/s9c-approve.js?v=3"></script>

   앱에서 [고객에게 보내기]를 누르면 s9c.co.kr/approve?t=... 링크가
   복사되며, 고객이 동의하면 앱이 30초 안에 자동으로 승인 처리합니다.
   ═══════════════════════════════════════════════════════ */
(function(){
  var SUPA_URL='https://sdzcpjogqvhqkrbvzoxx.supabase.co';
  var SUPA_KEY='sb_publishable_LyJzLPc51UEWHtPtLJqqIg_ugA1D_78';
  var TEL='01041466461';
  var G='#006039', GD='#A37E2C';

  var box=document.getElementById('s9approve');
  if(!box)return;

  function esc(s){return String(s==null?'':s).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c];});}
  function pub(p){return SUPA_URL+'/storage/v1/object/public/vehicle-reports/'+p;}

  var token=new URLSearchParams(location.search).get('t')||'';
  if(!token||!/^[A-Za-z0-9_]+$/.test(token)){
    box.innerHTML='<div style="text-align:center;padding:60px 20px;color:#667085;font-size:14px">안내 정보를 찾을 수 없습니다.<br>정비소에서 받은 링크로 다시 접속해 주세요.<br><br>S9 MOTORS · 010-4146-6461</div>';
    return;
  }

  var okMsg='';

  function render(d,approved){
    okMsg='[S9 MOTORS] '+d.plate+' 차량 추가정비 진행에 동의합니다.';
    var tel=String(d.phone||'').replace(/[^0-9]/g,'')||TEL;   // 지정 번호 없으면 정비소 대표번호
    var telShow=d.phone?esc(d.phone):'010-4146-6461';
    var media=(d.media||[]).map(function(m){
      return m.type==='video'
        ?'<video controls playsinline src="'+m.data+'" style="width:100%;border-radius:12px;border:1px solid #E4E7EC;margin:0 0 10px;display:block"></video>'
        :'<img src="'+m.data+'" style="width:100%;border-radius:12px;border:1px solid #E4E7EC;margin:0 0 10px;display:block">';
    }).join('');

    box.innerHTML=''
    +'<div style="max-width:430px;margin:0 auto;background:#fff;font-family:\'Malgun Gothic\',\'Apple SD Gothic Neo\',\'Noto Sans KR\',sans-serif;color:#101828">'

    +'<div style="background:'+G+';color:#fff;padding:20px;border-radius:0 0 18px 18px">'
    +'<div style="font-size:13px;font-weight:800;letter-spacing:1px;color:#F0D9A6">S9 MOTORS</div>'
    +'<div style="font-size:21px;font-weight:800;margin:10px 0 6px">정비 중 특이사항 안내</div>'
    +'<div style="font-size:15px;font-weight:800;color:#F0D9A6">'+esc(d.plate)+' &nbsp;·&nbsp; '+esc(d.model||'')+'</div>'
    +'<div style="font-size:12px;color:#BFD9CC;margin-top:5px">'+esc(d.item||'')+' &nbsp;·&nbsp; '+esc(d.date||'')+'</div>'
    +'</div>'

    +'<div style="padding:20px">'
    +'<div style="display:inline-block;background:'+GD+';color:#fff;font-size:12px;font-weight:800;padding:6px 12px;border-radius:99px 99px 99px 0;margin:0 0 -1px 4px;position:relative;z-index:1">담당 정비사 안내</div>'
    +'<div style="background:#FBF6EA;border:2px solid '+GD+';border-radius:14px;padding:17px 16px;font-size:15px;font-weight:700;line-height:1.8;word-break:keep-all;color:#3d2f10">'
    +esc(d.text).replace(/\n/g,'<br>')
    +'</div>'
    +(media?'<div style="margin-top:16px">'+media+'</div>':'')

    +'<div style="font-size:13px;color:#475467;line-height:1.7;margin:16px 2px 0;word-break:keep-all">위 내용의 추가 정비 진행에 동의하시면 아래 버튼을 눌러주세요.</div>'

    +'<button id="s9apv" style="display:'+(approved?'none':'block')+';width:100%;padding:19px 10px;margin-top:14px;'
    +'background:'+GD+';color:#fff;font-size:18px;font-weight:800;font-family:inherit;'
    +'border:none;border-radius:15px;cursor:pointer;box-shadow:0 5px 16px rgba(163,126,44,.35)">'
    +'✓ &nbsp;추가작업 진행에 동의합니다</button>'

    +'<div id="s9done" style="display:'+(approved?'block':'none')+';background:#E8F1EC;border:2px solid '+G+';border-radius:15px;padding:18px 15px;margin-top:14px;text-align:center">'
    +'<div style="font-size:16px;font-weight:800;color:'+G+'">✓ 추가작업 진행에 동의하셨습니다</div>'
    +'<div style="font-size:12.5px;color:#475467;line-height:1.7;margin:9px 0 14px">동의가 정비소에 전달되었습니다.<br>아래 버튼으로 확인 연락을 주시면 더 빠르게 진행됩니다.</div>'
    +'<div style="display:flex;gap:8px">'
    +'<a href="tel:'+tel+'" style="flex:1;padding:13px 4px;border-radius:12px;border:1.5px solid '+G+';background:#fff;font-size:13.5px;font-weight:800;color:'+G+';text-decoration:none;text-align:center">📞 전화</a>'
    +'<a href="sms:'+tel+'?body='+encodeURIComponent(okMsg)+'" style="flex:1;padding:13px 4px;border-radius:12px;border:1.5px solid '+G+';background:#fff;font-size:13.5px;font-weight:800;color:'+G+';text-decoration:none;text-align:center">💬 문자</a>'
    +'<button id="s9cp" style="flex:1;padding:13px 4px;border-radius:12px;border:none;background:'+G+';color:#fff;font-size:13.5px;font-weight:800;font-family:inherit;cursor:pointer">📋 문구 복사</button>'
    +'</div>'
    +'<div style="font-size:11.5px;color:#667085;margin-top:10px">담당자 연락처 · '+telShow+'</div>'
    +'</div>'

    +'</div>'
    +'<div style="font-size:11px;color:#667085;text-align:center;padding:18px 20px 26px;line-height:1.7;border-top:1px solid #E4E7EC;margin-top:8px">'
    +'<b style="color:'+G+'">S9 MOTORS</b> · 경기도 광명시 두길로10 · 010-4146-6461<br>본 안내는 정비 중 발견된 사항에 대한 고객 동의 확인용입니다.</div>'
    +'</div>';

    var apv=document.getElementById('s9apv');
    if(apv)apv.onclick=function(){
      apv.disabled=true; apv.textContent='동의 전달 중...';
      fetch(SUPA_URL+'/storage/v1/object/vehicle-reports/findings/'+token+'/approved.json',{
        method:'POST',
        headers:{'Authorization':'Bearer '+SUPA_KEY,'apikey':SUPA_KEY,
          'Content-Type':'application/json','x-upsert':'true'},
        body:JSON.stringify({approved:true,time:new Date().toISOString(),plate:d.plate})
      }).catch(function(){}).finally(function(){
        apv.style.display='none';
        document.getElementById('s9done').style.display='block';
      });
    };
    var cp=document.getElementById('s9cp');
    if(cp)cp.onclick=function(){
      if(navigator.clipboard)navigator.clipboard.writeText(okMsg);
      alert('동의 문구가 복사되었습니다. 카카오톡 대화방에 붙여넣어 보내주세요.');
    };
  }

  /* 안내 내용 + 기존 동의 여부 불러오기 */
  Promise.all([
    fetch(pub('findings/'+token+'/data.json')+'?t='+Date.now(),{cache:'no-store'}),
    fetch(pub('findings/'+token+'/approved.json')+'?t='+Date.now(),{cache:'no-store'}).catch(function(){return {ok:false};})
  ]).then(function(rs){
    if(!rs[0].ok)throw new Error('not found');
    return rs[0].json().then(function(d){render(d,rs[1]&&rs[1].ok);});
  }).catch(function(){
    box.innerHTML='<div style="text-align:center;padding:60px 20px;color:#667085;font-size:14px">안내 정보를 불러오지 못했습니다.<br>링크가 만료되었거나 잘못된 주소일 수 있습니다.<br><br>S9 MOTORS · 010-4146-6461</div>';
  });
})();
