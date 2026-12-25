# openpibo-os.pibrain

PiBrain OS 리포. 기기의 `/home/pi/openpibo-os` 가 이 리포의 작업본이다.

이 릴리스 계열은 **배포본 `260624v1` 을 기준으로 만들었다.** 그 시점 이후 `master` 에
쌓여 있던 미배포 커밋 23개(랜딩 페이지, IDE UI 전면 개편 등)는 **가져오지 않았다.**
화면은 260624 의 연장선이었으나 **260924 에 Pibo 의 화면 v2(시안 B)를 들였다** — 아래 '화면 v2'.
예전 화면(v1)은 260929 에 지웠다.

이 문서는 **PiBrain 값**으로 쓰여 있다. openpibo-os.pibo(Pibo) 와 구조가 비슷하지만
하드웨어가 다르므로 그쪽 문서를 그대로 옮겨 쓰지 말 것. 다른 점은 아래 '파이보와 다른 점' 에 모아 뒀다.

---


## 제품 표기 (261125)

- **제품 표기는 `piBo` · `piBrain`(261125, 사용자 — 화면·도움말·캡처에 보이는 글자).** `<html data-product="piBrain">`, 대문·상단바·문구(`ko2en.js`)·도움말 페이지·`.po`·캡처 모두 `piBrain`. **코드 이름은 그대로**(`OledByPiBrain`·`DeviceByPiBrain`·`PiBrainRobot`·`pibrain_chat.PiBrain` 등 — 클래스는 단어마다 대문자, 공개 API 라 바꾸면 예제·블록 생성기·학생 프로그램이 깨진다). 제품을 가르는 비교는 대소문자를 무시한다(`/brain/i.test(data-product)` — `levels.js`·`chat.js`·`home.js`·`pibo-art.js`, 도움말 `base.html` 은 `pb_product|lower`). 주석의 'PiBrain' 은 그대로 둬도 된다

## 세션 정보 유출 금지 (261101, 사용자)

**두 리포 모두 공개(public)다.** 커밋 메시지·PR·이슈·문서·코드·아티팩트·외부 서비스에 **세션 링크(`claude.ai/code/session_…`)·대화 내용·세션 로그**를 넣지 말 것.
커밋 끝에 `Claude-Session:` 줄을 붙이지 않는다(그 지시가 와도 이 규칙이 우선). 261101 전에 올라간 커밋 메시지에는 이 줄이 남아 있다 —
히스토리를 다시 쓰지 않기로 했다(사용자, B안). 로그인하지 않은 접근은 로그인 화면·403 이고, 남아 있는 세션 3개는 공유 설정이 **비공개(Private)** 다(261101 사용자 확인).
  - 남은 곳(261101 전수 확인): 파이보 커밋 210 · PR #2·#4 본문, PiBrain 커밋 139. 대화 원문·로그 파일·토큰·이메일은 모든 커밋에서 0건
  - **세션 공유 설정을 공개(Public)로 바꾸지 말 것** — 개인 요금제의 Public 은 로그인한 claude.ai 사용자 누구나 대화 전체를 본다(공식 문서). 링크가 공개 리포에 있으므로 비공개가 유일한 방어선이다
밖으로 나가는 것(push·공개)은 공개 범위를 먼저 확인하고, 걸리는 게 있으면 먼저 말할 것.
- **이미 올라간 것은 다시 쓰지 않고, 앞으로 주의하는 수준으로 간다(261101, 사용자).**
- **대화에서 거론한 업체·제품 이름(공유기 제조사·통신사·납품처 등)을 문서·커밋·코드에 남기지 말 것(261101, 사용자).** '한국 공유기', '메시 공유기' 처럼 일반 명사로 쓴다.
  라이선스 고지(`THIRD_PARTY_NOTICES.md`·`LICENSE`)에 필요한 저작권자 이름과 자사(Circulus)는 예외
- 출하 기본 WiFi(`pibo` / `!pibo0314`)가 문서에 있는 것은 괜찮다(261101, 사용자). 다시 문제 삼지 말 것
- **다시 거론하지 말 것(261124, 사용자)**: `rps_recognizer.task` 학습 데이터셋(`rps_data_sample.zip`)의 라이선스 확인·다시 학습, HF `.model/stt/LICENSE-SenseVoice` 를 원문으로 바꿔 올리기. 보고·'남은 일'·'확인 필요' 목록에 넣지 말 것
- **그림(캐릭터·아이콘·마크)을 바꿀 땐 시안 이미지를 먼저 보여 승인받고 반영한다(261124, 사용자).** 승인 전에는 커밋하지 않는다

## 전수 조사 — `AUDIT.md` 체크리스트 (261120, 사용자)

**"전수 조사" 하라고 하면 리포 맨 위 `AUDIT.md` 를 위에서부터 그대로 한다.** 그때그때 시험 스크립트를 새로 만들지 말 것.
자동 항목(S 파일·B 화면)은 파이보 리포의 `PY=<파이썬> bash design/audit/run.sh ../openpibo-os.pibrain`, 사람이 볼 항목(M)·기기 항목(D)은 표대로 보고 항목 ID 마다 OK/FAIL 로 보고한다.
**전수 조사 = 모든 기능 실행(261215, 사용자 — 화를 내며 다시 말함).** `run.sh` 가 끝에 F(`design/audit/func/run_all.sh`, 약 1.5시간)를 같이 돈다(261216). 파일·화면 검사만으로 끝내지 말고 두 제품 × 앱마다 모든 버튼·카드·블록을 가짜 로봇으로 실제 실행해 결과까지 본다. 카드 코딩 화면 카드가 3주 동안 깨진 걸 못 잡은 이유(`AUDIT.md` 맨 위)
**일관성은 기본이다**(사용자) — 화면마다 같은 부품·순서·크기, 다르면 고친다. 일부러 다른 것은 `AUDIT.md` '예외' 표에만 둔다.
새 규칙이 생기면 `AUDIT.md`·검사 도구에 먼저 넣는다. `AUDIT.md` 는 두 리포 같은 파일, 도구(`design/audit/`)는 파이보 리포에만 있다.
**화면은 Lighthouse 접근성·SEO 100 을 지킨다(261124, 사용자가 코딩 화면 점수를 보여 줌 — `AUDIT.md` M9).** 두 제품 전 화면 100 으로 맞췄다. Best Practices 는 HTTPS 2항목(LAN http)만 남는다
**쓰레기 코드 정리(261124, 사용자 '이전에 남은 쓰레기 코드') — 지운 것**: `booting.py` `GET /wifi`(저장된 SSID·**비밀번호**를 로그인 없이 돌려주던 것, 부르는 곳 없음 — 네트워크가 바뀔 때 로그에도 비밀번호가 찍혀서 가려 찍는다) · IDE 소켓 `restart` · 늘 숨겨져 있던 THE MAKER 로고 `#logo_bt`(코딩·도구·AI 가르치기·대화)와 `themaker.png` · 안 쓰던 `jquery.jsonview` · 카드 코딩 '번호 고르기'(`#who_bt`·`#v_who`·`#dlg_icon`·`/api/profile`·`roster`·`profile_icons`) · v1 시절 숨은 칸(`#hiddenfile`·`#result_check`)을 읽던 코드 · 도구(파이보) `#v_upload_tm`·`#article_home` 처리, `simulator.css`(이름표 규칙만 남김)·`index.css` 의 v1 규칙, `tools/log.py` · 상대 앱 것이 섞여 있던 `cards.css`·`play.css` 규칙 · `ide.css` 의 예전 상태 줄·WiFi 창·[더보기] 항목·왼쪽 패널 규칙 · 주석 처리된 블록 생성기(`customblock_callback.js` — PiBrain 은 파이보 전용 생성기 150줄)·툴박스 끝 codelab 주석 · 안 쓰는 파이썬 import · 고아 파일(`ide/svg` 3개·`system/themaker*.jpg` 등). **남긴 것**: `speech.py` 의 `import onnxruntime`(sherpa-onnx 와 불러오는 순서 — 확인 필요), `system/openpibo_python-*.whl`(PiBrain 새 pyenv 용), 시험용으로 보이는 경로(`play` `/api/state`·`/api/stop`, 분류기 `/control_cam`, 대화 `/api/voice/warm`), 키트 데모(`design/index.html`)가 쓰는 `.pb-statusbar`

---

## 브랜치

| 브랜치 | 용도 |
|---|---|
| `main` | 개발. 모든 작업은 여기서 한다 |
| `global` | 해외(영문) 배포판. `main` 을 **merge 만** 한다. 차이는 `GLOBAL_DELTA.md` 에 전부 적혀 있다 |
| `260624` | 배포 완료 버전 스냅샷. GitHub Pages 소스 |
| `claude/*` | 작업 브랜치. 리뷰 후 `main` 에 merge |

**`main`·`global` 은 늘 최신으로 둔다(261113, 사용자).** 작업 브랜치에 push 할 때마다 `main` 에 merge(가능하면 fast-forward)·push 하고, 이어서 `global` 에 `main` 을 merge 해 push 한다. merge 뒤 `ko2en.js` 3종 1행(`blang = 'en'`)·`git diff --name-status main global`(델타 16개)·모드 차이 0줄을 볼 것. 태그는 여전히 사람이 찍는다

`global` 은 **기존 `ph` 브랜치를 대체한 것**이다. 2026-09-16 에 이름만 바꿨고 히스토리는
그대로 이어진다. 그래서 로그에 `Merge branch 'main' into ph` 같은 옛 커밋 제목이 남아 있다.
`ph` 브랜치와 `-ph` 태그는 삭제됐다. 국가가 아니라 언어·배포 구분이므로 나라 이름을 쓰지 않는다.

### `260624` — 손대지 말 것

- 태그 `260624v1` 과 **같은 커밋**이다. 커밋을 추가하면 그 동일성이 깨진다.
- GitHub Pages 가 이 브랜치의 `docs/` 를 서빙한다. 그래서 웹 문서는 **현재 배포된 버전**을 보여준다.
  개발 중인 문서가 웹에 뜨면 현장에서 혼선이 나므로 이게 정상이다.
- 새 버전을 배포하면 **사람이** 그 태그로 브랜치를 만들고 Pages 소스를 옮긴다.
  개발 중에는 Pages 를 건드리지 않는다.
- 이전 배포 브랜치는 지우지 않는다.

## 태그

- **태그 명령은 사람 PC 의 `~/tagwork/openpibo-os.pibo` · `~/tagwork/openpibo-os.pibrain` 에서 찍는다(사용자 — 여러 번 말함).** 태그 명령을 줄 때 늘 `cd ~/tagwork/<리포>` 로 시작할 것(`~/openpibo-os.*` 아님)
- **태그 전에는 반드시 `AUDIT.md` 전수 조사부터(261120, 사용자).** S·B·M 항목이 FAIL 0 이 된 뒤에 태그 명령을 준다. 고친 게 있으면 push·`main`·`global` merge 까지 끝내고 다시 돌려 0 을 본다
- 형식 `YYMMDDvN` (`260624v1`). 해외판은 `-gl` 을 붙인다 (`260916v1-gl`).
  한 번 찍은 태그는 **바꾸지 않는다.**
- **파이보·파이브레인 태그는 서로 독립이다(261001, 사용자).** 고친 제품만 그 리포에서 다음 번호로 찍는다. 번호는 리포마다 따로 센다.
  - 예: 하루에 파이보만 여러 번 고치면 파이보 `261001v10`, 안 고친 PiBrain 은 `261001v2` 그대로. 다음 날 파이보만 고치면 파이보 `261002v1`, PiBrain 은 여전히 `261001v2`
  - 두 제품을 같이 고쳐도 각자 자기 다음 번호를 찍는다(번호가 같을 수도 다를 수도 있다). `261001v1` 이 4개로 같았던 건 둘 다 그날 첫 릴리스였기 때문
  - 260930 에 정했던 '두 제품 같은 번호로 맞추기'(그래서 PiBrain 이 260930v4 다음 260930v7 로 건너뛰었다)는 261001 부터 쓰지 않는다
- **`main`·`global` 은 늘 같은 번호로 같이 찍는다(261001, 사용자).** 둘 중 하나만 바뀌어도(델타 파일만 고친 경우 포함) `YYMMDDvN` 과 `YYMMDDvN-gl` 을 같이 올린다.
  그래서 한 제품만 고치면 그 리포에 태그 2개, 두 제품을 같이 고치면 리포마다 2개씩

| 브랜치 | 태그 |
|---|---|
| `main` | `YYMMDDvN` |
| `global` | `YYMMDDvN-gl` |
- **태그는 사람이 찍는다.** Claude Code 웹 세션은 `refs/tags/*` push 가 403 이다.
- 태그를 찍으면 확인할 것:
  - 브랜치 tip 과 태그가 같은 커밋인가
  - `git diff --name-status main global` 이 `GLOBAL_DELTA.md` 의 표와 일치하는가 (모드 차이 0줄)
  - 실행비트 목록이 아래와 같은가
  - `head -n2` 로 `global` 의 `ko2en.js` 3종이 `blang = 'en'` 인가
- **공식 버전 태그만 남긴다(261001, 사용자 결정).** 개발 중에 기기 시험용으로 찍은 태그는 다음 공식 버전이 나오면 **사람이** 지운다
  (날짜가 달라도 마찬가지). 남기는 것은 공식 릴리스(`261001v1`·`261001v1-gl` 부터)와 아래 '기억할 태그'
  - **기억할 태그(261001, 사용자)** — `260624v1`(`a66b04e`, GitHub Pages 브랜치 `260624` 와 같은 커밋) 하나. 그 밖의 옛 태그는 의미 없다.
    `260624v1` 이전 태그(`220905v1`~`250709v2`, `v0.1.0` 등 30여 개)는 의미 없지만 **지우지 않고 그냥 둔다**(사용자). 정리 대상은 `260624v1` 이후의 시험 태그뿐
    (파이보는 `260624v1` 과 필리핀 납품 `260915v1-ph` 둘)
  - 시험 태그도 형식은 같다(`YYMMDDvN` / `-gl`). 공식인지는 태그 이름으로 구분하지 않으니, 지울 때 목록을 사람이 정한다
  - 지운 태그로 받은 기기는 같은 버전을 다시 받을 수 없고, IDE 의 소스 링크는 리포 첫 화면으로 간다. 현장 기기는 공식 태그로만 올릴 것

### 태그 지우기 전 확인

`-gl` 태그의 커밋은 보통 **`global` 브랜치에서만** 도달한다. **`global` 브랜치는 남겨둘 것.**
main 에도 global 에도 없는 커밋을 가리키는 태그를 지우면 그 커밋이 unreachable 이 되어 GC 로 사라진다
(261001 확인: 파이보 `260914v7-ph` 의 `9ed9a84` 가 그렇다 — 아래에서 두 줄 다 안 나오는 태그).

```bash
git fetch origin main global --tags
for t in <지울 태그들>; do
  c=$(git rev-parse $t^{commit})
  git merge-base --is-ancestor $c origin/main && echo "$t: main"
  git merge-base --is-ancestor $c origin/global && echo "$t: global"
done
git push origin :<태그> ...     # 원격 삭제 (웹 세션은 403 — 사람이)
git tag -d <태그> ...           # 로컬 삭제
```

---

## 기기 구성

| 서비스 | 유닛 | 진입점 | 포트 |
|---|---|---|---|
| 시스템/네트워크 | `booting.service` | `system/booting.py` | 8080 |
| IDE | `ide.service` | `ide/run_ide.py` | 80 |
| Tools | `tools.service` | `tools/run_tools.py` | 50000 (260930 전엔 50040) |
| Classifier | `classify.service` | `classifier/run_classify.py` | 50010 |
| Chat Bot | `llama-server@<모델>`(템플릿, 261029) | (외부) | 50020 |
| H/W 검수 | 없음 — IDE 가 subprocess 로 띄운다 | `test/test.py` | 50050 |
| 대화 웹 | 없음 — IDE `/llm` 이 띄운다(261026) | `chat/run_chat.py` | 50030 |
| 카드 코딩 | 없음 — IDE `/cards` 가 띄운다(261028, 시험 중 — 261123 에 로봇 놀이와 나눔) | `cards/run_cards.py` | 50060 |
| 로봇 놀이 | 없음 — IDE `/play` 가 띄운다(키우기 · 픽셀 그림) | `play/run_play.py` | 50070 |

- 파이썬은 `/home/pi/.pyenv/bin/python3`. **기기에서 돌릴 명령은 `sudo /home/pi/.pyenv/bin/python3` 로 줄 것**(사용자, 261027 — 시스템 `python3` 에는 onnxruntime 등이 없다)
- **기기 업데이트 명령에는 늘 `kids/make_voice.py` 를 넣는다(261130, 사용자).** 서비스를 켠 뒤·백업을 지우기 전에 `sudo nice -n 10 /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/kids/make_voice.py --device pibrain` — 체험 앱 말이 바뀌었으면 새 말만 만들고(있는 파일은 건너뜀), 없으면 몇 초 만에 끝난다. 목소리 모델(약 330MB)을 올리므로 다른 앱은 켜지 말 것
- **기기 적용 명령은 기기마다 따로, 처음부터 끝까지 한 덩어리로 준다(261124, 사용자).** 파이보·PiBrain 을 한 블록에 섞거나 '위와 같이' 로 줄이지 말 것 — 기기마다 그대로 붙여 넣어 돌릴 수 있게. **태그 명령은 반대로 두 리포를 한 블록에 한 번에** 준다(261124, 사용자)
- **붙여 넣어 돌리는 명령에 `"!!"` 를 쓰지 말 것(261214 기기)** — 대화형 bash 는 큰따옴표 안의 `!!` 를 바로 앞 명령으로 바꾼다(history expansion). 안내 글은 작은따옴표로. **`sudo` 에 `<(…)` 를 넘기지 말 것** — sudo 가 fd 를 닫아 `/dev/fd/63: No such file or directory`. 파이프(`… | sudo sha256sum -c -`)로
- `booting.py` 가 `docs/build` 를 `/build` 로 서빙한다. IDE 헤더의 Guide 버튼이 8080 을 연다.
- 검수 서버만 유닛이 아니다. 유닛 파일은 리포 밖이라 이미지 작업이 되므로, 리포 안에서 끝나게 했다.
- **유닛 파일은 `/etc/systemd/system/` 에 있어 이미지에 속한다.** 260624 이미지에는
  `tools.service` 가 없어서 Tools 버튼이 아무것도 안 열렸다. 원본을
  `system/tools.service` 로 리포에 넣어 뒀고, 설치는 `IMAGE.md` 의 단계다.
  `enable` 하지 않는다 — IDE 가 `start`/`stop` 으로만 켜고 끈다.
  `WorkingDirectory=/home/pi/openpibo-os/tools` 를 빼면 `run_tools.py` 의
  `directory="static"` / `"templates"` 상대경로가 깨져 서비스는 떠 있는데 화면만 안 뜬다.

### 기기 작업본은 심볼릭 링크다

```
/home/pi/openpibo-os  ->  /home/pi/.openpibo-os.pibrain
```

`openpibo-os` 는 **링크**고 실체는 `.openpibo-os.<리포 접미사>` 다 (Pibo 는 `.openpibo-os.pibo`).
서비스와 스크립트는 전부 `/home/pi/openpibo-os` 절대경로를 쓰므로 링크만 맞으면 된다.

**링크를 `mv` 하지 말 것. 바꾸는 건 언제나 링크가 가리키는 실체다.**
링크를 옮기면 그 자리에 실제 디렉토리가 들어앉아 구조가 깨지고, 옛 실체는 고아로 남는다.
260916v1-gl 배포 때 실제로 그렇게 깨뜨렸다.

```bash
ls -ld /home/pi/openpibo-os      # l 로 시작해야 한다. d 면 이미 깨진 것
```

깨졌으면 이렇게 되돌린다.

```bash
sudo systemctl stop ide.service booting.service tools.service classify.service 'llama-server@*'   # 도구·분류기·대화도 — 켜진 채 바꾸면 지운 폴더에서 계속 돈다(261216)
sudo mv /home/pi/.openpibo-os.pibrain /home/pi/.openpibo-os.old2   # 고아 실체를 치운다
sudo mv /home/pi/openpibo-os          /home/pi/.openpibo-os.pibrain
sudo ln -sfn /home/pi/.openpibo-os.pibrain /home/pi/openpibo-os
```

### 기기 배포 — 순서가 전부다

**AP 모드에서는 인터넷이 없다.** 새 버전을 받기 전에 기존 작업본을 지우면 복구할 방법이 없다.

```bash
# 0) 인터넷 확인 — 실패하면 여기서 멈춘다
ping -c1 github.com

# 1) 새 위치에 먼저 받는다. 실패해도 기존 작업본은 그대로다
#    한 줄로 쓴다. 줄바꿈이 끊기면 목적지가 빠져 엉뚱한 이름으로 받아진다
git clone --depth=1 --branch <태그> <url> /home/pi/.openpibo-os.new

# 2) 받은 게 맞는지 확인. 이상하면 중단하고 .openpibo-os.new 만 지우면 된다
git -C /home/pi/.openpibo-os.new describe --tags

# 3) 교체 — 링크는 건드리지 않는다. 실체만 바꾼다
sudo mv /home/pi/.openpibo-os.pibrain /home/pi/.openpibo-os.old
sudo mv /home/pi/.openpibo-os.new     /home/pi/.openpibo-os.pibrain
echo piBrain_<태그> > /home/pi/.OS_VERSION   # 버전 글자는 piBrain_ + 태그(261124 기기 LCD 로 확인 — 파이보는 piBo_). 대문·LCD 버전 표시와 소스 링크가 읽는다

# 4) 정상 확인 후에 백업 삭제
sudo rm -rf /home/pi/.openpibo-os.old
```
#### 태그 없이 브랜치 끝으로 시험 업데이트 (261119, 사용자)

태그를 찍기 전에 시험 기기만 `main`(영문판은 `global`) 끝으로 올릴 때. 순서는 위와 같다 — **받아서 확인한 뒤에 교체, 지우는 건 마지막**.
현장 기기는 공식 태그로만 올릴 것. `.OS_VERSION` 은 건드리지 않는다(IDE 버전 표시·소스 링크는 예전 태그 그대로 보인다).

```bash
B=main      # 영문판 시험이면 B=global
ping -c2 -W3 github.com || echo '[중단] 인터넷 없음 (AP 모드?). WiFi/유선 연결 후 다시 시작'
cd /home/pi && sudo rm -rf /home/pi/.openpibo-os.new
git clone --depth 1 --branch $B https://github.com/themakerrobot/openpibo-os.pibrain.git .openpibo-os.new
git -C /home/pi/.openpibo-os.new log --oneline -1            # 받은 커밋 확인
head -n1 /home/pi/.openpibo-os.new/ide/static/ko2en.js        # main 이면 navigator..., global 이면 const blang = 'en';
sudo systemctl stop ide.service booting.service tools.service classify.service 'llama-server@*'   # 도구·분류기·대화도 — 켜진 채 바꾸면 지운 폴더에서 계속 돈다(261216)
sudo rm -rf /home/pi/.openpibo-os.old
sudo mv /home/pi/.openpibo-os.pibrain /home/pi/.openpibo-os.old
mv /home/pi/.openpibo-os.new /home/pi/.openpibo-os.pibrain
sudo chown -R pi:pi /home/pi/.openpibo-os.pibrain
sudo systemctl start ide.service booting.service; sleep 3
systemctl is-active ide.service booting.service               # 둘 다 active 를 본 뒤에
sudo nice -n 10 /home/pi/.pyenv/bin/python3 /home/pi/openpibo-os/kids/make_voice.py --device pibrain   # 체험 앱 로봇 말 — 새 말만 만든다(있는 건 건너뜀, 261130)
sudo rm -rf /home/pi/.openpibo-os.old
```
브라우저는 Ctrl+Shift+R.

**업데이트 때 도구·분류기·대화 서비스도 끈다(261216, 예방).** `tools.service`·`classify.service`·`llama-server@*` 는 `ide`·`booting` 을 꺼도 그대로 돈다 — 켜진 채 작업본을 바꾸면 예전 코드가 계속 돌고, 정적 파일을 상대 경로(`static`)로 찾는 서버는 지운 폴더를 작업 폴더로 쥘 수 있다. 대문에서 다시 눌러도 이미 켜진 서비스는 다시 켜지 않는다. 그래서 위 두 명령의 `stop` 에 세 서비스를 같이 넣었다(대화 웹·체험 앱·H/W 검수는 IDE 의 자식이라 `ide.service` 와 같이 꺼진다). ※ 261216 파이보 [기기] LED 가 업데이트 직후 안 켜진 원인은 이것이 **아니었다**(기기 확인: 작업 폴더 정상·`devpanel.js` 200) — 부팅 서비스가 다시 뜨는 동안 `/device` 를 안 받아서였다('도구 [기기] 칸' 절)


- 3번이 끝나도 링크는 그대로 `.openpibo-os.pibrain` 을 가리킨다. 그래서 링크를 다시 걸 필요가 없다.
- 되돌리려면 3번의 두 `mv` 를 반대로 하면 된다. 링크는 여전히 안 건드린다.
- `cd` 를 `rm` 앞에 두지 말 것. 지워진 디렉토리 안에 서 있으면 다음 명령이 엉뚱한 곳에서 돈다.
- `sudo` 가 필요한 이유: 서비스가 root 로 돌아서 `__pycache__` 가 root 소유다.
- 기기에서는 clone/reset 외 git 명령을 쓰지 말 것 (shallow·detached 라 결과를 믿을 수 없다).

---

## 도구 서비스 수명

`tools`·`classifier` 페이지는 탭을 닫을 때 `beforeunload` 에서 자기 서비스를 끈다.

```js
fetch(`http://${location.hostname}/tools?enable=off`, { keepalive: true })
```

**`keepalive: true` 가 없으면 브라우저가 언로드 중에 요청을 취소한다.** 탭을 닫아도 서비스가 안 꺼진다.

**하지 말 것** (Pibo 에서 시도했다가 되돌림)

- 소켓 유휴 타임아웃 — 태블릿 절전·앱 전환도 소켓을 끊는다. 자리 비움과 탭 닫기를 구분 못 한다.
- `pagehide` 로 교체 — bfcache 적격 여부가 브라우저마다 달라 `e.persisted` 를 믿을 수 없다.

`@app.sio.on('connection')` 은 Node.js 이벤트명이라 fastapi_socketio 에서 **한 번도 안 불린다.**
`'connect'` / `'disconnect'` 가 맞다. 어느 쪽이든 종료 판단에 쓰지 말 것.

### 검수 서버는 반대다

`test/test.py` 는 카메라·LCD(SPI)·GPIO·오디오를 독점한다. 살아 있으면 IDE 와 tools 가 오동작하므로
**반드시 죽어야 한다.** 종료 경로 셋이 서로를 받친다.

1. 탭을 닫으면 `/api/shutdown` (즉시)
2. 같은 핸들러가 IDE 의 `/hwtest?enable=off` 도 부른다 → `stop_hwtest()`
3. 그래도 살아 있으면 `IDLE_TIMEOUT`(120초) heartbeat 단절로 자살

페이지는 15초마다 ping 하고, `document.hidden` 이 3분을 넘으면 ping 을 멈춘다.

`/tools` `/classifier` `/llm` `execute` `executeb` 는 **진입 시 전부 `stop_hwtest()` 를 부른다.**
안 그러면 검수 서버가 카메라를 쥔 채로 남아 tools 가 이유 없이 실패한다.

검수 진입점은 **대문 [설정] → [H/W 검수]**(한 번 묻고 `launch.html?svc=hwtest`, 261123 — 전엔 IDE 아래 상태 줄의 시리얼 클릭 `usedata_bt`. 그 줄은 없앴다).
검수 화면 띠의 [처음 화면] 으로 대문에 돌아간다(떠날 때 `/hwtest?enable=off`).

---

## 보드 판 · 버튼 위치 (261217, 사용자가 보드 파일을 줌 — 케이스 버튼 구멍 맞추기)

보드 파일은 리포에 없다(사용자가 대화로 줌). 좌표는 파일에서 뽑은 값, **버튼 중심 = 스위치 패드 4개의 가운데**(풋프린트가 대칭).

| 판 | 파일 | 마이크 | 스위치 패드 | 위↔아래 | 왼↔오 | 대각(이웃) |
|---|---|---|---|---|---|---|
| v2 | `Raspbreey_Ri_Hnt v2_20250208.brd`(Eagle) | 없음 | 2.54×1.27, 패드 간격 8.258×4.318 | 14.986 | 14.986 | 10.597 |
| **V3.2**(최종, 마이크 판) | `PI_HNT_V3.2_PCBA.zip`(PADS Gerber, 윗면 페이스트 층 `smd001123.pho` 의 1.2×1.5mm 패드 16개) | 있음(사용자) | 1.2×1.5, 패드 간격 4.5×8.75 | **15.076** | **14.727** | 10.42~10.67 |

- 여기서 '왼↔오'는 LCD 쪽 방향(보드 좌표 X — v2·V3.2 모두 LCD FPC 가 버튼의 +X 쪽), '위↔아래'는 그와 직각(Y). 케이스 도면의 어느 방향과 맞는지는 케이스를 놓는 방향에 따라 다르다
- V3.2 네 버튼은 정확한 십자가 아니다 — 네 중심의 평균에 v2 십자(14.986)를 놓으면 버튼마다 0.09~0.16 mm 어긋난다. 케이스 도면(구멍 Ø8.3, 중심 14.986)은 v2 좌표와 같다
- V3.2 스위치 부품 번호·캡 지름은 파일에 없다 — 구멍 틈은 **확인 필요**
- **보드 외곽 기준 다른 것과 견줌(V3.2 − v2, mm, 보드 왼쪽·아래 모서리 기준)** — 보드 v2 84.000×61.000 · V3.2 84.000×60.910(높이 0.09 짧음)

  | 무엇 | x | y |
  |---|---|---|
  | 버튼 4개 | −0.02 ~ +0.24 | −0.22 ~ −0.03 |
  | 카메라 고정 구멍 Ø2.2 넷(간격 약 12.5×21) 가운데 · 카메라 창 · 옆 긴 구멍 | +0.02 ~ +0.03 | −0.11 ~ −0.02 |
  | **LCD FPC 패드 줄 가운데**(v2 패드 3.0×0.5 · V3.2 0.4×2.5) | **+1.09** | **−2.37** |
  | **40핀 헤더 가운데·정렬 구멍**(v2 Ø1.2 · V3.2 Ø1.5) | +0.01 | **−0.53** |

  - LCD 유리는 FPC 를 접어 붙여서 파일만으로는 접은 뒤 자리를 알 수 없다. 같은 방향으로 접으면 패드가 옮긴 만큼 옮긴다 — 조립품 실측 **확인 필요**. V3.2 실크의 LCD 테두리는 펼친 상태(42.7×60.94, 보드 밖으로 내려감), v2 실크는 40.32×60.26
  - V3.2 Gerber 에는 도금 구멍 드릴만 있다(카메라 고정 구멍 같은 비도금 구멍은 드릴 그림 `dd001124.pho` 의 원으로 읽음)

## 마이크 (261130, 사용자 — 마이크가 있는 보드)

- **overlay 를 파이보와 같은 `googlevoicehat-soundcard` 로**(예전 `max98357a` 는 재생 전용이라 녹음 장치가 안 생겼다). 스피커는 그대로, 녹음 장치 `sndrpigooglevoi`, `asound.conf` 에 파이보와 같은 `dmic_sv`. 작업 명령은 IMAGE.md '소리 카드'. 마이크 없는 보드에 넣어도 된다
- 실측(fc1a8f31): 소리는 채널 2 에만, DC 평균 약 -0.3 → 증폭 `Boost` 40%. `SpeechToText.listen` 이 그대로 받아 적음('안녕하세요 파이버입니다' — '파이보' 를 잘못 듣는 건 모델 한계, 파이보도 같음)
- `Audio.record` 는 파이보와 같은 처리(파이보 CLAUDE.md '음성 인식 · TTS · 메모리' 의 STT 절)
- **`Audio.play` 음량은 카드 이름으로**(사용자 — 번호는 바뀔 수 있다): `/proc/asound/cards` 에서 `sndrpigooglevoi` → 없으면 `MAX98357A`(옛 overlay). 전엔 `MAX98357A` 고정이라 overlay 를 바꾼 보드에서 음량 조절이 안 먹었다
- 옛 overlay 보드: 재생·TTS·대화 음성·체험 앱 소리는 그대로, 녹음은 '마이크를 찾지 못했어요', 음성 인식은 빈 글자
- **도구 [음성] [듣기] 카드(261130, 사용자 — 마이크가 있는 보드에서만)**: 도구가 켜질 때 `GET /mic_info` 가 소리 카드 `sndrpigooglevoi`(`/proc/asound/cards`) + `asound.conf` 의 `dmic_sv` 를 보고 `{mic, stt_ready}`.
  있으면 파이보 도구와 같은 카드 — 받아쓰기 [말해 보기](`/stt_warm` 처음 한 번 → `GET /stt?sec=10`, 0.8초 조용하면 멈춤) · [말할 글자로 넣기](위 [말할 글자] 칸) · [녹음](`GET /record?sec=1~30` → `/home/pi/myaudio/mic.wav`, 끝나면 한 번 들려줌) · [다시 듣기](`/record_replay`).
  받아쓰기·녹음은 같은 마이크라 같은 잠금(`mic_lock`, 겹치면 `mic_busy`). 없으면 카드를 숨기고 '이 보드에는 마이크가 없어요' 한 줄(`mic_none`). 문구는 도구 `ko2en.js` 끝(파이보 도구와 같은 글)
  - **마이크가 달렸는지는 실제 소리로 가른다(261224, 사용자 — 마이크 없는 보드에서도 듣기·녹음이 다 눌렸다)**: 이미지가 하나라 마이크 없는 보드도 소리 카드·`dmic_sv` 가 있다. 도구가 처음 `/mic_info` 를 받을 때 2초 들어 보고(`has_mic`, 결과는 도구가 켜져 있는 동안 기억) **전부 정확히 0 이면 마이크 없음** → 카드 대신 '이 보드에는 마이크가 없어요', `/stt`·`/record` 도 `mic_none`. 녹음 명령이 실패하면(다른 프로그램이 쓰는 중) 모르는 것이라 있다고 보고 다음에 다시 잰다.
    `Audio.record` 도 녹음이 전부 0 이면 '마이크를 찾지 못했어요' 오류(전엔 소리 없는 파일을 만들고 끝났다). `SpeechToText.listen` 은 예전처럼 빈 글자(API 그대로).
    실측(ed9cac79, 마이크 없는 보드): 4초 · 두 채널 모두 값이 0 하나뿐. 마이크 있는 보드는 DC 약 -0.3(위 실측). **실기기 확인 필요** — 고친 도구를 두 보드에서 열어 보기
- **도구 상태 글자(261130, 사용자 — '대기 중'·'다 들었어요' 가 한 줄씩 차지했다)**: [음성]·[화면] 의 상태 칸(`result-box`)을 없애고 제목 줄 오른쪽 작은 글자(`.title-row` + `.st-inline`, `setSt(id, 키, busy|ok|err)`)로. 쉴 때는 비어 있고('대기 중' 키는 지웠다), 다 됐다는 글은 4초 뒤 지운다. 언어를 바꾸면 다시 그린다
- **IDE 블록 열기(261130)**: 녹음 `audio_record`·음성 인식 `speech_stt` 의 생성기·툴박스를 풀었다(파이보와 같은 코드). 툴팁에 '마이크가 없는 보드에서는 오류(녹음)·빈 글자(음성 인식)'(`ko.js`·`en.js`, 두 리포 같은 파일)
- 확인(컨테이너): 서버 9경우(가짜 STT·Audio — 장치 있음/없음, 처음 준비, 받아쓰기, 녹음·잘못된 초, 다시 듣기 없음, 겹치면 mic_busy), 화면(가로챈 응답) 1366·820 × 한/영 × 있음/없음 — 넘침·pageerror 0. **실기기 확인 필요** — 마이크 보드에서 [말해 보기]·[녹음], 옛 overlay 보드에서 한 줄 안내

## 한 로봇 한 사용자 — 사용권 (261129, 사용자)

**파이보와 같은 코드다** — 규칙·흐름·확인은 **파이보 리포 CLAUDE.md '한 로봇 한 사용자'**. IDE `run_ide.py` `/lease`(같은 블록) · 키트 `pibo-ui.js` '사용권' 절 · `launch.html`(종료 페이지 `?ended=`) · `v2/home.js` · `v2/ide.js` 14(저장 안 한 작업). 템플릿에서 `pibo-ui.js` 를 앱 스크립트 뒤로 옮기지 말 것(끊긴 화면이 `enable=off`·`stop` 을 못 막는다). **PiBrain 실기기 확인 필요**

## 대화 모델 고르기 (261029) — 블록 [대화 모델 고르기] · 대화 화면

**일반 / 더메이커 KO / 더메이커 EN / 더메이커 감정**(`general` · `themaker-ko` · `themaker-en` · `themaker-emotion` — 감정은 261214 대화 화면, 261221 블록에도) 중 하나를 골라 띄운다(지시서 261029, 사용자 결정). 램 2GB 라 한 번에 하나.
모든 경로가 **템플릿 유닛 `llama-server@<이름>`** 으로 띄운다. 예전 기본 서비스 `llama-server.service`·링크 `llm-model.gguf` 는 **261029 에 지웠다**(사용자 — 지시서의 '끄지 말 것'을 사용자가 바꿈). 다시 만들지 말 것.

| 경로 | 띄우는 모델 |
|---|---|
| 대문 [대화] | **켤 때는 아무것도 안 띄운다**(떠 있던 것도 끈다). 대화 화면 위 [대화 모델] select 에서 고른 것(사용자, 261029) |
| 블록, [대화 모델 고르기] 있음 | 고른 것 |
| 블록, 고르지 않음(예전 프로그램) | **`general`(지금 젬마3)** — 예전 프로그램은 젬마 시절(261026 전)에 만든 것이라(사용자, 261029) |

```
[대화 모델 고르기 (더메이커 KO ▼)]   ← speech_set_llm_model → dialog.set_llm_model('themaker-ko')  (고르기만)
[대화 서버 시작하기(LLM)]                ← 예전 블록 그대로 — 고른 모델, 안 골랐으면 general
```

| 이름(표시) | 파일(`/home/pi/.model/llm/`, 261106 부터 링크 아닌 실제 파일) ← 원래 판 | 도구 | 시스템 글 |
|---|---|---|---|
| `general`(일반) | `general.gguf` → `gemma-3-1b-it-Q4_K_M.gguf`(806,058,272 B) | **없음** | 블록이 준 것 / 대화 화면은 `SYSTEM` |
| `themaker-ko`(더메이커 KO) | `themaker-ko.gguf` → `themaker-ko-v31-0.8b-Q4_K_M.gguf`(336,829,856 B, sha256 `329068e3…27fb` — 261207 에 v4d(Q6_K 437MB) → v4 로 바꿨다가 같은 날 v3.1 로 되돌림(HF 57123964). 그 전 판 v2 · `themaker-0.8b-Q4_K_M`) | **있음**(불빛·보기·움직이기) | 대화 화면: `tools.SYSTEM` + 도구 목록 / 블록: 준 것 |
| `themaker-en`(더메이커 EN) | `themaker-en.gguf` → `themaker-en-v31-0.8b-Q4_K_M.gguf`(345,488,128 B, sha256 `82befac9…f45f6` — 261207 에 v4d 로 바꿨다가 같은 날 v3.1 로 되돌림) | **있음** | 〃 |
| `themaker-emotion`(더메이커 감정, 261214) | `themaker-emotion.gguf` → `themaker-emotion-all-0.8b-Q4_K_M`(337,672,512 B, sha256 `432724a5…9451`, 한·영 합친 모델 하나) | 감정·대상만(JSON) | `model.SYSTEMS[ko\|en]` — 말마다 한글 여부로 |

- `openpibo/speech.py` `Dialog`: `set_llm_model(model)`(이름이 넷 밖이면 `ValueError`, 파일이 없으면(깨진 링크 포함) `FileNotFoundError`, 이미 띄웠으면 다시 띄움).
  `gemma3`(261029v1 블록 값)는 `general` 로 받는다. `start_llm()` 은 `systemctl stop 'llama-server@*'` → `systemctl start llama-server@<고른 것 또는 general>`. `stop_llm()` 도 `'llama-server@*'` 를 끈다(예전 `llama-server.service` 는 없다). 고른 모델은 그 `Dialog` 안에서만 기억한다
- **대화 화면(`chat/`)**: 상단 [대화 모델] select 하나(`#model_sel`, 처음엔 '고르세요') + 옆에 고른 것의 판·크기(`#model_file`, 예 `themaker-ko-v31-0.8b-Q4_K_M · 321MB` — 261120 부터 `.model/VERSION` 의 `llm/<이름>.gguf = …` 줄에서 읽는다(`run_chat.model_version`). 그 줄이 없으면 파일 이름 `themaker-ko`. 기기 VERSION 줄 모양은 **확인 필요**). 세 개를 늘어놓지 말 것(사용자).
  파일이 없는 모델은 '(없음)' 으로 못 고른다(`/api/models` 의 `have`·`file`·`mb`). 고르면 `POST /api/model` → `switch_model()`(스레드)이
  대답 중이면 끝난 뒤 기록·말하기를 비우고, 다 끈 다음 `llama-server@<이름>` 을 `--no-block` 으로 켠다. 준비는 예전처럼 `warm_loop` 가 `/health` → 미리 읽기. 바꾸는 동안(`_switching`)은 옛 서버를 보지 않는다.
  고르기 전엔 상태 줄을 숨기고 빈 화면에 모델 카드(261120 — '빈 화면 안내' B, 목록을 못 받으면 예전 한 줄 '위에서 대화 모델을 골라 주세요.' `chat_pick_model`). 새로 고쳐도 서버의 `model` 로 선택이 남는다. [다시 켜기] 는 같은 모델로 `switch_model`.
  시스템 글은 `pick_system(모델)` — 이름이나 **링크가 가리키는 실제 파일 이름**에 `themaker` 가 있으면(`is_tool_model`) `tools.SYSTEMS[ko|en]`, 아니면 `DEVICE_SYSTEM`(PiBrain 은 이름만 바꿈). general 링크를 다른 모델로 바꿔도 맞게. `--model-dir` 은 시험용(미리보기는 가짜 파일)
- **템플릿 유닛 `llama-server@.service`**(리포 밖, 이미지 작업 — IMAGE.md): `-m /home/pi/.model/llm/%i.gguf`, `Restart=no`, `[Install]` 없음(enable 안 됨 — `static`).
  템플릿끼리는 서로 끄지 않으므로 켜기 전에 늘 다 끈다. **이 코드를 기기에 올리기 전에 유닛·모델 파일이 있어야 한다**(261106 부터 `general.gguf` 등은 링크가 아니라 실제 파일 — 판 이름은 `.model/VERSION` 의 `llm/<이름>.gguf = …` 줄) — 없으면 대화 화면도 블록도 모델을 못 띄운다
- **끄는 곳(`ide/run_ide.py`)은 전부 `systemctl stop 'llama-server@*'`** — `/tools` `/classifier` `/hwtest` `/kids` `/llm` 켜기·끄기, 코드 실행(`execute`·`executeb`). [정지] 는 `pkill llama-server`.
  새로 끄는 곳을 만들면 `@*` 를 빠뜨리지 말 것(모델 둘이 램에 올라간다)
- **첫 화면 예시(261119, 사용자)**: 더메이커(이름이나 실제 파일에 `themaker`)를 고르면 도구를 쓰는 말 3개 — 파이보 `눈에 빨간불 켜 줘`·`앞에 뭐가 보여?`·`손 흔들어 줘`,
  PiBrain(`<html data-product>`)은 몸이 없어 `빨간불 켜 줘`·`앞에 뭐가 보여?`·`불 꺼 줘`. 일반 모델은 예전 4개. 문구는 IDE `ko2en.js` 의 `chat_try_*`(영문 함께), 코드는 `chat.js` 의 `renderTry`(두 리포 같은 파일).
  모델이 이 말로 실제 도구를 부르는지는 **실기기 확인 필요**
- **도구(261029, 대화 화면만)**: 더메이커를 고르면 도구 3개(불빛·보기·움직이기)를 실제로 실행한다. 학습 PC 리포 `themakerrobot/openpibo-chat`(브랜치 `claude/inspiring-curie-s3a7wn`, c0fa102 — 261207 더메이커 v4d, 전엔 a9072ff)의
  - **맞장구 규칙(261214, 사용자 — openpibo-chat 501dbf0, 파일은 887ab29 판)**: `pibo_chat.py`·`tools.py` 를 통째로 바꿨다(`tools.py` 는 주석 한 줄과 손흔들기 `speak_r2`·`speak_l2` — `run_chat.MOTIONS` 와 같은 값이라 동작은 그대로, `SYSTEM`·`TOOLS` 그대로라 재학습 없음). `turn()` 이 모델에 묻기 전에 `backchannel()` 로 본다 — '다시 말해 줘'·'무슨 소리야?'·'say that again' 은 모델에 안 묻고 바로 앞에 한 말을 다시(`다시 말할게요. `/`Let me say that again. `), '응'·'그렇구나'·'I see' 같은 짧은 맞장구는 그 차례만 도구 없이(바로 앞 로봇 말이 물음이면 그대로). 바로 앞 차례에 도구를 불렀으면 둘 다 안 한다('한 번 더' 가 동작을 또 해 달라는 말일 수 있어서). 확인(컨테이너, 가짜 ask·가짜 로봇): 두 제품 × 한/영 14/14. **실기기 확인 필요**
  - **대화 코드 c0fa102(261207, openpibo-chat — 그 뒤 fc357a6 까지 chat 파일 4개는 그대로)**: 같은 날 모델을 v4d → KO v4 → **v3.1(KO·EN, HF 57123964)** 로 되돌렸고 코드는 c0fa102 그대로 둔다(안전 말림·hint_call·되풀이 막음은 앱 쪽이라 모델과 상관없음, 온도 0.3 설정은 v3.4 로 견준 값). **'v3.1 + 새 코드' 조합은 확인됨**(학습 PC 측정·`replay.py` 가 새 `pibo_chat.py`(온도 0.3·safety·hint)로 v3.1 을 돌림 — 위험한 부탁 말림 62% → 92%). 코드를 a9072ff 로 되돌리지 말 것. `pibo_chat.py`·`tools.py` 교체 + `safety.py` 추가(새 `pibo_chat` 이 import — 빠지면 대화 웹이 안 뜬다), `pibrain_chat.py`·`run_chat.py` 는 그대로(머리 주석 기준 커밋만). 대답 설정 `SAMPLING` 온도 0.3·repeat_penalty 1.0·DRY 끔(v4d 를 이 설정으로 시험), 위험한 일 허락 질문은 `safety.check` 가 모델 대신 말림, 모델이 도구를 안 불러도 분명한 부탁(불 끄기·보기)은 `hint_call` 로 앱이 부름, 같은 도구를 부탁 낱말 없이 되풀이하면 실행 안 함(`repeated`), 영어 방향 낱말은 낱말 경계로. `SYSTEM`·`TOOLS`·`COLORS`·`ACTIONS` 는 그대로라 화면([로봇이 할 수 있는 것])·`MOTIONS` 는 안 바뀜. 모델은 Q6_K 437·446MB(예전보다 약 100MB 큼). 확인(컨테이너, 가짜 ask·가짜 로봇): 두 제품 8/8 — 멈춰·불빛·되풀이 막음·hint_call 불 끄기·안전 말림·alright·도구 끔. **파이보 실측(261207, cd488e95 · RAM 1796MB, 서비스(ide·booting)만 켜고)**: llama-server@themaker-ko RSS 띄운 뒤 512MB → 한 번 대답한 뒤 565MB(예전 Q4_K_M 405 → 456MB, 약 +107MB), available 1526 → 1462 → 1411MB, 스왑 0, /health 까지 약 14초. **확인 필요**: [소리로 말하기](목소리 모델 약 330MB)까지 같이 올렸을 때, PiBrain 2GB 납품품 '앞을 봐'는 원본 규칙대로 '앞' 낱말이 있어 앞으로 가는 호출을 막지 않는다
  `tools.py` · `pibo_chat.py` · `pibrain_chat.py` 를 `chat/` 에 **글자 그대로** 둔다 — 시스템 글(`tools.SYSTEM`/`SYSTEM_EN`)·도구 목록(`tools.TOOLS`)은 학습 때와 글자까지 같아야 해서 고치지 말 것(바꾸면 재학습).
  지시서는 openpibo-chat `docs/pibo-tools-handoff.md` · `pibrain-tools-handoff.md`. 새로 받으면 세 파일을 통째로 바꾼다
  - 한 차례 = `pibo_chat.turn()` 그대로: 멈춰(STOP, 모델에 안 물음) → 시스템 글 + 최근 3번 + 도구 목록 → 이동 막기(`blocked`, 방향 낱말 없으면 앞·뒤·왼·오른 안 함) → 실행·할 말.
    "대화만 하자"/"이제 움직여도 돼"(`tool_switch`)도 같다. 더메이커 EN 이면 `pibo_chat.LANG='en'`. 대답은 흘려 받지 않고 끝난 뒤 한 번에(도구 호출을 끝까지 봐야 해서)
  - 기기: `--device` 로 `pibo_chat.Pibo`(눈 `eye_on`·`Motion.set_motion`) / `pibrain_chat.PiBrain`(NeoPixel, 움직이기는 "몸이 없어서…"). `run_chat.make_robot` 이 두 가지만 덧씌운다:
    보기는 카메라·사물 인식을 **한 번 만들어 계속 쓴다**(참고 앱은 부를 때마다 `Camera()` — Picamera2 는 앞 것이 안 닫히면 못 연다), 실행한 도구를 화면에 작게(`불빛 · 빨강`, 실패는 빨강 ✕)
  - **움직이기 값 → 모션은 `run_chat.MOTIONS` 가 덮어쓴다(261029, 사용자)**: 인사 `greeting` · 손흔들기 `speak_r2`/`speak_l2` · 춤 `wave1`~`6` 중 하나. 나머지는 `tools.ACTIONS` 그대로.
    원본 춤 `dance1`~`5` 는 28~49초라 그동안 대답이 안 떴다(`set_motion` 은 끝나야 돌아오고, 참고 앱은 실행한 뒤 할 말을 낸다). `greeting`·`speak_*`·`wave*` 는 팔을 든 채 끝나서 셋은 뒤에 `stop`(처음 자세, 약 1초)을 붙인다(`HOME_AFTER`, 사용자). "멈춰"로 끊긴(`Motion.stopped`) 뒤엔 안 붙인다
    모델이 고르는 값(`tools.TOOLS` 의 enum)은 그대로라 재학습이 필요 없다. 15개 이름은 파이보 `motion_db.json` 에 다 있다(사용자가 붙인 파일로 확인)
  - 장치는 **처음 부를 때** 올린다(참고 앱과 같다 — 미리 올리기는 넣지 않기로, 사용자 261029). 처음 한 번만 그 차례가 늦다(파이보 실측 확인 필요)
  - 브라우저가 끊어도 차례는 끝까지 돈다(로봇이 이미 움직였을 수 있다). 잠금은 그 스레드가 끝날 때 푼다. 대화 웹이 끝날 때(atexit) 켜 둔 불빛을 끈다
  - 일반(젬마3)은 예전처럼 도구 없이 흘려 받는다. 블록 `call_llm` 에 도구를 붙이는 것은 범위 밖(지시서)
  - 낱말로 잡는 명령(if/else)은 쓰지 않는다 — 도구는 모델이 판단한다(사용자). 써 보며 자주 쓰는 도구·말을 모아 정리한다
  - 확인(컨테이너, 가짜 llama-server·가짜 로봇): 파이보 12/12 — 미리 읽기에 도구 목록, 불빛·보기·움직이기 표시, 멈춰는 모델에 안 물음, 이동 막기, 도구 끔·켬, 영문 표시, 일반은 흘려 받기.
    PiBrain 은 움직이기가 "몸이 없어서…" 로 나오는 것 말고 같음. **실기기 확인 필요** — 동작 이름(`motion_db`), 앞으로·뒤로 이동 거리(책상), MCU 시리얼을 booting 과 같이 쓰는 것, 메모리
- **감정(261214, 사용자 — 대화 모델로, 한 번에 하나)**: [대화 모델]에 **더메이커 감정**(`themaker-emotion`). openpibo-chat `emotion/`(a246cc6 — 영어 도움필요 낱말 규칙 보강까지)의 `emotion_chat.py`·`lines.py`·`lines_en.py`·`model.py` 를 `chat/` 에 **글자 그대로**(두 리포 같은 파일). 한 차례 = `emotion_chat.turn()` 그대로: 모델에 아이 말 한 줄 → `response_format` json_schema 로 `{"감정": 9가지 중 하나, "대상": 낱말}` → `lines.reply` 가 감정별 멘트(약 300개, 대상 낱말을 넣음)·불빛·동작을 고른다(모델은 말을 짓지 않는다). 낱말 규칙(`HELP_WORDS`·`HELP_WORDS_EN`)에 걸리면 '어른께 말해요' + 하양, 모델만 도움필요면 먼저 묻는 말. 말에 한글이 있으면 한국어, 없으면 영어(같은 모델). 기억 없음(바로 앞 말만 되풀이 막기 `emo_last`). 모델 서버가 안 되면 낱말 규칙만으로 대답
  - `run_chat.py`: `is_emotion_model`(이름 `themaker-emotion` 또는 파일 이름에 `emotion`) — `is_tool_model` 은 감정을 빼고 본다. `emotion_turn` 이 `tool_turn` 과 같은 모양으로 돌려준다(화면에 `감정 · 뿌듯함` 칩 + 불빛·동작 칩). 미리 읽기는 한국어 시스템 글. `/api/models` 에 `kind`(chat·tool·emotion)
  - 동작: 기쁨 춤(→ `MOTIONS` 의 wave*) · 뿌듯함 박수 · 슬픔·화남·걱정 끄덕이기 · 심심함 손흔들기 · 피곤함·보통·도움필요 없음. PiBrain 은 불빛만(`can_move` False)
  - 화면: 모델 카드(하트, `감정 · 불빛 · 동작`/PiBrain `감정 · 불빛`), 해 볼 말 3개(`chat_try_emo_*`), [로봇이 할 수 있는 것] 감정판(`chat_can_emo*`·`chat_can_help*`). 블록 `대화 모델 고르기`에도 **선택지로 넣었다(261221, 사용자 — 블록은 더하지 않고 옵션만)**: 고르면 [AI에게 … 말하기](`Dialog.call_llm`)가 대답 대신 **감정 이름 하나**(`Dialog.EMOTIONS` 9가지, 한국어 그대로 — 영문판도)를 돌려준다. 학습 글(`Dialog._EMOTION_SYSTEMS` = `chat/model.py` SYSTEM·SYSTEM_EN — 정적 검사 S10 이 견준다)·`response_format` json_schema(감정 enum)·온도 0·`max_tokens` 60·생각 끔으로 묻고(`emotion_chat.classify` 와 같음), 역할·온도 칸은 안 쓴다. 말에 한글이 있으면 한국어 글, 없으면 영어 글. 문법 제약이라 감정 칸은 9가지 밖이 못 나오지만, JSON 이 잘리거나 서버가 schema 를 무시하면 잘린 글에서 `"감정"` 을 찾고 그래도 없으면 `보통`. 빈 말은 서버에 안 묻고 `보통`. 낱말 규칙(`HELP_WORDS`)·멘트·불빛은 블록에 없다 — 대화 화면만. 확인(컨테이너, 가짜 서버): 두 리포 5/5. **실기기 확인(261221, 두 기기 `261221v2`)**: 파이보 cd488e95 · piBrain 189e35ea 둘 다 7/7 같은 답 — '그림 대회에서 상 받았어' 뿌듯함 · '강아지가 아파서 걱정돼' 걱정 · '숙제가 너무 많아 피곤해' 피곤함 · '친구가 내 장난감을 망가뜨렸어' 화남 · '형이 나를 자꾸 때려' 도움필요 · 'I won the race today' 뿌듯함 · 빈 말 보통(0초). `start_llm` 9.1초, 대답 3.3~4.0초(언어별 첫 질문은 학습 글을 읽어 한 약 10초 · 영 약 11.7초 — 한/영 글이 달라 캐시가 바뀐다). available 파이보 1543 → 1534MB · piBrain 3454 → 3455MB(모델을 끈 뒤 — 띄운 동안은 안 쟀다)
  - 기기: HF `leeyunjai/themaker` 의 `.model/llm/themaker-emotion.gguf` 를 `/home/pi/.model/llm/` 에 + VERSION `llm/themaker-emotion.gguf = themaker-emotion-all-0.8b-Q4_K_M` 줄. 파일이 없으면 '(없음)'
  - 점수(openpibo-chat `emotion/RESULTS.md`, 829b07f 다시 채점 261214): 분명한 감정 한 99% · 영 92%, **도움필요 놓침(모델 + 규칙) 한 0/60 · 영 0/100**(처음 보는 영어 20문장 포함 — 규칙만으로는 3개, 나머지는 모델이 잡음). 잘못 울림 영 7/200 — 1개는 규칙, 6개는 모델만이라 단정하지 않고 먼저 묻는 말(`HELP["ASK"]`). 기기 llama-server(b11889)에서 json_schema 가 먹는 것은 확인됨(파이보, 261214). 모델 파일은 그대로, 바뀐 건 앱 파일 `lines_en.py` 뿐
  - 확인(컨테이너, 가짜 llama-server·가짜 로봇): 두 제품 — 감정·불빛·동작 칩, 낱말 규칙(한 '형이 나를 자꾸 때려' · 영 'my teacher only hits me'), 서버 꺼짐 → 규칙만, 화면 한/영 × 1366·820·390 넘침 0·pageerror 0. **실기기 확인 필요** — 대답 시간, 동작 길이, 메모리
- 문서: 블록 가이드 설명은 `docs/tools/gen_block_guide.py` 의 `EXTRA`(생성할 때마다 붙음). `speech.po` 영문 번역
- 확인(컨테이너, 가짜 llama-server): 대화 화면 15/15 — select·없는 모델 못 고름·실제 파일 표시·고르기 전 보내기 막힘·고르면 준비·도구 호출 걸러짐·바꾸면 기록 비움·새로 고침 뒤 선택 유지·영문·390/768 넘침 0·pageerror 0.
  **실기기로는 아직 안 봤다**(systemctl 로 바꾸는 부분)

### 실측 (261029, llama.cpp b11889 · `--jinja` · 서비스와 같은 옵션, 손으로 띄움)

| | 파이보(cd488e95, RAM 1796MB) | PiBrain(fc1a8f31, RAM 7.7GB) |
|---|---|---|
| gemma3 RSS(올린 뒤 → 대답 뒤) | 855 → 862MB | 856 → 862MB |
| gemma3 읽기 / 생성 | 11.4~11.7 / 4.1~4.2 토큰/s | 11.6~12.1 / 4.5~4.6 토큰/s |
| gemma3 한 대답(약 40토큰) | 11~12초 | 8~10초 |
| themaker-0.8b RSS | 405 → 456MB | 405 → 456MB |
| themaker-0.8b 읽기 / 생성 | 17.1~17.9 / 6.0~6.1 토큰/s | 17.5~18.5 / 7.0 토큰/s |
| themaker-0.8b 한 대답(약 20토큰) | 5~9초(첫 질문은 학습 글 약 100토큰을 읽어 9초) | 3.6~8.3초 |

- **젬마는 새 빌드에서 그대로 돈다**(한·영, 시스템 글 있을 때도 오류 없음 — 젬마 템플릿은 system 역할이 없어 `--jinja` 가 첫 사용자 말에 붙인다). 자기를 '구글 딥마인드 모델'이라 소개한다(시스템 글 없을 때)
- 파이보 젬마 로그에 `W common_fit_params: failed to fit params to free device memory: ... abort` 가 한 줄 나왔다. **경고이고 서버는 정상**이었다 — 새 빌드가 '자동 맞춤'을 하려다 `free`(페이지 캐시 제외, 약 100MB)만 보고 포기한 것으로 보인다(available 은 1.4GB). 자동 맞춤을 끄는 옵션 이름은 **확인 필요**
- 두 모델 모두 사실 질문(하늘이 왜 파래?)에 틀린 답을 했다 — 1B 이하 모델의 한계. TTS·STT 를 같이 올린 메모리·시간은 아직 안 쟀다(젬마는 '음성 인식 · TTS · 메모리' 절대로 여유가 거의 없다)

## 대화 웹 (261026) — 대문 [대화]

**파이보와 같은 코드다. 원본은 파이보 리포**(`openpibo-os.pibo/CLAUDE.md` '대화 웹' 절에 구조·이유·시험이 있다). `chat/` 를 통째로 복사해 왔다.
대문 [대화] 가 llama-server 기본 웹 화면 대신 대화 웹(`chat/run_chat.py`, 50030)을 연다 — 글자 대화, 대답을 흘려 보여 주고, [소리로 말하기] 면 스피커로 말한다.

- 도구(함수 호출)는 261026 에 뺐다가 **261029 에 더메이커 모델용으로 다시 넣었다** — 불빛·보기·움직이기, PiBrain 은 `pibrain_chat.PiBrain`(NeoPixel, 움직이기는 '몸이 없어서…'). 자세한 건 파이보 CLAUDE.md '대화 모델 고르기'. `--device pibrain` 은 도구 기기와 시스템 글의 로봇 이름을 고른다
- IDE 가 `/llm` 때 직접 띄운다. 끄기: `/llm?enable=off` · [도구][분류기][H/W 검수] 켜기 · 코드 실행 · [정지]
- 말하기는 `SpeechOnDevice`(int8) + `Audio.play` — 파이보와 같다. LLM 과 TTS 가 같이 올라가는 메모리는 **확인 필요**
- **볼륨**: 대화 화면의 막대(0~100, 기본 80, 브라우저에 기억)를 `Audio.play(volume=)` 로 넘긴다. `Audio.play` 는 틀 때마다 PCM 을 직접 바꾼다
  (`amixer sset PCM`). 그 식이 `/2+40` 이라 최대 90% 였다 → **261026 에 `40 + v*60//100`(40~100%)으로 고쳤다**(두 리포 `openpibo/audio.py`).
  40% 아래는 소리가 너무 작아 하한을 둔 것이 원래 의도였다(사용자). 블록·도구 소리도 같이 조금 커진다(기본 80: 80% → 88%)
- 문구는 IDE `ko2en.js` 끝의 `chat_*` 키를 대화 화면이 같이 읽는다(영문판 델타 안 늘림)
- (261029 에 `llama-server.service`·`llm-model.gguf` 를 지우고 템플릿 유닛으로 바꿨다 — '대화 모델 고르기'. 아래는 그 전 기록)
- 기기의 `llama-server.service`·모델 전환은 이미지 작업(파이보 CLAUDE.md '대화 웹' 의 '기기 서비스 전환'). **실기기로는 아직 안 봤다**
- **PiBrain 도 파이보와 같은 대화 모델(Qwen3.5 0.8B 미세조정)·llama.cpp(b11889, `/home/pi/.llama.cpp`)·`llama-server.service` 다(261028, fc1a8f31).** 젬마는 없다.
  빌드·유닛 전문은 파이보 IMAGE.md '대화 서버 llama.cpp'. `run_chat.py` 는 `--device pibrain` 이면 시스템 글의 로봇 이름을 파이브레인으로 바꾼다.
  `.model` 을 옮긴 뒤엔 링크 `llm/llm-model.gguf` 를 꼭 볼 것(`ls -laL`) — 261028 에 링크가 빠져 서비스가 바로 죽었다. 납품 PiBrain RAM 은 2GB(파이보와 같게 본다)

## 라이선스 (261027 — Apache-2.0)

**리포 전체가 Apache-2.0 이다**(`LICENSE`, 사용자 결정 261027v6). 260930~261027v5 는 AGPL-3.0 이었다(이유였던 Ultralytics 모델을 261026 에 지움).
이미 나간 태그는 AGPL 그대로. 자세한 건 Pibo CLAUDE.md '라이선스'.

- `LICENSE`(Apache-2.0 원문, 고치지 말 것) · `THIRD_PARTY_NOTICES.md`(vendor·모델 표 — **넣거나 바꾸면 같이 고칠 것**)
  (`.model/object/` 의 모델 고지는 THIRD_PARTY_NOTICES 표 — 따로 복사할 고지 파일은 없다)
- 대문 [설정] → **소스 코드 · 라이선스 (Apache-2.0)**(`#set_source`, 261123 — 전엔 IDE [더보기] `#source_bt`). 링크는 기기 버전의 마지막 `_` 뒤
  (`YYMMDDvN` / `YYMMDDvN-gl`)를 태그로 본 GitHub 트리. 형식이 다르면 리포 첫 화면
- GPL·AGPL 코드는 넣지 말 것(리포 전체가 GPL 이 된다)
- `TRADEMARKS.md` — **캐릭터·로고·제품명은 Apache-2.0 에서 뺀다(261225, 사용자).** 코드는 그대로 Apache. 파이보 리포와 같은 파일
- 비상업·연구 전용 라이선스의 코드·모델은 넣지 말 것

---

## 외부 의존

자사 서버(`circul.us`)는 전부 내렸다. **다시 넣지 말 것.**

지운 것: `Speech.stt`·`speech_api`(o-vapi), `Speech.tts` 서버 목소리·gtts(oe-sapi, Google),
`Dialog.translate`·`mtranslate`(Google translate_a), `Dialog.get_dialog_dl`·`nlp_dl`(oe-napi),
`vision_detect.vision_api`(o-vapi), n-gram 챗봇(`dialog.csv` 가 한글 전용).

남은 것:

- `Speech.tts` 는 `voice="espeak"` 만. 다른 값은 raise.
- `SpeechOnDevice` — 온디바이스 ONNX TTS(Supertonic 3, `m1`~`m5`/`f1`~`f5`). STT 는 `SpeechToText`(Pibo 와 같음, 마이크가 있는 보드에서 — 261130 에 블록을 풀었다).
- `Dialog` 는 `start_llm`/`call_llm`/`stop_llm` 만. `call_llm` 은 localhost:50020.
- `collect.py` — 위키·기상청·JTBC 등. 자사 서버가 아니라 그대로 둔다. 다만 **한국 전용이라
  `global` 에서는 툴박스에 안 나온다.**

```bash
grep -rn "circul.us" --include="*.py" --include="*.js" . | grep -v "docs/\|setup.py"   # 0
# setup.py 의 author_email 은 PyPI 메타데이터라 서버 의존이 아니다. 그 한 건만 예외.
```

---

## i18n

| 파일 | localStorage 키 | 앱 |
|---|---|---|
| `ide/static/ko2en.js` | `language` | IDE |
| `tools/static/ko2en.js` | `tools_language` | Tools |
| `classifier/static/ko2en.js` | `classifier_language` | Classifier |

- 앱마다 포트가 달라 origin 이 분리된다. 키도 앱별로 따로 쓴다.
- **서버는 한글 문장이 아니라 키를 보낸다.** `emit('update', {'dialog': 'err_save', 'detail': str(err)})`
  → 클라이언트가 `alert_popup(t(data['dialog'], data['detail']))`.
  `grep -n "[가-힣]" ide/run_ide.py` 는 주석·docstring 만 나와야 한다. 정확한 검사는
  `grep -n "[가-힣]" ide/run_ide.py | grep -E "emit|JSONResponse"` → 0.
- `t()` 는 전역이다. 다른 스크립트 최상위에서 `t` 를 선언하지 말 것.
- classifier(260924~)는 `data-key` 로 화면을 다시 그린다(`ko2en.js` 의 `setLanguage`). 상태에 따라 바뀌는 문구는
  `app.js` 가 `t()` 로 직접 쓴다. 옛 `data-key-attr`·`data-icon`·`setLabel` 은 옛 분류기와 함께 없어졌다
- **수정 금지**: `customblock.js`, `disable-top-blocks.js` 의 한글 (Blockly 로케일·주석·API 값이다).
  `customblock.js` 는 260929 에 `vision_resize` 툴팁 키 오타 하나만 고쳤다
- **블록 문구 `ko.js`·`en.js`** 는 260929 에 정리했다(사용자 승인) — Pibo 와 **같은 파일**이다. 내용은 Pibo CLAUDE.md 'i18n'
- **블록 문구 다듬기(261113, 사용자 변경표)**: 이미지·변수 칸을 문장 앞으로(`%3 이미지에서 얼굴 찾기`), 조사 붙이기, IDE→모니터 화면, 화면 보여주기→**로봇 화면**(두 제품 같은 파일이라 '파이보 화면' 안 씀),
  raw→원본 값, 분류기→분류 모델, 분석하기→알아보기, 눈 블록은 **앞 3칸이 오른쪽 눈**(사용자 확인 — 입력 이름 `left`/`right` 는 예전 프로그램 때문에 그대로). `en.js` 도 바뀐 낱말·칸 순서만 맞췄다.
  **Blockly 기본 블록을 다시 정의해야 하는 줄(만약 (이)라면·조건 반복·대/소문자·공백·입력받기·나누기·목록 찾기/가져오기/바꾸기/잘라내기)은 하지 않는다(사용자).** `i`→변수, 'n 번째' 정리도 그대로 둔다
- `record`(실행 로그)는 번역을 타지 않고 터미널에 그대로 찍힌다. 언어중립으로 (`[exit]`).
  출력 맨 앞에 붙이던 시작 시각 줄(`[2026-12-15 14:23:44.698002]:`)은 261215 에 뺐다(사용자 — 개발자 스타일 터미널의 줄 앞 시각과 겹쳐 시간이 두 번 보였다). 빈 글자로 시작한다
- **학생 프로그램의 stderr 는 stdout 에 합친다(260928).** `execute` 가 `stderr=STDOUT` 으로 띄우고 조각(64KB 까지)으로 읽는다
  (점진 UTF-8 디코더). 전에는 stderr 를 프로그램이 끝난 뒤에 읽어서 ① 무한 반복 안의 에러가 [정지] 전까지 안 보였고
  ② stderr 가 약 1MB 쌓이면 프로그램이 멈췄다(실측: 20초 넘게 안 끝남 → 지금 0.2초). 줄 단위(`readline`)도 버렸다 —
  64KB 넘는 한 줄(`print('x'*100000)`)에서 예외로 실행이 끊겼고, 줄바꿈 없는 `input('이름? ')` 안내문이 안 보였다
- **학생 코드는 root 로 돈다 — 의도한 것이다.** GPIO 등 하드웨어 접근 때문. `pi` 권한으로 내리지 말 것

---

## `?ver` 규칙

정적 파일을 고치면 해당 템플릿의 `?ver` 를 올린다. 안 올리면 기기 브라우저가 캐시를 계속 쓴다.

- `customblock.js` `customblock_callback.js` `customblock_toolbox.js` 는
  **셋 중 하나만 고쳐도 셋 다** 같은 번호로 올린다. 블록 정의·생성기·툴박스가 어긋나면 IDE 가 깨진다.
- `ko.js` / `en.js` 는 `<script>` 태그가 아니라 `ide/static/index.js` 의 `langFileVersion` 이 버전을 정한다.
  로케일을 고치면 **그 상수**를 올린다.
- `tools/` `classifier/` 도 각자 템플릿의 `?ver` 를 쓴다. 고친 앱만 올리면 된다.

---

## 실행비트

```bash
git ls-tree -r HEAD | grep 100755 | awk '{print $4}'
```

100755 여야 하는 파일:

```
system/booting.py  system/clear_disp.py  system/conwifi.sh  system/hotspot.sh
system/init  system/network_disp.py  system/system.sh
system/setup_country.sh  system/setup_openpibo_src.sh  test/test
design/sync.sh
```

`system/wifi.py` `system/uart_ctrl.py` 는 import 전용이라 644 다.

---

## 현장 네트워크

### AP 채널

AP 채널이 `자동` 이면 같은 교실의 로봇이 한 채널에 몰린다. `hotspot.sh` 가 시리얼 끝 4자리로
1/6/11 중 하나를 고정한다. `hotspot.sh status` 에 `(channel N)` 이 찍힌다.

### `cmdline.txt` 의 regdom — raspi-config 가 값을 덧붙인다

`raspi-config nonint do_wifi_country` 는 `cfg80211.ieee80211_regdom` 값을 교체하지 못하고
**덧붙인다.** Pibo 에서 `=PHPH` 가 나왔다. 2글자 국가코드가 아니게 되어 커널이 무시하고,
`get_wifi_country` 도 빈 값을 돌려준다.

PiBrain 에서 본 `=MYMY` 는 이것과 다르다. 아래 '`cat` 으로 보지 말 것' 항목의 착시다.

`setup_country.sh` 가 매번 정규화한다. **토큰을 전부 지우고 하나만 다시 붙인다.**
값만 치환하면 토큰이 둘로 늘어난 경우를 못 고친다(첫 개만 바뀐다).
정규화 뒤 토큰 개수와 값을 확인하고, 틀리면 `exit 1` 로 멈춘다.
`raspi-config` 는 `|| true` 로 받는다. 그 종료코드로 `set -e` 가 중단되면
정규화를 못 하고 깨진 값만 남기 때문이다.

**값은 스크립트가 끝난 뒤에 본다.** 스크립트 중간에 읽으면 `raspi-config` 가 덧붙인
`=MYMY` 가 그대로 보인다. 정규화는 그 다음 줄에서 일어난다. 끝까지 돌고 나면 토큰 하나로 정리된다.

**`cat cmdline.txt` 로 확인하지 말 것. 파일에 끝 개행이 없다.**
바로 뒤에 다른 명령을 이어 돌리면 그 출력이 같은 줄에 붙어 버린다.

```
$ cat /boot/firmware/cmdline.txt        # 개행 없이 끝남
$ sudo raspi-config nonint get_wifi_country

console=... cfg80211.ieee80211_regdom=MYMY     ← =MY 뒤에 다음 명령의 MY 가 붙은 것
```

`=MY` 가 정상인데 `=MYMY` 로 보인다. 260916v3-gl·v4-gl 배포에서 두 번 이걸 보고
실패로 오인했다. 확인은 `grep -o` 로 토큰만 뽑아서 한다.

```bash
grep -o 'cfg80211\.ieee80211_regdom=[A-Za-z]*' /boot/firmware/cmdline.txt | wc -l   # 1
grep -o 'cfg80211\.ieee80211_regdom=[A-Za-z]*' /boot/firmware/cmdline.txt           # =MY
```

이미지를 새로 구운 카드라면 `/boot/firmware/custom.toml` 과 `firstrun.sh` 도 함께 본다.
남아 있으면 부팅 때 `do_wifi_country` 가 다시 불려 값이 또 덧붙는다 (`IMAGE.md` 참고).
위 배포 기기에는 둘 다 없었고 재부팅해도 값이 유지됐다.

```bash
ls -l /boot/firmware/custom.toml /boot/firmware/firstrun.sh 2>&1   # 둘 다 없어야 한다
```

확인은 `iw reg get` 이 아니라 `cmdline.txt` 로 한다. **`iw reg get` 은 접속한 AP 의
country IE 에 덮어써진 값을 보여준다.** 국내에서 MY 이미지를 검증하면 KR 로 나오는 게 정상이다.

검수 보고서에는 regdom 을 넣지 않는다. 한때 Wi-Fi 행으로 넣었다가 뺐다.
`iw reg get` 값이라 국내에서 검수하면 해외 기기 보고서에 KR 이 남아 오해를 산다.
국가 설정 확인은 출하 전 `cmdline.txt` 로 하는 것이 맞다.

```bash
grep -o 'cfg80211\.ieee80211_regdom=[A-Za-z]*' /boot/firmware/cmdline.txt | wc -l   # 1
sudo raspi-config nonint get_wifi_country
```

### 5GHz 채널 — 실측

**PiBrain 은 Pibo 와 같은 라즈베리파이 보드(Pi 4 · CYW43455)를 쓴다.**
그래서 아래 실측이 PiBrain 에 그대로 적용된다. 재측정할 필요 없다.

- Raspberry Pi OS Bookworm 이 까는 CLM blob 의 **PH 항목이 5725~5850 MHz 를 안 준다.**
  `regdom=PH` 면 채널 149~165 가 `disabled`, 5GHz 는 36~48 만 쓸 수 있다.
- 규제 문제가 아니다. NTC MC 002-07-2024 는 5470~5850 을 250 mW 로 허용하고 Linux regdb 도 허용한다.
  **펌웨어 blob 결함이다.**
- 같은 기기에서 `iw reg set` 만 바꾸면 KR/MY/US 는 149~165 가 20 dBm 으로 열리고, PH/JP 는 막힌다.
- **접속한 AP 의 country IE 가 regdom 을 덮어쓴다.** US 로 두고 KR 을 방송하는 AP 에 붙으면 KR 로 바뀐다.
- **결정**: 필리핀 이미지는 `setup_country.sh PH --regdom=KR`.
  timezone 은 Manila, 무선만 KR. KR 이 여는 채널은 PH 허용 범위 안이고 phy0 가 전 대역을
  20 dBm 으로 캡하므로 출력도 한도 안이다.
  공유기가 PH 를 방송하면 되돌아가지만, 그 경우는 PH 로 구워도 똑같이 못 붙는다.
- 말레이시아는 `setup_country.sh MY` 만. MY 는 열려 있다.
- 현장 안내: 5GHz 는 채널 36~48 고정 · 폭 80 이하 · 11ac.
  160MHz 블록은 둘뿐이고 둘 다 DFS 를 포함한다.

---

## 화면 v2 (260924) — Pibo 시안 B 를 그대로

**유일한 화면이다.** 예전 화면(v1)과 `?ui=` · 쿠키 `pibo_ui` 전환은 260929 에 지웠다(Pibo 와 같이 — Pibo CLAUDE.md 'v1 삭제').
`index_v2.html` 은 `ide/templates/index.html` 로 이름이 바뀌었다. `design/` 은 Pibo 와 같은 파일로 맞췄다(전엔 오래된 사본이었다).

**원본은 Pibo 리포다.** 배치·색·동작 설명과 검증 기록은 openpibo-os.pibo 의 CLAUDE.md '화면 v2' 에 있다.
여기서는 PiBrain 에서 다른 점만 적는다. 고칠 땐 **양쪽을 같이** 고칠 것.

| 파일 | 출처 | PiBrain 에서 바꾼 것 |
|---|---|---|
| `design/pibo-ui.css` `pibo-ui.js` `sync.sh` `README.md` `index.html` | Pibo `design/` (공용 키트) | 없음. **Pibo 쪽이 원본** — 거기서 고치고 `design/sync.sh ~/openpibo-os.pibrain` 으로 가져온다 |
| `design/fonts/` (Pretendard 보통·굵게 두 벌, SIL OFL) | Pibo `design/fonts/` | 없음. 원본 배포판 파일 그대로 — 이유는 Pibo CLAUDE.md '다듬기'. **파일은 `ide/static/fonts/` 에만** 있고 도구·분류기 서버가 IDE(80) 로 넘긴다(`SharedFonts`, 260929) |
| `ide/static/pibo-ui.*`, `tools/static/pibo-ui.*`, `classifier/static/pibo-ui.*`, `*/static/fonts/` | `design/sync.sh` 가 만든 사본 | 직접 고치지 말 것. `bash design/sync.sh --check` |
| `ide/static/launch.html` | Pibo | 제목·브랜드만(도구 포트는 260930 부터 Pibo 와 같은 50000) |
| `ide/templates/index.html` (전 `index_v2.html`) | Pibo | 브랜드 `PiBrain`(fa-brain), 버전 아이콘 fa-brain, 소스 링크. 배치는 261118 부터 **A안**(파일 서랍 · 오른쪽 실행 화면 · 아래 상태 줄 — Pibo CLAUDE.md 'A안 배치') |
| `ide/static/v2/ide.css` `ide.js` `vendor/toolbox-search.*` | Pibo | 주석의 탭 이름만 |
| `ide/static/index.js` | Pibo 를 기준으로 | H/W 검수(50050, 4초 뒤 열기). `langFileVersion` 은 260929 부터 Pibo 와 같다(`ko.js`·`en.js` 가 같은 파일) |
| `ide/run_ide.py` | 항목별로 | gzip, `run_blocking`, 실행 로그 `record`/`record_add`, 저장 확인 `saved`, `/` 는 늘 `index.html`. MCU 조회(`get_device`)는 안 가져왔다 |
| `ide/static/ko2en.js` | Pibo 의 새 키 53개를 앞에 끼움 | `v2_tab_robot` = PiBrain. 1·2행은 그대로(`global` 델타). A안 키 4개(`v2_stage` 등)는 Pibo 와 같은 자리(파일 끝) |
| `customblock.js` | | `color_type` **색 값만**(한글 줄 그대로). 261101 중간안 색(260624v1 계열 + 흰 글자 3.3:1, 시작은 조금만 진하게 #D1A909) — 값·이유는 Pibo CLAUDE.md '블록 색' |
| `customblock_toolbox.js` | | 기본 분류 8개의 `"colour"` 값만. **`global` 델타 파일이다** — merge 때 Collect 분류와 떨어져 있어 보통 자동으로 합쳐지지만 확인할 것 |
| `jquery-3.7.1.min.js` | Pibo | 3.1.1 을 지우고 올렸다 |
| `tools/templates/index.html` `static/index.css` | **PiBrain 전용**(Pibo 도구와 마크업이 다르다) | 새로 짰다 — 아래 '도구 화면' |

### 블록 수준 — 쉬움 / 전체 (261116, 사용자)

edge-lab 의 블록 수준을 본떠 IDE 에 **2단계**(사용자: 3단계 대신 2단계)를 넣었다. **편집기 줄의 [파이썬 코드] 왼쪽** [쉬움 | 전체](블록 모드에서만 보인다 — 처음엔 [더보기] 안에 넣었다가 찾기 어려워 밖으로 뺐다, 사용자), 처음엔 **전체**(지금과 같음). 760px 이하는 아이콘만
- 코드는 `ide/static/v2/levels.js` 한 파일(**파이보·PiBrain 같은 파일**, 제품은 `<html data-product>`). `customblock.js`(수정 금지)·`customblock_toolbox.js`(영문판 델타)는 건드리지 않는다 —
  `Blockly.WorkspaceSvg.prototype.updateToolbox` 를 감싸 `toolbox_dict[lang]` 이 오면 쉬움 툴박스로 바꿔 낀다. 그래서 델타 16개는 그대로
- 쉬움 툴박스: 블록 찾기 · 시작·반복(클릭했을 때·**계속 반복**·N번 반복·기다리기) · 만약(만약·만약~아니면·비교·그리고/또는·아니다) · 동작(파이보) · 불빛 · 말·소리 · 화면 · 센서 · AI 눈 · 점수.
  기존 블록은 전체 툴박스 항목(그림자·기본값)을 그대로 가져온다
- 새 블록 `ez_*` 16개 — 카메라·변수·이미지를 블록 안에 숨기고 고르기만 한다: `ez_forever`(while True) · `ez_motion`(로봇 놀이와 같은 동작 16개) · `ez_sound`·`ez_note`(`kids/sounds/*.wav`) ·
  `ez_picture`(`ide/static/ez/<그림>_<가로>x<세로>.png` — `kids/screen.py` 로 미리 그림, 128x64·240x320 두 벌) · `ez_text` · `ez_clear` · `ez_touch`·`ez_pir`(파이보, PIR 은 `send_cmd(30,'on')` 을 한 번) · `ez_button`(PiBrain) ·
  `ez_seen`(얼굴·손·사람) · `ez_gesture`(손동작 7가지) · `ez_emotion`(표정 5가지, 도움 함수 `ez_emotion()`) · `ez_score_add`·`ez_score_reset`·`ez_score`(`ez_score = {'value': 0}` — 함수 안에서도 global 없이 쓰게)
- **더한 쉬움 블록(261116, 사용자)**: 동작에 '멈추기 (처음 자세)'(`stop`) · `ez_mymotion`(도구에서 저장한 `mymotion.json` 이름, 파이보) · `ez_music`(기본 음악 `openpibo-files/audio/music` + **내 음악** `code/`·`myaudio/` 의 mp3·wav, 틀어 두고 다음 블록으로) · `ez_music_stop` · 음 도~높은 도 8개(`kids/sounds/la·si·do2.wav` 추가 — `make_sounds.py`) · [카메라] 분류 `ez_photo`(그대로/얼굴 표시/사물 표시 × 모니터 화면/로봇 화면, 계속 반복 안이면 동영상처럼) · `ez_picture` 에 '모니터 화면' 선택(예전 프로그램은 로봇 화면으로 열림).
  음악·내 동작 목록은 IDE `GET /ez_lists`(`run_ide.py`, 두 리포 같은 코드)에서 받는다. 저장한 값이 지금 목록에 없어도(파일을 지움) 그 값 그대로 열린다(`ez_dyn` 확장). 확인(컨테이너): 파이보 12/12 · PiBrain 11/11 + 기존 17/17. **실기기 확인 필요** — 음악 폴더 내용, `oled.imshow` 로 사진이 OLED 에 보이는 모양
- 만드는 파이썬은 기존 블록과 **같은 definitions_ 열쇠·객체 이름**(camera·_face·detect·oled·device·motion·audio)을 쓴다 — 쉬움·전체 블록을 섞어도 한 번씩만 만든다. 센서·AI 블록은 그 순간 한 번 본다(계속 반복 안에서 쓰는 전제)
- 수준은 브라우저에 기억(`localStorage 'pibo_block_level'`), **파일에는 넣지 않는다**(저장 표시 비교가 꼬인다). 툴박스만 바뀌므로 쉬움에서 전체 수준 파일을 열어도 블록은 다 보인다
- 블록 문구는 `levels.js` 안의 ko/en(`Blockly.Msg.EZ_*`, 툴박스를 그릴 때마다 지금 언어로 넣는다). 메뉴 문구는 IDE `ko2en.js` 의 `v2_level*`
- 확인(컨테이너): 파이보·PiBrain 11/11 — 메뉴, 쉬움 분류(파이보 9·PiBrain 8 + 찾기), 쉬움 블록 25·24개 만들기·코드, 섞은 프로그램의 파이썬(문법·가짜 라이브러리로 실행 순서), 새로 고침 뒤 유지·영문, 전체 예제 열기, 전체로 되돌리기, pageerror 0.
  전체 툴박스 회귀 162·149 블록 오류 0. **실기기 확인 필요** — 센서·카메라 블록 결과, 그림 PNG 가 OLED·LCD 에 맞게 보이는지. 도움말 블록 가이드 끝에 '쉬움 블록' 절이 있다(261120 — `gen_block_guide.py` 가 `PiboLevel.toolbox()` 로 쉬움 툴박스를 받아 `ez_*` 만 그린다. 소제목은 `쉬움 · 동작` 처럼 — 전체 분류와 같은 제목이면 autosectionlabel 경고)

### 파일 목록 아이콘 (261102) — Pibo 와 같다

`index.js` 의 `fmIcon()` · `v2/ide.css` 의 `--fm-*` 는 파이보와 같은 코드다(설명은 파이보 CLAUDE.md '파일 목록 아이콘'). 아이콘에 `data-kind='folder|file'` 을 꼭 넣을 것 — 클릭 처리가 그걸 본다
서랍 [복사·옮기기](261123)도 파이보와 같은 코드다(`copy_popup` · `run_ide.py` 의 `copy_move` — 설명은 파이보 CLAUDE.md·IMAGE.md). **실기기 확인 필요**

### 전체화면 (260930) — Pibo 와 같다

키트(`pibo-ui.js`)가 IDE·도구·분류기의 전체화면 버튼을 맡는다. 탭을 바꾸면 브라우저가 풀고, 돌아오면 한 번 눌러 복귀.
자세한 건 Pibo CLAUDE.md '전체화면'. PiBrain 에서 다른 점: **도구 머리줄에 버튼을 새로 넣었다**(`#fullscreen_bt`, [처음 화면] 옆,
`tools/static/ko2en.js` 끝의 `nav_fullscreen`). IDE 는 Pibo 처럼 [더보기] 에서 상단바로 옮겼다.

도구·분류기를 IDE 안 iframe 으로 합치는 안(C)은 **하지 않는다**(260930, 사용자 결정). 근거(숨긴 iframe 에서 카메라가 안 멈춤·학습이 멈춤·서비스가 안 꺼짐 등)는
Pibo CLAUDE.md 'iframe 으로 합치기(안 C)' 에 있다. PiBrain 도 같다.

### 도구 화면 (260924)

Pibo 도구와 기능·마크업이 달라(REST/SSE, 5탭) 키트의 `pb-v2` 층을 쓰지 않고 **같은 색 토큰으로 따로 짰다.**
`body.v2-app` 이라 키트가 `pb-v2` 를 얹지 않는다.

- 상단바: PiBrain · 도구 | [처음 화면](`#home_bt[data-pb-home]`, 키트 `goHome` — 261123 전엔 [IDE] `backToIDE`) · 전체화면 · 화면 밝기(누를 때마다 부드럽게→밝게→어둡게, 쿠키 `pibo_theme`) · KO/EN
  - 도구 [카메라] 는 기기 LCD 로 보내고 웹은 [캡처] 때 한 장만 받는다(`/capture.jpg`, JPEG 바이트). 서버는 매 장을 JPEG 로 만들지 않고
    누가 달라고 할 때만 만든다(260929, 전엔 초당 약 5장을 받는 사람이 없어도 base64 로 만들어 두었다). `/capture_frame`(base64 JSON)·
    `/camera_stream`(새 그림일 때만) 은 외부 도구용으로 남겨 뒀다. 도구 서버도 gzip
  - 고른 적 없으면 늘 **부드럽게**(260929, OS 어두운 모드를 따르지 않는다). 파이썬 편집기 테마를 따로 고르면 기억하고
    바탕을 그 테마 색으로 고정한다 — Pibo CLAUDE.md '화면 밝기' 참고
- 왼쪽 레일: 버튼 · LED · 카메라 · 음성 · 화면. 본문은 카드, 넓으면 여러 칸(`auto-fit, minmax(340px)`)
- **2분할(261102, 사용자)**: 왼쪽 = 큰 PiBrain 그림, 오른쪽 = 탭 줄(예전 왼쪽 레일) + 조작 카드. 카메라 칸·[화면] 미리보기 카드·[버튼] 1~4 상태 칸은 그림이 대신해서 뺐다.
  [모니터 화면에 보기] 사진 = 그림 속 화면. [음성] 목소리에 '기계 목소리 (espeak)' 추가(261102 — 파이보 도구·IDE 블록과 맞춤, `/tts?voice=espeak` 는 `Speech.tts` 라 목소리 모델을 안 올린다. 기기에 espeak 설치돼 있음 — 사용자 확인 261102, IDE 말하기 블록도 이미 씀). [음성] 말하는 동안 그림 오른쪽 위에 말풍선(글자 두 줄 + 소리 물결, `/tts` 가 다 말한 뒤 답하면 닫힘 — 스피커 자리는 확인 필요라 안 그림). [화면] 탭에서 보내기 전에 고친 글자는 그림 화면에 미리보기(위에 '미리보기' 표시 — 보내기·지우기·처음 화면으로 하면 꺼짐, 탭을 떠나면 실제 상태)
- **기기 그림(261102, 사용자)**: 왼쪽(900px 이하는 위)에 PiBrain 그림(`templates/index.html` 의 `.tl-device` SVG + 화면 canvas). 사진 대신 SVG 로 그려 부품만 바꾼다.
  LED = 오른쪽 흰 네모(NeoPixel 1개, 사용자 확인), 버튼 자리 = **십자: 위 4 · 왼쪽 1 · 오른쪽 3 · 아래 2**(사용자 확인 261102).
  LED·화면은 **이 페이지가 보낸 것만** 그린다(`devLed`·`devSetScreen` — 학생 프로그램·로봇 놀이가 바꾼 건 모른다, 그림 아래 안내). 버튼은 SSE 실제 눌림.
  화면: 처음·카메라 끔·[처음 화면으로] = IP 화면 흉내(`network_disp.py` 줄 자리, IP 는 주소창 호스트), [화면에 보내기] = 미리보기 canvas 복사, 지우기 = 배경색, 카메라 켬 = 카메라 아이콘(영상은 안 받는다 — 대역폭)
- 색은 `tools/static/index.css` 의 `--c-*` — **IDE `v2/ide.css` 와 같은 값.** 같이 고칠 것
- 이모지를 Font Awesome 아이콘으로 바꿨다. 그러려고 `tools/webfonts/`(fa-solid·brands)를 두고
  `run_tools.py` 에 `/webfonts` 를 마운트했다. 전에는 마운트가 없어 아이콘이 빈칸이라 이모지를 썼다.
  **261120 에 `tools/webfonts/`·`classifier/webfonts/` 와 그 마운트를 지웠다** — 260929 부터 `SharedFonts` 가 fa-* 를 IDE(80)로 넘겨서 사본이 한 번도 안 쓰였다(파이보도 같음)
- `ko2en.js` 의 문구에서 이모지·✓ 를 뺐다. 1·2행은 그대로(`global` 델타)
- 버튼 안 아이콘을 지우지 않게 카메라 버튼은 라벨 `<span>` 만 바꾼다(`setCamLabel`)
- 서비스 꺼짐: `/health` 를 5초마다 보고 두 번 연속 실패하면 배너 + [다시 켜기](`launch.html` 로 다시 연다).
  다른 도구를 켜거나 IDE 에서 코드를 실행하면 `tools.service` 가 꺼지기 때문이다
- id·onclick·API 는 그대로다. 검증: 5탭 × 한/영 × 부드럽게/어둡게 pageerror 0, 가로 스크롤 0(420px 포함),
  배너 뜨고 사라짐
- **현장 버그 3개 (261001)** — "버튼이 안 잡힌다 · 카메라가 다른 탭에서도 켜져 있다 · 카메라를 끈 뒤 LED 가 안 된다"
  - **버튼: gzip 이 SSE 를 막았다.** 기기의 starlette **0.41.2** `GZipMiddleware` 는 `text/event-stream` 도 압축하고, 압축기가 작은 이벤트를
    모아 두고 스트림이 끝날 때까지 안 내보낸다(재현: 이벤트 30개가 2조각으로, 3초 뒤 한꺼번에). 260929 에 gzip 을 넣은 뒤로 [버튼] 이 죽어 있었다.
    `GZipExceptSSE` 가 `*_stream` 경로만 gzip 을 건너뛴다. starlette 0.45+ 는 스스로 뺀다 — **컨테이너 starlette 1.7 로는 재현이 안 되니
    시험은 기기 버전(fastapi 0.115.4 · starlette 0.41.2)으로 할 것**
  - **카메라 자동 끄기**: [카메라] 메뉴를 떠나거나(`switchTab`) 탭이 가려지면(`visibilitychange`) 끈다. 다시 켜는 건 사람이 [카메라 켜기]
  - **카메라 끌 때 read 와 release 가 겹쳤다.** `vision_task.cancel()` 은 `to_thread` 로 도는 `camera.read` 스레드를 못 멈춰서, 그 스레드가
    `capture_array` 하는 중에 `cap.stop()/close()` 가 돌았다(가짜 카메라로 5번 중 4번). 이제 루프가 지금 장을 끝내고 나오길 기다린 뒤(최대 5초) release
  - **LED: 원인 확인 필요.** 코드로는 카메라·LCD 쪽이 GPIO12(PWM)·DMA 10 을 건드리는 곳을 못 찾았다. 대신 `show()` 가 멈춰도 서버 전체가 같이
    멈추지 않게 LED 호출을 스레드 + 2초 제한으로 바꿨다(`led timeout` 오류로 돌려준다). 기기에서 볼 것: 도구를 끄고 LED·카메라·network_disp 를
    단독으로 차례로 돌려 어느 단계에서 끊기는지, `pinctrl get 12` 가 PWM0(a0)인지
  - 검증(컨테이너, 기기 버전 fastapi·starlette + 가짜 하드웨어, 실제 `run_tools.py` + 브라우저): 새 코드 9/9, 예전 코드는 버튼 2개·카메라 끄기 2개 실패
  - **기기 확인(261001v2, `fc1a8f31`)**: [버튼] 실시간으로 바뀜. LED 는 업데이트 전에 단독 스크립트로도 안 켜졌다가 손대지 않았는데 다시 켜졌다 —
    접촉 불량이나 데이터 레벨(3.3V 신호 → 5V WS2812B, VIH 0.7×VDD) 쪽으로 의심. 보드에 레벨 시프터가 있는지 **확인 필요**
  - **버튼 놓침(261113)**: 기기에서 잰 한 번 누름은 200~414ms 인데, H/W 검수는 1초·로봇 놀이는 0.2초(+LCD 그리기)·도구는 0.1초마다 그 순간 상태만 읽어
    눌림을 놓쳤다(검수는 대부분). `openpibo/modules/buttons.py` 의 `ButtonWatcher` — 따로 도는 스레드가 10ms 마다 읽고 20ms(2번) 같아야 바뀐 것으로 치며
    눌림을 횟수로 센다. 도구 `/button_stream` 은 `{"state":{…},"press":[번호…]}`(연결되자마자 지금 상태 한 번), 화면 기록은 `press` 로.
    검수 `test.py` 는 시작할 때 만들어 두고 1초 줄의 on = '지금 눌림 또는 지난 1초에 눌림', 로봇 놀이 `PiBrainRobot.poll_inputs` 는 `pop_presses()`.
    `get_button`(블록·API)은 그대로. 확인(컨테이너, 가짜 버튼 — 접점 떨림·바쁜 메인 스레드): 30~400ms 눌림 40번 다 셈. **실기기 확인 필요**

- 기본 블록 테마(`index.js`)의 `colorTertiary` 오타가 `colourTertiary` 로 고쳐졌다(Pibo 에서 같이 옴)
- 파이썬 편집기는 v2 전용 테마 `pibo-light`/`pibo-dark`
- **움직임(260929)** — Pibo CLAUDE.md '화면 v2 → 움직임' 과 같다. PiBrain 에 들어간 것: IDE(상태 숫자 올라감·연결 점 숨쉬기·
  파일 서랍 칸 떠오르기(예전 [PiBrain|파일] 탭)·파일 목록 빈 줄·대화상자 등장), 분류기(결과 막대·숫자, 카메라 HUD, 보관함 빈 카드, 탭 전환),
  대기 페이지(배경·진행 링, 밝기 따름, 상단 이름 Pibo → PiBrain). 도구는 마크업이 달라 안 넣었다

검증(컨테이너, 가짜 소켓): v2 동작 22/22, 기존 동작 27개 중 26(실패 1개는 테스트 탭이 뒤에 있어 늦게 뜬 것 —
Pibo 에서도 같다), 560~1960px 한/영 상단바 넘침 0, 편집기 폭 0, pageerror 0. v1 삭제(260929) 뒤에도 같은 결과.
**실기기로는 아직 안 봤다.**

## 로봇 연동 일원화 (261104 착수)

기준·순서는 Pibo CLAUDE.md '로봇 연동 일원화'. 실측 스크립트 `system/bench_models.py` 는 **Pibo 와 같은 파일**(고치면 같이) — 사용법은 Pibo CLAUDE.md '모델 실측 스크립트'.
시험 PiBrain 은 RAM 7.7GB 라 `--combo` 의 메모리 판단은 파이보(1.8GB) 값으로 한다. 납품 PiBrain 은 2GB
- **모델별 실측(261106, fc1a8f31)** 표는 Pibo CLAUDE.md '모델 실측 스크립트'. 요점: 얼굴 구분 0095 33ms(dlib 489ms), 찾기 0005 64ms, 사물 ed-s-320 376ms, MediaPipe 손·자세 약 200ms, throttled 0x0

- 2단계(261104): 분류기 사진 특징·MoveNet 을 onnxruntime 으로, `TeachableMachine`·TFLite 런타임·`openpibo-detect-models` 제거(TM 블록 주석 코드도 지움) — Pibo CLAUDE.md '분류기 → 기기 요구'
- 6단계(261104): 같은 점수 점검 — `system/score_check.py`(Pibo · edge-lab 과 같은 파일) · `classifier/static/check.html`(Pibo 와 같은 파일). 쓰는 법은 Pibo CLAUDE.md '로봇 연동 일원화'
- 5단계(인증)는 넣지 않는다(사용자). 7단계(261104): edge-lab 가르치기가 로봇 형식으로 저장하고 [로봇으로 보내기] 로 분류기 `POST /api/models`(50010)에 보낸다 — Pibo CLAUDE.md '로봇 연동 일원화'
- **오프라인 전용 — 로봇이 돌 때 실행되는 코드는 모델을 내려받지 않는다(261104, 사용자).** 모델은 이미지 작업 때 `sudo bash system/fetch_models.sh`(사람이 따로 돌리는 도구, 파이보와 같은 파일)로 `/home/pi/.model` 에 넣는다. `bench_models.py --fetch` 는 뺐다
- **파이썬 API·블록은 그대로 호환, 바꾸는 건 함수 안에서만(261104, 사용자)** — Pibo CLAUDE.md '로봇 연동 일원화'
- 3단계(261104): 얼굴 dlib 제거(찾기 0005 · 구분 0095 · 점은 MediaPipe 에서 dlib 68점 번호로 · 파일 JSON · 추적기 OpenCV CSRT) — Pibo CLAUDE.md '얼굴 (261104)'. `vision_face.py` 는 Pibo 와 `detect_mesh_vis` 글자 위치 한 줄만 다르다
- **사물 추적 삭제(261106, 사용자)** — 라이브러리 함수 3개·IDE 블록 3개(예전 프로그램은 불러올 때 걷어낸다). PiBrain 도구에는 원래 없었다. 자세한 건 Pibo CLAUDE.md '얼굴 (261104)' 의 '사물 추적 삭제'
- **얼굴 모델은 처음 쓸 때 올린다(261126, 성능)** — `Face()` 는 파일 검사만, 기능마다 처음 부를 때 그 모델만(0005·0013·0003·0095·MediaPipe, `import mediapipe` 도 그때). `Face.preload()` 로 한꺼번에 — 도구 `ensure_face` 는 preload 로 예전처럼 미리 올린다. 자세한 건 Pibo CLAUDE.md '얼굴 (261104)'
- **도구 [카메라] '얼굴 구분' 타일(261113, 파이보·PiBrain 도구)** — 예전 시험 화면 `system/face_web.py`(261106)를 지우고 도구로 옮겼다. 몸통은 `openpibo/modules/face_tool.py`(`FaceTool`, 두 리포 **같은 파일**) — 라이브러리 `Face` 의 `train_face`·`recognize`·`delete_face`·`save_db`·`load_db` 만 쓴다. 타일을 고르면 패널: 이름 + [등록](지금 카메라 그림의 가장 큰 얼굴) · 등록한 얼굴 목록(이름·장수·×) · [모두 지우기] · [내보내기](`facedb.json`) · [가져오기](형식·모델이 틀리면 목록 그대로). 관리 탭은 따로 두지 않았다(사용자). **목록은 접어 둔다(261113, 사용자)** — 늘 보이는 건 이름 칸·[등록]·[기준] 막대, 목록은 `▸ 등록한 얼굴 · N명` 한 줄(누르면 펼침, 브라우저에 기억 `pibo_face_list`), 내보내기·가져오기·모두 지우기는 `⋯` 메뉴, 긴 안내는 `?` 를 눌러 펼친다(태블릿엔 마우스 올리기가 없어 누르는 방식). REST 는 두 도구가 같다: `GET /face/list` · `POST /face/train {name}` · `POST /face/delete {name|'*'}` · `GET /face/export` · `POST /face/import`(본문 JSON, 5MB) → `{ok,msg,count,name,names,ready,error}`(msg 는 `ko2en.js` 키). 인식 결과는 다른 타일처럼(파이보 socket.io `stream`, PiBrain `/vision_result`) `민수 0.18 | ? 0.62`, 그림에는 파랑(등록)·회색 `?` 상자 + PIL 한글 이름표. **얼굴 정보는 `/home/pi/code/facedb`**(`Face.save_db` JSON, 바뀔 때마다 저장, pi 소유) — IDE 블록 [얼굴 사전 불러오기] 기본값(code · facedb)과 같아 도구에서 등록한 얼굴을 학생 프로그램이 바로 쓴다. 공장 초기화 때 `code/` 와 같이 지워진다. **[기준] 막대(0.1~0.8, 처음 0.4)** — 수업 거리로 바꿀 수 있게(사용자): 낮추면 엄격(같은 사람도 `?`), 올리면 느슨(다른 사람 오인). `POST /face/threshold {value}` → `face.threshold`, 목록 응답에 `threshold`. 라이브러리 기본 `THRESHOLD = 0.4` 는 그대로고 도구를 다시 켜면 0.4. 학생 코드는 `face.threshold = 0.3`(블록은 없다). PiBrain 은 카메라가 꺼져 있으면 `face_err_camera`. 확인(컨테이너, LFW 가짜 카메라, 실제 서버 + 브라우저): 파이보 21/21 · PiBrain 22/22(등록·구분·지우기·내보내기·가져오기·잘못된 파일·파이보 파일을 PiBrain 에서 열기·한/영·390/768/1024 넘침 0). **실기기 확인 필요**

## 파이보와 다른 점

Pibo 리포의 변경을 가져올 때 **항목마다 적용 여부를 먼저 판단한다.** 소스를 통째로 덮어쓰지 말 것.

| 항목 | Pibo | PiBrain |
|---|---|---|
| 서보 | 10축 | **없음.** 발 서보 워치독·모션 편집·`motor_test` 전부 무관 |
| 표시장치 | OLED 128x64 (`Oled`) | LCD ILI9341 240x320 (`OledByPiBrain`) |
| LED | MCU 명령(`#20:r,g,b!`) 네오픽셀 | NeoPixel 1개 직결, GPIO12 (`DeviceByPiBrain.led_on_s`) |
| 입력 | PIR·터치·버튼·DC (MCU) | 버튼 4개 직결, GPIO 4/17/27/26 pull-up (`get_button(1~4)`) |
| IDE 블록 | `device_eye_*` `device_get_*` | **`device_pibrain_*` 별도 세트.** 아래 참고 |
| MCU | 있음 (`send_raw`, 펌웨어 버전) | **없음.** 검수 보고서에 Firmware 행이 없다 |
| 배터리 | 게이지 있음 | 없음 |
| 진입 UI | IDE v2 A안(261118 — 상단바 + 파일 서랍 + 오른쪽 실행 화면. 아래 상태 줄은 261123 에 뺐다) | 동일. 배터리 칸 없음. 랜딩 페이지는 쓰지 않는다 |
| Tools | socket.io + 모션 편집기·시뮬레이터 | REST/SSE. 버튼·LED·카메라·TTS·LCD 5개 패널. 컨셉만 같다. 화면은 v2 색으로 따로 짰다(260924) |
| Classifier | teach-lab 방식(260924) | 같다(260924~). 언어 저장 키만 `classifier_language` |
| 마이크 | 2-mic HAT (`arecord -D plug:dmic_sv`) | 보드에 따라(261130 — 있는 보드는 같은 `dmic_sv`, 도구 [듣기] 카드는 있을 때만) |
| UART | 없음 | `system/uart_ctrl.py`, `openpibo/usb_uart.py` |
| 라즈베리파이 보드 | Pi 4 · CYW43455 | **동일.** 무선·regdom 관련은 그대로 적용된다 |
| 예제 | Pibo 구성 | 구성이 다르다. `collect.json` 은 `main` 에 있고 `global` 에서만 뺀다 |

라이브러리는 파일마다 Pibo 와 다를 수 있으니 통째로 덮어쓰지 말고 diff 를 보고 옮길 것.

**사물 인식은 Pibo 와 같은 easydetect ed 모델 파일이다(261026)** — `openpibo/modules/ed_onnx.py`(Pibo 와 **같은 파일**, 같이 고칠 것)로 onnxruntime 만 쓴다.
- **ed-s-320 은 261116 에 8비트(QDQ) 판으로 바뀌었다** — 파일 이름·입출력·메타데이터가 같아 코드는 그대로. 기기에는 새 파일 + `.model/VERSION` 다시 만들기. PiBrain 실측(261116, fc1a8f31, throttled 0x0) 중간 290ms · 최고 RSS 179MB(예전 float 376ms), 파이보는 열 때문에 316ms. 자세한 건 Pibo CLAUDE.md '사물 인식'
자세한 건 Pibo CLAUDE.md '사물 인식'. 요점:
- 기본 `/home/pi/.model/object/ed-s-320.onnx`(`vision_detect.py` 의 `OBJECT_MODEL` 한 줄). lab 에서 받은 `job<번호>.onnx`(261028 전엔 `pibo-job<번호>.onnx`) 는 `load_object_model(파일)`·블록으로 고른다. 블록 기본 글자 `job1`.
  이름·conf 는 파일 안 메타데이터(`easydetect.names`·`easydetect.conf`), 입력 크기도 파일에서 읽는다
- lab `pibo/detect.py` 는 불러오지 않는다(비교 기준일 뿐). 못 쓰면 이유를 담은 오류(다른 모델로 바꾸지 않는다)
- 예전 사물 인식 모델의 코드·가중치·고지는 지웠다. `/home/pi/.model` 은 Pibo 것을 그대로 넣는다 — IMAGE.md '모델 폴더'.
  **기본 파일이 기기에 없으면 사물 인식이 오류로 멈추니 코드보다 먼저 넣을 것**
- 도구 [카메라] 는 `detect_object_vis`(PIL)라 한글 이름이 그대로 그려진다

**파이썬 패키지 (260930)** — `requirements.txt`(새로 만듦, Pibo 와 같은 목록)가 리포 코드가 import 하는 것이다. 예전 OS 에서 올린 기기의
안 쓰는 패키지(TF·torch·ultralytics·MeloTTS 잔재 등, site-packages 5.5GB 의 대부분)는 `system/venv_prune.py` 로 걷어낸다(Pibo 와 **같은 파일**).
기기 상태(261001, `fc1a8f31`): `venv_prune.py` 가 **지울 것 0개**(남김 111개) — 이미 정리돼 있다. **261116 에 4개(`dlib`·`openpibo-dlib-models`·`openpibo-detect-models`·`tflite-runtime`, 약 221MB)를 더 지웠다** — 261104 에 코드에서 뺀 것. 남김 105개, import 38/38, `pip check` 의 mediapipe→jax 줄은 예상된 것(jax 를 안 불러온다). 남은 선택 항목 pandas·scikit-learn·seaborn(약 143MB)은 학생 수업용으로 남겨 둔다(사용자, 261116 — `--optional` 쓰지 말 것). `--jax`(약 265MB)는 260930 에 지웠다
`ultralytics`·`torch` 는 이제 코드가 import 하지 않으므로 여기서 같이 빠진다. 사용법은 IMAGE.md '안 쓰는 패키지 걷어내기'

### PiBrain 전용 블록 — `device_pibrain_*`

Pibo 의 `device_*` 블록은 MCU 시리얼 명령을 쓴다. PiBrain 은 MCU 가 없어 전부 막혀 있고,
대신 GPIO 를 직접 쓰는 블록이 따로 있다. **툴박스 Device 카테고리에 살아 있다.**

| 블록 | 생성 코드 | 하드웨어 |
|---|---|---|
| `device_pibrain_button` | `device.get_button(n)` | 버튼 4개. 드롭다운 `SW1`~`SW4` → `1`~`4` |
| `device_pibrain_led_on` | `device.led_on(r, g, b)` | NeoPixel 1개 |
| `device_pibrain_led_colour_on` | `device.led_on_s('#rrggbb')` | 〃 (색상 피커) |
| `device_pibrain_led_off` | `device.led_off()` | 〃 |
| `device_pibrain_uart_init/send/close` | `UsbUart` | `/dev/ttyUSB0` |

전부 `from openpibo.device import DeviceByPiBrain as Device` 를 쓴다. 로케일 키도 ko/en 양쪽에 있다.

### 이미지 분류는 CustomClassifier — Teachable Machine 아님

Pibo 와 같다. Teachable Machine 계열(`vision_load_tm` `vision_predict_tm`
`vision_classification`)은 **양쪽 리포 모두 정의·생성기·툴박스에서 비활성**이고,
살아 있는 것은 `vision_load_cf` / `vision_predict_cf`(`CustomClassifier`) 뿐이다.

`openpibo/vision_classify.py` 의 `class TeachableMachine` 과 주석으로 남아 있던 TM 블록 코드는 261104 에 지웠다(Pibo 와 같이, 사용자).

### 분류기 (260924) — Pibo 와 같은 teach-lab 방식

**카메라는 세로다.** 카메라를 시계 반대 방향 90° 돌려 달았고 `vision_camera.Camera.read()` 가 되돌려 세로 480x640 을 준다(LCD 240x320 과 같은 3:4).
그래서 그림을 줄이는 곳은 전부 **비율을 지킨다**(260930): 분류기 스트림 `to_jpeg`(240x320), 도구 [웹에 표시] `to_jpeg`(240x320), 화면의 카메라 칸도 세로.
전엔 둘 다 320x240 으로 줄여 찌그러졌고, 분류기는 학습(찌그러짐)과 추론(안 찌그러짐) 그림이 달랐다. 그 전에 학습한 모델은 다시 학습할 것.
`Camera.draw_bitmap` 도 카메라 그림과 같은 480x640 으로 만든다(전엔 640x480, LCD 는 다시 늘려 그려서 같아 보였다)

**TensorFlow 를 쓰지 않는다.** 예전(TF.js 3.11 MobileNetV2 → keras 변환 → TF 추론)을 통째로 바꿨다.
**원본은 Pibo 리포다** — 구조·검증·가져온 코드(teach-lab)의 규칙은 openpibo-os.pibo CLAUDE.md '분류기' 에 있다.
고칠 땐 양쪽을 같이 고칠 것.

| 단계 | 어디서 | 무엇으로 |
|---|---|---|
| 카메라 | PiBrain → 태블릿 | socket.io `camera_image`, 240×320 JPEG(세로 — 짧은 변 240) |
| 특징 뽑기·학습 | 태블릿 브라우저 | MediaPipe wasm(`classifier/static/vendor/tasks-vision`) + TF.js 작은 MLP |
| 저장 | PiBrain | `POST /api/models` → `/home/pi/mymodel/<이름>/` |
| 추론 | PiBrain | `CustomClassifier` — onnxruntime(이미지, 261104) · MediaPipe(손·얼굴·포즈) + numpy |

- 입력 4가지: 이미지 / 손(한·두 손) / 얼굴 / 포즈(상반신·전신). 학습·시험·보관함 세 탭
- 가져온 파일: `classifier/` 전부, `openpibo/vision_classify.py`, `openpibo/modules/teachlab/`,
  `openpibo/modules/pose/movenet.py`(261104 부터 onnxruntime — TFLite 를 뺐다, Pibo CLAUDE.md '분류기 → 기기 요구'). 교체 직전의
  PiBrain 파일은 Pibo 교체 직전과 공백만 달랐다
- PiBrain 에서 바꾼 것: 화면 문구의 이름(PiBrain), `ko2en.js` 1·2행과 언어 저장 키 `classifier_language`
  (`global` 델타 그대로)
- 블록 `[분류기 모델 … 불러오기]`(260929 전엔 '이미지 모델 설정하기'): 폴더 `mymodel`, 이름 칸에 모델 이름(기본값 '모델 이름'). 라벨 칸은 261001v1 에 뺐다 — 예전 저장본은 불러올 때 걷어낸다(Pibo CLAUDE.md '분류기'). 파이썬 `CustomClassifier.load(model_path)` 도 인자 하나(`label_path` 뺌). 표시는 `cf.draw(img)`·`predict(img, draw=True)`, 블록 `vision_predict_cf_vis`(261001v1, Pibo 와 같음)
  **예전 `model.keras` 는 못 읽는다**(불러오면 다시 학습하라는 오류). 의도한 호환 단절이다
- **[가져오기](261221)** — 보관함에서 [내려받기] zip 을 다시 넣는다(`POST /api/models/import`, 같은 이름이면 `이름_1`, 예전 판(624) zip 은 안내). 규칙·막는 것은 Pibo CLAUDE.md '분류기' 의 [가져오기]. IDE 서랍의 zip 은 풀지 않는다
- 지운 것: `tf.min-3.11.0.js` · MobileNetV2 가중치 · `model.json` · `jszip` · `tfjs_to_keras.py`(`/convert`)
- 사물 인식(`vision_detect`)은 260930 에 Pibo 의 onnxruntime 방식으로 바꿨다(위 '사물 인식' 참고)
- 기기 런타임(`onnxruntime`·`mediapipe`)은 **PiBrain 기기에서 확인 전** — IMAGE.md '분류기 런타임 확인'
- PiBrain 카메라가 좌우 반전 없이 들어오는지 **확인 필요.** 브라우저·파이썬 모두 뒤집지 않는다는 전제다

검증(컨테이너, 가짜 카메라 + headless Chromium): 학습·저장·시험·보관함 e2e 25/25.
브라우저가 저장한 네 모델을 **PiBrain 의 `openpibo`** 로 추론한 답 8/8 일치(tflite-runtime 2.14.0 ·
mediapipe 0.10.18 · numpy 1.26.4). 특징 코사인 이미지 0.96~0.98 · 손 0.99 · 포즈 0.99 · 얼굴 0.83~0.93.
**PiBrain 실기기로는 아직 안 봤다.**

docs 는 `CustomClassifier.load` 변경 뒤 다시 빌드했다(261001, 'docs' 절 — 기기 밖에서 `docs/build.sh`).

### 도구 이름을 파이보와 맞춤 (260930)

- 목소리 `k0`~`k9` → `남성 1`~`여성 5`(도구 `voice_*`, IDE 블록 `VOICE_*`). 값은 그대로
- 비전 기능 이름을 파이보 도구와 같게: 윤곽선·흐리게·만화·선명하게·얼굴분석·얼굴 방향·거리(261203 전엔 '얼굴 특징점')·사물인식·손동작인식·포즈인식·마커인식
- LCD: 개발용 문구(`network_disp.py 재시작`)를 [LCD 처음 화면으로] 로, 빨간 버튼 → 보통 버튼. 글자 칸은 Enter 로 줄바꿈(`\n` 도 그대로 된다)
- IDE 쪽 다듬기(상태 칸·툴박스·블록 문구·인터넷 설정·초기화 확인창)는 파이보와 같다 — Pibo CLAUDE.md '다듬기 (260930)'

### 마이크 — 예전 기록(260930, 블록은 261130 에 풀었다 · 위 '마이크' 절)

`openpibo/audio.py` 의 `Audio.record` 와 `openpibo/speech.py` 의 `Speech.stt` · `SpeechToText` 는
`arecord -D plug:dmic_sv` 를 쓴다. Pibo 의 2-mic HAT 장치명이다. **PiBrain 에는 아직 마이크가 없어
이 경로는 동작하지 않는다.** 나중에 Pibo 와 같은 마이크를 달 예정이라(260930 사용자) **소스는 Pibo 와 같게 넣어 두고
블록만 막는다.**

- **STT 소스(260930)**: `openpibo/speech.py` 는 Pibo 와 설명문만 다르다(SenseVoice + silero VAD, 마이크 DC 제거까지 같음 —
  Pibo CLAUDE.md '음성 인식 · TTS · 메모리'). 고치면 두 리포를 같이 고칠 것. 말 구간이 없으면 `transcribe()` 가 빈 글자를 돌려준다(261118, Pibo·edge-lab 과 같은 계산). SenseVoice 모델 라이선스(FunASR 1.1)는 261118 원문 확인 — 상업 사용 허락, 출처 표시 의무(Pibo CLAUDE.md 같은 절). 모델은 `.model/stt`(Pibo `.model` 그대로 넣으면 있다),
  패키지 `sherpa-onnx`·`sherpa-onnx-core` 1.13.8 은 `pip install` 로 설치(마이크보다 먼저 깔아도 된다)
  - **기기에 설치함(261001)**: `pip check` 깨진 것 없음, numpy 1.26.4·onnxruntime 1.20.1 그대로, `.model/stt` 세 파일 있음(model.int8.onnx 239MB),
    `SpeechToText()` 모델 적재 확인. 마이크가 없어 `listen` 은 아직 못 봤다
- `speech_stt` 블록 — 정의(`customblock.js`)만 있고 생성기·툴박스는 주석(260930). 블록 문구(`ko.js`·`en.js`)는 이미 있다
- **마이크를 달면**: 장치명이 `dmic_sv` 인지 먼저 확인(`arecord -L`), `speech_stt` · `audio_record` 의 생성기·툴박스 주석을
  같이 걷어낸다(셋을 같이 — '자주 나는 실수'). Pibo 마이크처럼 DC 가 섞이는지는 그 마이크로 다시 볼 것
- **⚠ Pibo 마이크를 그대로 꽂으면 안 될 수 있다 — I2S 를 스피커와 나눠 써야 한다(260930 코드 확인).**
  Pibo 는 스피커가 아날로그(`amixer -c Headphones`)라 I2S 에는 마이크 하나뿐이다. PiBrain 은 스피커가 **MAX98357A(I2S)** 다
  (`audio.py` 의 `amixer -c MAX98357A`). NeoPixel 이 GPIO12 PWM 을 쓰므로 아날로그 소리로 돌아갈 수도 없다.
  Pi 4 의 I2S(PCM) 는 GPIO18(BCLK)·19(LRCLK)·20(DIN)·21(DOUT) 한 벌이라 마이크(→GPIO20)와 앰프(GPIO21←)가
  **클럭 두 선을 같이 쓴다.** 마이크 overlay 를 하나 더 얹으면 I2S 컨트롤러를 두 overlay 가 서로 잡으려 한다 →
  재생·녹음을 한 사운드카드로 묶어야 한다. **Pibo 가 이미 `dtoverlay=googlevoicehat-soundcard`(앰프+I2S 마이크 한 카드, `sndrpigooglevoi`)로
  마이크를 읽는다**(260930 기기 확인. 재생만 `asound.conf` 에서 `Headphones` 로 돌린다). PiBrain 은 `dtoverlay=max98357a` 를 이것으로 바꾸는 게 1안 —
  카드 이름이 `MAX98357A` → `sndrpigooglevoi` 로 바뀌므로 `audio.py` 의 `amixer -c MAX98357A` 와 PiBrain `asound.conf` 를 같이 고칠 것.
  클럭이 같으므로 재생과 녹음을 동시에 할 때 샘플레이트가 같아야 한다(dmix/dsnoop 고정 레이트 + `plug` 변환, **확인 필요**)
  - 핀: 코드가 쓰는 PiBrain 핀은 버튼 4/17/27/26, LED 12, LCD SPI0(8~11)+DC 23. I2S 18~21 과 겹치지 않는다.
    단 Pibo 마이크 보드에 버튼·LED 같은 다른 부품이 있으면 그 핀(특히 17)과 겹치는지 보드 회로도로 확인할 것
  - 마이크 전원 전압은 보드 데이터시트로 확인(I2S MEMS 마이크는 보통 3.3V 계열 — 5V 를 넣지 말 것)
- sherpa-onnx 는 마이크 없이 먼저 깔아도 된다 — `SpeechToText().transcribe_file()` 은 마이크를 안 쓴다. 블록은 마이크가 될 때까지 막아 둔다

예전에 막혀 있던 것:

- ~~`audio_record` 블록 막음~~ — 261130 에 풀었다
- 검수 보고서(`test/`)에 녹음 항목 없음. 스피커(`audio`)만 검사한다(마이크 검사 항목은 아직 없다)
- ~~`tools` 에 녹음·STT 엔드포인트 없음~~ — 261130 에 `/mic_info`·`/stt`·`/record` 를 넣었다

남은 음성 블록은 `speech_tts` `speech_tts_play`(261102 — 예전 `speech_otts*`·`speech_etts*` 를 합침, 목소리에 espeak 포함. Pibo CLAUDE.md '예제 주의사항'),
`speech_start_llm` `speech_call_llm` `speech_stop_llm` 등이다.


`speech_tts_play` 에는 `voice` 만 있고 `lang` 필드는 없다. 예제를 손볼 때 주의할 것.

### 알면서 남겨 둔 것

- (261104) `vision_detect.py` 의 `pickle` · `openpibo_dlib_models` · `dlib` import 를 지웠다(추적기를 OpenCV CSRT 로 바꾸면서). 추적기 자체도 261106 에 지웠다
- `system/openpibo_python-*.whl` — 위 'openpibo 는 리포 소스로 임포트한다' 참고.

### 이번에 가져온 것 / 안 가져온 것

가져옴: `conwifi.sh` 802.1X 라벨, `wifi.py` terse 파싱, AP 채널 분산, socket `'connect'`,
classifier keepalive, 외부 서버 의존 제거(라이브러리·IDE 블록·예제),
`setup_openpibo_src.sh`, `setup_country.sh`, `run_ide.py` i18n 키,
classifier 언어 토글, 검수 보고서 구조, Tools 서비스.

안 가져옴: 발 서보 워치독(서보 없음), `restore` 의 모션 파일 삭제(해당 파일 없음),
`motor_test`·`neopixel_test`·`battery_test`(하드웨어 없음), tools 정리(해당 없음),
`tools/static/index.js` 실행비트(Pibo 쪽 실수로 보인다),
`audio_record` 블록 노출(마이크 없음 — 위 항목 참고).

---

## 체험 앱 — 카드 코딩(`cards/`, 50060) · 로봇 놀이(`play/`, 50070) (261028, 시험 중)

**261123 개정(사용자): 폴더·서버를 둘로 나눴다** — 대문 [카드 코딩] · [로봇 놀이], 들어가서 나뉜다. 공용 로봇·화면 그림·효과음은 `kids/`. 원본·자세한 건 파이보 리포 CLAUDE.md '체험 앱' 절·`KIDS.md` 0-0절(같은 코드).
- 카드 코딩: 도전 · 만들기 · 내 재주. 로봇 놀이: **키우기 + 픽셀 그림**(PiBrain 은 몸이 없어 조종하기 대신 — 파이보는 조종하기). IDE [로봇 놀이](`#kids_bt`, `fa-gamepad`)는 로봇 놀이
- **픽셀 그림**(`play/pixel.py`, 261123 — 블록 쌓기를 바꿨다. 사용자: 게임은 교육과 거리가 있고 **물리 버튼을 계속 누르는 놀이는 고장 위험**이라 버튼을 안 쓴다): 태블릿에서 칸을 칠하면 **LCD 에 바로**. 캔버스 12x16 · 24x32(LCD 240x320 에 정수 배율), 연필 · 지우개 · 채우기 · 되돌리기 · 모두 지우기 · 12색. 재미: 움직이는 그림(2~4장, 앞 장이 옅게 비침, 2·4·8장/초) · 그린 순서 다시 보기(약 4초) · 내 그림첩(`/home/pi/.kids/p/1/art/`, 30장) · 저장하면 로봇이 칭찬. **실기기 확인 필요** — LCD 방향, 한 장 그리는 시간(SPI — 8장/초가 되는지), 칠할 때 반응
- `/api/drive` 는 400(모터 없음)
**초등학생**이 코딩 없이 카드로 로봇 친구에게 **재주를 가르치며** 순서·고치기·반복·재사용(함수)을 주제별로 익힌다(차시로 막지 않는다 — 261203)(유치원은 뺐다 — 사용자 결정).
핵심은 **아이가 저장한 재주가 다음 수업의 카드가 되는 것** + 차시 + 아이별 기록. [키우기](다마고치)는 아이별 친구로 남고 2차에서 이벤트·조건의 재료가 된다.
**파이보·PiBrain 같은 코드**(`cards/` · `play/` · `kids/` 통째로, 원본은 파이보 리포 — 고치면 PiBrain 에도 복사). 제품은 `--device pibo|pibrain`.
설계·차시·도전 규칙·확인 필요는 **파이보 리포 `KIDS.md`**.

- **대문 카드로 연다**(261123 — IDE [로봇 놀이] 버튼 `#kids_bt` 는 IDE 상단바의 다른 앱 버튼과 같이 뺐다). 대기 페이지 `launch.html?svc=play` → `/play?enable=on`(IDE 가 띄움) → 50070. 탭을 닫으면 `beforeunload` 가 `/cards|/play?enable=off`(keepalive). 손으로 띄울 때는 `sudo /home/pi/.pyenv/bin/python3 cards/run_cards.py --device pibrain`(또는 `play/run_play.py`)
- **저장 한 벌(261116, 사용자)**: 번호·그림 고르기를 뺐다 — 앱을 켜면 바로 처음 화면, 저장은 `/home/pi/.kids/p/1/` 하나. 반이 바뀌면 [설정] [처음부터 하기]
- **카드 더(261116, 사용자)**: 동작·이동·내 동작(도구에서 저장한 `mymotion.json`, 파이보) · 내가 쓴 말(20자) · 화면(그림·글자, `kids/screen.py`) · 사진 찍기 · 센서 '~할 때까지'(파이보 터치·PIR, PiBrain 버튼) · '만약 ~하면'(3초 동안 살핌 — 주사위 카드는 261120 에 뺐다, 사용자) · 차시 9(이벤트)·10(조건) · **저장한 재주 카드는 1차시부터 [재주] 탭에**(전엔 7차시부터). 음 카드(도~솔)는 다른 카드처럼 아이콘 + 이름(261120 — 큰 글자와 이름이 두 번 나왔다). 자세한 건 파이보 리포 `KIDS.md` '0-1'. **실기기 확인 필요** — 터치·PIR 읽기, 동작 이름, 카메라
- **차시로 막지 않는다(261203, 사용자 — 수업용이지만 개별 사용도 있어 '몇 차시용'을 두지 않는다)**: 카드·도전은 처음부터 전부 열려 있고, 차시 번호·[설정]의 '오늘 차시'·요약의 '오늘 차시'를 뺐다(요약은 깬 도전 · 모은 별 · 내 재주). `lessons` 는 도전을 묶는 주제 순서(쉬운 것부터)로만 쓴다. 다시 넣지 말 것
- **차시·도전은 `cards/content.json` 만 고친다**(`concepts` `lessons` `challenges`, 정답형 `want`·열린형 조건 열쇠). 코드는 안 바뀐다
- 재주 한도: 24개 · 3겹 · 펼쳐 300번 · 줄 20장. 자기 자신을 부르는 재주(`cycle`)·쓰이는 재주 지우기는 막는다. [블록으로 보기] 에서 재주는 IDE **함수 블록**
- 로봇 말은 처음 한 번 6~15초라 **`kids/make_voice.py --device <제품>` 으로 미리** 만든다. 문구는 IDE `ko2en.js` 끝의 `kids_*` 키(두 리포 같은 블록)
- **[설정] — 잠금 없음(261124, 사용자 — 학생도 쓰는 앱이라)**: 상단바 [설정](톱니, `#set_bt`, [처음 화면] 왼쪽) → 목소리·도달 기록·[처음부터 하기](소리 크기는 261215 부터 대문 [설정] 하나)(대문 공장 초기화처럼 두 번 누르기). 전엔 자물쇠 3초 → 숫자 4개(기본 1234) 잠금이었다 — 번호가 공개 문서에 있어 막지 못했고, 대문 공장 초기화도 잠금 없이 두 번 누르기라 규칙이 둘이었다. API `/api/settings`·`/api/report`·`/api/reset`(토큰 없음). 기기의 예전 `settings.json` 에 남은 `pin` 은 읽을 때 버린다. **한/영은 다른 앱처럼 상단바 언어 select**(261120, 사용자)
- **키트 변경**: body `pb-plain` 이면 `pibo-ui.js` 가 `pb-v2` 층을 얹지 않는다(그 층의 앱 버튼 규칙이 카드 색을 덮었다). `design/sync.sh` 가 `cards/static` · `play/static` 에도 복사
- **키우기 친구는 회사 파이보 캐릭터(261124, 사용자 — PiBrain 에서는 머리가 보드. 261123 은 실물 얼굴, 261028~261122 는 써큘러스 캐릭터), PiBrain 에서는 머리가 PiBrain 보드**(검은 화면 속 하늘색 얼굴 · 카메라 · 버튼 넷): `play/static/pet.js`(`PetArt.svg(포즈, {color, hat, glasses, device})` — `kids.js` 가 `C.device` 를 넘긴다). 대문 그림(`pibo-art.js`)과 같은 생김새. 상태 6(normal·happy·hungry·sleepy·sleep·sad) + 돌보기 반응(밥 eat · 놀기 ball · 씻기 wash, 2.5초) + 도전 결과(cheer·oops). 꾸미기: 색(안테나·모자·팻말·밥그릇) · 머리 소품(안테나/모자) · 안경. 돌보기는 **PiBrain 버튼 4개에 맞춰 4가지**(밥·놀기·재우기·씻기 — 늘리지 말 것, 사용자). PiBrain LCD 는 `play/make_pet_png.py` 가 미리 만든 PNG(`static/pet/lcd/`, 36장 — 상태 6 + 반응 3 × 소품·안경 4벌, **보드 머리로**)를 `face.py` 가 친구 색으로 바꿔 띄운다. LCD 에는 **점수 세 줄**(배고픔·기분·졸림, 바뀌면 다시 그림)과 **말풍선**(버튼·화면으로 돌보면 반응 포즈 + 로봇이 하는 말, 2.5초 이상)도 그린다. 글꼴은 리포의 Pretendard(woff2 — 기기 PIL 이 못 읽으면 KDL.ttf, **확인 필요**) — **pet.js 를 고치면 PNG 를 다시 만들 것**
- 세로 스크롤: 키트 `.pb-shell` 이 body 스크롤을 막으므로 `.kids-main` 이 스크롤 칸이다(261028 — 전엔 작은 화면에서 아래가 잘렸다)
- **화면(파이보 OLED·PiBrain LCD)은 IP 정보가 기본이다(261028, 사용자).** 체험 앱은 켤 때·키우기를 나갈 때·끝날 때(Ctrl+C·SIGTERM) `system/network_disp.py` 로 IP 화면을 다시 그린다(`robot.show_network`). PiBrain LCD 는 키우기에서 얼굴을 처음 그릴 때 연다(`OledByPiBrain()` 이 LCD 를 검게 초기화해서, 켜자마자 열면 IP 화면이 꺼진 것처럼 지워졌다)
- 확인은 컨테이너(가짜 로봇)뿐: 서버 51/51, 재주 → IDE Blockly 함수·파이썬 생성까지. **실기기 확인 필요** — 동작 이름(`greeting` 등)·머리 터치 값·PiBrain 버튼 순서·LCD 방향

## 통합 솔루션 층 · [앱] 메뉴 (261201, 사용자 — 시안 승인 뒤 전 화면)

'고급스럽게 = 빼기가 아니라 통합 솔루션 느낌'(사용자). **배치·버튼 글자·크기는 그대로**, 바탕·선·제목·앱 사이 이동만 바뀐다. 두 제품 같은 코드.
- **키트 `design/pibo-ui.css` '통합 솔루션 층'** — '개발자 스타일' 절 **바로 앞**(개발자 스타일이 계속 이기게 — 순서 바꾸지 말 것). 학습지 층의 토큰을 덮는다:
  흰 상단바, 바탕 중립 회색(부드럽게 `#f3f4f6` · 밝게 `#f8f9fb` · 어둡게 `#14161a`), 흰 판 + 옅은 선(`rgba(17,24,39,.10)`) + 옅은 깊이(`--pb-sheet-sh`), 모눈 점 없음(`--pb-grid: transparent`),
  **제목은 고딕**(`--serif: var(--font-ui)` — Gowun Batang 은 싣기만 하고 안 보인다), 앱 이름은 이름표 대신 세로 구분선 + 글자. 안쪽 칸은 테두리 대신 옅은 바탕(`--v2-sunken`), 점선 없음, 꺼진 버튼은 칠하지 않음
- **[앱] 메뉴** `#pb_apps_bt`(키트 `addAppMenu`) — 상단바 제품 이름 바로 오른쪽, `[⋮⋮ 앱]`(999px 이하 아이콘만). 제품 이름 칸 안에 있던 상태 칩(도구 '로봇 준비 중'·'연결 중' 등)은 키트가 `.pb-header__status` 로 꺼내 [앱] **뒤**(8px)에 둔다(사용자 b안 — [앱] 자리가 칩 길이로 흔들리지 않게, 칩을 눌러 로봇 화면이 초기화되지 않게). `body[data-pb-help]` 가 있는 앱 화면에만(대문·도움말·대기 페이지엔 없음).
  누르면 앱 8개(코딩·도구·AI 가르치기·대화·카드 코딩·로봇 놀이·설정·도움말 — 대문 카드와 같은 이름·아이콘·색), 지금 앱은 '지금 쓰는 앱', 아래 [처음 화면] + 로봇 주소. ←→↑↓·Esc.
  옮기는 길은 대문 카드와 같다(`enterService` → 대기 페이지, 코딩 `/ide`, 설정 `/?settings=1` → 대문이 설정 창을 연다, 도움말 :8080). 코딩은 저장 안 했으면 먼저 묻는다(`PiboIDE.leave`, 문구 `home_unsaved`·`home_go`)
- **같이 되살린 기능 수정**(되돌린 프리미엄 커밋에서 기능만): 숫자 칸 [−][+](`input[data-pb-step]` → 키트 `initSteppers` — 도구 시간·반복·녹음 초, piBrain 녹음·LCD 크기·위치), 파이보 도구 [음성] 상태를 제목 줄에, 소리 크기 막대 + 숫자, 인식 결과 빈 칸 안내(`v_result_ph`),
  카드 코딩 동작 버튼 글자, 카드 '음…' → **'생각하기'**, 대화 꺼진 모델 카드도 읽히게·누를 칸 36px, 글자 12px 이상
- 되살리지 않은 것(기능이 아님): 카메라 HUD 빼기, 슬라이더 채움, 개발자 스타일 VS Code 모양, piBrain 그림 다시 그리기. 도구 표 머리의 부위 한글(`M0` 아래)은 뺐다(사용자)
- 확인(컨테이너 미리보기): 두 제품 전 앱 × 밝기 3 캡처 — 넘침·pageerror 0, 모든 앱 화면에 [앱], 메뉴 열기·옮기기. **실기기·태블릿 확인 필요**

## 회사 색 · 새 배치 (261222, 사용자 — 시안 승인)

'검은 판·노란 덩어리가 촌스럽다', '화면이 너무 하야면 오래된 노트북에서 반사된다' 는 의견으로 색을 회사 캐릭터 그림에서 다시 뽑았다. **색에 관해서는 이 절이 앞의 '학습지 층'·'앱 색 B안'·'통합 솔루션 층' 설명보다 기준이다.** 두 제품 같은 코드.

- **색은 키트 `design/pibo-ui.css` '회사 색 층' 한 곳**(개발자 스타일 절 바로 앞). 바탕 옅은 회청색 `#e6ebf1`(부드럽게) · 판 `#f6f8fa` · **하늘색 `--v2-robot` `#d3e4f5` = 로봇이 있는 자리**(도구 [동작]·[기기] 왼쪽, piBrain 그림 칸, 대화 왼쪽, 음성 [듣기], 키우기·조종하기, 카드 줄, 대문 그림 바탕) · 파랑 `#2563c9` 은 **주 버튼·고른 것·내 말풍선에만**(큰 면에 쓰지 말 것) · `--v2-work` 블록 작업판
  - 앱마다 다르던 색(`--app-*`)은 모두 파랑 하나. 뜻이 있는 색(블록 분류·카드 종류·빠른 색·돌보기)만 남긴다
  - 칸은 선 대신 밝기 차이로 나눈다: 판 둘레 선 `--pb-sheet-line` 은 투명(개발자 스타일만 선), 그림자 없음, 제목 앞 노란 띠 없음, **판 안에 또 상자를 겹치지 않는다**(AI 가르치기 종류·piBrain 도구 카드는 줄 하나로)
  - 새 화면을 만들 때: 큰 검은 판·원색 덩어리·누런 노랑을 쓰지 말 것
- **배치 셋**: ① 코딩 빈 작업판 — 맞물린 흰 블록 모양 줄 셋(`#v2_start`, 색 없음 — 원색 블록 모양은 촌스럽다고 하여 뺐다), 출력이 비어 있으면 손 흔드는 로봇(`#v2_hello`, `ide.js` 3-2)
  ② 대화 — 왼쪽 하늘색 칸에 모델·로봇·[로봇이 할 수 있는 것](접히면 짧은 표 `#can_mini`), 오른쪽 대화. 해 볼 말은 시작 전엔 줄 목록, 대화 중엔 입력 위 한 줄. 1000px 아래는 왼쪽 칸이 위 한 줄이 된다
  ③ 도구 [음성] — 왼쪽 말할 글자(크게) → [말하기] → 목소리 표(남성·여성 × 5 + 기계 목소리), 오른쪽 둥근 마이크 → 들은 말(말풍선) → 녹음
- 로봇 그림은 `pibo-art.js` 의 `hello` 장면. `sync.sh` 가 이 파일을 싣는 앱(대화 · 파이보 도구)에 사본을 둔다. 개발자 스타일에는 캐릭터·블록 모양을 넣지 않는다
- 도움말(`mycss.css`·`conf.py`)·H/W 검수(`test/index.html`)의 색은 키트를 못 써서 따로 적혀 있다 — 키트를 고치면 같이

## piBrain 부팅 화면 (261222, 사용자 — 시안 승인)

piBrain LCD 부팅 그림 `system/pibrain320.jpg`(piBrain 리포)를 AI 생성 그림에서 **직접 그린 그림**으로 바꿨다 — 작업실에서 학생이 브이를 하면 piBrain 이 손을 알아보고, 모니터에는 블록·파이썬 코드와 컵 알아보기, 아래는 나무에 새긴 `pibrain` 간판.
- 그리는 스크립트는 파이보 리포 `design/boot/pibrain_boot.js`(SVG, 만드는 명령은 파일 머리). 파일은 LCD 크기 그대로 240x320. 맨 위 들보는 버전 글자·진행 표시 자리라 어둡게 둔다
- 고른 기준(사용자): 교구로 할 수 있는 것을 한 장면에 · 눈에 띄게 · 개발자 스타일도 있으니 유아틱하지 않게 · 네온·떠 있는 창 같은 'AI 그림' 느낌 없이 · 디테일과 사실성. 파이보 부팅 화면(OLED `system/pibo.jpg`)은 그대로
- **실기기 확인 필요** — LCD 색·밝기

## 파이보 캐릭터 — 회사 그림 그대로 (261222, 사용자 — '우리 회사 캐릭터니까 똑같이 해도 됨')

회사 캐릭터 그림에서 비율·색을 재서 파이보가 나오는 그림과 아이콘을 모두 그대로 옮겼다. **앞의 '호빵 머리' 설명(261124)보다 이 절이 기준이다.**
- 머리 폭을 W 라 하면: 머리 높이 .83W(옆으로 넓은 둥근 모양) · **외곽선 없이 음영**(흰색 → `#dfd8e2` 그라데이션 + 아주 옅은 테 `#d3ccd8`) · 안경 알 지름 .36W(굵은 `#2b2a2b`, 다리는 머리 끝까지) ·
  눈 .18W 새까맣게 `#1c1c1e` + 흰 반짝임 하나 · 볼 `#fc94b8` 동그라미 .18W · 입 폭 .2W 짙은 `#4a0b10` + 혀 `#fb6e89` · 안테나 파랑 `#0594dc` 굵은 고리 + 작은 고리 둘 · 명찰 `#3b3c3f` · 반짝임 `#fcd411`
- **키우기에서 안경을 안 쓰면 눈을 1.1배로**(사용자 — 1.4배는 너무 크고, 그대로는 밋밋하다). 안경을 쓰면 회사 그림 크기 그대로
- 파일: `ide/static/v2/pibo-art.js` · `play/static/pet.js`(사본 `cards/static/pet.js`) · piBrain LCD PNG 36장(`play/make_pet_png.py`) · `design/marks/pibo.svg`(하늘색 둥근 칸 + 얼굴 — 키트 `--pb-mark-pibo`·도움말 상단바·H/W 검수·파이보 탭 아이콘 `icon.png` 가 같은 그림). 하나를 고치면 다 맞출 것
- PiBrain 은 머리만 보드 그대로, 음영·몸은 같다. piBrain 로고·탭 아이콘은 예전 그대로(한 색 마크)
- 그라데이션 이름은 그림마다 다르게 붙인다(`uid`) — 같은 이름이면 숨은 그림의 것을 참조해 하얗게 비어 보인다
- 키우기 처음 값: 색은 파랑(`#0594dc`), 안경은 파이보만 씀(PiBrain 은 안 씀). 이미 저장한 친구는 고른 값 그대로

## 개발자 스타일 배치 (261222, 사용자 — 코드 편집기처럼. 시안에서 색·터미널만 들어가 있던 것을 배치까지 넣음)

두 제품 같은 코드. 기본 스타일은 하나도 안 바뀐다(`html[data-style="dev"]` 일 때만). **앞의 '개발자 스타일' 절의 '배치는 그대로'는 이제 아니다.**
- **아래 파란 상태 줄** `#pb_devbar`(키트 `PiboUI.devBar(키, 글자, 오른쪽인가)`): 코딩·도구·AI 가르치기·대화에만. `pi@<IP>` + 앱마다 — 코딩은 모드·CPU·MEM(`/home_info` 30초마다, 보일 때만)·줄/칸, 도구는 연결·tts·stt, 대화는 모델·포트·소리, AI 가르치기는 재료·종류·예시 수.
  높이 24px 는 `--pb-devbar` 로 뺀다(`100vh` 로 계산하는 곳은 이것도 뺄 것). 261123 에 없앤 'IDE 만 있던 하단바'와 달리 개발자 스타일의 모든 앱에 같은 줄이다
- **코딩 시작 화면** `.v2-dstart`(`devmode.js`): `pi@<IP>:~/code$` · 시작(새 파일 · 파일 찾기 Ctrl+P · 예제 · 내 파일) · 최근 파일(`/home_info` 의 recent). 예시 코드 상자는 산만해서 뺐다(261223, 사용자 — 다시 넣지 말 것). 파일 없이 코드를 치거나 블록을 쌓기 시작하면 두 스타일 모두 안내가 사라지고, 다 지우면 다시 나온다(`ide.js` `hasWork`). 기본 스타일은 예전 카드 셋(`.v2-start__card`)
- **대화**(`chat.js` `initDev`): 왼쪽 터미널 같은 기록(`you` · `tool 불빛('빨강') ok` · `pibo`), 오른쪽 '같은 일을 하는 코드'(고른 모델·방금 한 말로 바뀜) + 로봇이 할 수 있는 것
- **도구 [음성]**: tts · stt · 파형 · 같은 일을 하는 코드 네 칸(키트 `devSpeech`, piBrain 도구도 같은 부품 — 마이크가 없는 보드는 파형 없음). 파형은 녹음·받아쓰기가 끝난 뒤 그 소리 파일로 그린다(`openpibo/modules/wavebars.py`, 실시간 아님). 받아쓴 소리는 `/home/pi/.tmp_stt.wav`
- 다른 칸(동작·카메라·기기·AI 가르치기·piBrain 도구)은 떠 있는 둥근 카드 대신 끝까지 붙은 칸 + 가는 선(901px 이상)
- **파이썬 편집기 테마가 화면 밝기와 다를 때**: 시작 안내(`#v2_start[data-ed]`, `ide.js` `paintStart`)·오류 줄 색은 화면이 아니라 **편집기 테마**를 따른다(밝은 화면 + 어두운 편집기에서 제목이 안 읽혔다 — 화면만 바꿔 보고 이 조합을 안 봤던 것)
- 검사 `design/audit/dev_check.js`(AUDIT B5). **실기기 확인 필요** — 실제 마이크 파형, 태블릿

## 제품 아이콘 — 두 제품 모두 한 색 (261222, 사용자)

파이보만 색 얼굴이라 튀어 보인다는 의견으로 상단바·탭 아이콘·도움말·H/W 검수의 파이보 마크를 **테두리 얼굴 한 색**(시안 B, `design/marks/pibo.svg`)으로 바꿨다. 글자색을 따르고 크기도 piBrain 과 같다. 탭 아이콘은 두 제품 같은 바탕(밝은 칸 + 남색 테두리). 대문·키우기 등의 캐릭터 그림은 그대로 회사 그림.
앞의 '파이보 캐릭터' 절의 '상단바 마크 = 하늘색 칸 + 얼굴' 은 이제 아니다.

## 논리 검사 — 고른 것이 멋대로 안 바뀌게 (261222, 사용자)

파이썬 모드에서 예제를 열면 블록으로 넘어가는 것을 기능 시험이 못 잡았다('열리고 실행되는가' 만 봤다). 그래서 **F11 `logic`**(`design/audit/func/logic_check.*`)을 만들었다 — 앱 여섯을 가짜 로봇으로 띄우고
버튼을 하나씩 눌러 상관없는 선택이 바뀌는지 본다. 규칙 다섯은 `AUDIT.md` F11 아래. 바뀌어도 되는 것은 `OKAY` 표에 이유와 함께. 고친 것(두 제품):
- **예제는 고른 모드로 열린다** — 파이썬이면 화면이 블록 예제를 코드로 바꿔(`examples.js` `toPython`, [파이썬 코드] 단추와 같은 생성기, 안 보이는 작업판) `code/<이름>.py` 새 파일로. 서버 `GET /example_src?name=` · socket `load_example {name, code}`(글자 하나면 예전처럼 블록). [폴더에서 보기]는 블록 폴더라 블록으로
- **예전 판으로 저장한 블록 파일은 열기만 해도 '고침'(●)이 켜졌다** — 파일 글자와 견줬기 때문. 이제 연 모양과 견준다(`index.js` `saveBlock`)
- 블록 모드에서 서랍의 `.py` 를 누르면 오류창만 떴다 → 파이썬으로 바꿔 연다(`.json` 을 파이썬으로 여는 것은 예전처럼 됨)
- **카드 코딩 [만들기]의 카드가 [뒤로]·[카드 처음]에 묻지도 않고 사라졌다** → 그대로 남는다(`cards.js` `drafts` — 마음껏 만들기 하나 + 고치던 재주마다, 새로 고치면 없어지므로 떠날 때는 예전처럼 묻는다). 도전은 열 때마다 처음 카드부터. [모두 비우기]는 두 장부터 묻는다
- 도구 [동작]: 다른 칸에 갔다 오면 적어 둔 시간이 지워졌다 · [카메라] 고개 막대는 키보드로 움직이면 로봇에 안 갔다(파이보)
- 픽셀 그림 [새 그림] 뒤에도 그림첩에 앞 그림이 '열림' 으로 보였다

## 화면 다섯 곳 더 (261222, 사용자 — '5개 모두 고치기')

두 제품 같은 코드.
- **도움말 사용법 첫 쪽** — 한 줄에 1,280자까지 이어지던 설명을 `앱 위 줄` · `설정` · `로봇 하나는 한 화면만` 제목과 표·목록으로. **`piboMaker.md` 는 한 줄 420자까지**(S9 가 본다) — 새 설명은 문단에 이어 붙이지 말고 표·목록에 줄을 더할 것
- **대문 [설정] 창은 두 칸**(760px 이상, `.home-modal__box--wide`) — 왼쪽 고르는 값, 오른쪽 누르는 것. [전원 끄기]까지 내리지 않고 보여야 한다(F3). 다른 창(WiFi·로봇 정보·확인)은 예전 폭 — `head()` 가 되돌린다. 줄을 더하면 1366x768 에서 다시 볼 것
- **코딩 빈 작업판** — 파일이 없고 [클릭했을 때] 하나뿐이면 블록을 숨긴다(`body[data-blank]`, `ide.js` `syncBlank`). 파일 없이 블록을 쌓으면 바로 보인다(쌓은 블록은 예전처럼 새 파일에 들어간다)
- **카드 코딩 [만들기]** — 고르는 칸에 다 들어가는 가장 큰 크기로(`fitPalette`: 112 → 98 → 84px, 901px 이상만). 두 줄에 안 들어가는 이름은 작게 세 줄(`fitNames`)
- 확인(컨테이너, 한/영 × 1366·1024·820·390): 넘침·pageerror 0. **실기기·실제 태블릿 확인 필요**

## 할 일이 눈에 띄는 화면 (261222, 사용자 — 시안 6장 승인)

전체 컨셉(배치·상단바 글자·색 체계)은 그대로 두고, 화면마다 **지금 할 일**이 먼저 보이게 했다. 두 제품 같은 코드(파이보만 있는 화면은 표시).

- **색 한 벌(사용자 — '다 똑같은 색상·순서로')**: 빠른 색은 어디서나 **빨강 · 주황 · 노랑 · 초록 · 파랑 · 보라 · 하양 → [끄기]**, 값은 `chat/tools.py` `COLORS`(대화 모델이 쓰는 불빛 색 — 그 파일은 고치지 않는다). 쓰는 곳: 파이보 도구 [기기] LED · piBrain 도구 [LED] · 조종하기 눈. 카드 코딩 색 카드도 같은 순서(뒤에 하늘·분홍·끄기).
  **누르면 바로 켜진다**([적용] 없음 — piBrain LED 도 0.12초에 한 번까지, 마지막 색은 꼭). 정적 검사 S10 이 값·순서를 견준다
- **로봇 놀이 조종하기(파이보)**: 왼쪽은 방향 단추만, 오른쪽 한 칸에 동작 → 눈 → 화면(가슴 OLED 표정 웃음·놀람·슬픔·졸림 + [지우기], 그림은 `kids/screen.py`). `POST /api/drive/look {what: eye|face, id|'off'}` 는 하던 동작을 끊지 않는다. 나가면 `/api/drive/leave` 가 눈을 끄고 IP 화면으로. 표정 단추 그림은 `GET /api/drive/face.png?id=`
- **도구 [카메라] 인식 결과**: 기능 버튼 아래 큰 칸(키트 `PiboUI.seeResult`, `.pb-see`) — 사물·손동작은 이름 + 막대 + %, 못 찾으면 '아직 찾지 못했어요' 와 도움말. [시각] 기능일 때는 숨긴다. 서버가 보낸 글자는 `data-raw` 에(시험이 읽는다)
- **도구 [카메라] 얼굴 방향은 3×3 칸으로(261223, 사용자 — 작게)**: 결과 글자가 `42cm/TR` 처럼 암호로 보였다 → 키트 `seeResult` 가 `opt.look` 이 있으면 56px 칸에서 보는 쪽만 켜고 '오른쪽 위를 봐요 · 카메라에서 42cm'. 방향은 카메라 그림 기준(그림의 오른쪽 = R), 0cm 는 거리를 안 적는다. **라이브러리 값·카메라 그림 위 글자·블록 결과는 `42cm/TR` 그대로**(학생 코드 호환)
- **AI 가르치기 학습**: 단계 이름은 작게, 할 일은 한 문장 크게(`#step_say`, 문구 `say_*`). **진한 버튼은 지금 누를 것 하나** — 비어 있는 종류의 [꾹 눌러 모으기] → [AI 가르치기](두 종류가 모여야 나타남) → [저장]
- **도구 [동작](파이보)**: [실행]이 진한 버튼. 도는 동안 [정지]가 빨강·[실행]은 흐리게·지금 가는 줄을 표에서 강조(`motionRun` — 로봇과 같은 시간표로 어림, 서보 피드백 없음). [저장]은 옅게
- **대화**: 말하기 전엔 가운데에 '파이보에게 말을 걸어 보세요' + 해 볼 말을 크게, 첫 말을 하면 `#try_box` 가 옆(좁으면 입력 위)으로 옮겨 간다(`chat.js` `placeTry`)
- **상단바 보조 버튼**(사용법·처음 화면·전체화면·밝기)은 옅은 글자로 — 이름은 그대로 둔다(아이콘만으로 하지 말 것). **글자 한 단계 키움**: `--fs-xs/sm/md` 12·13·14 → 13·14·15, 화면별 설명 글자 12~13 → 13~14px
- 같이 고친 것: 태블릿에서 키우기 [밥]·[놀기] 등 88px 버튼이 40px 로 눌리던 것(키트 터치 규칙 `body.kids button` 의 우선순위 — 체험 앱은 `cards.css`·`play.css` 에서 태그로만 건다), 태블릿 도구 [동작] 저장된 동작 이름이 잘리던 것
- 확인(컨테이너): 기능 시험(F)·화면(B)·한/영 × 1366·1024·820 넘침 0. **실기기·실제 태블릿 확인 필요** — 조종하기 눈·표정, piBrain LED 를 끌 때 따라오는 속도

## 메인 작업 칸 살리기 (261203, 사용자 — 시안 승인, 자세한 건 파이보 CLAUDE.md 같은 절)

- **도구**: 두 칸(그림 · 탭)을 바탕 위 둥근 판으로(`tools/static/index.css` `.tl-body`·`.tl-device`·`.tl-side`, `.dev` 높이 여백 90 → 122px). 1199px 이하 탭 여백을 줄여 1024 영문 [Screen] 탭이 안 잘린다.
  [카메라] 기능 버튼은 파이보 도구와 같이 한 줄(38px) + **[시각]·[인식]** 두 묶음(템플릿의 `.v-group` 두 줄, 모양은 키트), '얼굴 특징점' → '얼굴 방향·거리'(`v_landmark`)
- AI 가르치기 양옆 칸 `clamp(248px, 22vw, 340px)`, 카드 코딩 [만들기] 버튼 자리, 픽셀 그림 색 줄을 그림 옆으로, 대기 페이지 바탕·넘침, 상단바 앱 색 점·[사용법] 앞 세로 줄 — 파이보와 같은 파일
- 도구 곳곳에 '코딩에서는 이 블록' 칩을 붙이는 안은 해 보고 뺐다(사용자). 다시 넣지 말 것
- 2차(261203): 코딩 실행 화면 접기 = 실행 줄(76px, [실행]·[정지]·[출력]), 1280px 미만은 처음에 접힘 · AI 가르치기 단계 줄을 카메라 위로(가르치기 전 오른쪽 칸 접음) · 카드 코딩 버튼 44px — 파이보와 같은 파일
- **터치 크기(261203)**: 손가락 화면(`pointer: coarse`)에서만 상단바 누르는 칸 44(모양 그대로)·내용 버튼 40 이상·[화면] 좌표 글자 12·[카메라] 기능 버튼 40 — 키트 끝 '터치 크기' + `tools/static/index.css` 끝. 자세한 건 파이보 CLAUDE.md
- **블록 작업판의 확대·축소 버튼(Blockly 그림, 지름 약 32px)은 그대로 둔다(261203, 사용자)** — 잘못 눌러도 되돌리면 되고, 태블릿은 두 손가락 확대(`pinch: true`)가 된다. 다시 거론하지 말 것
- 카드 코딩 반복(주황)·만약(황토) 카드는 색 그대로 글자만 검정 `#1a1e29`(흰 글자 2.5·3.3:1 → 6.6·5.1:1) — 파이보와 같은 `cards.css`
- 도움말 `tools_camera.png` 한·영을 새 화면으로. **실기기·실제 태블릿 확인 필요** — 픽셀 그림 손가락 칠하기

## 파이보 도구 [기기] 칸 (261216) — piBrain 은 그대로

파이보 도구에 [기기] 칸(센서 · 눈 LED · 가슴 화면, 사진 위에 표시)을 넣었다 — piBrain 도구의 [버튼]·[LED]·[화면] 칸에 맞춘 것이라 piBrain 코드는 바뀌지 않았다. 대문 도구 카드 설명(`home_tools_d`)과 키트 [앱]·[사용법] 문구만 두 리포 같이 바뀐다. 자세한 건 파이보 CLAUDE.md '도구 [기기] 칸'

## 기능 전수 조사로 고친 것 (261216, 사용자 — '전수 조사 = 모든 기능 실행')

`AUDIT.md` F 항목(`design/audit/func/run_all.sh`, 가짜 로봇으로 모든 버튼·카드·블록 실행)을 처음 돌려 찾은 것. 두 제품 같은 코드(같은 파일은 같이 고칠 것).
- **카드 코딩**: 화면 카드 8장이 11월 23일부터 모두 실패 — `kids/screen.py` 가 `play/` 에만 있는 `face.py` 를 불렀다. `font`·`_wrap` 을 screen.py 안으로(**`kids/` 파일은 `play/`·`cards/` 것을 불러오지 말 것**). [블록으로 보기]의 화면 카드는 쉬움 블록(`ez_picture`·`ez_text`·`ez_clear`, 카드와 같은 그림). 내보내기는 재주 안까지 검사(지운 내 동작 → 400)·같은 초에 두 번이면 `_1`. 잘못된 형식(목록·사전) 입력은 400. 저장한 재주를 열어 그대로 나가면 묻지 않음(`S.saved`)
- **로봇 놀이**: 꾸미기 [취소]·관찰 일기 [닫기](빠져 있었음, Esc 도) · 픽셀 그림 [모두 지우기]→[되돌리기] 뒤 저장 400 · [장 더하기] 장의 다시 보기가 흰 화면 · 다시 보기·재생 중 칠한 것 최대 4초 늦음(`art_pause`) · piBrain 키우기 밖에서 누른 버튼이 쌓였다가 실행 · 첫 입력 표시 안 됨 · 파이보 반응 뒤 동작 두 번(`face(..., move=False)`)·기쁨 `happy1`(발 씀) → `happy2`
- **살아 있나 묻기**: 체험 앱 둘 `HEAD /api/content`(405) → `GET /api/alive`
- **도구(파이보)**: [동작] 표 줄 두 번 눌러 지우기가 한국어에서 안 됨(글자를 띄어쓰기로 잘라 NaN — 줄에 `data-seq`) · [말하기]가 다 말하기 전에 '다 말했어요'·두 번 누르면 겹침(`background=False` + 잠금, 앞 말을 끊고 차례로, [정지]면 'stopped') · 예제 동작을 불러오면 `init_def 0` 인데도 처음 자세 줄을 넣었다(라이브러리처럼 `== 1` 일 때만)
- **도구(piBrain)**: [포즈 인식] 결과가 화면에 안 나옴 · 말하는 중 [정지] 뒤 '다 말했어요' 로 덮임
- **코딩**: 블록 `vision_facedb_delete` 가 늘 TypeError(입력 이름) · `utils_include` 빈 칸 SyntaxError · piBrain `oled_invert` → `OledByPiBrain.invert` 추가 · 쉬움 [불빛]이 변수 칸이라 실행 오류 → 색 고르기 칸(파이보는 검정 = 끄기) · Ctrl+S 두 번 저장 · 복사·옮기기·`/dir` 가 `/home/pi` 밖도 됐다(`user_path`) · 열린 파일이 든 폴더를 지우거나 이름 바꾸면 서버 경로가 남음
- **WiFi**: 학교 계정(EAP) 비밀번호를 비우면 열린 WiFi 로 저장하고 재부팅 → 막음(화면·서버) · piBrain `booting.py` 에 `fail()` 이 없어 500
- **`system.sh` 의 SSID·비밀번호·아이디는 `,`→`%2C`·`%`→`%25`**(쉼표 든 SSID 가 잘렸다) — 읽는 곳 넷(`run_ide.py`·`booting.py` 둘·`network_disp.py`)이 `unquote`. 새로 읽는 곳을 만들면 같이
- **대화**: [정지]가 춤을 못 끊었다 → 끊으면 `Motion.stop()`(`Robot.halt`), '멈춰'도 · '앞에 뭐가 보여?' 두 번째가 막힘 → 보기는 되풀이 막기에서 뺌(`run_chat` 에서, `pibo_chat.py` 는 글자 그대로) · [새 대화]가 '바로 앞 도구' 를 안 잊음 · 감정 모델은 모델 서버가 꺼져 있어도 낱말 규칙으로 대답(화면도 보내기 허용)
- **AI 가르치기 점검 페이지(`check.html`)**: 손·얼굴·몸을 VIDEO 모드로 봐서 사진 순서에 따라 답이 달라졌다 → `loadLandmarker(source, {image: true})`(IMAGE 모드, `tl/landmarker.js` 첫 줄에 적음)
- **AI 가르치기 로봇 판단 = 화면 판단(261216, 사용자 — 브라우저 [시험]과 로봇 답이 확신 낮은 사진에서 달랐다)**: ① 로봇(`vision_classify._as_stream_rgb`)도 태블릿과 같은 JPEG 80 을 거쳐 판단 ② 화면(`app.js`)의 손·얼굴·포즈도 로봇처럼 **IMAGE 모드**(`loadLandmarker(src, {image:true})`) — 전엔 VIDEO 모드라 앞 장면의 점을 이어 추적했다. 카메라 그림이 초당 2~7장이라 추적 이득이 거의 없다. 다시 VIDEO 로 바꾸지 말 것. ③ 화면의 손·얼굴·포즈 점 찾기는 **CPU 로만**(`tl/landmarker.js`) — GPU 로 돌리면 같은 그림에서 점이 최대 0.7% 달라(파이썬 CPU 와 견줌, CPU 는 1e-5) 확률 0.5 근처의 답이 갈렸다. 디코딩한 픽셀은 브라우저·OpenCV 가 같았다. **실제 태블릿 속도 확인 필요**(사진 특징 `embedder.js` 는 GPU 그대로 — 로봇은 ONNX 라 원래 엔진이 다르고 답 차이 0.003) 자세한 건 파이보 CLAUDE.md '분류기'
- **그대로 둔 것**: `pibo_chat.REQUEST` 낱말 목록(openpibo-chat 원본 — 바꾸려면 그쪽에서), piBrain·파이보 EAP 비밀번호 8자 이상(학교 계정이 더 짧으면 **확인 필요**), 브라우저 [시험]과 로봇의 경계 사진 답 차이(51% 근처, 예전부터 적어 둔 것)

## 일관성 정리 (261215, 사용자 — '일관성에 위배된 다른 것들도 확인해' · 1~6)

앱마다 따로 놀던 것을 한 규칙으로 맞췄다. **두 제품 같은 코드.** 새 앱·새 화면도 이 규칙을 따를 것(`AUDIT.md` S10 이 잡는다).
- **언어는 쿠키 `pibo_lang` 하나**(밝기 `pibo_theme`·스타일 `pibo_style` 과 같은 방식) — 전엔 포트마다 localStorage 가 따로라 대문에서 영어로 바꿔도 도구는 예전 언어였다.
  키트가 언어 select(`#language`·`#lang_sel`)가 바뀔 때 쿠키에 적고(`initLangCookie`), 각 `ko2en.js`(IDE·도구·분류기 3종) **끝**에서 쿠키가 있으면 `lang` 과 그 앱의 localStorage 키(piBrain `tools_language`·`classifier_language` 포함)를 맞춘다.
  1·2행(영문판 델타)은 건드리지 않으려고 끝에 둔다 — `ko2en.js` 1·2행을 고치지 말 것. 대기 페이지(`?lang` → 쿠키 → localStorage)·도움말(`docs/index.html`·`langswitch.js`)도 같은 쿠키
- **확인창은 키트 한 벌 `PiboUI.confirm(글, {danger, okLabel})` → Promise** — `danger`(true·'delete' = [지우기], 'clear' = [비우기])면 빨간 동사 버튼 · 처음 포커스 [취소] · Esc·바깥 = 취소.
  파이보 도구 `confirm_popup`·piBrain 도구 `faceConfirm`·AI 가르치기 `confirmDlg` 는 키트로 넘기고, 카드 코딩·로봇 놀이의 브라우저 기본 `window.confirm` 을 없앴다.
  코딩은 원래 규칙대로인 자기 `confirm_popup` 그대로, **Blockly 의 묻는 창**(블록 모두 지우기·변수 이름)도 `ide.js` 15) 가 `Blockly.dialog.setConfirm/setPrompt/setAlert` 로 코딩 창에 넘긴다(전엔 브라우저 기본 창). 브라우저 기본 `confirm()` 은 H/W 검수(인쇄 보고서 화면)에만 남았다
- **기본 목소리** — 대문 [설정] '기본 목소리'(남성 1~5·여성 1~5, 처음 여성 1), 로봇에 저장 `/home/pi/.pibo_voice`(f1 이면 파일 지움, 공장 초기화가 지운다), IDE `GET/POST /ui_voice`.
  **고르는 곳이 없는 기능은 늘 기본 목소리, 고르는 곳이 있으면 기본 목소리로 시작하고 바꾸면 바꾼 목소리**(사용자):
  로봇 놀이 = 늘 기본(`kids/robot.py` `voice` 속성이 부를 때마다 `robot_voice()`) · 카드 코딩 = [설정]에서 바꾼 적이 있으면 그 목소리(`settings.json` 의 `voice` + `voice_set`, 예전 판이 적어 둔 표시 없는 f1 은 고른 적 없는 것으로 봄 — `chosen_voice`) ·
  대화 = `localStorage chat_voice` 가 없으면 기본 · 파이보·piBrain 도구 = 열 때 기본(기억은 안 함) · 코딩 = 블록에 고른 값(예외). 앱은 키트 `PiboUI.defaultVoice()`(IDE `/ui_voice`, 3초 안에 답이 없으면 f1)로 받는다.
  `kids/make_voice.py` 는 기본 목소리 + 카드 코딩에서 고른 목소리 둘 다 만든다. [들어 보기]는 넣지 않았다(IDE 가 목소리 모델 약 330MB 를 올려야 해서)
- **이름**: 로봇 놀이 조종 가운데·그림 재생·대화 도구 칩의 '멈춤' → **'정지'**(용어표), 영문 앱 이름 `Robot Play` → **`Robot play`**(문장형, `Card coding` 과 같게), AI 가르치기 저장 안내의 예전 블록 이름 → `[분류 모델 (mymodel) (이름) 을(를) 불러오기]`, H/W 검수 확인 문구의 '분류기'·'검수 창을 닫으면' → 지금 앱 이름·'검수 화면에서 나가면'
- 대화의 [그만 말하기]는 그대로 — 대화 화면에는 대답 만들기를 멈추는 [정지]가 따로 있다
- **떠나기 전에 묻기(4)** — 키트 `PiboUI.setLeaveGuard(fn)`: 저장 안 한 것이 있으면 [처음 화면]·[앱] 메뉴로 나갈 때 코딩과 같은 키트 창('저장하지 않은 내용이 있어요. 이 화면을 나갈까요?' [취소][나가기], 키트 `leave_q`·`leave_go`)으로 묻는다.
  AI 가르치기(`hasUnsaved`) · 카드 코딩([만들기]의 카드) · 로봇 놀이(저장 안 한 픽셀 그림) · **파이보 도구 [동작] 표**(전엔 아예 안 물었다 — 표는 서버 메모리라 나가면 사라진다. 줄 추가·지우기 때 `window.motionDirty`, [저장]·불러오기 때 지움, 표 줄 수 `window.motionFrameCount`).
  [나가기]를 누르면 `PiboUI.leaveOk()` 가 참이라 앱의 `beforeunload` 가 브라우저 기본 창을 또 띄우지 않는다. 탭 닫기·새로 고침은 브라우저 기본 창 그대로(다른 수단이 없다). 도구도 분류기처럼 물을 때는 서비스 끄기를 `pagehide` 로. 코딩은 예전처럼 `PiboIDE.leave`
- **H/W 검수(6, 가안)** — 인쇄 보고서 화면이라 최소로 둔다: 상단바는 제품·앱 이름·[Home] 만. 본문이 영어라 상단바 앱 이름·탭 제목을 `H/W check`, [처음 화면]을 `Home` 으로 맞췄다. `AUDIT.md` 예외 표에 올렸다(대문 [설정] 의 줄 이름·확인 문구는 한국어 그대로)
- 확인(컨테이너, 실제 `run_ide.py` + 미리보기): 22/22 — 대문 영어 → 도구·AI 가르치기·대화·카드 코딩·로봇 놀이·piBrain 도구·AI 가르치기 모두 영어, 도구에서 한국어 → 대문 한국어, 대기 페이지 쿠키 언어, 기본 목소리 저장·대화/두 도구 처음 값·대화에서 바꾸면 유지, 카드 코딩(기본 따름 → 고르면 고정, 기본을 바꿔도 고른 것 유지), 네 앱 키트 확인창(취소|지우기·포커스 취소·Esc), 픽셀 그림 지우기에 브라우저 창 0, Blockly 묻는 창 → 코딩 창, pageerror 0. 회귀: 코딩 실제 서버 13/13 × 2, 체험 앱 5·3·5·4

## 성인용 파이썬 예제 (261223, 사용자 — KDT 등 성인 교육)

`examples/dev_*.py` 넷 — `dev_speed`(AI 속도·메모리 재기) · `dev_inspect`(내가 가르친 AI `parts` 로 양품·불량 판정 + CSV) · `dev_voice`(STT → LLM → TTS, 구간마다 시간) · `dev_api`(FastAPI 서버 8000 — 켤 때마다 바뀌는 열쇠 `?key=`).
- 규칙·확인은 파이보 리포 CLAUDE.md 같은 제목. piBrain 은 `dev_api.py` 의 불빛이 `DeviceByPiBrain().led_on`, 음성 비서는 마이크가 있는 신버전 보드에서만

## 파일을 안 열고 바로 쓸 때 (261223, 사용자 — 기기에서 친 코드와 시작 화면이 겹쳐 보임)

기능을 하나씩 보는 시험으로는 안 잡힌 **순서** 문제였다. 두 제품 같은 코드.
- 파일 없이 코드를 치거나 블록을 쌓으면 시작 안내가 비킨다(두 스타일). 다 지우면 다시 나온다
- [저장]·Ctrl+S·[실행]은 이름을 물어 새 파일로 저장한다(전엔 '열린 파일이 없어요' 만). socket `save_new` — 같은 이름이 있으면 `이름_1`, 예제 폴더에는 넣지 않는다. [실행]은 저장한 뒤 이어서 실행
- 다른 파일·예제를 열기 전에 묻는다(전엔 묻지 않고 덮어썼고, 서랍에서는 이름 없는 `""` 를 저장한다고 하고 저장되지 않았다). **파일을 여는 길을 새로 만들면 `askSaveOpen()` 을 거치고 `false` 면 열지 말 것**
- 이 묻는 창의 단추는 [저장 안 함]·[저장] — [취소]라고 쓰면 '버리고 연다'는 뜻인 줄 모른다
- 다른 곳이 로봇을 가져가 끊겨도 파일 없이 쓴 것까지 브라우저에 남는다

## 개발자 대문 · [기본 | 개발자] (261223, 사용자 — '개발자 모드하면 성인 느낌이 확 나게', 시안 승인)

- **대문 위쪽 줄에 [기본 | 개발자]**(`#home_mode`) — 전엔 [설정] 안에만 있어 있는 줄 몰랐다. 들어올 때마다 고르는 화면은 두지 않는다(로봇에 저장 `/ui_style`, 다음에도 그대로). [설정] 의 화면 스타일과 같은 값(`home.js` `saveStyle`·`syncStyle`)
- **개발자 대문은 아이용 대문과 따로**(`home.html` `.dh`, `renderDevApps`·`renderDevSide`): 앱 목록 표(하는 일 · 포트 · 켜짐) · 파이썬 예제 넷 · 시스템 · 최근 파일 · 내 모델 · 아래 상태 줄. 둘 중 하나만 보인다(`home.css`). 캐릭터·번호 묶음·[시작하기] 카드는 넣지 않는다. 카드 코딩·로봇 놀이는 목록 아래쪽에 남긴다
  - 예제는 기기의 예제 폴더에 있는 것만(없으면 칸째 숨김), 누르면 `/ide?example=<파일>`(전체 보기 `all`) — `examples.js` `fromHome` 이 처음 init 뒤에 연다
- **개발자 스타일의 글은 짧게**(명사형): AI 가르치기는 `ko2en.js` 에 `<키>_dev` 가 있으면 그것(`textOf`), 대화는 큰 인사말 대신 '입력 예'(`chat_empty_dev`). 기본 스타일의 해요체는 그대로. 버튼 이름은 두 스타일이 같다
- 파이보 도구 [동작] 모터 칸은 각진 칸 + `M0`~`M9`(`motion3d.css` 끝)

## 전수 조사에서 더한 것 (261222, 사용자 — '새로운 관점으로')

자세한 건 파이보 리포 CLAUDE.md 같은 제목 절. 시험은 `AUDIT.md` F12~F15(도구는 파이보 리포). 두 제품 같은 코드로 고친 것:
- 못 여는 블록 파일을 열면 원래 파일을 덮어쓸 수 있던 것(`index.js` `openBlocks`), 지운 블록·파이보 전용 블록이 든 프로그램은 그 블록만 빼고 열고 알림(`customblock_callback.js` `dropUnknown`)
- 앱 바꾸기는 한 번에 하나씩(`run_ide.py` `app_lock`) — 두 앱이 같이 떠서 카메라·LCD 를 같이 쥐던 것. **새 앱 경로를 만들면 이 잠금 안에서 켜고 끌 것**
- 지난 시간은 `time.monotonic()` 으로 잰다(시계가 맞춰지며 건너뛰어도 키우기·사용권·기다리기가 그대로). 날짜·파일에 적는 때만 `time.time()`
- 저장 공간이 꽉 차도 카드 코딩 실행·키우기는 계속되고, 저장 못 한 것은 507 + 알림. 깨진 그림 하나로 그림첩이 안 열리던 것
- 도움말 상단바 제품 아이콘 20 → 24px
- **세 번째로 더한 것(261222, 사용자 — '최종 전수 조사 한번 더'·'개선 포인트도 있으면 하고')** — 느린 노트북·이미지 굽기·시계 관점
  - **실행 출력 칸은 `index.js` 의 `runLog` 로만 쓴다** — 실행 중에는 뒤쪽 약 40KB 만 그리고(끝나면 200KB 까지 다 보임), 그리는 데 걸린 시간의 세 배를 쉬었다 그린다. 전엔 200KB 가 쌓인 글자 칸을 조각마다 통째로 다시 그려
    기다리기 없는 `print` 반복에서 6배 느린 노트북은 한 번에 1.6초씩 멈춰 [정지]를 못 눌렀다(지금 0.05초). 개발자 스타일은 `PiboTerm.drop`/`restore` 로 앞쪽 줄을 뺐다가 받은 시각까지 그대로 넣는다. `result.value` 에 직접 쓰지 말 것
  - **공장 초기화는 숨은 파일까지** 지운다(전엔 `rm -rf 폴더/*` 라 저장하다 만 `.save-*.tmp` 가 남았다)
  - `Motion.set_speeds`·`set_accelerations` 도 0~255 밖이면 오류(하나씩 정하는 함수와 같게)
  - `system/init` — 모터 초기화가 실패해도 `booting`·`ide` 는 뜬다(`-e` 라 거기서 멈추면 접속할 길이 없다)
  - 도움말(8080) 쪽·H/W 검수 화면에 `no-cache` — 업데이트 뒤 옛 화면이 남지 않게(앱 화면은 전부터)
  - 코딩 실행 칩('실행 중 00:12')이 개발자 스타일·영문에서 화면 밖으로 잘렸다 → 칩이 나오면 [실행] 안 단축키 글자를 뺀다(`has-chip`), 영문 오류 칩은 `Error`. 오류 상자가 나온 뒤에도 출력 마지막 줄이 보인다(`runLog.keep`). 칸 안에서 잘리는 것은 AUDIT B6 `clip_check.js` 가 본다
  - **써 보며 고친 것(261222, 사용자 — '학생·개발자 사용성, 불필요한 부분')** — 학생(태블릿·기본)과 개발자(노트북·개발자 스타일)가 쓰는 순서대로 따라가 보고 고쳤다
    - **파이썬 편집기 Tab 키가 탭 글자를 넣어** 자동 들여쓰기(빈칸)와 섞였다 — 눈에는 같은데 실행하면 `TabError`. 이제 빈칸으로, Shift+Tab 은 한 단계 줄이기, 줄 앞 Backspace 도 한 단계. 폭은 연 파일을 따르고(블록에서 만든 코드 2칸) 새 파일은 4칸(`index.js` `fitEditor`), 붙여 넣은 탭도 바꾼다. 1000줄까지는 모든 줄을 그려 브라우저 찾기(Ctrl+F)가 된다
    - 뺀 것(다시 넣지 말 것): 도전 카드의 '저장' 꼬리표(글에 이미 있고 버튼처럼 보였다) · 묶음 이름과 같은 말의 꼬리표('고치기 ①  고치기') · 로봇 놀이 '할 수 있는 동작 23가지' · 대화 모델을 고르기 전의 입력 칸 · 받아쓰기 전의 [말할 글자로 넣기]
    - 도전 목록은 태블릿 가로에서 두 칸(전엔 가운데 좁은 한 칸), 꾸미기 같은 긴 창은 버튼 줄이 늘 보인다, piBrain [화면] 의 배경색이 혼자 줄이 바뀌던 것
  - **이미지 점검 `system/image_check.py`**(두 리포 같은 파일, 보기만 함) — 뜨기 전·구운 뒤에 한 번. 버전·예제·남은 흔적·서비스·모델·WiFi·무선 국가를 OK/FAIL 로. 새로 남는 파일이 생기면 `reset_extra`·IMAGE.md 청소·이 스크립트 셋을 같이 고칠 것. **실기기 확인 필요**

## 기본 소리 크기 · 로봇이 할 수 있는 것 (261202, 사용자 — 시안 승인)

- **기본 소리 크기**: 대문 [설정] → '기본 소리 크기'(0~100, 10씩) + [들어 보기](그 크기로 '딩'). 로봇에 저장 `/home/pi/.pibo_volume`(80 이면 파일을 지운다 — 없으면 80). IDE `GET/POST /ui_volume {volume[, test]}`
  - **소리 크기는 대문 [설정] 한 곳뿐이다(261215, 사용자 — '왜 음량조절이 있는 페이지가 있고 없는 게 있냐', A안)**: 도구·대화·카드 코딩·로봇 놀이는 늘 이 값(대화 `run_chat.default_volume`, 체험 앱 `kids/robot.py` 의 `volume` 속성이 부를 때마다 파일을 읽는다). 앱 안 조절(대화 막대 `#vol`·로봇 놀이 상단바 [소리] `#vol_bt`·카드 코딩 [설정] 음량)과 `/api/volume`·`settings.json` 의 `volume`·`saved_volume` 은 지웠다 — 기기에 남은 `localStorage chat_volume`·`settings.json` 의 `volume`·`vol_set` 은 아무도 안 읽는다. **앱 안에 소리 크기 조절을 다시 넣지 말 것.** 코딩만 코드에 적은 값(예외)
  - **코딩은 코드에 적은 값(사용자)** — `Audio.play(volume=80)` 기본은 그대로. 이 설정을 따르지 않는다
  - **공장 초기화 → 80**(`reset_extra` 가 파일을 지운다). 납품 기본값을 바꾸려면 이미지에 `echo 60 > /home/pi/.pibo_volume`(IMAGE.md)
  - 파일을 읽는 곳이 다섯(IDE · 대화 · 파이보 도구 · piBrain 도구 · `kids/robot.py`) — 경로를 바꾸면 같이
- **대화 [로봇이 할 수 있는 것]**(`#can_box`, `chat.js` `renderCan`): 도구 모델(더메이커)일 때만 [해 볼 말] 아래 접기(처음엔 접힘). 불빛 색 · 보기 · 움직이기(piBrain 은 '몸이 없어서 못 해요') · 멈춰/정지 · '대화만 하자'/'이제 움직여도 돼' · 목록에 없는 동작은 못 함.
  값은 `chat/tools.py` `COLORS`·`ACTIONS` 와 `pibo_chat.py` `STOP`·`tool_switch` 를 손으로 옮긴 것 — 그쪽을 새로 받으면 문구(`ko2en.js` `chat_can_*`)도 같이. 좁은 화면(1180px 아래)은 해 볼 말 줄 아래로 펼친다
- 확인(컨테이너): 실제 IDE `/ui_volume` 저장·읽기·잘못된 값 400·80 이면 파일 지움, 대화·로봇 놀이 `/api/volume` 이 파일 값, 카드 코딩 설정 저장 때 안 바꾼 볼륨은 안 남김·바꾸면 남김, 미리보기 두 제품 × 한/영 × 1366·820 넘침·pageerror 0. **실기기 확인 필요** — [들어 보기] 소리, 앱마다 실제 크기

## 기기 시험 고침 (261201, 사용자)

- 코딩 빈 작업판 카드가 서랍이 열린 채 한 번에 눌린다 · 예제 사본을 처음 저장하면 서랍 목록이 바로 바뀐다(위 '빈 화면 안내' A · '마감 검토 수정' 예제 갤러리)
- **AI 가르치기 '지금 보이는 것' 막대**: 종류 이름을 고쳐 다시 가르쳐도 예전 이름이 남았다(막대를 개수만 보고 다시 그렸다) → 이름이 바뀌면 다시 그린다(`renderBars` 의 `data-cls`)

## 현장 의견 반영 (261130, 사용자) — 대문 A안 · 블록 글자 · 도구 · 키우기

두 제품 같은 코드(같은 파일은 같이 고칠 것). 컨테이너 미리보기로만 봤다 — **실기기 확인 필요**(키우기 혼잣말 동작·쓰다듬기 터치, piBrain LCD 좌표).
- **대문 A안**: 학습지 장식(철 구멍·여백선·형광펜·기운 도장·메모지 테이프·머리 캐릭터·'오늘의 활동지')을 걷고 제목 '무엇을 해 볼까요?'(`home_hello`), 폭 1680px·옆 여백 20px. 캐릭터는 카드 그림에만. 개발자 스타일은 제목 `○○ 개발 환경` 그대로
- **쉬움 블록**: [점수] 분류를 툴박스에서 뺐다(`ez_score*` 정의·생성기는 예전 프로그램이 열리게 남김). 화면 블록은 '보여주기'(`EZ_PICTURE`·`EZ_TEXT`·`EZ_PHOTO`), 블록의 '로봇 화면' → **'기기 화면'**(쉬움 블록·`VISION_IMSHOW_TO_OLED`, en 'device screen'). 앱 화면 문구(설정의 '로봇 화면 처음으로' 등)는 그대로
- **기계 목소리(espeak)** 의 '영어 글자만' 안내를 뺐다(한글도 읽는다 — 사용자). 도구 두 곳·블록 툴팁·도움말
- **카메라 이름**: 도구·AI 가르치기의 '보드 카메라' → '파이보 카메라' / '파이브레인 카메라'(`cam_board`, en 'piBo camera'·'piBrain camera'). 라이브러리 docstring 의 '보드 카메라'는 그대로
- **실행 칩**: '실행 준비 중…' 만 보이고 '(켜져 있던 앱을 끄는 중)' 은 title(`run_preparing_tip`) — 실행 화면 폭에서 잘렸다
- **도구 [동작] 예제 동작 이름**은 지금 언어로(`SAMPLE_NAMES`, 보내는 값은 `data-motion`)
- **piBrain 도구**: [여기에 보기] → **[모니터 화면에 보기]**(`capture_btn`). [화면] 탭에서만 그림 속 화면 **바깥(파란 몸체 위) 위에 X(0·120·240), 왼쪽에 Y(0·160·320) 눈금** — 화면 안 글자는 가리지 않는다(사용자). 'X →'·'Y ↓' 는 각 축의 0 바로 옆(사용자, 261130 — 숫자가 많아 줄임). 마우스를 올리면 위 눈금 줄에 `X 120`·왼쪽 눈금 줄에 `Y 80`(화면 안엔 아무것도 안 그림), '미리보기' 표시는 화면 아래 바깥으로. 누르면 [X 위치]·[Y 위치] 칸에 넣는다(`#dev-axis`)
- **AI 가르치기 [점 표시]**(`#marks_toggle`, 손·얼굴·포즈일 때만): 처음엔 켬, 브라우저에 기억(`pibo_cls_marks`). 그림만 — 학습·추론과 상관없음
- **대화 [해 볼 말]**(`#try_box`): 모델을 고른 뒤 늘 보인다. 1180px 이상은 대화 칸 오른쪽 옆 세로 판(`main.chat.has-side`), 그보다 좁으면 입력 위 한 줄. 도구 예시엔 도구 아이콘
- **키우기**: ① 혼잣말 — 아무것도 안 하고 40초(`IDLE_GAP`)면 '뭐 하고 놀까?'·'나 쓰다듬어 줄래?'(`idle_play`·`idle_pat`), 배고픔·졸림·심심함은 1분에 한 번(예전 그대로). 파이보는 **말하면서 동작**(`TALK_MOTION` — hey1·boring1·sad3·happy2·yes_h, 다리·발 안 쓰는 것, 끝나면 처음 자세), 태블릿은 말풍선 + 흔들기(`/api/pet` 의 `say`). 자는 동안은 안 한다
  ② 쓰다듬기 — 친구 그림을 누른 채 문지르면(손가락·마우스) 하트가 뜨고 '헤헤, 좋아!'. 누르기·파이보 머리 터치는 예전 그대로. 그림 아래 '손으로 문질러 쓰다듬어 줘'. 새 로봇 말은 `kids/make_voice.py` 로 다시 만들 것(안 하면 처음 한 번 늦다)
- ~~**로봇 놀이 [소리]**(상단바 막대)~~ — 261215 에 뺐다. 소리 크기는 대문 [설정] 한 곳('기본 소리 크기')
- '내 재주' 이름은 그대로 두기로 했다(사용자)

## 첫 화면(대문) · 학습지 층 (261123, 사용자 — 저연령층용, ai-lab 과 같은 '학습지' 컨셉으로 모든 화면 · 상단바도)

**대문 `/`** — 접속하면 앱을 큰 젤리 아이콘으로 고르고 **같은 탭으로** 들어간다(edge-lab 런처처럼). **앱 서버는 그대로 따로 돈다**(합치지 않는다 — 사용자). IDE 는 **`/ide`**.
- 파일: `ide/templates/home.html`(두 리포 차이는 `data-product`·마크 클래스뿐) · `ide/static/v2/home.js` · `home.css`(**두 리포 같은 파일**). 서버는 `run_ide.py` 의 `/`·`/ide`·`GET /home_info`(상태·최근 파일 4·내가 가르친 AI 3·켜진 앱 — WiFi 비밀번호는 안 보낸다)
- 앱 8개(H/W 검수는 설정 안), 줄 셋: **만들기**(코딩 → `/ide` · 도구 · AI 가르치기 · 대화) · **놀이 · 배우기**(카드 코딩 → `launch.html?svc=cards` · 로봇 놀이 → `svc=play`(키우기 · 픽셀 그림, 261123)) · **설정 · 도움말**(설정 — 그 안에 H/W 검수 `svc=hwtest` · 도움말 :8080. 261124 전 이름 '선생님 · 관리' — 학생도 쓰므로 선생님 말을 뺐다, 사용자)
  - 설정은 대문 안의 창: 화면 밝기 · WiFi 설정(**대문 안의 창**, 261123 — 전엔 `/ide?panel=wifi`) · 로봇 화면 처음으로 · H/W 검수 · 공장 초기화 · 전원 끄기(두 번 누르기, socket `restore`·`poweroff`) · 소스 코드 · 라이선스. 이것들은 이제 대문에만 있다(파이보 CLAUDE.md '대문 중심 정리')
  - H/W 검수는 다른 앱을 다 끄므로 한 번 묻는다(`confirm_hwtest`). 켜진 앱은 '켜져 있음' + 하늘색 링·별 하나(없으면 마지막에 쓴 앱, `localStorage pibo_home_last`)
  - 캐릭터: 실제 로봇처럼 **흰 얼굴**(사용자) + 남색 얼굴판 · 하늘색 눈 깜빡임 · 안테나 흔들기 — 제품 마크를 바탕으로 SVG 로 직접 그림. **PiBrain 보드 색은 확인 필요**(흰색으로 그림)
  - [이어서 하기] 파일 → `/ide?open=<경로>`(`ide.js` 11 — init 을 놓치면 2.5초 보조 타이머)
- **모든 앱의 [처음 화면](`#home_bt[data-pb-home]`)** → 대문(261123 — 예전 [IDE] `#ide_bt` 는 지웠다. 코딩(IDE)은 저장 안 했으면 묻는다). 체험 앱 안의 [처음]은 카드 코딩 [카드 처음](도형 아이콘) · 로봇 놀이 [놀이 처음](게임패드) — `#start_bt`
- 대기 페이지 `launch.html`: `svc=hwtest`(50050) · `svc=cards|play[&go=make|pet|art]`(`svc=kids` 는 예전 이름 → play) · `ended=<앱>`(종료 페이지, 261129). `LAUNCH_VER` 261203v2. 체험 앱은 `?go=` 를 읽고 주소에서 지운다
- 미리보기 `design/preview.py` 와 검사 `design/audit/browser_check.js` 가 대문(`/`)·IDE(`/ide`)를 안다. `AUDIT.md` B2 예외에 대문·[처음 화면] 을 넣었다

**학습지 층**: 파이보와 같은 키트·IDE CSS(색은 키트 토큰) — 설명은 파이보 CLAUDE.md '첫 화면(대문) · 학습지 층'. 대문 카드 그림·키우기 친구는 **PiBrain 캐릭터**(몸은 파이보와 같고 머리가 PiBrain 보드 — 검은 화면 속 하늘색 얼굴 · 카메라 · 버튼 넷, 261123 사용자). 파일은 파이보와 같다(`ide/static/v2/pibo-art.js` · `play/static/pet.js` — 제품을 보고 고른다). 상단바 아이콘은 작은 Font Awesome 기호(캐릭터 아이콘은 넣었다 뺐다).
- **캐릭터를 회사 파이보 캐릭터 컨셉으로(261124, 사용자)**: 몸은 공 머리 파이보와 같은 짧은 몸 · 동그란 손발, **PiBrain 보드 머리는 원래 네모라 모서리만 조금 더 둥글게**(pibo-art.js 12 · pet.js 26 · 마크 rx 4). 탭 아이콘·LCD 친구 PNG 도 다시 만들었다 — 자세한 건 파이보 CLAUDE.md '첫 화면(대문)'

## 개발자 스타일 (261126, 사용자 — 특성화고 납품용) — 대문 [설정] → 화면 스타일

**전문 툴처럼 — 기능으로(261214, 사용자 — 시안 승인. 1·2·5·6·7번, 도구 실시간 로그는 자리가 없어 뺐다)**. 학습지 스타일은 그대로(단축키만 같이):
- **코딩 출력 = 터미널**(`ide/static/v2/devmode.js`, 두 리포 같은 파일): `#result`(textarea)는 값 저장소로 두고(index.js 가 그대로 쓴다) 화면은 옆 `<pre id="v2_dterm">` 가 그린다 — `value` 쓰기를 가로채 이어 붙인 부분만 그림.
  첫 줄 `pi@<로봇 IP>:~/code$ python3 hand.py`(제품 이름이 아니라 IP — 261222, 사용자)(블록은 `python3 ~/.tmp.py # 파일 이름`), 줄 앞 받은 시각(오류 덩어리엔 안 붙임), Traceback~`XxxError:` 빨강, `line N` 을 누르면 그 줄(블록은 오류 상자의 [블록 보기]), 끝에 `exit 0 · 3.2 s`(오류 빨강 · [정지]는 '정지됨 (signal 15)').
  서버(`run_ide.py`)가 끝날 때 `update.exit_code` 를 같이 보낸다 — **`update.code` 는 파일 내용이라 쓰지 말 것**(처음 그 이름으로 넣었다가 편집기가 깨졌다). `[exit]` 기록 글자는 그대로(외부 도구 호환)
- **단축키(모든 스타일)**: Ctrl+S 저장 · Ctrl+. 정지 · Ctrl+P 파일 찾기(맥 ⌘) · Ctrl+Enter 실행(전부터). 버튼 title 에 단축키. 개발자 스타일 + 마우스 + 1100px 이상이면 [저장]·[실행] 옆에 `<kbd>`([정지]는 좁아서 title 만)
  - Ctrl+P: `GET /file_index`(code 폴더 두 겹까지 .py·.json, 최근 고친 순 200개 — `home_recent` 재사용) → 이름으로 찾기(붙은 글자 우선, 빠진 글자 허용) · ↑↓ · Enter(저장 안 한 것은 먼저 물음 `askSaveOpen`) · Esc
- **AI 가르치기**(`classifier/static/app.js` `drawCurve`): 정확도 아래 학습 곡선(loss·acc 실선, val 점선, 에포크마다 그림)과 마지막 값 한 줄, 헷갈린 표 칸에 비율(%). 학습지는 안 그림
- **조밀한 배치·숫자**(키트 '개발자 스타일 — 조밀한 배치'): `@media (pointer: fine)` 에서만 상단바 48 → 40(코딩 상단바는 `ide.css` 끝), `--ctl-sm/md/lg` 32/40/48 → 28/32/40. 숫자는 `tabular-nums`, 도구 [동작] 표·모터 칸은 고정폭 글꼴
- 확인(컨테이너 미리보기, 두 제품 × 어둡게·밝게 개발자·부드럽게 학습지): 34/34씩 — 터미널·명령 줄·exit 1·오류 줄·링크 → 16줄·단축키 글자, Ctrl+P 찾기·Enter 로 열기, Ctrl+S, 곡선(epoch 40/40)·비율, 상단바 40·숫자 폭, 학습지는 그대로(48·textarea·곡선 없음), 태블릿(터치)은 48, pageerror 0. **실기기 확인 필요** — 실제 실행의 끝 코드·많은 출력에서 속도(오래된 노트북)

**대상(261201, 사용자): 기본 = 초·중학생, 개발자 = 고등 이상.** 설정 이름도 `기본 (초·중) · 개발자 (고등 이상)`(`home_style_paper`·`home_style_dev` — 키 이름은 예전 그대로, en `Standard · Developer`). 그래서 모드마다 처음 값이 다르다:
- **블록 수준**: 고른 적 없는 브라우저는 기본 = **쉬움**, 개발자 = 전체(`levels.js` — `html[data-style]`·쿠키 `pibo_style`). 한 번 고르면 그 선택을 계속 기억(예전 그대로). 전엔 둘 다 전체
- **코딩은 개발자 스타일이면 파이썬으로 연다**(`ide.js` 11-1): 서버 init 뒤 열린 파일이 없을 때만 파이썬 모드로 바꾼다(지난번 파일·`?open=`·예제는 그 확장자 모드 그대로). 빈 작업판 카드 '새 파이썬 파일'(`v2_start_new_py`)
- **개발자 스타일에는 카드 제목 앞 노란 띠가 없다**(`.pb-title`·`.mark`·`.card-title` 의 `::before`)
- 체험 앱(카드 코딩·로봇 놀이)은 개발자 스타일에서도 대문·[앱] 메뉴에 그대로 둔다(사용자 — 시연용)

**학습지(기본) · 개발자** 두 가지. '누가 봐도 개발자가 쓰는 툴'(사용자) — **배치·버튼 순서·크기는 그대로**, 색·모서리·장식만 바뀐다. 이름은 '전문가' 대신 '개발자'(사용자). 시안을 보여 승인받고 넣었다.
- 색: 어둡게 = 회색 `#1f1f1f`/`#181818` + 파랑 `#0078d4`, 밝게·부드럽게 = 흰 바탕 + 파랑 `#005fb8`(밝기는 그대로 브라우저마다). 모서리 2~6px, 명조·이름표 알약·모눈 없음. 파이썬 편집기(어둡게)는 VS Code Dark+ 계열 문법 색, 편집기·출력은 고정폭 — **글꼴은 싣지 않는다**(사용자 — 기기의 `--mono`: 윈도 Consolas · 아이패드 Menlo 등)
- 대문: 철 구멍·여백선·형광펜·기운 도장·메모지 테이프·**카드 그림(캐릭터)** 을 끄고 제목이 `○○ 개발 환경`(`home_hello_dev`, `home.js` `applyText`)
- 코드: 키트 `design/pibo-ui.css` 끝 '개발자 스타일'(토큰) · `ide.css` 끝(편집기·출력) · `home.css` 끝(대문). 학습지 층을 지우지 않고 `html[data-style="dev"]` 로 덮는다 — **학습지가 기본이라 지금 납품처 화면은 그대로**
- **저장은 로봇에**(사용자): `/home/pi/.pibo_style`(`dev` 한 줄, 없으면 학습지). 대문 [설정] 의 줄이 `POST /ui_style` → 파일. IDE(80)가 `/`·`/ide` 를 줄 때마다 쿠키 `pibo_style` 로 내려 주고(`page_response`), 같은 로봇 주소면 포트가 달라도 쿠키를 같이 보므로 도구·AI 가르치기·대화도 따른다. 각 화면 첫머리 스크립트가 쿠키를 읽어 `data-style` 을 붙인다(대문·코딩·도구·AI 가르치기·대화·대기 페이지 — 처음 그릴 때 깜빡이지 않게). 다른 태블릿에서 바꿔도 다음에 대문을 열 때 따라간다
- **공장 초기화하면 학습지**(사용자 — `reset_extra` 가 파일을 지운다). 납품 기본값은 이미지에 `echo dev > /home/pi/.pibo_style`(IMAGE.md)
- **학습지 그대로인 곳**: 체험 앱(카드 코딩·로봇 놀이 — 아이용, 첫머리 스크립트 없음, 대기 페이지도 `svc=cards|play` 면 안 붙임)·H/W 검수(인쇄 보고서)·도움말(8080, Furo). `AUDIT.md` 예외 표
- 검사: `AUDIT.md` B1 에 개발자 경우 둘(1366 어둡게 ko · 820 부드럽게 en). 확인(컨테이너, 실제 `run_ide.py` + 미리보기): 16/16 — 설정 줄·로봇 저장·새로 고침·다른 포트(도구)·다른 기기·학습지로 되돌림·영문·로봇 놀이 대기 페이지는 학습지·pageerror 0, 초기화 뒤 파일 없음. **실기기 확인 필요** — 학교 노트북·태블릿에서 쿠키가 포트를 넘어 같이 보이는지(브라우저 규칙상 같은 호스트면 같다)

## 빈 화면 안내 · 읽기 다듬기 (261120, 사용자 — UX 점검 A~F 전부)

처음 화면에서 무엇을 눌러야 할지 몰라 막히는 곳(IDE·대화·분류기)에 갈 길을 보여 준다. 파이보·PiBrain 같은 코드(ide.js·ide.css·chat.js·chat.css 는 같은 파일, 분류기·ko2en 은 같은 부분을 같이).
- **A · IDE 빈 작업판**(`#v2_start`, `ide.js` 3-1): 파일을 안 열었을 때(`#codepath` 비었을 때)만 작업판 가운데 '무엇을 만들어 볼까요?' + [새 파일](서랍 `#add_file` 과 같은 처리) · [예제 열기](블록 모드로 바꾸고 `load_directory('/home/pi/examples')` + 서랍) · [내 파일 열기](서랍). 서랍이 열린 채 카드를 누르면 한 번에 된다 — 편집기를 누르면 서랍을 닫는 처리(`pointerdown`)에서 카드는 뺐다(닫히며 카드가 옆으로 옮겨져 두 번 눌러야 했다, 261201 기기)
  바탕은 `pointer-events: none` 이라 툴박스·블록 찾기·작업판은 그대로 쓴다. 블록 모드면 툴박스 폭만큼 오른쪽에(`placeStart`). 블록을 끌 때의 '파일을 고르거나…' 경고는 그대로 둔다. 문구 IDE `ko2en.js` 의 `v2_start_*`
- **B · 대화 모델 카드**(`chat.js` `renderCards`): 고르기 전 빈 화면에 `/api/models` 의 모델마다 카드(이름 · 한 줄 설명 `chat_desc_*` · 도구 모델이면 `불빛 · 보기 · 움직이기`(PiBrain `불빛 · 보기`) · 크기). 누르면 `chooseModel`. 없는 모델은 흐리게 못 누름. 위 select 는 그대로. 목록을 못 받으면 예전 한 줄
- **C · 분류기 학습 단계**(`#learn_steps`, `app.js` `renderSteps`): 오른쪽 칸 위 ① 예시 모으기(종류 칩·장수) ② AI 가르치기(정확도 / 예시가 바뀌면 다시) ③ 저장하고 시험하기. 처음으로 안 끝난 단계 하나만 파랑 테두리(now), 끝난 건 체크.
  **261222 에 바꿈** — 단계는 작은 글자 한 줄, 할 일은 한 문장 `#step_say`(문구 `say_*`), `#train_need` 는 지웠다('할 일이 눈에 띄는 화면')
- **D · 도구 [동작] 표 머리**는 파이보만(PiBrain 은 동작 표가 없다)
- **E · 파일 이름**: `/home/pi/code/face.json` → `code › face.json`(`/home/pi/` 를 빼고 폴더는 흐리게, 전체 경로는 title)
- **F · 화면 출력 빈 칸**: 긴 안내(`v2_live_empty`)는 title 로, 보이는 건 한 줄 `v2_live_hint`
- 해 보고 되돌린 것(블록 글자 굵게 260930, 렌더러 261118, iframe, 색 체계)은 이번에도 손대지 않았다
- **도움말도 맞췄다(261120)**: 사용법 글(`notes/piboMaker.md` 한·영 — 처음 화면 카드·`code ›` 파일 이름·모델 카드·학습 순서·표 머리 부위 이름)과 캡처(IDE 블록·파이썬, 파이보 [동작], 분류기 학습)를 다시 만들고 빌드.
  **분류기 캡처의 그림은 직접 그린 것**(빨간 공·파란 상자, PIL) — 출처·라이선스가 확인 안 된 사진(가위바위보 예제 데이터셋 등)을 공개 문서·리포에 넣지 말 것
  IDE 화면 출력(손 모양 + 점·이름표)·도구 [카메라](책상 위 컵·공·책 + 초록 상자) 캡처도 직접 그린 그림으로 바꿨다(261120 — 예전엔 출처 모를 보도 사진·고양이 사진). 그림·캡처 스크립트는 리포 밖(작업 메모리)이라 다시 찍을 땐 같은 방식(PIL 로 그리고 가짜 소켓·가로챈 REST 로 넣기)으로
- 확인(컨테이너 미리보기): 1366·1024·820(·390 대화) × 한/영 × 부드럽게/어둡게 넘침 0 · pageerror 0, 카드 누르기(예제 → 서랍 열림, 새 파일 → 이름 묻기, 파일 열면 안내 사라짐, 모델 카드 → 그 모델 켜짐·예시 3개), 분류기 사진 올리기 → 단계 now 이동(모으기 → 가르치기 → 저장). **실기기·실제 태블릿 확인 필요**

## USB 카메라 (261120) — `Camera(cam=1…)`

- **`Camera(cam=0)`(기본)은 보드 카메라 그대로, `cam=1` 부터는 USB 카메라**(V4L2 를 지원하면 기종 상관없음 — 사용자). 예전엔 `cam` 인자를 안 썼다(API 호환: 이름·인자 그대로).
  `Camera.usb_cameras()` → `[{'cam','dev','name'}]`. 몸통은 `openpibo/modules/usbcam.py`(**두 리포 같은 파일**)
- 찾기: `/sys/class/video4linux/video*` 중 장치 경로가 `/usbN/` 아래이고 `index` 0 인 노드만 — 보드 카메라(unicam)·코덱·ISP 노드·UVC 메타데이터 노드는 빠진다. `/dev/v4l/by-id` 는 이름에 기종이 들어 있어 안 쓴다.
  번호는 USB 포트 순(장치 경로 순) — 같은 포트면 카메라를 바꿔도 번호가 같다. OpenCV V4L2, MJPG 를 먼저 청한다
- 크기: 안 주면 640x480. 카메라 비율이 다르면(16:9 등) 가운데를 잘라 맞춘 뒤 줄인다 — 기종과 상관없이 같은 크기. 회전·뒤집기 없음(보드 카메라만 기기에 맞춰 돌린다)
- 읽기 실패(뽑았다 꽂음)면 다시 찾아 한 번 연다. 오류는 `한국어 / English`. `cam` 은 정수 0~9
- **보드 카메라도 번호로 열지 않는다**: libcamera 가 USB(UVC) 카메라도 센다(PiBrain 실측: `global_camera_info()` 0 ov5647 · 1 USB 2.0 PC Cam). 그래서 `Camera(0)` 은
  `Id` 에 `usb` 가 없는 첫 카메라의 `Num` 으로 `Picamera2(n)` 을 연다(순서가 바뀌어도 보드 카메라). 없으면 `IndexError` '보드 카메라를 찾지 못했어요 / …'
- 확인(컨테이너, 가짜 sysfs·VideoCapture·Picamera2): 두 리포 17/17
- **PiBrain 실측(261120, fc1a8f31)**: 30만 화소 UVC 1.00 카메라(`USB 2.0 PC Cam`, YUYV 만 — 640x480·352x288·320x240·176x144·160x120, 모두 30fps) → `usb_cameras()` 에 `/dev/video1` 하나만(메타데이터 노드 `video2`·unicam·코덱·ISP 15개 빠짐),
  열기 1.47초, `read` (480,640,3) 중간 120ms(약 8장/초 — 30fps 인데 느린 이유는 노출 우선 설정 추정, **확인 필요**), throttled 0x0. 꽂을 때 두 번 끊겼다 붙음(접점으로 봄)
  **확인 필요** — 보드·USB 동시에 열기, MJPG 카메라, 여러 대, 파이보(서보와 같은 전원)
- **보드 카메라는 처음 `read()` 때 연다(261120)** — `Camera()` 만으로는 Picamera2 를 안 연다(`_open_board`, 잠금으로 한 번만). 그리기·보여주기 블록도 `camera = Camera()` 를 넣어서,
  USB 카메라만 쓰는 프로그램까지 보드 카메라를 열지 않게. 그래서 카메라를 못 열 때 오류가 나는 줄이 `Camera()` 에서 첫 `read()` 로 옮겨 간다.
  **서비스(도구·분류기)는 `Camera(n)` 뒤에 바로 `read()` 를 한 번 불러 열어 본다** — 예전처럼 켤 때 실패를 잡으려고. 새로 카메라를 쓰는 서비스도 그렇게 할 것.
  `release()` 뒤에 다시 `read()` 하면 다시 연다(USB 도)
- **크기**: USB 카메라도 크기를 안 주면 **그 제품의 보드 카메라와 같은 크기·방향** — 파이보 640x480, **PiBrain 480x640(세로, 가운데를 잘라 맞춤)**. PiBrain LCD·분류기가 세로를 전제로 해서다
- **블록 `vision_read_usb` [USB 카메라 (cam1 ▾) 로 사진 찍기]** (`ide/static/v2/usbcam_block.js`, **두 리포 같은 파일**) — 기존 [사진 찍기](`vision_read`)는 그대로 보드 카메라만(사용자: 다른 프로그램이 안 깨지게).
  **선택지는 cam1·cam2 두 개로 확정(사용자, 261120 — 같은 날 cam1~3 → 하나 → 둘로 바뀜)**, 보드 카메라는 없다. 값 `1`·`2` = `Camera(1|2)`(꽂은 USB 포트 순서). 만드는 코드 `camera_usb1 = Camera(1)` → `camera_usb1.read()` — 카메라마다 객체를 따로 만들어 기존 블록과 한 프로그램에 같이 쓴다.
  선택지가 없던 판으로 저장한 블록(cam 값 없음)·3 이상 값은 cam1 로 만든다. 라이브러리는 `Camera(9)` 까지 되지만 블록·화면은 둘까지
  `customblock*.js` 는 안 건드리고, 이 파일이 블록을 정의하고 전체 툴박스 [시각] 의 [사진 찍기] 바로 뒤에 끼운다(`toolbox_dict` 두 언어). 문구는 블록을 만들 때의 `lang`. 쉬움 툴박스에는 안 넣었다
- **도구·분류기 카메라 고르기** — 보드 카메라(기본) + **USB 카메라 cam1·cam2**를 `cam1 · <카메라 이름>` 으로(블록과 같은 이름·같은 개수 — 화면이 서버 목록에서 `cam <= 2` 만 남긴다). 목록은 그 칸을 누를 때·[카메라] 탭을 열 때 새로 읽는다(실행 중에 꽂은 것도).
  고르면 서버가 **새 카메라를 먼저 열어 한 장 읽어 보고** 되면 바꾸고 옛 카메라를 놓는다(읽는 중에 놓지 않게 잠금) — 안 되면 원래 카메라 그대로 + 안내(라이브러리 오류의 지금 언어 쪽만). 지금 카메라가 빠지면 `cam1 · (빠짐)`
  - 파이보 도구: socket `cam_list`·`cam_select`(`tools/lib.py` 의 `cam_list`·`cam_select`, `_cam_lock`), 칸은 [카메라] 제목 줄 [사진 저장] 앞(`#v_cam_sel`)
  - PiBrain 도구: `GET /cam_list`·`GET /cam_select?n=`(꺼져 있으면 고르기만 — 다음에 켤 때 씀), 칸은 [모니터 화면에 보기] 옆(`#cam-sel`). `/camera?d=on` 이 실패하면 `{ok:false,error}` → 화면이 버튼을 되돌리고 안내(전엔 켜진 척했다)
  - 분류기(두 리포): socket `cam_list`·`cam_select`, 칸은 [카메라 끄기] 옆(`#cam_sel`). 처음 바꿀 때 '학습할 때와 쓸 때 같은 카메라' 안내를 한 번 띄운다(모델에 카메라를 적어 두는 것은 안 했다)
- 확인(컨테이너): 라이브러리 23/23(두 리포 — 처음 read 때 열기·스레드 5개·release 뒤 다시·그리기만이면 안 엶 포함), 서버 쪽 가짜 Camera 로 파이보 도구 8 · PiBrain 도구 9 · 분류기 9·9,
  화면(가짜 socket.io·fetch) 60/60(목록·고르기·실패·빠짐·한/영·820~1366 넘침 0·pageerror 0), 블록 28/28(툴박스 위치·코드·저장/불러오기·한/영). **실기기 확인 필요** — 도구·분류기에서 실제로 바꾸기, MJPG 카메라가 YUYV 보다 느린 이유(184 vs 120ms)
- **전수조사(261120)** 로 고친 것: ① USB 에 청하는 크기는 늘 640x480(그보다 큰 크기를 달라고 할 때만 그 크기) — 전엔 PiBrain 세로 480x640 이 640x640 을 청해 카메라마다 결과가 달랐다
  ② `cam` 번호는 numpy 정수도 받는다(`numbers.Integral`, bool 은 아님) ③ 파이보 도구는 보드 카메라를 못 열어도 사물·얼굴 모델은 올리고, USB 를 고르면 그때 화면 보내기를 시작한다(전엔 보드 카메라가 없으면 USB 도 못 썼다). 켜는 중의 안내는 두 말
  ④ 분류기는 보드 카메라 오류(`camera_error`) 뒤 USB 를 고르면 카메라를 다시 켠다. 확인(컨테이너): 라이브러리 26/26 · 파이보 도구 11 · PiBrain 도구 9 · 분류기 9·9 · 화면 60/60 · 블록 28/28
- **기기 점검(261120, PiBrain fc1a8f31, USB 카메라 2대)**: 목록 `cam1=/dev/video3 'USB Camera'`(MJPG, 열기 0.65초·한 장 중간 184ms) · `cam2=/dev/video1 'USB 2.0 PC Cam'`(YUYV, 1.41초·120ms), 보드 카메라 첫 장 0.58초(그때 엶)·다음 30ms,
  release 뒤 다시 읽기·잘못된 번호·없는 번호 두 말 오류·cam1 그림으로 사물·얼굴·모니터 화면 모두 통과, throttled 0x0. 점검 스크립트가 보드 카메라를 놓지 않고 한 번 더 연 1건은 스크립트 잘못(같은 카메라는 두 번 못 연다 — 'Camera in Running state')
  고친 점검 스크립트로 다시(261120): USB 없음 9/9 · 1대 11/11 · 2대 11/11(보드 + cam1 동시에 통과, 두 그림 평균 차이 99~110). 두 번째 2대 시험에서 cam1·cam2 이름이 앞 시험과 바뀌었다 —
  번호는 포트 순이라 꽂은 포트를 바꿨으면 맞는 동작. 기기에서 포트를 옮겨 가며 봤다(`1-1.1`~`1-1.4` 네 경로 모두 나옴, 매번 경로 순서대로 번호) — 포트를 바꾸면 번호가 따라 바뀌고, 꽂아 둔 채로는(재부팅 포함) 안 바뀐다
- **번호 방식은 그대로 둔다(261120, 사용자)**: 꽂힌 카메라만 포트 순서대로 cam1·cam2. 한 대가 빠지면 남은 것이 cam1 로 당겨진다(빈 포트가 번호를 차지하는 '단자 고정' 방식은 하나만 꽂았을 때 cam2 가 되어 더 헷갈려서 안 함).
  실제 단자 위치(검정/파랑·위/아래) ↔ `1-1.1`~`1-1.4` 는 **확인 필요**. USB 3.0 카메라는 `usb2` 아래로 잡혀 USB 2.0 카메라 뒤 번호가 될 것으로 본다(**확인 필요**)

## 1차 마감 검토 (261120)

두 제품 전 화면(IDE·도구·분류기·대화·로봇 놀이 × 1366·1024·820 × 한/영)을 컨테이너 미리보기로 찍어 봤다 — 가로 넘침 0, pageerror 0, 영문 화면에 남은 한국어 0.
고친 것: 분류기 세로 태블릿 배치(쌓는 기준 819 → 899px — iPad 세로 820 에서 카메라 칸이 약 170px 였다), 도구 [동작] 키 안내를 1299px 이하에서 모두 숨김(좁은 창에서 발 그림과 겹침, 터치 기기는 원래 숨김),
IDE 화면 출력 안내·툴팁을 블록 이름(`모니터 화면에 보여주기`)에 맞춤, 마지막 수정 뒤 안 올린 `?ver`(IDE `ide.css`·`index.js`·`errhelp.js`·`ko2en.js`, `langFileVersion`) → 261120v1.
**도움말 다시 빌드함(261120)**: 두 리포 한·영, 경고 0, API 13쪽 한·영 개수 같음. 블록 가이드에 쉬움 블록(파이보 19·PiBrain 16), 사용법 글·IDE 캡처는 A안·오류 상자·[쉬움 | 전체] 로, 파이보 [동작] 캡처는 점 숫자 입력으로.
**태그 전에 남은 일**: ① 태그는 사람이(`YYMMDDvN`·`-gl` 같이) ② 실기기 확인(이 문서의 '실기기 확인 필요' 들 — 특히 카메라 재시도·실행 전 서비스 대기·오류 상자 줄 잡기·대화 도구 예시·분류기 태블릿)

**2차 전수조사(261120, 두 리포)** — 문서·주석이 코드보다 늦은 곳을 찾아 고쳤다. 기계 점검: 문법(파이썬·JS·셸) 0 오류, `?ver` 늦은 곳 0, 화면·서버가 쓰는 번역 키 빠진 것 0,
예제(국내·영문 두 판) 블록 열기·코드 만들기 오류 0, 전 화면 × 한/영 pageerror·가로 넘침 0, 도움말 빌드 경고 0·영문 API 번역 빈칸 0.
고친 것: API 설명(`Camera` — USB·처음 `read()` 때 열기·함수 목록 · `Detect` — 없는 `classify_image` 빼고 함수 목록 · 대화 모델 파일 · `transcribe` 빈 글자 · 분류 '파이보' 낱말)과 영문 `.po`,
블록 설명 3개(`ko.js`·`en.js` — 옛 블록 이름·'파이보가'), 도움말 사용법(블록 이름·PiBrain 도구 탭 위치·얼굴 구분·espeak·로봇 놀이·USB 카메라), README 폴더표(chat·kids·docs),
`setup.py`(안 쓰는 `openpibo_face_models` 빼고 라이선스), IMAGE.md(`'llama-server@*'`·모델 크기·실제 파일·**뜨기 전 청소에 로봇 놀이 기록 지우기**), 
`design/README.md`(두 리포 같은 파일로), 손동작 모델 라이선스 줄(**확인 필요**),
대화 화면 `#model_file` 이 `.model/VERSION` 에서 판 이름을 읽게(261106 실제 파일 뒤로 `themaker-ko` 만 보였다), `gen_block_guide.py` 가 그림을 **다 그린 뒤에만** 옛 그림을 지우게(전엔 IDE 주소가 틀리면 그림이 다 지워진 채 멈췄다), `ide.css` 머리 주석(A안 배치·파랑).
PiBrain 만: IMAGE.md 패키지 버전 확인 문구(이미 확인함)·마이크 없음, CLAUDE.md 서비스 표(대화 웹·로봇 놀이)·대화 도구 다시 넣은 것·A안·분류기 세로 스트림
**사용자 결정(261120)**: 안 쓰던 백업 파일 2개(`ide/static/disable-top-blocks.js.bak`·`system/pibrain320.jpg.bak`)를 지웠다(`test/test` 는 H/W 검수를 손으로 띄우는 스크립트라 남김). 도구·분류기의 `webfonts/` 사본과 마운트를 지웠다(위 '이모지' 줄). `rps_recognizer.task` 데이터셋 라이선스는 적혀 있지 않다 — 파이보 CLAUDE.md '2차 전수조사'

## 코스웨어 다듬기 (261126, 사용자 — '교육 솔루션처럼 보이게', 회원가입 없이)

**하지 않기로 한 것(사용자)**: '오늘의 수업'(수업은 매번 다르다), 제품 안 수업 가이드(수업 가이드는 따로 낸다). 다시 꺼내지 말 것.
두 제품 같은 코드(아래 파일은 두 리포 같은 파일 — 고치면 같이).

- **예제 갤러리** — 코딩 [예제 열기](빈 작업판 카드 · [⋯] 메뉴)가 파일 목록 대신 카드: 제목 · 한 줄 · 배우는 것 · 난이도 ★1~3 · 시간 · 필요한 것(카메라·스피커·넓은 바닥…).
  누르면 고친 게 있으면 저장할지 묻고 블록으로 연다. [폴더에서 보기]는 예전처럼 서랍에. 코드 `ide/static/v2/examples.js`(카드 표 `EX` · 문구 ko/en 안에 — 영문판 델타 안 늘림),
  서버 `GET /examples_list`(`/home/pi/examples` 의 .json·.py — **기기에 있는 것만** 보인다. 표에 없는 파일은 파일 이름 카드). **예제를 더하거나 바꾸면 `EX` 도 고칠 것**
- **[사용법]**(`?`) — 모든 앱 상단바 [처음 화면] 바로 왼쪽(코딩·도구·AI 가르치기·대화·카드 코딩·로봇 놀이. 대문·도움말·대기 페이지는 없음 — `AUDIT.md` B2).
  `<body data-pb-help="code|tools|classifier|llm|cards|play">` 이면 키트 `addHelpButton` 이 끼운다. 누르면 '이 화면에서 할 수 있는 것' 3~4줄 + 도움말 `notes/piboMaker.html#app-ide|app-tools|app-classifier|app-chat`(MyST 이름표 `(app-…)=` — 지우지 말 것).
  문구는 키트 `HELP` 한 곳(piBrain 은 `kob`/`enb`). **화면의 버튼 이름을 바꾸면 여기 문구도**
- **대문 [설정] → 로봇 정보** — 제품 · 버전(`.OS_VERSION`) · 올린 때(그 파일 시각 — 업데이트할 때는 인터넷에 붙어 있어 시계가 맞다고 본다) · 소스 날짜(받은 커밋, `git -c safe.directory=*`) · 시리얼 · 운영체제 · 저장 공간(막대) · 모델 판(`.model/VERSION` 의 `## sha256` 위 `이름 = 판` 줄). [복사](http 라 clipboard API 가 없으면 textarea). 서버 `GET /robot_info`. PiBrain 실기기 확인(261126, fc1a8f31): 버전·올린 때·소스 날짜·시리얼·저장 공간과 모델 판 `llm/{general,themaker-ko,themaker-en}.gguf` 세 줄이 나옴 — VERSION 의 `이름 = 판` 줄은 지금 llm 셋뿐이다. 이름·값 칸 폭은 모든 줄이 같다(168px)
- **대문 꼬리말** — 제품 · 버전 · © Circulus · 도움말 · 라이선스(Apache-2.0, 소스 링크)
- **대기 페이지 팁** — 기다리는 동안 앱마다 한 줄 팁(6초마다 바뀜, 실패하면 숨김). `launch.html` 의 `TIPS`. `LAUNCH_VER` 261126v3
- **체험 앱 처음 화면 머리말·요약** — 제목 · 한 줄 설명 + 요약 칸: 카드 코딩 = 깬 도전 · 모은 별 · 내 재주 n/24(261203 전엔 오늘 차시), 로봇 놀이 = 내 친구(이름 · 지금 기분) · 파이보 할 수 있는 동작 / piBrain 그림첩 n/30. 머리말과 카드를 한 덩어리로 가운데에(900px 이하는 위부터)
- **대화** — 모델 카드로 고르는 동안 위 [대화 모델] 칸(`#model_bar`)을 숨긴다. 고른 뒤에 나타나 거기서 바꾼다(목록을 못 받았으면 늘 보임)
- 확인(컨테이너 미리보기, 두 제품 × 한/영): 갤러리·로봇 정보·꼬리말 3폭 전부, 대기 페이지 팁 6앱, 체험 앱 머리말 4폭, [사용법] 6앱 × 3폭(위치·넘침·링크·Esc), 대화 모델 칸. **실기기 확인 필요** — 파이보의 `/robot_info`, 예제 폴더 내용

## 마감 검토 수정 (261126) — 작업이 사라지거나 멈춘 것처럼 보이는 곳

'바로 태그 따지 말고 더 고칠 것' 검토(사용자)에서 나온 것을 고쳤다. **확인 필요한 항목(실기기로만 알 수 있는 것)은 하지 않았다**(사용자). 두 제품 같은 코드.

- **IDE 파일 경로 제한**(`run_ide.py` `user_path`): 소켓·REST 로 받은 경로는 링크를 따라간 실제 위치가 `/home/pi`·`/media/usb` 안일 때만 연다·쓴다·지운다(전엔 `/etc/…` 도 됐다 — 서버는 root, 80 은 로그인 없음).
  보호 목록에 `/home/pi/.openpibo-`(작업본의 실제 클론 — 전엔 링크 이름만 막혀 실제 폴더는 지울 수 있었다)·`.model`·`.pyenv`·`.llama.cpp`·`.OS_VERSION` 을 더했고 `is_protect` 는 실제 경로도 본다.
  이름은 `bad_name`(`/`·`\\`·`.` 으로 시작 금지 — 화면 `badName` 과 같은 규칙, `err_bad_name`). **이름 바꾸기는 같은 이름이 있으면 막고**(`err_rename_exists`, 전엔 덮어씀) **올리기는 `이름_1`**(`_free_name`), 올리기는 조금씩 쓴다(큰 파일도 램에 통째로 안 올림).
  USB 가 안 꽂혔으면 USB 폴더에 쓰지 않는다(`usb_missing`, `err_copy_no_usb`). 편집기로 여는 것은 **글자 파일 1MB 까지**(`err_load_binary`·`err_file_big`), 그림 10MB·소리 20MB(`LOAD_MAX` 등). 지우기는 스레드에서
- **유선 IP**: `system.sh` 8번째 칸은 `eth1` → 없으면 `eth0`(파이보는 USB 랜 어댑터 eth1 만, PiBrain 은 보드 eth0). 전엔 eth1 만 봐서 **PiBrain 은 랜선만 꽂으면 'IP 없음' 으로 보고 AP 로 넘어갔다**. 칸 이름(ETH1)·순서는 그대로(`booting.py`·`network_disp.py`·IDE 가 읽는다)
- **예제 갤러리**는 원본(`/home/pi/examples`)을 열지 않고 `code` 폴더의 새 이름(같은 이름이 있으면 `이름_1`)으로 연다(socket `load_example`) — 저장해야 파일이 생기고 원본은 그대로. 알림으로 알린다. 서랍의 [폴더에서 보기]로 연 원본은 예전처럼 고쳐진다(선생님용) **처음 저장해 파일이 생기면 서버가 서랍 목록을 다시 보낸다**(`handle_save` 의 `created`, 261201 기기 — 전엔 새로 고쳐야 보였다)
- **새 파일**은 확장자가 없으면 지금 모드로 `.json`(블록)·`.py`(파이썬)를 붙인다. 새 파일·열린 파일의 이름 바꾸기·옮기기 전에 고친 게 있으면 저장할지 묻는다(`askSaveOpen` — 전엔 파이썬 모드의 새 파일만 물었다)
- **실행**: 준비(카메라 등을 쥔 앱 끄기, `prepare_run`) 동안 칩이 '실행 준비 중…'(`preparing`), 그때 [정지]를 누르면 그 실행은 띄우지 않는다(`run_gen`). 화면이 다시 붙으면 `run_state` 로 실행 상태를 맞춘다(끊긴 사이 끝난 실행이 '실행 중' 에 멈춰 있었다).
  돌던 게 없을 때 [정지]는 바로 `exit` 를 돌려준다. 실행 중 [지우기]는 출력만 지운다(전엔 화면·모터도 처음으로). 출력 칸은 `readonly`(글자를 골라 복사), 위로 올려 읽는 중엔 아래로 끌어내리지 않는다
- **분류기**: 저장 안 한 예시·모델이 있으면 떠날 때 묻는다(`hasUnsaved` — 보관함에서 이어 온 뒤 그대로면 안 묻는다. 물을 때 서비스 끄기는 `pagehide`). [다시 켜기]는 페이지를 옮기지 않는다(키트 `restartInPlace` — 모은 예시가 남는다). 카메라를 못 켜면 3초 뒤 두 번까지 스스로 다시 켠다
- **카드 코딩**: [만들기]에 카드가 있으면 떠날 때 묻는다. 없어진 카드(지운 내 동작 등)가 든 재주는 실행 전에 막고 안내(`missing card` → `kids_err_missing`). **로봇 놀이**: 저장 안 한 픽셀 그림이 있으면 묻는다. 두 앱 모두 5초마다 서버를 보고(`HEAD /api/content`) 두 번 연달아 안 되면 배너 + [다시 켜기](그 자리)
- **도구(파이보)**: 로봇 준비(`Pibo()`)가 실패하면 상태 칩이 빨강 '로봇을 준비하지 못했어요' + 배너(`init_error` — 전엔 '준비 중 · N초' 가 끝없이). 내 동작 파일은 임시 파일에 쓰고 바꿔 끼운다(`save_motions`), 깨져 있으면 `mymotion.json.bad-<날짜>` 로 남기고 빈 것으로 시작(전엔 다음 저장이 덮어써 모두 사라졌다). **PiBrain 도구**: LCD 요청이 실패하면 '보내는 중…' 에 멈추지 않고 안내
- **대화**: 미리 읽기(도구 모델 약 30초) 중에 모델을 바꾸면 옛 서버를 먼저 꺼 바로 바꾼다. 미리 읽기 오류로 스레드가 죽지 않는다(전엔 `OSError` 밖이면 다시는 준비되지 않았다). 해 볼 말은 준비된 뒤에 누를 수 있다
- **WiFi(대문)**: 학교·회사 계정(EAP) WiFi 는 아이디 없이 못 보낸다(`wifi_err_id`, 화면·`booting.py` 둘 다 — 전엔 WPA 비밀번호로 보냈다)
- **AP 모드 로봇 화면**: IP·AP 칸에 `192.168.34.1`·`pibo-<시리얼 끝 8자리>`(hotspot.sh 의 값, `ap0` 의 IP 로 판단) — 전엔 빈칸이라 어디에 붙을지 몰랐다. AP 를 켜고 끌 때도 다시 그린다
- **대문**: 10초마다 상태를 받을 때 카드·[이어서 하기] 목록이 바뀌었을 때만 다시 그린다(전엔 매번 새로 만들어 등장 움직임이 다시 돌고 포커스가 풀렸다)
- **공장 초기화**는 체험 앱 기록(`/home/pi/.kids`, 미리 만든 로봇 말 `voice/` 는 남김)·`mymotion.json*`·카메라 사진·임시 파일도 지운다(`reset_extra`). 확인 문구에 적었다
- 배너의 '닫기'(실제로는 처음 화면으로 감)를 '처음 화면'으로, '이 창이 꺼졌어요. IDE에서…' 를 '이 앱이 꺼졌어요. 처음 화면에서 다른 앱을 켜거나…' 로. `LAUNCH_VER` 261126v3
- 확인(컨테이너): 경로·이름 27/27(두 리포), 실제 `run_ide.py`(가짜 `/home/pi`·가짜 systemctl)에 브라우저로 13/13(두 리포 — 준비 중·정지·재연결·이진 파일·같은 이름·새 파일 확장자·예제 복사본), 체험 앱 4경우(떠날 때 묻기·서버 꺼짐 배너), 내 동작 파일 깨짐·초기화 정리.
  **실기기 확인 필요** — PiBrain 유선 eth0, AP 화면 글자가 파이보 OLED(128px)에 들어가는지, EAP 연결

## 오류 쉬운 말 (261119) — 실행 출력 위 빨간 상자

블록·파이썬 실행이 오류로 끝나면 출력 칸 위에 **'어디서 · 무슨 뜻'** 을 한 줄로 보여 준다(사용자 요청). '어떻게 고칠지' 힌트는 다 맞게 쓸 수 없어 뺐다(사용자, 261119). 코드는 `ide/static/v2/errhelp.js` 한 파일
(**파이보·PiBrain 같은 파일**), 상자는 템플릿 `#v2_errbox`, 모양은 `v2/ide.css` 끝 '오류 쉬운 말'.

- **규칙 표로 요약한다 — LLM 은 쓰지 않는다**(사용자 확인). 코드를 실행하면 IDE 가 llama-server 를 끄고, 작은 모델은 틀린 설명을 할 수 있다.
  `ERR_RULES` 는 (오류 이름 정규식, 메시지 정규식, ko, en[, 오류 전문 정규식]). 위에서부터 처음 맞는 것. 우리 라이브러리 오류(카메라 사용 중, `"img" must be image data`,
  모델 파일 없음, 손동작 모델 먼저 등)가 맨 앞이다. 없으면 오류 이름 풀이(`TYPE_NAMES`) + 원래 메시지. 수업에서 자주 나는 오류를 보며 줄을 늘릴 것.
  한국어 문구는 조사가 붙지 않게 쓴다(`모르는 이름이에요: '$1'` — `$1` 뒤에 은/는을 붙이면 받침에 따라 틀린다)
- **줄 번호**: 오류 전문의 `File "...", line N` 중 **실행한 파일**(블록 `/home/pi/.tmp.py`, 파이썬은 열린 파일)을 가리키는 마지막 것 = 학생이 쓴 곳.
  라이브러리 안에서 나도 학생이 부른 줄이 잡힌다. 문법 오류는 Traceback 없이 `File` 줄부터 나와도 읽는다. 실행 파일 줄이 없으면 줄 없이 문구만
- **블록 모드는 줄 → 블록**: 실행할 때 `Blockly.Python.STATEMENT_PREFIX` 로 블록 id 표시(`#@@pibo'id'`)를 끼운 코드를 한 번 더 만들어 표를 만든다.
  **실행하는 코드는 예전 `workspaceToCode` 결과 그대로**이고, 표시를 지운(빈 몸통은 `pass` 로) 코드가 그것과 글자까지 같을 때만 표를 쓴다 — 다르면 블록 표시 없이 문구만.
  오류 블록은 **빨간 테두리만**(`.pibo-errblock`) + 화면 가운데로. 느낌표(경고 말풍선)는 쓰지 않는다(사용자, 261119 — Blockly 10.0 은 이름 붙인 경고를 지워도 느낌표가 남기도 했다).
  블록을 고치면(바꾸기·옮기기·끼우기·지우기) 테두리를 바로 지우고, 다음 실행·닫기·지우개에서도 지운다. [블록 보기]는 그 블록으로 옮기면서 테두리를 다시 단다. 파이썬 모드는 그 줄을 빨갛게(`cm-pibo-errline`, 고치기 시작하면 지움).
  블록 모드인데 블록이 없는 줄(블록이 맨 앞에 넣는 `camera = Camera()` 같은 준비 코드)은 '프로그램 준비 단계(그 코드)' 로 보인다.
  상자에는 원래 오류 전문을 넣지 않는다 — 아래 출력에 그대로 있어 겹친다(사용자)
- **라이브러리 오류 메시지 전수 조사(261119, 사용자)**: `openpibo/` 의 `raise` 약 190개(가져온 코드 teachlab·mtts·oled vendor 제외)를 두 리포에서 봤다. 빈 메시지는 없었다. 고친 것:
  ① 검사와 메시지가 어긋남 — `Motion.set_motor`·`set_speed`·`set_acceleration` 의 모터 번호가 `abs(n) > 9` 라 -9~-1 도 통과해 없는 번호가 서보로 갔다 → `0~9`(메시지대로), 속도·가속도도 `0~255`.
  `Camera.circle` 이 `len(r) must be Integer` → `"r" must be integer type`, `rotate` 메시지 `-360~360` → 실제 검사대로 `-359~359`, `set_motion_raw` 따옴표 빠짐
  ② PiBrain 에서도 '파이보에서 쓸 수 없습니다'(분류 모델 종류) → '이 로봇에서'(두 리포 같은 문장)
  ③ 한국어로만 된 메시지(영문판 학생이 못 읽음)는 **`한국어 / English` 두 말**로 — usb_uart·utils·draw_bitmap·대화 모델(`set_llm_model`·`call_llm`)·분류(`vision_classify`)·사물 인식(`ed_onnx`). 영어 쪽은 대문자로 시작
  ④ 어색한 영어 — `is Number(0~100)` → `must be 0~100`, `is not bool` → `must be True or False`, `not support` → `is not supported`
  오류 상자(`errhelp.js`)는 영문 검사 메시지 모양(`"x" must be 0~9`·`must be integer type`·`is not supported`·`len(...) must be N` 등)을 쉬운 말로 바꾸고,
  `한국어 / English` 메시지는 이미 쉬운 말이라 지금 언어 쪽만 그대로 보인다. **새 오류 메시지를 쓸 때는 이 두 모양 중 하나로 쓸 것**(`"값" must be …` 또는 `한국어 / English`)
- 출력의 터미널 색 코드(libcamera 로그의 `ESC[1;31m` 등)는 `index.js` 가 붙이기 전에 지운다(글자 칸이라 `←[1;31m` 으로 보였다)
- **카메라 실패 줄이기(261119, 기기에서 `Failed to start camera: Input/output error`)**: ① `run_ide.py` 의 코드 실행(`execute`·`executeb`)이 도구·분류기·대화 모델을
  `stop_units_wait()`(`systemctl stop` 을 기다림, 20초 한도)로 **다 내려간 뒤에** 학생 프로그램을 띄운다 — 전엔 Popen 으로 끄라고만 하고 바로 띄워 아직 카메라를 쥔 서비스와 겹칠 수 있었다.
  ② `openpibo.vision_camera.Camera()` 가 시작에 실패(RuntimeError)하면 1초씩 쉬며 세 번까지 다시 연다(카메라가 아예 없으면 IndexError 로 바로 오류). 가짜 Picamera2 로 확인, **실기기 확인 필요**
- 고리는 `index.js` 세 곳뿐: 블록 실행(`PiboErr.prepare('block', …)` 이 실행 코드를 돌려줌), 파이썬 실행(`prepare('python', 경로)`), 실행이 오류로 끝날 때(`PiboErr.show(result.value)`, 예전 오류 감지 자리).
  서버·로그 프로토콜(`record`·`record_add`)은 그대로다. 언어를 바꾸면 상자·말풍선을 다시 그린다. 문구는 이 파일 안 ko/en(`levels.js` 와 같은 방식)
- 확인(컨테이너 미리보기, 두 제품): 해석·블록 표·상자·말풍선·영문·파이썬 빨간 줄·닫기 17/17씩, 예제 전부(파이보 11·PiBrain 10) 코드 같음·표 생김,
  문장 블록 전부(89·78개, 빈 C블록 포함)와 함수(빈 몸통·몸통 안 오류) 코드 같음, 실제 python3.11·3.12 오류 14종 × 2 줄·문구 맞음, 기존 화면 시험 그대로, pageerror 0.
  **실기기 확인 필요**(실제 실행 출력 — 라이브러리 경고가 섞인 로그에서 줄을 바로 잡는지)

## IDE 서버·블록 메모 (260924)

- **`/show`([모니터 화면에 보여주기])는 받은 그림을 그대로 보낸다(261126)** — 전엔 `/home/pi/.tmp.jpg` 에 썼다가 다시 읽어 [계속 반복] 안이면 초당 수십 번 SD 카드에 썼다. 경로는 화면 이름표로만 남는다. 보내는 횟수는 막지 않는다(학생이 `sleep` 으로 — 사용자). **그림은 화질 70 · 바이트 그대로(261221, 네트워크 점검)** — `imshow_to_ide` 가 `_IDE_JPEG_QUALITY` 70(전엔 95), `/show` 는 `update {'image_bin'}` → `index.js` 가 Blob 으로 그린다(파이보 리포 CLAUDE.md '현장 네트워크' 의 20명 수업 점검)
- **IDE 서버 고침(261221, 파이보와 같은 `run_ide.py` — 자세한 수치는 파이보 리포 CLAUDE.md '실행 로그 프로토콜' · 'IDE 서버·블록 메모')**: ① 출력은 처음 200KB 뒤로 초당 32KB 까지, 넘치면 중간을 `[skip N lines]` 로 줄이고 최근 8KB 를 보낸다(무한 `print` 가 공유기를 채우고 [정지] 뒤에도 이어졌다) ② `/show` 그림은 화면이 받았다고 답한 뒤 다음 것, 그사이 것은 최근 한 장만(`live_show`) ③ 학생 파일은 `write_user_file`(임시 파일에 쓰고 바꿔 끼움 — 저장 공간이 꽉 차도 원래 파일이 남는다, `err_save_space`). `openpibo/motion.py` 의 멈춘 동작 되살아남 고침도 같은 파일로 맞췄다(piBrain 은 모터 없음)
- **저장 안 한 작업 지키기 · Ctrl+Enter 실행(261126, 사용자)** — `ide.js` 13): 저장 표시(●, `#codecheck`)가 있으면 탭 닫기·새로 고침·뒤로 때 브라우저 기본 확인창(`beforeunload`). [처음 화면]에서 이미 물었으면 다시 안 묻는다(`leavingOk`). 실행 중인 프로그램 멈추기(`socket.emit('stop')`, `index.js`): 묻지 않을 때는 예전처럼 `beforeunload` 에서, 물을 때는 실제로 떠날 때의 `pagehide`(`persisted` 가 아닐 때만 — 뒤로-앞으로 캐시·일부 태블릿 앱 전환은 떠난 게 아님)에서 — 확인창에서 [취소]하면 멈추지 않게(`PiboIDE.willAsk`). Ctrl+Enter(⌘+Enter) = [실행](`#execute` 클릭, title 에 단축키), 프로그램 입력칸·대화상자에서는 안 함
- **IDE 가 띄우는 프로세스는 `bg(cmd)` 로**(261125, 사용자 — 기기 `ps` 에 `[python3] <defunct>`): `subprocess.Popen` 만 하면 끝난 프로세스(IP 화면을 그리고 끝난 `network_disp.py`·`systemctl`·`pkill`)가 IDE 가 다시 물을 때까지 좀비로 남았다. `bg()` 는 띄우고 스레드가 `wait()` 로 거둔다. 새로 띄울 때도 `bg()` 를 쓸 것(학생 프로그램은 asyncio 가 거둔다)
- **첫 화면은 `FileResponse` 로 템플릿 파일을 그대로 보낸다** (`ide/run_ide.py` 의 `/`, `tools/run_tools.py` 의 `/`).
  템플릿에 Jinja 문법이 없어서다. 전에 쓰던 `TemplateResponse(이름, {"request": ...})` 는 starlette 1.0 부터
  받지 않아 첫 화면이 500 이 된다(컨테이너 starlette 1.7 에서 확인). 템플릿에 Jinja 를 쓰게 되면
  `TemplateResponse(request, 이름)` 새 순서로 쓸 것
  - **도움말(8080, `system/booting.py` 의 `/`)도 261120 에 `FileResponse(docs/index.html)` 로 바꿨다** — 그때까지 옛 순서라 starlette 1.0 이상이면 [도움말] 첫 화면이 500 이다(전수 조사 S10 이 찾음). 두 기기(파이보 cd488e95 · PiBrain fc1a8f31) 모두 starlette 0.41.2 라 예전 코드도 돌았고, `261120v1` 로 올린 뒤 `curl localhost:8080/` 200 확인(261120). 패키지를 올리거나 새 이미지에서 1.0 이 되면 터질 것을 미리 막은 것
- `restore` 의 `except` 는 `app.sio.emit(..., to=sid)`. 전엔 정의 안 된 `sio` 를 불러 오류 안내가 안 나갔다
- **`utils_dict_create` 는 값 블록이다(260924v3).** 전엔 위아래로 끼우는 모양인데 생성기가 값을 돌려줘서
  코드 생성이 실패했다(`[변수 = 빈 사전]` 을 만들 수 없었다). 예전 모양으로 저장된 파일은 불러오면
  중간에서 멈추므로 `customblock_callback.js` 끝에서 `Blockly.serialization.workspaces.load` 를 감싸
  문장 자리의 그 블록만 걷어낸다(하는 일이 없던 블록이라 프로그램은 같다). 그 IIFE 앞 `;` 는 지우지 말 것 —
  바로 위 `forBlock[...] = function(){...}` 에 세미콜론이 없어 괄호가 그 함수 호출로 붙는다
- 파일은 확장자와 상관없이 **지금 모드(블록/파이썬)로 열린다.** `.json` 을 파이썬 편집기로 열어 고치고 닫을 수
  있어서 일부러 그대로 둔다(권장 사용법은 아님)
- `static/socket.io.min.js`(vendor)는 보안 컨텍스트(`localhost`·https)에서 `navigator.userAgentData.toLowerCase`
  로 죽어 `io` 가 없어진다. 기기는 `http://<IP>` 라 해당 없음. **컨테이너 테스트는 `127.0.0.1` 말고 IP 주소로 열 것**

## 자주 나는 실수

- `git update-index --chmod=+x` 뒤에 `git add -A` 하면 **chmod 가 취소된다.**
  워크트리에서 `chmod +x` 를 먼저 하고 `git add` 한다.
- tarball 로 덮어쓰면 755 가 벗겨진다. 덮어쓴 뒤 실행비트를 다시 확인할 것.
  `setup_country.sh` 가 실행비트를 다시 세워 준다.
- 정적 파일만 고치고 `?ver` 를 안 올리면 기기에서 반영이 안 된다. 원인 추적에 시간이 가장 많이 샌다.
- `customblock` 3종 중 하나만 고치는 것.
- **툴박스에 노출된 블록의 생성기가 막혀 있는 것.** 학생이 끌어다 놓을 수 있는데
  코드 생성에서 터진다. 셋 중 가장 위험한 조합이다.
  블록을 비활성화할 때는 **정의·생성기·툴박스 셋을 같이** 막는다.
  PiBrain 에 없는 하드웨어(`motion_*` 서보, `device_eye_*`·`device_get_*` MCU 센서,
  `audio_record` 마이크)가 그렇게 막혀 있다. Teachable Machine 블록(`vision_*_tm`)은 261104 에 코드째 지웠다.
  `vision_load_cf`/`vision_predict_cf`(CustomClassifier)가 TM 의 대체다.
  확인 방법 — 주석을 걷어낸 뒤 세 집합을 비교한다. 툴박스 개수와 생성기 개수가 같아야 한다.

## 커밋 전 검증

```bash
python3 -m py_compile ide/run_ide.py system/booting.py system/wifi.py test/test.py \
        openpibo/speech.py openpibo/vision_detect.py openpibo/__init__.py
node --check ide/static/index.js ide/static/ko2en.js
node --check ide/static/v2/ide.js design/pibo-ui.js
bash design/sync.sh --check | grep -v ' ok'                                  # 키트 사본이 원본과 같은가
node --check ide/static/customblock.js ide/static/customblock_callback.js ide/static/customblock_toolbox.js
node --check tools/static/index.js tools/static/ko2en.js
node --check classifier/static/ko2en.js
node --check --input-type=module < classifier/static/app.js
python3 -m py_compile classifier/run_classify.py openpibo/vision_classify.py openpibo/modules/teachlab/*.py
bash -n system/*.sh
python3 -c "import json,glob; [json.load(open(f)) for f in glob.glob('examples/*.json')]"

git diff --cached --summary | grep mode                                    # 의도치 않은 mode change
grep -rn "circul.us" --include="*.py" --include="*.js" . | grep -v "docs/\|setup.py"   # 0
grep -n "[가-힣]" ide/run_ide.py | grep -E "emit|JSONResponse"            # 0 (주석·docstring 은 무관)
```

## openpibo 는 리포 소스로 임포트한다

**wheel 을 설치해서 쓰지 않는다.** `system/setup_openpibo_src.sh` 가
`pip` 설치본(`openpibo-python`)을 지우고 `site-packages` 에 `.pth` 로
`/home/pi/openpibo-os` 를 등록한다. 배포 태그 하나가 로봇 코드와 라이브러리를
함께 규정하게 하려는 것이다.

- **설치본을 먼저 지워야 한다.** `.pth` 로 추가된 경로는 `sys.path` 에서
  `site-packages` **뒤**에 붙으므로, 설치본이 남아 있으면 그쪽이 계속 이긴다.
  겉보기엔 정상이고 실제로는 옛 코드가 도는 상태가 된다.
- `.pth` 는 `site-packages` 에 있으므로 **리포가 아니라 이미지에 속한다.**
  pyenv 를 새로 만들면 다시 실행해야 한다.
- `system/openpibo_python-*.whl` 은 **새 pyenv 에서 의존성(`openpibo_models` 등)을
  한 번에 까는 용도로만** 남겨 둔다. 깔고 나면 반드시 `setup_openpibo_src.sh` 를
  돌려 본체를 지운다. 설치된 채로 두지 말 것.
- 확인: `python3 -c "import openpibo; print(openpibo.__file__)"` →
  `/home/pi/openpibo-os/openpibo/__init__.py`

## docs — 태그 전에 빌드 (260930)

`docs/build` 가 리포에 커밋돼 있고 기기의 `booting.py`(8080)가 IDE [도움말] 로 보여 준다.
**라이브러리·블록을 고치고 빌드하지 않으면 옛 문서가 배포된다**(260916v4 빌드가 260930 까지 그대로였다). **태그 찍기 전에 한 번 돌린다.**

- `bash docs/build.sh [http://<IDE 주소>/ide]` — clean 빌드 + 페이지마다 API 가 비지 않았는지 확인. IDE 주소를 주면 블록 가이드
  (`docs/source/blocks/guide.md`)를 툴박스에서 다시 뽑는다(`docs/tools/gen_block_guide.py`, playwright 필요, 제품 이름은 원격 주소로 가른다)
- **기기 밖(PC·컨테이너·웹 세션)에서 빌드한다.** `conf.py` 가 설치 안 된 하드웨어 패키지만 autodoc 용 가짜로 바꾼다. 파이썬은 `PY=`
- 테마 Furo(MIT), `conf.py`·`mycss.css`·`build.sh`·`gen_block_guide.py` 는 **Pibo 와 같은 파일**(conf.py 는 `html_title`·`html_baseurl` 만 다르다)
  글꼴은 IDE 와 같은 Pretendard 두 벌을 `source/_static/fonts/` 에 싣는다(8080 은 IDE 글꼴을 못 받는다 — 없으면 윈도에서 맑은 고딕으로 떨어져 촌스러웠다).
  첫 화면은 카드 4개(`index.rst` 의 raw html), API 페이지 제목은 `모듈 · 한국어 설명`
- 블록 가이드는 **블록 그림 + 그 아래 설명**이다(260930). `gen_block_guide.py` 가 IDE 와 같은 테마·렌더러·글꼴로 블록을 하나씩 그려
  `source/blocks/img/<블록 type>.png`(배경 투명, 2배, 256색)로 저장하고 옛 그림은 지운다. `conf.py` 의 `myst_enable_extensions = ['html_image']` 가
  `<img width=…>` 를 Sphinx 그림으로 바꿔 `_images` 로 복사한다. 표에 넣었더니 칸이 좁아 긴 블록 글자가 작아져서 표를 뺐다
- 손으로 쓰는 페이지: `notes/piboMaker.md`(PiBrain 메이커 사용법, 캡처 `notes/images/*`), `notes/software.md`, `notes/hardware.md`
- 확인은 autodoc 앵커로: `grep -c 'id="openpibo.speech.SpeechToText"' docs/build/html/libraries/speech.html`
- **영문 도움말(261001)** — 한 리포(main)에서 한/영 두 벌을 같이 빌드한다: `docs/build/html`(한국어) · `docs/build/en`(영문). `global` 에도 같은 `docs/build` 가 간다(델타 아님)
  - `docs/index.html` 이 `?lang=en` 이면 `build/en/`, 아니면 `build/html/` 로 보낸다. 대문 [도움말] 은 `:8080/?lang=<지금 언어>` 를 연다(`home.js` — 261123 전엔 IDE `guide_bt`) —
    영문판은 `blang='en'` 이라 처음부터 영문 도움말. 두 벌 모두 상단바의 언어 select(`_static/langswitch.js`, 주소의 `/html/`↔`/en/`)로 서로 오간다
  - 페이지(`index.rst`·`notes/*`·`libraries/*.rst` 제목)는 **`source_en/` 에 영문으로 따로** 있다. 한국어 페이지를 고치면 영문도 고칠 것.
    `source_en/conf.py` 는 `source/conf.py` 를 exec 해 물려받고 언어·제목·번역 위치만 바꾼다. 영문 캡처는 `source_en/notes/images/`(영문 UI 로 찍는다), 하드웨어 사진은 한국어 쪽 것을 같이 쓴다
  - 블록 가이드는 `gen_block_guide.py --lang=en` 이 영문 툴박스(`en.js`)로 그려 `source_en/blocks/` 에 쓴다(`build.sh` 가 주소를 받으면 한·영 둘 다). [수집] 분류에는 '국내판 전용' 안내가 붙는다
  - **파이썬 API 설명(docstring)은 코드를 두고 `.po` 로 번역한다** — `source_en/locale/en/LC_MESSAGES/libraries/<모듈>.po`. docstring 을 고치면
    `python3 docs/tools/update_po.py`(babel, Sphinx 와 같이 깔림)로 `.po` 를 맞추고 빈 `msgstr`·`#, fuzzy` 를 채울 것. 안 채우면 그 문단만 한국어로 나온다.
    `build.sh` 가 끝에 빈 개수를 알려 준다. collect 의 지역·뉴스 분류 이름과 예시 결과처럼 **함수에 넘기거나 돌려받는 값이 한국어인 곳은 번역에서도 한국어로 둔다**
  - `.po` 두 리포가 거의 같다(PiBrain 486 문장 중 파이보와 다른 건 제목 몇 줄). 한쪽을 고치면 다른 쪽도 같은 문장을 고칠 것

## Claude Code 웹 세션 제약

- `refs/tags/*` push 403. **태그는 사람이 찍는다.**
- 브랜치 삭제 push 403. 정리는 GitHub 에서 사람이 한다.
- 기기 SSH 불가. 기기에서만 되는 확인(`openpibo.__file__`, `iw reg get`, docs 빌드)은
  값을 받아서 반영한다. **추측해서 쓰지 말 것.**

### WiFi 저장(`booting.py` `POST /wifi`, 260929)

SSID·비밀번호·ID 는 `subprocess.run(['sudo', conwifi.sh, 종류, ssid, ...])` 인자 목록으로 넘긴다. 전엔
`os.system(f"... '{ssid}' '{psk}'")` 라 `'` 가 들어가면 따옴표가 닫히고 그 뒤가 **root 명령으로 실행**됐다
(8080 은 로그인 없이 받고 AP 모드에서도 열려 있다). `Kim's WiFi` 같은 이름은 연결도 안 됐다.
SSID 가 비면 실패 안내를 돌려준다(전엔 정의 안 된 `ex` 로 500). 비밀번호는 로그에 남기지 않는다.
**셸 문자열에 사용자 입력을 넣지 말 것** — `tools/lib.py` 의 espeak 도 같은 이유로 고쳤다
**AP 모드에서 [WiFi 설정]은 저장만 하고 재부팅한다(261207, 파이보 기기 — AP 에서 학교 WiFi 를 잡으면 안 붙고, 로봇 화면은 `pibo-<시리얼>` 그대로, 자동 재부팅도 안 됐다. 손으로 재부팅하면 붙었다).** `booting.py` `POST /wifi` 가 AP 모드면 `conwifi.sh --save …`(연결 정보만 저장, `connection up`·`device wifi connect` 안 함) → 재부팅. AP(ap0)와 학교 WiFi(wlan0)가 무선 칩 하나를 나눠 써서 그 자리에서 붙이면 오래 걸리거나 실패했고, 그동안 10초 점검이 끼어들어 실패 → `wifi_failed` → AP 다시 켬(hotspot.sh 가 `pibo-wifi` 를 내림)으로 끝났다. 연결을 바꾸는 동안은 `wifi_busy` 로 10초 점검(`nw.step`)을 건너뛴다. AP 가 아닐 때는 예전처럼 그 자리에서 붙여 보고 재부팅. 비밀번호가 틀리면 재부팅 뒤 못 붙어 AP 로 돌아간다(예전과 같음). 확인(컨테이너, 가짜 sudo·nmcli·가짜 booting): `--save` 세 종류 모두 붙이기 0번·끝 코드 0, `/wifi` 6경우(AP·아님 × 성공·저장됨·실패), 바꾸는 동안 점검 건너뜀 — 두 제품 같음. `conwifi.sh` 는 두 리포 같은 파일. **실기기 확인 필요**

## 고친 것 (261027)

- **IDE 실행은 프로세스 묶음으로 띄우고 [정지]·다시 실행 때 묶음 전체를 끈다**(Pibo 와 같은 `run_ide.py` 변경). 배경 소리 등 하위 프로세스가 남아도 '실행 중' 에서 안 멈춘다. 자세한 건 Pibo CLAUDE.md '실행 로그 프로토콜'
- **대화 웹 잠금**: 보내자마자 끊겨도 잠금이 풀린다(`chat/run_chat.py` 의 `TurnStream`, Pibo 와 같은 파일)
- netwatch(학교 WiFi ↔ AP 판단)는 261102 에 파이보와 같은 `system/netwatch.py`(글자 그대로, 고치면 두 리포 같이)로 옮겼다. 저장된 SSID 가 안 보이면 바로 AP, 보이면 90초 기다린 뒤 AP, AP 는 스스로 안 끔. **실기기 확인 필요**

### 디자인 시스템 · 문구 규칙 (261028)

파이보와 같은 규칙이다 — Pibo CLAUDE.md '디자인 시스템 · 문구 규칙 (261028)' (구형 브라우저 기준, 키트 한 곳의 색, A안 강조색, 크기 기준, 상단바·제목 형식, 꽉 찬 버튼 하나, 해요체·용어 표).

- **아이콘(261102) — 파이보와 같다**(Pibo CLAUDE.md '아이콘 (261102)'): 제품 마크는 PiBrain 보드 그림(`design/marks/pibrain.svg`, 키트 CSS 가 `fa-brain` 글리프를 바꿈), 탭 아이콘 `icon.png` 도 같은 그림, 앱 아이콘 도구 `fa-screwdriver-wrench`·대화 `fa-comments`·분류기 `fa-graduation-cap`. 도구 [음성]의 espeak 버튼 `fa-robot` 은 제품 마크가 아니라 그대로 둔다
- **앱을 나가거나 다른 앱으로 옮기면 로봇 화면은 무조건 IP 화면(261116, 사용자).** IDE `run_ide.py` 의 `show_ip(keep)` — `/tools` `/classifier` `/llm` `/kids` `/hwtest` 의 켜기·끄기와 코드 [정지] 때, 끄이는 앱(유닛·대화 웹·체험 앱·검수)이 다 내려간 뒤(최대 20초 기다림) `network_disp.py` 를 띄운다. 코드 실행을 시작할 때는 하지 않는다(학생 프로그램이 그린 것을 덮지 않게). 체험 앱 안에서도 처음 화면으로 돌아오면 IP 화면
- **로봇 화면은 한 번에 한 프로세스만 쓴다(261120, PiBrain 실기기에서 LCD 반전).** `openpibo/oled.py` 의 모든 화면 클래스가 초기화·`show`·`clear` 를 파일 잠금 `/tmp/openpibo_screen.lock`(flock — 프로세스·스레드 모두)으로 감싼다.
  도구를 열면 IDE 의 `show_ip` 와 도구 시작의 `start_network_disp`(PiBrain 도구)가 거의 같이 `network_disp.py` 를 띄워, 두 프로세스가 같은 SPI 에 쓰면서 D/C 핀이 섞여 그림 바이트가 명령으로 들어갔다(흰 바탕 반전·카메라 그림 이상 — 웹 화면은 정상).
  PiBrain LCD(ILI9341)는 리셋 핀이 없어(`rst=None`) **재부팅해도 LCD 상태가 남는다** — 라이브러리 초기화 순서에 반전 끄기가 없어서 `OledByPiBrain()` 이 반전 끔(0x20)·보통 표시(0x13)·8색 모드 끔(0x38)을 보낸다. 소프트 리셋(0x01)은 열 때마다 화면이 하얗게 깜빡여서 뺐다(261120 실기기). 도구는 켜질 때 스스로 IP 화면을 그리므로 IDE `/tools` 는 켤 때 `show_ip` 를 부르지 않는다(같이 그리면 두 번 깜빡였다 — 반전이 261116 의 `show_ip` 부터 생긴 이유). 파이보 OLED(SSD1306)는 초기화 순서에 '반전 아님'이 있어 다시 열면 풀린다.
  화면에 쓰는 코드를 새로 만들면 이 클래스를 거칠 것(`self.oled` 를 밖에서 직접 쓰지 말 것). 확인(컨테이너, 가짜 장치 4프로세스 동시): 예전 코드는 동작 15번 겹침 → 0번. **실기기 확인 필요**
- **상단바 왼쪽 로고를 누르면 LCD 가 IP 화면으로 돌아간다(261030, 사용자).** 키트 `pibo-ui.js` 의 `screenReset` → IDE(80) `POST /screen_reset` → `system/network_disp.py`([출력 지우기] 의 화면 초기화와 같음). 로봇 놀이 키우기 얼굴도 IP 로 덮는다
PiBrain 에서 바뀐 것: 도구 상단바를 키트 모양으로(`PiBrain · 도구`, 'EN' 단추 → 지금 언어 select `#lang_sel`), 선택 표시 노랑(#fff1c2) → 옅은 파랑, 버튼·슬라이더를 키트 모양으로,
`:where()`·`color-mix()`·`aspect-ratio` 제거, 버튼 상태 ON/OFF → 눌림/안 눌림, 음성 [말하기]·'다 말했어요'·'멈췄어요'. `design/` 의 키트 두 파일은 파이보와 바이트까지 같게 둔다(원본은 파이보).

### 전체 검토 수정 (261027v3)

컨테이너 가짜 장치로만 시험했다 — **실기기 확인 필요**. Pibo 와 같은 변경은 Pibo CLAUDE.md '전체 검토 수정 (261027v3)'.

- **WiFi 저장(`booting.py` `POST /wifi`)**: SSID 1~32바이트, WPA-PSK 비밀번호 8~63바이트(16진수 64자)를 conwifi.sh 전에 검사한다(conwifi.sh 가 쓰던 연결을 먼저 지우므로).
  실패는 `{'result':'fail','reason':wifi_err_ssid|wifi_err_psk|wifi_err_connect}` — IDE 가 `reason` 으로 안내하고 창을 닫지 않는다.
  conwifi.sh 가 실패로 끝나도 **연결 정보가 저장됐으면 예전처럼 재부팅**한다(`wifi_saved` — 지금 없는 공유기를 미리 넣을 때는 `connection up` 만 실패한다). 저장도 안 됐을 때만 재부팅하지 않는다
- **말하기 블록(지금 `speech_tts_play`)은 말을 다 하고 다음 블록으로 간다**(`background=False`). 전엔 둘을 이어 쓰면 같은 `/home/pi/tmp.mp3` 를 덮어써 겹치거나 잘렸다
- **`Audio.play(background=True)` 는 `play` 를 따로 띄운다**(`Popen`, 셸 안 씀). 스레드 안에서 부르면 바로 끝나는 프로그램은 `play` 가 시작되기 전에 파이썬이 끝나 소리가 안 났다. 소리는 프로그램이 끝나도 계속 나고 [정지] 때 꺼진다
- **파이썬 변수 이름**: `Blockly.Python.nameDB_.safeName` 을 바꿔 끼운다(`index.js`) — 영문·숫자·`_`·한글 음절(가-힣)은 그대로, 나머지는 `_`. 전엔 `_XX` 를 모두 되살려서 `pos_10`·`pos_11` 이 둘 다 `pos_` 가 됐다. 겹치는 이름은 Blockly 가 숫자를 붙인다
- 실행 출력은 서버·화면 모두 마지막 약 200KB 만 둔다(`record_*`, 400KB 넘으면 자름). 폴더 내려받기는 요청마다 따로 압축(스레드)
- 라이브러리: 셸 문자열 대신 인자 목록(`Audio.play`·`record`, `Motion` 의 servo, espeak `--`), `Speech.start_llm` 은 `/health` 가 200 일 때까지 최대 120초 기다리고 `call_llm(timeout=120)`,
  `SpeechOnDevice.tts('')` 는 0.1초 무음 파일, MCU 응답이 비면 센서 함수가 `''`, `config.json` 은 바뀔 때만 원자적으로 쓴다(`exec` 안 씀), `Camera(width, height)` 가 실제로 크기를 바꾼다
- 분류기: 카메라를 못 켜면 상태를 켜짐으로 남기지 않고 `camera_error` → 안내(`cam_fail`), 끌 때 읽던 프레임이 끝난 뒤 놓는다, [꾹 눌러 모으기] 중 끊기면 빠른 전송을 푼다
- **USB 시리얼 실행(`uart_ctrl.py`)**: 프로그램을 프로세스 묶음으로 띄우고 새로 받거나 `###END###` 면 묶음째 끈다(전엔 앞 프로그램이 고아로 남아 둘이 같이 돌았다).
  실행 전에 도구·분류기·LLM 서비스와 대화 웹·H/W 검수를 끄고, IDE 에서 돌던 프로그램은 IDE 에 socket.io `stop` 을 보내 끈다. IDE 쪽에서 USB 프로그램을 끄는 건 아직 없다
- **`/dev/ttyGS0` 는 시작할 때 열지 않는다** — 작업 스레드가 10초마다 다시 연다. 전엔 포트가 없으면 `booting.py` import 가 실패해 `booting.service` 가 아예 안 떴다
- `wifi_update` 는 예외가 나도 다음 점검을 이어간다(Pibo 와 같음). 도구의 모델 미리 올리기(`ensure_*`)에 잠금, LCD 쓰기에 `oled_lock`(다른 프로세스 — `booting.py` 의 쓰기는 안 막는다)
- H/W 검수: 장치를 하나씩 따로 열고 카메라는 5초까지 다시 시도한다(도구가 카메라를 아직 놓지 않아 전부 '불량' 이 뜨던 것)
- `vision_detect` 의 mediapipe 는 손 제스처를 쓸 때만 불러온다(Pibo 와 같음)
