/* 저장소: 시안에서는 이 기기(브라우저 localStorage)에만 기록합니다.
   실제 운영 시에는 같은 함수들을 서버 저장(예: 교회 회원 DB, 구글 시트 등)으로 바꾸면 됩니다. */
window.SK = window.SK || {};
SK.store = (function () {
  const KEY = 'seirekids.v1';
  const R = SK.rules;
  const subs = new Set();

  function fresh() {
    return {
      v: 1, profile: null, balance: 0, earned: 0, history: [], badges: {}, cards: {},
      quizBest: {}, stats: { quizRuns: 0, correct: 0, answered: 0, verseDone: 0 },
      daily: {}, checkins: [], coupons: [], owned: {}, equip: { frame: null, bg: null, title: null },
      posts: [], postComments: {}, liked: {}, deleted: {}, sound: true, lounge: false, created: Date.now()
    };
  }
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (!raw) return fresh();
      const f = fresh();
      for (const k in f) if (!(k in raw)) raw[k] = f[k];
      return raw;
    } catch (e) { return fresh(); }
  }
  let s = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); }
    catch (e) { if (SK.toast) SK.toast('<span><b>저장하지 못했어요</b><small>이 기기의 저장 공간이 가득 찼어요. 사진이 있는 글을 몇 개 지워 주세요.</small></span>'); }
    subs.forEach(function (f) { try { f(s); } catch (e) {} });
  }
  function ymd(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function day() {
    const t = ymd();
    if (!s.daily[t]) s.daily[t] = { game: 0, runs: {}, verses: {}, checkin: false };
    // 오래된 기록 정리 (30일)
    const keys = Object.keys(s.daily).sort();
    while (keys.length > 30) delete s.daily[keys.shift()];
    return s.daily[t];
  }
  function log(amount, reason) {
    s.history.unshift({ t: Date.now(), a: amount, r: reason });
    if (s.history.length > 80) s.history.length = 80;
  }

  function levelOf(total) {
    let cur = SK.levels[0];
    for (const l of SK.levels) if (total >= l.min) cur = l;
    const next = SK.levels.find(function (l) { return l.min > total; }) || null;
    const pct = next ? Math.round(((total - cur.min) / (next.min - cur.min)) * 100) : 100;
    return { cur: cur, next: next, pct: pct };
  }

  /* 달란트 적립. capped=true 이면 하루 놀이 한도를 적용 */
  function earn(amount, reason, capped) {
    if (!amount || amount <= 0) return 0;
    let give = amount;
    if (capped) {
      const d = day();
      const room = Math.max(0, R.dailyGameCap - d.game);
      give = Math.min(amount, room);
      d.game += give;
    }
    if (give <= 0) { save(); return 0; }
    const before = levelOf(s.earned).cur.lv;
    s.balance += give; s.earned += give;
    log(give, reason);
    const after = levelOf(s.earned).cur.lv;
    if (after >= 5) award('light');
    save();
    if (after > before) SK.bus && SK.bus.emit('levelup', levelOf(s.earned).cur);
    return give;
  }
  function spend(amount, reason) {
    if (s.balance < amount) return false;
    s.balance -= amount; log(-amount, reason); save(); return true;
  }
  function award(id) {
    if (s.badges[id]) return false;
    s.badges[id] = Date.now();
    const before = levelOf(s.earned).cur.lv;
    s.balance += R.badge; s.earned += R.badge;
    const b = SK.badges.find(function (x) { return x.id === id; });
    log(R.badge, '배지 · ' + (b ? b.name : id));
    const after = levelOf(s.earned).cur.lv;
    if (after >= 5 && id !== 'light') award('light');
    save();
    SK.bus && SK.bus.emit('badge', b);
    if (after > before) SK.bus && SK.bus.emit('levelup', levelOf(s.earned).cur);
    return true;
  }

  function streak() {
    const set = new Set(s.checkins);
    let n = 0; const d = new Date();
    if (!set.has(ymd(d))) d.setDate(d.getDate() - 1);
    while (set.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function code() {
    const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = 'SK-';
    for (let i = 0; i < 4; i++) c += ch[Math.floor(Math.random() * ch.length)];
    return c;
  }

  return {
    get: function () { return s; },
    save: save,
    on: function (f) { subs.add(f); return function () { subs.delete(f); }; },
    ymd: ymd,
    today: day,
    levelOf: levelOf,
    level: function () { return levelOf(s.earned); },
    earn: earn,
    spend: spend,
    award: award,
    streak: streak,
    gameRoom: function () { return Math.max(0, R.dailyGameCap - day().game); },

    setProfile: function (p) {
      const isNew = !s.profile;
      s.profile = Object.assign({}, s.profile || {}, p);
      save();
      if (isNew) {
        earn(R.welcome, '처음 온 선물', false);
        award('first');
      }
    },
    checkin: function () {
      const d = day();
      if (d.checkin) return 0;
      d.checkin = true;
      const t = ymd();
      if (s.checkins.indexOf(t) < 0) s.checkins.push(t);
      if (s.checkins.length > 60) s.checkins = s.checkins.slice(-60);
      const got = earn(R.checkin, '오늘의 말씀 읽기', false);
      if (streak() >= 3) award('streak3');
      save();
      return got;
    },

    /* 퀴즈 결과 기록 */
    quizDone: function (course, correct, total, maxCombo) {
      s.stats.quizRuns++; s.stats.correct += correct; s.stats.answered += total;
      const prev = s.quizBest[course] || 0;
      if (correct > prev) s.quizBest[course] = correct;
      const d = day(); d.runs[course] = (d.runs[course] || 0) + 1;
      save();
      const got = [];
      if (award('quiz1')) got.push('quiz1');
      if (correct === total && award('perfect')) got.push('perfect');
      if (maxCombo >= 5 && award('combo5')) got.push('combo5');
      const c = SK.courses.find(function (x) { return x.id === course; });
      if (c && correct >= 6 && award(c.badge)) got.push(c.badge);
      return got;
    },

    /* 말씀 카드 */
    verseDone: function (id, hard, stars) {
      const d = day();
      const key = id + (hard ? ':h' : ':e');
      const firstToday = !d.verses[key];
      d.verses[key] = true;
      const isNewCard = !s.cards[id];
      const prev = s.cards[id] || { stars: 0, hard: false, t: Date.now() };
      s.cards[id] = { stars: Math.max(prev.stars, stars), hard: prev.hard || hard, t: prev.t || Date.now() };
      s.stats.verseDone++;
      save();
      let got = 0;
      const v = SK.verses.find(function (x) { return x.id === id; });
      if (firstToday) got += earn(hard ? R.verseHard : R.verseEasy, '말씀 블록 · ' + (v ? v.short : id), true);
      if (isNewCard) got += earn(R.newCard, '새 말씀 카드 · ' + (v ? v.short : id), true);
      const badges = [];
      if (award('verse1')) badges.push('verse1');
      if (Object.keys(s.cards).length >= 5 && award('verse5')) badges.push('verse5');
      return { got: got, isNewCard: isNewCard, firstToday: firstToday, badges: badges };
    },

    /* 선물가게 */
    buyGift: function (item) {
      if (!spend(item.price, '교환권 · ' + item.name)) return null;
      const c = { id: 'c' + Date.now(), item: item.id, name: item.name, price: item.price, code: code(), t: Date.now(), used: false };
      s.coupons.unshift(c); save();
      award('gift');
      return c;
    },
    useCoupon: function (id) {
      const c = s.coupons.find(function (x) { return x.id === id; });
      if (c) { c.used = Date.now(); save(); }
      return c;
    },
    buyDeco: function (item) {
      if (s.owned[item.id]) return true;
      if (!spend(item.price, '꾸미기 · ' + item.name)) return false;
      s.owned[item.id] = Date.now();
      s.equip[item.kind] = item.id;
      save(); return true;
    },
    equip: function (kind, id) { s.equip[kind] = id; save(); },

    /* 게시판 */
    addPost: function (p) { s.posts.unshift(p); save(); },
    removePost: function (id) { s.posts = s.posts.filter(function (x) { return x.id !== id; }); s.deleted[id] = true; save(); },
    addComment: function (postId, cmt) { (s.postComments[postId] = s.postComments[postId] || []).push(cmt); save(); },
    toggleLike: function (postId) { s.liked[postId] = !s.liked[postId]; save(); return s.liked[postId]; },

    setSound: function (on) { s.sound = on; save(); },
    setLounge: function (on) { s.lounge = on; save(); },
    reset: function () { localStorage.removeItem(KEY); s = fresh(); save(); }
  };
})();

/* 간단한 이벤트 버스 */
SK.bus = (function () {
  const m = {};
  return {
    on: function (k, f) { (m[k] = m[k] || []).push(f); },
    emit: function (k, v) { (m[k] || []).forEach(function (f) { try { f(v); } catch (e) {} }); }
  };
})();
