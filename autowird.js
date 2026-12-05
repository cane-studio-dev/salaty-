/* صلاتي — الورد التلقائي: ٦ أوجه يوميًا بالتتابع (قابل للتغيير) — الورد المنشور يدويًا يُقدَّم على التلقائي */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const DEF = { on: true, per: 6, page: 1, start: '2026-12-06' };
  const cfg = () => Object.assign({}, DEF, ((SL.cache.settings || {}).wirdAuto) || {});
  const dkOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  /** صفحات يوم معيّن: تتابع من صفحة البداية، وعند ٦٠٤ تبدأ ختمة جديدة من ١ */
  const rangeFor = (key, c) => {
    c = c || cfg(); if (!c.on || key < c.start) return null; const per = Math.max(1, Math.min(60, +c.per || 6)); let pos = Math.max(1, Math.min(604, +c.page || 1));
    const d0 = parse(c.start), d1 = parse(key); let guard = 0;
    for (let d = new Date(d0); d < d1 && guard < 4000; d.setDate(d.getDate() + 1), guard++) { const end = Math.min(604, pos + per - 1); pos = end + 1 > 604 ? 1 : end + 1; }
    return { p1: pos, p2: Math.min(604, pos + per - 1) };
  };
  const build = (key, c) => {
    const Q = SL.quran, r = rangeFor(key, c); if (!r || !Q || !Q.ready()) return null;
    const fa = window.QURAN.pg[r.p1 - 1], la = (window.QURAN.pg[r.p2] || 6237) - 1, d = Q.describe(fa, la), n = r.p2 - r.p1 + 1;
    return { id: key, date: key, title: `ورد اليوم (${N(n)} ${n === 1 ? 'وجه' : n === 2 ? 'وجهان' : 'أوجه'})`, text: d.text + (r.p2 === 604 ? '\nختام المصحف — تقبّل الله منكم، وغدًا نبدأ ختمة جديدة بإذن الله 🤍' : ''), range: { fa, la, p1: d.p1, p2: d.p2 }, by: 'تلقائي', auto: true, ts: 0 };
  };
  let busy = false;
  SL.autoWird = () => {
    try {
      const Q = SL.quran; if (!Q) return;
      if (!Q.ready()) { if (!busy && Q.load) { busy = true; Q.load().then(() => { busy = false; SL.autoWird(); SL.emit && SL.emit('data'); }, () => { busy = false; }); } return; }
      const c = cfg(), list = (SL.cache.wird || []).filter(w => !w.auto), have = new Set(list.map(w => w.date)), out = [], t = new Date();
      for (let i = 0; i < 5; i++) { const k = dkOf(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i)); if (!have.has(k)) { const w = build(k, c); if (w) out.push(w); } }
      SL.cache.wird = list.concat(out);
    } catch (e) { console.warn('autowird', e); }
  };
  const mk = SL.on; SL.on('data', () => { const a = (SL.cache.wird || []); const todayAuto = a.some(w => w.auto && w.date === SL.dkey()), c = cfg(); if (c.on && !todayAuto && !a.some(w => w.date === SL.dkey())) SL.autoWird(); });
  setTimeout(() => SL.autoWird(), 1500);

  /* ---------- الإدارة ---------- */
  let F = null;
  const grab = () => { if (!$('#awP')) return; F = { on: ($('#awOn') || {}).checked, per: Math.max(1, Math.min(60, +val('#awP') || 6)), page: Math.max(1, Math.min(604, +val('#awPg') || 1)), start: val('#awS') || DEF.start }; };
  SL.act.awPrev = () => { grab(); SL.render(true); };
  SL.act.awSave = () => {
    grab(); const c = F; SL.queue('settings', 'app', { wirdAuto: c }, { merge: true }); SL.cache.settings = Object.assign({}, SL.cache.settings, { wirdAuto: c });
    SL.cache.wird = (SL.cache.wird || []).filter(w => !w.auto); SL.autoWird(); F = null; ui.toast('✅ تم حفظ إعدادات الورد التلقائي'); SL.render(true);
  };
  const tAuto = () => {
    const c = F || cfg(), days = [], t = new Date(); for (let i = 0; i < 7; i++) { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i), k = dkOf(d), r = rangeFor(k, c); days.push([k, r]); }
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">📖 الورد التلقائي</h2><div class="hint">لو ما نشرتش ورد في يوم، التطبيق يحدد لوحده عدد الأوجه المحدد بالتتابع من المصحف، وعند صفحة ٦٠٤ يبدأ ختمة جديدة. أي ورد تنشره يدويًا لنفس اليوم يحل محل التلقائي.</div>
      <div class="col" style="margin-top:8px"><label class="row" style="gap:8px"><input type="checkbox" id="awOn" ${c.on ? 'checked' : ''}> تفعيل الورد التلقائي</label>
      <div class="row" style="gap:8px;flex-wrap:wrap"><label class="small" style="flex:1;min-width:120px">أوجه يوميًا<input type="number" id="awP" min="1" max="60" value="${c.per}" style="width:100%"></label><label class="small" style="flex:1;min-width:120px">يبدأ من صفحة<input type="number" id="awPg" min="1" max="604" value="${c.page}" style="width:100%"></label></div>
      <label class="small">تاريخ البداية<input type="date" id="awS" value="${E(c.start)}" style="width:100%"></label>
      <div class="row" style="gap:8px"><button class="btn sec grow" data-act="awPrev">👁️ معاينة</button><button class="btn grow" data-act="awSave">💾 حفظ</button></div></div></div>
      <div class="card"><h3 style="margin:0 0 8px">الأيام القادمة</h3>${days.map(([k, r]) => `<div class="small" style="padding:6px 0;border-top:1px solid var(--border)"><b>${E(SL.fmtShort ? SL.fmtShort(k) : k)}</b> — ${r ? `صفحة ${N(r.p1)} إلى ${N(r.p2)}` : (c.on ? 'قبل تاريخ البداية' : 'متوقف')}${(SL.cache.wird || []).some(w => w.date === k && !w.auto) ? ' <span style="color:var(--accent)">(ورد يدوي منشور)</span>' : ''}</div>`).join('')}</div>`;
  };
  (SL.xTabs = SL.xTabs || []).push(['autowird', '📖 ورد تلقائي', tAuto]);
  SL._aw = { rangeFor, cfg };
})(window.SL);
