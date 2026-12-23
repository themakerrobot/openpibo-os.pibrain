# 마스터 이미지 만들기

기기 하나를 완성해 두고, 그 SD카드를 떠서 줄인 뒤 다른 카드에 굽는다.

`system/init` 이 부팅할 때 Pi 시리얼로 hostname 을 다시 잡고 재부팅하므로
(`hostname` → AP SSID `pibo-<시리얼8자리>` → `hotspot.sh` 채널 1/6/11),
같은 이미지를 여러 장에 구워도 기기끼리 구분된다. 이미지에 시리얼을 넣을 필요 없다.

---

## 1. 기준 기기 준비

배포 태그로 클론된 상태여야 한다. `git checkout main` 상태로 두지 말 것.

```bash
cd /home/pi/openpibo-os
git describe --tags           # YYMMDDvN 또는 YYMMDDvN-gl
cat /home/pi/.OS_VERSION
```

### openpibo 를 리포 소스에서 임포트하도록 (이미지당 1회)

```bash
sudo bash /home/pi/openpibo-os/system/setup_openpibo_src.sh
```

`pip install` 한 `openpibo-python` 을 지우고 `site-packages` 에 `.pth` 로
`/home/pi/openpibo-os` 를 등록한다. 이걸 해야 **배포 태그 하나가 로봇 코드와
라이브러리를 함께 규정한다.** 안 하면 `git clone --branch <태그>` 로 받아도
`openpibo/` 만 옛 버전이 돌고, 겉보기엔 정상이라 알아채기 어렵다.

`.pth` 는 `site-packages` 에 있으므로 **리포가 아니라 이미지에 속한다.**
pyenv 를 새로 만들면 이 단계가 통째로 빠지니, 처음부터 이미지를 만들 때는
반드시 다시 실행할 것. 확인:

```bash
/home/pi/.pyenv/bin/python3 -c "import openpibo; print(openpibo.__version__, openpibo.__file__)"
# /home/pi/openpibo-os/openpibo/__init__.py 가 나와야 한다
```

의존성(`openpibo_models` 등)은 계속 pip 설치본을 쓴다. 지우지 말 것.

**wheel 을 설치해서 쓰지 않는다.** `system/openpibo_python-*.whl` 은 pyenv 를
새로 만들었을 때 의존성을 한 번에 까는 용도로만 남겨 둔 것이다. 깔았다면 곧바로
위 스크립트를 돌려 본체를 지워야 한다. `openpibo-python` 이 설치된 채로 남으면
`.pth` 경로보다 먼저 잡혀서 리포 소스가 무시된다.

### `tools.service` 설치 (이미지당 1회)

유닛 파일은 `/etc/systemd/system/` 에 있어 **리포가 아니라 이미지에 속한다.**
260624 이미지에는 이 유닛이 없다. Tools 버튼이 아무것도 안 여는 원인이 이것이다.

```bash
sudo cp /home/pi/openpibo-os/system/tools.service /etc/systemd/system/tools.service
sudo systemctl daemon-reload
```

**`enable` 하지 않는다.** IDE 가 `/tools?enable=on` 에서 `systemctl start`,
탭을 닫을 때 `stop` 으로 켜고 끈다. 부팅 때 떠 있으면 카메라를 쥔 채로 남는다.
`classify.service` 도 같은 방식이다. 대화 모델 `llama-server@<모델>` 은 `[Install]` 이 없어 enable 자체가 안 된다.

확인:

```bash
systemctl cat tools.service                    # WorkingDirectory 가 .../tools
systemctl is-enabled tools.service             # disabled 여야 한다
sudo systemctl start tools.service && sleep 2
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:50000/   # 200 (260930 전엔 50040)
sudo systemctl stop tools.service
```

`WorkingDirectory` 는 빼면 안 된다. `run_tools.py` 가
`StaticFiles(directory="static")` · `Jinja2Templates(directory="templates")` 를
**상대경로**로 열기 때문에, 작업 디렉토리가 `tools/` 가 아니면 서비스는 떠 있는데
화면만 안 뜬다.

### 납품 국가 설정

`system/setup_country.sh <국가코드>` 를 돌린다. 여러 번 돌려도 안전하다.
timezone · wifi country · `cmdline.txt` 의 `cfg80211.ieee80211_regdom` ·
`brcmfmac.conf` 잔재 제거 · 실행비트를 한 번에 맞춘다.

```bash
sudo bash /home/pi/openpibo-os/system/setup_country.sh KR              # 국내
sudo bash /home/pi/openpibo-os/system/setup_country.sh PH --regdom=KR  # 필리핀
sudo bash /home/pi/openpibo-os/system/setup_country.sh MY              # 말레이시아
sudo reboot
```

| 국가코드 | timezone | regdom | 배포 태그 |
|---|---|---|---|
| `KR` | `Asia/Seoul` | `KR` | `YYMMDDvN` (`main`) |
| `PH` | `Asia/Manila` | **`KR` (`--regdom=KR`)** | `YYMMDDvN-gl` (`global`) |
| `MY` | `Asia/Kuala_Lumpur` | `MY` | `YYMMDDvN-gl` (`global`) |

**해외 배포판은 `global` 브랜치 하나로 국가 여럿을 같이 쓴다.** UI·예제가 영문으로 동일하고,
국가별 차이는 이 스크립트가 이미지 만들 때 넣는 값뿐이다. 국가별 브랜치를 만들지 말 것.

등록되지 않은 국가코드를 주면 스크립트가 usage 만 찍고 멈춘다. 추가할 때는
`timedatectl list-timezones | grep -i <도시>` 로 실제 존재하는 timezone 인지 확인한 뒤
스크립트의 `case` 에 넣는다 — 국가코드에서 timezone 을 추측하지 말 것.

**`--regdom` 과 5GHz 배경은 `CLAUDE.md` '현장 네트워크' 를 볼 것.**
PiBrain 은 Pibo 와 같은 라즈베리파이 보드(Pi 4 · CYW43455)를 쓰므로 그 실측이
그대로 적용된다. 필리핀만 `--regdom=KR` 을 붙인다.

AP(핫스팟)는 국가 설정과 무관하다. `hotspot.sh` 가 2.4GHz 채널 1/6/11 중
시리얼로 하나를 고른다.

### 분류기 런타임 확인 (260924~, 이미지당 1회)

분류기가 TF.js→keras 방식에서 teach-lab 방식으로 바뀌었다(CLAUDE.md '분류기'). 기기에서 추론하려면:

| 쓰는 곳 | 패키지 | 확인한 버전(Pibo 260923 · PiBrain 260930 pip 목록) |
|---|---|---|
| 이미지 · movenet(포즈) | `onnxruntime` (261104 부터 — 리포 안의 ONNX 파일. TFLite 런타임 안 씀) | 1.20.1 |
| 손 · 얼굴 · 포즈 | `mediapipe` | 0.10.18 |
| 전부 | `numpy` | 1.26.4 |

PiBrain 기기(fc1a8f31)도 같은 버전이다(260930 pip 목록 — `requirements.txt`, 261116 `venv_prune.py` 뒤 import 38/38). **새 이미지를 만들면** 아래로 다시 확인할 것. 추측으로 채우지 말 것.

```bash
/home/pi/.pyenv/bin/python3 -m pip list 2>/dev/null | grep -i -E "mediapipe|numpy|onnxruntime"
/home/pi/.pyenv/bin/python3 -c "from openpibo.modules.teachlab.embedder import ImageEmbedder; from openpibo.modules.pose.movenet import Movenet; ImageEmbedder('mobilenet_v3_small_embedder.tflite'); Movenet(); print('onnx ok')"
#   onnx ok 가 나오면 된다
/home/pi/.pyenv/bin/python3 -c "import mediapipe; print(mediapipe.__version__)"
```

- `onnxruntime` 이 없으면 분류기(이미지)·movenet·사물 인식·TTS 가 못 뜬다
- `mediapipe` 가 없으면 손·얼굴·포즈 모델만 못 쓴다(이미지 모델은 된다)
- TensorFlow·torch·ultralytics 는 시험 기기(fc1a8f31)에서 이미 지웠다(`venv_prune.py`, 아래 절). 새 이미지에서 지울 때도 **위 확인을 먼저** 할 것 — 사물 인식(`vision_detect`)은 260930 부터 onnxruntime 만 쓴다

### 안 쓰는 패키지 걷어내기 — `system/venv_prune.py` (260930~, 이미지당 1회)

예전 OS 에서 올려 온 기기에는 지금 코드가 안 쓰는 패키지가 수 GB 남아 있다(260930 두 기기 모두 site-packages 5.5~5.6GB:
TensorFlow·torch·ultralytics, MeloTTS 시험 잔재(gruut·unidic·mecab·jieba·transformers·gradio …), 문서 도구(sphinx) 등).
**코드가 import 하지 않으므로 메모리는 태그만 올려도 줄어든다.** 이건 SD 카드 용량과 이미지 크기를 줄이는 작업이다.

`venv_prune.py` 는 '리포 코드가 import 하는 패키지(스크립트의 `ROOTS` + `requirements.txt`)와 그것들이 요구하는 것'만 남기고
나머지를 지울 목록으로 뽑는다. 기기에 **지금 깔린 것의 메타데이터로** 계산하므로 기기마다 목록이 달라도 된다.

```bash
PY=/home/pi/.pyenv/bin/python3
sudo systemctl stop tools.service classify.service 'llama-server@*'   # 도구가 떠 있으면 먼저 끈다

# 1) 목록만 본다 — 아무것도 안 바꾼다. 맨 위에 개수·용량, 아래에 큰 것부터
sudo $PY /home/pi/openpibo-os/system/venv_prune.py | head -40

# 2) 지운다. 지우기 전 목록을 /home/pi/venv_backup_<날짜>.txt 로 남기고, 지운 뒤 pip check 와 import 확인을 돌린다
sudo $PY /home/pi/openpibo-os/system/venv_prune.py --apply
#    import 확인 끝줄이 'N/N 모듈 import 됨 · 분류기 사진 특징·MoveNet: onnx ok' 여야 한다

# 3) 서비스 다시 켜고 IDE·도구·분류기를 한 번씩 열어 본다
sudo systemctl restart ide.service booting.service
```

되돌리기(인터넷 필요): `sudo $PY -m pip install -r /home/pi/venv_backup_<날짜>.txt`

선택 항목 — 기본으로는 **남긴다**:

| 옵션 | 지우는 것 | 이유 |
|---|---|---|
| `--optional` | `pandas` `scikit-learn` `seaborn` (약 140MB) | 리포 코드는 안 쓰지만 수업 자료(파이썬 모드)에서 쓸 수 있다 |
| `--jax` | `jax` `jaxlib` `ml-dtypes` `opt-einsum` (약 265MB, `--optional` 과 같이 주면 scipy 약 130MB 도) | mediapipe 0.10.18 이 요구 목록에 적었지만 **불러오지 않는다.** jax·jaxlib·scipy 를 지우고 얼굴·손·포즈 랜드마커와 얼굴 메시(`FACEMESH_TESSELATION`)가 그대로 도는 것을 확인했다(컨테이너, mediapipe 0.10.18·numpy 1.26.4). 대신 `pip check` 가 `mediapipe requires jax` 를 알린다 — 알고 있는 것이다 |

알아 둘 것:
- **가상환경 밖은 건드리지 않는다.** `/home/pi/.pyenv` 는 시스템 패키지를 보는 가상환경이라 `gpiozero` `lgpio` `spidev` `python-apt` 등
  apt 패키지가 목록에 같이 보이지만(크기 0) 지울 대상에서 뺀다
- 남기는 것 중 눈여겨볼 것: `lxml`(뉴스 블록), `openvino`(얼굴 분석),
  `av`(picamera2 가 요구), `matplotlib`(mediapipe 가 실제로 불러온다), `sympy`(onnxruntime 이 요구), `uvicorn[standard]`(uvloop·httptools·websockets —
  socket.io 웹소켓)
- `openpibo-face-models`(약 90MB)는 **지운다.** 얼굴 모델은 `/home/pi/.model/face` 에서 읽는다(`vision_face.py`). 이름은 예전 `setup.py` 에만 남아 있다
- **`tflite-runtime`·`openpibo-detect-models`(약 80MB)는 261104 부터 지운다.** 분류기 사진 특징·MoveNet 을 리포 안의 ONNX(`openpibo/modules/teachlab/`·`pose/`)로 onnxruntime 에서 돌린다 — 새 태그를 올린 **뒤에** 돌릴 것
- 새 기능이 패키지를 쓰게 되면 스크립트의 `ROOTS` 와 `requirements.txt` 에 **둘 다** 넣을 것(Pibo·PiBrain 같은 파일, 원본은 openpibo-os.pibo)

**처음부터 다시 만들기(선택) — `system/venv_rebuild.sh`.** 정리 대신 가상환경을 새로 만든다. `requirements.txt` 만으로 다시 만들 수 있는지
확인할 때 쓴다(새 OS 로 이미지를 처음부터 만들 때). 옛 가상환경은 `/home/pi/.pyenv.old` 로 옮겨 두고, 지금 버전 목록(`pip freeze`)을
제약으로 줘서 같은 버전으로 설치한 뒤 import 확인까지 본다. **어느 단계든 실패하면 옛 것으로 되돌린다.**

```bash
sudo bash /home/pi/openpibo-os/system/venv_rebuild.sh            # 인터넷 필요, 약 1.5GB 받는다
sudo bash /home/pi/openpibo-os/system/venv_rebuild.sh rollback   # 되돌리기
sudo rm -rf /home/pi/.pyenv.old                                  # 잘 되면 옛 것 지우기
```

- PyPI 에 aarch64 wheel 이 없어 **컴파일하는 것 4개**: `RPi.GPIO` · `rpi-ws281x` · `PiDNG` · `python-prctl`(picamera2 의존). `dlib` 은 261104 에 뺐다(얼굴 구분 → OpenVINO retail-0095).
  빌드 도구(`build-essential` `cmake` `libcap-dev` `python3-dev`)는 두 기기에 이미 있다(260930 확인)
- 컴파일한 wheel 은 `/home/pi/wheels` 에 남는다. **램이 큰 PiBrain(7.6GB)에서 먼저 돌리고 그 폴더를 파이보(1.8GB)로 복사**하면 파이보는 컴파일하지 않는다.
- 가상환경은 `--system-site-packages` 로 만든다(`libcamera` 는 apt 의 `python3-libcamera`). `RPi.GPIO`·`picamera2`·`rpi_ws281x` 는 가상환경 안 pip 설치본을 쓴다(260930 두 기기 확인)
- 컨테이너에서 성공·실패(자동 되돌리기)·`rollback` 경로를 시험했다. **기기에서는 아직 안 돌렸다**

### 모델 폴더 `/home/pi/.model` (260930~, 이미지당 1회)

**Pibo 이미지의 `/home/pi/.model` 을 그대로 넣는다**(구성·파일별 sha256 은 그 폴더의 `VERSION`, 만드는 법은 Pibo IMAGE.md
'파이썬 패키지 · 모델 폴더'). PiBrain 코드가 읽는 경로는 Pibo 의 부분집합이라 그대로 맞는다:
`tts/assets/{onnx,voice_styles}` · `object/ed-s-320.onnx` · `hand/*.task` · `face/{detection,age-gender,emotion,landmark,reid}`(261104 — 얼굴 찾기 0005·얼굴 구분 0095, `sudo bash system/fetch_models.sh` 로 넣는다(파이보와 같은 파일, 이미지 작업) **코드보다 먼저 넣을 것**) · `mask/mask.onnx`(261104 — 마스크 판별, HF `leeyunjai/edge-lab` 의 `mask/mask.onnx`).

- `stt/`(약 230MB)는 마이크가 있는 보드에서 쓴다(도구 [듣기]·음성 인식 블록, 261130). **지우지 말고 그대로 둔다**
- `object/` 에는 `ed-s-320.onnx` 하나만 있어야 한다(261026 에 예전 사물 인식 가중치·고지 파일을 지웠다)
- `llm/` 은 `general.gguf`·`themaker-ko.gguf`·`themaker-en.gguf`·`themaker-emotion.gguf`(감정, 261214)(**실제 파일**, 261106 — 판 이름은 `VERSION` 의 `llm/<이름>.gguf = …` 줄)를 템플릿 유닛 `llama-server@<이름>` 이 읽는다. 예전 `llm-model.gguf`·`llama-server.service` 는 261029 에 지웠다
- **모델 고르기용 템플릿 유닛(261029)** `/etc/systemd/system/llama-server@.service` 와 모델 파일(`general.gguf`·`themaker-ko.gguf`·`themaker-en.gguf`·`themaker-emotion.gguf`, 실제 파일)은
  파이보 리포 `IMAGE.md` '모델 고르기용 템플릿 유닛' 과 같다(유닛 내용 그대로, enable 안 함, 그 뒤 `daemon-reload`). CLAUDE.md '대화 모델 고르기' 참고

```bash
PY=/home/pi/.pyenv/bin/python3
cd /home/pi/.model
sed -n '/^## sha256/,$p' VERSION | tail -n +2 | sha256sum -c --quiet && echo "VERSION 과 같음"
ls -la /home/pi/.model/object/                   # ed-s-320.onnx 하나
sha256sum /home/pi/.model/object/ed-s-320.onnx   # 261116 8비트 판: c019e6d72168f916c1038ec0059656db851030c8fda261aa3b4c26fe806ba040
$PY -c "import numpy as np; from openpibo.vision_detect import Detect; print(Detect().detect_object(np.zeros((480,640,3),'uint8')))"
#   []
$PY -c "from openpibo.speech import SpeechOnDevice; SpeechOnDevice(); print('tts ok')"
```

### H/W 검수

카드를 뜨기 전에 기준 기기를 한 번 통과시킨다.
대문(`/`) [설정] → **[H/W 검수]** → 검수 페이지(50050). (261123 전엔 IDE 아래 상태 줄의 시리얼 클릭)
5항목(LCD · 스피커 · 카메라 · LED · 버튼)을 돌리고 인쇄하거나 PDF 로 저장한다.
파일명은 시리얼로 붙는다.

**검수 서버가 살아 있는 채로 카드를 뜨지 말 것.** 탭을 닫으면 내려가지만,
확실히 하려면 `pgrep -f test/test.py` 가 비어 있는지 본다.

### 소리 카드 — 마이크까지 여는 overlay (261130, 이미지당 1회)

마이크(I2S MEMS)가 있는 보드는 파이보와 같은 overlay 로 스피커와 마이크를 같이 연다. **마이크가 없는 보드에 넣어도 된다** — 스피커(MAX98357A)는 같은 I2S 로 그대로 나오고,
녹음 장치는 보이지만 소리가 없다(무음·잡음). 이미지는 이 하나로 맞춘다. 실측(fc1a8f31): 스피커 정상, 녹음 장치 `card 0: sndrpigooglevoi`, 음성 인식 받아 적음.

- 이 overlay 는 앰프 켜기 핀을 GPIO 출력으로 잡는다(GPIO16 으로 알고 있음 — overlay README 에 핀이 안 적혀 있어 **확인 필요**). PiBrain 은 앰프 켜기 핀이 없고 GPIO16 을 다른 데 쓰지 않는다(리포 코드 기준 — 회로도로 **확인 필요**)
- 소리는 채널 2(오른쪽)에만, 큰 DC(평균 약 -0.3)가 섞여 있다. 그래서 증폭(`Boost`)은 40% — 50% 에서도 최대 0.94 까지 갔다. 녹음 처리는 `Audio.record`, 음성 인식은 `SpeechToText.listen` 이 맡는다
- 옛 overlay(`max98357a`) 보드도 코드는 돈다 — `Audio.play` 는 두 카드 이름(`sndrpigooglevoi`·`MAX98357A`) 중 있는 것으로 음량을 맞추고, 녹음은 '마이크를 찾지 못했어요' 오류, 음성 인식은 빈 글자

```bash
T=$(date +%y%m%d%H%M)
sudo cp /boot/firmware/config.txt /boot/firmware/config.txt.bak-$T
sudo cp /etc/asound.conf /etc/asound.conf.bak-$T
sudo sed -i 's/^dtoverlay=max98357a$/dtoverlay=googlevoicehat-soundcard/' /boot/firmware/config.txt
grep -nE "googlevoicehat|max98357a" /boot/firmware/config.txt      # 주석 아닌 googlevoicehat 줄이 하나
grep -q "pcm.dmic_sv" /etc/asound.conf || sudo tee -a /etc/asound.conf >/dev/null <<'EOF'

# 마이크(I2S MEMS) — 파이보와 같은 이름. openpibo Audio.record·SpeechToText 가 plug:dmic_sv 를 연다
pcm.dmic_hw {
    type hw
    card sndrpigooglevoi
    channels 2
    format S32_LE
}
pcm.dmic_sv {
    type softvol
    slave.pcm dmic_hw
    control {
        name "Boost Capture Volume"
        card sndrpigooglevoi
    }
    min_dB -3.0
    max_dB 30.0
}
EOF
sudo sed -i 's/card 0$/card sndrpigooglevoi/' /etc/asound.conf   # 스피커 쪽도 번호(0) 대신 이름으로
grep -n "card " /etc/asound.conf                                 # 모두 sndrpigooglevoi
sudo reboot
# 재부팅 뒤
amixer -q -c sndrpigooglevoi sset Boost 40% && sudo alsactl store
arecord -l                                   # card 0: sndrpigooglevoi
```

`asound.conf` 는 카드를 **이름**(`sndrpigooglevoi`)으로 가리킨다 — 번호는 내장 오디오(`dtparam=audio`)·HDMI 오디오·USB 소리 장치를 켜거나 꽂으면 밀릴 수 있다(사용자, 261130). 옛 이미지는 스피커 쪽이 `card 0` 이었다

### USB 메모리 자동 마운트 — `/etc/fstab` (261102, 이미지당 1회)

리포에는 USB 를 붙이는 코드가 없다(`system/init` 맨 위 복구용 `/media/usb/update.zip` 검사는 이미 붙어 있다는 전제). 260624 이미지부터 자동으로 안 붙었다.
OS 설정으로 `/media/usb` 에 붙인다. 파이보 cd488e95 에서 exFAT 를 손으로 붙여 읽음 확인(커널 6.6.62, `exfat` 드라이버 있음 — 패키지 불필요).
**확인(261102):** 파이보 cd488e95 — 아래 줄로 `media-usb.automount`(`Loaded: /etc/fstab; generated`)가 생기고, 재부팅 뒤·부팅 때 `system/init` 의 `update.zip` 검사에서 붙음.
PiBrain fc1a8f31 — 원래 자동 마운트가 전혀 없었다(`usbmount`·fstab 줄·udev 규칙 없음, `sda1 exfat` 만 잡힘). 같은 줄을 넣는다

```bash
cat /etc/fstab                               # /media/usb 줄이 이미 있으면 넣지 말 것
sudo cp /etc/fstab /etc/fstab.bak
echo '/dev/sda1  /media/usb  auto  nofail,noauto,x-systemd.automount,x-systemd.device-timeout=3s,x-systemd.idle-timeout=60,uid=1000,gid=1000,umask=002  0  0' | sudo tee -a /etc/fstab
sudo mkdir -p /media/usb
sudo systemctl daemon-reload && sudo systemctl restart local-fs.target
ls /media/usb                                # 꽂혀 있으면 파일이 보인다
systemctl status media-usb.automount --no-pager | head -n 3   # Loaded: (/etc/fstab; generated)
sudo ln -sfn /media/usb /home/pi/usb         # IDE [파일] 에 usb 폴더로 보이게(IDE 는 /home/pi 위로 못 올라간다)
```

- `x-systemd.automount`: `/media/usb` 를 여는 순간 붙인다(부팅 뒤에 꽂아도 됨, `system/init` 의 `update.zip` 검사도 이때 붙음). `nofail`·`device-timeout=3s` 라 USB 가 없어도 부팅이 멈추지 않는다
- `idle-timeout=60`: 60초 안 쓰면 뗀다. 쓰는 중에 뽑으면 파일이 깨질 수 있다
- `uid=1000,gid=1000,umask=002`: `pi` 소유로 붙는다. **FAT32·exFAT 전용 옵션이라 ext4 메모리는 안 붙는다**
- `/dev/sda1` 기준 — USB 저장장치는 하나만 꽂는다고 전제. 특정 메모리만 쓰려면 `LABEL=<이름>` 으로
- 메모리는 MBR · 파티션 1개 · FAT32 또는 exFAT(4GB 넘는 파일은 exFAT)
- 되돌리기: `sudo cp /etc/fstab.bak /etc/fstab && sudo systemctl daemon-reload`
- IDE [파일] 의 `usb` 폴더 = `/home/pi/usb` 링크. USB 가 없으면 폴더는 보여도 비어 있다. 보호 목록 밖이라 학생이 USB 안 파일을 지울 수 있다
- **USB 파일 쓰는 법(261123)**: ① 서랍의 **[복사·옮기기]**(파일마다 복사 아이콘, 아래) ② `usb` 폴더의 `.py`/`.json` 을 바로 열어 실행(저장도 USB, 실행 위치도 그 폴더) ③ 블록은 폴더 칸을 '폴더 선택'(빈 값)으로 두고 이름 칸에 `/home/pi/usb/파일이름`(생성기가 `폴더 + 이름` 을 이어 붙인다, 확장자를 따로 고르는 블록은 확장자 빼고) ④ 파이썬은 경로 그대로. 서랍 [이름 바꾸기]는 `os.rename` 이라 USB↔SD 카드처럼 장치를 넘으면 실패한다. 블록 폴더 선택지에 `usb` 는 없다
- **서랍 [복사·옮기기](261123, 사용자 — 같은 날 '넣지 않기로' 를 바꿈)**: 파일·폴더 줄의 복사 아이콘 → 받을 폴더(code · myimage · myaudio · mymodel · usb, 고정 목록) → [복사](꽉 찬) / [옮기기](옅은, 지금 폴더면 막힘). `run_ide.py` 의 `copy_move`(socket `copy`·`move`, 스레드). 장치를 넘으면 복사 후 원본 지우기, 같은 장치의 옮기기는 `os.rename`. exFAT 는 권한·소유자를 못 바꿔 `shutil.copy2`·`copytree` 가 오류를 내므로 내용·시각만 옮긴다(`_copy_any`). SD 카드에 만든 것은 pi 소유. 같은 이름이면 `이름_1.확장자`. USB 가 안 꽂혀 있으면(`/media/usb` 가 SD 카드와 같은 장치) `err_copy_no_usb` — SD 카드의 빈 마운트 폴더에 쓰지 않는다. 실패하면 반쯤 만든 것을 지우고 원본은 그대로(공간 부족은 `err_copy_space`). 받을 폴더 자체(code·usb 링크 등)·보호 목록은 막는다. 확인(컨테이너, 가짜 /home/pi + tmpfs 를 USB 로): 두 리포 24/24, 화면 16/16(한/영 · 부드럽게/어둡게 · 1366/820). **실기기 확인 필요** — 실제 USB(exFAT)로 복사·옮기기, 큰 파일 시간
- **확인 필요:** 뽑았다 다시 꽂을 때 다시 붙는지, PiBrain 에 넣은 뒤 결과

### USB 로 업데이트·설정 — `update.zip` (261102, `system/init`)

USB 자동 마운트(위 절)가 있어야 한다. 부팅 때 `system/init`(rc.local) 이 `/media/usb/update.zip` 을 찾으면:

1. 화면(파이보 OLED · PiBrain LCD)에 `USB update / running...` (`system/msg_disp.py`, 영문만)
2. `/home/pi` 에 풀고(`unzip -o`, 덮어씀) **`/home/pi/_update` 를 root 로 실행** — 지난번 `_update` 는 먼저 지운다
3. 결과를 USB 의 `update.log` 에 덧붙인다(날짜·기기·버전, 출력, `== exit <코드>`)
4. `update.zip` → `update.done` 으로 이름을 바꾸고 화면에 `done` / `failed (코드)` → 5초 뒤 재부팅. 꽂아 둔 채여도 다시 안 돈다
   - 이름을 못 바꾸면(쓰기 막힌 USB) 재부팅하지 않고 정상 부팅을 잇는다(재부팅 반복 방지). 이때는 부팅마다 다시 돈다 — USB 를 뺄 것

`update.zip` 만들기: zip **맨 위**에 `_update`(bash 스크립트)를 두고, `/home/pi` 아래에 놓을 파일을 같은 상대 경로로 넣는다.

```bash
# 예: 해외(필리핀) 설정으로 바꾸기
cat > _update <<'X'
#!/bin/bash
bash /home/pi/openpibo-os/system/setup_country.sh PH --regdom=KR
X
zip update.zip _update          # USB(FAT32·exFAT) 맨 위에 update.zip 으로 복사
```

- **아무 USB 의 `_update` 나 root 로 돈다**(확인 파일 없음 — 261102 사용자 결정). 교실에서 USB 를 함부로 꽂지 않게 안내할 것
- 부팅 때 USB 가 3초(`device-timeout`) 안에 안 잡히면 이번 부팅은 건너뛴다 — 다시 재부팅
- 컨테이너에서 성공·`_update` 실패·`_update` 없음·꽂아 둔 채 재부팅·쓰기 막힌 USB 를 확인했다. **실기기 확인 필요**(화면 글자 위치 포함)

## 2. 뜨기 전 청소

이미지에 개인 정보와 기기별 상태가 딸려간다. 전원 끄기 전에 지운다.

**WiFi 설정(`/etc/NetworkManager/system-connections/`)은 지우지 않는다.**
출하 기본값이 사내 공유기(`pibo`)에 붙는 것이다. 지우면 기기가 AP 모드로만 뜬다.
`conwifi.sh` 가 새 WiFi 를 붙일 때 기존 것을 전부 지우고 새로 만들므로,
현장에서 교실 공유기를 설정하면 이 값은 자동으로 대체된다.

`psk` 는 평문으로 저장되고 배포되는 모든 기기에 들어간다. 의도한 것이다.

```bash
# 기기별 상태
sudo find /home/pi/code/ /home/pi/myimage/ /home/pi/myaudio/ /home/pi/mymodel/ -mindepth 1 -delete      # 숨은 파일(저장하다 만 .save-*)까지
sudo find /home/pi/examples/ -mindepth 1 -delete; sudo cp -r /home/pi/openpibo-os/examples/. /home/pi/examples/; sudo chown -R pi:pi /home/pi/examples   # 예제는 업데이트로 안 바뀐다 — 지금 판으로(261222)
sudo rm -rf /home/pi/.openpibo-os.old /home/pi/.openpibo-os.new      # 업데이트하다 남은 작업본(261222)
sudo rm -rf /home/pi/.npm /home/pi/openpibo-files/.git               # 용량
sudo rm -f  /home/pi/bench_*.json /home/pi/venv_backup_*.txt /home/pi/_update   # 실측 결과·패키지 백업 목록·지난 USB 업데이트 스크립트(261222)
unset HISTFILE; sudo bash -c 'rm -f /home/pi/.*_history /root/.*_history'      # 명령 기록(unset 은 끌 때 다시 적히지 않게). /root 의 * 는 root 셸에서만 풀린다(261223 — 전엔 /root/.python_history 가 남았다)
sudo rm -f  /tmp/pibrain_capture.jpg                                 # 검수 흔적
sudo find /home/pi/.kids -mindepth 1 -maxdepth 1 ! -name voice -exec rm -rf {} + 2>/dev/null   # 로봇 놀이 기록·재주·사진(미리 만든 목소리 voice/ 는 남긴다)
sudo rm -f  /home/pi/.pibo_style                                     # 화면 스타일 → 학습지(기본)
sudo rm -f  /home/pi/.pibo_volume                                    # 기본 소리 크기 → 80 (261202 — 다르게 납품할 때만: echo 60 | sudo tee /home/pi/.pibo_volume)
sudo rm -f  /home/pi/.pibo_voice                                     # 기본 목소리 → 여성 1
sudo rm -f  /home/pi/.tmp* /home/pi/tmp.mp3 /home/pi/capture.jpg    # 검수 중 남은 사진·말소리(.tmp_stt.wav — 받아쓰기한 목소리)
# 특성화고처럼 개발자 스타일로 납품할 때만: echo dev | sudo tee /home/pi/.pibo_style && sudo chown pi:pi /home/pi/.pibo_style   (261126 — CLAUDE.md '개발자 스타일')

# 로그
sudo journalctl --rotate && sudo journalctl --vacuum-time=1s

# 남아 있으면 안 되는 것들
ls -la /home/pi/.ssh/                 # 개인키가 있으면 지운다. known_hosts 도 사내 호스트가 남는다
ls -d  /home/pi/.git 2>/dev/null      # 있으면 지운다
grep -rIl "token\|password\|secret" /home/pi 2>/dev/null | head

# GitHub 토큰 — docs 를 기기에서 빌드해 푸시했다면 remote URL 에 박혀 있다
git -C /home/pi/openpibo-os remote -v
sudo git -C /home/pi/openpibo-os remote set-url origin https://github.com/themakerrobot/openpibo-os.pibrain.git
sudo git -C /home/pi/openpibo-os config --local --unset user.email 2>/dev/null
sudo git -C /home/pi/openpibo-os config --local --unset user.name  2>/dev/null
git -C /home/pi/openpibo-os remote -v       # 토큰이 없어야 한다

# 다 됐는지 한 번에 본다(261222) — 보기만 하고 아무것도 안 바꾼다. 'FAIL 0' 이 나온 뒤에 끈다. '확인' 줄은 값을 눈으로 볼 것
sudo /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/system/image_check.py
sudo /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/system/image_check.py --models   # 모델 파일까지(몇 분, 이미지를 뜰 때 한 번)

sudo shutdown -h now
```

**Raspberry Pi Imager 의 "OS 커스터마이즈" 를 쓴 카드는 기준 기기로 쓰지 말 것.**
`/boot/firmware/custom.toml`(구버전은 `firstrun.sh`)이 남아 있으면 첫 부팅에
`raspi-config nonint do_wifi_country` 를 다시 호출해서 `cmdline.txt` 의
`cfg80211.ieee80211_regdom` 값이 `PHPH` 처럼 덧붙는다.

```bash
ls -l /boot/firmware/custom.toml /boot/firmware/firstrun.sh   # 둘 다 없어야 한다
```

## 3. 카드 이미지로 뜨기 (Windows)

Win32DiskImager 나 Raspberry Pi Imager 의 읽기 기능으로 `C:\img\pibrain.img` 에 저장한다.
카드 전체 용량만큼 나온다(32GB 카드면 약 30GB).

## 4. PiShrink 로 줄이기 (WSL2)

1. 이미지 파일을 `C:\img\pibrain.img` 에 둔다 (경로는 예시)
2. WSL2 Ubuntu 가 없으면 관리자 PowerShell 에서 `wsl --install` 후 재부팅.
   이미 있으면 Ubuntu 실행
3. Ubuntu 터미널에 그대로 붙여넣는다

```bash
sudo apt update && sudo apt install -y parted e2fsprogs wget
cd /mnt/c/img
wget https://raw.githubusercontent.com/Drewsif/PiShrink/master/pishrink.sh
chmod +x pishrink.sh
sudo ./pishrink.sh pibrain.img pibrain_small.img
```

4. 몇 분 뒤 `C:\img\pibrain_small.img` 가 생긴다. 실제 사용량 크기다
5. Raspberry Pi Imager → **Use custom** → `pibrain_small.img` → 새 카드에 굽기.
   **"OS 커스터마이즈" 는 "설정 없음" 으로 둘 것** (2번 항목 참고)
6. 파이에서 첫 부팅 시 카드 전체 용량으로 자동 확장된다

PiShrink 는 `/etc/rc.local` 에 확장 스크립트를 심었다가 첫 부팅 후 원래대로 되돌린다.
구운 카드로 부팅한 뒤 원복됐는지 확인한다.

## 5. 구운 카드 검증

구운 카드로 처음 켜서 재부팅까지 끝난 뒤, 뜨기 전과 같은 점검을 한 번 더 돌린다(261222):
`sudo /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/system/image_check.py` → `FAIL 0`, 전체 용량이 카드 크기인지. 아래는 손으로 볼 때.

```bash
echo "===== 배포본 ====="
cd /home/pi/openpibo-os
git describe --tags
cat /home/pi/.OS_VERSION
head -n1 ide/static/ko2en.js tools/static/ko2en.js classifier/static/ko2en.js
                                                               # global 은 셋 다 const blang = 'en';
/home/pi/.pyenv/bin/python3 -c "import openpibo; print(openpibo.__version__, openpibo.__file__)"
                                                               # 경로가 /home/pi/openpibo-os/openpibo/ 여야 한다
ls -l system/hotspot.sh system/conwifi.sh system/setup_country.sh \
      system/setup_openpibo_src.sh system/booting.py system/init test/test
ls /home/pi/examples/                                          # main 11개 / global 10개 (collect.json 없음(+ dev_*.py 4개))

echo "===== 서비스 ====="
systemctl is-active ide booting                                # active active
systemctl is-active tools classify 'llama-server@*'            # 전부 inactive 가 정상(대화 모델은 템플릿 유닛)
pgrep -f test/test.py                                          # 비어 있어야 한다
curl -s -o /dev/null -w "ide:%{http_code}\n" http://localhost/
curl -s http://localhost:8080/wifi_scan | head -c 200; echo

echo "===== 시스템 ====="
hostname                                                       # 시리얼 8자리
df -h / | tail -1                                              # 카드 용량으로 확장됐는지
timedatectl | grep -i "time zone"
grep -o 'cfg80211\.ieee80211_regdom=[A-Za-z]*' /boot/firmware/cmdline.txt   # =XX 한 줄만
# cat 으로 보지 말 것. 이 파일은 끝 개행이 없어서 바로 뒤에 돌린 명령의
# 출력이 같은 줄에 붙는다 (=MY 인데 =MYMY 로 보인다)
sudo raspi-config nonint get_wifi_country                      # 국가코드
iw reg get | grep country | head -2                            # 접속한 AP 가 덮어쓸 수 있다
head -13 /etc/rc.local | tail -1                               # system/init 호출 (PiShrink 원복 확인)
ls -l /boot/firmware/custom.toml /boot/firmware/firstrun.sh 2>&1   # 둘 다 없어야 한다

echo "===== 장치 ====="
ls -l /dev/ttyGS0 /dev/video0
dmesg | grep -iE "error|fail" | tail
```

`/dev/ttyGS0` 는 USB gadget serial 이다 (`system/uart_ctrl.py` 가 1000000 baud 로 연다).
`openpibo/usb_uart.py` 의 기본값 `/dev/ttyUSB0` 은 사용자가 USB 장치를 붙였을 때 쓰는 별개 경로다.

LCD·LED·버튼·카메라는 파일 존재만으로는 알 수 없다(마이크는 보드에 따라 — '소리 카드' 절).
**1번 항목의 H/W 검수를 통과했는지로 판단한다.**
