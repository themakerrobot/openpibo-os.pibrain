"""체험 앱(카드 코딩 cards/ · 로봇 놀이 play/ — 261123 에 나눔)이 로봇을 움직이는 곳. 두 앱이 같이 쓴다.
제품마다 하나: PiboRobot · PiBrainRobot · FakeRobot(기기 없이 시험)

모든 동작은 끝날 때까지 기다린다(카드 하나가 끝나야 다음 카드). 하드웨어는 lock 하나로 한 번에 하나만 쓴다.
무거운 것(목소리 모델 약 330MB)은 처음 말할 때 올린다.

말: content 의 문장을 기기 안 TTS(SpeechOnDevice)로 만들어 /home/pi/.kids/voice/ 에 wav 로 남긴다. 다음부턴 바로 튼다.
처음 한 번이 6~15초라 이미지를 만들 때 make_voice.py 로 미리 만들어 둘 것.
"""
import os
import sys
import time
import subprocess
import hashlib
import threading

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SOUND_DIR = os.path.join(BASE_DIR, 'sounds')
#: booting·도구·IDE 가 쓰는 IP 화면(파이보 OLED·PiBrain LCD). 제품마다 그 리포의 파일이 맞는 화면에 그린다
NETWORK_DISP = os.path.join(os.path.dirname(BASE_DIR), 'system', 'network_disp.py')


def voice_path(cache_dir, text, voice):
  h = hashlib.sha1(f'{voice}|{text}'.encode('utf-8')).hexdigest()[:16]
  return os.path.join(cache_dir, f'{voice}_{h}.wav')


class BaseRobot:
  device = 'pibo'
  has_screen = False          # 키우기 얼굴·점수를 그릴 화면(PiBrain LCD)

  def __init__(self, cache_dir, voice=None):
    self.cache_dir = cache_dir
    self._voice = voice           # None = 로봇 기본 목소리(대문 [설정]). 카드 코딩 [설정]에서 고르면 그 목소리
    self.lock = threading.RLock()
    self.stop_flag = threading.Event()
    self._tts = None
    self._tts_lock = threading.Lock()
    self.tts_state = 'off'        # off / loading / ready / error

  @property
  def voice(self):
    """목소리 — 고른 것이 없으면 로봇 기본 목소리(대문 [설정], 261215)"""
    return self._voice or robot_voice()

  @voice.setter
  def voice(self, v):
    self._voice = v

  @property
  def volume(self):
    """소리 크기 — 늘 로봇 기본 소리 크기(대문 [설정], 261215). 앱 안 조절은 없다"""
    return robot_volume()

  # ── 말 ──
  def _speech(self):
    with self._tts_lock:
      if self._tts is None:
        self.tts_state = 'loading'
        from openpibo.speech import SpeechOnDevice
        self._tts = SpeechOnDevice()
        self.tts_state = 'ready'
      return self._tts

  def voice_file(self, text, voice=None):
    """text 를 말하는 wav 경로. 없으면 만든다(처음 한 번 느리다)"""
    voice = voice or self.voice
    path = voice_path(self.cache_dir, text, voice)
    if not os.path.isfile(path):
      os.makedirs(self.cache_dir, exist_ok=True)
      tmp = path + '.tmp.wav'
      self._speech().tts(text=text, filename=tmp, voice=voice, lang='na')
      os.replace(tmp, path)
    return path

  def has_voice(self, text, voice=None):
    return os.path.isfile(voice_path(self.cache_dir, text, voice or self.voice))

  def say(self, text):
    self.play(self.voice_file(text))

  def sound(self, name):
    self.play(os.path.join(SOUND_DIR, name + '.wav'))

  # ── 제품마다 ──
  def play(self, path):
    raise NotImplementedError

  def motion(self, name):
    raise NotImplementedError

  def colour(self, rgb):
    raise NotImplementedError

  def mymotion(self, name):
    """도구 [동작] 에서 저장한 내 동작(파이보만)"""

  def screen(self, kind, text=''):
    """[화면] 카드 — 그림(smile·heart·star·surprise·sad·sleep)·글자(text)·지우기(clear)"""

  def photo(self):
    """[사진 찍기] — 찍어서 그 그림(BGR numpy)을 돌려준다. 사진은 태블릿에만 보인다 — 로봇 화면(OLED·LCD)엔 안 띄운다, 파일로도 안 남긴다(261116, 사용자)"""
    return None

  def sensed(self, what):
    """지금 그 센서가 느꼈는지(touch · pir · b1~b4)"""
    return False

  def reset_camera(self):
    """사진이 실패하면 카메라를 놓는다 — 다음 [사진 찍기] 때 처음부터 다시 연다"""
    cam, self._cam = getattr(self, '_cam', None), None
    if cam is not None:
      try:
        cam.release()
      except Exception:  # noqa: BLE001
        pass

  def sense_begin(self, what):
    """기다리기 시작 — 앞서 쌓인 눌림을 비운다"""

  def sense(self, what, timeout):
    """what 이 일어날 때까지 기다린다(최대 timeout 초, 정지에 바로 반응). 일어났으면 True"""
    self.sense_begin(what)
    end = time.monotonic() + timeout
    while time.monotonic() < end:
      if self.stop_flag.is_set():
        return False
      if self.sensed(what):
        return True
      self.stop_flag.wait(0.05)
    return False

  def face(self, kind, look=None, stats=None, pose=None, bubble=None, move=True):
    """키우기 얼굴(sleep·hungry·sleepy·sad·happy·normal). look = 꾸미기 {color, hat, glasses}.
    화면이 있는 제품은 stats(점수 [(이름, 값, 열쇠)]) · pose(반응 포즈, 없으면 kind) · bubble(말풍선 글)도 그린다.
    화면이 없는 제품(파이보)은 kind 로 눈 색·동작만"""

  def poll_inputs(self):
    """눌린 입력 목록. 파이보 'touch', PiBrain 'b1'~'b4'"""
    return []

  def lcd(self, img):
    """그림(PIL RGB, 240x320) 한 장을 PiBrain LCD 에 — 로봇 놀이 [픽셀 그림]. 화면이 없는 제품은 아무것도 안 한다"""

  def show_network(self):
    """화면을 IP 정보로 되돌린다 — 앱을 켤 때·키우기를 나갈 때·앱을 끌 때.
    말하는 중이면(react_worker 가 lock 을 쥠) 끝날 때까지 최대 10초 기다린다. 얼굴을 그리다 덮어쓰지 않게"""
    got = self.lock.acquire(timeout=10)
    try:
      subprocess.run([sys.executable, NETWORK_DISP], timeout=20,
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception as exc:  # noqa: BLE001 — 화면을 못 그려도 앱은 계속
      print(f'[robot] IP 화면 오류: {exc}', flush=True)
    finally:
      if got:
        self.lock.release()

  def stop(self):
    self.stop_flag.set()

  def rest(self):
    """카드 줄이 끝났을 때·정지했을 때 처음 상태로"""

  def wait(self, sec):
    """정지 버튼에 바로 반응하는 기다리기"""
    self.stop_flag.wait(sec)


class FakeRobot(BaseRobot):
  """기기 없이 시험할 때. 하는 일을 log 에 남기고 걸리는 시간만 흉내 낸다"""

  def __init__(self, cache_dir, device='pibo', speed=1.0, **kw):
    super().__init__(cache_dir, **kw)
    self.device = device
    self.has_screen = device == 'pibrain'
    self.speed = speed
    self.log = []
    self.inputs = []

  def _do(self, what, sec):
    self.log.append(what)
    self.wait(sec)

  def wait(self, sec):
    self.stop_flag.wait(sec * self.speed)      # 기다리기 카드도 배수대로(시험을 빨리)

  def voice_file(self, text, voice=None):
    return f'(voice {voice or self.voice}) {text}'

  def has_voice(self, text, voice=None):
    return True

  def say(self, text):
    self._do(('say', text), 0.8)

  def sound(self, name):
    self._do(('sound', name), 0.4)

  def play(self, path):
    self._do(('play', path), 0.4)

  def motion(self, name):
    self._do(('motion', name), 1.2)

  def colour(self, rgb):
    self._do(('colour', tuple(rgb)), 0.05)

  def mymotion(self, name):
    self._do(('mymotion', name), 1.0)

  def screen(self, kind, text=''):
    self.log.append(('screen_card', kind, text))
    import screen
    screen.draw(kind, 240 if self.has_screen else 128, 320 if self.has_screen else 64, self.has_screen, text)

  def photo(self):
    import numpy as np
    img = np.zeros((480, 640, 3), np.uint8)
    img[:, :, 1] = 120
    self.log.append(('photo',))
    self.wait(0.3)
    return img

  def sense_begin(self, what):
    self.log.append(('sense', what))

  def sensed(self, what):
    if what in self.inputs:
      self.inputs.remove(what)
      return True
    return False

  def face(self, kind, look=None, stats=None, pose=None, bubble=None, move=True):
    self.log.append(('face', kind))
    if self.has_screen:
      self.log.append(('screen', pose or kind, bubble, [v for _, v, _ in (stats or [])]))

  def poll_inputs(self):
    out, self.inputs = [x for x in self.inputs if x in ('touch', 'b1', 'b2', 'b3', 'b4')], []
    return out

  def lcd(self, img):
    self.last_lcd = img          # 시험이 /api/fake/lcd.png 로 볼 수 있게(로그엔 안 남긴다 — 자주 그린다)

  def show_network(self):
    self.log.append(('network',))

  def rest(self):
    self.log.append(('rest',))


class PiboRobot(BaseRobot):
  device = 'pibo'
  #: 키우기 얼굴 → 눈 색(파이보 화면은 128x64 흑백이라 얼굴 그림은 첫 판에서 안 쓴다)
  FACE_EYE = {'sleep': (0, 0, 40), 'hungry': (255, 120, 0), 'sleepy': (60, 60, 160),
              'sad': (40, 80, 255), 'happy': (255, 200, 0), 'normal': (255, 255, 255)}
  FACE_MOTION = {'sleep': 'sleep', 'hungry': 'think1', 'sad': 'sad1', 'happy': 'happy2'}   # happy1 은 발(M0·M6)을 써서 happy2 로(261216)

  def __init__(self, cache_dir, **kw):
    super().__init__(cache_dir, **kw)
    from openpibo.motion import Motion
    from openpibo.device import Device
    from openpibo.audio import Audio
    self.m, self.d, self.a = Motion(), Device(), Audio()
    self._oled = None        # 처음 [화면]·[사진] 카드에서 연다(Oled() 가 화면을 지운다)
    self._cam = None
    self._pir_on = False

  def play(self, path):
    if self.stop_flag.is_set():
      return
    self.a.play(path, volume=self.volume, background=False)

  def motion(self, name):
    if self.stop_flag.is_set():
      return
    self.m.set_motion(name)

  def colour(self, rgb):
    self.d.eye_on(*[int(v) for v in rgb])

  def mymotion(self, name):
    if self.stop_flag.is_set():
      return
    self.m.set_mymotion(name)

  def _oled_open(self):
    if self._oled is None:
      from openpibo.oled import Oled
      self._oled = Oled()
    return self._oled

  def screen(self, kind, text=''):
    import screen
    o = self._oled_open()
    o.image = screen.draw(kind, o.width, o.height, False, text)
    o.show()

  def photo(self):
    if self._cam is None:
      from openpibo.vision_camera import Camera
      self._cam = Camera()
      self._cam.read()                       # 켠 직후 첫 장은 어둡게 나올 수 있다
    self.sound('shutter')
    return self._cam.read()

  def sense_begin(self, what):
    if what == 'pir' and not self._pir_on:
      self.d.send_cmd(30, 'on')              # PIR 켜기(MCU). 켠 뒤 안정되기까지 걸리는 시간은 확인 필요
      self._pir_on = True

  def sensed(self, what):
    try:
      if what == 'touch':
        return self.d.get_touch() == 'touch'
      if what == 'pir':
        return self.d.get_pir() == 'person'
    except Exception:  # noqa: BLE001
      pass
    return False

  def face(self, kind, look=None, stats=None, pose=None, bubble=None, move=True):
    self.colour(self.FACE_EYE.get(kind, (255, 255, 255)))
    name = self.FACE_MOTION.get(kind)
    if name and move:
      try:
        self.m.set_motion(name)
      except Exception as exc:  # noqa: BLE001 — 동작 이름이 없어도 키우기는 계속
        print(f'[robot] 동작 {name} 오류: {exc}', flush=True)

  def poll_inputs(self):
    try:
      return ['touch'] if self.d.get_touch() == 'touch' else []
    except Exception:  # noqa: BLE001
      return []

  def stop(self):
    super().stop()
    try:
      self.a.stop()
    except Exception:  # noqa: BLE001
      pass
    try:
      self.m.stop()
    except Exception:  # noqa: BLE001
      pass

  def rest(self):
    try:
      self.m.set_motion('stop')
    except Exception:  # noqa: BLE001
      pass


class PiBrainRobot(BaseRobot):
  device = 'pibrain'
  has_screen = True
  W, H = 240, 320          # OledByPiBrain 기본값 — 실제 LCD 해상도·방향은 확인 필요

  def __init__(self, cache_dir, **kw):
    super().__init__(cache_dir, **kw)
    from openpibo.device import DeviceByPiBrain
    from openpibo.audio import Audio
    self.d, self.a = DeviceByPiBrain(), Audio()
    self._lcd = None         # 처음 얼굴을 그릴 때 연다 — OledByPiBrain() 이 LCD 를 다시 초기화하고 검게 칠해서,
    self._pressed = set()    # 켜자마자 열면 booting 이 띄운 화면(IP 등)이 꺼진 것처럼 지워졌다
    # 버튼은 따로 도는 스레드가 10ms 마다 읽어 눌림을 센다(261113). 전엔 키우기 반복(0.2초)에서 그 순간 상태만 읽었고,
    # 같은 반복에서 LCD 를 다시 그리는 동안엔 더 벌어져 짧은 눌림을 놓쳤다. 없으면 예전 방식으로 읽는다
    try:
      from openpibo.modules.buttons import ButtonWatcher
      self._buttons = ButtonWatcher(self.d)
    except Exception:  # noqa: BLE001
      self._buttons = None

  def play(self, path):
    if self.stop_flag.is_set():
      return
    self.a.play(path, volume=self.volume, background=False)

  def motion(self, name):
    pass                    # 모터가 없다 — 동작 카드는 화면에서 숨긴다

  def colour(self, rgb):
    self.d.led_on(*[int(v) for v in rgb])

  def _lcd_open(self):
    if self._lcd is None:
      from openpibo.oled import OledByPiBrain
      self._lcd = OledByPiBrain(self.W, self.H)
    return self._lcd

  def face(self, kind, look=None, stats=None, pose=None, bubble=None, move=True):
    from face import draw_face
    lcd = self._lcd_open()
    lcd.image = draw_face(pose or kind, self.W, self.H, look, stats, bubble)
    lcd.show()

  def screen(self, kind, text=''):
    import screen
    lcd = self._lcd_open()
    lcd.image = screen.draw(kind, self.W, self.H, True, text)
    lcd.show()

  def lcd(self, img):
    lcd = self._lcd_open()
    lcd.image = img.resize((self.W, self.H)) if img.size != (self.W, self.H) else img
    lcd.show()

  def photo(self):
    if getattr(self, '_cam', None) is None:
      from openpibo.vision_camera import Camera
      self._cam = Camera()
      self._cam.read()
    self.sound('shutter')
    return self._cam.read()                  # 세로 480x640(카메라를 돌려 달았다 — vision_camera)

  def sense_begin(self, what):
    if self._buttons is not None:
      self._buttons.pop_presses()            # 앞서 눌린 것은 치지 않는다

  def sensed(self, what):
    if not what.startswith('b'):
      return False
    n = int(what[1:])
    if self._buttons is not None:
      return n in self._buttons.pop_presses()
    try:
      return self.d.get_button(n) == 'on'
    except Exception:  # noqa: BLE001
      return False

  def poll_inputs(self):
    if self._buttons is not None:
      return [f'b{n}' for n in self._buttons.pop_presses()]
    out = []
    for n in range(1, 5):
      try:
        on = self.d.get_button(n) == 'on'
      except Exception:  # noqa: BLE001
        on = False
      if on and n not in self._pressed:      # 누르는 순간 한 번만
        out.append(f'b{n}')
      (self._pressed.add if on else self._pressed.discard)(n)
    return out

  def stop(self):
    super().stop()
    try:
      self.a.stop()
    except Exception:  # noqa: BLE001
      pass

  def rest(self):
    pass


VOLUME_FILE = '/home/pi/.pibo_volume'   # 대문 [설정] 기본 소리 크기(261202) — 없으면 80


VOICE_FILE = '/home/pi/.pibo_voice'     # 대문 [설정] 기본 목소리(261215) — 없으면 f1
VOICES = tuple(f'{g}{i}' for g in 'mf' for i in range(1, 6))


def robot_voice():
  """로봇 기본 목소리(대문 [설정]). 로봇 놀이는 늘 이 목소리, 카드 코딩은 [설정]에서 고른 적이 없으면 이 목소리"""
  try:
    with open(VOICE_FILE) as f:
      v = f.read().strip()
    return v if v in VOICES else 'f1'
  except OSError:
    return 'f1'


def robot_volume():
  """로봇 기본 소리 크기(대문 [설정]). 카드 코딩·로봇 놀이는 늘 이 값(261215 — 앱 안 조절을 뺐다)"""
  try:
    with open(VOLUME_FILE) as f:
      return max(0, min(100, int(f.read().strip())))
  except (OSError, ValueError):
    return 80




def make_robot(device, cache_dir, fake=False, **kw):
  if fake:
    return FakeRobot(cache_dir, device=device, **kw)
  return (PiBrainRobot if device == 'pibrain' else PiboRobot)(cache_dir, **kw)
