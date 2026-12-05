/* صلاتي — أدوات الإدارة: طباعة الشهادات + تقارير PDF بمعايير */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui, H = () => SL._h;
  const ymList = () => { const o = [], d = new Date(); for (let i = 0; i < 8; i++) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); o.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); } return o; };
  const ST = { ym: null, rows: null, busy: false, sid: '', cert: null, rep: { sf: 10, fd: 0, pr: 0, wd: 0, dh: 0, fm: 0, sort: 'fajrStreak' }, res: null };
  const PRESETS = {
    top: { n: 'المركز في التطبيق', l1: r => `تقديراً لتميّزه وحصوله على المركز ${H().ORD[1]} في التطبيق`, l2: 'والتزامه بالصلاة والأذكار والورد والمتابعة اليومية وإنجازاته العظيمة', b1: 'أيام الفجر المتصلة', b2: 'أيام الفجر في الشهر', medal: '🥇' },
    fajr: { n: 'تميّز في الفجر', l1: r => `تقديراً لمواظبته على صلاة الفجر ${N(r.fajrStreak)} يوماً متصلاً`, l2: 'نسأل الله أن يثبّته ويجعله من أهل الفجر', b1: 'أيام الفجر المتصلة', b2: 'أيام الفجر في الشهر', medal: '🌅' },
    mosque: { n: 'فجر المسجد', l1: r => `تقديراً لحرصه على صلاة الفجر في المسجد ${N(r.fajrStreak)} أيام متصلة`, l2: 'جعله الله من عمّار بيوته', b1: 'أيام الفجر المتصلة بالمسجد', b2: 'الفجر في المسجد هذا الشهر', medal: '🕌' },
    thanks: { n: 'شكر والتزام', l1: r => 'تقديراً لالتزامه ومتابعته المستمرة في التطبيق', l2: 'شكر الله له وبارك في جهده', b1: 'أيام الفجر المتصلة', b2: 'أيام الفجر في الشهر', medal: '🏅' },
    custom: { n: 'نص مخصص', l1: r => '', l2: '', b1: 'أيام الفجر المتصلة', b2: 'أيام الفجر في الشهر', medal: '🏅' }
  };
  const load = async () => { ST.ym = ST.ym || ymList()[0]; ST.busy = true; SL.render(true); try { ST.rows = await H().monthData(ST.ym); } catch (e) { ST.rows = null; ui.toast('تعذّر تحميل البيانات'); } ST.busy = false; SL.render(true); };
  SL.act.tlLoad = () => { ST.ym = val('#tlYm') || ST.ym; load(); };
  const rowOf = sid => (ST.rows || []).find(r => r.sid === sid);
  const fillCert = (pk, r) => { const p = PRESETS[pk]; ST.cert = { pk, name: r ? r.name : '', l1: p.l1(r || {}), l2: p.l2, b1: p.b1, b2: p.b2, v1: r ? String(r.fajrStreak) : '', v2: r ? String(r.fajrDays) : '', medal: p.medal, withMonth: true }; };
  const grabC = () => { const c = ST.cert; if (!c || !$('#tcN')) return; c.name = val('#tcN'); c.l1 = val('#tcL1'); c.l2 = val('#tcL2'); c.b1 = val('#tcB1'); c.b2 = val('#tcB2'); c.v1 = val('#tcV1'); c.v2 = val('#tcV2'); c.medal = val('#tcM'); c.withMonth = ($('#tcMo') || {}).checked; };
  SL.act.tlPick = () => { const r = rowOf(val('#tlSt')); ST.sid = r ? r.sid : ''; fillCert(val('#tlPk') || 'top', r); SL.render(true); };
  SL.act.tlPreset = () => { const r = rowOf(ST.sid); fillCert(val('#tlPk'), r); SL.render(true); };

  const drawCert = async o => {
    const h = H(), { T, fit, drawLogo, FONT, fonts, drawSign, signCfg } = h, W = 1600, Ht = 1131, c = document.createElement('canvas'); c.width = W; c.height = Ht; const x = c.getContext('2d'); await fonts();
    const g = x.createLinearGradient(0, 0, W, Ht); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#f3e7c4'); x.fillStyle = g; x.fillRect(0, 0, W, Ht);
    x.strokeStyle = '#b8902f'; x.lineWidth = 14; x.strokeRect(34, 34, W - 68, Ht - 68); x.lineWidth = 3; x.strokeRect(64, 64, W - 128, Ht - 128);
    [[64, 64], [W - 64, 64], [64, Ht - 64], [W - 64, Ht - 64]].forEach(([a, b]) => { x.fillStyle = '#b8902f'; x.beginPath(); x.arc(a, b, 18, 0, 7); x.fill(); x.fillStyle = '#fffdf5'; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); });
    x.globalAlpha = .06; T(x, '✦', W / 2, Ht / 2 + 260, `800 760px ${FONT}`, '#9a7418'); x.globalAlpha = 1;
    await drawLogo(x, W / 2, 178, 150, o.noLogo);
    T(x, 'مبادرة أشبال الفجر', W / 2, 296, `800 42px ${FONT}`, '#0f5a46'); T(x, 'شهادة تقدير', W / 2, 404, `800 98px ${FONT}`, '#9a7418');
    x.fillStyle = '#b8902f'; x.fillRect(W / 2 - 220, 432, 440, 4);
    T(x, 'تتشرف إدارة مبادرة أشبال الفجر بمنح', W / 2, 516, `500 36px ${FONT}`, '#4b4a3d');
    fit(x, o.name || '—', W / 2, 626, 92, 800, '#0f5a46', 1150); x.fillStyle = '#d8b45a'; x.fillRect(W / 2 - 380, 656, 760, 3);
    const l1 = o.l1 + (o.withMonth && o.ym ? ` لشهر ${h.ymName(o.ym)}` : '');
    fit(x, l1, W / 2, 722, 38, 700, '#3c3b30', 1300); if (o.l2) fit(x, o.l2, W / 2, 772, 31, 600, '#3c3b30', 1300);
    const box = (cx, lab, v) => { x.fillStyle = 'rgba(15,90,70,.08)'; x.strokeStyle = '#b8902f'; x.lineWidth = 2; x.beginPath(); x.roundRect(cx - 190, 798, 380, 122, 22); x.fill(); x.stroke(); T(x, v, cx, 862, `800 56px ${FONT}`, '#9a7418'); fit(x, lab, cx, 904, 28, 700, '#3c3b30', 350); };
    const two = o.v1 && o.v2; if (two) { box(W / 2 - 220, o.b1, o.v1); box(W / 2 + 220, o.b2, o.v2); } else if (o.v1 || o.v2) box(W / 2, o.v1 ? o.b1 : o.b2, o.v1 || o.v2);
    T(x, 'نسأل الله أن يثبّته ويبارك فيه ويجعله من أهل القرآن والفجر', W / 2, 968, `500 30px ${FONT}`, '#4b4a3d');
    if (o.medal) T(x, o.medal, W / 2, 1050, `64px ${FONT}`, '#000');
    const sg = signCfg(); await drawSign(x, W - 250, sg.gm, 'المدير العام'); await drawSign(x, 250, sg.ex, 'المدير التنفيذي'); return c;
  };
  SL.act.tlCert = () => {
    grabC(); const c = ST.cert; if (!c || !c.name.trim()) return ui.toast('اختر الطالب أولًا');
    H().showImg(drawCert, { name: c.name.trim(), l1: c.l1.trim(), l2: c.l2.trim(), b1: c.b1.trim(), b2: c.b2.trim(), v1: c.v1.trim(), v2: c.v2.trim(), medal: c.medal, withMonth: c.withMonth, ym: ST.ym }, `certificate-${c.name.trim().replace(/\s+/g, '-')}.png`, '🎓 شهادة تقدير');
  };

  /* ---------- التقارير ---------- */
  const grabR = () => { if (!$('#trSf')) return; const R = ST.rep; R.sf = +val('#trSf') || 0; R.fd = +val('#trFd') || 0; R.pr = +val('#trPr') || 0; R.wd = +val('#trWd') || 0; R.dh = +val('#trDh') || 0; R.fm = +val('#trFm') || 0; R.sort = val('#trSo') || 'fajrStreak'; };
  const SORTS = { fajrStreak: 'الفجر المتصل', fajrDays: 'أيام الفجر', fajrMosque: 'فجر المسجد', prayers: 'الصلوات', wird: 'الورد', dhikr: 'الأذكار' };
  const run = () => { grabR(); const R = ST.rep; ST.res = (ST.rows || []).filter(r => r.fajrStreak >= R.sf && r.fajrDays >= R.fd && r.prayers >= R.pr && r.wird >= R.wd && r.dhikr >= R.dh && (r.fajrMosque || 0) >= R.fm).sort((a, b) => (b[R.sort] || 0) - (a[R.sort] || 0) || b.fajrDays - a.fajrDays); };
  SL.act.trRun = () => { run(); SL.render(true); };
  const critText = () => { const R = ST.rep, o = []; if (R.sf) o.push(`فجر متصل ${N(R.sf)} يوم فأكثر`); if (R.fd) o.push(`أيام فجر ${N(R.fd)} فأكثر`); if (R.fm) o.push(`فجر بالمسجد ${N(R.fm)} فأكثر`); if (R.pr) o.push(`صلوات ${N(R.pr)} فأكثر`); if (R.wd) o.push(`ورد ${N(R.wd)} فأكثر`); if (R.dh) o.push(`أذكار ${N(R.dh)} فأكثر`); return o.length ? o.join(' · ') : 'بدون شروط'; };
  const reportPages = async () => {
    const h = H(), { T, fonts, FONT, drawLogo } = h; await fonts(); const W = 1050, HT = 1485, per = 26, rows = ST.res || [], pages = Math.max(1, Math.ceil(rows.length / per)), out = [];
    const cols = [['#', 50, 'c'], ['اسم الطالب', 330, 'r'], ['فجر متصل', 110, 'c'], ['أيام الفجر', 110, 'c'], ['فجر المسجد', 110, 'c'], ['الصلوات', 100, 'c'], ['الورد', 80, 'c'], ['الأذكار', 90, 'c']];
    for (let p = 0; p < pages; p++) {
      const c = document.createElement('canvas'); c.width = W; c.height = HT; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, HT);
      x.fillStyle = '#0f5a46'; x.fillRect(0, 0, W, 190); await drawLogo(x, W - 110, 95, 100, false);
      T(x, 'تقرير مبادرة أشبال الفجر', W - 190, 82, `800 44px ${FONT}`, '#fff', 'right'); T(x, `شهر ${h.ymName(ST.ym)} · ${N(rows.length)} طالب`, W - 190, 134, `600 28px ${FONT}`, '#f3d98b', 'right'); T(x, `الشروط: ${critText()}`, W - 190, 172, `500 22px ${FONT}`, '#fff', 'right');
      let y = 215; const tw = cols.reduce((a, k) => a + k[1], 0), sx = W - 40; x.fillStyle = '#d8b45a'; x.fillRect(sx - tw, y, tw, 44);
      let cx = sx; cols.forEach(k => { T(x, k[0], k[2] === 'r' ? cx - 10 : cx - k[1] / 2, y + 31, `800 22px ${FONT}`, '#2f2e25', k[2] === 'r' ? 'right' : 'center'); cx -= k[1]; }); y += 44;
      rows.slice(p * per, p * per + per).forEach((r, i) => {
        const idx = p * per + i + 1; if (i % 2) { x.fillStyle = '#f4f8f5'; x.fillRect(sx - tw, y, tw, 46); }
        const vals = [N(idx), r.name, N(r.fajrStreak), N(r.fajrDays), N(r.fajrMosque || 0), N(r.prayers), N(r.wird), N(r.dhikr)]; cx = sx;
        cols.forEach((k, j) => { let t = String(vals[j]); x.font = `${j === 1 ? 700 : 500} 22px ${FONT}`; while (j === 1 && x.measureText(t).width > k[1] - 20 && t.length > 4) t = t.slice(0, -2); T(x, t, k[2] === 'r' ? cx - 10 : cx - k[1] / 2, y + 31, x.font, '#222', k[2] === 'r' ? 'right' : 'center'); cx -= k[1]; }); y += 46;
      });
      if (!rows.length) T(x, 'لا يوجد طلاب يطابقون الشروط', W / 2, 500, `700 32px ${FONT}`, '#888');
      T(x, `صفحة ${N(p + 1)} من ${N(pages)} — صلاتي`, W / 2, HT - 40, `500 20px ${FONT}`, '#888'); out.push(c);
    } return out;
  };
  SL.act.trPdf = async () => {
    if (!ST.res) run(); if (ST.busy) return; ST.busy = true; ui.toast('جارٍ تجهيز ملف PDF… ⏳', 3000);
    try {
      const cs = await reportPages(), jp = []; for (const c of cs) jp.push(await new Promise((res, rej) => c.toBlob(b => b ? b.arrayBuffer().then(a => res(new Uint8Array(a))) : rej(), 'image/jpeg', .9)));
      const blob = SL._b.mkPdf(jp, 595), url = URL.createObjectURL(blob), fn = `ashbal-report-${ST.ym}.pdf`, a = document.createElement('a'); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); ui.toast('✅ تم تجهيز التقرير');
    } catch (e) { console.warn(e); ui.toast('تعذّر تجهيز الملف'); }
    ST.busy = false;
  };

  /* ---------- الواجهة ---------- */
  const tTools = () => {
    const yl = ymList(); ST.ym = ST.ym || yl[0]; const rows = ST.rows, R = ST.rep, c = ST.cert;
    const num = (id, lab, v) => `<label class="small" style="flex:1;min-width:110px">${lab}<input id="${id}" type="number" min="0" inputmode="numeric" value="${v}" style="width:100%"></label>`;
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">🎓 شهادات وتقارير</h2><div class="hint">اختر الشهر ثم حمّل بيانات الطلاب. بعدها اطبع شهادة لأي طالب أو صدّر تقرير PDF بمعايير تحددها.</div>
      <div class="row" style="gap:8px;margin-top:8px"><select id="tlYm" class="grow">${yl.map(y => `<option value="${y}" ${y === ST.ym ? 'selected' : ''}>${H().ymName(y)}</option>`).join('')}</select><button class="btn" data-act="tlLoad">${ST.busy ? '⏳…' : 'تحميل البيانات'}</button></div>${rows ? `<div class="small muted" style="margin-top:6px">تم تحميل ${N(rows.length)} طالب</div>` : ''}</div>
      ${rows ? `<div class="card"><h3 style="margin:0 0 8px">🖨️ طباعة شهادة</h3><div class="col">
        <select id="tlSt" data-ch="tlPick"><option value="">— اختر الطالب —</option>${rows.map(r => `<option value="${E(r.sid)}" ${r.sid === ST.sid ? 'selected' : ''}>${E(r.name)} — فجر متصل ${N(r.fajrStreak)}</option>`).join('')}</select>
        <select id="tlPk" data-ch="tlPreset">${Object.keys(PRESETS).map(k => `<option value="${k}" ${c && c.pk === k ? 'selected' : ''}>${PRESETS[k].n}</option>`).join('')}</select>
        ${c ? `<input id="tcN" placeholder="اسم الطالب" value="${E(c.name)}"><input id="tcL1" placeholder="السطر الأول" value="${E(c.l1)}"><input id="tcL2" placeholder="السطر الثاني (اختياري)" value="${E(c.l2)}">
        <div class="row" style="gap:8px"><input id="tcB1" class="grow" placeholder="عنوان المربع ١" value="${E(c.b1)}"><input id="tcV1" style="width:80px" placeholder="الرقم" value="${E(c.v1)}"></div><div class="row" style="gap:8px"><input id="tcB2" class="grow" placeholder="عنوان المربع ٢" value="${E(c.b2)}"><input id="tcV2" style="width:80px" placeholder="الرقم" value="${E(c.v2)}"></div>
        <div class="row" style="gap:12px"><select id="tcM">${['🥇', '🥈', '🥉', '🏅', '🌅', '🕌', '⭐', ''].map(m => `<option value="${m}" ${c.medal === m ? 'selected' : ''}>${m || 'بدون ميدالية'}</option>`).join('')}</select><label class="row small" style="gap:5px"><input type="checkbox" id="tcMo" ${c.withMonth ? 'checked' : ''}>ذكر الشهر</label></div>
        <button class="btn" data-act="tlCert">🎓 معاينة وطباعة الشهادة</button>` : '<div class="small muted">اختر طالبًا لتظهر بيانات الشهادة.</div>'}</div></div>
      <div class="card"><h3 style="margin:0 0 4px">📊 تقرير PDF بشروط</h3><div class="hint">اترك أي خانة صفر لتجاهل الشرط. مثال: «فجر متصل = ١٠» يطلّع كل من صلى ١٠ أيام فجر متتالية.</div>
        <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${num('trSf', 'فجر متصل (أيام)', R.sf)}${num('trFd', 'أيام الفجر في الشهر', R.fd)}${num('trFm', 'فجر في المسجد', R.fm)}${num('trPr', 'عدد الصلوات', R.pr)}${num('trWd', 'أيام الورد', R.wd)}${num('trDh', 'الأذكار', R.dh)}</div>
        <div class="row" style="gap:8px;margin-top:8px"><span class="small">ترتيب حسب</span><select id="trSo" class="grow">${Object.keys(SORTS).map(k => `<option value="${k}" ${R.sort === k ? 'selected' : ''}>${SORTS[k]}</option>`).join('')}</select></div>
        <button class="btn" style="margin-top:8px;width:100%" data-act="trRun">🔎 عرض النتيجة</button>
        ${ST.res ? `<div class="small" style="margin:8px 0"><b>${N(ST.res.length)}</b> طالب يطابقون الشروط</div><div style="max-height:260px;overflow:auto">${ST.res.slice(0, 60).map((r, i) => `<div class="small" style="padding:5px 0;border-top:1px solid var(--border)">${N(i + 1)}. <b>${E(r.name)}</b> — فجر متصل ${N(r.fajrStreak)} · أيام الفجر ${N(r.fajrDays)} · صلوات ${N(r.prayers)}</div>`).join('')}</div><button class="btn sec" style="margin-top:8px;width:100%" data-act="trPdf">📄 تصدير PDF</button>` : ''}</div>` : ''}`;
  };
  document.addEventListener('change', e => { const a = e.target && e.target.dataset && e.target.dataset.ch; if (a && SL.act[a]) SL.act[a](e.target); });
  (SL.xTabs = SL.xTabs || []).push(['tools', '🎓 شهادات وتقارير', tTools]);
})(window.SL);
