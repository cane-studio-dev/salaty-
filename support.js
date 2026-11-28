/* صلاتي — ادعم وساهم: أرقام التحويل تُضاف من الإدارة العليا وتظهر عند الضغط على الزر فقط */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const val = id => (($('#' + id) || {}).value || '').trim();
  const isSuper = () => !!SL.me && SL.me.role === 'super' && !SL.demo;
  const items = k => (SL.cache.dhikr || []).filter(x => x.kind === k && x.show !== false).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const methods = () => items('donate').filter(x => x.number);
  const donors = () => items('donor').filter(x => x.name);
  const DEF = {
    head: 'ساهم في صناعة جيل يبدأ يومه بالفجر',
    text: `مبادرة «أشبال الفجر» تعمل بجهود أبنائها وعطاء محبّيها، ونحلم أن يصل الخير إلى أكبر عدد من الأولاد والبنات في كل مصر.

💰 أين تذهب مساهمتك؟
كل جنيه يُحوَّل يذهب مباشرة إلى جوائز وهدايا الطلاب المشتركين في التحديات، وإلى تكريم الملتزمين، وإلى تطوير التطبيق وتحسينه ليبقى مجانياً للجميع.

🌱 ما الذي تصنعه؟
بمساهمتك تُدخل الفرحة على قلب طفل التزم بصلاة الفجر أربعين يوماً، وتشجّع غيره على أن يسلك الطريق نفسه.

📖 والأجر عند الله عظيم:
«من دلّ على خير فله مثل أجر فاعله» — رواه مسلم
«ما نقص مال من صدقة» — رواه مسلم

🤝 وتنضم إلى قائمة المساهمين:
نضيف اسمك (إن أحببت) إلى قائمة المساهمين في المبادرة، شريكاً في كل خير يتحقق بها، وجارياً لك أجره بإذن الله.`
  };
  const cfg = () => { const d = (SL.cache.dhikr || []).find(x => x.kind === 'donatetext'); return { head: (d && d.head) || DEF.head, text: (d && d.text) || DEF.text, id: d && d.id }; };

  SL.supportBtn = () => {
    if (!SL.me || (SL.isStaff && SL.isStaff() && !isSuper())) return '';
    return `<div class="center" style="padding:14px 0 8px"><button class="supbtn" data-act="supOpen">💝 ادعم وساهم</button></div>`;
  };
  SL.act.supOpen = () => {
    const c = cfg(), m = methods(), d = donors();
    ui.sheet(`<div class="suphead"><div class="supheart">💝</div><h2>${E(c.head)}</h2></div>
      <div class="suptext">${E(c.text).replace(/\n/g, '<br>')}</div>
      ${m.length ? `<div class="hint" style="margin:14px 0 6px">طرق المساهمة</div><div class="col">${m.map(x => `<div class="supway"><div class="grow"><div style="font-weight:800">${E(x.title)}</div>${x.holder ? `<div class="small muted">${E(x.holder)}</div>` : ''}<div class="supnum num" dir="ltr">${E(x.number)}</div>${x.note ? `<div class="small muted">${E(x.note)}</div>` : ''}</div><button class="btn sm" data-act="supCopy" data-n="${E(x.number)}">نسخ</button></div>`).join('')}</div>
        <div class="small muted" style="line-height:1.9;margin-top:10px">بعد التحويل أرسل لنا صورة الإيصال أو اسمك من «الرسائل» لنضيفك إلى قائمة المساهمين، جزاك الله خيراً. 🤍</div>
        ${SL.isStaff && SL.isStaff() ? '' : '<button class="btn sec block" style="margin-top:8px" data-act="supMsg">💬 إرسال الإيصال للإدارة</button>'}`
        : '<div class="empty" style="margin-top:12px">ستظهر طرق المساهمة هنا قريباً بإذن الله 🤍</div>'}
      ${d.length ? `<div class="hint" style="margin:16px 0 6px">🤝 المساهمون — جزاهم الله خيراً</div><div class="supdon">${d.map(x => `<span>${E(x.name)}</span>`).join('')}</div>` : ''}`);
  };
  SL.act.supCopy = el => ui.copy(el.dataset.n);
  SL.act.supMsg = () => { ui.close(); SL.tab = 'messages'; SL.render(true); };

  /* ---------- الإدارة العليا ---------- */
  const tSup = () => {
    if (!isSuper()) return '<div class="card"><div class="empty">هذا القسم للإدارة العليا فقط.</div></div>';
    const c = cfg(), ms = (SL.cache.dhikr || []).filter(x => x.kind === 'donate'), ds = (SL.cache.dhikr || []).filter(x => x.kind === 'donor');
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">💝 ادعم وساهم</h2><div class="hint">يظهر للطلاب في آخر الصفحة الرئيسية كزر فقط، والنص والأرقام لا تظهر إلا عند الضغط عليه.</div></div>
    <div class="card"><h3>النص المقنِع</h3><div class="col"><input type="text" id="sHead" value="${E(c.head)}" maxlength="90"><textarea id="sText" style="min-height:260px;line-height:1.8">${E(c.text)}</textarea>
      <div class="row"><button class="btn grow" data-act="supSaveText">حفظ النص</button><button class="btn sec" data-act="supResetText">النص الافتراضي</button></div></div></div>
    <div class="card"><h3>➕ إضافة طريقة تحويل</h3><div class="col"><input type="text" id="sTitle" placeholder="الاسم (فودافون كاش / إنستاباي / حساب بنكي)" maxlength="50"><input type="text" id="sNum" inputmode="tel" placeholder="الرقم أو الحساب" dir="ltr" style="text-align:left"><input type="text" id="sHolder" placeholder="اسم صاحب الحساب (اختياري)" maxlength="60"><input type="text" id="sNote" placeholder="ملاحظة (اختياري)" maxlength="80"><button class="btn" data-act="supAdd">إضافة</button></div></div>
    <div class="card"><h3>طرق التحويل (${N(ms.length)})</h3><div class="col">${ms.length ? ms.map(x => `<div class="msg"><div class="meta"><b>${E(x.title)}</b><span class="num" dir="ltr">${E(x.number)}</span></div><div class="row" style="margin-top:6px"><button class="btn sm sec" data-act="supToggle" data-i="${E(x.id)}" data-v="${x.show === false ? 1 : 0}">${x.show === false ? 'إظهار' : 'إخفاء'}</button><button class="btn sm bad" data-act="supDel" data-i="${E(x.id)}">حذف</button></div></div>`).join('') : '<div class="empty">أضف رقم تحويل واحداً على الأقل.</div>'}</div></div>
    <div class="card"><h3>🤝 قائمة المساهمين (${N(ds.length)})</h3><div class="row"><input type="text" id="sDonor" class="grow" placeholder="اسم المساهم" maxlength="50"><button class="btn" data-act="supDonor">إضافة</button></div>
      <div class="supdon" style="margin-top:10px">${ds.map(x => `<span>${E(x.name)} <b data-act="supDel" data-i="${E(x.id)}" style="cursor:pointer;color:var(--bad)">×</b></span>`).join('') || '<span class="muted small">لا يوجد مساهمون بعد.</span>'}</div></div>`;
  };
  const put = (x) => { const id = SL.uid(), d = Object.assign({ show: true, by: 'الإدارة العليا', ts: Date.now() }, x); SL.queue('dhikr', id, d, { merge: false }); SL.cache.dhikr = [Object.assign({ id }, d)].concat(SL.cache.dhikr || []); };
  SL.act.supSaveText = () => {
    if (!isSuper()) return; const c = cfg(), d = { kind: 'donatetext', head: val('sHead'), text: $('#sText').value.trim(), ts: Date.now() };
    if (c.id) { SL.queue('dhikr', c.id, d); Object.assign((SL.cache.dhikr || []).find(x => x.id === c.id) || {}, d); } else put(d); ui.toast('تم حفظ النص ✓'); SL.render(true);
  };
  SL.act.supResetText = () => { if (!isSuper()) return; const c = cfg(); if (c.id) { SL.queueDelete('dhikr', c.id); SL.cache.dhikr = SL.cache.dhikr.filter(x => x.id !== c.id); } SL.render(true); };
  SL.act.supAdd = () => { if (!isSuper()) return; const t = val('sTitle'), n = val('sNum'); if (!t || !n) return ui.toast('اكتب الاسم والرقم'); put({ kind: 'donate', title: t, number: n, holder: val('sHolder'), note: val('sNote') }); ui.toast('تمت الإضافة ✓'); SL.render(true); };
  SL.act.supDonor = () => { if (!isSuper()) return; const n = val('sDonor'); if (!n) return; put({ kind: 'donor', name: n }); SL.render(true); };
  SL.act.supToggle = el => { if (!isSuper()) return; const show = el.dataset.v === '1'; SL.queue('dhikr', el.dataset.i, { show }); const x = (SL.cache.dhikr || []).find(y => y.id === el.dataset.i); if (x) x.show = show; SL.render(true); };
  SL.act.supDel = el => { if (!isSuper() || !confirm('حذف؟')) return; SL.queueDelete('dhikr', el.dataset.i); SL.cache.dhikr = (SL.cache.dhikr || []).filter(x => x.id !== el.dataset.i); SL.render(true); };
  (SL.xTabs = SL.xTabs || []).push(['support', '💝 ادعم وساهم', tSup, isSuper]);
})(window.SL);
