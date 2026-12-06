/* صلاتي — وضع الصيانة / إغلاق التطبيق (الإدارة العليا فقط) */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const cfg = () => ((SL.cache.settings || {}).maint) || { on: false };
  const isSuper = () => !!SL.me && SL.me.role === 'super';
  const blockedFor = m => m && m.on && SL.me && !isSuper() && (SL.me.role === 'student' || (SL.me.role === 'admin' && m.allowTeachers === false));
  const when = ms => { try { return new Date(ms).toLocaleString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  const left = ms => { const d = ms - Date.now(); if (d <= 0) return 'قريبًا جدًا إن شاء الله'; const m = Math.round(d / 60000), h = Math.floor(m / 60), dd = Math.floor(h / 24); return 'بعد ' + (dd ? N(dd) + ' يوم' : h ? N(h) + ' ساعة' + (m % 60 ? ' و' + N(m % 60) + ' دقيقة' : '') : N(m) + ' دقيقة'); };
  const html = m => {
    const closed = m.mode === 'closed', feats = (m.features || []).filter(Boolean);
    return `<div style="max-width:420px;width:100%"><div style="font-size:60px">${closed ? '🔒' : '🛠️'}</div><h2 style="margin:8px 0;font-size:26px;font-family:Amiri,serif">${closed ? 'التطبيق مغلق مؤقتًا' : 'التطبيق تحت الصيانة'}</h2>
      <div style="opacity:.85;line-height:1.9">${closed ? 'أغلقت الإدارة التطبيق مؤقتًا.' : 'نعمل حاليًا على تطوير التطبيق لتجربة أفضل.'}</div>
      ${m.reason ? `<div style="margin:14px 0;padding:12px 14px;background:rgba(255,255,255,.12);border-radius:14px;text-align:right"><div class="small" style="opacity:.75">السبب</div><div style="font-weight:800;line-height:1.8">${E(m.reason)}</div></div>` : ''}
      ${m.eta ? `<div style="margin:10px 0;padding:12px;background:rgba(246,227,161,.14);border-radius:14px"><div class="small" style="opacity:.8">الموعد المتوقع للعودة</div><div style="font-weight:800">${E(when(m.eta))}</div><div class="small" id="mtLeft" style="color:#f6e3a1;margin-top:2px">${E(left(m.eta))}</div></div>` : ''}
      ${feats.length ? `<div style="margin:12px 0;padding:12px 14px;background:rgba(255,255,255,.08);border-radius:14px;text-align:right"><div style="font-weight:800;margin-bottom:6px">✨ ما الجديد القادم</div>${feats.map(f => `<div style="line-height:1.9">• ${E(f)}</div>`).join('')}</div>` : ''}
      ${m.note ? `<div class="small" style="opacity:.8;line-height:1.8;margin:8px 0">${E(m.note)}</div>` : ''}
      <button data-act="mtCheck" style="margin-top:10px;background:#f6e3a1;color:#0b3d2f;border:0;border-radius:14px;padding:12px 24px;font:inherit;font-weight:800">🔄 تحقق من الحالة</button></div>`;
  };
  const gate = () => {
    const m = cfg(), o = $('#mtGate'), rb = $('#mtRibbon');
    if (isSuper() && m.on) { if (!rb) { const r = document.createElement('div'); r.id = 'mtRibbon'; r.className = 'afBar upd'; r.style.cssText += ';bottom:auto;top:calc(env(safe-area-inset-top) + 2px);background:#b45309'; r.textContent = '🛠️ وضع الصيانة مفعّل — أنت مستثنى'; document.body.appendChild(r); } } else if (rb) rb.remove();
    if (!blockedFor(m)) { if (o) o.remove(); return; }
    const key = [m.mode, m.reason, m.eta, m.note, (m.features || []).join('|'), m.ts].join('#');
    if (!o) { const d = document.createElement('div'); d.id = 'mtGate'; d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:linear-gradient(160deg,#0f6b50,#052a21);color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;overflow:auto;direction:rtl'; d.dataset.k = key; d.innerHTML = html(m); document.body.appendChild(d); }
    else if (o.dataset.k !== key) { o.dataset.k = key; o.innerHTML = html(m); }
    const l = $('#mtLeft'); if (l && m.eta) l.textContent = left(m.eta);
  };
  SL.act.mtCheck = () => { ui.toast('جارٍ التحقق…'); gate(); };
  SL.on('data', gate); setInterval(gate, 5000); setTimeout(gate, 1200);

  /* ---------- لوحة الإدارة العليا ---------- */
  let F = null;
  const pad = n => String(n).padStart(2, '0'), loc = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const grab = () => { if (!$('#mtR')) return; const eta = val('#mtE'); F = { on: ($('#mtOn') || {}).checked, mode: val('#mtM') || 'maint', reason: val('#mtR').trim().slice(0, 300), eta: eta ? new Date(eta).getTime() : 0, features: val('#mtF').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12).map(x => x.slice(0, 120)), note: val('#mtN').trim().slice(0, 300), allowTeachers: ($('#mtT') || {}).checked }; };
  SL.act.mtSave = () => {
    grab(); const m = Object.assign({}, F, { ts: Date.now(), by: SL.me.name });
    if (m.on && !confirm(m.mode === 'closed' ? 'إغلاق التطبيق لكل الطلبة؟' : 'تفعيل وضع الصيانة؟ الطلبة لن يستطيعوا استخدام التطبيق.')) return;
    SL.queue('settings', 'app', { maint: m }, { merge: true }); SL.cache.settings = Object.assign({}, SL.cache.settings, { maint: m }); F = null; ui.toast(m.on ? '🛠️ تم تفعيل الصيانة' : '✅ تم إيقاف الصيانة'); gate(); SL.render(true);
  };
  SL.act.mtOff = () => { const m = Object.assign({}, cfg(), { on: false, ts: Date.now() }); SL.queue('settings', 'app', { maint: m }, { merge: true }); SL.cache.settings = Object.assign({}, SL.cache.settings, { maint: m }); F = null; ui.toast('✅ تم إيقاف الصيانة'); gate(); SL.render(true); };
  const tMaint = () => {
    const m = F || cfg();
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">🛠️ الصيانة وإغلاق التطبيق</h2><div class="hint">عند التفعيل يظهر للطلبة شاشة بالسبب والموعد المتوقع والميزات القادمة، ولا يستطيعون استخدام التطبيق. أنت (الإدارة العليا) مستثنى دائمًا.</div>
      ${m.on ? '<div class="card" style="background:var(--warn);color:#000;margin-top:8px;padding:10px"><b>● الصيانة مفعّلة الآن</b></div>' : ''}
      <div class="col" style="margin-top:8px"><label class="row" style="gap:8px"><input type="checkbox" id="mtOn" ${m.on ? 'checked' : ''}> <b>تفعيل</b></label>
      <select id="mtM"><option value="maint" ${m.mode !== 'closed' ? 'selected' : ''}>🛠️ وضع صيانة</option><option value="closed" ${m.mode === 'closed' ? 'selected' : ''}>🔒 إغلاق التطبيق</option></select>
      <textarea id="mtR" maxlength="300" placeholder="السبب (يظهر للطلبة)">${E(m.reason || '')}</textarea>
      <label class="small">الموعد المتوقع للتشغيل<input type="datetime-local" id="mtE" value="${m.eta ? loc(m.eta) : ''}" style="width:100%"></label>
      <textarea id="mtF" placeholder="الميزات القادمة — كل ميزة في سطر" style="min-height:90px">${E((m.features || []).join('\n'))}</textarea>
      <textarea id="mtN" maxlength="300" placeholder="ملاحظة إضافية (اختياري)">${E(m.note || '')}</textarea>
      <label class="row small" style="gap:8px"><input type="checkbox" id="mtT" ${m.allowTeachers !== false ? 'checked' : ''}> السماح للمدرسين بالدخول أثناء الصيانة</label>
      <button class="btn" data-act="mtSave">💾 حفظ وتطبيق</button>${m.on ? '<button class="btn sec" data-act="mtOff">✅ إيقاف الصيانة الآن</button>' : ''}</div></div>`;
  };
  (SL.xTabs = SL.xTabs || []).push(['maint', '🛠️ الصيانة', tMaint, isSuper]);
})(window.SL);
