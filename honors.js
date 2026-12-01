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
      for (const k in z) { const e = z[k] || {}; any = true; const c = k[0];
        if (c === 't' && k[1] === '_') dhikr += e.n || 0; else if (k === 'q') pages += e.n || 0; else if (c === 'a' && k[1] === '_' && e.done) adhkar++; else if (k === 'u') duas += e.n || 0; else if (c === 'd' && k[1] === '_' && e.done) duas++;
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
  let PF = loadLS('prof', {});                  // ملفات الجميع (من السحابة)
  let MINE = loadLS('mine', {});                // ملفي المحلي {av, img}
  const prof = sid => (SL.me && sid === SL.me.sid) ? Object.assign({}, PF[sid] || {}, MINE) : (PF[sid] || {});
  const avInner = p => p.img ? `<img src="${p.img}" alt="">` : (() => { const a = PRESETS[p.av] || null; return a ? `<span class="avp" style="background:linear-gradient(145deg,${a[1]},${a[2]})">${a[0]}</span>` : `<span class="avp" style="background:linear-gradient(145deg,#334155,#0f172a)">🙂</span>`; })();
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
    const d = { sid: SL.me.sid, name: SL.me.name, tb: L.top.map(b => b.k), rk: L.rk.i, pts: L.m.points, ts: Date.now() };
    if (MINE.img) d.img = MINE.img; if (MINE.av !== undefined && !MINE.img) d.av = MINE.av;
    const sig = JSON.stringify([d.tb, d.rk, d.img ? d.img.length : 0, d.av, d.name]); if (!force && sig === pushed) return;
    pushed = sig; saveLS('pushed', sig); SL.queue('profiles', SL.me.sid, d, { merge: false });
    PF[SL.me.sid] = d; saveLS('prof', PF);
  };
  SL.act.hAvatar = () => {
    const p = prof(SL.me.sid);
    ui.sheet(`<h2 style="margin:0 0 10px;text-align:center">📷 صورتي الشخصية</h2><div class="center">${SL.avatarHtml(SL.me.sid, 92)}</div>
      <label class="btn block" style="margin-top:12px;cursor:pointer">رفع صورة من جهازك<input type="file" id="hFile" accept="image/*" hidden></label>
      <div class="hint" style="margin:12px 0 6px">أو اختر صورة جاهزة</div><div class="avgrid">${PRESETS.map((a, i) => `<button data-act="hPreset" data-i="${i}" class="avbtn ${!p.img && p.av === i ? 'on' : ''}"><span class="avp" style="background:linear-gradient(145deg,${a[1]},${a[2]})">${a[0]}</span></button>`).join('')}</div>
      ${p.img || p.av !== undefined ? '<button class="btn sec block" style="margin-top:10px" data-act="hAvClear">إزالة الصورة</button>' : ''}`);
  };
  const afterAv = () => { saveLS('mine', MINE); pushProfile(true); ui.close(); ui.toast('تم حفظ الصورة ✓'); SL.render(true); };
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
      <div class="nm">${E(SL.me.name)}</div><div class="muted small num" dir="ltr">${E(SL.me.phone || '')}</div><div>${rk.r[2]} <b>${rk.r[1]}</b> · <span class="num">${N(m.points)}</span> نقطة</div>
      <div class="bdgrow" style="justify-content:center">${best3.map(bdg).join('')}</div></div>
      <div class="bar" style="margin-top:12px"><i style="width:${rk.pct}%"></i></div><div class="small muted" style="margin-top:4px;text-align:center">${rk.next ? `باقي <b class="num">${N(rk.left)}</b> نقطة لرتبة ${rk.next[2]} ${rk.next[1]}` : 'أعلى رتبة 👑'}</div>
      <div class="pfbtns"><button class="btn sec" data-act="hAvatar"><span>📷</span>صورتي</button><button class="btn sec" data-act="hBg"><span>🖼️</span>الخلفية</button><button class="btn sec" data-act="tab" data-t="settings"><span>🎨</span>المظهر</button><button class="btn sec" data-act="tab" data-t="messages"><span>💬</span>الرسائل</button><button class="btn sec" data-act="tab" data-t="honor"><span>🏆</span>الشرف</button><button class="btn sec" data-act="tab" data-t="settings"><span>⚙️</span>الإعدادات</button></div></div>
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
      return `<div class="hrow hr2 ${b.sid === me.sid ? 'me' : ''} ${i < 3 ? 'top' + (i + 1) : ''}"><div class="rk">${medals[i] || N(i + 1)}</div>${SL.avatarHtml(b.sid, 46, i + 1)}<div class="grow" style="min-width:0"><div class="nm">${E(b.name)}${b.sid === me.sid ? ' (أنت)' : ''}</div><div class="bdgrow" style="margin:2px 0">${tb.map(bdg).join('')}</div><div class="small muted">${N(b.cnt)} صلاة · ${N(b.dh)} تسبيح · ${N(b.qr)} صفحة قرآن · ${N(b.wd)} ورد</div></div><div class="pt num">${N(b.pts)}<div class="small muted" style="font-weight:400">نقطة</div></div></div>`; }).join('')}</div>`;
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
    T(x, 'إدارة المبادرة', W - 250, 1018, `700 32px ${FONT}`, '#0f5a46'); x.fillStyle = '#b8902f'; x.fillRect(W - 400, 1030, 300, 3);
    T(x, ymName(o.ym), 250, 1018, `600 28px ${FONT}`, '#4b4a3d'); x.fillRect(100, 1030, 300, 3);
    return c;
  };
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
  const showImg = async (draw, o, fname, title) => {
    ui.toast('جارٍ التجهيز…', 1500);
    try { const b = await makeImg(draw, o), url = URL.createObjectURL(b); SL._hi = { url, fname };
      ui.sheet(`<h2 style="margin:0 0 8px;text-align:center;font-size:18px">${E(title)}</h2><img src="${url}" alt="" style="width:100%;border-radius:12px;border:1px solid var(--border)"><div class="row" style="margin-top:10px;gap:8px"><button class="btn grow" data-act="hiSave">⬇️ تحميل كصورة</button><button class="btn sec grow" data-act="hiPrint">🖨️ طباعة</button></div>`); }
    catch (e) { ui.toast('تعذّر إنشاء الصورة'); }
  };
  SL.act.hiSave = () => { const a = document.createElement('a'); a.href = SL._hi.url; a.download = SL._hi.fname; document.body.appendChild(a); a.click(); a.remove(); };
  SL.act.hiPrint = () => {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:-9999px;width:1px;height:1px;border:0'; document.body.appendChild(f);
    f.srcdoc = `<html><head><style>@page{margin:0}html,body{margin:0}img{width:100%;display:block}</style></head><body><img src="${SL._hi.url}"></body></html>`;
    f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { ui.toast('تعذّرت الطباعة — حمّل الصورة واطبعها'); } setTimeout(() => f.remove(), 60000); };
  };

  /* ---------- الشهادات (الطالب) ---------- */
  const certCards = () => { const m = myCerts(); if (!m.length) return ''; return `<div class="card"><h3 style="margin:0 0 8px">🎓 شهاداتي</h3><div class="col">${m.map(c => `<div class="prow" style="align-items:center"><div class="ic">${['', '🥇', '🥈', '🥉'][c.e.rank] || '🏅'}</div><div class="grow"><div class="nm">المركز ${ORD[c.e.rank]} — ${ymName(c.ym)}</div><div class="tm">${N(c.e.fajrStreak)} يوم فجر متصل</div></div><button class="btn sm" data-act="hCert" data-ym="${c.ym}" data-r="${c.e.rank}">عرض</button></div>`).join('')}</div></div>`; };
  SL.act.hCert = el => { const t = tops().find(x => x.ym === el.dataset.ym), e = t && t.list.find(x => x.rank === +el.dataset.r && (!SL.me || isStaff() ? true : x.sid === SL.me.sid)); if (!e) return; showImg(drawCert, { name: e.name, rank: e.rank, fajrStreak: e.fajrStreak, fajrDays: e.fajrDays, ym: t.ym }, `certificate-${t.ym}-${e.rank}.png`, '🎓 شهادة تقدير'); };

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
  SL.act.hRepImg = () => { const r = SL._hrep; if (!r) return; ui.close(); showImg(drawReport, { name: SL.me.name, ym: r.ym, s: r.s }, `report-${r.ym}.png`, '📊 تقريري الشهري'); };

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
  SL.act.mrCert = el => { const r = scored(MR.rows || [])[+el.dataset.i]; if (!r) return; showImg(drawCert, { name: r.name, rank: +el.dataset.i + 1, fajrStreak: r.fajrStreak, fajrDays: r.fajrDays, ym: MR.ym }, `certificate-${MR.ym}-${+el.dataset.i + 1}.png`, '🎓 شهادة تقدير'); };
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
  SL.on('data', () => { if (!SL.me) return; startProfiles(); if (!boot) { boot = 1; setTimeout(async () => { await pullActs(); pushProfile(); autoTop10(); congrats(); }, 6000); } });
  setInterval(() => { if (SL.me) { startProfiles(); pushProfile(); autoTop10(); } }, 5 * 60000);
})(window.SL);
