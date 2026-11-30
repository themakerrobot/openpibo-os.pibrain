"""
로봇 보기(261130) — 학생 프로그램이 로봇에 보낸 마지막 모습을 남긴다.

IDE [로봇 보기] 창이 이것을 읽어 지금 로봇 화면(파이보 OLED · piBrain LCD)·불빛·모터 각도를 보여 준다.
메모리 폴더(/dev/shm — SD 카드에 쓰지 않는다)에 파일 몇 개만 둔다. 남기기에 실패해도 로봇 동작에는 아무 영향이 없다
(예외를 밖으로 내지 않는다). 파이보·piBrain 같은 파일.

- 화면: ``screen.png`` — ``Oled.show()``·``clear()`` 가 실제로 보낸 그림
- 불빛: ``led.json`` — ``{"led": [[r,g,b], …], "t": 시각}`` 파이보는 [오른쪽 눈, 왼쪽 눈], piBrain 은 하나
- 모터: ``motor.json`` — ``{"motor": [10개], "t": 시각}`` 파이보만. **보낸 각도**(서보가 실제로 간 각도가 아니다)
"""

import json
import os
import time

DIR = '/dev/shm/openpibo_view'
KEEP = 999   # 모터 '그대로' 값(set_motors 의 999)


def _dir():
  try:
    os.makedirs(DIR, exist_ok=True)
    try:
      os.chmod(DIR, 0o777)
    except OSError:
      pass
    return DIR
  except OSError:
    return None


def _write_json(name, data):
  d = _dir()
  if not d:
    return
  path = os.path.join(d, name)
  tmp = f'{path}.{os.getpid()}.tmp'
  try:
    with open(tmp, 'w') as f:
      json.dump(data, f)
    os.replace(tmp, path)
  except (OSError, TypeError, ValueError):
    try:
      os.remove(tmp)
    except OSError:
      pass


def _read_json(name):
  try:
    with open(os.path.join(DIR, name)) as f:
      return json.load(f)
  except (OSError, ValueError):
    return None


def screen(image):
  """화면에 보낸 그림(PIL Image)을 남긴다."""
  d = _dir()
  if not d or image is None:
    return
  path = os.path.join(d, 'screen.png')
  tmp = f'{path}.{os.getpid()}.tmp'
  try:
    img = image.convert('L') if image.mode == '1' else image.convert('RGB')
    img.save(tmp, format='PNG', compress_level=1)
    os.replace(tmp, path)
  except Exception:
    try:
      os.remove(tmp)
    except OSError:
      pass


def led(colors):
  """불빛 색을 남긴다. colors = [[r,g,b], …]"""
  try:
    colors = [[max(0, min(255, int(v))) for v in c[:3]] for c in colors]
  except (TypeError, ValueError):
    return
  _write_json('led.json', {'led': colors, 't': time.time()})


def mcu(raw):
  """파이보 MCU 명령(``#20:255,0,0!`` 등) 가운데 눈 색 명령만 남긴다."""
  try:
    raw = str(raw).strip()
    if not (raw.startswith('#') and raw.endswith('!') and ':' in raw):
      return
    code, data = raw[1:-1].split(':', 1)
    vals = [int(v) for v in data.split(',') if v.strip() != '']
  except (TypeError, ValueError):
    return
  if code in ('20', '21') and len(vals) >= 3:          # 두 눈 같은 색(21 은 바뀌는 시간이 뒤에 붙음)
    led([vals[0:3], vals[0:3]])
  elif code in ('23', '24', '28') and len(vals) >= 6:  # 두 눈 따로
    led([vals[0:3], vals[3:6]])


def motors(positions):
  """모터에 보낸 각도를 남긴다. positions = 10개(999 는 그대로), 또는 {번호: 각도}"""
  old = _read_json('motor.json') or {}
  cur = old.get('motor') if isinstance(old.get('motor'), list) and len(old.get('motor')) == 10 else [None] * 10
  try:
    items = positions.items() if isinstance(positions, dict) else enumerate(positions)
    for n, v in items:
      n, v = int(n), int(round(float(v)))
      if 0 <= n <= 9 and v != KEEP:
        cur[n] = v
  except (TypeError, ValueError):
    return
  _write_json('motor.json', {'motor': cur, 't': time.time()})


def state():
  """IDE 가 읽는다: 남긴 것을 한 번에."""
  out = {'screen': None, 'led': None, 'motor': None}
  try:
    out['screen'] = os.path.getmtime(os.path.join(DIR, 'screen.png'))
  except OSError:
    pass
  v = _read_json('led.json')
  if isinstance(v, dict):
    out['led'] = v.get('led')
  v = _read_json('motor.json')
  if isinstance(v, dict):
    out['motor'] = v.get('motor')
  return out


def screen_path():
  return os.path.join(DIR, 'screen.png')
