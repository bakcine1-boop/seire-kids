/* 게임 1: 말씀 퀴즈 탐험 */
window.SK = window.SK || {};
SK.Quiz = (function () {
  const I = function (n, s) { return SK.icon(n, s); };
  const st = SK.store, R = SK.rules;
  const ROUND = 8, TIME = 20;
  let timerId = 0, keyHandler = null;

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cleanup() { clearInterval(timerId); timerId = 0; if (keyHandler) document.removeEventListener('keydown', keyHandler); keyHandler = null; }

  /* 코스 선택 */
  function select(el) {
    cleanup();
    const s = st.get(), d = st.today();
    const relaxed = !!s.relaxed;
    el.innerHTML = SK.ui.pageHead('BIBLE QUIZ', '말씀 퀴즈 탐험', '코스를 골라 8문제에 도전해요. 정답마다 달란트 1개, 3문제와 6문제를 연달아 맞히면 보너스, 만점이면 3개를 더 받아요.', SK.ui.capBar()) +
      '<section class="sec pt0"><div class="wrap">' +
      '<div class="course-grid">' + SK.courses.map(function (c) {
        const best = s.quizBest[c.id] || 0, runs = (d.runs[c.id] || 0);
        return '<a class="course-card tone-' + c.tone + '" href="#/quiz/' + c.id + '">' +
          '<span class="cc-ic">' + I(c.icon, 30) + '</span>' +
          '<span class="cc-sub">' + c.sub + '</span><strong class="cc-name">' + c.name + '</strong>' +
          '<span class="cc-desc">' + c.desc + '</span>' +
          '<span class="cc-meta"><span>' + SK.quiz[c.id].length + '문제 중 8문제</span><span>최고 ' + best + '/8</span>' + (runs ? '<span>오늘 ' + runs + '번 도전</span>' : '') + '</span>' +
          '<span class="cc-go">도전하기 ' + I('arrowR', 18) + '</span></a>';
      }).join('') + '</div>' +
      '<div class="quiz-opts card"><div><strong>느긋 모드</strong><p>시간 제한 없이 천천히 풀어요. 1~2학년 친구에게 추천해요.</p></div>' +
      '<button class="switch ' + (relaxed ? 'on' : '') + '" id="relaxed" role="switch" aria-checked="' + relaxed + '"><span></span></button></div>' +
      '</div></section>';
    el.querySelector('#relaxed').addEventListener('click', function (e) {
      const on = !st.get().relaxed; st.get().relaxed = on; st.save();
      e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-checked', on);
      SK.sfx.tap();
    });
  }

  /* 퀴즈 진행 */
  function play(el, courseId) {
    cleanup();
    const course = SK.courses.find(function (c) { return c.id === courseId; });
    if (!course) { location.hash = '#/quiz'; return; }
    if (!st.get().profile) { SK.ui.needProfile(function () { play(el, courseId); }, '#/quiz'); el.innerHTML = SK.ui.pageHead('BIBLE QUIZ', '말씀 퀴즈 탐험', '나의 빛 노트를 만들면 바로 시작해요.'); return; }
    const relaxed = !!st.get().relaxed;
    const qs = shuffle(SK.quiz[courseId]).slice(0, ROUND).map(function (q) {
      const order = shuffle([0, 1, 2, 3]);
      return { q: q.q, ref: q.ref, ex: q.ex, a: order.map(function (i) { return q.a[i]; }), c: order.indexOf(q.c) };
    });
    const S = { i: 0, correct: 0, combo: 0, maxCombo: 0, got: 0, base: 0, bonus: 0, perfect: 0, locked: false, capped: st.gameRoom() <= 0, wrongs: [] };

    el.innerHTML = '<section class="game-stage"><div class="wrap narrow">' +
      '<div class="game-top"><a class="btn btn-ghost btn-sm" href="#/quiz">' + I('arrowL', 18) + '<span>코스 선택</span></a>' +
      '<span class="chip tone-' + course.tone + '">' + I(course.icon, 16) + course.name + '</span>' +
      '<span class="game-earn" title="이번 판에서 받은 달란트">' + SK.coin(22) + '<b id="q-got">0</b></span></div>' +
      (S.capped ? '<p class="cap-note">' + I('info', 16) + '오늘 놀이 달란트(30개)를 모두 모았어요. 지금은 연습 모드예요. 내일 또 만나요!</p>' : '') +
      '<div class="q-progress" id="q-prog">' + qs.map(function () { return '<i></i>'; }).join('') + '</div>' +
      '<div class="q-card" id="q-card"></div></div></section>';
    const card = el.querySelector('#q-card'), prog = el.querySelectorAll('#q-prog i'), gotEl = el.querySelector('#q-got');

    function give(n, why, fromEl) {
      if (S.capped) return 0;
      const g = st.earn(n, why, true);
      if (g > 0) { S.got += g; SK.countUp(gotEl, S.got, 400); SK.coinFly(fromEl, g); }
      if (st.gameRoom() <= 0 && !S.capped) { S.capped = true; SK.toast(I('info', 18) + '<span>오늘 놀이 달란트를 다 모았어요! 남은 문제는 연습으로 풀어요.</span>'); }
      return g;
    }

    function show() {
      S.locked = false;
      const q = qs[S.i];
      prog.forEach(function (p, k) { p.className = k < S.i ? (p.dataset.ok === '1' ? 'ok' : 'no') : (k === S.i ? 'now' : ''); });
      card.innerHTML = '<div class="q-meta"><span class="q-num">Q' + (S.i + 1) + '<small>/' + qs.length + '</small></span>' +
        (relaxed ? '<span class="chip chip-soft">' + I('clock', 15) + '느긋 모드</span>' :
          '<span class="q-timer" id="q-timer"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="t-bg"/><circle cx="22" cy="22" r="19" class="t-fg" id="q-ring"/></svg><b id="q-sec">' + TIME + '</b></span>') + '</div>' +
        '<h2 class="q-text">' + q.q + '</h2>' +
        '<div class="q-opts">' + q.a.map(function (t, k) {
          return '<button class="q-opt" data-k="' + k + '"><span class="q-key">' + (k + 1) + '</span><span class="q-label">' + t + '</span><span class="q-mark"></span></button>';
        }).join('') + '</div><div class="q-feedback" id="q-fb" hidden></div>';
      card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter');
      card.querySelectorAll('.q-opt').forEach(function (b) { b.addEventListener('click', function () { answer(+b.dataset.k, b); }); });
      if (!relaxed) startTimer();
    }

    function startTimer() {
      clearInterval(timerId);
      let left = TIME; const ring = card.querySelector('#q-ring'), sec = card.querySelector('#q-sec');
      const C = 2 * Math.PI * 19; ring.style.strokeDasharray = C; ring.style.strokeDashoffset = 0;
      timerId = setInterval(function () {
        left -= 1; sec.textContent = Math.max(0, left);
        ring.style.strokeDashoffset = C * (1 - left / TIME);
        if (left <= 5) card.querySelector('#q-timer').classList.add('warn');
        if (left <= 0) { clearInterval(timerId); answer(-1, null); }
      }, 1000);
    }

    function answer(k, btn) {
      if (S.locked) return; S.locked = true; clearInterval(timerId);
      const q = qs[S.i], ok = k === q.c;
      const opts = card.querySelectorAll('.q-opt');
      opts.forEach(function (o, j) { o.disabled = true; if (j === q.c) o.classList.add('right'); });
      prog[S.i].dataset.ok = ok ? '1' : '0';
      let line = '';
      if (ok) {
        S.correct++; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
        SK.sfx.correct();
        const g = give(R.perCorrect, '말씀 퀴즈 · 정답', btn); S.base += g;
        let b = 0;
        if (R.combo.indexOf(S.combo) >= 0) { b = give(1, '말씀 퀴즈 · 연속 정답', btn); S.bonus += b; }
        line = '<strong class="fb-title ok">' + I('check', 22) + '정답이에요!' + (g ? ' <em>+' + (g + b) + '</em>' : '') + '</strong>' +
          (b ? '<p class="fb-combo">' + I('bolt', 16) + S.combo + '문제 연속 정답 보너스!</p>' : '');
      } else {
        S.combo = 0; SK.sfx.wrong();
        if (btn) btn.classList.add('wrong');
        S.wrongs.push(q);
        line = '<strong class="fb-title no">' + (k < 0 ? I('clock', 22) + '시간이 다 됐어요' : I('heart', 22) + '아쉬워요!') + '</strong>' +
          '<p class="fb-ans">정답은 <b>' + (q.c + 1) + '. ' + q.a[q.c] + '</b></p>';
      }
      const fb = card.querySelector('#q-fb');
      fb.innerHTML = line + '<p class="fb-ex">' + q.ex + '</p><div class="fb-row"><span class="chip chip-ref">' + I('book', 15) + q.ref + '</span>' +
        '<button class="btn btn-primary" id="q-next">' + (S.i < qs.length - 1 ? '다음 문제' : '결과 보기') + I('arrowR', 18) + '</button></div>';
      fb.hidden = false;
      requestAnimationFrame(function () { fb.classList.add('in'); });
      const nb = fb.querySelector('#q-next');
      nb.addEventListener('click', next);
      setTimeout(function () { nb.focus({ preventScroll: true }); if (window.innerWidth < 900) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 80);
    }

    function next() {
      SK.sfx.tap();
      if (S.i < qs.length - 1) { S.i++; show(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else finish();
    }

    function finish() {
      cleanup();
      prog.forEach(function (p) { p.className = p.dataset.ok === '1' ? 'ok' : 'no'; });
      if (S.correct === qs.length) { S.perfect = give(R.perfect, '말씀 퀴즈 · 만점 보너스', card); }
      const newBadges = st.quizDone(courseId, S.correct, qs.length, S.maxCombo);
      const stars = S.correct >= 8 ? 3 : S.correct >= 6 ? 2 : S.correct >= 3 ? 1 : 0;
      const L = st.level();
      const msg = S.correct === 8 ? '완벽해요! 말씀 박사님!' : S.correct >= 6 ? '정말 잘했어요!' : S.correct >= 3 ? '좋아요, 조금만 더!' : '괜찮아요, 다시 도전해요!';
      card.innerHTML = '<div class="q-result">' +
        '<div class="res-stars">' + [1, 2, 3].map(function (n) { return '<span class="' + (n <= stars ? 'on' : '') + '" style="--d:' + n + '">' + I('star', 44) + '</span>'; }).join('') + '</div>' +
        '<p class="eyebrow">' + course.name + '</p><h2 class="res-h">' + qs.length + '문제 중 <b>' + S.correct + '개</b> 정답!</h2><p class="res-msg">' + msg + '</p>' +
        '<div class="res-tally">' +
        '<div><span>정답</span><b>+' + S.base + '</b></div><div><span>연속 보너스</span><b>+' + S.bonus + '</b></div><div><span>만점 보너스</span><b>+' + S.perfect + '</b></div>' +
        '<div class="sum"><span>이번 판</span><b>' + SK.coin(20) + ' +' + S.got + '</b></div></div>' +
        (S.capped ? '<p class="cap-note">' + I('info', 16) + '하루 놀이 달란트는 30개까지예요. 오늘은 충분히 빛났어요!</p>' : '') +
        SK.ui.levelBar(L) +
        (newBadges.length ? '<div class="res-badges"><p>새로 받은 배지</p><div>' + newBadges.map(function (id) { const b = SK.badges.find(function (x) { return x.id === id; }); return SK.ui.medal(b, true); }).join('') + '</div></div>' : '') +
        (S.wrongs.length ? '<details class="res-review"><summary>' + I('book', 18) + '틀린 문제 다시 보기 (' + S.wrongs.length + ')</summary>' + S.wrongs.map(function (q) {
          return '<div class="rv"><p class="rv-q">' + q.q + '</p><p class="rv-a">' + I('check', 16) + q.a[q.c] + ' <span>' + q.ref + '</span></p></div>';
        }).join('') + '</details>' : '') +
        '<div class="res-actions"><a class="btn btn-primary" href="#/quiz/' + courseId + '?r=' + Date.now() + '">' + I('refresh', 18) + '다시 도전</a>' +
        '<a class="btn btn-line" href="#/quiz">다른 코스</a><a class="btn btn-line" href="#/shop">' + I('gift', 18) + '선물가게</a></div></div>';
      if (stars >= 2) { SK.sfx.win(); SK.celebrate(stars === 3 ? 140 : 70); }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    keyHandler = function (e) {
      if (document.body.classList.contains('has-modal')) return;
      if (/^[1-4]$/.test(e.key) && !S.locked) { const b = card.querySelector('.q-opt[data-k="' + (e.key - 1) + '"]'); if (b) answer(+b.dataset.k, b); }
    };
    document.addEventListener('keydown', keyHandler);
    show();
  }

  return { select: select, play: play, cleanup: cleanup };
})();
