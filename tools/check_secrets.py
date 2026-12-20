#!/usr/bin/env python3
"""공개 저장소에 올리면 안 되는 값이 있는지 살핍니다 (2026-12-20)

  python3 tools/check_secrets.py              저장소 전체(.git 제외)
  python3 tools/check_secrets.py <파일> ...    지정한 파일만
  python3 tools/check_secrets.py --deny <값 목록.json>
        저장소 밖에 따로 둔 실제 비밀값 목록({"이름":"값"})과도 대조합니다. 값은 화면에 찍지 않습니다.

 찾는 것
  · 비밀 키 모양: sb_secret_ · sk-ant- · sk-proj- · service_role 권한 JWT · PRIVATE KEY
  · 값이 들어 있는 비밀번호·관리자 키 상수: const XXX_PW = '값' 같은 줄
  · 값이 들어 있는 설정: data-cfg='{"이름":"값"}' , window.S9_CFG = {이름:"값"}   — 예시는 반드시 (값) 으로 적습니다
  · 내차관리 열람 키가 코드에 박힌 예전 모양: 's9care|' + pk + '|값'
 괜찮은 것: Supabase 공개용 키(sb_publishable_…) — 원래 브라우저에 공개되는 값입니다.
 하나라도 걸리면 종료 코드 1 로 끝납니다. push 하기 전에 한 번 돌립니다.
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXT_EXT = ('.js', '.html', '.css', '.md', '.py', '.json', '.txt', '.yml', '.yaml', '')
# 비밀번호·키로 보이는 이름: 대문자 상수(MECH_PW, ADMIN_KEY …)와 낙타 표기(adminPw, masterKey …)
SECRET_NAME = (r'(?:[A-Z0-9_]*(?:PW|PASS|PASSWD|PASSWORD|SECRET|MASTER|ADMIN_KEY|API_KEY|API_TOKEN|ACCESS_TOKEN)[A-Z0-9_]*'
               r'|[a-z][A-Za-z0-9]*(?:Pw|Pass|Password|Secret|MasterKey|AdminKey|ApiKey|ApiToken|AccessToken)'
               r'|pw|pass|password|secret)(?![\w$])')
RULES = [
    (re.compile(r'sb_secret_[A-Za-z0-9_\-]{6,}'), 'Supabase 비밀 키'),
    (re.compile(r'sk-ant-[A-Za-z0-9_\-]{8,}'), 'Anthropic 키'),
    (re.compile(r'sk-proj-[A-Za-z0-9_\-]{8,}'), 'OpenAI 키'),
    (re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----'), '개인 키'),
    (re.compile(r'(?:const|let|var)\s+' + SECRET_NAME + r'\s*=\s*([\'"`])[^\'"`\n]+\1'), '값이 들어 있는 비밀번호·키 상수'),
    (re.compile(r'[\'"]s9care\|[\'"]\s*\+\s*\w+\s*\+\s*[\'"]\|[^\'"\n]+[\'"]'), '코드에 박힌 내차관리 열람 키'),
]
CFG_ATTR = re.compile(r'data-cfg\s*=\s*([\'"])(.*?)\1')
CFG_LINE = re.compile(r'S9_CFG\s*(?:=\s*Object\.assign\([^,]*,|=)\s*(\{[^}]*\})')
PAIR = re.compile(r'[\'"]?([A-Za-z_][\w]*)[\'"]?\s*:\s*([\'"])(.*?)\2')
JWT = re.compile(r'eyJ[A-Za-z0-9_\-]{10,}\.([A-Za-z0-9_\-]{10,})\.[A-Za-z0-9_\-]{6,}')


def files(args):
    if args:
        return [os.path.abspath(a) for a in args]
    out = []
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in ('.git', 'node_modules')]
        for f in fs:
            if os.path.splitext(f)[1].lower() in TEXT_EXT:
                out.append(os.path.join(d, f))
    return sorted(out)


def main():
    args = sys.argv[1:]
    deny = {}
    if '--deny' in args:
        i = args.index('--deny')
        deny = json.load(open(args[i + 1], encoding='utf-8'))
        del args[i:i + 2]
    bad = []
    me = os.path.abspath(__file__)
    for path in files(args):
        try:
            text = open(path, 'rb').read().decode('utf-8', errors='replace')
        except OSError:
            continue
        rel = os.path.relpath(path, ROOT)
        for n, line in enumerate(text.split('\n'), 1):
            if len(line) > 20000 and 'base64,' in line:
                continue  # 글꼴·그림 데이터 줄
            if path != me:
                for rx, why in RULES:
                    if rx.search(line):
                        bad.append((rel, n, why))
                for m in list(CFG_ATTR.finditer(line)) + list(CFG_LINE.finditer(line)):
                    body = m.group(2) if m.re is CFG_ATTR else m.group(1)
                    for k in PAIR.finditer(body.replace('&quot;', '"')):
                        if k.group(3) not in ('(값)', ''):
                            bad.append((rel, n, '값이 들어 있는 설정(%s) — 예시는 (값) 으로 적습니다' % k.group(1)))
                for m in JWT.finditer(line):
                    try:
                        p = m.group(1); p += '=' * (-len(p) % 4)
                        role = json.loads(base64.urlsafe_b64decode(p)).get('role')
                    except Exception:
                        role = None
                    if role and role != 'anon':
                        bad.append((rel, n, '권한이 %s 인 JWT' % role))
            for name, val in deny.items():
                if not val:
                    continue
                if len(val) >= 6:
                    hit = val in line
                else:  # 짧은 값은 따옴표·구분자 바로 뒤에 올 때만 (전화번호 같은 우연한 일치 제외)
                    hit = re.search(r'[|"\'=:]\s*["\']?' + re.escape(val) + r'["\']', line) is not None
                if hit:
                    bad.append((rel, n, '실제 비밀값(%s)이 들어 있음' % name))
    if bad:
        print('비밀값처럼 보이는 것 %d건 — 올리면 안 됩니다:' % len(bad))
        for rel, n, why in bad:
            print('  %s:%d  %s' % (rel, n, why))
        sys.exit(1)
    print('비밀값 점검 통과: 파일 %d개' % len(files(args)))


if __name__ == '__main__':
    main()
