/* 세이레 아동부 홈페이지 시안 - 화면과 이동 */
(function () {
  const $ = function (s, el) { return (el || document).querySelector(s); };
  const $$ = function (s, el) { return Array.from((el || document).querySelectorAll(s)); };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const I = SK.icon, C = SK.coin, st = SK.store, INFO = SK.info;
  const app = $('#app');
  const WD = ['일', '월', '화', '수', '목', '금', '토'];

  /* =========================================================
     공통 UI 조각
     ========================================================= */
  function avatar(cls) {
    const s = st.get(), p = s.profile;
    const id = p ? p.avatar : null;
    const bgc = s.equip.bg ? ' avbg-' + s.equip.bg : '';
    const fr = s.equip.frame ? ' fr-' + s.equip.frame : '';
    const style = id && !s.equip.bg ? ' style="background:' + SK.avatarBg(id) + '"' : '';
    return '<span class="av ' + (cls || '') + bgc + fr + (id ? '' : ' empty') + '"' + style + '>' + (id ? SK.avatarSvg(id) : I('user', 20)) + '</span>';
  }
  function medal(b, got) {
    return '<span class="medal-item' + (got ? ' got' : '') + '" title="' + esc(b.desc) + '"><span class="medal tone-' + b.tone + '">' + (got ? I(b.icon, 24) : I('lock', 20)) + '</span><b>' + b.name + '</b><small>' + b.desc + '</small></span>';
  }
  function pageHead(eyebrow, title, desc, extra) {
    return '<section class="phead"><div class="wrap"><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1>' +
      (desc ? '<p class="phead-p">' + desc + '</p>' : '') + (extra || '') + '</div><span class="phead-deco" aria-hidden="true"></span></section>';
  }
  function capBar() {
    const room = st.gameRoom(), used = SK.rules.dailyGameCap - room;
    return '<div class="capbar"><span>' + I('sun', 18) + '오늘 놀이 달란트</span><span class="capbar-track"><i style="width:' + Math.round(used / SK.rules.dailyGameCap * 100) + '%"></i></span><b>' + used + ' / ' + SK.rules.dailyGameCap + '</b></div>';
  }
  function levelBar(L) {
    L = L || st.level();
    return '<div class="lvbar"><span class="lvbar-ic">' + SK.levelSvg(L.cur.lv, 40) + '</span><div class="lvbar-body"><div class="lvbar-top"><b>' + L.cur.lv + '단계 · ' + L.cur.name + '</b><span>' +
      (L.next ? '다음 「' + L.next.name + '」까지 ' + (L.next.min - st.get().earned) + '달란트' : '가장 높은 단계예요!') + '</span></div>' +
      '<span class="lvbar-track"><i style="width:' + L.pct + '%"></i></span></div></div>';
  }
  function needProfile(after, backHash) {
    profileModal(after, function () { if (backHash && !st.get().profile) location.hash = backHash; });
  }
  SK.ui = { avatar: avatar, medal: medal, pageHead: pageHead, capBar: capBar, levelBar: levelBar, needProfile: needProfile, esc: esc };

  function fmtDate(iso, withTime) {
    const d = new Date(iso);
    let s = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    if (withTime) s += ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    return s;
  }
  function ago(t) {
    const diff = (Date.now() - new Date(t).getTime()) / 1000;
    if (diff < 60) return '방금';
    if (diff < 3600) return Math.floor(diff / 60) + '분 전';
    if (diff < 86400) return Math.floor(diff / 3600) + '시간 전';
    if (diff < 86400 * 7) return Math.floor(diff / 86400) + '일 전';
    return fmtDate(t);
  }
  function dayIndex() { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); }
  function todayVerse() { return SK.verses[dayIndex() % SK.verses.length]; }
  function dday(dateStr) {
    const t = new Date(dateStr + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0);
    return Math.round((t - n) / 86400000);
  }

  /* =========================================================
     머리말 · 꼬리말 · 아래 탭
     ========================================================= */
  function chrome() {
    $('#hdr').innerHTML = '<div class="wrap hdr-in">' +
      '<a class="brand" href="#/" aria-label="세이레 아동부 홈"><img class="brand-logo" src="assets/img/logo.png" alt="세상의빛이레교회"><span class="brand-div"></span><span class="brand-kids">아동부<em>KIDS</em></span></a>' +
      '<nav class="gnb" aria-label="주 메뉴">' +
      '<a href="#/about" data-nav="about">아동부 소개</a><a href="#/play" data-nav="play">말씀 놀이터</a><a href="#/shop" data-nav="shop">선물가게</a>' +
      '<span class="gnb-div"></span><a href="#/album" data-nav="album">사진 앨범</a><a href="#/board" data-nav="board">소통 게시판</a></nav>' +
      '<div class="hdr-util"><button class="icon-btn" id="sound-btn" aria-label="효과음 켜기/끄기"></button>' +
      '<a class="tal-pill" href="#/me" aria-label="내 달란트">' + C(22) + '<b class="tal-num">0</b></a>' +
      '<a class="me-btn" href="#/me" aria-label="나의 빛 노트" id="me-btn"></a>' +
      '<button class="icon-btn menu-btn" id="menu-btn" aria-label="전체 메뉴">' + I('menu', 24) + '</button></div></div>';

    $('#tabbar').innerHTML = [['', 'home', '홈'], ['play', 'play', '놀이터'], ['shop', 'gift', '선물가게'], ['album', 'image', '앨범'], ['board', 'chat', '게시판']]
      .map(function (t) { return '<a href="#/' + t[0] + '" data-tab="' + (t[0] || 'home') + '">' + I(t[1], 23) + '<span>' + t[2] + '</span></a>'; }).join('');

    $('#ftr').innerHTML = '<div class="wrap ftr-in"><div class="ftr-brand"><img src="assets/img/logo-w.png" alt="세상의빛이레교회" class="ftr-logo"><p class="ftr-kids">아동부 <b>SEIRE KIDS</b></p>' +
      '<p class="ftr-verse">"너희는 세상의 빛이라" <span>마태복음 5:14</span></p></div>' +
      '<div class="ftr-cols"><div><h4>아동부 예배</h4><p>' + INFO.time + '<br>' + INFO.place + '<br>대상 ' + INFO.target + ' · 담당 ' + INFO.pastor + '</p></div>' +
      '<div><h4>교회</h4><p>' + INFO.address + '<br><a href="tel:' + INFO.tel + '">Tel. ' + INFO.tel + '</a><br><a href="mailto:' + INFO.email + '">' + INFO.email + '</a></p></div>' +
      '<div><h4>바로가기</h4><p><a href="' + INFO.site + '" target="_blank" rel="noopener">세상의빛이레교회 홈페이지 ' + I('external', 14) + '</a><br>' +
      '<a href="' + INFO.youtube + '" target="_blank" rel="noopener">유튜브 ' + I('external', 14) + '</a><br><a href="' + INFO.instagram + '" target="_blank" rel="noopener">인스타그램 ' + I('external', 14) + '</a></p></div></div>' +
      '<div class="ftr-bottom"><p>이 화면은 아동부 홈페이지 <b>시안</b>입니다. 게임 기록과 게시글은 이 기기에만 저장되며, 일정·소개는 세상의빛이레교회 홈페이지(2026.12.17 기준)에서 옮겼습니다.</p>' +
      '<p>본문의 성경 구절은 『성경전서 개역개정판』(대한성서공회)에서 인용했습니다. 사진 © 세상의빛이레교회</p></div></div>';

    $('#menu-btn').addEventListener('click', openMenu);
    $('#sound-btn').addEventListener('click', function () { st.setSound(!st.get().sound); SK.sfx.tap(); refreshChrome(); });
    refreshChrome();
  }
  function refreshChrome() {
    const s = st.get();
    $$('.tal-num').forEach(function (n) { SK.countUp(n, s.balance, 500); });
    $('#me-btn').innerHTML = avatar('sm');
    $('#sound-btn').innerHTML = I(s.sound ? 'volume' : 'mute', 21);
    $('#sound-btn').setAttribute('aria-pressed', s.sound);
  }
  function openMenu() {
    const links = [['', '홈', 'home'], ['about', '아동부 소개', 'church'], ['play', '말씀 놀이터', 'play'], ['quiz', '말씀 퀴즈 탐험', 'help'], ['verse', '말씀 블록 암송', 'book'], ['shop', '달란트 선물가게', 'gift'], ['me', '나의 빛 노트', 'user'], ['album', '사진 앨범 (학부모)', 'image'], ['board', '소통 게시판 (학부모)', 'chat']];
    const m = SK.modal('<nav class="msheet"><p class="eyebrow">MENU</p>' + links.map(function (l) {
      return '<a href="#/' + l[0] + '" data-close>' + I(l[2], 22) + '<span>' + l[1] + '</span>' + I('chevR', 18) + '</a>';
    }).join('') + '<a class="msheet-ext" href="' + INFO.site + '" target="_blank" rel="noopener">세상의빛이레교회 홈페이지 ' + I('external', 16) + '</a></nav>', { cls: 'modal-sheet' });
    return m;
  }

  /* =========================================================
     프로필 (나의 빛 노트 만들기)
     ========================================================= */
  function profileModal(after, onCancel) {
    const s = st.get(), p = s.profile || {};
    let pick = p.avatar || 'lamb', grade = p.grade || 0, saved = false;
    const isNew = !s.profile;
    const m = SK.modal('<div class="pf"><p class="eyebrow">MY LIGHT NOTE</p><h2>' + (isNew ? '반가워요!<br>나의 빛 노트를 만들어요' : '나의 빛 노트 고치기') + '</h2>' +
      '<p class="muted">진짜 이름 대신 별명을 써도 좋아요. 기록은 이 기기에만 저장돼요.</p>' +
      '<label class="fld"><span>별명</span><input id="pf-nick" maxlength="8" autocomplete="off" placeholder="예) 반짝이" value="' + esc(p.nick || '') + '"></label>' +
      '<div class="fld"><span>학년</span><div class="seg seg-wrap" id="pf-grade">' + [1, 2, 3, 4, 5, 6].map(function (g) { return '<button type="button" data-g="' + g + '" class="' + (grade === g ? 'on' : '') + '">' + g + '학년</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span>캐릭터</span><div class="av-pick" id="pf-av">' + SK.avatars.map(function (a) {
        return '<button type="button" data-a="' + a.id + '" class="' + (pick === a.id ? 'on' : '') + '"><span class="av" style="background:' + SK.avatarBg(a.id) + '">' + SK.avatarSvg(a.id) + '</span><em>' + a.name + '</em></button>';
      }).join('') + '</div></div>' +
      '<p class="pf-err" id="pf-err" hidden></p>' +
      '<button class="btn btn-primary btn-block btn-lg" id="pf-save">' + (isNew ? '시작하기 · 환영 선물 ' + C(20) + ' +' + SK.rules.welcome : '저장하기') + '</button></div>',
      { cls: 'modal-md', onClose: function () { if (!saved && onCancel) onCancel(); } });
    const el = m.el;
    $$('#pf-grade button', el).forEach(function (b) { b.addEventListener('click', function () { grade = +b.dataset.g; $$('#pf-grade button', el).forEach(function (x) { x.classList.toggle('on', x === b); }); SK.sfx.tap(); }); });
    $$('#pf-av button', el).forEach(function (b) { b.addEventListener('click', function () { pick = b.dataset.a; $$('#pf-av button', el).forEach(function (x) { x.classList.toggle('on', x === b); }); SK.sfx.tap(); }); });
    $('#pf-save', el).addEventListener('click', function () {
      const nick = $('#pf-nick', el).value.trim();
      const err = $('#pf-err', el);
      if (!nick) { err.textContent = '별명을 적어 주세요.'; err.hidden = false; $('#pf-nick', el).focus(); return; }
      if (!grade) { err.textContent = '학년을 골라 주세요.'; err.hidden = false; return; }
      saved = true;
      st.setProfile({ nick: nick, grade: grade, avatar: pick });
      m.close();
      if (isNew) {
        SK.sfx.win(); SK.celebrate(80);
        SK.toast(C(22) + '<span><b>' + esc(nick) + '</b>님, 환영해요! 환영 선물 ' + SK.rules.welcome + '달란트를 받았어요.</span>', 'gold');
      }
      after ? after() : route();
    });
  }

  /* =========================================================
     홈
     ========================================================= */
  function viewHome() {
    const s = st.get(), L = st.level(), v = todayVerse(), d = st.today();
    const xmas = dday('2026-12-25');
    const lounge = s.lounge;
    const albums = (window.ALBUMS || []).slice(0, 4);
    const posts = allPosts().slice(0, 6);
    const gifts = SK.shop.gifts.slice(0, 4);

    return '' +
      /* HERO */
      '<section class="hero"><div class="wrap hero-in">' +
      '<div class="hero-copy reveal"><p class="eyebrow-pill"><b>SEIRE KIDS</b><span>세상의빛이레교회 아동부</span></p>' +
      '<h1 class="hero-h">우리는<br><span class="hl-sun">세상의 빛!</span></h1>' +
      '<p class="hero-p">예수님을 닮아 하나님을 사랑하고 이웃을 사랑하는<br class="br-d"> 빛의 자녀로 함께 자라요.</p>' +
      '<div class="hero-cta"><a class="btn btn-primary btn-lg" href="#/play">' + I('play', 22) + '말씀 놀이터 가기</a>' +
      '<a class="btn btn-line btn-lg" href="#/album">' + I('users', 22) + '학부모 라운지</a></div>' +
      '<ul class="hero-facts"><li>' + I('clock', 18) + '<span>매주 <b>주일 오전 11시</b></span></li><li>' + I('pin', 18) + '<span><b>1층 어린이 예배실</b></span></li><li>' + I('users', 18) + '<span><b>8세~13세</b> 어린이</span></li></ul></div>' +
      '<div class="hero-art reveal" aria-hidden="false">' +
      '<figure class="ha-arch"><img src="assets/img/photos/hero-arch.jpg" alt="아동부 활동 중 손을 번쩍 든 어린이" fetchpriority="high"></figure>' +
      '<figure class="ha-circle"><img src="assets/img/photos/hero-star.jpg" alt="성탄 예배에서 촛불을 들고 별을 바라보는 아이들"></figure>' +
      '<figure class="ha-card"><img src="assets/img/photos/hero-balloon.jpg" alt="풍선 꽃 아치 앞에서 웃는 어린이들"></figure>' +
      '<div class="ha-verse"><span>' + I('quote', 22) + '</span><p>너희는 세상의 빛이라</p><small>마태복음 5:14</small></div>' +
      '<div class="ha-coin">' + C(34) + '<p><b>+10</b><span>달란트</span></p></div>' +
      '<svg class="ha-spark s1" viewBox="0 0 24 24"><path d="M12 0c.9 6.6 4.4 10.1 12 12-7.6 1.9-11.1 5.4-12 12-.9-6.6-4.4-10.1-12-12 7.6-1.9 11.1-5.4 12-12z"/></svg>' +
      '<svg class="ha-spark s2" viewBox="0 0 24 24"><path d="M12 0c.9 6.6 4.4 10.1 12 12-7.6 1.9-11.1 5.4-12 12-.9-6.6-4.4-10.1-12-12 7.6-1.9 11.1-5.4 12-12z"/></svg>' +
      '<svg class="ha-spark s3" viewBox="0 0 24 24"><path d="M12 0c.9 6.6 4.4 10.1 12 12-7.6 1.9-11.1 5.4-12 12-.9-6.6-4.4-10.1-12-12 7.6-1.9 11.1-5.4 12-12z"/></svg>' +
      '</div></div></section>' +

      /* TODAY */
      '<section class="sec today"><div class="wrap"><div class="today-grid">' +
      '<article class="tcard t-verse reveal"><p class="tc-label">' + I('book', 18) + '오늘의 말씀</p><blockquote>' + SK.Verse.text(v) + '</blockquote><p class="tc-ref">' + v.ref + '</p>' +
      (d.checkin ? '<button class="btn btn-soft btn-block" disabled>' + I('check', 18) + '오늘 읽었어요</button>' : '<button class="btn btn-primary btn-block" id="checkin">' + I('sun', 18) + '읽었어요 · ' + C(18) + ' +' + SK.rules.checkin + '</button>') + '</article>' +
      (s.profile ?
        '<article class="tcard t-me reveal"><p class="tc-label">' + I('sparkle', 18) + '나의 빛</p><div class="tme-row">' + avatar('lg') + '<div><b class="tme-nick">' + esc(s.profile.nick) + '</b><span class="tme-sub">' + s.profile.grade + '학년 · ' + L.cur.name + '</span></div></div>' +
        '<div class="tme-bal"><span>지금 가진 달란트</span><b>' + C(22) + s.balance + '</b></div>' + levelBar(L) + '<a class="tc-link" href="#/me">나의 빛 노트 ' + I('arrowR', 16) + '</a></article>' :
        '<article class="tcard t-me empty reveal"><p class="tc-label">' + I('sparkle', 18) + '나의 빛</p><div class="tme-empty">' + SK.levelSvg(1, 64) + '<p>별명과 캐릭터를 정하면<br><b>환영 선물 5달란트</b>를 받아요!</p></div><button class="btn btn-primary btn-block" id="mk-profile">나의 빛 노트 만들기</button></article>') +
      '<a class="tcard t-xmas reveal" href="#/quiz/christmas"><p class="tc-label">' + I('star', 18) + '대림절 특별</p><h3>세상의 빛으로<br>오신 예수</h3><p>대림절 연속설교 주제로 만든<br>성탄 특별 퀴즈에 도전해요!</p><span class="tc-go">도전하기 ' + I('arrowR', 16) + '</span><span class="t-xmas-star" aria-hidden="true">' + I('star', 120) + '</span></a>' +
      '<article class="tcard t-event reveal"><p class="tc-label">' + I('calendar', 18) + '성탄절 패밀리 워십</p><div class="dd">' + (xmas > 0 ? '<b>D-' + xmas + '</b>' : xmas === 0 ? '<b>오늘!</b>' : '<b>감사</b>') + '</div>' +
      '<p class="tev-date">12월 25일(금) 오전 10시</p><p class="tev-sub">온 가족이 함께 드리는 성탄 예배</p><p class="tev-src">교회소식 2026.12.13</p></article>' +
      '</div></div></section>' +

      /* PLAY */
      '<section class="sec play-sec"><div class="stars-bg" aria-hidden="true"></div><div class="wrap">' +
      '<div class="sec-head light reveal"><p class="eyebrow">PLAY &amp; SHINE</p><h2>놀면서 배우고,<br>배우면서 빛나요</h2><p>말씀 퀴즈와 말씀 블록으로 달란트를 모아요. 하루 최대 ' + SK.rules.dailyGameCap + '달란트까지 모을 수 있어서, 매일 조금씩 즐겁게 할 수 있어요.</p></div>' +
      '<div class="game-cards">' + gameCard('quiz') + gameCard('verse') + '</div>' +
      '<div class="ladder reveal"><p class="ladder-title">' + I('sparkle', 18) + '달란트를 모으면 나의 빛이 자라요</p><ol>' + SK.levels.map(function (l) {
        return '<li class="' + (l.lv <= L.cur.lv && s.profile ? 'on' : '') + (l.lv === L.cur.lv && s.profile ? ' now' : '') + '"><span class="ld-ic">' + SK.levelSvg(l.lv, 44) + '</span><b>' + l.name + '</b><small>' + l.min + '+</small></li>';
      }).join('') + '</ol></div></div></section>' +

      /* SHOP */
      '<section class="sec shop-sec"><div class="wrap split">' +
      '<div class="reveal"><div class="sec-head"><p class="eyebrow">TALENT SHOP</p><h2>모은 달란트로<br>주일 선물을 받아요</h2></div>' +
      '<ol class="steps"><li><span>1</span><div><b>놀이터에서 모으기</b><p>퀴즈·말씀 블록·오늘의 말씀으로 달란트를 모아요.</p></div></li>' +
      '<li><span>2</span><div><b>교환권 만들기</b><p>선물가게에서 원하는 선물의 교환권을 만들어요.</p></div></li>' +
      '<li><span>3</span><div><b>주일에 선물 받기</b><p>예배 후 선생님께 교환권 번호를 보여 주면 끝!</p></div></li></ol>' +
      '<a class="btn btn-primary" href="#/shop">' + I('gift', 20) + '선물가게 둘러보기</a><p class="note">' + I('info', 15) + '선물 종류와 가격은 시안 예시예요. 실제로는 아동부 선생님들이 정해요.</p></div>' +
      '<div class="shop-preview reveal">' + gifts.map(function (g) { return giftCard(g, false); }).join('') + '</div></div></section>' +

      /* VISION BAND */
      '<section class="band"><img class="band-bg" src="assets/img/photos/band-bible-camp.jpg" alt="" loading="lazy"><div class="wrap band-in reveal">' +
      '<p class="eyebrow light">OUR VISION</p><h2>지금 이곳에서<br>이루어가는 하나님 나라</h2><p class="band-p">' + INFO.intro + '</p>' +
      '<dl class="winfo"><div><dt>대상</dt><dd>' + INFO.target + '</dd></div><div><dt>시간</dt><dd>' + INFO.time + '</dd></div><div><dt>장소</dt><dd>' + INFO.place + '</dd></div><div><dt>담당</dt><dd>' + INFO.pastor + '</dd></div></dl>' +
      '<a class="btn btn-white" href="#/about">아동부 소개 자세히 ' + I('arrowR', 18) + '</a></div></section>' +

      /* PARENTS */
      '<section class="sec parents"><div class="wrap">' +
      '<div class="sec-head row reveal"><div><p class="eyebrow">PARENTS\u2019 LOUNGE</p><h2>아이들의 주일을<br>부모님과 함께 나눠요</h2></div>' +
      '<p class="lead">예배와 행사 사진을 보고, 선생님과 부모님이 안부와 감사, 기도 제목을 나누는 공간이에요. 아이 사진은 학부모 인증을 마친 분께만 보이도록 설계했어요.</p></div>' +
      '<div class="parents-grid">' +
      '<div class="album-mosaic reveal' + (lounge ? '' : ' locked') + '">' + albums.map(function (a, i) {
        return '<a class="am-item am-' + i + '" href="#/album/' + a.id + '"><img src="assets/album/' + a.id + '/t/' + a.photos[0][0] + '" alt="' + esc(a.title) + ' 앨범" loading="lazy"><span class="am-cap"><b>' + esc(a.title) + '</b><small>사진 ' + a.photos.length + '장</small></span></a>';
      }).join('') + (lounge ? '' : '<a class="am-lock" href="#/album">' + I('lock', 26) + '<b>학부모 인증 후 볼 수 있어요</b><span>시안에서는 둘러보기로 들어가요</span></a>') + '</div>' +
      '<div class="board-peek card reveal"><div class="bp-head"><h3>' + I('chat', 22) + '소통 게시판</h3><a href="#/board">전체 보기 ' + I('arrowR', 16) + '</a></div><ul>' +
      posts.map(function (p) {
        return '<li><a href="#/board/' + p.id + '"><span class="cat cat-' + p.cat + '">' + catName(p.cat) + '</span><span class="bp-title">' + (p.secret ? I('lock', 14) + ' ' : '') + esc(p.title) + '</span><span class="bp-meta">' + fmtDate(p.date).slice(5) + '</span></a></li>';
      }).join('') + '</ul><div class="bp-actions"><a class="btn btn-soft btn-sm" href="#/board/write">' + I('edit', 16) + '글쓰기</a><a class="btn btn-soft btn-sm" href="#/album">' + I('image', 16) + '사진 앨범</a></div></div>' +
      '</div></div></section>' +

      /* EVENTS */
      '<section class="sec events"><div class="wrap"><div class="sec-head row reveal"><div><p class="eyebrow">CALENDAR</p><h2>다가오는 일정</h2></div><p class="lead">아동부 예배와 교회 절기 일정을 한눈에 확인하세요.</p></div>' +
      '<ul class="ev-list">' + SK.events.map(function (e) {
        const dt = new Date(e.date + 'T00:00:00');
        return '<li class="reveal' + (e.hot ? ' hot' : '') + '"><div class="ev-date"><span>' + (dt.getMonth() + 1) + '월</span><b>' + dt.getDate() + '</b><em>' + WD[dt.getDay()] + '요일</em></div>' +
          '<div class="ev-body"><b>' + e.title + '</b><p>' + I('clock', 15) + e.time + '<i></i>' + I('pin', 15) + e.place + '</p></div><span class="ev-tag">' + e.note + '</span></li>';
      }).join('') + '</ul><p class="src-note">' + I('info', 14) + '일정 출처: 세상의빛이레교회 교회소식(2026.12.13), 아동부 소개 페이지</p></div></section>';
  }
  function gameCard(kind) {
    if (kind === 'quiz') {
      return '<a class="game-card gc-quiz reveal" href="#/quiz"><div class="gc-art" aria-hidden="true"><div class="qa-card"><span class="qa-q">Q.</span><span class="qa-line"></span><span class="qa-line s"></span>' +
        '<span class="qa-opt ok">' + I('check', 14) + '베들레헴</span><span class="qa-opt">나사렛</span><span class="qa-opt">예루살렘</span></div><span class="qa-coin">' + C(44) + '</span><span class="qa-star">' + I('star', 30) + '</span></div>' +
        '<div class="gc-body"><p class="gc-k">GAME 01</p><h3>말씀 퀴즈 탐험</h3><p>성탄·구약·신약 코스 중 하나를 골라 8문제에 도전! 정답마다 달란트가 쌓이고, 해설로 말씀을 다시 배워요.</p>' +
        '<ul class="gc-chips"><li>8문제 · 약 3분</li><li>정답 +1</li><li>만점 +3</li></ul><span class="gc-go">퀴즈 시작 ' + I('arrowR', 18) + '</span></div></a>';
    }
    return '<a class="game-card gc-verse reveal" href="#/verse"><div class="gc-art" aria-hidden="true"><div class="va-slots"><b>너희는</b><b>세상의</b><b class="hl">빛이라</b></div>' +
      '<div class="va-pool"><span>동네가</span><span class="lift">산 위에</span><span>있는</span><span>숨겨지지</span></div><span class="va-card">' + I('quote', 20) + '<i></i><i></i></span></div>' +
      '<div class="gc-body"><p class="gc-k">GAME 02</p><h3>말씀 블록 암송</h3><p>흩어진 말씀 블록을 순서대로 놓아 구절을 완성해요. 완성한 구절은 예쁜 말씀 카드가 되어 내 노트에 모여요.</p>' +
      '<ul class="gc-chips"><li>구절 ' + SK.verses.length + '개</li><li>쉬움 · 도전</li><li>카드 수집</li></ul><span class="gc-go">블록 맞추기 ' + I('arrowR', 18) + '</span></div></a>';
  }
  function giftCard(g, full) {
    const s = st.get(), can = s.balance >= g.price;
    return '<div class="gift tone-' + g.tone + '"><span class="gift-ic">' + I(g.icon, 30) + '</span><b class="gift-name">' + g.name + '</b><span class="gift-desc">' + g.desc + '</span>' +
      '<span class="gift-foot"><span class="price">' + C(18) + g.price + '</span>' +
      (full ? '<button class="btn btn-sm ' + (can ? 'btn-primary' : 'btn-soft') + '" data-buy="' + g.id + '"' + (can ? '' : ' disabled') + '>' + (can ? '교환하기' : (g.price - s.balance) + '개 더') + '</button>' : '') + '</span></div>';
  }

  /* =========================================================
     아동부 소개
     ========================================================= */
  function viewAbout() {
    const A = window.ALBUMS || [];
    const pick = function (t) { return A.find(function (a) { return a.title.indexOf(t) === 0; }); };
    const seasons = [
      ['봄', 'SPRING', ['부활절 에그헌팅', '어린이주일']],
      ['여름', 'SUMMER', ['여름수련회']],
      ['가을', 'AUTUMN', ['가을소풍', '추수감사절플리마켓']],
      ['겨울', 'WINTER', ['성탄감사예배', '겨울수련회']]
    ];
    return pageHead('ABOUT US', '세이레 아동부를 소개해요', '세상의빛이레교회 아동부는 8세부터 13세까지, 초등학생 어린이들이 함께 예배하고 자라는 공동체입니다.') +
      '<section class="sec pt0"><div class="wrap about-top">' +
      '<div class="about-vision reveal"><p class="eyebrow">VISION</p><h2>' + INFO.title + '</h2><p>' + INFO.intro + '</p></div>' +
      '<dl class="about-info reveal">' + [['users', '대상', INFO.target], ['clock', '시간', INFO.time], ['pin', '장소', INFO.place], ['user', '담당', INFO.pastor]].map(function (r) {
        return '<div><dt>' + I(r[0], 22) + r[1] + '</dt><dd>' + r[2] + '</dd></div>';
      }).join('') + '</dl></div></section>' +
      '<section class="sec year"><div class="wrap"><div class="sec-head reveal"><p class="eyebrow">OUR YEAR</p><h2>세이레 아동부의 사계절</h2><p>아동부 앨범에 남은 행사들로 한 해를 묶어 보았어요.</p></div>' +
      '<div class="season-grid">' + seasons.map(function (se) {
        const items = se[2].map(pick).filter(Boolean);
        return '<div class="season reveal"><div class="season-h"><b>' + se[0] + '</b><span>' + se[1] + '</span></div>' + items.map(function (a) {
          return '<a class="season-item" href="#/album/' + a.id + '"><img src="assets/album/' + a.id + '/t/' + a.photos[0][0] + '" alt="" loading="lazy" class="' + (st.get().lounge ? '' : 'soft') + '"><span>' + esc(a.title) + '</span></a>';
        }).join('') + '</div>';
      }).join('') + '</div>' + (st.get().lounge ? '' : '<p class="src-note">' + I('lock', 14) + '아이 사진은 학부모 라운지에 들어오면 선명하게 보여요.</p>') + '</div></section>' +
      '<section class="sec visit"><div class="wrap split"><div class="reveal"><div class="sec-head"><p class="eyebrow">VISIT</p><h2>처음 오는 친구를<br>환영해요</h2></div>' +
      '<p class="lead">친구와 함께 주일 오전 11시까지 1층 어린이 예배실로 오세요. 처음 온 친구는 선생님이 반갑게 맞아 줄 거예요.</p>' +
      '<div class="visit-actions"><a class="btn btn-primary" href="tel:' + INFO.tel + '">' + I('phone', 18) + '교회 사무실 ' + INFO.tel + '</a><a class="btn btn-line" href="' + INFO.site + '/83" target="_blank" rel="noopener">' + I('pin', 18) + '오시는 길</a></div></div>' +
      '<div class="visit-card reveal"><img src="assets/img/photos/kids-hands.jpg" alt="" loading="lazy" class="' + (st.get().lounge ? '' : 'soft') + '"><div><b>' + INFO.address + '</b><span>세상의빛이레교회 · ' + INFO.place + '</span></div></div></div></section>';
  }

  /* =========================================================
     말씀 놀이터 (게임 허브)
     ========================================================= */
  function viewPlay() {
    const s = st.get(), L = st.level();
    const owned = Object.keys(s.badges).length;
    return pageHead('PLAY &amp; SHINE', '말씀 놀이터', '말씀을 배우며 달란트를 모아요. 모은 달란트는 선물가게에서 주일 선물 교환권으로 바꿀 수 있어요.', capBar()) +
      '<section class="sec pt0"><div class="wrap">' +
      (s.profile ? '<div class="play-me card reveal">' + avatar('lg') + '<div class="pm-info"><b>' + esc(s.profile.nick) + '</b><span>' + s.profile.grade + '학년 · ' + (s.equip.title ? '<em class="title-chip">' + titleLabel(s.equip.title) + '</em> · ' : '') + '배지 ' + owned + '개</span></div>' +
        '<div class="pm-bal"><span>가진 달란트</span><b>' + C(24) + s.balance + '</b></div><div class="pm-lv">' + levelBar(L) + '</div></div>' :
        '<div class="play-me card empty reveal">' + SK.levelSvg(1, 56) + '<div class="pm-info"><b>나의 빛 노트를 먼저 만들어요</b><span>별명과 캐릭터만 정하면 돼요. 환영 선물 5달란트!</span></div><button class="btn btn-primary" id="mk-profile">만들기</button></div>') +
      '<div class="game-cards light">' + gameCard('quiz') + gameCard('verse') + '</div>' +
      '<div class="rules card reveal"><h3>' + I('info', 20) + '달란트 규칙</h3><ul>' +
      '<li><b>말씀 퀴즈</b>정답 1개마다 +1, 3·6문제 연속 정답 +1, 만점 +3</li>' +
      '<li><b>말씀 블록</b>쉬움 +2, 도전 +4 (구절마다 하루 한 번), 새 카드 +3</li>' +
      '<li><b>오늘의 말씀</b>홈에서 읽었어요를 누르면 하루 한 번 +1</li>' +
      '<li><b>배지</b>새 배지를 받을 때마다 +2</li>' +
      '<li><b>하루 한도</b>놀이로 모으는 달란트는 하루 ' + SK.rules.dailyGameCap + '개까지예요. 한도를 넘으면 연습으로 계속 즐길 수 있어요.</li></ul></div>' +
      '</div></section>';
  }
  function titleLabel(id) { const t = SK.shop.deco.find(function (x) { return x.id === id; }); return t ? t.label : ''; }

  /* =========================================================
     달란트 선물가게
     ========================================================= */
  function viewShop(tab) {
    const s = st.get();
    tab = tab || 'gifts';
    const myCoupons = s.coupons.filter(function (c) { return !c.used; }).length;
    const head = pageHead('TALENT SHOP', '달란트 선물가게', '모은 달란트로 주일에 받을 선물 교환권을 만들거나, 나의 빛 노트를 꾸밀 수 있어요.',
      '<div class="shop-bal"><span>' + (s.profile ? esc(s.profile.nick) + '님이 가진 달란트' : '가진 달란트') + '</span><b>' + C(30) + '<em>' + s.balance + '</em></b></div>');
    let body = '';
    if (tab === 'gifts') {
      body = '<div class="shop-grid">' + SK.shop.gifts.map(function (g) { return giftCard(g, true); }).join('') + '</div>' +
        '<p class="note center">' + I('info', 15) + '선물 종류와 달란트 가격은 시안 예시예요. 실제 운영 때 아동부 선생님들이 정해요.</p>';
    } else if (tab === 'deco') {
      body = '<div class="deco-grid">' + SK.shop.deco.map(function (d) {
        const own = !!s.owned[d.id], on = s.equip[d.kind] === d.id;
        const prev = d.kind === 'title' ? '<span class="deco-title">' + d.label + '</span>' :
          '<span class="av xl ' + (d.kind === 'bg' ? 'avbg-' + d.id : '') + (d.kind === 'frame' ? ' fr-' + d.id : '') + '"' + (d.kind === 'frame' ? ' style="background:' + SK.avatarBg(s.profile ? s.profile.avatar : 'lamb') + '"' : '') + '>' + SK.avatarSvg(s.profile ? s.profile.avatar : 'lamb') + '</span>';
        return '<div class="deco"><div class="deco-prev">' + prev + '</div><b>' + d.name + '</b><span class="gift-desc">' + d.desc + '</span><span class="gift-foot"><span class="price">' + C(18) + d.price + '</span>' +
          (own ? '<button class="btn btn-sm ' + (on ? 'btn-soft' : 'btn-line') + '" data-equip="' + d.id + '">' + (on ? I('check', 15) + '사용 중' : '사용하기') + '</button>' :
            '<button class="btn btn-sm ' + (s.balance >= d.price ? 'btn-primary' : 'btn-soft') + '" data-deco="' + d.id + '"' + (s.balance >= d.price ? '' : ' disabled') + '>' + (s.balance >= d.price ? '바꾸기' : (d.price - s.balance) + '개 더') + '</button>') + '</span></div>';
      }).join('') + '</div>';
    } else {
      body = s.coupons.length ? '<div class="coupon-list">' + s.coupons.map(function (c) { return couponHTML(c); }).join('') + '</div>' :
        '<div class="empty-box">' + I('ticket', 40) + '<p>아직 만든 교환권이 없어요.<br>선물을 골라 교환권을 만들어 보세요!</p><button class="btn btn-primary" data-tab="gifts">주일 선물 보기</button></div>';
    }
    return head + '<section class="sec pt0"><div class="wrap"><div class="tabs big" id="shop-tabs">' +
      '<button data-tab="gifts" class="' + (tab === 'gifts' ? 'on' : '') + '">' + I('gift', 18) + '주일 선물</button>' +
      '<button data-tab="deco" class="' + (tab === 'deco' ? 'on' : '') + '">' + I('palette', 18) + '꾸미기</button>' +
      '<button data-tab="coupons" class="' + (tab === 'coupons' ? 'on' : '') + '">' + I('ticket', 18) + '내 교환권' + (myCoupons ? ' <em class="badge-n">' + myCoupons + '</em>' : '') + '</button></div>' +
      body + '</div></section>';
  }
  function couponHTML(c, compact) {
    compact = compact === true;
    const g = SK.shop.gifts.find(function (x) { return x.id === c.item; }) || {};
    return '<div class="coupon' + (c.used ? ' used' : '') + '"><div class="cp-left tone-' + (g.tone || 'sky') + '">' + I(g.icon || 'gift', 30) + '</div><div class="cp-mid"><span class="cp-k">주일 선물 교환권</span><b>' + esc(c.name) + '</b><span class="cp-date">' + fmtDate(c.t, true) + ' 발급</span></div>' +
      '<div class="cp-right"><span class="cp-code">' + c.code + '</span>' + (c.used ? '<span class="cp-state done">' + I('check', 14) + '받았어요</span>' : compact ? '<span class="cp-k">교환권 번호</span>' : '<button class="btn btn-sm btn-line" data-use="' + c.id + '">선생님 확인</button>') + '</div></div>';
  }
  function bindShop(tab) {
    $$('#shop-tabs button, [data-tab]', app).forEach(function (b) {
      if (!b.dataset.tab) return;
      b.addEventListener('click', function () { SK.sfx.tap(); render(viewShop(b.dataset.tab)); bindShop(b.dataset.tab); });
    });
    $$('[data-buy]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        if (!st.get().profile) { needProfile(function () { render(viewShop('gifts')); bindShop('gifts'); }); return; }
        const g = SK.shop.gifts.find(function (x) { return x.id === b.dataset.buy; });
        const m = SK.modal('<div class="confirm"><span class="gift-ic big tone-' + g.tone + '">' + I(g.icon, 40) + '</span><h2>' + g.name + ' 교환권을 만들까요?</h2>' +
          '<p>' + C(20) + ' <b>' + g.price + '달란트</b>를 사용해요. 남는 달란트: ' + (st.get().balance - g.price) + '</p>' +
          '<div class="row-btns"><button class="btn btn-line" data-close>다음에</button><button class="btn btn-primary" id="do-buy">만들기</button></div></div>', { cls: 'modal-sm' });
        $('#do-buy', m.el).addEventListener('click', function () {
          const c = st.buyGift(g); m.close();
          if (!c) return;
          SK.sfx.win(); SK.celebrate(70);
          setTimeout(function () {
            SK.modal('<div class="confirm"><p class="eyebrow">TICKET</p><h2>교환권이 생겼어요!</h2>' + couponHTML(c, true) +
              '<p class="muted">주일 아동부 예배가 끝나면 선생님께 <b>교환권 번호</b>를 보여 주세요.</p><button class="btn btn-primary btn-block" data-close id="go-cp">내 교환권 보기</button></div>', { cls: 'modal-md' });
            const go = document.getElementById('go-cp'); if (go) go.addEventListener('click', function () { render(viewShop('coupons')); bindShop('coupons'); });
          }, 300);
          render(viewShop(tab)); bindShop(tab);
        });
      });
    });
    $$('[data-deco]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        if (!st.get().profile) { needProfile(function () { render(viewShop('deco')); bindShop('deco'); }); return; }
        const d = SK.shop.deco.find(function (x) { return x.id === b.dataset.deco; });
        if (st.buyDeco(d)) { SK.sfx.win(); SK.toast(I('palette', 18) + '<span><b>' + d.name + '</b>을(를) 나의 빛 노트에 적용했어요!</span>', 'gold'); render(viewShop('deco')); bindShop('deco'); }
      });
    });
    $$('[data-equip]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        const d = SK.shop.deco.find(function (x) { return x.id === b.dataset.equip; });
        const s = st.get(); st.equip(d.kind, s.equip[d.kind] === d.id ? null : d.id); SK.sfx.tap();
        render(viewShop('deco')); bindShop('deco');
      });
    });
    $$('[data-use]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        const m = SK.modal('<div class="confirm"><span class="gift-ic big tone-navy">' + I('shield', 36) + '</span><h2>선생님 확인</h2><p>선물을 건넨 뒤 <b>선생님이</b> 확인 번호를 눌러 주세요.</p>' +
          '<input class="pin" id="pin" inputmode="numeric" maxlength="4" placeholder="● ● ● ●" aria-label="선생님 확인 번호">' +
          '<p class="pf-err" id="pin-err" hidden>확인 번호가 맞지 않아요. 다시 눌러 주세요.</p>' +
          '<p class="muted small">시안 안내: 확인 번호는 <b>1225</b>입니다. 실제 운영 때는 선생님 전용 화면에서 확인해요.</p>' +
          '<div class="row-btns"><button class="btn btn-line" data-close>취소</button><button class="btn btn-primary" id="pin-ok">확인</button></div></div>', { cls: 'modal-sm' });
        $('#pin-ok', m.el).addEventListener('click', function () {
          if ($('#pin', m.el).value === '1225') { st.useCoupon(b.dataset.use); m.close(); SK.sfx.correct(); SK.toast(I('check', 18) + '<span>선물 전달을 확인했어요. 고마워요!</span>'); render(viewShop('coupons')); bindShop('coupons'); }
          else { const p = $('#pin', m.el); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); $('#pin-err', m.el).hidden = false; p.select(); SK.sfx.wrong(); }
        });
        $('#pin', m.el).addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#pin-ok', m.el).click(); });
      });
    });
  }

  /* =========================================================
     나의 빛 노트
     ========================================================= */
  function viewMe() {
    const s = st.get();
    if (!s.profile) {
      return pageHead('MY LIGHT NOTE', '나의 빛 노트', '나의 달란트, 빛의 단계, 배지와 말씀 카드를 모아 보는 곳이에요.') +
        '<section class="sec pt0"><div class="wrap"><div class="empty-box">' + SK.levelSvg(1, 72) + '<p>아직 나의 빛 노트가 없어요.<br>별명과 캐릭터를 정하면 <b>환영 선물 5달란트</b>를 받아요!</p><button class="btn btn-primary btn-lg" id="mk-profile">나의 빛 노트 만들기</button></div></div></section>';
    }
    const L = st.level(), streak = st.streak();
    const cards = SK.verses.filter(function (v) { return s.cards[v.id]; });
    return '<section class="me-hero"><div class="wrap"><div class="me-card">' + avatar('xxl') +
      '<div class="me-id"><p class="eyebrow light">MY LIGHT NOTE</p><h1>' + esc(s.profile.nick) + '</h1><p>' + s.profile.grade + '학년' + (s.equip.title ? ' · <em class="title-chip">' + titleLabel(s.equip.title) + '</em>' : '') + '</p>' +
      '<button class="btn btn-ghost-light btn-sm" id="edit-profile">' + I('edit', 16) + '고치기</button></div>' +
      '<div class="me-stats"><div><span>가진 달란트</span><b>' + C(24) + s.balance + '</b></div><div><span>모은 달란트</span><b>' + s.earned + '</b></div><div><span>연속 출석</span><b>' + streak + '일</b></div></div></div>' +
      '<div class="me-ladder">' + SK.levels.map(function (l) {
        return '<div class="ml ' + (l.lv <= L.cur.lv ? 'on' : '') + (l.lv === L.cur.lv ? ' now' : '') + '"><span>' + SK.levelSvg(l.lv, 48) + '</span><b>' + l.name + '</b><small>' + (l.lv === L.cur.lv ? '지금 여기!' : l.min + '달란트') + '</small></div>';
      }).join('') + '</div><div class="me-lvdesc">' + levelBar(L) + '<p>' + L.cur.desc + '</p></div></div></section>' +
      '<section class="sec"><div class="wrap">' +
      '<div class="sec-head row"><div><p class="eyebrow">BADGES</p><h2>나의 배지 <small>' + Object.keys(s.badges).length + ' / ' + SK.badges.length + '</small></h2></div></div>' +
      '<div class="medal-grid">' + SK.badges.map(function (b) { return medal(b, !!s.badges[b.id]); }).join('') + '</div>' +
      '<div class="sec-head row mt"><div><p class="eyebrow">VERSE CARDS</p><h2>나의 말씀 카드 <small>' + cards.length + ' / ' + SK.verses.length + '</small></h2></div><a class="btn btn-line btn-sm" href="#/verse">' + I('book', 16) + '말씀 블록 하러 가기</a></div>' +
      (cards.length ? '<div class="vcard-row">' + cards.map(function (v) {
        const c = s.cards[v.id];
        return '<div class="vcard mini tag-' + (v.tag === '성탄' ? 'sun' : v.tag === '빛' ? 'sky' : 'mint') + '"><span class="vcard-brand">SEIRE KIDS</span><p class="vcard-text">' + SK.Verse.text(v) + '</p><strong class="vcard-ref">' + v.ref + '</strong>' + SK.Verse.starsHTML(c.stars, 14) + '</div>';
      }).join('') + '</div>' : '<div class="empty-box sm">' + I('cards', 32) + '<p>말씀 블록을 완성하면 카드가 여기 모여요.</p></div>') +
      '<div class="me-bottom"><div class="card hist"><h3>' + I('clock', 20) + '달란트 기록</h3>' + (s.history.length ? '<ul>' + s.history.slice(0, 14).map(function (h) {
        return '<li><span>' + esc(h.r) + '</span><small>' + ago(h.t) + '</small><b class="' + (h.a > 0 ? 'plus' : 'minus') + '">' + (h.a > 0 ? '+' : '') + h.a + '</b></li>';
      }).join('') + '</ul>' : '<p class="muted">아직 기록이 없어요.</p>') + '</div>' +
      '<div class="card settings"><h3>' + I('info', 20) + '설정</h3><button class="set-row" id="tg-sound">' + I(s.sound ? 'volume' : 'mute', 20) + '<span>효과음</span><b>' + (s.sound ? '켜짐' : '꺼짐') + '</b></button>' +
      '<a class="set-row" href="#/shop">' + I('ticket', 20) + '<span>내 교환권</span><b>' + s.coupons.filter(function (c) { return !c.used; }).length + '장</b></a>' +
      '<button class="set-row danger" id="reset">' + I('trash', 20) + '<span>시안 기록 모두 지우기</span><b></b></button>' +
      '<p class="muted small">기록은 이 기기의 브라우저에만 저장돼요. 실제 운영 때는 교회 계정에 안전하게 저장하도록 바꿉니다.</p></div></div>' +
      '</div></section>';
  }

  /* =========================================================
     학부모 라운지: 입장 화면
     ========================================================= */
  function viewGate(target) {
    return pageHead('PARENTS\u2019 LOUNGE', '학부모 라운지', '아이들의 사진과 이야기는 부모님과 선생님만 볼 수 있도록 보호해요.') +
      '<section class="sec pt0"><div class="wrap"><div class="gate card">' +
      '<span class="gate-ic">' + I('shield', 40) + '</span><h2>학부모 인증이 필요한 공간이에요</h2>' +
      '<p>실제 운영 때는 <b>교회 홈페이지 회원 로그인</b>이나 아동부에서 나눠 드린 <b>학부모 인증 코드</b>로 들어오게 됩니다. 인증된 분께만 아이 사진과 게시판이 열려요.</p>' +
      '<ul class="gate-list"><li>' + I('check', 18) + '사진은 아동부 행사별 앨범으로 정리돼요</li><li>' + I('check', 18) + '선생님께만 보이는 비밀글로 상담할 수 있어요</li><li>' + I('check', 18) + '게시 원치 않는 사진은 요청하면 바로 내려요</li></ul>' +
      '<button class="btn btn-primary btn-lg" id="enter-lounge" data-to="' + target + '">' + I('eye', 20) + '시안 둘러보기로 들어가기</button>' +
      '<p class="muted small">시안에서는 인증 없이 둘러볼 수 있어요.</p></div></div></section>';
  }

  /* =========================================================
     사진 앨범
     ========================================================= */
  function viewAlbum(year) {
    const A = window.ALBUMS || [];
    const years = ['전체'].concat(Array.from(new Set(A.map(function (a) { return a.posted.slice(0, 4); }))));
    year = year || '전체';
    const list = A.filter(function (a) { return year === '전체' || a.posted.indexOf(year) === 0; });
    const total = A.reduce(function (n, a) { return n + a.photos.length; }, 0);
    return pageHead('PHOTO ALBUM', '아동부 사진 앨범', '예배와 행사 속 아이들의 모습을 모았어요. 앨범 ' + A.length + '개 · 사진 ' + total + '장') +
      '<section class="sec pt0"><div class="wrap"><div class="album-toolbar"><div class="tabs" id="yr-tabs">' + years.map(function (y) { return '<button data-y="' + y + '" class="' + (y === year ? 'on' : '') + '">' + y + '</button>'; }).join('') + '</div>' +
      '<span class="chip chip-soft">' + I('shield', 15) + '학부모 전용</span></div>' +
      '<div class="album-grid">' + list.map(function (a) {
        return '<a class="album-card" href="#/album/' + a.id + '"><span class="ac-img"><img src="assets/album/' + a.id + '/t/' + a.photos[0][0] + '" alt="' + esc(a.title) + '" loading="lazy"><span class="ac-n">' + I('image', 15) + a.photos.length + '</span></span>' +
          '<b>' + esc(a.title) + '</b><small>' + a.posted.replace(/-/g, '.') + ' 등록</small></a>';
      }).join('') + '</div><p class="src-note">' + I('info', 14) + '사진 출처: 세상의빛이레교회 홈페이지 아동부 앨범 (날짜는 홈페이지 게시일)</p></div></section>';
  }
  function viewAlbumDetail(id) {
    const a = (window.ALBUMS || []).find(function (x) { return x.id === id; });
    if (!a) return viewAlbum();
    return '<section class="phead slim"><div class="wrap"><a class="back" href="#/album">' + I('arrowL', 18) + '앨범 목록</a><p class="eyebrow">PHOTO ALBUM</p><h1>' + esc(a.title) + '</h1>' +
      '<p class="phead-p">사진 ' + a.photos.length + '장 · ' + a.posted.replace(/-/g, '.') + ' 등록 · <a href="' + a.src + '" target="_blank" rel="noopener">교회 홈페이지 원본 ' + I('external', 14) + '</a></p></div></section>' +
      '<section class="sec pt0"><div class="wrap"><div class="photo-grid">' + a.photos.map(function (p, i) {
        return '<button class="ph" data-i="' + i + '" style="aspect-ratio:' + p[1] + '/' + p[2] + '"><img src="assets/album/' + a.id + '/t/' + p[0] + '" alt="' + esc(a.title) + ' 사진 ' + (i + 1) + '" loading="lazy"></button>';
      }).join('') + '</div></div></section>';
  }
  function lightbox(a, start) {
    let i = start;
    const wrap = document.createElement('div');
    wrap.className = 'lb';
    wrap.innerHTML = '<div class="lb-top"><span class="lb-title">' + esc(a.title) + '</span><span class="lb-count"></span><a class="lb-btn lb-dl" download aria-label="사진 저장">' + I('download', 22) + '</a><button class="lb-btn lb-x" aria-label="닫기">' + I('x', 24) + '</button></div>' +
      '<button class="lb-nav prev" aria-label="이전 사진">' + I('chevL', 30) + '</button><figure class="lb-fig"><img alt=""></figure><button class="lb-nav next" aria-label="다음 사진">' + I('chevR', 30) + '</button>' +
      '<div class="lb-strip">' + a.photos.map(function (p, k) { return '<button data-k="' + k + '"><img src="assets/album/' + a.id + '/t/' + p[0] + '" alt="" loading="lazy"></button>'; }).join('') + '</div>';
    document.body.appendChild(wrap); document.body.classList.add('has-modal');
    const img = $('.lb-fig img', wrap);
    function show() {
      const p = a.photos[i];
      img.classList.remove('in'); img.src = 'assets/album/' + a.id + '/' + p[0];
      img.onload = function () { img.classList.add('in'); };
      img.alt = a.title + ' 사진 ' + (i + 1);
      $('.lb-count', wrap).textContent = (i + 1) + ' / ' + a.photos.length;
      $('.lb-dl', wrap).href = 'assets/album/' + a.id + '/' + p[0];
      $('.lb-dl', wrap).setAttribute('download', a.title.replace(/[^\w가-힣]+/g, '_') + '_' + (i + 1) + '.jpg');
      $$('.lb-strip button', wrap).forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    }
    function close() { wrap.remove(); document.body.classList.remove('has-modal'); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { i = (i + 1) % a.photos.length; show(); } if (e.key === 'ArrowLeft') { i = (i - 1 + a.photos.length) % a.photos.length; show(); } }
    document.addEventListener('keydown', key);
    $('.lb-x', wrap).addEventListener('click', close);
    $('.prev', wrap).addEventListener('click', function () { i = (i - 1 + a.photos.length) % a.photos.length; show(); });
    $('.next', wrap).addEventListener('click', function () { i = (i + 1) % a.photos.length; show(); });
    $$('.lb-strip button', wrap).forEach(function (b) { b.addEventListener('click', function () { i = +b.dataset.k; show(); }); });
    let x0 = null;
    wrap.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener('touchend', function (e) { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { i = (i + (dx < 0 ? 1 : -1) + a.photos.length) % a.photos.length; show(); } x0 = null; });
    show();
  }

  /* =========================================================
     소통 게시판
     ========================================================= */
  function catName(id) { const c = SK.boardCats.find(function (x) { return x.id === id; }); return c ? c.name : ''; }
  function allPosts() {
    const s = st.get();
    const mine = s.posts.map(function (p) { return Object.assign({ mine: true }, p); });
    const seeds = SK.seedPosts.filter(function (p) { return !s.deleted[p.id]; }).map(function (p) { return Object.assign({ seed: true }, p); });
    return mine.concat(seeds).sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || new Date(b.date) - new Date(a.date); });
  }
  function commentsOf(p) { return (p.comments || []).concat(st.get().postComments[p.id] || []); }
  function likesOf(p) { return (p.likes || 0) + (st.get().liked[p.id] ? 1 : 0); }

  function viewBoard(cat, q) {
    cat = cat || 'all'; q = q || '';
    const list = allPosts().filter(function (p) {
      return (cat === 'all' || p.cat === cat) && (!q || (p.title + ' ' + (p.secret ? '' : p.body) + ' ' + p.author).indexOf(q) >= 0);
    });
    return pageHead('COMMUNITY', '소통 게시판', '선생님과 부모님이 안부와 감사, 궁금한 점과 기도 제목을 나누는 곳이에요.') +
      '<section class="sec pt0"><div class="wrap"><div class="board-bar">' +
      '<div class="tabs scroll" id="cat-tabs">' + SK.boardCats.map(function (c) { return '<button data-c="' + c.id + '" class="' + (c.id === cat ? 'on' : '') + '">' + c.name + '</button>'; }).join('') + '</div>' +
      '<div class="board-tools"><label class="search">' + I('search', 18) + '<input id="b-q" placeholder="제목·내용 검색" value="' + esc(q) + '"></label><a class="btn btn-primary" href="#/board/write">' + I('edit', 18) + '<span>글쓰기</span></a></div></div>' +
      '<p class="sample-note">' + I('info', 15) + '회색 「예시」 표시가 있는 글은 화면 구성을 보여 드리기 위한 예시 글이에요.</p>' +
      (list.length ? '<ul class="post-list">' + list.map(function (p) {
        const cm = commentsOf(p).length, lk = likesOf(p);
        return '<li class="' + (p.pin ? 'pin' : '') + '"><a href="#/board/' + p.id + '">' +
          '<span class="pl-cat"><span class="cat cat-' + p.cat + '">' + (p.pin ? I('pin', 13) : '') + catName(p.cat) + '</span></span>' +
          '<span class="pl-main"><b class="pl-title">' + (p.secret ? I('lock', 15) + ' ' : '') + esc(p.title) + (p.seed ? '<em class="sample">예시</em>' : '') + (p.mine ? '<em class="mine">내 글</em>' : '') + '</b>' +
          '<span class="pl-ex">' + (p.secret ? '작성자와 선생님만 볼 수 있는 비밀글이에요.' : esc(String(p.body).replace(/\s+/g, ' ').slice(0, 70))) + '</span>' +
          '<span class="pl-meta"><span class="' + (p.role === 'teacher' ? 'teacher' : '') + '">' + esc(p.author) + (p.grade ? ' · ' + esc(p.grade) : '') + '</span><span>' + ago(p.date) + '</span>' +
          '<span>' + I('chat', 14) + cm + '</span><span>' + I('heart', 14) + lk + '</span>' + (p.images && p.images.length ? '<span>' + I('image', 14) + p.images.length + '</span>' : '') + '</span></span>' +
          '<span class="pl-go">' + I('chevR', 20) + '</span></a></li>';
      }).join('') + '</ul>' : '<div class="empty-box">' + I('search', 36) + '<p>찾는 글이 없어요.</p></div>') +
      '</div></section>';
  }
  function viewPost(id) {
    const p = allPosts().find(function (x) { return x.id === id; });
    if (!p) return '<section class="sec"><div class="wrap"><div class="empty-box">' + I('info', 36) + '<p>글을 찾을 수 없어요.</p><a class="btn btn-primary" href="#/board">목록으로</a></div></div></section>';
    const cms = commentsOf(p), liked = !!st.get().liked[p.id];
    const locked = p.secret && !p.mine;
    return '<section class="phead slim"><div class="wrap"><a class="back" href="#/board">' + I('arrowL', 18) + '게시판 목록</a></div></section>' +
      '<section class="sec pt0"><div class="wrap narrow"><article class="post card">' +
      '<div class="post-head"><span class="cat cat-' + p.cat + '">' + catName(p.cat) + '</span>' + (p.seed ? '<em class="sample">예시</em>' : '') + (p.secret ? '<span class="chip chip-soft">' + I('lock', 14) + '비밀글</span>' : '') +
      '<h1>' + esc(p.title) + '</h1><p class="post-meta"><span class="' + (p.role === 'teacher' ? 'teacher' : '') + '">' + (p.role === 'teacher' ? I('shield', 15) : I('user', 15)) + esc(p.author) + (p.grade ? ' · ' + esc(p.grade) : '') + '</span><span>' + fmtDate(p.date, true) + '</span></p></div>' +
      (locked ? '<div class="post-locked">' + I('lock', 34) + '<p><b>비밀글이에요</b><br>작성자와 아동부 선생님만 볼 수 있어요.</p></div>' :
        '<div class="post-body">' + esc(p.body).replace(/\n/g, '<br>') + '</div>' +
        (p.images && p.images.length ? '<div class="post-imgs">' + p.images.map(function (src) { return '<img src="' + src + '" alt="첨부 사진">'; }).join('') + '</div>' : '') +
        '<div class="post-actions"><button class="like' + (liked ? ' on' : '') + '" id="like">' + I('heart', 20) + '<span>공감</span><b>' + likesOf(p) + '</b></button>' +
        (p.mine ? '<button class="btn btn-line btn-sm" id="del-post">' + I('trash', 16) + '삭제</button>' : '') + '</div>') +
      '</article>' +
      (locked ? '' : '<section class="comments card"><h3>댓글 <b>' + cms.length + '</b></h3><ul>' + cms.map(function (c) {
        return '<li class="' + (c.role === 'teacher' ? 'teacher' : '') + '"><span class="cm-av">' + I(c.role === 'teacher' ? 'shield' : 'user', 18) + '</span><div><p class="cm-head"><b>' + esc(c.author) + '</b>' + (c.role === 'teacher' ? '<em>선생님</em>' : '') + '<small>' + ago(c.date) + '</small></p><p>' + esc(c.text).replace(/\n/g, '<br>') + '</p></div></li>';
      }).join('') + '</ul>' +
        '<form class="cm-form" id="cm-form"><input id="cm-name" placeholder="이름 (예: 하준 어머니)" maxlength="14" required><textarea id="cm-text" placeholder="따뜻한 댓글을 남겨 주세요" rows="2" maxlength="400" required></textarea><button class="btn btn-primary" type="submit">' + I('chat', 18) + '등록</button></form></section>') +
      '<div class="post-nav"><a class="btn btn-line" href="#/board">' + I('grid', 18) + '목록</a><a class="btn btn-primary" href="#/board/write">' + I('edit', 18) + '글쓰기</a></div></div></section>';
  }
  function viewWrite() {
    const cats = SK.boardCats.filter(function (c) { return ['ask', 'thanks', 'pray'].indexOf(c.id) >= 0; });
    return pageHead('WRITE', '게시판 글쓰기', '공지와 가정통신문은 선생님이 쓰고, 부모님은 문의·감사·기도 부탁 글을 남길 수 있어요.') +
      '<section class="sec pt0"><div class="wrap narrow"><form class="write card" id="write-form">' +
      '<div class="fld"><span>분류</span><div class="seg" id="w-cat">' + cats.map(function (c, i) { return '<button type="button" data-c="' + c.id + '" class="' + (i === 0 ? 'on' : '') + '">' + c.name + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld-row"><label class="fld"><span>작성자</span><input id="w-author" maxlength="14" placeholder="예) 하준 어머니" required></label>' +
      '<label class="fld"><span>자녀 학년 (선택)</span><select id="w-grade"><option value="">선택 안 함</option>' + [1, 2, 3, 4, 5, 6].map(function (g) { return '<option>' + g + '학년</option>'; }).join('') + '</select></label></div>' +
      '<label class="fld"><span>제목</span><input id="w-title" maxlength="60" placeholder="제목을 적어 주세요" required></label>' +
      '<label class="fld"><span>내용</span><textarea id="w-body" rows="8" maxlength="2000" placeholder="선생님과 부모님께 나누고 싶은 이야기를 적어 주세요." required></textarea></label>' +
      '<div class="fld"><span>사진 (최대 3장)</span><div class="w-photos" id="w-photos"><label class="w-add">' + I('camera', 24) + '<small>사진 추가</small><input type="file" accept="image/*" multiple id="w-file" hidden></label></div></div>' +
      '<label class="check"><input type="checkbox" id="w-secret"><span>' + I('lock', 16) + '비밀글로 쓰기 : 선생님만 볼 수 있어요 (건강·상담 내용에 권장)</span></label>' +
      '<p class="muted small">시안에서는 이 기기에만 저장돼요. 아이 얼굴이 나온 사진은 다른 가정의 동의를 먼저 받아 주세요.</p>' +
      '<div class="row-btns"><a class="btn btn-line" href="#/board">취소</a><button class="btn btn-primary" type="submit">' + I('check', 18) + '등록하기</button></div></form></div></section>';
  }
  function bindWrite() {
    let cat = 'ask'; const imgs = [];
    $$('#w-cat button', app).forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.c; $$('#w-cat button', app).forEach(function (x) { x.classList.toggle('on', x === b); }); }); });
    $('#w-file', app).addEventListener('change', function (e) {
      Array.from(e.target.files).slice(0, 3 - imgs.length).forEach(function (f) {
        const rd = new FileReader();
        rd.onload = function () {
          const im = new Image();
          im.onload = function () {
            const k = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
            cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            imgs.push(cv.toDataURL('image/jpeg', 0.78)); drawThumbs();
          };
          im.src = rd.result;
        };
        rd.readAsDataURL(f);
      });
      e.target.value = '';
    });
    function drawThumbs() {
      const box = $('#w-photos', app);
      $$('.w-th', box).forEach(function (x) { x.remove(); });
      imgs.forEach(function (src, k) {
        const d = document.createElement('div'); d.className = 'w-th';
        d.innerHTML = '<img src="' + src + '" alt=""><button type="button" aria-label="사진 빼기">' + I('x', 14) + '</button>';
        d.querySelector('button').addEventListener('click', function () { imgs.splice(k, 1); drawThumbs(); });
        box.insertBefore(d, $('.w-add', box));
      });
      $('.w-add', box).hidden = imgs.length >= 3;
    }
    $('#write-form', app).addEventListener('submit', function (e) {
      e.preventDefault();
      const p = { id: 'u' + Date.now(), cat: cat, author: $('#w-author', app).value.trim(), grade: $('#w-grade', app).value, title: $('#w-title', app).value.trim(),
        body: $('#w-body', app).value.trim(), secret: $('#w-secret', app).checked, images: imgs.slice(), date: new Date().toISOString(), likes: 0, comments: [] };
      if (!p.author || !p.title || !p.body) return;
      try { st.addPost(p); } catch (err) { SK.toast(I('info', 18) + '<span>저장 공간이 부족해요. 사진을 줄여 주세요.</span>'); return; }
      SK.sfx.correct(); SK.toast(I('check', 18) + '<span>글을 등록했어요.</span>');
      location.hash = '#/board/' + p.id;
    });
  }

  /* =========================================================
     라우터
     ========================================================= */
  let curView = '';
  let lastHash = null;
  function render(html) { app.innerHTML = html; reveal(location.hash === lastHash); lastHash = location.hash; }
  function setActive(key) {
    $$('.gnb a').forEach(function (a) { a.classList.toggle('on', a.dataset.nav === key); });
    $$('.tabbar a').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === key); });
  }
  function route() {
    SK.Quiz.cleanup();
    if (window.speechSynthesis) speechSynthesis.cancel();
    const h = location.hash.replace(/^#\/?/, '').split('?')[0];
    const seg = h.split('/');
    const s = st.get();
    let key = seg[0] || 'home', title = '';
    document.body.classList.toggle('is-game', (seg[0] === 'quiz' || seg[0] === 'verse') && !!seg[1]);
    switch (seg[0]) {
      case '': render(viewHome()); bindHome(); title = ''; break;
      case 'about': render(viewAbout()); title = '아동부 소개'; break;
      case 'play': render(viewPlay()); bindMk(); title = '말씀 놀이터'; break;
      case 'quiz': key = 'play'; title = '말씀 퀴즈 탐험'; if (seg[1]) SK.Quiz.play(app, seg[1]); else SK.Quiz.select(app); reveal(); break;
      case 'verse': key = 'play'; title = '말씀 블록 암송'; if (seg[1]) SK.Verse.play(app, seg[1]); else SK.Verse.list(app); reveal(); break;
      case 'shop': render(viewShop()); bindShop('gifts'); title = '달란트 선물가게'; break;
      case 'me': key = 'me'; render(viewMe()); bindMe(); title = '나의 빛 노트'; break;
      case 'album':
        title = '사진 앨범';
        if (!s.lounge) { render(viewGate(h)); bindGate(); break; }
        if (seg[1]) { render(viewAlbumDetail(seg[1])); bindAlbumDetail(seg[1]); }
        else { render(viewAlbum()); bindAlbum(); }
        break;
      case 'board':
        title = '소통 게시판';
        if (!s.lounge) { render(viewGate(h)); bindGate(); break; }
        if (seg[1] === 'write') { render(viewWrite()); bindWrite(); }
        else if (seg[1]) { render(viewPost(seg[1])); bindPost(seg[1]); }
        else { render(viewBoard()); bindBoard(); }
        break;
      default: render(viewHome()); bindHome(); key = 'home';
    }
    setActive(key);
    document.title = (title ? title + ' | ' : '') + '세이레 아동부 · 세상의빛이레교회';
    if (curView !== h) window.scrollTo(0, 0);
    curView = h;
    refreshChrome();
  }

  function bindMk() { const b = $('#mk-profile', app); if (b) b.addEventListener('click', function () { profileModal(); }); }
  function bindHome() {
    bindMk();
    const c = $('#checkin', app);
    if (c) c.addEventListener('click', function () {
      if (!st.get().profile) { needProfile(function () { doCheckin(); }); return; }
      doCheckin();
    });
    function doCheckin() {
      const btn = $('#checkin', app);
      const got = st.checkin();
      if (got) { SK.sfx.correct(); SK.coinFly(btn, got); }
      setTimeout(function () { render(viewHome()); bindHome(); refreshChrome(); }, got ? 900 : 0);
    }
  }
  function bindMe() {
    bindMk();
    const e = $('#edit-profile', app); if (e) e.addEventListener('click', function () { profileModal(); });
    const t = $('#tg-sound', app); if (t) t.addEventListener('click', function () { st.setSound(!st.get().sound); route(); });
    const r = $('#reset', app); if (r) r.addEventListener('click', function () {
      const m = SK.modal('<div class="confirm"><span class="gift-ic big tone-coral">' + I('trash', 34) + '</span><h2>기록을 모두 지울까요?</h2><p>달란트, 배지, 말씀 카드, 교환권, 내가 쓴 글이 이 기기에서 지워져요.</p><div class="row-btns"><button class="btn btn-line" data-close>취소</button><button class="btn btn-primary" id="do-reset">지우기</button></div></div>', { cls: 'modal-sm' });
      $('#do-reset', m.el).addEventListener('click', function () { st.reset(); m.close(); location.hash = '#/'; route(); });
    });
  }
  function bindGate() {
    const b = $('#enter-lounge', app);
    b.addEventListener('click', function () { st.setLounge(true); SK.sfx.correct(); route(); });
  }
  function bindAlbum() {
    $$('#yr-tabs button', app).forEach(function (b) { b.addEventListener('click', function () { SK.sfx.tap(); render(viewAlbum(b.dataset.y)); bindAlbum(); }); });
  }
  function bindAlbumDetail(id) {
    const a = (window.ALBUMS || []).find(function (x) { return x.id === id; });
    $$('.ph', app).forEach(function (b) { b.addEventListener('click', function () { lightbox(a, +b.dataset.i); }); });
  }
  function bindBoard() {
    let cat = 'all';
    $$('#cat-tabs button', app).forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.c; SK.sfx.tap(); render(viewBoard(cat, $('#b-q', app).value)); bindBoardAfter(cat); }); });
    bindSearch(cat);
  }
  function bindBoardAfter(cat) {
    $$('#cat-tabs button', app).forEach(function (b) { b.addEventListener('click', function () { SK.sfx.tap(); render(viewBoard(b.dataset.c, $('#b-q', app).value)); bindBoardAfter(b.dataset.c); }); });
    bindSearch(cat);
  }
  function bindSearch(cat) {
    const q = $('#b-q', app); let t = 0;
    q.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        const v = q.value, pos = q.selectionStart;
        render(viewBoard(cat, v)); bindBoardAfter(cat);
        const nq = $('#b-q', app); nq.focus(); nq.setSelectionRange(pos, pos);
      }, 250);
    });
  }
  function bindPost(id) {
    const like = $('#like', app);
    if (like) like.addEventListener('click', function () { const on = st.toggleLike(id); if (on) SK.sfx.coin(); render(viewPost(id)); bindPost(id); });
    const del = $('#del-post', app);
    if (del) del.addEventListener('click', function () { st.removePost(id); SK.toast(I('trash', 18) + '<span>글을 지웠어요.</span>'); location.hash = '#/board'; });
    const f = $('#cm-form', app);
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = $('#cm-name', app).value.trim(), text = $('#cm-text', app).value.trim();
      if (!name || !text) return;
      st.addComment(id, { author: name, text: text, date: new Date().toISOString() });
      SK.sfx.correct(); render(viewPost(id)); bindPost(id);
    });
  }

  /* 화면에 들어올 때 살짝 떠오르기 */
  let io = null;
  function reveal(instant) {
    const els = $$('.reveal', app);
    if (instant || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* 알림: 배지 · 단계 오름 */
  SK.bus.on('badge', function (b) {
    if (!b) return;
    setTimeout(function () { SK.toast('<span class="medal tone-' + b.tone + ' sm">' + I(b.icon, 18) + '</span><span><b>배지 획득! ' + b.name + '</b><small>' + b.desc + ' · +' + SK.rules.badge + '</small></span>', 'gold'); }, 300);
  });
  SK.bus.on('levelup', function (l) {
    setTimeout(function () {
      SK.sfx.win(); SK.celebrate(150);
      SK.modal('<div class="confirm lvup"><span class="lvup-ic">' + SK.levelSvg(l.lv, 96) + '</span><p class="eyebrow">LEVEL UP</p><h2>' + l.lv + '단계 「' + l.name + '」가 되었어요!</h2><p>' + l.desc + '</p><button class="btn btn-primary btn-block" data-close>계속하기</button></div>', { cls: 'modal-sm' });
    }, 900);
  });
  st.on(function () { refreshChrome(); });

  chrome();
  window.addEventListener('hashchange', route);
  route();
})();
