/* صلاتي — ادعُ صديقاً: رابط دعوة شخصي ومكافآت، ومشاركة كروت الإنجاز مع الرابط */
(function (SL) {
  'use strict';
  const E = SL.esc, N = SL.n, ui = SL.ui, $ = (s, r = document) => r.querySelector(s);
  const ok = c => /^[A-Za-z0-9_-]{2,40}$/.test(c || '');
  try { const q = new URLSearchParams(location.search).get('inv'); if (q && ok(q) && !SL.me) { SL.save('inv', q); history.replaceState(null, '', location.pathname); } } catch (e) { }
  const base = () => location.href.split('?')[0].split('#')[0].replace(/index\.html$/, '');
  const link = () => base() + '?inv=' + encodeURIComponent(SL.me.sid);
  const msg = () => `السلام عليكم 🌙\nانضمّ معي إلى «أشبال الفجر» 🕌 مبادرة جميلة لمتابعة الصلاة والأذكار والورد، فيها ألعاب وجوائز ونقاط.\nالتطبيق مجاني، سجّل من هنا:\n${link()}`;
  const stu = () => !!SL.me && SL.me.role === 'student' && !SL.demo;
  let L = SL.load('invL', []), busy = false;

  const verify = async () => {
    if (!stu() || !navigator.onLine || !SL.cloud || !SL.cloud.enabled || busy) return; busy = true;
    try {
      await SL.ensureAuth(); const db = SL.fs(), s = await SL.getOnce(db.collection('invites').where('from', '==', SL.me.sid)); const list = SL.snapArr(s), z = SL.actGet(); let okN = 0;
      for (const f of list) {
        const d = await SL.getOnce(db.collection('days').where('sid', '==', f.sid)), n = SL.snapArr(d).filter(x => x.p && Object.keys(x.p).length).length; f.n = n; f.ok = n >= 3;
        if (f.ok) { okN++; if (!(z['y_inv_' + f.sid] || {}).done) { const t = Date.now(); SL.actSet('y_inv_' + f.sid, { n: 1, g: 1, ts: t, done: t, p: 5, grp: 'i', title: 'دعوة صديق: ' + (f.name || '').split(' ')[0] }); ui.toast('🎉 صديقك ' + (f.name || '').split(' ')[0] + ' بدأ المواظبة! +٥ نقاط', 5000); } }
      }
      [[3, 15, 'y_inv_t3', 'وسام صديق الخير: دعوة ٣ أصدقاء'], [5, 25, 'y_inv_t5', 'دعوة ٥ أصدقاء']].forEach(([need, p, key, title]) => { if (okN >= need && !(SL.actGet()[key] || {}).done) { const t = Date.now(); SL.actSet(key, { n: 1, g: 1, ts: t, done: t, p, grp: 'i', title }); ui.toast('🏅 ' + title + ' +' + N(p), 6000); } });
      L = list; SL.save('invL', L);
    } catch (e) { } busy = false;
  };
  const view = () => {
    const okN = L.filter(f => f.ok).length, next = okN < 3 ? 3 : okN < 5 ? 5 : 0;
    return `<div class="card hero" style="padding:16px;text-align:center"><div style="font-size:44px">🤝</div><div style="font-size:21px;font-weight:800;margin-top:4px">ادعُ صديقاً إلى أشبال الفجر</div><div style="opacity:.9;margin-top:6px;line-height:1.9">«الدالّ على الخير كفاعله» — رواه مسلم</div></div>
      <div class="card" style="padding:14px"><b>🎁 المكافآت</b><div class="small" style="line-height:2;margin-top:4px">كل صديق ينضم من رابطك ويصلّي ٣ أيام: <b>+٥ نقاط</b><br>٣ أصدقاء: <b>وسام «صديق الخير» +١٥ نقطة</b><br>٥ أصدقاء: <b>+٢٥ نقطة</b></div>
        <div class="gmP" style="margin:10px 0 4px"><i style="width:${Math.min(100, Math.round(okN / (next || 5) * 100))}%"></i></div><div class="small muted">${next ? `أصدقاء نشطون: ${N(okN)} من ${N(next)} للمكافأة التالية` : `ما شاء الله! ${N(okN)} أصدقاء نشطون`}</div></div>
      <div class="card" style="padding:14px"><b>🔗 رابطك الخاص</b><div dir="ltr" class="small" style="word-break:break-all;background:var(--card2);padding:10px;border-radius:12px;margin:8px 0;user-select:all">${E(link())}</div>
        <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn grow" style="text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg())}">💬 واتساب</a><button class="btn sec grow" data-act="invCopy">📋 نسخ</button><button class="btn sec grow" data-act="invShare">📤 مشاركة</button></div></div>
      <div class="card" style="padding:14px"><div class="row" style="align-items:center"><b class="grow">👥 أصدقائي</b><button class="btn sm sec" data-act="invRef">تحديث</button></div>${L.length ? L.map(f => `<div class="setrow"><span>${E((f.name || 'صديق').split(' ').slice(0, 2).join(' '))}<br><small class="muted">${f.ok ? 'نشِط ✓' : `سجّل ${N(f.n || 0)} من ٣ أيام`}</small></span><span class="badge ${f.ok ? 'ok' : ''}">${f.ok ? '+٥' : '⏳'}</span></div>`).join('') : '<div class="empty">لم ينضم أحد بعد. شارك رابطك الآن 🌟</div>'}</div>
      <div class="hint center" style="line-height:1.9">تُحتسب المكافأة بعد أن يسجّل صديقك صلواته ٣ أيام، حتى تكون الدعوة حقيقية. الأسماء المخفية بالخصوصية لا تظهر لغير الإدارة.</div>`;
  };
  SL.act.invOpen = () => { SL.fvOpen('🤝 ادعُ صديقاً', view()); verify().then(() => { if ($('#fvB')) SL.fvSet(view()); }); };
  SL.act.invRef = () => { ui.toast('جارٍ التحديث…', 1200); verify().then(() => { if ($('#fvB')) SL.fvSet(view()); }); };
  SL.act.invCopy = async () => { try { await navigator.clipboard.writeText(link()); ui.toast('تم نسخ الرابط ✓'); } catch (e) { ui.toast(link(), 6000); } };
  SL.act.invShare = async () => { try { if (navigator.share) { await navigator.share({ text: msg() }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } SL.act.invCopy(); };
  (SL.EXTRA_TOOLS = SL.EXTRA_TOOLS || []).push({ id: 'inv', ic: '🤝', n: 'ادعُ صديقاً', c1: '#26c6a0', c2: '#00796b', act: 'invOpen' });

  /* مشاركة كارت الإنجاز مع رابط الدعوة */
  SL.act.hiShare = async () => {
    const h = SL._hi; if (!h) return; const text = stu() ? msg() : 'مبادرة أشبال الفجر — كفر الحمادية';
    try { const b = await (await fetch(h.url)).blob(), f = new File([b], h.fname || 'card.png', { type: b.type || 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    SL.act.hiSave(); window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); ui.toast('تم تحميل الصورة — أرفقها في واتساب 📎', 5000);
  };
  setTimeout(() => { if (stu()) verify(); }, 8000);
})(window.SL);
