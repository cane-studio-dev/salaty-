/* صلاتي — «أرسل للإدارة»: طلب تسجيل/تعديل صلاة فاتت، والمراجعة من الإدارة */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const pname = id => (SL.PRAYERS.find(p => p.id === id) || {}).name || id;
  const mine = () => (SL.cache.pfMine || []).concat(SL.load('pfLocal', []).filter(l => !(SL.cache.pfMine || []).some(c => c.id === l.id)));
  const rid = (sid, date, pid) => `${sid}_${date}_${pid}`;
  const stTxt = { pending: ['⏳ بانتظار الإدارة', ''], approved: ['✅ تمّ القبول', 'ok'], rejected: ['❌ لم يُقبل', 'bad'] };
  SL.pfBadge = () => mine().filter(r => r.status !== 'pending' && !SL.load('pfSeen', {})[r.id + r.status]).length;

  /* ---- الطالب: نموذج الطلب ---- */
  let draft = null;
  const form = () => {
    const d = draft, days = [0, 1].map(i => { const x = new Date(); x.setDate(x.getDate() - i); return [SL.dkey(x), i ? 'أمس' : 'اليوم']; });
    return `<div class="gmH"><button class="gmX" data-act="gmClose" aria-label="إغلاق">✕</button><div class="gmT">✉️ طلب تسجيل صلاة</div></div><div class="gmB" id="fvB">
      <div class="card" style="padding:14px"><div class="small muted" style="line-height:1.9;margin-bottom:10px">فاتك تسجيل الصلاة لسبب (نسيت، أو تعطّل التطبيق)؟ اكتب طلباً صادقاً وستراجعه الإدارة وتقبله أو تعتذر عنه. الصدق أول الإيمان 🤍</div>
      <label class="zkL">الصلاة<select id="pfP">${SL.PRAYERS.map(p => `<option value="${p.id}" ${d.pid === p.id ? 'selected' : ''}>${p.icon} ${p.name}</option>`).join('')}</select></label>
      <label class="zkL">اليوم<select id="pfD">${days.map(x => `<option value="${x[0]}" ${d.date === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>
      <label class="zkL">أين صليتها؟<select id="pfW"><option value="mosque">🕌 في المسجد</option><option value="home">🏠 في البيت</option></select></label>
      <label class="zkL">السبب (اختياري)<input type="text" id="pfN" maxlength="120" placeholder="مثال: نسيت الضغط على الزر"></label>
      <button class="btn block" style="margin-top:12px" data-act="pfSend">إرسال للإدارة</button></div>
      ${(() => { const L = mine().sort((a, b) => b.ts - a.ts).slice(0, 15); return L.length ? `<div class="card" style="padding:14px"><h3 style="margin:0 0 8px">طلباتي</h3>${L.map(r => { const s = stTxt[r.status] || stTxt.pending; return `<div class="setrow" style="flex-wrap:wrap"><span><b>${pname(r.pid)}</b> · ${E(r.date)}<br><small class="muted">${r.where === 'mosque' ? '🕌 مسجد' : '🏠 بيت'}${r.reply ? ' · رد الإدارة: ' + E(r.reply) : ''}</small></span><span class="badge ${s[1]}">${s[0]}</span></div>`; }).join('')}</div>` : ''; })()}</div>`;
  };
  const open = pid => {
    draft = { pid: pid || 'fajr', date: SL.dkey() };
    const sh = ui.sheet(form(), { sticky: true }); sh.classList.add('gmF'); SL._onClose = () => { SL._onClose = null; };
    const s = SL.load('pfSeen', {}); mine().forEach(r => { if (r.status !== 'pending') s[r.id + r.status] = 1; }); SL.save('pfSeen', s);
  };
  SL.act.pfAsk = el => open(el.dataset.p);
  SL.pfOpen = () => open();
  SL.act.pfSend = () => {
    const me = SL.me; if (!me || !me.sid) return ui.toast('سجّل دخولك أولاً');
    const pid = $('#pfP').value, date = $('#pfD').value, where = $('#pfW').value, note = ($('#pfN').value || '').trim().slice(0, 120), id = rid(me.sid, date, pid);
    const days = SL.load('days', {}); if ((days[date] || {})[pid]) return ui.toast('هذه الصلاة مسجّلة عندك بالفعل ✓');
    const ex = mine().find(r => r.id === id); if (ex && ex.status !== 'rejected') return ui.toast(ex.status === 'approved' ? 'تم قبول هذا الطلب سابقاً' : 'أرسلت طلباً لهذه الصلاة وينتظر الإدارة');
    const x = { sid: me.sid, name: me.name, date, pid, where, note, status: 'pending', ts: Date.now() };
    SL.queue('prayer_req', id, x, { merge: true });
    const L = SL.load('pfLocal', []).filter(r => r.id !== id); L.push(Object.assign({ id }, x)); SL.save('pfLocal', L);
    SL.cache.pfMine = (SL.cache.pfMine || []).filter(r => r.id !== id).concat([Object.assign({ id }, x)]);
    SL.sound.play('tick'); ui.toast('وصل طلبك للإدارة ✓ سنرد عليك قريباً'); const sh = $('.gmF #fvB'); if (sh) sh.parentNode.innerHTML = form();
  };

  /* ---- أداة في الرئيسية ---- */
  SL.EXTRA_TOOLS = [{ id: 'pf', ic: '✉️', n: 'طلباتي للإدارة', c1: '#ec6f8b', c2: '#ad1f4a', act: 'pfAsk' }];

  /* ---- الإدارة: مراجعة الطلبات ---- */
  const tReq = () => {
    const all = (SL.cache.pfAll || []).slice().sort((a, b) => b.ts - a.ts), pend = all.filter(r => r.status === 'pending'), done = all.filter(r => r.status !== 'pending').slice(0, 30);
    const row = (r, act) => `<div class="msg"><div class="meta"><b>${E(r.name)}</b> · ${pname(r.pid)} · ${E(r.date)} · ${r.where === 'mosque' ? '🕌 مسجد' : '🏠 بيت'}</div>${r.note ? `<div class="small">${E(r.note)}</div>` : ''}${act ? `<input id="pfR_${E(r.id)}" placeholder="رد للطالب (اختياري)" style="margin:6px 0"><div class="row" style="gap:8px"><button class="btn sm grow" data-act="pfOk" data-i="${E(r.id)}">✅ قبول وتسجيل</button><button class="btn sm sec grow" data-act="pfNo" data-i="${E(r.id)}">رفض</button></div>` : `<div class="small muted">${(stTxt[r.status] || [''])[0]}${r.reply ? ' · ' + E(r.reply) : ''}${r.by ? ' · ' + E(r.by) : ''}${r.rts ? ' · ' + SL.fmtDate(new Date(r.rts)) + ' ' + SL.fmtTime(r.rts) : ''}</div>`}</div>`;
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">✉️ طلبات الصلوات الفائتة</h2><div class="hint">الطالب يرسل طلباً لصلاة فاتت. عند القبول تُسجَّل له الصلاة (بعلامة «سجّلتها الإدارة») ويُشعَر بالرد.</div></div>
      <div class="card"><h3 style="margin:0 0 8px">بانتظار القرار (${N(pend.length)})</h3><div class="col">${pend.length ? pend.map(r => row(r, 1)).join('') : '<div class="empty">لا طلبات معلّقة</div>'}</div></div>
      ${done.length ? `<div class="card"><h3 style="margin:0 0 8px">آخر القرارات</h3><div class="col">${done.map(r => row(r, 0)).join('')}</div></div>` : ''}`;
  };
  const decide = async (id, ok) => {
    const r = (SL.cache.pfAll || []).find(x => x.id === id); if (!r) return;
    if (!navigator.onLine) return ui.toast('يلزم اتصال بالإنترنت');
    const reply = (($('#pfR_' + id) || {}).value || '').trim().slice(0, 120), now = Date.now(), db = SL.fs();
    try {
      await SL.ensureAuth();
      if (ok) await db.collection('days').doc(`${r.sid}_${r.date}`).set({ sid: r.sid, name: r.name, date: r.date, upd: now, p: { [r.pid]: { ts: now, where: r.where, delay: 0, manual: 1, fix: 1 } } }, { merge: true });
      await db.collection('prayer_req').doc(id).set({ status: ok ? 'approved' : 'rejected', reply, by: SL.me.name, rts: now }, { merge: true });
    } catch (e) { return ui.toast('تعذّر الحفظ، حاول مرة أخرى'); }
    Object.assign(r, { status: ok ? 'approved' : 'rejected', reply, by: SL.me.name, rts: now });
    if (ok) { const c = SL.cache.daysAll = SL.cache.daysAll || {}, k = `${r.sid}_${r.date}`, d = c[k] = Object.assign({ sid: r.sid, name: r.name, date: r.date }, c[k] || {}); d.p = Object.assign({}, d.p || {}, { [r.pid]: { ts: now, where: r.where, delay: 0, manual: 1, fix: 1 } }); }
    ui.toast(ok ? 'تم القبول وتسجيل الصلاة ✓' : 'تم الرفض'); SL.render(true);
  };
  SL.act.pfOk = el => decide(el.dataset.i, true);
  SL.act.pfNo = el => decide(el.dataset.i, false);
  const tab = ['preq', '✉️ طلبات الصلاة', tReq]; Object.defineProperty(tab, 1, { get: () => { const n = (SL.cache.pfAll || []).filter(r => r.status === 'pending').length; return '✉️ طلبات الصلاة' + (n ? ' 🔴' + SL.n(n) : ''); } });
  (SL.xTabs = SL.xTabs || []).push(tab);
})(window.SL);
