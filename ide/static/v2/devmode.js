/* 코딩(IDE) — 단축키 · 파일 찾기 · 개발자 스타일 출력 칸 (261214, 사용자)
   파이보·PiBrain 같은 파일. index.js·ide.js·errhelp.js 뒤에 싣는다.

   1) 단축키(모든 스타일): Ctrl+S 저장 · Ctrl+. 정지 · Ctrl+P 파일 찾기 (Ctrl+Enter 실행은 ide.js 13)
      맥은 ⌘. 입력칸·대화상자 안에서는 Ctrl+S·Ctrl+P 만 먹는다(브라우저의 페이지 저장·인쇄 창을 막으려고)
   2) 개발자 스타일(html[data-style="dev"])에서만:
      - 버튼 옆 단축키 글자(<kbd>) — 마우스가 있는 화면에서만(태블릿은 CSS 로 숨김)
      - 출력 칸을 터미널처럼: 명령 줄(pi@192.168.0.21:~/code$ python3 hand.py), 줄 앞 받은 시각, 오류 줄 빨강,
        'line N' 을 누르면 그 줄(블록 모드는 그 블록 — errhelp 의 [줄 보기]), 끝나면 'exit 0 · 3.2 s'
        #result(textarea)는 값 저장소로 그대로 두고(index.js 가 쓰고 읽는다) 화면만 <pre> 로 그린다
   서버(run_ide.py)는 끝날 때 update.exit_code(끝 코드)를 같이 보낸다(update.code 는 파일 내용). 옛 서버면 'exit' 만 */
(function () {
  'use strict';
  var DEV = document.documentElement.getAttribute('data-style') === 'dev';
  var T = {
    ko: { find: '파일 이름으로 찾기 (code 폴더)', none: '찾는 파일이 없어요.', fail: '파일 목록을 받지 못했어요.',
          stopped: '정지됨', done: '끝남', save: '저장', stop: '정지', open: '열기', esc: '닫기' },
    en: { find: 'Find a file by name (code folder)', none: 'No matching files.', fail: 'Could not load the file list.',
          stopped: 'stopped', done: 'done', save: 'Save', stop: 'Stop', open: 'Open', esc: 'Close' }
  };
  function L(k) { var l = (typeof lang !== 'undefined' && T[lang]) ? lang : 'ko'; return T[l][k]; }
  function $id(i) { return document.getElementById(i); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  var MOD = MAC ? '⌘' : 'Ctrl+';
  var saveBt = $id('save'), execBt = $id('execute'), stopBt = $id('stop');
  function inDialog(el) { return !!(el && el.closest && el.closest('.confirm-popup, .prompt-popup, .alert-popup, .pb-modal, #home_modal, .v2-find')); }
  function usable(b) { return b && !b.disabled && b.offsetParent !== null && !b.classList.contains('disabled'); }

  /* ── 1) 단축키 ───────────────────────────────────────────────────────── */
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    var k = e.key;
    if (k === 's' || k === 'S') {
      e.preventDefault();                       // 브라우저의 '페이지 저장' 을 막는다
      if (!inDialog(e.target) && usable(saveBt)) { e.stopPropagation(); saveBt.click(); }   // index.js 의 Ctrl+S 가 한 번 더 저장하지 않게(261216 — 두 번 저장됐다)
    } else if (k === '.') {
      if (inDialog(e.target) || !usable(stopBt)) return;
      e.preventDefault(); stopBt.click();
    } else if (k === 'p' || k === 'P') {
      e.preventDefault(); e.stopPropagation();  // 브라우저의 '인쇄' 를 막는다. 편집기(CodeMirror)가 포커스를 되가져가지 않게
      if (!inDialog(e.target)) openFind();
    }
  }, true);
  // 버튼 title 에 단축키(모든 스타일). 언어를 바꾸면 다시
  function titles() {
    if (saveBt) saveBt.title = L('save') + ' (' + MOD + 'S)';
    if (stopBt) stopBt.title = L('stop') + ' (' + MOD + '.)';
  }
  titles();
  var langSel = $id('language');
  if (langSel) langSel.addEventListener('change', function () { setTimeout(titles, 0); });
  if (saveBt) saveBt.setAttribute('aria-keyshortcuts', 'Control+S');
  if (stopBt) stopBt.setAttribute('aria-keyshortcuts', 'Control+Period');
  if (DEV) {
    // [정지] 는 단추가 좁아 글자를 안 붙인다(title 에만)
    [[saveBt, 'S'], [execBt, 'Enter']].forEach(function (p) {
      if (!p[0] || p[0].querySelector('.v2-kbd')) return;
      var k = document.createElement('kbd'); k.className = 'v2-kbd'; k.setAttribute('aria-hidden', 'true');
      k.textContent = MOD + p[1]; p[0].appendChild(k);
    });
  }

  /* ── Ctrl+P 파일 찾기 ─────────────────────────────────────────────────
     GET /file_index → code 폴더(두 겹까지)의 .py·.json, 최근에 고친 순. 글자를 순서대로 다 품은 것만(빠진 글자 허용) */
  var box = null, list = [], shown = [], sel = 0, lastFocus = null;
  function score(q, s) {
    if (!q) return 1;
    s = s.toLowerCase(); q = q.toLowerCase();
    var i = s.indexOf(q);
    if (i >= 0) return 1000 - i;                // 붙어 있으면 앞일수록 위
    var j = 0;
    for (var c = 0; c < s.length && j < q.length; c++) if (s[c] === q[j]) j++;
    return j === q.length ? 100 : 0;
  }
  function rel(p) { return p.replace(/^\/home\/pi\/code\//, ''); }
  function paint() {
    var q = box.querySelector('input').value.trim();
    shown = list.map(function (f) { return { f: f, s: score(q, rel(f.path)) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 12).map(function (x) { return x.f; });
    if (sel >= shown.length) sel = Math.max(0, shown.length - 1);
    var ul = box.querySelector('ul');
    ul.innerHTML = '';
    if (!shown.length) {
      var li = document.createElement('li'); li.className = 'v2-find__none'; li.textContent = list.length ? L('none') : (box._err ? L('fail') : '…');
      ul.appendChild(li); return;
    }
    shown.forEach(function (f, i) {
      var r = rel(f.path), cut = r.lastIndexOf('/');
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'v2_find_' + i;
      li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
      li.innerHTML = '<i class="fa-solid ' + (/\.py$/i.test(r) ? 'fa-file-code' : 'fa-puzzle-piece') + '"></i><b></b><small></small>';
      li.querySelector('b').textContent = cut >= 0 ? r.slice(cut + 1) : r;
      li.querySelector('small').textContent = 'code/' + (cut >= 0 ? r.slice(0, cut + 1) : '');
      li.addEventListener('mousedown', function (ev) { ev.preventDefault(); sel = i; pick(); });
      ul.appendChild(li);
    });
    box.querySelector('input').setAttribute('aria-activedescendant', 'v2_find_' + sel);
    var on = ul.children[sel]; if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }
  function closeFind() {
    if (!box) return;
    box.hidden = true;
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* 무시 */ }
  }
  function pick() {
    var f = shown[sel]; if (!f) return;
    closeFind();
    openPath(f.path);
  }
  function openPath(path) {
    var go = function () {
      var want = /\.py$/i.test(path) ? 'python' : 'block';
      var b = document.querySelector('div[name=codetype] button[name=' + want + ']');
      if (b && !b.classList.contains('checked')) b.click();
      socket.emit('load', path);
    };
    // 열린 파일에 저장 안 한 게 있으면 먼저 묻는다(index.js — 서랍에서 열 때와 같다)
    if (typeof askSaveOpen === 'function') Promise.resolve(askSaveOpen()).then(go, go); else go();
  }
  function openFind() {
    if (typeof socket === 'undefined') return;
    lastFocus = document.activeElement;
    if (!box) {
      box = document.createElement('div');
      box.className = 'v2-find'; box.hidden = true;
      box.innerHTML = '<div class="v2-find__card" role="dialog" aria-modal="true">' +
        '<input type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="v2_find_list">' +
        '<ul id="v2_find_list" role="listbox"></ul></div>';
      document.body.appendChild(box);
      var inp = box.querySelector('input');
      inp.addEventListener('input', function () { sel = 0; paint(); });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); paint(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); paint(); }
        else if (e.key === 'Enter') { e.preventDefault(); pick(); }
        else if (e.key === 'Escape') { e.preventDefault(); closeFind(); }
      });
      box.addEventListener('mousedown', function (e) { if (e.target === box) { e.preventDefault(); closeFind(); } });
    }
    var inp2 = box.querySelector('input');
    inp2.placeholder = L('find'); inp2.setAttribute('aria-label', L('find'));
    inp2.value = ''; sel = 0; list = []; box._err = false;
    box.hidden = false; paint(); inp2.focus(); setTimeout(function () { inp2.focus(); }, 0);
    fetch('/file_index', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { list = Array.isArray(j) ? j.filter(function (f) { return f && f.path; }) : []; if (!box.hidden) paint(); })
      .catch(function () { box._err = true; if (!box.hidden) paint(); });
  }
  window.PiboFind = { open: openFind };

  /* ── 개발자 스타일 시작 화면 · 아래 상태 줄 (261222, 사용자 승인 시안) ─────────────────
     파일을 안 열었을 때: pi@<IP>:~/code$ · START(새 파일·찾기·예제·내 파일) · RECENT(최근 파일) · 예시 코드.
     누르는 처리는 ide.js 3-1 의 [data-start] 를 같이 쓴다. 상태 줄은 키트 devBar — 온도·메모리는 30초마다 */
  if (DEV && window.PiboUI) (function () {
    var host = $id('v2_start'), info = null;
    var W = { ko: { start: '시작', recent: '최근 파일', find: '파일 찾기', none: '아직 저장한 파일이 없어요.', py: '파이썬', block: '블록', line: '줄', col: '칸' },
              en: { start: 'Start', recent: 'Recent', find: 'Find a file', none: 'No saved files yet.', py: 'Python', block: 'Blocks', line: 'Ln', col: 'Col' } };
    var w = function (k) { return W[(typeof lang !== 'undefined' && W[lang]) ? lang : 'ko'][k]; };
    var CODE = "from openpibo.vision_camera import Camera\nfrom openpibo.vision_detect import Detect\n\ncamera, detect = Camera(), Detect()\nimg = camera.read()\nprint(detect.detect_object(img))";
    var box = document.createElement('div'); box.className = 'v2-dstart'; box.id = 'v2_dstart';
    if (host) host.appendChild(box);
    function ago(ts) {
      var d = Math.max(0, (info.now || 0) - ts);
      return d < 60 ? t('home_ago_now') : d < 3600 ? t('home_ago_min', Math.floor(d / 60)) : d < 86400 ? t('home_ago_hour', Math.floor(d / 3600)) : t('home_ago_day', Math.floor(d / 86400));
    }
    function isBlock() { return !!document.querySelector('div[name=codetype] button[name=block].checked'); }
    function draw() {
      var row = function (k, icon, name, key) { return '<button type="button" data-start="' + k + '"><i class="fa-solid ' + icon + '" aria-hidden="true"></i><span>' + esc(name) + '</span>' + (key ? '<kbd>' + key + '</kbd>' : '') + '</button>'; };
      var rec = (info && info.recent) || [];
      box.innerHTML = '<p class="v2-dstart__cmd"><span>pi@' + esc(location.hostname) + '</span>:~/code$ <u aria-hidden="true"></u></p>' +
        '<div class="v2-dstart__cols"><section><h2>' + w('start') + '</h2>' +
        row('new', 'fa-file-circle-plus', t(isBlock() ? 'v2_start_new' : 'v2_start_new_py')) + row('find', 'fa-magnifying-glass', w('find'), MOD + 'P') +
        row('example', 'fa-lightbulb', t('v2_start_ex')) + row('open', 'fa-folder-open', t('v2_start_open')) +
        '</section><section><h2>' + w('recent') + '</h2><div class="v2-dstart__rec"></div></section></div>' +
        '<div class="v2-dstart__code"><pre class="pb-code">' + CODE.split('\n').map(function (l, i) { return '<b>' + (i + 1) + '</b>' + PiboUI.pyHtml(l); }).join('\n') + '</pre></div>';
      var rb = box.querySelector('.v2-dstart__rec');
      rec.forEach(function (f) {
        var b = document.createElement('button'); b.type = 'button';
        var s = document.createElement('span'), e = document.createElement('em');
        s.textContent = rel(f.path); e.textContent = ago(f.mtime); b.title = f.path;
        b.appendChild(s); b.appendChild(e);
        b.addEventListener('click', function () { openPath(f.path); });
        rb.appendChild(b);
      });
      if (!rec.length) { var p = document.createElement('p'); p.textContent = info ? w('none') : '…'; rb.appendChild(p); }
    }
    box.addEventListener('click', function (e) { if (e.target.closest('[data-start="find"]')) { e.stopPropagation(); openFind(); } });
    function bar() {
      var blk = isBlock();
      PiboUI.devBar('lang', blk ? w('block') : w('py'));
      PiboUI.devBar('temp', info && info.temp ? 'CPU ' + info.temp : '');
      PiboUI.devBar('mem', info && info.mem != null ? 'MEM ' + info.mem + '%' : '');
      var c = !blk && typeof codeEditor !== 'undefined' && codeEditor.getCursor();
      PiboUI.devBar('pos', c ? w('line') + ' ' + (c.line + 1) + ', ' + w('col') + ' ' + (c.ch + 1) : '', true);
      PiboUI.devBar('enc', blk ? '' : 'UTF-8', true);
    }
    function load() {
      if (document.hidden) return;
      fetch('/home_info', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { info = d; if (host && !host.hidden) draw(); bar(); }, function () { /* 다음에 다시 */ });
    }
    var both = function () { draw(); bar(); };
    Array.prototype.forEach.call(document.querySelectorAll('div[name=codetype] button'), function (b) {
      new MutationObserver(both).observe(b, { attributes: true, attributeFilter: ['class'] });
    });
    if (typeof codeEditor !== 'undefined') codeEditor.on('cursorActivity', bar);
    if (langSel) langSel.addEventListener('change', function () { setTimeout(both, 0); });
    if (host) new MutationObserver(function () { if (!host.hidden) load(); }).observe(host, { attributes: true, attributeFilter: ['hidden'] });
    both(); load(); setInterval(load, 30000);
  })();

  /* ── 2) 개발자 스타일 출력 칸 ──────────────────────────────────────────── */
  var ta = $id('result');
  if (!DEV || !ta) return;
  var desc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  if (!desc || !desc.get || !desc.set) return;
  var pre = document.createElement('pre');
  pre.className = 'v2-dterm'; pre.id = 'v2_dterm';
  pre.setAttribute('tabindex', '0'); pre.setAttribute('role', 'log'); pre.setAttribute('aria-live', 'off');   // role 없이 aria-label 을 달면 안 된다(Lighthouse aria-prohibited-attr, 261221 M9)
  pre.setAttribute('aria-label', ta.getAttribute('aria-label') || 'Output');
  ta.parentNode.insertBefore(pre, ta.nextSibling);
  document.documentElement.classList.add('v2-has-dterm');

  var head = null;          // 명령 줄 요소(실행할 때)
  var lines = [];           // [{el, text}] — 마지막 줄은 아직 줄바꿈이 안 왔을 수 있다
  var shownText = '';       // 지금 그려 둔 #result 값
  var inTrace = false;      // Traceback 안
  var gone = [];            // 실행 중에 화면에서 뺀 앞쪽 줄 — 끝나면 시각까지 그대로 다시 넣는다(261222)
  var running = false, t0 = 0, runFile = '';
  function hhmmss() {
    var d = new Date(), p = function (n, w) { return String(n).padStart(w || 2, '0'); };
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + '.' + p(d.getMilliseconds(), 3);
  }
  function near() { return pre.scrollHeight - pre.scrollTop - pre.clientHeight < 40; }
  // 한 줄 꾸미기. 오류는 Traceback 부터 'XxxError: …' 까지, 그 밖의 '…Error:' 줄도 빨강
  function style(L) {
    var s = L.text, el = L.el, cls = 'v2-dterm__l';
    if (s === '[exit]') {   // 서버가 끝에 붙이는 표시 — 끝 표시(exit 0 · 3.2 s)로 바꿔 보이므로 숨기고, 그 앞 빈 줄도
      el.className = cls + ' is-hidden';
      var i = lines.indexOf(L); if (i > 0 && !lines[i - 1].text) lines[i - 1].el.className = cls + ' is-hidden';
      return;
    }
    if (/^Traceback \(most recent call last\):/.test(s)) inTrace = true;
    var err = inTrace || /^\s*\w*(Error|Exception)\b.*:/.test(s) || /^\s*\w+(Error|Exception)\s*$/.test(s);
    if (inTrace && /^\w[\w.]*(Error|Exception|Exit|Interrupt|Warning)\b/.test(s)) inTrace = false;
    var warn = !err && /Warning\b|^\[WARN|^W\d{4}|^WARNING/.test(s);
    el.className = cls + (err ? ' is-err' : warn ? ' is-warn' : '');
    var stamp = L.stamp && !err ? '<span class="v2-dterm__t">[' + L.stamp + ']</span> ' : '';   // 오류 덩어리엔 시각을 안 붙인다(읽기 어려워서)
    var body = esc(s);
    if (err) body = body.replace(/(File ")([^"]+)(", )(line (\d+))/, function (m, a, f, b, ln, n) {
      return a + f + b + '<a href="#" class="v2-dterm__ln" data-line="' + n + '" data-file="' + f + '">' + ln + '</a>';
    });
    el.innerHTML = stamp + body;
  }
  function addLine(text, stamp) {
    var el = document.createElement('span');
    var L = { el: el, text: text, stamp: stamp };
    lines.push(L); pre.appendChild(el); style(L);
    return L;
  }
  function rebuild(v) {
    var follow = near();
    lines.forEach(function (L) { L.el.remove(); }); lines = []; gone = []; inTrace = false;
    if (v) v.split('\n').forEach(function (s) { addLine(s, ''); });
    shownText = v;
    if (follow) pre.scrollTop = pre.scrollHeight;
  }
  // 받은 조각을 이어 그린다. 줄 앞 시각은 그 줄에 처음 글자가 온 때(실행 중일 때만)
  function append(add) {
    var follow = near(), now = running ? hhmmss() : '';
    var parts = add.split('\n'), from = Math.max(0, lines.length - 1);
    var last = lines[lines.length - 1];
    if (last) last.text += parts[0]; else addLine(parts[0], '');
    for (var i = 1; i < parts.length; i++) addLine(parts[i], '');
    for (var j = from; j < lines.length; j++) {
      var L = lines[j];
      if (!L.stamp && now && L.text && L.text !== '[exit]') L.stamp = now;
      style(L);
    }
    shownText += add;
    if (follow) pre.scrollTop = pre.scrollHeight;
  }
  function nls(s) { var n = 0, i = -1; while ((i = s.indexOf('\n', i + 1)) >= 0) n++; return n; }
  // index.js 의 runLog 가 값을 바꾸기 전에 부른다: 앞쪽 n 글자를 뺀다 · 뺐던 앞쪽을 다시 넣는다
  window.PiboTerm = {
    drop: function (n) {
      var head = shownText.slice(0, n), rest = shownText.slice(n);
      if (n > shownText.length || head.slice(-1) !== '\n') { rebuild(rest); return; }    // 줄 중간이면 새로 그린다
      var follow = near(), below = pre.scrollHeight - pre.scrollTop;
      lines.splice(0, nls(head)).forEach(function (L) { L.el.remove(); gone.push(L); });
      if (gone.length > 40000) gone.splice(0, gone.length - 40000);
      shownText = rest;
      pre.scrollTop = follow ? pre.scrollHeight : pre.scrollHeight - below;
    },
    restore: function (head) {
      var back = gone.slice(-nls(head)), ok = back.length && back.map(function (L) { return L.text; }).join('\n') + '\n' === head;
      if (!ok) { rebuild(head + shownText); return; }
      var follow = near(), below = pre.scrollHeight - pre.scrollTop, box = document.createDocumentFragment();
      back.forEach(function (L) { box.appendChild(L.el); });
      pre.insertBefore(box, lines.length ? lines[0].el : null);
      lines = back.concat(lines); gone = []; shownText = head + shownText;
      pre.scrollTop = follow ? pre.scrollHeight : pre.scrollHeight - below;
    }
  };
  Object.defineProperty(ta, 'value', {
    configurable: true,
    get: function () { return desc.get.call(ta); },
    set: function (v) {
      v = v == null ? '' : String(v);
      desc.set.call(ta, v);
      if (v.length >= shownText.length && v.slice(0, shownText.length) === shownText) { if (v.length > shownText.length) append(v.slice(shownText.length)); }
      else rebuild(v);
    }
  });

  // 명령 줄: pi@192.168.0.21:~/code$ python3 hand.py  (블록은 # 손동작.json)
  function cmdLine() {
    var path = ($('#codepath').text() || '').trim();
    var block = !!document.querySelector('div[name=codetype] button[name=block].checked');
    var dir = path ? path.replace(/\/[^/]*$/, '') : '/home/pi/code';
    var name = path ? path.replace(/^.*\//, '') : '';
    var cwd = dir.replace(/^\/home\/pi(?=\/|$)/, '~');
    runFile = block ? '/home/pi/.tmp.py' : path;
    var el = document.createElement('span');
    el.className = 'v2-dterm__cmd';
    el.innerHTML = '<span class="v2-dterm__u">pi@' + esc(location.hostname) + '</span>:<span class="v2-dterm__d">' + esc(cwd) + '</span>$ ' +
      (block ? 'python3 ~/.tmp.py <span class="v2-dterm__t"># ' + esc(name || 'blocks') + '</span>' : 'python3 ' + esc(name));
    return el;
  }
  function endBadge(code) {
    var sec = Math.max(0.1, (Date.now() - t0) / 1000), b = document.createElement('span');
    var txt, kind;
    if (code === undefined || code === null) { txt = L('done'); kind = 'ok'; }
    else if (code < 0) { txt = L('stopped') + ' (signal ' + (-code) + ')'; kind = 'stop'; }
    else { txt = 'exit ' + code; kind = code === 0 ? 'ok' : 'err'; }
    if (kind === 'ok' && ta.classList.contains('has-error')) kind = 'err';
    b.className = 'v2-dterm__exit v2-dterm__exit--' + kind;
    b.textContent = txt + ' · ' + sec.toFixed(1) + ' s';
    return b;
  }
  var pendingCode;
  if (typeof socket !== 'undefined') socket.on('update', function (d) { if (d && 'exit' in d) pendingCode = d.exit_code; });
  // 시작·끝은 실행 칩과 같이 [실행] 버튼의 disabled 로 안다
  new MutationObserver(function () {
    if (execBt.disabled && !running) {
      running = true; t0 = Date.now(); pendingCode = undefined;
      pre.querySelectorAll('.v2-dterm__cmd, .v2-dterm__exit').forEach(function (n) { n.remove(); });
      head = cmdLine(); pre.insertBefore(head, pre.firstChild);
    } else if (!execBt.disabled && running) {
      running = false;
      setTimeout(function () {         // 끝 코드(update.code)·오류 표시(has-error)가 먼저 오게
        var follow = near();
        pre.appendChild(endBadge(pendingCode));
        if (follow) pre.scrollTop = pre.scrollHeight;
      }, 0);
    }
  }).observe(execBt, { attributes: true, attributeFilter: ['disabled'] });
  // 지우개: 값이 '' 가 되면 rebuild 가 줄을 지운다. 명령 줄·끝 표시도 같이
  var er = $id('eraser');
  if (er) er.addEventListener('click', function () { setTimeout(function () { if (!ta.value) pre.querySelectorAll('.v2-dterm__cmd, .v2-dterm__exit').forEach(function (n) { n.remove(); }); }, 0); });

  // 'line N' → 그 줄로. 실행한 파일의 줄일 때만(라이브러리 안 줄은 그냥 글자)
  pre.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.v2-dterm__ln');
    if (!a) return;
    e.preventDefault();
    var n = parseInt(a.getAttribute('data-line'), 10), f = a.getAttribute('data-file');
    var block = !!document.querySelector('div[name=codetype] button[name=block].checked');
    if (block || f === '/home/pi/.tmp.py') {
      var bt = document.querySelector('#v2_errbox .v2-err__go');
      if (bt) bt.click();
      return;
    }
    if (f !== ($('#codepath').text() || '').trim()) return;
    if (typeof codeEditor === 'undefined') return;
    codeEditor.focus();
    codeEditor.setCursor({ line: n - 1, ch: 0 });
    codeEditor.scrollIntoView({ line: n - 1, ch: 0 }, 80);
  });
  // 처음에 이미 들어 있던 출력(새로 고침 등)
  if (ta.value) rebuild(ta.value);
})();
