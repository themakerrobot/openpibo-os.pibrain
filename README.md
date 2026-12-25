# openpibo-os — PiBrain

교육용 AI 키트 **PiBrain**(Raspberry Pi 4)의 OS 소프트웨어입니다. 블록·파이썬 코딩 IDE, 도구, AI 분류기와
`openpibo` 파이썬 라이브러리가 들어 있습니다. 음성 합성, 사물·얼굴·손 인식, 대화(LLM)는 모두 **기기 안에서** 돕니다.
piBo 와 화면·분류기·라이브러리를 같이 씁니다([openpibo-os.pibo](https://github.com/themakerrobot/openpibo-os.pibo)).

| 폴더 | 내용 | 포트 |
|---|---|---|
| `ide/` | 대문(`/`, 앱 고르기·설정·로봇 상태) + 블록·파이썬 코딩(`/ide`) (FastAPI + socket.io) | 80 |
| `tools/` | 버튼·LED·카메라·음성·LCD 도구 | 50000 |
| `classifier/` | AI 분류기 — 이미지·손·얼굴·포즈 가르치기 | 50010 |
| `openpibo/` | 파이썬 라이브러리 | — |
| `system/` | 부팅·WiFi·핫스팟·UART 스크립트 | 8080 |
| `chat/` | 대화 웹 — 대화 모델(llama-server, 50020)과 글자로 대화 | 50030 |
| `cards/` | 체험 앱 카드 코딩 — 도전 · 만들기 · 내 재주 | 50060 |
| `play/` | 체험 앱 로봇 놀이 — 키우기 · 픽셀 그림 | 50070 |
| `kids/` | 두 체험 앱이 같이 쓰는 로봇·화면 그림·효과음 | — |
| `test/` | H/W 검수 페이지 | 50050 |
| `docs/` | 도움말(빌드 결과 `docs/build` 를 8080 이 보여 줌) | 8080 |
| `examples/` | 예제 프로그램 | — |

- 문서: [openpibo 가이드](https://themakerrobot.github.io/openpibo-os.pibrain/build/html/index.html)
- 배포: 기기가 태그(`YYMMDDvN`, 영문판 `YYMMDDvN-gl`)를 받아 `/home/pi/openpibo-os` 에서 그대로 실행합니다
- 모델 파일(`/home/pi/.model`)은 piBo 이미지와 같습니다. 이미지 만들기: `IMAGE.md`
- 음성 인식(STT)·녹음은 마이크가 있는 신버전 보드에서 쓸 수 있습니다. 구버전 보드에는 마이크가 없습니다

## 라이선스

[Apache-2.0](LICENSE). 포함된 다른 소프트웨어·모델의 라이선스는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 있습니다.

캐릭터, 로고, 제품명은 Apache-2.0에서 제외되며 쓰려면 서큘러스의 허락이 필요합니다. 자세한 내용은 [TRADEMARKS.md](TRADEMARKS.md)에 있습니다.
