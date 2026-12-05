/* صلاتي — الإشراف من الإدارة العليا: تحذير / حظر مع سبب + دعم واتساب */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), val = s => ($(s) || {}).value || '';
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const WA = '201221599078', WA_SHOW = '01221599078';
  const isSuper = () => !!SL.me && SL.me.role === 'super' && !SL.demo;
  const isStu = () => !!SL.me && SL.me.role === 'student' && !SL.demo;
  const wa = txt => `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;

  /* ---------- جهة الطالب ---------- */
  const mod = () => { const m = SL.cache.myMod !== undefined ? SL.cache.myMod : SL.load('myMod', null); return m || null; };
  const ackKey = m => 'modAck_' + (m.ts || 0);
  const gate = () => {
    if (!isStu()) { const o = $('#banGate'); if (o) o.remove(); return; }
    const m = mod(), o = $('#banGate');
    if (!m || m.type === 'none') { if (o) o.remove(); return; }
    if (m.type === 'ban') {
      const msg = `السلام عليكم، حسابي محظور في تطبيق صلاتي وأريد معرفة التفاصيل.\nالاسم: ${SL.me.name}\nالرقم: ${SL.me.phone || ''}`;
      const html = `<div style="font-size:54px">⛔</div><h2 style="margin:8px 0">تم إيقاف حسابك</h2><div style="opacity:.85;line-height:1.9">قررت الإدارة إيقاف حسابك في التطبيق.</div><div style="margin:14px 0;padding:12px 14px;background:rgba(255,255,255,.12);border-radius:14px;text-align:right"><div class="small" style="opacity:.8">السبب</div><div style="font-weight:800;line-height:1.8">${E(m.reason || 'لم يُذكر سبب')}</div></div><a href="${wa(msg)}" target="_blank" rel="noopener" style="display:block;background:#25d366;color:#fff;text-decoration:none;font-weight:800;padding:13px;border-radius:14px">💬 تواصل واتساب لمعرفة التفاصيل<br><span style="font-weight:500;font-size:13px;direction:ltr;display:inline-block">${WA_SHOW}</span></a><button data-act="banOut" style="margin-top:12px;background:none;border:0;color:#fff;opacity:.7;font:inherit">تسجيل الخروج</button>`;
      if (!o) { const d = document.createElement('div'); d.id = 'banGate'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:linear-gradient(160deg,#4a0f12,#1c0507);color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;overflow:auto;direction:rtl'; d.innerHTML = `<div style="max-width:420px;width:100%">${html}</div>`; document.body.appendChild(d); }
      else if (o.dataset.ts !== String(m.ts)) o.firstElementChild.innerHTML = html; if ($('#banGate')) $('#banGate').dataset.ts = String(m.ts); return;
    }
    if (o) o.remove();
    if (m.type === 'warn' && !SL.load(ackKey(m), false) && !SL._warnOpen) {
      SL._warnOpen = true; const msg = `السلام عليكم، وصلني تحذير في تطبيق صلاتي وأريد الاستفسار.\nالاسم: ${SL.me.name}\nالرقم: ${SL.me.phone || ''}`;
      ui.sheet(`<div class="center"><div style="font-size:46px">⚠️</div><h2 style="margin:6px 0">تحذير من الإدارة</h2><div class="small muted">يرجى الانتباه حتى لا يتحول التحذير إلى إيقاف للحساب.</div><div class="card" style="margin:12px 0;text-align:right"><div class="small muted">السبب</div><div style="font-weight:800;line-height:1.8">${E(m.reason || 'لم يُذكر سبب')}</div></div><a class="btn sec block" href="${wa(msg)}" target="_blank" rel="noopener" style="text-decoration:none">💬 استفسار عبر واتساب</a><button class="btn block" style="margin-top:8px" data-act="warnAck" data-ts="${m.ts || 0}">فهمت، سألتزم ✓</button></div>`, { sticky: true });
    }
  };
  SL.act.warnAck = el => { SL.save('modAck_' + el.dataset.ts, true); SL._warnOpen = false; ui.close(); };
  SL.act.banOut = () => { try { if (SL.logout) return SL.logout(); if (SL.act.logout) return SL.act.logout(); } catch (e) { } try { localStorage.clear(); } catch (e) { } location.reload(); };
  SL.on('data', gate); setInterval(gate, 3000); setTimeout(gate, 1500);

  /* ---------- جهة الإدارة العليا ---------- */
  let Q = '', SEL = '';
  const users = () => (SL.cache.users || []).filter(u => u.role === 'student');
  const grab = () => { Q = val('#bnQ'); if ($('#bnR')) SL._bnR = val('#bnR'); };
  SL.act.bnFind = () => { grab(); SEL = ''; SL.render(true); };
  SL.act.bnSel = el => { grab(); SEL = el.dataset.p; SL.render(true); };
  const setMod = (u, m) => { SL.queue('users', u.phone || u.id, { mod: m }, { merge: true }); u.mod = m; SL.render(true); };
  SL.act.bnDo = el => {
    const u = users().find(x => (x.phone || x.id) === SEL); if (!u) return; grab(); const t = el.dataset.t, reason = (SL._bnR || '').trim();
    if (t !== 'none' && reason.length < 3) return ui.toast('اكتب السبب (سيظهر للطالب)');
    if (!confirm(t === 'ban' ? `حظر ${u.name}؟ لن يستطيع استخدام التطبيق.` : t === 'warn' ? `إرسال تحذير إلى ${u.name}؟` : `رفع الحظر/التحذير عن ${u.name}؟`)) return;
    setMod(u, t === 'none' ? { type: 'none', ts: Date.now(), by: SL.me.name } : { type: t, reason: reason.slice(0, 300), ts: Date.now(), by: SL.me.name }); SL._bnR = ''; ui.toast('✅ تم');
  };
  const tBan = () => {
    const L = users(), q = Q.trim(), res = q ? L.filter(u => (u.name || '').includes(q) || String(u.phone || u.id || '').includes(q)).slice(0, 12) : L.filter(u => u.mod && u.mod.type && u.mod.type !== 'none'), u = L.find(x => (x.phone || x.id) === SEL), m = u && u.mod;
    const tag = x => x.mod && x.mod.type === 'ban' ? '<span style="color:var(--bad)">⛔ محظور</span>' : x.mod && x.mod.type === 'warn' ? '<span style="color:var(--warn)">⚠️ محذَّر</span>' : '';
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">🛡️ إشراف الإدارة العليا</h2><div class="hint">حذّر أو احظر أي حساب مع سبب يظهر له. الحظر يمنعه من استخدام التطبيق ويظهر له زر واتساب (${WA_SHOW}) لمعرفة التفاصيل.</div>
      <div class="row" style="gap:8px;margin-top:8px"><input id="bnQ" class="grow" placeholder="ابحث بالاسم أو رقم الهاتف" value="${E(Q)}"><button class="btn" data-act="bnFind">بحث</button></div>
      <div style="margin-top:8px">${res.length ? res.map(x => `<div class="prow" style="align-items:center;cursor:pointer;${(x.phone || x.id) === SEL ? 'outline:2px solid var(--accent);border-radius:12px' : ''}" data-act="bnSel" data-p="${E(x.phone || x.id)}"><div class="grow"><div class="nm">${E(x.name)} ${tag(x)}</div><div class="tm" dir="ltr" style="text-align:right">${E(x.phone || x.id)}</div></div></div>`).join('') : `<div class="small muted">${q ? 'لا نتائج.' : 'لا يوجد محظورون أو محذَّرون حاليًا. ابحث عن طالب.'}</div>`}</div></div>
      ${u ? `<div class="card"><b>${E(u.name)}</b> ${tag(u)}${m && m.type !== 'none' && m.reason ? `<div class="small muted" style="margin-top:4px">السبب الحالي: ${E(m.reason)}</div>` : ''}<textarea id="bnR" maxlength="300" placeholder="السبب (يظهر للطالب)" style="margin-top:8px">${E(SL._bnR || '')}</textarea><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" style="background:var(--warn);color:#000" data-act="bnDo" data-t="warn">⚠️ تحذير</button><button class="btn sm bad" data-act="bnDo" data-t="ban">⛔ حظر</button><button class="btn sm sec" data-act="bnDo" data-t="none">✅ رفع</button></div></div>` : ''}`;
  };
  (SL.xTabs = SL.xTabs || []).push(['ban', '🛡️ الإشراف', tBan, isSuper]);
})(window.SL);
