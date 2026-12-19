/* صلاتي — الإشعارات الخارجية (Web Push عبر OneSignal المجاني) + شاشة «تنبيهاتي» + تبويب «إشعار للجميع» للإدارة
   لا قراءات Firestore: التفضيلات وحالة الإنجاز تُحفظ كـ Tags عند OneSignal فقط حين تتغير. */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const CFG = window.PUSH || {};
  const isStaff = () => !!SL.me && (SL.me.role === 'admin' || SL.me.role === 'super');
  const OFF = '9999999999';
  const CATS = [
    ['pr', '🕌', 'مواعيد الصلاة', 'تنبيه عند دخول وقت كل صلاة في مدينتك'],
    ['az', '📿', 'أذكار الصباح والمساء', 'الصباح ٦:٣٠ ص والمساء ٥:٣٠ م — فقط إن لم تكملها'],
    ['wd', '📖', 'ورد القرآن والجمعة', 'الورد ٨:٣٠ م إن لم تُتمّه + تذكير الجمعة'],
    ['ch', '🎯', 'التحدي والسؤال اليومي', '٤:٣٠ م — فقط إن لم تشارك اليوم'],
    ['nw', '📣', 'أخبار الإدارة', 'إعلانات ولحظات بارزة ورسائل مهمة']
  ];
  const P = () => Object.assign({ on: false, cats: { pr: 1, az: 1, wd: 1, ch: 1, nw: 1 } }, SL.load('push', {}));
  const saveP = p => SL.save('push', p);
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const supported = () => 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;

  /* ---------- OneSignal ---------- */
  let OS = null;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  if (CFG.appId) {
    window.OneSignalDeferred.push(async O => {
      try {
        await O.init({ appId: CFG.appId, serviceWorkerPath: 'sw.js', serviceWorkerParam: { scope: new URL('./', location.href).pathname }, allowLocalhostAsSecureOrigin: true, notifyButton: { enable: false } });
        OS = O; if (P().on) syncTags(true);
      } catch (e) { }
    });
  }
  const permGranted = () => ('Notification' in window) && Notification.permission === 'granted';

  /* ---------- Tags ---------- */
  const nearestCity = () => {
    const s = SL.settings; if (s.cityId !== 'gps' || s.lat == null) return s.cityId || 'c0';
    let b = SL.CITIES[0], d = 1e9; SL.CITIES.forEach(c => { const x = (c.lat - s.lat) ** 2 + (c.lng - s.lng) ** 2; if (x < d) { d = x; b = c; } }); return b.id;
  };
  const tagsNow = () => {
    const p = P(), z = SL.actGet() || {}, base = +SL.dkey().replace(/-/g, ''), wd = SL.load('wirdDone', {})[SL.dkey()];
    const sab = (z.a_sabah || {}).done, mas = (z.a_masaa || {}).done;
    const ch = Object.keys(z).some(k => (k.indexOf('c_') === 0 || k.indexOf('g_') === 0) && (z[k].done || z[k].n));
    return {
      city: nearestCity(),
      pr: p.cats.pr ? '1' : '0',
      nw: p.cats.nw ? '1' : '0',
      az: p.cats.az ? String(base * 10 + (mas ? 2 : sab ? 1 : 0)) : OFF,   // قيمة أقل من اليوم×10+١ = لم يُكمل الصباح
      wd: p.cats.wd ? String(wd ? base : 0) : OFF,
      ch: p.cats.ch ? String(ch ? base : 0) : OFF
    };
  };
  let lastT = 0;
  const syncTags = force => {
    if (!OS || !P().on || SL.demo || !permGranted()) return;
    const t = tagsNow(), old = SL.load('pushTags', {}), diff = {}; let any = false;
    for (const k in t) if (force || old[k] !== t[k]) { diff[k] = t[k]; any = true; }
    if (!any) return;
    try { OS.User.addTags(diff); if (SL.me && SL.me.sid && (force || !old._l)) OS.login('s_' + SL.me.sid); SL.save('pushTags', Object.assign({}, old, t, { _l: 1 })); } catch (e) { }
  };
  const oldAR = SL.afterRender;
  SL.afterRender = tab => { if (oldAR) oldAR(tab); if (!P().on) return; clearTimeout(lastT); lastT = setTimeout(() => syncTags(false), 4000); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncTags(false); });

  /* ---------- شاشة تنبيهاتي (داخل الإعدادات) ---------- */
  const card = () => {
    const p = P(), ready = !!CFG.appId, ok = p.on && permGranted();
    const need = isIOS && !standalone() ? '<div class="hint" style="margin:8px 0;line-height:1.9">📱 على الآيفون: افتح قائمة المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية»، وافتح التطبيق منها، ثم فعّل التنبيهات.</div>' : '';
    return `<div class="card" id="pnCard"><div class="row" style="align-items:center"><h3 class="grow" style="margin:0">🔔 تنبيهاتي</h3><span class="badge ${ok ? 'ok' : ''}">${ok ? 'مفعّلة' : 'متوقفة'}</span></div>
      <div class="small muted" style="line-height:1.9;margin:6px 0">تصلك تذكيرات حقيقية حتى والتطبيق مغلق. اختر ما يهمك فقط.</div>${need}
      ${!ready ? '<div class="hint">الإشعارات قيد الإعداد من الإدارة وستعمل قريباً إن شاء الله.</div>' : !supported() ? '<div class="hint">متصفحك لا يدعم الإشعارات — جرّب Chrome على أندرويد أو أضف التطبيق للشاشة الرئيسية على الآيفون.</div>' : `
      <button class="btn block ${ok ? 'sec' : ''}" data-act="pnToggle">${ok ? '🔕 إيقاف كل التنبيهات' : '🔔 تفعيل التنبيهات'}</button>
      ${ok ? `<div style="margin-top:6px">${CATS.map(c => `<div class="setrow"><span>${c[1]} <b>${c[2]}</b><br><small class="muted">${c[3]}</small></span><button class="btn sm ${p.cats[c[0]] ? '' : 'sec'}" data-act="pnCat" data-k="${c[0]}">${p.cats[c[0]] ? 'مفعّل ✓' : 'متوقف'}</button></div>`).join('')}
      <div class="hint" style="margin-top:8px">مواقيت الصلاة تتبع مدينتك: <b>${E((SL.location() || {}).name || '')}</b> (غيّرها من الإعدادات أعلاه).</div>
      <button class="btn sm sec" style="margin-top:8px" data-act="pnTest">🔔 جرّب تنبيهاً الآن</button></div>` : ''}`}</div>`;
  };
  const oldSet = SL.pages.settings;
  SL.pages.settings = () => { let h = oldSet(); if (!SL.demo && SL.me) h += card(); return h; };
  const repaint = () => { const c = $('#pnCard'); if (c) c.outerHTML = card(); };
  SL.act.pnToggle = async () => {
    const p = P();
    if (p.on && permGranted()) { p.on = false; saveP(p); try { if (OS) OS.User.PushSubscription.optOut(); } catch (e) { } repaint(); ui.toast('تم إيقاف التنبيهات'); return; }
    if (!OS) return ui.toast('انتظر لحظة حتى يتجهّز نظام التنبيهات ثم اضغط مرة أخرى', 4000);
    try {
      await OS.Notifications.requestPermission();
      if (!permGranted()) { ui.toast('لم يُسمح بالتنبيهات — فعّلها من إعدادات المتصفح للموقع', 5000); return; }
      await OS.User.PushSubscription.optIn(); p.on = true; saveP(p); SL.del && SL.del('pushTags'); syncTags(true); repaint(); ui.toast('تم تفعيل التنبيهات ✓ جزاك الله خيراً', 3500);
    } catch (e) { ui.toast('تعذّر التفعيل الآن — جرّب لاحقاً', 4000); }
  };
  SL.act.pnCat = el => { const p = P(), k = el.dataset.k; p.cats[k] = p.cats[k] ? 0 : 1; saveP(p); repaint(); syncTags(false); };
  SL.act.pnTest = async () => {
    try { const reg = await navigator.serviceWorker.ready; await reg.showNotification('صلاتي 🕌', { body: 'هكذا ستصلك التذكيرات — تقبّل الله طاعتك 🤍', icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'ar', data: { url: location.href } }); } catch (e) { ui.toast('تعذّر عرض التجربة', 3000); }
  };

  /* ---------- فتح القسم المرتبط عند الضغط على الإشعار: ?go=worship ---------- */
  const GO = { home: 'home', worship: 'worship', adhkar: 'worship', wird: 'wird', duas: 'duas', world: 'world', honor: 'honor', messages: 'messages', moments: 'moments', ai: 'ai' };
  try {
    const u = new URL(location.href), g = u.searchParams.get('go');
    if (g) { u.searchParams.delete('go'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); SL.on && SL.on('data', () => { }); setTimeout(() => { if (!SL.me) return; if (g === 'ai' && SL.act.aiOpen) return SL.act.aiOpen(); if (GO[g]) { if (g === 'adhkar') SL.wTab = 'adhkar'; SL.act.tab({ dataset: { t: GO[g] } }); } }, 2500); }
  } catch (e) { }

  /* ---------- تبويب الإدارة: إشعار للجميع ---------- */
  const SECS = [['home', 'الرئيسية'], ['worship', 'العبادة والأذكار'], ['wird', 'الورد'], ['world', 'التحديات'], ['honor', 'لوحة الشرف'], ['messages', 'الرسائل'], ['moments', 'اللحظات'], ['ai', 'AI صلاتي']];
  let PF = { t: '', b: '', i: '', g: 'home', to: 'nw' };
  const grabP = () => { if (!$('#pfT')) return; PF.t = $('#pfT').value; PF.b = $('#pfB').value; PF.i = $('#pfI').value; PF.g = $('#pfG').value; PF.to = $('#pfTo').value; };
  const tPush = () => {
    const ghUrl = `https://github.com/${CFG.repo}/actions/workflows/send.yml`;
    return `<div class="card"><h3 style="margin:0 0 6px">📣 إشعار للجميع</h3>
      <div class="small muted" style="line-height:1.9">اكتب الإشعار هنا، ثم افتح صفحة الإرسال في GitHub والصق القيم (الإرسال يتم من هناك حتى لا يظهر مفتاح الإرسال داخل التطبيق).</div>
      <label class="f">العنوان<input id="pfT" value="${E(PF.t)}" placeholder="مثال: ورد جديد من الإدارة"></label>
      <label class="f">النص (يبدأ تلقائياً بـ «فريق … يذكّركم بـ»)<textarea id="pfB" rows="3" placeholder="ورد اليوم ينتظرك 📖">${E(PF.b)}</textarea></label>
      <label class="f">رابط صورة (اختياري — https)<input id="pfI" dir="ltr" value="${E(PF.i)}" placeholder="https://..."></label>
      <label class="f">يفتح قسم<select id="pfG">${SECS.map(s => `<option value="${s[0]}" ${PF.g === s[0] ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></label>
      <label class="f">المستلمون<select id="pfTo"><option value="nw" ${PF.to === 'nw' ? 'selected' : ''}>كل من فعّل «أخبار الإدارة»</option><option value="all" ${PF.to === 'all' ? 'selected' : ''}>جميع المشتركين</option></select></label>
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn grow" data-act="pfCopy">📋 نسخ القيم</button><a class="btn sec grow" style="text-align:center" target="_blank" rel="noopener" href="${E(ghUrl)}">فتح صفحة الإرسال ↗</a></div>
      <div class="hint" style="margin-top:8px;line-height:1.9">في GitHub: Actions ← «إرسال إشعار» ← Run workflow ← الصق القيم ← Run.</div></div>`;
  };
  SL.act.pfCopy = async () => { grabP(); const t = `title: ${PF.t}\nbody: ${PF.b}\nimage: ${PF.i}\ngo: ${PF.g}\nto: ${PF.to}`; try { await navigator.clipboard.writeText(t); ui.toast('تم نسخ القيم ✓ الصقها في GitHub'); } catch (e) { ui.toast(t, 8000); } };
  document.addEventListener('input', e => { if (e.target && /^pf[TBIGo]/.test(e.target.id || '')) grabP(); });
  (SL.xTabs = SL.xTabs || []).push(['push', '📣 إشعار للجميع', tPush]);
})(window.SL);
