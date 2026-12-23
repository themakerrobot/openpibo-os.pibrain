/* ── Language ────────────────────────────────────────────────
   Depends on tools_ko2en.js (T, t(), lang) loaded first.
──────────────────────────────────────────────────────────── */

function applyLang() {
  document.querySelectorAll('[data-title-key]').forEach(el => { const v = T[el.getAttribute('data-title-key')]; if (v) { el.title = v[lang] || v.ko; if (el.tagName === 'SELECT') el.setAttribute('aria-label', el.title); } });
  /* Static text nodes with data-key */
  document.querySelectorAll('[data-key]').forEach(el => {
    const key = el.getAttribute('data-key');
    const entry = T[key];
    if (!entry) return;
    const raw = entry[lang] !== undefined ? entry[lang] : entry.ko;
    if (typeof raw !== 'string') return;        // skip function-type entries

    if (el.hasAttribute('data-html')) {
      el.innerHTML = raw;                       // for entries with <br> etc.
    } else if ((el.tagName === 'INPUT') && el.type !== 'button' && el.type !== 'submit') {
      el.placeholder = raw;
    } else if (el.tagName === 'TEXTAREA') {
      el.placeholder = raw;
    } else {
      el.textContent = raw;
    }
  });

  /* 버튼 상태 칸(눌림/안 눌림) */
  document.querySelectorAll('.bi').forEach(el => {
    el.querySelector('.lbl').textContent = t(el.classList.contains('on') ? 'btn_on' : 'btn_off');
  });

  /* Toggle button label */
  const btn = document.getElementById('lang-toggle');
  if (btn) btn.textContent = lang === 'ko' ? 'EN' : 'KO';

  /* Dynamic UI strings that were already written to the DOM */
  if (!camOn) {
    document.getElementById('cam-ph').textContent  = t('cam_off_msg');
    setCamLabel('cam_on_btn');
  } else {
    document.getElementById('cam-ph').textContent  = t('cam_streaming');
    setCamLabel('cam_off_btn');
  }
  syncThemeLabel();
  if (typeof paintCams === 'function') paintCams(true);   // 카메라 고르기(보드 카메라 이름이 언어를 따른다)

  if (typeof paintVision === 'function') paintVision();   // 인식 결과 칸(제목·안내가 언어를 따른다)

  /* 말할 글자·LCD 글자: 비어 있거나 처음 글자(어느 언어든) 그대로면 지금 언어의 처음 글자로. 사용자가 고친 글자는 그대로 둔다 */
  [['tts-text', 'tts_sample'], ['lcd-text', 'lcd_sample']].forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el.value || el.value === T[key].ko || el.value === T[key].en) el.value = t(key);
  });
  updateLcdPreview();
  if (devScreen !== 'text') devDraw();   // 카메라 화면 글자는 언어를 따른다. 보낸 글자는 그대로
  syncConn();

  ['tts-status', 'lcd-status', 'oled-reset-status'].forEach(paintSt);

  if (typeof paintFace === 'function' && document.getElementById('face_list')) paintFace();
  if (typeof paintMic === 'function') paintMic();
}

function toggleLang() {
  lang = lang === 'ko' ? 'en' : 'ko';
  localStorage.setItem('tools_language', lang);
  applyLang();
}

/* ── Tab switching ───────────────────────────────────────────*/
let btnSrc = null;
let curTab = 'buttons';

function switchTab(name, btn) {
  // 카메라 메뉴를 떠나면 카메라를 끈다(261001). 켜 둔 채 다른 메뉴로 가면 LCD 를 계속 차지하고 CPU 를 쓴다
  if (curTab === 'camera' && name !== 'camera' && camOn) toggleCamera();
  curTab = name;
  document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  btn.classList.add('active');
  if (name === 'buttons' && !btnSrc) startButtonStream();
  if (name === 'camera') { resetVision(); loadCams(); }
  if (name === 'lcd') updateLcdPreview();
  devDraw();
}

/* ── 기기 그림(261102) ────────────────────────────────────────
   오른쪽 PiBrain 그림의 LED·버튼·화면을 이 페이지가 보낸 상태로 바꾼다. 실제 기기에서 읽어 오지 않는다 —
   학생 프로그램·로봇 놀이가 바꾼 LED·화면은 모른다(그림 아래 안내). 버튼은 실제 눌림(SSE) 그대로 */
let devScreen = 'ip';          // ip | text | clear | camera | photo — 실제로 보낸(일어난) 것. 언어를 바꾸면 다시 그린다
let devClearBg = '#000000';
let devPhoto = null;           // [모니터 화면에 보기] 로 받은 사진(Image)
let lcdDirty = true;           // [화면] 탭 글자를 보낸 뒤 고쳤는지 — 그동안 그림 화면은 '미리보기'
const lcdCanvas = document.createElement('canvas');   // 미리보기를 그리는 곳(화면에 안 붙는다)
lcdCanvas.width = 240; lcdCanvas.height = 320;
const sentCanvas = document.createElement('canvas');  // 마지막으로 보낸 글자 화면
sentCanvas.width = 240; sentCanvas.height = 320;
function devLed(r, g, b) {
  const on = r + g + b > 0, c = `rgb(${r},${g},${b})`;
  const led = document.getElementById('dev-led'), glow = document.getElementById('dev-led-glow');
  if (!led) return;
  led.setAttribute('fill', on ? c : '#f2f3f4');
  glow.setAttribute('fill', c);
  glow.setAttribute('opacity', on ? '0.9' : '0');
}
function devBtn(k, on) {
  const g = document.getElementById('dev-btn-' + k);
  if (g) g.classList.toggle('on', on);
}
function devDraw() {
  const cv = document.getElementById('dev-screen');
  if (!cv) return;
  const ax = document.getElementById('dev-axis');
  if (ax) { ax.hidden = curTab !== 'lcd'; cv.classList.toggle('is-pick', curTab === 'lcd'); }
  const ctx = cv.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily;
  // [화면] 탭에서 보내기 전에 고친 글자는 그림 화면에 미리보기로(위에 '미리보기' 표시). 탭을 떠나면 실제 상태로
  const preview = curTab === 'lcd' && lcdDirty;
  const badge = document.getElementById('dev-badge');
  if (badge) badge.hidden = !preview;
  if (preview) { ctx.drawImage(lcdCanvas, 0, 0); return; }
  if (devScreen === 'text') { ctx.drawImage(sentCanvas, 0, 0); return; }
  if (devScreen === 'photo' && devPhoto) {   // 사진을 화면(3:4)에 꽉 차게. PiBrain 카메라는 세로 480x640 이라 그대로 맞는다
    const sc = Math.max(240 / devPhoto.width, 320 / devPhoto.height);
    const w = devPhoto.width * sc, h = devPhoto.height * sc;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 240, 320);
    ctx.drawImage(devPhoto, (240 - w) / 2, (320 - h) / 2, w, h);
    return;
  }
  ctx.fillStyle = devScreen === 'clear' ? devClearBg : '#000';
  ctx.fillRect(0, 0, 240, 320);
  if (devScreen === 'ip') {                 // system/network_disp.py 와 같은 줄 자리(글꼴 20). 모르는 값(공유기·일련번호)은 비운다
    ctx.fillStyle = '#fff'; ctx.font = `20px ${font}`; ctx.textBaseline = 'top';
    ctx.fillText('*Wifi ------------', 15, 50);
    ctx.fillText(`i p : ${location.hostname}`, 15, 85);
    ctx.fillText('*System ---------', 15, 180);
  } else if (devScreen === 'camera') {
    ctx.strokeStyle = '#9fb3c8'; ctx.lineWidth = 6;
    ctx.strokeRect(70, 130, 100, 70); ctx.beginPath(); ctx.arc(120, 165, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#9fb3c8'; ctx.fillRect(95, 118, 30, 12);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.font = `bold 26px ${font}`; ctx.fillText(t('dev_cam'), 120, 222);
    ctx.textAlign = 'start';
  }
}
function devSetScreen(kind) { devScreen = kind; devDraw(); }
/* [음성] 말하는 동안 그림 위 말풍선. /tts 는 다 말한 뒤에 답하므로 그때 닫는다. 새로 말하면 앞 것의 닫기는 무시(번호로 가른다) */
let devSayNo = 0;
function devSay(text) {
  const box = document.getElementById('dev-say');
  if (!box) return 0;
  document.getElementById('dev-say-text').textContent = text;
  box.hidden = false;
  return ++devSayNo;
}
function devSayEnd(no) { if (no === undefined || no === devSayNo) { const box = document.getElementById('dev-say'); if (box) box.hidden = true; } }

/* ── Button SSE ──────────────────────────────────────────────*/
function startButtonStream() {
  btnSrc = new EventSource('/button_stream');
  btnSrc.onmessage = e => {
    // {"state": {"1": "on"|"off", ...}, "press": [눌린 번호...]} (261113). 그림은 상태로, 기록은 눌림으로 —
    // 서버가 10ms 마다 읽어 눌림을 세므로, 짧게 눌러 상태 'on' 이 안 와도 기록은 남는다
    const msg = JSON.parse(e.data);
    const state = msg.state || msg;          // 예전 모양({"1":"on",...})도 받는다
    for (const [k, v] of Object.entries(state)) devBtn(k, v === 'on');
    for (const k of (msg.press || [])) {
      const time = new Date().toLocaleTimeString();
      const log = document.getElementById('btn-log');
      // 첫 기록이면 '기다리는 중…' 안내를 지우고 data-key 도 뗀다(언어를 바꿀 때 기록이 안내로 덮이지 않게)
      if (log.hasAttribute('data-key')) { log.removeAttribute('data-key'); log.innerHTML = ''; }
      log.innerHTML =
        `<span class="log-time">${time}</span>${t('btn_pressed', k)}<br>` +
        log.innerHTML;
    }
  };
}
startButtonStream();

/* ── LED ─────────────────────────────────────────────────────*/
let R = 0, G = 0, B = 0;

function syncLed(ch, val) {
  val = Math.max(0, Math.min(255, parseInt(val) || 0));
  if (ch === 'r') R = val; else if (ch === 'g') G = val; else B = val;
  document.getElementById(`${ch}-range`).value = val;
  document.getElementById(`${ch}-num`).value   = val;
  document.getElementById('led-picker').value  =
    '#' + [R, G, B].map(v => v.toString(16).padStart(2, '0')).join('');
  markSwatch();
}

/* 빠른 색: 지금 RGB 와 같은 색 칸을 '고른 것'(옅은 파랑)으로 */
function markSwatch() {
  const cur = `${R},${G},${B}`;
  document.querySelectorAll('.swatch[data-rgb]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rgb === cur ? 'true' : 'false'));
}

function applyColorPicker(hex) {
  syncLed('r', parseInt(hex.slice(1, 3), 16));
  syncLed('g', parseInt(hex.slice(3, 5), 16));
  syncLed('b', parseInt(hex.slice(5, 7), 16));
  sendLed();
}

/* 고르면 바로 켠다([적용] 없음, 261222 — 파이보 도구 [기기] 와 같게). 막대를 끄는 동안은 0.12초에 한 번, 마지막 색은 꼭 보낸다 */
let ledT = 0, ledWait = false;
function sendLed() {
  if (ledT) { ledWait = true; return; }
  applyLed();
  ledT = setTimeout(() => { ledT = 0; if (ledWait) { ledWait = false; sendLed(); } }, 120);
}
function pickLed(ch, val) { syncLed(ch, val); sendLed(); }
function applyLed() { fetch(`/led?r=${R}&g=${G}&b=${B}`); devLed(R, G, B); }
function ledOff()   { clearTimeout(ledT); ledT = 0; ledWait = false; syncLed('r', 0); syncLed('g', 0); syncLed('b', 0); fetch('/led_off'); devLed(0, 0, 0); }
function setPreset(r, g, b) { syncLed('r', r); syncLed('g', g); syncLed('b', b); sendLed(); }

/* ── Camera ──────────────────────────────────────────────────*/
let camOn = false, resultInterval = null;

/* 버튼 안의 아이콘은 두고 라벨(span)만 바꾼다. data-key 도 같이 바꿔야 언어 전환이 따라온다 */
function setCamLabel(key) {
  const span = document.querySelector('#btn-cam > span');
  span.setAttribute('data-key', key);
  span.textContent = t(key);
  // [카메라 켜기] 만 꽉 찬 주 동작. 켜진 뒤의 [카메라 끄기] 는 보조 버튼
  document.getElementById('btn-cam').classList.toggle('btn-primary', key === 'cam_on_btn');
}

function toggleCamera() {
  if (camOn) {
    fetch('/camera?d=off');
    camOn = false;
    clearInterval(resultInterval);
    setVisionResult('');
    setCamLabel('cam_on_btn');
    document.getElementById('btn-capture').disabled  = true;
    document.getElementById('cam-ph').textContent    = t('cam_off_msg');
    devSetScreen('ip');                 // 카메라를 끄면 서버가 network_disp(IP 화면)를 다시 띄운다
  } else {
    camOn = true;
    setCamLabel('cam_off_btn');
    document.getElementById('btn-capture').disabled  = false;
    document.getElementById('cam-ph').textContent    = t('cam_streaming');
    devSetScreen('camera');
    if (!NO_RESULT.includes(currentVision)) setVision(currentVision, document.querySelector('.vbtn.active'));   // 켜기 전에 고른 기능의 결과도 받는다
    // 못 켜면(고른 USB 카메라가 빠짐 등) 버튼을 되돌리고 안내한다(261120)
    fetch('/camera?d=on').then((r) => r.json()).then((j) => {
      if (j && j.ok === false && camOn) {
        camOn = false;
        clearInterval(resultInterval);
        setVisionResult('');
        setCamLabel('cam_on_btn');
        document.getElementById('btn-capture').disabled = true;
        document.getElementById('cam-ph').textContent   = t('cam_off_msg');
        devSetScreen('ip');
        if (window.PiboUI) PiboUI.toast(t('cam_on_fail', j.error || ''), 'error');
      }
    }).catch(() => {});
  }
}

/* [카메라] 고르기(261120): 보드 카메라 + 꽂혀 있는 USB 카메라(이름은 카메라가 알려 준 값).
   목록은 [카메라] 탭을 열 때·고르는 칸을 누를 때 새로 묻는다(실행 중에 꽂은 카메라도 잡히게).
   카메라가 켜져 있으면 서버가 새 카메라를 먼저 열어 보고 되면 바꾼다 — 안 되면 원래 카메라 그대로 + 안내 */
var camList = [{ cam: 0, name: '' }], camCur = 0, camShown = '';   // var — applyLang 이 이 줄보다 먼저 불릴 수 있다
function camLabel(c) { return c.cam === 0 ? t('cam_board') : t('cam_usb', c.cam, c.name); }
function paintCams(force) {
  const sel = document.getElementById('cam-sel');
  if (!sel || !camList) return;
  const list = camList.slice();
  if (!list.some((c) => c.cam === camCur)) list.push({ cam: camCur, missing: true });
  const key = JSON.stringify([list, camCur, lang]);
  if (!force && key === camShown) return;   // 바뀐 게 없으면 그대로 둔다(열려 있는 목록이 닫히지 않게)
  camShown = key;
  sel.innerHTML = '';
  list.forEach((c) => {
    const o = document.createElement('option');
    o.value = String(c.cam);
    o.textContent = c.missing ? t('cam_missing', c.cam) : camLabel(c);
    sel.appendChild(o);
  });
  sel.value = String(camCur);
}
async function loadCams() {
  try {
    const j = await (await fetch('/cam_list', { cache: 'no-store' })).json();
    camList = (j.list || camList).filter((c) => c.cam <= 2);   // USB 카메라는 cam1·cam2 두 개까지(블록과 같다)
    camCur = typeof j.cur === 'number' ? j.cur : camCur;
    paintCams();
  } catch (e) { /* 서버가 없으면 그대로 */ }
}
async function selectCam(n) {
  const sel = document.getElementById('cam-sel');
  sel.disabled = true;
  sel.title = t('cam_switching');   // 바꾸는 동안(파이보 도구와 같은 안내, 261124)
  try {
    const j = await (await fetch(`/cam_select?n=${n}`, { cache: 'no-store' })).json();
    if (typeof j.cam === 'number') camCur = j.cam;
    if (!j.ok && window.PiboUI) PiboUI.toast(t('cam_sel_fail', j.error || ''), 'error');
  } catch (e) {
    if (window.PiboUI) PiboUI.toast(t('cam_sel_fail', String(e)), 'error');
  }
  sel.disabled = false;
  sel.title = '';
  paintCams(true);
}
(function initCamSel() {
  const sel = document.getElementById('cam-sel');
  if (!sel) return;
  sel.addEventListener('pointerdown', loadCams);
  sel.addEventListener('focus', loadCams);
  sel.addEventListener('change', () => selectCam(parseInt(sel.value, 10) || 0));
  paintCams(true);
})();

// [모니터 화면에 보기]: JPEG 한 장을 받아 그림 속 화면에 보인다(261102 — 예전 카메라 칸 대신). 앞 그림 주소는 풀어 준다
let captureUrl = '';
async function captureToWeb() {
  const r = await fetch('/capture.jpg', { cache: 'no-store' });
  if (r.status !== 200) return;
  const url = URL.createObjectURL(await r.blob());
  const img = new Image();
  img.onload = () => {
    devPhoto = img; devSetScreen('photo');
    if (captureUrl) URL.revokeObjectURL(captureUrl);
    captureUrl = url;
  };
  img.src = url;
}

/* ── Vision ──────────────────────────────────────────────────*/
let currentVision = 'camera';

function resetVision() {
  currentVision = 'camera';
  fetch('/vision_type?t=camera');
  document.querySelectorAll('.vbtn').forEach(b => b.classList.remove('active'));
  document.querySelector('.vbtn').classList.add('active');
  clearInterval(resultInterval);
  setVisionResult('');
  document.getElementById('marker-row').style.display  = 'none';
  document.getElementById('v_faceid').hidden = true;
}

/* 결과 칸(키트 .pb-result). 빈 결과면 안내 글(data-empty — 흐린 보통 글꼴) */
/* 인식 결과(261222): 기능 이름을 제목으로, 알아본 것을 크게(키트 seeResult — 파이보 도구와 같다). [시각]은 결과가 없어 칸을 숨긴다 */
const NO_RESULT = ['camera','grayscale','canny','edgePreservingFilter','cartoon','sketch_rgb','detail'];   // pose 는 결과가 있다(261216 — 빠져 있어 포즈 인식 결과가 안 보였다)
let visionText = '';
function setVisionResult(text) {
  const v = currentVision, el = document.getElementById('vision-result'), b = document.querySelector('.vbtn.active');
  const first = !visionText && !!text;
  visionText = text || '';
  el.hidden = NO_RESULT.includes(v) || !camOn;
  PiboUI.seeResult(el, { title: t('v_result_of', b ? b.textContent.trim() : ''), text: visionText, rows: ['object', 'hand'].includes(v),
    look: v === 'face_landmark' ? (k) => t('look_' + k) : null, far: (n) => t('look_far', n),
    empty: t('v_result_none'), hint: t(v === 'object' ? 'v_result_hint_obj' : v === 'qr' || v === 'marker' ? 'v_result_hint_code' : 'v_result_hint_me') });
  if (first && !el.hidden && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });   // 결과가 처음 나오면 칸이 커진다(태블릿)
}

var paintVision = () => setVisionResult(visionText);   // var — applyLang 이 이 줄보다 먼저 불릴 수 있다

function setVision(type, btn) {
  currentVision = type;
  document.querySelectorAll('.vbtn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const ml = document.getElementById('marker-len').value || 5;
  document.getElementById('marker-row').style.display = type === 'marker' ? 'flex' : 'none';
  document.getElementById('v_faceid').hidden = type !== 'face_id';
  if (type === 'face_id') faceLoad();
  fetch(`/vision_type?t=${type}&ml=${ml}`);
  clearInterval(resultInterval);
  setVisionResult('');
  if (!NO_RESULT.includes(type)) {
    const vr = document.getElementById('vision-result');
    if (!vr.hidden && vr.scrollIntoView) vr.scrollIntoView({ block: 'nearest' });   // 태블릿에서는 결과 칸이 화면 아래에 있다
    resultInterval = setInterval(() => {
      fetch('/vision_result').then(r => r.json()).then(d => { if (currentVision === type) setVisionResult(d.result); }).catch(() => {});
    }, 500);
  }
}

/* ── 얼굴 구분(261113) — 파이보 도구와 같은 REST(/face/*). 등록은 지금 카메라 그림으로 한다.
   얼굴 정보는 /home/pi/code/facedb 라 IDE 블록 [얼굴 사전 불러오기](code · facedb)가 그대로 불러 쓴다 */
const face = { names: [], busy: false };

// 목록 접기(261113): 평소엔 '등록한 얼굴 · N명' 한 줄. 펼침 상태는 브라우저에 기억한다.
// 내보내기·가져오기·모두 지우기는 '⋯' 메뉴, 긴 안내는 '?' 를 눌러 펼친다(태블릿엔 마우스 올리기가 없다)
const fFold = document.getElementById('face_fold'), fList = document.getElementById('face_list');
const fNote = document.getElementById('face_note'), fHelp = document.getElementById('face_help_bt');
const fMenuBt = document.getElementById('face_menu_bt'), fMenu = document.getElementById('face_menu');
const setFold = (v) => {
  fList.hidden = !v; fFold.setAttribute('aria-expanded', v ? 'true' : 'false');
  try { localStorage.setItem('pibo_face_list', v ? '1' : '0'); } catch (e) {}
};
let foldInit = false;
try { foldInit = localStorage.getItem('pibo_face_list') === '1'; } catch (e) {}
setFold(foldInit);
fFold.addEventListener('click', () => setFold(fList.hidden));
fHelp.addEventListener('click', () => { fNote.hidden = !fNote.hidden; fHelp.setAttribute('aria-expanded', fNote.hidden ? 'false' : 'true'); });
const closeMenu = () => { fMenu.hidden = true; fMenuBt.setAttribute('aria-expanded', 'false'); };
fMenuBt.addEventListener('click', (e) => { e.stopPropagation(); fMenu.hidden = !fMenu.hidden; fMenuBt.setAttribute('aria-expanded', fMenu.hidden ? 'false' : 'true'); });
fMenu.addEventListener('click', () => closeMenu());
document.addEventListener('click', (e) => { if (!fMenu.hidden && !fMenu.contains(e.target)) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !fMenu.hidden) closeMenu(); });
function faceConfirm(msg, opts) {
  if (window.PiboUI && PiboUI.confirm) return PiboUI.confirm(msg, opts);   // 확인창 한 벌(키트, 261215). 아래는 키트가 없을 때만
  return new Promise((resolve) => {
    const pop = document.getElementById('confirmPopup');
    document.getElementById('confirmMessageElement').textContent = msg;
    pop.hidden = false;
    const done = (v) => { pop.hidden = true; ok.onclick = no.onclick = null; resolve(v); };
    const ok = document.getElementById('confirmOkBtn'), no = document.getElementById('confirmCancelBtn');
    ok.onclick = () => done(true); no.onclick = () => done(false);
    no.focus();
  });
}
function faceMsg(key, kind, ...args) {
  const el = document.getElementById('face_msg');
  el.textContent = key ? t(key, ...args) : '';
  el.dataset.kind = kind || '';
}
function paintFace() {
  const ul = document.getElementById('face_list');
  ul.textContent = '';
  if (!face.names.length) {
    const li = document.createElement('li'); li.className = 'v-faceid__empty'; li.textContent = t('face_empty');
    ul.appendChild(li);
  }
  face.names.forEach(({ name, count }) => {
    const li = document.createElement('li');
    const nm = document.createElement('span'); nm.className = 'v-faceid__name'; nm.textContent = name;
    nm.addEventListener('click', () => { document.getElementById('face_name').value = name; });
    const ct = document.createElement('span'); ct.className = 'v-faceid__count'; ct.textContent = t('face_count', count);
    const del = document.createElement('button'); del.type = 'button'; del.className = 'v-faceid__del';
    del.title = t('face_delete', name); del.setAttribute('aria-label', del.title);
    del.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    del.addEventListener('click', async () => {
      if (await faceConfirm(t('face_confirm_delete', name), { danger: true })) faceCall('/face/delete', { name });
    });
    li.append(nm, ct, del);
    ul.appendChild(li);
  });
  document.getElementById('face_clear_bt').disabled = !face.names.length;
  document.getElementById('face_export_bt').classList.toggle('is-disabled', !face.names.length);
  document.getElementById('face_train_bt').disabled = face.busy;
  document.getElementById('face_n').textContent = t('face_people', face.names.length);
  fHelp.title = t('face_help'); fHelp.setAttribute('aria-label', fHelp.title);
  fMenuBt.title = t('face_more'); fMenuBt.setAttribute('aria-label', fMenuBt.title);
}
async function faceCall(url, body, raw) {
  face.busy = true; paintFace();
  try {
    const res = await fetch(url, body === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: raw ? body : JSON.stringify(body),
    });
    const r = await res.json();
    face.names = r.names || [];
    if (typeof r.threshold === 'number' && !thDrag) { thIn.value = r.threshold; showTh(r.threshold); }
    if (r.msg) faceMsg(r.msg, r.ok ? 'ok' : 'err', r.count, r.name);
    else if (r.error) faceMsg('face_err_db', 'err', r.error);
    else if (r.ok) faceMsg('');
    return r;
  } catch (e) {
    faceMsg('face_err_net', 'err');
    return {};
  } finally {
    face.busy = false; paintFace();
  }
}
// 기준(261113): 낮출수록 엄격(같은 사람도 '?' 가 되기 쉽다), 올릴수록 느슨(다른 사람을 잘못 알아보기 쉽다). 놓을 때 보낸다
const thIn = document.getElementById('face_th'), thVal = document.getElementById('face_th_val');
let thDrag = false;
const showTh = (v) => { thVal.textContent = Number(v).toFixed(2); };
thIn.addEventListener('input', () => { thDrag = true; showTh(thIn.value); });
thIn.addEventListener('change', () => { thDrag = false; faceCall('/face/threshold', { value: Number(thIn.value) }); });
function faceLoad() { return faceCall('/face/list'); }
async function faceTrain() {
  const inp = document.getElementById('face_name');
  const name = inp.value.trim();
  if (!name) { faceMsg('face_err_name', 'err'); inp.focus(); return; }
  await faceCall('/face/train', { name });
}
async function faceClear() {
  if (await faceConfirm(t('face_confirm_clear'), { danger: true })) faceCall('/face/delete', { name: '*' });
}
document.getElementById('face_name').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); faceTrain(); }
});
document.getElementById('face_import_bt').addEventListener('click', () => document.getElementById('face_import_file').click());
document.getElementById('face_clear_bt').addEventListener('click', faceClear);
document.getElementById('face_export_bt').addEventListener('click', (e) => {
  if (!face.names.length) { e.preventDefault(); faceMsg('face_empty', 'err'); }
});
document.getElementById('face_import_file').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (face.names.length && !(await faceConfirm(t('face_confirm_import')))) return;
  faceCall('/face/import', await f.text(), true);
});
paintFace();

function updateMarkerLen() {
  fetch(`/vision_type?t=marker&ml=${document.getElementById('marker-len').value}`);
}

/* ── 상태 글자(261130) — 버튼 줄 오른쪽 작은 글자. 쉴 때('대기 중')는 비워 두고, 다 됐다는 글은 4초 뒤 지운다.
   키를 기억해 언어를 바꾸면 다시 그린다. kind: busy | ok | err */
const stState = {};
function setSt(id, key, kind, detail) {
  clearTimeout((stState[id] || {}).timer);
  const st = stState[id] = key ? { key, kind: kind || '', detail: detail || '' } : {};
  if (key && kind === 'ok') st.timer = setTimeout(() => setSt(id, null), 4000);
  paintSt(id);
}
function paintSt(id) {
  const el = document.getElementById(id), st = stState[id];
  if (!el) return;
  el.textContent = st && st.key ? (st.kind === 'err' && !T[st.key] ? t('error_prefix') : '') + t(st.key) + (st.detail || '') : '';
  el.dataset.kind = (st && st.kind) || '';
}

/* ── TTS ─────────────────────────────────────────────────────*/
let selectedVoice = 'm1';   // 처음 값은 아래에서 기본 목소리(대문 [설정])로 바꾼다

function setVoice(v, btn) {
  selectedVoice = v;
  document.querySelectorAll('.voice-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (window.devVoice) devVoice();
}
// 처음 고른 목소리는 기본 목소리(대문 [설정], 261215). 여기서 바꾸면 이 화면에서는 바꾼 목소리
if (window.PiboUI && PiboUI.defaultVoice) PiboUI.defaultVoice().then((v) => {
  const b = Array.from(document.querySelectorAll('.voice-btn')).find((x) => (x.getAttribute('onclick') || '').indexOf("'" + v + "'") >= 0);
  if (b) setVoice(v, b);
});

// 개발자 스타일(261222, 사용자 승인 시안) — 목소리는 목록에서, 아래에 파형(마이크가 있는 보드만)·같은 일을 하는 코드(키트 devSpeech)
function initDevSpeech(mic) {
  const tab = document.getElementById('tab-tts');
  if (!(window.PiboUI && PiboUI.isDev()) || tab.classList.contains('is-dev')) return;
  tab.classList.add('is-dev');
  tab.classList.toggle('no-mic', !mic);
  const btns = Array.from(document.querySelectorAll('.voice-btn')), id = (b) => b.getAttribute('onclick').match(/'(\w+)'/)[1];
  const row = document.createElement('div'); row.className = 'sd-row';
  row.innerHTML = '<label class="sd-l" for="dev-voice">voice</label><select id="dev-voice"></select><span class="sd-l">volume</span><output></output>';
  const ta = document.getElementById('tts-text'); ta.after(row);
  const sel = row.querySelector('select');
  const fill = () => {
    sel.innerHTML = '';
    btns.forEach((b) => { const o = document.createElement('option'), v = id(b), n = b.querySelector('span').textContent; o.value = v; o.textContent = v === 'espeak' ? n : `${v} · ${n}`; sel.appendChild(o); });
    sel.value = selectedVoice;
  };
  fill();
  const dv = PiboUI.devSpeech({ root: tab, text: () => ta.value, voice: () => selectedVoice, mic: () => mic,
    volume: (v) => { row.querySelector('output').textContent = `${v} (${t('vol_default')})`; } });
  sel.addEventListener('change', () => { const b = btns.find((x) => id(x) === sel.value); if (b) b.click(); });
  ta.addEventListener('input', dv.code);
  window.devVoice = () => { sel.value = selectedVoice; dv.code(); };
  window.devWave = dv.wave;
  const ls = document.getElementById('language') || document.getElementById('lang_sel');
  if (ls) ls.addEventListener('change', () => setTimeout(() => { fill(); dv.draw(); }, 0));
}

async function speakTTS() {
  const text = document.getElementById('tts-text').value.trim();
  if (!text) return;
  const ttsBtn = document.getElementById('tts-btn');
  ttsBtn.disabled = true;
  setSt('tts-status', 'tts_speaking', 'busy');
  ttsStopped = false;
  const no = devSay(text);
  const res = await fetch(`/tts?text=${encodeURIComponent(text)}&voice=${selectedVoice}`).then(r => r.json()).catch(() => ({ ok: false }));
  devSayEnd(no);
  if (ttsStopped) { /* [정지]가 이미 '멈췄어요' 를 띄웠다 — '다 말했어요' 로 덮지 않는다(261216) */ }
  else if (res.ok) setSt('tts-status', 'tts_done', 'ok'); else setSt('tts-status', res.error || 'net_fail', 'err');
  ttsBtn.disabled = false;
}

let ttsStopped = false;
function stopTTS() {
  ttsStopped = true;
  fetch('/tts_stop');
  devSayEnd();
  setSt('tts-status', 'tts_stopped', 'ok');
}

/* ── 듣기·녹음 (261130) ──────────────────────────────────────
   마이크가 있는 보드만(/mic_info) 카드를 보인다. 받아쓰기와 녹음은 같은 마이크라 하나가 도는 동안 다른 것을 잠근다.
   상태 줄은 키를 기억해 두었다가 언어를 바꾸면 다시 그린다 */
let sttText = '';
const MIC_ST = { stt: 'stt-status', rec: 'rec-status' };
function setMicSt(which, key, kind) { setSt(MIC_ST[which], key, kind === 'load' ? 'busy' : kind); }
function paintMic() {
  paintSt('stt-status'); paintSt('rec-status');
  const ri = document.getElementById('rec-sec');
  if (ri) ri.setAttribute('aria-label', t('rec_sec_aria'));
}
function micBusy(on) {
  ['stt-btn', 'rec-btn', 'rec-replay'].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = on; });
}
async function initMic() {
  const info = await fetch('/mic_info').then(r => r.json()).catch(() => null);
  const has = !!(info && info.mic);
  document.getElementById('listen-card').hidden = !has;
  document.getElementById('listen-none').hidden = !info || has;   // 답이 없으면(옛 도구) 아무것도 안 보인다
  window.micReady = info && info.stt_ready;
  initDevSpeech(has);
}
async function listenSTT() {
  micBusy(true);
  if (!window.micReady) {
    setMicSt('stt', 'stt_loading', 'load');
    const w = await fetch('/stt_warm').then(r => r.json()).catch(() => ({ ok: false }));
    if (!w.ok) { setMicSt('stt', w.error || 'stt_error', 'err'); micBusy(false); return; }
    window.micReady = true;
  }
  setMicSt('stt', 'stt_listening', 'load');
  const res = await fetch('/stt?sec=10').then(r => r.json()).catch(() => ({ ok: false }));
  micBusy(false);
  if (window.devWave && res.wave) devWave(res.wave);
  if (!res.ok) { setMicSt('stt', res.error || 'stt_error', 'err'); return; }
  sttText = res.text || '';
  if (!sttText) { setMicSt('stt', 'stt_none', 'err'); return; }
  const box = document.getElementById('stt-result');
  box.textContent = sttText;
  box.removeAttribute('data-empty');
  document.getElementById('stt-to-tts').disabled = false;
  setMicSt('stt', 'stt_done', 'ok');
}
function sttToTts() {
  if (!sttText) return;
  const ta = document.getElementById('tts-text');
  ta.value = sttText.slice(0, 200);
  ta.focus();
}
async function recordMic() {
  const sec = Number(document.getElementById('rec-sec').value);
  if (!(sec >= 1 && sec <= 30) || Math.round(sec) !== sec) { setMicSt('rec', 'audio_input_error', 'err'); return; }
  micBusy(true);
  setMicSt('rec', 'recording', 'load');
  const res = await fetch(`/record?sec=${sec}`).then(r => r.json()).catch(() => ({ ok: false }));
  micBusy(false);
  if (window.devWave && res.wave) devWave(res.wave);
  setMicSt('rec', res.ok ? 'record_done' : (res.error || 'record_error'), res.ok ? 'ok' : 'err');
}
async function replayMic() {
  const res = await fetch('/record_replay').then(r => r.json()).catch(() => ({ ok: false }));
  if (!res.ok) setMicSt('rec', res.error || 'record_error', 'err');
}

/* ── LCD ─────────────────────────────────────────────────────*/
function hexToRgb(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16)
  };
}

function updateLcdPreview() {
  const ctx    = lcdCanvas.getContext('2d');
  const text   = document.getElementById('lcd-text').value;
  const size   = parseInt(document.getElementById('lcd-size').value) || 24;
  const x      = parseInt(document.getElementById('lcd-x').value)    || 0;
  const y      = parseInt(document.getElementById('lcd-y').value)    || 0;
  const fg     = document.getElementById('lcd-fg').value;
  const bg     = document.getElementById('lcd-bg').value;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 240, 320);
  ctx.fillStyle    = fg;
  ctx.font         = `${size}px "Noto Sans KR", sans-serif`;
  ctx.textBaseline = 'top';

  text.split(/\\n|\n/).forEach((line, i) => {
    ctx.fillText(line, x, y + i * (size + 4));
  });
  if (curTab === 'lcd') devDraw();
}
/* [화면] 탭 입력을 고치면 '보내기 전' 으로 */
['lcd-text', 'lcd-size', 'lcd-x', 'lcd-y', 'lcd-fg', 'lcd-bg'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => { lcdDirty = true; devDraw(); });
});

async function sendLcdText() {
  const text = document.getElementById('lcd-text').value;
  const size = parseInt(document.getElementById('lcd-size').value) || 24;
  const x    = parseInt(document.getElementById('lcd-x').value)    || 0;
  const y    = parseInt(document.getElementById('lcd-y').value)    || 0;
  const fg   = hexToRgb(document.getElementById('lcd-fg').value);
  const bg   = hexToRgb(document.getElementById('lcd-bg').value);

  setSt('lcd-status', 'lcd_sending', 'busy');

  const encodedText = encodeURIComponent(text.replace(/\\n/g, '\n'));
  const url =
    `/oled_text?text=${encodedText}&x=${x}&y=${y}&size=${size}` +
    `&r=${fg.r}&g=${fg.g}&b=${fg.b}&bg_r=${bg.r}&bg_g=${bg.g}&bg_b=${bg.b}`;

  const res = await fetch(url).then(r => r.json()).catch(() => ({ ok: false, error: 'net_fail' }));   // 연결이 끊겨도 '보내는 중…' 에 멈추지 않게(261126)
  if (res.ok) {
    updateLcdPreview();
    sentCanvas.getContext('2d').drawImage(lcdCanvas, 0, 0);
    lcdDirty = false; devSetScreen('text');
  }
  if (res.ok) setSt('lcd-status', 'lcd_done', 'ok'); else setSt('lcd-status', res.error || 'net_fail', 'err');
}

async function clearLcd() {
  const bg = hexToRgb(document.getElementById('lcd-bg').value);
  setSt('lcd-status', 'lcd_clearing', 'busy');
  const res = await fetch(`/oled_clear?bg_r=${bg.r}&bg_g=${bg.g}&bg_b=${bg.b}`).then(r => r.json()).catch(() => ({ ok: false, error: 'net_fail' }));   // 연결이 끊겨도 '보내는 중…' 에 멈추지 않게(261126)
  if (res.ok) { devClearBg = document.getElementById('lcd-bg').value; lcdDirty = false; devSetScreen('clear'); }
  if (res.ok) setSt('lcd-status', 'lcd_cleared', 'ok'); else setSt('lcd-status', res.error || 'net_fail', 'err');
  updateLcdPreview();
}

async function resetOled() {
  setSt('oled-reset-status', 'lcd_resetting', 'busy');
  const res = await fetch('/oled_reset').then(r => r.json()).catch(() => ({ ok: false, error: 'net_fail' }));   // 연결이 끊겨도 '보내는 중…' 에 멈추지 않게(261126)
  if (res.ok) { lcdDirty = false; devSetScreen('ip'); }
  if (res.ok) setSt('oled-reset-status', 'lcd_reset_done', 'ok'); else setSt('oled-reset-status', res.error || 'net_fail', 'err');
}

/* 브라우저 탭을 바꾸거나 태블릿 화면이 꺼져도 카메라를 끈다(261001). 돌아와서 다시 켜려면 [카메라 켜기] */
document.addEventListener('visibilitychange', () => {
  if (document.hidden && camOn) toggleCamera();
});

/* ── Cleanup on leave ────────────────────────────────────────*/
window.addEventListener('beforeunload', () => {
  fetch('/camera?d=off', { keepalive: true });
  fetch('/led_off',      { keepalive: true });
  fetch(`http://${location.hostname}/tools?enable=off`, { keepalive: true }).catch(() => {});
});

/* ── 상단바: 처음 화면 · 화면 밝기 (260924 v2) ──────────────────────
   처음 화면: 키트(data-pb-home)가 대문(/)으로 보낸다(261123). beforeunload 가 서비스를 끈다.
   밝기: 쿠키 pibo_theme (PiboUI.setTheme). IDE·분류기와 같은 값을 쓴다 */
const THEMES = ['light', 'soft', 'dark'];   // 키트(pibo-ui.js)·IDE 와 같은 순서
function syncThemeLabel() {
  const cur = document.documentElement.getAttribute('data-theme') || 'soft';
  const lbl = document.getElementById('theme_lbl');
  if (lbl) lbl.textContent = t('theme_' + cur);
  const ic = document.querySelector('#theme_bt > i');
  if (ic) ic.className = 'fa-solid ' + ({ light: 'fa-sun', soft: 'fa-circle-half-stroke', dark: 'fa-moon' }[cur] || 'fa-circle-half-stroke');
}
document.getElementById('theme_bt').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') || 'soft';
  const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
  PiboUI.setTheme(next);
  document.documentElement.setAttribute('data-theme', next);
  syncThemeLabel();
});

/* ── 서비스 꺼짐 ──────────────────────────────────────────────
   다른 도구를 켜거나 IDE 에서 코드를 실행하면 tools.service 가 꺼진다. /health 가 두 번 연속
   실패하면 배너로 알리고 [다시 켜기] 를 준다(launch.html 로 다시 연다). 살아나면 배너를 닫는다 */
/* 상단바 연결 칩(키트 .pb-conn — 파이보 도구의 '로봇 연결됨' 과 같은 모양). /health 가 답하면 연결됨 */
let connOk = false;
function syncConn() {
  const c = document.getElementById('conn_chip');
  if (!c) return;
  c.dataset.state = connOk ? 'on' : 'off';
  c.dataset.label = t(connOk ? 'conn_ready' : 'conn_wait');
}
(function watchHealth() {
  let fails = 0, shown = false;
  async function tick() {
    let ok = false;
    try {
      const c = new AbortController(); const tm = setTimeout(() => c.abort(), 3000);
      ok = (await fetch('/health', { cache: 'no-store', signal: c.signal })).ok;
      clearTimeout(tm);
    } catch (e) { ok = false; }
    if (ok || fails >= 1) { connOk = ok; syncConn(); }   // 한 번 실패는 넘긴다(배너와 같은 기준)
    if (ok) {
      fails = 0;
      if (shown) { PiboUI.hideBanner('svc'); shown = false; }
    } else if (++fails >= 2 && !shown) {
      shown = true;
      PiboUI.banner('svc', {
        text: PiboUI.text('svc_stopped'), kind: 'warn',
        actions: [
          { label: PiboUI.text('restart'), primary: true, onClick: () => PiboUI.restartSelf('tools') },
          { label: PiboUI.text('home'), onClick: () => PiboUI.goHome() }
        ]
      });
    }
  }
  setInterval(tick, 5000);
  tick();
})();

/* ── Init ────────────────────────────────────────────────────*/
document.addEventListener('DOMContentLoaded', () => {
  applyLang();
  markSwatch();
  initMic();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (devScreen !== 'text') devDraw(); });
});
/* ── [화면] 좌표(261130) ─────────────────────────────────────────
   그림 속 화면 위에서 마우스를 움직이면 바깥 위 눈금 줄에 X, 왼쪽 눈금 줄에 Y(화면 240x320 기준). 화면 안에는 아무것도 그리지 않는다.
   누르면 그 자리를 [X 위치]·[Y 위치] 칸에 넣는다 */
(function () {
  const cv = document.getElementById('dev-screen'), ax = document.getElementById('dev-axis');
  if (!cv || !ax) return;
  const px = document.getElementById('dev-pos-x'), py = document.getElementById('dev-pos-y');
  const at = (e) => {
    const r = cv.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    return { r, fx, fy, x: Math.min(239, Math.round(fx * 240)), y: Math.min(319, Math.round(fy * 320)) };
  };
  cv.addEventListener('pointermove', (e) => {
    if (curTab !== 'lcd') return;
    const p = at(e), a = ax.getBoundingClientRect();
    px.textContent = 'X ' + p.x; py.textContent = 'Y ' + p.y; px.hidden = py.hidden = false;
    px.style.left = (p.r.left - a.left + p.fx * p.r.width) + 'px';
    py.style.top = (p.r.top - a.top + p.fy * p.r.height) + 'px';
  });
  cv.addEventListener('pointerleave', () => { px.hidden = py.hidden = true; });
  cv.addEventListener('click', (e) => {
    if (curTab !== 'lcd') return;
    const p = at(e);
    const ix = document.getElementById('lcd-x'), iy = document.getElementById('lcd-y');
    ix.value = Math.min(+ix.max || 239, p.x); iy.value = Math.min(+iy.max || 319, p.y);
    updateLcdPreview();
  });
})();
