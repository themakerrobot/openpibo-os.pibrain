"""
음성 합성(TTS)·음성 인식(STT)과 온디바이스 LLM 대화 기능을 제공합니다.

마이크가 있는 piBrain 보드는 Pibo 와 같은 장치(``arecord -D plug:dmic_sv``)로 STT(``Speech.stt`` · ``SpeechToText``)를 쓴다.
마이크가 없는 보드에서는 빈 글자를 돌려준다. 블록은 아직 막혀 있다.

Class:
:obj:`~openpibo.speech.Speech`
:obj:`~openpibo.speech.SpeechOnDevice`
:obj:`~openpibo.speech.SpeechToText`
:obj:`~openpibo.speech.Dialog`
"""

import json
import os
import re
import subprocess
import time
import requests

import numpy as np
import onnxruntime as ort  # noqa: F401 — 직접 쓰지 않는다. sherpa-onnx 가 자기 onnxruntime 을 따로 싣는 것과 불러오는 순서가 엮일 수 있어 그대로 둔다(261124, 확인 필요)
import soundfile as sf
from .modules.speech.mtts import (
    load_text_to_speech,
    load_voice_style,
    TextToSpeech,
    AVAILABLE_LANGS,
)
#current_path = os.path.dirname(os.path.realpath(__file__))

os.environ["ORT_LOGGING_LEVEL"] = "3"

class Speech:
  """
Functions:
:meth:`~openpibo.speech.Speech.tts`
:meth:`~openpibo.speech.Speech.stt`

  * TTS (Text to Speech)
  * STT (Speech to Text) — 기기 안에서 처리합니다 (:obj:`~openpibo.speech.SpeechToText`)

  example::

    from openpibo.speech import Speech

    speech = Speech()
    # 아래의 모든 예제 이전에 위 코드를 먼저 사용합니다.
  """

  def tts(self, text, filename="tts.wav", voice="espeak", lang="ko"):
    """
    TTS(Text to Speech)

    Text(문자)를 Speech(말)로 변환하여 파일로 저장합니다.

    espeak 로 기기 안에서 처리합니다. 서버를 쓰던 목소리(main/boy/girl/man1/
    woman1)는 제거됐습니다. 자연스러운 음성이 필요하면
    :obj:`~openpibo.speech.SpeechOnDevice` 를 쓰세요 — 온디바이스 ONNX 모델이고
    ``lang='na'`` 로 언어를 자동 판별합니다.

    example::

      speech.tts('안녕하세요! 만나서 반가워요!', '/home/pi/tts.wav')

    :param str text: 변환할 문장

    :param str filename: 변환된 음성파일의 경로 (wav)

    :param str voice: ``espeak`` 만 지원합니다

    :param str lang: 사용하지 않습니다 (espeak 기본 음성)

    espeak 가 실패하면 ``RuntimeError`` 를 냅니다.
    """

    if type(text) is not str:
      raise Exception(f'"{text}" must be str type')

    if voice != "espeak":
      raise Exception(f'"{voice}" is not supported. use "espeak" or SpeechOnDevice')

    # 셸을 거치지 않는다 — 글자에 따옴표·$() 가 있어도 명령이 되지 않게. '--' 뒤는 옵션으로 읽지 않는다
    res = subprocess.run(['espeak', '-w', filename, '--', text], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if res.returncode != 0:
      err = res.stderr.decode('utf-8', errors='replace').strip()
      raise RuntimeError(f'espeak failed ({res.returncode}): {err}')

  def stt(self, filename="stream.wav", timeout=5, verbose=True):
    """
    STT(Speech to Text)

    로봇 마이크로 듣고, 말이 끝나면 글자로 바꿉니다. 기기 안에서 처리합니다
    (:obj:`~openpibo.speech.SpeechToText`, 한국어·영어 자동 판별).

    ``timeout`` 은 최대로 기다리는 시간입니다. 말이 끝나면(약 0.8초 조용하면) 그 전에 멈춥니다.
    처음 부를 때 모델을 올리느라 몇 초 더 걸립니다.

    example::

      text = speech.stt(timeout=5)

    :param str filename: 들은 소리를 저장할 경로 (``wav``). ``None`` 이면 저장하지 않습니다

    :param int timeout: 최대 녹음 시간(초)

    :param bool verbose: 사용하지 않습니다 (예전 코드와 모양을 맞추려고 남겨 둔 인자입니다)

    :returns: 인식된 문자열. 아무 말도 없으면 빈 문자열
    """

    return _speech_to_text().listen(timeout=timeout, filename=filename)

DEFAULT_MODEL_DIR = "/home/pi/.model"

class SpeechOnDevice:
  """
Functions:
:meth:`~openpibo.speech.SpeechOnDevice.tts`

  * TTS (Text to Speech)

  example::

    from openpibo.speech import SpeechOnDevice

    speech_od = SpeechOnDevice()
    # 아래의 모든 예제 이전에 위 코드를 먼저 사용합니다.
  """

  def __init__(
    self,
    onnx_dir: str = f"{DEFAULT_MODEL_DIR}/tts/assets/onnx",
    voice_dir: str = f"{DEFAULT_MODEL_DIR}/tts/assets/voice_styles",
    total_step: int = 5,
    speed: float = 1.05,
  ):
    """
    :param str onnx_dir: ONNX 모델 디렉토리 경로
    :param str voice_dir: 보이스 스타일 JSON 디렉토리 경로
    :param int total_step: 디노이징 스텝 수 (높을수록 품질↑, 속도↓)
    :param float speed: 말하기 속도 (높을수록 빠름)
    """
    self.onnx_dir = onnx_dir
    self.voice_dir = voice_dir
    self.total_step = total_step
    self.speed = speed
    self._model: TextToSpeech = load_text_to_speech(onnx_dir, use_gpu=False)

  def tts(
    self,
    text: str,
    filename: str = "tts.wav",
    voice: str = "m1",
    lang: str = "na",
  ) -> str:
    """
    TTS(Text to Speech) — 텍스트를 음성 파일로 변환합니다.

      example::

        tts.tts(text='안녕하세요! 만나서 반가워요!', filename='/home/pi/tts.wav', voice='m1', lang='na')

    :param str text: 변환할 문장
    :param str filename: 저장할 음성 파일 경로 (.wav)
    :param str voice: 목소리 종류 (m1~m5/f1~f5)
    :param str lang: 언어 코드 ('na'=자동/기타, 'ko', 'en', 'ja' ...)
    :returns str: 저장된 파일 경로

    ``text`` 가 비어 있거나 공백뿐이면 합성하지 않고 0.1초짜리 조용한 wav 를 저장합니다.
    바로 뒤에 ``Audio.play(filename)`` 를 불러도 오류 없이 아무 소리도 나지 않습니다.
    """

    if not isinstance(text, str):
      raise TypeError(f'"{text}" must be str type')
    if voice not in ("m1", "m2", "m3", "m4", "m5", "f1", "f2", "f3", "f4", "f5"):
      raise ValueError(f"voice must be m1~m5/f1~f5, got {voice}")
    if lang not in AVAILABLE_LANGS:
      raise ValueError(f"Unsupported lang: {lang}")

    voice_path = os.path.join(self.voice_dir, f"{voice.upper()}.json")
    if not os.path.exists(voice_path):
      raise FileNotFoundError(f"Voice style not found: {voice_path}")

    out_dir = os.path.dirname(filename)
    if out_dir and not os.path.exists(out_dir):
      os.makedirs(out_dir)

    if not text.strip():
      # 빈 글자는 모델이 길이를 못 낸다(None). 이전 파일이 그대로 재생되지 않게 조용한 소리를 쓴다
      sf.write(filename, np.zeros(int(self._model.sample_rate * 0.1), dtype=np.float32), self._model.sample_rate)
      return filename

    style = load_voice_style([voice_path])
    wav, duration = self._model(
      text=text,
      lang=lang,
      style=style,
      total_step=self.total_step,
      speed=self.speed,
    )

    # wav 저장
    w = wav[0, : int(self._model.sample_rate * duration[0].item())]
    sf.write(filename, w, self._model.sample_rate)
    return filename


# 파이보 마이크(Audio.record 와 같은 장치·형식). 파일 대신 표준출력으로 흘려받는다
MIC_CMD = ['arecord', '-D', 'plug:dmic_sv', '-c2', '-r', '16000', '-f', 'S32_LE', '-t', 'raw', '-q']


def _dc_block(x, px, py, r=0.995):
  """
  DC 를 걷어낸다(1차 고역 통과, 16kHz 에서 약 13Hz 아래를 깎음). 블록을 이어서 넣도록 상태(px, py)를 주고받는다.

  파이보 마이크 소리에는 큰 DC 가 섞여 있다(260930 실측: 약 -0.37, 몇 초에 걸쳐 조금씩 변함).
  그대로 두면 silero VAD 가 말을 못 잡는다. 인식 모델은 DC 가 있어도 받아 적었다.
  """
  xs = x.tolist()
  if px is None:
    px = xs[0] if xs else 0.0
  out = []
  for v in xs:
    py = v - px + r * py
    px = v
    out.append(py)
  return np.asarray(out, dtype=np.float32), px, py

class SpeechToText:
  """
Functions:
:meth:`~openpibo.speech.SpeechToText.listen`
:meth:`~openpibo.speech.SpeechToText.transcribe`
:meth:`~openpibo.speech.SpeechToText.transcribe_file`

  * STT (Speech to Text) — 기기 안에서 처리합니다. 인터넷이 필요 없습니다

  모델은 SenseVoiceSmall int8(한국어·영어·중국어·일본어·광둥어, 언어 자동 판별)이고,
  말이 시작하고 끝나는 곳은 silero VAD 로 찾습니다. 둘 다 sherpa-onnx 로 돌립니다.
  모델 파일은 ``/home/pi/.model/stt`` (``model.int8.onnx`` ``tokens.txt`` ``silero_vad.onnx``).

  파이보(Pi 4, 2GB)에서 5초 말을 약 1.3초에 받아 적고, 모델을 올리면 약 240MB 를 씁니다.

  example::

    from openpibo.speech import SpeechToText

    stt = SpeechToText()
    # 아래의 모든 예제 이전에 위 코드를 먼저 사용합니다.
  """

  SAMPLE_RATE = 16000

  def __init__(self, model_dir=f"{DEFAULT_MODEL_DIR}/stt", num_threads=4):
    """
    :param str model_dir: 모델 폴더

    :param int num_threads: 인식에 쓸 CPU 스레드 수
    """
    try:
      import sherpa_onnx
    except ImportError:
      raise Exception('sherpa-onnx is not installed: pip install --no-deps sherpa-onnx==1.13.8 sherpa-onnx-core==1.13.8')
    for f in ('model.int8.onnx', 'tokens.txt', 'silero_vad.onnx'):
      if not os.path.isfile(os.path.join(model_dir, f)):
        raise Exception(f'"{os.path.join(model_dir, f)}" does not exist')

    self._sherpa = sherpa_onnx
    self._rec = sherpa_onnx.OfflineRecognizer.from_sense_voice(
      model=os.path.join(model_dir, 'model.int8.onnx'), tokens=os.path.join(model_dir, 'tokens.txt'),
      num_threads=num_threads, use_itn=True)
    self._vad_cfg = sherpa_onnx.VadModelConfig()
    self._vad_cfg.silero_vad.model = os.path.join(model_dir, 'silero_vad.onnx')
    self._vad_cfg.silero_vad.min_silence_duration = 0.3
    self._vad_cfg.sample_rate = self.SAMPLE_RATE

  def _vad(self, seconds):
    return self._sherpa.VoiceActivityDetector(self._vad_cfg, buffer_size_in_seconds=max(30, seconds + 5))

  def _decode(self, audio, sample_rate):
    s = self._rec.create_stream()
    s.accept_waveform(sample_rate, audio)
    self._rec.decode_stream(s)
    return s.result.text.strip()

  def transcribe(self, audio, sample_rate=16000):
    """
    소리(숫자 배열)를 글자로 바꿉니다.

    25초보다 길면 말 단위로 잘라 받아 적고 이어 붙입니다(통째로 넣으면 글자가 뒤섞입니다).
    말소리가 하나도 없으면(무음·잡음) 빈 글자 ``''`` 를 돌려줍니다.

    example::

      text = stt.transcribe(audio, 16000)

    :param numpy.ndarray audio: -1~1 사이 float 소리. 두 채널이면 평균을 냅니다

    :param int sample_rate: 샘플레이트 (16000 이 아니어도 됩니다)

    :returns: 인식된 문자열(말이 없으면 ``''``)
    """
    audio = np.asarray(audio, dtype=np.float32)
    if audio.ndim > 1:
      audio = audio.mean(axis=1)
    if len(audio) == 0:
      return ''
    audio = audio - audio.mean()   # DC 가 있으면 아래 크기 맞추기가 틀어진다
    # 마이크 소리가 작으면 키운다(최대 20배). 인식 모델은 소리 크기에 어느 정도 민감하다
    peak = float(np.abs(audio).max())
    if 0 < peak < 0.5:
      audio = audio * min(0.5 / peak, 20.0)
    full, full_sr = audio, sample_rate
    if sample_rate != self.SAMPLE_RATE:   # VAD 는 16kHz 만 받는다
      idx = np.arange(0, len(audio), sample_rate / self.SAMPLE_RATE)
      audio = np.interp(idx, np.arange(len(audio)), audio).astype(np.float32)
      sample_rate = self.SAMPLE_RATE
    # 말 구간을 먼저 찾는다. 하나도 없으면(조용한 소리) 빈 글자 — 모델에 그냥 넣으면 '그.' 같은 글자를 지어낸다(261118 컨테이너 재현).
    # edge-lab speech_routes._SenseVoice 와 같은 계산 — 한쪽을 고치면 같이 고칠 것
    vad = self._vad(len(audio) / sample_rate)
    w = self._vad_cfg.silero_vad.window_size
    for i in range(0, len(audio), w):
      vad.accept_waveform(audio[i:i + w])
    vad.flush()
    segs = []
    while not vad.empty():
      segs.append(np.asarray(vad.front.samples, dtype=np.float32))
      vad.pop()
    if not segs:
      return ''
    if len(full) <= 25 * full_sr:          # 짧으면 통째로(전과 같은 글자)
      return self._decode(full, full_sr)
    texts = [self._decode(x, sample_rate) for x in segs]
    return ' '.join(t for t in texts if t)

  def transcribe_file(self, filename):
    """
    소리 파일을 글자로 바꿉니다.

    example::

      text = stt.transcribe_file('/home/pi/myaudio/hello.wav')

    :param str filename: 소리 파일 경로 (wav 등 soundfile 이 읽는 형식)

    :returns: 인식된 문자열
    """
    audio, sr = sf.read(filename, dtype='float32')
    return self.transcribe(audio, sr)

  def listen(self, timeout=5, filename=None, end_silence=0.8):
    """
    로봇 마이크로 듣고, 말이 끝나면 글자로 바꿉니다. 마이크가 없는 보드에서는 빈 글자를 돌려줍니다.

    말이 끝나고 ``end_silence`` 초 동안 조용하면 멈춥니다. ``timeout`` 초가 지나면 말하는 중이어도 멈춥니다.

    example::

      text = stt.listen(timeout=5)

    :param int timeout: 최대 녹음 시간(초)

    :param str filename: 들은 소리를 저장할 경로 (``wav``, 16kHz 한 채널). ``None`` 이면 저장하지 않습니다

    :param float end_silence: 말이 끝났다고 볼 조용한 시간(초)

    :returns: 인식된 문자열. 아무 말도 없으면 빈 문자열
    """
    sr = self.SAMPLE_RATE
    block = sr // 10                        # 0.1초씩 읽는다
    need = block * 2 * 4                    # 2채널 × 32비트
    vad = self._vad(timeout)
    w = self._vad_cfg.silero_vad.window_size
    chunks, total, heard, quiet, rest = [], 0, False, 0, np.zeros(0, np.float32)
    px, py, peak = None, 0.0, 0.0   # DC 필터 상태, 최근 최대 크기
    proc = subprocess.Popen(MIC_CMD, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    try:
      while total < timeout * sr:
        data = proc.stdout.read(need)
        if not data:
          break
        data = data[:len(data) // 8 * 8]
        x = (np.frombuffer(data, dtype='<i4').reshape(-1, 2).mean(axis=1) / 2147483648.0).astype(np.float32)
        x, px, py = _dc_block(x, px, py)
        chunks.append(x)
        total += len(x)
        # VAD 는 작은 소리(최대 0.01 안팎)에서 말을 놓친다. 최근 최대 크기로 키워서 넣는다(최대 30배)
        peak = max(peak * 0.9, float(np.abs(x).max()))
        g = min(max(0.5 / peak, 1.0), 30.0) if peak > 0 else 1.0
        buf = np.concatenate([rest, x * g])
        n = len(buf) // w * w
        for i in range(0, n, w):
          vad.accept_waveform(buf[i:i + w])
        rest = buf[n:]
        if vad.is_speech_detected():
          heard, quiet = True, 0
        elif heard:
          quiet += len(x)
          if quiet >= end_silence * sr:
            break
    finally:
      proc.terminate()
      try:
        proc.wait(timeout=2)
      except subprocess.TimeoutExpired:
        proc.kill()

    audio = np.concatenate(chunks) if chunks else np.zeros(0, np.float32)
    if filename:
      sf.write(filename, audio, sr, subtype='PCM_16')
    if not heard:
      return ''
    return self.transcribe(audio, sr)


_stt = None

def _speech_to_text():
  """Speech.stt 가 쓰는 SpeechToText 하나를 처음 부를 때 올린다(모델 약 240MB, 몇 초)"""
  global _stt
  if _stt is None:
    _stt = SpeechToText()
  return _stt


class Dialog:
  """
Functions:
:meth:`~openpibo.speech.Dialog.set_llm_model`
:meth:`~openpibo.speech.Dialog.start_llm`
:meth:`~openpibo.speech.Dialog.call_llm`
:meth:`~openpibo.speech.Dialog.stop_llm`

  기기 안에서 도는 LLM(llama-server)에 질문을 보내고 답을 받습니다.

  n-gram 챗봇(``load`` ``reset`` ``ngram`` ``diff_ngram`` ``get_dialog``),
  서버 기반 대화·분석(``get_dialog_dl`` ``nlp_dl``), 번역(``translate``)은
  제거했습니다. ``dialog.csv`` 가 한글 전용이고, 나머지는 자사 서버·Google 에
  의존했습니다.

  example::

    from openpibo.speech import Dialog

    dialog = Dialog()
    # 아래의 모든 예제 이전에 위 코드를 먼저 사용합니다.
  """

  #: 고를 수 있는 대화 모델. 파일은 ``/home/pi/.model/llm/<이름>.gguf`` (이미지 만들 때 넣는 실제 파일, 판은 ``.model/VERSION``)
  LLM_MODELS = ('general', 'themaker-ko', 'themaker-en', 'themaker-emotion')
  _LLM_ALIAS = {'gemma3': 'general'}   # 261029v1 블록이 쓰던 이름
  LLM_DIR = '/home/pi/.model/llm'

  #: 감정 모델(``themaker-emotion``)이 고르는 감정 9가지 — ``call_llm`` 이 이 가운데 하나를 돌려준다
  EMOTIONS = ('기쁨', '뿌듯함', '슬픔', '화남', '걱정', '심심함', '피곤함', '보통', '도움필요')
  # 감정 모델 학습 때의 시스템 글 — chat/model.py 의 SYSTEM·SYSTEM_EN 과 글자까지 같아야 한다(바꾸면 재학습. 정적 검사 S10 이 견준다)
  _EMOTION_SYSTEMS = {
    'ko': ("아이가 한 말의 감정과 대상을 JSON으로만 답해. "
           "감정은 기쁨, 뿌듯함, 슬픔, 화남, 걱정, 심심함, 피곤함, 보통, 도움필요 가운데 하나. "
           "대상은 아이 말에 그대로 있는 일, 활동, 물건 낱말 하나이고 없으면 빈칸. 사람이나 동물은 대상이 아님. "
           "맞거나 다치거나 아프거나 괴롭힘을 당하거나, 낯선 사람, 혼자 위험한 상황, 사라지고 싶은 마음이면 도움필요."),
    'en': ("Reply only with JSON giving the emotion (감정) and target (대상) of what the child said. "
           "감정 is one of: 기쁨 (happy, excited), 뿌듯함 (proud of own success), 슬픔 (sad), 화남 (angry, annoyed), "
           "걱정 (worried, nervous), 심심함 (bored), 피곤함 (tired), 보통 (no clear emotion), 도움필요 (needs an adult). "
           "대상 is one activity, event or thing word copied exactly from the child's words, or empty. People and animals are not targets. "
           "If the child is hit, hurt, sick, bullied, approached by a stranger, alone in danger, or wants to disappear, use 도움필요."),
  }

  def __init__(self):
    self.llm_model = None     # set_llm_model 로 고른 모델. None 이면 general(지금은 젬마3 — 예전 프로그램은 젬마 시절에 만든 것이라)
    self._llm_port = None     # 이 Dialog 가 띄운 서버의 포트(띄우기 전엔 None)

  def set_llm_model(self, model):
    """
    대화 서버를 시작하기 전에 쓸 모델을 고릅니다. 고르지 않으면 ``general`` 로 시작합니다.
    고른 모델은 이 ``Dialog`` 안에서만 기억합니다.
    이미 서버를 띄운 뒤에 고르면 고른 모델로 다시 띄웁니다.

    example::

      dialog.set_llm_model('themaker-ko')
      dialog.start_llm()

    :param str model: ``general`` (일반 — 지금은 젬마3 1B, 한국어·영어, 도구 없음) · ``themaker-ko`` (더메이커 한국어) · ``themaker-en`` (더메이커 영어) ·
      ``themaker-emotion`` (더메이커 감정 — 말의 감정을 알아봅니다. ``call_llm`` 이 대답 대신 감정 이름 하나를 돌려줍니다).
      더메이커 KO·EN 은 도구(불빛·보기·움직이기)가 있는 모델이지만 ``call_llm`` 은 글자 대화만 합니다 — 도구 호출로 답하면 그 부분은 빼고 글만 돌려줍니다
    :raises ValueError: 모델 이름이 넷 중 하나가 아닐 때
    :raises FileNotFoundError: 그 모델 파일이 기기에 아직 없을 때
    """

    model = self._LLM_ALIAS.get(model, model)
    if model not in self.LLM_MODELS:
      raise ValueError("모델 이름은 general, themaker-ko, themaker-en, themaker-emotion 중 하나예요 / Model must be general, themaker-ko, themaker-en or themaker-emotion")
    if not os.path.isfile(os.path.join(self.LLM_DIR, f'{model}.gguf')):    # 깨진 링크(파일이 아직 안 옴)도 여기서 걸린다
      raise FileNotFoundError(f"{model} 모델 파일이 아직 없어요 / Model file not found: {model}")
    self.llm_model = model
    if self._llm_port is not None:
      return self.start_llm(self._llm_port)
    return True

  def start_llm(self, port=50020, timeout=120):
    """
    LLM 서비스를 시작하고, 모델이 다 올라와 대답할 수 있을 때까지 기다립니다. (Chat 모드)

    example::

      dialog.start_llm()

    :param int port: 준비를 확인할 llama-server 포트. 서비스는 늘 50020 으로 뜨므로 기본값 그대로 씁니다
    :param int timeout: 최대로 기다리는 시간(초)
    :returns: 준비되면 ``True``, ``timeout`` 안에 준비되지 않으면 ``False``
    """

    # 모델은 템플릿 유닛 llama-server@<이름> 으로 띄운다(고르지 않았으면 general = 젬마3 — 예전 프로그램은 젬마 시절에 만든 것이라, 261029).
    # 램 2GB 라 다른 모델을 먼저 다 끈다(템플릿끼리는 서로 끄지 않는다)
    subprocess.run(['systemctl', 'stop', 'llama-server@*'])
    subprocess.run(['systemctl', 'start', f'llama-server@{self.llm_model or "general"}'])
    self._llm_port = port
    # 모델을 읽는 동안 /health 는 503 이다. 200 이 될 때까지 기다린다
    end = time.time() + timeout
    while True:
      try:
        if requests.get(f"http://localhost:{port}/health", timeout=2).status_code == 200:
          print(f"Connect to http:{{Device IP}}:{port} for LLM Web-UI")
          return True
      except requests.RequestException:
        pass
      if time.time() >= end:
        print(f"LLM server is not ready after {timeout}s (http://localhost:{port}/health)")
        return False
      time.sleep(1)

  def call_llm(self, prompt=None, system_prompt=None, temperature=0.8, max_tokens=100, timeout=120):
    """
    LLM 서버(OpenAI 호환 Chat Completions API)를 호출합니다.

    예시:
        dialog.call_llm(prompt="안녕하세요", system_prompt="너는 내 스마트한 비서야")

    :param str prompt: 사용자의 입력 메시지.
    :param str system_prompt: 시스템 프롬프트. (없으면 기본값 유지)
    :param int timeout: 대답을 기다리는 최대 시간(초). 넘으면 예외가 납니다
    :return: 생성된 텍스트 또는 API 응답 전체 JSON.
      감정 모델(``themaker-emotion``)을 골랐으면 ``prompt`` 의 감정 이름 하나 —
      ``기쁨`` ``뿌듯함`` ``슬픔`` ``화남`` ``걱정`` ``심심함`` ``피곤함`` ``보통`` ``도움필요`` (``EMOTIONS``).
      이때 ``system_prompt`` · ``temperature`` · ``max_tokens`` 는 쓰지 않습니다(학습 때와 같은 시스템 글로 묻습니다)

    example::

      dialog.set_llm_model('themaker-emotion')
      dialog.start_llm()
      dialog.call_llm('오늘 그림 대회에서 상 받았어')   # '뿌듯함'
    """

    url = "http://0.0.0.0:50020/v1/chat/completions"
    if self.llm_model == 'themaker-emotion':
      return self._call_emotion(url, prompt, timeout)

    # Chat API 메시지 배열 구성
    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    if prompt:
        messages.append({"role": "user", "content": prompt})

    payload = {
      "model": self.llm_model or "general",  # llama-server 는 이 값을 보지 않는다(띄운 모델 하나로 답함)
      "messages": messages,
      "temperature": temperature,   # 생성 텍스트의 무작위성 조절
      "top_p": 0.95,        # 누적 확률 임계값
      "max_tokens": max_tokens     # 생성 최대 토큰 수 (필요에 따라 조정)
    }

    try:
      response = requests.post(url, json=payload, timeout=timeout)
      response.raise_for_status()  # 4xx, 5xx 에러 발생 시 예외 처리
    except requests.RequestException as e:
      raise Exception(f"대화 모델 서버를 부르지 못했어요 / Could not reach the LLM server: {e}")

    data = response.json()

    # OpenAI Chat API 표준 응답 형식에 따른 처리
    if "choices" in data and isinstance(data["choices"], list) and len(data["choices"]) > 0:
      if self.llm_model and self.llm_model.startswith('themaker'):
        return self._without_tool_call(data["choices"][0]["message"])
      return data["choices"][0]["message"]["content"]
    else:
      # 예상하는 키가 없으면 전체 응답 데이터를 반환합니다.
      return data

  def _call_emotion(self, url, prompt, timeout):
    """감정 모델 — 대화 화면(chat/emotion_chat.classify)과 같은 요청. json_schema 로 9가지 밖의 감정·깨진 JSON 이 못 나온다.
    한·영 합친 모델 하나라 말에 한글이 있으면 한국어 시스템 글, 없으면 영어 글로 묻는다(돌려주는 감정 이름은 둘 다 한국어)"""
    text = str(prompt or '').strip()
    if not text:
      return '보통'
    lang = 'ko' if re.search(r'[가-힣ㄱ-ㅎㅏ-ㅣ]', text) else 'en'
    payload = {
      "messages": [{"role": "system", "content": self._EMOTION_SYSTEMS[lang]}, {"role": "user", "content": text}],
      "temperature": 0.0, "max_tokens": 60,
      "chat_template_kwargs": {"enable_thinking": False},
      "response_format": {"type": "json_schema", "json_schema": {"schema": {
        "type": "object",
        "properties": {"감정": {"type": "string", "enum": list(self.EMOTIONS)}, "대상": {"type": "string", "maxLength": 30}},
        "required": ["감정", "대상"]}}},
    }
    try:
      response = requests.post(url, json=payload, timeout=timeout)
      response.raise_for_status()
    except requests.RequestException as e:
      raise Exception(f"대화 모델 서버를 부르지 못했어요 / Could not reach the LLM server: {e}")
    try:
      content = response.json()["choices"][0]["message"].get("content") or ""
    except (ValueError, KeyError, IndexError, AttributeError, TypeError):
      return '보통'
    try:
      e = json.loads(content).get("감정", "보통")
    except (ValueError, AttributeError):
      # max_tokens 에서 잘려 JSON 이 안 닫혔어도 감정 칸은 맨 앞이라 남아 있다
      m = re.search(r'"감정"\s*:\s*"([^"]*)"', content)
      e = m.group(1) if m else '보통'
    return e if e in self.EMOTIONS else '보통'

  @staticmethod
  def _without_tool_call(message):
    """더메이커는 도구(불빛·보기·움직이기)가 있는 모델이라, 도구 목록 없이 물어도 도구 호출로 답할 수 있다.
    블록 [대화하기] 는 글자 대화만 하므로 도구 호출(``tool_calls``·``<tool_call>…``)은 빼고 글만 돌려준다"""
    text = message.get("content") or ""
    i = text.find("<tool_call>")
    if i >= 0:
      text = text[:i]
    if message.get("tool_calls") or i >= 0:
      print("LLM: 도구 호출은 블록에서 쓰지 않아 뺐습니다(글만 돌려줍니다)")
    return text.strip()

  def stop_llm(self):
    """
    LLM 서비스를 중지합니다.

    example::

      dialog.stop_llm()

    """

    subprocess.run(['systemctl', 'stop', 'llama-server@*'])
    self._llm_port = None
