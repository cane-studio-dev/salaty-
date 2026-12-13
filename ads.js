/* صلاتي — الإعلانات: بانر علوي وسفلي بصور عريضة تتنقل (كاروسيل) وزر «معرفة المزيد / تحميل» وتحكّم كامل في مكان الظهور */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const PAGES = { home: 'الرئيسية', honor: 'لوحة الشرف', achv: 'ملفي', settings: 'الإعدادات' }; // لا إعلانات في الصلاة والورد والأذكار
  const PL = { top: 'بانر في أعلى الصفحة', bottom: 'إعلان أسفل الصفحة' };
  const CTA = ['', 'معرفة المزيد', 'تحميل التطبيق', 'افتح', 'اشترك الآن', 'احجز الآن'];
  const day = () => SL.dkey();
  const isStu = () => !!SL.me && SL.me.role === 'student' && !SL.demo;
  const isStaff = () => !!SL.me && !SL.demo && (SL.me.role === 'admin' || SL.me.role === 'super');
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
  let ADS = SL.load('adsC', []);
  SL._ads = ADS;
  const saveAds = () => { try { const j = JSON.stringify(ADS); if (j.length < 1800000) localStorage.setItem('salaty.adsC', j); } catch (e) { } };
  const live = (a, tab, slot) => a.on !== false && (!a.from || a.from <= day()) && (!a.to || a.to >= day()) && (a.pages || ['home']).includes(tab) && (a.place || 'top') === slot && (a.slides || []).length;
  const hid = k => { const h = SL.load('adHide', {}); return h[k] && Date.now() - h[k] < 864e5; };

  /* ---------- العرض ---------- */
  const T = { ints: [] };
  const clearT = () => { T.ints.forEach(clearInterval); T.ints = []; };
  const slotHtml = (slides, o = {}) => {
    const closable = slides.every(s => s.closable !== false), uid = 'adS' + Math.random().toString(36).slice(2, 7);
    return `<div class="adSl ${o.prev ? 'prev' : ''}" id="${uid}" data-slot="${o.slot || ''}" data-tab="${o.tab || ''}" dir="ltr"><span class="adTag">إعلان</span>${closable && !o.prev ? `<button class="adX" data-act="adHide" data-k="${o.tab}_${o.slot}" aria-label="إخفاء الإعلان">✕</button>` : ''}
      <div class="adTrack">${slides.map((s, i) => `<div class="adS" data-ad="${E(s.ad)}" ${o.prev ? '' : `data-act="adGo" data-i="${i}" data-a="${E(s.ad)}" data-s="${s.i}"`}><img src="${s.img}" alt="إعلان" ${i ? 'loading="lazy"' : ''}>${s.cta && s.url ? `<span class="adCta">${E(s.cta)}</span>` : ''}</div>`).join('')}</div>
      ${slides.length > 1 ? `<div class="adDots">${slides.map((s, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}</div>`;
  };
  const arm = (el, ms) => {
    const tr = el.querySelector('.adTrack'), dots = [...el.querySelectorAll('.adDots i')]; if (!tr) return;
    const n = tr.children.length, idx = () => Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
    tr.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let hold = false; ['pointerdown', 'touchstart'].forEach(ev => el.addEventListener(ev, () => { hold = true; }, { passive: true })); ['pointerup', 'touchend', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => { setTimeout(() => { hold = false; }, 2500); }, { passive: true }));
    T.ints.push(setInterval(() => { if (hold || document.hidden || !document.body.contains(el)) return; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; tr.scrollTo({ left: ((idx() + 1) % n) * tr.clientWidth, behavior: 'smooth' }); }, Math.max(2500, ms)));
  };
  const bump = (id, k) => {
    if (!isStu()) return; const g = SL.load('spCnt', {}), key = 'ad' + id + '_' + k + '_' + day(); if (k === 'v' && g[key]) return; g[key] = 1; SL.save('spCnt', g);
    const f = SL.load('spMine', {}), o = f[id] || { v: 0, c: 0 }; o[k]++; f[id] = o; SL.save('spMine', f);
    SL.queue('spons_stat', id + '_' + SL.me.sid, { sp: id, sid: SL.me.sid, v: o.v, c: o.c, ts: Date.now() }, { merge: true });
  };
  const collect = (tab, slot) => ADS.filter(a => live(a, tab, slot)).sort((a, b) => (b.pri || 0) - (a.pri || 0) || (b.ts || 0) - (a.ts || 0)).flatMap(a => (a.slides || []).map((s, i) => Object.assign({ ad: a.id, i, closable: a.closable, iv: a.interval }, s))).slice(0, 8);
  const inject = tab => {
    clearT(); document.querySelectorAll('.adSl:not(.prev)').forEach(e => e.remove());
    if (!isStu() || !PAGES[tab] || document.body.classList.contains('lkf')) return; const p = $('#page'); if (!p) return;
    ['top', 'bottom'].forEach(slot => {
      if (hid(tab + '_' + slot)) return; const sl = collect(tab, slot); if (!sl.length) return;
      p.insertAdjacentHTML(slot === 'top' ? 'afterbegin' : 'beforeend', slotHtml(sl, { slot, tab }));
      const el = slot === 'top' ? p.firstElementChild : p.lastElementChild; if (el && el.classList.contains('adSl')) { arm(el, (sl[0].iv || 5) * 1000); [...new Set(sl.map(s => s.ad))].forEach(id => bump(id, 'v')); }
    });
  };
  SL.act.adHide = el => { const h = SL.load('adHide', {}); h[el.dataset.k] = Date.now(); SL.save('adHide', h); const s = el.closest('.adSl'); if (s) s.remove(); ui.toast('تم إخفاء الإعلان اليوم'); };
  SL.act.adGo = el => { const ad = ADS.find(x => x.id === el.dataset.a), s = ad && (ad.slides || [])[+el.dataset.s]; if (!s || !safeUrl(s.url)) return; bump(ad.id, 'c'); window.open(s.url, '_blank', 'noopener'); };
  const oldAR = SL.afterRender; SL.afterRender = tab => { if (oldAR) oldAR(tab); inject(tab); };

  let started = false;
  const start = async () => {
    if (started || !SL.me || SL.demo || !SL.cloud || !SL.cloud.enabled) return; started = true;
    try { await SL.ensureAuth(); SL.fs().collection('ads').onSnapshot(s => { ADS = SL._ads = SL.snapArr(s); saveAds(); if (isStu() && PAGES[SL.tab]) inject(SL.tab); else if (isStaff() && SL.tab === 'admin' && SL.aTab === 'ads' && !editing()) SL.render(true); }, () => { started = false; }); } catch (e) { started = false; }
  };
  SL.on('data', start); setTimeout(start, 2500);

  /* ---------- الإدارة ---------- */
  const blank = () => ({ id: '', name: '', place: 'top', pages: ['home'], interval: 5, from: '', to: '', on: true, closable: true, pri: 0, slides: [] });
  let F = blank(), FIT = 'cover', TARGET = -1;
  const editing = () => !!(F.id || F.name || F.slides.length) && !!$('#adN');
  const stat = id => { const R = (SL.cache.spStat || []).filter(r => r.sp === id); return { v: R.reduce((a, r) => a + (r.v || 0), 0), c: R.reduce((a, r) => a + (r.c || 0), 0), u: R.length }; };
  const grab = () => {
    if (!$('#adN')) return; F.name = val('#adN'); F.interval = +val('#adI') || 5; F.from = val('#adF'); F.to = val('#adE'); F.pri = +val('#adP') || 0; F.closable = ($('#adCl') || {}).checked !== false; F.on = ($('#adOn') || {}).checked !== false;
    F.place = ($('input[name=adPl]:checked') || {}).value || 'top'; F.pages = Object.keys(PAGES).filter(k => ($('#adPg_' + k) || {}).checked); FIT = val('#adFit') || FIT;
    F.slides.forEach((s, i) => { if ($('#adSu_' + i)) { s.url = val('#adSu_' + i).trim(); s.cta = val('#adSc_' + i); } });
  };
  const W = 960, H = 300;
  const toSlide = file => new Promise((res, rej) => {
    const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      if (FIT === 'contain') { const k0 = Math.max(W / im.width, H / im.height); x.filter = 'blur(18px) brightness(.9)'; x.drawImage(im, (W - im.width * k0) / 2, (H - im.height * k0) / 2, im.width * k0, im.height * k0); x.filter = 'none'; const k = Math.min(W / im.width, H / im.height); x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); }
      else { const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
      let q = .78, u = c.toDataURL('image/jpeg', q); while (u.length > 150000 && q > .4) { q -= .08; u = c.toDataURL('image/jpeg', q); } res(u);
    }; im.src = fr.result; }; fr.readAsDataURL(file);
  });
  document.addEventListener('change', async e => {
    if (!e.target || e.target.id !== 'adFile' || !e.target.files.length) return; grab(); const files = [...e.target.files];
    try { for (const f of files) { if (TARGET >= 0) { F.slides[TARGET].img = await toSlide(f); break; } if (F.slides.length >= 6) { ui.toast('الحد الأقصى ٦ صور في الإعلان'); break; } F.slides.push({ img: await toSlide(f), url: '', cta: '' }); } } catch (x) { ui.toast('تعذّر قراءة الصورة'); }
    TARGET = -1; SL.render(true);
  });
  SL.act.adAddImg = () => { grab(); TARGET = -1; const i = $('#adFile'); i.value = ''; i.multiple = true; i.click(); };
  SL.act.adRepImg = el => { grab(); TARGET = +el.dataset.i; const i = $('#adFile'); i.value = ''; i.multiple = false; i.click(); };
  SL.act.adSlDel = el => { grab(); F.slides.splice(+el.dataset.i, 1); SL.render(true); };
  SL.act.adSlMv = el => { grab(); const i = +el.dataset.i, j = i + (+el.dataset.d); if (j < 0 || j >= F.slides.length) return; [F.slides[i], F.slides[j]] = [F.slides[j], F.slides[i]]; SL.render(true); };
  SL.act.adNew = () => { F = blank(); SL.render(true); };
  SL.act.adEdit = el => { const a = ADS.find(x => x.id === el.dataset.id); if (a) { F = JSON.parse(JSON.stringify(a)); F.slides = F.slides || []; SL.render(true); window.scrollTo(0, 0); } };
  SL.act.adTog = el => { const a = ADS.find(x => x.id === el.dataset.id); if (!a) return; a.on = a.on === false; SL.queue('ads', a.id, { on: a.on }, { merge: true }); SL.render(true); };
  SL.act.adDel = async el => { if (!await ui.confirm('حذف هذا الإعلان نهائياً؟', 'حذف', true)) return; SL.queueDelete('ads', el.dataset.id); ADS = SL._ads = ADS.filter(x => x.id !== el.dataset.id); SL.render(true); };
  SL.act.adSave = () => {
    grab(); if (F.name.trim().length < 2) return ui.toast('اكتب اسماً للإعلان (للإدارة فقط)'); if (!F.slides.length) return ui.toast('أضف صورة واحدة على الأقل'); if (!F.pages.length) return ui.toast('اختر صفحة واحدة على الأقل');
    for (const s of F.slides) { if (s.cta && !safeUrl(s.url)) return ui.toast('الزر يحتاج رابطاً يبدأ بـ https://'); if (s.url && !safeUrl(s.url)) return ui.toast('الرابط لازم يبدأ بـ https://'); }
    if (F.from && F.to && F.to < F.from) return ui.toast('تاريخ النهاية قبل البداية');
    const size = F.slides.reduce((n, s) => n + s.img.length, 0); if (size > 900000) return ui.toast('حجم الصور كبير، قلّل عددها');
    const id = F.id || 'ad' + Date.now().toString(36), rec = { name: F.name.trim().slice(0, 60), place: F.place, pages: F.pages, interval: Math.min(15, Math.max(3, F.interval)), from: F.from, to: F.to, on: F.on !== false, closable: F.closable !== false, pri: F.pri, slides: F.slides.map(s => ({ img: s.img, url: (s.url || '').slice(0, 300), cta: s.url ? (s.cta || '') : '' })), ts: Date.now() };
    SL.queue('ads', id, rec, { merge: false }); ADS = SL._ads = ADS.filter(x => x.id !== id).concat([Object.assign({ id }, rec)]); saveAds(); F = blank(); ui.toast('✅ تم حفظ الإعلان'); SL.render(true);
  };
  const state = a => { const t = day(); return a.on === false ? ['متوقف', 'var(--muted)'] : a.to && a.to < t ? ['منتهي', '#d9534f'] : a.from && a.from > t ? ['لم يبدأ', '#e0a82e'] : ['يعمل', '#2e9d6a']; };
  const tAds = () => {
    const L = ADS.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const prev = F.slides.length ? `<div class="small muted" style="margin:8px 0 4px">معاينة (كما سيراها الطالب):</div>${slotHtml(F.slides.map((s, i) => Object.assign({ ad: 'p', i }, s)), { prev: 1 })}` : '';
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">📢 الإعلانات</h2><div class="hint">بانرات بصور عريضة وقصيرة تتنقل تلقائياً مثل إعلانات جوجل، مع زر «معرفة المزيد» أو «تحميل». تظهر للطلاب فقط في الصفحات التي تختارها، ولا تظهر أبداً في الصلاة أو الورد أو الأذكار، وبدون صوت أو نوافذ منبثقة.</div>
      <div class="col" style="margin-top:8px"><b class="small">${F.id ? '✏️ تعديل إعلان' : '➕ إعلان جديد'}</b>
      <input type="text" id="adN" maxlength="60" placeholder="اسم الإعلان (يراه المشرفون فقط)" value="${E(F.name)}">
      <div class="small"><b>مكان الظهور</b><div class="row" style="gap:14px;margin-top:4px;flex-wrap:wrap">${Object.keys(PL).map(k => `<label class="row" style="gap:5px"><input type="radio" name="adPl" value="${k}" ${F.place === k ? 'checked' : ''}>${PL[k]}</label>`).join('')}</div></div>
      <div class="small"><b>الصفحات</b><div class="row" style="gap:14px;margin-top:4px;flex-wrap:wrap">${Object.keys(PAGES).map(k => `<label class="row" style="gap:5px"><input type="checkbox" id="adPg_${k}" ${F.pages.includes(k) ? 'checked' : ''}>${PAGES[k]}</label>`).join('')}</div></div>
      <div class="row" style="gap:8px"><label class="grow small">من<input type="date" id="adF" value="${E(F.from)}" style="width:100%"></label><label class="grow small">إلى<input type="date" id="adE" value="${E(F.to)}" style="width:100%"></label></div>
      <div class="row" style="gap:8px"><label class="grow small">مدة كل صورة (ثانية)<select id="adI" style="width:100%">${[3, 4, 5, 6, 8, 10, 15].map(n => `<option value="${n}" ${F.interval === n ? 'selected' : ''}>${N(n)}</option>`).join('')}</select></label><label class="grow small">الأولوية<select id="adP" style="width:100%">${[[0, 'عادية'], [1, 'مرتفعة'], [2, 'الأعلى']].map(a => `<option value="${a[0]}" ${(F.pri || 0) === a[0] ? 'selected' : ''}>${a[1]}</option>`).join('')}</select></label></div>
      <label class="row small" style="gap:6px"><input type="checkbox" id="adCl" ${F.closable !== false ? 'checked' : ''}>يمكن للطالب إخفاؤه ليوم واحد</label><label class="row small" style="gap:6px"><input type="checkbox" id="adOn" ${F.on !== false ? 'checked' : ''}>مفعّل</label>
      <div class="card" style="background:var(--card2);padding:10px"><b class="small">🖼️ الصور (${N(F.slides.length)}/٦) — المقاس المثالي عريض وقصير ٣٫٢ : ١ مثل 960×300</b>
        <div class="row small" style="gap:8px;margin:6px 0;align-items:center">طريقة الضبط:<select id="adFit"><option value="cover" ${FIT === 'cover' ? 'selected' : ''}>قصّ لملء الإطار</option><option value="contain" ${FIT === 'contain' ? 'selected' : ''}>إظهار كاملة بخلفية ضبابية</option></select></div>
        ${F.slides.map((s, i) => `<div style="border-top:1px solid var(--border);padding:8px 0"><img src="${s.img}" alt="" style="width:100%;aspect-ratio:16/5;object-fit:cover;border-radius:10px;display:block">
          <div class="row" style="gap:6px;margin-top:6px"><select id="adSc_${i}" style="width:130px">${CTA.map(c => `<option value="${E(c)}" ${(s.cta || '') === c ? 'selected' : ''}>${c || 'بدون زر'}</option>`).join('')}</select><input type="url" id="adSu_${i}" dir="ltr" class="grow" placeholder="https://… رابط الزر" value="${E(s.url || '')}"></div>
          <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm sec" data-act="adSlMv" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="btn sm sec" data-act="adSlMv" data-i="${i}" data-d="1" ${i < F.slides.length - 1 ? '' : 'disabled'}>↓</button><button class="btn sm sec" data-act="adRepImg" data-i="${i}">تغيير الصورة</button><button class="btn sm bad" data-act="adSlDel" data-i="${i}">حذف</button></div></div>`).join('')}
        <button class="btn sm sec" style="margin-top:6px" data-act="adAddImg" ${F.slides.length >= 6 ? 'disabled' : ''}>➕ إضافة صور</button><input type="file" id="adFile" accept="image/*" hidden></div>
      ${prev}
      <button class="btn" data-act="adSave">${F.id ? 'حفظ التعديل' : 'نشر الإعلان'}</button>${F.id ? '<button class="btn sm sec" data-act="adNew">إلغاء التعديل</button>' : ''}</div></div>
      <div class="card"><h3 style="margin:0 0 8px">الإعلانات (${N(L.length)})</h3>${L.length ? L.map(a => { const st = stat(a.id), s = state(a), ctr = st.v ? Math.round(st.c / st.v * 100) : 0; return `<div style="border-top:1px solid var(--border);padding:10px 0"><div class="row" style="gap:10px;align-items:center">${(a.slides || [])[0] ? `<img src="${a.slides[0].img}" alt="" style="width:92px;aspect-ratio:16/5;object-fit:cover;border-radius:8px">` : ''}<div class="grow"><b>${E(a.name)}</b> <span class="badge" style="background:${s[1]};color:#fff">${s[0]}</span><div class="small muted">${PL[a.place] || ''} · ${(a.pages || []).map(k => PAGES[k]).filter(Boolean).join('، ')} · ${N((a.slides || []).length)} صور${a.from || a.to ? ` · ${E(a.from || '…')} ← ${E(a.to || '…')}` : ''}</div><div class="small">👁️ <b class="num">${N(st.v)}</b> مشاهدة · 👆 <b class="num">${N(st.c)}</b> نقرة · <b class="num">${N(ctr)}٪</b> · 👤 ${N(st.u)} طالب</div></div></div>
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn sm sec" data-act="adEdit" data-id="${a.id}">تعديل</button><button class="btn sm sec" data-act="adTog" data-id="${a.id}">${a.on === false ? '▶️ تشغيل' : '⏸ إيقاف'}</button><button class="btn sm bad" data-act="adDel" data-id="${a.id}">حذف</button></div></div>`; }).join('') : '<div class="empty">لا توجد إعلانات بعد</div>'}</div>`;
  };
  (SL.xTabs = SL.xTabs || []).push(['ads', '🖼️ إعلانات مصوّرة', tAds]);
  document.addEventListener('change', e => { if (e.target && /^ad(Fit|Pg_|I|P|Cl|On)/.test(e.target.id || '')) grab(); });
})(window.SL);
