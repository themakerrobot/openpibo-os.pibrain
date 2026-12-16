// [파이보] themakerrobot/teach-lab 74f421a lib/landmarker.js 에서 가져옴 (MIT). 바꾼 곳: 경로(/static/…), loadLandmarker(source, {image:true}) — 사진 한 장씩(check.html · app.js, 261216 — 로봇과 같은 IMAGE 모드), CPU 로만(로봇과 같은 점, 261216)
// ═══════════════════════════════════════════════════════════
// 랜드마커 — MediaPipe Tasks Vision 로드 / 전환 / 추론
// ═══════════════════════════════════════════════════════════
// sense-lab 의 lib/landmarker.js 와 같다 (배경 놀이용 세그멘터만 뺐다).
// 전부 셀프호스팅이다: wasm 은 vendor/tasks-vision/, 모델은 models/.
// 경로는 페이지 기준 상대경로만 쓴다 (하위 경로 배포 대비).
//
//  · loadLandmarker('hand'|'face'|'pose') → { source, detect, close }
//  · delegate GPU 실패 시 CPU 로 자동 폴백한다
//  · 소스 전환 시 이전 인스턴스의 close() 를 반드시 부른다 (메모리 정리)

import {
  FilesetResolver, HandLandmarker, FaceLandmarker, PoseLandmarker, DrawingUtils,
} from '../vendor/tasks-vision/vision_bundle.mjs';
import { accentColor, accentRgba } from './theme.js';

const WASM_DIR = '/static/vendor/tasks-vision';

const SOURCES = {
  hand: {
    model: '/static/models/hand_landmarker.task',
    make: (vision, base, mode) => HandLandmarker.createFromOptions(vision, {
      baseOptions: base, runningMode: mode, numHands: 2,
    }),
  },
  face: {
    model: '/static/models/face_landmarker.task',
    make: (vision, base, mode) => FaceLandmarker.createFromOptions(vision, {
      baseOptions: base, runningMode: mode, numFaces: 1,
      outputFaceBlendshapes: true,
    }),
  },
  pose: {
    // lite 고정 — full/heavy 는 쓰지 않는다 (저사양 노트북 기준)
    model: '/static/models/pose_landmarker_lite.task',
    make: (vision, base, mode) => PoseLandmarker.createFromOptions(vision, {
      baseOptions: base, runningMode: mode, numPoses: 1,
    }),
  },
};

let visionPromise = null;
export function visionFileset() {
  if (!visionPromise) visionPromise = FilesetResolver.forVisionTasks(WASM_DIR);
  return visionPromise;
}

export async function loadLandmarker(source, opts) {
  // opts.image — 서로 상관없는 사진을 한 장씩 볼 때(IMAGE 모드). VIDEO 모드는 앞 사진의 점을 이어 추적해 사진 순서에 따라 답이 달라진다(261216)
  const image = !!(opts && opts.image), mode = image ? 'IMAGE' : 'VIDEO';
  const cfg = SOURCES[source];
  if (!cfg) throw new Error('unknown source: ' + source);
  const vision = await visionFileset();

  // CPU 로만 돈다(261216) — 로봇(파이썬 MediaPipe, CPU)과 같은 점을 내려고. GPU 로 돌리면 점 위치가 최대 0.7% 달라
  // 확률 0.5 근처 그림의 답이 로봇과 갈렸다(기능 전수 조사). CPU 는 1e-5 안으로 같다. 카메라 그림이 초당 2~7장이라 CPU 로도 넉넉하다
  const inst = await cfg.make(vision, { modelAssetPath: cfg.model, delegate: 'CPU' }, mode);

  // runningMode VIDEO 는 타임스탬프가 단조 증가해야 한다.
  let lastTs = -1;
  function detect(video, ts) {
    if (image) return inst.detect(video);
    if (ts <= lastTs) ts = lastTs + 1;   // 같은 프레임 재호출 보호
    lastTs = ts;
    return inst.detectForVideo(video, ts);
  }

  return {
    source,
    detect,
    close() { try { inst.close(); } catch (e) { /* 무시 */ } },
  };
}

// ── 오버레이 그리기 ──
// 캔버스는 비디오와 같은 크기로 두고, 좌우 반전은 CSS(scaleX(-1))가 담당한다.
// 선 색은 테마 토큰(--acc)을 따른다.
export function drawResult(ctx, source, result, variant) {
  const du = new DrawingUtils(ctx);
  const ACC = accentColor(), DOT = '#FFFFFF';

  if (source === 'hand') {
    // 한 손 갈래면 첫 손만 그린다 — 안 배우는 손까지 그리면 헷갈린다
    let hands = result.landmarks || [];
    if (variant === 'one') hands = hands.slice(0, 1);
    hands.forEach(lm => {
      du.drawConnectors(lm, HandLandmarker.HAND_CONNECTIONS, { color: ACC, lineWidth: 3 });
      du.drawLandmarks(lm, { color: DOT, fillColor: DOT, lineWidth: 1, radius: 3 });
    });
  } else if (source === 'face') {
    (result.faceLandmarks || []).forEach(lm => {
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_TESSELATION, { color: accentRgba(0.25), lineWidth: 1 });
      du.drawConnectors(lm, FaceLandmarker.FACE_LANDMARKS_CONTOURS, { color: ACC, lineWidth: 2 });
    });
  } else if (source === 'pose') {
    // 상반신 갈래면 0~24번만 그린다 — 배우는 범위와 화면 표시를 일치시킨다
    const upper = variant !== 'full';
    const conns = upper
      ? PoseLandmarker.POSE_CONNECTIONS.filter(c => c.start < 25 && c.end < 25)
      : PoseLandmarker.POSE_CONNECTIONS;
    (result.landmarks || []).forEach(lm => {
      const pts = upper ? lm.slice(0, 25) : lm;
      du.drawConnectors(lm, conns, { color: ACC, lineWidth: 3 });
      du.drawLandmarks(pts, { color: DOT, fillColor: DOT, lineWidth: 1, radius: 3 });
    });
  }
}
