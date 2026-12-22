"""이미지 점검(261222) — SD 카드를 뜨기 전에, 그리고 구운 카드로 처음 켠 뒤에 한 번 돌린다. 보기만 하고 아무것도 바꾸지 않는다.

  sudo /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/system/image_check.py            # 약 10초
  sudo /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/system/image_check.py --models   # 모델 파일이 온전한지도(몇 분)

줄마다 OK / FAIL / 확인(사람이 볼 값). FAIL 이 하나라도 있으면 끝 코드 1. 고치는 법은 IMAGE.md '뜨기 전 청소'.
파이보·PiBrain 같은 파일이다(제품은 대문 화면의 이름으로 안다)
"""
import filecmp
import glob
import os
import re
import subprocess
import sys

HOME = '/home/pi'
OS = HOME + '/openpibo-os'
fails = 0


def sh(*cmd, timeout=30):
  try:
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    return r.returncode, (r.stdout or '').strip()
  except (OSError, subprocess.TimeoutExpired) as e:
    return -1, str(e)


def git(*a):
  return sh('git', '-c', 'safe.directory=*', '-C', OS, *a)[1]


def read(p):
  try:
    return open(p, encoding='utf-8', errors='replace').read()
  except OSError:
    return ''


def ck(name, ok, detail=''):
  """ok: True·False, None 이면 사람이 볼 값"""
  global fails
  fails += ok is False
  print(f"{'OK  ' if ok else 'FAIL' if ok is False else '확인'}  {name}{' — ' + detail if detail else ''}")


def short(xs, n=5):
  xs = sorted(xs)
  return ', '.join(xs[:n]) + (f' 외 {len(xs) - n}개' if len(xs) > n else '')


def release():
  print('== 배포본')
  m = re.search(r'data-product="([^"]+)"', read(OS + '/ide/templates/home.html'))
  product = m.group(1) if m else '?'
  tag, ver = git('describe', '--tags', '--exact-match'), read(HOME + '/.OS_VERSION').strip()
  ck('버전 = 받은 태그', bool(re.fullmatch(r'\d{6}v\d+(-gl)?', tag)) and ver == f'{product}_{tag}', f'.OS_VERSION {ver or "없음"} · 태그 {tag or "없음"}')
  langs = [read(f'{OS}/{a}/static/ko2en.js').split('\n')[0].strip() == "const blang = 'en';" for a in ('ide', 'tools', 'classifier')]
  ck('화면 언어', langs == [tag.endswith('-gl')] * 3, '영문판' if all(langs) else '국내판' if not any(langs) else '앱마다 다름')
  dirty = git('status', '--porcelain', '--untracked-files=no').split('\n')
  ck('리포 파일을 고친 것 없음', dirty == [''], short(dirty) if dirty != [''] else '')
  url = git('remote', 'get-url', 'origin')
  ck('리포 주소에 토큰 없음', bool(url) and '@' not in url, '주소 안에 @ 가 있다' if '@' in url else url)
  code, out = sh(sys.executable, '-c', 'import openpibo; print(openpibo.__file__)', timeout=60)
  ck('openpibo 를 리포에서 읽음', os.path.realpath(out.split('\n')[-1]) == os.path.realpath(OS + '/openpibo/__init__.py'), out.split('\n')[-1])
  no_x = [f for f in ('booting.py', 'hotspot.sh', 'conwifi.sh', 'init', 'system.sh', 'setup_country.sh') if not os.access(f'{OS}/system/{f}', os.X_OK)]
  ck('실행비트', not no_x, short(no_x))
  a, b = ({os.path.basename(p) for p in glob.glob(d + '/examples/*')} for d in (OS, HOME))
  diff = (a ^ b) | {n for n in a & b if not filecmp.cmp(f'{OS}/examples/{n}', f'{HOME}/examples/{n}', shallow=False)}
  ck('예제가 지금 판', bool(a) and not diff, '다른 것: ' + short(diff) if diff else f'{len(b)}개')


def traces():
  print('== 남은 흔적')
  for d in ('code', 'myimage', 'myaudio', 'mymodel'):
    p = f'{HOME}/{d}'
    left = os.listdir(p) if os.path.isdir(p) else None
    ck(f'{d} 폴더가 비어 있음', left == [], '폴더 없음' if left is None else short(left))
  pats = ('mymotion.json*', '.motion.json', 'custom_motion.json', '.pibo_style', '.pibo_volume', '.pibo_voice', '.tmp*', 'tmp.mp3', 'capture.jpg',
          'result.jpg', 'tts.wav', 'bench_*.json', 'venv_backup_*.txt', '_update', '.git', '.npm',
          '.openpibo-os.old', '.openpibo-os.new', '.pyenv.old')
  left = [os.path.basename(p) for x in pats for p in glob.glob(f'{HOME}/{x}')]
  style = [x for x in left if x.startswith('.pibo_')]            # 납품처에 맞춰 일부러 둘 수 있는 것
  ck('시험하다 남은 파일', not set(left) - set(style), short(set(left) - set(style)))
  hist = [p for d in (HOME, '/root') for p in glob.glob(d + '/.*_history') if os.path.getsize(p)]
  if hist:
    ck('명령 기록이 있음', None, short(hist) + ' — 뜨기 전이면 지울 것')
  if style:
    ck('기본 설정을 바꿔 둠', None, ' · '.join(f'{x} = {read(f"{HOME}/{x}").strip()}' for x in style))
  kids = [n for n in os.listdir(HOME + '/.kids') if n != 'voice'] if os.path.isdir(HOME + '/.kids') else []
  ck('카드 코딩·로봇 놀이 기록', not kids, short(kids))
  n = sum(len(f) for _, _, f in os.walk(HOME + '/.kids/voice'))
  ck('미리 만든 로봇 말', n > 50, f'{n}개' + ('' if n > 50 else ' — kids/make_voice.py 를 돌릴 것'))
  keys = [p for d in (HOME, '/root') for p in glob.glob(d + '/.ssh/*') if 'PRIVATE KEY' in read(p)[:200]]
  ck('개인 열쇠 없음', not keys, short(keys))
  other = [n for n in os.listdir(HOME) if not n.startswith('.') and n not in
           ('code', 'myimage', 'myaudio', 'mymodel', 'examples', 'openpibo-os', 'openpibo-files', 'usb', 'config.json', 'node_modules', 'package.json', 'package-lock.json')]
  if other:
    ck(HOME + ' 에 있는 그 밖의 것', None, short(other, 12))


def services():
  print('== 서비스')
  for s in ('ide.service', 'booting.service'):
    ck(f'{s} 켜짐', sh('systemctl', 'is-active', s)[1] == 'active')
  for s in ('tools.service', 'classify.service'):
    act, en = sh('systemctl', 'is-active', s)[1], sh('systemctl', 'is-enabled', s)[1]
    ck(f'{s} 는 꺼져 있고 자동으로 안 켜짐', act != 'active' and en in ('disabled', 'static'), f'{act} · {en}')
  run = sh('systemctl', 'list-units', '--no-legend', '--state=active', 'llama-server@*')[1]
  ck('대화 모델 꺼짐', not run, run.split('\n')[0])
  unit = read('/etc/systemd/system/llama-server@.service')
  ck('대화 모델 서비스 파일', '/home/pi/.model/llm/%i.gguf' in unit and not os.path.exists('/etc/systemd/system/llama-server.service'), '' if unit else 'llama-server@.service 없음')
  ck('H/W 검수 꺼짐', sh('pgrep', '-f', 'test/test.py')[0] != 0)


def models(full):
  print('== 모델')
  M = HOME + '/.model/'
  need = ['llm/general.gguf', 'llm/themaker-ko.gguf', 'llm/themaker-en.gguf', 'llm/themaker-emotion.gguf', 'object/ed-s-320.onnx', 'mask/mask.onnx',
          'face/detection/face-detection-retail-0005.xml', 'face/detection/face-detection-retail-0005.bin', 'face/landmark/face_landmarker.task',
          'face/reid/face-reidentification-retail-0095.xml', 'face/reid/face-reidentification-retail-0095.bin', 'hand/gesture_recognizer.task']
  need += [f'tts/assets/voice_styles/{g}{i}.json' for g in 'MF' for i in range(1, 6)]
  miss = [f for f in need if not (os.path.isfile(M + f) and os.path.getsize(M + f))]
  ck('모델 파일', not miss, '없는 것: ' + short(miss) if miss else f'{len(need)}개')
  want = dict(reversed(l.split('  ', 1)) for l in read(M + 'VERSION').split('\n') if re.match(r'[0-9a-f]{64}  ', l))
  have = {'./' + os.path.relpath(os.path.join(d, f), M) for d, _, fs in os.walk(M) for f in fs} - {'./VERSION'}
  ck('VERSION 목록 = 있는 파일', bool(want) and set(want) == have, '다른 것: ' + short(set(want) ^ have) if want else 'VERSION 에 목록이 없다')
  if full:
    p = subprocess.run(['sha256sum', '-c', '--quiet'], cwd=M, input=''.join(f'{h}  {f}\n' for f, h in want.items()), capture_output=True, text=True)
    ck('모델 내용(sha256)', bool(want) and p.returncode == 0, short(p.stdout.strip().split('\n')) if p.returncode else f'{len(want)}개')


def system():
  print('== 시스템')
  ser = re.search(r'^Serial\s*:\s*(\w+)', read('/proc/cpuinfo'), re.M)
  ser, host = ser.group(1)[-8:] if ser else '', sh('hostname')[1]
  ck('이름 = 시리얼 끝 8자리', bool(ser) and host == ser, host)
  ssids = [m for p in glob.glob('/etc/NetworkManager/system-connections/*.nmconnection') for m in re.findall(r'^ssid=(.*)$', read(p), re.M)]
  ck('저장된 WiFi 는 기본(pibo) 하나', ssids == ['pibo'], ', '.join(ssids) or '없음')
  reg = re.findall(r'ieee80211_regdom=(\S*)', read('/boot/firmware/cmdline.txt') or read('/boot/cmdline.txt'))
  ck('무선 국가 값이 하나', len(reg) == 1 and bool(re.fullmatch('[A-Z]{2}', reg[0])), ', '.join(reg) or '없음 — setup_country.sh 를 돌릴 것')
  ck('시간대 · 무선 국가', None, f"{sh('timedatectl', 'show', '-p', 'Timezone', '--value')[1]} · {', '.join(reg)}  (국내 Asia/Seoul · KR, 필리핀 Asia/Manila · KR, 말레이시아 Asia/Kuala_Lumpur · MY)")
  bad = [p for p in ('/boot/firmware/custom.toml', '/boot/firmware/firstrun.sh') if os.path.exists(p)]
  ck('Imager 커스터마이즈 흔적 없음', not bad, short(bad))
  s = os.statvfs('/')
  ck('저장 공간', None, f'전체 {s.f_blocks * s.f_frsize / 1e9:.0f}GB · 남음 {s.f_bavail * s.f_frsize / 1e9:.1f}GB')


if __name__ == '__main__':
  if os.geteuid():
    sys.exit('sudo 로 돌려 주세요')
  for f in (release, traces, services, lambda: models('--models' in sys.argv), system):
    try:
      f()
    except Exception as e:                # 한 묶음이 멈춰도 나머지는 본다
      ck('점검이 멈춤', False, repr(e))
  print(f'== FAIL {fails}')
  sys.exit(1 if fails else 0)
