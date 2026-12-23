# 양품·불량 판정과 기록 / Inspect parts and keep a record
# 먼저 [AI 가르치기]에서 종류를 만들어(예: 양품, 불량) 가르치고 'parts' 라는 이름으로 저장하세요.
# First teach your classes in [Teach AI] (for example good and bad) and save the model as 'parts'.
import csv
import time
from collections import Counter

from openpibo.vision_camera import Camera
from openpibo.vision_classify import CustomClassifier

MODEL = 'parts'    # 저장한 모델 이름 / the name of your model
COUNT = 20         # 몇 번 볼지 / how many checks
WAIT = 1.0         # 한 번 보고 쉬는 시간(초) / seconds between checks
SURE = 0.7         # 이보다 낮으면 '모름' / below this the answer is 'unsure'

camera = Camera()
ai = CustomClassifier()
try:
    ai.load(MODEL)
except FileNotFoundError as e:
    raise SystemExit(e)

print('classes:', ', '.join(ai.classes))
path = time.strftime('/home/pi/code/inspect_%m%d_%H%M%S.csv')
result = Counter()

# utf-8-sig: 엑셀에서 한글이 깨지지 않게 / so that Excel reads Korean correctly
with open(path, 'w', newline='', encoding='utf-8-sig') as f:
    table = csv.writer(f)
    table.writerow(['no', 'time', 'answer', 'score', 'ms'])
    for no in range(1, COUNT + 1):
        img = camera.read()
        start = time.perf_counter()
        name, probs = ai.predict(img, draw=True)
        ms = (time.perf_counter() - start) * 1000

        # 손·얼굴·포즈 모델은 화면에 안 보이면 None / None when no hand, face or body is in view
        score = 0.0 if probs is None else float(max(probs))
        answer = name if name is not None and score >= SURE else 'unsure'

        result[answer] += 1
        table.writerow([no, time.strftime('%H:%M:%S'), answer, f'{score:.2f}', f'{ms:.0f}'])
        f.flush()    # 중간에 [정지]해도 여기까지는 남는다 / rows stay even if you press [Stop]
        camera.imshow_to_ide(img, 0.5)
        print(f'{no:>3}  {answer}  {score:.0%}  {ms:.0f} ms')
        time.sleep(WAIT)

print('---')
for answer, n in result.most_common():
    print(f'{answer}: {n} ({n / COUNT:.0%})')
print('saved:', path)

# 더 해 보기 / Try more
# - SURE 를 0.5, 0.9 로 바꾸면 'unsure' 가 어떻게 달라질까요? / how does 'unsure' change with 0.5 or 0.9?
# - 틀린 사진을 camera.imwrite('/home/pi/myimage/wrong1.jpg', img) 로 모아 다시 가르쳐 보세요
#   Save the wrong photos with camera.imwrite(...) and teach the AI again.
