/* ═══════════════════════════════════════════════════════
   S9 MOTORS 차량관리 시스템 — s9c-app.js (v4.8)
   ───────────────────────────────────────────────────────
   v4.8
   · 상단에 [관리자 페이지] 버튼 추가 — 설문 결과 전체 보기(s9c.co.kr/admin_s9c)를 새 창으로 연다
     (헤더 오른쪽 위에 띄워서 제목 줄이 밀리지 않게 함 — 실제 수첩 화면에서 확인)
   ───────────────────────────────────────────────────────
   v4.7 (통합 업데이트 v1)
   · 점검진행 화면을 이 파일의 vBook 하나로 통일 (HTML의 인라인 점검진행·점검방식선택 제거)
   · 고장증상별 체크리스트(repair_check) 제거 — 주행거리별 체크리스트(km_check)만 사용
   · km_check 로 차량번호·차종·주행거리·고객정보·방문ID 를 함께 넘김 (km_check v2 가 받음)
   · 상호·주소·연락처 통일: S9 MOTORS · 경기도 광명시 두길로10 · 010-4146-6461
   ───────────────────────────────────────────────────────
   v3.x에서 달라진 점 (버그 원인 제거)
   · 저장 방식: 전체 JSON 한 덩어리 → "작업 1건 = DB 1행" (s9c_jobs 표)
     바뀐 작업만 2초 안에 저장. 업로드가 가볍고, 다른 PC 데이터를 덮지 않음.
   · 사진/영상: localStorage에 담지 않고 서버 Storage에 파일로 업로드,
     기록에는 주소(URL)만 저장 → 저장공간 초과로 데이터가 사라지던 문제 해결.
   · 함수 중복 정의 전부 제거 (버전 이어붙이기 방식 폐기).
   · API 키를 파일에 넣지 않음 (각 PC에서 1회 입력).
   · 기존 데이터(이 브라우저 저장본 + 서버 s9c_sync)는 첫 실행 시 자동 이관.

   [설치]
   ① Supabase SQL Editor에서 s9c-setup.sql 실행 (최초 1회)
   ② 이 파일을 Supabase Storage vehicle-reports/app/s9c-app.js 로 교체 업로드
   ═══════════════════════════════════════════════════════ */

/* ───────────── 로고 ───────────── */
const LOGO_MARK='data:image/png;base64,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';
/* S9 MOTORS 워드마크 (실제 브랜드 로고, 620x119, 흰 배경) */
const LOGO_WORD='data:image/png;base64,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';
const LOGO_WORD_W=620, LOGO_WORD_H=119;

/* ───────────── 공통 도우미 ───────────── */
const todayStr=new Date().toISOString().slice(0,10);
function toast(m){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');
  clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600);}
function esc(s){return String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));}
function fmtTime(d){return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function safeGet(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
function safeSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function safeDel(k){try{localStorage.removeItem(k)}catch(e){}}
async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true;}
  catch(e){
    const ta=document.createElement('textarea');ta.value=t;
    ta.style.position='fixed';ta.style.left='-9999px';
    document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');}catch(_){}
    ta.remove();return true;
  }
}
function resizeImg(src,max,cb){
  const im=new Image();
  im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));
    const c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82));};
  im.src=src;
}
function dataUrlToBlob(u){
  const i=u.indexOf(',');
  const mime=(u.slice(0,i).match(/data:(.*?)(;|$)/)||[])[1]||'application/octet-stream';
  const bin=atob(u.slice(i+1));const arr=new Uint8Array(bin.length);
  for(let k=0;k<bin.length;k++)arr[k]=bin.charCodeAt(k);
  return new Blob([arr],{type:mime});
}
/* 서버 URL 사진 → dataURL (PPT/PDF 생성용) */
const _imgCache={};
async function srcToDataUrl(src){
  if(!src||src.startsWith('data:'))return src;
  if(_imgCache[src])return _imgCache[src];
  const res=await fetch(src,{cache:'force-cache'});
  const blob=await res.blob();
  const d=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob);});
  _imgCache[src]=d;return d;
}

/* ───────────── 구성요소 로딩 ───────────── */
function loadScript(src){return new Promise((res,rej)=>{
  const s=document.createElement('script');s.src=src;
  s.onload=res;s.onerror=()=>{s.remove();rej(new Error(src))};
  document.head.appendChild(s);});}
async function ensureLib(check,urls,label){
  if(check())return;
  toast(label+' 구성요소를 불러오는 중...');
  for(const u of urls){
    try{await loadScript(u); if(check())return;}catch(e){}
  }
  throw new Error(label+' 구성요소를 불러오지 못했습니다. 인터넷 연결 확인 후 다시 시도해 주세요');
}
const LIB={
 ppt:[ 'https://cdnjs.cloudflare.com/ajax/libs/pptxgen.js/3.12.0/pptxgen.bundle.js',
       'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
       'https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'],
 h2c:[ 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
       'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
       'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'],
 pdf:[ 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
       'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
       'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'],
 supa:['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js',
       'https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.min.js']
};

/* ───────────── 서버 (Supabase) ───────────── */
const SUPA_URL='https://sdzcpjogqvhqkrbvzoxx.supabase.co';
const BUILTIN_SUPA_KEY='sb_publishable_LyJzLPc51UEWHtPtLJqqIg_ugA1D_78'; // 공개용 키 (브라우저 사용 안전)
let supaKey=safeGet('s9_supa_key')||BUILTIN_SUPA_KEY;
let _supa=null;
async function getSupa(){
  if(!supaKey) throw new Error('NO_KEY');
  await ensureLib(()=>window.supabase&&window.supabase.createClient,LIB.supa,'서버 연결');
  if(!_supa)_supa=window.supabase.createClient(SUPA_URL,supaKey);
  return _supa;
}
function supaPublicUrl(path){return SUPA_URL+'/storage/v1/object/public/vehicle-reports/'+path;}
const APPROVE_PAGE='https://s9c.co.kr/approve';   // 고객 안내(동의) 페이지 — 아임웹에 생성
function isTableMissing(err){
  const m=String(err&&(err.message||err.hint||err.code)||'');
  return m.includes('42P01')||/relation .* does not exist|Could not find the table/i.test(m)||m==='NO_TABLE';
}

/* ───────────── 데이터 ───────────── */
let jobs=[];      // 작업 목록 (사진은 URL 문자열, 업로드 전에는 dataURL)
let logs=[];      // 수첩 기록 {id,d,km,item,cost,plate}
let reports=[];   // 완료 리포트 (jobs에서 파생)
let cur=null;     // 열려 있는 작업
let visit=null;   // 진행 중 고객방문 (이 PC 전용)

function newId(){                       // PC가 달라도 겹치지 않는 번호
  let id=Date.now();
  while(jobs.some(j=>j.id===id))id++;
  return id;
}
function newLogId(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function jobDefaults(j){
  const o=Object.assign({plate:'',model:'',item:'',km:0,date:todayStr,cost:'',
    worker:'',working:false,tasks:[],findings:[],note:'',status:'progress'},j);
  o.tasks=(o.tasks||[]).map(t=>Object.assign({n:'',done:false,before:[],after:[]},t));
  o.findings=(o.findings||[]).map(f=>Object.assign({t:'',media:[],time:'',status:'대기'},f));
  return o;
}
function makeReport(j){
  return {jobId:j.id, plate:j.plate, model:j.model, item:j.item, km:j.km, date:j.date, cost:j.cost,
    tasks:j.tasks.map(t=>({n:t.n,before:[...t.before],after:[...t.after]})),
    findings:j.findings.map(f=>({t:f.t,status:f.status,media:f.media.map(m=>({type:m.type,data:m.data}))})),
    before:j.tasks.flatMap(t=>t.before), after:j.tasks.flatMap(t=>t.after), note:j.note};
}
function rebuildReports(){reports=jobs.filter(j=>j.status==='done').map(makeReport);}

/* ───────────── 이 브라우저 저장 (가벼운 캐시) ─────────────
   서버가 원본이고 localStorage는 빠른 시작·오프라인용 사본입니다.
   사진이 URL이라 용량이 작아 저장 실패가 사실상 없습니다. */
const CACHE_KEY='S9_MOTORS_DATA_V4';
const OLD_CACHE_KEY='S9_MOTORS_DATA_V1';
const VISIT_KEY='S9_VISIT_V1';
let lastSavedAt=null;
let dirtyJobs=new Set();       // 서버로 아직 안 올라간 작업 id
let dirtyLogs=new Set();       // 서버로 아직 안 올라간 기록 id
let pendingDeletes=new Set();  // 서버에 아직 반영 안 된 삭제

function saveCache(){
  const pack={jobs,logs,savedAt:Date.now(),
    dirtyJobs:[...dirtyJobs],dirtyLogs:[...dirtyLogs],pendingDeletes:[...pendingDeletes]};
  try{
    localStorage.setItem(CACHE_KEY,JSON.stringify(pack));
  }catch(e){
    /* 용량 초과(업로드 전 사진이 많을 때) → 사진 원본은 메모리·서버 업로드로 지키고
       캐시에는 업로드 완료된 URL만 보관 */
    try{
      const light=JSON.parse(JSON.stringify(pack));
      light.jobs.forEach(j=>{
        (j.tasks||[]).forEach(t=>{
          t.before=(t.before||[]).filter(s=>!String(s).startsWith('data:'));
          t.after =(t.after ||[]).filter(s=>!String(s).startsWith('data:'));
        });
        (j.findings||[]).forEach(f=>{f.media=(f.media||[]).filter(m=>!String(m.data).startsWith('data:'));});
      });
      localStorage.setItem(CACHE_KEY,JSON.stringify(light));
      toast('⚠ 사진이 서버 업로드 전입니다 · 업로드가 끝날 때까지 창을 닫지 마세요');
    }catch(e2){console.warn('캐시 저장 실패',e2);}
  }
  lastSavedAt=new Date();
  updateSaveInfo();
}
let _cacheTimer=null;
function saveCacheSoon(){clearTimeout(_cacheTimer);_cacheTimer=setTimeout(saveCache,400);}

function loadCache(){
  try{
    const raw=localStorage.getItem(CACHE_KEY);
    if(raw){
      const d=JSON.parse(raw);
      if(Array.isArray(d.jobs))jobs=d.jobs.map(jobDefaults);
      if(Array.isArray(d.logs))logs=d.logs;
      (d.dirtyJobs||[]).forEach(x=>dirtyJobs.add(x));
      (d.dirtyLogs||[]).forEach(x=>dirtyLogs.add(x));
      (d.pendingDeletes||[]).forEach(x=>pendingDeletes.add(x));
      if(d.savedAt)lastSavedAt=new Date(d.savedAt);
      return true;
    }
    /* v3 → v4 이관: 예전 저장본을 새 구조로 (전부 서버 업로드 대상으로 표시) */
    const oldRaw=localStorage.getItem(OLD_CACHE_KEY);
    if(oldRaw){
      const d=JSON.parse(oldRaw);
      if(Array.isArray(d.jobs))jobs=d.jobs.map(jobDefaults);
      if(Array.isArray(d.logs))logs=(d.logs||[]).map(l=>Object.assign({id:newLogId()},l));
      jobs.forEach(j=>dirtyJobs.add(j.id));
      logs.forEach(l=>dirtyLogs.add(l.id));
      saveCache();
      toast('이전 버전 데이터를 새 저장 방식으로 옮겼습니다');
      return true;
    }
  }catch(e){console.warn('캐시 복원 실패',e);}
  return false;
}
try{const vRaw=localStorage.getItem(VISIT_KEY);if(vRaw)visit=JSON.parse(vRaw);}catch(e){}
function saveVisit(){
  try{visit?localStorage.setItem(VISIT_KEY,JSON.stringify(visit)):localStorage.removeItem(VISIT_KEY);}catch(e){}
}

/* ── 변경 기록: 무엇이든 바뀌면 이 함수 하나로 저장 예약 ── */
function markJob(j){
  if(!j)return;
  j.mt=Date.now();
  dirtyJobs.add(j.id);
  saveCacheSoon();
  schedulePush();
}
function markLogs(ids){
  (ids||[]).forEach(x=>dirtyLogs.add(x));
  saveCacheSoon();
  schedulePush();
}

/* ── 브라우저 백업 / 복구 (안전판) ── */
function backupLocal(){
  try{
    if(!jobs.length)return;
    localStorage.setItem('S9_MOTORS_BACKUP',JSON.stringify({jobs,logs,at:Date.now()}));
  }catch(e){}
}
function s9Restore(){
  try{
    const raw=localStorage.getItem('S9_MOTORS_BACKUP');
    if(!raw){toast('이 브라우저에 저장된 백업이 없습니다');return;}
    const b=JSON.parse(raw);
    if(!b.jobs||!b.jobs.length){toast('백업에 작업 데이터가 없습니다');return;}
    if(!confirm('백업 시점('+new Date(b.at).toLocaleString('ko-KR')+')의 데이터로 되돌릴까요?\n현재 목록은 백업 내용으로 교체되고, 서버에도 반영됩니다.'))return;
    jobs=b.jobs.map(jobDefaults);logs=b.logs||logs;
    jobs.forEach(j=>{delete j._sv;dirtyJobs.add(j.id);j.mt=Date.now();});
    logs.forEach(l=>{if(!l.id)l.id=newLogId();dirtyLogs.add(l.id);});
    rebuildReports();
    saveCache();schedulePush();
    renderJobs();renderBook();
    toast('↩ 백업으로 복구했습니다 · 서버에도 반영됩니다');
  }catch(e){console.error(e);toast('복구 실패: '+(e.message||'오류'));}
}

/* ───────────── 사진·영상 서버 업로드 ─────────────
   기록에는 파일 주소(URL)만 남깁니다. */
async function uploadDataUrl(path,dataUrl){
  const supa=await getSupa();
  const blob=dataUrlToBlob(dataUrl);
  const r=await supa.storage.from('vehicle-reports').upload(path,blob,{upsert:true,contentType:blob.type});
  if(r.error)throw r.error;
  return supaPublicUrl(path);
}
function mediaKey(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
/* 작업 안의 dataURL 사진을 서버 파일로 바꿈. 바뀐 개수 반환 */
async function normalizeJobMedia(j){
  let n=0;
  const up=async(dataUrl,ext)=>{
    const url=await uploadDataUrl('photos/j'+j.id+'/'+mediaKey()+ext,dataUrl);
    n++;return url;
  };
  for(const t of j.tasks){
    for(const kind of ['before','after']){
      for(let k=0;k<t[kind].length;k++){
        if(String(t[kind][k]).startsWith('data:'))t[kind][k]=await up(t[kind][k],'.jpg');
      }
    }
  }
  for(const f of j.findings){
    for(const m of (f.media||[])){
      if(String(m.data).startsWith('data:')){
        const ext=m.type==='video'?'.webm':'.jpg';
        m.data=await up(m.data,ext);
      }
    }
  }
  return n;
}

/* ───────────── 서버 동기화 (작업 1건 = 1행) ───────────── */
let _syncInfo='', _syncLastErr='';
let _pushTimer=null,_pushBusy=false,_pushAgain=false,_syncReady=false;
function schedulePush(){
  clearTimeout(_pushTimer);
  _pushTimer=setTimeout(()=>pushNow(false),2000);
}
function jobRow(j){
  const payload=JSON.parse(JSON.stringify(j,(k,v)=>k==='_sv'?undefined:v));
  return {id:j.id, plate:String(j.plate||'').replace(/\s/g,''), status:j.status||'progress',
    deleted:false, payload, updated_at:new Date().toISOString()};
}
async function pushNow(showErr){
  if(_pushBusy){_pushAgain=true;return;}
  if(!dirtyJobs.size&&!dirtyLogs.size&&!pendingDeletes.size){
    if(showErr)toast('저장할 변경사항이 없습니다 · 이미 서버와 같습니다');
    return;
  }
  _pushBusy=true;
  try{
    const supa=await getSupa();

    /* ① 삭제 반영 */
    for(const id of [...pendingDeletes]){
      const r=await supa.from('s9c_jobs').upsert(
        {id,deleted:true,payload:null,updated_at:new Date().toISOString()},{onConflict:'id'});
      if(r.error)throw r.error;
      pendingDeletes.delete(id);
    }

    /* ② 바뀐 작업 반영 (사진 업로드 → 행 저장) */
    for(const id of [...dirtyJobs]){
      const j=jobs.find(x=>x.id===id);
      if(!j){dirtyJobs.delete(id);continue;}
      const mtAt=j.mt||0;
      const upN=await normalizeJobMedia(j);
      if(upN)saveCacheSoon();
      const r=await supa.from('s9c_jobs').upsert(jobRow(j),{onConflict:'id'}).select('id,updated_at');
      if(r.error)throw r.error;
      if(r.data&&r.data[0])j._sv=r.data[0].updated_at;
      if((j.mt||0)<=mtAt)dirtyJobs.delete(id);   // 저장 중 또 바뀌었으면 다음 회차에 재전송
    }

    /* ③ 수첩 기록 반영 */
    if(dirtyLogs.size){
      const rows=[...dirtyLogs].map(id=>{
        const l=logs.find(x=>x.id===id);
        return l?{id,deleted:false,payload:l,updated_at:new Date().toISOString()}:null;
      }).filter(Boolean);
      if(rows.length){
        const r=await supa.from('s9c_logs').upsert(rows,{onConflict:'id'});
        if(r.error)throw r.error;
      }
      dirtyLogs.clear();
    }

    _syncLastErr='';
    _syncInfo='☁ 서버 저장 '+fmtTime(new Date());
    saveCacheSoon();
    updateSaveInfo();
    if(showErr)toast('☁ 서버 저장 완료 · 다른 PC에서도 이어서 작업할 수 있습니다');
  }catch(e){
    console.warn('서버 저장 실패',e);
    _syncLastErr=isTableMissing(e)?'서버에 s9c_jobs 표가 없습니다 · s9c-setup.sql을 실행해 주세요':(e.message||'연결 오류');
    _syncInfo='⚠ 서버 저장 실패: '+_syncLastErr;
    updateSaveInfo();
    if(showErr)toast('⚠ 서버 저장 실패: '+_syncLastErr);
    clearTimeout(_pushTimer);
    _pushTimer=setTimeout(()=>pushNow(false),15000);   // 잠시 후 자동 재시도
  }finally{
    _pushBusy=false;
    if(_pushAgain){_pushAgain=false;schedulePush();}
  }
}

/* 서버 → 내 화면 (30초마다 + 창 복귀 시). 편집 중(dirty)인 작업은 건드리지 않음 */
let _pullBusy=false;
async function pullNow(){
  if(_pullBusy||!supaKey)return;
  _pullBusy=true;
  try{
    const supa=await getSupa();
    const head=await supa.from('s9c_jobs').select('id,deleted,updated_at');
    if(head.error)throw head.error;
    let changed=false;
    const needFetch=[];
    for(const row of (head.data||[])){
      const local=jobs.find(j=>j.id===row.id);
      if(row.deleted){
        if(local&&!dirtyJobs.has(row.id)){
          jobs=jobs.filter(j=>j.id!==row.id);
          if(cur&&cur.id===row.id){cur=null;showList();}
          changed=true;
        }
        continue;
      }
      if(dirtyJobs.has(row.id))continue;               // 내 미전송 변경 보호
      if(!local||local._sv!==row.updated_at)needFetch.push(row.id);
    }
    if(needFetch.length){
      const full=await supa.from('s9c_jobs').select('id,payload,updated_at').in('id',needFetch);
      if(full.error)throw full.error;
      for(const row of (full.data||[])){
        if(!row.payload)continue;
        const j=jobDefaults(row.payload);
        j.id=row.id;j._sv=row.updated_at;
        const i=jobs.findIndex(x=>x.id===row.id);
        if(i>=0)jobs[i]=j;else jobs.push(j);
        if(cur&&cur.id===row.id){cur=j;renderDetail();}
        changed=true;
      }
    }
    /* 수첩 기록 */
    const lg=await supa.from('s9c_logs').select('id,deleted,payload');
    if(!lg.error){
      for(const row of (lg.data||[])){
        if(dirtyLogs.has(row.id))continue;
        const i=logs.findIndex(x=>x.id===row.id);
        if(row.deleted){if(i>=0){logs.splice(i,1);changed=true;}continue;}
        if(!row.payload)continue;
        if(i>=0)logs[i]=row.payload;else{logs.push(row.payload);changed=true;}
      }
    }
    if(changed){
      jobs.sort((a,b)=>(+b.id||0)-(+a.id||0));
      rebuildReports();
      saveCacheSoon();
      if(!cur)renderJobs();
      renderBook();
      _syncInfo='☁ 서버 동기화 '+fmtTime(new Date());
      updateSaveInfo();
      toast('🔄 다른 PC의 변경사항을 불러왔습니다');
    }
  }catch(e){
    if(isTableMissing(e)){
      _syncInfo='⚠ 서버에 s9c_jobs 표가 없습니다 (SQL 실행 필요)';
      updateSaveInfo();
    }
    /* 오프라인 등 → 다음 주기에 재시도 */
  }finally{_pullBusy=false;}
}

/* v3 서버 저장본(s9c_sync 표 한 덩어리) → 새 표로 1회 이관 */
async function migrateServerV3(){
  try{
    const supa=await getSupa();
    const cnt=await supa.from('s9c_jobs').select('id',{count:'exact',head:true});
    if(cnt.error)throw cnt.error;
    if((cnt.count||0)>0)return;                       // 이미 새 표 사용 중
    const res=await fetch(SUPA_URL+'/rest/v1/s9c_sync?id=eq.main&select=payload&limit=1',
      {cache:'no-store',headers:{'apikey':supaKey,'Authorization':'Bearer '+supaKey}});
    if(!res.ok)return;
    const rows=await res.json();
    let p=rows&&rows[0]&&rows[0].payload;
    if(typeof p==='string'){try{p=JSON.parse(p);}catch(e){p=null;}}
    if(!p||!Array.isArray(p.jobs)||!p.jobs.length)return;
    let added=0;
    for(const rj of p.jobs){
      if(jobs.some(j=>j.id===rj.id))continue;
      jobs.push(jobDefaults(rj));dirtyJobs.add(rj.id);added++;
    }
    for(const rl of (p.logs||[])){
      const key=[rl.d,rl.km,rl.item,rl.cost,rl.plate||''].join('|');
      if(logs.some(l=>[l.d,l.km,l.item,l.cost,l.plate||''].join('|')===key))continue;
      const nl=Object.assign({id:newLogId()},rl);
      logs.push(nl);dirtyLogs.add(nl.id);
    }
    if(added||dirtyLogs.size){
      jobs.sort((a,b)=>(+b.id||0)-(+a.id||0));
      rebuildReports();saveCache();
      toast('☁ 이전 서버 저장본 '+added+'건을 새 저장 방식으로 옮겼습니다');
      renderJobs();
    }
  }catch(e){/* 표 없음·오프라인 → 무시 */}
}

/* 창을 닫을 때: 미전송 변경을 마지막으로 전송 시도 (작을 때만) */
window.addEventListener('pagehide',()=>{
  try{
    saveCache();                                       // 캐시는 항상 남김 → 다음 실행 때 이어서 전송
    if(!supaKey||(!dirtyJobs.size&&!pendingDeletes.size))return;
    const rows=[];
    for(const id of pendingDeletes)rows.push({id,deleted:true,payload:null,updated_at:new Date().toISOString()});
    for(const id of dirtyJobs){
      const j=jobs.find(x=>x.id===id);
      if(j)rows.push(jobRow(j));
    }
    const body=JSON.stringify(rows);
    if(body.length>55000)return;                       // 사진 업로드 전이면 다음 실행 때 전송
    fetch(SUPA_URL+'/rest/v1/s9c_jobs?on_conflict=id',{
      method:'POST',keepalive:true,
      headers:{'apikey':supaKey,'Authorization':'Bearer '+supaKey,
        'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'},
      body});
  }catch(e){}
});

/* ───────────── 저장 안내줄 ───────────── */
function updateSaveInfo(){
  const wait=dirtyJobs.size+dirtyLogs.size+pendingDeletes.size;
  const base= lastSavedAt
    ? '이 브라우저 저장 '+fmtTime(lastSavedAt)+(wait?' · 서버 전송 대기 '+wait+'건':'')
    : '변경 시 2초 안에 자동저장됩니다';
  const line=_syncInfo?base+' · '+_syncInfo:base;
  const el=document.getElementById('autosaveInfo'); if(el)el.textContent=line;
  const el2=document.getElementById('detailSaveInfo');
  if(el2)el2.textContent=(lastSavedAt?'자동저장됨 · '+fmtTime(lastSavedAt):'자동저장 대기 중')+(_syncInfo?' · '+_syncInfo:'');
}
function tempSaveNow(){
  try{
    saveCache();
    clearTimeout(_pushTimer);
    pushNow(true);
    toast('💾 저장 중... 결과가 곧 표시됩니다');
  }catch(e){console.error(e);toast('임시저장 실패: '+(e.message||'오류'));}
}

/* ───────────── 진행률 ───────────── */
function progress(j){
  const n=j.tasks.length||1;
  const t=j.tasks.filter(x=>x.done).length/n*60;
  const b=j.tasks.filter(x=>x.before.length||x.noBefore).length/n*20;
  const a=j.tasks.filter(x=>x.after.length||x.noAfter).length/n*20;
  return Math.round(t+b+a);
}

/* ───────────── 추가 스타일 ───────────── */
(function(){
  const st=document.createElement('style');
  st.textContent=`
  .vinfo{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:12px 0 4px}
  .vinfo>div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:9px 10px;text-align:center}
  .vinfo span{display:block;font-size:10.5px;color:rgba(255,255,255,.55);font-weight:600;letter-spacing:.4px;margin-bottom:3px}
  .vinfo b{display:block;font-size:14.5px;color:#fff;font-weight:800;line-height:1.25;word-break:keep-all}
  .vinfo b.gold{color:#E7C873}
  @media(max-width:360px){.vinfo{grid-template-columns:1fr 1fr}.vinfo>div:last-child{grid-column:1/-1}}
  .noPhBtn{border:1px dashed #C7CDD6;background:#F8FAFC;color:#667085;font-size:11px;font-weight:700;
    padding:0 10px;height:44px;border-radius:10px;cursor:pointer;flex:none}
  .noPhBtn:active{background:#EEF2F6}
  .noPhOn{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 12px;border-radius:10px;
    background:#F0F6F3;border:1px solid #CBDFD4;color:#087443;font-size:11.5px;font-weight:800}
  .noPhOn button{border:0;background:transparent;color:#98A2B3;font-size:12px;cursor:pointer;padding:0;line-height:1}
  .job .pnum span{font-size:12.5px;font-weight:700;color:#3D4A57}
  .twrap>.task{position:relative;padding-right:38px}
  .dragH{position:absolute;right:6px;top:50%;transform:translateY(-50%);color:#98A2B3;font-size:17px;
    padding:6px 8px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;line-height:1;border-radius:8px}
  .dragH:active{cursor:grabbing;color:#0A6B45;background:#EDF5F0}
  .twrap.dragging{opacity:.94;box-shadow:0 12px 30px rgba(10,35,26,.32);border-radius:14px;background:#fff;outline:2px solid #9CD8B8}
  .dragPh{border:2px dashed #9CD8B8;border-radius:14px;background:#F2FBF6;box-sizing:border-box}
  .tmpSave{flex:none;padding:9px 14px;border-radius:10px;border:1.5px solid var(--gold-line);background:#FFFDF7;
    color:var(--gold);font-weight:700;font-size:12.5px;cursor:pointer;font-family:inherit}
  `;
  document.head.appendChild(st);
})();

/* ───────────── 화면 전환 ───────────── */
function go(id,btn){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));
  const view=document.getElementById(id);
  if(view)view.classList.add('on');
  document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));
  if(btn)btn.classList.add('on');
  if(id==='vSale')initSale();
  if(id==='vBook')renderBook();
}
function showList(){
  const d=document.getElementById('mechDetail'),l=document.getElementById('mechList');
  if(d)d.style.display='none'; if(l)l.style.display='block';
  renderJobs();
}

/* ───────────── 1. 정비사: 작업 등록 ───────────── */
let newTasks=[];
function addTask(){
  const i=document.getElementById('nTask'), v=i.value.trim();
  if(!v)return; newTasks.push(v); i.value=''; renderNewTasks();
}
function renderNewTasks(){
  const box=document.getElementById('nTaskList'); if(!box)return;
  box.innerHTML =
    newTasks.map((t,i)=>`<span class="chip">${esc(t)}<button onclick="newTasks.splice(${i},1);renderNewTasks()">✕</button></span>`).join('')
    || '<div class="fine" style="margin:0 0 4px">등록된 사전 작업이 없습니다. 최소 1개 이상 추가해 주세요.</div>';
}
function createJob(){
  const plate=document.getElementById('nPlate').value.trim().replace(/\s/g,''),
        model=document.getElementById('nModel').value.trim(),
        item =document.getElementById('nItem').value.trim(),
        km  =+document.getElementById('nKm').value,
        worker=document.getElementById('nWorker').value.trim();
  if(!plate||!item){toast('차량번호와 정비 내용을 입력해 주세요');return;}
  if(!newTasks.length){toast('작업 전 체크리스트를 1개 이상 등록해 주세요');return;}
  const j=jobDefaults({id:newId(),plate,model,item,km,date:todayStr,worker,
    tasks:newTasks.map(n=>({n,done:false,before:[],after:[]})),status:'progress'});
  jobs.unshift(j);
  newTasks=[];renderNewTasks();
  ['nPlate','nModel','nItem','nKm','nWorker'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  jobFilter='active';
  const ta=document.getElementById('tabActive'),td=document.getElementById('tabDone');
  if(ta)ta.classList.add('on'); if(td)td.classList.remove('on');
  markJob(j);
  renderJobs(); toast('작업이 등록되었습니다');
}

/* ───────────── 1. 정비사: 목록 + 검색 ───────────── */
let jobFilter='active', jobSearch='';
function setJobFilter(f,btn){
  jobFilter=f;
  document.querySelectorAll('.filterTabs button').forEach(b=>b.classList.remove('on'));
  if(btn)btn.classList.add('on');
  renderJobs();
}
function insertSearchBox(){
  if(document.getElementById('jobSearchBox'))return;
  const tabs=document.querySelector('#mechList .filterTabs');
  if(!tabs)return;
  const box=document.createElement('div');
  box.id='jobSearchBox';
  box.style.cssText='display:flex;gap:7px;align-items:center;margin:0 0 8px';
  box.innerHTML=
    '<div style="flex:1;position:relative">'
    +'<span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:14px;color:#98A2B3;pointer-events:none">🔍</span>'
    +'<input type="text" id="jobSearchInput" placeholder="차량번호 · 작업자 · 차종으로 검색"'
    +' style="width:100%;padding:11px 34px 11px 36px;border:1.5px solid var(--line);border-radius:12px;'
    +'font-size:13.5px;font-family:inherit;background:#fff;color:var(--ink);box-sizing:border-box">'
    +'<button id="jobSearchClear" style="display:none;position:absolute;right:8px;top:50%;transform:translateY(-50%);'
    +'width:22px;height:22px;border:none;border-radius:50%;background:#EAECF0;color:#667085;font-size:11px;'
    +'cursor:pointer;line-height:1;padding:0">✕</button>'
    +'</div>';
  tabs.after(box);
  const inp=document.getElementById('jobSearchInput');
  const clr=document.getElementById('jobSearchClear');
  inp.addEventListener('input',function(){
    jobSearch=this.value;
    clr.style.display=jobSearch?'block':'none';
    renderJobs();
  });
  clr.addEventListener('click',function(){
    jobSearch='';inp.value='';clr.style.display='none';
    renderJobs();inp.focus();
  });
}
function norm(s){return String(s||'').replace(/\s/g,'').toLowerCase();}
function matchJob(j,q){
  if(!q)return true;
  return (norm(j.plate)+'|'+norm(j.worker)+'|'+norm(j.model)+'|'+norm(j.item)).indexOf(q)>=0;
}
function renderJobs(){
  insertSearchBox();
  const q=norm(jobSearch);
  const act=jobs.filter(j=>j.status!=='done'&&matchJob(j,q)),
        fin=jobs.filter(j=>j.status==='done'&&matchJob(j,q));
  const ca=document.getElementById('cntActive'), cd=document.getElementById('cntDone');
  if(ca)ca.textContent=act.length; if(cd)cd.textContent=fin.length;
  const list = jobFilter==='done' ? fin : act;
  const emptyMsg = q
    ? '\''+esc(jobSearch.trim())+'\' 검색 결과가 없습니다.<br><span style="font-size:11px">차량번호·작업자·차종·정비내용으로 검색됩니다</span>'
    : (jobFilter==='done'?'완료된 작업이 없습니다.':'진행 중인 작업이 없습니다.');
  const box=document.getElementById('jobList'); if(!box)return;
  box.innerHTML = list.map(j=>{
    const p=progress(j);
    return `<div class="job" onclick="openJob(${j.id})">
      <div class="hd"><span class="plate">${esc(j.plate)}</span><h4>${esc(j.item)}</h4>
        ${j.status!=='done'&&j.working?`<span class="wkBadge"><i></i>작업중</span>`:''}
        <span class="stbadge ${j.status==='done'?'st-d':'st-p'}">${j.status==='done'?'완료':'진행중'}</span></div>
      <div class="pbar"><i style="width:${p}%"></i></div>
      <div class="pnum"><span>${esc(j.model||'')} · ${String(j.date).replaceAll('-','.')}${j.worker?` · 👷 ${esc(j.worker)}`:''}</span><b>${p}%</b></div>
      ${j.status==='done'?`<button class="fchip pdf" style="margin-top:11px;width:100%" onclick="event.stopPropagation();savePdfToServer(${j.id})">${j.pdfUploaded?'☁ 서버 저장됨 · PDF 다시 저장':'☁ 서버에 저장 (PDF)'}</button>`:''}
    </div>`;}).join('') || `<div class="empty">${emptyMsg}</div>`;
  updateSaveInfo();
}

/* ───────────── 1. 정비사: 작업 상세 ───────────── */
let editBasic=false;
function openJob(id){
  cur=jobs.find(j=>j.id===id);
  if(!cur)return;
  editBasic=false; woAddData=null; woAddBusy=false;
  const l=document.getElementById('mechList'),d=document.getElementById('mechDetail');
  if(l)l.style.display='none'; if(d)d.style.display='block';
  renderDetail();
  checkFindingApprovals();
}
function closeJob(){
  if(cur)saveCache();
  cur=null;
  showList();
}
function phRow(t,i,kind,done){
  const noKey=kind==='before'?'noBefore':'noAfter', lb=kind==='before'?'작업 전':'작업 후', cls=kind==='before'?'b4':'af';
  const noPh=!!t[noKey], has=t[kind].length>0;
  return `<div class="tp"><span class="tplb ${cls}">${lb}</span>
    ${t[kind].map((s,k)=>`<span class="mini"><img src="${s}">${done?'':`<button class="mx" onclick="delPh(${i},'${kind}',${k})">✕</button>`}</span>`).join('')}
    ${!has&&noPh?`<span class="noPhOn">📷 사진 없음${done?'':`<button onclick="toggleNoPhoto(${i},'${kind}')">✕</button>`}</span>`:''}
    ${done||noPh?'':`<button class="addMini" onclick="pickPhoto(${i},'${kind}')">＋</button>`}
    ${done||has||noPh?'':`<button class="noPhBtn" onclick="toggleNoPhoto(${i},'${kind}')">없음</button>`}
  </div>`;
}
function renderDetail(){
  const j=cur; if(!j)return;
  const p=progress(j), done=j.status==='done';
  const covB=j.tasks.filter(t=>t.before.length||t.noBefore).length, covA=j.tasks.filter(t=>t.after.length||t.noAfter).length;
  document.getElementById('mechDetail').innerHTML=`
  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px">
    <button class="back" style="margin-bottom:0" onclick="closeJob()">‹ 작업 목록</button>
    <button class="tmpSave" onclick="tempSaveNow()">💾 임시저장</button>
  </div>
  <div class="gauge">
    <div class="lbl">WORK PROGRESS ${!done&&j.working?'&nbsp;<span class="wkBadge"><i></i>작업중</span>':''}</div>
    <div class="big">${p}<small>%</small></div>
    <div class="st">${esc(j.item)}</div>
    <div class="vinfo">
      <div><span>차량번호</span><b class="gold">${esc(j.plate)}</b></div>
      <div><span>차종</span><b>${esc(j.model||'-')}</b></div>
      <div><span>담당 정비사</span><b>${j.worker?'👷 '+esc(j.worker):'<span style="color:rgba(255,255,255,.4)">미지정</span>'}</b></div>
    </div>
    <div class="pbar"><i style="width:${p}%"></i></div>
    ${done?'':`<div class="saveInfo" style="justify-content:center;margin:8px 0 0"><i></i><span id="detailSaveInfo">자동저장 대기 중</span></div>`}
  </div>

  <div style="display:flex;gap:7px;margin:0 0 12px">
    ${done?'':`<button class="fchip" style="flex:1" onclick="toggleEditBasic()">${editBasic?'✕ 수정 닫기':'✎ 작업정보 수정 (전단계)'}</button>`}
    <button class="fchip" style="flex:1;color:#B42318;border-color:#FDA29B;background:#FFF6F5" onclick="deleteJob()">🗑 작업 전체 삭제</button>
  </div>

  ${(!done&&editBasic)?`
  <div class="card" style="border-color:#F2C94C;background:#FFFDF5">
    <b style="font-size:13.5px">작업정보 수정</b>
    <p class="fine" style="margin:5px 0 8px">등록 단계(전단계)에서 입력한 내용을 수정합니다. 이미 등록된 체크·사진은 유지됩니다.</p>
    <span class="lb">차량번호</span>
    <input type="text" value="${esc(j.plate)}" oninput="updField('plate',this.value)">
    <span class="lb">차종</span>
    <input type="text" value="${esc(j.model||'')}" oninput="updField('model',this.value)">
    <span class="lb">정비 내용</span>
    <input type="text" value="${esc(j.item)}" oninput="updField('item',this.value)">
    <span class="lb">주행거리 (km)</span>
    <input type="number" value="${esc(j.km||'')}" oninput="updField('km',this.value)">

    <span class="lb">작업지시서 추가 인식 (AI)</span>
    ${woAddBusy
     ? `<div class="fine" style="padding:9px 2px;margin:0">🤖 추가 지시서를 인식하는 중입니다... 잠시만 기다려 주세요.</div>`
     : woAddData
     ? `<div style="background:#F2FBF6;border:1px solid #CBDFD4;border-radius:12px;padding:11px 12px">
          <b style="font-size:12.5px;color:#087443">인식된 추가 항목 ${woAddData.items.length}개 — 확인 후 추가하세요</b>
          ${woAddData.items.map((t,wi)=>`<div style="display:flex;gap:6px;align-items:center;margin:6px 0">
            <input type="text" style="flex:1" value="${esc(t)}" oninput="woAddData.items[${wi}]=this.value">
            <button class="mx2" style="flex:none" onclick="woAddRemove(${wi})">✕</button></div>`).join('')}
          ${woAddData.notes.length?`<div class="fine" style="margin:7px 0 0">기술자 소견 ${woAddData.notes.length}줄은 종합 소견 뒤에 이어붙습니다</div>`:''}
          <div style="display:flex;gap:6px;margin-top:9px">
            <button class="btn ghost sm" style="flex:0 0 84px" onclick="woAddCancel()">취소</button>
            <button class="btn pri sm" style="flex:1" onclick="woAddApply()">체크리스트에 추가</button>
          </div>
        </div>`
     : `<div style="display:flex;gap:6px">
          <button class="btn ghost sm" style="flex:1" onclick="woAddPick()">📷 지시서 업로드</button>
          <button class="btn ghost sm" style="flex:1" onclick="woAddPaste()">📋 캡쳐 붙여넣기</button>
        </div>
        <p class="fine" style="margin:6px 0 2px">알캡쳐 등으로 지시서를 캡쳐한 뒤, 이 수정 패널이 열린 상태에서 Ctrl+V 를 눌러도 바로 인식됩니다. 인식된 항목은 현재 체크리스트 <b>뒤에 추가</b>됩니다.</p>`}

    <span class="lb">체크리스트 항목 수정</span>
    ${j.tasks.map((t,ti)=>`<div style="display:flex;gap:6px;align-items:center;margin:5px 0">
      <input type="text" style="flex:1" value="${esc(t.n)}" oninput="renameTask(${ti},this.value)">
      <button class="mx2" style="flex:none" onclick="delTask(${ti})">삭제</button>
    </div>`).join('')}
    <div style="display:flex;gap:6px;margin-top:7px">
      <input type="text" id="editNewTask" placeholder="새 체크리스트 항목 추가" style="flex:1" onkeydown="if(event.key==='Enter')addTaskInJob()">
      <button class="btn ghost sm" style="flex:none" onclick="addTaskInJob()">＋ 추가</button>
    </div>
    <button class="btn pri sm" style="margin-top:11px;width:100%" onclick="applyEditBasic()">수정 완료</button>
  </div>`:''}

  <div class="card">
    <b style="font-size:13.5px">작업 체크리스트</b>
    <span style="color:var(--sub);font-weight:300;font-size:11.5px;display:block;margin:4px 0 10px">체크 ${j.tasks.filter(t=>t.done).length}/${j.tasks.length} · 작업 전 사진 ${covB}/${j.tasks.length} · 작업 후 사진 ${covA}/${j.tasks.length}</span>
    ${j.tasks.map((t,i)=>`
      <div class="twrap" data-ti="${i}">
        <div class="task ${t.done?'done':''}" onclick="${done?'':'toggleTask('+i+')'}">
          <span class="cb">${t.done?'✓':''}</span><span class="tx">${esc(t.n)}</span>
          ${done?'':`<span class="dragH" onpointerdown="startTaskDrag(event,${i})" onclick="event.stopPropagation()" title="길게 눌러 순서 변경">⠿</span>`}
        </div>
        <div class="tps">
          ${phRow(t,i,'before',done)}
          ${phRow(t,i,'after',done)}
        </div>
      </div>`).join('')}
  </div>

  <div class="card">
    <b style="font-size:13.5px">작업중 발견된 특이사항</b>
    <p class="fine" style="margin:5px 0 10px">추가 정비가 필요한 부분을 발견하면 멘트와 사진·영상을 남기세요. [고객에게 보내기]를 누르면 안내 페이지가 서버에 저장되고 링크가 복사됩니다. 고객이 링크에서 동의하면 자동으로 승인 처리됩니다.</p>
    ${j.findings.map((f,i)=>`
      <div class="find">
        <div style="display:flex;align-items:center;gap:6px">
          <span class="stbadge ${f.status==='승인'?'st-d':'st-p'}">${f.status==='승인'?'추가작업 승인됨':'고객 회신 대기'}</span>
          <span style="font-size:11px;color:var(--sub);flex:1">${esc(f.time)}</span>
          ${done?'':`<button class="mx2" onclick="delFinding(${i})">삭제</button>`}
        </div>
        <p>${esc(f.t)}</p>
        <div style="font-size:11.5px;color:var(--sub);margin:2px 0 0;display:flex;align-items:center;gap:6px">
          <span style="flex:1">📞 연락받을 번호 · ${f.phone?esc(f.phone):'미지정 (정비소 대표번호 사용)'}</span>
          ${done?'':`<button class="mx2" onclick="editFindingPhone(${i})">변경</button>`}
        </div>
        <div class="fm">${(f.media||[]).map(m=>m.type==='video'
           ?`<video src="${m.data}" muted playsinline></video>`
           :`<img src="${m.data}">`).join('')}</div>
        ${f.link?`<div style="display:flex;align-items:center;gap:6px;margin-top:10px;padding:8px 10px;background:#F0F6F3;border:1px solid #CBDFD4;border-radius:10px">
            <span style="font-size:11px;color:var(--signal);font-weight:800;flex:none">🔗 안내 링크</span>
            <a href="${f.link}" target="_blank" style="flex:1;font-size:10.5px;color:#475467;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${f.link}</a>
            <button class="mx2" style="flex:none" onclick="copyFindingLink(${i})">복사</button>
          </div>
          ${f.status==='승인'&&f.approvedAt?`<div style="font-size:10.5px;color:var(--signal);margin-top:5px">✅ 고객 동의 확인 · ${esc(String(f.approvedAt).slice(0,16).replace('T',' '))}</div>`:''}`:''}
        <div style="display:flex;gap:7px;margin-top:10px">
          <button class="fchip" style="flex:1" onclick="sendFinding(${i})">${f.link?'🔗 링크 다시 만들기·복사':'📤 고객에게 보내기 (링크 복사)'}</button>
          <button class="fchip" style="flex:0 0 auto" onclick="sendFindingFile(${i})" title="HTML 파일로 저장 (예비용)">💾 파일</button>
          ${f.status!=='승인'?`<button class="fchip" style="flex:0 0 auto;color:var(--signal);border-color:#BFD9CC" onclick="approveFinding(${i})">승인 처리</button>`:''}
        </div>
      </div>`).join('')||'<div class="empty" style="padding:4px 0 8px">등록된 특이사항이 없습니다.</div>'}
    ${done?'':`
    <div style="border-top:1px dashed var(--line);margin-top:6px;padding-top:12px">
      <textarea id="fdText" placeholder="특이사항 멘트 (예: 로어암 부싱 마모 확인, 교체를 권장드립니다)"></textarea>
      <input type="text" id="fdPhone" placeholder="연락받을 전화번호 (예: 010-1234-5678)" value="${esc(safeGet('s9_finding_phone'))}" style="margin-top:8px">
      <p class="fine" style="margin:5px 2px 0">고객이 동의 후 [전화]·[문자] 버튼을 누르면 이 번호로 연결됩니다. 비워두면 정비소 대표번호(010-4146-6461)로 연결됩니다.</p>
      <div id="fdPrev" class="fm" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"></div>
      <div style="display:flex;gap:7px;margin-top:9px">
        <button class="btn ghost sm" style="flex:1" onclick="document.getElementById('fdInput').click()">🎥 사진·영상 첨부</button>
        <button class="btn pri sm" style="flex:1" onclick="addFinding()">특이사항 등록</button>
      </div>
    </div>`}
  </div>

  <div class="card">
    <b style="font-size:13.5px">작업자 · 종합 소견 · 비용</b>
    <span class="lb">작업자 이름</span>
    <input type="text" ${done?'readonly':''} value="${esc(j.worker||'')}" placeholder="예: 김기사" oninput="cur.worker=this.value">
    <span class="lb">종합 소견</span>
    <textarea ${done?'readonly':''} placeholder="지시서 기술자소견 또는 종합 의견" oninput="cur.note=this.value">${esc(j.note)}</textarea>
    <span class="lb">정비 비용 (만원)</span>
    <input type="number" ${done?'readonly':''} value="${esc(j.cost)}" placeholder="예: 18" oninput="cur.cost=this.value">
  </div>

  ${done
   ? `<div class="card" style="border-color:#6CE9A6;background:#F4FEF8">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
          <span class="stbadge st-d">작업 완료</span>
          <b style="font-size:13.5px">리포트가 서버에 저장되었습니다</b>
        </div>
        <p class="fine" style="margin:0 0 11px">고객은 차량번호(${esc(j.plate)})로 고객조회 화면에서 언제든 열람할 수 있습니다.</p>
        <div style="display:flex;gap:7px">
          <button class="fchip ppt" onclick="downloadPPTByJob(${j.id})">PPT 리포트</button>
          <button class="fchip pdf" onclick="downloadPDFByJob(${j.id})">PDF 이력서</button>
        </div>
        <button class="fchip" style="margin-top:7px;width:100%" onclick="saveToServer(${j.id})">${(reports.find(r=>r.jobId===j.id)||{}).uploaded?'☁ 서버 저장됨 · 다시 저장':'☁ 서버에 저장'}</button>
      </div>`
   : `<div class="workCheck ${j.working?'on':''}" onclick="toggleWorking()">
        <span class="wcb">${j.working?'✓':''}</span>
        <div style="flex:1">
          <b>${j.working?'현재 이 차량을 작업중입니다':'현재 작업중으로 표시하기'}</b>
          <span>체크하면 작업 목록에 <b style="color:#B54708">🟠 작업중</b> 배지가 표시됩니다. 모든 변경은 2초 안에 자동저장·서버 전송됩니다.</span>
        </div>
      </div>
      <button class="btn pri" id="finishBtn" ${p<100?'disabled':''} onclick="finishJob()">
        ${p<100?'체크·항목별 전후 사진 완료 시 리포트 생성 ('+p+'%)':'작업 완료 → 리포트 생성 및 서버 저장'}</button>`}
  <p class="fine">완료 시 작업별 전·후 사진과 특이사항이 정리된 PPT가 생성되어 서버에 저장되고, 차량번호별 PDF로 고객 조회 페이지에 공개됩니다.</p>`;
  renderFdPrev();
  updateSaveInfo();
}
function toggleTask(i){cur.tasks[i].done=!cur.tasks[i].done;markJob(cur);renderDetail();}
function delFinding(i){cur.findings.splice(i,1);markJob(cur);renderDetail();}
function approveFinding(i){cur.findings[i].status='승인';markJob(cur);renderDetail();toast('추가작업 승인으로 처리했습니다');}

/* ── 체크리스트 드래그 순서 변경 (마우스·터치 공용) ── */
function startTaskDrag(ev,ti){
  if(!cur||cur.status==='done')return;
  ev.preventDefault();ev.stopPropagation();
  const handle=ev.currentTarget;
  const wrap=handle.closest('.twrap');
  const card=wrap.parentElement;
  const rect=wrap.getBoundingClientRect();
  const offY=ev.clientY-rect.top;

  const ph=document.createElement('div');
  ph.className='dragPh';
  ph.style.height=rect.height+'px';
  ph.style.margin=getComputedStyle(wrap).margin;
  card.insertBefore(ph,wrap);

  wrap.classList.add('dragging');
  Object.assign(wrap.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',
    width:rect.width+'px',zIndex:999,pointerEvents:'none',margin:'0'});

  const move=e=>{
    e.preventDefault();
    wrap.style.top=(e.clientY-offY)+'px';
    if(e.clientY<90)window.scrollBy(0,-12);
    else if(e.clientY>window.innerHeight-90)window.scrollBy(0,12);
    const el=document.elementFromPoint(e.clientX,e.clientY);
    const over=el&&el.closest?el.closest('.twrap'):null;
    if(!over||over.parentElement!==card)return;
    const r=over.getBoundingClientRect();
    if(e.clientY<r.top+r.height/2)card.insertBefore(ph,over);
    else card.insertBefore(ph,over.nextSibling);
  };
  const up=()=>{
    document.removeEventListener('pointermove',move);
    document.removeEventListener('pointerup',up);
    document.removeEventListener('pointercancel',up);
    wrap.classList.remove('dragging');
    wrap.style.cssText='';
    card.insertBefore(wrap,ph); ph.remove();
    const order=[...card.querySelectorAll(':scope>.twrap')].map(w=>+w.dataset.ti);
    if(order.some((v,k)=>v!==k)){
      cur.tasks=order.map(k=>cur.tasks[k]);
      markJob(cur);
      renderDetail();
      toast('체크리스트 순서가 변경되었습니다');
    }
  };
  document.addEventListener('pointermove',move,{passive:false});
  document.addEventListener('pointerup',up);
  document.addEventListener('pointercancel',up);
}

/* ── 작업정보 수정(전단계) ── */
let woAddData=null, woAddBusy=false;
function woAddPick(){
  const inp=document.createElement('input');
  inp.type='file'; inp.accept='image/*';
  inp.onchange=e=>{
    const f=e.target.files[0]; if(!f)return;
    const r=new FileReader();
    r.onload=()=>resizeImg(r.result,1500,url=>analyzeWOAppend(url));
    r.readAsDataURL(f);
  };
  inp.click();
}
async function woAddPaste(){
  if(!navigator.clipboard||!navigator.clipboard.read){
    toast('이 브라우저는 버튼 붙여넣기를 지원하지 않습니다 · 화면 클릭 후 Ctrl+V 하세요');return;
  }
  try{
    const items=await navigator.clipboard.read();
    for(const it of items){
      const type=it.types.find(t=>t.startsWith('image/'));
      if(type){
        const blob=await it.getType(type);
        const r=new FileReader();
        r.onload=()=>resizeImg(r.result,1500,url=>analyzeWOAppend(url));
        r.readAsDataURL(blob);
        return;
      }
    }
    toast('클립보드에 이미지가 없습니다 · 지시서를 캡쳐한 뒤 다시 눌러주세요');
  }catch(err){
    toast('붙여넣기 실패 · 화면을 한 번 클릭한 뒤 Ctrl+V 를 눌러주세요');
  }
}
async function analyzeWOAppend(dataUrl){
  woAddBusy=true; woAddData=null; renderDetail();
  toast('🤖 추가 지시서를 인식합니다');
  try{
    const base64=dataUrl.split(',')[1];
    const text=await callClaude(base64);
    const d=JSON.parse(text.replace(/```json|```/g,'').trim());
    woAddData={items:(d.items||[]).filter(Boolean),notes:(d.notes||[]).filter(Boolean),
      model:d.model||'',km:+d.km||0};
    if(!woAddData.items.length&&!woAddData.notes.length){
      woAddData=null; toast('지시서에서 작업 항목을 찾지 못했습니다 · 이미지가 선명한지 확인해 주세요');
    }
  }catch(err){
    console.error(err);
    woAddData=null;
    if(err.message==='NO_API_KEY')
      toast('AI 인식 키가 없습니다 · 작업진행 화면의 지시서 인식에서 API 키를 먼저 등록해 주세요');
    else
      toast('지시서 인식 실패: '+(err.message||'오류'));
  }
  woAddBusy=false;
  if(cur)renderDetail();
}
function woAddRemove(i){woAddData.items.splice(i,1);renderDetail();}
function woAddCancel(){woAddData=null;renderDetail();}
function woAddApply(){
  if(!cur||!woAddData)return;
  const items=woAddData.items.map(s=>String(s).trim()).filter(Boolean);
  items.forEach(n=>cur.tasks.push({n,done:false,before:[],after:[]}));
  if(woAddData.notes.length)
    cur.note=(cur.note?cur.note+'\n':'')+woAddData.notes.join('\n');
  if(!cur.model&&woAddData.model)cur.model=woAddData.model;
  if(!cur.km&&woAddData.km)cur.km=woAddData.km;
  const n=items.length;
  woAddData=null;
  markJob(cur);
  renderDetail();
  toast('지시서 항목 '+n+'개가 체크리스트에 추가되었습니다');
}
function toggleEditBasic(){editBasic=!editBasic;if(!editBasic){woAddData=null;woAddBusy=false;}renderDetail();}
function updField(f,v){cur[f]= f==='km' ? (+v||0) : v;}
function renameTask(ti,v){cur.tasks[ti].n=v;}
function delTask(ti){
  const t=cur.tasks[ti];
  if((t.done||t.before.length||t.after.length||t.noBefore||t.noAfter)
     && !confirm('이 항목에는 체크 또는 사진(없음 처리)이 있습니다.\n항목과 함께 삭제할까요?'))return;
  cur.tasks.splice(ti,1);markJob(cur);renderDetail();
}
function addTaskInJob(){
  const el=document.getElementById('editNewTask'), v=el?el.value.trim():'';
  if(!v){toast('추가할 항목 이름을 입력해 주세요');return;}
  cur.tasks.push({n:v,done:false,before:[],after:[]});
  markJob(cur);
  renderDetail();
  const el2=document.getElementById('editNewTask'); if(el2)el2.focus();
}
function applyEditBasic(){
  cur.plate=String(cur.plate||'').replace(/\s/g,'');
  if(!cur.plate||!cur.item){toast('차량번호와 정비 내용은 비울 수 없습니다');return;}
  if(!cur.tasks.length){toast('체크리스트 항목이 최소 1개는 필요합니다');return;}
  editBasic=false;markJob(cur);renderDetail();
  toast('작업정보가 수정되었습니다');
}
function deleteJob(){
  if(!cur)return;
  if(!confirm(`[${cur.plate}] ${cur.item}\n\n이 작업의 체크리스트·사진·특이사항 등 모든 내용이 삭제됩니다.\n(서버에 이미 저장된 리포트 파일은 서버에서 별도 관리됩니다)\n\n정말 전체 삭제할까요?`))return;
  const id=cur.id;
  jobs=jobs.filter(x=>x.id!==id);
  reports=reports.filter(r=>r.jobId!==id);
  dirtyJobs.delete(id);
  pendingDeletes.add(id);            // 서버·다른 PC에서도 삭제됨
  editBasic=false; cur=null;
  saveCacheSoon();schedulePush();
  showList();
  toast('🗑 작업이 전체 삭제되었습니다');
}
function delPh(ti,kind,k){cur.tasks[ti][kind].splice(k,1);markJob(cur);renderDetail();}
function toggleNoPhoto(ti,kind){
  const key=kind==='before'?'noBefore':'noAfter';
  cur.tasks[ti][key]=!cur.tasks[ti][key];
  markJob(cur);
  renderDetail();
  toast(cur.tasks[ti][key]?'📷 사진 없음으로 처리되었습니다':'사진 없음 처리가 해제되었습니다');
}
function toggleWorking(){
  cur.working=!cur.working;
  if(cur.working&&!cur.worker){
    const w=prompt('작업자 이름을 입력해 주세요 (예: 김기사)');
    if(w&&w.trim())cur.worker=w.trim();
  }
  markJob(cur);
  renderDetail();
  toast(cur.working?'🟠 작업중으로 표시되었습니다':'작업중 표시가 해제되었습니다');
}

/* ── 작업 사진 선택 ── */
let phTarget={ti:0,kind:'before'};
function pickPhoto(ti,kind){phTarget={ti,kind};const el=document.getElementById('phInput');if(el)el.click();}
const _phInput=document.getElementById('phInput');
if(_phInput)_phInput.addEventListener('change',e=>{
  [...e.target.files].forEach(f=>{
    const r=new FileReader();
    r.onload=()=>resizeImg(r.result,900,url=>{
      if(!cur)return;
      cur.tasks[phTarget.ti][phTarget.kind].push(url);
      cur.tasks[phTarget.ti][phTarget.kind==='before'?'noBefore':'noAfter']=false;
      markJob(cur);
      renderDetail();});
    r.readAsDataURL(f);
  });
  e.target.value='';
});

/* ── 특이사항: 멘트 + 사진·영상 ── */
let pendMedia=[];
const _fdInput=document.getElementById('fdInput');
if(_fdInput)_fdInput.addEventListener('change',e=>{
  [...e.target.files].forEach(f=>{
    if(f.type.startsWith('video/')){
      if(f.size>45*1024*1024){toast('영상은 45MB 이하로 올려주세요');return;}
      /* 영상은 용량이 커서 바로 서버에 업로드하고 주소만 보관 */
      (async()=>{
        try{
          toast('🎥 영상을 서버에 업로드하는 중...');
          const dataUrl=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f);});
          const ext='.'+(f.name.split('.').pop()||'webm');
          const url=await uploadDataUrl('photos/f'+mediaKey()+ext,dataUrl);
          pendMedia.push({type:'video',data:url,name:f.name});
          renderFdPrev();
          toast('영상 첨부 완료');
        }catch(err){
          console.error(err);
          toast('영상 업로드 실패: '+(err.message==='NO_KEY'?'서버 연결이 필요합니다':err.message||'오류'));
        }
      })();
    }else{
      const r=new FileReader();
      r.onload=()=>resizeImg(r.result,900,url=>{pendMedia.push({type:'image',data:url,name:f.name});renderFdPrev();});
      r.readAsDataURL(f);
    }
  });
  e.target.value='';
});
function renderFdPrev(){
  const box=document.getElementById('fdPrev'); if(!box)return;
  box.innerHTML=pendMedia.map((m,i)=>
    `<span class="mini" style="width:64px;height:64px">${m.type==='video'?`<video src="${m.data}" muted playsinline></video>`:`<img src="${m.data}">`}<button class="mx" onclick="pendMedia.splice(${i},1);renderFdPrev()">✕</button></span>`).join('');
}
function cleanPhone(v){return String(v||'').replace(/[^0-9\-]/g,'').trim();}
function addFinding(){
  const t=document.getElementById('fdText').value.trim();
  if(!t){toast('특이사항 멘트를 입력해 주세요');return;}
  const phone=cleanPhone(document.getElementById('fdPhone')?document.getElementById('fdPhone').value:'');
  if(phone)safeSet('s9_finding_phone',phone);        // 다음 등록 때 자동 입력
  cur.findings.push({t,phone,media:[...pendMedia],
    time:new Date().toLocaleString('ko-KR',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}),status:'대기'});
  pendMedia=[];
  markJob(cur);
  renderDetail();
  toast('특이사항 등록 완료 · [고객에게 보내기]로 링크를 복사해 전송하세요');
}
function editFindingPhone(fi){
  const f=cur.findings[fi];
  const v=prompt('고객 동의 후 연락받을 전화번호를 입력하세요.\n(비워두면 정비소 대표번호 010-4146-6461로 연결)',f.phone||'');
  if(v===null)return;
  f.phone=cleanPhone(v);
  if(f.phone)safeSet('s9_finding_phone',f.phone);
  markJob(cur);
  renderDetail();
  toast(f.link?'번호가 변경되었습니다 · [링크 다시 만들기]를 눌러야 고객 화면에 반영됩니다':'연락받을 번호가 저장되었습니다');
}
async function sendFinding(fi){
  const f=cur.findings[fi];
  try{
    if(!f.token)f.token='f'+cur.id+'_'+fi+'_'+Math.random().toString(36).slice(2,10);
    toast('안내 내용을 서버에 올리는 중...');
    await normalizeJobMedia(cur);                    // 사진·영상을 먼저 서버 파일로
    const payload={plate:cur.plate,model:cur.model||'',item:cur.item,date:cur.date,
      text:f.t,time:f.time,phone:f.phone||'',media:(f.media||[]).map(m=>({type:m.type,data:m.data}))};
    const supa=await getSupa();
    const bucket=supa.storage.from('vehicle-reports');
    const r=await bucket.upload('findings/'+f.token+'/data.json',
      new Blob([JSON.stringify(payload)],{type:'application/json'}),
      {upsert:true,contentType:'application/json'});
    if(r.error)throw r.error;
    f.link=APPROVE_PAGE+'?t='+f.token;
    markJob(cur);
    await copyText(f.link);
    renderDetail();
    toast('🔗 링크가 복사되었습니다 · 카톡·문자·메일에 붙여넣어 보내세요');
  }catch(e){
    if(e.message==='NO_KEY'){
      toast('서버 연결이 필요합니다 · 정비이력 탭에서 키를 등록해 주세요');
      const b=document.querySelector('nav button[data-v="vSale"]'); if(b)go('vSale',b);
    }else{
      console.error(e);
      toast('링크 생성 실패: '+(e.message||'오류')+' · [파일] 버튼으로 저장해 보내세요');
    }
  }
}
function copyFindingLink(fi){
  const f=cur.findings[fi];
  if(!f.link)return;
  copyText(f.link).then(()=>toast('🔗 링크가 복사되었습니다'));
}
async function sendFindingFile(fi){
  const f=cur.findings[fi];
  const html=custFileHTML(cur,f);
  const name='S9MOTORS_'+cur.plate+'_추가정비안내.html';
  const blob=new Blob([html],{type:'text/html'});
  const isMobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  if(isMobile && navigator.canShare){
    const file=new File([blob],name,{type:'text/html'});
    if(navigator.canShare({files:[file]})){
      try{
        await navigator.share({files:[file],title:'S9 MOTORS 추가정비 안내',
          text:cur.plate+' 차량 정비 중 특이사항을 안내드립니다. 파일을 열어 확인 후 [추가작업 진행하기]를 눌러주세요.'});
        toast('공유되었습니다');return;
      }catch(err){ if(err&&err.name==='AbortError')return; }
    }
  }

  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  toast('다운로드 폴더에 저장되었습니다 · 카톡/이메일에 첨부해 보내세요');
}

/* ── 고객 동의 자동 감지 ── */
let _apLock=false;
async function checkFindingApprovals(){
  if(_apLock)return; _apLock=true;
  try{
    let changed=false;
    for(const j of jobs){
      if(j.status==='done')continue;
      for(const f of (j.findings||[])){
        if(!f.token||!f.link||f.status==='승인')continue;
        try{
          const res=await fetch(supaPublicUrl('findings/'+f.token+'/approved.json')+'?t='+Date.now(),{cache:'no-store'});
          if(res.ok){
            f.status='승인';
            try{const d=await res.json();f.approvedAt=d.time||'';}catch(_){}
            markJob(j);
            changed=true;
          }
        }catch(_){/* 오프라인 등 → 다음 주기에 재시도 */}
      }
    }
    if(changed){
      if(cur)renderDetail(); else renderJobs();
      toast('✅ 고객이 추가작업 진행에 동의했습니다');
    }
  }finally{_apLock=false;}
}
setInterval(checkFindingApprovals,30*1000);
function custFileHTML(j,f){
  const TEL=String(f.phone||'').replace(/[^0-9]/g,'')||'01041466461';
  const G='#006039', GD='#A37E2C';
  const okMsg=encodeURIComponent('[S9 MOTORS] '+j.plate+' 차량 추가정비 진행에 동의합니다.');
  const FONT="font-family:'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif;";
  const media=(f.media||[]).map(m=>m.type==='video'
    ?'<video controls playsinline src="'+m.data+'" style="width:100%;border-radius:12px;border:1px solid #E4E7EC;margin:0 0 10px;display:block"></video>'
    :'<img src="'+m.data+'" style="width:100%;border-radius:12px;border:1px solid #E4E7EC;margin:0 0 10px;display:block">').join('');
  return '<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8">'
   +'<meta name="viewport" content="width=device-width,initial-scale=1">'
   +'<title>S9 MOTORS 추가정비 안내</title></head>'
   +'<body style="margin:0;background:#EDF1EE;'+FONT+'color:#101828">'
   +'<div style="max-width:430px;margin:0 auto;background:#fff;min-height:100vh">'

   +'<div style="background:'+G+';color:#fff;padding:20px">'
   +'<span style="background:#fff;border-radius:8px;padding:5px 9px;display:inline-block;line-height:0"><img src="'+LOGO_WORD+'" alt="S9 MOTORS" width="94" height="18" style="width:94px;height:18px;display:block"></span>'
   +'<div style="font-size:21px;font-weight:800;margin:14px 0 6px">정비 중 특이사항 안내</div>'
   +'<div style="font-size:15px;font-weight:800;color:#F0D9A6">'+esc(j.plate)+' &nbsp;·&nbsp; '+esc(j.model||'')+'</div>'
   +'<div style="font-size:12px;color:#BFD9CC;margin-top:5px">'+esc(j.item)+' &nbsp;·&nbsp; '+j.date+'</div>'
   +'</div>'

   +'<div style="padding:20px">'

   +'<div style="display:inline-block;background:'+GD+';color:#fff;font-size:12px;font-weight:800;padding:6px 12px;border-radius:99px 99px 99px 0;margin:0 0 -1px 4px;position:relative;z-index:1">담당 정비사 안내</div>'
   +'<div style="background:#FBF6EA;border:2px solid '+GD+';border-radius:14px;padding:17px 16px;font-size:15px;font-weight:700;line-height:1.8;word-break:keep-all;color:#3d2f10">'
   +esc(f.t).replace(/\n/g,'<br>')
   +'</div>'

   +(media?'<div style="margin-top:16px">'+media+'</div>':'')

   +'<div style="font-size:13px;color:#475467;line-height:1.7;margin:16px 2px 0;word-break:keep-all">위 내용의 추가 정비 진행에 동의하시면 아래 버튼을 눌러주세요.</div>'

   +'<button id="apv" onclick="ok()" style="display:block;width:100%;padding:19px 10px;margin-top:14px;'
   +'background:'+GD+';color:#fff;font-size:18px;font-weight:800;'+FONT
   +'border:none;border-radius:15px;cursor:pointer;box-shadow:0 5px 16px rgba(163,126,44,.35);letter-spacing:-0.3px">'
   +'✓ &nbsp;추가작업 진행에 동의합니다</button>'

   +'<div id="done" style="display:none;background:#E8F1EC;border:2px solid '+G+';border-radius:15px;padding:18px 15px;margin-top:14px;text-align:center">'
   +'<div style="font-size:16px;font-weight:800;color:'+G+'">✓ 추가작업 진행에 동의하셨습니다</div>'
   +'<div style="font-size:12.5px;color:#475467;line-height:1.7;margin:9px 0 14px">아래 버튼으로 정비소에 동의 사실을 알려주시면<br>바로 추가작업을 진행하겠습니다.</div>'
   +'<div style="display:flex;gap:8px">'
   +'<a href="tel:'+TEL+'" style="flex:1;padding:13px 4px;border-radius:12px;border:1.5px solid '+G+';background:#fff;font-size:13.5px;font-weight:800;color:'+G+';text-decoration:none;text-align:center">📞 전화</a>'
   +'<a href="sms:'+TEL+'?body='+okMsg+'" style="flex:1;padding:13px 4px;border-radius:12px;border:1.5px solid '+G+';background:#fff;font-size:13.5px;font-weight:800;color:'+G+';text-decoration:none;text-align:center">💬 문자</a>'
   +'<button onclick="cp()" style="flex:1;padding:13px 4px;border-radius:12px;border:none;background:'+G+';color:#fff;font-size:13.5px;font-weight:800;'+FONT+'cursor:pointer">📋 문구 복사</button>'
   +'</div></div>'

   +'</div>'
   +'<div style="font-size:11px;color:#667085;text-align:center;padding:18px 20px 26px;line-height:1.7;border-top:1px solid #E4E7EC;margin-top:8px">'
   +'<b style="color:'+G+'">S9 MOTORS</b> · 경기도 광명시 두길로10 · 010-4146-6461<br>본 안내는 정비 중 발견된 사항에 대한 고객 동의 확인용입니다.</div>'
   +'</div><scr'+'ipt>'
   +'function ok(){document.getElementById("apv").style.display="none";document.getElementById("done").style.display="block";rp();}'
   +(f.token
     ?'function rp(){try{fetch("'+SUPA_URL+'/storage/v1/object/vehicle-reports/findings/'+f.token+'/approved.json",'
      +'{method:"POST",headers:{"Authorization":"Bearer '+supaKey+'","apikey":"'+supaKey+'","Content-Type":"application/json","x-upsert":"true"},'
      +'body:JSON.stringify({approved:true,time:new Date().toISOString(),plate:"'+esc(j.plate)+'"})})'
      +'.catch(function(){});}catch(e){}}'
     :'function rp(){}')
   +'function cp(){var t=decodeURIComponent("'+okMsg+'");if(navigator.clipboard){navigator.clipboard.writeText(t);}alert("동의 문구가 복사되었습니다. 카카오톡 대화방에 붙여넣어 보내주세요.");}'
   +'</scr'+'ipt></body></html>';
}

/* ───────────── 작업지시서 자동 인식 (AI OCR) ───────────── */
let woData=null, pendingImg=null;
const _woInput=document.getElementById('woInput');
if(_woInput)_woInput.addEventListener('change',e=>{
  const f=e.target.files[0]; if(!f)return;
  const r=new FileReader();
  r.onload=()=>resizeImg(r.result,1500,url=>analyzeWO(url));
  r.readAsDataURL(f);
  e.target.value='';
});

/* Ctrl+V 붙여넣기 — 화면 어디서든 이미지가 붙여지면 지시서로 인식 */
function handlePasteImage(e){
  const cd=e.clipboardData; if(!cd)return;
  let imgFile=null;
  for(const it of cd.items||[]){
    if(it.type&&it.type.startsWith('image/')){imgFile=it.getAsFile();break;}
  }
  if(!imgFile&&cd.files&&cd.files.length){
    for(const f of cd.files){if(f.type.startsWith('image/')){imgFile=f;break;}}
  }
  if(!imgFile){
    if((cd.items&&cd.items.length)||cd.getData('text'))
      toast('클립보드에 이미지가 없습니다 · 알캡쳐로 지시서를 캡쳐 후 Ctrl+V');
    return;
  }
  e.preventDefault();
  /* 작업정보 수정(전단계) 패널이 열려 있으면 → 추가 지시서로 인식 */
  if(cur&&cur.status!=='done'&&editBasic){
    const r0=new FileReader();
    r0.onload=()=>resizeImg(r0.result,1500,url=>analyzeWOAppend(url));
    r0.readAsDataURL(imgFile);
    return;
  }
  const b=document.querySelector('nav button[data-v="vMech"]');
  go('vMech',b);
  if(cur){cur=null;showList();}
  const r=new FileReader();
  r.onload=()=>resizeImg(r.result,1500,url=>analyzeWO(url));
  r.readAsDataURL(imgFile);
  toast('캡쳐 이미지를 인식합니다');
}
document.addEventListener('paste',handlePasteImage);

/* 붙여넣기 버튼 (클립보드 권한 방식) */
async function pasteWO(){
  if(!navigator.clipboard||!navigator.clipboard.read){
    toast('이 브라우저는 버튼 붙여넣기를 지원하지 않습니다 · 화면 클릭 후 Ctrl+V 하세요');return;
  }
  try{
    const items=await navigator.clipboard.read();
    for(const it of items){
      const type=it.types.find(t=>t.startsWith('image/'));
      if(type){
        const blob=await it.getType(type);
        const r=new FileReader();
        r.onload=()=>resizeImg(r.result,1500,url=>analyzeWO(url));
        r.readAsDataURL(blob);
        return;
      }
    }
    toast('클립보드에 이미지가 없습니다 · 알캡쳐로 지시서를 캡쳐한 뒤 다시 눌러주세요');
  }catch(err){
    if(err&&err.name==='NotAllowedError')
      toast('브라우저가 클립보드 접근을 차단했습니다 · 주소창 왼쪽 아이콘에서 허용하거나, 화면 클릭 후 Ctrl+V 하세요');
    else
      toast('붙여넣기 실패 · 화면을 한 번 클릭한 뒤 Ctrl+V 를 눌러주세요');
  }
}
async function analyzeWO(dataUrl){
  pendingImg=dataUrl;
  const drop=document.getElementById('woDrop'),res0=document.getElementById('woResult'),ld=document.getElementById('woLoading');
  if(drop)drop.style.display='none';
  if(res0)res0.innerHTML='';
  if(ld)ld.style.display='block';
  const msgs=['지시서 내용을 읽고 있습니다...','작업 항목을 추출하는 중...','상황판을 구성하는 중...'];
  let mi=0; const tick=setInterval(()=>{const t=document.getElementById('woLoadTx');if(t)t.textContent=msgs[(++mi)%msgs.length];},1800);
  try{
    const base64=dataUrl.split(',')[1];
    const text=await callClaude(base64);
    woData=JSON.parse(text.replace(/```json|```/g,'').trim());
    woData.items=(woData.items||[]).filter(Boolean);
    woData.notes=(woData.notes||[]).filter(Boolean);
    pendingImg=null;
    renderWO();
  }catch(err){
    console.error(err);
    if(err.message==='NO_API_KEY'
       ||String(err.message).includes('Failed to fetch')||String(err.message).includes('NetworkError')
       ||String(err.message).match(/authentication|api.key|invalid.*key|401/i)){
      if(String(err.message).match(/authentication|api.key|invalid.*key|401/i)){
        apiKey=''; safeSet('s9_api_key','');
        toast('API 키가 올바르지 않습니다. 다시 입력해 주세요');
      }
      renderKeyUI();
    }else{
      const res=document.getElementById('woResult');
      if(res)res.innerHTML=
        `<div class="empty" style="padding:14px 0 4px">지시서를 인식하지 못했습니다.<br><span style="font-size:11.5px">이미지가 선명한지 확인 후 다시 시도해 주세요. (${esc(err.message||'오류')})</span></div>
         <button class="btn ghost sm" onclick="woReset()" style="margin-top:8px">다시 업로드</button>`;
    }
  }finally{
    clearInterval(tick);
    if(ld)ld.style.display='none';
  }
}

/* API 호출 — ① 서버 공용 AI(권장: 기기 설정 불필요) ② 예비: 이 기기에 저장된 키 */
let apiKey=safeGet('s9_api_key')||'';
let _aiFuncOk=true;   // 서버 공용 AI(Edge Function)가 없으면 false로 내려 예비 방식 사용
const WO_PROMPT=`이 이미지는 자동차 정비소의 작업지시서입니다. 내용을 읽고 아래 JSON 형식으로만 응답하세요. 마크다운 백틱이나 다른 설명 없이 순수 JSON만 출력합니다.
{
 "plate": "차량번호 (예: 12가3456, 없으면 빈 문자열)",
 "model": "차종 (예: 카이엔, 없으면 빈 문자열)",
 "customer": "고객성명 (없으면 빈 문자열)",
 "date": "작업 일자 YYYY-MM-DD (없으면 빈 문자열)",
 "km": 주행거리 숫자만 (예: 168142, 없으면 0),
 "total": 합계금액 숫자만 (없으면 0),
 "items": ["작업내용 표의 각 항목명을 순서대로. 부품코드는 정리해서 알아보기 쉽게"],
 "notes": ["기술자소견/특이사항의 각 줄을 배열로"]
}`;
async function callClaude(base64){
  /* ① 서버 공용 AI: 키가 서버에만 보관되어 어떤 기기든 설정 없이 사용 */
  if(_aiFuncOk&&supaKey){
    try{
      const res=await fetch(SUPA_URL+'/functions/v1/s9c-ai',{method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+supaKey,'apikey':supaKey},
        body:JSON.stringify({image:base64})});
      if(res.status===404){_aiFuncOk=false;}          // 함수 미설치 → 예비 방식으로
      else{
        const data=await res.json();
        if(data.error){
          const m=data.error.message||'AI 오류';
          if(m==='NO_SERVER_KEY'&&apiKey){_aiFuncOk=false;} // 서버 키 미등록 → 예비 방식
          else if(m==='NO_SERVER_KEY')
            throw new Error('서버에 AI 키가 등록되지 않았습니다 · Supabase Edge Functions의 Secrets에 S9C_ANTHROPIC_KEY를 등록해 주세요');
          else throw new Error(m);
        }else{
          return data.content.map(c=>c.type==='text'?c.text:'').join('');
        }
      }
    }catch(e){
      if(!(e instanceof TypeError))throw e;           // 네트워크 오류만 예비 방식으로 계속
      _aiFuncOk=false;
    }
  }
  /* ② 예비: 이 기기에 저장된 키로 직접 호출 */
  if(!apiKey)throw new Error('NO_API_KEY');
  const body=JSON.stringify({model:'claude-sonnet-4-6',max_tokens:1000,messages:[{role:'user',content:[
    {type:'image',source:{type:'base64',media_type:'image/jpeg',data:base64}},
    {type:'text',text:WO_PROMPT}]}]});
  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',
    headers:{'Content-Type':'application/json','x-api-key':apiKey,
      'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body});
  const data=await res.json();
  if(data.error) throw new Error(data.error.message||'API 오류');
  return data.content.map(c=>c.type==='text'?c.text:'').join('');
}
function renderKeyUI(){
  const box=document.getElementById('woResult'); if(!box)return;
  box.innerHTML=`
   <div style="border-top:1px dashed var(--gold-line);margin:4px 0 12px"></div>
   <div style="font-size:13px;font-weight:700;margin-bottom:6px">AI 인식 연결이 필요합니다</div>
   <div class="fine" style="margin:0 0 10px">
     <b>권장:</b> Supabase에 공용 AI 함수(s9c-ai)와 키를 등록하면 <b>모든 기기에서 설정 없이</b> 바로 인식됩니다 (설치 안내 참고).<br>
     또는 아래에 이 기기 전용 API 키를 입력할 수도 있습니다. (키 발급: console.anthropic.com → API Keys)</div>
   <input type="text" id="keyBox" placeholder="sk-ant-... API 키 붙여넣기" style="font-size:12.5px;margin-bottom:8px" value="${esc(apiKey)}">
   <label style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--sub);margin-bottom:10px;cursor:pointer">
     <input type="checkbox" id="keySave" checked style="width:16px;height:16px;accent-color:var(--signal)"> 이 컴퓨터에 저장 (다음부터 입력 없이 자동 인식)</label>
   <div style="display:flex;gap:8px">
     <button class="btn ghost sm" style="flex:0 0 92px" onclick="woReset()">취소</button>
     <button class="btn pri sm" onclick="saveKeyRetry()">연결 후 다시 인식</button>
   </div>
   <div class="fine">※ 보안을 위해 키는 이 파일에 저장되지 않으며, 이 컴퓨터에만 보관됩니다.</div>`;
}
function saveKeyRetry(){
  const k=document.getElementById('keyBox').value.trim();
  if(!k){toast('API 키를 입력해 주세요');return;}
  apiKey=k;
  if(document.getElementById('keySave').checked) safeSet('s9_api_key',k);
  if(pendingImg) analyzeWO(pendingImg);
}
function renderWO(){
  const d=woData;
  document.getElementById('woResult').innerHTML=`
   <div style="border-top:1px dashed var(--gold-line);margin:4px 0 12px"></div>
   <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">
     <span class="stbadge st-d">인식 완료</span>
     <span style="font-size:11.5px;color:var(--sub)">내용을 확인·수정 후 상황판을 생성하세요</span>
   </div>
   <div class="woField"><label>차량번호</label><input type="text" id="woPlate" value="${esc(d.plate||'')}"></div>
   <div class="woField"><label>차종</label><input type="text" id="woModel" value="${esc(d.model||'')}"></div>
   <div class="woField"><label>고객</label><input type="text" id="woCust" value="${esc(d.customer||'')}"></div>
   <div class="woField"><label>작업자</label><input type="text" id="woWorker" value="" placeholder="작업자 이름 (예: 김기사)"></div>
   <div class="woField"><label>주행거리</label><input type="number" id="woKm" value="${d.km||''}" placeholder="km"></div>
   <div class="woField"><label>합계금액</label><input type="number" id="woTotal" value="${d.total||''}" placeholder="원"></div>
   <span class="lb">작업 내용 → 체크 항목</span>
   <div id="woTasks">
     ${d.items.map((t,i)=>`<div class="woTask"><input type="text" value="${esc(t)}" oninput="woData.items[${i}]=this.value">
       <button onclick="woData.items.splice(${i},1);renderWO()">✕</button></div>`).join('')
       ||'<div class="fine" style="margin:0">인식된 작업 항목이 없습니다. 아래에서 직접 추가하세요.</div>'}
   </div>
   <div style="display:flex;gap:7px;margin:8px 0 4px">
     <input type="text" id="woNewTask" placeholder="항목 직접 추가" style="padding:9px 11px;font-size:13px;border-radius:10px"
       onkeydown="if(event.key==='Enter')woAddTask()">
     <button class="btn ghost sm" style="width:64px;flex:none" onclick="woAddTask()">추가</button>
   </div>
   <span class="lb">기술자 소견 → 특이사항</span>
   <textarea id="woNote" style="min-height:88px">${esc(d.notes.join('\n'))}</textarea>
   <div style="display:flex;gap:8px;margin-top:12px">
     <button class="btn ghost sm" style="flex:0 0 92px" onclick="woReset()">취소</button>
     <button class="btn pri sm" onclick="woCreate()">체크 상황판 생성</button>
   </div>`;
}
function woAddTask(){
  const i=document.getElementById('woNewTask');
  if(!i.value.trim())return;
  woData.items.push(i.value.trim()); renderWO();
}
function woReset(){
  woData=null;
  const res=document.getElementById('woResult'),drop=document.getElementById('woDrop');
  if(res)res.innerHTML='';
  if(drop)drop.style.display='block';
}
function woCreate(){
  const plate=document.getElementById('woPlate').value.trim().replace(/\s/g,''),
        model=document.getElementById('woModel').value.trim(),
        custN=document.getElementById('woCust').value.trim(),
        worker=document.getElementById('woWorker').value.trim(),
        km  =+document.getElementById('woKm').value||0,
        total=+document.getElementById('woTotal').value||0,
        note =document.getElementById('woNote').value.trim();
  if(!plate){toast('차량번호를 확인해 주세요');return;}
  if(!woData.items.length){toast('작업 항목이 1개 이상 필요합니다');return;}
  const j=jobDefaults({id:newId(), plate, model:model+(custN?` (${custN} 고객)`:''),
    item:woData.items[0]+(woData.items.length>1?` 외 ${woData.items.length-1}건`:''),
    km, date:todayStr, cost: total? String(Math.round(total/1000)/10) : '',
    worker, working:true,
    tasks:woData.items.map(n=>({n,done:false,before:[],after:[]})),
    note, status:'progress'});
  jobs.unshift(j);
  woReset(); markJob(j); renderJobs();
  toast('상황판이 생성되었습니다');
  openJob(j.id);
}

/* ───────────── 작업 완료 → 리포트 ───────────── */
async function finishJob(){
  if(cur.status==='done')return;
  cur.status='done';
  cur.working=false;
  const rep=makeReport(cur);
  reports.unshift(rep);
  const nl={id:newLogId(),d:cur.date,km:cur.km||0,item:cur.item,cost:+cur.cost||0,plate:cur.plate};
  logs.push(nl);
  markJob(cur);
  markLogs([nl.id]);
  renderBook();
  renderDetail();
  toast('작업 완료 · 서버에 저장됩니다');
  try{
    await downloadPPT(rep);
    toast('PPT 리포트가 다운로드되었습니다');
  }catch(err){
    console.error(err);
    toast('PPT 다운로드 실패 · 아래 [PPT 리포트] 버튼으로 다시 받을 수 있습니다');
  }
  saveToServer(rep.jobId);
}
function downloadPPTByJob(jobId){
  const rep=reports.find(r=>r.jobId===jobId);
  if(!rep){toast('리포트를 찾을 수 없습니다');return;}
  downloadPPT(rep).catch(e=>{console.error(e);toast('PPT 생성 실패: '+e.message);});
}
function downloadPDFByJob(jobId){
  const idx=reports.findIndex(r=>r.jobId===jobId);
  if(idx<0){toast('리포트를 찾을 수 없습니다');return;}
  downloadPDF(idx).catch(e=>{console.error(e);toast('PDF 생성 실패: '+e.message);});
}
/* 리포트 안의 서버 사진 주소 → 문서 생성용 데이터로 변환 */
async function hydrateReport(rep){
  const conv=async arr=>{for(let i=0;i<arr.length;i++)try{arr[i]=await srcToDataUrl(arr[i]);}catch(e){}};
  for(const t of rep.tasks){await conv(t.before);await conv(t.after);}
  await conv(rep.before);await conv(rep.after);
  for(const f of (rep.findings||[]))
    for(const m of (f.media||[]))
      if(m.type!=='video')try{m.data=await srcToDataUrl(m.data);}catch(e){}
  return rep;
}

/* ───────────── 리포트 서버 저장 ───────────── */
async function uploadReport(rep){
  const supa=await getSupa();
  toast('서버 저장 중... (1/3 리포트 생성)');
  const P=await buildPPT(rep);
  const pptBlob=await P.write('blob');
  const pdf=await buildPDF(rep);
  const pdfBlob=pdf.output('blob');
  const folder='r'+rep.jobId+'_'+rep.date;
  const bucket=supa.storage.from('vehicle-reports');
  toast('서버 저장 중... (2/3 파일 업로드)');
  let r=await bucket.upload(folder+'/report.pptx',pptBlob,{upsert:true,
    contentType:'application/vnd.openxmlformats-officedocument.presentationml.presentation'});
  if(r.error)throw r.error;
  r=await bucket.upload(folder+'/report.pdf',pdfBlob,{upsert:true,contentType:'application/pdf'});
  if(r.error)throw r.error;
  r=await bucket.upload(folder+'/data.json',new Blob([JSON.stringify(rep)],{type:'application/json'}),
    {upsert:true,contentType:'application/json'});
  if(r.error)throw r.error;
  toast('서버 저장 중... (3/3 이력 등록)');
  await supa.from('s9c_reports').delete().eq('job_id',rep.jobId);
  r=await supa.from('s9c_reports').insert({job_id:rep.jobId,plate:rep.plate.replace(/\s/g,''),
    model:rep.model||'',item:rep.item||'',km:rep.km||0,work_date:rep.date,
    cost:String(rep.cost||''),note:rep.note||'',
    ppt_path:folder+'/report.pptx',pdf_path:folder+'/report.pdf',json_path:folder+'/data.json'});
  if(r.error)throw r.error;
  rep.uploaded=true;
  toast('☁ 서버 저장 완료 · 어디서든 차량번호로 조회됩니다');
}
async function savePdfToServer(jobId){
  const j=jobs.find(x=>x.id===jobId);
  let rep=reports.find(r=>r.jobId===jobId);
  if(!rep&&j&&j.status==='done'){rep=makeReport(j);reports.unshift(rep);}
  if(!rep){toast('리포트를 찾을 수 없습니다');return;}
  try{
    const supa=await getSupa();
    toast('PDF 생성 중...');
    const pdf=await buildPDF(rep);
    const pdfBlob=pdf.output('blob');
    const folder='r'+rep.jobId+'_'+rep.date;
    const bucket=supa.storage.from('vehicle-reports');
    toast('☁ 서버에 PDF 업로드 중...');
    let r=await bucket.upload(folder+'/report.pdf',pdfBlob,{upsert:true,contentType:'application/pdf'});
    if(r.error)throw r.error;
    r=await bucket.upload(folder+'/data.json',new Blob([JSON.stringify(rep)],{type:'application/json'}),
      {upsert:true,contentType:'application/json'});
    if(r.error)throw r.error;
    await supa.from('s9c_reports').delete().eq('job_id',rep.jobId);
    r=await supa.from('s9c_reports').insert({job_id:rep.jobId,plate:rep.plate.replace(/\s/g,''),
      model:rep.model||'',item:rep.item||'',km:rep.km||0,work_date:rep.date,
      cost:String(rep.cost||''),note:rep.note||'',
      ppt_path:'',pdf_path:folder+'/report.pdf',json_path:folder+'/data.json'});
    if(r.error)throw r.error;
    if(j){j.pdfUploaded=true;markJob(j);}
    rep.uploaded=true;
    renderJobs();
    toast('☁ PDF가 서버에 저장되었습니다 · '+rep.plate);
  }catch(e){
    if(e.message==='NO_KEY'){
      toast('서버 연결이 필요합니다 · 정비이력 탭에서 키를 등록해 주세요');
      const b=document.querySelector('nav button[data-v="vSale"]'); if(b)go('vSale',b);
    }else{console.error(e);toast('서버 저장 실패: '+(e.message||'오류'));}
  }
}
async function saveToServer(jobId){
  const rep=reports.find(r=>r.jobId===jobId); if(!rep){toast('리포트를 찾을 수 없습니다');return;}
  try{
    await uploadReport(rep);
    if(cur&&cur.id===jobId)renderDetail();
  }catch(e){
    if(e.message==='NO_KEY'){
      toast('서버 연결이 필요합니다 · 정비이력 탭에서 키를 등록해 주세요');
      const b=document.querySelector('nav button[data-v="vSale"]'); if(b)go('vSale',b);
    }else{console.error(e);toast('서버 저장 실패: '+(e.message||'오류'));}
  }
}
/* 서버 완료 리포트 → 목록 복구 */
async function recoverDoneFromServer(){
  try{
    const supa=await getSupa();
    toast('☁ 서버에서 완료 리포트를 확인하는 중...');
    const res=await supa.from('s9c_reports').select('*').order('work_date',{ascending:false});
    if(res.error)throw res.error;
    const rows=res.data||[]; let added=0;
    for(const row of rows){
      if(jobs.some(j=>j.id===row.job_id))continue;
      let rep=null;
      if(row.json_path){
        try{
          const fr=await fetch(supaPublicUrl(row.json_path)+'?t='+Date.now(),{cache:'no-store'});
          if(fr.ok)rep=await fr.json();
        }catch(e){}
      }
      const j=jobDefaults(rep?{
        id:row.job_id, plate:rep.plate||row.plate, model:rep.model||row.model||'',
        item:rep.item||row.item||'', km:rep.km||row.km||0,
        date:rep.date||String(row.work_date||''), cost:rep.cost||row.cost||'',
        tasks:(rep.tasks||[]).map(t=>({n:t.n,done:true,before:t.before||[],after:t.after||[]})),
        findings:(rep.findings||[]).map(f=>({t:f.t,status:f.status||'승인',media:f.media||[],time:''})),
        note:rep.note||row.note||'', status:'done', pdfUploaded:!!row.pdf_path
      }:{
        id:row.job_id, plate:row.plate, model:row.model||'', item:row.item||'정비',
        km:row.km||0, date:String(row.work_date||''), cost:row.cost||'',
        note:row.note||'', status:'done', pdfUploaded:!!row.pdf_path
      });
      jobs.push(j); markJob(j); added++;
    }
    if(added){
      jobs.sort((a,b)=>(+b.id||0)-(+a.id||0));
      rebuildReports();
      renderJobs();
    }
    toast(added?'☁ 완료 리포트 '+added+'건을 복구했습니다':'복구할 완료 리포트가 없습니다 (이미 모두 목록에 있음)');
  }catch(e){
    if(e.message==='NO_KEY'){
      toast('서버 연결이 필요합니다 · 정비이력 탭에서 키를 등록해 주세요');
    }else{console.error(e);toast('복구 실패: '+(e.message||'오류'));}
  }
}

/* ───────────── PPT 생성 (PptxGenJS) ───────────── */
async function buildPPT(rep){
  await ensureLib(()=>window.PptxGenJS,LIB.ppt,'PPT');
  rep=await hydrateReport(JSON.parse(JSON.stringify(rep)));
  const P=new window.PptxGenJS(); P.defineLayout({name:'W',width:10,height:5.63}); P.layout='W';
  const GREEN='0A231A', GOLD='D8B45E', SUB='667085';

  let s=P.addSlide(); s.background={color:GREEN};
  s.addShape('roundRect',{x:.5,y:.36,w:2.5,h:.78,fill:{color:'FFFFFF'},rectRadius:.08,line:{color:'FFFFFF'}});
  s.addImage({data:LOGO_WORD,x:.68,y:.5,w:2.14,h:2.14*LOGO_WORD_H/LOGO_WORD_W});
  s.addText('에스나인모터스',{x:.5,y:1.2,w:3,h:.28,fontSize:11,color:GOLD,charSpacing:2});
  s.addImage({data:LOGO_MARK,x:8.35,y:4.35,w:1.1,h:1.1,transparency:70});
  s.addText('차량 정비 리포트',{x:.5,y:1.6,w:9,h:.9,fontSize:36,color:'FFFFFF',bold:true});
  s.addText(`${rep.plate}  ·  ${rep.model||''}`,{x:.5,y:2.6,w:9,h:.5,fontSize:20,color:GOLD,bold:true});
  s.addText(`정비 내용 : ${rep.item}\n작업 일자 : ${rep.date}    주행거리 : ${(rep.km||0).toLocaleString()} km`,
    {x:.5,y:3.3,w:9,h:1,fontSize:14,color:'C9D6CF',lineSpacing:24});
  s.addText('S9 MOTORS · 고객 이력조회 시스템 등록본',{x:.5,y:5.05,w:9,h:.35,fontSize:10,color:'5F8272'});

  s=P.addSlide();
  s.addText('작업 체크리스트',{x:.5,y:.4,w:9,h:.5,fontSize:22,bold:true,color:GREEN});
  s.addText(rep.tasks.map(t=>({text:'✓  '+t.n,options:{bullet:false,breakLine:true}})),
    {x:.7,y:1.2,w:8.6,h:3.8,fontSize:16,color:'101828',lineSpacing:34});

  const pts=rep.tasks.filter(t=>t.before.length||t.after.length);
  if(!pts.length){
    const sl=P.addSlide();
    sl.addText('작업 사진',{x:.5,y:.4,w:9,h:.5,fontSize:22,bold:true,color:GREEN});
    sl.addText('등록된 사진 없음',{x:.5,y:2.5,w:9,h:.5,fontSize:14,color:SUB,align:'center'});
  }else pts.forEach(t=>{
    const sl=P.addSlide();
    sl.addImage({data:LOGO_MARK,x:9.25,y:.32,w:.5,h:.5});
    sl.addText(t.n,{x:.5,y:.35,w:8.5,h:.5,fontSize:20,bold:true,color:GREEN});
    sl.addText('작업 전',{x:.5,y:1.0,w:4.35,h:.35,fontSize:13,bold:true,color:'B54708'});
    sl.addText('작업 후',{x:5.15,y:1.0,w:4.35,h:.35,fontSize:13,bold:true,color:'087443'});
    const put=(arr,x0)=>{
      if(!arr.length){sl.addText('사진 없음',{x:x0,y:2.8,w:4.35,h:.4,fontSize:12,color:SUB,align:'center'});return;}
      if(arr.length===1){sl.addImage({data:arr[0],x:x0,y:1.45,w:4.35,h:3.55,sizing:{type:'contain',w:4.35,h:3.55}});}
      else arr.slice(0,2).forEach((d,i)=>sl.addImage({data:d,x:x0,y:1.45+i*1.85,w:4.35,h:1.7,sizing:{type:'contain',w:4.35,h:1.7}}));
    };
    put(t.before,.5); put(t.after,5.15);
  });

  (rep.findings||[]).forEach((f,i)=>{
    const sl=P.addSlide();
    sl.addImage({data:LOGO_MARK,x:9.25,y:.32,w:.5,h:.5});
    sl.addText('작업중 발견된 특이사항'+((rep.findings.length>1)?' '+(i+1):''),{x:.5,y:.4,w:8.5,h:.5,fontSize:22,bold:true,color:GREEN});
    sl.addText(f.t,{x:.5,y:1.15,w:9,h:1.35,fontSize:14,color:'101828',lineSpacing:24,fill:{color:'F6EFE0'},valign:'top',margin:10});
    const imgs=f.media.filter(m=>m.type==='image');
    imgs.slice(0,2).forEach((m,k)=>sl.addImage({data:m.data,x:.5+k*3.35,y:2.75,w:3.15,h:2.35,sizing:{type:'contain',w:3.15,h:2.35}}));
    const nv=f.media.filter(m=>m.type==='video').length;
    let foot='고객 회신 : '+(f.status==='승인'?'추가작업 진행 동의':'회신 대기');
    if(nv)foot+='     ·     영상 '+nv+'건은 고객 안내 파일로 전송됨';
    sl.addText(foot,{x:.5,y:5.12,w:9,h:.35,fontSize:11,bold:true,color:'A37E2C'});
  });

  s=P.addSlide();
  s.addImage({data:LOGO_MARK,x:9.15,y:.35,w:.55,h:.55});
  s.addText('종합 소견 및 정비 요약',{x:.5,y:.4,w:9,h:.5,fontSize:22,bold:true,color:GREEN});
  s.addText(rep.note||'기재된 소견 없음',{x:.5,y:1.2,w:9,h:2.4,fontSize:15,color:'101828',lineSpacing:26,
    fill:{color:'F2F4F7'},valign:'top',margin:12});
  s.addText(`정비 비용 : ${rep.cost?rep.cost+'만원':'미기재'}     담당 : S9 MOTORS 정비팀`,
    {x:.5,y:4.0,w:9,h:.5,fontSize:14,bold:true,color:'A37E2C'});
  s.addText('본 리포트는 서버에 보관되며, 차량번호별 PDF로 고객 조회 페이지에서 열람 가능합니다.',
    {x:.5,y:5.0,w:9,h:.4,fontSize:10,color:SUB});

  return P;
}
async function downloadPPT(rep){
  const P=await buildPPT(rep);
  await P.writeFile({fileName:`S9MOTORS_${rep.plate}_${rep.date}_정비리포트.pptx`});
}

/* ───────────── PDF 생성 (html2canvas + jsPDF) ───────────── */
async function buildPDF(rep){
  await ensureLib(()=>window.html2canvas,LIB.h2c,'PDF');
  await ensureLib(()=>window.jspdf&&window.jspdf.jsPDF,LIB.pdf,'PDF');
  rep=await hydrateReport(JSON.parse(JSON.stringify(rep)));
  const stage=document.getElementById('pdfStage');
  const PW=760, PH=Math.round(PW*297/210);
  const GREEN='#0A231A', GOLD='#D8B45E', SUB='#667085', FONT="font-family:'GmarketSans',sans-serif";
  const pages=[];
  const pg=(inner,bg='#fff')=>pages.push(
    `<div class="pdfPage" style="width:${PW}px;height:${PH}px;background:${bg};${FONT};position:relative;overflow:hidden;box-sizing:border-box">${inner}</div>`);

  pg(`
    <div style="padding:60px 56px;color:#fff">
      <div style="background:#fff;border-radius:12px;padding:16px 22px;display:inline-block">
        <div style="position:relative;width:229px;height:66px">
          <img src="${LOGO_WORD}" width="229" height="44" style="position:absolute;left:0;top:0;width:229px;height:44px">
          <div style="position:absolute;left:1px;top:50px;font-size:13px;font-weight:500;color:#A37E2C;letter-spacing:.22em;line-height:1.2">에스나인모터스</div>
        </div>
      </div>
      <div style="font-size:44px;font-weight:700;margin-top:170px;line-height:1.25">차량 정비 리포트</div>
      <div style="font-size:24px;color:${GOLD};font-weight:700;margin-top:26px">${esc(rep.plate)} &nbsp;·&nbsp; ${esc(rep.model||'')}</div>
      <div style="font-size:16px;color:#C9D6CF;margin-top:44px;line-height:2.1">
        정비 내용 : ${esc(rep.item)}<br>
        작업 일자 : ${rep.date} &nbsp;&nbsp;&nbsp; 주행거리 : ${(rep.km||0).toLocaleString()} km</div>
      <img src="${LOGO_MARK}" width="120" height="120" style="position:absolute;right:44px;bottom:100px;width:120px;height:120px;opacity:.28">
      <div style="position:absolute;left:56px;bottom:52px;font-size:12px;color:#5F8272">S9 MOTORS · 고객 이력조회 시스템 등록본</div>
    </div>`, GREEN);

  pg(`
    <div style="padding:52px 56px">
      <div style="font-size:27px;font-weight:700;color:${GREEN}">작업 체크리스트</div>
      <div style="margin-top:34px">
        ${rep.tasks.map(t=>`<div style="font-size:18px;color:#101828;margin:0 0 21px;line-height:1.5">✓ &nbsp;${esc(t.n)}</div>`).join('')}
      </div>
      <img src="${LOGO_MARK}" width="44" height="44" style="position:absolute;right:44px;top:44px;width:44px;height:44px">
    </div>`);

  /* html2canvas 1.4.1은 <img>의 object-fit을 무시하고 박스 크기에 맞춰 늘려버립니다.
     → 배경이미지(background-size:contain)로 그려야 원본 비율이 그대로 유지됩니다. */
  const phBox=(src,h)=>`<div style="height:${h}px;background-color:#F2F4F7;background-image:url('${src}');background-position:center center;background-repeat:no-repeat;background-size:contain;border-radius:12px;border:1px solid #E4E7EC"></div>`;
  const noPhTag=(h)=>`<div style="height:${h}px;display:flex;align-items:center;justify-content:center;font-size:15px;color:${SUB};background:#F8FAFC;border:1px dashed #D0D5DD;border-radius:12px">사진 없음</div>`;
  /* 작업 전 / 작업 후 각각 한 줄(가로 전체)씩 위·아래로 배치 */
  const phSec=(label,color,arr,h)=>{
    let body;
    if(!arr.length) body=noPhTag(h);
    else if(arr.length===1) body=phBox(arr[0],h);
    else body=`<div style="display:flex;gap:16px">`
      +arr.slice(0,2).map(d=>`<div style="flex:1;min-width:0">${phBox(d,h)}</div>`).join('')
      +`</div>`;
    return `<div style="font-size:16px;font-weight:700;color:${color};margin-bottom:11px">${label}</div>${body}`;
  };
  const pts=rep.tasks.filter(t=>t.before.length||t.after.length);
  if(!pts.length){
    pg(`<div style="padding:52px 56px">
      <div style="font-size:27px;font-weight:700;color:${GREEN}">작업 사진</div>
      <div style="margin-top:300px;text-align:center;font-size:16px;color:${SUB}">등록된 사진 없음</div>
      <img src="${LOGO_MARK}" width="44" height="44" style="position:absolute;right:44px;top:44px;width:44px;height:44px"></div>`);
  }else pts.forEach(t=>{
    pg(`<div style="padding:44px 56px">
      <div style="font-size:25px;font-weight:700;color:${GREEN};padding-right:64px;line-height:1.35">${esc(t.n)}</div>
      <img src="${LOGO_MARK}" width="44" height="44" style="position:absolute;right:44px;top:44px;width:44px;height:44px">
      <div style="margin-top:26px">${phSec('작업 전','#B54708',t.before,400)}</div>
      <div style="margin-top:22px">${phSec('작업 후','#087443',t.after,400)}</div>
    </div>`);
  });

  (rep.findings||[]).forEach((f,i)=>{
    const imgs=f.media.filter(m=>m.type==='image');
    const nv=f.media.filter(m=>m.type==='video').length;
    let foot='고객 회신 : '+(f.status==='승인'?'추가작업 진행 동의':'회신 대기');
    if(nv)foot+=' &nbsp;·&nbsp; 영상 '+nv+'건은 고객 안내 파일로 전송됨';
    pg(`<div style="padding:48px 56px">
      <div style="font-size:25px;font-weight:700;color:${GREEN}">작업중 발견된 특이사항${rep.findings.length>1?' '+(i+1):''}</div>
      <img src="${LOGO_MARK}" width="44" height="44" style="position:absolute;right:44px;top:44px;width:44px;height:44px">
      <div style="background:#F6EFE0;border-radius:12px;padding:22px 24px;font-size:16px;color:#101828;line-height:1.7;margin-top:28px">${esc(f.t)}</div>
      <div style="display:flex;gap:20px;margin-top:26px">
        ${imgs.slice(0,2).map(m=>`<div style="flex:1;min-width:0">${phBox(m.data,260)}</div>`).join('')}
      </div>
      <div style="position:absolute;left:56px;bottom:52px;font-size:14px;font-weight:700;color:#A37E2C">${foot}</div>
    </div>`);
  });

  pg(`<div style="padding:52px 56px">
      <div style="font-size:27px;font-weight:700;color:${GREEN}">종합 소견 및 정비 요약</div>
      <img src="${LOGO_MARK}" width="50" height="50" style="position:absolute;right:44px;top:44px;width:50px;height:50px">
      <div style="background:#F2F4F7;border-radius:12px;padding:24px 26px;font-size:17px;color:#101828;line-height:1.8;margin-top:32px;min-height:330px">${esc(rep.note||'기재된 소견 없음')}</div>
      <div style="font-size:17px;font-weight:700;color:#A37E2C;margin-top:44px">정비 비용 : ${rep.cost?rep.cost+'만원':'미기재'} &nbsp;&nbsp;&nbsp; 담당 : S9 MOTORS 정비팀</div>
      <div style="position:absolute;left:56px;bottom:52px;font-size:12px;color:${SUB}">본 리포트는 서버에 보관되며, 차량번호별 PDF로 고객 조회 페이지에서 열람 가능합니다.</div>
    </div>`);

  toast('PDF 생성 중...');
  const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
  for(let i=0;i<pages.length;i++){
    stage.innerHTML=`<div id="pdfDoc">${pages[i]}</div>`;
    const canvas=await html2canvas(stage.querySelector('.pdfPage'),{scale:2,useCORS:true});
    const img=canvas.toDataURL('image/jpeg',.92);
    if(i>0)pdf.addPage();
    pdf.addImage(img,'JPEG',0,0,210,297);
  }
  stage.innerHTML='';
  return pdf;
}
async function downloadPDF(idx){
  const rep=reports[idx];
  const pdf=await buildPDF(rep);
  pdf.save(`S9MOTORS_${rep.plate}_정비이력.pdf`);
}

/* ───────────── 2. 고객 조회 (로컬 + 서버) ───────────── */
async function custSearch(){
  const q=document.getElementById('custPlate').value.trim().replace(/\s/g,'');
  const box=document.getElementById('custResult');
  if(!q){box.innerHTML='<div class="empty">차량번호를 입력해 주세요.</div>';return;}
  const list=reports.filter(r=>r.plate.replace(/\s/g,'')===q);
  let html='';
  if(list.length){
    html+=`<span class="lb">이 브라우저 리포트 ${list.length}건</span>`+list.map(r=>{
      const idx=reports.indexOf(r);
      return `<div class="report">
        <div class="hd"><h4>${esc(r.item)}</h4><span class="d">${String(r.date).replaceAll('-','.')}</span></div>
        <div class="meta">${esc(r.model||'')} · ${(r.km||0).toLocaleString()} km 시점${r.cost?` · ${r.cost}만원`:''}<br>
        ${(r.findings&&r.findings.length)?('작업중 특이사항 '+r.findings.length+'건 · '):''}${r.note?esc(r.note):'종합 소견 없음'}</div>
        <div class="thumbs">${[...r.before,...r.after].slice(0,5).map(d=>`<img src="${d}">`).join('')}</div>
        <div class="files">
          <button class="fchip pdf" onclick="downloadPDF(${idx})">PDF 이력서</button>
          <button class="fchip ppt" onclick="downloadPPTByJob(${r.jobId})">PPT 리포트</button>
        </div>
      </div>`;}).join('');
  }
  box.innerHTML=html||'<div class="empty">서버에서 조회 중...</div>';

  if(supaKey){
    try{
      const supa=await getSupa();
      const {data,error}=await supa.from('s9c_reports').select('*')
        .eq('plate',q).order('work_date',{ascending:false});
      if(error)throw error;
      const localIds=new Set(reports.map(r=>r.jobId));
      const sv=(data||[]).filter(row=>!localIds.has(row.job_id));
      if(sv.length){
        html+=`<span class="lb">☁ 서버 보관 리포트 ${sv.length}건</span>`+sv.map(row=>`
         <div class="report">
           <div class="hd"><h4>${esc(row.item||'정비')}</h4><span class="d">${String(row.work_date||'').replaceAll('-','.')}</span></div>
           <div class="meta">${esc(row.model||'')} · ${(row.km||0).toLocaleString()} km 시점${row.cost?` · ${esc(row.cost)}만원`:''}<br>${esc(row.note||'종합 소견 없음')}</div>
           <div class="files">
             ${row.pdf_path?`<a class="fchip pdf" style="text-decoration:none" href="${supaPublicUrl(row.pdf_path)}" target="_blank" rel="noopener">PDF 이력서</a>`:''}
             ${row.ppt_path?`<a class="fchip ppt" style="text-decoration:none" href="${supaPublicUrl(row.ppt_path)}" download>PPT 리포트</a>`:''}
           </div>
         </div>`).join('');
      }
    }catch(e){console.error(e);html+='<div class="fine" style="text-align:center">서버 조회 실패: '+esc(e.message||'오류')+'</div>';}
  }else{
    html+='<div class="fine" style="text-align:center">서버 미연결 · 정비이력 탭에서 연결하면 과거 리포트까지 조회됩니다</div>';
  }
  box.innerHTML=html||`<div class="empty">'${esc(q)}' 차량의 정비 리포트가 없습니다.</div>`;
}

/* ───────────── 3. 점검 진행 (고객방문 → 점검 → 수첩) ───────────── */
function bookLogsFor(plate){
  return logs.filter(l=>l.plate ? String(l.plate).replace(/\s/g,'')===plate : plate==='12가3456');
}
function renderBook(){
  const v=document.getElementById('vBook'); if(!v)return;

  if(!visit){
    v.innerHTML=''
    +'<h2 class="sec">점검 진행</h2>'
    +'<p class="desc">고객차량 입고 시 <b style="color:var(--signal)">고객방문 페이지</b>를 먼저 작성합니다. 여기서 방문을 등록하면 차량 정보가 주행거리별 체크리스트로 넘어가고, 점검 저장 후 고객용 보고서 링크가 만들어집니다.</p>'
    +'<div class="card" style="border:1.5px solid var(--gold-line);background:linear-gradient(180deg,#FFFDF7,#fff)">'
    +'  <b style="font-size:13.5px;display:block;margin-bottom:2px">① 고객방문 등록</b>'
    +'  <p class="fine" style="margin:4px 0 12px">차량번호와 현재 주행거리는 필수 입력입니다.</p>'
    +'  <div class="grid2">'
    +'    <input type="text" id="vvPlate" placeholder="차량번호 (예: 12가3456)">'
    +'    <input type="text" id="vvModel" placeholder="차종 (예: 쏘렌토 2.2)">'
    +'  </div>'
    +'  <div class="grid2">'
    +'    <input type="text" id="vvCust" placeholder="고객명">'
    +'    <input type="text" id="vvPhone" placeholder="연락처 (선택)">'
    +'  </div>'
    +'  <div class="grid2">'
    +'    <input type="number" id="vvKm" placeholder="현재 주행거리 (km)">'
    +'    <input type="date" id="vvDate" value="'+todayStr+'">'
    +'  </div>'
    +'  <textarea id="vvMemo" placeholder="방문 목적·고객 요청사항 (예: 정기점검, 브레이크 소음 확인 요청)"></textarea>'
    +'  <button class="btn pri" style="margin-top:10px" onclick="registerVisit()">방문 등록 → 점검 시작</button>'
    +'</div>'
    +'<div class="empty">고객방문을 등록하면<br>차량 정보와 점검 진행 화면이 열립니다.</div>';
    return;
  }

  const plate=visit.plate, ls=bookLogsFor(plate);
  const maxKm=Math.max(...[visit.km||0,...ls.map(l=>l.km||0),0]);
  const tot=Math.round(ls.reduce((s,l)=>s+(+l.cost||0),0)*10)/10;
  const kp=new URLSearchParams();
  kp.set('plate',plate); if(visit.model)kp.set('model',visit.model); kp.set('km',String(maxKm));
  if(visit.date)kp.set('date',visit.date); if(visit.cust)kp.set('name',visit.cust); if(visit.phone)kp.set('phone',visit.phone);
  if(visit.id)kp.set('visit',visit.id);
  const kmUrl='https://s9c.co.kr/km_check?'+kp.toString();

  v.innerHTML=''
  +'<h2 class="sec">점검 진행</h2>'
  +'<p class="desc">고객방문 등록이 완료된 차량입니다. 주행거리별 점검을 진행하고 정비 기록을 남기세요.</p>'
  +'<div class="veh">'
  +'  <div class="plate">'+esc(visit.plate)+'</div>'
  +'  <h3>'+esc(visit.model||'차종 미입력')+(visit.cust?' · '+esc(visit.cust)+' 고객':'')+'</h3>'
  +'  <div class="row">'
  +'    <div><b>'+maxKm.toLocaleString()+' km</b><span>현재 주행거리</span></div>'
  +'    <div><b>'+ls.length+'회</b><span>정비 이력</span></div>'
  +'    <div><b>'+tot+'만원</b><span>누적 정비비</span></div>'
  +'  </div>'
  +'</div>'
  +'<div class="card">'
  +'  <div style="display:flex;align-items:center;gap:8px">'
  +'    <span class="stbadge st-d">방문 등록됨</span>'
  +'    <span style="font-size:11.5px;color:var(--sub);flex:1">'+String(visit.date||'').replaceAll('-','.')+(visit.phone?' · '+esc(visit.phone):'')+'</span>'
  +'    <button class="mx2" onclick="endVisit()">방문 종료</button>'
  +'  </div>'
  +(visit.memo?'<p style="font-size:13px;line-height:1.6;margin:9px 0 0;word-break:keep-all"><b style="color:var(--gold)">요청사항</b> · '+esc(visit.memo)+'</p>':'')
  +'</div>'
  +'<div class="card" id="kmCheckCard" style="border:1.5px solid var(--gold-line);background:linear-gradient(180deg,#FFFDF7,#fff)">'
  +'  <b style="font-size:13.5px;display:block">② 주행거리별 점검</b>'
  +'  <p class="fine" style="margin:6px 0 11px">'+esc(visit.plate)+' · '+maxKm.toLocaleString()+' km 기준. 차량번호·차종·주행거리·고객정보가 체크리스트로 함께 넘어가며, 점검을 저장하면 고객용 보고서 링크가 만들어집니다.</p>'
  +'  <button class="btn gold" onclick="window.open(\''+kmUrl+'\',\'_blank\',\'noopener\')">📋 &nbsp;주행거리별 체크리스트 열기</button>'
  +'</div>'
  +'<div class="card">'
  +'  <b style="font-size:13.5px;display:block;margin-bottom:10px">③ 정비 기록 추가 ('+esc(visit.plate)+')</b>'
  +'  <div class="grid2">'
  +'    <input type="date" id="fDate" value="'+todayStr+'">'
  +'    <input type="number" id="fKm" placeholder="주행거리 (km)" value="'+(visit.km||'')+'">'
  +'  </div>'
  +'  <div class="grid2">'
  +'    <input type="text" id="fItem" placeholder="정비 항목 (예: 엔진오일)">'
  +'    <input type="number" id="fCost" placeholder="비용 (만원)">'
  +'  </div>'
  +'  <button class="btn pri" onclick="addLog()">수첩에 기록하기</button>'
  +'</div>'
  +'<div id="logList"></div>';
  renderLogs();
}
function registerVisit(){
  const plate=document.getElementById('vvPlate').value.trim().replace(/\s/g,''),
      model=document.getElementById('vvModel').value.trim(),
      cust =document.getElementById('vvCust').value.trim(),
      phone=document.getElementById('vvPhone').value.trim(),
      km  =+document.getElementById('vvKm').value||0,
      date =document.getElementById('vvDate').value||todayStr,
      memo =document.getElementById('vvMemo').value.trim();
  if(!plate){toast('차량번호를 입력해 주세요');return;}
  if(!km){toast('현재 주행거리를 입력해 주세요');return;}
  visit={id:'V'+Date.now(),plate,model,cust,phone,km,date,memo};
  saveVisit();
  renderBook();
  toast('고객방문 등록 완료 · 주행거리별 체크리스트를 여세요');
}
function endVisit(){
  if(!confirm('이 고객의 방문(점검)을 종료할까요?\n기록된 정비 내역은 수첩에 그대로 보관됩니다.'))return;
  visit=null; saveVisit(); renderBook();
  toast('방문이 종료되었습니다 · 새 고객방문을 등록하세요');
}
function renderLogs(){
  const box=document.getElementById('logList');
  if(!box||!visit)return;
  const ls=bookLogsFor(visit.plate).slice().sort((a,b)=>String(b.d||'').localeCompare(String(a.d||'')));
  box.innerHTML = ls.map(l=>
    '<div class="log">'
      +'<div class="d">'+String(l.d||'').replaceAll('-','.')+'</div>'
      +'<div class="b"><h5>'+esc(l.item)+'</h5><span>'+(l.km||0).toLocaleString()+' km 시점</span></div>'
      +'<div class="c">'+l.cost+'만원</div></div>'
  ).join('')||'<div class="empty">이 차량의 정비 기록이 없습니다.</div>';
}
function addLog(){
  if(!visit){toast('먼저 고객방문을 등록해 주세요');return;}
  const d=document.getElementById('fDate').value, km=+document.getElementById('fKm').value,
      item=document.getElementById('fItem').value.trim(), cost=+document.getElementById('fCost').value;
  if(!d||!km||!item){toast('날짜, 주행거리, 정비 항목을 입력해 주세요');return;}
  const nl={id:newLogId(),d,km,item,cost:cost||0,plate:visit.plate};
  logs.push(nl);
  if(km>(visit.km||0)){visit.km=km;saveVisit();}
  markLogs([nl.id]);
  renderBook();
  toast('수첩에 기록되었습니다');
}

/* ───────────── 4. 차량 정비이력 (매매) ───────────── */
function initSale(){
  renderSupaCard();
  renderSale();
}
async function renderSale(){
  const el=document.getElementById('salePlate'); if(!el)return;
  const plate=el.value.trim().replace(/\s/g,'');
  const body=document.getElementById('saleBody');
  if(!plate){body.innerHTML='<div class="empty">차량번호를 입력해 주세요.</div>';return;}
  body.innerHTML='<div class="empty">이력을 불러오는 중...</div>';

  const reps=reports.filter(r=>r.plate.replace(/\s/g,'')===plate);
  const bookLogs=bookLogsFor(plate);
  const events=[
    ...reps.map(r=>({d:r.date,t:r.item,s:'정비 리포트 보관 (사진 '+(r.before.length+r.after.length)+'장)'})),
    ...bookLogs.map(l=>({d:l.d,t:l.item,s:(l.km||0).toLocaleString()+' km · '+l.cost+'만원'}))
  ];
  if(supaKey){
    try{
      const supa=await getSupa();
      const res=await supa.from('s9c_reports').select('item,work_date,km,cost,job_id')
        .eq('plate',plate).order('work_date',{ascending:false});
      const localIds=new Set(reports.map(r=>r.jobId));
      (res.data||[]).filter(row=>!localIds.has(row.job_id)).forEach(row=>events.push(
        {d:String(row.work_date||''),t:row.item||'정비',
         s:'☁ 서버 보관 · '+(row.km||0).toLocaleString()+' km'+(row.cost?' · '+row.cost+'만원':'')}));
    }catch(e){console.error(e);}
  }
  events.sort((a,b)=>String(b.d||'').localeCompare(String(a.d||'')));
  const cnt=events.length;
  const score=Math.min(98, 40 + cnt*9 + reps.length*6);
  const grade= score>=85?'A · 매우 우수':score>=70?'B · 우수':score>=55?'C · 보통':'D · 관리 필요';
  const circ=2*Math.PI*40;
  body.innerHTML=''
  +'<div class="card"><div class="score">'
  +'  <div class="ring"><svg width="92" height="92"><circle cx="46" cy="46" r="40" fill="none" stroke="#E4E7EC" stroke-width="9"/>'
  +'  <circle cx="46" cy="46" r="40" fill="none" stroke="#006039" stroke-width="9" stroke-linecap="round"'
  +'    stroke-dasharray="'+circ+'" stroke-dashoffset="'+(circ*(1-score/100))+'"/></svg>'
  +'  <div class="v">'+score+'<small>관리점수</small></div></div>'
  +'  <div><span class="grade">'+grade+'</span>'
  +'  <div style="font-size:13px;line-height:1.6;color:var(--sub);word-break:keep-all">'
  +'  <b style="color:var(--ink)">'+esc(plate)+'</b> · 정비 이력 <b style="color:var(--ink)">'+cnt+'건</b><br>'
  +'  이력이 검증된 차량은 매매 시 신뢰도와 감정가에 유리하게 작용합니다.</div></div>'
  +'</div></div>'
  +'<div class="card"><b style="font-size:13.5px;display:block;margin-bottom:14px">차량 이력 타임라인</b><div class="tl">'
  +(events.map(e=>'<div class="ev"><div class="d">'+String(e.d||'').replaceAll('-','.')+'</div><h5>'+esc(e.t)+'</h5><p>'+esc(e.s)+'</p></div>').join('')||'<div class="empty">이력이 없습니다.</div>')
  +'</div></div>'
  +'<button class="btn gold" onclick="toast(\'이력 인증서는 서버 데이터 기반으로 발급 예정입니다\')">정비이력 인증서 발급 (PDF)</button>'
  +'<p class="fine">매매 시 구매자에게 QR코드 하나로 전체 정비 커리큘럼(리포트·사진·타임라인)을 공유하는 방식으로 확장할 수 있습니다.</p>';
}
function renderSupaCard(){
  const el=document.getElementById('supaCard'); if(!el)return;
  el.innerHTML= supaKey
   ? `<div style="display:flex;align-items:center;gap:8px">
        <span class="stbadge st-d">☁ 서버 연결됨</span>
        <span style="font-size:11.5px;color:var(--sub);flex:1">Supabase · 변경 시 2초 안에 자동 저장</span>
        <button class="mx2" onclick="supaKey=BUILTIN_SUPA_KEY;safeSet('s9_supa_key','');_supa=null;renderSupaCard();toast('기본 키로 재설정되었습니다')">키 재설정</button>
      </div>`
   : `<b style="font-size:13.5px;display:block;margin-bottom:6px">서버 연결 (Supabase)</b>
      <p class="fine" style="margin:0 0 9px">Supabase → Settings → API Keys 의 <b>Publishable key</b>(sb_publishable_...) 또는 Legacy 탭의 <b>anon public</b> 키를 붙여넣으세요. <b style="color:#B42318">sb_secret_ / service_role 키는 절대 금지</b></p>
      <input type="text" id="supaKeyBox" placeholder="sb_publishable_... 키 붙여넣기" style="font-size:12px;margin-bottom:8px">
      <button class="btn pri sm" onclick="supaConnect()">연결하기</button>`;
}
function supaConnect(){
  const k=document.getElementById('supaKeyBox').value.trim();
  if(!k){toast('anon public 키를 입력해 주세요');return;}
  supaKey=k;safeSet('s9_supa_key',k);_supa=null;
  renderSupaCard();toast('서버가 연결되었습니다');
  pullNow();schedulePush();
}

/* ───────────── 화면 구성 ───────────── */
function setupNav(){
  const nav=document.querySelector('nav'); if(!nav)return;
  const mechBtn=nav.querySelector('button[data-v="vMech"]');
  if(mechBtn){const sp=mechBtn.querySelector('span'); if(sp)sp.textContent='작업진행';}
  if(mechBtn&&!nav.querySelector('button[data-v="vBook"]')){
    const b=document.createElement('button');
    b.dataset.v='vBook';
    b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg><span>점검진행</span>`;
    b.onclick=()=>go('vBook',b);
    nav.insertBefore(b,mechBtn);
    if(!nav.querySelector('button.on')){b.classList.add('on');const v=document.getElementById('vBook');if(v)v.classList.add('on');}
  }
  const lg=document.querySelector('.phone .brand .logo');
  if(lg&&lg.tagName!=='IMG'&&!lg.querySelector('img')){
    lg.textContent='';
    const im=new Image(); im.src=LOGO_MARK; im.alt='S9 MOTORS';
    im.style.cssText='width:32px;height:32px;object-fit:contain;display:block';
    lg.appendChild(im);
  }
}
function insertRecoverCard(){
  const list=document.getElementById('mechList');
  if(!list||document.getElementById('recoverCard'))return;
  const card=document.createElement('div');
  card.id='recoverCard';
  card.style.cssText='display:flex;gap:7px;margin:0 0 10px';
  card.innerHTML=
    '<button class="fchip" style="flex:1" onclick="recoverDoneFromServer()">☁ 서버에서 완료 리포트 복구</button>'
   +'<button class="fchip" style="flex:1" onclick="s9Restore()">↩ 브라우저 백업 복구</button>';
  const si=list.querySelector('.saveInfo');
  if(si&&si.after)si.after(card); else list.appendChild(card);
}
function insertListSaveBtn(){
  const si=document.querySelector('#mechList .saveInfo');
  if(!si||document.getElementById('tmpSaveBtnList'))return;
  const b=document.createElement('button');
  b.id='tmpSaveBtnList';
  b.textContent='💾 임시저장';
  b.className='tmpSave';
  b.style.cssText+=';margin-left:auto;padding:6px 11px;font-size:11.5px';
  b.onclick=tempSaveNow;
  si.appendChild(b);
}

/* 관리자 페이지(설문 결과 전체 보기)로 가는 버튼 — v4.8
   상단 헤더(.phone .brand)의 오른쪽 위에 띄운다. 자리를 차지하지 않으므로 제목 줄이 밀리지 않는다.
   글자·로고와 겹치면(헤더 모양이 다를 때) 가로 배치에서는 오른쪽 끝에 끼워 넣고, 아니면 세로 가운데에 띄운다.
   헤더를 찾지 못하면 작업 목록 맨 위에 둔다. */
const ADMIN_PAGE='https://s9c.co.kr/admin_s9c';
function adminLinkOverlaps(brand,a){
  try{
    const ar=a.getBoundingClientRect();
    if(!ar.width)return false;   // 헤더가 아직 안 보이는 상태면 판단하지 않는다
    const rects=[];
    const tw=document.createTreeWalker(brand,NodeFilter.SHOW_TEXT);
    let n;
    while((n=tw.nextNode())){
      if(!n.nodeValue.trim()||a.contains(n))continue;
      const r=document.createRange(); r.selectNodeContents(n);
      Array.prototype.push.apply(rects,Array.from(r.getClientRects()));
    }
    brand.querySelectorAll('img,svg,.logo').forEach(e=>rects.push(e.getBoundingClientRect()));
    return rects.some(r=>r.width&&!(r.right<=ar.left-4||r.left>=ar.right+4||r.bottom<=ar.top||r.top>=ar.bottom));
  }catch(e){return false;}
}
function insertAdminLink(){
  if(document.getElementById('adminLink'))return;
  const a=document.createElement('a');
  a.id='adminLink'; a.href=ADMIN_PAGE; a.target='_blank'; a.rel='noopener';
  a.textContent='관리자 페이지';
  a.title='설문 결과 전체 보기 (관리자 페이지)';
  a.style.cssText='flex:none;display:inline-block;padding:6px 11px;border-radius:99px;background:#8A6A1F;color:#fff;'
    +'font-size:11.5px;font-weight:700;line-height:1.3;letter-spacing:0;text-decoration:none;white-space:nowrap';
  const brand=document.querySelector('.phone .brand');
  if(brand){
    const cs=getComputedStyle(brand);
    if(cs.position==='static')brand.style.position='relative';
    a.style.position='absolute'; a.style.right='0'; a.style.top='0';
    brand.appendChild(a);
    if(adminLinkOverlaps(brand,a)){
      if(String(cs.display).indexOf('flex')>=0&&String(cs.flexDirection).indexOf('column')<0){
        a.style.position='static'; a.style.right=''; a.style.top='';
        a.style.marginLeft='auto'; a.style.alignSelf='center';
      }else{
        a.style.top='50%'; a.style.transform='translateY(-50%)';
      }
    }
    return;
  }
  const list=document.getElementById('mechList');
  if(list){
    a.style.display='block'; a.style.textAlign='center'; a.style.margin='0 0 10px'; a.style.padding='10px';
    list.insertBefore(a,list.firstChild);
  }
}

/* 상세 화면 입력 시 자동 저장 (2초 묶음) */
(function(){
  const md=document.getElementById('mechDetail');
  if(md)md.addEventListener('input',()=>{if(cur&&cur.status!=='done')markJob(cur);});
})();

/* 오류 가시화 */
window.addEventListener('error',e=>{if(e.message)toast('오류: '+e.message);});
window.addEventListener('unhandledrejection',e=>{
  const m=e.reason&&e.reason.message||e.reason||'알 수 없는 오류';
  if(String(m)!=='NO_KEY')toast('오류: '+m);
});

/* ───────────── 시작 ───────────── */
try{
  loadCache();
  rebuildReports();
  renderNewTasks();
  renderJobs();
  insertRecoverCard();
  insertListSaveBtn();
  renderSupaCard();
  setupNav();
  try{insertAdminLink();}catch(e){console.warn('관리자 페이지 버튼:',e);}
  renderBook();
  const fd=document.getElementById('fDate'); if(fd&&!fd.value)fd.value=todayStr;
  updateSaveInfo();

  /* 서버 연결: 이전 서버 저장본 이관 → 최신 내려받기 → 미전송분 올리기 */
  (async()=>{
    try{
      await migrateServerV3();
      await pullNow();
      if(dirtyJobs.size||dirtyLogs.size||pendingDeletes.size)schedulePush();
    }catch(e){console.warn(e);}
  })();
  setInterval(pullNow,30*1000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pullNow();});
  window.addEventListener('focus',()=>pullNow());

  const vb=document.getElementById('verBadge');
  if(vb){vb.textContent='· v4.8 준비완료';vb.style.color='#6CE9A6';}
}catch(e){
  const vb=document.getElementById('verBadge');
  if(vb){vb.textContent='· v4.0 오류: '+e.message;vb.style.color='#FF7A70';}
  console.error(e);
}
