/* صلاتي — لوحة التحليلات للإدارة: رسوم بيانية دقيقة للمبادرة كلها ولكل طالب وكل نشاط */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const PR = () => SL.PRAYERS;
  const PC = { fajr: '#5b8def', dhuhr: '#e0a82e', asr: '#e0792e', maghrib: '#c8506b', isha: '#7b61c9' };
  const CL = { acc: 'var(--accent)', acc2: 'var(--accent2)', ok: '#2e9d6a', bad: '#d9534f', warn: '#e0a82e', blue: '#3b82c4', violet: '#8b6fd6', teal: '#14a3a3' };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
  const r1 = v => Math.round(v * 10) / 10, pc = v => Math.round(v * 100);
  const pct = v => N(pc(v)) + '٪';
  const WD = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const CAT = { t: ['📿', 'التسبيح'], a: ['🌅', 'الأذكار'], u: ['🤲', 'الأدعية'], q: ['📖', 'القرآن'], d: ['✅', 'الأعمال'], k: ['🧠', 'سؤال اليوم'], c: ['🎯', 'التحديات'], v: ['🎬', 'الفيديوهات'], g: ['🎮', 'الألعاب'], y: ['🌙', 'السنن والأعمال'] };
  const grade = s => s >= 90 ? { t: 'ممتاز', c: '#0f7a4d' } : s >= 75 ? { t: 'جيد جداً', c: '#2b8a3e' } : s >= 60 ? { t: 'جيد', c: '#b8860b' } : s >= 40 ? { t: 'مقبول', c: '#d9822b' } : { t: 'يحتاج متابعة', c: '#b3402a' };

  /* ================= المصدر والبيانات ================= */
  const S = { view: 'ov', range: 14, sid: null, sort: 'score', loading: false, X: null };
  let DATA = null; // بيانات محمّلة لفترة أطول من السحابة
  const src = () => DATA || { D: SL.cache.daysAll || {}, A: SL.cache.actsAll || {}, W: SL.cache.wirdAll || {}, from: SL.rangeFrom() };
  const students = () => (SL.cache.users || []).filter(u => u.role !== 'admin' && u.role !== 'super');
  const loadRange = async n => {
    if (!navigator.onLine || !SL.cloud || !SL.cloud.enabled) return ui.toast('تحميل فترة أطول يحتاج اتصالاً بالإنترنت', 4000);
    S.loading = true; SL.render(true);
    try {
      await SL.ensureAuth(); const to = SL.dkey(), from = SL.dkey(SL.addDays(new Date(), -(n + 1))), db = SL.fs(), rng = c => db.collection(c).where('date', '>=', from).where('date', '<=', to);
      const [d, w, a] = await Promise.all([SL.getOnce(rng('days')), SL.getOnce(rng('wirdDone')), SL.getOnce(rng('acts'))]);
      DATA = { D: SL.snapMap(d), W: SL.snapMap(w), A: SL.snapMap(a), from };
    } catch (e) { ui.toast('تعذّر التحميل — تأكد من الاتصال', 4000); }
    S.loading = false; SL.render(true);
  };

  /* ================= الحساب ================= */
  const expectedFor = (k, now, todayK) => k < todayK ? 5 : PR().filter(p => SL.timesFor(SL.fromKey(k))[p.id] + SL.winMs(p.id) < now).length;
  const compute = () => {
    const { D, A, W, from } = src(), todayK = SL.dkey(), now = Date.now(), keys = [];
    for (let i = S.range - 1; i >= 0; i--) { const k = SL.dkey(SL.addDays(new Date(), -i)); if (k >= from) keys.push(k); }
    const exp = {}; keys.forEach(k => exp[k] = expectedFor(k, now, todayK));
    const users = students(), byS = {}, first = {};
    const touch = (sid, date) => { if (!first[sid] || date < first[sid]) first[sid] = date; };
    Object.keys(D).forEach(id => { const d = D[id]; if (d && d.sid && d.p) touch(d.sid, d.date); });
    Object.keys(A).forEach(id => { const d = A[id]; if (d && d.sid) touch(d.sid, d.date); });
    users.forEach(u => { byS[u.sid] = { u, days: [], first: first[u.sid] || null }; });
    const cat = {}, games = {}, catDay = {}; Object.keys(CAT).forEach(c => { cat[c] = { n: 0, stu: new Set(), pts: 0 }; catDay[c] = {}; });
    const act = {}; // sid_date -> {cat:n}
    Object.keys(A).forEach(id => { const d = A[id]; if (!d || !d.sid || !d.z || !byS[d.sid] || !keys.includes(d.date)) return; const r = act[id] = {};
      for (const key in d.z) { const e = d.z[key]; if (!e) continue; const c = key[0]; if (!CAT[c] || !(e.done || e.ok || e.n > 0)) continue; r[c] = (r[c] || 0) + 1; cat[c].n++; cat[c].stu.add(d.sid); cat[c].pts += SL.actPts(key, e); catDay[c][d.date] = (catDay[c][d.date] || 0) + 1;
        if (c === 'g' && key[1] === '_') { const g = games[key] || (games[key] = { t: e.title || key, n: 0, stu: new Set() }); g.n++; g.stu.add(d.sid); } } });
    Object.values(byS).forEach(b => {
      keys.forEach(k => {
        if (!b.first || k < b.first) { b.days.push(null); return; }
        const p = (D[b.u.sid + '_' + k] || {}).p || {}, ids = PR().map(x => x.id).filter(id => p[id]), ac = act[b.u.sid + '_' + k] || {};
        b.days.push({ k, pr: ids.length, fj: p.fajr ? 1 : 0, ms: ids.filter(id => p[id].where === 'mosque').length, p, exp: exp[k], wird: W[b.u.sid + '_' + k] ? 1 : 0, ac, acN: (ac.a || 0) + (ac.y || 0) });
      });
      const L = b.days.filter(d => d && d.exp > 0), full = L.filter(d => d.exp === 5);
      b.vals = full.map(d => d.pr); b.mean = mean(b.vals); b.sd = sd(b.vals);
      b.rate = L.length ? L.reduce((s, d) => s + d.pr, 0) / L.reduce((s, d) => s + d.exp, 0) : 0;
      const fjD = L.filter(d => d.exp > 0 && (d.k < todayK || SL.timesFor(SL.fromKey(d.k)).fajr + SL.winMs('fajr') < now)), n = Math.max(1, L.length);
      b.fajr = fjD.length ? fjD.reduce((s, d) => s + d.fj, 0) / fjD.length : 0; b.wirdR = L.reduce((s, d) => s + d.wird, 0) / n; b.actR = Math.min(1, L.reduce((s, d) => s + d.acN, 0) / (2 * n));
      b.mosque = L.reduce((s, d) => s + d.ms, 0); b.total = L.reduce((s, d) => s + d.pr, 0); b.active = L.length;
      b.score = L.length ? Math.round(b.rate * 60 + b.fajr * 15 + b.wirdR * 15 + b.actR * 10) : 0;
      b.reg = b.mean >= 1 ? Math.max(0, Math.min(100, Math.round(100 * (1 - b.sd / 2.5)))) : null; // انتظام
      const a7 = full.slice(-7).map(d => d.pr), p7 = full.slice(-14, -7).map(d => d.pr); b.tr = a7.length >= 3 && p7.length >= 3 ? mean(a7) - mean(p7) : null;
      const last3 = b.days.slice(-4, -1).filter(Boolean), prior = full.slice(0, -3).map(d => d.pr);
      b.drop = false; if (last3.length === 3 && prior.length >= 7) { const m3 = mean(last3.map(d => d.pr)), s = Math.max(sd(prior), .6); b.drop = m3 < mean(prior) - 1.5 * s && mean(prior) - m3 >= 1; b.z = (m3 - mean(prior)) / s; }
      const rec = b.days.slice(-4, -1); b.idle = !!b.first && rec.length === 3 && rec.every(d => !d || (d.pr === 0 && !d.wird && !d.acN)) && b.first < keys[keys.length - 4];
      b.trendS = b.days.map(d => d ? d.pr : null);
    });
    const list = Object.values(byS).filter(b => b.first);
    // سلسلة المجموعة
    const grp = keys.map(k => { let s = 0, e = 0, f = 0, ef = 0, act = 0; list.forEach(b => { const d = b.days[keys.indexOf(k)]; if (d && d.exp > 0) { s += d.pr; e += d.exp; act += (d.pr > 0 || d.wird || d.acN) ? 1 : 0; if (d.k < todayK || SL.timesFor(SL.fromKey(d.k)).fajr + SL.winMs('fajr') < now) { f += d.fj; ef++; } } });
      return { k, rate: e ? s / e : null, fajr: ef ? f / ef : null, act, cnt: list.filter(b => { const d = b.days[keys.indexOf(k)]; return d; }).length }; });
    const per = PR().map(p => { let c = 0, e = 0; list.forEach(b => b.days.forEach(d => { if (d && d.k !== todayK && d.exp === 5) { e++; if (d.p[p.id]) c++; } })); return { p, v: e ? c / e : 0 }; });
    const where = { mosque: 0, home: 0 }; list.forEach(b => b.days.forEach(d => { if (d) PR().forEach(p => { const x = d.p[p.id]; if (x) where[x.where === 'mosque' ? 'mosque' : 'home']++; }); }));
    const heat = WD.map((w, wd) => PR().map(p => { let c = 0, e = 0; list.forEach(b => b.days.forEach(d => { if (d && d.exp === 5 && SL.fromKey(d.k).getDay() === wd) { e++; if (d.p[p.id]) c++; } })); return e ? c / e : null; }));
    return { keys, list, grp, per, where, heat, cat, catDay, games, todayK, all: users.length };
  };

  /* ================= مكوّنات الرسم ================= */
  const CH = {}; let chN = 0;
  const lineChart = (o) => {
    const id = 'ch' + (++chN), W = 340, H = o.h || 176, L = 32, R = 10, T = 12, B = 24, iw = W - L - R, ih = H - T - B, n = o.labels.length, max = o.max || Math.max(1, ...o.series.flatMap(s => s.v.filter(x => x != null))), min = o.min || 0;
    const X = i => L + (n === 1 ? iw / 2 : i * iw / (n - 1)), Y = v => T + ih - (v - min) / (max - min) * ih, f = o.fmt || (v => N(r1(v)));
    let g = ''; for (let i = 0; i <= 4; i++) { const v = min + (max - min) * i / 4, y = Y(v); g += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".12"/><text x="${L - 5}" y="${y + 3.5}" text-anchor="end" font-size="9.5" fill="currentColor" opacity=".6">${(o.yf || f)(v)}</text>`; }
    const step = Math.max(1, Math.ceil(n / 6)); for (let i = 0; i < n; i += step) g += `<text x="${X(i)}" y="${H - 7}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity=".6">${E(o.labels[i])}</text>`;
    if (o.band) { const lo = Math.max(min, o.band.m - o.band.s), hi = Math.min(max, o.band.m + o.band.s); g += `<rect x="${L}" y="${Y(hi)}" width="${iw}" height="${Math.max(1, Y(lo) - Y(hi))}" fill="${CL.ok}" opacity=".12"/><line x1="${L}" x2="${W - R}" y1="${Y(o.band.m)}" y2="${Y(o.band.m)}" stroke="${CL.ok}" stroke-dasharray="5 4" opacity=".8"/>`; }
    o.series.forEach(s => { let d = '', pen = false, area = ''; s.v.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
      if (o.area && o.series.length === 1) { const pts = s.v.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean); if (pts.length > 1) area = `<path d="M${pts[0][0]} ${T + ih} ${pts.map(p => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')} L${pts[pts.length - 1][0]} ${T + ih}Z" fill="${s.c}" opacity=".13"/>`; }
      g += area + `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`; if (n <= 31) s.v.forEach((v, i) => { if (v != null) g += `<circle cx="${X(i)}" cy="${Y(v)}" r="${n > 20 ? 2.2 : 3}" fill="${s.c}"/>`; }); });
    const hit = o.labels.map((l, i) => `<rect class="cHit" data-c="${id}" data-i="${i}" x="${X(i) - iw / n / 2}" y="${T}" width="${iw / n}" height="${ih}" fill="transparent"/>`).join('');
    CH[id] = { labels: o.labels, series: o.series, f, X0: L, X: Array.from({ length: n }, (_, i) => X(i)) };
    return `<div class="cWrap" dir="ltr"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${E(o.title || 'رسم بياني')}">${g}<line class="cCur" id="${id}c" x1="0" x2="0" y1="${T}" y2="${T + ih}" stroke="currentColor" opacity="0" stroke-width="1"/>${hit}</svg></div>
      <div class="cRead small" id="${id}r">${o.legend ? o.series.map(s => `<span class="lg"><i style="background:${s.c}"></i>${E(s.name)}</span>`).join('') : ''}${o.band ? `<span class="lg"><i style="background:${CL.ok};opacity:.5"></i>المتوسط ± الانحراف</span>` : ''}<span class="muted"> · المس الرسم لقراءة القيم</span></div>`;
  };
  const barChart = (o) => {
    const W = 340, H = o.h || 170, L = 8, R = 8, T = 18, B = 34, n = o.items.length, iw = W - L - R, bw = Math.min(46, iw / n * .62), max = o.max || Math.max(1e-9, ...o.items.map(x => x.v)), f = o.fmt || (v => N(r1(v)));
    let g = ''; o.items.forEach((x, i) => { const cx = L + (i + .5) * iw / n, h = Math.max(1.5, x.v / max * (H - T - B)), y = H - B - h; g += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="5" fill="${x.c || CL.acc}"/><text x="${cx}" y="${y - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${f(x.v)}</text><text x="${cx}" y="${H - 16}" text-anchor="middle" font-size="10.5" fill="currentColor" opacity=".75">${E(x.l)}</text>${x.s ? `<text x="${cx}" y="${H - 4}" text-anchor="middle" font-size="9" fill="currentColor" opacity=".5">${E(x.s)}</text>` : ''}`; });
    return `<div class="cWrap" dir="ltr"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="currentColor" opacity=".25"/></svg></div>`;
  };
  const donut = (parts, center) => {
    const tot = parts.reduce((s, p) => s + p.v, 0) || 1, R = 46, C2 = 2 * Math.PI * R; let off = 0;
    const arcs = parts.map(p => { const l = p.v / tot * C2, a = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${p.c}" stroke-width="18" stroke-dasharray="${l} ${C2 - l}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`; off += l; return a; }).join('');
    return `<div class="dnRow"><svg viewBox="0 0 120 120" width="124" height="124" role="img"><circle r="${R}" cx="60" cy="60" fill="none" stroke="currentColor" opacity=".1" stroke-width="18"/>${arcs}<text x="60" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">${center[0]}</text><text x="60" y="74" text-anchor="middle" font-size="9.5" fill="currentColor" opacity=".7">${center[1]}</text></svg><div>${parts.map(p => `<div class="lg2"><i style="background:${p.c}"></i>${E(p.l)} <b class="num">${N(p.v)}</b> <span class="muted">(${pct(p.v / tot)})</span></div>`).join('')}</div></div>`;
  };
  const spark = (vals, w = 84, h = 24) => { const n = vals.length, pts = vals.map((v, i) => v == null ? null : [i * (w - 4) / Math.max(1, n - 1) + 2, h - 3 - v / 5 * (h - 6)]).filter(Boolean); if (pts.length < 2) return '<span class="muted">—</span>'; return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" dir="ltr"><path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
  const heatCell = (v, col) => v == null ? `<div class="hmC" style="opacity:.25">—</div>` : `<div class="hmC" style="background:color-mix(in srgb,${col} ${Math.round(8 + v * 82)}%,var(--card2));color:${v > .55 ? '#fff' : 'inherit'}">${N(pc(v))}</div>`;
  const hbars = (rows, o = {}) => `<div class="hbs">${rows.map(r => `<div class="hb"><span class="hl">${r.l}</span><span class="ht"><i style="width:${Math.max(1.5, Math.min(100, r.v / (o.max || 1) * 100))}%;background:${r.c || CL.acc}"></i></span><b class="hv num">${r.t != null ? r.t : N(r1(r.v))}</b></div>`).join('')}</div>`;
  const kpi = (ic, v, l, sub) => `<div class="anaK"><div class="ic">${ic}</div><b class="num">${v}</b><span>${l}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const card = (t, body, note) => `<div class="card anaC"><h3>${t}</h3>${body}${note ? `<div class="hint" style="margin-top:6px">${note}</div>` : ''}</div>`;
  const regT = b => b.reg == null ? ['غير نشط', 'var(--muted)'] : b.reg >= 80 ? ['منتظم جداً', CL.ok] : b.reg >= 60 ? ['منتظم', CL.teal] : b.reg >= 40 ? ['متذبذب', CL.warn] : ['متقطع', CL.bad];
  const trT = b => b.tr == null ? '<span class="muted">—</span>' : b.tr > .4 ? `<b style="color:${CL.ok}">▲ ${N(r1(b.tr))}</b>` : b.tr < -.4 ? `<b style="color:${CL.bad}">▼ ${N(r1(Math.abs(b.tr)))}</b>` : '<span class="muted">● ثابت</span>';
  const lab = k => { const d = SL.fromKey(k); return N(d.getDate()) + '/' + N(d.getMonth() + 1); };

  /* ================= العروض ================= */
  const vOverview = X => {
    const L = X.list, live = X.grp.filter(g => g.rate != null), rates = live.filter(g => g.k !== X.todayK).map(g => g.rate), m = mean(rates), s = sd(rates);
    const today = X.grp.find(g => g.k === X.todayK) || {}, avgScore = L.length ? Math.round(mean(L.map(b => b.score))) : 0, regs = L.filter(b => b.reg != null).map(b => b.reg);
    const bins = [0, 0, 0, 0, 0]; L.forEach(b => bins[Math.min(4, Math.floor(b.score / 20))]++);
    const sorted = L.slice().sort((a, b) => b.score - a.score), mos = X.where.mosque + X.where.home;
    return `<div class="anaKs">${kpi('👥', N(L.length), 'طالب نشط', `من ${N(X.all)} مسجّلين`)}${kpi('🕌', today.rate != null ? pct(today.rate) : '—', 'التزام اليوم', 'حتى الآن')}${kpi('📊', pct(m), 'متوسط الالتزام', `الانحراف ± ${N(r1(s * 100))}٪`)}${kpi('🎯', N(avgScore), 'متوسط الدرجة', grade(avgScore).t)}${kpi('🧭', regs.length ? N(Math.round(mean(regs))) + '٪' : '—', 'متوسط الانتظام', 'كلما ارتفع كان أثبت')}${kpi('🏛️', mos ? pct(X.where.mosque / mos) : '—', 'في المسجد', 'من الصلوات المسجّلة')}</div>
      ${card('📈 التزام المبادرة اليومي', lineChart({ title: 'الالتزام اليومي', labels: X.grp.map(g => lab(g.k)), series: [{ name: 'الصلوات', c: CL.acc, v: X.grp.map(g => g.rate == null ? null : g.rate * 100) }, { name: 'الفجر', c: CL.violet, v: X.grp.map(g => g.fajr == null ? null : g.fajr * 100) }], max: 100, fmt: v => N(Math.round(v)) + '٪', yf: v => N(Math.round(v)), band: rates.length >= 4 ? { m: m * 100, s: s * 100 } : null, legend: 1 }), 'النسبة = الصلوات المسجّلة ÷ المتوقعة لجميع الطلاب النشطين. المنطقة الخضراء هي المتوسط ± الانحراف المعياري، وما خرج عنها يوم غير معتاد.')}
      ${card('🕌 الالتزام بكل صلاة', barChart({ items: X.per.map(x => ({ l: x.p.name, v: x.v * 100, c: PC[x.p.id] })), max: 100, fmt: v => N(Math.round(v)) + '٪' }), 'من الأيام المكتملة فقط.')}
      ${card('🕋 المسجد والبيت', donut([{ l: 'في المسجد', v: X.where.mosque, c: CL.acc }, { l: 'في البيت', v: X.where.home, c: CL.warn }], [mos ? pct(X.where.mosque / mos) : '—', 'مسجد']))}
      ${card('🗓️ أيام الأسبوع × الصلوات', `<div class="hm"><div class="hmR"><span class="hmL"></span>${PR().map(p => `<div class="hmH">${p.name}</div>`).join('')}</div>${X.heat.map((r, i) => `<div class="hmR"><span class="hmL">${WD[i]}</span>${r.map(v => heatCell(v, CL.acc)).join('')}</div>`).join('')}</div>`, 'نسبة الالتزام بالمئة. الخلية الباهتة = أضعف وقت، فركّز عليه بتذكير أو نشاط خاص.')}
      ${card('📊 توزيع درجات الطلاب', barChart({ items: bins.map((v, i) => ({ l: `${N(i * 20)}–${N(i * 20 + 20)}`, v, c: i >= 3 ? CL.ok : i === 2 ? CL.warn : CL.bad })), fmt: v => N(v), h: 150 }), `المتوسط ${N(avgScore)} · الانحراف ${N(r1(sd(L.map(b => b.score))))} — الانحراف الكبير يعني فجوة واسعة بين الطلاب.`)}
      ${card('🏅 الأعلى والأحوج للمتابعة', `<div class="cols2"><div><b class="small">الأعلى</b>${sorted.slice(0, 5).map(b => `<div class="sm" data-act="anaS" data-s="${E(b.u.sid)}"><span>${E(b.u.name)}</span><b class="num">${N(b.score)}</b></div>`).join('')}</div><div><b class="small">الأحوج</b>${sorted.slice(-5).reverse().map(b => `<div class="sm" data-act="anaS" data-s="${E(b.u.sid)}"><span>${E(b.u.name)}</span><b class="num" style="color:${CL.bad}">${N(b.score)}</b></div>`).join('')}</div></div>`)}`;
  };
  const vStudents = X => {
    const key = { score: b => -b.score, reg: b => -(b.reg == null ? -1 : b.reg), tr: b => (b.tr == null ? 9 : b.tr), name: b => b.u.name }[S.sort], L = X.list.slice().sort((a, b) => { const x = key(a), y = key(b); return typeof x === 'string' ? x.localeCompare(y, 'ar') : x - y; });
    return `<div class="card"><div class="seg" style="margin-bottom:8px">${[['score', 'الدرجة'], ['reg', 'الانتظام'], ['tr', 'التراجع'], ['name', 'الاسم']].map(a => `<button data-act="anaSort" data-k="${a[0]}" class="${S.sort === a[0] ? 'on' : ''}">${a[1]}</button>`).join('')}</div>
      <div class="hint" style="margin-bottom:6px">اضغط على أي طالب لتحليل مفصّل. الاتجاه = متوسط آخر ٧ أيام مقابل ٧ قبلها (صلوات/يوم).</div>
      ${L.map(b => { const g = grade(b.score), r = regT(b); return `<div class="stR" data-act="anaS" data-s="${E(b.u.sid)}"><div class="grow"><b>${E(b.u.name)}</b><div class="small muted">${spark(b.trendS)}</div></div><div class="stC"><span class="badge" style="background:${g.c};color:#fff">${N(b.score)} · ${g.t}</span><span class="small" style="color:${r[1]}">${r[0]}${b.reg != null ? ' ' + N(b.reg) + '٪' : ''}</span><span class="small">${trT(b)}</span></div></div>`; }).join('') || '<div class="empty">لا بيانات</div>'}</div>`;
  };
  const vStudent = X => {
    const b = X.list.find(x => x.u.sid === S.sid); if (!b) return '<div class="empty">لا بيانات لهذا الطالب</div>';
    const g = grade(b.score), r = regT(b), done = b.days.filter(d => d && d.exp === 5), grpRate = mean(X.list.map(x => x.rate)), grpFj = mean(X.list.map(x => x.fajr)), grpW = mean(X.list.map(x => x.wirdR)), grpA = mean(X.list.map(x => x.actR));
    const wdP = WD.map((w, wd) => { const d = done.filter(x => SL.fromKey(x.k).getDay() === wd); return { l: w, v: d.length ? mean(d.map(x => x.pr)) : 0, n: d.length }; });
    const worst = wdP.filter(x => x.n).sort((a, c) => a.v - c.v)[0], z = X.list.length > 2 ? (b.score - mean(X.list.map(x => x.score))) / (sd(X.list.map(x => x.score)) || 1) : 0;
    let cur = 0, best = 0; b.days.forEach(d => { if (d && d.exp === 5 && d.pr === 5) { cur++; best = Math.max(best, cur); } else if (d && d.exp === 5) cur = 0; });
    const cats = Object.keys(CAT).map(c => ({ c, n: b.days.reduce((s, d) => s + (d ? (d.ac[c] || 0) : 0), 0) })).filter(x => x.n).sort((a, c) => c.n - a.n);
    return `<div class="row" style="margin-bottom:8px;align-items:center"><button class="btn sm sec" data-act="anaBack">‹ الطلاب</button><b class="grow" style="font-size:17px">${E(b.u.name)}</b><span class="badge" style="background:${g.c};color:#fff">${N(b.score)} · ${g.t}</span></div>
      <div class="anaKs">${kpi('🕌', pct(b.rate), 'الالتزام', `${N(b.total)} صلاة`)}${kpi('🌅', pct(b.fajr), 'الفجر')}${kpi('🧭', b.reg == null ? '—' : N(b.reg) + '٪', 'الانتظام', `<span style="color:${r[1]}">${r[0]}</span>`)}${kpi('📏', N(r1(b.sd)), 'الانحراف المعياري', `المتوسط ${N(r1(b.mean))} صلاة/يوم`)}${kpi('🔥', N(best), 'أطول سلسلة ٥/٥')}${kpi('📍', (z >= 0 ? '+' : '') + N(r1(z)), 'الموقع بين الطلاب', 'بالانحرافات المعيارية')}</div>
      ${card('📈 الصلوات اليومية', lineChart({ title: 'صلوات اليوم', labels: b.days.map((d, i) => lab(X.keys[i])), series: [{ name: 'الصلوات', c: CL.acc, v: b.days.map(d => d ? d.pr : null) }], max: 5, area: 1, fmt: v => N(r1(v)) + ' من ٥', yf: v => N(Math.round(v)), band: b.vals.length >= 4 ? { m: b.mean, s: b.sd } : null, legend: 1 }), 'الخط المتقطع = متوسط الطالب، والمنطقة الخضراء = المعتاد له (± انحراف). نقطة خارجها = يوم غير معتاد لهذا الطالب.')}
      ${card('🗓️ خريطة الصلوات', `<div class="hm2" dir="ltr"><div class="hmR2"><span class="hmL"></span>${b.days.map((d, i) => `<div class="hmD">${N(SL.fromKey(X.keys[i]).getDate())}</div>`).join('')}</div>${PR().map(p => `<div class="hmR2"><span class="hmL" dir="rtl">${p.name}</span>${b.days.map(d => `<div class="hmX" style="background:${!d ? 'transparent' : d.p[p.id] ? (d.p[p.id].where === 'mosque' ? CL.ok : CL.warn) : d.exp === 0 || (d.k === X.todayK && d.exp < 5) ? 'var(--card2)' : 'color-mix(in srgb,' + CL.bad + ' 35%,var(--card2))'}"></div>`).join('')}</div>`).join('')}</div><div class="small" style="margin-top:6px"><span class="lg"><i style="background:${CL.ok}"></i>مسجد</span><span class="lg"><i style="background:${CL.warn}"></i>بيت</span><span class="lg"><i style="background:color-mix(in srgb,${CL.bad} 35%,var(--card2))"></i>فائتة</span></div>`)}
      ${card('⚖️ مقارنة بمتوسط المبادرة', hbars([{ l: 'الصلوات', v: b.rate, t: pct(b.rate), c: CL.acc }, { l: 'متوسط الكل', v: grpRate, t: pct(grpRate), c: 'var(--muted)' }, { l: 'الفجر', v: b.fajr, t: pct(b.fajr), c: CL.violet }, { l: 'متوسط الكل', v: grpFj, t: pct(grpFj), c: 'var(--muted)' }, { l: 'الورد', v: b.wirdR, t: pct(b.wirdR), c: CL.teal }, { l: 'متوسط الكل', v: grpW, t: pct(grpW), c: 'var(--muted)' }, { l: 'الأذكار والأعمال', v: b.actR, t: pct(b.actR), c: CL.blue }, { l: 'متوسط الكل', v: grpA, t: pct(grpA), c: 'var(--muted)' }]))}
      ${card('📅 أقوى وأضعف الأيام', barChart({ items: wdP.map(x => ({ l: x.l, v: x.v, c: x === worst ? CL.bad : CL.acc, s: x.n ? '' : '—' })), max: 5, h: 150, fmt: v => N(r1(v)) }), worst ? `الأضعف: <b>${worst.l}</b> بمتوسط ${N(r1(worst.v))} صلاة. فكّر في تذكير خاص يوم ${worst.l}.` : '')}
      ${cats.length ? card('🧩 أنشطته في التطبيق', hbars(cats.map(x => ({ l: CAT[x.c][0] + ' ' + CAT[x.c][1], v: x.n, t: N(x.n), c: CL.blue })), { max: cats[0].n })) : ''}
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn sec grow" data-act="parOne" data-s="${E(b.u.sid)}">📄 تقرير ولي الأمر</button></div>`;
  };
  const vActivity = X => {
    const cats = Object.keys(CAT).map(c => ({ c, n: X.cat[c].n, stu: X.cat[c].stu.size, pts: X.cat[c].pts })).sort((a, b) => b.n - a.n), L = X.list.length || 1, pr = X.list.reduce((s, b) => s + b.total, 0), wd = X.list.reduce((s, b) => s + b.days.reduce((x, d) => x + (d ? d.wird : 0), 0), 0), mx = Math.max(1, ...cats.map(c => c.n), pr, wd);
    const top3 = cats.filter(c => c.n).slice(0, 3), palette = [CL.acc, CL.violet, CL.warn];
    const games = Object.values(X.games).sort((a, b) => b.n - a.n).slice(0, 10);
    return `${card('🧩 كل أنشطة التطبيق', hbars([{ l: '🕌 الصلوات', v: pr, t: N(pr), c: CL.acc }, { l: '📖 الورد (أيام)', v: wd, t: N(wd), c: CL.teal }].concat(cats.filter(c => c.n).map(c => ({ l: CAT[c.c][0] + ' ' + CAT[c.c][1], v: c.n, t: N(c.n), c: CL.blue }))), { max: mx }), 'عدد الإنجازات المسجّلة (طالب-يوم) في الفترة المختارة.')}
      ${card('👥 نسبة المشاركة', hbars(cats.map(c => ({ l: CAT[c.c][0] + ' ' + CAT[c.c][1], v: c.stu / L, t: `${N(c.stu)} من ${N(L)} · ${pct(c.stu / L)}`, c: c.stu / L < .3 ? CL.bad : c.stu / L < .6 ? CL.warn : CL.ok })), { max: 1 }), 'الأحمر = نشاط قليل المشاركة، يستحق ترويجاً أو تحفيزاً.')}
      ${top3.length ? card('📈 اتجاه أكثر ٣ أنشطة', lineChart({ title: 'اتجاه الأنشطة', labels: X.keys.map(lab), series: top3.map((c, i) => ({ name: CAT[c.c][1], c: palette[i], v: X.keys.map(k => X.catDay[c.c][k] || 0) })), legend: 1, fmt: v => N(Math.round(v)) })) : ''}
      ${card('⭐ النقاط حسب النشاط', hbars(cats.filter(c => c.pts).map(c => ({ l: CAT[c.c][0] + ' ' + CAT[c.c][1], v: c.pts, t: N(c.pts), c: CL.acc2 })), { max: Math.max(1, ...cats.map(c => c.pts)) }))}
      ${games.length ? card('🎮 الألعاب الأكثر لعباً', hbars(games.map(g => ({ l: E(g.t), v: g.n, t: `${N(g.n)} · ${N(g.stu.size)} لاعب`, c: CL.violet })), { max: games[0].n })) : ''}`;
  };
  const vAlerts = X => {
    const L = X.list, drop = L.filter(b => b.drop).sort((a, b) => a.z - b.z), idle = L.filter(b => b.idle), irr = L.filter(b => b.reg != null && b.reg < 45 && b.mean >= 1.5 && b.vals.length >= 7), star = L.filter(b => b.mean >= 4.5 && b.reg >= 80 && b.vals.length >= 7);
    const sec = (t, ic, arr, why, f) => `<div class="card anaC"><h3>${ic} ${t} <span class="badge ${arr.length ? 'acc' : ''} num">${N(arr.length)}</span></h3><div class="hint" style="margin-bottom:6px">${why}</div>${arr.length ? arr.map(b => `<div class="sm" data-act="anaS" data-s="${E(b.u.sid)}"><span>${E(b.u.name)}</span><span class="small muted">${f(b)}</span></div>`).join('') : '<div class="small muted">لا أحد حالياً ✓</div>'}</div>`;
    return sec('تراجع مفاجئ', '🔻', drop, 'متوسط آخر ٣ أيام أقل من مستواه المعتاد بأكثر من ١٫٥ انحراف معياري.', b => `${N(r1(Math.abs(b.z)))} انحراف تحت المعتاد`)
      + sec('منقطعون', '💤', idle, 'لم يسجّلوا أي نشاط خلال آخر ٣ أيام بعد أن كانوا نشطين. تواصل معهم أو مع ولي الأمر.', b => 'لا نشاط منذ ٣ أيام أو أكثر')
      + sec('متذبذبون', '🎢', irr, 'يصلّون أحياناً بكثرة وأحياناً قليلاً (انتظام أقل من ٤٥٪). يحتاجون عادة ثابتة.', b => `انتظام ${N(b.reg)}٪`)
      + sec('مثاليون ثابتون', '🌟', star, 'متوسط ٤٫٥ صلاة أو أكثر مع انتظام عالٍ. يستحقون التكريم.', b => `${N(r1(b.mean))}/٥ · ${N(b.reg)}٪`);
  };

  /* ================= الواجهة ================= */
  const tAna = () => {
    let X; try { X = S.X = compute(); } catch (e) { console.warn(e); return '<div class="card empty">تعذّر حساب التحليلات</div>'; }
    const v = S.view === 'stu' && S.sid ? 'one' : S.view, avail = Math.round((SL.fromKey(SL.dkey()) - SL.fromKey(src().from)) / 864e5) + 1;
    const body = { ov: vOverview, stu: vStudents, one: vStudent, act: vActivity, al: vAlerts }[v](X);
    return `<div class="card"><h2 style="margin:0 0 2px;font-size:18px">📊 لوحة التحليلات</h2><div class="hint">رسوم دقيقة للمبادرة وكل طالب وكل نشاط. الغياب = لم يُسجَّل في التطبيق.</div>
      <div class="seg" style="margin-top:8px">${[['ov', 'نظرة عامة'], ['stu', 'الطلاب'], ['act', 'الأنشطة'], ['al', 'تنبيهات']].map(a => `<button data-act="anaView" data-v="${a[0]}" class="${(S.view === a[0]) ? 'on' : ''}">${a[1]}</button>`).join('')}</div>
      <div class="seg" style="margin-top:8px">${[7, 14, 30, 60, 90].map(n => `<button data-act="anaRange" data-n="${n}" class="${S.range === n ? 'on' : ''}">${N(n)} يوم</button>`).join('')}</div>
      ${S.range > avail ? `<div class="hint" style="margin-top:6px;color:var(--bad,#d9534f)">البيانات المتاحة محلياً ${N(avail)} يوماً فقط. <button class="btn sm" data-act="anaLoad">📥 تحميل ${N(S.range)} يوماً</button></div>` : ''}${S.loading ? '<div class="hint" style="margin-top:6px">⏳ جارٍ التحميل من السحابة…</div>' : ''}</div>${body}
      <div class="hint center" style="margin:10px 4px;line-height:1.9">الانحراف المعياري (σ) يقيس تشتّت أداء الطالب حول متوسطه: صغير = منتظم، كبير = متقطع. الانتظام = ١٠٠٪ − (σ ÷ ٢٫٥). الدرجة بنفس معادلة تقرير ولي الأمر.</div>`;
  };
  SL.act.anaView = el => { S.view = el.dataset.v; if (S.view !== 'stu') S.sid = null; SL.render(true); };
  SL.act.anaRange = el => { S.range = +el.dataset.n; SL.render(true); };
  SL.act.anaLoad = () => loadRange(S.range);
  SL.act.anaSort = el => { S.sort = el.dataset.k; SL.render(true); };
  SL.act.anaS = el => { S.view = 'stu'; S.sid = el.dataset.s; SL.render(true); window.scrollTo(0, 0); };
  SL.act.anaBack = () => { S.sid = null; SL.render(true); };
  /* قراءة قيم الرسم عند اللمس/المرور */
  const read = e => {
    const t = e.target && e.target.closest ? e.target.closest('.cHit') : null; if (!t) return; if (e.type === 'pointermove' && e.pressure === 0 && e.pointerType === 'touch') return;
    const c = CH[t.dataset.c]; if (!c) return; const i = +t.dataset.i, r = document.getElementById(t.dataset.c + 'r'), cur = document.getElementById(t.dataset.c + 'c');
    if (cur) { cur.setAttribute('x1', c.X[i]); cur.setAttribute('x2', c.X[i]); cur.setAttribute('opacity', '.45'); }
    if (r) r.innerHTML = `<b>${E(c.labels[i])}</b> ` + c.series.map(s => `<span class="lg"><i style="background:${s.c}"></i>${E(s.name)}: <b>${s.v[i] == null ? '—' : c.f(s.v[i])}</b></span>`).join('');
  };
  document.addEventListener('pointerdown', read); document.addEventListener('pointermove', read);

  (SL.xTabs = SL.xTabs || []).push(['ana', '📊 التحليلات', tAna]);
  SL._ana = { compute, S };
})(window.SL);
