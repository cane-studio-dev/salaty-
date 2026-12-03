/* صلاتي — ركن الأشبال: اسأل · القبلة · تعلّمت إيه النهارده · كتابي (PDF) */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isStaff = () => !!(SL.isStaff && SL.isStaff());
  const isStu = () => !!SL.me && !isStaff();
  const isSuper = () => !!SL.me && SL.me.role === 'super' && !SL.demo;
  const H = () => SL._h || {};
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem('salaty.k.' + k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem('salaty.k.' + k, JSON.stringify(v)); } catch (e) { } };
  const val = s => ($(s) || {}).value || '';
  const K = { tab: 'ask' };
  const TABS = [['ask', '❓ اسأل'], ['learn', '📝 تعلّمت'], ['qibla', '🧭 القبلة'], ['book', '📘 كتابي']];

  /* ================= تعلّمت إيه النهارده ================= */
  const learnAll = () => { const o = {}; (SL.cache.learn || []).forEach(r => { if (r.date && r.t) o[r.date] = r.t; }); const l = lsGet('learn', {}); for (const d in l) o[d] = l[d]; return o; };
  SL.act.kLearnSave = () => {
    const t = val('#kLt').trim().slice(0, 240); if (!t) return ui.toast('اكتب ما تعلّمته أولاً');
    if (SL.demo) return ui.toast('وضع المعاينة: لن يُحفظ');
    const d = SL.dkey(), l = lsGet('learn', {}); l[d] = t; lsSet('learn', l);
    SL.queue('learn', SL.me.sid + '_' + d, { sid: SL.me.sid, name: SL.me.name, date: d, t, ts: Date.now() });
    ui.toast('تم حفظ ما تعلّمته اليوم ✓ 🌟'); SL.render(true);
  };
  const learnBlock = () => {
    const all = learnAll(), today = all[SL.dkey()] || '', ds = Object.keys(all).sort().reverse().filter(d => d !== SL.dkey()).slice(0, 40);
    return `<div class="card"><h3 style="margin:0 0 6px">📝 تعلّمت إيه النهارده؟</h3><div class="hint">اكتب جملة أو اثنتين عن أي شيء استفدته اليوم (آية، حديث، معلومة، أدب…). تدخل في كتابك آخر الشهر.</div>
      <div class="col" style="margin-top:8px"><textarea id="kLt" maxlength="240" placeholder="النهارده تعلّمت أن…">${E(today)}</textarea><button class="btn" data-act="kLearnSave">${today ? 'تحديث' : 'حفظ'}</button></div></div>
      <div class="card"><h3 style="margin:0 0 8px">🗂️ دفتري</h3><div class="col">${ds.length ? ds.map(d => `<div class="msg"><div class="meta"><b>${SL.fmtShort(d)}</b></div><div style="line-height:1.9;white-space:pre-wrap">${E(all[d])}</div></div>`).join('') : '<div class="empty">لسه مفيش — ابدأ من النهارده.</div>'}</div></div>`;
  };

  /* ================= اسأل ================= */
  const qaMine = () => {
    const by = {}; (SL.cache.qa || []).forEach(r => { if (SL.me && r.sid === SL.me.sid) by[r.id] = r; });
    lsGet('myq', []).forEach(x => { if (!by[x.id]) by[x.id] = Object.assign({}, x, { pend: 1 }); });
    return Object.keys(by).map(k => by[k]).sort((a, b) => b.ts - a.ts);
  };
  const qaPub = () => (SL.cache.qaPub || []).filter(r => r.a && r.pub).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 30);
  SL.act.kAsk = () => {
    const q = val('#kQt').trim(); if (q.length < 5) return ui.toast('اكتب سؤالك بوضوح');
    if (SL.demo) return ui.toast('وضع المعاينة: لن يُرسل');
    const id = SL.uid(), me = SL.me, rec = { id, sid: me.sid, name: me.name, q: q.slice(0, 400), ts: Date.now() };
    const l = lsGet('myq', []); l.unshift(rec); lsSet('myq', l.slice(0, 30));
    SL.queue('qa', id, { sid: rec.sid, name: rec.name, q: rec.q, ts: rec.ts }, { merge: false });
    ui.toast('وصل سؤالك للمدرس — هتلاقي الإجابة هنا ✓'); SL.render(true);
  };
  const qaCard = (r, staff) => `<div class="msg" style="border-inline-start:4px solid ${r.a ? 'var(--ok)' : 'var(--accent)'}"><div class="meta"><b>${staff ? E(r.name || '') : (r.pend ? '⏳ في الطريق' : r.a ? '✅ تمت الإجابة' : '🕓 في انتظار المدرس')}</b><span>${SL.fmtShort(SL.dkey(new Date(r.ts)))}</span></div><div style="line-height:1.9;font-weight:700;white-space:pre-wrap">س: ${E(r.q)}</div>${r.a ? `<div style="line-height:1.9;margin-top:6px;padding:8px 10px;background:var(--card2);border-radius:10px;white-space:pre-wrap">ج: ${E(r.a)}<div class="small muted">— ${E(r.by || 'المدرس')}</div></div>` : ''}</div>`;
  const askBlock = () => {
    const mine = qaMine(), pub = qaPub();
    return `<div class="card"><h3 style="margin:0 0 6px">❓ اسأل المدرس</h3><div class="hint">أي سؤال في دينك أو صلاتك أو القرآن. الإجابة بتظهر هنا، وأحسن الأسئلة بتتنشر للكل بدون اسمك.</div>
      <div class="col" style="margin-top:8px"><textarea id="kQt" maxlength="400" placeholder="اكتب سؤالك هنا…"></textarea><button class="btn" data-act="kAsk">إرسال السؤال</button></div></div>
      <div class="card"><h3 style="margin:0 0 8px">أسئلتي</h3><div class="col">${mine.length ? mine.map(r => qaCard(r)).join('') : '<div class="empty">لسه ما سألتش.</div>'}</div></div>
      ${pub.length ? `<div class="card"><h3 style="margin:0 0 8px">💡 أسئلة وأجوبة الأشبال</h3><div class="col">${pub.map(r => qaCard(Object.assign({}, r, { name: '' }), true)).map(h => h.replace(/<div class="meta">.*?<\/div>/, '')).join('')}</div></div>` : ''}`;
  };
  // تبويب الإدارة
  const tQA = () => {
    const L = (SL.cache.qa || []).slice().sort((a, b) => (!!a.a - !!b.a) || b.ts - a.ts);
    return `<div class="card"><h2 style="margin:0 0 4px;font-size:18px">❓ أسئلة الطلاب</h2><div class="hint">${N(L.filter(r => !r.a).length)} سؤال بلا إجابة. علّم «انشر» لتظهر الإجابة لكل الطلاب بدون اسم صاحب السؤال.</div></div>
      ${L.map(r => `<div class="card">${qaCard(r, true)}<div class="col" style="margin-top:8px"><textarea id="kA_${r.id}" maxlength="500" placeholder="اكتب الإجابة…">${E(r.a || '')}</textarea><label class="row small" style="gap:6px"><input type="checkbox" id="kP_${r.id}" ${r.pub ? 'checked' : ''}> انشر للجميع</label><div class="row" style="gap:8px"><button class="btn grow" data-act="kAns" data-id="${r.id}">${r.a ? 'تحديث الإجابة' : 'إرسال الإجابة'}</button>${isSuper() ? `<button class="btn sec sm" data-act="kQdel" data-id="${r.id}">🗑️</button>` : ''}</div></div></div>`).join('') || '<div class="card"><div class="empty">لا توجد أسئلة.</div></div>'}`;
  };
  SL.act.kAns = el => {
    const id = el.dataset.id, a = val('#kA_' + id).trim(); if (!a) return ui.toast('اكتب الإجابة أولاً');
    const pub = !!($('#kP_' + id) || {}).checked, rec = { a: a.slice(0, 500), at: Date.now(), by: SL.me.name, pub };
    SL.queue('qa', id, rec, { merge: true });
    (SL.cache.qa || []).forEach(r => { if (r.id === id) Object.assign(r, rec); });
    ui.toast('تم إرسال الإجابة ✓'); SL.render(true);
  };
  SL.act.kQdel = el => { if (!confirm('حذف هذا السؤال؟')) return; SL.queueDelete('qa', el.dataset.id); SL.cache.qa = (SL.cache.qa || []).filter(r => r.id !== el.dataset.id); SL.render(true); };
  (SL.xTabs = SL.xTabs || []).push(['qa', '❓ أسئلة الطلاب', tQA]);
  // تنبيه الطالب بوصول إجابة
  SL.on('data', () => {
    try {
      if (!isStu()) return; const seen = lsGet('qaSeen', null), mx = Math.max(0, ...(SL.cache.qa || []).filter(r => r.sid === SL.me.sid && r.a).map(r => r.at || 0));
      if (seen == null) { lsSet('qaSeen', Date.now()); return; }
      if (mx > seen) { lsSet('qaSeen', mx); if (SL.tab !== 'kit') ui.toast('📩 وصلتك إجابة على سؤالك — افتح «ركن الأشبال»', 5000); }
      if (SL.tab === 'kit' && K.tab === 'ask' && !(document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName))) SL.render(true);
    } catch (e) { }
  });

  /* ================= القبلة ================= */
  const KAABA = [21.422487, 39.826206], R = Math.PI / 180;
  const bearing = (la, lo) => { const p1 = la * R, p2 = KAABA[0] * R, dl = (KAABA[1] - lo) * R; return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / R + 360) % 360; };
  const distKm = (la, lo) => { const dp = (KAABA[0] - la) * R, dl = (KAABA[1] - lo) * R, a = Math.sin(dp / 2) ** 2 + Math.cos(la * R) * Math.cos(KAABA[0] * R) * Math.sin(dl / 2) ** 2; return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); };
  let LOC = lsGet('loc', { la: 30.55, lo: 31.0, approx: 1 }), HEAD = null, sens = false;
  const dialSvg = () => {
    const b = bearing(LOC.la, LOC.lo); let t = ''; for (let i = 0; i < 72; i++) { const l = i % 6 === 0 ? 16 : 8; t += `<line x1="150" y1="${22}" x2="150" y2="${22 + l}" stroke="${i % 18 === 0 ? '#d8b45a' : 'rgba(255,255,255,.45)'}" stroke-width="${i % 6 === 0 ? 2.4 : 1.2}" transform="rotate(${i * 5} 150 150)"/>`; }
    return `<svg viewBox="0 0 300 300" class="qdial" aria-label="بوصلة القبلة"><circle cx="150" cy="150" r="146" fill="#0b3b2e" stroke="#d8b45a" stroke-width="4"/><circle cx="150" cy="150" r="118" fill="#06231b" stroke="rgba(216,180,90,.4)"/>
      <g id="kDial">${t}<text x="150" y="62" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">ش</text><text x="150" y="250" text-anchor="middle" fill="#9ab" font-size="18">ج</text><text x="248" y="157" text-anchor="middle" fill="#9ab" font-size="18">شر</text><text x="52" y="157" text-anchor="middle" fill="#9ab" font-size="18">غ</text>
      <g transform="rotate(${b} 150 150)"><line x1="150" y1="150" x2="150" y2="48" stroke="#f3d98b" stroke-width="3" stroke-dasharray="4 5"/><text x="150" y="44" text-anchor="middle" font-size="30">🕋</text></g></g>
      <path d="M150 112l12 42h-24z" fill="#ef4444" opacity=".9" transform="rotate(0 150 150)"/><circle cx="150" cy="150" r="7" fill="#d8b45a"/></svg>`;
  };
  const qibInfo = () => { const b = bearing(LOC.la, LOC.lo); return `القبلة <b>${N(Math.round(b))}°</b> من الشمال · المسافة إلى الكعبة نحو <b>${N(Math.round(distKm(LOC.la, LOC.lo)))}</b> كم${LOC.approx ? '<br><span class="muted small">الموقع تقريبي (المنوفية) — اضغط «تحديد موقعي» للدقة</span>' : ''}`; };
  const qibUpd = () => {
    const d = $('#kDial'); if (!d) return false; const b = bearing(LOC.la, LOC.lo);
    d.setAttribute('transform', HEAD == null ? '' : `rotate(${-HEAD} 150 150)`);
    const st = $('#kQs'); if (st) st.innerHTML = HEAD == null ? 'وجّه أعلى الجهاز نحو الشمال، ثم اتجه ناحية 🕋 المرسومة' : (Math.abs(((b - HEAD + 540) % 360) - 180) < 6 ? '✅ أنت الآن في اتجاه القبلة' : `دُر حتى يصبح 🕋 أعلى الدائرة (${N(Math.round(b))}° من الشمال)`);
    const inf = $('#kQi'); if (inf) inf.innerHTML = qibInfo(); return true;
  };
  const onOri = e => {
    if (!qibUpd() && sens) { window.removeEventListener('deviceorientationabsolute', onOri, true); window.removeEventListener('deviceorientation', onOri, true); sens = false; return; }
    let a = null; if (e.webkitCompassHeading != null) a = e.webkitCompassHeading; else if (e.absolute && e.alpha != null) a = (360 - e.alpha) % 360; else if (e.type === 'deviceorientationabsolute' && e.alpha != null) a = (360 - e.alpha) % 360;
    if (a == null) return; HEAD = HEAD == null ? a : HEAD + (((a - HEAD + 540) % 360) - 180) * .25; HEAD = (HEAD + 360) % 360; qibUpd();
  };
  SL.act.kQibStart = async () => {
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => { LOC = { la: p.coords.latitude, lo: p.coords.longitude }; lsSet('loc', LOC); qibUpd(); ui.toast('تم تحديد موقعك ✓'); }, () => ui.toast('تعذّر تحديد الموقع — نستخدم موقع المنوفية التقريبي', 3500), { timeout: 9000, maximumAge: 600000 });
    try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return ui.toast('لم يُسمح باستخدام حسّاس الاتجاه'); } } catch (e) { }
    if (!sens) { sens = true; window.addEventListener('deviceorientationabsolute', onOri, true); window.addEventListener('deviceorientation', onOri, true); }
    setTimeout(() => { if (HEAD == null) ui.toast('جهازك لا يوفّر حسّاس بوصلة — اتبع الزاوية المكتوبة', 4000); }, 2500);
  };
  const qiblaBlock = () => `<div class="card center"><h3 style="margin:0 0 6px">🧭 اتجاه القبلة</h3><div style="max-width:320px;margin:0 auto">${dialSvg()}</div><div id="kQs" style="font-weight:800;margin:8px 0">وجّه أعلى الجهاز نحو الشمال، ثم اتجه ناحية 🕋 المرسومة</div><div id="kQi" class="small" style="line-height:1.9">${qibInfo()}</div><button class="btn block" style="margin-top:10px" data-act="kQibStart">📍 تحديد موقعي وتشغيل البوصلة</button><div class="hint" style="margin-top:6px">تعمل بدون إنترنت. ابتعد عن الحديد والأجهزة المغناطيسية لدقة أفضل.</div></div>`;

  /* ================= الصفحة ================= */
  SL.pages.kit = () => {
    if (!isStu()) return '<div class="card"><div class="empty">ركن الأشبال لحسابات الطلاب.</div></div>';
    const body = { ask: askBlock, learn: learnBlock, qibla: qiblaBlock, book: () => SL.bookBlock ? SL.bookBlock() : '' }[K.tab]();
    return `<div class="card hero"><div class="big">🧭 ركن الأشبال</div><div class="sub">اسأل · دوّن ما تعلّمته · اعرف قبلتك · واحتفظ بكتاب شهرك.</div></div><div class="wtabs">${TABS.map(t => `<button data-act="kTab" data-t="${t[0]}" class="${K.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>${body}`;
  };
  SL.act.kTab = el => { K.tab = el.dataset.t; SL.render(true); };
  SL.kitHome = () => {
    if (!isStu()) return ''; const done = !!learnAll()[SL.dkey()];
    return `<div class="card" style="padding:14px"><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm grow" data-act="kGo" data-t="learn">${done ? '📝 دفتري' : '📝 تعلّمت إيه النهارده؟'}</button><button class="btn sm sec" data-act="kGo" data-t="ask">❓ اسأل</button><button class="btn sm sec" data-act="kGo" data-t="qibla">🧭</button><button class="btn sm sec" data-act="kGo" data-t="book">📘</button></div></div>`;
  };
  SL.act.kGo = el => { K.tab = el.dataset.t; SL.tab = 'kit'; SL.save('tab', 'kit'); window.scrollTo(0, 0); SL.render(true); };
  window.SLK = K;
  SL._k = { bearing, distKm, learnAll, qaMine, K };
})(window.SL);
