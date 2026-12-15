"""체험 앱(카드 코딩 cards/ · 로봇 놀이 play/)이 로봇 목소리로 하는 말을 미리 wav 로 만들어 둔다 → /home/pi/.kids/voice/

처음 말할 때 만들면 6~15초가 걸려 아이가 기다리지 못한다. 이미지를 만들 때·기기를 업데이트할 때마다(업데이트 명령에 들어 있다, 261130)·목소리를 바꾼 뒤 기기에서 돌린다:
  sudo /home/pi/.pyenv/bin/python3 kids/make_voice.py --device pibo            # 기본 목소리(대문 [설정]) + 카드 코딩 [설정]에서 고른 목소리
  sudo /home/pi/.pyenv/bin/python3 kids/make_voice.py --device pibrain --voice f1 --lang ko
이미 있는 파일은 건너뛴다. 목소리 모델(약 330MB)을 올리므로 다른 도구는 꺼 둘 것.
"""
import os
import sys
import json
import time
import argparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE_DIR)
sys.path.insert(0, os.path.join(ROOT, 'cards'))
sys.path.insert(1, BASE_DIR)
import run_cards as run_kids       # noqa: E402 — 카드 코딩 서버(말·설정 읽기를 그대로 쓴다)
from robot import BaseRobot, robot_voice   # noqa: E402

with open(os.path.join(ROOT, 'play', 'content.json'), encoding='utf-8') as f:
  PLAY = json.load(f)              # 로봇 놀이(키우기) 말


def texts(lang):
  out = []
  for k in run_kids.CONTENT['phrases']:
    out.append(run_kids.say_text(k, lang))
  for g in run_kids.CONTENT['guides'].values():
    out.append(run_kids.fmt(g[lang], lang))
  for c in run_kids.for_device(run_kids.CONTENT['challenges']):
    out.append(run_kids.fmt(c[lang], lang))
  for g in PLAY['guides'].values():
    out.append(run_kids.fmt(g[lang], lang))
  return list(dict.fromkeys(out))


def main():
  p = argparse.ArgumentParser()
  p.add_argument('--device', default='pibo', choices=('pibo', 'pibrain'))
  p.add_argument('--data-dir', default=run_kids.DATA_DIR)
  p.add_argument('--voice', default=None, help='m1~m5 / f1~f5. 없으면 기본 목소리(대문 [설정])와 카드 코딩 [설정]에서 고른 목소리')
  p.add_argument('--lang', default='ko,en')
  args = p.parse_args()
  run_kids.DEVICE, run_kids.DATA_DIR = args.device, args.data_dir
  if args.voice:
    voices = [args.voice]
  else:   # 로봇 놀이는 기본 목소리, 카드 코딩은 [설정]에서 고른 목소리(없으면 기본) — 261215
    voices = list(dict.fromkeys([robot_voice(), run_kids.chosen_voice(run_kids.read_json('settings.json', {})) or robot_voice()]))
  todo = [t for lang in args.lang.split(',') for t in texts(lang.strip())]
  t0 = time.time()
  for voice in voices:
    r = BaseRobot(run_kids.path('voice'), voice=voice)
    for i, text in enumerate(todo, 1):
      if r.has_voice(text):
        continue
      t = time.time()
      r.voice_file(text)
      print(f'[{voice} {i}/{len(todo)}] {time.time() - t:4.1f}s  {text}', flush=True)
  print(f'끝 — {len(todo)}개 × 목소리 {", ".join(voices)}, {time.time() - t0:.0f}초, {run_kids.path("voice")}')


if __name__ == '__main__':
  main()
