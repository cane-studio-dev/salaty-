/* صلاتي — رعاة الجوايز: بانر ثابت بصلاحيات تحكّم كاملة من الإدارة */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const PL = { home: 'الرئيسية', honor: 'لوحة الشرف' }, SAFE = ['home', 'honor'];
  const day = () => SL.dkey();
  const all = () => (SL.cache.sponsors || []);
  const isStu = () => !!SL.me && SL.me.role === 'student' && !SL.demo;
  const live = (s, tab) => { const t = day(); return s.on && (!s.from || s.from <= t) && (!s.to || s.to >= t) && (s.pl || ['home']).includes(tab); };
  const hidden = id => { const h = SL.load('spHide', {}); return h[id] && Date.now() - h[id] < 7 * 864e5; };
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';

  /* ---------- البانر عند الطالب ---------- */
  const bump = (id, k) => {
    if (!isStu() || SL.demo) return;
    const g = SL.load('spCnt', {}), key = id + '_' + k + '_' + day(); if (k === 'v' && g[key]) return; g[key] = 1; SL.save('spCnt', g);
    const doc = id + '_' + SL.me.sid, f = SL.load('spMine', {}), o = f[id] || { v: 0, c: 0 }; o[k]++; f[id] = o; SL.save('spMine', f);
    SL.queue('spons_stat', doc, { sp: id, sid: SL.me.sid, v: o.v, c: o.c, ts: Date.now() }, { merge: true });
  };
  const banner = s => `<div class="card spb" data-sp="${s.id}" style="display:flex;gap:12px;align-items:center;padding:10px 12px;border:1.5px solid var(--border)">${s.img ? `<img src="${s.img}" alt="" style="width:54px;height:54px;border-radius:12px;object-fit:cover;flex:none">` : '<div style="font-size:30px">🤝</div>'}<div class="grow" style="min-width:0"><div class="small muted">راعي الجوايز</div><b>${E(s.name)}</b>${s.text ? `<div class="small" style="line-height:1.6">${E(s.text)}</div>` : ''}</div>${safeUrl(s.url) ? `<button class="btn sm" data-act="spGo" data-id="${s.id}">زيارة</button>` : ''}<button class="iconbtn" data-act="spHide" data-id="${s.id}" title="إخفاء" style="width:28px;height:28px;font-size:12px;opacity:.6">✕</button></div>`;
  const inject = tab => {
    document.querySelectorAll('.spb').forEach(e => e.remove());
    if (!isStu() || !SAFE.includes(tab) || document.body.classList.contains('lkf')) return;
    const s = all().find(x => live(x, tab) && !hidden(x.id)), p = $('#page'); if (!s || !p) return;
    p.insertAdjacentHTML('afterbegin', banner(s)); bump(s.id, 'v');
  };
  SL.act.spHide = el => { const h = SL.load('spHide', {}); h[el.dataset.id] = Date.now(); SL.save('spHide', h); document.querySelectorAll('.spb').forEach(e => e.remove()); ui.toast('تم إخفاء الإعلان لمدة أسبوع'); };
  SL.act.spGo = el => { const s = all().find(x => x.id === el.dataset.id); if (!s || !safeUrl(s.url)) return; bump(s.id, 'c'); window.open(s.url, '_blank', 'noopener'); };
  const oldAR = SL.afterRender; SL.afterRender = tab => { if (oldAR) oldAR(tab); inject(tab); };

  /* ---------- الإدارة ---------- */
  let F = { id: '', name: '', text: '', url: '', from: '', to: '', pl: ['home'], img: '', on: true };
  const stat = id => { const R = (SL.cache.spStat || []).filter(r => r.sp === id); return { v: R.reduce((a, r) => a + (r.v || 0), 0), c: R.reduce((a, r) => a + (r.c || 0), 0), u: R.length }; };
  const grab = () => { if (!$('#spN')) return; F.name = val('#spN'); F.text = val('#spT'); F.url = val('#spU'); F.from = val('#spF'); F.to = val('#spE'); F.pl = SAFE.filter(k => ($('#spP_' + k) || {}).checked); };
  SL.act.spImg = () => { const i = $('#spFile'); i.value = ''; i.click(); };
  document.addEventListener('change', e => {
    if (!e.target || e.target.id !== 'spFile' || !e.target.files[0]) return;
    const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), z = 160, k = Math.min(1, z / Math.max(im.width, im.height)); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); grab(); F.img = c.toDataURL('image/jpeg', .8); SL.render(true); }; im.src = r.result; }; r.readAsDataURL(e.target.files[0]);
  });
  SL.act.spSave = () => {
    grab(); if (F.name.trim().length < 2) return ui.toast('اكتب اسم الراعي');
    if (!F.pl.length) return ui.toast('اختر مكان ظهور واحد على الأقل');
    if (F.url && !safeUrl(F.url)) return ui.toast('الرابط لازم يبدأ بـ https://');
    if (F.from && F.to && F.to < F.from) return ui.toast('تاريخ النهاية قبل البداية');
    const id = F.id || 'sp' + Date.now().toString(36), rec = { name: F.name.trim().slice(0, 60), text: F.text.trim().slice(0, 120), url: F.url.trim().slice(0, 300), from: F.from, to: F.to, pl: F.pl, img: F.img || '', on: F.on !== false, ts: Date.now() };
    SL.queue('sponsors', id, rec, { merge: false });
    SL.cache.sponsors = all().filter(x => x.id !== id).concat([Object.assign({ id }, rec)]);
    F = { id: '', name: '', text: '', url: '', from: '', to: '', pl: ['home'], img: '', on: true }; ui.toast('✅ تم حفظ الراعي'); SL.render(true);
  };
  SL.act.spEdit = el => { const s = all().find(x => x.id === el.dataset.id); if (s) { F = Object.assign({}, s, { pl: (s.pl || ['home']).slice() }); SL.render(true); window.scrollTo(0, 0); } };
  SL.act.spTog = el => { const s = all().find(x => x.id === el.dataset.id); if (!s) return; s.on = !s.on; SL.queue('sponsors', s.id, { on: s.on }, { merge: true }); SL.render(true); };
  SL.act.spDel = el => { if (!confirm('حذف الراعي؟')) return; SL.queueDelete('sponsors', el.dataset.id); SL.cache.sponsors = all().filter(x => x.id !== el.dataset.id); SL.render(true); };
  SL.act.spNew = () => { F = { id: '', name: '', text: '', url: '', from: '', to: '', pl: ['home'], img: '', on: true }; SL.render(true); };
  const tSp = () => {
    const L = all().slice().sort((a, b) => b.ts - a.ts), t = day();
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">🤝 رعاة الجوايز</h2><div class="hint">بانر ثابت صغير. بيظهر للطلبة في الرئيسية أو لوحة الشرف فقط، ومش بيظهر أبدًا في الصلاة أو الورد أو الأذكار، وبدون صوت أو فيديو أو نوافذ منبثقة. الطالب يقدر يخفيه أسبوع.</div>
      <div class="col" style="margin-top:8px"><b class="small">${F.id ? '✏️ تعديل راعي' : '➕ راعي جديد'}</b>
      <input id="spN" maxlength="60" placeholder="اسم الراعي (محل / سنتر / مكتبة…)" value="${E(F.name)}"><input id="spT" maxlength="120" placeholder="جملة قصيرة (مثال: خصم ١٠٪ لأشبال الفجر)" value="${E(F.text)}"><input id="spU" maxlength="300" inputmode="url" dir="ltr" placeholder="رابط (اختياري) https://…" value="${E(F.url)}">
      <div class="row" style="gap:8px"><label class="grow small">من<input type="date" id="spF" value="${E(F.from)}" style="width:100%"></label><label class="grow small">إلى<input type="date" id="spE" value="${E(F.to)}" style="width:100%"></label></div>
      <div class="row small" style="gap:14px"><span>يظهر في:</span>${SAFE.map(k => `<label class="row" style="gap:5px"><input type="checkbox" id="spP_${k}" ${F.pl.includes(k) ? 'checked' : ''}>${PL[k]}</label>`).join('')}</div>
      <div class="row" style="gap:8px;align-items:center">${F.img ? `<img src="${F.img}" style="width:54px;height:54px;border-radius:12px;object-fit:cover" alt="">` : ''}<button class="btn sm sec" data-act="spImg">${F.img ? 'تغيير الشعار' : '🖼️ شعار (اختياري)'}</button>${F.img ? '<button class="btn sm sec" data-act="spNoImg">حذف الشعار</button>' : ''}<input type="file" id="spFile" accept="image/*" hidden></div>
      <button class="btn" data-act="spSave">${F.id ? 'حفظ التعديل' : 'إضافة الراعي'}</button>${F.id ? '<button class="btn sm sec" data-act="spNew">إلغاء التعديل</button>' : ''}</div></div>
      <div class="card"><h3 style="margin:0 0 8px">الرعاة (${N(L.length)})</h3>${L.length ? L.map(s => { const st = stat(s.id), run = live(s, 'home') || live(s, 'honor'), exp = s.to && s.to < t; return `<div style="border-top:1px solid var(--border);padding:8px 0"><div class="row" style="gap:8px">${s.img ? `<img src="${s.img}" style="width:40px;height:40px;border-radius:10px;object-fit:cover" alt="">` : ''}<div class="grow"><b>${E(s.name)}</b> <span class="small" style="color:${run ? 'var(--ok)' : 'var(--muted)'}">${run ? '● ظاهر الآن' : exp ? '○ انتهى' : s.on ? '○ مجدول' : '○ متوقف'}</span><div class="small muted">${s.from || '—'} → ${s.to || 'مفتوح'} · ${(s.pl || []).map(k => PL[k]).join('، ')}</div></div></div><div class="small" style="margin:5px 0">👁️ <b>${N(st.v)}</b> مشاهدة · 🖱️ <b>${N(st.c)}</b> ضغطة · 👥 ${N(st.u)} طالب</div><div class="row" style="gap:6px"><button class="btn sm" data-act="spEdit" data-id="${s.id}">تعديل</button><button class="btn sm sec" data-act="spTog" data-id="${s.id}">${s.on ? 'إيقاف' : 'تشغيل'}</button><button class="btn sm bad" data-act="spDel" data-id="${s.id}">حذف</button></div></div>`; }).join('') : '<div class="empty">لسه ما أضفتش رعاة.</div>'}</div>`;
  };
  SL.act.spNoImg = () => { grab(); F.img = ''; SL.render(true); };
  (SL.xTabs = SL.xTabs || []).push(['sponsors', '🤝 الرعاة', tSp]);
})(window.SL);
