/* 효과: 소리(직접 합성), 알림, 모달, 빛 조각 축하, 동전 날리기 */
window.SK = window.SK || {};
(function () {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 소리 ---------- */
  let ctx = null;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, vol) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    const t0 = c.currentTime + (start || 0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.2));
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + (dur || 0.2) + 0.05);
  }
  const on = function () { return SK.store.get().sound; };
  SK.sfx = {
    tap: function () { if (on()) tone(660, 0, 0.07, 'triangle', 0.06); },
    correct: function () { if (!on()) return; tone(784, 0, 0.16, 'triangle', 0.14); tone(1175, 0.09, 0.26, 'triangle', 0.12); },
    wrong: function () { if (!on()) return; tone(220, 0, 0.18, 'sine', 0.13); tone(185, 0.1, 0.26, 'sine', 0.11); },
    coin: function () { if (!on()) return; tone(1318, 0, 0.09, 'square', 0.035); tone(1760, 0.07, 0.18, 'square', 0.03); },
    win: function () { if (!on()) return; [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.32, 'triangle', 0.12); }); tone(1568, 0.5, 0.5, 'sine', 0.06); },
    place: function () { if (on()) tone(880, 0, 0.08, 'sine', 0.08); }
  };

  /* ---------- 알림(토스트) ---------- */
  SK.toast = function (html, kind) {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = html;
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    setTimeout(function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 400); }, 2600);
  };

  /* ---------- 모달 ---------- */
  SK.modal = function (html, opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = '<div class="modal-dim" data-close></div><div class="modal ' + (opts.cls || '') + '" role="dialog" aria-modal="true">' +
      (opts.noClose ? '' : '<button class="modal-x" data-close aria-label="닫기">' + SK.icon('x', 22) + '</button>') + html + '</div>';
    root.appendChild(wrap);
    document.body.classList.add('has-modal');
    requestAnimationFrame(function () { wrap.classList.add('in'); });
    function close() {
      wrap.classList.remove('in');
      setTimeout(function () { wrap.remove(); if (!root.children.length) document.body.classList.remove('has-modal'); }, 260);
      document.removeEventListener('keydown', onKey);
      opts.onClose && opts.onClose();
    }
    function onKey(e) { if (e.key === 'Escape' && !opts.noClose) close(); }
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]') && !(opts.noClose && e.target.classList.contains('modal-dim'))) close();
    });
    const first = wrap.querySelector('input, button:not(.modal-x), [tabindex]');
    setTimeout(function () { first && first.focus({ preventScroll: true }); }, 60);
    return { el: wrap.querySelector('.modal'), close: close };
  };

  /* ---------- 빛 조각 축하 ---------- */
  const cv = document.getElementById('fx-canvas');
  let parts = [], raf = 0;
  function resize() { if (!cv) return; cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  addEventListener('resize', resize); resize();
  function star(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.42 : r; const a = (Math.PI / 4) * i; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  function loop() {
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(function (p) { return p.life > 0; });
    parts.forEach(function (p) {
      p.vy += 0.12 * devicePixelRatio; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
      g.globalAlpha = Math.min(1, p.life / 40); g.fillStyle = p.c;
      if (p.shape === 's') star(g, p.x, p.y, p.r, p.rot); else { g.beginPath(); g.arc(p.x, p.y, p.r * 0.5, 0, Math.PI * 2); g.fill(); }
    });
    if (parts.length) raf = requestAnimationFrame(loop); else { g.clearRect(0, 0, cv.width, cv.height); raf = 0; }
  }
  SK.celebrate = function (n) {
    if (reduce || !cv) return;
    const cols = ['#FFC940', '#FFE08A', '#2E9BCB', '#8FD3F0', '#FF8A7A', '#FFFFFF', '#3CC4A7'];
    const W = cv.width, H = cv.height, d = devicePixelRatio;
    for (let i = 0; i < (n || 90); i++) {
      const fromLeft = i % 2 === 0;
      parts.push({ x: fromLeft ? W * 0.1 : W * 0.9, y: H * 0.75, vx: (fromLeft ? 1 : -1) * (2 + Math.random() * 7) * d, vy: -(8 + Math.random() * 9) * d,
        r: (5 + Math.random() * 7) * d, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[i % cols.length], shape: Math.random() < 0.6 ? 's' : 'c', life: 110 + Math.random() * 50 });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  };

  /* ---------- 동전 날리기 (요소 → 머리말 달란트) ---------- */
  SK.coinFly = function (fromEl, amount) {
    if (!amount) return;
    const target = document.querySelector('.tal-pill:not([hidden])') || document.querySelector('.tal-pill');
    if (!fromEl || !target || reduce) { bump(); return; }
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const n = Math.min(6, amount);
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'fly-coin'; c.innerHTML = SK.coin(26);
      c.style.left = (a.left + a.width / 2 - 13 + (Math.random() - 0.5) * 40) + 'px';
      c.style.top = (a.top + a.height / 2 - 13) + 'px';
      document.body.appendChild(c);
      const dx = b.left + 14 - parseFloat(c.style.left), dy = b.top + 6 - parseFloat(c.style.top);
      setTimeout(function () {
        c.animate([
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 80) + 'px) scale(1.15)', opacity: 1, offset: 0.5 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.5)', opacity: 0.2 }
        ], { duration: 720, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = function () { c.remove(); if (i === n - 1) bump(); };
        if (i === 0) SK.sfx.coin();
      }, i * 70);
    }
    function bump() {
      document.querySelectorAll('.tal-pill').forEach(function (p) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); });
    }
  };

  /* ---------- 숫자 올라가기 ---------- */
  SK.countUp = function (el, to, dur) {
    if (!el) return;
    const from = parseInt(el.textContent, 10) || 0;
    if (reduce || from === to) { el.textContent = to; return; }
    const t0 = performance.now(); dur = dur || 600;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };
})();
