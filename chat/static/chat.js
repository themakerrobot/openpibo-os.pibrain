/* 대화 웹 (run_chat.py, 50030) — 도구 없이 대화만, 대답은 흘려 받는다. [소리로 말하기] 면 로봇이 말한다
   대화 모델은 들어와서 고른다(261029) — 고르기 전엔 아무 모델도 올라가 있지 않다
   문구는 IDE 의 ko2en.js(전역 translations · t · lang)를 같이 쓴다. 키는 chat_* */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var tr = function (k, a, b) { return (typeof t === 'function') ? t(k, a, b) : k; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var log = $('log'), text = $('text'), sendBt = $('send_bt');
  var speakCk = $('speak'), voiceSel = $('voice');
  var st = { model: null, warm: 'idle', llm: 'none', voice: 'off' };
  var modelList = [];                                       // [{name, have}] — /api/models
  var waiting = null, failCount = 0;                       // waiting = 지금 받는 중인 AbortController
  var VOICES = ['m1', 'm2', 'm3', 'm4', 'm5', 'f1', 'f2', 'f3', 'f4', 'f5'];

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 사생활 모드 */ } }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(body || {}) });
  }

  /* ── 언어 ─────────────────────────────────────────────────────────── */
  function applyLanguage() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-key]'), function (e) {
      e.textContent = tr(e.getAttribute('data-key'));
    });
    // 툴팁·접근성 이름(261028): data-title-key → title(+aria-label), data-aria-key → aria-label
    Array.prototype.forEach.call(document.querySelectorAll('[data-title-key]'), function (e) {
      var s = tr(e.getAttribute('data-title-key')); e.title = s; e.setAttribute('aria-label', s);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-aria-key]'), function (e) {
      e.setAttribute('aria-label', tr(e.getAttribute('data-aria-key')));
    });
    text.placeholder = tr('chat_placeholder');
    document.title = tr('chat_title');
    renderVoices();
    renderModels();
    renderTry();
    renderStatus();
    renderVoiceState();
    renderDev();
  }
  var langSel = $('language');
  try { langSel.value = lang; } catch (e) { /* ko2en.js 를 못 받음 */ }
  langSel.addEventListener('change', function () {
    try { lang = langSel.value; } catch (e) { /* 무시 */ }
    store('language', langSel.value);
    applyLanguage();
  });

  /* ── 개발자 스타일(261222, 사용자 승인 시안) — 대화 기록을 터미널처럼, 오른쪽에 같은 일을 하는 코드 ── */
  var DEV = !!(window.PiboUI && PiboUI.isDev && PiboUI.isDev()), BOT = /brain/i.test(document.documentElement.getAttribute('data-product') || '') ? 'pibrain' : 'pibo';
  var lastAsk = '';
  function initDev() {
    if (!DEV || $('dev_code')) return;
    var main = document.querySelector('main.chat'), box = $('robot_box');
    main.classList.add('is-dev');
    main.querySelector('.chat-main').insertBefore($('model_bar'), $('status'));
    main.appendChild(box);                                   // 로봇 칸을 오른쪽 끝으로 — 코드 · 할 수 있는 것
    var s = document.createElement('section'); s.className = 'chat-dev'; s.id = 'dev_code';
    s.innerHTML = '<h2 data-key="chat_dev_code"></h2><pre class="pb-code"></pre>';
    box.insertBefore(s, box.firstChild);
    text.parentNode.insertBefore(Object.assign(document.createElement('b'), { className: 'chat-ps', textContent: 'you \u203A' }), text);
  }
  function renderDev() {
    if (!DEV || !$('dev_code')) return;
    var m = st.model || 'general', kind = 'chat';
    modelList.forEach(function (x) { if (x.name === m) kind = kindOf(x); });
    var q = lastAsk || (kind === 'chat' ? tr('chat_try_hello') : kind === 'emotion' ? tr('chat_try_emo_happy') : tr('chat_try_look'));
    $('dev_code').querySelector('pre').innerHTML = PiboUI.pyHtml(
      "from openpibo.speech import Dialog\n\ndialog = Dialog()\ndialog.set_llm_model(" + PiboUI.pyStr(m) + ")\ndialog.start_llm()\n\nanswer = dialog.call_llm(\n    " + PiboUI.pyStr(q) + ")\nprint(answer)" +
      (kind === 'chat' ? '' : '\n\n# ' + tr(kind === 'emotion' ? 'chat_dev_note_emo' : BOT === 'pibrain' ? 'chat_dev_note_b' : 'chat_dev_note').replace(/\n/g, '\n# ')));
    var ready = st.warm === 'ready' && !switching;
    PiboUI.devBar('model', st.model ? st.model + ' ' + tr(ready ? 'chat_dev_ready' : 'chat_dev_wait') : tr('chat_model_none'));
    PiboUI.devBar('port', ':50020');
    PiboUI.devBar('sound', tr(speakCk.checked ? 'chat_dev_sound_on' : 'chat_dev_sound_off'), true);
  }

  /* ── 말풍선 ───────────────────────────────────────────────────────── */
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function bubble(who, body) {
    $('empty').hidden = true; placeTry();
    var row = document.createElement('div');
    row.className = 'msg msg--' + who;
    if (DEV) row.setAttribute('data-who', who === 'me' ? 'you' : BOT);
    var b = document.createElement('div');
    b.className = 'msg__body';
    if (body != null) b.textContent = body;              // 모델 글은 textContent 로만 넣는다
    row.appendChild(b);
    log.appendChild(row);
    scrollDown();
    return row;
  }
  // '· 말하는 중' 은 지금 말하는 대답 하나에만 붙인다(261027v4 — 전엔 지난 대답마다 남았다).
  // 서버 상태(speaking=false)·[그만 말하기]·[새 대화]·다음 말 보내기·소리 끄기 때 지운다
  var speakingTag = null, speakingAt = 0;
  function clearSpeaking() {
    if (speakingTag && speakingTag.parentNode) speakingTag.parentNode.removeChild(speakingTag);
    speakingTag = null;
    showHush(false);
  }
  // 더메이커가 실행한 도구(261029): 불빛 · 빨강 / 보기 / 움직이기 · 춤 / 멈춤. 값은 모델이 고르는 한국어 이름이라 영문 화면에선 바꿔 보인다
  var TOOL_EN = { '빨강': 'red', '주황': 'orange', '노랑': 'yellow', '초록': 'green', '파랑': 'blue', '하늘': 'sky blue',
    '보라': 'purple', '분홍': 'pink', '하양': 'white', '끄기': 'off', '인사': 'greeting', '춤': 'dance', '손흔들기': 'wave',
    '박수': 'clap', '하이파이브': 'high five', '끄덕이기': 'nod', '도리도리': 'head shake', '앞으로': 'forward', '뒤로': 'backward',
    '왼쪽': 'left', '오른쪽': 'right',
    // 감정 모델(261214)이 고른 감정 — chat/lines.py 의 LABELS
    '기쁨': 'happy', '뿌듯함': 'proud', '슬픔': 'sad', '화남': 'angry', '걱정': 'worried', '심심함': 'bored',
    '피곤함': 'tired', '보통': 'neutral', '도움필요': 'needs help' };
  var TOOL_ICON = { light: 'fa-lightbulb', look: 'fa-eye', move: 'fa-person-walking', stop: 'fa-hand', emotion: 'fa-heart' };
  function toolTag(t) {
    var s = document.createElement('span');
    s.className = 'msg__tool' + (t[2] ? '' : ' is-fail');
    var v = t[1] ? ' ' + ((lang === 'en' && TOOL_EN[t[1]]) || t[1]) : '';
    var ic = document.createElement('i');   // 도구마다 아이콘(261102). 실패는 빨간 ✕ 아이콘
    ic.className = 'fa-solid ' + (t[2] ? (TOOL_ICON[t[0]] || 'fa-wand-magic-sparkles') : 'fa-circle-xmark');
    s.appendChild(ic);
    s.appendChild(document.createTextNode(tr('chat_tool_' + t[0]) + v));
    return s;
  }
  function meta(row, d) {
    var m = document.createElement('div');
    m.className = 'msg__meta';
    m.textContent = d.sec + tr('chat_sec');
    (d.tools || []).forEach(function (t) {
      if (!DEV) { m.appendChild(toolTag(t)); return; }
      var l = document.createElement('div'); l.className = 'msg__call' + (t[2] ? '' : ' is-fail');   // 터미널처럼: tool  불빛('빨강')  ok
      l.innerHTML = '<i></i>(<u></u>) <b></b>';
      l.querySelector('i').textContent = tr('chat_tool_' + t[0]);
      l.querySelector('u').textContent = t[1] ? PiboUI.pyStr((lang === 'en' && TOOL_EN[t[1]]) || t[1]) : '';
      l.querySelector('b').textContent = t[2] ? 'ok' : 'fail';
      row.insertBefore(l, row.querySelector('.msg__body'));
    });
    if (d.speak) {
      clearSpeaking();
      speakingTag = document.createElement('span');
      speakingTag.className = 'msg__speaking';
      speakingTag.textContent = ' · ' + tr('chat_speaking');
      m.appendChild(speakingTag);
      speakingAt = Date.now();
    }
    row.appendChild(m);
  }

  /* ── 보내기 (흘려 받기) ───────────────────────────────────────────── */
  function setWaiting(ctrl) {
    waiting = ctrl;
    var icon = sendBt.querySelector('i'), label = sendBt.querySelector('span');
    icon.className = 'fa-solid ' + (ctrl ? 'fa-stop' : 'fa-paper-plane');
    label.textContent = tr(ctrl ? 'chat_stop' : 'chat_send');
    sendBt.classList.toggle('pb-btn--danger', !!ctrl);
    sendBt.classList.toggle('pb-btn--accent', !ctrl);
    renderStatus();
  }
  function send(msg) {
    msg = (msg || '').trim();
    if (!msg || waiting || !canSend()) return;
    bubble('me', msg); lastAsk = msg; renderDev();
    clearSpeaking();                                        // 앞 대답 말하기는 서버가 멈춘다
    text.value = ''; autosize();
    var row = bubble('bot', null), body = row.firstChild;
    row.classList.add('msg--wait');
    body.innerHTML = '<span class="dots"><i></i><i></i><i></i></span><span class="wait-sec"></span>';
    var t0 = Date.now(), got = '', ended = false;
    var tick = setInterval(function () {
      var w = body.querySelector('.wait-sec');
      if (w) w.textContent = Math.floor((Date.now() - t0) / 1000) + tr('chat_sec');
    }, 500);
    var ctrl = new AbortController();
    setWaiting(ctrl);
    function finish(d) {
      if (ended) return; ended = true;
      clearInterval(tick);
      row.classList.remove('msg--wait');
      if (d && d.error) {
        row.classList.add('msg--err');
        body.textContent = tr(d.error);
      } else if (!got) {
        body.textContent = '…';
      }
      meta(row, { sec: d && d.sec != null ? d.sec : ((Date.now() - t0) / 1000).toFixed(1), speak: d && d.speak, tools: d && d.tools });
      if (d && d.speak) showHush(true);
      setWaiting(null); scrollDown(); text.focus();
    }
    function onLine(line) {
      if (!line.trim()) return;
      var d; try { d = JSON.parse(line); } catch (e) { return; }
      if (d.d != null) {
        if (!got) { body.textContent = ''; row.classList.remove('msg--wait'); }
        got += d.d;
        body.textContent = got.replace(/^\s+/, '');
        scrollDown();
      } else if (d.done || d.error) finish(d);
    }
    post('/api/chat', { text: msg, speak: speakCk.checked, voice: voiceSel.value })
      .then(function (r) {
        if (!r.ok && r.headers.get('content-type') && r.headers.get('content-type').indexOf('json') >= 0) {
          return r.json().then(finish);
        }
        var reader = r.body.getReader(), dec = new TextDecoder(), buf = '';
        ctrl.signal.addEventListener('abort', function () { reader.cancel().catch(function () {}); });
        function pump() {
          return reader.read().then(function (x) {
            if (x.done) { if (buf) onLine(buf); return finish(null); }
            buf += dec.decode(x.value, { stream: true });
            var lines = buf.split('\n'); buf = lines.pop();
            lines.forEach(onLine);
            return pump();
          });
        }
        return pump();
      })
      .catch(function () { if (ctrl.signal.aborted) finish(null); else finish({ error: 'chat_err_conn' }); });
  }
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (waiting) { waiting.abort(); return; }               // [멈추기]
    send(text.value);
  });
  text.addEventListener('keydown', function (e) {
    // 한글 조합 중 Enter 는 글자를 마치는 것이라 보내지 않는다
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault(); if (!waiting) send(text.value);
    }
  });
  function autosize() { text.style.height = 'auto'; text.style.height = Math.min(text.scrollHeight, 140) + 'px'; }
  text.addEventListener('input', autosize);

  /* ── 모델 종류 ─────────────────────────────────────────────────────── */
  // chat(일반) · tool(더메이커 KO·EN — 도구) · emotion(더메이커 감정, 261214 — 감정·대상만 고르고 말은 표에서).
  // 서버 /api/models 의 kind. 옛 서버면 이름·파일로 짐작
  function kindOf(m) {
    if (!m) return 'chat';
    if (m.kind) return m.kind;
    var s = (m.name || '') + ' ' + (m.file || '');
    return /emotion/.test(s) ? 'emotion' : /themaker/.test(s) ? 'tool' : 'chat';
  }

  // 보낼 수 있나 — 준비됐거나, 감정 모델인데 모델 서버가 꺼져 있을 때(낱말 규칙만으로 대답 — '도움 필요' 를 놓치지 않게, 261216)
  var switching = false;   // 모델을 고르고 서버의 답을 기다리는 동안
  function canSend() {
    if (switching) return false;
    if (st.warm === 'ready') return true;
    var cur = null;
    modelList.forEach(function (m) { if (m.name === st.model) cur = m; });
    return kindOf(cur || (st.model ? { name: st.model } : null)) === 'emotion' && (st.llm === 'down' || st.llm === 'failed');
  }

  /* ── 해 볼 말 ─────────────────────────────────────────────────────── */
  // 자리(261222, 사용자 승인 시안): 아직 말하지 않았으면 빈 가운데에 크게, 대화를 시작하면 입력 위 한 줄로
  function placeTry() {
    var big = !!st.model && !$('empty').hidden, side = $('try_box'), main = document.querySelector('main.chat');
    main.classList.toggle('is-start', big);
    if (big) { if (side.parentNode !== $('empty')) $('empty').appendChild(side); }
    else { var v = main.querySelector('.chat-voice'); if (side.parentNode !== v.parentNode) v.parentNode.insertBefore(side, v); }
  }
  // 더메이커(도구 모델)면 도구를 쓰는 말 3개 — 파이보는 눈 불빛·보기·움직이기, PiBrain 은 몸이 없어 불빛·보기·불 끄기(261119, 사용자).
  // 일반 모델은 도구가 없어 예전 예시 그대로
  function renderTry() {
    var box = $('try'); box.innerHTML = '';
    var cur = null;
    modelList.forEach(function (m) { if (m.name === st.model) cur = m; });
    var kind = kindOf(cur || (st.model ? { name: st.model } : null));
    var tool = kind === 'tool';
    var pibrain = /brain/i.test(document.documentElement.getAttribute('data-product') || '');
    var keys = kind === 'emotion' ? ['chat_try_emo_happy', 'chat_try_emo_sad', 'chat_try_emo_bored']
      : !tool ? ['chat_try_hello', 'chat_try_dino', 'chat_try_school', 'chat_try_english']
      : pibrain ? ['chat_try_light_red', 'chat_try_look', 'chat_try_light_off']
      : ['chat_try_eye_red', 'chat_try_look', 'chat_try_wave'];
    var ICON = { chat_try_eye_red: 'fa-lightbulb', chat_try_light_red: 'fa-lightbulb', chat_try_look: 'fa-eye',
                 chat_try_wave: 'fa-hand', chat_try_light_off: 'fa-power-off',
                 chat_try_emo_happy: 'fa-face-smile', chat_try_emo_sad: 'fa-face-frown', chat_try_emo_bored: 'fa-face-meh' };
    var DESC = { chat_try_eye_red: 'chat_try_eye_d', chat_try_light_red: 'chat_try_light_d', chat_try_look: 'chat_try_look_d', chat_try_wave: 'chat_try_wave_d', chat_try_light_off: 'chat_try_off_d' };
    keys.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pb-btn pb-btn--sm';
      var ic = document.createElement('i'); ic.className = 'fa-solid ' + (ICON[k] || 'fa-comment'); ic.setAttribute('aria-hidden', 'true');
      var sp = document.createElement('span'); sp.textContent = tr(k);
      b.appendChild(ic); b.appendChild(sp);
      if (DESC[k]) b.setAttribute('data-d', tr(DESC[k]));   // 시작 화면에서 오른쪽에 보이는 설명(chat.css ::after)
      b.disabled = !canSend();
      b.addEventListener('click', function () { send(sp.textContent); });
      box.appendChild(b);
    });
    renderCan(kind, pibrain);
  }

  // 로봇이 할 수 있는 것(261202, 사용자) — 도구 모델일 때만, 왼쪽 로봇 아래 접기(261222, 처음엔 접힘 — 넓은 화면은 짧은 표 #can_mini). 펼친 상태는 다시 그려도 그대로.
  // 값은 chat/tools.py 의 COLORS·ACTIONS 와 pibo_chat.py 의 STOP·tool_switch — 그쪽이 바뀌면 문구도 같이
  function renderCan(kind, pibrain) {
    var d = $('can_box');
    if (!d) {
      d = document.createElement('details'); d.id = 'can_box'; d.className = 'chat-can';
      $('robot_box').appendChild(d);
      var mini = document.createElement('div'); mini.id = 'can_mini'; mini.className = 'chat-can-mini';   // 접혀 있을 때 보이는 짧은 표(넓은 화면)
      $('robot_box').appendChild(mini);
    }
    d.hidden = $('can_mini').hidden = kind === 'chat';
    if (kind === 'chat') return;
    renderMini(kind, pibrain);
    function item(icon, name, desc, sub) {
      return '<li><i class="fa-solid ' + icon + '" aria-hidden="true"></i><div><b>' + esc(tr(name)) + '</b><span>' + esc(tr(desc)) + '</span>' +
        (sub ? '<small>' + esc(tr(sub)) + '</small>' : '') + '</div></li>';
    }
    if (kind === 'emotion') {   // 감정 모델(261214) — 값은 chat/lines.py(·lines_en.py)의 감정 표·HELP, 그쪽이 바뀌면 문구도 같이
      d.innerHTML = '<summary><i class="fa-solid fa-heart" aria-hidden="true"></i><span>' + esc(tr('chat_can_title')) + '</span>' +
        '<i class="fa-solid fa-chevron-down chat-can__arrow" aria-hidden="true"></i></summary>' +
        '<ul>' + item('fa-heart', 'chat_can_emo', 'chat_can_emo_d') +
        item('fa-lightbulb', 'chat_can_light', pibrain ? 'chat_can_emo_light_pb' : 'chat_can_emo_light') +
        item('fa-hands-holding-child', 'chat_can_help', 'chat_can_help_d') + '</ul>' +
        '<p class="chat-can__note">' + esc(tr('chat_can_emo_limit')) + '</p>';
      return;
    }
    d.innerHTML = '<summary><i class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i><span>' + esc(tr('chat_can_title')) + '</span>' +
      '<i class="fa-solid fa-chevron-down chat-can__arrow" aria-hidden="true"></i></summary>' +
      '<ul>' + item('fa-lightbulb', 'chat_can_light', 'chat_can_light_d') + item('fa-eye', 'chat_can_look', 'chat_can_look_d') +
      (pibrain ? item('fa-hand', 'chat_can_move', 'chat_can_move_pb') : item('fa-hand', 'chat_can_move', 'chat_can_move_d', 'chat_can_walk_d')) + '</ul>' +
      '<div class="chat-can__box"><p>' + esc(tr('chat_can_stop')) + '</p><p>' + esc(tr('chat_can_switch')) + '</p></div>' +
      '<p class="chat-can__note">' + esc(tr('chat_can_limit')) + '</p>';
  }

  // 짧은 표 — 불빛 색은 chat/tools.py COLORS 순서(빨강부터)
  function renderMini(kind, pibrain) {
    var dots = ['255,0,0', '255,120,0', '255,220,0', '0,255,0', '0,0,255', '150,0,255', '255,255,255'].map(function (c) { return '<u style="background:rgb(' + c + ')"></u>'; }).join('');
    var rows = kind === 'emotion' ? [['chat_can_emo', esc(tr('chat_mini_emo'))], ['chat_can_light', dots]]
      : [['chat_can_light', dots], ['chat_can_look', esc(tr('chat_mini_look'))]].concat(pibrain ? [] : [['chat_can_move', esc(tr('chat_mini_move'))]]);
    $('can_mini').innerHTML = rows.map(function (r) { return '<p><b>' + esc(tr(r[0])) + '</b><span>' + r[1] + '</span></p>'; }).join('');
  }

  /* ── 소리로 말하기 ────────────────────────────────────────────────── */
  function renderVoices() {
    var keep = voiceSel.value || load('chat_voice') || 'f1';
    voiceSel.innerHTML = '';
    VOICES.forEach(function (v) {
      var o = document.createElement('option');
      o.value = v;
      o.textContent = (DEV ? v + ' \u00B7 ' : '') + tr(v[0] === 'm' ? 'chat_voice_m' : 'chat_voice_f') + ' ' + v[1];
      voiceSel.appendChild(o);
    });
    voiceSel.value = keep;
  }
  function renderVoiceState() {
    voiceSel.disabled = !speakCk.checked;
    if (DEV) renderDev();
    var s = speakCk.checked ? st.voice : 'off';
    $('voice_st').textContent = s === 'loading' ? tr('chat_voice_loading') : s === 'error' ? tr('chat_voice_error') : '';
    $('voice_st').dataset.state = s;
  }
  function showHush(on) { $('hush_bt').hidden = !on; }
  speakCk.checked = load('chat_speak') === '1';
  speakCk.addEventListener('change', function () {
    store('chat_speak', speakCk.checked ? '1' : '0');
    // 켤 때 목소리 모델을 미리 올리지 않는다 — 처음 소리로 말할 때 서버가 올린다(LLM 과 같이 메모리에 오래 두지 않게, 261027)
    if (!speakCk.checked) {
      post('/api/voice/stop').catch(function () {}); clearSpeaking();
    }
    renderVoiceState();
  });
  voiceSel.addEventListener('change', function () { store('chat_voice', voiceSel.value); });
  // 여기서 고른 적이 없으면 기본 목소리(대문 [설정], 261215)로 시작한다. 고르면 그 목소리를 기억한다
  if (!load('chat_voice') && window.PiboUI && PiboUI.defaultVoice) {
    PiboUI.defaultVoice().then(function (v) { if (!load('chat_voice')) voiceSel.value = v; });
  }
  $('hush_bt').addEventListener('click', function () {
    post('/api/voice/stop').catch(function () {}); clearSpeaking();
  });

  /* ── 새 대화 ──────────────────────────────────────────────────────── */
  function clearLog() {
    Array.prototype.slice.call(log.querySelectorAll('.msg')).forEach(function (m) { m.remove(); });
    speakingTag = null;                                    // 말풍선과 같이 지워졌다
    $('empty').hidden = false; placeTry(); showHush(false);
  }
  $('new_bt').addEventListener('click', function () {
    if (waiting) waiting.abort();
    post('/api/reset').catch(function () { /* 꺼져 있으면 기록도 없다 */ });
    clearLog();
    text.focus();
  });

  /* ── 대화 모델 고르기 ─────────────────────────────────────────────── */
  // 고르면 서버가 그 모델(llama-server@<이름>)을 올린다. 바꾸면 기억한 대화는 서버·화면 모두 비운다.
  // 기기에 파일이 없는 모델(아직 안 온 더메이커 EN 등)은 고를 수 없다. 옆에는 고른 것의 실제 파일(별칭 링크가 가리키는 것)
  var modelSel = $('model_sel');
  function renderModels() {
    modelSel.innerHTML = '';
    if (!st.model) {
      var o0 = document.createElement('option');
      o0.value = ''; o0.textContent = tr('chat_model_none'); o0.disabled = true;
      modelSel.appendChild(o0);
    }
    var cur = null;
    modelList.forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.name;
      o.textContent = tr('chat_model_' + m.name.replace('-', '_')) + (m.have ? '' : ' (' + tr('chat_model_off') + ')');
      o.disabled = !m.have;
      modelSel.appendChild(o);
      if (m.name === st.model) cur = m;
    });
    modelSel.value = st.model || '';
    $('model_file').textContent = cur && cur.file ? cur.file + (cur.mb ? ' · ' + cur.mb + 'MB' : '') : '';
    // 고르기 전에는 빈 화면에 모델 카드(261120). 목록을 못 받았으면 예전처럼 '위에서 골라 주세요' 한 줄
    var cards = !st.model && modelList.length > 0;
    $('empty_txt').textContent = tr(st.model ? (DEV ? 'chat_empty_dev' : 'chat_empty') : cards ? (DEV ? 'chat_pick_title_dev' : 'chat_pick_title') : 'chat_pick_model');
    $('empty').classList.toggle('is-pick', cards);
    // 카드로 고르는 동안은 위 [대화 모델] 칸을 숨긴다(같은 것이 두 번 보였다, 261126). 고른 뒤에 나타나 거기서 바꾼다
    $('model_bar').hidden = cards;
    $('robot_box').hidden = cards;
    document.querySelector('main.chat').classList.toggle('is-picking', cards);   // 고르기 전에는 보낼 수 없는 입력 칸도 숨긴다(261222)
    renderCards(cards);
    renderDev();
    $('try_box').hidden = !st.model;
    if (window.PiboArt && !$('robot_art').firstChild) $('robot_art').innerHTML = PiboArt.svg('hello');
    placeTry();
    renderTry();   // 모델에 따라 예시가 바뀐다
  }
  function renderCards(show) {
    var box = $('model_cards');
    box.innerHTML = '';
    box.hidden = !show;
    if (!show) return;
    var pibrain = /brain/i.test(document.documentElement.getAttribute('data-product') || '');
    modelList.forEach(function (m) {
      var key = m.name.replace('-', '_');
      var kind = kindOf(m), tool = kind !== 'chat';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chat-card' + (tool ? ' chat-card--tool' : '');
      b.disabled = !m.have;
      b.innerHTML = '<span class="chat-card__ic"><i class="fa-solid ' + (kind === 'emotion' ? 'fa-heart' : tool ? (pibrain ? 'fa-lightbulb' : 'fa-robot') : 'fa-comments') + '"></i></span>' +
        '<b class="chat-card__name"></b><span class="chat-card__desc"></span><span class="chat-card__tags"></span>';
      b.querySelector('.chat-card__name').textContent = tr('chat_model_' + key);
      b.querySelector('.chat-card__desc').textContent = tr('chat_desc_' + key);
      var tags = b.querySelector('.chat-card__tags');
      function tag(txt, cls) { var s = document.createElement('span'); s.className = 'chat-card__tag' + (cls ? ' ' + cls : ''); s.textContent = txt; tags.appendChild(s); }
      if (!m.have) tag(tr('chat_model_off'), 'is-off');
      else {
        if (kind === 'emotion') tag(tr(pibrain ? 'chat_tag_emo_pb' : 'chat_tag_emo'), 'is-tool');
        else if (tool) tag(tr(pibrain ? 'chat_tag_tools_pb' : 'chat_tag_tools'), 'is-tool');
        if (m.mb) tag(m.mb + 'MB');
      }
      if (!m.have) b.title = tr('chat_model_missing');
      b.addEventListener('click', function () { if (m.have) chooseModel(m.name); });
      box.appendChild(b);
    });
    var hint = document.createElement('p');
    hint.className = 'chat-cards__hint'; hint.textContent = tr('chat_pick_hint');
    box.appendChild(hint);
  }
  function loadModels() {
    return fetch('/api/models', { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (d) { modelList = d.models || []; st.model = d.model; renderModels(); renderStatus(); },
            function () { /* 상태 확인이 배너를 띄운다 */ });
  }
  modelSel.addEventListener('change', function () { chooseModel(modelSel.value); });
  function chooseModel(name) {
    if (name === st.model && st.llm !== 'failed') return;
    if (waiting) waiting.abort();
    switching = true; renderStatus();   // 고르는 즉시 보내기를 막는다 — 서버가 답하기 전에 보낸 말은 대화를 비울 때 같이 사라졌다(261222)
    post('/api/model', { model: name }).then(function (r) {
      return r.json().then(function (d) {
        switching = false;
        if (!r.ok) {
          renderStatus();
          if (window.PiboUI) PiboUI.banner('model', { text: tr(d.error || 'chat_err_conn'), kind: 'warn' });
          return loadModels();
        }
        if (window.PiboUI) PiboUI.hideBanner('model');
        clearLog();
        st.model = name; st.llm = 'down'; st.warm = 'idle';
        renderModels(); renderStatus();
      });
    }).catch(function () { switching = false; renderModels(); renderStatus(); /* 배너는 상태 확인이 띄운다 */ });
  }

  /* ── 상태 (모델 준비) ─────────────────────────────────────────────── */
  var warmT0 = 0;
  function renderStatus() {
    var el = $('status'), key = '', s = '';
    if (!st.model) key = '';                                // 아직 안 고름 — 빈 화면이 '골라 주세요' 를 보인다
    else if (st.llm === 'failed') key = 'chat_st_failed';
    else if (st.llm !== 'ready') key = st.llm === 'loading' ? 'chat_st_loading' : 'chat_st_down';
    else if (st.warm === 'warming') key = 'chat_st_warming';
    else if (st.warm === 'error') key = 'chat_st_error';
    else if (st.warm !== 'ready') key = 'chat_st_loading';
    if (key === 'chat_st_warming') {
      if (!warmT0) warmT0 = Date.now();
      s = ' ' + Math.floor((Date.now() - warmT0) / 1000) + tr('chat_sec');
    } else warmT0 = 0;
    var failed = key === 'chat_st_error' || key === 'chat_st_failed';
    el.dataset.state = key ? (failed ? 'error' : 'busy') : 'ready';
    $('status_txt').textContent = key ? tr(key) : '';
    $('status_sec').textContent = s;
    $('retry_bt').hidden = key !== 'chat_st_failed';
    el.hidden = !key;
    sendBt.disabled = !waiting && !canSend();
    renderDev();
    // 해 볼 말도 준비될 때까지 못 누르게(261126 — 전엔 눌러도 아무 일이 없었다)
    Array.prototype.forEach.call($('try').querySelectorAll('button'), function (b) { b.disabled = !canSend(); });
  }
  function refreshStatus() {
    var asked = Date.now();
    return fetch('/api/status', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        failCount = 0;
        if (switching) return;                              // 바꾸기 전의 답일 수 있다
        var was = st.model;
        st = d;
        if (d.model !== was) renderModels();                // 다른 화면(탭)에서 바꿨거나 새로 고침
        // 말하기가 끝났으면 표시를 지운다. 대답이 끝나기 전에 물은 답은 믿지 않는다(그때는 아직 말하기 전). speaking 이 없는 옛 서버면 그대로 둔다
        if (speakingTag && d.speaking === false && asked > speakingAt) clearSpeaking();
        if (window.PiboUI) PiboUI.hideBanner('svc');
        renderStatus(); renderVoiceState();
      }, function () {
        // 서비스가 꺼짐(다른 도구를 켰거나 IDE 에서 코드를 실행)
        if (++failCount === 3 && window.PiboUI) {
          PiboUI.banner('svc', { text: PiboUI.text('svc_stopped'), kind: 'warn', actions: [
            { label: PiboUI.text('restart'), primary: true, onClick: function () { PiboUI.restartSelf('llm'); } },
            { label: PiboUI.text('home'), onClick: function () { PiboUI.goHome(); } }] });
        }
      });
  }
  // 탭이 가려져 있으면 묻지 않는다(261202, 네트워크 점검 — 30대면 2초마다 30번). 다시 보이면 바로 한 번
  setInterval(function () { if (!document.hidden) refreshStatus(); }, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshStatus(); });
  setInterval(function () { if (st.warm === 'warming') renderStatus(); }, 1000);
  $('retry_bt').addEventListener('click', function () {
    var bt = $('retry_bt');
    if (window.PiboUI) PiboUI.busy(bt, true);
    post('/api/llm/restart')
      .then(function () { st.llm = 'down'; renderStatus(); }, function () { /* 다음 상태 확인이 보여 준다 */ })
      .then(function () { if (window.PiboUI) PiboUI.busy(bt, false); });
  });

  /* ── 머리줄 ───────────────────────────────────────────────────────── */
  // 탭을 닫으면 대화 서비스와 llama-server 를 끈다. keepalive 가 없으면 브라우저가 언로드 중 요청을 취소한다
  window.addEventListener('beforeunload', function () {
    fetch('http://' + location.hostname + '/llm?enable=off', { method: 'GET', keepalive: true })
      .catch(function () { /* 언로드 중 — 결과를 볼 일이 없다 */ });
  });

  initDev();
  applyLanguage();
  loadModels();
  if (speakCk.checked) speakCk.dispatchEvent(new Event('change'));
  refreshStatus();
  text.focus();
})();
