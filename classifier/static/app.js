// ═══════════════════════════════════════════════════════════
// 분류기 — PiBrain 카메라로 이미지 · 손 · 얼굴 · 포즈를 가르친다
// ═══════════════════════════════════════════════════════════
// 흐름은 Teach Lab 과 같다: 종류 만들기 → 예시 모으기 → 배우기 → 시험 → 저장.
// 다른 점은 카메라가 태블릿이 아니라 **PiBrain** 이라는 것 하나다.
//
//   PiBrain 카메라 ─(socket.io, 320x240 JPEG)→ 이 페이지 <img>
//   <img> → MediaPipe(wasm) 로 특징 뽑기 → TF.js 로 작은 분류기 학습
//   저장 → POST /api/models → /home/pi/mymodel/<이름>/
//   PiBrain 블록 → openpibo.vision_classify.CustomClassifier 가 같은 계산으로 추론
//
// 특징 계산(./tl/)은 teach-lab 에서 그대로 가져왔다. 파이썬 쪽
// (openpibo/modules/teachlab/) 과 숫자가 같아야 하므로 두 곳을 함께 고친다.
// 로봇 카메라는 거울이 아니므로 어느 소스도 좌우를 뒤집지 않는다.

import { EMBEDDER, loadEmbedder, cropTo, thumbFrom } from './tl/embedder.js?v=260924v1';
import { loadLandmarker, drawResult } from './tl/landmarker.js?v=261216v2';
import { extract, dimOf, VARIANTS } from './tl/features.js?v=260924v1';
import { trainModel, EPOCHS } from './tl/trainer.js?v=260924v1';
import { serialize, deserialize, predict, bytesToB64, b64ToBytes } from './tl/classifier.js?v=260924v1';

// MediaPipe(tasks-vision) 는 1분마다 사용 기록을 Google 로 보낸다(odml.pa.googleapis.com).
// 끄는 옵션이 없어서 여기서 막는다. 200 이 아닌 답을 받으면 MediaPipe 가 스스로 전송을 멈춘다.
// 교실 태블릿에서 학생 기기가 외부로 무엇을 보내지 않게 하려는 것이다.
const netFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = typeof input === 'string' ? input : (input && input.url) || String(input || '');
  if (/^https?:\/\/odml\.pa\.googleapis\.com\//.test(url)) return Promise.resolve(new Response(null, { status: 204 }));
  return netFetch(input, init);
};

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MAX_CLASSES = 10;
const MAX_SAMPLES = 200;          // 종류 하나에 모을 수 있는 예시 수
const THUMBS_SHOWN = 12;          // 카드에 보여 줄 최근 예시 수
const THR_KEY = 'pibo_cls_threshold';
const MODEL_DIR = '/home/pi/mymodel';

const SOURCES = [
  { id: 'image', icon: 'fa-image' },
  { id: 'hand', icon: 'fa-hand' },
  { id: 'face', icon: 'fa-face-smile' },
  { id: 'pose', icon: 'fa-person' },
];
const VARIANT_ICON = { one: 'fa-hand', two: 'fa-hands', upper: 'fa-user', full: 'fa-person' };
const LANDMARK_FILE = { hand: 'hand_landmarker.task', face: 'face_landmarker.task', pose: 'pose_landmarker_lite.task' };
const LANDMARK_NORM = {
  hand: 'wrist-origin/middle-mcp-scale',
  face: 'blendshapes',
  pose: 'shoulder-origin/shoulder-width-scale',
};
const LANDMARK_NORM_FULL = 'hip-origin/torso-length-scale';

const defaultVariant = src => (VARIANTS[src] ? VARIANTS[src][0][0] : null);
const dimOfSource = (src, v) => (src === 'image' ? EMBEDDER.dim : dimOf(src, v));

// 모델 폴더의 project.json 에 들어가는 "특징 뽑는 법". 파이썬이 이것만 보고 같은 숫자를 만든다
function extractorSpec(src, v) {
  if (src === 'image') return Object.assign({ type: 'image-embedding', source: 'image', variant: null }, EMBEDDER);
  return {
    type: 'landmark', source: src, variant: v,
    name: 'mediapipe/' + src + '_landmarker',
    file: LANDMARK_FILE[src], path: '/static/models/' + LANDMARK_FILE[src],
    dim: dimOf(src, v),
    normalize: (src === 'pose' && v === 'full') ? LANDMARK_NORM_FULL : LANDMARK_NORM[src],
    mirror: false,
  };
}

// ── 상태 ──
const S = {
  tab: 'learn',
  source: 'image',
  variant: null,
  classes: [],            // { name, vecs: Float32Array[], thumbs: dataURL[] }
  collecting: -1,         // 지금 모으는 종류 번호
  training: false,
  trained: null,          // { json, bin, clf, accuracy, confusion, classes, source, variant, counts, saved }
  saveName: '',
  models: [],             // 보관함 목록 (/api/models)
  modelsLoaded: false,    // 첫 목록이 오기 전에는 보관함에 반짝이는 빈 카드
  test: null,             // { name, clf, source, variant, classes }
  threshold: 0.6,
  camWanted: true,
  lastFrameAt: 0,
};

// 특징 추출기 — 소스마다 하나씩 만들어 두고 계속 쓴다 (탭을 오갈 때 다시 안 만들게)
const EXT = { image: null, hand: null, face: null, pose: null };
const EXT_LOADING = {};

function readThreshold() {
  try { const v = parseFloat(localStorage.getItem(THR_KEY)); if (v >= 0.3 && v <= 0.95) return v; } catch (e) { /* 없음 */ }
  return 0.6;
}
S.threshold = readThreshold();

// ═══════════════════════════════════════════════════════════
// 공통 UI
// ═══════════════════════════════════════════════════════════
function toast(text, kind) { if (window.PiboUI) PiboUI.toast(text, kind || 'info'); }

function modal({ title, text, input, okLabel, danger }) {
  return new Promise(resolve => {
    const box = $('dlg');
    $('dlg_title').textContent = title || '';
    $('dlg_text').textContent = text || '';
    const inp = $('dlg_input');
    inp.hidden = input === undefined;
    inp.value = input || '';
    const ok = $('dlg_ok'), cancel = $('dlg_cancel');
    ok.textContent = okLabel || t('ok');
    cancel.textContent = t('cancel');
    ok.className = 'pb-btn ' + (danger ? 'pb-btn--danger' : 'pb-btn--accent');
    box.hidden = false;
    (input !== undefined ? inp : ok).focus();
    if (input !== undefined) inp.select();
    const done = v => {
      box.hidden = true;
      ok.onclick = cancel.onclick = inp.onkeydown = box.onkeydown = null;
      resolve(v);
    };
    ok.onclick = () => done(input !== undefined ? inp.value : true);
    cancel.onclick = () => done(input !== undefined ? null : false);
    inp.onkeydown = e => { if (e.key === 'Enter') ok.onclick(); };
    box.onkeydown = e => { if (e.key === 'Escape') cancel.onclick(); };
  });
}
// 확인창은 키트 한 벌(261215) — 지우기는 빨간 [지우기]·처음 포커스 [취소]. 키트가 없으면 아래 modal
const confirmDlg = (text, danger) => (window.PiboUI && PiboUI.confirm) ? PiboUI.confirm(text, { danger }) : modal({ title: t('title'), text, danger });
const promptDlg = (text, value) => modal({ title: t('title'), text, input: value || '' });

function setBusy(el, on) { if (window.PiboUI) PiboUI.busy(el, on); el.disabled = !!on; }

// ═══════════════════════════════════════════════════════════
// 탭
// ═══════════════════════════════════════════════════════════
function setTab(tab) {
  S.tab = tab;
  document.body.dataset.tab = tab;
  document.querySelectorAll('#tabs > button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  if (tab === 'store' || tab === 'test') refreshModels();
  if (tab === 'learn') ensureExtractor(S.source);
  if (tab === 'test' && S.test) ensureExtractor(S.test.source);
  renderAll();
}

function activeSource() {
  if (S.tab === 'learn') return { src: S.source, variant: S.variant };
  if (S.tab === 'test' && S.test) return { src: S.test.source, variant: S.test.variant };
  return null;
}

// ═══════════════════════════════════════════════════════════
// 특징 추출기
// ═══════════════════════════════════════════════════════════
async function ensureExtractor(src) {
  if (EXT[src]) return EXT[src];
  if (EXT_LOADING[src]) return EXT_LOADING[src];
  renderStage();
  EXT_LOADING[src] = (async () => {
    try {
      // 손·얼굴·포즈는 한 장씩 보는 IMAGE 모드(261216) — 로봇(teachlab landmarks.py)이 IMAGE 모드라 같은 그림이면 같은 점·같은 답이 나오게.
      // VIDEO 모드는 앞 장면의 점을 이어 추적해 로봇과 답이 갈렸다(기능 전수 조사). 카메라 그림이 초당 2~7장이라 추적의 이득도 거의 없다
      const ext = src === 'image' ? await loadEmbedder() : await loadLandmarker(src, { image: true });
      // 첫 추론은 준비 때문에 몇 초씩 걸린다. 빈 그림으로 한 번 미리 돌려 두지 않으면
      // 학생이 처음 [꾹 눌러 모으기] 를 누른 몇 초 동안 예시가 한 장도 안 모인다
      try {
        const blank = document.createElement('canvas');
        blank.width = 320; blank.height = 240;
        blank.getContext('2d').fillRect(0, 0, 320, 240);
        if (src === 'image') ext.embed(blank); else ext.detect(blank, performance.now());
      } catch (e) { /* 미리 돌리기는 실패해도 된다 */ }
      EXT[src] = ext;
      return ext;
    } catch (e) {
      console.error('[extractor]', src, e);
      toast(t('load_fail'), 'error');
      return null;
    } finally {
      delete EXT_LOADING[src];
      renderStage();
    }
  })();
  return EXT_LOADING[src];
}

// ═══════════════════════════════════════════════════════════
// 카메라 → 한 프레임 처리
// ═══════════════════════════════════════════════════════════
const cam = $('cam');
const overlay = $('overlay');
const cropCv = $('crop');
let lastVec = null;

// 손·얼굴·포즈 점 표시 켜기/끄기(261130 — 처음엔 켬, 브라우저에 기억). 학습·추론과는 상관없이 그림만
let showMarks = true;
try { showMarks = localStorage.getItem('pibo_cls_marks') !== 'off'; } catch (e) {}
const marksBtn = $('marks_toggle');
function syncMarks() { marksBtn.setAttribute('aria-pressed', showMarks ? 'true' : 'false'); marksBtn.classList.toggle('is-off', !showMarks); }
marksBtn.addEventListener('click', () => {
  showMarks = !showMarks; syncMarks();
  try { localStorage.setItem('pibo_cls_marks', showMarks ? 'on' : 'off'); } catch (e) {}
});
syncMarks();

function onFrame() {
  S.lastFrameAt = performance.now();
  const a = activeSource();
  const ctx = overlay.getContext('2d');
  if (overlay.width !== cam.naturalWidth || overlay.height !== cam.naturalHeight) {
    overlay.width = cam.naturalWidth; overlay.height = cam.naturalHeight;
  }
  ctx.clearRect(0, 0, overlay.width, overlay.height);
  marksBtn.hidden = !a || a.src === 'image';
  if (!a || !EXT[a.src]) { lastVec = null; renderSeeHint(); return; }

  let vec = null;
  try {
    if (a.src === 'image') {
      cropTo(cam, cropCv, EMBEDDER.inputSize, false);
      vec = EXT.image.embed(cropCv);
    } else {
      const r = EXT[a.src].detect(cam, performance.now());
      vec = extract(a.src, r, a.variant);
      if (showMarks) drawResult(ctx, a.src, r, a.variant);
    }
  } catch (e) {
    console.warn('[frame]', e);
  }
  lastVec = vec;
  renderSeeHint();

  if (S.tab === 'learn') {
    if (S.collecting >= 0 && vec) addSample(S.collecting, vec, frameThumb(a.src));
    if (S.trained && S.trained.source === S.source && S.trained.variant === S.variant) {
      renderBars($('learn_bars'), S.trained.clf, vec, 0);
    }
  } else if (S.tab === 'test' && S.test) {
    renderBars($('test_bars'), S.test.clf, vec, S.threshold, $('test_answer'));
  }
}

function frameThumb(src) {
  if (src === 'image') return thumbFrom(cropCv, 96);
  // 긴 변 96, 비율은 그림 그대로(세로 카메라면 72x96)
  const cw = cam.naturalWidth || 4, chh = cam.naturalHeight || 3, k = 96 / Math.max(cw, chh);
  const tw = Math.round(cw * k), th = Math.round(chh * k);
  const cv = document.createElement('canvas');
  cv.width = tw; cv.height = th;
  const c = cv.getContext('2d');
  c.drawImage(cam, 0, 0, tw, th);
  c.drawImage(overlay, 0, 0, tw, th);
  return cv.toDataURL('image/jpeg', 0.7);
}

// PiBrain 이 보낸 그림(JPEG 바이트, 예전 서버는 base64 문자열). 처리 중이면 가장 최근 것 하나만 기다리게 한다
let pendingFrame = null;
let frameBusy = false;
let frameUrl = '';
function showFrame(data) {
  if (frameBusy) { pendingFrame = data; return; }
  frameBusy = true;
  if (typeof data === 'string') { cam.src = 'data:image/jpeg;base64,' + data; return; }
  const url = URL.createObjectURL(new Blob([data], { type: 'image/jpeg' }));
  if (frameUrl) URL.revokeObjectURL(frameUrl);   // 앞 그림은 이미 그려 뒀다
  frameUrl = url;
  cam.src = url;
}
cam.addEventListener('load', () => {
  const st = $('stage');
  st.classList.add('has-frame');
  // 칸 비율을 그림에 맞춘다(세로 카메라면 세로 칸)
  if (cam.naturalWidth && st.style.getPropertyValue('--ar-w') !== String(cam.naturalWidth)) {
    st.style.setProperty('--ar-w', cam.naturalWidth); st.style.setProperty('--ar-h', cam.naturalHeight);
  }
  onFrame();
  frameBusy = false;
  if (pendingFrame) { const b = pendingFrame; pendingFrame = null; showFrame(b); }
});
cam.addEventListener('error', () => { frameBusy = false; });

// ═══════════════════════════════════════════════════════════
// 학습 — 소스 · 종류 · 예시
// ═══════════════════════════════════════════════════════════
function hasSamples() { return S.classes.some(c => c.vecs.length); }

async function setSource(src, variant) {
  variant = variant || defaultVariant(src);
  if (src === S.source && variant === S.variant) return;
  if (hasSamples() && !(await confirmDlg(t('confirm_source_change')))) { renderLearnLeft(); return; }
  S.source = src;
  S.variant = variant;
  S.classes.forEach(c => { c.vecs = []; c.thumbs = []; });
  S.trained = null;
  ensureExtractor(src);
  renderAll();
}

function addClass(name) {
  if (S.classes.length >= MAX_CLASSES) { toast(t('max_classes'), 'warn'); return; }
  S.classes.push({ name: name || nextClassName(), vecs: [], thumbs: [] });
  renderLearnLeft();
}

function nextClassName() {
  for (let i = S.classes.length + 1; ; i++) {
    const n = t('class_default') + ' ' + i;
    if (!S.classes.some(c => c.name === n)) return n;
  }
}

function addSample(i, vec, thumb) {
  const c = S.classes[i];
  if (!c) return;
  if (c.vecs.length >= MAX_SAMPLES) { stopCollect(); toast(t('max_samples', c.name), 'warn'); return; }
  c.vecs.push(vec);
  c.thumbs.push(thumb);
  markChanged();
  renderClassCard(i);
  renderLearnRight();
}

function startCollect(i) {
  if (!S.camWanted) { toast(t('cam_off_note'), 'warn'); return; }
  if (!EXT[S.source]) { toast(t('loading_model'), 'info'); return; }
  S.collecting = i;
  socket.emit('camera_rate', true);
  document.querySelectorAll('.cls-hold').forEach(b => b.classList.toggle('is-on', +b.dataset.i === i));
}

function stopCollect() {
  if (S.collecting < 0) return;
  S.collecting = -1;
  socket.emit('camera_rate', false);
  document.querySelectorAll('.cls-hold.is-on').forEach(b => b.classList.remove('is-on'));
  renderLearnRight();   // 다음에 모을 종류로 진한 버튼을 옮긴다
}
window.addEventListener('pointerup', stopCollect);
window.addEventListener('pointercancel', stopCollect);
window.addEventListener('blur', stopCollect);

// 사진 파일로 예시 넣기 (이미지 소스만)
async function addPhotos(i, files) {
  if (!EXT.image) await ensureExtractor('image');
  if (!EXT.image) return;
  let n = 0;
  for (const f of files) {
    if (S.classes[i].vecs.length >= MAX_SAMPLES) { toast(t('max_samples', S.classes[i].name), 'warn'); break; }
    try {
      const url = URL.createObjectURL(f);
      const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
      cropTo(img, cropCv, EMBEDDER.inputSize, false);
      const vec = EXT.image.embed(cropCv);
      URL.revokeObjectURL(url);
      if (vec) { addSample(i, vec, thumbFrom(cropCv, 96)); n++; }
    } catch (e) {
      console.warn('[photo]', f.name, e);
    }
  }
  if (n < files.length) toast(t('photo_fail'), 'warn');
}

// ═══════════════════════════════════════════════════════════
// 배우기
// ═══════════════════════════════════════════════════════════
async function train() {
  const usable = S.classes.filter(c => c.vecs.length > 0);
  if (usable.length < 2) { toast(t('need_two'), 'warn'); return; }
  if (S.training) return;
  stopCollect();
  S.training = true;
  renderLearnRight();

  const dim = dimOfSource(S.source, S.variant);
  const vecs = [], labels = [];
  usable.forEach((c, i) => c.vecs.forEach(v => { vecs.push(v); labels.push(i); }));
  const hist = [];
  drawCurve($('train_curve'), hist, 0);   // 지난 학습의 곡선을 지운다
  try {
    const out = await trainModel(vecs, labels, usable.length, dim, (ep, total, rec) => {
      hist.push(rec);
      setProgress(t('training_ep', ep, total), (rec.acc || 0), ep / total);
      drawCurve($('train_curve'), hist, total);
    });
    const classes = usable.map(c => c.name);
    const ser = await serialize(out.model, classes, dim);
    out.model.dispose();
    S.trained = {
      json: ser.json, bin: ser.bin, clf: deserialize(ser.json, ser.bin),
      accuracy: out.accuracy, confusion: out.confusion, classes,
      counts: usable.map(c => c.vecs.length),
      source: S.source, variant: S.variant, saved: false, stale: false, history: hist,
    };
    toast(out.accuracy < 0.85 ? t('train_done_low') : t('train_done_ok'), out.accuracy < 0.85 ? 'warn' : 'ok');
  } catch (e) {
    console.error('[train]', e);
    toast(t('train_fail'), 'error');
  }
  S.training = false;
  renderLearnRight();
}

function setProgress(text, acc, frac) {
  const bar = $('train_bar');
  if (!bar) return;
  bar.value = Math.round(frac * 100);
  $('train_text').textContent = text + ' · ' + t('acc') + ' ' + Math.round(acc * 100) + '%';
}

// ═══════════════════════════════════════════════════════════
// 저장 (PiBrain 의 /home/pi/mymodel/<이름>/)
// ═══════════════════════════════════════════════════════════
function defaultSaveName() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return t('src_' + S.source) + '-' + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
}

function samplesPayload() {
  const dim = dimOfSource(S.source, S.variant);
  return JSON.stringify({
    dim,
    classes: S.classes.map(c => {
      const flat = new Float32Array(c.vecs.length * dim);
      c.vecs.forEach((v, i) => flat.set(v, i * dim));
      return { name: c.name, count: c.vecs.length, vecs: bytesToB64(new Uint8Array(flat.buffer)), thumbs: c.thumbs };
    }),
  });
}

async function saveModel(overwrite) {
  const tr = S.trained;
  if (!tr) return;
  const name = ($('save_name').value || '').trim();
  if (!name) { $('save_name').focus(); return; }
  S.saveName = name;
  const project = {
    name, kind: tr.source, source: tr.source, variant: tr.variant || null,
    classes: tr.classes, sampleCounts: tr.counts, accuracy: tr.accuracy,
    embedder: extractorSpec(tr.source, tr.variant),
    trainedAt: new Date().toISOString(), app: 'pibo-classifier',
  };
  const fd = new FormData();
  fd.append('name', name);
  fd.append('overwrite', overwrite ? '1' : '0');
  fd.append('project', new Blob([JSON.stringify(project)], { type: 'application/json' }), 'project.json');
  fd.append('classifier_json', new Blob([JSON.stringify(tr.json)], { type: 'application/json' }), 'classifier.json');
  fd.append('classifier_bin', new Blob([tr.bin], { type: 'application/octet-stream' }), 'classifier.bin');
  fd.append('samples', new Blob([samplesPayload()], { type: 'application/json' }), 'samples.json');

  const btn = $('save_btn');
  setBusy(btn, true);
  try {
    const res = await fetch('/api/models', { method: 'POST', body: fd });
    const body = await res.json().catch(() => ({}));
    if (res.status === 409 && !overwrite) {
      setBusy(btn, false);
      if (await confirmDlg(t('save_exists', name))) return saveModel(true);
      return;
    }
    if (!res.ok) { toast(t(body.error || 'err_model_save'), 'error'); return; }
    tr.saved = true;
    tr.savedName = body.model ? body.model.name : name;
    toast(t('saved_ok', tr.savedName), 'ok');
    refreshModels();
  } catch (e) {
    toast(t('err_net'), 'error');
  } finally {
    setBusy(btn, false);
    renderLearnRight();
  }
}

// ═══════════════════════════════════════════════════════════
// 보관함
// ═══════════════════════════════════════════════════════════
async function refreshModels() {
  try {
    const res = await fetch('/api/models', { cache: 'no-store' });
    const body = await res.json();
    S.models = body.models || [];
  } catch (e) {
    S.models = [];
  }
  S.modelsLoaded = true;
  renderStore();
  renderTestLeft();
}

async function fetchModel(name) {
  const base = '/api/models/' + encodeURIComponent(name) + '/file/';
  const [pj, cj, cb] = await Promise.all([
    fetch(base + 'project.json').then(r => (r.ok ? r.json() : {})),
    fetch(base + 'classifier.json').then(r => { if (!r.ok) throw new Error('classifier.json'); return r.json(); }),
    fetch(base + 'classifier.bin').then(r => { if (!r.ok) throw new Error('classifier.bin'); return r.arrayBuffer(); }),
  ]);
  return { project: pj, json: cj, bin: cb };
}

async function pickTest(name) {
  if (name === '__trained__') {
    const tr = S.trained;
    if (!tr) return;
    S.test = { name: '', clf: tr.clf, source: tr.source, variant: tr.variant, classes: tr.classes, unsaved: true };
  } else {
    try {
      const m = await fetchModel(name);
      const src = m.project.source || 'image';
      S.test = {
        name, clf: deserialize(m.json, m.bin), source: src,
        variant: m.project.variant || defaultVariant(src), classes: m.json.classes,
      };
    } catch (e) {
      toast(t('err_model_missing'), 'error');
      return;
    }
  }
  ensureExtractor(S.test.source);
  renderTestLeft();
  renderTestRight();
  renderStage();
}

async function continueModel(name) {
  if (hasSamples() && !(await confirmDlg(t('replace_learn')))) return;
  try {
    const base = '/api/models/' + encodeURIComponent(name) + '/file/';
    const [pj, sj] = await Promise.all([
      fetch(base + 'project.json').then(r => r.json()),
      fetch(base + 'samples.json').then(r => { if (!r.ok) throw new Error('samples'); return r.json(); }),
    ]);
    const src = pj.source || 'image';
    const dim = sj.dim;
    S.source = src;
    S.variant = pj.variant || defaultVariant(src);
    S.classes = sj.classes.map(c => {
      const flat = new Float32Array(b64ToBytes(c.vecs).buffer);
      const vecs = [];
      for (let i = 0; i < c.count; i++) vecs.push(flat.slice(i * dim, (i + 1) * dim));
      return { name: c.name, vecs, thumbs: c.thumbs || [] };
    });
    S.trained = null;
    S.saveName = name;
    S.clean = true;
    setTab('learn');
    toast(t('continue_ok', name), 'ok');
  } catch (e) {
    toast(t('err_model_missing'), 'error');
  }
}

async function renameModel(name) {
  const to = await promptDlg(t('rename_prompt'), name);
  if (to == null || !to.trim() || to.trim() === name) return;
  const res = await fetch('/api/models/' + encodeURIComponent(name) + '/rename', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: to.trim() }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) { toast(t(body.error || 'err_model_save'), 'error'); return; }
  if (S.test && S.test.name === name) S.test.name = body.model.name;
  refreshModels();
}

async function deleteModel(name) {
  if (!(await confirmDlg(t('confirm_delete_model', name), true))) return;
  const res = await fetch('/api/models/' + encodeURIComponent(name), { method: 'DELETE' });
  if (!res.ok) { toast(t('err_model_missing'), 'error'); return; }
  if (S.test && S.test.name === name) { S.test = null; renderTestRight(); }
  toast(t('deleted_ok', name), 'ok');
  refreshModels();
}

// ═══════════════════════════════════════════════════════════
// 그리기
// ═══════════════════════════════════════════════════════════
// 개발자 스타일 아래 상태 줄(키트 devBar, 261222) — 재료 · 종류 수 · 모은 예시 수
function renderDevBar() {
  if (!window.PiboUI || !PiboUI.isDev()) return;
  const n = S.classes.reduce((a, c) => a + c.vecs.length, 0);
  PiboUI.devBar('data', `${S.source} · classes ${S.classes.length} · samples ${n}`);
}

function renderAll() {
  renderLearnLeft();
  renderLearnRight();
  renderTestLeft();
  renderTestRight();
  renderStore();
  renderStage();
}

function renderStage() {
  const a = activeSource();
  const loading = a && !EXT[a.src];
  $('stage_loading').hidden = !loading || !S.camWanted;
  $('crop_box').hidden = !(a && a.src === 'image');
  $('stage_hint').textContent = a ? t('hint_' + a.src) : '';
  $('cam_toggle').setAttribute('aria-pressed', String(S.camWanted));
  $('cam_toggle_label').textContent = S.camWanted ? t('cam_off') : t('cam_on');
  $('cam_toggle').querySelector('i').className = 'fa-solid ' + (S.camWanted ? 'fa-video-slash' : 'fa-video');
  $('stage').classList.toggle('is-off', !S.camWanted);
  renderSeeHint();
}

function renderSeeHint() {
  const a = activeSource();
  const el = $('see_hint');
  const noFrame = S.camWanted && performance.now() - S.lastFrameAt > 3000;
  let text = '';
  if (!S.camWanted) text = t('cam_off_note');
  else if (noFrame) text = t('cam_wait');
  else if (a && EXT[a.src] && a.src !== 'image' && !lastVec) text = t('see_none_' + a.src);
  el.textContent = text;
  el.hidden = !text;
}

function renderLearnLeft() {
  const segSrc = $('src_seg');
  segSrc.setAttribute('role', 'tablist');   // aria-selected 는 tab 에만 맞다(261124 Lighthouse)
  segSrc.innerHTML = SOURCES.map(s =>
    `<button type="button" role="tab" data-src="${s.id}" aria-selected="${s.id === S.source}"><i class="fa-solid ${s.icon}"></i><span>${esc(t('src_' + s.id))}</span></button>`).join('');
  const vars = VARIANTS[S.source];
  const segVar = $('var_seg');
  segVar.hidden = !vars;
  segVar.setAttribute('role', 'tablist');
  segVar.innerHTML = vars ? vars.map(([id]) =>
    `<button type="button" role="tab" data-var="${id}" aria-selected="${id === S.variant}"><i class="fa-solid ${VARIANT_ICON[id]}"></i><span>${esc(t('var_' + id))}</span></button>`).join('') : '';

  const list = $('cls_list');
  list.innerHTML = S.classes.map((c, i) => classCardHtml(c, i)).join('');
  $('cls_add').disabled = S.classes.length >= MAX_CLASSES;
  renderLearnRight();   // 진한 [꾹 눌러 모으기] 는 다시 그린 카드에 다시 단다
}

function classCardHtml(c, i) {
  const thumbs = c.thumbs.slice(-THUMBS_SHOWN).map(src => `<img src="${src}" alt="">`).join('');
  const photo = S.source === 'image'
    ? `<label class="pb-btn pb-btn--sm cls-photo" title="${esc(t('upload_photos'))}"><i class="fa-solid fa-images"></i><span>${esc(t('upload_photos'))}</span><input type="file" accept="image/*" multiple data-i="${i}" hidden></label>` : '';
  return `<div class="cls-card" data-i="${i}">
    <div class="cls-head">
      <input class="cls-name pb-field pb-field--sm" data-i="${i}" value="${esc(c.name)}" maxlength="30" aria-label="${esc(t('class_name'))}">
      <span class="cls-count" data-count="${i}">${esc(t('samples_n', c.vecs.length))}</span>
      <button type="button" class="pb-btn pb-btn--sm pb-btn--ghost cls-del" data-i="${i}" title="${esc(t('delete'))}" aria-label="${esc(t('delete'))}"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="cls-thumbs" data-thumbs="${i}">${thumbs || `<span class="cls-empty">${esc(t('no_samples'))}</span>`}</div>
    <div class="cls-actions">
      <button type="button" class="pb-btn pb-btn--tint cls-hold" data-i="${i}"><i class="fa-solid fa-circle-dot"></i><span>${esc(t('hold_collect'))}</span></button>
      ${photo}
      <button type="button" class="pb-btn pb-btn--sm pb-btn--ghost cls-clear" data-i="${i}" ${c.vecs.length ? '' : 'disabled'}><i class="fa-solid fa-eraser"></i><span>${esc(t('clear_samples'))}</span></button>
    </div>
  </div>`;
}

// 모으는 동안은 초당 몇 번씩 불리므로 카드 하나만 고친다
function renderClassCard(i) {
  const c = S.classes[i];
  const cnt = document.querySelector(`[data-count="${i}"]`);
  if (cnt) cnt.textContent = t('samples_n', c.vecs.length);
  const box = document.querySelector(`[data-thumbs="${i}"]`);
  if (box) box.innerHTML = c.thumbs.slice(-THUMBS_SHOWN).map(src => `<img src="${src}" alt="">`).join('');
  const clr = document.querySelector(`.cls-clear[data-i="${i}"]`);
  if (clr) clr.disabled = !c.vecs.length;
}

// 학습 단계(261120): 1 모으기(종류 2개 이상) → 2 가르치기(지금 소스로 배우고 그 뒤 안 바뀜) → 3 저장
// 각 단계는 done(다 함) · now(지금 할 것) · todo. 'now' 는 처음으로 안 끝난 단계 하나
function renderSteps(usable) {
  const box = $('learn_steps');
  if (!box) return;
  const tr = S.trained;
  const match = tr && tr.source === S.source && tr.variant === S.variant;
  const done = { collect: usable >= 2, train: !!(match && !tr.stale && !S.training), save: !!(match && tr.saved && !tr.stale) };
  let now = ['collect', 'train', 'save'].find(k => !done[k]) || '';
  box.querySelectorAll('li').forEach(li => {
    const k = li.dataset.step;
    li.dataset.state = done[k] ? 'done' : k === now ? 'now' : 'todo';
  });
  // 할 일 한 문장 + 진한 버튼 하나(261222, 사용자 승인 시안): 모을 땐 비어 있는 종류의 [꾹 눌러 모으기], 다 모으면 [AI 가르치기], 가르친 뒤엔 [저장]
  const next = done.collect || S.training ? -1 : S.classes.findIndex(c => !c.vecs.length);
  document.querySelectorAll('.cls-hold').forEach(b => {
    const hot = +b.dataset.i === (S.collecting >= 0 && !done.collect ? S.collecting : next);
    b.classList.toggle('pb-btn--accent', hot); b.classList.toggle('pb-btn--tint', !hot);
  });
  const few = Math.min(...S.classes.filter(c => c.vecs.length).map(c => c.vecs.length)) < 10;
  $('step_say').textContent = S.training ? t('say_training')
    : done.save ? t('say_saved', tr.savedName)
    : done.train ? t('say_save', Math.round(tr.accuracy * 100))
    : match && tr.stale && done.collect ? t('say_stale')
    : done.collect ? t(few ? 'say_ready_few' : 'say_ready')
    : next < 0 && S.collecting < 0 ? t('say_add')
    : ((c) => t('say_collect', c.name, c.vecs.length))(S.classes[S.collecting >= 0 ? S.collecting : next] || S.classes[0]);
  const tb = $('train_btn');
  tb.hidden = !done.collect && !S.training;
  tb.classList.toggle('pb-btn--accent', !done.train); tb.classList.toggle('pb-btn--tint', done.train);
  $('save_btn').classList.toggle('pb-btn--accent', done.train && !done.save); $('save_btn').classList.toggle('pb-btn--tint', !(done.train && !done.save));
}

function renderLearnRight() {
  renderDevBar();
  const usable = S.classes.filter(c => c.vecs.length > 0).length;
  const tb = $('train_btn');
  tb.disabled = S.training || usable < 2;
  renderSteps(usable);
  $('train_prog').hidden = !S.training;
  if (window.PiboUI) PiboUI.busy(tb, S.training);

  const tr = S.trained;
  const match = tr && tr.source === S.source && tr.variant === S.variant;
  $('result_sec').hidden = !match || S.training;
  // 가르치기 전(결과도 진행 막대도 없음)엔 오른쪽 칸을 접는다 — 단계는 카메라 위 줄에 있다(261203). 카메라 칸 크기가 바뀌니 resize 를 알린다
  const pre = !S.training && !match;
  if (document.body.classList.contains('cls-pre') !== pre) { document.body.classList.toggle('cls-pre', pre); window.dispatchEvent(new Event('resize')); }
  if (!match || S.training) return;

  $('acc_big').textContent = Math.round(tr.accuracy * 100) + '%';
  drawCurve($('result_curve'), tr.history || [], (tr.history || []).length);
  $('stale_note').hidden = !tr.stale;
  $('confusion').innerHTML = confusionHtml(tr);
  if (!$('save_name').value || (!tr.saved && document.activeElement !== $('save_name'))) {
    $('save_name').value = S.saveName || defaultSaveName();
  }
  $('saved_box').hidden = !tr.saved;
  if (tr.saved) {
    $('saved_path').textContent = MODEL_DIR + '/' + tr.savedName;
    $('saved_code').textContent = `cf.load('${MODEL_DIR}/${tr.savedName}')`;
    $('saved_block').textContent = t('block_hint', tr.savedName);
  }
}

// 학습 곡선(개발자 스타일만, 261214) — 에포크마다 loss·val_loss(파랑)·acc·val_acc(초록). 점선 = 검사용(val, 예시가 적으면 없다)
// loss 는 처음 값 기준으로 줄인 비율, acc 는 0~1. 학습지 스타일에선 그리지 않는다(초·중 수업엔 숫자가 많다)
function drawCurve(box, hist, total) {
  if (!box) return;
  const dev = document.documentElement.getAttribute('data-style') === 'dev';
  box.hidden = !dev || !hist.length;
  if (box.hidden) { box.innerHTML = ''; return; }
  const W = 300, H = 110, n = Math.max(total || hist.length, 2);
  const lmax = Math.max(0.05, ...hist.map(r => Math.max(r.loss || 0, r.valLoss || 0)));
  const path = (key, max) => {
    const pts = hist.map((r, i) => r[key] == null ? null : [i / (n - 1) * W, H - 3 - Math.min(r[key] / max, 1) * (H - 6)]).filter(Boolean);
    return pts.length ? 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') : '';
  };
  const line = (d, c, dash) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${dash ? 1.5 : 2}"${dash ? ' stroke-dasharray="4 3"' : ''} vector-effect="non-scaling-stroke"/>` : '';
  const grid = [0.25, 0.5, 0.75].map(g => `<line x1="0" x2="${W}" y1="${H * g}" y2="${H * g}" stroke="currentColor" stroke-opacity=".12" vector-effect="non-scaling-stroke"/>`).join('');
  const last = hist[hist.length - 1], f = v => v == null ? '–' : v.toFixed(3);
  box.innerHTML =
    `<div class="curve__head"><b>${t('curve_title')}</b><span><i class="curve__k curve__k--loss"></i>loss <i class="curve__k curve__k--acc"></i>acc <i class="curve__k curve__k--val"></i>val</span></div>` +
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${grid}` +
    line(path('valLoss', lmax), 'var(--curve-loss)', true) + line(path('loss', lmax), 'var(--curve-loss)') +
    line(path('valAcc', 1), 'var(--curve-acc)', true) + line(path('acc', 1), 'var(--curve-acc)') + '</svg>' +
    `<div class="curve__meta">epoch ${hist.length}/${total || hist.length} · loss ${f(last.loss)} · acc ${f(last.acc)}` +
    (last.valAcc != null ? ` · val_loss ${f(last.valLoss)} · val_acc ${f(last.valAcc)}` : '') + '</div>';
}

function confusionHtml(tr) {
  const n = tr.classes.length;
  const head = '<tr><th></th>' + tr.classes.map(c => `<th title="${esc(c)}">${esc(c)}</th>`).join('') + '</tr>';
  const rows = tr.confusion.map((row, i) => {
    const total = row.reduce((a, b) => a + b, 0) || 1;
    return `<tr><th title="${esc(tr.classes[i])}">${esc(tr.classes[i])}</th>` + row.map((v, j) => {
      const a = v / total;
      const cls = i === j ? 'hit' : (v ? 'miss' : '');
      return `<td class="${cls}" style="--a:${a.toFixed(2)}">${v}<small class="pct">${Math.round(a * 100)}%</small></td>`;
    }).join('') + '</tr>';
  }).join('');
  return n ? `<table>${head}${rows}</table>` : '';
}

// 종류별 확률 막대. answerEl 이 있으면 "모르겠어요" 판정까지 한다
function renderBars(box, clf, vec, threshold, answerEl) {
  if (!box) return;
  if (!vec) {
    box.classList.add('is-idle');
    if (answerEl) answerEl.textContent = '—';
    return;
  }
  box.classList.remove('is-idle');
  const probs = predict(clf, vec);
  let best = 0;
  for (let i = 1; i < probs.length; i++) if (probs[i] > probs[best]) best = i;
  // 종류 이름이 바뀌어도(이름을 고쳐 다시 가르침) 다시 그린다 — 전엔 개수만 봐서 예전 이름이 남았다(261201 기기)
  const key = clf.classes.join('\u0001');
  if (box.childElementCount !== clf.classes.length || box.getAttribute('data-cls') !== key) {
    box.setAttribute('data-cls', key);
    box.innerHTML = clf.classes.map(c =>
      `<div class="bar"><span class="bar-name" title="${esc(c)}">${esc(c)}</span><span class="bar-track"><span class="bar-fill"></span></span><span class="bar-val"></span></div>`).join('');
  }
  [...box.children].forEach((row, i) => {
    const p = probs[i];
    row.classList.toggle('is-best', i === best);
    row.querySelector('.bar-fill').style.width = (p * 100).toFixed(1) + '%';
    // 숫자는 이전 값에서 부드럽게 올라간다(pibo-ui.js countTo). 막대는 CSS 가 튕기듯 채운다
    const val = row.querySelector('.bar-val'), txt = Math.round(p * 100) + '%';
    if (window.PiboUI && PiboUI.countTo) PiboUI.countTo(val, txt, 350); else val.textContent = txt;
  });
  if (answerEl) {
    const sure = probs[best] >= threshold;
    answerEl.textContent = sure ? clf.classes[best] : t('unsure');
    answerEl.classList.toggle('is-unsure', !sure);
  }
}

function renderTestLeft() {
  const list = $('test_list');
  if (!list) return;
  const items = [];
  if (S.trained && !S.trained.saved) {
    items.push(`<button type="button" role="option" class="model-pick" data-pick="__trained__" aria-selected="${!!(S.test && S.test.unsaved)}">
      <i class="fa-solid fa-graduation-cap"></i><span class="model-pick__name">${esc(t('test_unsaved'))}</span>
      <span class="model-pick__meta">${esc(t('src_' + S.trained.source))} · ${S.trained.classes.length}</span></button>`);
  }
  S.models.forEach(m => {
    const src = SOURCES.find(s => s.id === m.source) || SOURCES[0];
    items.push(`<button type="button" role="option" class="model-pick" data-pick="${esc(m.name)}" aria-selected="${!!(S.test && !S.test.unsaved && S.test.name === m.name)}">
      <i class="fa-solid ${src.icon}"></i><span class="model-pick__name">${esc(m.name)}</span>
      <span class="model-pick__meta">${esc(t('src_' + m.source))} · ${m.classes.length}</span></button>`);
  });
  list.innerHTML = items.join('') || noModelsHtml('');
  if (items.length) list.setAttribute('role', 'listbox'); else list.removeAttribute('role');   // 고르는 목록일 때만(빈 안내는 목록이 아니다)
  $('thr').value = Math.round(S.threshold * 100);
  $('thr_val').textContent = Math.round(S.threshold * 100) + '%';
}

// 모델이 하나도 없을 때의 빈 화면: 안내 + [학습하러 가기](학습 탭으로)
function noModelsHtml(cls) {
  return `<div class="pb-empty ${cls}"><i class="fa-solid fa-box-open" aria-hidden="true"></i><p>${esc(t('no_models'))}</p>` +
    `<div class="empty-acts"><button type="button" class="pb-btn pb-btn--sm pb-btn--tint" data-goto="learn"><i class="fa-solid fa-graduation-cap"></i><span>${esc(t('go_train'))}</span></button>` +
    // 보관함이 비었을 때도 가져올 수 있게(261221) — 처음 쓰는 로봇에 다른 로봇에서 받은 모델을 넣는 경우
    (cls === 'store-empty' ? `<button type="button" class="pb-btn pb-btn--sm" data-import><i class="fa-solid fa-file-import"></i><span>${esc(t('st_import'))}</span></button>` : '') +
    `</div></div>`;
}

function renderTestRight() {
  const has = !!S.test;
  $('test_empty').hidden = has;
  // 시험할 모델이 하나도 없으면 '왼쪽에서 고르라' 대신 먼저 학습하라는 안내
  const none = !S.models.length && !(S.trained && !S.trained.saved);
  const ep = $('test_empty').querySelector('p');
  ep.dataset.key = none ? 'test_empty_none' : 'test_empty';
  ep.textContent = t(ep.dataset.key);
  $('test_live').hidden = !has;
  $('test_photo').hidden = !(has && S.test.source === 'image');
  if (!has) return;
  $('test_name').textContent = S.test.unsaved ? t('test_unsaved') : S.test.name;
  $('test_src').textContent = t('src_' + S.test.source) + (S.test.variant ? ' · ' + t('var_' + S.test.variant) : '');
  $('test_bars').innerHTML = '';
  $('test_answer').textContent = '—';
  $('photo_result').textContent = '';
}

function renderStore() {
  const box = $('store_list');
  if (!box) return;
  $('store_root').textContent = MODEL_DIR;
  if (!S.modelsLoaded) { box.innerHTML = '<div class="pb-skel pb-skel--card"></div>'.repeat(2); return; }
  if (!S.models.length) { box.innerHTML = noModelsHtml('store-empty'); return; }
  box.innerHTML = S.models.map(m => {
    const src = SOURCES.find(s => s.id === m.source) || SOURCES[0];
    const acc = typeof m.accuracy === 'number' ? Math.round(m.accuracy * 100) + '%' : '—';
    // 날짜·시각은 분까지(초는 뺀다)
    const when = m.trainedAt ? new Date(m.trainedAt).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US',
      { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
    const chips = m.classes.map(c => `<span class="chip">${esc(c)}</span>`).join('');
    const n = esc(m.name);
    const code = `cf.load('${esc(MODEL_DIR)}/${n}')`;
    return `<article class="store-card">
      <header><i class="fa-solid ${src.icon}"></i><h3 title="${n}">${n}</h3><span class="store-acc" title="${esc(t('acc'))}">${acc}</span></header>
      <p class="store-meta">${esc(t('src_' + m.source))}${m.variant ? ' · ' + esc(t('var_' + m.variant)) : ''} · ${esc(when)}</p>
      <div class="chips">${chips}</div>
      <code class="store-code" title="${code}">${code}</code>
      <div class="store-actions">
        <button type="button" class="pb-btn pb-btn--sm pb-btn--accent" data-act="test" data-name="${n}"><i class="fa-solid fa-flask"></i><span>${esc(t('st_test'))}</span></button>
        <button type="button" class="pb-btn pb-btn--sm" data-act="continue" data-name="${n}" ${m.hasSamples ? '' : 'disabled'}><i class="fa-solid fa-graduation-cap"></i><span>${esc(t('st_continue'))}</span></button>
        <div class="store-more">
          <button type="button" class="pb-btn pb-btn--sm pb-btn--ghost store-more__bt" aria-haspopup="true" aria-expanded="false" title="${esc(t('st_more'))}" aria-label="${esc(t('st_more'))}"><i class="fa-solid fa-ellipsis"></i></button>
          <div class="store-menu" role="menu" hidden>
            <button type="button" role="menuitem" data-act="rename" data-name="${n}"><i class="fa-solid fa-pen"></i><span>${esc(t('st_rename'))}</span></button>
            <a role="menuitem" href="/api/models/${encodeURIComponent(m.name)}/zip" download><i class="fa-solid fa-download"></i><span>${esc(t('st_download'))}</span></a>
            <button type="button" role="menuitem" class="is-danger" data-act="delete" data-name="${n}"><i class="fa-solid fa-trash-can"></i><span>${esc(t('delete'))}</span></button>
          </div>
        </div>
      </div>
    </article>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════
// 이벤트
// ═══════════════════════════════════════════════════════════
$('tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) setTab(b.dataset.tab); });

$('src_seg').addEventListener('click', e => { const b = e.target.closest('button[data-src]'); if (b) setSource(b.dataset.src); });
$('var_seg').addEventListener('click', e => { const b = e.target.closest('button[data-var]'); if (b) setSource(S.source, b.dataset.var); });
$('cls_add').addEventListener('click', () => addClass());

const clsList = $('cls_list');
clsList.addEventListener('pointerdown', e => {
  const b = e.target.closest('.cls-hold');
  if (!b) return;
  e.preventDefault();
  startCollect(+b.dataset.i);
});
clsList.addEventListener('contextmenu', e => { if (e.target.closest('.cls-hold')) e.preventDefault(); });
clsList.addEventListener('click', async e => {
  const del = e.target.closest('.cls-del');
  const clr = e.target.closest('.cls-clear');
  if (del) {
    const i = +del.dataset.i;
    const c = S.classes[i];
    if (c.vecs.length && !(await confirmDlg(t('confirm_del_class', c.name), true))) return;
    S.classes.splice(i, 1);
    markChanged();
    renderLearnLeft(); renderLearnRight();
  } else if (clr) {
    const c = S.classes[+clr.dataset.i];
    if (!(await confirmDlg(t('confirm_clear_class', c.name), 'clear'))) return;
    c.vecs = []; c.thumbs = [];
    markChanged();
    renderLearnLeft(); renderLearnRight();
  }
});
clsList.addEventListener('change', e => {
  if (e.target.classList.contains('cls-name')) {
    const c = S.classes[+e.target.dataset.i];
    const v = e.target.value.trim();
    if (!v || S.classes.some(o => o !== c && o.name === v)) { e.target.value = c.name; toast(t('name_dup'), 'warn'); return; }
    c.name = v;
    markChanged();
    renderLearnRight();
  } else if (e.target.type === 'file') {
    const files = [...e.target.files];
    e.target.value = '';
    addPhotos(+e.target.dataset.i, files);
  }
});

$('train_btn').addEventListener('click', train);
$('save_btn').addEventListener('click', () => saveModel(false));
$('save_name').addEventListener('keydown', e => { if (e.key === 'Enter') saveModel(false); });
$('goto_test').addEventListener('click', () => { setTab('test'); pickTest(S.trained && S.trained.saved ? S.trained.savedName : '__trained__'); });

$('test_list').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) pickTest(b.dataset.pick); });
$('thr').addEventListener('input', e => {
  S.threshold = (+e.target.value) / 100;
  $('thr_val').textContent = e.target.value + '%';
  try { localStorage.setItem(THR_KEY, String(S.threshold)); } catch (err) { /* 없음 */ }
});
$('photo_input').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f || !S.test || S.test.source !== 'image') return;
  if (!EXT.image) await ensureExtractor('image');
  try {
    const url = URL.createObjectURL(f);
    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
    const cv = document.createElement('canvas');
    cropTo(img, cv, EMBEDDER.inputSize, false);
    const probs = predict(S.test.clf, EXT.image.embed(cv));
    URL.revokeObjectURL(url);
    let best = 0;
    for (let i = 1; i < probs.length; i++) if (probs[i] > probs[best]) best = i;
    const sure = probs[best] >= S.threshold;
    $('photo_result').textContent = f.name + ' → ' + (sure ? S.test.classes[best] : t('unsure')) + ' (' + Math.round(probs[best] * 100) + '%)';
  } catch (err) {
    toast(t('photo_fail'), 'warn');
  }
});

// 보관함 카드의 [⋯] 메뉴(이름 바꾸기·내려받기·지우기). 누르면 열고 닫는다. 바깥을 누르거나 Esc 면 닫는다
function closeStoreMenus(except) {
  document.querySelectorAll('.store-menu').forEach(m => {
    if (m === except) return;
    m.hidden = true;
    const bt = m.parentNode.querySelector('.store-more__bt');
    if (bt) bt.setAttribute('aria-expanded', 'false');
  });
}
document.addEventListener('click', e => {
  const tg = e.target.closest ? e.target : e.target.parentNode;
  const more = tg.closest('.store-more__bt');
  if (more) {
    const menu = more.parentNode.querySelector('.store-menu');
    closeStoreMenus(menu);
    menu.hidden = !menu.hidden;
    more.setAttribute('aria-expanded', String(!menu.hidden));
    if (!menu.hidden) { const first = menu.querySelector('[role=menuitem]'); if (first) first.focus(); }
    return;
  }
  closeStoreMenus(null);   // 메뉴 항목을 누른 경우도 닫는다(동작은 아래 store_list 처리)
  const go = tg.closest('[data-goto]');
  if (go) setTab(go.dataset.goto);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = document.querySelector('.store-menu:not([hidden])');
  if (!open) return;
  closeStoreMenus(null);
  const bt = open.parentNode.querySelector('.store-more__bt');
  if (bt) bt.focus();
});

$('store_list').addEventListener('click', e => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const name = b.dataset.name;
  if (b.dataset.act === 'test') { setTab('test'); pickTest(name); }
  else if (b.dataset.act === 'continue') continueModel(name);
  else if (b.dataset.act === 'rename') renameModel(name);
  else if (b.dataset.act === 'delete') deleteModel(name);
});
$('store_refresh').addEventListener('click', refreshModels);

// 가져오기(261221) — [내려받기]로 받은 zip 을 다시 넣는다. 같은 이름이 있으면 서버가 '이름_1' 로 넣는다(덮어쓰지 않음)
let importing = false;
const IMPORT_MAX = 64 * 1024 * 1024;   // 서버 run_classify.IMPORT_MAX 와 같게
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-import]');
  if (b && !importing) $('import_input').click();
});
$('import_input').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f || importing) return;
  if (f.size > IMPORT_MAX) { toast(t('err_import_big'), 'error'); return; }   // 올리기 전에 — 큰 파일을 다 보낸 뒤 거절당하지 않게
  importing = true;
  document.querySelectorAll('[data-import]').forEach(x => { x.disabled = true; });
  toast(t('import_busy'));
  try {
    const fd = new FormData();
    fd.append('file', f, f.name);
    const res = await fetch('/api/models/import', { method: 'POST', body: fd });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.ok) { toast(t(body.error || 'err_model_save'), 'error'); return; }
    const n = body.model.name;
    toast(body.renamed ? t('import_renamed', n) : t('import_done', n), 'ok');
    await refreshModels();
    // 들어간 카드를 보여 준다(잠깐 테두리)
    const card = [...document.querySelectorAll('#store_list .store-card')].find(c => (c.querySelector('h3') || {}).title === n);
    if (card) {
      card.classList.add('is-new');
      card.scrollIntoView({ block: 'nearest' });
      setTimeout(() => card.classList.remove('is-new'), 2500);
    }
  } catch (err) {
    toast(t('err_model_save'), 'error');
  } finally {
    importing = false;
    document.querySelectorAll('[data-import]').forEach(x => { x.disabled = false; });
  }
});

$('cam_toggle').addEventListener('click', () => {
  S.camWanted = !S.camWanted;
  socket.emit('control_cam', S.camWanted);
  if (!S.camWanted) { stopCollect(); $('stage').classList.remove('has-frame'); }
  renderStage();
});

// 언어를 바꾸면 코드로 그린 부분도 다시 그린다
const language = $('language');
language.value = lang;
setLanguage(lang);
language.addEventListener('change', () => { setLanguage(language.value); renderAll(); });

// 전체화면 버튼(#fullscreen_bt)은 pibo-ui.js 가 맡는다(260930)


// 모은 예시·학습한 모델은 브라우저에만 있다 — 저장하지 않았으면 떠나기 전에 묻는다(261126).
// 저장(samples.json 포함)한 뒤 예시를 바꾸지 않았으면 묻지 않는다
// 예시를 바꿀 때마다 부른다 — 학습한 모델은 다시 가르쳐야 하고, 보관함에서 이어 온 것도 저장 안 한 상태가 된다
function markChanged() {
  S.clean = false;
  if (S.trained) S.trained.stale = true;
}
function hasUnsaved() {
  if (S.clean || !S.classes.some((c) => c.vecs.length)) return false;   // clean: 보관함에서 이어 온 뒤 그대로
  return !(S.trained && S.trained.saved && !S.trained.stale);
}
// 탭을 닫으면 IDE 에 이 서비스를 끄라고 알린다. keepalive 가 없으면 언로드 중에 취소된다.
// 물을 때는 실제로 떠날 때(pagehide) 끈다 — 확인창에서 [취소]하면 계속 쓰게
const stopSelf = () => fetch(`http://${location.hostname}/classifier?enable=off`, { method: 'GET', keepalive: true }).catch(() => {});
let askedLeave = false;
if (window.PiboUI && PiboUI.setLeaveGuard) PiboUI.setLeaveGuard(hasUnsaved);   // [처음 화면]·[앱] 메뉴는 키트 창으로 묻는다(261215)
window.addEventListener('beforeunload', (e) => {
  askedLeave = !(window.PiboUI && PiboUI.leaveOk && PiboUI.leaveOk()) && hasUnsaved();
  if (!askedLeave) { stopSelf(); return; }
  e.preventDefault(); e.returnValue = ''; return '';
});
window.addEventListener('pagehide', (e) => { if (askedLeave && !e.persisted) stopSelf(); });

// ═══════════════════════════════════════════════════════════
// PiBrain 연결
// ═══════════════════════════════════════════════════════════
const socket = io(`http://${location.host}`, { path: '/socket.io' });
socket.on('connect', () => {
  socket.emit('camera_visible', !document.hidden);
  if (S.camWanted) socket.emit('control_cam', true);
});
// 탭이 가려지면 PiBrain 이 그림 보내기를 쉰다(카메라는 켜 둔다). 수업에서 방치된 탭이 공유기 대역을 쓰지 않게(260929)
document.addEventListener('visibilitychange', () => socket.emit('camera_visible', !document.hidden));
// 카메라를 못 켰을 때(앞 앱이 아직 카메라를 놓지 않음 등) 3초 뒤 스스로 두 번까지 다시 켠다(261126). 그래도 안 되면 안내 —
// [카메라 끄기]→[켜기] 로 다시 시도할 수 있다. 그림이 한 장이라도 오면 다시 센다
let camRetry = 0;
socket.on('camera_image', (d) => { camRetry = 0; showFrame(d); });
socket.on('camera_error', () => {
  if (S.camWanted && camRetry < 2) {
    camRetry++;
    setTimeout(() => { if (S.camWanted) socket.emit('control_cam', true); }, 3000);
    return;
  }
  toast(t('cam_fail'), 'warn');
});

/* 카메라 고르기(261120): 보드 카메라 + 꽂혀 있는 USB 카메라(이름은 카메라가 알려 준 값).
   목록은 고르는 칸을 누를 때 새로 묻는다(실행 중에 꽂은 카메라도 잡히게). 켜져 있으면 서버가 새 카메라를 먼저
   열어 보고 되면 바꾼다 — 안 되면 원래 카메라 그대로 + 안내. 학습과 쓸 때 카메라가 다르면 답이 어긋날 수 있어 한 번 알린다 */
const camSel = $('cam_sel');
const camS = { list: [{ cam: 0, name: '' }], cur: 0, shown: '', noted: false };
function paintCams(force) {
  const list = camS.list.slice();
  if (!list.some((c) => c.cam === camS.cur)) list.push({ cam: camS.cur, missing: true });
  const key = JSON.stringify([list, camS.cur, lang]);
  if (!force && key === camS.shown) return;   // 바뀐 게 없으면 그대로 둔다(열려 있는 목록이 닫히지 않게)
  camS.shown = key;
  camSel.innerHTML = '';
  list.forEach((c) => {
    const o = document.createElement('option');
    o.value = String(c.cam);
    o.textContent = c.missing ? t('cam_missing', c.cam) : (c.cam === 0 ? t('cam_board') : t('cam_usb', c.cam, c.name));
    camSel.appendChild(o);
  });
  camSel.value = String(camS.cur);
}
socket.on('cam_list', (d) => { if (d && d.list) camS.list = d.list.filter((c) => c.cam <= 2);   // USB 카메라는 cam1·cam2 두 개까지(블록과 같다)
  if (d && typeof d.cur === 'number') camS.cur = d.cur; paintCams(); });
socket.on('cam_select', (r) => {
  camSel.disabled = false;
  if (r && typeof r.cam === 'number') camS.cur = r.cam;
  paintCams(true);
  if (r && !r.ok) toast(t('cam_sel_fail', r.error || ''), 'error');
  // 보드 카메라를 못 켰던 경우(camera_error) 고른 카메라로 다시 켠다 — 이미 켜져 있으면 서버가 그대로 둔다
  if (r && r.ok && S.camWanted) socket.emit('control_cam', true);
});
socket.on('connect', () => socket.emit('cam_list'));
camSel.addEventListener('pointerdown', () => socket.emit('cam_list'));
camSel.addEventListener('focus', () => socket.emit('cam_list'));
camSel.addEventListener('change', () => {
  camSel.disabled = true;
  socket.emit('cam_select', { cam: parseInt(camSel.value, 10) || 0 });
  if (!camS.noted) { camS.noted = true; toast(t('cam_sel_note'), 'info'); }
});
language.addEventListener('change', () => paintCams(true));
paintCams(true);
PiboUI.watchSocket(socket, {
  banner: () => ({
    text: PiboUI.text('svc_stopped'),
    kind: 'warn',
    actions: [
      { label: PiboUI.text('restart'), primary: true, onClick: () => PiboUI.restartInPlace('classifier', socket) },   // 모은 예시가 그대로 남게(261126)
      { label: PiboUI.text('home'), onClick: () => PiboUI.goHome() },
    ],
  }),
});
setInterval(renderSeeHint, 1000);

// 처음: 종류 두 개를 만들어 두고 이미지부터
S.variant = defaultVariant(S.source);
addClass(); addClass();
setTab('learn');
refreshModels();
