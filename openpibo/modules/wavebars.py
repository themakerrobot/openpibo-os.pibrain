"""소리 파일 → 화면에 그릴 막대 값(도구 [음성] 개발자 스타일의 파형, 261222). 파이보·PiBrain 같은 파일"""


def wave_bars(path, n=150):
  """소리 파일을 n 칸으로 나눠 칸마다 가장 큰 크기를 돌려준다.

  :returns: ``{'sec': 길이(초), 'peak': 가장 큰 크기(dBFS) 또는 None, 'bars': [0~1, …]}``. 가장 큰 칸이 1 이다. 읽지 못하면 bars 가 빈 목록
  """
  out = {'sec': 0, 'peak': None, 'bars': []}
  try:
    import numpy as np
    import soundfile as sf
    x, sr = sf.read(path, dtype='float32', always_2d=True)
    x = np.abs(x).max(axis=1)
    if not len(x):
      return out
    out['sec'] = round(len(x) / sr, 1)
    top = float(x.max())
    if top <= 0:
      out['bars'] = [0.0] * n
      return out
    out['peak'] = round(20 * float(np.log10(top)), 1)
    out['bars'] = [round(float(p.max()) / top, 3) if len(p) else 0.0 for p in np.array_split(x, n)]
  except Exception as ex:
    print('[wave]', ex)
  return out
