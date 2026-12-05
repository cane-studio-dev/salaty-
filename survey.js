/* صلاتي — الاستبيانات: الإدارة تنشر، والطالب يجاوب مرة واحدة إجبارياً */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isStu = () => !!SL.me && SL.me.role === 'student' && !SL.demo;
  const TY = { choice: 'اختيار من متعدد', stars: 'تقييم بالنجوم', text: 'إجابة كتابية' };
  const svAll = () => (SL.cache.surveys || []).slice().sort((a, b) => b.ts - a.ts);
  const doneMap = () => SL.load('svDone', {});
  const answered = id => !!doneMap()[id] || (SL.cache.svMine || []).some(r => r.sv === id);
  const pending = () => { if (!isStu()) return null; return svAll().find(s => s.on && !answered(s.id)) || null; };

  /* ---------- الطالب ---------- */
  const form = s => `<div class="center" style="margin-bottom:8px"><div style="font-size:34px">📝</div><h2 style="margin:4px 0">${E(s.title)}</h2><div class="small" style="color:var(--accent);font-weight:800">رأيك يهمنا — ولازم تجاوب علشان تكمّل</div>${s.intro ? `<div class="small muted" style="margin-top:6px;line-height:1.8">${E(s.intro)}</div>` : ''}</div>
    <div class="col" id="svF" data-id="${s.id}">${s.qs.map((q, i) => `<div class="card" style="padding:12px"><b>${N(i + 1)}. ${E(q.t)}</b>${q.type === 'choice' ? `<div class="col" style="margin-top:8px">${q.o.map((o, j) => `<label class="row" style="gap:8px;padding:8px 10px;border:1.5px solid var(--border);border-radius:12px"><input type="radio" name="sq${i}" value="${j}"> <span>${E(o)}</span></label>`).join('')}</div>` : q.type === 'stars' ? `<div class="svst" data-q="${i}" style="display:flex;gap:6px;justify-content:center;margin-top:8px;font-size:34px;direction:ltr">${[1, 2, 3, 4, 5].map(k => `<span data-act="svStar" data-q="${i}" data-v="${k}" style="cursor:pointer;opacity:.35">⭐</span>`).join('')}</div><input type="hidden" id="sq${i}">` : `<textarea id="sq${i}" maxlength="300" placeholder="اكتب رأيك (اختياري)…" style="margin-top:8px"></textarea>`}</div>`).join('')}
    <button class="btn" data-act="svSend">إرسال رأيي ✓</button></div>`;
  const openForm = () => { const s = pending(); if (!s || SL._svOpen) return; SL._svOpen = true; ui.sheet(form(s), { sticky: true }); };
  SL.act.svStar = el => { const q = el.dataset.q, v = +el.dataset.v; $('#sq' + q).value = v; document.querySelectorAll(`.svst[data-q="${q}"] span`).forEach((s, i) => s.style.opacity = i < v ? 1 : .35); };
  SL.act.svOpen = () => { SL._svOpen = false; openForm(); };
  SL.act.svSend = () => {
    const f = $('#svF'); if (!f) return; const s = svAll().find(x => x.id === f.dataset.id); if (!s) return;
    const a = []; for (let i = 0; i < s.qs.length; i++) { const q = s.qs[i];
      if (q.type === 'choice') { const c = document.querySelector(`input[name=sq${i}]:checked`); if (!c) return ui.toast(`جاوب على سؤال ${N(i + 1)}`); a.push(+c.value); }
      else if (q.type === 'stars') { const v = +val('#sq' + i); if (!v) return ui.toast(`اختر تقييمك في سؤال ${N(i + 1)}`); a.push(v); }
      else a.push(val('#sq' + i).trim().slice(0, 300)); }
    const m = SL.me, id = s.id + '_' + m.sid, rec = { id, sv: s.id, sid: m.sid, name: m.name, a, ts: Date.now() };
    SL.queue('survey_r', id, { sv: rec.sv, sid: rec.sid, name: rec.name, a, ts: rec.ts }, { merge: false });
    const d = doneMap(); d[s.id] = 1; SL.save('svDone', d);
    (SL.cache.svMine = SL.cache.svMine || []).push(rec);
    SL._svOpen = false; ui.close(); ui.toast('🤍 شكرًا لرأيك — جزاك الله خيرًا'); SL.render(true);
  };
  const oldKit = SL.kitHome;
  SL.kitHome = () => { const s = pending(); return (s ? `<div class="card" style="border:2px solid var(--accent);background:linear-gradient(135deg,var(--card),var(--card2))"><div class="row" style="gap:12px"><div style="font-size:34px">📝</div><div class="grow"><b>${E(s.title)}</b><div class="small muted">استبيان قصير — رأيك يهمنا ولازم تجاوب</div></div><button class="btn sm" data-act="svOpen">جاوب الآن</button></div></div>` : '') + (oldKit ? oldKit() : ''); };
  SL.on('data', () => { try { if (pending() && SL.tab === 'home' && !$('#overlay.on')) openForm(); } catch (e) { } });
  setInterval(() => { try { if (pending() && !$('#overlay.on')) { SL._svOpen = false; openForm(); } } catch (e) { } }, 4000);

  /* ---------- الإدارة ---------- */
  let B = SL.load('svDraft', { title: '', intro: '', qs: [{ t: '', type: 'stars', o: '' }] }), view = null;
  const grab = () => { if (!$('#svT')) return; B.title = val('#svT'); B.intro = val('#svI'); B.qs = B.qs.map((q, i) => ({ t: val('#svq' + i), type: val('#svy' + i) || q.type, o: val('#svo' + i) })); SL.save('svDraft', B); };
  SL.act.svAdd = () => { grab(); if (B.qs.length >= 12) return ui.toast('الحد الأقصى ١٢ سؤال'); B.qs.push({ t: '', type: 'choice', o: '' }); SL.save('svDraft', B); SL.render(true); };
  SL.act.svDel = el => { grab(); B.qs.splice(+el.dataset.i, 1); if (!B.qs.length) B.qs.push({ t: '', type: 'stars', o: '' }); SL.save('svDraft', B); SL.render(true); };
  SL.act.svTy = () => { grab(); SL.render(true); };
  document.addEventListener('change', e => { if (e.target && /^svy\d+$/.test(e.target.id)) SL.act.svTy(); });
  SL.act.svSave = () => { grab(); ui.toast('💾 تم حفظ المسودة'); };
  SL.act.svClear = () => { if (!confirm('مسح المسودة؟')) return; B = { title: '', intro: '', qs: [{ t: '', type: 'stars', o: '' }] }; SL.save('svDraft', B); SL.render(true); };
  SL.act.svPub = () => {
    grab(); if (B.title.trim().length < 3) return ui.toast('اكتب عنوان الاستبيان');
    const qs = []; for (let i = 0; i < B.qs.length; i++) { const q = B.qs[i]; if (!q.t.trim()) return ui.toast(`اكتب نص السؤال ${N(i + 1)}`);
      if (q.type === 'choice') { const o = q.o.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8); if (o.length < 2) return ui.toast(`سؤال ${N(i + 1)} محتاج اختيارين على الأقل (كل اختيار في سطر)`); qs.push({ t: q.t.trim().slice(0, 200), type: 'choice', o }); }
      else qs.push({ t: q.t.trim().slice(0, 200), type: q.type }); }
    if (!confirm('نشر الاستبيان لكل الطلبة؟ هيظهر لهم إجباري، وأي استبيان تاني شغال هيتقفل.')) return;
    const id = 'sv' + Date.now().toString(36), rec = { title: B.title.trim().slice(0, 100), intro: B.intro.trim().slice(0, 300), qs, ts: Date.now(), on: true, by: SL.me.name };
    svAll().filter(s => s.on).forEach(s => { SL.queue('surveys', s.id, { on: false }, { merge: true }); s.on = false; });
    SL.queue('surveys', id, rec, { merge: false }); (SL.cache.surveys = SL.cache.surveys || []).push(Object.assign({ id }, rec));
    B = { title: '', intro: '', qs: [{ t: '', type: 'stars', o: '' }] }; SL.save('svDraft', B); view = id; ui.toast('✅ تم نشر الاستبيان'); SL.render(true);
  };
  SL.act.svView = el => { view = view === el.dataset.id ? null : el.dataset.id; SL.render(true); };
  SL.act.svStop = el => { const s = svAll().find(x => x.id === el.dataset.id); if (!s) return; const on = !s.on; SL.queue('surveys', s.id, { on }, { merge: true }); s.on = on; SL.render(true); };
  SL.act.svRm = el => { if (!confirm('حذف الاستبيان نهائيًا؟')) return; SL.queueDelete('surveys', el.dataset.id); SL.cache.surveys = (SL.cache.surveys || []).filter(x => x.id !== el.dataset.id); view = null; SL.render(true); };
  let who = {};
  SL.act.svWho = el => { who[el.dataset.id] = !who[el.dataset.id]; SL.render(true); };
  const fmt = (q, v) => q.type === 'choice' ? (q.o[v] != null ? q.o[v] : '—') : q.type === 'stars' ? '⭐'.repeat(v || 0) + ` (${N(v || 0)}/٥)` : (v || '—');
  const whoList = s => {
    const R = (SL.cache.svAll || []).filter(r => r.sv === s.id).sort((a, b) => b.ts - a.ts), done = new Set(R.map(r => r.sid)), miss = (SL.cache.users || []).filter(u => u.role === 'student' && !done.has(u.sid));
    return `<div style="margin-top:8px"><b class="small">👥 اللي جاوبوا (${N(R.length)})</b>${R.map(r => `<div class="card" style="padding:9px;margin-top:6px"><div class="small"><b>${E(r.name || 'طالب')}</b> <span class="muted">${E(new Date(r.ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }))}</span></div>${s.qs.map((q, i) => `<div class="small" style="margin-top:3px"><span class="muted">${N(i + 1)}. ${E(q.t)}</span><br>${E(String(fmt(q, (r.a || [])[i])))}</div>`).join('')}</div>`).join('') || '<div class="small muted">لا أحد بعد.</div>'}<b class="small" style="display:block;margin-top:10px">⏳ لم يجاوبوا بعد (${N(miss.length)})</b><div class="small muted" style="line-height:1.9">${miss.map(u => E(u.name)).join('، ') || '—'}</div></div>`;
  };
  const results = s => {
    const R = (SL.cache.svAll || []).filter(r => r.sv === s.id), stu = (SL.cache.users || []).filter(u => u.role === 'student').length;
    return `<div class="row" style="gap:8px;margin:6px 0;align-items:center"><span class="small muted">أجاب <b>${N(R.length)}</b>${stu ? ` من ${N(stu)} طالب` : ''}</span><button class="btn sm sec" data-act="svWho" data-id="${s.id}">${who[s.id] ? 'إخفاء الأسماء' : '👥 مين جاوب وكتب إيه'}</button></div>${who[s.id] ? whoList(s) : ''}` + s.qs.map((q, i) => {
      const A = R.map(r => (r.a || [])[i]);
      if (q.type === 'choice') return `<div class="card" style="padding:10px"><b>${N(i + 1)}. ${E(q.t)}</b>${q.o.map((o, j) => { const c = A.filter(x => x === j).length, p = R.length ? Math.round(c / R.length * 100) : 0; return `<div class="small" style="margin-top:6px">${E(o)} — <b>${N(c)}</b> (${N(p)}٪)<div class="lkp"><i style="width:${p}%"></i></div></div>`; }).join('')}</div>`;
      if (q.type === 'stars') { const v = A.filter(x => x > 0), avg = v.length ? (v.reduce((a, b) => a + b, 0) / v.length) : 0; return `<div class="card" style="padding:10px"><b>${N(i + 1)}. ${E(q.t)}</b><div style="font-size:26px;font-weight:900;color:var(--accent)">${N(avg.toFixed(1))} / ٥ ⭐</div><div class="small muted">${N(v.length)} تقييم</div></div>`; }
      const T = R.filter(r => (r.a || [])[i]); return `<div class="card" style="padding:10px"><b>${N(i + 1)}. ${E(q.t)}</b>${T.length ? T.map(r => `<div class="msg" style="margin-top:6px"><b class="small">${E(r.name || 'طالب')}:</b> ${E(r.a[i])}</div>`).join('') : '<div class="small muted">لا توجد إجابات كتابية.</div>'}</div>`; }).join('');
  };
  const tSurvey = () => {
    const L = svAll();
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">📝 نشر استبيان</h2><div class="hint">اكتب أسئلتك، احفظها كمسودة أو انشرها. الطالب هيطلعله الاستبيان إجباري مرة واحدة، وبعد ما يجاوب مبيظهرش تاني.</div>
      <div class="col" style="margin-top:8px"><input id="svT" maxlength="100" placeholder="عنوان الاستبيان (مثال: رأيك في مبادرة أشبال الفجر)" value="${E(B.title)}"><textarea id="svI" maxlength="300" placeholder="مقدمة قصيرة (اختياري)">${E(B.intro)}</textarea></div></div>
      ${B.qs.map((q, i) => `<div class="card"><div class="row" style="gap:8px"><b class="grow">سؤال ${N(i + 1)}</b><button class="btn sm bad" data-act="svDel" data-i="${i}">حذف</button></div><div class="col" style="margin-top:8px"><input id="svq${i}" maxlength="200" placeholder="نص السؤال" value="${E(q.t)}"><select id="svy${i}">${Object.keys(TY).map(k => `<option value="${k}" ${q.type === k ? 'selected' : ''}>${TY[k]}</option>`).join('')}</select>${q.type === 'choice' ? `<textarea id="svo${i}" placeholder="الاختيارات — كل اختيار في سطر">${E(q.o)}</textarea>` : ''}</div></div>`).join('')}
      <div class="row" style="gap:8px"><button class="btn sec grow" data-act="svAdd">➕ إضافة سؤال</button><button class="btn sec grow" data-act="svSave">💾 حفظ مسودة</button></div>
      <button class="btn" style="margin-top:8px;width:100%" data-act="svPub">📢 نشر الاستبيان</button><button class="btn sm sec" style="margin-top:6px" data-act="svClear">مسح المسودة</button>
      <div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">الاستبيانات المنشورة</h3>${L.length ? L.map(s => `<div style="border-top:1px solid var(--border);padding:8px 0"><div class="row" style="gap:6px"><b class="grow">${E(s.title)} ${s.on ? '<span style="color:var(--ok)">● شغال</span>' : '<span class="muted">○ متوقف</span>'}</b></div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-act="svView" data-id="${s.id}">${view === s.id ? 'إخفاء' : '📊 النتائج'}</button><button class="btn sm sec" data-act="svStop" data-id="${s.id}">${s.on ? 'إيقاف' : 'تشغيل'}</button><button class="btn sm bad" data-act="svRm" data-id="${s.id}">حذف</button></div>${view === s.id ? results(s) : ''}</div>`).join('') : '<div class="empty">لسه ما نشرتش استبيان.</div>'}</div>`;
  };
  (SL.xTabs = SL.xTabs || []).push(['survey', '📝 استبيان', tSurvey]);
})(window.SL);
