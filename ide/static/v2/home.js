/* ==========================================================================
   첫 화면(대문, 261123) — / . 파이보·PiBrain 같은 파일(제품은 <html data-product>).
   앱 서버는 그대로 따로 돈다. 여기선 고르기만 한다:
     코딩 → /ide (같은 탭) · 도구·AI 가르치기·대화·카드 코딩·로봇 놀이·H/W 검수 → 대기 페이지(launch.html)를 같은 탭으로
     (카드 코딩 cards/ 50060 · 로봇 놀이 play/ 50070 — 261123 에 폴더·서버를 나눴다. 로봇 놀이 안은 키우기 +
      파이보 조종하기 / PiBrain 픽셀 그림)
     설정 → 이 화면 안의 창(밝기·WiFi·로봇 화면·공장 초기화·전원 끄기) · 도움말 → :8080
     [이어서 하기] 파일 → /ide?open=<경로> · 모델 → AI 가르치기
   상태·최근 파일·모델·켜진 앱은 IDE 의 GET /home_info(10초마다, 화면이 보일 때만).
   문구는 IDE ko2en.js 의 home_* 키, 버튼 이름은 nav_* 를 같이 쓴다.
   '학습지' 컨셉(261123, 사용자 — ai-lab 과 같게, 디자이너가 한 것처럼): 활동지 한 장(철 구멍·여백선) · 활동 1~3 · 활동 카드.
   카드 그림은 파이보 캐릭터가 그 일을 하는 장면(pibo-art.js, 261123 사용자 — 대문만. 앱 안·상단바는 Font Awesome 기호 그대로). 모양은 home.css
   ========================================================================== */
(function () {
  'use strict';
  var PRODUCT = document.documentElement.getAttribute('data-product') || 'piBo';
  var PIBRAIN = /brain/i.test(PRODUCT);
  var HOST = location.hostname;
  var $ = function (id) { return document.getElementById(id); };
  var LAST = 'pibo_home_last';
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 사생활 모드 */ } }
  };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = String(s == null ? '' : s); return d.innerHTML; };

  // 앱 — 묶음 세 개. svc 가 있으면 대기 페이지로(서비스를 켜고 기다린다), go 는 로봇 놀이 안의 화면
  var APPS = [
    { id: 'code',  sec: 'make', name: 'home_code', desc: 'home_code_d', dev: 'home_dev_code', port: ':80/ide', icon: 'fa-code' },
    { id: 'tools', sec: 'make', name: 'nav_tools', desc: PIBRAIN ? 'home_tools_d_pb' : 'home_tools_d', dev: PIBRAIN ? 'home_dev_tools_pb' : 'home_dev_tools', port: ':50000', svc: 'tools', icon: 'fa-screwdriver-wrench' },
    { id: 'classifier', sec: 'make', name: 'home_cls',  desc: 'home_cls_d', dev: 'home_dev_cls', port: ':50010', svc: 'classifier', icon: 'fa-graduation-cap' },
    { id: 'llm',   sec: 'make', name: 'nav_llm',   desc: 'home_llm_d', dev: 'home_dev_llm', port: ':50030', svc: 'llm', icon: 'fa-comments' },
    { id: 'cards', sec: 'play', name: 'home_cards', desc: 'home_cards_d', dev: 'home_dev_cards', port: ':50060', svc: 'cards', icon: 'fa-shapes' },
    { id: 'play',  sec: 'play', name: 'home_play',  desc: PIBRAIN ? 'home_play_d_pb' : 'home_play_d', port: ':50070', svc: 'play', icon: 'fa-gamepad' },
    { id: 'settings', sec: 'admin', name: 'v2_settings', desc: 'home_settings_d', icon: 'fa-gear' },
    { id: 'guide', sec: 'admin', name: 'nav_guide', desc: 'home_guide_d', icon: 'fa-circle-question' }
  ];
  // H/W 검수는 자주 쓰지 않아 설정 안에 둔다(261123, 사용자 — 앱 8개로 짝수)
  var HWTEST = { id: 'hwtest', svc: 'hwtest' };

  var info = null, offline = false;

  function isDev() { return document.documentElement.getAttribute('data-style') === 'dev'; }
  function curLang() { try { return lang; } catch (e) { return 'ko'; } }

  function applyText() {
    document.documentElement.lang = curLang();
    Array.prototype.forEach.call(document.querySelectorAll('[data-key]'), function (el) { el.textContent = t(el.getAttribute('data-key')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-title-key]'), function (el) { el.title = t(el.getAttribute('data-title-key')); });
    var sel = $('language'); if (sel) sel.value = curLang();
    $('dh_title').textContent = t('home_hello_dev', PRODUCT);
    $('home_mode').setAttribute('aria-label', t('home_set_style'));
    syncStyle();
  }

  // 화면 스타일 [기본 | 개발자] — 위쪽 줄과 [설정] 이 같은 값. 로봇에 저장(POST /ui_style)하므로 이 로봇에 붙는 모든 기기에 같이
  function syncStyle() {
    var cur = isDev() ? 'dev' : 'paper';
    Array.prototype.forEach.call(document.querySelectorAll('[data-mode-pick], [data-style-pick]'), function (x) {
      x.setAttribute('aria-checked', String((x.getAttribute('data-mode-pick') || x.getAttribute('data-style-pick')) === cur));
    });
  }
  function saveStyle(s, say) {
    if ((s === 'dev') === isDev()) return;
    fetch(location.origin + '/ui_style', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ style: s }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function () {
        if (window.PiboUI) PiboUI.setStyle(s);
        render();
        if (say && window.PiboUI) PiboUI.toast(t('home_style_note'), 'info', 3500);
      })
      .catch(function () { if (window.PiboUI) PiboUI.toast(t('home_style_fail'), 'error', 3000); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-mode-pick]'), function (b) {
    b.addEventListener('click', function () { saveStyle(b.getAttribute('data-mode-pick'), true); });
  });

  function urlFor(a) {
    if (a.id === 'code') return location.origin + '/ide';
    if (a.id === 'guide') return 'http://' + HOST + ':8080/?lang=' + curLang();
    return null;
  }

  function go(a, btn) {
    if (a.id === 'settings') { openSettings(); return; }
    enter(a, btn);
  }
  // 로봇 하나에 화면 하나(261129) — 다른 곳이 쓰고 있으면 '끊고 여기서 쓸까요?' 를 먼저 묻는다(키트 leaseAsk). 도움말은 묻지 않는다
  function enter(a, btn, url) {
    if (a.id !== 'guide' && window.PiboUI && PiboUI.leaseAsk) { PiboUI.leaseAsk(a.svc || a.id, function () { enterNow(a, btn, url); }); return; }
    enterNow(a, btn, url);
  }
  function enterNow(a, btn, url) {
    store.set(LAST, a.id);
    var body = document.body;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (btn) { btn.setAttribute('data-go', ''); body.setAttribute('data-going', ''); }
    setTimeout(function () {
      if (a.svc && window.PiboUI && PiboUI.enterService) PiboUI.enterService(a.svc, a.go);
      else location.href = url || urlFor(a);
    }, reduce ? 0 : 170);
  }

  function renderApps() {
    var running = info && info.running;
    var runApp = null;
    APPS.forEach(function (a) { if (running && (a.svc || a.id) === running && !a.go && !runApp) runApp = a.id; });
    // data-ring = 켜진 앱(빨간 도장 '켜져 있음'), 켜진 게 없으면 마지막에 쓴 앱(노란 꼬리표 '지난번')
    var ring = runApp || store.get(LAST) || '';
    // 10초마다 상태를 받을 때 바뀐 게 없으면 그대로 둔다(261126) — 전엔 매번 카드 8장을 새로 만들어
    // 등장 움직임이 다시 돌고(깜빡임) 키보드 포커스가 풀렸다
    var key = [typeof lang !== 'undefined' ? lang : '', ring, runApp, isDev(), offline].join('|');
    if (key === renderApps.key) return;
    renderApps.key = key;
    ['make', 'play', 'admin'].forEach(function (sec) { $('apps_' + sec).innerHTML = ''; });
    $('dh_apps').innerHTML = $('dh_btns').innerHTML = '';
    if (isDev()) { renderDevApps(runApp); return; }
    ['make', 'play', 'admin'].forEach(function (sec) {
      var box = $('apps_' + sec);
      APPS.filter(function (a) { return a.sec === sec; }).forEach(function (a, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'home-app';
        b.style.animationDelay = (i * 45) + 'ms';
        b.setAttribute('data-app', a.id);
        if (a.id === ring) b.setAttribute('data-ring', runApp ? 'run' : 'last');
        var tag = runApp === a.id ? '<span class="home-run">' + esc(t('home_running')) + '</span>'
          : (a.id === ring ? '<span class="home-tag">' + esc(t('home_last')) + '</span>' : '');
        // 그림: 파이보 캐릭터 장면(pibo-art.js). 못 불러오면 IDE 상단바와 같은 Font Awesome 기호
        // 이름 앞 작은 아이콘 = 상단바·대기 페이지의 같은 아이콘(261123, 사용자 — 작은 아이콘과 대문 그림이 이어져 보이게)
        var pic = (window.PiboArt && PiboArt.scenes.indexOf(a.id) >= 0)
          ? '<span class="home-app__art">' + PiboArt.svg(a.id) + '</span>'
          : '<span class="home-app__ic"><i class="fa-solid ' + a.icon + '"></i></span>';
        b.innerHTML = pic +
          '<span class="home-app__tx"><b>' + (pic.indexOf('home-app__art') > 0 ? '<i class="home-app__nic fa-solid ' + a.icon + '" aria-hidden="true"></i>' : '') + esc(t(a.name)) + '</b><span class="home-app__d">' + esc(t(a.desc)) + '</span></span>' +
          '<span class="home-app__go"><span>' + esc(t('home_start')) + '</span><i class="fa-solid fa-arrow-right"></i></span>' + tag;
        b.addEventListener('click', function () { go(a, b); });
        box.appendChild(b);
      });
    });
  }

  /* ── 개발자 스타일의 대문(261223, 사용자 승인 시안) — 앱 목록 표 · 파이썬 예제 · 시스템 · 최근 파일 · 내 모델 · 아래 상태 줄 ── */
  function renderDevApps(runApp) {
    APPS.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-app', a.id);
      if (a.sec === 'admin') {   // 설정 · 도움말은 제목 줄 오른쪽 버튼
        b.className = 'dh__btn';
        b.innerHTML = '<i class="fa-solid ' + a.icon + '"></i><span>' + esc(t(a.id === 'guide' ? 'home_dev_guide' : a.name)) + '</span>';
      } else {
        var on = !offline && (a.id === 'code' || a.id === runApp);   // 코딩은 이 화면을 주는 서버라 연결돼 있으면 늘 켜져 있다
        b.className = 'dh-app';
        b.innerHTML = '<i class="fa-solid ' + a.icon + '" aria-hidden="true"></i><b>' + esc(t(a.name)) + '</b><span class="dh-app__d">' + esc(t(a.dev || a.desc)) + '</span>' +
          '<span class="dh-app__p">' + a.port + '</span><span class="dh-app__s"' + (on ? ' data-on' : '') + '>' + esc(t(on ? 'home_running' : 'home_dev_off')) + '</span>' +
          '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
      }
      b.addEventListener('click', function () { go(a, b); });
      $(a.sec === 'admin' ? 'dh_btns' : 'dh_apps').appendChild(b);
    });
  }
  // 파이썬 예제 — 기기의 예제 폴더에 있는 것만(예제는 공장 초기화 때 복사된다). 하나도 없으면 칸째로 숨긴다
  var DEV_EX = [['dev_speed.py', 'home_ex_speed', 'home_ex_speed_d'], ['dev_inspect.py', 'home_ex_inspect', 'home_ex_inspect_d'],
    ['dev_voice.py', 'home_ex_voice', 'STT · LLM · TTS'], ['dev_api.py', 'home_ex_api', 'FastAPI · REST']];
  var exFiles = null;
  function openExample(f, b) { enter(APPS[0], b, location.origin + '/ide?example=' + f); }
  function renderDevExamples() {
    if (!isDev()) return;
    if (!exFiles) {
      exFiles = [];
      fetch(location.origin + '/examples_list', { cache: 'no-store' }).then(function (r) { return r.json(); })
        .then(function (j) { exFiles = (j && j.files) || []; renderDevExamples(); }).catch(function () { exFiles = null; });
      return;
    }
    var box = $('dh_ex_list'), list = DEV_EX.filter(function (e) { return exFiles.indexOf(e[0]) >= 0; });
    $('dh_ex').hidden = !list.length;
    box.innerHTML = '';
    list.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dh-ex'; b.setAttribute('data-example', e[0]);
      b.innerHTML = '<b>' + esc(t(e[1])) + '</b><code>' + e[0] + '</code><small>' + esc(/^home_/.test(e[2]) ? t(e[2]) : e[2]) + '</small>';
      b.addEventListener('click', function () { openExample(e[0], b); });
      box.appendChild(b);
    });
  }
  $('dh_ex_all').addEventListener('click', function () { openExample('all'); });
  function renderDevSide(s, ip) {
    var bar = function (v) { return '<u><i style="width:' + Math.max(0, Math.min(100, parseInt(v, 10) || 0)) + '%"></i></u>'; };
    var up = Math.floor(Number(s.uptime) || 0), rows = [['version', esc(s.version || '—')]];
    if (s.serial) rows.push(['serial', esc(s.serial)]);
    rows.push(['uptime', esc(up ? t('v2_uptime', Math.floor(up / 3600), Math.floor(up % 3600 / 60)) : '—')]);
    if (s.temp) rows.push(['cpu', esc(s.temp)]);
    if (s.mem != null) rows.push(['memory', bar(s.mem) + esc(s.mem + '%')]);
    if (!PIBRAIN && s.battery != null && s.battery !== '') rows.push(['battery', bar(s.battery) + '<span>' + esc(s.battery + (s.dc ? ' · ' + t('home_dc') : '')) + '</span>']);
    rows.push(['wifi', esc(s.ssid || '—')]);
    if (s.wifi_ip) rows.push(['ip', esc(s.wifi_ip)]);
    if (s.wired_ip) rows.push(['ethernet', esc(s.wired_ip)]);
    $('dh_sys').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('');
    $('dh_host').textContent = $('dh_bar_host').textContent = 'pi@' + ip;
    $('dh_conn').textContent = t(offline ? 'v2_disconnected' : 'v2_connected');
    if (offline) $('dh_conn').setAttribute('data-off', ''); else $('dh_conn').removeAttribute('data-off');
    $('dh_bar_ver').textContent = s.version || '';
    $('dh_bar_cpu').textContent = s.temp ? 'CPU ' + s.temp : '';
    $('dh_bar_mem').textContent = s.mem != null ? 'MEM ' + s.mem + '%' : '';
  }

  // 켜진 시간 도장 — 기기는 오프라인이라 날짜·시계를 못 믿는다(261123, 사용자). 날짜 대신 uptime(IDE 아래 상태 줄과 같은 글)
  function uptimeText(up) {
    up = Math.max(0, Math.floor(Number(up) || 0));
    return '<b>' + esc(up ? t('v2_uptime', Math.floor(up / 3600), Math.floor(up % 3600 / 60)) : '—') + '</b><span>' + esc(t('home_uptime')) + '</span>';
  }

  // 얼마 전 — 기기 시계끼리 뺀다(info.now - mtime). 태블릿 시계와 달라도, 기기 날짜가 틀려도 순서·간격은 맞다
  function ago(ts) {
    var now = (info && info.now) || Math.floor(Date.now() / 1000), d = Math.max(0, now - ts);
    if (d < 60) return t('home_ago_now');
    if (d < 3600) return t('home_ago_min', Math.floor(d / 60));
    if (d < 86400) return t('home_ago_hour', Math.floor(d / 3600));
    return t('home_ago_day', Math.floor(d / 86400));
  }

  function renderFoot(s) {
    var f = $('home_foot'); if (!f) return;
    f.innerHTML = '<span><b>' + esc(PRODUCT) + '</b>' + (s.version ? ' · ' + esc(s.version) : '') + '</span>' +
      '<span>© Circulus</span>' +
      '<a href="' + esc(urlFor(APPS[7])) + '"><i class="fa-solid fa-circle-question"></i>' + esc(t('nav_guide')) + '</a>' +
      '<a href="' + esc(sourceUrl()) + '" target="_blank" rel="noopener"><i class="fa-solid fa-scale-balanced"></i>' + esc(t('home_foot_license')) + '</a>';
  }

  function renderSide() {
    var s = info || {};
    var ip = s.wifi_ip || s.wired_ip || HOST;
    var sub = $('home_sub');
    if (offline) sub.setAttribute('data-off', ''); else sub.removeAttribute('data-off');
    sub.innerHTML = esc(PRODUCT) + ' · ' + esc(ip) + ' · <span class="home-dot"></span>' + esc(t(offline ? 'v2_disconnected' : 'v2_connected'));

    renderDevSide(s, ip);
    $('st_ver').textContent = s.version || '';
    renderFoot(s);
    $('home_date').innerHTML = uptimeText(s.uptime);
    var rows = [];
    // 261123: IDE 아래 상태 줄을 빼면서 거기 있던 것(어댑터 · 유선 IP · 시리얼)도 여기로
    if (!PIBRAIN && s.battery != null && s.battery !== '') rows.push(['fa-battery-three-quarters', t('home_battery'), s.battery + (s.dc ? ' · ' + t('home_dc') : ''), parseInt(s.battery, 10)]);
    if (s.temp) rows.push(['fa-temperature-half', t('home_temp'), s.temp]);
    if (s.mem != null) rows.push(['fa-memory', t('home_mem'), s.mem + '%', s.mem]);
    rows.push(['fa-wifi', 'WiFi', s.ssid ? s.ssid + (s.wifi_ip ? ' · ' + s.wifi_ip : '') : '—']);
    if (s.wired_ip) rows.push(['fa-network-wired', t('home_wired'), s.wired_ip]);
    if (s.serial) rows.push(['fa-tag', t('home_serial'), s.serial]);
    $('st_rows').innerHTML = rows.map(function (r) {
      var bar = (r[3] != null && !isNaN(r[3])) ? '<span class="home-bar"><i style="width:' + Math.max(0, Math.min(100, r[3])) + '%"></i></span>' : '';
      return '<div class="home-row"><i class="fa-solid ' + r[0] + '"></i><span>' + esc(r[1]) + '</span>' + bar + '<b>' + esc(r[2]) + '</b></div>';
    }).join('');

    var list = $('recent');
    var recent = s.recent || [], models = s.models || [];
    // 바뀐 게 없으면 목록을 그대로 둔다(261126) — 10초마다 새로 만들면 누르는 사이에 버튼이 바뀌어 눌림이 사라질 수 있었다
    var lkey = JSON.stringify([typeof lang !== 'undefined' ? lang : '', recent.map(function (f) { return [f.path, ago(f.mtime)]; }), models]);
    if (lkey === list.getAttribute('data-sig')) return;
    list.setAttribute('data-sig', lkey);
    list.innerHTML = '';
    var dl = $('dh_recent'), dm = $('dh_models');
    dl.innerHTML = dm.innerHTML = '';
    $('dh_models_box').hidden = !models.length;
    if (!recent.length) dl.innerHTML = '<div class="home-empty">' + esc(t('home_none')) + '</div>';
    if (!recent.length && !models.length) { list.innerHTML = '<div class="home-empty">' + esc(t('home_none')) + '</div>'; return; }
    recent.forEach(function (f) {
      var rel = String(f.path).replace(/^\/home\/pi\//, '');
      var cut = rel.lastIndexOf('/');
      var dir = cut > 0 ? rel.slice(0, cut) : '', name = cut > 0 ? rel.slice(cut + 1) : rel;
      var py = /\.py$/i.test(name);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'home-li'; b.title = f.path;
      b.innerHTML = '<i class="' + (py ? 'fa-brands fa-python' : 'fa-solid fa-puzzle-piece') + '"></i><span>' +
        (dir ? '<small>' + esc(dir.replace(/\//g, ' › ')) + ' › </small>' : '') + esc(name) + '</span><em>' + esc(ago(f.mtime)) + '</em>';
      function openFile() {
        store.set(LAST, 'code');
        location.href = location.origin + '/ide?open=' + encodeURIComponent(f.path);
      }
      b.addEventListener('click', openFile);
      list.appendChild(b);
      dl.appendChild(devLine(rel, ago(f.mtime), openFile, f.path));
    });
    models.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'home-li';
      var src = t('home_src_' + m.source); if (src === 'home_src_' + m.source) src = m.source;
      b.innerHTML = '<i class="fa-solid fa-graduation-cap"></i><span>' + esc(m.name) + '</span><em>' + esc(src) + ' · ' + esc(t('home_classes', m.classes)) + '</em>';
      b.addEventListener('click', function () { enter(APPS[2], null); });
      list.appendChild(b);
      dm.appendChild(devLine('mymodel/' + m.name, src + ' · ' + t('home_classes', m.classes), function () { enter(APPS[2], null); }));
    });
  }

  function devLine(name, note, fn, title) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dh-li'; b.title = title || name;
    b.innerHTML = '<code>' + esc(name) + '</code><em>' + esc(note) + '</em>';
    b.addEventListener('click', fn);
    return b;
  }

  /* ── 창(설정 · 확인) ─────────────────────────────────────────────── */
  var modal = $('home_modal'), box = $('home_modal_box');
  function closeModal() { modal.hidden = true; box.innerHTML = ''; }
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  function head(icon, cls, title) {
    box.classList.remove('home-modal__box--wide');   // 넓은 창은 설정만(openSettings)
    return '<div class="home-modal__head"><span class="home-modal__ic ' + cls + '"><i class="fa-solid ' + icon + '"></i></span>' +
      '<b>' + esc(title) + '</b><button type="button" class="home-x" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>';
  }
  function wireClose() { Array.prototype.forEach.call(box.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', closeModal); }); }
  function ask(msg, okLabel, danger, onOk) {
    box.innerHTML = head(danger ? 'fa-triangle-exclamation' : 'fa-circle-question', danger ? 'home-c-red' : 'home-c-hw', okLabel) +
      '<p class="home-modal__msg">' + esc(msg) + '</p><div class="home-modal__btns"><button type="button" class="home-btn" data-close>' +
      esc(t('cancel')) + '</button><button type="button" class="home-btn home-btn--main' + (danger ? ' home-btn--red' : '') + '" id="home_ok">' + esc(okLabel) + '</button></div>';
    wireClose(); modal.hidden = false;
    $('home_ok').addEventListener('click', function () { closeModal(); onOk(); });
    $('home_ok').focus();
  }
  var sock = null;
  function emit(ev) {   // 공장 초기화·전원 끄기는 IDE 와 같은 socket 이벤트(restore · poweroff)
    try { if (!sock && window.io) sock = io(location.origin); if (sock) sock.emit(ev); } catch (e) { /* 무시 */ }
    if (window.PiboUI) PiboUI.toast(t('home_set_sent'), 'ok', 2500);
  }
  function openSettings() {
    var th = (window.PiboUI && PiboUI.getTheme) ? PiboUI.getTheme() : 'soft';
    // 두 칸(261222) — 왼쪽 고르는 값, 오른쪽 누르는 것. 한 줄이면 [공장 초기화]·[전원 끄기]가 창 아래에 숨었다
    box.innerHTML = head('fa-gear', 'home-c-set', t('v2_settings')) + '<div class="home-set2"><div>' +
      '<div class="home-set"><div class="home-set__lbl">' + esc(t('v2_theme')) + '</div><div class="home-seg" role="radiogroup">' +
      [['light', 'fa-sun'], ['soft', 'fa-circle-half-stroke'], ['dark', 'fa-moon']].map(function (x) {
        return '<button type="button" data-theme-pick="' + x[0] + '" aria-checked="' + (th === x[0]) + '"><i class="fa-solid ' + x[1] + '"></i>' + esc(t('v2_theme_' + x[0])) + '</button>';
      }).join('') + '</div></div>' +
      // 화면 스타일(261126) — 로봇에 저장(POST /ui_style), 이 로봇에 붙는 모든 기기에 같이
      '<div class="home-set"><div class="home-set__lbl">' + esc(t('home_set_style')) + '</div><div class="home-seg home-seg--2" role="radiogroup">' +
      [['paper', 'fa-file-lines'], ['dev', 'fa-terminal']].map(function (x) {
        var cur = (window.PiboUI && PiboUI.getStyle) ? PiboUI.getStyle() : 'paper';
        return '<button type="button" data-style-pick="' + x[0] + '" aria-checked="' + (cur === x[0]) + '"><i class="fa-solid ' + x[1] + '"></i>' + esc(t('home_style_' + x[0])) + '</button>';
      }).join('') + '</div><small class="home-set__note">' + esc(t('home_style_note')) + '</small></div>' +
      // 기본 소리 크기(261202) — 로봇에 저장(POST /ui_volume). 대화·도구·로봇 놀이·카드 코딩이 이 값으로 시작한다(코딩은 코드에 적은 값)
      '<div class="home-set"><div class="home-set__lbl"><label for="set_vol">' + esc(t('home_set_volume')) + '</label></div><div class="home-vol">' +
      '<i class="fa-solid fa-volume-low" aria-hidden="true"></i><input type="range" id="set_vol" min="0" max="100" step="10" value="80">' +
      '<output id="set_vol_val" for="set_vol">80</output><button type="button" id="set_vol_test"><i class="fa-solid fa-play" aria-hidden="true"></i>' + esc(t('home_volume_test')) + '</button>' +
      '</div><small class="home-set__note">' + esc(t('home_volume_note')) + '</small></div>' +
      // 기본 목소리(261215) — 로봇에 저장(POST /ui_voice). 로봇 놀이는 늘 이 목소리, 고르는 곳이 있는 앱은 이 목소리로 시작
      '<div class="home-set"><div class="home-set__lbl"><label for="set_voice">' + esc(t('home_set_voice')) + '</label></div><div class="home-voice">' +
      '<i class="fa-solid fa-user" aria-hidden="true"></i><select class="pb-field" id="set_voice">' +
      ['m1', 'm2', 'm3', 'm4', 'm5', 'f1', 'f2', 'f3', 'f4', 'f5'].map(function (v) {
        return '<option value="' + v + '"' + (v === 'f1' ? ' selected' : '') + '>' + esc(t(v[0] === 'm' ? 'chat_voice_m' : 'chat_voice_f')) + ' ' + v[1] + '</option>';
      }).join('') + '</select></div><small class="home-set__note">' + esc(t('home_voice_note')) + '</small></div></div><div>' +
      '<button type="button" class="home-set__row" id="set_wifi"><i class="fa-solid fa-wifi home-set__ic"></i><span><b>' + esc(t('home_set_wifi')) + '</b><small>' + esc(t('home_set_wifi_d')) + '</small></span><i class="fa-solid fa-chevron-right"></i></button>' +
      '<button type="button" class="home-set__row" id="set_screen"><i class="fa-solid fa-display home-set__ic"></i><span><b>' + esc(t('home_set_screen')) + '</b><small>' + esc(t('home_set_screen_d')) + '</small></span><i class="fa-solid fa-rotate-left"></i></button>' +
      '<button type="button" class="home-set__row" id="set_info"><i class="fa-solid fa-circle-info home-set__ic"></i><span><b>' + esc(t('home_info')) + '</b><small>' + esc(t('home_info_d')) + '</small></span><i class="fa-solid fa-chevron-right"></i></button>' +
      '<button type="button" class="home-set__row" id="set_hw"><i class="fa-solid fa-stethoscope home-set__ic"></i><span><b>' + esc(t('home_hw')) + '</b><small>' + esc(t('home_hw_d')) + '</small></span><i class="fa-solid fa-chevron-right"></i></button>' +
      '<div class="home-set__lbl home-set__lbl--red">' + esc(t('home_set_danger')) + '</div>' +
      '<button type="button" class="home-set__row home-set__row--red" id="set_restore"><i class="fa-solid fa-eraser home-set__ic"></i><span><b>' + esc(t('nav_restore')) + '</b><small></small></span></button>' +
      '<button type="button" class="home-set__row home-set__row--red" id="set_power"><i class="fa-solid fa-power-off home-set__ic"></i><span><b>' + esc(t('nav_poweroff')) + '</b><small></small></span></button>' +
      '<a class="home-set__row home-set__row--link" id="set_source" href="' + esc(sourceUrl()) + '" target="_blank" rel="noopener"><i class="fa-solid fa-code home-set__ic"></i><span><b>' + esc(t('v2_source')) + '</b><small>' + esc((info && info.version) || '') + '</small></span><i class="fa-solid fa-arrow-up-right-from-square"></i></a></div></div>';
    box.classList.add('home-modal__box--wide');
    wireClose(); modal.hidden = false;
    Array.prototype.forEach.call(box.querySelectorAll('[data-theme-pick]'), function (b) {
      b.addEventListener('click', function () {
        if (window.PiboUI) PiboUI.setTheme(b.getAttribute('data-theme-pick'));
        Array.prototype.forEach.call(box.querySelectorAll('[data-theme-pick]'), function (x) { x.setAttribute('aria-checked', String(x === b)); });
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-style-pick]'), function (b) {
      b.addEventListener('click', function () {
        saveStyle(b.getAttribute('data-style-pick'));
      });
    });
    (function () {
      var rg = $('set_vol'), out = $('set_vol_val');
      function show(v) { rg.value = v; out.textContent = v; }
      function save(test) {
        fetch(location.origin + '/ui_volume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ volume: +rg.value, test: !!test }) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); })
          .catch(function () { if (window.PiboUI) PiboUI.toast(t('home_volume_fail'), 'error', 3000); });
      }
      fetch(location.origin + '/ui_volume').then(function (r) { return r.json(); }).then(function (r) { if (r && r.volume != null) show(r.volume); }).catch(function () {});
      rg.addEventListener('input', function () { out.textContent = rg.value; });
      rg.addEventListener('change', function () { save(false); });
      $('set_vol_test').addEventListener('click', function () { save(true); });
    })();
    (function () {
      var sel = $('set_voice');
      fetch(location.origin + '/ui_voice').then(function (r) { return r.json(); }).then(function (r) { if (r && r.voice) sel.value = r.voice; }).catch(function () {});
      sel.addEventListener('change', function () {
        fetch(location.origin + '/ui_voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voice: sel.value }) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); })
          .catch(function () { if (window.PiboUI) PiboUI.toast(t('home_voice_fail'), 'error', 3000); });
      });
    })();
    $('set_wifi').addEventListener('click', openWifi);
    $('set_info').addEventListener('click', openRobotInfo);
    $('set_screen').addEventListener('click', function () { if (window.PiboUI) PiboUI.screenReset(); });
    // H/W 검수는 켜진 앱을 다 끄므로 한 번 묻는다(IDE 와 같은 문구)
    $('set_hw').addEventListener('click', function () { ask(t('confirm_hwtest'), t('home_hw_go'), false, function () { enter(HWTEST, null); }); });
    // 위험한 것은 두 번 누르기: 첫 번째는 무엇이 일어나는지 보여 주고, 두 번째에 보낸다
    [['set_restore', 'confirm_restore', 'restore'], ['set_power', 'confirm_poweroff', 'poweroff']].forEach(function (x) {
      var b = $(x[0]);
      b.addEventListener('click', function () {
        if (b.getAttribute('data-armed')) { closeModal(); emit(x[2]); return; }
        Array.prototype.forEach.call(box.querySelectorAll('[data-armed]'), function (o) { o.removeAttribute('data-armed'); o.querySelector('small').textContent = ''; });
        b.setAttribute('data-armed', '1');
        b.querySelector('small').textContent = t(x[1]) + '\n' + t('home_set_sure');
      });
    });
  }

  /* ── 로봇 정보(261126) — 버전 · 시리얼 · 올린 때 · 저장 공간 · 모델 판. IDE GET /robot_info.
     문의할 때 그대로 보낼 수 있게 [복사](http 라 clipboard API 가 없을 수 있어 textarea 로도) ── */
  function size(b) { return b >= 1073741824 ? (b / 1073741824).toFixed(1) + ' GB' : Math.round(b / 1048576) + ' MB'; }
  function ymd(sec) {
    var d = new Date(sec * 1000), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function copyText(txt) {
    var done = function () { if (window.PiboUI) PiboUI.toast(t('home_info_copied'), 'ok', 2000); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(txt).then(done, function () { fallback(); }); return; }
    fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { if (document.execCommand('copy')) done(); } catch (e) { /* 무시 */ }
      document.body.removeChild(ta);
    }
  }
  function openRobotInfo() {
    box.innerHTML = head('fa-circle-info', 'home-c-set', t('home_info')) +
      '<dl class="home-info" id="ri_list"><div class="home-info__msg">' + esc(t('home_info_loading')) + '</div></dl>' +
      '<div class="home-modal__btns"><button type="button" class="home-btn" id="ri_back"><i class="fa-solid fa-arrow-left"></i> ' + esc(t('kids_back')) + '</button>' +
      '<button type="button" class="home-btn" id="ri_copy" disabled><i class="fa-solid fa-copy"></i> ' + esc(t('copy')) + '</button></div>';
    wireClose(); modal.hidden = false;
    $('ri_back').addEventListener('click', openSettings);
    var lines = [];
    fetch(location.origin + '/robot_info', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) {
      var rows = [
        ['home_info_product', PRODUCT],
        ['home_info_ver', d.version || '—'],
        ['home_info_updated', d.updated ? ymd(d.updated) : '—'],
        ['home_info_src', d.source_date || '—'],
        ['home_info_serial', d.serial || '—'],
        ['home_info_os', d.os || '—'],
        ['home_info_disk', d.disk ? t('home_info_disk_v', size(d.disk.free), size(d.disk.total)) : '—']
      ];
      var html = rows.map(function (r) {
        lines.push(t(r[0]) + ': ' + r[1]);
        return '<div><dt>' + esc(t(r[0])) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
      }).join('');
      if (d.disk && d.disk.total) {
        var pct = Math.round(d.disk.used / d.disk.total * 100);
        html += '<div class="home-info__bar" aria-hidden="true"><i style="width:' + Math.max(2, Math.min(100, pct)) + '%"' + (pct >= 90 ? ' data-hot' : '') + '></i></div>';
      }
      if (d.models && d.models.length) {
        lines.push(t('home_info_models') + ':');
        html += '<div class="home-info__sub">' + esc(t('home_info_models')) + '</div>' + d.models.map(function (m) {
          lines.push('  ' + m.name + ' = ' + m.value);
          return '<div class="home-info__m"><dt>' + esc(m.name) + '</dt><dd>' + esc(m.value) + '</dd></div>';
        }).join('');
      }
      $('ri_list').innerHTML = html;
      $('ri_copy').disabled = false;
    }).catch(function () {
      $('ri_list').innerHTML = '<div class="home-info__msg" data-err>' + esc(t('home_info_fail')) + '</div>';
    });
    $('ri_copy').addEventListener('click', function () { if (lines.length) copyText(lines.join('\n')); });
  }

  /* 소스 코드 · 라이선스(261123 — 예전 IDE [더보기] 에 있었다). 기기가 돌리는 태그(piBo_260930v2 → 260930v2)의 GitHub 트리, 모르면 리포 첫 화면 */
  function sourceUrl() {
    var repo = 'https://github.com/themakerrobot/openpibo-os.' + (PIBRAIN ? 'pibrain' : 'pibo');
    var tag = String((info && info.version) || '').trim().split('_').pop();
    return /^\d{6}v\d+(-gl|-ph)?$/.test(tag) ? repo + '/tree/' + tag : repo;
  }

  /* ── WiFi 설정(261123 — 대문 안에서. 전엔 IDE 아래 상태 줄의 창을 /ide?panel=wifi 로 열었다) ─────────────
     booting.py(8080)의 GET /wifi_scan · POST /wifi 를 그대로 쓴다(IDE 창과 같은 규칙). 연결은 두 번 눌러 보낸다(무엇에 연결하는지 먼저 보여 준다).
     저장되면 로봇이 다시 켜진다(booting.py). AP 모드에서도 이 창으로 학교 WiFi 를 넣는다 */
  var SYS = 'http://' + HOST + ':8080';
  function fetchT(url, opt, ms) {   // 시간 제한(AbortController — Chrome 66 · Safari 12.1 이상)
    var c = window.AbortController ? new AbortController() : null, tm = c ? setTimeout(function () { c.abort(); }, ms) : 0;
    opt = opt || {}; if (c) opt.signal = c.signal;
    return fetch(url, opt).then(function (r) { clearTimeout(tm); return r; }, function (e) { clearTimeout(tm); throw e; });
  }
  function bytes(v) { try { return new TextEncoder().encode(v).length; } catch (e) { return v.length; } }
  function openWifi() {
    box.innerHTML = head('fa-wifi', 'home-c-set', t('internet_settings')) +
      '<div class="home-set__lbl">' + esc(t('available_networks')) + '<button type="button" class="home-wifi__re" id="wf_rescan" aria-label="Rescan"><i class="fa-solid fa-rotate-right"></i></button></div>' +
      '<ul class="home-wifi__list" id="wf_list"></ul>' +
      '<p class="home-wifi__manual"><a href="#" id="wf_manual">' + esc(t('manual_connection')) + '</a></p>' +
      '<form class="home-wifi__form" id="wf_form" hidden autocomplete="off">' +
        '<label><span>' + esc(t('wifi_name')) + '</span><input id="wf_ssid" maxlength="64"></label>' +
        '<label id="wf_id_row" hidden><span>' + esc(t('wifi_identity')) + '</span><input id="wf_id"></label>' +
        '<label id="wf_psk_row"><span>' + esc(t('password')) + '</span><input id="wf_psk" type="password"></label>' +
        '<p class="home-wifi__msg" id="wf_msg" role="status"></p>' +
        '<div class="home-modal__btns"><button type="button" class="home-btn" id="wf_back"><i class="fa-solid fa-arrow-left"></i> ' + esc(t('kids_back')) + '</button>' +
        '<button type="submit" class="home-btn home-btn--main" id="wf_go"><i class="fa-solid fa-check"></i> ' + esc(t('wifi_connect')) + '</button></div>' +
      '</form>';
    wireClose(); modal.hidden = false;
    var list = $('wf_list'), form = $('wf_form'), msg = $('wf_msg'), go = $('wf_go');
    var sec = 'wpa-psk', armed = false;
    function say(text, err) { msg.textContent = text || ''; if (err) msg.setAttribute('data-err', ''); else msg.removeAttribute('data-err'); }
    function disarm() { armed = false; go.removeAttribute('data-armed'); }
    function pick(ssid, security, manual) {
      sec = manual ? 'custom' : (security || '');
      form.hidden = false; disarm(); say('');
      $('wf_ssid').value = ssid || ''; $('wf_ssid').readOnly = !manual;
      $('wf_id').value = ''; $('wf_psk').value = '';
      var s2 = String(sec).toLowerCase();
      $('wf_id_row').hidden = !(manual || s2.indexOf('eap') >= 0);
      $('wf_psk_row').hidden = !manual && (!s2 || s2 === 'none');
      var f = manual ? $('wf_ssid') : ($('wf_id_row').hidden ? $('wf_psk') : $('wf_id'));
      if (f && !f.closest('[hidden]')) f.focus();
    }
    function scan() {
      list.innerHTML = '<li class="home-wifi__note">' + esc(t('wifi_scanning')) + '</li>';
      fetchT(SYS + '/wifi_scan', { cache: 'no-store' }, 15000).then(function (r) { return r.json(); }).then(function (data) {
        list.innerHTML = '';
        (data || []).forEach(function (n) {
          var name = String(n.essid || '');
          if (!name || name.length > 50 || name.indexOf('\x00') >= 0) return;
          var open = String(n.encryption || '').toLowerCase() === 'none';
          var li = document.createElement('li');
          li.innerHTML = '<button type="button" class="home-wifi__net"><b></b><span><i class="fa-solid fa-wifi"></i> ' + esc(parseInt(n.signal_quality, 10) || 0) + '%' +
            ' <i class="fa-solid ' + (open ? 'fa-lock-open' : 'fa-lock') + '"></i> ' + esc(n.encryption || t('wifi_sec_unknown')) + '</span></button>';
          li.querySelector('b').textContent = name;
          li.firstChild.addEventListener('click', function () {
            Array.prototype.forEach.call(list.querySelectorAll('.home-wifi__net'), function (x) { x.removeAttribute('aria-current'); });
            li.firstChild.setAttribute('aria-current', 'true');
            pick(name, n.encryption, false);
          });
          list.appendChild(li);
        });
        if (!list.children.length) list.innerHTML = '<li class="home-wifi__note">' + esc(t('wifi_none')) + '</li>';
      }).catch(function () {
        list.innerHTML = '<li class="home-wifi__note" data-err>' + esc(t('wifi_scan_failed')) + '</li>';
      });
    }
    $('wf_rescan').addEventListener('click', scan);
    $('wf_manual').addEventListener('click', function (e) {
      e.preventDefault();
      Array.prototype.forEach.call(list.querySelectorAll('.home-wifi__net'), function (x) { x.removeAttribute('aria-current'); });
      pick('', '', true);
    });
    $('wf_back').addEventListener('click', openSettings);
    ['wf_ssid', 'wf_id', 'wf_psk'].forEach(function (id) { $(id).addEventListener('input', disarm); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // SSID·비밀번호는 다듬지(trim) 않는다 — 앞뒤 띄어쓰기도 쓸 수 있는 글자다. 규칙은 booting.py 와 같다
      var ssid = $('wf_ssid').value, psk = $('wf_psk_row').hidden ? '' : $('wf_psk').value;
      var identity = $('wf_id_row').hidden ? '' : $('wf_id').value.trim();
      var key = sec;
      if (key === 'custom' || !key) key = identity && psk ? 'wpa-eap' : (psk ? 'wpa-psk' : 'none');
      if (!ssid || bytes(ssid) > 32) { say(t('wifi_err_ssid'), true); return; }
      // EAP(학교·회사 계정) WiFi 인데 아이디를 비우면 WPA 비밀번호로 보내 엉뚱하게 실패했다(261126)
      if (/eap/i.test(key) && !identity) { say(t('wifi_err_id'), true); return; }
      if (/eap/i.test(key) && !psk) { say(t('wifi_err_psk'), true); return; }   // 비우면 열린 WiFi 로 저장됐다(261216)
      if (psk && !identity && !((bytes(psk) >= 8 && bytes(psk) <= 63) || /^[0-9a-fA-F]{64}$/.test(psk))) { say(t('wifi_err_psk'), true); return; }
      if (!armed) {   // 첫 번째: 무엇에 연결하는지 보여 준다(연결하면 로봇이 다시 켜진다)
        armed = true; go.setAttribute('data-armed', '');
        say(t('confirm_wifi', ssid) + '\n' + t('home_set_sure'));
        return;
      }
      disarm(); go.disabled = true; say(t('wifi_connecting'));
      fetchT(SYS + '/wifi', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ssid: ssid, psk: psk, identity: identity, key_mgmt: key }) }, 100000)   // booting.py 가 최대 90초 기다린 뒤 답한다
        .then(function (r) { return r.json(); })
        .then(function (res) {
          go.disabled = false;
          if (res && res.result === 'fail') {
            var why = String(res.reason || '');
            say(t(why.indexOf('ssid') >= 0 ? 'wifi_err_ssid' : why.indexOf('psk') >= 0 ? 'wifi_err_psk' : why.indexOf('_id') >= 0 ? 'wifi_err_id' : 'wifi_err_connect'), true);
            return;
          }
          say(t('wifi_sent'));
        })
        .catch(function () { go.disabled = false; say(t('wifi_failed'), true); });
    });
    scan();
  }

  function render() { applyText(); renderApps(); renderDevExamples(); renderSide(); }

  var timer = 0;
  function poll() {
    clearTimeout(timer);
    if (document.hidden) return;
    fetch(location.origin + '/home_info', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { info = d; offline = false; })
      .catch(function () { offline = true; })
      .then(function () { renderApps(); renderSide(); timer = setTimeout(poll, 10000); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
  window.addEventListener('pageshow', function () { document.body.removeAttribute('data-going'); renderApps.key = ''; render(); poll(); });   // 뒤로 오면 누른 카드 표시(data-go)를 지우려 새로 그린다

  var sel = $('language');
  if (sel) sel.addEventListener('change', function () {
    store.set('language', sel.value);
    try { lang = sel.value; } catch (e) { /* 무시 */ }
    if (!modal.hidden) closeModal();
    render();
  });

  render();
  // 앱 화면의 앱 메뉴 [설정](261201, 키트 addAppMenu)은 /?settings=1 로 온다 — 설정 창을 열고 주소에서 지운다
  try {
    if (new URLSearchParams(location.search).get('settings') === '1') {
      history.replaceState(null, '', location.pathname);
      setTimeout(openSettings, 0);
    }
  } catch (e) { /* 옛 브라우저 */ }
})();
