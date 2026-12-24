"""
mp3, wav 오디오 파일을 재생, 정지하고 마이크로 소리를 녹음합니다.

Class:
:obj:`~openpibo.audio.Audio`
"""

import os
import re
import subprocess
import tempfile
import wave

# 녹음(261130) — 마이크(I2S MEMS)는 한 채널에만 소리를 내고 큰 DC 가 섞여 있으며, 켜질 때 앞부분이 튄다(파이보·PiBrain 실측).
# 그대로 두 채널을 합치면 소리가 절반이 되고 DC 때문에 키울 여유가 없어 아주 작게 들렸다. 그래서 소리가 있는 채널만 쓰고,
# 앞 0.3초를 버리고(그만큼 더 받는다), DC·웅웅거림(100Hz 아래)·쉿 소리(6kHz 위)를 걷어 낸 뒤 크기를 맞춘다(-1dB).
# 잡음 빼기(noisered)는 쇳소리가, 압축(compand)은 바탕 잡음 키우기·앞뒤 늘어짐이, 고정 증폭은 '툭' 소리가 나서 넣지 않았다(실측 비교)
REC_RATE = 44100
REC_LEAD = 0.3

def _channel_rms(path, ch):
  r = subprocess.run(['sox', path, '-n', 'remix', str(ch), 'stat'], capture_output=True, text=True)
  m = re.search(r'RMS\s+amplitude:\s+([0-9.eE+-]+)', r.stderr)
  return float(m.group(1)) if m else 0.0

def _is_silent(path):
  """wav 의 소리가 처음부터 끝까지 정확히 0 인가. 마이크가 있으면 조용해도 잡음·DC 가 있어 0 만 나오지 않는다"""
  with wave.open(path, 'rb') as w:
    while True:
      data = w.readframes(65536)
      if not data:
        return True
      if any(data):
        return False

# 음량을 바꿀 카드 — 번호는 바뀔 수 있어 이름으로 고른다(261130). 마이크가 있는 PiBrain 은 googlevoicehat overlay(sndrpigooglevoi),
# 옛 overlay 보드는 max98357a(MAX98357A). 이 기기에 실제로 있는 이름을 쓴다
MIXER_CARDS = ('sndrpigooglevoi', 'MAX98357A')
CARDS_FILE = '/proc/asound/cards'

def _mixer_card():
  try:
    with open(CARDS_FILE) as f:
      text = f.read()
  except OSError:
    text = ''
  for name in MIXER_CARDS:
    if re.search(r'\[' + re.escape(name) + r'\s*\]', text):
      return name
  return MIXER_CARDS[-1]

class Audio:
  """
Functions:
:meth:`~openpibo.audio.Audio.play`
:meth:`~openpibo.audio.Audio.stop`
:meth:`~openpibo.audio.Audio.record`

  mp3, wav 오디오 파일을 재생 및 정지합니다.
  """

  def play(self, filename, volume=80, background=True, volume2=1.0):
    """
    mp3 또는 wav 파일을 재생

    :param str filename: 오디오 파일 경로 (mp3, wav)
    :param int volume: 음량을 설정합니다. (0~100)
    :param bool background: 백그라운드 실행 여부
    :param float volume2: 개별 음량을 조절합니다. (비율, 0.0~3.0)
    """

    if not os.path.isfile(filename):
      raise Exception(f'"{filename}" does not exist')

    if not filename.split('.')[-1].lower() in ['mp3', 'wav']:
      raise Exception(f'"{filename}" must be (mp3|wav)')

    if type(volume) is not int or (volume < 0 or volume > 100):
      raise Exception(f'"{volume}" must be 0~100')

    if type(background) is not bool:
      raise Exception(f'"{background}" must be True or False')

    if type(volume2) not in (int, float) or (volume2 < 0.0 or volume2 > 3.0):
      raise Exception(f'"{volume2}" must be 0.0~3.0')

    volume = 40 + volume * 60 // 100   # 0~100 을 실제 40~100% 로 편다(40% 아래는 소리가 너무 작음). 전엔 /2+40 이라 최대 90% 였다(261026)
    # 셸을 거치지 않는다 — 파일 이름에 따옴표·; 가 있어도 명령이 되지 않게
    mixer = ['amixer', '-q', '-c', _mixer_card(), 'sset', 'PCM', f'{volume}%']
    player = ['play', '-q', '-V1', '-v', str(volume2), filename]

    subprocess.run(mixer)
    if background:
      # 스레드로 띄우면 바로 끝나는 프로그램에서 play 가 시작되기 전에 파이썬이 끝날 수 있다.
      # 따로 띄운 play 는 프로그램이 끝나도 계속 난다(예전과 같음, [정지] 때 같이 꺼짐)
      subprocess.Popen(player)
    else:
      subprocess.run(player)

  def stop(self):
    """
    재생 중인 오디오 정지
    """

    os.system('sudo pkill play')

  def record(self, filename, timeout=5, verbose=True):
    """
    마이크로 소리를 녹음합니다.

    소리가 있는 채널만 쓰고, 켜질 때 튀는 앞부분을 버리고(그만큼 더 녹음), 웅웅거림·쉿 소리를 걷어 낸 뒤 크기를 맞춰 저장합니다.

    :param str filename: 녹음한 파일 저장 경로. 확장자(``wav`` · ``mp3``)로 형식이 정해집니다
    :param int timeout: 녹음 시간(s). 0보다 큰 숫자
    :raises RuntimeError: 마이크를 찾지 못했거나 파일을 만들지 못했을 때
    """

    try:
      timeout = float(timeout)
    except (TypeError, ValueError):
      raise ValueError(f'"{timeout}" is not a number')
    if not timeout > 0 or timeout == float('inf'):
      raise ValueError(f'"{timeout}" must be a positive number')
    seconds = max(1, int(round(timeout)))   # arecord -d 는 정수 초만 받는다(0 이면 끝없이 녹음)

    fd, tmp = tempfile.mkstemp(suffix='.wav', prefix='stream_')
    os.close(fd)
    try:
      # 앞부분을 버릴 만큼 1초 더 받는다(정수 초)
      cmd = ['arecord', '-D', 'plug:dmic_sv', '-c2', '-r', str(REC_RATE), '-f', 'S16_LE', '-d', str(seconds + 1), '-t', 'wav', '-q']
      if verbose == True:
        r = subprocess.run(cmd + ['-vv', '-V', 'stereo', tmp])
      else:
        r = subprocess.run(cmd + [tmp], stderr=subprocess.DEVNULL)
      if r.returncode != 0 or os.path.getsize(tmp) <= 44:   # 44 = wav 머리만 있음
        raise RuntimeError('마이크를 찾지 못했어요 / Microphone not found')
      if _is_silent(tmp):   # 마이크가 없는 보드는 장치가 있어도 0 만 들어온다(261224 실측)
        raise RuntimeError('마이크를 찾지 못했어요 / Microphone not found')
      ch = 2 if _channel_rms(tmp, 2) > _channel_rms(tmp, 1) else 1
      sox = ['sox'] + ([] if verbose == True else ['-q']) + [tmp, '-c', '1', '-b', '16', filename,
             'remix', str(ch), 'trim', str(REC_LEAD), str(seconds), 'highpass', '100', 'lowpass', '6000', 'norm', '-1']
      if subprocess.run(sox).returncode != 0:
        raise RuntimeError('녹음 파일을 만들지 못했어요 / Could not save the recording')
    finally:
      if os.path.exists(tmp):
        os.remove(tmp)

if __name__ == "__main__":
  import time
  
  audio = Audio()
  audio.play("/home/pi/openpibo-files/audio/system/opening.mp3")
  time.sleep(3)
  audio.stop()
