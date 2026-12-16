/* صلاتي — الأوسمة والرتب + البروفايل والإطارات + الخلفيات + الشهادات الشهرية + التقارير */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isStaff = () => SL.isStaff && SL.isStaff();
  const FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const ymOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const ymName = ym => { const [y, m] = ym.split('-'); return MONTHS[+m - 1] + ' ' + N(y); };
  const prevYm = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return ymOf(d); };
  const saveLS = (k, v) => { try { localStorage.setItem('salaty.h.' + k, JSON.stringify(v)); } catch (e) { } };
  const loadLS = (k, d) => { try { const v = localStorage.getItem('salaty.h.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };

  /* ================= الأوسمة والرتب ================= */
  const R = (a, b, s = 1) => { const o = []; for (let i = a; i <= b; i += s) o.push(i); return o; };
  const RAR = [['برونزي', '#cd7f32'], ['فضي', '#c4ccd4'], ['ذهبي', '#f5c542'], ['زمردي', '#2ecc71'], ['ماسي', '#4fd1ff'], ['أسطوري', '#c77dff']];
  const rarOf = (i, n) => { const f = i / Math.max(1, n - 1); return f < .2 ? 0 : f < .4 ? 1 : f < .6 ? 2 : f < .78 ? 3 : f < .92 ? 4 : 5; };
  const DH = [].concat(R(100, 1000, 100), R(1500, 10000, 500), R(15000, 100000, 5000), R(150000, 1000000, 50000));
  const CATS = [
    { id: 'fs', n: 'فجر متصل', i: '🌅', m: 'fajrStreak', T: R(1, 365), f: t => `فجر ${N(t)} يوم متصل` },
    { id: 'ft', n: 'أيام الفجر', i: '🕌', m: 'fajrTotal', T: [1, 2, 3, 5, 7, 10, 14, 20, 30, 40, 50, 60, 75, 90, 100, 120, 150, 180, 200, 250, 300, 365, 400, 500, 600, 730, 1000], f: t => `${N(t)} فجر في المجموع` },
    { id: 'p5', n: 'الصلوات الخمس', i: '🕋', m: 'fiveStreak', T: R(1, 100).concat([120, 150, 180, 200, 250, 300, 365]), f: t => `الخمس ${N(t)} يوم متصلة` },
    { id: 'pt', n: 'عدد الصلوات', i: '📿', m: 'prayers', T: [].concat(R(10, 100, 10), R(150, 1000, 50), R(1200, 5000, 200)), f: t => `${N(t)} صلاة` },
    { id: 'mq', n: 'صلاة المسجد', i: '🏛️', m: 'mosque', T: [].concat(R(1, 30), R(40, 100, 10), R(125, 500, 25)), f: t => `${N(t)} صلاة في المسجد` },
    { id: 'qp', n: 'صفحات القرآن', i: '📖', m: 'pages', T: [].concat(R(1, 30), R(35, 100, 5), R(110, 604, 10)), f: t => `${N(t)} صفحة قرآن` },
    { id: 'kh', n: 'ختمات القرآن', i: '📗', m: 'khatma', T: R(1, 20), f: t => `ختمة رقم ${N(t)}` },
    { id: 'dk', n: 'التسبيح والذكر', i: '📿', m: 'dhikr', T: DH, f: t => `${N(t)} تسبيحة` },
    { id: 'ad', n: 'أذكار مكتملة', i: '☀️', m: 'adhkar', T: [].concat(R(1, 50), R(60, 200, 10)), f: t => `${N(t)} مجموعة أذكار` },
    { id: 'ac', n: 'أيام النشاط', i: '🗓️', m: 'active', T: [].concat(R(1, 100), R(110, 365, 5), R(400, 1000, 50)), f: t => `${N(t)} يوم نشاط` },
    { id: 'wd', n: 'الورد اليومي', i: '🌙', m: 'wird', T: [].concat(R(1, 60), R(70, 200, 10)), f: t => `ورد ${N(t)} يوم` },
    { id: 'sn', n: 'السنن والنوافل', i: '✨', m: 'sunan', T: [].concat(R(1, 40), R(50, 300, 10)), f: t => `${N(t)} سنة ونافلة` },
    { id: 'gd', n: 'أعمال الخير', i: '🤝', m: 'good', T: [].concat(R(1, 40), R(50, 300, 10)), f: t => `${N(t)} عمل صالح` },
    { id: 'pn', n: 'النقاط', i: '⭐', m: 'points', T: [].concat(R(50, 1000, 50), R(1200, 5000, 200), R(6000, 20000, 1000), R(25000, 100000, 5000)), f: t => `${N(t)} نقطة` },
    { id: 'vd', n: 'المتعلّم', i: '🎬', m: 'videos', T: R(1, 20), f: t => `شاهد ${N(t)} فيديو` },
    { id: 'ch', n: 'التحديات', i: '🎯', m: 'chal', T: R(1, 20), f: t => `أتم ${N(t)} تحدٍّ` },
    { id: 'du', n: 'الأدعية', i: '🤲', m: 'duas', T: R(10, 300, 10), f: t => `قرأ ${N(t)} دعاء` }
  ];
  const SPECIAL = [
    ['فارس الفجر', '🗡️', 3, m => m.fajrStreak >= 40], ['أسد الفجر', '🦁', 4, m => m.fajrStreak >= 100], ['صقر الفجر', '🦅', 1, m => m.fajrStreak >= 14],
    ['نجم الفجر', '🌟', 2, m => m.fajrStreak >= 30], ['حارس الصلاة', '🛡️', 2, m => m.fiveStreak >= 30], ['حافظ الصلوات', '🏰', 4, m => m.fiveStreak >= 100],
    ['قارئ مجتهد', '📚', 1, m => m.pages >= 100], ['صاحب ختمة', '📗', 3, m => m.khatma >= 1], ['ذاكر دائم', '💎', 3, m => m.dhikr >= 10000],
    ['لسان رطب بالذكر', '💧', 5, m => m.dhikr >= 100000], ['مواظب', '📆', 2, m => m.active >= 60], ['رفيق المسجد', '🕌', 3, m => m.mosque >= 100],
    ['صاحب الورد', '🌙', 2, m => m.wird >= 40], ['محب السنن', '✨', 2, m => m.sunan >= 50], ['عامل الخير', '🤝', 2, m => m.good >= 50],
    ['نجم التحديات', '🎯', 3, m => m.chal >= 5], ['طالب علم', '🎓', 2, m => m.videos >= 10], ['بطل الأربعين', '🏅', 3, m => m.fajrStreak >= 40 && m.fiveStreak >= 7],
    ['جامع الخير', '🌳', 4, m => m.points >= 5000 && m.good >= 30], ['أسطورة الأشبال', '👑', 5, m => m.points >= 20000 && m.fajrStreak >= 100],
    ['شبل البداية', '🐣', 0, m => m.active >= 1], ['ثابت على العهد', '⚓', 3, m => m.fajrTotal >= 100], ['محبوب القرآن', '💚', 4, m => m.pages >= 604],
    ['سبّاق للخير', '🏃', 1, m => m.mosque >= 10], ['صاحب الهمّة', '🔥', 2, m => m.fajrStreak >= 20], ['مكثر من الصلاة على النبي', '💚', 3, m => m.dhikr >= 5000],
    ['عابد الليل', '🌌', 3, m => m.sunan >= 100], ['خادم المسجد', '🧹', 2, m => m.good >= 100], ['نجم لوحة الشرف', '🏆', 4, m => m.points >= 10000], ['رمز الالتزام', '🗻', 5, m => m.fajrStreak >= 200]
  ];
  const RANKS = [[0, 'شبل مبتدئ', '🐣'], [50, 'شبل نشيط', '🐥'], [150, 'شبل مجتهد', '🦊'], [300, 'فارس صغير', '🛡️'], [600, 'فارس', '⚔️'], [1000, 'فارس متقدم', '🗡️'], [1600, 'حارس الفجر', '🌄'], [2500, 'قائد صغير', '🎖️'], [4000, 'قائد', '🏵️'], [6000, 'بطل الفجر', '🥇'], [9000, 'أسد الفجر', '🦁'], [13000, 'نجم الفجر', '🌟'], [20000, 'أمير الفجر', '👑'], [30000, 'أسطورة الفجر', '🐉']];
  const rankOf = pts => { let k = 0; RANKS.forEach((r, i) => { if (pts >= r[0]) k = i; }); const nx = RANKS[k + 1]; return { i: k, r: RANKS[k], next: nx, left: nx ? nx[0] - pts : 0, pct: nx ? Math.min(100, Math.round((pts - RANKS[k][0]) / (nx[0] - RANKS[k][0]) * 100)) : 100 }; };
  SL.badgeTotal = () => CATS.reduce((t, c) => t + c.T.length, 0) + SPECIAL.length + RANKS.length;

  const earned = m => {
    const out = [];
    CATS.forEach(c => { const v = m[c.m] || 0, K = c.m === 'khatma' ? v : v; c.T.forEach((t, i) => { if (t <= K) out.push({ k: c.id + ':' + t, cat: c.id, t, r: rarOf(i, c.T.length), i: c.i, title: c.f(t), c }); }); });
    SPECIAL.forEach((s, i) => { if (s[3](m)) out.push({ k: 'sp:' + i, cat: 'sp', t: 0, r: s[2], i: s[1], title: s[0], c: null }); });
    return out;
  };
  const byKey = k => {
    const [c, t] = k.split(':'); if (c === 'sp') { const s = SPECIAL[+t]; return s ? { k, cat: 'sp', r: s[2], i: s[1], title: s[0] } : null; }
    const cat = CATS.find(x => x.id === c); if (!cat) return null; const i = cat.T.indexOf(+t); return i < 0 ? null : { k, cat: c, t: +t, r: rarOf(i, cat.T.length), i: cat.i, title: cat.f(+t) };
  };
  const top3 = list => {
    const s = list.slice().sort((a, b) => b.r - a.r || (b.t || 0) / 1 - (a.t || 0) / 1 || 0), seen = {}, out = [];
    s.forEach(b => { if (out.length < 3 && !seen[b.cat]) { seen[b.cat] = 1; out.push(b); } }); return out;
  };
  const bdg = b => `<span class="bdg r${b.r}" title="${E(b.title)} — ${RAR[b.r][0]}"><b>${b.i}</b>${b.t ? `<i>${N(b.t >= 10000 ? Math.round(b.t / 1000) + 'k' : b.t)}</i>` : ''}</span>`;

  /* ---------- الإحصاءات (مدى الحياة للطالب نفسه) ---------- */
  const streak = dates => {
    const a = [...new Set(dates)].sort(); let best = 0, run = 0, prev = null;
    a.forEach(d => { run = prev && SL.daysBetween(SL.fromKey(prev), SL.fromKey(d)) === 1 ? run + 1 : 1; if (run > best) best = run; prev = d; });
    const today = SL.dkey(), y = SL.dkey(SL.addDays(new Date(), -1)); let cur = 0;
    if (a.length && (a[a.length - 1] === today || a[a.length - 1] === y)) { cur = 1; for (let i = a.length - 1; i > 0; i--) { if (SL.daysBetween(SL.fromKey(a[i - 1]), SL.fromKey(a[i])) === 1) cur++; else break; } }
    return { best, cur };
  };
  const folded = (days, acts, wirds) => {
    const M = {}; const g = d => M[d] || (M[d] = { p: {}, z: {}, w: false });
    for (const d in days) g(d).p = days[d] || {}; for (const d in acts) g(d).z = acts[d] || {}; for (const d in wirds) g(d).w = true; return M;
  };
  const statsFrom = M => {
    const fj = [], five = []; let prayers = 0, mosque = 0, dhikr = 0, pages = 0, adhkar = 0, wird = 0, sunan = 0, good = 0, videos = 0, chal = 0, duas = 0, active = 0, fajrMosque = 0;
    for (const d in M) {
      const { p, z, w } = M[d]; let any = false; const pk = FIVE.filter(x => p[x]);
      if (p.fajr) { fj.push(d); if (p.fajr.where === 'mosque' && !p.fajr.sus) fajrMosque++; } if (pk.length === 5) five.push(d); prayers += pk.length; pk.forEach(x => { if (p[x].where === 'mosque' && !p[x].sus) mosque++; }); if (pk.length) any = true;
      for (const k in z) { const e = z[k] || {}; const c = k[0]; if (c === 'x' && k[1] === '_') continue; any = true;
        if (c === 't' && k[1] === '_') { if (!e.bad) dhikr += e.n || 0; } else if (k === 'q') pages += e.n || 0; else if (c === 'a' && k[1] === '_' && e.done) adhkar++; else if (k === 'u') duas += e.n || 0; else if (c === 'd' && k[1] === '_' && e.done) duas++;
        else if (c === 'y' && k[1] === '_' && e.done) { if (e.grp === 's') sunan++; else good++; } else if (c === 'v' && k[1] === '_' && e.done) videos++; else if (c === 'c' && k[1] === '_' && e.done) chal++; }
      if (w) { wird++; any = true; } if (any) active++;
    }
    const s1 = streak(fj), s5 = streak(five);
    return { fajrTotal: fj.length, fajrStreak: s1.best, fajrCur: s1.cur, fiveStreak: s5.best, prayers, mosque, fajrMosque, dhikr, pages, khatma: Math.floor(pages / 604), adhkar, wird, sunan, good, videos, chal, duas, active, fiveDays: five.length };
  };
  const myData = () => {
    const days = SL.load('days', {}), wd = SL.load('wirdDone', {}), la = Object.assign({}, loadLS('acts', {}), SL.load('acts', {}));
    return { days, wd, la };
  };
  const pointsOf = (days, la, wd) => {
    const me = SL.me, D = {}, A = {}, W = {};
    for (const d in days) D[me.sid + '_' + d] = { sid: me.sid, name: me.name, date: d, p: days[d] }; for (const d in la) A[me.sid + '_' + d] = { sid: me.sid, name: me.name, date: d, z: la[d] }; for (const d in wd) W[me.sid + '_' + d] = { sid: me.sid, name: me.name, date: d };
    const r = SL.aggregateAll(D, A, W, '2000-01-01', '2100-01-01').find(x => x.sid === me.sid); return r ? Math.max(0, r.pts) : 0;
  };
  let LIFE = null, lifeAt = 0;
  SL.honorLife = (force) => {
    if (!SL.me || !SL.me.sid) return null; if (LIFE && !force && Date.now() - lifeAt < 20000) return LIFE;
    const { days, wd, la } = myData(), m = statsFrom(folded(days, la, wd)); m.points = pointsOf(days, la, wd);
    const list = earned(m), rk = rankOf(m.points); LIFE = { m, list, rk, top: top3(list) }; lifeAt = Date.now(); return LIFE;
  };
  // جلب أنشطة الطالب القديمة من السحابة مرة يومياً (المحلي يحتفظ بآخر ١٠ أيام فقط)
  const pullActs = async () => {
    if (!SL.me || !SL.me.sid || isStaff() || SL.demo || !navigator.onLine || !SL.cloud || !SL.cloud.enabled) return;
    const st = loadLS('actsAt', 0); if (Date.now() - st < 20 * 3600e3) return;
    try { const s = await SL.getOnce(SL.fs().collection('acts').where('sid', '==', SL.me.sid)); const o = loadLS('acts', {}); s.forEach(d => { const r = d.data(); if (r.date) o[r.date] = r.z || {}; }); saveLS('acts', o); saveLS('actsAt', Date.now()); LIFE = null; } catch (e) { console.warn('pullActs', e); }
  };

  /* ================= البروفايل ================= */
  const PRESETS = [['🕌', '#0f766e', '#134e4a'], ['📖', '#7c5a14', '#3d2b08'], ['🌙', '#312e81', '#1e1b4b'], ['✨', '#b45309', '#78350f'], ['⭐', '#a16207', '#422006'], ['🌅', '#be185d', '#581c87'], ['🕋', '#1f2937', '#030712'], ['🌿', '#15803d', '#14532d'], ['🌸', '#be123c', '#4c0519'], ['🦁', '#c2410c', '#7c2d12'], ['🦅', '#0369a1', '#0c4a6e'], ['💎', '#0e7490', '#164e63']];

  /* شخصيات مرسومة (SVG) للصورة الشخصية */
  const face = (sk, y = 46, r = 21) => `<circle cx="50" cy="${y}" r="${r}" fill="${sk}"/><circle cx="43" cy="${y}" r="2.7" fill="#1f1a17"/><circle cx="57" cy="${y}" r="2.7" fill="#1f1a17"/><circle cx="43.9" cy="${y - 1}" r=".9" fill="#fff"/><circle cx="57.9" cy="${y - 1}" r=".9" fill="#fff"/><path d="M43.5 ${y + 8}q6.5 6 13 0" stroke="#7a3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="36.5" cy="${y + 6}" r="3.3" fill="#f4727a" opacity=".35"/><circle cx="63.5" cy="${y + 6}" r="3.3" fill="#f4727a" opacity=".35"/>`;
  const torso = (c, sk) => `<rect x="43" y="62" width="14" height="16" rx="6" fill="${sk}"/><path d="M12 102q0-27 38-27t38 27z" fill="${c}"/>`;
  const boy = (sk, top, cloth, hair) => torso(cloth, sk) + `<circle cx="29" cy="48" r="4.5" fill="${sk}"/><circle cx="71" cy="48" r="4.5" fill="${sk}"/>` + (hair || '') + face(sk) + (top || '');
  const girl = (sk, hj, inner) => `<path d="M50 17c-22 0-33 15-33 35 0 15 4 28 4 36h58c0-8 4-21 4-36 0-20-11-35-33-35z" fill="${hj}"/><path d="M14 102q0-26 36-26t36 26z" fill="${hj}"/><path d="M50 25c-14 0-21 9-21 22 0 11 9 21 21 21s21-10 21-21c0-13-7-22-21-22z" fill="${inner || '#fbe9d7'}" opacity="0"/>` + face(sk, 49, 19) + `<path d="M31 46q4-18 19-18t19 18q-4-11-19-11t-19 11z" fill="${hj}"/>`;
  const SKN = ['#f5d2ae', '#e6b383', '#c98f5e', '#9a6641'];
  const SVG = [
    { n: 'شبل الفجر', bg: ['#fde68a', '#f59e0b'], d: `<circle cx="50" cy="52" r="35" fill="#b45309"/>` + [0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<circle cx="${50 + 34 * Math.cos(a * Math.PI / 180)}" cy="${52 + 34 * Math.sin(a * Math.PI / 180)}" r="9" fill="#c2410c"/>`).join('') + `<circle cx="27" cy="27" r="9" fill="#fbbf24"/><circle cx="73" cy="27" r="9" fill="#fbbf24"/><circle cx="27" cy="27" r="4.5" fill="#f9a8a8"/><circle cx="73" cy="27" r="4.5" fill="#f9a8a8"/><circle cx="50" cy="54" r="25" fill="#fbbf24"/><ellipse cx="50" cy="64" rx="13" ry="10" fill="#fff1c2"/><path d="M44.5 58h11l-5.5 6z" fill="#7c2d12"/><path d="M50 64v4m0 0q-4 4-9 1m9-1q4 4 9 1" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="41" cy="49" r="3" fill="#1f1a17"/><circle cx="59" cy="49" r="3" fill="#1f1a17"/><circle cx="42" cy="48" r="1" fill="#fff"/><circle cx="60" cy="48" r="1" fill="#fff"/>` },
    { n: 'شبل الهلال', bg: ['#1e1b4b', '#4338ca'], d: `<circle cx="50" cy="52" r="35" fill="#9a3412"/>` + [0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<circle cx="${50 + 34 * Math.cos(a * Math.PI / 180)}" cy="${52 + 34 * Math.sin(a * Math.PI / 180)}" r="9" fill="#c2410c"/>`).join('') + `<circle cx="27" cy="27" r="9" fill="#fdba3b"/><circle cx="73" cy="27" r="9" fill="#fdba3b"/><circle cx="50" cy="54" r="25" fill="#fdba3b"/><ellipse cx="50" cy="64" rx="13" ry="10" fill="#fff1c2"/><path d="M44.5 58h11l-5.5 6z" fill="#7c2d12"/><path d="M50 64v4m0 0q-4 4-9 1m9-1q4 4 9 1" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="41" cy="49" r="3" fill="#1f1a17"/><circle cx="59" cy="49" r="3" fill="#1f1a17"/><path d="M50 8a8 8 0 1 0 6 13a6.5 6.5 0 1 1-6-13z" fill="#fde047"/>` },
    { n: 'ولد بالطاقية', bg: ['#a7f3d0', '#059669'], d: boy(SKN[0], `<path d="M29.5 40q20.5-24 41 0q-20.5 6-41 0z" fill="#fff" stroke="#d9d9d9" stroke-width="1"/><path d="M36 34l4 5m6-8l2 6m8-6l-2 6m8 0l-4 5" stroke="#cfcfcf" stroke-width="1.2"/>`, '#fff') },
    { n: 'ولد بالكاب', bg: ['#bae6fd', '#0284c7'], d: boy(SKN[1], `<path d="M28 41q22-26 44 0z" fill="#16a34a"/><path d="M26 40q-3 6 12 6h32q-2-6-12-6z" fill="#15803d"/>`, '#0f766e', `<path d="M30 44q-2-8 4-14h32q6 6 4 14q-4-6-20-6t-20 6z" fill="#2b1d14"/>`) },
    { n: 'ولد النظارة', bg: ['#fde68a', '#d97706'], d: boy(SKN[2], `<g fill="none" stroke="#1f2937" stroke-width="2"><circle cx="43" cy="46" r="6.5"/><circle cx="57" cy="46" r="6.5"/><path d="M49.5 46h1"/></g>`, '#2563eb', `<path d="M29 46q-5-26 21-26t21 26q-4-15-21-15t-21 15z" fill="#1a1410"/>`) },
    { n: 'ولد الشعر المجعد', bg: ['#ddd6fe', '#7c3aed'], d: boy(SKN[3], '', '#be123c', [[34, 28], [44, 23], [56, 23], [66, 28], [29, 38], [71, 38], [50, 27]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="9" fill="#1a1410"/>`).join('')) },
    { n: 'بنت الحجاب الأبيض', bg: ['#fbcfe8', '#db2777'], d: girl(SKN[0], '#f8fafc') },
    { n: 'بنت الحجاب الوردي', bg: ['#fef3c7', '#f59e0b'], d: girl(SKN[1], '#ec4899') },
    { n: 'بنت الحجاب الأخضر', bg: ['#d1fae5', '#10b981'], d: girl(SKN[2], '#15803d') },
    { n: 'بنت الحجاب البنفسجي', bg: ['#e0e7ff', '#6366f1'], d: girl(SKN[0], '#7c3aed') + `<path d="M50 70l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill="#fde047"/>` },
    { n: 'بنت الحجاب الأزرق', bg: ['#cffafe', '#0891b2'], d: girl(SKN[3], '#1d4ed8') },
    { n: 'ولد الثوب والعمامة', bg: ['#fed7aa', '#ea580c'], d: boy(SKN[1], `<path d="M27 40q23-30 46 0q-23 8-46 0z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/><path d="M30 38q20 7 40 0M33 33q17 6 34 0" stroke="#cbd5e1" fill="none" stroke-width="1.2"/>`, '#f8fafc') }
  ];
  const svOf = i => SVG[i] ? `<span class="avp" style="background:linear-gradient(150deg,${SVG[i].bg[0]},${SVG[i].bg[1]})"><svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${SVG[i].d}</svg></span>` : '';
  let PF = loadLS('prof', {});                  // ملفات الجميع (من السحابة)
  let MINE = loadLS('mine', {});                // ملفي المحلي {av, img}
  const prof = sid => (SL.me && sid === SL.me.sid) ? Object.assign({}, PF[sid] || {}, MINE) : (PF[sid] || {});
  const avInner = p => p.img ? `<img src="${p.img}" alt="">` : (p.sv !== undefined && SVG[p.sv]) ? svOf(p.sv) : (() => { const a = PRESETS[p.av] || null; return a ? `<span class="avp" style="background:linear-gradient(145deg,${a[1]},${a[2]})">${a[0]}</span>` : `<span class="avp" style="background:linear-gradient(145deg,#334155,#0f172a)">🙂</span>`; })();
  /* وضع الخصوصية: من فعّله لا يظهر لغير الإدارة */
  SL.isHidden = sid => { if (!sid || isStaff()) return false; if (SL.me && sid === SL.me.sid) return !!SL.load('priv', 0); const p = PF[sid]; return !!(p && p.priv); };
  SL.pushProfileNow = () => pushProfile(true);
  const FR = { 1: 'fr1', 2: 'fr2', 3: 'fr3', 4: 'frn' };
  SL.avatarHtml = (sid, size = 44, rank = 0) => { const p = prof(sid), f = FR[rank > 3 ? 4 : rank] || ''; return `<div class="hav ${f}" style="--s:${size}px">${rank === 1 ? '<em class="crown">👑</em>' : ''}<div class="havin">${avInner(p)}</div></div>`; };
  const shrink = (file, size, q, crop) => new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); let w = im.width, h = im.height;
      if (crop) { const s = Math.min(w, h); c.width = c.height = size; c.getContext('2d').drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size); }
      else { const k = Math.min(1, size / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); }
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q)); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); }; im.src = url;
  });
  let pushed = loadLS('pushed', '');
  const pushProfile = (force) => {
    if (!SL.me || !SL.me.sid || isStaff() || SL.demo) return; const L = SL.honorLife(); if (!L) return;
    const priv = !!SL.load('priv', 0), d = priv ? { sid: SL.me.sid, name: '', priv: 1, ts: Date.now() } : { sid: SL.me.sid, name: SL.me.name, tb: L.top.map(b => b.k), rk: L.rk.i, pts: L.m.points, ts: Date.now() };
    if (!priv && MINE.img) d.img = MINE.img; if (!priv && MINE.av !== undefined && !MINE.img) d.av = MINE.av; if (!priv && MINE.sv !== undefined && !MINE.img) d.sv = MINE.sv;
    const sig = JSON.stringify([d.tb, d.rk, d.img ? d.img.length : 0, d.av, d.sv, d.name, d.priv]); if (!force && sig === pushed) return;
    pushed = sig; saveLS('pushed', sig); SL.queue('profiles', SL.me.sid, d, { merge: false });
    PF[SL.me.sid] = d; saveLS('prof', PF);
  };
  SL.act.hAvatar = () => {
    const p = prof(SL.me.sid);
    ui.sheet(`<h2 style="margin:0 0 10px;text-align:center">📷 صورتي الشخصية</h2><div class="center">${SL.avatarHtml(SL.me.sid, 92)}</div>
      <label class="btn block" style="margin-top:12px;cursor:pointer">رفع صورة من جهازك<input type="file" id="hFile" accept="image/*" hidden></label>
      <div class="hint" style="margin:12px 0 6px">اختر شخصيتك</div><div class="avgrid" style="grid-template-columns:repeat(4,1fr)">${SVG.map((a, i) => `<button data-act="hSv" data-i="${i}" class="avbtn ${!p.img && p.sv === i ? 'on' : ''}" title="${E(a.n)}">${svOf(i)}</button>`).join('')}</div>
      <div class="hint" style="margin:12px 0 6px">أو رمز بسيط</div><div class="avgrid">${PRESETS.map((a, i) => `<button data-act="hPreset" data-i="${i}" class="avbtn ${!p.img && p.av === i ? 'on' : ''}"><span class="avp" style="background:linear-gradient(145deg,${a[1]},${a[2]})">${a[0]}</span></button>`).join('')}</div>
      ${p.img || p.av !== undefined || p.sv !== undefined ? '<button class="btn sec block" style="margin-top:10px" data-act="hAvClear">إزالة الصورة</button>' : ''}`);
  };
  const afterAv = () => { saveLS('mine', MINE); pushProfile(true); ui.close(); ui.toast('تم حفظ الصورة ✓'); SL.render(true); };
  SL.act.hSv = el => { MINE = { sv: +el.dataset.i }; afterAv(); };
  SL.act.hPreset = el => { MINE = { av: +el.dataset.i }; afterAv(); };
  SL.act.hAvClear = () => { MINE = {}; afterAv(); };
  document.addEventListener('change', async e => {
    const t = e.target; if (!t || !t.files || !t.files[0]) return;
    if (t.id === 'hFile') { try { MINE = { img: await shrink(t.files[0], 96, 0.72, true) }; afterAv(); } catch (x) { ui.toast('تعذّر قراءة الصورة'); } }
    if (t.id === 'hBgFile') { try { const u = await shrink(t.files[0], 1000, 0.6, false); saveLS('bg', { custom: u }); applyBg(); ui.close(); ui.toast('تم تطبيق الخلفية ✓'); } catch (x) { ui.toast('تعذّر قراءة الصورة'); } }
  });
  const startProfiles = async () => {
    if (!SL.me || SL.demo || !SL.cloud || !SL.cloud.enabled || !navigator.onLine || startProfiles.on) return; startProfiles.on = true;
    try { await SL.ensureAuth(); SL.fs().collection('profiles').onSnapshot(s => { const o = {}; s.forEach(d => o[d.id] = d.data()); PF = o; saveLS('prof', PF); SL.emit('data'); }, () => { startProfiles.on = false; }); } catch (e) { startProfiles.on = false; }
  };

  /* ================= الخلفيات ================= */
  const svg = (inner, w = 80) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${w}' viewBox='0 0 ${w} ${w}'>${inner}</svg>`)}")`;
  const star = (c, o) => `<g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.2'><path d='M40 4l9 21 21-9-9 21 21 9-21 9 9 21-21-9-9 21-9-21-21 9 9-21-21-9 21-9-9-21 21 9z'/><circle cx='40' cy='40' r='9'/></g>`;
  const BGS = [
    { id: 'g1', n: 'ليل زمردي', css: 'linear-gradient(160deg,#064e3b,#022c22 70%)' },
    { id: 'g2', n: 'فجر هادئ', css: 'linear-gradient(180deg,#312e81,#7c3aed 55%,#f59e0b)' },
    { id: 'g3', n: 'سماء الغروب', css: 'linear-gradient(180deg,#7f1d1d,#c2410c 60%,#fbbf24)' },
    { id: 'g4', n: 'ليل الهلال', css: 'radial-gradient(circle at 80% 15%,#fde68a 0 6%,transparent 6.5%),linear-gradient(180deg,#0f172a,#1e3a5f)' },
    { id: 'p1', n: 'نجمة إسلامية', css: svg(star('#d8b45a', .35)) + ',linear-gradient(160deg,#0f3d33,#082a22)', size: '80px 80px,auto' },
    { id: 'p2', n: 'زخرفة ذهبية', css: svg(star('#f5d98b', .28), 80) + ',linear-gradient(160deg,#3b2a0a,#1c1304)', size: '80px 80px,auto' },
    { id: 'p3', n: 'نقوش فيروزية', css: svg(star('#7dd3fc', .3)) + ',linear-gradient(160deg,#0c4a6e,#082f49)', size: '80px 80px,auto' },
    { id: 'p4', n: 'عاجي هادئ', css: svg(star('#a8873a', .22)) + ',linear-gradient(160deg,#fffaf0,#f3ead2)', size: '80px 80px,auto' }
  ];
  let bgEl = null;
  const applyBg = () => {
    const s = loadLS('bg', null); if (!bgEl) { bgEl = document.createElement('style'); bgEl.id = 'hbg'; document.head.appendChild(bgEl); }
    if (!s) { bgEl.textContent = ''; return; }
    let img, size = 'cover';
    if (s.custom) img = `url(${s.custom})`; else { const b = BGS.find(x => x.id === s.id); if (!b) { bgEl.textContent = ''; return; } img = b.css; size = b.size || 'cover'; }
    const ov = s.custom || /^g|p4/.test(s.id || '') && s.id === 'p4' ? 'linear-gradient(rgba(255,255,255,.0),rgba(255,255,255,.0))' : 'linear-gradient(rgba(0,0,0,.0),rgba(0,0,0,.0))';
    bgEl.textContent = `body{background-image:${s.custom ? 'linear-gradient(color-mix(in srgb,var(--bg) 35%,transparent),color-mix(in srgb,var(--bg) 35%,transparent)),' : ''}${img} !important;background-size:${s.custom ? 'cover,cover' : size} !important;background-attachment:fixed !important;background-position:center !important}`;
  };
  SL.act.hBg = () => {
    ui.sheet(`<h2 style="margin:0 0 10px;text-align:center">🖼️ خلفية التطبيق</h2><div class="bggrid">${BGS.map(b => `<button class="bgt" data-act="hBgSet" data-id="${b.id}" style="background:${b.css};background-size:${b.size || 'cover'}"><span>${E(b.n)}</span></button>`).join('')}</div>
      <label class="btn block" style="margin-top:12px;cursor:pointer">📤 رفع خلفية من جهازك<input type="file" id="hBgFile" accept="image/*" hidden></label>
      <button class="btn sec block" style="margin-top:8px" data-act="hBgClear">الخلفية الافتراضية</button>`);
  };
  SL.act.hBgSet = el => { saveLS('bg', { id: el.dataset.id }); applyBg(); ui.close(); ui.toast('تم تطبيق الخلفية ✓'); };
  SL.act.hBgClear = () => { try { localStorage.removeItem('salaty.h.bg'); } catch (e) { } applyBg(); ui.close(); };
  applyBg();

  /* ================= الإنجازات (صفحة) ================= */
  const OPEN = {}; document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.cat) OPEN[d.dataset.cat] = d.open; }, true);
  SL.pages.achv = () => {
    if (!SL.me) return ''; const L = SL.honorLife(true), m = L.m, rk = L.rk, ear = L.list, total = SL.badgeTotal(), cnt = {};
    ear.forEach(b => cnt[b.cat] = (cnt[b.cat] || 0) + 1);
    const best = ear.slice().sort((a, b) => b.r - a.r || (b.t || 0) - (a.t || 0)).slice(0, 14);
    const tiles = [['🌅', 'أيام الفجر', m.fajrTotal], ['🔥', 'أطول فجر متصل', m.fajrStreak], ['🕋', 'الخمس متصلة', m.fiveStreak], ['🏛️', 'صلوات المسجد', m.mosque], ['📖', 'صفحات القرآن', m.pages], ['📿', 'تسبيحات', m.dhikr], ['🌙', 'أيام الورد', m.wird], ['⭐', 'النقاط', m.points]];
    const sec = CATS.map(c => {
      const v = m[c.m] || 0, mine = ear.filter(b => b.cat === c.id), nxt = c.T.find(t => t > v), i = nxt ? c.T.indexOf(nxt) : -1;
      return `<details data-cat="${c.id}" ${OPEN[c.id] ? 'open' : ''}><summary><b>${c.i} ${E(c.n)}</b><span class="badge ${mine.length === c.T.length ? 'ok' : ''} num">${N(mine.length)}/${N(c.T.length)}</span></summary>
        <div class="bdgrow">${mine.length ? mine.slice(-60).map(bdg).join('') : '<span class="muted small">لم تحصل على وسام هنا بعد</span>'}</div>
        ${nxt ? `<div class="small muted" style="margin-top:6px">🎯 الوسام القادم: <b>${E(c.f(nxt))}</b> — باقي ${N(nxt - v)}</div>` : '<div class="small" style="margin-top:6px">🏆 أكملت كل أوسمة هذا القسم!</div>'}</details>`;
    }).join('');
    const sp = SPECIAL.map((s, i) => ({ s, i, on: s[3](m) }));
    const cm = myMonth(ymOf(new Date())), best3 = best.slice(0, 3), mine = myCerts();
    return `<div class="card"><div class="pfhead"><div data-act="hAvatar" style="cursor:pointer;position:relative">${SL.avatarHtml(SL.me.sid, 96, 0)}<span style="position:absolute;bottom:-2px;inset-inline-end:-2px;background:var(--accent);color:var(--on);width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:15px;border:2px solid var(--card)">📷</span></div>
      <div class="nm">${E(SL.me.name)}</div>${SL.founderBadge(SL.me.sid)}<div class="muted small num" dir="ltr">${E(SL.me.phone || '')}</div><div>${rk.r[2]} <b>${rk.r[1]}</b> · <span class="num">${N(m.points)}</span> نقطة</div>
      <div class="bdgrow" style="justify-content:center">${best3.map(bdg).join('')}</div></div>
      <div class="bar" style="margin-top:12px"><i style="width:${rk.pct}%"></i></div><div class="small muted" style="margin-top:4px;text-align:center">${rk.next ? `باقي <b class="num">${N(rk.left)}</b> نقطة لرتبة ${rk.next[2]} ${rk.next[1]}` : 'أعلى رتبة 👑'}</div>
      <div class="pfbtns"><button class="btn sec" data-act="hAvatar"><span>📷</span>صورتي</button><button class="btn sec" data-act="hBg"><span>🖼️</span>الخلفية</button><button class="btn sec" data-act="tab" data-t="settings"><span>🎨</span>المظهر</button><button class="btn sec" data-act="tab" data-t="messages"><span>💬</span>الرسائل</button><button class="btn sec" data-act="tab" data-t="world"><span>🌟</span>عالم الأشبال</button><button class="btn sec" data-act="tab" data-t="kit"><span>🧭</span>ركن الأشبال</button><button class="btn sec" data-act="tab" data-t="settings"><span>⚙️</span>الإعدادات</button></div></div>
      <div class="card"><div class="row"><h3 class="grow" style="margin:0">📅 إنجازي في ${ymName(ymOf(new Date()))}</h3><button class="btn sm" data-act="hReport">📊 التقرير</button></div>
        <div class="row" style="gap:14px;margin-top:10px"><div class="ringp" style="--p:${cm.fajrPct}%"><b class="num">${N(cm.fajrPct)}٪</b></div><div class="grow small" style="line-height:2">🌅 أيام الفجر: <b class="num">${N(cm.fajrTotal)}/${N(cm.elapsed)}</b><br>🕌 الصلوات: <b class="num">${N(cm.prayers)}</b> · 📖 القرآن: <b class="num">${N(cm.pages)}</b> صفحة<br>📿 التسبيح: <b class="num">${N(cm.dhikr)}</b> · 🌙 الورد: <b class="num">${N(cm.wird)}</b> يوم</div></div>
        <button class="btn sec block" style="margin-top:10px" data-act="hReport" data-ym="${prevYm()}">تقرير ${ymName(prevYm())}</button></div>
      <div class="card" style="padding:12px 14px"><div class="statg">${tiles.map(t => `<div class="stile"><div>${t[0]}</div><b class="num">${N(t[2])}</b><small>${t[1]}</small></div>`).join('')}</div></div>
      <div class="card"><div class="row"><h3 class="grow" style="margin:0">🏅 أوسمتي</h3><span class="badge acc num">${N(ear.length)} / ${N(total)}</span></div>
        <div class="bdgrow" style="margin-top:10px">${best.length ? best.map(bdg).join('') : '<span class="muted small">ابدأ بصلاة الفجر لتحصل على أول وسام 🌅</span>'}</div>
        <div class="small muted" style="margin-top:8px">الألوان: ${RAR.map((r, i) => `<span class="bdg r${i}" style="padding:1px 8px"><i>${r[0]}</i></span>`).join(' ')}</div></div>
      <div class="card hsecs">${sec}</div>
      <div class="card"><h3 style="margin:0 0 8px">🎖️ الألقاب الخاصة</h3><div class="bdgrow">${sp.map(x => `<span class="bdg r${x.s[2]} ${x.on ? '' : 'off'}" title="${E(x.s[0])}"><b>${x.on ? x.s[1] : '🔒'}</b><i>${E(x.s[0])}</i></span>`).join('')}</div></div>
      ${certCards()}<div class="card"><h3 style="margin:0 0 8px">🎖️ الرتب</h3><div class="small" style="line-height:2.1">${RANKS.map((r, i) => `<span style="opacity:${i <= rk.i ? 1 : .45}">${r[2]} ${r[1]} <span class="muted num">(${N(r[0])})</span></span>`).join(' · ')}</div></div>`;
  };

  SL.honorsHome = () => {
    if (!SL.me || isStaff()) return ''; const L = SL.honorLife(); if (!L) return ''; const rk = L.rk, mine = myCerts();
    return `<div class="card" style="padding:14px"><div class="row" style="gap:12px">${SL.avatarHtml(SL.me.sid, 52, 0)}<div class="grow"><div style="font-weight:800">${rk.r[2]} ${rk.r[1]}</div><div class="small muted">${N(L.list.length)} وسام · ${N(L.m.points)} نقطة</div><div class="bdgrow" style="margin-top:4px">${L.top.map(bdg).join('')}</div></div></div>
      <div class="bar" style="margin-top:8px"><i style="width:${rk.pct}%"></i></div>
      <div class="row" style="margin-top:10px;gap:8px"><button class="btn sm grow" data-act="tab" data-t="achv">🏅 إنجازاتي</button><button class="btn sm sec grow" data-act="hReport">📊 تقريري</button>${mine.length ? '<button class="btn sm sec grow" data-act="tab" data-t="achv">🎓 شهادتي</button>' : ''}</div></div>`;
  };
  SL.honorsSettings = () => `<div class="setrow"><span>📷 صورتي الشخصية</span><button class="btn sm sec" data-act="hAvatar">تغيير</button></div><div class="setrow"><span>🖼️ خلفية التطبيق</span><button class="btn sm sec" data-act="hBg">اختيار</button></div><div class="setrow"><span>🏅 إنجازاتي وأوسمتي</span><button class="btn sm sec" data-act="tab" data-t="achv">عرض</button></div>`;

  /* ---------- لوحة الشرف: صور وإطارات وأعلى ٣ أوسمة ---------- */
  SL.honorRows = (board, me) => {
    if (!board.length) return '<div class="empty">لا توجد بيانات بعد في هذه الدورة. ابدأ بتسجيل صلواتك لتكون أول المتصدرين 🌟</div>';
    const medals = ['🥇', '🥈', '🥉'];
    return `<div class="podium">${board.map((b, i) => { const p = prof(b.sid), tb = ((b.sid === me.sid ? (SL.honorLife() || {}).top && SL.honorLife().top.map(x => x.k) : p.tb) || []).map(byKey).filter(Boolean);
      return `<div class="hrow hr2 ${b.sid === me.sid ? 'me' : ''} ${i < 3 ? 'top' + (i + 1) : ''}" data-act="hView" data-s="${E(b.sid)}" data-r="${i + 1}" style="cursor:pointer"><div class="rk">${medals[i] || N(i + 1)}</div>${SL.avatarHtml(b.sid, 46, i + 1)}<div class="grow" style="min-width:0"><div class="nm">${E(b.name)}${b.sid === me.sid ? ' (أنت)' : ''}</div>${SL.founderBadge(b.sid)}<div class="bdgrow" style="margin:2px 0">${tb.map(bdg).join('')}</div><div class="small muted">${N(b.cnt)} صلاة · ${N(b.dh)} تسبيح · ${N(b.qr)} صفحة قرآن · ${N(b.wd)} ورد</div></div><div class="pt num">${N(b.pts)}<div class="small muted" style="font-weight:400">نقطة</div></div></div>`; }).join('')}</div>`;
  };
  SL.act.hView = el => {
    const sid = el.dataset.s, r = +el.dataset.r || 0, p = prof(sid), u = ((SL.cache.users || []).find(x => x.sid === sid)) || {}, nm = p.name || (el.querySelector('.nm') || {}).textContent || '';
    const tb = ((sid === (SL.me || {}).sid ? ((SL.honorLife() || {}).top || []).map(x => x.k) : p.tb) || []).map(byKey).filter(Boolean), rk = RANKS[p.rk] || RANKS[0];
    ui.sheet(`<div class="pfhead">${SL.avatarHtml(sid, 100, r)}<div class="nm">${E(nm.replace(' (أنت)', ''))}</div>${SL.founderBadge(sid)}<div>${rk[2]} <b>${rk[1]}</b></div>${r ? `<div class="badge acc num">الترتيب ${N(r)} في الدورة</div>` : ''}
      ${tb.length ? `<div class="hint" style="margin-top:6px">أعلى أوسمته</div><div class="bdgrow" style="justify-content:center">${tb.map(bdg).join('')}</div>` : '<div class="muted small">لم يحصل على أوسمة بعد</div>'}</div>
      <button class="btn sec block" style="margin-top:14px" data-act="closeSheet">إغلاق</button>`);
  };
  SL.honorsLoad = 1;
  /* ================= بيانات الشهر ================= */
  const monthRange = ym => ({ from: ym + '-01', to: ym + '-31' });
  const pick = (o, from, to) => { const r = {}; for (const k in o) if (k >= from && k <= to) r[k] = o[k]; return r; };
  const myMonth = ym => {
    const { from, to } = monthRange(ym), { days, wd, la } = myData(), s = statsFrom(folded(pick(days, from, to), pick(la, from, to), pick(wd, from, to)));
    const [y, m] = ym.split('-').map(Number), isNow = ym === ymOf(new Date()); s.elapsed = isNow ? new Date().getDate() : new Date(y, m, 0).getDate();
    s.fajrPct = Math.min(100, Math.round(s.fajrTotal / Math.max(1, s.elapsed) * 100)); return s;
  };
  const monthData = async ym => {
    const { from, to } = monthRange(ym), q = c => SL.getOnce(SL.fs().collection(c).where('date', '>=', from).where('date', '<=', to));
    const [d, a, w] = await Promise.all([q('days'), q('acts'), q('wirdDone')]), by = {}, g = (sid, name) => by[sid] || (by[sid] = { sid, name, days: {}, acts: {}, wirds: {} });
    d.forEach(x => { const r = x.data(), o = g(r.sid, r.name); o.name = r.name || o.name; o.days[r.date] = r.p || {}; });
    a.forEach(x => { const r = x.data(), o = g(r.sid, r.name); o.acts[r.date] = r.z || {}; });
    w.forEach(x => { const r = x.data(), o = g(r.sid, r.name); o.wirds[r.date] = 1; });
    (SL.cache.users || []).filter(u => u.role === 'student' || (u.role !== 'admin' && u.role !== 'super')).forEach(u => g(u.sid, u.name));
    const rows = Object.values(by).map(o => { const s = statsFrom(folded(o.days, o.acts, o.wirds)); return { sid: o.sid, name: o.name || '—', fajrStreak: s.fajrStreak, fajrDays: s.fajrTotal, prayers: s.prayers, other: s.prayers - s.fajrTotal, wird: s.wird, dhikr: s.dhikr, pages: s.pages, fajrMosque: s.fajrMosque }; });
    rows.sort((p, q2) => q2.fajrStreak - p.fajrStreak || q2.other - p.other || q2.wird - p.wird || q2.dhikr - p.dhikr || q2.fajrDays - p.fajrDays);
    rows.forEach((r, i) => r.rank = i + 1); return rows.filter(r => r.fajrDays || r.prayers || r.wird || r.dhikr || true);
  };
  const scored = rows => rows.filter(r => r.fajrDays + r.prayers + r.wird + r.dhikr > 0);
  const publishTop10 = (ym, rows) => {
    const list = scored(rows).slice(0, 10).map((r, i) => ({ sid: r.sid, name: r.name, rank: i + 1, fajrStreak: r.fajrStreak, fajrDays: r.fajrDays, prayers: r.prayers, wird: r.wird, dhikr: r.dhikr, pages: r.pages }));
    if (!list.length) return 0; const id = 'top10_' + ym, d = { kind: 'top10', ym, list, show: false, by: 'الإدارة', ts: Date.now() };
    SL.queue('dhikr', id, d, { merge: false }); SL.cache.dhikr = [Object.assign({ id }, d)].concat((SL.cache.dhikr || []).filter(x => x.id !== id)); return list.length;
  };
  const tops = () => (SL.cache.dhikr || []).filter(x => x.kind === 'top10' && x.list).sort((a, b) => (b.ym || '').localeCompare(a.ym || ''));
  const myCerts = () => { if (!SL.me) return []; const o = []; tops().forEach(t => { const e = t.list.find(x => x.sid === SL.me.sid); if (e) o.push({ ym: t.ym, e }); }); return o; };

  /* ================= رسم الشهادة والتقرير ================= */
  const FONT = `'Tajawal','Segoe UI',Tahoma,sans-serif`;
  const T = (x, s, px, py, font, col, al = 'center') => { x.font = font; x.fillStyle = col; x.textAlign = al; x.direction = 'rtl'; x.fillText(s, px, py); };
  const fit = (x, s, px, py, size, wt, col, maxW) => { let z = size; do { x.font = `${wt} ${z}px ${FONT}`; z -= 2; } while (x.measureText(s).width > maxW && z > 20); T(x, s, px, py, x.font, col); };
  let LOGO = null; const logoImg = () => LOGO || (LOGO = new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'logo.svg'; }));
  const drawLogo = async (x, cx, cy, s, no) => {
    const im = no ? null : await logoImg(); x.save(); x.beginPath(); x.arc(cx, cy, s / 2, 0, 7); x.clip();
    if (im) x.drawImage(im, cx - s / 2, cy - s / 2, s, s); else { const g = x.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2); g.addColorStop(0, '#0f766e'); g.addColorStop(1, '#064e3b'); x.fillStyle = g; x.fillRect(cx - s / 2, cy - s / 2, s, s); T(x, '🕌', cx, cy + s * .17, `${Math.round(s * .5)}px ${FONT}`, '#fff'); }
    x.restore(); x.beginPath(); x.arc(cx, cy, s / 2, 0, 7); x.lineWidth = 4; x.strokeStyle = '#d8b45a'; x.stroke();
  };
  const fonts = async () => { try { await Promise.all([document.fonts.load('800 60px Tajawal'), document.fonts.load('500 30px Tajawal')]); } catch (e) { } };
  const drawCert = async o => {
    const W = 1600, H = 1131, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); await fonts();
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#f3e7c4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#b8902f'; x.lineWidth = 14; x.strokeRect(34, 34, W - 68, H - 68); x.lineWidth = 3; x.strokeRect(64, 64, W - 128, H - 128);
    [[64, 64], [W - 64, 64], [64, H - 64], [W - 64, H - 64]].forEach(([a, b]) => { x.fillStyle = '#b8902f'; x.beginPath(); x.arc(a, b, 18, 0, 7); x.fill(); x.fillStyle = '#fffdf5'; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); });
    x.globalAlpha = .06; T(x, '✦', W / 2, H / 2 + 260, `800 760px ${FONT}`, '#9a7418'); x.globalAlpha = 1;
    await drawLogo(x, W / 2, 178, 150, o.noLogo);
    T(x, 'مبادرة أشبال الفجر', W / 2, 296, `800 42px ${FONT}`, '#0f5a46');
    T(x, 'شهادة تقدير', W / 2, 404, `800 98px ${FONT}`, '#9a7418');
    x.fillStyle = '#b8902f'; x.fillRect(W / 2 - 220, 432, 440, 4);
    T(x, 'تتشرف إدارة مبادرة أشبال الفجر بمنح', W / 2, 520, `500 36px ${FONT}`, '#4b4a3d');
    fit(x, o.name, W / 2, 632, 92, 800, '#0f5a46', 1150);
    x.fillStyle = '#d8b45a'; x.fillRect(W / 2 - 380, 662, 760, 3);
    T(x, `تقديراً لتميّزه وحصوله على المركز ${ORD[o.rank] || N(o.rank)} في الترتيب الشهري لشهر ${ymName(o.ym)}`, W / 2, 740, `600 36px ${FONT}`, '#3c3b30');
    const box = (cx, lab, val) => { x.fillStyle = 'rgba(15,90,70,.08)'; x.strokeStyle = '#b8902f'; x.lineWidth = 2; x.beginPath(); (x.roundRect ? x.roundRect(cx - 190, 790, 380, 130, 22) : x.rect(cx - 190, 790, 380, 130)); x.fill(); x.stroke(); T(x, val, cx, 868, `800 60px ${FONT}`, '#9a7418'); T(x, lab, cx, 905, `600 26px ${FONT}`, '#4b4a3d'); };
    box(W / 2 - 220, 'أيام الفجر المتصلة', N(o.fajrStreak)); box(W / 2 + 220, 'أيام الفجر في الشهر', N(o.fajrDays));
    T(x, 'نسأل الله أن يثبّته ويبارك فيه ويجعله من أهل القرآن والفجر', W / 2, 966, `500 30px ${FONT}`, '#4b4a3d');
    T(x, ['', '🥇', '🥈', '🥉'][o.rank] || '🏅', W / 2, 1050, `64px ${FONT}`, '#000');
    const sg = signCfg();
    await drawSign(x, W - 250, sg.gm, 'المدير العام');
    await drawSign(x, 250, sg.ex, 'المدير التنفيذي');
    return c;
  };

  /* ================= توقيعات الشهادات ================= */
  const isSuper = () => !!SL.me && SL.me.role === 'super' && !SL.demo;
  const signCfg = () => (SL.cache.dhikr || []).find(x => x.kind === 'certsign') || {};
  const loadImgSrc = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const drawSign = async (x, cx, cfg, def) => {
    cfg = cfg || {}; const LY = 985, BW = 280, BH = 96, title = cfg.title || def;
    if (cfg.img) {
      const im = await loadImgSrc(cfg.img);
      if (im) { const k = Math.min(BW / im.width, BH / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, cx - w / 2, LY - 6 - h, w, h); }
    } else if (cfg.name) { fit(x, cfg.name, cx, LY - 14, 50, 700, '#12306b', BW); }
    x.fillStyle = '#b8902f'; x.fillRect(cx - 140, LY, 280, 3);
    if (cfg.name && cfg.img) T(x, cfg.name, cx, LY + 34, `700 28px ${FONT}`, '#2f2e25');
    T(x, title, cx, LY + 64, `700 27px ${FONT}`, '#0f5a46');
  };
  const INKS = { auto: null, black: [17, 17, 20], navy: [18, 48, 107], green: [15, 90, 70] };
  const inkify = (file, ink) => new Promise(res => {
    const fr = new FileReader(); fr.onerror = () => res(null);
    fr.onload = () => { const im = new Image(); im.onerror = () => res(null); im.onload = () => {
      const k = Math.min(1, 900 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h), px = d.data, n = w * h, L = new Uint8Array(n), hist = new Uint32Array(256); let transp = 0;
      for (let i = 0; i < n; i++) { const o = i * 4, l = (0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2]) | 0; L[i] = l; hist[l]++; if (px[o + 3] < 200) transp++; }
      const hasA = transp > n * 0.05; let acc = 0, bg = 255; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * 0.85) { bg = v; break; } } bg = Math.max(bg, 120);
      let x0 = w, y0 = h, x1 = -1, y1 = -1; const col = INKS[ink] || null;
      for (let i = 0; i < n; i++) {
        const o = i * 4; let a;
        if (hasA) a = px[o + 3] / 255; else { a = (bg - L[i] - 0.1 * bg) / (0.36 * bg); a = a < 0 ? 0 : a > 1 ? 1 : a; }
        if (a > 0.02) {
          if (col) { px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; }
          else { const mx = Math.max(px[o], px[o + 1], px[o + 2]), mn = Math.min(px[o], px[o + 1], px[o + 2]), sat = mx ? (mx - mn) / mx : 0;
            if (sat < 0.18) { px[o] = 18; px[o + 1] = 24; px[o + 2] = 40; } else { px[o] = px[o] * 0.7; px[o + 1] = px[o + 1] * 0.7; px[o + 2] = px[o + 2] * 0.7; } }
          a = Math.min(1, a * 1.25);
          if (a > 0.25) { const X = i % w, Y = (i / w) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
        }
        px[o + 3] = Math.round(a * 255);
      }
      if (x1 < 0) return res(null);
      g.putImageData(d, 0, 0); const m = 6; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1, sk = Math.min(1, 560 / cw, 220 / ch), o = document.createElement('canvas'); o.width = Math.max(1, Math.round(cw * sk)); o.height = Math.max(1, Math.round(ch * sk));
      const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height); res(o.toDataURL('image/png'));
    }; im.src = fr.result; }; fr.readAsDataURL(file);
  });
  const SG = { gm: null, ex: null, ink: { gm: 'auto', ex: 'auto' } };
  const sgDraft = () => { const c = signCfg(); if (!SG.gm) SG.gm = Object.assign({}, c.gm || {}); if (!SG.ex) SG.ex = Object.assign({}, c.ex || {}); };
  const tSign = () => {
    if (!isSuper()) return '<div class="card"><div class="empty">هذا القسم للإدارة العليا فقط.</div></div>'; sgDraft();
    const blk = (k, def) => { const d = SG[k]; return `<div class="card"><h3>${k === 'gm' ? '✍️ توقيع المدير العام (يمين الشهادة)' : '✍️ توقيع المدير التنفيذي (يسار الشهادة)'}</h3><div class="col">
      <input type="text" id="sg_${k}_t" placeholder="المسمى (${def})" value="${E(d.title || '')}" maxlength="40">
      <input type="text" id="sg_${k}_n" placeholder="الاسم (اختياري — يظهر بدل التوقيع لو لم ترفع صورة)" value="${E(d.name || '')}" maxlength="50">
      <div class="seg" id="sg_${k}_ink">${[['auto', 'لونه الأصلي'], ['black', 'أسود'], ['navy', 'أزرق'], ['green', 'أخضر']].map(i => `<button data-act="sgInk" data-k="${k}" data-i="${i[0]}" class="${SG.ink[k] === i[0] ? 'on' : ''}">${i[1]}</button>`).join('')}</div>
      <label class="btn sec block" style="cursor:pointer">📤 رفع صورة التوقيع<input type="file" accept="image/*" data-chg="sgFile" data-k="${k}" id="sg_${k}_f" hidden></label>
      <div class="center" style="background:#fffdf5;border:1px dashed #b8902f;border-radius:12px;padding:10px;min-height:90px;display:grid;place-items:center">${d.img ? `<img src="${d.img}" alt="" style="max-width:260px;max-height:100px">` : `<span class="muted small">${d.name ? E(d.name) : 'لا يوجد توقيع'}</span>`}</div>
      ${d.img ? `<button class="btn sm sec" data-act="sgDel" data-k="${k}">حذف الصورة</button>` : ''}</div></div>`; };
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">✍️ توقيعات الشهادات</h2><div class="hint">ارفع صورة التوقيع (ورقة بيضاء وقلم، أو صورة شفافة). يزيل التطبيق الخلفية تلقائياً ويقصّ الحواف ويصغّره ليظهر نظيفاً فوق الخط. ولو لم ترفع صورة وكتبت الاسم فقط يظهر الاسم بدل التوقيع.</div></div>
      ${blk('gm', 'المدير العام')}${blk('ex', 'المدير التنفيذي')}
      <div class="row" style="gap:8px"><button class="btn grow" data-act="sgSave">حفظ التوقيعات</button><button class="btn sec" data-act="sgPrev">معاينة الشهادة</button></div>`;
  };
  const sgRead = () => ['gm', 'ex'].forEach(k => { const t = $('#sg_' + k + '_t'), n = $('#sg_' + k + '_n'); if (t) SG[k].title = t.value.trim(); if (n) SG[k].name = n.value.trim(); });
  document.addEventListener('change', async e => {
    const f = e.target; if (!f || f.dataset.chg !== 'sgFile' || !f.files || !f.files[0]) return; const k = f.dataset.k; sgRead();
    const img = await inkify(f.files[0], SG.ink[k]); if (!img) return ui.toast('لم أتمكن من قراءة التوقيع، جرّب صورة أوضح'); SG[k].img = img; SG[k].src = null; SL.render(true);
  });
  SL.act.sgInk = async el => { sgRead(); SG.ink[el.dataset.k] = el.dataset.i; SL.render(true); ui.toast('اللون يُطبَّق عند رفع الصورة'); };
  SL.act.sgDel = el => { sgRead(); delete SG[el.dataset.k].img; SL.render(true); };
  SL.act.sgSave = () => {
    if (!isSuper()) return; sgRead(); const clean = o => { const r = {}; if (o.title) r.title = o.title; if (o.name) r.name = o.name; if (o.img) r.img = o.img; return r; };
    const d = { kind: 'certsign', gm: clean(SG.gm), ex: clean(SG.ex), ts: Date.now() }; SL.queue('dhikr', 'certsign', d, { merge: false });
    SL.cache.dhikr = [Object.assign({ id: 'certsign' }, d)].concat((SL.cache.dhikr || []).filter(x => x.id !== 'certsign')); ui.toast('تم حفظ التوقيعات ✓'); SL.render(true);
  };
  SL.act.sgPrev = () => { sgRead(); const keep = signCfg(), tmp = { id: 'certsign', kind: 'certsign', gm: SG.gm, ex: SG.ex }; SL.cache.dhikr = [tmp].concat((SL.cache.dhikr || []).filter(x => x.id !== 'certsign')); showImg(drawCert, { name: 'اسم الطالب', rank: 1, fajrStreak: 30, fajrDays: 28, ym: ymOf(new Date()) }, 'preview.png', '🎓 معاينة'); setTimeout(() => { SL.cache.dhikr = (keep && keep.id ? [keep] : []).concat((SL.cache.dhikr || []).filter(x => x.id !== 'certsign')); }, 1500); };

  /* ================= مؤسسو التطبيق (شارة بجوار الاسم) ================= */
  const founders = () => ((SL.cache.settings || {}).founders) || [];
  SL.founderOf = sid => founders().find(f => f.sid === sid);
  SL.founderBadge = sid => { const f = SL.founderOf(sid); return f ? `<span class="fnd">⭐ ${E(f.t || 'مؤسس التطبيق')}</span>` : ''; };
  const FD = { q: '' };
  const tFounders = () => {
    if (!isSuper()) return '<div class="card"><div class="empty">هذا القسم للإدارة العليا فقط.</div></div>';
    const cur = founders(), q = FD.q.trim(), st = (SL.cache.users || []).filter(u => u.role === 'student' && (!q || (u.name || '').includes(q) || (u.phone || '').includes(q))).slice(0, 40);
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">⭐ مؤسسو التطبيق</h2><div class="hint">تظهر شارة ذهبية بجوار اسم المؤسس في لوحة الشرف وملفه الشخصي وصفحات الجميع.</div>
      <div class="col" style="margin-top:8px">${cur.map(f => `<div class="prow" style="align-items:center"><div class="ic">⭐</div><div class="grow"><div class="nm">${E(f.name)}</div><div class="tm">${E(f.t)}</div></div><button class="btn sm sec" data-act="fdDel" data-s="${E(f.sid)}">إزالة</button></div>`).join('') || '<div class="empty">لم يُحدَّد مؤسسون بعد.</div>'}</div></div>
      <div class="card"><h3>➕ إضافة مؤسس</h3><div class="col"><input type="text" id="fdT" value="مؤسس التطبيق" maxlength="30" placeholder="اللقب (مثال: مؤسسة التطبيق)"><div class="row" style="gap:8px"><input type="text" id="fdQ" class="grow" placeholder="ابحث بالاسم أو الهاتف" value="${E(FD.q)}"><button class="btn sm" data-act="fdFind">بحث</button></div>
      ${st.map(u => `<div class="prow" style="align-items:center"><div class="grow"><div class="nm">${E(u.name)}</div><div class="tm num" dir="ltr">${E(u.phone || '')}</div></div><button class="btn sm" data-act="fdAdd" data-s="${E(u.sid)}">تعيين</button></div>`).join('') || '<div class="empty">لا نتائج.</div>'}</div></div>`;
  };
  const fdSave = list => { SL.queue('settings', 'app', { founders: list }, { merge: true }); SL.cache.settings = Object.assign({}, SL.cache.settings || {}, { founders: list }); SL.render(true); };
  SL.act.fdFind = () => { FD.q = (($('#fdQ') || {}).value || ''); SL.render(true); };
  SL.act.fdAdd = el => { const u = (SL.cache.users || []).find(x => x.sid === el.dataset.s); if (!u) return; const t = ((($('#fdT') || {}).value) || 'مؤسس التطبيق').trim().slice(0, 30) || 'مؤسس التطبيق'; fdSave(founders().filter(f => f.sid !== u.sid).concat([{ sid: u.sid, name: u.name, t }])); ui.toast('تم التعيين ⭐'); };
  SL.act.fdDel = el => fdSave(founders().filter(f => f.sid !== el.dataset.s));
  (SL.xTabs = SL.xTabs || []).push(['founders', '⭐ المؤسسون', tFounders, isSuper]);
  (SL.xTabs = SL.xTabs || []).push(['certsign', '✍️ توقيعات الشهادات', tSign, isSuper]);
  const wrapTxt = (x, s, maxW) => { const w = s.split(' '), L = []; let cur = ''; w.forEach(t => { const n = cur ? cur + ' ' + t : t; if (x.measureText(n).width > maxW && cur) { L.push(cur); cur = t; } else cur = n; }); if (cur) L.push(cur); return L; };
  const repMsg = (s) => s.fajrPct >= 90 ? 'ما شاء الله! شهر عامر بالفجر والطاعة، ثبّتك الله وزادك من فضله 🌟' : s.fajrPct >= 60 ? 'بارك الله فيك! التزامك رائع، حاول تكمل الفجر كل يوم والشهر القادم يكون أجمل 💪' : s.fajrPct >= 30 ? 'بداية طيبة! خطوة بخطوة، حاول تزوّد أيام الفجر هذا الشهر بإذن الله 🌱' : 'كل رحلة تبدأ بخطوة. ابدأ بالفجر يوماً بعد يوم وستفرح بنفسك 🤍';
  const drawReport = async o => {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), s = o.s; await fonts();
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f4a39'); g.addColorStop(1, '#06231b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(216,180,90,.55)'; x.lineWidth = 4; x.strokeRect(30, 30, W - 60, H - 60);
    await drawLogo(x, W / 2, 140, 120, o.noLogo); T(x, 'مبادرة أشبال الفجر', W / 2, 252, `800 36px ${FONT}`, '#f3d98b');
    T(x, 'تقريري الشهري', W / 2, 330, `800 62px ${FONT}`, '#fff'); fit(x, o.name, W / 2, 400, 48, 700, '#f3d98b', 880); T(x, ymName(o.ym), W / 2, 450, `500 30px ${FONT}`, 'rgba(255,255,255,.75)');
    x.lineWidth = 26; x.strokeStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(W / 2, 640, 120, 0, 7); x.stroke();
    x.strokeStyle = '#f3d98b'; x.lineCap = 'round'; x.beginPath(); x.arc(W / 2, 640, 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.005, s.fajrPct / 100)); x.stroke();
    x.font = `800 68px ${FONT}`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.direction = 'ltr'; x.fillText(N(s.fajrPct) + '٪', W / 2, 655); x.direction = 'rtl'; T(x, 'نسبة الالتزام بالفجر', W / 2, 800, `600 30px ${FONT}`, '#f3d98b');
    const tile = (cx, cy, v, l) => { x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); (x.roundRect ? x.roundRect(cx - 230, cy, 460, 120, 22) : x.rect(cx - 230, cy, 460, 120)); x.fill(); T(x, v, cx, cy + 62, `800 54px ${FONT}`, '#fff'); T(x, l, cx, cy + 100, `500 26px ${FONT}`, 'rgba(255,255,255,.7)'); };
    tile(W / 2 - 250, 850, N(s.fajrTotal) + ' / ' + N(s.elapsed), 'أيام الفجر'); tile(W / 2 + 250, 850, N(s.prayers), 'عدد الصلوات');
    tile(W / 2 - 250, 995, N(s.pages), 'صفحات القرآن'); tile(W / 2 + 250, 995, N(s.dhikr), 'عدد التسبيحات');
    x.font = `600 32px ${FONT}`; x.direction = 'rtl'; const L = wrapTxt(x, repMsg(s), 860); L.forEach((l, i) => T(x, l, W / 2, 1180 + i * 46, `600 32px ${FONT}`, '#f3d98b'));
    T(x, 'تحت إدارة مبادرة أشبال الفجر', W / 2, H - 70, `600 26px ${FONT}`, 'rgba(255,255,255,.7)'); return c;
  };
  const blobOf = (c) => new Promise((res, rej) => { try { c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/png'); } catch (e) { rej(e); } });
  const makeImg = async (draw, o) => { let c = await draw(o); try { return await blobOf(c); } catch (e) { c = await draw(Object.assign({}, o, { noLogo: true })); return blobOf(c); } };
  const showImg = async (draw, o, fname, title, evt) => {
    ui.toast('جارٍ التجهيز…', 1500);
    try { const b = await makeImg(draw, o), url = URL.createObjectURL(b); SL._hi = { url, fname, evt };
      ui.sheet(`<h2 style="margin:0 0 8px;text-align:center;font-size:18px">${E(title)}</h2><img src="${url}" alt="" style="width:100%;border-radius:12px;border:1px solid var(--border)"><div class="row" style="margin-top:10px;gap:8px"><button class="btn grow" data-act="hiSave">⬇️ تحميل كصورة</button><button class="btn sec grow" data-act="hiPrint">🖨️ طباعة</button></div><button class="btn block" style="margin-top:8px" data-act="hiShare">📤 شارك مع أصدقائك</button>`); }
    catch (e) { ui.toast('تعذّر إنشاء الصورة'); }
  };
  SL.act.hiSave = () => { hiEvt('حفظ'); const a = document.createElement('a'); a.href = SL._hi.url; a.download = SL._hi.fname; document.body.appendChild(a); a.click(); a.remove(); };
  const hiEvt = v => { const h = SL._hi; if (h && h.evt && SL.event) { try { SL.event('print', h.evt(v), 'pr_' + (SL.me ? SL.me.sid : '') + '_' + h.fname + '_' + v + '_' + SL.dkey()); } catch (e) { } } };
  SL.act.hiPrint = () => {
    hiEvt('طبع');
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:-9999px;width:1px;height:1px;border:0'; document.body.appendChild(f);
    f.srcdoc = `<html><head><style>@page{margin:0}html,body{margin:0}img{width:100%;display:block}</style></head><body><img src="${SL._hi.url}"></body></html>`;
    f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { ui.toast('تعذّرت الطباعة — حمّل الصورة واطبعها'); } setTimeout(() => f.remove(), 60000); };
  };

  /* ---------- الشهادات (الطالب) ---------- */
  const certCards = () => { const m = myCerts(); if (!m.length) return ''; return `<div class="card"><h3 style="margin:0 0 8px">🎓 شهاداتي</h3><div class="col">${m.map(c => `<div class="prow" style="align-items:center"><div class="ic">${['', '🥇', '🥈', '🥉'][c.e.rank] || '🏅'}</div><div class="grow"><div class="nm">المركز ${ORD[c.e.rank]} — ${ymName(c.ym)}</div><div class="tm">${N(c.e.fajrStreak)} يوم فجر متصل</div></div><button class="btn sm" data-act="hCert" data-ym="${c.ym}" data-r="${c.e.rank}">عرض</button></div>`).join('')}</div></div>`; };
  SL.act.hCert = el => { const t = tops().find(x => x.ym === el.dataset.ym), e = t && t.list.find(x => x.rank === +el.dataset.r && (!SL.me || isStaff() ? true : x.sid === SL.me.sid)); if (!e) return; showImg(drawCert, { name: e.name, rank: e.rank, fajrStreak: e.fajrStreak, fajrDays: e.fajrDays, ym: t.ym }, `certificate-${t.ym}-${e.rank}.png`, '🎓 شهادة تقدير', v => `🎓 ${e.name} ${v} شهادة تقدير المركز ${ORD[e.rank]} لشهر ${ymName(t.ym)}`); };

  /* ---------- التقرير الشهري (الطالب) ---------- */
  SL.act.hReport = el => {
    const cur = ymOf(new Date()), ym = (el && el.dataset && el.dataset.ym) || cur, s = myMonth(ym); SL._hrep = { ym, s };
    if (el && el.dataset && el.dataset.ym) ui.close();
    ui.sheet(`<h2 style="margin:0 0 4px;text-align:center">📊 تقريري الشهري</h2><div class="seg" style="margin:8px 0"><button data-act="hReport" data-ym="${prevYm()}" class="${ym === prevYm() ? 'on' : ''}">${ymName(prevYm())}</button><button data-act="hReport" data-ym="${cur}" class="${ym === cur ? 'on' : ''}">${ymName(cur)}</button></div>
      <div class="center"><div class="ringp" style="--p:${s.fajrPct}%"><b class="num">${N(s.fajrPct)}٪</b></div><div class="small muted">نسبة الالتزام بالفجر</div></div>
      <div class="statg" style="margin-top:12px">${[['🌅', 'أيام الفجر', N(s.fajrTotal) + '/' + N(s.elapsed)], ['🔥', 'أطول فجر متصل', N(s.fajrStreak)], ['🕌', 'عدد الصلوات', N(s.prayers)], ['📖', 'صفحات القرآن', N(s.pages)], ['📿', 'التسبيحات', N(s.dhikr)], ['🌙', 'أيام الورد', N(s.wird)]].map(t => `<div class="stile"><div>${t[0]}</div><b class="num">${t[2]}</b><small>${t[1]}</small></div>`).join('')}</div>
      <div class="small" style="line-height:1.9;margin:12px 0;text-align:center">${E(repMsg(s))}</div>
      <button class="btn block" data-act="hRepImg">🖼️ حفظ التقرير كصورة</button>`);
  };
  SL.act.hRepImg = () => { const r = SL._hrep; if (!r) return; ui.close(); showImg(drawReport, { name: SL.me.name, ym: r.ym, s: r.s }, `report-${r.ym}.png`, '📊 تقريري الشهري', v => `📊 ${SL.me.name} ${v} تقريره الشهري لشهر ${ymName(r.ym)}`); };

  /* ================= الإدارة: التقرير الشهري الشامل ================= */
  const MR = SL._mr = { ym: ymOf(new Date()), rows: null, busy: false, err: '' };
  const tMR = () => {
    const rows = MR.rows, sc = rows ? scored(rows) : [], pub = tops().find(x => x.ym === MR.ym);
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">📊 التقرير الشهري الشامل</h2><div class="hint">يعرض أيام الفجر والورد والتسبيح والترتيب لكل الطلاب. أفضل ١٠ يُنشرون تلقائياً كشهادات في أول الشهر التالي.</div>
      <div class="row" style="margin-top:10px;gap:8px"><input type="month" id="mrYm" class="grow" value="${MR.ym}" max="${ymOf(new Date())}" style="padding:10px"><button class="btn" data-act="mrLoad" ${MR.busy ? 'disabled' : ''}>${MR.busy ? 'جارٍ التحميل…' : 'عرض التقرير'}</button></div>${MR.err ? `<div class="hint" style="color:var(--bad)">${E(MR.err)}</div>` : ''}</div>
    ${rows ? `<div class="card"><div class="row"><h3 class="grow" style="margin:0">${ymName(MR.ym)} — ${N(rows.length)} طالب</h3><button class="btn sm sec" data-act="mrCsv">⬇️ تصدير CSV</button></div>
      <div class="scroll" style="margin-top:8px"><table class="tbl"><thead><tr><th>#</th><th>الطالب</th><th>أيام الفجر</th><th>فجر متصل</th><th>الصلوات</th><th>الورد</th><th>التسبيح</th><th>القرآن</th></tr></thead><tbody>${rows.map(r => `<tr><td class="num">${N(r.rank)}</td><td>${E(r.name)}</td><td class="num">${N(r.fajrDays)}</td><td class="num">${N(r.fajrStreak)}</td><td class="num">${N(r.prayers)}</td><td class="num">${N(r.wird)}</td><td class="num">${N(r.dhikr)}</td><td class="num">${N(r.pages)}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">لا توجد بيانات</td></tr>'}</tbody></table></div></div>
      <div class="card"><div class="row"><h3 class="grow" style="margin:0">🎓 أفضل ١٠ — شهادات</h3><button class="btn sm" data-act="mrPub">${pub ? 'تحديث النشر' : 'نشر للطلاب'}</button></div>
        <div class="col" style="margin-top:8px">${sc.slice(0, 10).map((r, i) => `<div class="prow" style="align-items:center"><div class="ic">${['🥇', '🥈', '🥉'][i] || '🏅'}</div><div class="grow"><div class="nm">${E(r.name)}</div><div class="tm">${N(r.fajrStreak)} فجر متصل · ${N(r.fajrDays)} فجر</div></div><button class="btn sm sec" data-act="mrCert" data-i="${i}">شهادة</button></div>`).join('') || '<div class="empty">لا يوجد متصدرون</div>'}</div>
        <div class="hint" style="margin-top:6px">${pub ? '✅ منشورة للطلاب — كل طالب يرى شهادته في صفحة إنجازاتي.' : 'لم تُنشر بعد. تُنشر تلقائياً عند فتح أي مدرّس للتطبيق بعد انتهاء الشهر.'}</div></div>` : ''}`;
  };
  SL.act.mrLoad = async () => {
    const v = ($('#mrYm') || {}).value; if (v) MR.ym = v; if (!SL.cloud || !SL.cloud.enabled || !navigator.onLine) { MR.err = 'التقرير الشامل يحتاج اتصالاً بالإنترنت.'; return SL.render(true); }
    MR.busy = true; MR.err = ''; SL.render(true); try { MR.rows = await monthData(MR.ym); } catch (e) { MR.err = 'تعذّر تحميل البيانات — تأكد من الإنترنت.'; } MR.busy = false; SL.render(true);
  };
  SL.act.mrCsv = () => {
    if (!MR.rows) return; const H = ['الترتيب', 'الطالب', 'أيام الفجر', 'أيام الفجر المتصلة', 'الفجر في المسجد', 'الصلوات', 'الورد', 'التسبيح', 'صفحات القرآن'], q = v => '"' + String(v).replace(/"/g, '""') + '"';
    const lines = [H.map(q).join(',')].concat(MR.rows.map(r => [r.rank, r.name, r.fajrDays, r.fajrStreak, r.fajrMosque, r.prayers, r.wird, r.dhikr, r.pages].map(q).join(',')));
    const b = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `ashbal-report-${MR.ym}.csv`; document.body.appendChild(a); a.click(); a.remove();
  };
  SL.act.mrPub = () => { if (!MR.rows) return; const n = publishTop10(MR.ym, MR.rows); ui.toast(n ? `تم نشر شهادات أفضل ${N(n)} ✓` : 'لا يوجد متصدرون للنشر'); SL.render(true); };
  SL.act.mrCert = el => { const r = scored(MR.rows || [])[+el.dataset.i]; if (!r) return; showImg(drawCert, { name: r.name, rank: +el.dataset.i + 1, fajrStreak: r.fajrStreak, fajrDays: r.fajrDays, ym: MR.ym }, `certificate-${MR.ym}-${+el.dataset.i + 1}.png`, '🎓 شهادة تقدير', v => `🎓 ${v === 'طبع' ? 'طُبعت' : 'حُفظت'} شهادة تقدير ${r.name} — المركز ${N(+el.dataset.i + 1)} لشهر ${ymName(MR.ym)}`); };
  (SL.xTabs = SL.xTabs || []).push(['mreport', '📊 التقرير الشهري', tMR]);

  /* ---------- تلقائي: نشر أفضل ١٠ للشهر الماضي + تهنئة الطالب ---------- */
  let t10 = false;
  const autoTop10 = async () => {
    if (t10 || !SL.me || !isStaff() || SL.demo || !SL.cloud || !SL.cloud.enabled || !navigator.onLine) return;
    const ym = prevYm(), tried = loadLS('t10try', {}); if (tops().some(x => x.ym === ym) || (tried[ym] && Date.now() - tried[ym] < 6 * 3600e3)) return;
    t10 = true; tried[ym] = Date.now(); saveLS('t10try', tried);
    try { const rows = await monthData(ym), n = publishTop10(ym, rows); if (n) { ui.toast(`🎓 تم إنشاء شهادات أفضل ${N(n)} لشهر ${ymName(ym)} تلقائياً`, 5000); SL.render(true); } } catch (e) { t10 = false; }
  };
  const congrats = () => {
    if (!SL.me || isStaff()) return; const seen = loadLS('t10seen', {}), t = tops()[0]; if (!t || seen[t.ym]) return; const e = t.list.find(x => x.sid === SL.me.sid); seen[t.ym] = 1; saveLS('t10seen', seen);
    if (e) { SL.sound.play('wird'); ui.toast(`🎓 مبروك! أنت من أفضل ١٠ في شهر ${ymName(t.ym)} — شهادتك في «إنجازاتي»`, 7000); }
  };
  let boot = 0;

  /* واجهة للملفات الأخرى (عالم الأشبال) */
  const avatarCanvas = async (sid, S) => {
    const p = prof(sid), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); let im = null, a = null;
    if (p.img) im = await loadImgSrc(p.img);
    else if (p.sv !== undefined && SVG[p.sv]) { const v = SVG[p.sv]; im = await loadImgSrc('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${v.bg[0]}"/><stop offset="1" stop-color="${v.bg[1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>${v.d}</svg>`)); }
    if (im) { const k = Math.max(S / im.width, S / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (S - w) / 2, (S - h) / 2, w, h); return c; }
    a = PRESETS[p.av] || ['🙂', '#334155', '#0f172a']; const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, a[1]); g.addColorStop(1, a[2]); x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.font = `${S * .5}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a[0], S / 2, S / 2 + S * .04); return c;
  };
  SL._h = { showImg, T, fit, drawLogo, FONT, fonts, avatarCanvas, ymName, ymOf, prof, PF: () => PF, badgeInfo: byKey, rankInfo: i => RANKS[i] || RANKS[0], myMonth, myData, signCfg, drawSign, wrapTxt, MONTHS, tops, rarCol: i => RAR[i], monthData, ORD };
  SL.on('data', () => { if (!SL.me) return; startProfiles(); if (!boot) { boot = 1; setTimeout(async () => { await pullActs(); pushProfile(); autoTop10(); congrats(); }, 6000); } });
  setInterval(() => { if (SL.me) { startProfiles(); pushProfile(); autoTop10(); } }, 5 * 60000);
})(window.SL);
