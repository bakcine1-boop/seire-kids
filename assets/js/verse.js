/* 게임 2: 말씀 블록 암송 */
window.SK = window.SK || {};
SK.Verse = (function () {
  const I = function (n, s) { return SK.icon(n, s); };
  const st = SK.store, R = SK.rules;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function level(v) { const n = v.blocks.length; return n <= 6 ? 1 : n <= 8 ? 2 : 3; }
  function text(v) { return v.blocks.join(' '); }
  function starsHTML(n, size) { let h = ''; for (let i = 1; i <= 3; i++) h += '<span class="' + (i <= n ? 'on' : '') + '">' + I('star', size || 14) + '</span>'; return '<span class="stars">' + h + '</span>'; }

  function speak(v) {
    if (!('speechSynthesis' in window)) { SK.toast(I('info', 18) + '<span>이 브라우저는 읽어 주기를 지원하지 않아요.</span>'); return; }
    const u = new SpeechSynthesisUtterance(v.ref.replace(/\s*\(중\)/, '') + '. ' + text(v));
    u.lang = 'ko-KR'; u.rate = 0.9;
    const ko = speechSynthesis.getVoices().find(function (x) { return /ko/i.test(x.lang); });
    if (ko) u.voice = ko;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  /* 구절 목록 */
  function list(el) {
    const s = st.get();
    const have = Object.keys(s.cards).length;
    const tags = ['전체', '성탄', '빛', '기본'];
    el.innerHTML = SK.ui.pageHead('VERSE BLOCKS', '말씀 블록 암송', '흩어진 말씀 블록을 순서대로 놓아 구절을 완성해요. 완성한 구절은 말씀 카드로 모여요.', SK.ui.capBar()) +
      '<section class="sec pt0"><div class="wrap">' +
      '<div class="v-toolbar"><div class="tabs" id="v-tabs">' + tags.map(function (t, i) { return '<button class="' + (i === 0 ? 'on' : '') + '" data-t="' + t + '">' + t + '</button>'; }).join('') + '</div>' +
      '<span class="v-count">' + I('cards', 18) + '모은 카드 <b>' + have + '</b> / ' + SK.verses.length + '</span></div>' +
      '<div class="verse-grid" id="v-grid">' + SK.verses.map(function (v) {
        const c = s.cards[v.id];
        return '<a class="verse-tile' + (c ? ' done' : '') + '" data-tag="' + v.tag + '" href="#/verse/' + v.id + '">' +
          '<span class="vt-top"><span class="chip chip-soft tag-' + (v.tag === '성탄' ? 'sun' : v.tag === '빛' ? 'sky' : 'mint') + '">' + v.tag + '</span>' +
          '<span class="vt-lv" title="난이도">' + '●'.repeat(level(v)) + '<i>' + '●'.repeat(3 - level(v)) + '</i></span></span>' +
          '<strong class="vt-ref">' + v.ref + '</strong>' +
          '<span class="vt-text">' + (c ? text(v) : v.blocks.map(function (b, i) { return i < 2 ? b : b.replace(/[^\s]/g, '○'); }).join(' ')) + '</span>' +
          '<span class="vt-foot">' + (c ? starsHTML(c.stars) + '<span class="vt-state">' + I('check', 15) + (c.hard ? '도전 완료' : '완성') + '</span>' : '<span class="vt-state">' + v.blocks.length + '블록</span><span class="vt-go">' + I('arrowR', 16) + '</span>') + '</span></a>';
      }).join('') + '</div></div></section>';
    el.querySelectorAll('#v-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        el.querySelectorAll('#v-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
        el.querySelectorAll('.verse-tile').forEach(function (t) { t.hidden = !(b.dataset.t === '전체' || t.dataset.tag === b.dataset.t); });
        SK.sfx.tap();
      });
    });
  }

  /* 블록 맞추기 */
  function play(el, id) {
    const v = SK.verses.find(function (x) { return x.id === id; });
    if (!v) { location.hash = '#/verse'; return; }
    if (!st.get().profile) { SK.ui.needProfile(function () { play(el, id); }, '#/verse'); el.innerHTML = SK.ui.pageHead('VERSE BLOCKS', '말씀 블록 암송', '나의 빛 노트를 만들면 바로 시작해요.'); return; }
    let mode = st.get().verseMode || 'easy';
    let S;

    function setup() {
      const pool = v.blocks.map(function (b, i) { return { t: b, i: i, decoy: false }; });
      if (mode === 'hard') {
        const others = shuffle(SK.verses.filter(function (x) { return x.id !== v.id; }).reduce(function (a, x) { return a.concat(x.blocks); }, []))
          .filter(function (b) { return v.blocks.indexOf(b) < 0; });
        others.slice(0, 2).forEach(function (b, k) { pool.push({ t: b, i: 100 + k, decoy: true }); });
      }
      S = { pool: shuffle(pool), placed: 0, mistakes: 0, done: false };
    }

    function render() {
      setup();
      const c = st.get().cards[v.id];
      el.innerHTML = '<section class="game-stage"><div class="wrap narrow">' +
        '<div class="game-top"><a class="btn btn-ghost btn-sm" href="#/verse">' + I('arrowL', 18) + '<span>구절 목록</span></a>' +
        '<div class="seg seg-sm" id="v-mode"><button data-m="easy" class="' + (mode === 'easy' ? 'on' : '') + '">쉬움</button><button data-m="hard" class="' + (mode === 'hard' ? 'on' : '') + '">도전</button></div>' +
        '<span class="game-earn">' + SK.coin(22) + '<b>+' + (mode === 'hard' ? R.verseHard : R.verseEasy) + (c ? '' : '+' + R.newCard) + '</b></span></div>' +
        '<div class="v-card" id="v-card">' +
        '<div class="v-head"><span class="chip chip-soft">' + I('book', 15) + v.tag + ' 말씀</span><h2 class="v-ref">' + v.ref + '</h2>' +
        '<p class="v-guide">' + (mode === 'hard' ? '빈칸만 보고 순서대로 블록을 눌러요. <b>가짜 블록 2개</b>가 숨어 있어요!' : '흐린 글씨를 보며 순서대로 블록을 눌러요.') + '</p></div>' +
        '<div class="v-slots" id="v-slots">' + v.blocks.map(function (b, i) { return '<span class="v-slot" data-i="' + i + '">' + (mode === 'easy' ? '<i>' + b + '</i>' : '<i class="blank">' + (i + 1) + '</i>') + '</span>'; }).join('') + '</div>' +
        '<div class="v-status"><span id="v-prog">0 / ' + v.blocks.length + '</span><span class="v-miss" id="v-miss">' + I('heart', 15) + '실수 0</span></div>' +
        '<div class="v-pool" id="v-pool">' + S.pool.map(function (p, k) { return '<button class="v-block" data-k="' + k + '">' + p.t + '</button>'; }).join('') + '</div>' +
        '<div class="v-actions"><button class="btn btn-line btn-sm" id="v-say">' + I('volume', 18) + '읽어 주기</button><button class="btn btn-line btn-sm" id="v-reset">' + I('refresh', 18) + '처음부터</button></div>' +
        '</div></div></section>';
      bind();
    }

    function bind() {
      el.querySelectorAll('#v-mode button').forEach(function (b) {
        b.addEventListener('click', function () { if (b.dataset.m === mode) return; mode = b.dataset.m; st.get().verseMode = mode; st.save(); SK.sfx.tap(); render(); });
      });
      el.querySelector('#v-say').addEventListener('click', function () { speak(v); });
      el.querySelector('#v-reset').addEventListener('click', function () { SK.sfx.tap(); render(); });
      el.querySelectorAll('.v-block').forEach(function (btn) {
        btn.addEventListener('click', function () { tapBlock(btn); });
      });
    }

    function tapBlock(btn) {
      if (S.done || btn.classList.contains('used')) return;
      const p = S.pool[+btn.dataset.k];
      const need = v.blocks[S.placed];
      if (!p.decoy && p.t === need) {
        btn.classList.add('used'); btn.disabled = true;
        const slot = el.querySelector('.v-slot[data-i="' + S.placed + '"]');
        slot.innerHTML = '<b>' + p.t + '</b>'; slot.classList.add('filled');
        S.placed++; SK.sfx.place();
        el.querySelector('#v-prog').textContent = S.placed + ' / ' + v.blocks.length;
        if (S.placed === v.blocks.length) complete();
      } else {
        S.mistakes++; SK.sfx.wrong();
        btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        el.querySelector('#v-miss').innerHTML = I('heart', 15) + '실수 ' + S.mistakes;
        if (p.decoy && mode === 'hard') SK.toast(I('bulb', 18) + '<span>이 블록은 다른 말씀에서 온 가짜 블록이에요!</span>');
      }
    }

    function complete() {
      S.done = true;
      const stars = S.mistakes === 0 ? 3 : S.mistakes <= 2 ? 2 : 1;
      el.querySelectorAll('.v-block').forEach(function (b) { b.disabled = true; });
      el.querySelector('#v-slots').classList.add('glow');
      const res = st.verseDone(v.id, mode === 'hard', stars);
      SK.sfx.win(); SK.celebrate(stars === 3 ? 120 : 60);
      if (res.got) SK.coinFly(el.querySelector('#v-slots'), res.got);
      const idx = SK.verses.indexOf(v), nextV = SK.verses[(idx + 1) % SK.verses.length];
      setTimeout(function () {
        SK.modal('<div class="vc-wrap"><div class="vcard tag-' + (v.tag === '성탄' ? 'sun' : v.tag === '빛' ? 'sky' : 'mint') + '">' +
          '<span class="vcard-brand">SEIRE KIDS · 말씀 카드</span>' + I('quote', 28) +
          '<p class="vcard-text">' + text(v) + '</p><strong class="vcard-ref">' + v.ref + '</strong>' + starsHTML(stars, 18) + '</div>' +
          '<h2 class="vc-h">' + (res.isNewCard ? '새 말씀 카드를 얻었어요!' : '말씀을 또 완성했어요!') + '</h2>' +
          '<p class="vc-p">실수 ' + S.mistakes + '번 · ' + (mode === 'hard' ? '도전 모드' : '쉬움 모드') + (res.got ? ' · <b>' + SK.coin(18) + ' +' + res.got + ' 달란트</b>' : (res.firstToday ? ' · 오늘 놀이 달란트를 다 모았어요' : ' · 이 구절 달란트는 내일 다시 받을 수 있어요')) + '</p>' +
          '<div class="vc-actions"><button class="btn btn-line" data-close id="vc-again">' + I('refresh', 18) + '다시 하기</button>' +
          '<a class="btn btn-primary" href="#/verse/' + nextV.id + '" data-close>다음 구절 ' + I('arrowR', 18) + '</a></div>' +
          '<a class="vc-link" href="#/me" data-close>' + I('cards', 16) + '나의 말씀 카드 보기</a></div>', { cls: 'modal-md modal-card' });
        const again = document.getElementById('vc-again');
        if (again) again.addEventListener('click', function () { render(); });
      }, 650);
    }

    render();
  }

  return { list: list, play: play, text: text, starsHTML: starsHTML };
})();
