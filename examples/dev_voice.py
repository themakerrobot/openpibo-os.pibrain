# 음성 비서와 걸린 시간 / Voice assistant with timing
# 듣기(STT) → 대화 모델(LLM) → 말하기(TTS)를 이어 붙이고, 어디가 느린지 잽니다. 마이크가 필요합니다.
# Connect listening (STT), the chat model (LLM) and speaking (TTS), and see which part is slow. Needs a microphone.
import time

from openpibo.audio import Audio
from openpibo.speech import Dialog, SpeechOnDevice, SpeechToText

LANG = 'ko'      # 'ko' 또는 / or 'en'
TURNS = 3        # 몇 번 주고받을지 / how many turns
MODEL = {'ko': 'themaker-ko', 'en': 'themaker-en'}[LANG]
ROLE = {'ko': '너는 친절한 안내 로봇이야. 한두 문장으로 짧게 대답해.',
        'en': 'You are a friendly guide robot. Answer in one or two short sentences.'}[LANG]
WAV = '/home/pi/code/answer.wav'


def free_mb():
    # 기기에 남은 메모리 / memory left on the device
    with open('/proc/meminfo') as f:
        for line in f:
            if line.startswith('MemAvailable'):
                return int(line.split()[1]) // 1024
    return 0


def timed(name, func, *args, **kwargs):
    start = time.perf_counter()
    value = func(*args, **kwargs)
    print(f'  [{name}] {time.perf_counter() - start:.1f} s  free {free_mb()} MB')
    return value


print(f'loading...  free {free_mb()} MB')
dialog = Dialog()
try:
    stt = timed('load STT', SpeechToText)
    tts = timed('load TTS', SpeechOnDevice)
    dialog.set_llm_model(MODEL)
    if not timed('load LLM', dialog.start_llm):
        raise SystemExit('LLM is not ready')
    audio = Audio()

    for turn in range(1, TURNS + 1):
        print(f'\n{turn}/{TURNS}  speak now')
        text = timed('listen', stt.listen, timeout=8)
        if not text:
            print('  (no voice)')
            continue
        print('  you  :', text)
        answer = timed('LLM', dialog.call_llm, text, system_prompt=ROLE, max_tokens=60)
        print('  robot:', answer)
        timed('TTS', tts.tts, answer, filename=WAV, voice='f1')
        audio.play(WAV, volume=80, background=False)
finally:
    dialog.stop_llm()    # 대화 모델은 메모리를 많이 쓰니 꼭 끈다 / always stop the model to free memory

# 더 해 보기 / Try more
# - 대답을 문장마다 나눠 첫 문장부터 말하게 하면 기다리는 시간이 얼마나 줄까요?
#   Split the answer into sentences and speak the first one right away. How much shorter is the wait?
# - 지금은 앞 대화를 기억하지 않습니다. 기억하게 하려면 무엇을 더 보내야 할까요?
#   The robot does not remember earlier turns. What else would you have to send?
