/* 아이콘·캐릭터·빛의 단계 그림 (모두 직접 그린 SVG) */
window.SK = window.SK || {};
(function () {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    play: '<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="18" cy="14" r="1.1" fill="currentColor" stroke="none"/>',
    gift: '<rect x="3" y="8" width="18" height="4.5" rx="1.2"/><path d="M12 8v13M19.5 12.5V20a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-7.5"/><path d="M7.6 8a2.6 2.6 0 1 1 0-5.2C10.2 2.8 12 8 12 8s1.8-5.2 4.4-5.2a2.6 2.6 0 1 1 0 5.2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15.5-5-5L5 21"/>',
    chat: '<path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.3-4.4A8.5 8.5 0 1 1 20.5 12z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.2a6.5 6.5 0 0 1 4 6.3"/>',
    star: '<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    heart: '<path d="M12 20.5s-7.6-4.6-9.3-9.3C1.5 7.9 3.7 4.5 7.1 4.5c2 0 3.4 1.1 4.9 3 1.5-1.9 2.9-3 4.9-3 3.4 0 5.6 3.4 4.4 6.7-1.7 4.7-9.3 9.3-9.3 9.3z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    mute: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    book: '<path d="M2.5 5.5h6a3.5 3.5 0 0 1 3.5 3.5v11.5a2.7 2.7 0 0 0-2.7-2.7H2.5z"/><path d="M21.5 5.5h-6A3.5 3.5 0 0 0 12 9v11.5a2.7 2.7 0 0 1 2.7-2.7h6.8z"/>',
    trophy: '<path d="M8 21h8M12 16.5V21M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5.5h3V7a3.5 3.5 0 0 1-3.5 3.5M7 5.5H4V7a3.5 3.5 0 0 0 3.5 3.5"/>',
    sparkle: '<path d="M12 2.5c.7 4.8 2.7 6.8 7.5 7.5-4.8.7-6.8 2.7-7.5 7.5-.7-4.8-2.7-6.8-7.5-7.5 4.8-.7 6.8-2.7 7.5-7.5z"/><path d="M19 15.5c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2z"/>',
    download: '<path d="M12 3.5v11.5M7 10l5 5 5-5M4.5 20.5h15"/>',
    trash: '<path d="M3.5 6.5h17M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14"/>',
    edit: '<path d="M4 20h4.2L19.5 8.7l-4.2-4.2L4 15.8z"/><path d="m13.6 6.2 4.2 4.2"/>',
    refresh: '<path d="M20 11.5a8 8 0 1 0-2.4 5.8"/><path d="M20.5 4.5v7h-7"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.8 3.2 7.8 7.5 9 4.3-1.2 7.5-4.2 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.3a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><path d="M12 17.4v.2"/>',
    crown: '<path d="M3 8.5l4.5 4L12 5.5l4.5 7 4.5-4-2 10.5H5z"/><path d="M5.5 21h13"/>',
    bolt: '<path d="M13 2.5 4.5 14h7l-1 7.5L19 10h-7z"/>',
    flame: '<path d="M12 21.5c3.9 0 6.8-2.7 6.8-6.6 0-3.1-1.9-5.5-3.9-7.5.2 2-.8 3.4-2.1 3.8C13.4 7.8 12.3 4.6 9.4 2.5c.2 3.4-1.7 5.7-3.3 7.7-1.1 1.5-1.1 3.3-1.1 4.8 0 3.8 3 6.5 7 6.5z"/>',
    ticket: '<path d="M3 8.5A2 2 0 0 0 5 6.5h14a2 2 0 0 0 2 2v1.8a1.7 1.7 0 0 0 0 3.4v1.8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-1.8a1.7 1.7 0 0 0 0-3.4z"/><path d="M14.5 7v10" stroke-dasharray="1.6 2"/>',
    church: '<path d="M12 2.5v4M10 4.5h4"/><path d="M5 21v-9.5l7-5 7 5V21"/><path d="M10 21v-3.5a2 2 0 0 1 4 0V21M3 21h18"/>',
    ark: '<path d="M2.5 14.5h19l-2.6 5.5H5.1z"/><path d="M5.5 14.5V10h13v4.5"/><path d="M8.5 10V7h7v3"/>',
    fish: '<path d="M3.5 12c3-4.3 6.8-6 10.6-6 3.2 0 5.6 2.4 7.1 6-1.5 3.6-3.9 6-7.1 6-3.8 0-7.6-1.7-10.6-6z"/><path d="M3.5 12 2 8.8M3.5 12 2 15.2"/><circle cx="16.3" cy="11" r="1" fill="currentColor" stroke="none"/>',
    cards: '<rect x="3" y="6.5" width="13" height="14.5" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V17"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    external: '<path d="M14 4h6v6M20 4l-8.5 8.5M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    youtube: '<rect x="2" y="5" width="20" height="14" rx="4.5"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/>',
    phone: '<path d="M5.5 3.5h3.6l1.8 4.6-2.3 1.4a11 11 0 0 0 5.9 5.9l1.4-2.3 4.6 1.8v3.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.7a2 2 0 0 1 2-2.2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    pencil: '<path d="M4 20l1.2-4.8L16 4.4l3.6 3.6L8.8 18.8z"/><path d="m13.6 6.8 3.6 3.6"/>',
    bookmark: '<path d="M6 3.5h12V21l-6-4.2L6 21z"/>',
    cookie: '<path d="M21 12.2A9 9 0 1 1 11.8 3a3 3 0 0 0 3.7 3.7 3 3 0 0 0 3.8 3.8 3 3 0 0 0 1.7 1.7z"/><circle cx="8.5" cy="9.5" r=".9" fill="currentColor"/><circle cx="14.5" cy="14.5" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/>',
    key: '<circle cx="8" cy="15" r="5"/><path d="m11.6 11.4 8.4-8.4M17 6l2.5 2.5M14.5 8.5 17 11"/>',
    sticker: '<path d="M15.5 3.5h-9a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h7l7-7v-7a3 3 0 0 0-3-3z"/><path d="M13.5 20.5V16a2.5 2.5 0 0 1 2.5-2.5h4.5"/><path d="M8.5 9.5h.01M13.5 9.5h.01M8.8 13.2a4 4 0 0 0 4.4 0"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.2 0-1 .8-1.8 1.8-1.8h2.1A4.3 4.3 0 0 0 21 10.7C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="10" cy="7.3" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="7.3" r="1.2" fill="currentColor" stroke="none"/>',
    shuffle: '<path d="M16 3.5h4.5V8M3.5 20.5 20.5 3.5M20.5 16v4.5H16M14.5 14.5l6 6M3.5 3.5l5 5"/>',
    bulb: '<path d="M9 18h6M10 21.5h4M12 2.5a6.8 6.8 0 0 0-4 12.3c.7.6 1 1.3 1 2.2h6c0-.9.3-1.6 1-2.2A6.8 6.8 0 0 0 12 2.5z"/>',
    logout: '<path d="M15 4h3.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5H15M10 16.5 14.5 12 10 7.5M14.5 12H3.5"/>',
    camera: '<path d="M4 7.5h3l1.6-2.5h6.8L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5z"/><circle cx="12" cy="13.5" r="3.6"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    quote: '<path d="M9.5 7.5H5.5v5h4v1.5a3 3 0 0 1-3 3M18.5 7.5h-4v5h4v1.5a3 3 0 0 1-3 3"/>'
  };

  SK.icon = function (name, size, cls) {
    const s = size || 20;
    return '<svg class="ic ' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.star) + '</svg>';
  };

  SK.coin = function (size) {
    const s = size || 20;
    return '<svg class="coin" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#E8961E"/><circle cx="12" cy="11.4" r="10" fill="#FFC23D"/><circle cx="12" cy="11.4" r="7.4" fill="#FFD66B" stroke="#F0A21F" stroke-width="1"/><path d="m12 6.6 1.45 3 3.3.45-2.4 2.3.58 3.25L12 14.05 9.07 15.6l.58-3.25-2.4-2.3 3.3-.45z" fill="#FFF6D8"/></svg>';
  };

  /* ---------- 캐릭터 (viewBox 120) ---------- */
  const lionMane = (function () {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      s += '<circle cx="' + (60 + 35 * Math.cos(a)).toFixed(1) + '" cy="' + (62 + 35 * Math.sin(a)).toFixed(1) + '" r="15"/>';
    }
    return s;
  })();
  const face = function (lx, rx, y, mouthY, cheekY) {
    return '<circle cx="' + lx + '" cy="' + y + '" r="3.8" fill="#1E2A60"/><circle cx="' + rx + '" cy="' + y + '" r="3.8" fill="#1E2A60"/>' +
      '<circle cx="' + (lx + 1.3) + '" cy="' + (y - 1.3) + '" r="1.2" fill="#fff"/><circle cx="' + (rx + 1.3) + '" cy="' + (y - 1.3) + '" r="1.2" fill="#fff"/>' +
      '<circle cx="' + (lx - 7) + '" cy="' + cheekY + '" r="5" fill="#FF9C8F" opacity=".55"/><circle cx="' + (rx + 7) + '" cy="' + cheekY + '" r="5" fill="#FF9C8F" opacity=".55"/>' +
      '<path d="M' + ((lx + rx) / 2 - 5) + ' ' + mouthY + 'q5 5 10 0" stroke="#1E2A60" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  };
  const AV = {
    lamb: { bg: '#DDF0FA', svg:
      '<g fill="#fff"><circle cx="36" cy="46" r="16"/><circle cx="60" cy="35" r="18"/><circle cx="84" cy="46" r="16"/><circle cx="30" cy="66" r="13"/><circle cx="90" cy="66" r="13"/></g>' +
      '<ellipse cx="21" cy="66" rx="12" ry="7" fill="#F0D2BC" transform="rotate(-24 21 66)"/><ellipse cx="99" cy="66" rx="12" ry="7" fill="#F0D2BC" transform="rotate(24 99 66)"/>' +
      '<ellipse cx="60" cy="71" rx="27" ry="29" fill="#FCEBDD"/>' + face(49, 71, 68, 80, 78) +
      '<g fill="#fff"><circle cx="47" cy="46" r="10"/><circle cx="60" cy="42" r="11"/><circle cx="73" cy="46" r="10"/></g>' },
    lion: { bg: '#FFF1CC', svg:
      '<g fill="#F5A524">' + lionMane + '</g><circle cx="38" cy="36" r="9" fill="#FFCF6E"/><circle cx="82" cy="36" r="9" fill="#FFCF6E"/>' +
      '<circle cx="60" cy="63" r="30" fill="#FFD27A"/><ellipse cx="60" cy="76" rx="13" ry="10" fill="#FFF0D2"/>' + face(48, 72, 58, 80, 70) +
      '<path d="M55 70h10l-5 5z" fill="#7A4A1E" stroke="#7A4A1E" stroke-width="2" stroke-linejoin="round"/>' },
    dove: { bg: '#DDF5EC', svg:
      '<path d="M18 74l-12-10 4 18z" fill="#fff"/><ellipse cx="54" cy="72" rx="34" ry="23" fill="#fff"/>' +
      '<path d="M30 66q18-20 38-2-18 12-38 2z" fill="#D9E8F4"/><circle cx="80" cy="50" r="17" fill="#fff"/>' +
      '<path d="M95 49l13 4-13 5z" fill="#F5A524" stroke="#F5A524" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="84" cy="46" r="3.6" fill="#1E2A60"/><circle cx="85.2" cy="44.8" r="1.1" fill="#fff"/><circle cx="89" cy="55" r="4" fill="#FF9C8F" opacity=".55"/>' +
      '<path d="M104 56q8 8 3 20" stroke="#4E9F6B" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="108" cy="64" rx="5" ry="2.6" fill="#6BC08A" transform="rotate(60 108 64)"/><ellipse cx="103" cy="72" rx="5" ry="2.6" fill="#6BC08A" transform="rotate(-30 103 72)"/>' },
    whale: { bg: '#E4ECFF', svg:
      '<path d="M60 30v-9M60 21q-6-8-12-4M60 21q6-8 12-4" stroke="#7CC4EA" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M12 72c0-21 21-36 48-36s48 15 48 36c0 15-15 25-48 25S12 87 12 72z" fill="#4AA8D8"/>' +
      '<path d="M12 72c11 5 24 7 48 7s37-2 48-7c0 15-15 25-48 25S12 87 12 72z" fill="#BFE3F5"/>' + face(46, 74, 62, 70, 70) },
    star: { bg: '#24306B', svg:
      '<g fill="#FFE7A3" opacity=".9"><circle cx="20" cy="24" r="1.6"/><circle cx="100" cy="20" r="1.8"/><circle cx="104" cy="92" r="1.4"/><circle cx="16" cy="96" r="1.4"/></g>' +
      '<path d="m60 14 13.2 26.8 29.6 4.3-21.4 20.9 5 29.5L60 81.6 33.6 95.5l5-29.5-21.4-20.9 29.6-4.3z" fill="#FFC940" stroke="#F5A524" stroke-width="3.5" stroke-linejoin="round"/>' + face(51, 69, 58, 67, 66) },
    fish: { bg: '#FFE6E1', svg:
      '<path d="M24 62 8 48v28z" fill="#FF6F5E" stroke="#FF6F5E" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M62 38q8-14 22-11-4 9-9 13z" fill="#FF6F5E"/>' +
      '<path d="M22 62c10-18 28-28 47-28 18 0 30 12 36 28-6 16-18 28-36 28-19 0-37-10-47-28z" fill="#FF8A7A"/>' +
      '<path d="M56 48q7 14 0 28M68 44q8 18 0 36" stroke="#FFB3A8" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="86" cy="56" r="4.6" fill="#1E2A60"/><circle cx="87.5" cy="54.5" r="1.4" fill="#fff"/><circle cx="90" cy="66" r="4.6" fill="#FF9C8F" opacity=".7"/>' +
      '<path d="M97 68q-3 4-8 3" stroke="#1E2A60" stroke-width="2.6" fill="none" stroke-linecap="round"/>' }
  };
  SK.avatarBg = function (id) { return (AV[id] || AV.lamb).bg; };
  SK.avatarSvg = function (id) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' + (AV[id] || AV.lamb).svg + '</svg>';
  };

  /* ---------- 빛의 단계 그림 (viewBox 48) ---------- */
  const LV = {
    1: '<path d="M24 7c3.2 6 9.5 9.4 9.5 17.6a9.5 9.5 0 0 1-19 0c0-5 3-7.4 4.2-11.4 1.9 2.8 3.3 4 5 4-.9-3.8-.8-6.6.3-10.2z" fill="#FFB020"/><path d="M24 22.5c2.1 3 4.2 4.2 4.2 8.1a4.2 4.2 0 0 1-8.4 0c0-2.2 1-3.3 2-5 .9.9 1.3 1.1 2.1 1.1-.1-1.4-.2-2.6.1-4.2z" fill="#FFE58F"/>',
    2: '<rect x="17" y="23" width="14" height="20" rx="3" fill="#fff" stroke="#1E2A60" stroke-width="2.4"/><path d="M24 20v3" stroke="#1E2A60" stroke-width="2.4" stroke-linecap="round"/><path d="M24 5c3.4 4.4 5.4 6.6 5.4 9.8a5.4 5.4 0 0 1-10.8 0c0-3.2 2-5.4 5.4-9.8z" fill="#FFB020"/><path d="M24 11.4c1.6 2 2.6 3.1 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.5 1-2.6 2.6-4.6z" fill="#FFE58F"/><path d="M17 30h14" stroke="#E8EEF8" stroke-width="2"/>',
    3: '<path d="M18 10h12M24 5.5V10M15.5 42.5h17" stroke="#1E2A60" stroke-width="2.6" stroke-linecap="round"/><rect x="13.5" y="13" width="21" height="27" rx="6" fill="#FFF1C2" stroke="#1E2A60" stroke-width="2.6"/><path d="M24 18.5c3.4 4.3 5.3 6.5 5.3 9.7a5.3 5.3 0 0 1-10.6 0c0-3.2 1.9-5.4 5.3-9.7z" fill="#FFB020"/><path d="M24 24.5c1.5 1.9 2.4 3 2.4 4.4a2.4 2.4 0 0 1-4.8 0c0-1.4.9-2.5 2.4-4.4z" fill="#FFE58F"/>',
    4: '<path d="M30.5 11.5 45 5.5v14zM17.5 11.5 3 5.5v14z" fill="#FFE58F" opacity=".9"/><path d="M19 17h10l3.2 26H15.8z" fill="#fff" stroke="#1E2A60" stroke-width="2.4" stroke-linejoin="round"/><path d="M17.5 27.5h13M16.6 35.5h14.8" stroke="#E5533D" stroke-width="4"/><rect x="18.5" y="9" width="11" height="8" rx="2" fill="#FFC940" stroke="#1E2A60" stroke-width="2.4"/><path d="M24 4.5V9" stroke="#1E2A60" stroke-width="2.4" stroke-linecap="round"/>',
    5: '<g stroke="#FFB020" stroke-width="3" stroke-linecap="round"><path d="M24 3v5.5M24 39.5V45M3 24h5.5M39.5 24H45M9.2 9.2l3.9 3.9M34.9 34.9l3.9 3.9M9.2 38.8l3.9-3.9M34.9 13.1l3.9-3.9"/></g><circle cx="24" cy="24" r="11" fill="#FFC940"/><circle cx="24" cy="24" r="11" fill="none" stroke="#F5A524" stroke-width="2"/><path d="m24 16.5 2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#fff"/>'
  };
  SK.levelSvg = function (lv, size) {
    const s = size || 40;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48" aria-hidden="true">' + (LV[lv] || LV[1]) + '</svg>';
  };
})();
