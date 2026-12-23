# AI 속도 재기 / Measure AI speed
# 같은 사진으로 AI 네 가지를 여러 번 돌려, 한 장에 걸리는 시간과 메모리를 잽니다.
# Run four AIs on the same photo several times and measure the time per photo and the memory.
import statistics
import time

from openpibo.vision_camera import Camera
from openpibo.vision_detect import Detect
from openpibo.vision_face import Face

REPEAT = 10    # 재는 횟수 / how many times to measure


def memory_mb():
    # 이 프로그램이 지금 쓰는 메모리 / memory this program uses now
    with open('/proc/self/status') as f:
        for line in f:
            if line.startswith('VmRSS'):
                return int(line.split()[1]) / 1024
    return 0


def cpu_temp():
    with open('/sys/class/thermal/thermal_zone0/temp') as f:
        return int(f.read()) / 1000


def run_ms(func, img):
    start = time.perf_counter()
    func(img)
    return (time.perf_counter() - start) * 1000


camera = Camera()
detect = Detect()
face = Face()


def hand(img):
    if detect.hand_gesture_recognizer is None:
        detect.load_hand_gesture_model()
    return detect.recognize_hand_gesture(img)


jobs = [('object', detect.detect_object),
        ('face', face.detect_face),
        ('pose', detect.detect_pose),
        ('hand', hand)]

img = camera.read()
print(f'photo {img.shape[1]}x{img.shape[0]}  repeat {REPEAT}  cpu {cpu_temp():.1f}C')

# 모델이 올라올 때 나오는 안내 글과 섞이지 않게, 다 잰 뒤에 표를 보여 줍니다.
# The table comes last, so messages printed while models load do not break it.
rows = []
for name, func in jobs:
    print(f'measuring {name} ...')
    first = run_ms(func, img)    # 처음 한 번은 모델을 올리는 시간이 들어간다 / the first run also loads the model
    times = sorted(run_ms(func, img) for _ in range(REPEAT))
    median = statistics.median(times)
    p90 = times[max(0, int(REPEAT * 0.9) - 1)]
    rows.append(f'{name:<8}{first:>10.0f}{median:>11.0f}{p90:>9.0f}{1000 / median:>9.1f}{memory_mb():>11.0f}')

print()
print(f'{"AI":<8}{"first ms":>10}{"median ms":>11}{"p90 ms":>9}{"per sec":>9}{"memory MB":>11}')
print('\n'.join(rows))
print(f'cpu {cpu_temp():.1f}C')

# 더 해 보기 / Try more
# - detect.load_object_model('/home/pi/code/job1.onnx') 로 직접 학습한 모델과 견주기 / compare with your own model
# - 메모리는 앞에서 올린 모델까지 더해진 값입니다. jobs 를 하나만 남기고 다시 재 보세요
#   Memory adds up over the models already loaded. Keep only one job and measure again.
