/* صلاتي — كتاب الشهر: يُنشئ PDF مزخرفاً بغلاف فاخر وتوقيعات الإدارة */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const H = () => SL._h || {}, K = () => SL._k || {};
  const W = 1050, HT = 1485, G = '#d8b45a', G2 = '#f3d98b', DK = '#06231b', DK2 = '#0f4a39', CR = '#fffdf5', GR = '#0f5a46', INK = '#2f2e25';
  const FONT = `'Tajawal','Segoe UI',Tahoma,sans-serif`, AM = `'Amiri Quran','Amiri',serif`;
  const RARN = ['برونزي', 'فضي', 'ذهبي', 'زمردي', 'ماسي', 'أسطوري'];
  const PN = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  const B = { ym: null, busy: false };
  const ymList = () => { const o = [], h = H(), d = new Date(); d.setDate(1); for (let i = 0; i < 6; i++) { o.push(h.ymOf(new Date(d.getFullYear(), d.getMonth() - i, 1))); } return o; };

  /* ---------- أدوات الرسم ---------- */
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = HT; return c; };
  const T = (x, s, px, py, font, col, al = 'center') => { x.font = font; x.fillStyle = col; x.textAlign = al; x.direction = 'rtl'; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); };
  const rr = (x, a, b, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); };
  const star = (x, cx, cy, r, rot = 0) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = rot + i * Math.PI / 8, q = i % 2 ? r * .62 : r; x[i ? 'lineTo' : 'moveTo'](cx + q * Math.cos(a), cy + q * Math.sin(a)); } x.closePath(); };
  const pattern = (x, col, alpha, size, w = W, h = HT) => { x.save(); x.globalAlpha = alpha; x.strokeStyle = col; x.lineWidth = 1.6; for (let j = 0, y = 0; y < h + size; j++, y += size / 2) for (let i = 0, a = (j % 2) * size / 2; a < w + size; i++, a += size) { star(x, a, y, size * .36); x.stroke(); } x.restore(); };
  const orn = (x, cx, y, w, col) => { x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - w / 2, y); x.lineTo(cx - 26, y); x.moveTo(cx + 26, y); x.lineTo(cx + w / 2, y); x.stroke(); star(x, cx, y, 17, Math.PI / 8); x.fill(); x.restore(); };
  const lines = (x, s, maxW) => { const w = String(s).split(/\s+/), L = []; let cur = ''; w.forEach(t => { const n = cur ? cur + ' ' + t : t; if (x.measureText(n).width > maxW && cur) { L.push(cur); cur = t; } else cur = n; }); if (cur) L.push(cur); return L; };
  const fit = (x, s, cx, y, size, wt, col, maxW, fam = FONT) => { let z = size; do { x.font = `${wt} ${z}px ${fam}`; z -= 2; } while (x.measureText(s).width > maxW && z > 18); T(x, s, cx, y, x.font, col); };

  const base = (title, sub) => {
    const c = mk(), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, W, HT); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#f6ecca'); x.fillStyle = g; x.fillRect(0, 0, W, HT);
    pattern(x, '#b8902f', .07, 120);
    x.strokeStyle = '#b8902f'; x.lineWidth = 9; x.strokeRect(30, 30, W - 60, HT - 60); x.lineWidth = 2; x.strokeRect(52, 52, W - 104, HT - 104);
    [[52, 52], [W - 52, 52], [52, HT - 52], [W - 52, HT - 52]].forEach(([a, b]) => { x.fillStyle = '#b8902f'; star(x, a, b, 26); x.fill(); x.fillStyle = CR; star(x, a, b, 11); x.fill(); });
    if (title) { T(x, title, W / 2, 175, `800 68px ${FONT}`, GR); orn(x, W / 2, 212, 560, G); if (sub) T(x, sub, W / 2, 262, `500 28px ${FONT}`, '#6b6a5a'); }
    return { c, x };
  };

  /* ---------- الغلاف ---------- */
  const cover = async (o) => {
    const h = H(), c = mk(), x = c.getContext('2d'); let g = x.createLinearGradient(0, 0, 0, HT); g.addColorStop(0, '#04190f'); g.addColorStop(.5, DK2); g.addColorStop(1, '#04190f'); x.fillStyle = g; x.fillRect(0, 0, W, HT);
    pattern(x, G, .1, 110);
    x.strokeStyle = G; x.lineWidth = 10; x.strokeRect(28, 28, W - 56, HT - 56); x.lineWidth = 2.5; x.strokeRect(50, 50, W - 100, HT - 100);
    [[50, 50], [W - 50, 50], [50, HT - 50], [W - 50, HT - 50]].forEach(([a, b]) => { x.fillStyle = G; star(x, a, b, 30); x.fill(); x.fillStyle = DK; star(x, a, b, 13); x.fill(); });
    await h.drawLogo(x, W / 2, 140, 118, o.noLogo); T(x, 'مبادرة أشبال الفجر', W / 2, 252, `800 44px ${FONT}`, G2);
    // المحراب مع شروق الفجر
    const L = 205, R = 845, Bt = 1000, Sh = 560, Ap = 320, cx = W / 2;
    const arch = () => { x.beginPath(); x.moveTo(L, Bt); x.lineTo(L, Sh); x.quadraticCurveTo(L, Sh - 150, cx, Ap); x.quadraticCurveTo(R, Sh - 150, R, Sh); x.lineTo(R, Bt); x.closePath(); };
    x.save(); arch(); x.clip();
    g = x.createRadialGradient(cx, Bt - 20, 20, cx, Bt - 20, 780); g.addColorStop(0, '#fff2bf'); g.addColorStop(.18, '#f7b84b'); g.addColorStop(.42, '#d8683f'); g.addColorStop(.7, '#4b2a66'); g.addColorStop(1, '#0b2147'); x.fillStyle = g; x.fillRect(L, Ap - 20, R - L, Bt - Ap + 40);
    let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,255,255,${.25 + rnd() * .6})`; const a = L + 30 + rnd() * (R - L - 60), b = Ap + 30 + rnd() * 360; x.beginPath(); x.arc(a, b, .8 + rnd() * 2.2, 0, 7); x.fill(); }
    x.fillStyle = G2; x.shadowColor = G2; x.shadowBlur = 24; x.beginPath(); x.arc(cx + 120, 470, 40, 0, 7); x.fill(); x.fillStyle = '#0b2147'; x.shadowBlur = 0; x.beginPath(); x.arc(cx + 138, 458, 36, 0, 7); x.fill();
    x.fillStyle = DK; // مآذن وقباب
    const rect = (a, b, w, hh) => x.fillRect(a, b, w, hh), dome = (a, b, r) => { x.beginPath(); x.arc(a, b, r, Math.PI, 0); x.fill(); rect(a - r * .08, b - r - 30, r * .16, 30); };
    rect(L, 925, R - L, 80); dome(cx, 925, 110); rect(cx - 110, 925 - 6, 220, 8); dome(cx - 200, 925, 52); dome(cx + 200, 925, 52);
    [[L + 52, 150], [R - 74, 150]].forEach(([a, hh]) => { rect(a, 925 - 190, 24, 190); x.beginPath(); x.moveTo(a - 6, 925 - 190); x.lineTo(a + 12, 925 - 250); x.lineTo(a + 30, 925 - 190); x.fill(); rect(a - 6, 925 - 150, 36, 10); });
    x.fillStyle = '#f7d36b'; for (let i = 0; i < 9; i++) { x.fillRect(cx - 88 + i * 22, 905, 8, 16); }
    x.restore();
    x.lineJoin = 'round'; x.strokeStyle = G; x.lineWidth = 12; arch(); x.stroke(); x.lineWidth = 3; x.save(); x.translate(cx, Bt); x.scale(1.06, 1.045); x.translate(-cx, -Bt); arch(); x.stroke(); x.restore();
    T(x, 'كتاب إنجازاتي', cx, 1118, `800 118px ${FONT}`, G2); orn(x, cx, 1158, 640, G);
    g = x.createLinearGradient(0, 1190, 0, 1290); g.addColorStop(0, '#f6dc8f'); g.addColorStop(1, '#c4a04a'); x.fillStyle = g; rr(x, 140, 1188, W - 280, 112, 56); x.fill(); x.strokeStyle = '#7a5b10'; x.lineWidth = 3; rr(x, 150, 1198, W - 300, 92, 46); x.stroke();
    fit(x, o.name, cx, 1268, 70, 800, DK, W - 400);
    T(x, `شهر ${h.ymName(o.ym)}`, cx, 1366, `600 46px ${FONT}`, '#fff');
    T(x, 'صلاتي  ·  كفر الحمادية', cx, 1424, `500 28px ${FONT}`, 'rgba(243,217,139,.85)');
    return c;
  };

  /* ---------- الصفحات ---------- */
  const dedication = (o) => {
    const c = mk(), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, HT); g.addColorStop(0, DK); g.addColorStop(1, '#0a3a2c'); x.fillStyle = g; x.fillRect(0, 0, W, HT); pattern(x, G, .08, 120);
    x.strokeStyle = G; x.lineWidth = 3; x.strokeRect(60, 60, W - 120, HT - 120); star(x, W / 2, 190, 52); x.fillStyle = G; x.fill();
    x.font = `700 62px ${AM}`; const A = lines(x, 'وَقُرْآنَ الْفَجْرِ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا', 800); A.forEach((l, i) => T(x, l, W / 2, 420 + i * 104, `700 66px ${AM}`, G2));
    T(x, '﴿ سورة الإسراء · ٧٨ ﴾', W / 2, 420 + A.length * 104 + 20, `500 30px ${FONT}`, 'rgba(255,255,255,.7)'); orn(x, W / 2, 690, 560, G);
    T(x, 'إهداء', W / 2, 790, `800 56px ${FONT}`, G2);
    fit(x, `إلى الشبل ${o.name}`, W / 2, 880, 56, 800, '#fff', 820);
    x.font = `500 36px ${FONT}`; lines(x, `هذا الكتاب يحفظ لك أجمل ما أنجزته في شهر ${o.ymn}. احتفظ به، فكل صفحة فيه خطوة صدق بينك وبين الله، وكل فجرٍ استيقظت له بذرة خير ستراها يوماً شجرةً وارفة.`, 790).forEach((l, i) => T(x, l, W / 2, 970 + i * 64, `500 36px ${FONT}`, 'rgba(255,255,255,.88)'));
    T(x, 'مبادرة أشبال الفجر', W / 2, HT - 130, `800 38px ${FONT}`, G2); return c;
  };
  const tile = (x, cx, cy, w, hh, v, l, col = GR) => { x.fillStyle = 'rgba(15,90,70,.07)'; x.strokeStyle = '#b8902f'; x.lineWidth = 2; rr(x, cx - w / 2, cy, w, hh, 24); x.fill(); x.stroke(); T(x, v, cx, cy + hh * .52, `800 ${Math.round(hh * .38)}px ${FONT}`, '#9a7418'); T(x, l, cx, cy + hh * .85, `600 ${Math.round(hh * .17)}px ${FONT}`, col); };
  const pCard = async (o) => {
    const h = H(), { c, x } = base('بطاقتي', 'من هو الشبل؟'), L = o.L;
    const av = await h.avatarCanvas(o.sid, 360); x.save(); x.beginPath(); x.arc(W / 2, 470, 170, 0, 7); x.clip(); x.drawImage(av, W / 2 - 170, 300, 340, 340); x.restore(); x.strokeStyle = G; x.lineWidth = 12; x.beginPath(); x.arc(W / 2, 470, 176, 0, 7); x.stroke();
    fit(x, o.name, W / 2, 725, 76, 800, GR, 820); if (o.founder) { x.fillStyle = '#f3d98b'; rr(x, W / 2 - 170, 748, 340, 52, 26); x.fill(); T(x, '⭐ ' + o.founder, W / 2, 785, `800 28px ${FONT}`, '#3b2a00'); }
    T(x, `${L.rk.r[2]} ${L.rk.r[1]}  ·  ${o.title}`, W / 2, 850, `700 38px ${FONT}`, '#9a7418');
    const t = [[N(L.m.fajrTotal || 0), 'أيام الفجر في المجموع'], [N(L.m.fajrStreak || 0), 'أطول فجر متصل'], [N(L.list.length), 'وسام حصلت عليه'], [N(o.sb), 'صحابي في ألبومي'], [N(Math.round(L.m.points || 0)), 'نقطة'], [N(L.m.active || 0), 'يوم نشاط']];
    t.forEach((a, i) => tile(x, W / 2 + (i % 2 ? -235 : 235), 900 + Math.floor(i / 2) * 150, 440, 124, a[0], a[1])); return c;
  };
  const pMonth = (o) => {
    const { c, x } = base('إنجاز الشهر', o.ymn), s = o.s, cx = W / 2;
    x.lineWidth = 36; x.strokeStyle = 'rgba(15,90,70,.14)'; x.beginPath(); x.arc(cx, 440, 150, 0, 7); x.stroke(); x.strokeStyle = '#0f766e'; x.lineCap = 'round'; x.beginPath(); x.arc(cx, 440, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.005, s.fajrPct / 100)); x.stroke();
    T(x, N(s.fajrPct) + '٪', cx, 465, `800 82px ${FONT}`, GR); T(x, 'التزامي بالفجر', cx, 650, `700 34px ${FONT}`, '#9a7418');
    const t = [[`${N(s.fajrTotal)} / ${N(s.elapsed)}`, 'أيام الفجر'], [N(s.fajrStreak), 'أطول فجر متصل'], [N(s.prayers), 'عدد الصلوات'], [N(s.pages), 'صفحات القرآن'], [N(s.dhikr), 'التسبيحات'], [N(s.wird), 'أيام الورد']];
    t.forEach((a, i) => tile(x, cx + (i % 2 ? -235 : 235), 690 + Math.floor(i / 2) * 140, 440, 118, a[0], a[1]));
    T(x, 'صلواتي هذا الشهر', cx, 1160, `800 36px ${FONT}`, GR);
    PN.forEach((p, i) => { const y = 1190 + i * 34, w = 520, v = o.cnt[p[0]] || 0; T(x, p[1], W - 150, y + 20, `700 24px ${FONT}`, INK, 'right'); x.fillStyle = 'rgba(15,90,70,.12)'; rr(x, 300, y, w, 22, 11); x.fill(); x.fillStyle = i === 0 ? '#d8a21c' : '#0f766e'; rr(x, 300, y, Math.max(12, w * Math.min(1, v / Math.max(1, s.elapsed))), 22, 11); x.fill(); T(x, N(v), 270, y + 20, `700 24px ${FONT}`, '#9a7418', 'right'); }); return c;
  };
  const pCal = (o) => {
    const { c, x } = base('تقويم الفجر', `${o.ymn} — الأيام الخضراء استيقظت فيها للفجر`), [y, m] = o.ym.split('-').map(Number), dim = new Date(y, m, 0).getDate(), cell = 112, left = (W - cell * 7) / 2, top = 410, ds = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'], tk = SL.dkey();
    ds.forEach((d, i) => T(x, d, left + cell * 7 - (i + .5) * cell, top - 22, `700 22px ${FONT}`, GR));
    const off = (new Date(y, m - 1, 1).getDay() + 1) % 7; let on = 0;
    for (let d = 1; d <= dim; d++) { const k = o.ym + '-' + String(d).padStart(2, '0'), idx = off + d - 1, col = idx % 7, row = Math.floor(idx / 7), px = left + cell * 7 - (col + 1) * cell + 6, py = top + row * cell + 6, ok = !!(o.days[k] || {}).fajr, fut = k > tk;
      if (ok) on++; x.fillStyle = ok ? '#0f766e' : fut ? 'rgba(0,0,0,.04)' : 'rgba(184,144,47,.16)'; rr(x, px, py, cell - 12, cell - 12, 20); x.fill();
      T(x, N(d), px + (cell - 12) / 2, py + 44, `800 34px ${FONT}`, ok ? '#fff' : fut ? '#b9b49c' : '#7a6a3a'); if (ok) T(x, '🌅', px + (cell - 12) / 2, py + 84, `30px ${FONT}`, '#fff'); }
    T(x, `${N(on)} يوم فجر من ${N(o.s.elapsed)}`, W / 2, 1290, `800 44px ${FONT}`, '#9a7418'); T(x, 'ما شاء الله — ثبّتك الله على الفجر', W / 2, 1350, `500 30px ${FONT}`, '#6b6a5a'); return c;
  };
  const pBadges = (o) => {
    const { c, x } = base('أوسمتي', `${N(o.L.list.length)} وسام من ${N(SL.badgeTotal())}`), h = H(), L = o.L.list.slice().sort((a, b) => b.r - a.r || (b.t || 0) - (a.t || 0)).slice(0, 12);
    if (!L.length) { T(x, 'ابدأ بالفجر لتحصل على أول وسام 🐣', W / 2, 700, `700 40px ${FONT}`, GR); return c; }
    L.forEach((b, i) => { const cx = W - 200 - (i % 3) * 325 + 0, cy = 400 + Math.floor(i / 3) * 255, col = h.rarCol(b.r)[1]; x.fillStyle = CR; x.strokeStyle = col; x.lineWidth = 9; x.beginPath(); x.arc(cx, cy, 66, 0, 7); x.fill(); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 78, 0, 7); x.stroke();
      T(x, b.i, cx, cy + 20, `62px ${FONT}`, '#000'); x.font = `700 23px ${FONT}`; lines(x, b.title, 290).slice(0, 2).forEach((l, j) => T(x, l, cx, cy + 112 + j * 28, `700 23px ${FONT}`, INK)); T(x, RARN[b.r], cx, cy + 172, `600 20px ${FONT}`, col); }); return c;
  };
  // قوائم متعددة الصفحات (تعلّمت / أسئلتي)
  const listPages = (title, sub, items, empty, o) => {
    const out = []; let pg = null, y = 0;
    const open = () => { pg = base(title + (out.length ? ' (تابع)' : ''), out.length ? '' : sub); y = out.length ? 250 : 310; out.push(pg.c); };
    const probe = base('', '').x; probe.font = `600 32px ${FONT}`;
    if (!items.length) { open(); const x = pg.x; x.fillStyle = '#6b6a5a'; T(x, empty, W / 2, 360, `600 34px ${FONT}`, '#6b6a5a'); for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(184,144,47,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(130, 470 + i * 78); x.lineTo(W - 130, 470 + i * 78); x.stroke(); } return out; }
    items.forEach(it => {
      probe.font = `600 32px ${FONT}`; const bl = it.b.map(b => ({ b, ln: lines(probe, b.t, 770) })), hh = 70 + bl.reduce((s, q) => s + q.ln.length * 46 + 14, 0);
      if (!pg || y + hh > HT - 140) open(); const x = pg.x;
      x.fillStyle = 'rgba(15,90,70,.06)'; x.strokeStyle = 'rgba(184,144,47,.7)'; x.lineWidth = 2; rr(x, 105, y, W - 210, hh - 14, 22); x.fill(); x.stroke();
      x.fillStyle = G; rr(x, W - 105 - 150, y + 14, 140, 38, 19); x.fill(); T(x, it.h, W - 105 - 80, y + 41, `800 24px ${FONT}`, DK);
      let yy = y + 78; bl.forEach(q => { q.ln.forEach((l, i) => T(x, l, W - 140, yy + i * 46, `${q.b.w || 600} 32px ${FONT}`, q.b.c || INK, 'right')); yy += q.ln.length * 46 + 14; });
      y += hh + 6;
    }); return out;
  };
  const pCert = async (o) => {
    const { c, x } = base('شهادات التقدير', 'تكريم من إدارة المبادرة');
    o.certs.slice(0, 3).forEach((e, i) => { const y = 340 + i * 330; x.fillStyle = 'rgba(216,180,90,.18)'; x.strokeStyle = '#b8902f'; x.lineWidth = 4; rr(x, 110, y, W - 220, 280, 30); x.fill(); x.stroke(); T(x, ['', '🥇', '🥈', '🥉'][e.rank] || '🏅', W - 240, y + 170, `130px ${FONT}`, '#000');
      T(x, `المركز ${['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'][e.rank] || N(e.rank)} في ترتيب الشهر`, 480, y + 120, `800 44px ${FONT}`, GR); T(x, `${N(e.fajrStreak)} يوم فجر متصل`, 480, y + 190, `600 34px ${FONT}`, '#9a7418'); }); return c;
  };
  const pSign = async (o) => {
    const h = H(), { c, x } = base('اعتماد الكتاب', 'صدر عن إدارة مبادرة أشبال الفجر'), sg = h.signCfg();
    x.font = `500 34px ${FONT}`; lines(x, `تشهد إدارة مبادرة أشبال الفجر بأن الشبل ${o.name} أنجز ما وُثّق في هذا الكتاب خلال شهر ${o.ymn}، سائلين الله أن يتقبّل منه ويثبّته ويبارك في عمره وعلمه.`, 780).forEach((l, i) => T(x, l, W / 2, 380 + i * 62, `500 34px ${FONT}`, INK));
    await h.drawLogo(x, W / 2, 790, 210, o.noLogo); x.strokeStyle = G; x.lineWidth = 3; x.setLineDash([10, 10]); x.beginPath(); x.arc(W / 2, 790, 126, 0, 7); x.stroke(); x.setLineDash([]); T(x, 'ختم المبادرة', W / 2, 960, `700 28px ${FONT}`, '#9a7418');
    x.save(); x.translate(0, 200); await h.drawSign(x, W - 290, sg.gm, 'المدير العام'); await h.drawSign(x, 290, sg.ex, 'المدير التنفيذي'); x.restore();
    T(x, `صدر بتاريخ ${new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}`, W / 2, 1320, `600 28px ${FONT}`, '#6b6a5a'); return c;
  };
  const back = async (o) => {
    const h = H(), c = mk(), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, HT); g.addColorStop(0, '#04190f'); g.addColorStop(1, DK2); x.fillStyle = g; x.fillRect(0, 0, W, HT); pattern(x, G, .1, 110);
    x.strokeStyle = G; x.lineWidth = 8; x.strokeRect(40, 40, W - 80, HT - 80); await h.drawLogo(x, W / 2, 420, 220, o.noLogo);
    x.font = `700 64px ${AM}`; T(x, 'وَقُل رَّبِّ زِدْنِي عِلْمًا', W / 2, 760, `700 70px ${AM}`, G2); T(x, '﴿ سورة طه · ١١٤ ﴾', W / 2, 830, `500 28px ${FONT}`, 'rgba(255,255,255,.65)'); orn(x, W / 2, 900, 520, G);
    T(x, 'مبادرة أشبال الفجر', W / 2, 1010, `800 54px ${FONT}`, '#fff'); T(x, 'كفر الحمادية — للأعمار من ٧ إلى ١٦ سنة', W / 2, 1075, `500 30px ${FONT}`, 'rgba(255,255,255,.8)'); T(x, 'صُنع بحبّ في تطبيق «صلاتي»', W / 2, 1380, `600 28px ${FONT}`, 'rgba(243,217,139,.85)'); return c;
  };
  const footer = (c, i, n) => { const x = c.getContext('2d'); x.strokeStyle = 'rgba(184,144,47,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(140, HT - 112); x.lineTo(W - 140, HT - 112); x.stroke(); T(x, 'مبادرة أشبال الفجر · صلاتي', W / 2 + 190, HT - 76, `600 22px ${FONT}`, '#8a7a4a'); x.direction = 'ltr'; T(x, `${i} / ${n}`, 160, HT - 76, `600 22px ${FONT}`, '#8a7a4a'); x.direction = 'rtl'; };

  /* ---------- PDF ---------- */
  const jpeg = c => new Promise((res, rej) => c.toBlob(b => b ? b.arrayBuffer().then(a => res(new Uint8Array(a))) : rej(new Error('jpeg')), 'image/jpeg', .9));
  const mkPdf = (imgs, pw) => {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0; const push = u => { parts.push(u); len += u.length; }, str = s => push(enc.encode(s));
    const PW = pw || 420, PH = Math.round(PW * HT / W), n = imgs.length; str('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const begin = i => { offs[i] = len; str(`${i} 0 obj\n`); };
    begin(1); str('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    begin(2); str(`<< /Type /Pages /Count ${n} /Kids [${imgs.map((_, i) => `${5 + i * 3} 0 R`).join(' ')}] >>\nendobj\n`);
    imgs.forEach((d, i) => {
      const a = 3 + i * 3, b = a + 1, p = a + 2, cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
      begin(a); str(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${HT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${d.length} >>\nstream\n`); push(d); str('\nendstream\nendobj\n');
      begin(b); str(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
      begin(p); str(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${a} 0 R >> >> /Contents ${b} 0 R >>\nendobj\n`);
    });
    const xr = len, tot = 3 + n * 3; str(`xref\n0 ${tot}\n0000000000 65535 f \n`); for (let i = 1; i < tot; i++) str(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    str(`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
  };

  /* ---------- التجميع ---------- */
  const gather = ym => {
    const h = H(), me = SL.me, s = h.myMonth(ym), { days } = h.myData(), L = SL.honorLife() || { m: {}, list: [], rk: { r: [0, 'شبل', '🐣'] } }, [y, m] = ym.split('-').map(Number), cnt = {};
    PN.forEach(p => { cnt[p[0]] = 0; }); for (const d in days) if (d.startsWith(ym)) PN.forEach(p => { if ((days[d] || {})[p[0]]) cnt[p[0]]++; });
    const learn = K().learnAll ? K().learnAll() : {}, ln = Object.keys(learn).filter(d => d.startsWith(ym)).sort().map(d => ({ h: SL.fmtShort(d), b: [{ t: learn[d], c: INK }] }));
    const qa = (K().qaMine ? K().qaMine() : []).filter(r => SL.dkey(new Date(r.ts)).startsWith(ym)).reverse().map(r => ({ h: SL.fmtShort(SL.dkey(new Date(r.ts))), b: [{ t: 'س: ' + r.q, w: 800, c: GR }].concat(r.a ? [{ t: 'ج: ' + r.a + ' — ' + (r.by || 'المدرس'), c: INK }] : [{ t: 'في انتظار الإجابة…', c: '#8a7a4a' }]) }));
    const certs = (h.tops() || []).filter(t => t.ym === ym).map(t => (t.list || []).find(e => e.sid === me.sid)).filter(Boolean);
    const T0 = L.m.fajrTotal || 0, ttl = T0 >= 100 ? 'بطل الفجر' : T0 >= 40 ? 'سيف الفجر' : T0 >= 30 ? 'أسد الفجر' : T0 >= 7 ? 'فارس الفجر' : 'شبل الفجر', f = SL.founderOf ? SL.founderOf(me.sid) : null;
    return { ym, ymn: h.ymName(ym), name: me.name, sid: me.sid, s, days, L, cnt, ln, qa, certs, title: ttl, sb: Math.min((SL.SAHABA || []).length, Math.floor(T0 / 3)), founder: f && f.t };
  };
  const build = async (ym, noLogo) => {
    const h = H(); await h.fonts(); try { await Promise.all([document.fonts.load('700 40px "Amiri Quran"'), document.fonts.load('700 30px Tajawal')]); } catch (e) { }
    const o = Object.assign(gather(ym), { noLogo }), pages = [], step = (t) => ui.toast(t, 1200);
    const inner = [];
    step('📘 رسم الغلاف…'); const cv = await cover(o); const ded = dedication(o);
    inner.push(await pCard(o), pMonth(o), pCal(o), pBadges(o));
    listPages('تعلّمت هذا الشهر', 'ما دوّنته في دفتري', o.ln, 'لم تدوّن شيئاً هذا الشهر — ابدأ من غدٍ بإذن الله', o).forEach(c => inner.push(c));
    listPages('أسئلتي وأجوبتها', 'ما سألت عنه وما أُجيب به', o.qa, 'لم تسأل هذا الشهر — اسأل عن أي شيء يخطر ببالك', o).forEach(c => inner.push(c));
    if (o.certs.length) inner.push(await pCert(o)); inner.push(await pSign(o));
    inner.forEach((c, i) => footer(c, i + 1, inner.length));
    const bk = await back(o), all = [cv, ded].concat(inner, [bk]), jp = [];
    for (let i = 0; i < all.length; i++) { jp.push(await jpeg(all[i])); all[i].width = 1; }
    return { blob: mkPdf(jp), cover: jp[0], n: all.length };
  };

  SL.bookBlock = () => {
    const h = H(), yl = ymList(); B.ym = B.ym || yl[0];
    return `<div class="card"><h3 style="margin:0 0 6px">📘 كتاب إنجازاتي</h3><div class="hint">كتاب PDF مزخرف بغلاف فاخر: بطاقتك، إنجاز الشهر، تقويم الفجر، أوسمتك، ما تعلّمته، أسئلتك، وتوقيعات الإدارة. اطبعه واحتفظ به!</div>
      <div class="col" style="margin-top:8px"><select id="kBm" class="inp">${yl.map(y => `<option value="${y}" ${y === B.ym ? 'selected' : ''}>${h.ymName(y)}</option>`).join('')}</select><button class="btn" data-act="kBook">📘 جهّز كتابي (PDF)</button></div></div>`;
  };
  SL.act.kBook = async () => {
    if (B.busy) return; const h = H(); B.ym = ($('#kBm') || {}).value || B.ym; B.busy = true; ui.toast('جارٍ تجهيز كتابك… قد يستغرق دقيقة ⏳', 4000);
    try {
      let r; try { r = await build(B.ym, false); } catch (e) { console.warn('book', e); r = await build(B.ym, true); }
      const url = URL.createObjectURL(r.blob), cu = URL.createObjectURL(new Blob([r.cover], { type: 'image/jpeg' })), fn = `ashbal-book-${B.ym}.pdf`;
      ui.sheet(`<h2 style="margin:0 0 8px;text-align:center;font-size:18px">📘 كتابك جاهز (${N(r.n)} صفحة)</h2><img src="${cu}" alt="" style="width:62%;display:block;margin:0 auto;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.35)"><div class="row" style="margin-top:12px;gap:8px"><a class="btn grow" href="${url}" download="${fn}" style="text-align:center;text-decoration:none">⬇️ تحميل PDF</a><a class="btn sec grow" href="${url}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">👁️ فتح / طباعة</a></div><button class="btn sec block" style="margin-top:8px" data-act="closeSheet">إغلاق</button>`);
      try { SL.event && SL.event('print', `📘 ${SL.me.name} أصدر كتاب إنجازاته لشهر ${h.ymName(B.ym)}`, 'bk_' + SL.me.sid + '_' + B.ym); } catch (e) { }
    } catch (e) { console.warn('book fail', e); ui.toast('تعذّر تجهيز الكتاب — جرّب مرة أخرى'); }
    B.busy = false;
  };
  SL._b = { build, gather, mkPdf };
})(window.SL);
