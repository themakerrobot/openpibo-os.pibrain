/* 키우기 친구 그림 — 회사 파이보 캐릭터(261222, 사용자 — 대문 그림 pibo-art.js 와 같은 생김새, 회사 그림 그대로):
   옆으로 넓은 둥근 머리 · 외곽선 대신 음영 · 새까만 눈(안경을 안 쓰면 1.1배 — 사용자) · 굵은 검은 안경(꾸미기에서 뺄 수 있다, 처음엔 씀) · 진한 볼과 입 · 고리 안테나(친구 색) ·
   배가 볼록한 몸 · 벙어리장갑 같은 팔. PiBrain(opt.device 'pibrain')은 머리가 PiBrain 보드(검은 화면 속 하늘색 얼굴 · 카메라 · 버튼 넷)다.
   그림 파일 없이 SVG 로 그린다. 상태·반응마다 포즈가 하나씩 있고, 꾸미기는
   머리 소품(hat: 'antenna' 링 안테나 | 'cap' 모자) · 안경(glasses) · 색(color — 안테나·모자·팻말에 칠함).

     PetArt.svg('normal', { color: '#0594dc', hat: 'antenna', glasses: true, device: 'pibo' })  -> '<svg …>'

   상태: normal happy hungry sleepy sleep sad   반응·수업: eat ball wash cheer oops
   PiBrain LCD 용 PNG 는 make_pet_png.py 가 이 파일로 그린다(같은 모양). 모양을 바꾸면 PNG 도 다시 만들 것 */
(function (root) {
  'use strict';
  var INK = '#1c1c1e', MOUTH = '#4a0b10', LENS = '#3b4352', EDGE = '#d3ccd8', TEAL = '#0594dc', CYAN = '#1fb5d6', SCREEN = '#1d2127', SPARK = '#fcd411';
  var PB = false, EYE = 1, uid = 0;                       // 지금 그리는 것이 PiBrain(보드 머리)인지 — svg() 가 정한다

  var POSES = {
    normal: { eyes: 'open',   mouth: 'smile', arms: 'wave',    fx: ['spark'] },
    happy:  { eyes: 'wink',   mouth: 'big',   arms: 'rest',    fx: ['heart'] },
    hungry: { eyes: 'open',   mouth: 'o',     arms: 'tummy',   fx: ['excl'] },
    sleepy: { eyes: 'half',   mouth: 'yawn',  arms: 'rest',    fx: ['z'] },
    sleep:  { eyes: 'closed', mouth: 'small', arms: 'rest',    fx: ['zzz'] },
    sad:    { eyes: 'open',   mouth: 'frown', arms: 'rest',    fx: ['tear'], brows: 1 },
    eat:    { eyes: 'happy',  mouth: 'chew',  arms: 'eat',     fx: ['grain', 'spark'] },
    ball:   { eyes: 'open',   mouth: 'big',   arms: 'ball',    fx: ['spark'] },
    wash:   { eyes: 'happy',  mouth: 'smile', arms: 'rest',    fx: ['bubbles'] },
    cheer:  { eyes: 'wink',   mouth: 'big',   arms: 'sign',    fx: [] },
    oops:   { eyes: 'open',   mouth: 'wavy',  arms: 'scratch', fx: ['sweat'] }
  };

  function f(n) { return Math.round(n * 10) / 10; }
  function ell(cx, cy, rx, ry, fill, extra) {
    return '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function circ(cx, cy, r, fill, extra) { return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function path(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function line(d, color, w) { return path(d, 'none', ' stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"'); }
  function rot(a, x, y) { return ' transform="rotate(' + a + ' ' + f(x) + ' ' + f(y) + ')"'; }

  function svg(pose, opt) {
    opt = opt || {}; EYE = opt.glasses ? 1 : 1.1;
    var P = POSES[pose] || POSES.normal;
    var color = opt.color || TEAL, hat = opt.hat === 'cap' ? 'cap' : 'antenna';
    PB = /brain/i.test(opt.device || '');
    var SHELL = 'url(#pg)', ST = ' stroke="' + EDGE + '" stroke-width="1.7" stroke-linejoin="round"';
    var s = '<svg viewBox="0 0 240 240" style="overflow:visible" class="kids-face kids-face--' + pose + '" aria-hidden="true">';
    s += '<defs><radialGradient id="pg" cx=".42" cy=".32" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#f8f6fa"/><stop offset="1" stop-color="#ddd6e1"/></radialGradient><radialGradient id="pn"><stop offset="0" stop-color="#a89fb0" stop-opacity=".55"/><stop offset="1" stop-color="#a89fb0" stop-opacity="0"/></radialGradient></defs>';
    s += ell(120, 233, 54, 5, 'rgba(0,0,0,.13)', ' class="kids-face__shadow"');
    s += '<g class="kids-face__body">';

    var G = ' fill="url(#pg)" stroke="' + EDGE + '" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round"';
    s += '<g transform="translate(-3.9 22.6) scale(2.065 1.85)"><path d="M45 88 L45.6 103.2 C42.6 103.8 41.4 106 41.4 108 C41.4 111.4 44 112.6 47 112.6 L54.6 112.6 C57.6 112.6 58.9 111.2 58.9 108.6 L58.6 92 Z"' + G + '/>' +
      '<path d="M75 88 L74.4 103.2 C77.4 103.8 78.6 106 78.6 108 C78.6 111.4 76 112.6 73 112.6 L65.4 112.6 C62.4 112.6 61.1 111.2 61.1 108.6 L61.4 92 Z"' + G + '/></g>';
    var torso = '<g transform="translate(-3.9 22.6) scale(2.065 1.85)"><path d="M48 66 C43 72 40.6 79 40.6 85.4 C40.6 90 42 93 45 95.4 Q60 100 75 95.4 C78 93 79.4 90 79.4 85.4 C79.4 79 77 72 72 66 Z" fill="url(#pg)"/><ellipse cx="60" cy="71" rx="15" ry="4.6" fill="url(#pn)"/>' +
      '<path d="M45.2 71.6 C41.8 76 40.6 80.4 40.6 85.4 C40.6 89.6 42 92.4 45 94.4 M74.8 71.6 C78.2 76 79.4 80.4 79.4 85.4 C79.4 89.6 78 92.4 75 94.4 M52.6 95.4 Q60 97.6 67.4 95.4"' + G.replace('url(#pg)', 'none') + '/>' +
      '<rect x="53.6" y="75.6" width="12.8" height="5.6" rx="1.3" fill="#3b3c3f"/></g>';
    var A = arms(P.arms, SHELL, ST, color);
    var under = /wave|rest|scratch/.test(P.arms); s += under ? A.back + torso : torso + A.back;

    // 머리 — 파이보: 회사 캐릭터의 호빵 모양 머리 · 볼터치(261124) / PiBrain: 보드(모서리만 조금 더 둥글게)(검은 화면 · 카메라 · 버튼 넷)
    if (PB) {
      s += '<rect x="36" y="40" width="168" height="120" rx="26" fill="' + SHELL + '"' + ST + '/>';
      s += '<rect x="46" y="54" width="118" height="94" rx="15" fill="' + SCREEN + '"/>';
      s += circ(186, 66, 6, SCREEN) + circ(184, 64, 2, '#9fb2c8');
      [[186, 96], [173, 109], [199, 109], [186, 122]].forEach(function (q) { s += circ(q[0], q[1], 5.6, '#e8ecf1', ' stroke="#a4adba" stroke-width="1.5"'); });
      s += '<rect x="100" y="158" width="40" height="8" rx="3" fill="' + SHELL + '"' + ST + '/>';
      s += hat === 'cap' ? '<g transform="translate(0 16.2) scale(1 .76)">' + cap(color) + '</g>' : '<g transform="translate(-3.9 4) scale(2.065)">' + antenna(color) + '</g>';
      s += '<g transform="translate(-14 0)">' + eyes(P.eyes, P.brows) + (opt.glasses ? glasses() : '') + mouth(P.mouth) + '</g>';
    } else {
      s += hat === 'cap' ? '' : '<g transform="translate(-3.9 8.4) scale(2.065)">' + antenna(color) + '</g>';
      s += path('M120 42.7 C160.3 42.7 184 67 184 98.8 C184 132.3 159.2 153.4 120 153.4 C80.8 153.4 56 132.3 56 98.8 C56 67 79.7 42.7 120 42.7 Z', 'url(#pg)', ST);
      s += circ(79, 121.5, 11.8, '#fc94b8') + circ(161, 121.5, 11.8, '#fc94b8');
      if (hat === 'cap') s += '<g transform="translate(15 33) scale(.875 .55)">' + cap(color) + '</g>';
      s += eyes(P.eyes, P.brows);
      if (opt.glasses) s += glasses();
      s += mouth(P.mouth);
    }
    s += A.front;                                                      // 머리 앞으로 오는 팔(손 흔들기·긁기·먹기)
    s += '</g>';
    P.fx.forEach(function (k) { s += fx(k); });
    uid++; return (s + '</svg>').replace(/\b(pg|pn|pm\w+)\b/g, '$1' + uid);   // 그라데이션·자르기 이름은 그림마다 다르게 — 숨은 그림의 것을 참조하면 안 보인다
  }

  function antenna(c) {                         // 실물처럼 가는 대 + 고리 + 작은 고리 둘(친구 색)
    return '<g transform="translate(60 7.4)"><path d="M-3.2 6.4 H3.2 L2.9 12 H-2.9 Z" fill="' + c + '"/><circle r="6.4" fill="none" stroke="' + c + '" stroke-width="3.8"/><circle r="7" fill="none" stroke="#fff" stroke-width=".9" opacity=".3"/>' +
      [[-6.2, 2.4], [6.2, -2.6]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.3" fill="#fff" stroke="' + c + '" stroke-width="2"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.3" fill="none" stroke="#1c1c1e" stroke-width=".25" opacity=".35"/>'; }).join('') + '</g>';
  }
  function cap(c) {
    return path('M46 92 Q44 28 120 26 Q196 28 194 92 Q120 78 46 92 Z', c) +
      path('M46 92 Q44 28 120 26 Q196 28 194 92 Q120 78 46 92 Z', 'rgba(0,0,0,.08)', ' transform="translate(0 4) scale(1 .96)"') +
      line('M120 28 Q118 60 120 82', 'rgba(255,255,255,.35)', 2.5) +
      line('M84 36 Q78 62 74 86', 'rgba(255,255,255,.28)', 2.5) + line('M156 36 Q162 62 166 86', 'rgba(255,255,255,.28)', 2.5) +
      path('M150 84 Q196 70 222 92 Q214 100 196 98 Q172 92 150 94 Z', c) +
      path('M150 90 Q178 88 196 98 Q214 100 222 92 Q216 102 196 104 Q172 98 150 96 Z', 'rgba(0,0,0,.18)') +
      ell(120, 26, 9, 6, c) + ell(118, 24, 4, 2.5, 'rgba(255,255,255,.4)');
  }

  function arms(kind, SHELL, ST, color) {
    var s = '', front = '';
    function arm(cx, cy, a) { s += ell(cx, cy, 13.5, 24, SHELL, LIMB + rot(a, cx, cy)); }
    function hand(cx, cy) { s += circ(cx, cy, 13.5, SHELL, LIMB); }
    function mit(px, py, a, len) { var L = len || 0, k = ' C-5.4 4 -6.9 ' + (9.5 + L) + ' -6.9 ' + (15 + L) + ' A6.9 6.9 0 1 0 6.9 ' + (15 + L) + ' C6.9 ' + (9.5 + L) + ' 5.4 4 ';
      s += '<g transform="translate(' + px + ' ' + py + ') rotate(' + a + ') scale(2.065)"><path d="M-5 -5' + k + '5 -5 Z" fill="url(#pg)"/><path d="M-5 -4' + k + '5 -4" fill="none" stroke="' + EDGE + '" stroke-width=".85" stroke-linecap="round"/></g>'; }
    function farm(cx, cy, a) { front += ell(cx, cy, 13.5, 27, SHELL, LIMB + rot(a, cx, cy)); }
    function fhand(cx, cy) { front += circ(cx, cy, 14.5, SHELL, LIMB); }
    if (kind === 'wave') { mit(89, 157, 26); mit(152, PB ? 164 : 158, PB ? -106 : -134, PB ? 13 : 5); }
    else if (kind === 'tummy') { arm(94, 180, -40); arm(146, 180, 40); hand(106, 194); hand(134, 194); }
    else if (kind === 'eat') {                       // 밥그릇을 들고 숟가락으로 떠먹기
      arm(78, 184, 30); farm(170, 166, 30);
      front += bowl(color); fhand(74, 170);
      front += line('M176 156 L136 132', '#c3c9d4', 5) + ell(130, 129, 9, 6, '#dfe4ec', ' stroke="#c3c9d4" stroke-width="1.5"' + rot(-30, 130, 129)) +
               ell(130, 126, 5, 3, '#fff');
      fhand(178, 158);
    }
    else if (kind === 'ball') {
      arm(78, 182, 24); arm(162, 184, -30);
      s += circ(186, 206, 18, '#ff8a3d') + line('M170 198 Q186 206 202 198', 'rgba(255,255,255,.75)', 3) +
           line('M186 188 Q180 206 186 224', 'rgba(255,255,255,.75)', 3);
      hand(172, 194);
    } else if (kind === 'sign') {
      s += '<rect x="52" y="152" width="136" height="60" rx="13" fill="' + color + '"/>' +
           '<rect x="52" y="152" width="136" height="60" rx="13" fill="rgba(0,0,0,.1)" transform="translate(0 3)"/>' +
           '<rect x="52" y="150" width="136" height="58" rx="13" fill="' + color + '"/>' +
           path('M120 160 l8.5 17 18.5 2.6 -13.5 13 3.3 18.4 -16.8 -8.9 -16.8 8.9 3.3 -18.4 -13.5 -13 18.5 -2.6 Z', '#fff');
      hand(52, 180); hand(188, 180);
    } else if (kind === 'scratch') { arm(78, 182, 24); farm(184, 140, 14); fhand(189, 116); }
    else { mit(89, 157, 26); mit(151, 157, -26); }
    return { back: seamless(s), front: seamless(front) };
  }

  var OPEN = '#5b1a1d', TONGUE = '#f2737f';
  /* 팔·손, 다리·발을 경계선 없이(261124, 사용자): 굵은 테두리로 한 번 그리고 그 위에 테두리 없이 다시 칠한다 —
     안쪽 이음선은 덮이고 바깥 윤곽만 남는다. LIMB 자리표가 테두리 자리 */
  var LIMB = ' data-limb="1"';
  function seamless(x) {
    return x.split(LIMB).join(' stroke="' + EDGE + '" stroke-width="3.4"') + x.split(LIMB).join('');
  }
  function eyes(kind, brows) {                  // 파이보: 회사 캐릭터의 검은 눈 + 반짝임(261124) / PiBrain: 검은 화면 위 하늘색 눈
    var s = '', E = PB ? CYAN : INK;
    [-1, 1].forEach(function (k) {
      var x = 120 + k * (PB ? 28 : 26), y = PB ? 100 : 101, e = kind;   // 파이보는 회사 캐릭터 비율로 눈을 크게·멀리(261124)
      if (kind === 'wink' && k === 1) e = 'happy';
      else if (kind === 'wink') e = 'open';
      if (e === 'open') {
        s += '<g class="kids-face__eye">' + (PB ? circ(x, y, 13, CYAN) + circ(x + 3.6, y - 4.2, 3.6, '#fff')
          : circ(x, y + 1, 11.8 * EYE, INK) + circ(x + 4 * EYE, y - 4 * EYE, 3.6 * EYE, '#fff')) + '</g>';
      } else if (e === 'happy') {
        s += line('M' + (x - 11) + ' ' + (y + 4) + ' Q' + x + ' ' + (y - 11) + ' ' + (x + 11) + ' ' + (y + 4), E, PB ? 4.5 : 5.5);
      } else if (e === 'closed') {
        s += line('M' + (x - 11) + ' ' + (y - 1) + ' Q' + x + ' ' + (y + 9) + ' ' + (x + 11) + ' ' + (y - 1), E, PB ? 4.5 : 5.5);
      } else if (e === 'half') {                   // 반쯤 감긴 눈
        s += PB ? path('M' + (x - 13) + ' ' + y + ' A13 13 0 0 0 ' + (x + 13) + ' ' + y + ' Z', CYAN)
          : path('M' + (x - 13) + ' ' + y + ' A13 13 0 0 0 ' + (x + 13) + ' ' + y + ' Z', INK) + line('M' + (x - 14) + ' ' + y + ' H' + (x + 14), INK, 3.4);
      }
      if (brows) s += line('M' + (x - k * 12) + ' ' + (y - 24) + ' L' + (x + k * 6) + ' ' + (y - 19), E, 3.5);
    });
    return s;
  }

  function glasses() {                          // 파이보: 회사 캐릭터처럼 큰 동그란 안경(261124) / PiBrain: 화면 위
    var C2 = PB ? '#dfe4ec' : INK, s = '';
    if (PB) {
      var g = ' stroke="' + C2 + '" stroke-width="3.6"';
      return circ(92, 100, 18, 'rgba(255,255,255,.12)', g) + circ(148, 100, 18, 'rgba(255,255,255,.12)', g) + line('M110 98 Q120 92 130 98', C2, 3.4);
    }
    var g2 = ' stroke="#2b2a2b" stroke-width="3.1"';
    s += circ(91, 99.4, 22.6, 'none', g2) + circ(149, 99.4, 22.6, 'none', g2) + line('M113.8 97 Q120 92.8 126.2 97', '#2b2a2b', 3.1) + line('M69 95 Q63 92 57.6 94 M171 95 Q177 92 182.4 94', '#2b2a2b', 3.1);
    return s;
  }

  function mouth(kind) {                        // 파이보: 회사 캐릭터의 입(웃을 땐 벌린 입 + 혀). PiBrain 은 화면 위 하늘색
    var M = PB ? CYAN : MOUTH, lens = PB ? '' : circ(120, 125, 3.2, LENS) + circ(119, 124, 1, '#9fb2c8');
    if (!PB && (kind === 'smile' || kind === 'big')) {   // 회사 캐릭터의 벌린 입 + 혀(261124 — 머리 폭의 20%)
      var k = kind === 'big' ? 2.3 : 2.05, c = 'pm' + kind;
      return '<g transform="translate(' + (120 - 60 * k) + ' ' + (117 - 53 * k) + ') scale(' + k + ')"><clipPath id="' + c + '"><path d="M55.6 53 Q60 54.6 64.4 53 Q66.2 52.6 66.2 55 Q65.8 62.8 60 62.8 Q54.2 62.8 53.8 55 Q53.8 52.6 55.6 53 Z"/></clipPath><g clip-path="url(#' + c + ')"><rect x="52" y="50" width="16" height="14" fill="#4a0b10"/><ellipse cx="60" cy="62.4" rx="5.4" ry="4.8" fill="#fb6e89"/></g></g>';
    }
    if (!PB) return '<g transform="translate(18 20) scale(.85)">' + mouthShape(kind, M, lens) + '</g>';   // 다른 입도 눈이 내려온 만큼 아래로
    return mouthShape(kind, M, lens);
  }
  function mouthShape(kind, M, lens) {
    if (kind === 'smile') return path('M104 117 H136 A16 15 0 0 1 104 117 Z', M) + lens;
    if (kind === 'big') return path('M100 115 H140 A20 19 0 0 1 100 115 Z', M) + lens;
    if (kind === 'o') return ell(120, 127, 7.5, 9, M);
    if (kind === 'yawn') return ell(120, 128, 9, 11, M);
    if (kind === 'small') return ell(120, 126, 5.5, 3.2, M);
    if (kind === 'frown') return line('M108 132 Q120 121 132 132', PB ? M : INK, 4);
    if (kind === 'wavy') return line('M106 128 q3.5 -4 7 0 t7 0 t7 0 t7 0', M, 3.6);
    if (kind === 'chew') return ell(116, 126, 9, 5.5, M);
    return '';
  }

  function bowl(c) {                                 // 밥이 소복한 그릇(친구 색)
    var s = path('M78 162 Q104 132 132 162 Z', '#fff', ' stroke="' + EDGE + '" stroke-width="1.5"');
    [[92, 154], [102, 148], [112, 152], [106, 157], [120, 156], [97, 159]].forEach(function (g) { s += ell(g[0], g[1], 2.6, 1.6, '#e3e7ee'); });
    s += path('M72 162 h66 Q136 192 105 192 Q74 192 72 162 Z', c) + path('M72 162 h66 Q136 192 105 192 Q74 192 72 162 Z', 'rgba(0,0,0,.12)', ' transform="translate(0 6) scale(1 .97)"');
    s += ell(105, 162, 33, 4.5, c) + ell(105, 162, 33, 4.5, 'rgba(255,255,255,.3)');
    return s;
  }

  function fx(k) {
    var s = '<g class="kids-face__z">';
    if (k === 'spark') s += line('M194 34 L203 19', SPARK, 7.5) + line('M202 50 L218 45', SPARK, 7.5);
    else if (k === 'heart') s += path('M200 44 C188 32 176 44 186 56 L200 68 L214 56 C224 44 212 32 200 44 Z', '#ff5d7a');
    else if (k === 'excl') s += path('M196 18 h12 l-3 30 h-6 Z', SPARK) + circ(202, 58, 6, SPARK);
    else if (k === 'z') s += line('M188 46 h14 l-14 14 h14', '#9b8cff', 3.6);
    else if (k === 'zzz') s += line('M182 52 h16 l-16 16 h16', '#9b8cff', 4) + line('M206 24 h12 l-12 12 h12', '#9b8cff', 3.4);
    else if (k === 'tear') s += path('M178 112 Q172 124 178 130 Q184 124 178 112 Z', '#8cc8ff');
    else if (k === 'sweat') s += path('M54 58 Q46 72 54 78 Q62 72 54 58 Z', '#8cc8ff');
    else if (k === 'grain') s += ell(92, 128, 3, 2, '#fff', ' stroke="' + EDGE + '"');      // 볼에 붙은 밥알
    else if (k === 'bubbles') s += [[42, 60, 12], [30, 92, 8], [198, 54, 14], [212, 92, 9], [188, 22, 7], [56, 28, 6]].map(function (b) {
      return circ(b[0], b[1], b[2], 'rgba(170,215,255,.35)', ' stroke="#8cc8ff" stroke-width="2"') + circ(b[0] - b[2] * .35, b[1] - b[2] * .35, b[2] * .22, '#fff');
    }).join('');
    return s + '</g>';
  }

  root.PetArt = { svg: svg, poses: Object.keys(POSES) };
})(this);
