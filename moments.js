/* صلاتي — اللحظات البارزة: صور تكريم المميزين، إعجاب وتعليقات وردود */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const staff = () => !!SL.me && !SL.demo && (SL.me.role === 'admin' || SL.me.role === 'super');
  const stu = () => !!SL.me && SL.me.role === 'student';
  const MO = () => (SL.cache.moments || []).filter(m => staff() || m.on !== false).sort((a, b) => b.ts - a.ts);
  const CM = m => (SL.cache.mcom || []).filter(c => c.m === m && (staff() || !c.hide)).sort((a, b) => a.ts - b.ts);
  const LK = m => (SL.cache.mlk || []).filter(l => l.m === m);
  const mine = m => stu() && LK(m).some(l => l.sid === SL.me.sid);
  const seen = () => SL.load('momSeen', 0);
  const fresh = () => MO().filter(m => m.ts > seen()).length;
  const dt = ts => { try { return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } };
  let IMG = '';

  const card = m => {
    const cs = CM(m.id), lk = LK(m.id).length + (m.sl ? 1 : 0), open = !m.closed, st = staff();
    return `<div class="card" style="padding:0;overflow:hidden${m.on === false ? ';opacity:.55' : ''}">${m.img ? `<img src="${m.img}" alt="" style="width:100%;display:block;max-height:420px;object-fit:cover">` : ''}
      <div style="padding:12px 14px"><div class="small muted">${E(dt(m.ts))}${m.on === false ? ' · مخفية' : ''}${m.closed ? ' · التفاعل متوقف' : ''}</div>
      ${m.stu ? `<div style="font-weight:800;color:var(--accent);margin-top:2px">⭐ ${E(m.stu)}</div>` : ''}<div style="line-height:1.9;margin-top:4px;white-space:pre-wrap">${E(m.d || '')}</div>
      <div class="row" style="gap:8px;margin-top:8px;align-items:center">${stu() ? `<button class="btn sm ${mine(m.id) ? '' : 'sec'}" data-act="mLike" data-id="${m.id}" ${open ? '' : 'disabled'}>${mine(m.id) ? '❤️' : '🤍'} إعجاب</button>` : st ? `<button class="btn sm ${m.sl ? '' : 'sec'}" data-act="mSLike" data-id="${m.id}">${m.sl ? '❤️ أعجبت الأبلة' : '🤍 إعجاب الأبلة'}</button>` : ''}<span class="small">❤️ ${N(lk)}${m.sl ? ' (منهم الأبلة)' : ''}</span><span class="small muted">💬 ${N(cs.length)}</span></div>
      ${st ? `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm sec" data-act="mStop" data-id="${m.id}">${m.closed ? '▶️ تشغيل التفاعل' : '⏸ إيقاف التفاعل'}</button><button class="btn sm sec" data-act="mHide" data-id="${m.id}">${m.on === false ? '👁️ إظهار' : '🙈 إخفاء'}</button><button class="btn sm sec" data-act="mPubT" data-id="${m.id}">${m.pub === false ? '🌐 إظهار في الصفحة العامة' : '🔒 إخفاء من الصفحة العامة'}</button><button class="btn sm bad" data-act="mDel" data-id="${m.id}">🗑 حذف</button></div>` : ''}
      <div style="margin-top:10px">${cs.map(c => `<div style="padding:7px 0;border-top:1px solid var(--border)"><div class="small"><b>${E(c.name || 'طالب')}</b> <span class="muted">${E(dt(c.ts))}</span>${c.hide ? ' <span class="muted">(مخفي)</span>' : ''}</div><div style="line-height:1.7">${E(c.t)}</div>${c.reply ? `<div style="margin:4px 14px 0 0;padding:6px 10px;background:var(--card2);border-radius:10px;border-right:3px solid var(--accent)"><div class="small" style="color:var(--accent);font-weight:800">↩️ ${E(c.rby || 'الإدارة')}</div>${E(c.reply)}</div>` : ''}${st ? `<div class="row" style="gap:6px;margin-top:4px"><button class="btn sm sec" data-act="mReply" data-id="${c.id}">↩️ رد</button><button class="btn sm sec" data-act="mCHide" data-id="${c.id}">${c.hide ? 'إظهار' : 'إخفاء'}</button><button class="btn sm bad" data-act="mCDel" data-id="${c.id}">حذف</button></div>` : ''}</div>`).join('')}</div>
      ${stu() ? (open ? `<div class="row" style="gap:6px;margin-top:8px"><input id="mc_${m.id}" class="grow" maxlength="200" placeholder="اكتب تعليقًا لطيفًا…"><button class="btn sm" data-act="mCom" data-id="${m.id}">إرسال</button></div>` : '<div class="small muted" style="margin-top:8px">التعليقات متوقفة على هذه اللحظة.</div>') : ''}</div></div>`;
  };
  SL.pages.moments = () => {
    if (!SL.me) return ''; const L = MO(); SL.save('momSeen', Date.now());
    return `<div class="card hero"><div class="big">📸 اللحظات البارزة</div><div class="sub">تكريم الطلبة المميزين ولحظات جميلة من المبادرة.</div></div>
      <div class="row" style="gap:8px;margin-bottom:8px"><button class="btn sm sec" data-act="tab" data-t="${staff() ? 'admin' : 'achv'}">← رجوع</button>${staff() ? '<button class="btn grow" data-act="mNew">➕ نشر لحظة جديدة</button>' : ''}</div>
      ${L.length ? L.map(card).join('') : '<div class="card"><div class="empty">لا توجد لحظات منشورة بعد.</div></div>'}`;
  };

  /* ----- الطلاب ----- */
  SL.act.mLike = el => { const id = el.dataset.id, m = (SL.cache.moments || []).find(x => x.id === id); if (!m || m.closed) return; const k = id + '_' + SL.me.sid, L = SL.cache.mlk = SL.cache.mlk || [];
    if (mine(id)) { SL.queueDelete('moment_l', k); SL.cache.mlk = L.filter(l => l.id !== k); } else { const r = { m: id, sid: SL.me.sid, ts: Date.now() }; SL.queue('moment_l', k, r, { merge: false }); L.push(Object.assign({ id: k }, r)); } SL.render(true); };
  SL.act.mCom = el => { const id = el.dataset.id, t = val('#mc_' + id).trim(); if (t.length < 2) return ui.toast('اكتب تعليقك'); const cid = 'c' + Date.now().toString(36) + SL.me.sid.slice(-3), r = { m: id, sid: SL.me.sid, name: SL.me.name, t: t.slice(0, 200), ts: Date.now() };
    SL.queue('moment_c', cid, r, { merge: false }); (SL.cache.mcom = SL.cache.mcom || []).push(Object.assign({ id: cid }, r)); ui.toast('تم إرسال تعليقك'); SL.render(true); };

  /* ----- الإدارة ----- */
  const find = id => (SL.cache.moments || []).find(x => x.id === id);
  const upd = (id, d) => { const m = find(id); if (m) Object.assign(m, d); SL.queue('moments', id, d, { merge: true }); SL.render(true); };
  SL.act.mSLike = el => { const m = find(el.dataset.id); if (m) upd(m.id, { sl: !m.sl }); };
  SL.act.mStop = el => { const m = find(el.dataset.id); if (m) upd(m.id, { closed: !m.closed }); };
  SL.act.mHide = el => { const m = find(el.dataset.id); if (m) upd(m.id, { on: m.on === false }); };
  SL.act.mPubT = el => { const m = find(el.dataset.id); if (m) upd(m.id, { pub: m.pub === false }); };
  SL.act.mDel = el => { if (!confirm('حذف اللحظة نهائيًا؟')) return; SL.queueDelete('moments', el.dataset.id); SL.cache.moments = (SL.cache.moments || []).filter(x => x.id !== el.dataset.id); SL.render(true); };
  const cfind = id => (SL.cache.mcom || []).find(x => x.id === id);
  SL.act.mReply = el => { const c = cfind(el.dataset.id); if (!c) return; const t = prompt('اكتب ردّك:', c.reply || ''); if (t === null) return; const d = { reply: t.trim().slice(0, 300), rby: SL.me.name, rts: Date.now() }; Object.assign(c, d); SL.queue('moment_c', c.id, d, { merge: true }); SL.render(true); };
  SL.act.mCHide = el => { const c = cfind(el.dataset.id); if (!c) return; c.hide = !c.hide; SL.queue('moment_c', c.id, { hide: c.hide }, { merge: true }); SL.render(true); };
  SL.act.mCDel = el => { if (!confirm('حذف التعليق؟')) return; SL.queueDelete('moment_c', el.dataset.id); SL.cache.mcom = (SL.cache.mcom || []).filter(x => x.id !== el.dataset.id); SL.render(true); };
  SL.act.mNew = () => { IMG = ''; ui.sheet(`<h2 style="margin:0 0 8px;text-align:center;font-size:18px">📸 لحظة بارزة جديدة</h2><div class="col"><div id="mPrev" class="center small muted" style="border:2px dashed var(--border);border-radius:14px;padding:22px">لم تُختر صورة بعد</div><button class="btn sec" data-act="mPick">🖼️ اختر صورة من الجهاز</button><input type="file" id="mFile" accept="image/*" hidden>
    <input id="mStu" maxlength="60" placeholder="اسم الطالب المميز (اختياري)"><textarea id="mDesc" maxlength="500" placeholder="وصف اللحظة…"></textarea><button class="btn" data-act="mPub">نشر</button><button class="btn sec" data-act="closeSheet">إلغاء</button></div>`); };
  SL.act.mPick = () => { const f = $('#mFile'); f.value = ''; f.click(); };
  document.addEventListener('change', e => { if (!e.target || e.target.id !== 'mFile' || !e.target.files[0]) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const z = 720, k = Math.min(1, z / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); IMG = c.toDataURL('image/jpeg', .72); const p = $('#mPrev'); if (p) p.innerHTML = `<img src="${IMG}" style="width:100%;border-radius:10px" alt="">`; }; im.src = r.result; }; r.readAsDataURL(e.target.files[0]); });
  SL.act.mPub = () => { const d = val('#mDesc').trim(); if (!IMG && d.length < 3) return ui.toast('أضف صورة أو وصفًا'); if (IMG.length > 260000) return ui.toast('الصورة كبيرة، اختر صورة أصغر');
    const id = 'mo' + Date.now().toString(36), r = { img: IMG, d: d.slice(0, 500), stu: val('#mStu').trim().slice(0, 60), ts: Date.now(), by: SL.me.name, on: true, closed: false, sl: false };
    SL.queue('moments', id, r, { merge: false }); (SL.cache.moments = SL.cache.moments || []).push(Object.assign({ id }, r)); ui.close(); ui.toast('✅ تم نشر اللحظة'); SL.render(true); };

  /* ----- نقاط الدخول ----- */
  const oldAR = SL.afterRender; SL.afterRender = tab => { if (oldAR) oldAR(tab);
    if (tab === 'achv' && stu()) { const p = $('#page'), n = fresh(); if (p && !$('.mmEntry')) p.insertAdjacentHTML('afterbegin', `<div class="card mmEntry" style="display:flex;gap:12px;align-items:center;padding:12px 14px"><div style="font-size:32px">📸</div><div class="grow"><b>اللحظات البارزة</b><div class="small muted">تكريم المميزين وصور من المبادرة${n ? ` · <b style="color:var(--accent)">${N(n)} جديدة</b>` : ''}</div></div><button class="btn sm" data-act="tab" data-t="moments">عرض</button></div>`); } };
  const oldKit = SL.kitHome; SL.kitHome = () => { const n = stu() ? fresh() : 0; return (n ? `<div class="card" style="display:flex;gap:12px;align-items:center;padding:10px 14px"><div style="font-size:28px">📸</div><div class="grow"><b>لحظة بارزة جديدة</b><div class="small muted">${N(n)} صورة جديدة من المبادرة</div></div><button class="btn sm" data-act="tab" data-t="moments">شاهد</button></div>` : '') + (oldKit ? oldKit() : ''); };
  (SL.xTabs = SL.xTabs || []).push(['moments', '📸 اللحظات', () => `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">📸 اللحظات البارزة</h2><div class="hint">انشر صور الطلبة المميزين مع وصف. الطلبة يعجبون ويعلّقون، وأنت تردّ وتوقف التفاعل أو تخفي.</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn grow" data-act="tab" data-t="moments">فتح اللحظات</button><button class="btn sec" data-act="mNew">➕ نشر</button></div><div class="small muted" style="margin-top:8px">${N((SL.cache.moments || []).length)} لحظة منشورة</div></div>`]);
})(window.SL);
