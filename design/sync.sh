#!/bin/bash
# design/pibo-ui.css, pibo-ui.js 를 각 앱의 static/ 으로, fonts/ 는 IDE 의 static/fonts/ 로만 복사한다.
#
#   ./design/sync.sh                      # 이 리포 (ide, tools, classifier, chat, cards, play)
#   ./design/sync.sh ~/openpibo-os.pibrain    # 다른 체크아웃에도
#   ./design/sync.sh --check              # 복사만 확인. 어긋나면 종료코드 1
#
# 원본은 design/ 쪽 하나뿐이다. static/ 쪽 사본은 고치지 말 것.
# fonts/ 는 ide/static/fonts/ 로만 간다(pibo-ui.css 의 @font-face 가 그 상대 경로를 본다). 도구·분류기 서버는
# 글꼴 주소를 IDE 로 넘겨서(SharedFonts) 세 앱이 한 벌을 같이 캐시한다(260929). 전엔 앱마다 사본이었다
set -e
cd "$(dirname "$0")/.."
SRCS=(design/pibo-ui.css design/pibo-ui.js)
FONTS=(design/fonts/*)
for f in "${SRCS[@]}" "${FONTS[@]}"; do [ -f "$f" ] || { echo "!! $f 가 없다"; exit 1; }; done

CHECK=0
ROOTS=()
for a in "$@"; do
  case "$a" in
    --check) CHECK=1 ;;
    -*) echo "모르는 옵션: $a"; exit 1 ;;
    *)  ROOTS+=("$a") ;;
  esac
done
[ ${#ROOTS[@]} -eq 0 ] && ROOTS=(".")

bad=0
one() {   # one <원본> <사본>
  local src="$1" dst="$2"
  if [ "$CHECK" = 1 ]; then
    if [ ! -f "$dst" ]; then
      echo "  없음   $dst"; bad=1
    elif [ "$(md5sum "$dst" | cut -d' ' -f1)" != "$(md5sum "$src" | cut -d' ' -f1)" ]; then
      echo "  어긋남 $dst"; bad=1
    else
      echo "  ok     $dst"
    fi
  else
    mkdir -p "$(dirname "$dst")"
    cp "$src" "$dst"
    echo "  ->     $dst"
  fi
}

for root in "${ROOTS[@]}"; do
  for app in ide tools classifier chat cards play; do
    d="$root/$app/static"
    [ -d "$d" ] || continue
    for SRC in "${SRCS[@]}"; do one "$SRC" "$d/$(basename "$SRC")"; done
    # 캐릭터 그림(원본 ide/static/v2/pibo-art.js, 261222) — 로봇이 나오는 앱만(템플릿이 싣는 곳)
    [ "$app" != ide ] && grep -q "static/pibo-art.js" "$root/$app/templates/index.html" 2>/dev/null && one ide/static/v2/pibo-art.js "$d/pibo-art.js"
    [ "$app" = ide ] && for SRC in "${FONTS[@]}"; do one "$SRC" "$d/fonts/$(basename "$SRC")"; done
  done
done

if [ "$CHECK" = 1 ] && [ "$bad" = 1 ]; then
  echo; echo "sync 가 필요하다:  ./design/sync.sh"; exit 1
fi
