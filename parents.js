/* صلاتي — رقم ولي الأمر + تقارير أولياء الأمور (يومي / أسبوعي) بالأختام والتوقيعات */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui, H = () => SL._h;
  const isStaff = () => !!SL.me && !SL.demo && (SL.me.role === 'admin' || SL.me.role === 'super');

  /* ================= جهة الطالب: رقم ولي الأمر ================= */
  SL.parentPhone = () => SL.load('parent', '');
  SL.saveParent = async (phone) => {
    SL.save('parent', phone);
    if (SL.me && SL.me.sid) SL.queue('parents', SL.me.sid, { sid: SL.me.sid, name: SL.me.name, phone: SL.me.phone, parent: phone, ts: Date.now() }, { merge: true });
  };
  const checkParent = p => { p = SL.normPhone(p); if (!SL.validPhone(p)) return 'رقم ولي الأمر غير صحيح — اكتبه بالشكل 01xxxxxxxxx'; if (SL.me && p === SL.me.phone) return 'اكتب رقم ولي أمرك، وليس رقمك أنت'; return ''; };
  SL.checkParent = checkParent;
  const ask = (edit) => {
    ui.sheet(`<div style="text-align:center;font-size:42px">👨‍👩‍👦</div><h2 style="margin:6px 0;text-align:center;font-size:19px">${edit ? 'رقم ولي الأمر' : 'رقم ولي أمرك من فضلك'}</h2>
      <div class="small muted" style="line-height:1.9;text-align:center;margin-bottom:10px">تصل إلى ولي أمرك تقارير متابعة عن صلاتك وورِدك من إدارة المبادرة. الرقم لا يظهر لأي طالب ولا يُستخدم لغير ذلك.</div>
      <label class="f">رقم ولي الأمر<input type="tel" id="pPar" inputmode="numeric" placeholder="01xxxxxxxxx" value="${E(SL.parentPhone())}"></label>
      <button class="btn block" style="margin-top:12px" data-act="parSave">حفظ</button>`);
  };
  const gateEl = () => document.getElementById('parGate');
  const gate = () => {
    if (gateEl()) return; const d = document.createElement('div'); d.id = 'parGate';
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--bg,#fff);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto';
    d.innerHTML = `<div class="card" style="max-width:420px;width:100%;padding:22px"><div style="text-align:center;font-size:52px">👨‍👩‍👦</div><h2 style="margin:8px 0;text-align:center;font-size:20px">رقم ولي أمرك مطلوب</h2>
      <div class="small muted" style="line-height:1.9;text-align:center;margin-bottom:12px">لا يمكن متابعة استخدام التطبيق قبل تسجيل رقم ولي الأمر، لتصله تقارير متابعتك من إدارة المبادرة. الرقم لا يظهر لأي طالب.</div>
      <label class="f">رقم ولي الأمر<input type="tel" id="pPar" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="off"></label>
      <button class="btn block" style="margin-top:12px" data-act="parSave">حفظ ومتابعة</button></div>`;
    document.body.appendChild(d);
  };
  SL.act.parSave = () => { const p = SL.normPhone(SL.latinDigits(val('#pPar'))), er = checkParent(p); if (er) return ui.toast(er, 4500); SL.saveParent(p); const g = gateEl(); if (g) g.remove(); else ui.close(); ui.toast('تم حفظ رقم ولي الأمر ✓ شكراً لك 🤍'); if (SL.render) SL.render(true); };
  SL.act.parEdit = () => ask(true);
  const pull = async () => { // جهاز جديد: اجلب الرقم المحفوظ
    if (!SL.cloud || !SL.cloud.enabled || !navigator.onLine || !SL.me || !SL.me.sid) return;
    try { await SL.ensureAuth(); const d = await SL.getOnce(SL.fs().collection('parents').doc(SL.me.sid)); if (d.exists && d.data().parent) SL.save('parent', d.data().parent); } catch (e) { }
  };
  let busy = false;
  const oldAR = SL.afterRender;
  SL.afterRender = tab => {
    if (oldAR) oldAR(tab);
    if (SL.demo || !SL.me || isStaff() || SL.me.role !== 'student') { const g = gateEl(); if (g) g.remove(); return; }
    if (SL.parentPhone()) { const g = gateEl(); if (g) g.remove(); return; }
    if (busy || gateEl()) return; busy = true;
    pull().then(() => { busy = false; if (!SL.parentPhone()) gate(); });
  };
  const oldSet = SL.pages.settings;
  SL.pages.settings = () => { let h = oldSet(); if (!isStaff() && SL.me && SL.me.role === 'student' && !SL.demo) h += `<div class="card"><h3>👨‍👩‍👦 ولي الأمر</h3><div class="setrow"><span>رقم ولي الأمر<br><small class="muted num">${SL.parentPhone() ? E(SL.parentPhone()) : 'لم يُسجَّل بعد'}</small></span><button class="btn sm sec" data-act="parEdit">${SL.parentPhone() ? 'تعديل' : 'إضافة'}</button></div></div>`; return h; };

  /* ================= حساب مؤشرات الفترة ================= */
  const PR = () => SL.PRAYERS.map(p => p.id);
  const students = () => (SL.cache.users || []).filter(u => u.role !== 'admin' && u.role !== 'super');
  const parentOf = sid => { const p = (SL.cache.parents || []).find(x => x.sid === sid); return p ? p.parent : ''; };
  const keysOf = (from, to) => { const o = [], t = SL.dkey(); let d = SL.fromKey(from); for (let i = 0; i < 14; i++) { const k = SL.dkey(d); if (k > to || k > t) break; o.push(k); d = SL.addDays(d, 1); } return o; };
  const metrics = (sid, keys, D, A, W, pts) => {
    const n = keys.length || 1, grid = keys.map(k => (D[sid + '_' + k] || {}).p || {});
    let pr = 0, fj = 0, ms = 0;
    grid.forEach(p => { PR().forEach(id => { if (p[id]) { pr++; if (id === 'fajr') fj++; if (p[id].where === 'mosque' && !p[id].sus) ms++; } }); });
    let wd = 0, ad = 0, dd = 0, gm = 0;
    keys.forEach(k => { if (W[sid + '_' + k]) wd++; const z = (A[sid + '_' + k] || {}).z || {}; for (const key in z) { const e = z[key]; if (!e) continue; if (key[0] === 'a' && e.done) ad++; else if (key[0] === 'y' && e.done) dd++; else if (key[0] === 'g' && key[1] === '_' && e.done) gm++; } });
    const prayPct = pr / (5 * n), fajrPct = fj / n, wirdPct = Math.min(1, wd / n), actPct = Math.min(1, (ad + dd) / (2 * n));
    const score = Math.round((prayPct * 60 + fajrPct * 15 + wirdPct * 15 + actPct * 10));
    return { n, grid, pr, fj, ms, wd, ad, dd, gm, prayPct, fajrPct, wirdPct, actPct, score, pts: pts[sid] || 0 };
  };
  const GR = s => s >= 90 ? { t: 'ممتاز', c: '#0f7a4d', st: 5 } : s >= 75 ? { t: 'جيد جداً', c: '#2b8a3e', st: 4 } : s >= 60 ? { t: 'جيد', c: '#b8860b', st: 3 } : s >= 40 ? { t: 'مقبول', c: '#d9822b', st: 2 } : { t: 'يحتاج متابعة', c: '#b3402a', st: 1 };
  const comment = (name, m) => {
    const f = name.split(' ')[0], a = [['الصلوات', m.prayPct], ['الفجر', m.fajrPct], ['الورد', m.wirdPct]].sort((x, y) => y[1] - x[1]), best = a[0], worst = a[2], g = GR(m.score);
    if (m.pr === 0 && m.wd === 0) return `لم تُسجَّل لـ${f} أنشطة في هذه الفترة. نرجو تشجيعه بلطف على استخدام التطبيق وتسجيل صلاته، وسنكون معكم خطوة بخطوة.`;
    if (g.st >= 5) return `ما شاء الله تبارك الله! ${f} مثالٌ في الالتزام، وتميّزه واضح في ${best[0]}. نشكركم على رعايتكم، ونرجو الاستمرار والتشجيع الدائم.`;
    if (g.st === 4) return `أداء ${f} جيد جداً بفضل الله، وتميّز في ${best[0]}. يبقى الاهتمام بـ${worst[0]} ليصل إلى أعلى مستوى. بارك الله فيكم.`;
    if (g.st === 3) return `${f} يسير في الاتجاه الصحيح ويحسن في ${best[0]}. نرجو منكم مساعدته على ${worst[0]} بكلمة حنونة أو مكافأة بسيطة.`;
    return `${f} يحتاج لمزيد من الدعم. نبدأ بخطوة واحدة: ${worst[0]}، ونشجّعه على كل محاولة مهما صغرت. نحن معكم دائماً.`;
  };

  /* ================= رسم التقرير ================= */
  const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const sign = async (x, cx, cy, cfg, def, T, fit, FONT) => {
    cfg = cfg || {}; const BW = 250, BH = 86;
    if (cfg.img) { const im = await loadImg(cfg.img); if (im) { const k = Math.min(BW / im.width, BH / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, cx - w / 2, cy - 6 - h, w, h); } }
    else if (cfg.name) fit(x, cfg.name, cx, cy - 12, 44, 700, '#12306b', BW);
    x.fillStyle = '#b8902f'; x.fillRect(cx - 125, cy, 250, 3);
    T(x, cfg.title || def, cx, cy + 34, `700 25px ${FONT}`, '#0f5a46'); if (cfg.name && cfg.img) T(x, cfg.name, cx, cy + 64, `600 22px ${FONT}`, '#444');
  };
  const stamp = (x, cx, cy, r, T, FONT) => {
    x.save(); x.translate(cx, cy); x.rotate(-0.22); x.globalAlpha = .88; const col = '#a3262a'; x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r - 12, 0, 7); x.stroke();
    T(x, '★ ★ ★', 0, -r + 34, `700 17px ${FONT}`, col); T(x, 'مبادرة', 0, -17, `800 23px ${FONT}`, col); T(x, 'أشبال الفجر', 0, 12, `800 26px ${FONT}`, col);
    x.fillStyle = col; x.fillRect(-r + 30, 26, 2 * r - 60, 3); T(x, 'كفر الحمادية', 0, 48, `700 18px ${FONT}`, col); T(x, 'معتمد', 0, r - 14, `800 17px ${FONT}`, col); x.restore();
  };
  const drawReport = async o => {
    const h = H(), { T, fit, drawLogo, FONT, fonts } = h, W = 1050, HT = 1485, c = document.createElement('canvas'); c.width = W; c.height = HT; const x = c.getContext('2d'); await fonts();
    const g = x.createLinearGradient(0, 0, W, HT); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#f6ecce'); x.fillStyle = g; x.fillRect(0, 0, W, HT);
    x.strokeStyle = '#b8902f'; x.lineWidth = 10; x.strokeRect(22, 22, W - 44, HT - 44); x.lineWidth = 2.5; x.strokeRect(42, 42, W - 84, HT - 84);
    [[42, 42], [W - 42, 42], [42, HT - 42], [W - 42, HT - 42]].forEach(([a, b]) => { x.fillStyle = '#b8902f'; x.beginPath(); x.arc(a, b, 14, 0, 7); x.fill(); x.fillStyle = '#fffdf5'; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); });
    x.globalAlpha = .05; T(x, '✦', W / 2, HT / 2 + 240, `800 760px ${FONT}`, '#9a7418'); x.globalAlpha = 1;
    await drawLogo(x, W / 2, 128, 110, o.noLogo);
    T(x, 'مبادرة أشبال الفجر', W / 2, 214, `800 32px ${FONT}`, '#0f5a46'); T(x, o.kind === 'day' ? 'تقرير المتابعة اليومي' : 'تقرير المتابعة الأسبوعي', W / 2, 284, `800 62px ${FONT}`, '#9a7418');
    x.fillStyle = '#b8902f'; x.fillRect(W / 2 - 170, 302, 340, 3); fit(x, o.period, W / 2, 346, 27, 600, '#4b4a3d', 880);
    T(x, 'إلى السيد / ولي أمر الطالب', W / 2, 402, `500 25px ${FONT}`, '#4b4a3d'); fit(x, o.name, W / 2, 468, 60, 800, '#0f5a46', 800); x.fillStyle = '#d8b45a'; x.fillRect(W / 2 - 280, 486, 560, 3);
    const m = o.m, gr = GR(m.score);
    // دائرة التقدير
    const cx = 205, cy = 640, R = 98; x.lineWidth = 20; x.strokeStyle = 'rgba(15,90,70,.12)'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
    x.strokeStyle = gr.c; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.02, m.score / 100)); x.stroke(); x.lineCap = 'butt';
    T(x, N(m.score) + '٪', cx, cy + 16, `800 56px ${FONT}`, gr.c); T(x, 'تقدير الأداء', cx, cy + 56, `600 20px ${FONT}`, '#666');
    T(x, gr.t, cx, 782, `800 40px ${FONT}`, gr.c); T(x, '★'.repeat(gr.st) + '☆'.repeat(5 - gr.st), cx, 824, `34px ${FONT}`, '#d8a31f');
    // مربعات الأرقام
    const days = m.n, boxes = [['🕌 الصلوات', `${N(m.pr)} / ${N(5 * days)}`], ['🌅 صلاة الفجر', `${N(m.fj)} / ${N(days)}`], ['🕋 في المسجد', N(m.ms)], ['📖 الورد', `${N(m.wd)} / ${N(days)}`], ['📿 الأذكار والأعمال', N(m.ad + m.dd)], ['⭐ نقاط الفترة', N(m.pts)]];
    boxes.forEach((b, i) => { const col = i % 2, row = (i / 2) | 0, bw = 300, bh = 86, bx = W - 70 - bw - col * (bw + 16), by = 520 + row * (bh + 12); x.fillStyle = 'rgba(15,90,70,.07)'; x.strokeStyle = '#b8902f'; x.lineWidth = 2; x.beginPath(); x.roundRect(bx, by, bw, bh, 18); x.fill(); x.stroke(); T(x, b[1], bx + bw / 2, by + 44, `800 36px ${FONT}`, '#9a7418'); fit(x, b[0], bx + bw / 2, by + 74, 21, 700, '#3c3b30', bw - 20); });
    // سجل الصلوات
    T(x, 'سجل الصلوات', W - 70, 870, `800 28px ${FONT}`, '#0f5a46', 'right'); const keys = o.keys, nc = keys.length, cw = nc === 1 ? 560 : 92, lw = 150, gx = W - 70, gy = 884, rh = 44;
    x.fillStyle = '#d8b45a'; x.fillRect(gx - lw - nc * cw, gy, lw + nc * cw, 40); T(x, 'الصلاة', gx - lw / 2, gy + 28, `800 21px ${FONT}`, '#2f2e25');
    keys.forEach((k, i) => { const d = SL.fromKey(k); T(x, nc === 1 ? SL.fmtDate(d) : ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'][d.getDay()], gx - lw - i * cw - cw / 2, gy + 28, `700 ${nc === 1 ? 21 : 19}px ${FONT}`, '#2f2e25'); });
    SL.PRAYERS.forEach((p, r) => {
      const y = gy + 40 + r * rh; if (r % 2) { x.fillStyle = '#fbf6e6'; x.fillRect(gx - lw - nc * cw, y, lw + nc * cw, rh); } T(x, p.name, gx - lw / 2, y + 30, `700 22px ${FONT}`, '#222');
      m.grid.forEach((pd, i) => { const e = pd[p.id], mx = gx - lw - i * cw - cw / 2; if (!e) T(x, '—', mx, y + 30, `600 22px ${FONT}`, '#b3402a'); else T(x, nc === 1 ? (e.where === 'mosque' ? '✓ في المسجد' : '✓ في البيت') : (e.where === 'mosque' ? '🕌' : '🏠'), mx, y + 30, `700 ${nc === 1 ? 22 : 22}px ${FONT}`, '#0f7a4d'); });
    });
    x.strokeStyle = '#d8b45a'; x.lineWidth = 2; x.strokeRect(gx - lw - nc * cw, gy, lw + nc * cw, 40 + 5 * rh);
    // الملاحظة
    const by = 1156; x.fillStyle = 'rgba(15,90,70,.07)'; x.strokeStyle = '#b8902f'; x.lineWidth = 2; x.beginPath(); x.roundRect(70, by, W - 140, 104, 18); x.fill(); x.stroke();
    T(x, 'ملاحظة الإدارة', W - 94, by + 30, `800 22px ${FONT}`, '#0f5a46', 'right');
    x.font = `600 24px ${FONT}`; x.fillStyle = '#3c3b30'; x.textAlign = 'right'; x.direction = 'rtl'; const words = o.note.split(' '); let line = '', ly = by + 62, lines = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 190 && line) { x.fillText(line, W - 94, ly); ly += 32; line = w; lines++; } else line = t; } x.fillText(line, W - 94, ly);
    // التوقيعات والختم
    const sg = h.signCfg(), sy = 1372; await sign(x, W - 250, sy, sg.gm, 'المدير العام', T, fit, FONT); await sign(x, 250, sy, sg.ex, 'المدير التنفيذي', T, fit, FONT); stamp(x, W / 2, 1334, 80, T, FONT);
    T(x, `صدر في ${SL.fmtDate(new Date())} · ${SL.hijriStr(new Date())} · رقم ${o.serial}`, W / 2, 1431, `500 19px ${FONT}`, '#777');
    return c;
  };

  /* ================= واجهة الإدارة ================= */
  const S = { kind: 'week', date: '', wk: 0, sel: {}, busy: false };
  const period = () => {
    const now = new Date(), t = SL.dkey(now);
    if (S.kind === 'day') { const d = S.date || t; return { from: d, to: d, label: `يوم ${SL.fmtDate(SL.fromKey(d))}` }; }
    const ws = SL.addDays(SL.weekStart(now), -7 * S.wk), we = SL.addDays(ws, 6), to = SL.dkey(we) > t ? t : SL.dkey(we);
    return { from: SL.dkey(ws), to, label: `الأسبوع من ${SL.fmtDate(ws)} إلى ${SL.fmtDate(SL.fromKey(to))}` };
  };
  const compute = () => {
    const P = period(), keys = keysOf(P.from, P.to), D = SL.cache.daysAll || {}, A = SL.cache.actsAll || {}, W = SL.cache.wirdAll || {}, pts = {};
    SL.aggregateAll(D, A, W, P.from, P.to).forEach(r => pts[r.sid] = r.pts);
    return { P, keys, rows: students().sort((a, b) => a.name.localeCompare(b.name, 'ar')).map(u => ({ u, m: metrics(u.sid, keys, D, A, W, pts), par: parentOf(u.sid) })) };
  };
  const optsOf = (r, C) => ({ name: r.u.name, m: r.m, keys: C.keys, kind: S.kind, period: C.P.label, note: comment(r.u.name, r.m), serial: `AF-${SL.dkey().replace(/-/g, '').slice(2)}-${String(r.u.sid).slice(-4)}` });
  const wa = (par, text) => { let p = String(par).replace(/\D/g, ''); if (p.startsWith('0')) p = '2' + p; return `https://wa.me/${p}?text=${encodeURIComponent(text)}`; };
  const txt = (r, C) => { const g = GR(r.m.score), f = r.u.name.split(' ')[0], w = S.kind === 'day' ? 'اليوم' : 'هذا الأسبوع';
    const dua = g.st >= 4 ? `ما شاء الله تبارك الله 🌟 نسأل الله أن يبارك فيه ويثبّته ويجعله من أهل القرآن وعمّار المساجد.` : g.st === 3 ? `بارك الله فيه 🌱 وهو يسير في الطريق الصحيح، وبتشجيعكم سيصل لأعلى مستوى بإذن الله.` : `نسأل الله أن يعينه ويثبّته 🤍 وبكلمة طيبة منكم سنراه يتقدّم بإذن الله، ونحن معكم خطوة بخطوة.`;
    return `السلام عليكم ورحمة الله وبركاته 🌙\nحضرة ولي أمر الطالب/ة ${r.u.name}، حفظكم الله ورعاكم 🤍\n\nيسعدنا في *مبادرة أشبال الفجر* أن نضع بين أيديكم تقرير متابعة ${f} ${w} (الصورة المرفقة):\n🕌 الصلوات: ${N(r.m.pr)} من ${N(5 * r.m.n)}\n🌅 الفجر: ${N(r.m.fj)} من ${N(r.m.n)}\n📖 الورد: ${N(r.m.wd)} من ${N(r.m.n)}\n🏅 تقدير الأداء: *${g.t}* (${N(r.m.score)}٪)\n\n${dua}\n\nشكراً لتعاونكم ودعمكم، وجزاكم الله خيراً.\n— إدارة مبادرة أشبال الفجر، كفر الحمادية 🕌`; };
  let CUR = null;
  const tPar = () => {
    const C = CUR = compute(), min = SL.rangeFrom(), t = SL.dkey(), q = (S.q || '').trim(), rows = C.rows.filter(r => !q || r.u.name.includes(q) || (r.par || '').includes(q)), noPar = C.rows.filter(r => !r.par).length;
    const hasData = Object.keys(SL.cache.daysAll || {}).length > 0;
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">👨‍👩‍👦 تقارير أولياء الأمور</h2><div class="hint">تقرير مزخرف بالختم والتوقيع لكل طالب مع تقدير الأداء. اختر يومي أو أسبوعي، ثم عاين التقرير أو أرسله لولي الأمر على واتساب.</div>
      <div class="seg" style="margin-top:8px"><button data-act="parKind" data-k="week" class="${S.kind === 'week' ? 'on' : ''}">📅 أسبوعي</button><button data-act="parKind" data-k="day" class="${S.kind === 'day' ? 'on' : ''}">☀️ يومي</button></div>
      <div class="row" style="gap:8px;margin-top:8px">${S.kind === 'day' ? `<input type="date" id="parD" class="grow" min="${min}" max="${t}" value="${S.date || t}" data-ch="parDate">` : `<select id="parW" class="grow" data-ch="parWk">${[0, 1].map(i => `<option value="${i}" ${S.wk === i ? 'selected' : ''}>${i ? 'الأسبوع الماضي' : 'هذا الأسبوع (حتى اليوم)'}</option>`).join('')}</select>`}</div>
      <div class="small muted" style="margin-top:8px;line-height:1.8">${E(C.P.label)} · ${N(C.rows.length)} طالب · ${N(noPar)} بلا رقم ولي أمر</div>${!hasData ? '<div class="hint" style="margin-top:6px">⏳ البيانات ما زالت تُحمَّل من السحابة…</div>' : ''}
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn grow" data-act="parAll">📄 كل التقارير PDF</button><button class="btn sec" data-act="parSel">${N(Object.keys(S.sel).length)} محدد</button></div>
      <input type="text" id="parQ" placeholder="ابحث باسم الطالب أو الرقم…" value="${E(S.q || '')}" data-ch="parSearch" style="margin-top:8px"></div>
    <div class="card"><div class="col">${rows.length ? rows.map(r => { const g = GR(r.m.score); return `<div class="msg"><div class="meta"><b>${E(r.u.name)}</b> <span class="badge" style="background:${g.c};color:#fff">${g.t} · ${N(r.m.score)}٪</span></div>
        <div class="small muted">صلوات ${N(r.m.pr)}/${N(5 * r.m.n)} · فجر ${N(r.m.fj)}/${N(r.m.n)} · ورد ${N(r.m.wd)} · ولي الأمر: <span class="num">${r.par ? E(r.par) : 'لم يُسجَّل'}</span></div>
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn sm grow" data-act="parOne" data-s="${E(r.u.sid)}">🖼️ التقرير</button>${r.par ? `<button class="btn sm sec grow" data-act="parWa" data-s="${E(r.u.sid)}">💬 واتساب</button><button class="btn sm sec" data-act="parShare" data-s="${E(r.u.sid)}" title="مشاركة الصورة">📤</button>` : ''}</div></div>`; }).join('') : '<div class="empty">لا طلاب</div>'}</div></div>`;
  };
  document.addEventListener('change', e => { const a = e.target && e.target.dataset && e.target.dataset.ch; if (a && SL.act[a] && /^par/.test(a)) SL.act[a](e.target); });
  SL.act.parKind = el => { S.kind = el.dataset.k; SL.render(true); };
  SL.act.parDate = el => { S.date = el.value; SL.render(true); };
  SL.act.parWk = el => { S.wk = +el.value; SL.render(true); };
  SL.act.parSearch = el => { S.q = el.value; SL.render(true); };
  SL.act.parSel = () => ui.toast('اضغط «كل التقارير PDF» لتجهيز تقارير كل الطلاب المعروضين');
  SL.act.parOne = el => { const C = CUR || compute(), r = C.rows.find(x => x.u.sid === el.dataset.s); if (!r) return; H().showImg(drawReport, optsOf(r, C), `report-${r.u.name.replace(/\s+/g, '-')}.png`, '👨‍👩‍👦 تقرير ولي الأمر'); };
  const mkBlob = async (r, C) => { const c = await drawReport(optsOf(r, C)); return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(), 'image/png')); };
  const fname = r => `report-${r.u.name.replace(/\s+/g, '-')}.png`;
  SL.act.parWa = async el => { // يفتح محادثة ولي الأمر مباشرة والرسالة جاهزة، والصورة منسوخة للّصق
    const C = CUR || compute(), r = C.rows.find(x => x.u.sid === el.dataset.s); if (!r || !r.par) return;
    const link = wa(r.par, txt(r, C)), win = window.open('about:blank', '_blank'); let blob = null, copied = false;
    try { blob = await mkBlob(r, C); } catch (e) { }
    if (blob) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); copied = true; } catch (e) { } if (!copied) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname(r); document.body.appendChild(a); a.click(); a.remove(); } }
    if (win) win.location.href = link; else window.location.href = link;
    ui.toast(copied ? 'فُتحت محادثة ولي الأمر ✓ الصورة منسوخة: اضغط لصق (Ctrl+V) ثم إرسال' : 'فُتحت المحادثة ✓ الصورة في التنزيلات: اضغط 📎 وأرفقها', 7000);
  };
  SL.act.parShare = async el => { // مشاركة الصورة عبر قائمة الهاتف
    const C = CUR || compute(), r = C.rows.find(x => x.u.sid === el.dataset.s); if (!r) return;
    try { const blob = await mkBlob(r, C), file = new File([blob], fname(r), { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt(r, C) }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    ui.toast('المشاركة بالصورة غير مدعومة هنا، استخدم زر واتساب');
  };
  SL.act.parAll = async () => {
    if (S.busy) return; const C = CUR || compute(), q = (S.q || '').trim(), rows = C.rows.filter(r => !q || r.u.name.includes(q) || (r.par || '').includes(q)); if (!rows.length) return ui.toast('لا طلاب لتجهيز تقاريرهم');
    S.busy = true; ui.toast(`جارٍ تجهيز ${N(rows.length)} تقرير… ⏳`, 4000);
    try {
      const jp = []; for (const r of rows) { const c = await drawReport(optsOf(r, C)); jp.push(await new Promise((res, rej) => c.toBlob(b => b ? b.arrayBuffer().then(a => res(new Uint8Array(a))) : rej(), 'image/jpeg', .88))); }
      const blob = SL._b.mkPdf(jp, 595), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = `parents-reports-${S.kind}-${SL.dkey()}.pdf`; document.body.appendChild(a); a.click(); a.remove(); ui.toast('✅ تم تجهيز التقارير');
    } catch (e) { console.warn(e); ui.toast('تعذّر تجهيز الملف'); }
    S.busy = false;
  };
  (SL.xTabs = SL.xTabs || []).push(['parep', '👨‍👩‍👦 تقارير أولياء الأمور', tPar]);
  SL._parReport = { drawReport, metrics, GR, comment };
})(window.SL);
