/* ==========================================================================
   Pibo UI Kit — 동작  (openpibo-os.pibo / .pibrain 공용)

   빌드 없음. pibo-ui.css 와 짝이다.

     <script src="../static/pibo-ui.js?ver=YYMMDDvN"></script>

   하는 일
     1) 셸   : .pb-resizer 드래그로 패널 폭 조절 + 기억, [data-toggle-pane] 접기/펴기
     2) 알림 : PiboUI.toast(text, kind)          화면 아래에서 잠깐 뜨는 알림
     3) 배너 : PiboUI.banner(id, {...}) / hideBanner(id)   헤더 바로 아래 고정 안내
     4) 연결 : PiboUI.watchSocket(socket, opts)  socket.io 가 끊기면 배너
     5) 서비스: PiboUI.enterService(svc, go)    대문(/)에서 같은 탭으로 들어간다(대기 페이지 launch.html)
              PiboUI.goHome()                    대문(/)으로 — 상단바 [처음 화면](data-pb-home)이 부른다
     6) 버튼 : PiboUI.busy(el, on)               아이콘만 스피너로. 라벨·크기는 그대로
     7) 화면 : 도구·분류기는 body.pb-v2 층(예전 v1 화면은 260929 에 지웠다). IDE 는 자체 CSS(body.v2-app)
     8) 밝기 : PiboUI.setTheme('light'|'soft'|'dark') → html[data-theme] + 쿠키 pibo_theme
     9) 사용권: 로봇 하나에 화면 하나(261129) — 앱 화면이 열리면 IDE /lease 에 묻고, 끊기면 종료 페이지로. PiboUI.leaseAsk · onKicked

   원본은 design/pibo-ui.js 하나뿐이다. static/ 쪽 사본은 design/sync.sh 가 만든다.
   ========================================================================== */
(function () {
  'use strict';

  /* ── 문자열 ──────────────────────────────────────────────────────────────
     키트가 직접 띄우는 문장만 여기 둔다. 앱 문장은 각 앱의 ko2en.js 에 있다.
     언어는 앱의 전역 `lang`(ko2en.js 가 선언) → localStorage → 브라우저 순. */
  var TEXT = {
    conn_lost:     { ko: '로봇과 연결이 끊겼어요. 다시 연결하는 중…', en: 'Connection lost. Reconnecting…' },
    conn_back:     { ko: '다시 연결됐어요.', en: 'Reconnected.' },
    // 도구·분류기·대화가 같이 쓴다(파이보·PiBrain 공통이라 제품 이름을 넣지 않는다)
    svc_stopped:   { ko: '이 앱이 꺼졌어요. 처음 화면에서 다른 앱을 켜거나 코딩에서 코드를 실행하면 꺼져요.',
                     en: 'This app has stopped. It stops when another app is opened from Home, or when code runs.' },
    restart:       { ko: '다시 켜기', en: 'Restart' },
    restarting:    { ko: '다시 켜는 중… 이 화면의 내용은 그대로 둬요.', en: 'Restarting… Your work on this page is kept.' },
    restart_fail:  { ko: '다시 켜지 못했어요. 잠시 뒤 다시 해 보세요.', en: 'Could not restart. Try again in a moment.' },
    retry:         { ko: '다시 시도', en: 'Try again' },
    fs_tap:        { ko: '화면을 한 번 누르면 전체화면으로 돌아가요.', en: 'Tap the screen once to return to full screen.' },
    scr_tip:       { ko: '로봇 화면을 처음(IP)으로', en: 'Reset the robot screen (IP)' },
    help:          { ko: '사용법', en: 'How to' },
    help_title:    { ko: '이 화면에서 할 수 있는 것', en: 'What you can do here' },
    help_more:     { ko: '도움말에서 더 보기', en: 'More in Help' },
    scr_done:      { ko: '로봇 화면을 처음으로 돌렸어요.', en: 'The robot screen is reset.' },
    scr_fail:      { ko: '로봇 화면을 돌리지 못했어요.', en: 'Could not reset the robot screen.' },
    home:          { ko: '처음 화면', en: 'Home' },
    // 한 로봇 한 사용자(261129)
    lease_title:   { ko: '다른 곳에서 쓰고 있어요', en: 'In use somewhere else' },
    lease_busy:    { ko: '{0}에서 ‘{1}’ 사용 중이에요.', en: '{1} is open on {0}.' },
    lease_note:    { ko: '끊고 여기서 쓰면 그쪽 화면은 종료돼요. 그쪽에서 저장하지 않은 작업은 사라질 수 있어요.',
                     en: 'If you take over here, that screen will close. Unsaved work there may be lost.' },
    lease_take:    { ko: '끊고 여기서 쓰기', en: 'Take over here' },
    lease_cancel:  { ko: '취소', en: 'Cancel' },
    cf_ok:         { ko: '확인', en: 'OK' },
    leave_q:       { ko: '저장하지 않은 내용이 있어요. 이 화면을 나갈까요?', en: 'You have unsaved changes. Leave this page?' },
    leave_go:      { ko: '나가기', en: 'Leave' },
    cf_cancel:     { ko: '취소', en: 'Cancel' },
    cf_delete:     { ko: '지우기', en: 'Delete' },
    cf_clear:      { ko: '비우기', en: 'Clear' },
    lease_other:   { ko: '다른 기기(.{0})', en: 'another device (.{0})' },
    lease_otherx:  { ko: '다른 기기', en: 'another device' },
    lease_same:    { ko: '이 기기의 다른 창', en: 'another window on this device' }
  };
  function curLang() {
    try { if (typeof lang !== 'undefined' && lang) return lang; } catch (e) { /* 앱에 lang 없음 */ }
    try { var s = localStorage.getItem('language'); if (s) return s; } catch (e) { /* 사생활 모드 */ }
    return (navigator.language || 'en').indexOf('ko') === 0 ? 'ko' : 'en';
  }
  /* ── 화면 ───────────────────────────────────────────────────────────────
     화면은 하나다(시안 B). 예전 화면(v1)과 ?ui= · 쿠키 pibo_ui 전환은 260929 에 지웠다.
     v2 전용 화면(body.v2-app: IDE)은 자체 CSS 를 쓰므로 pb-v2 층을 얹지 않는다.
     body.pb-plain(체험 앱, 261028)도 얹지 않는다 — 그 층의 '앱 버튼' 규칙이 카드·큰 버튼 색을 덮는다. 상단바·밝기 버튼은 그대로 */
  var UI = 'v2';   // PiboUI.ui 로 내보내던 값. 바깥 코드가 볼 수 있어 이름만 남겨 둔다
  if (document.body && !document.body.classList.contains('v2-app') && !document.body.classList.contains('pb-plain')) {
    document.body.classList.add('pb-v2');
  }

  /* ── 화면 밝기 (v2) ────────────────────────────────────────────────────
     흰 바탕이 오래된 노트북 패널에서 눈부시다는 현장 의견으로 넣었다. 기본은 soft(옅은 회색).
     쿠키라서 IDE 에서 고르면 도구·분류기도 같이 바뀐다. 고른 적 없으면 soft(OS 설정과 무관).
     v2 IDE 는 <head> 의 짧은 스크립트가 같은 규칙으로 먼저 정한다(첫 페인트 번쩍임 방지). */
  var THEMES = ['light', 'soft', 'dark'];
  function getTheme() {
    var m = null;
    try { m = document.cookie.match(/(?:^|;\s*)pibo_theme=(light|soft|dark)/); } catch (e) { /* 무시 */ }
    return m ? m[1] : 'soft';   // 고른 적 없으면 늘 부드럽게(OS 어두운 모드를 따르지 않는다, 260929)
  }
  function setTheme(t) {
    if (THEMES.indexOf(t) < 0) return;
    try { document.cookie = 'pibo_theme=' + t + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) { /* 무시 */ }
    document.documentElement.setAttribute('data-theme', t);
    syncThemeButtons();
    try { window.dispatchEvent(new CustomEvent('pibo-theme', { detail: t })); } catch (e) { /* 무시 */ }
  }
  /* 화면 스타일(261126) — 학습지(기본) · 개발자. 값은 로봇에 저장되고(IDE POST /ui_style) 쿠키 pibo_style 로 온다.
     각 화면 첫머리 스크립트가 붙이므로 여기서는 바꿀 때만 쓴다(대문 [설정]) */
  function getStyle() {
    try { return /(?:^|;\s*)pibo_style=dev(?:;|$)/.test(document.cookie) ? 'dev' : 'paper'; } catch (e) { return 'paper'; }
  }
  function setStyle(s) {
    s = s === 'dev' ? 'dev' : 'paper';
    try { document.cookie = 'pibo_style=' + s + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) { /* 무시 */ }
    if (s === 'dev') document.documentElement.setAttribute('data-style', 'dev');
    else document.documentElement.removeAttribute('data-style');
    try { window.dispatchEvent(new CustomEvent('pibo-style', { detail: s })); } catch (e) { /* 무시 */ }
  }
  var THEME_ICON = { light: 'fa-sun', soft: 'fa-circle-half-stroke', dark: 'fa-moon' };
  var THEME_TEXT = { light: { ko: '밝게', en: 'Light' }, soft: { ko: '부드럽게', en: 'Soft' }, dark: { ko: '어둡게', en: 'Dark' } };
  function syncThemeButtons() {
    var t = document.documentElement.getAttribute('data-theme') || 'soft';
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-set]'), function (b) {
      b.setAttribute('aria-checked', b.getAttribute('data-theme-set') === t ? 'true' : 'false');
    });
    var cyc = document.getElementById('pb_theme_bt');
    if (cyc) {
      var L = curLang() === 'ko' ? 'ko' : 'en';
      cyc.firstChild.className = 'fa-solid ' + THEME_ICON[t];
      cyc.lastChild.textContent = THEME_TEXT[t][L];
      cyc.title = THEME_TEXT[t][L];
    }
  }
  document.documentElement.setAttribute('data-theme', getTheme());
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-set]');
    if (b) setTheme(b.getAttribute('data-theme-set'));
  });
  /* 모든 앱(IDE 포함, 261123) 헤더에 밝기 버튼을 하나 끼운다 — 언어 select 바로 앞. 누를 때마다 밝게 → 부드럽게 → 어둡게 */
  function addThemeButton() {
    var bar = document.querySelector('.pb-header .pb-iconbar');
    if (!bar || document.getElementById('pb_theme_bt')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pb-iconbtn'; b.id = 'pb_theme_bt';
    b.innerHTML = '<i></i><span class="pb-iconbtn__label"></span>';
    b.addEventListener('click', function () {
      var t = document.documentElement.getAttribute('data-theme') || 'soft';
      setTheme(THEMES[(THEMES.indexOf(t) + 1) % THEMES.length]);
    });
    var lang = document.getElementById('language');
    bar.insertBefore(b, lang && lang.parentNode === bar ? lang : null);
    syncThemeButtons();
    if (lang) lang.addEventListener('change', function () { setTimeout(syncThemeButtons, 0); });
  }

  function tr(key, a, b) {
    var e = TEXT[key]; if (!e) return key;
    var v = e[curLang()] || e.en;
    return a == null ? v : v.replace('{0}', a).replace('{1}', b == null ? '' : b);
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ── 셸: 패널 폭 ────────────────────────────────────────────────────── */
  var KEY = 'pibo_panes';
  var MIN = 160;          // data-min 이 없을 때 패널 최소 폭
  var MIN_GROW = 320;     // 가운데(늘어나는) 패널이 지켜야 할 최소 폭

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 사생활 보호 모드 */ }
  }
  /* 패널 폭은 CSS 변수로 둔다. 앱 CSS 가 flex-basis 로 받아 쓴다:
       #result_en { flex: 0 0 var(--pane-term); }                              */
  function applyWidth(name, px) {
    document.documentElement.style.setProperty('--pane-' + name, px + 'px');
  }
  /* Blockly 의 svgResize 가 window.onresize 에 물려 있어서 그걸 그대로 탄다 */
  function fireResize() {
    window.dispatchEvent(new Event('resize'));
  }

  function initShell() {
    var saved = load();
    Object.keys(saved).forEach(function (k) { applyWidth(k, saved[k]); });

    Array.prototype.forEach.call(document.querySelectorAll('.pb-resizer'), function (bar) {
      var name = bar.getAttribute('data-pane');                // --pane-<name>
      var side = bar.getAttribute('data-side') || 'left';      // 어느 쪽 패널을 키우나
      if (!name) return;
      var target = document.getElementById(bar.getAttribute('data-target') || '');
      // 패널마다 최소 폭이 다르다. 버튼이 한 줄에 들어가는 폭 밑으로는 못 줄인다
      var minW = parseInt(bar.getAttribute('data-min'), 10) || MIN;
      var startX = 0, startW = 0, raf = 0;

      function onMove(e) {
        var x = (e.touches ? e.touches[0].clientX : e.clientX);
        var w = startW + (side === 'left' ? (x - startX) : (startX - x));
        // 가운데 패널이 너무 좁아지지 않게 막는다
        var panes = bar.parentNode;
        var room = panes ? panes.getBoundingClientRect().width : window.innerWidth;
        var others = 0;
        Array.prototype.forEach.call(panes.children, function (ch) {
          if (ch !== target && ch.classList && ch.classList.contains('pb-pane') &&
              !ch.classList.contains('pb-pane--grow')) {
            others += ch.getBoundingClientRect().width;
          }
        });
        var max = room - others - MIN_GROW;
        w = Math.max(minW, Math.min(w, Math.max(minW, max)));
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          applyWidth(name, Math.round(w));
          fireResize();
        });
        if (e.cancelable) e.preventDefault();
      }
      function onUp() {
        bar.removeAttribute('data-dragging');
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        document.body.style.userSelect = '';
        var px = parseInt(getComputedStyle(document.documentElement)
                            .getPropertyValue('--pane-' + name), 10);
        if (px) { var o = load(); o[name] = px; save(o); }
        fireResize();
      }
      bar.addEventListener('pointerdown', function (e) {
        if (!target) return;
        startX = e.clientX;
        startW = target.getBoundingClientRect().width;
        bar.setAttribute('data-dragging', '1');
        document.body.style.userSelect = 'none';
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      // 더블클릭이면 기본값으로 되돌린다
      bar.addEventListener('dblclick', function () {
        document.documentElement.style.removeProperty('--pane-' + name);
        var o = load(); delete o[name]; save(o);
        fireResize();
      });
    });

    /* 패널 접기/펴기:  <button data-toggle-pane="result_en"> */
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-toggle-pane]');
      if (!btn) return;
      var el = document.getElementById(btn.getAttribute('data-toggle-pane'));
      if (!el) return;
      var on = el.getAttribute('data-force-show') === '1';
      if (on) el.removeAttribute('data-force-show');
      else el.setAttribute('data-force-show', '1');
      btn.setAttribute('aria-pressed', on ? 'false' : 'true');
      fireResize();
    });
  }

  /* ── 알림(toast) ────────────────────────────────────────────────────────
     kind: 'ok' | 'info' | 'warn' | 'error'.  같은 문장이 연달아 오면 하나만 남긴다. */
  var toastBox = null;
  function toast(text, kind, ms) {
    if (!text) return;
    if (!toastBox) {
      toastBox = document.createElement('div');
      toastBox.className = 'pb-toasts';
      toastBox.setAttribute('role', 'status');
      toastBox.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastBox);
    }
    Array.prototype.forEach.call(toastBox.children, function (c) {
      if (c.getAttribute('data-text') === text) c.remove();
    });
    var el = document.createElement('div');
    el.className = 'pb-toast pb-toast--' + (kind || 'info');
    el.setAttribute('data-text', text);
    var ICON = { ok: 'fa-circle-check', info: 'fa-circle-info', warn: 'fa-triangle-exclamation', error: 'fa-circle-xmark' };
    el.innerHTML = '<i class="fa-solid ' + (ICON[kind] || ICON.info) + '"></i><span></span>';
    el.lastChild.textContent = text;                       // 문장은 textContent 로만 넣는다
    toastBox.appendChild(el);
    var gone = function () {
      el.classList.add('pb-toast--out');
      setTimeout(function () { el.remove(); }, reducedMotion() ? 0 : 180);
    };
    setTimeout(gone, ms || 2200);
    el.addEventListener('click', gone);
    return el;
  }

  /* ── 배너 ────────────────────────────────────────────────────────────────
     셸 페이지에서는 헤더 바로 다음 칸으로 끼워 넣는다 → 본문이 밀릴 뿐 가리지 않는다.
     opts: { text, kind:'warn'|'error'|'info', actions:[{label, onClick, primary}] } */
  var banners = {};
  function banner(id, opts) {
    var el = banners[id];
    if (!el) {
      el = document.createElement('div');
      el.className = 'pb-banner';
      el.setAttribute('role', 'alert');
      var header = document.querySelector('.pb-header');
      if (header && header.parentNode) header.parentNode.insertBefore(el, header.nextSibling);
      else document.body.insertBefore(el, document.body.firstChild);
      banners[id] = el;
    }
    el.className = 'pb-banner pb-banner--' + (opts.kind || 'warn');
    el.innerHTML = '<i class="fa-solid fa-plug-circle-xmark"></i><span class="pb-banner__text"></span><span class="pb-banner__actions"></span>';
    el.querySelector('.pb-banner__text').textContent = opts.text || '';
    var box = el.querySelector('.pb-banner__actions');
    (opts.actions || []).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pb-btn pb-btn--sm' + (a.primary ? ' pb-btn--accent' : '');
      b.textContent = a.label;
      b.addEventListener('click', a.onClick);
      box.appendChild(b);
    });
    fireResize();
    return el;
  }
  function hideBanner(id) {
    var el = banners[id];
    if (!el) return;
    el.remove();
    delete banners[id];
    fireResize();
  }

  /* ── 소켓 연결 감시 ────────────────────────────────────────────────────
     잠깐 끊겼다 붙는 경우(WiFi 흔들림)에 배너가 번쩍이지 않게 1.5초 기다린다.
     opts: { banner: {...} 또는 function():{...}, onDown(), onUp(), toastOnBack } */
  function watchSocket(sock, opts) {
    if (!sock || !sock.on) return;
    opts = opts || {};
    var downTimer = null, shown = false, everUp = false;
    sock.on('connect', function () {
      clearTimeout(downTimer); downTimer = null;
      if (shown) {
        hideBanner('conn'); shown = false;
        if (opts.toastOnBack !== false) toast(tr('conn_back'), 'ok');
      }
      everUp = true;
      document.body.removeAttribute('data-offline');
      if (opts.onUp) opts.onUp();
    });
    sock.on('disconnect', function () {
      if (!everUp) return;
      leaseBeat();   // 다른 곳이 이 로봇을 가져가 앱이 꺼진 것이면 배너 대신 종료 페이지로(261129)
      clearTimeout(downTimer);
      downTimer = setTimeout(function () {
        var b = typeof opts.banner === 'function' ? opts.banner() : opts.banner;
        banner('conn', b || { text: tr('conn_lost'), kind: 'warn' });
        shown = true;
        document.body.setAttribute('data-offline', '1');
        if (opts.onDown) opts.onDown();
      }, 1500);
    });
  }

  /* ── 숫자 올라가기 (260929) ─────────────────────────────────────────────
     글자 속 첫 숫자만 이전 값에서 새 값으로 부드럽게 바꾼다. 앞뒤 글자("53.0'C", "15 %")는 그대로 두고
     소수 자릿수도 새 값을 따른다. 처음 보이는 값은 0 에서 올라간다. 움직임 줄이기 설정이면 바로 바꾼다 */
  var REDUCED = false;
  try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* 무시 */ }
  function countTo(el, text, ms) {
    if (!el) return;
    text = String(text);
    var m = text.match(/-?\d+(?:\.\d+)?/);
    if (el._pbCount) cancelAnimationFrame(el._pbCount);
    el._pbCount = 0;
    if (!m || REDUCED) { el.textContent = text; el._pbNum = m ? parseFloat(m[0]) : null; return; }
    var to = parseFloat(m[0]), dec = (m[0].split('.')[1] || '').length;
    var from = typeof el._pbNum === 'number' ? el._pbNum : 0;
    var head = text.slice(0, m.index), tail = text.slice(m.index + m[0].length);
    el._pbNum = to;
    if (from === to) { el.textContent = text; return; }
    var t0 = 0, dur = ms || 600;
    function frame(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = head + (from + (to - from) * e).toFixed(dec) + tail;
      if (k < 1) el._pbCount = requestAnimationFrame(frame);
      else { el._pbCount = 0; el.textContent = text; }
    }
    el._pbCount = requestAnimationFrame(frame);
  }

  /* ── 서비스 열기 (261123 — 앱은 대문(/)에서 고른다) ─────────────────────────
     대문이 같은 탭으로 대기 페이지 launch.html 을 열고, 거기서 서비스를 켜고 준비될 때까지 기다린 뒤 스스로 이동한다.
     앱 상단바의 [처음 화면](data-pb-home)은 대문으로 돌아간다. 떠날 때 각 앱의 beforeunload 가 서비스를 끈다.
     (예전엔 IDE 상단바가 이름 붙인 새 탭으로 열었다 — openService·backToIDE. IDE 가 중심이던 시절의 것이라 뺐다) */
  // launch.html 은 ?ver 없이 열려 브라우저가 옛 판을 쓸 수 있다(포트가 바뀌면 옛 포트를 기다린다).
  // 대기 페이지를 고치면 이 번호를 올릴 것
  var LAUNCH_VER = '261222v7';
  function launchUrl(svc, go) {
    return 'http://' + location.hostname + '/static/launch.html?svc=' +
           encodeURIComponent(svc) + (go ? '&go=' + encodeURIComponent(go) : '') + '&lang=' + curLang() + '&v=' + LAUNCH_VER;
  }
  /* 떠나기 전에 묻기(261215, 사용자 '일관성' 4) — 저장 안 한 것이 있는 앱이 PiboUI.setLeaveGuard(fn) 로 알려 두면
     [처음 화면]·[앱] 메뉴로 나갈 때 코딩과 같은 키트 창('저장하지 않은 내용이 있어요. 이 화면을 나갈까요?' [취소][나가기])으로 묻는다.
     [나가기]를 누르면 leaveOk() 가 참 — 앱의 beforeunload 는 그때 브라우저 기본 창을 또 띄우지 않는다(탭 닫기·새로 고침은 브라우저 창 그대로) */
  var leaveGuard = null, leaveApproved = false;
  function setLeaveGuard(fn) { leaveGuard = typeof fn === 'function' ? fn : null; }
  function confirmLeave(next) {
    var dirty = false;
    try { dirty = !!(leaveGuard && leaveGuard()); } catch (e) { dirty = false; }
    if (!dirty) { next(); return; }
    confirmBox(tr('leave_q'), { okLabel: tr('leave_go') }).then(function (ok) { if (ok) { leaveApproved = true; next(); } });
  }
  function goHome() {
    confirmLeave(function () {
      fsLeaving = Date.now();   // 페이지를 옮기며 풀리는 전체화면은 '사용자가 끈 것' 이 아니다
      location.href = 'http://' + location.hostname + '/';
    });
  }
  function restartSelf(svc) {
    leaseGate(function () { location.href = launchUrl(svc); });
  }
  /* 페이지를 옮기지 않고 서비스만 다시 켠다(261126) — 분류기처럼 모은 것이 브라우저에만 있는 앱용.
     restartSelf 는 대기 페이지로 옮겨 가 모은 예시·학습한 모델이 사라졌다. 켜기 요청을 5초마다 보내고(대기 페이지와 같다)
     소켓이 다시 붙으면 watchSocket 이 배너를 내린다. 1분 안에 안 붙으면 [다시 시도] */
  function restartInPlace(svc, sock) {
    leaseGate(function () { restartNow(svc, sock); });
  }
  function restartNow(svc, sock) {
    var url = 'http://' + location.hostname + '/' + svc + '?enable=on', tries = 0, timer = null;
    function done() { clearInterval(timer); timer = null; }
    function ask() {
      if (sock && sock.connected) { done(); return; }
      if (++tries > 12) {
        done();
        banner('conn', { text: tr('restart_fail'), kind: 'error', actions: [
          { label: tr('retry'), primary: true, onClick: function () { restartNow(svc, sock); } },
          { label: tr('home'), onClick: goHome }] });
        return;
      }
      fetch(url, { method: 'GET', mode: 'no-cors' }).catch(function () { /* 다음에 다시 */ });
    }
    banner('conn', { text: tr('restarting'), kind: 'info' });
    if (sock && sock.once) sock.once('connect', done);
    ask();
    timer = setInterval(ask, 5000);
  }
  function enterService(svc, go) {
    fsLeaving = Date.now();
    location.href = launchUrl(svc, go);
  }
  /* 앱 상단바의 [처음 화면](<… data-pb-home>): 집 아이콘 + '처음 화면'. 글자가 비어 있으면 키트가 넣는다(도구·분류기는 ko2en 이 앱마다 따로라).
     IDE 는 data-pb-home 이 없다 — 저장 안 한 코드를 물어야 해서 v2/ide.js 가 따로 건다 */
  function initHomeButton() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-pb-home]'), function (b) {
      function label() {
        var l = b.querySelector('.pb-iconbtn__label') || b.querySelector('span');   // PiBrain 도구는 이름 칸이 그냥 span
        if (l && !l.hasAttribute('data-key')) l.textContent = tr('home');
        if (!b.hasAttribute('data-title-key')) b.title = tr('home');
      }
      label();
      b.addEventListener('click', goHome);
      var sel = document.getElementById('language');
      if (sel) sel.addEventListener('change', function () { setTimeout(label, 0); });
    });
  }

  /* ── 버튼 바쁨 표시 ────────────────────────────────────────────────────
     innerHTML 을 통째로 스피너로 바꾸면 라벨이 사라지고 버튼 크기가 변한다.
     첫 아이콘만 바꾼다. */
  function busy(el, on) {
    if (!el) return;
    var icon = el.querySelector('i');
    if (on) {
      if (el.getAttribute('aria-busy') === 'true') return;
      el.setAttribute('aria-busy', 'true');
      if (icon) { icon.setAttribute('data-pb-icon', icon.className); icon.className = 'fa-solid fa-spinner fa-spin'; }
    } else {
      el.removeAttribute('aria-busy');
      if (icon && icon.hasAttribute('data-pb-icon')) {
        icon.className = icon.getAttribute('data-pb-icon');
        icon.removeAttribute('data-pb-icon');
      }
    }
  }

  /* ── 전체화면 (260930) ─────────────────────────────────────────────────
     세 앱(IDE·도구·분류기)이 같은 코드를 쓴다. 버튼은 #fullscreen_bt(또는 [data-pb-fs]),
     아이콘 칸은 그 안의 #fullscreen_txt(또는 [data-pb-fs-icon]).
     탭을 바꾸면 브라우저가 전체화면을 푼다 — 막을 수 없다. 그래서 켜 둔 적이 있으면 쿠키 pibo_fs 에
     기억해 두고(포트 무관이라 세 앱이 같이 본다), 다음에 화면을 아무 데나 한 번 누르면 다시 켠다.
     브라우저는 사용자가 누를 때만 켜게 해 준다. 보이는 상태에서 끄면(Esc·버튼) 사용자가 끈 것으로 보고 기억을 지운다 */
  var fsLeaving = 0;
  var FS_OK = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fsWanted() { try { return /(?:^|;\s*)pibo_fs=1/.test(document.cookie); } catch (e) { return false; } }
  function fsRemember(on) {
    try { document.cookie = 'pibo_fs=' + (on ? '1' : '') + '; path=/; SameSite=Lax' + (on ? '' : '; max-age=0'); } catch (e) { /* 무시 */ }
  }
  function fsQuiet(p) { if (p && p.catch) p.catch(function () { /* 사용자 동작 없이 부르면 거절된다 */ }); }
  function fsEnter() {
    var el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (f) { try { fsQuiet(f.call(el)); } catch (e) { /* 무시 */ } }
  }
  function fsExit() {
    var f = document.exitFullscreen || document.webkitExitFullscreen;
    if (f) { try { fsQuiet(f.call(document)); } catch (e) { /* 무시 */ } }
  }
  function fsButtons() { return document.querySelectorAll('#fullscreen_bt, [data-pb-fs]'); }
  function fsSync() {
    Array.prototype.forEach.call(fsButtons(), function (b) {
      var icon = b.querySelector('#fullscreen_txt, [data-pb-fs-icon]');
      var cls = fsOn() ? 'fa-solid fa-minimize' : 'fa-solid fa-maximize';
      if (icon && icon.tagName === 'I') icon.className = cls;         // <i data-pb-fs-icon> 면 그 자신이 아이콘
      else if (icon) icon.innerHTML = '<i class="' + cls + '"></i>';
      b.setAttribute('aria-pressed', fsOn() ? 'true' : 'false');
      if (!FS_OK) b.hidden = true;   // iPhone Safari 등 전체화면이 없는 브라우저
    });
  }
  function fsToggle() { if (fsOn()) fsExit(); else fsEnter(); }
  function fsChanged() {
    fsSync();
    if (fsOn()) { fsRemember(true); return; }
    // 탭 전환으로 풀렸으면 곧 가려진다. 보이는 채로 풀렸으면 사용자가 끈 것
    setTimeout(function () {
      if (!fsOn() && document.visibilityState === 'visible' && Date.now() - fsLeaving > 2000) fsRemember(false);
    }, 400);
  }
  function fsHint() {
    if (FS_OK && fsWanted() && !fsOn() && document.visibilityState === 'visible') toast(tr('fs_tap'), 'info', 3000);
  }
  function initFullscreen() {
    Array.prototype.forEach.call(fsButtons(), function (b) {
      if (b._pbFs) return; b._pbFs = true;
      b.addEventListener('click', function (e) { e.preventDefault(); fsToggle(); });
      // <a> 로 쓴 단추(href 없음)는 버튼 역할·키보드 초점을 준다 — aria-pressed 는 버튼에만 맞다(261124 Lighthouse)
      if (b.tagName === 'A' && !b.hasAttribute('href')) {
        if (!b.hasAttribute('role')) b.setAttribute('role', 'button');
        if (!b.hasAttribute('tabindex')) b.setAttribute('tabindex', '0');
        b.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); fsToggle(); }
        });
      }
    });
    fsSync();
    fsHint();
  }
  document.addEventListener('fullscreenchange', fsChanged);
  document.addEventListener('webkitfullscreenchange', fsChanged);
  document.addEventListener('visibilitychange', fsHint);
  // 기억돼 있는데 꺼져 있으면: 화면을 처음 누를 때 다시 켠다(버튼 자체는 제 일을 하게 둔다)
  document.addEventListener('pointerdown', function (e) {
    if (!FS_OK || fsOn() || !fsWanted()) return;
    if (e.target && e.target.closest && e.target.closest('#fullscreen_bt, [data-pb-fs]')) return;
    fsEnter();
  }, true);

  /* ── 탭 제목 (261028, 261125 개정) ─────────────────────────────────────
     모든 화면이 같은 꼴: "piBo .211 · 도구", "PiBrain .37 · Tools" — 제품 이름 + 로봇 IP 끝자리를 앞에(261125, 사용자 —
     탭이 좁으면 앞만 보여 '처음 화면' 만 보이고 어느 로봇인지 몰랐다. 교실에 같은 제품이 여러 대여도 끝자리로 가른다).
     앱은 <title> 에 앱 이름만 넣고(번역은 data-key 로), 제품 이름은 <html data-product="piBo"> 에 둔다.
     앱 JS 가 document.title 을 바꿔도(대화·대기 페이지) 여기서 앞에 붙인다. 주소가 IP 가 아니면(이름으로 열면) 제품 이름만 */
  function tabPrefix(product) {
    var m = /^\d+\.\d+\.\d+\.(\d+)$/.exec(location.hostname || '');
    return product + (m ? ' .' + m[1] : '');
  }
  function fixTitle() {
    var root = document.documentElement, product = root.getAttribute('data-product');
    if (!product) return;
    var pre = tabPrefix(product), t = (document.title || '').trim();
    if (!t || t.indexOf(pre) === 0) return;
    t = t.split(' · ' + product).join('').trim();   // 예전 꼴('도구 · piBo')로 넣은 것도 받는다
    document.title = t && t !== product ? pre + ' · ' + t : pre;
  }
  function watchTitle() {
    fixTitle();
    if (!window.MutationObserver || !document.head) return;
    new MutationObserver(fixTitle).observe(document.head, { childList: true, subtree: true, characterData: true });
  }

  /* ── 오류 알림에 빨간 아이콘 (261028) ─────────────────────────────────────
     앱의 alert_popup(문장) 은 오류인지 알려 주지 않는다. 문장이 ko2en.js 의 오류 문장(err… · …error · …fail …)으로
     시작하면 상자에 data-kind="error" 를 단다(아이콘은 pibo-ui.css '대화상자'). 아니면 아이콘 없이.
     키 이름 err_* 는 모두 오류로 본다 — 인자를 받는 함수 문장(err_save(d))도 빈 인자로 불러 앞부분을 맞춘다 */
  var ERR_KEY = /(^err|error|fail|invalid)/;
  function isErrorText(msg) {
    msg = String(msg == null ? '' : msg);
    var T = null;
    try { T = translations; } catch (e) { return false; }   // eslint-disable-line no-undef — 앱의 ko2en.js
    if (!msg || !T) return false;
    for (var k in T) {
      if (!ERR_KEY.test(k) || !T[k]) continue;
      for (var l in T[k]) {
        var v = T[k][l];
        // 인자를 받는 문장(err_save(d) 등)은 빈 인자로 불러 앞부분만 쓴다 — 'Could not save.\n${d}' → 'Could not save.'
        if (typeof v === 'function') { try { v = String(v('', '', '')); } catch (e) { continue; } }
        if (typeof v !== 'string') continue;
        v = v.split('{')[0].split('\n')[0].slice(0, 24);
        if (v.length > 3 && msg.indexOf(v) === 0) return true;
      }
    }
    return false;
  }
  function markAlerts() {
    var orig = window.alert_popup;
    if (typeof orig !== 'function' || orig._pbKind) return;
    var wrapped = function (msg) {
      var box = document.querySelector('#alertPopup .alert-popup-content');
      if (box) box.setAttribute('data-kind', isErrorText(msg) ? 'error' : 'info');
      return orig.apply(this, arguments);
    };
    wrapped._pbKind = true;
    window.alert_popup = wrapped;
  }

  /* ── 로고 = 로봇 화면 처음으로 (261030, 사용자) ─────────────────────────
     모든 앱 상단바 왼쪽 로고(.pb-header__brand · IDE .v2-brand)를 누르면 파이보 OLED · PiBrain LCD 를 IP 화면으로 되돌린다.
     IDE [출력 지우기] 가 하던 화면 초기화(system/network_disp.py)와 같은 일을 IDE(80)의 POST /screen_reset 이 한다 */
  var scrBusy = false;
  function screenReset() {
    if (scrBusy) return;
    scrBusy = true;
    fetch('http://' + location.hostname + '/screen_reset', { method: 'POST' })
      .then(function (r) { toast(tr(r.ok ? 'scr_done' : 'scr_fail'), r.ok ? 'ok' : 'error', 2500); },
            function () { toast(tr('scr_fail'), 'error'); })
      .then(function () { setTimeout(function () { scrBusy = false; }, 1500); });
  }
  function initBrand() {
    Array.prototype.forEach.call(document.querySelectorAll('.pb-header__brand, .v2-brand'), function (b) {
      b.setAttribute('role', 'button');
      b.tabIndex = 0;
      b.title = tr('scr_tip');
      b.style.cursor = 'pointer';
      b.addEventListener('click', screenReset);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); screenReset(); } });
    });
  }

  /* ── [?] 사용법(261126) ───────────────────────────────────────────────
     <body data-pb-help="code|tools|classifier|llm|cards|play"> 이면 상단바 [처음 화면] 바로 앞에 [사용법] 을 끼운다(모든 앱 같은 자리 — AUDIT B2).
     누르면 '이 화면에서 할 수 있는 것' 3~4줄 + 도움말(8080)의 그 절로 가는 링크. 문구는 여기 한 곳(파이보·PiBrain 은 data-product 로 가른다) */
  var HELP = {
    code: { a: 'app-ide', ko: ['왼쪽 위 [파일]에서 파일을 열거나 새로 만들어요.', '블록을 끌어다 놓고 [실행]을 눌러요. 결과는 오른쪽 실행 화면에 나와요.',
                               '[블록 | 파이썬]으로 같은 프로그램을 파이썬 코드로 볼 수 있어요.', '[⋯] → [예제 열기]로 만들어 둔 예제부터 시작해요.'],
                          en: ['Open or create a file with [Files] at the top left.', 'Drag blocks and press [Run]. Results show on the right.',
                               'Switch [Blocks | Python] to see the same program as Python code.', 'Start from an example with [⋯] → [Open an example].'] },
    tools: { a: 'app-tools',
             ko: ['[동작] 3D 로봇 둘레 칸에 각도를 넣어 자세를 잡고, [추가·수정]으로 표에 넣어요. 3D 를 끌면 돌려 볼 수 있어요. [화면에서 재생]은 로봇 없이 화면으로만 돌려 봐요.',
                  '3D 화면은 로봇에 보내는 각도를 보여 줘요. 파이보 모터는 지금 각도를 알려 주지 않아서, 손으로 움직인 자세는 화면에 안 나와요.',
                  '[카메라] 타일로 얼굴·사물·손 인식을 보고, [음성]에서 말하게 하거나 [말해 보기]로 받아써요.',
                  '[기기] 왼쪽 파이보 사진에 머리 터치·인체감지·눈 LED·가슴 화면이 그대로 보여요. 오른쪽 [LED | 화면 | 센서]에서 눈 색을 바꾸고 글자를 띄워요.'],
             en: ['In [Motion], type angles in the boxes around the 3D robot, then [Add or update] to put the pose in the table. Drag the 3D view to turn it. [Play on screen] plays it on screen only, without the robot.',
                  'The 3D view shows the angles sent to the robot. piBo motors do not report their angle, so a pose moved by hand does not show up.',
                  'In [Camera], pick a tile to see recognition; in [Speech], make it speak or use [Try speaking] to turn speech into text.',
                  'In [Device], the piBo picture shows head touch, motion sensor, eye LEDs and chest screen. Use [LED | Screen | Sensors] on the right to change eye colours and show text.'],
             kob: ['[버튼]을 누르면 어떤 버튼인지 기록에 나와요.', '[LED]에서 색을 고르면 불빛이 바로 바뀌어요.',
                   '[카메라] 타일을 골라 얼굴·사물·손 인식을 바로 봐요.', '[음성]에서 말하게 하고(마이크가 있는 보드는 [말해 보기]로 받아쓰기도), [화면]에 글자를 띄워요.'],
             enb: ['Press a button and [Buttons] shows which one.', 'Pick a colour in [LED] to change the light.',
                   'In [Camera], pick a tile to see face, object or hand recognition.', 'Use [Speech] to talk (on boards with a microphone, [Try speaking] turns speech into text) and [Screen] to show text.'] },
    classifier: { a: 'app-classifier',
                  ko: ['① 종류를 만들고 [꾹 눌러 모으기]로 예시를 모아요.', '② [AI 가르치기]를 누르면 태블릿에서 배워요.',
                       '③ [저장]한 뒤 [시험]에서 맞히는지 봐요. 저장한 모델은 코딩 블록에서 써요.',
                       '[보관함]에서 모델을 zip으로 내려받고, 받은 zip은 [가져오기]로 다시 넣어요.'],
                  en: ['① Add classes and collect examples with [Hold to collect].', '② Press [Teach the AI] to train on this tablet.',
                       '③ [Save], then check it in [Test]. Saved models work in code blocks.',
                       'In [Models], download a model as a zip. Put a zip back with [Import].'] },
    llm: { a: 'app-chat',
           ko: ['처음에 대화 모델을 골라요. 위 [대화 모델]에서 언제든 바꿀 수 있어요.', '글을 쓰고 [보내기]. 대답하는 동안 [정지]로 멈춰요.',
                '[소리로 말하기]를 켜면 로봇이 대답을 말해요.'],
           en: ['Pick a chat model first. You can change it anytime in [Chat model].', 'Type and press [Send]. Press [Stop] to stop an answer.',
                'Turn on [Speak out loud] to hear the robot say its answers.'] },
    cards: { a: '',
             ko: ['[도전]은 주제별 문제를 풀고 별을 모아요. 어느 것부터 해도 돼요.', '[만들기]에서 카드를 줄에 놓고 ▶로 로봇에게 시켜요.',
                  '저장한 재주는 [내 재주]에 모이고 다음에 카드로 다시 써요.', '[설정]에서 목소리를 바꾸고 기록을 봐요.'],
             en: ['[Challenges]: solve tasks by topic and collect stars. Start anywhere.', '[Make]: put cards in a row and press ▶ to run them on the robot.',
                  'Saved tricks go to [My tricks] and become cards next time.', 'Change the voice and see the record in [Settings].'] },
    play: { a: '',
            ko: ['[키우기]에서 밥·놀기·재우기·씻기로 친구를 돌봐요.', '친구 모습은 [꾸미기]에서 바꿔요.', '[조종하기]에서 로봇을 움직이고 눈 색과 가슴 화면 표정을 바꿔요. 걸을 때는 넓고 평평한 바닥에서 해요.'],
            en: ['In [Pet], care for your friend with food, play, sleep and wash.', 'Change how your friend looks in [Customize].', 'In [Remote control], move the robot and change its eye color and the face on its chest screen. Walk on a wide, flat floor.'],
            kob: ['[키우기]에서 밥·놀기·재우기·씻기로 친구를 돌봐요. 로봇 버튼 네 개로도 돼요.', '친구 모습은 [꾸미기]에서 바꿔요.',
                  '[픽셀 그림]은 칠하는 대로 로봇 화면에 나와요. [내 그림첩]에 저장해요.'],
            enb: ['In [Pet], care for your friend with food, play, sleep and wash — the four robot buttons work too.', 'Change how your friend looks in [Customize].',
                  '[Pixel art] shows on the robot screen as you paint. Save it to [My sketchbook].'] }
  };
  var helpPop = null;
  function helpClose() { if (helpPop) { helpPop.remove(); helpPop = null; var b = document.getElementById('pb_help_bt'); if (b) b.setAttribute('aria-expanded', 'false'); } }
  function helpOpen(btn) {
    var key = document.body.getAttribute('data-pb-help'), h = HELP[key];
    if (!h) return;
    helpClose();
    var brain = /brain/i.test(document.documentElement.getAttribute('data-product') || '');
    var L = curLang() === 'en' ? 'en' : 'ko';
    var lines = (brain && h[L + 'b']) || h[L];
    var url = 'http://' + location.hostname + ':8080/build/' + (L === 'en' ? 'en' : 'html') + '/notes/piboMaker.html' + (h.a ? '#' + h.a : '');
    var pop = document.createElement('div');
    pop.className = 'pb-help'; pop.id = 'pb_help'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-labelledby', 'pb_help_t');
    pop.innerHTML = '<div class="pb-help__t" id="pb_help_t"><i class="fa-solid fa-circle-question"></i><span></span>' +
      '<button type="button" class="pb-help__x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><ol></ol>' +
      '<a class="pb-help__more" target="_blank" rel="noopener"><span></span><i class="fa-solid fa-arrow-up-right-from-square"></i></a>';
    pop.querySelector('.pb-help__t span').textContent = tr('help_title');
    var ol = pop.querySelector('ol');
    lines.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ol.appendChild(li); });
    var a = pop.querySelector('a'); a.href = url; a.querySelector('span').textContent = tr('help_more');
    pop.querySelector('.pb-help__x').addEventListener('click', helpClose);
    document.body.appendChild(pop);
    var r = btn.getBoundingClientRect();
    pop.style.top = Math.round(r.bottom + 8) + 'px';
    var pw = pop.offsetWidth, vw = document.documentElement.clientWidth || window.innerWidth;   // 버튼 오른쪽 끝에 맞추되 화면 안으로
    pop.style.left = Math.round(Math.max(8, Math.min(vw - pw - 8, r.right + 40 - pw))) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    helpPop = pop;
    pop.tabIndex = -1; pop.focus();   // 링크에 바로 포커스를 주면 큰 테두리가 떠서 상자에(Tab 으로 링크·닫기)
  }
  function addHelpButton() {
    var key = document.body.getAttribute('data-pb-help');
    if (!key || !HELP[key] || document.getElementById('pb_help_bt')) return;
    var home = document.querySelector('.pb-header #home_bt, .pb-header [data-pb-home]');
    var bar = home ? home.parentNode : document.querySelector('.pb-header .pb-iconbar');
    if (!bar) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'pb_help_bt';
    b.className = home ? home.className : 'pb-iconbtn';
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    var lblCls = home && home.querySelector('.pb-iconbtn__label') ? 'pb-iconbtn__label' : (home ? '' : 'pb-iconbtn__label');
    b.innerHTML = '<i class="fa-solid fa-circle-question"></i><span' + (lblCls ? ' class="' + lblCls + '"' : '') + '></span>';
    function label() { b.lastChild.textContent = tr('help'); b.title = tr('help'); }
    label();
    b.addEventListener('click', function (e) { e.stopPropagation(); if (helpPop) helpClose(); else helpOpen(b); });
    bar.insertBefore(b, home && home.parentNode === bar ? home : bar.firstChild);
    // 앱마다 다른 버튼(새 대화·카드 처음 등)이 앞에 있으면 세로 줄로 가른다 — 늘 같은 공통 버튼과 구별(261203)
    for (var pv = b.previousElementSibling; pv; pv = pv.previousElementSibling) {
      if (!pv.hidden && pv.offsetWidth > 0) { b.classList.add('pb-help--sep'); break; }
    }
    // 코딩은 [⋯] 메뉴가 버튼 묶음 바로 앞 칸에 따로 있다(오른쪽 칸 안 — 머리줄 바로 아래 칸이면 제품 이름·가운데 탭이라 안 본다, 261215)
    var grp = bar.previousElementSibling;
    if (!b.classList.contains('pb-help--sep') && grp && bar.parentNode && !bar.parentNode.classList.contains('pb-header') &&
        grp.matches && grp.matches('details, button, .pb-iconbtn') && !grp.hidden && grp.offsetWidth > 0) b.classList.add('pb-help--sep');
    document.addEventListener('click', function (e) { if (helpPop && !helpPop.contains(e.target)) helpClose(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && helpPop) { helpClose(); b.focus(); } });
    window.addEventListener('resize', helpClose);
    var sel = document.getElementById('language') || document.getElementById('lang_sel');
    if (sel) sel.addEventListener('change', function () { setTimeout(function () { label(); if (helpPop) helpOpen(b); }, 0); });
  }

  /* 글자가 좁은 화면에서 숨는 버튼(아이콘만)에 이름을 남긴다(261126 — Lighthouse 폰 폭 'button-name').
     title·aria-label 이 없으면 안의 글자를 title 로. 언어를 바꾸면 다시 */
  function nameButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('.pb-header button, .pb-header a, [role="tab"], [role="radio"], #send_bt'), function (b) {
      if (b.getAttribute('aria-label') && !b.hasAttribute('data-pb-named')) return;
      if (b.title && !b.hasAttribute('data-pb-named')) return;
      var txt = (b.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) return;
      b.title = txt; b.setAttribute('data-pb-named', '');
    });
  }
  function initNames() {
    nameButtons(); setTimeout(nameButtons, 800); setTimeout(nameButtons, 2500);
    var sel = document.getElementById('language') || document.getElementById('lang_sel');
    if (sel) sel.addEventListener('change', function () { setTimeout(nameButtons, 50); });
  }

  /* ── 한 로봇 한 사용자 — 사용권(261129, 사용자) ─────────────────────────────
     로봇 하나는 한 화면만 쓴다. 사용권은 IDE(80, 늘 떠 있음)의 /lease 가 쥔다(run_ide.py — 메모리라 IDE 가 다시 뜨면 빈다).
       claim   쓰기 시작 — 대문 카드(PiboUI.leaseAsk), 대기 페이지(launch.html 이 따로), 앱 화면이 열릴 때(여기, body[data-pb-help] 로 앱을 안다).
               같은 브라우저(쿠키 pibo_cid — 포트와 상관없이 같다)는 묻지 않고 이어받는다(새로 고침·앱 옮기기)
       beat    3초마다 '아직 쓰는 중'. 90초 동안 없으면(탭을 닫음·태블릿이 잠듦) 주인이 없는 것으로 본다
       release 떠날 때(pagehide, keepalive)
     다른 곳이 쓰고 있으면 '끊고 여기서 쓸까요?'. 끊긴 쪽은 다음 beat(3초 안, 소켓이 끊기면 바로)에서 종료 페이지(launch.html?ended=)로 간다.
     끊기거나 [취소]로 떠나는 페이지는 서비스 끄기(enable=off)·프로그램 멈추기(stop)를 보내면 안 된다 — 새로 쓰는 사람 것을 끈다.
     키트가 앱 스크립트보다 먼저 실리므로 여기 beforeunload·pagehide 가 먼저 돌고 stopImmediatePropagation 으로 앱 것을 막는다.
     IDE 가 답하지 않으면(옛 판·꺼짐) 막지 않는다 */
  var LEASE_APPS = { code: 1, tools: 1, classifier: 1, llm: 1, cards: 1, play: 1, hwtest: 1 };
  var APP_NAME = { code: { ko: '코딩', en: 'Coding' }, tools: { ko: '도구', en: 'Tools' }, classifier: { ko: 'AI 가르치기', en: 'Teach AI' },
                   llm: { ko: '대화', en: 'Chat' }, cards: { ko: '카드 코딩', en: 'Card coding' }, play: { ko: '로봇 놀이', en: 'Robot play' },
                   hwtest: { ko: 'H/W 검수', en: 'H/W check' } };
  function rid() {
    var s = '', c = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < 16; i++) s += c.charAt(Math.floor(Math.random() * 36));
    return s;
  }
  function leaseCid() {
    var m = null;
    try { m = document.cookie.match(/(?:^|;\s*)pibo_cid=([a-z0-9]{8,40})(?:;|$)/); } catch (e) { /* 무시 */ }
    if (m) return m[1];
    var c = rid();
    try { document.cookie = 'pibo_cid=' + c + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) { /* 무시 */ }
    return c;
  }
  var LS = { cid: leaseCid(), tab: rid(), app: '', own: false, out: false, timer: null, hooks: [], asking: false };
  function leaseUrl(op, app, force) {
    return 'http://' + location.hostname + '/lease?op=' + op + '&cid=' + LS.cid + '&tab=' + LS.tab +
           '&app=' + encodeURIComponent(app || LS.app || '') + (force ? '&force=1' : '');
  }
  function leaseCall(op, app, force) {
    // IDE 가 답하지 않으면 3초 뒤 null(막지 않는다) — 전엔 끝없이 기다려 [다시 켜기]가 아무 일도 안 했다(261216)
    var ac = window.AbortController ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, 3000) : null;
    return fetch(leaseUrl(op, app, force), ac ? { cache: 'no-store', signal: ac.signal } : { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(null, function () { return null; })
      .then(function (v) { clearTimeout(timer); return v; });
  }
  function appName(a) { var n = APP_NAME[a]; return n ? (n[curLang()] || n.en) : (a || ''); }
  function whoText(w) {
    if (w && w.same) return tr('lease_same');
    return w && w.ip ? tr('lease_other', w.ip) : tr('lease_otherx');
  }
  // '다른 곳에서 쓰고 있어요' 창. onTake = [끊고 여기서 쓰기], onCancel = [취소]/[처음 화면](Esc·바깥 누르기 같음)
  var leaseBox = null;
  function leaseDialog(w, app, onTake, onCancel, cancelLabel) {
    if (leaseBox) leaseBox.remove();
    var m = document.createElement('div');
    m.className = 'pb-modal pb-lease';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'pb_lease_t');
    m.innerHTML = '<div class="pb-modal__box"><div class="pb-modal__head"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><span id="pb_lease_t"></span></div>' +
      '<div class="pb-lease__body"><p class="pb-lease__who"></p><p class="pb-lease__note"></p></div>' +
      '<div class="pb-modal__foot"><button type="button" class="pb-btn" data-l="no"></button>' +
      '<button type="button" class="pb-btn pb-btn--accent" data-l="take"><i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i><span></span></button></div></div>';
    m.querySelector('#pb_lease_t').textContent = tr('lease_title');
    m.querySelector('.pb-lease__who').textContent = tr('lease_busy', whoText(w), appName(w && w.app ? w.app : app));
    m.querySelector('.pb-lease__note').textContent = tr('lease_note');
    var no = m.querySelector('[data-l=no]'), take = m.querySelector('[data-l=take]');
    no.textContent = cancelLabel || tr('lease_cancel');
    take.lastChild.textContent = tr('lease_take');
    function close() { document.removeEventListener('keydown', key, true); m.remove(); if (leaseBox === m) leaseBox = null; }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); if (onCancel) onCancel(); } }
    no.addEventListener('click', function () { close(); if (onCancel) onCancel(); });
    take.addEventListener('click', function () { busy(take, true); close(); onTake(); });
    m.addEventListener('click', function (e) { if (e.target === m) { close(); if (onCancel) onCancel(); } });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(m);
    leaseBox = m;
    no.focus();   // 기본은 안전한 쪽(끊지 않기)
  }
  /* 확인창 한 벌(261215, 사용자 — 앱마다 브라우저 기본 confirm·따로 만든 창이 섞여 있었다)
     PiboUI.confirm(글, {danger, okLabel}) → Promise<true|false>.
     danger(true·'delete' = 지우기, 'clear' = 비우기) 면 [확인] 자리가 빨간 동사 버튼(okLabel 로 바꿀 수 있다)이고 처음 포커스는 [취소] — 코딩 confirm_popup 과 같은 규칙.
     Esc·바깥 누르기 = 취소 */
  /* 기본 목소리(대문 [설정], 261215) — IDE(80)의 /ui_voice. 고르는 곳이 있는 앱(대화·도구)이 처음 값으로 쓴다. 못 받으면 f1 */
  function defaultVoice() {
    var port = new URLSearchParams(location.search).get('ide') || 80;   // ?ide= 는 시험용(미리보기)
    var ac = window.AbortController ? new AbortController() : null;   // IDE 가 답하지 않으면 3초 뒤 f1(화면이 기다리지 않게)
    if (ac) setTimeout(function () { ac.abort(); }, 3000);
    return fetch('http://' + location.hostname + ':' + port + '/ui_voice', ac ? { cache: 'no-store', signal: ac.signal } : { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (r) { return r && /^[mf][1-5]$/.test(r.voice) ? r.voice : 'f1'; }, function () { return 'f1'; });
  }
  function confirmBox(msg, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var m = document.createElement('div');
      m.className = 'pb-modal pb-confirm';
      m.setAttribute('role', 'alertdialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-describedby', 'pb_confirm_t');
      m.innerHTML = '<div class="pb-modal__box"><div class="pb-confirm__body"><p id="pb_confirm_t"></p></div>' +
        '<div class="pb-modal__foot"><button type="button" class="pb-btn" data-c="no"></button>' +
        '<button type="button" class="pb-btn ' + (opts.danger ? 'pb-btn--danger' : 'pb-btn--accent') + '" data-c="ok"></button></div></div>';
      m.querySelector('#pb_confirm_t').textContent = String(msg == null ? '' : msg);
      var no = m.querySelector('[data-c=no]'), ok = m.querySelector('[data-c=ok]');
      no.textContent = opts.cancelLabel || tr('cf_cancel');
      ok.textContent = opts.okLabel || (opts.danger === 'clear' ? tr('cf_clear') : opts.danger ? tr('cf_delete') : tr('cf_ok'));
      var back = document.activeElement;
      function done(v) {
        document.removeEventListener('keydown', key, true); m.remove();
        try { if (back && back.focus) back.focus(); } catch (e) { /* 무시 */ }
        resolve(v);
      }
      function key(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); }
        else if (e.key === 'Tab') {   // 두 버튼 안에서만 돈다
          var a = [no, ok], i = a.indexOf(document.activeElement);
          e.preventDefault(); a[(i + (e.shiftKey ? a.length - 1 : 1)) % a.length].focus();
        }
      }
      no.addEventListener('click', function () { done(false); });
      ok.addEventListener('click', function () { done(true); });
      m.addEventListener('click', function (e) { if (e.target === m) done(false); });
      document.addEventListener('keydown', key, true);
      document.body.appendChild(m);
      (opts.danger ? no : ok).focus();
    });
  }
  // 대문에서 앱으로 들어가기 전에 묻는다. 됐으면 onOk(). 취소면 아무것도 안 한다
  function leaseAsk(app, onOk) {
    if (!LEASE_APPS[app]) { onOk(); return; }
    leaseCall('claim', app).then(function (r) {
      if (!r || r.ok || !r.busy) { onOk(); return; }
      leaseDialog(r.busy, app, function () { leaseCall('claim', app, true).then(function () { onOk(); }); });
    });
  }
  // 앱 화면에서 쓰다가 [취소]로 나갈 때 — 남의 서비스·프로그램을 끄지 않게 조용히 대문으로
  function leaveQuiet() { LS.out = true; LS.own = false; clearInterval(LS.timer); fsLeaving = Date.now(); location.replace('http://' + location.hostname + '/'); }
  function leaseTake(onOk) {
    leaseCall('claim', LS.app, true).then(function () { LS.own = true; LS.asking = false; beatLoop(); if (onOk) onOk(); });
  }
  function leaseStart() {
    var app = document.body && document.body.getAttribute('data-pb-help');
    if (!LEASE_APPS[app]) return;
    LS.app = app;
    leaseCall('claim', app).then(function (r) {
      if (!r || r.ok || !r.busy) { LS.own = true; beatLoop(); return; }
      LS.asking = true;
      leaseDialog(r.busy, app, function () { leaseTake(); }, leaveQuiet, tr('home'));
    });
  }
  function beatLoop() { clearInterval(LS.timer); LS.timer = setInterval(leaseBeat, 3000); }
  function leaseBeat() {
    if (!LS.own || LS.out) return;
    leaseCall('beat').then(function (r) {
      if (!r || r.ok || LS.out) return;
      if (r.kicked) { kickedOut(r.kicked); return; }
      if (r.busy && !LS.asking) {   // 주인 기록이 없는데 다른 곳이 쓰는 중(IDE 가 다시 떴을 때 등) — 다시 묻는다
        LS.own = false; LS.asking = true; clearInterval(LS.timer);
        leaseDialog(r.busy, LS.app, function () { leaseTake(); }, leaveQuiet, tr('home'));
      }
    });
  }
  // 다시 켜기 전에 사용권부터(끊긴 화면이 [다시 켜기]로 새로 쓰는 사람의 앱을 끄지 않게)
  function leaseGate(fn) {
    if (!LS.app) { fn(); return; }
    leaseCall('beat').then(function (r) {
      if (r && r.kicked) { kickedOut(r.kicked); return; }
      if (r && r.busy) { LS.asking = true; leaseDialog(r.busy, LS.app, function () { leaseTake(fn); }, leaveQuiet, tr('home')); return; }
      fn();
    });
  }
  function kickedOut(w) {
    if (LS.out) return;
    LS.out = true; LS.own = false; clearInterval(LS.timer);
    var draft = false;
    LS.hooks.forEach(function (fn) { try { if (fn()) draft = true; } catch (e) { /* 무시 */ } });
    fsLeaving = Date.now();
    location.replace('http://' + location.hostname + '/static/launch.html?ended=' + encodeURIComponent(LS.app) +
      '&by=' + encodeURIComponent((w && w.ip) || '') + (w && w.same ? '&same=1' : '') + (draft ? '&draft=1' : '') +
      '&lang=' + curLang() + '&v=' + LAUNCH_VER);
  }
  // 끊길 때 부를 함수(코딩: 저장 안 한 작업을 브라우저에 남긴다). 남겼으면 true
  function onKicked(fn) { LS.hooks.push(fn); }
  window.addEventListener('beforeunload', function (e) { if (LS.out) e.stopImmediatePropagation(); });
  window.addEventListener('pagehide', function (e) {
    if (LS.out) { e.stopImmediatePropagation(); return; }
    if (LS.own) {
      LS.own = false; clearInterval(LS.timer);
      try { fetch(leaseUrl('release'), { cache: 'no-store', keepalive: true }).then(null, function () {}); } catch (x) { /* 무시 */ }
    }
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && LS.app && !LS.out) leaseStart(); });   // 뒤로-앞으로 캐시에서 돌아옴

  /* ── 카메라 인식 결과 칸(261222) — 도구 두 곳. AI 가 알아본 것을 크게.
     opt = {title, text, empty, hint}. text 가 '컵(82%) | 공(74%)' · 'Victory(0.91)' 꼴이면 이름 + 막대 + %, 아니면 글자 그대로 크게.
     서버가 준 글자는 data-raw 에 그대로 둔다(시험·다른 코드가 읽는 값) */
  function seeResult(box, opt) {
    var text = opt.text || '', key = [opt.title, text, opt.empty].join('\u0001');
    if (box._see === key) return;
    box._see = key;
    box.setAttribute('data-raw', text);
    box.classList.add('pb-see');
    box.classList.toggle('is-none', !text);
    box.textContent = '';
    function add(tag, cls, txt, to) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; (to || box).appendChild(e); return e; }
    add('strong', '', opt.title);
    if (!text) { add('p', 'pb-see__big', opt.empty); if (opt.hint) add('small', '', opt.hint); return; }
    // 얼굴 방향·거리(261223): '42cm/TR' → 3×3 칸에서 보는 쪽만 켠다. 방향은 카메라 그림 기준(그림을 뒤집지 않는다), 0cm 는 못 잰 것
    var looks = opt.look && text.split(' | ').map(function (s) { return /^(\d+)cm\/([TCB])([LCR])$/.exec(s); });
    if (looks && looks.indexOf(null) < 0) {
      var wrap = add('div', 'pb-look');
      looks.forEach(function (m) {
        var one = add('div', 'pb-look__one', '', wrap), map = add('div', 'pb-look__map', '', one), say = add('div', 'pb-look__say', '', one);
        map.setAttribute('aria-hidden', 'true');
        'TCB'.split('').forEach(function (r) { 'LCR'.split('').forEach(function (c) { add('i', r === m[2] && c === m[3] ? 'is-on' : '', '', map); }); });
        add('b', '', opt.look(m[2] + m[3]), say);
        if (+m[1]) add('span', '', opt.far(m[1]), say);
      });
      return;
    }
    var rows = opt.rows === false ? null : text.split(' | ').map(function (s) {
      var m = /^(.+)\((\d+(?:\.\d+)?)(%?)\)$/.exec(s);
      return m ? { name: m[1], pct: Math.max(0, Math.min(100, Math.round(m[3] ? +m[2] : +m[2] * 100))) } : null;
    });
    if (!rows || rows.indexOf(null) >= 0) { add('p', 'pb-see__big', text); return; }
    rows.sort(function (a, b) { return b.pct - a.pct; });
    rows.slice(0, 4).forEach(function (r) {
      var row = add('div', 'pb-see__row');
      add('b', '', r.name, row);
      add('i', '', '', add('span', '', '', row)).style.width = r.pct + '%';
      add('em', '', r.pct + '%', row);
    });
    if (rows.length > 4) add('small', '', '+' + (rows.length - 4));
  }

  /* ── 개발자 스타일 화면 부품 (261222, 사용자 승인 시안) ─────────────────────────────
     아래 파란 상태 줄 · '같은 일을 하는 코드' · 소리 파형. 기본 스타일에서는 아무것도 하지 않는다(코딩·도구·AI 가르치기·대화만) */
  var DEV_BAR = {}, DEV_APPS = { code: 1, tools: 1, classifier: 1, llm: 1 };
  function isDev() { return document.documentElement.getAttribute('data-style') === 'dev'; }
  // key 마다 한 칸. 같은 key 로 다시 부르면 글자만 바뀌고, 빈 글자면 칸이 사라진다. right 면 오른쪽 끝
  function devBar(key, txt, right) { DEV_BAR[key] = { t: txt == null ? '' : String(txt), r: !!right }; drawDevBar(); }
  function drawDevBar() {
    var bar = document.getElementById('pb_devbar');
    if (!bar) return;
    ['', 'r'].forEach(function (side) {
      var box = bar.children[side ? 1 : 0];
      Object.keys(DEV_BAR).forEach(function (k) {
        var d = DEV_BAR[k], el = bar.querySelector('[data-k="' + k + '"]');
        if (d.r !== !!side) return;
        if (!d.t) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('span'); el.setAttribute('data-k', k); box.appendChild(el); }
        if (el.textContent !== d.t) el.textContent = d.t;
      });
    });
  }
  function initDevBar() {
    var app = document.body.getAttribute('data-pb-help');
    if (!isDev() || !DEV_APPS[app] || document.getElementById('pb_devbar')) return;
    document.documentElement.classList.add('pb-has-devbar');
    var f = document.createElement('footer');
    f.id = 'pb_devbar'; f.className = 'pb-devbar';
    f.innerHTML = '<div></div><div></div>';
    document.body.appendChild(f);
    DEV_BAR = Object.assign({ host: { t: 'pi@' + location.hostname, r: false } }, DEV_BAR);
    drawDevBar();
    // 상단바의 연결 칩(로봇 연결됨 등)을 상태 줄에도
    var chip = document.querySelector('#onoff_val, .pb-conn');
    if (chip) {
      var sync = function () { devBar('state', chip.getAttribute('data-label') || chip.textContent); };
      new MutationObserver(sync).observe(chip, { attributes: true, childList: true, characterData: true, subtree: true });
      sync();
    }
  }
  // 파이썬 글자를 색칠한 HTML 로(주석 · 글자 · 숫자 · 예약어 · 부르는 이름)
  function pyHtml(src) {
    var e = function (s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var re = /(#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(from|import|as|for|in|while|if|else|def|return|True|False|None)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\()/g;
    var out = '', at = 0, m;
    while ((m = re.exec(src))) {
      out += e(src.slice(at, m.index)) + '<i class="' + (m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 'f') + '">' + e(m[0]) + '</i>';
      at = m.index + m[0].length;
    }
    return out + e(src.slice(at));
  }
  // 파이썬 글자 값('…') — 따옴표·역슬래시·줄바꿈을 막는다
  function pyStr(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'"; }
  // 소리 파형: bars 는 0~1 값들. 비면 가운데 줄만
  function waveSvg(bars) {
    bars = bars || [];
    var n = Math.max(1, bars.length), s = '';
    bars.forEach(function (v, i) { var h = Math.max(.6, Math.min(1, v) * 70); s += '<rect x="' + (i * 4 + .7) + '" y="' + (75 - h).toFixed(1) + '" width="2.6" height="' + (h * 2).toFixed(1) + '"/>'; });
    return '<svg class="pb-wave' + (bars.length ? '' : ' is-empty') + '" viewBox="0 0 ' + n * 4 + ' 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 75H' + n * 4 + '"/>' + s + '</svg>';
  }

  // 도구 [음성] 개발자 스타일 — 파형 칸과 코드 칸을 붙이고 손잡이를 돌려준다(파이보·PiBrain 도구가 같이 쓴다).
  // o: {root: 붙일 곳, text(), voice(), mic: 마이크가 있나}
  function devSpeech(o) {
    var L = curLang() === 'en', vol = 80, info = null;
    var mk = function (cls) { var s = document.createElement('section'); s.className = cls; s.innerHTML = '<h3 class="sd-h"></h3>'; o.root.appendChild(s); return s; };
    var w = mk('sd-wave'), c = mk('sd-code');
    w.insertAdjacentHTML('beforeend', '<div class="sd-wave__b"></div><p></p>');
    c.insertAdjacentHTML('beforeend', '<pre class="pb-code"></pre>');
    function wave(d) { if (d) info = d; drawWave(); }
    function drawWave() {
      L = curLang() === 'en';
      w.querySelector('h3').innerHTML = '<b>waveform</b> ' + (L ? 'Microphone' : '마이크 소리');
      w.querySelector('.sd-wave__b').innerHTML = waveSvg(info && info.bars);
      w.querySelector('p').textContent = info && info.bars && info.bars.length ? info.sec + ' s' + (info.peak != null ? ' · peak ' + info.peak + ' dBFS' : '')
        : (L ? 'Speak or record, and the sound shows here.' : '말하거나 녹음하면 들은 소리가 여기에 나와요.');
    }
    function code() {
      L = curLang() === 'en';
      var v = o.voice(), t = (o.text() || '').replace(/\s+/g, ' ').trim() || (L ? 'Hello!' : '안녕하세요!'), esp = v === 'espeak', f = "'/home/pi/hello.wav'", mic = o.mic();
      var cls = [esp ? 'Speech' : 'SpeechOnDevice'].concat(mic ? ['SpeechToText'] : []);
      c.querySelector('h3').innerHTML = '<b>' + (L ? 'The same thing in code' : '같은 일을 하는 코드') + '</b>';
      c.querySelector('pre').innerHTML = pyHtml('from openpibo.speech import ' + cls.join(', ') + '\nfrom openpibo.audio import Audio\n\n' + cls[0] + '().tts(' + pyStr(t) + ',\n    ' + f + ', voice=' + pyStr(v) + ')\n' +
        'Audio().play(' + f + ', ' + vol + ', False)' + (mic ? '\n\nprint(SpeechToText().listen(timeout=10))' : ''));
      if (o.volume) o.volume(vol);
    }
    fetch('http://' + location.hostname + ':' + (new URLSearchParams(location.search).get('ide') || 80) + '/ui_volume', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { vol = d.volume; code(); }, function () { /* 80 으로 둔다 */ });
    drawWave(); code();
    return { wave: wave, code: code, draw: function () { drawWave(); code(); } };
  }

  window.PiboUI = {
    devSpeech: devSpeech,
    isDev: isDev, devBar: devBar, pyHtml: pyHtml, pyStr: pyStr, waveSvg: waveSvg,
    confirm: confirmBox,
    defaultVoice: defaultVoice,
    setLeaveGuard: setLeaveGuard,
    leaveOk: function () { return leaveApproved; },
    toast: toast, banner: banner, hideBanner: hideBanner, watchSocket: watchSocket,
    tabPrefix: tabPrefix, goHome: goHome, restartSelf: restartSelf, restartInPlace: restartInPlace, enterService: enterService,
    busy: busy, text: tr, lang: curLang,
    getTheme: getTheme, setTheme: setTheme, getStyle: getStyle, setStyle: setStyle, ui: UI, countTo: countTo, seeResult: seeResult,
    fullscreen: fsToggle, screenReset: screenReset, initSteppers: initSteppers, leaseAsk: leaseAsk, onKicked: onKicked,
    leaseOwn: function () { return LS.own; }   // 이 화면이 사용권을 쥐었나(묻는 창이 떠 있는 동안은 false)
  };

  /* ── 숫자 칸 [−] 값 [+] (261130 — 되돌린 디자인 커밋에서 기능만 다시, 261201) ──
     data-pb-step 이 붙은 input[type=number] 만 감싼다(모터 점 숫자 등은 그대로). 누르면 step 만큼 올리고 min~max 로 자른 뒤 input·change 를 보낸다 */
  function stepNum(inp, dir) {
    if (inp.disabled) return;
    var st = parseFloat(inp.getAttribute('data-pb-step')) || parseFloat(inp.step) || 1, v = parseFloat(inp.value);
    if (isNaN(v)) v = parseFloat(inp.min) || 0;
    v = Math.round((v + dir * st) / st) * st;
    if (inp.min !== '' && v < parseFloat(inp.min)) v = parseFloat(inp.min);
    if (inp.max !== '' && v > parseFloat(inp.max)) v = parseFloat(inp.max);
    inp.value = String(+v.toFixed(3));
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function initSteppers(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('input[type=number][data-pb-step]'), function (inp) {
      if (inp.parentNode && inp.parentNode.classList && inp.parentNode.classList.contains('pb-step')) return;
      var w = document.createElement('span'); w.className = 'pb-step';
      inp.parentNode.insertBefore(w, inp);
      var mk = function (dir, txt) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'pb-step__b'; b.tabIndex = -1;
        b.textContent = txt; b.setAttribute('aria-hidden', 'true');
        b.addEventListener('click', function () { stepNum(inp, dir); });
        return b;
      };
      w.appendChild(mk(-1, '\u2212')); w.appendChild(inp); w.appendChild(mk(1, '+'));
    });
  }

  /* ── 앱 메뉴 (261201, 사용자 — '통합 솔루션 느낌') ─────────────────────────
     상단바 제품 이름 옆 [앱] → 앱 여덟 개(색 아이콘 · 이름 · 한 줄)를 고르면 처음 화면을 거치지 않고 바로 옮긴다.
     body[data-pb-help] 가 있는 앱 화면(코딩·도구·AI 가르치기·대화·카드 코딩·로봇 놀이)에만. 대문은 그 자체가 앱 고르는 곳이라 없다.
     옮기는 길은 대문과 같다: 코딩은 /ide, 서비스 앱은 대기 페이지(enterService — 사용권·켜기는 대기 페이지가 한다), 설정은 대문 창(/?settings=1),
     도움말은 8080. 코딩은 저장 안 한 게 있으면 먼저 묻는다(PiboIDE.leave). 문구는 아래 APP_TEXT(두 제품 같은 파일 — piBrain 은 *_pb) */
  var APP_LIST = [
    { id: 'code', icon: 'fa-code', col: '#2f72d6' },
    { id: 'tools', svc: 'tools', icon: 'fa-screwdriver-wrench', col: '#d4502a' },
    { id: 'classifier', svc: 'classifier', icon: 'fa-graduation-cap', col: '#7454d0' },
    { id: 'llm', svc: 'llm', icon: 'fa-comments', col: '#2a8a55' },
    { id: 'cards', svc: 'cards', icon: 'fa-shapes', col: '#c96506' },
    { id: 'play', svc: 'play', icon: 'fa-gamepad', col: '#127f86' },
    { id: 'settings', icon: 'fa-gear', col: '#68737f' },
    { id: 'guide', icon: 'fa-circle-question', col: '#b07d08' }
  ];
  var APP_TEXT = {
    apps:       { ko: '앱', en: 'Apps' },
    apps_title: { ko: '{0} 앱', en: '{0} apps' },
    apps_now:   { ko: '지금 쓰는 앱', en: 'Current app' },
    code:       { ko: ['코딩', '블록 · 파이썬'], en: ['Coding', 'Blocks · Python'] },
    tools:      { ko: ['도구', '동작 · 카메라 · 음성 · 기기'], en: ['Tools', 'Motion · Camera · Voice · Device'] },
    tools_pb:   { ko: ['도구', '버튼 · LED · 카메라 · 음성'], en: ['Tools', 'Buttons · LED · Camera · Voice'] },
    classifier: { ko: ['AI 가르치기', '사진 · 손 · 얼굴 · 몸'], en: ['Teach AI', 'Photos · Hands · Faces · Bodies'] },
    llm:        { ko: ['대화', '글로 이야기해요'], en: ['Chat', 'Talk in text'] },
    cards:      { ko: ['카드 코딩', '순서 · 반복 익히기'], en: ['Card coding', 'Steps and loops'] },
    play:       { ko: ['로봇 놀이', '키우기 · 조종하기'], en: ['Robot play', 'Pet · Remote control'] },
    play_pb:    { ko: ['로봇 놀이', '키우기 · 픽셀 그림'], en: ['Robot play', 'Pet · Pixel art'] },
    settings:   { ko: ['설정', '밝기 · WiFi · 전원'], en: ['Settings', 'Brightness · WiFi · Power'] },
    guide:      { ko: ['도움말', '사용법 · 블록 가이드'], en: ['Help', 'How-to · Block guide'] }
  };
  function appTx(k) { var l = curLang() === 'en' ? 'en' : 'ko', v = APP_TEXT[k]; return v ? v[l] : k; }
  var appPop = null, appBtn = null;
  function isBrain() { return /brain/i.test(document.documentElement.getAttribute('data-product') || ''); }
  function appGo(a) {
    var host = location.hostname;
    var go = function () {
      fsLeaving = Date.now();
      if (a.id === 'code') location.href = 'http://' + host + '/ide';
      else if (a.id === 'settings') location.href = 'http://' + host + '/?settings=1';
      else if (a.id === 'guide') location.href = 'http://' + host + ':8080/?lang=' + curLang();
      else if (a.id === 'home') location.href = 'http://' + host + '/';
      else enterService(a.svc);
    };
    if (window.PiboIDE && typeof PiboIDE.leave === 'function') PiboIDE.leave(go); else confirmLeave(go);
  }
  function appClose() {
    if (!appPop) return;
    appPop.parentNode && appPop.parentNode.removeChild(appPop); appPop = null;
    if (appBtn) appBtn.setAttribute('aria-expanded', 'false');
  }
  function appOpen() {
    appClose();
    var cur = document.body.getAttribute('data-pb-help') || '', brain = isBrain();
    var prod = brain ? 'piBrain' : 'piBo';
    var pop = document.createElement('div');
    pop.className = 'pb-apps'; pop.id = 'pb_apps'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', fmt(appTx('apps_title'), [prod]));
    var h = '<div class="pb-apps__head">' + esc(fmt(appTx('apps_title'), [prod])) + '</div><div class="pb-apps__grid">';
    APP_LIST.forEach(function (a) {
      var t = appTx(brain && APP_TEXT[a.id + '_pb'] ? a.id + '_pb' : a.id), now = a.id === cur;
      h += '<button type="button" class="pb-apps__item' + (now ? ' is-now' : '') + '" data-app="' + a.id + '"' + (now ? ' aria-current="page"' : '') + '>' +
           '<span class="pb-apps__ic" style="background:' + a.col + '"><i class="fa-solid ' + a.icon + '" aria-hidden="true"></i></span>' +
           '<span class="pb-apps__tx"><b>' + esc(t[0]) + '</b><small>' + esc(now ? appTx('apps_now') : t[1]) + '</small></span></button>';
    });
    h += '</div><div class="pb-apps__foot"><button type="button" class="pb-apps__home" data-app="home"><i class="fa-solid fa-house" aria-hidden="true"></i><span>' + esc(tr('home')) + '</span></button>' +
         '<span class="pb-apps__host">' + esc(prod + ' · ' + location.hostname) + '</span></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
    var r = appBtn.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth;
    pop.style.top = Math.round(r.bottom + 8) + 'px';
    pop.style.left = Math.round(Math.max(8, Math.min(vw - pop.offsetWidth - 8, r.left))) + 'px';
    pop.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-app]') : null;
      if (!b) return;
      var id = b.getAttribute('data-app');
      if (id === cur) { appClose(); appBtn.focus(); return; }
      var a = id === 'home' ? { id: 'home' } : APP_LIST.filter(function (x) { return x.id === id; })[0];
      appClose(); appGo(a);
    });
    appBtn.setAttribute('aria-expanded', 'true');
    appPop = pop;
    var first = pop.querySelector('.pb-apps__item.is-now') || pop.querySelector('.pb-apps__item');
    if (first) first.focus();
  }
  function fmt(s, a) { return String(s).replace(/\{(\d)\}/g, function (m, i) { return a[i] == null ? '' : a[i]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function addAppMenu() {
    if (!document.body.getAttribute('data-pb-help') || document.getElementById('pb_apps_bt')) return;
    var brand = document.querySelector('.pb-header__brand, .v2-brand');
    if (!brand || !brand.parentNode) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'pb_apps_bt'; b.className = 'pb-apps-bt';
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'pb_apps');
    b.innerHTML = '<i class="fa-solid fa-grip" aria-hidden="true"></i><span></span>';
    function label() { b.lastChild.textContent = appTx('apps'); b.title = appTx('apps'); }
    label();
    brand.parentNode.insertBefore(b, brand.nextSibling);
    // 제품 이름 칸 안의 상태 칩(도구 '로봇 준비 중' 등)은 [앱] 뒤로 꺼낸다 — [앱] 자리가 칩 길이로 흔들리지 않게,
    // 칩을 눌러도 로봇 화면 초기화(screenReset)가 안 돌게(261201, 사용자 b안). 앱 코드는 칩을 id 로 찾으니 그대로
    var app = brand.querySelector('.pb-header__app');
    if (app && app.nextSibling) {
      var st = document.createElement('span'); st.className = 'pb-header__status';
      var n = app.nextSibling;
      while (n) { var nx = n.nextSibling; if (n.nodeType === 1) st.appendChild(n); else brand.removeChild(n); n = nx; }
      if (st.firstChild) { b.parentNode.insertBefore(st, b.nextSibling); b.classList.add('has-status'); }
    }
    appBtn = b;
    b.addEventListener('click', function (e) { e.stopPropagation(); if (appPop) appClose(); else appOpen(); });
    document.addEventListener('click', function (e) { if (appPop && !appPop.contains(e.target)) appClose(); });
    document.addEventListener('keydown', function (e) {
      if (!appPop) return;
      if (e.key === 'Escape') { appClose(); b.focus(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var items = Array.prototype.slice.call(appPop.querySelectorAll('.pb-apps__item')), i = items.indexOf(document.activeElement);
        if (i < 0) return;
        var d = e.key === 'ArrowDown' ? 2 : e.key === 'ArrowUp' ? -2 : e.key === 'ArrowRight' ? 1 : -1;
        var n = items[Math.max(0, Math.min(items.length - 1, i + d))]; if (n) { n.focus(); e.preventDefault(); }
      }
    });
    window.addEventListener('resize', appClose);
    var sel = document.getElementById('language') || document.getElementById('lang_sel');
    if (sel) sel.addEventListener('change', function () { setTimeout(function () { label(); if (appPop) appOpen(); }, 0); });
  }

  /* 언어 — 고르면 쿠키 pibo_lang 에도 적는다(261215). 쿠키는 포트와 상관없이 같아 모든 앱·대기 페이지·도움말이 같은 언어로 뜬다.
     읽는 쪽은 각 ko2en.js 끝(쿠키가 있으면 그 값). 밝기(pibo_theme)·스타일(pibo_style)과 같은 방식 */
  function setLangCookie(v) {
    if (v !== 'ko' && v !== 'en') return;
    try { document.cookie = 'pibo_lang=' + v + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) { /* 무시 */ }
  }
  function initLangCookie() {
    var sel = document.getElementById('language') || document.getElementById('lang_sel');
    if (sel) sel.addEventListener('change', function () { setLangCookie(sel.value); });
  }

  function initAll() { leaseStart(); initShell(); addThemeButton(); syncThemeButtons(); initFullscreen(); watchTitle(); markAlerts(); initBrand(); initHomeButton(); addHelpButton(); initNames(); initSteppers(); addAppMenu(); initLangCookie(); initDevBar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
