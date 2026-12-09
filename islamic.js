/* صلاتي — الأدوات الإسلامية: القبلة، التقويم الهجري، إمساكية رمضان، الأربعون النووية، السيرة، الأسماء الحسنى، الزكاة، القضاء، الجمعة */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = SL.esc, N = SL.n, ui = SL.ui, D = () => window.ISLAM_DATA;
  const num = v => parseFloat(String(v == null ? '' : v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,٬]/g, '').replace('٫', '.')) || 0;
  const money = v => N(Math.round(v).toLocaleString('en-US'));

  /* ---------- شاشة كاملة للأداة ---------- */
  const fv = {
    open(title, html, onClose) {
      const sh = ui.sheet(`<div class="gmH"><button class="gmX" data-act="gmClose" aria-label="إغلاق">✕</button><div class="gmT">${title}</div></div><div class="gmB" id="fvB">${html}</div>`, { sticky: true });
      sh.classList.add('gmF'); SL._onClose = () => { try { onClose && onClose(); } catch (e) { } SL._onClose = null; if (SL.tab === 'home') SL.render(true); };
    },
    set(html) { const b = $('#fvB'); if (b) b.innerHTML = html; }
  };
  SL.fullView = fv;

  /* ---------- التاريخ الهجري ---------- */
  const HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  const WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  let hf; try { hf = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { hf = null; }
  const hadj = () => SL.load('hadj', 0);
  const hij = d => { if (!hf) return { d: 1, m: 1, y: 1447 }; const x = new Date(d); x.setDate(x.getDate() + hadj()); const o = {}; hf.formatToParts(x).forEach(p => { if (p.type !== 'literal') o[p.type] = +p.value; }); return { d: o.day, m: o.month, y: o.year }; };
  const day0 = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const hStr = h => `${N(h.d)} ${HM[h.m - 1]} ${N(h.y)} هـ`;
  SL.hijri = hij; SL.hijriStr = d => hStr(hij(d));
  const EV = [
    { m: 1, d1: 1, n: '🌙 رأس السنة الهجرية', t: 'بداية عام هجري جديد، ذكرى هجرة النبي ﷺ.' },
    { m: 1, d1: 9, n: '🌿 تاسوعاء', t: 'يُستحب صيامه مع عاشوراء.' },
    { m: 1, d1: 10, n: '🌿 عاشوراء', t: 'صيامه يكفّر سنة ماضية — رواه مسلم.' },
    { m: 9, d1: 1, n: '🌙 أول رمضان', t: 'شهر الصيام والقرآن، تُفتح فيه أبواب الجنة.' },
    { m: 9, d1: 21, n: '✨ العشر الأواخر من رمضان', t: 'اجتهد فيها بالعبادة والتمس ليلة القدر في الليالي الوتر.' },
    { m: 9, d1: 27, n: '✨ ليلة السابع والعشرين', t: 'من الليالي التي يُرجى فيها ليلة القدر، والتمسوها في الوتر من العشر الأواخر.' },
    { m: 10, d1: 1, n: '🎉 عيد الفطر', t: 'يوم فرحة، ولا يجوز صيامه.' },
    { m: 10, d1: 2, n: '🌿 ستة أيام من شوال', t: 'من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر — رواه مسلم.' },
    { m: 12, d1: 1, n: '🕋 عشر ذي الحجة', t: 'أفضل أيام السنة للعمل الصالح، ويُسنّ فيها التكبير والصيام.' },
    { m: 12, d1: 9, n: '🌄 يوم عرفة', t: 'صيامه لغير الحاج يكفّر سنتين — رواه مسلم.' },
    { m: 12, d1: 10, n: '🐑 عيد الأضحى', t: 'يوم النحر، وتُسنّ فيه الأضحية.' },
    { m: 12, d1: 11, n: '🍖 أيام التشريق', t: 'ثلاثة أيام أيام أكل وشرب وذكر لله، ولا يُصام فيها.' },
    { m: 0, d1: 13, n: '🌕 الأيام البيض', t: 'يُستحب صيام ١٣ و١٤ و١٥ من كل شهر هجري.' }
  ];
  const evOn = h => EV.filter(e => (e.m === h.m || e.m === 0) && (e.d1 === h.d || (e.n.includes('العشر الأواخر') && h.d > 21 && h.d <= 29 && false)));
  const upcoming = (cnt = 8) => { const out = [], t0 = day0(new Date()); for (let i = 0; i < 400 && out.length < cnt; i++) { const d = addD(t0, i), h = hij(d); evOn(h).forEach(e => out.push({ e, d, i, h })); } return out; };
  const monthStart = d => { let x = day0(d), g = 0; while (hij(x).d > 1 && g++ < 32) x = addD(x, -1); return x; };
  let hjAnchor = null;

  const hijriView = () => {
    const today = day0(new Date()), th = hij(today), st = monthStart(hjAnchor || today), sh = hij(st);
    const cells = []; let x = st, guard = 0; while (hij(x).m === sh.m && guard++ < 31) { cells.push(x); x = addD(x, 1); }
    const off = (st.getDay() + 1) % 7; // السبت أول الأسبوع
    const head = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
    const grid = head.map(h => `<div class="hcH">${h}</div>`).join('') + '<div></div>'.repeat(off) + cells.map(c => { const h = hij(c), ev = evOn(h), isT = c.getTime() === today.getTime(); return `<button class="hcD ${isT ? 'now' : ''} ${c.getDay() === 5 ? 'fri' : ''} ${ev.length ? 'ev' : ''}" data-act="hjDay" data-i="${c.getTime()}"><b>${N(h.d)}</b><small>${N(c.getDate())}</small>${ev.length ? '<i></i>' : ''}</button>`; }).join('');
    const ups = upcoming(8);
    const ram = (() => { for (let i = 0; i < 400; i++) { const d = addD(today, i), h = hij(d); if (h.m === 9 && h.d === 1) return i; } return null; })();
    return `<div class="card hero" style="padding:16px;text-align:center"><div style="opacity:.85;font-size:13px">اليوم ${WD[today.getDay()]}</div><div style="font-size:26px;font-weight:800;margin:4px 0">${hStr(th)}</div><div style="opacity:.85">${SL.fmtDate(today)}</div>${th.m === 9 ? '<div style="margin-top:8px">🌙 نحن في شهر رمضان — تقبّل الله منا ومنكم</div>' : ram != null ? `<div style="margin-top:8px">🌙 باقي على رمضان نحو <b>${N(ram)}</b> يوماً</div>` : ''}</div>
      <div class="card" style="padding:12px"><div class="row" style="align-items:center"><button class="btn sm sec" data-act="hjMove" data-n="1">›</button><b class="grow center" style="font-size:17px">${HM[sh.m - 1]} ${N(sh.y)} هـ</b><button class="btn sm sec" data-act="hjMove" data-n="-1">‹</button></div>
        <div class="hcG">${grid}</div><div id="hjInfo" class="small muted center" style="margin-top:8px;min-height:22px">اضغط على يوم لترى مناسباته</div></div>
      <div class="card" style="padding:14px"><h3 style="margin:0 0 8px">📌 المناسبات القادمة</h3>${ups.map(u => `<div class="setrow"><span>${u.e.n}<br><small class="muted">${E(u.e.t)}</small></span><span class="badge ${u.i === 0 ? 'ok' : ''}">${u.i === 0 ? 'اليوم' : u.i === 1 ? 'غداً' : 'بعد ' + N(u.i) + ' يوم'}</span></div>`).join('')}</div>
      <div class="card" style="padding:14px"><b>ضبط التاريخ</b><div class="small muted" style="margin:4px 0 8px;line-height:1.8">التقويم يُحسب بتقويم أم القرى وقد يختلف يوماً عن رؤية الهلال في مصر. عدّله إن اختلف عندكم.</div><div class="row" style="gap:8px"><button class="btn sm ${hadj() === -1 ? '' : 'sec'} grow" data-act="hjAdj" data-n="-1">يوم أقل</button><button class="btn sm ${hadj() === 0 ? '' : 'sec'} grow" data-act="hjAdj" data-n="0">كما هو</button><button class="btn sm ${hadj() === 1 ? '' : 'sec'} grow" data-act="hjAdj" data-n="1">يوم أكثر</button></div></div>`;
  };
  SL.act.hjMove = el => { const n = +el.dataset.n, st = monthStart(hjAnchor || new Date()); hjAnchor = n > 0 ? monthStart(addD(st, 31)) : addD(st, -1); fv.set(hijriView()); };
  SL.act.hjAdj = el => { SL.save('hadj', +el.dataset.n); hjAnchor = null; fv.set(hijriView()); };
  SL.act.hjDay = el => { const d = new Date(+el.dataset.i), h = hij(d), ev = evOn(h); const b = $('#hjInfo'); if (b) b.innerHTML = `<b>${WD[d.getDay()]} ${hStr(h)}</b>${ev.length ? '<br>' + ev.map(e => `${e.n} — ${E(e.t)}`).join('<br>') : '<br>لا مناسبة في هذا اليوم'}`; };

  /* ---------- إمساكية رمضان ---------- */
  const ramState = () => SL.load('ramtrk', { s: [], t: [] });
  const imsakiyaView = () => {
    const today = day0(new Date()), th = hij(today); let start = null;
    for (let i = -29; i < 400 && !start; i++) { const d = addD(today, i), h = hij(d); if (h.m === 9 && h.d === 1) start = d; }
    if (!start) return '<div class="empty">تعذّر حساب موعد رمضان على هذا الجهاز</div>';
    const rows = []; let x = start, g = 0; while (hij(x).m === 9 && g++ < 31) { rows.push(x); x = addD(x, 1); }
    const inR = th.m === 9, dk = SL.dkey(today), tk = ramState(), left = Math.round((start - today) / 86400000);
    const trk = inR ? `<div class="card" style="padding:14px"><b>🌙 تتبّع رمضان</b><div class="small muted" style="margin:4px 0 8px">صمت ${N(tk.s.length)} يوماً · التراويح ${N(tk.t.length)} ليلة</div><div class="row" style="gap:8px"><button class="btn grow ${tk.s.includes(dk) ? '' : 'sec'}" data-act="imTog" data-k="s">${tk.s.includes(dk) ? '✓ ' : ''}صمتُ اليوم</button><button class="btn grow ${tk.t.includes(dk) ? '' : 'sec'}" data-act="imTog" data-k="t">${tk.t.includes(dk) ? '✓ ' : ''}صلّيتُ التراويح</button></div></div>` : '';
    return `<div class="card hero" style="padding:16px;text-align:center"><div style="font-size:24px;font-weight:800">${inR ? `🌙 اليوم ${N(th.d)} رمضان` : `🌙 رمضان بعد ${N(left)} يوماً`}</div><div style="opacity:.85;margin-top:4px">المواقيت لمدينتك: ${E(SL.location().name)}</div></div>${trk}
      <div class="card" style="padding:8px 6px;overflow:auto"><table class="imT"><thead><tr><th>رمضان</th><th>اليوم</th><th>الإمساك</th><th>الفجر</th><th>الإفطار</th></tr></thead><tbody>${rows.map((d, i) => { const t = SL.timesFor(d); return `<tr class="${d.getTime() === today.getTime() ? 'now' : ''}"><td>${N(i + 1)}</td><td>${WD[d.getDay()]}<br><small>${N(d.getDate())}/${N(d.getMonth() + 1)}</small></td><td>${SL.fmtTime(t.fajr - 10 * 60000)}</td><td>${SL.fmtTime(t.fajr)}</td><td><b>${SL.fmtTime(t.maghrib)}</b></td></tr>`; }).join('')}</tbody></table></div>
      <div class="hint center" style="margin:8px 0">الإمساك احتياطاً قبل الفجر بعشر دقائق. الأوقات تقريبية وتتبع إعدادات مدينتك في الإعدادات.</div>`;
  };
  SL.act.imTog = el => {
    const k = el.dataset.k, dk = SL.dkey(), tk = ramState(), a = tk[k]; const i = a.indexOf(dk); const on = i < 0;
    if (on) a.push(dk); else a.splice(i, 1); SL.save('ramtrk', tk);
    const key = k === 's' ? 'y_rm_siyam' : 'y_rm_tar', t = Date.now();
    SL.actSet(key, { n: on ? 1 : 0, g: 1, ts: t, done: on ? t : 0, p: k === 's' ? 3 : 2, grp: 'r', title: k === 's' ? 'صيام رمضان' : 'صلاة التراويح' });
    if (on) { SL.sound.play('tick'); ui.toast('تقبّل الله منك 🤍'); } fv.set(imsakiyaView());
  };

  /* ---------- القبلة ---------- */
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  const rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI;
  const qibla = (lat, lng) => { const f1 = rad(lat), f2 = rad(KAABA.lat), dl = rad(KAABA.lng - lng); return (deg(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl))) + 360) % 360; };
  const distKm = (lat, lng) => { const R = 6371, f1 = rad(lat), f2 = rad(KAABA.lat), df = f2 - f1, dl = rad(KAABA.lng - lng), a = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
  let qb = { on: false, h: null, fn: null };
  const qiblaView = () => {
    const loc = SL.location(), b = qibla(loc.lat, loc.lng), km = distKm(loc.lat, loc.lng);
    return `<div class="card" style="padding:16px;text-align:center"><div class="small muted">اتجاه القبلة من ${E(loc.name)}</div><div style="font-size:40px;font-weight:800;color:var(--accent)" class="num">${N(Math.round(b))}°</div><div class="small muted">من الشمال مع عقارب الساعة · المسافة إلى الكعبة نحو ${N(Math.round(km))} كم</div>
      <div class="qbBox"><div class="qbTop">▲</div><div class="qbDial" id="qbDial" style="transform:rotate(0deg)"><span class="qn">ش</span><span class="qe">شرق</span><span class="qs">ج</span><span class="qw">غرب</span><div class="qbK" style="transform:rotate(${b}deg)"><span>🕋</span></div></div></div>
      <div id="qbMsg" class="small muted" style="min-height:40px;line-height:1.8">اضغط «تشغيل البوصلة» ثم أمسك الهاتف أفقياً ودُرْ حتى تصبح الكعبة 🕋 أعلى الشاشة عند السهم.</div>
      <button class="btn block" data-act="qbStart" id="qbBtn">${qb.on ? 'إيقاف البوصلة' : '🧭 تشغيل البوصلة'}</button></div>
      <div class="card" style="padding:14px;line-height:1.9" ><b>نصائح للدقة</b><div class="small muted">ابتعد عن المعادن والمغناطيس والسماعات. حرّك الهاتف على شكل رقم ٨ لمعايرة البوصلة. إن لم يدعم جهازك الحساسات فاستعمل الدرجة الظاهرة أعلاه مع بوصلة عادية، أو اسأل أهل المسجد.</div></div>`;
  };
  const stopQ = () => { if (qb.fn) { window.removeEventListener('deviceorientationabsolute', qb.fn, true); window.removeEventListener('deviceorientation', qb.fn, true); } qb.on = false; qb.fn = null; };
  SL.act.qbStart = async () => {
    if (qb.on) { stopQ(); fv.set(qiblaView()); return; }
    const loc = SL.location(), target = qibla(loc.lat, loc.lng);
    try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { ui.toast('لم يُسمح باستعمال الحساسات'); return; } } } catch (e) { }
    let got = false, sm = null;
    qb.fn = e => {
      let h = null; if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading; else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) h = (360 - e.alpha) % 360;
      if (h == null) return; got = true; sm = sm == null ? h : sm + (((h - sm + 540) % 360) - 180) * .25; const d = $('#qbDial'); if (!d) return;
      d.style.transform = `rotate(${-sm}deg)`; const diff = Math.abs(((sm - target + 540) % 360) - 180), m = $('#qbMsg'), ok = diff < 6;
      d.classList.toggle('ok', ok); if (m) m.innerHTML = ok ? '✅ <b>أنت متجه نحو القبلة</b>' : `أدِر الهاتف ${((target - sm + 360) % 360) < 180 ? 'يميناً' : 'يساراً'} نحو ${N(Math.round(diff))}°`;
      if (ok && !qb.vib) { qb.vib = 1; try { navigator.vibrate && navigator.vibrate(60); } catch (x) { } } if (!ok) qb.vib = 0;
    };
    qb.on = true; window.addEventListener('deviceorientationabsolute', qb.fn, true); window.addEventListener('deviceorientation', qb.fn, true);
    const b = $('#qbBtn'); if (b) b.textContent = 'إيقاف البوصلة';
    setTimeout(() => { if (qb.on && !got) { const m = $('#qbMsg'); if (m) m.innerHTML = '⚠️ جهازك لا يرسل بيانات البوصلة. استعمل الدرجة أعلاه مع بوصلة عادية.'; } }, 2500);
  };

  /* ---------- حاسبة الزكاة ---------- */
  const zkView = () => {
    const z = SL.load('zk', { price: '', cash: '', gold: '', goods: '', recv: '', debt: '' });
    const f = (id, label, hint, ph) => `<label class="zkL">${label}<input type="text" id="zk_${id}" inputmode="decimal" placeholder="${ph || '0'}" value="${E(z[id] || '')}"><small>${hint}</small></label>`;
    return `<div class="card" style="padding:14px"><h3 style="margin:0 0 6px">🧮 حاسبة الزكاة</h3><div class="small muted" style="line-height:1.9">للأهل ولكل من بلغ النصاب. تُحسب زكاة المال بنسبة ٢٫٥٪ إذا بلغ المال النصاب ومرّ عليه سنة هجرية كاملة.</div>
      ${f('price', 'سعر جرام الذهب عيار ٢١ اليوم (بالجنيه)', 'اكتبه من أي موقع أسعار أو محل ذهب', 'مثال: ٤٠٠٠')}
      ${f('cash', 'النقود (في اليد والبنك)', 'ما عندك من أموال مدخرة')}${f('gold', 'الذهب (بالجرام عيار ٢١)', 'ذهب الادخار؛ وفي ذهب الزينة خلاف فاسأل شيخاً')}
      ${f('goods', 'عروض التجارة', 'قيمة البضاعة المعدّة للبيع')}${f('recv', 'ديون لك مرجوّة السداد', 'ما تنتظر استرداده')}${f('debt', 'ديون عليك حالّة', 'تُخصم من الإجمالي')}
      <button class="btn block" style="margin-top:14px" data-act="zkCalc">احسب</button><div id="zkOut" style="margin-top:12px"></div></div>
      <div class="hint center" style="line-height:1.9">النصاب = ما يعادل ٨٥ جراماً من الذهب الخالص (نحو ٩٧٫١٤ جراماً عيار ٢١). هذه حاسبة مساعدة، والفتوى لأهل العلم.</div>`;
  };
  SL.act.zkCalc = () => {
    const g = id => num(($('#zk_' + id) || {}).value), z = { price: g('price'), cash: g('cash'), gold: g('gold'), goods: g('goods'), recv: g('recv'), debt: g('debt') }; SL.save('zk', z);
    const out = $('#zkOut'); if (!out) return;
    if (!z.price && z.gold) { out.innerHTML = '<div class="empty">اكتب سعر جرام الذهب لنحسب قيمة ذهبك والنصاب</div>'; return; }
    const nisab = z.price ? 85 / 0.875 * z.price : 0, total = z.cash + z.gold * z.price + z.goods + z.recv - z.debt;
    if (!z.price) { out.innerHTML = '<div class="empty">اكتب سعر جرام الذهب لنحسب النصاب</div>'; return; }
    const due = total >= nisab && total > 0;
    out.innerHTML = `<div class="setrow"><span>صافي المال</span><b class="num">${money(total)} جنيه</b></div><div class="setrow"><span>النصاب (٨٥ جم ذهب)</span><b class="num">${money(nisab)} جنيه</b></div>
      <div class="card" style="padding:14px;text-align:center;margin-top:10px;background:${due ? 'color-mix(in srgb,#2e9d6a 14%,var(--card))' : 'var(--card2)'}">${due ? `<div class="muted small">زكاتك الواجبة إن حال الحول</div><div style="font-size:30px;font-weight:800;color:#2e9d6a" class="num">${money(total * 0.025)} جنيه</div>` : '<div style="line-height:1.9">لم يبلغ مالك النصاب فلا زكاة عليك الآن، والصدقة مستحبة دائماً 🤍</div>'}</div>`;
  };

  /* ---------- قضاء الفوائت ---------- */
  const qdView = () => {
    const q = SL.load('qada', { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }), tot = Object.values(q).reduce((a, b) => a + b, 0);
    return `<div class="card" style="padding:14px"><h3 style="margin:0 0 6px">🔁 قضاء الصلوات الفائتة</h3><div class="small muted" style="line-height:1.9">سجّل ما فاتك لتقضيه تدريجياً. مَن لم يبلغ بعد فلا قضاء عليه. هذا السجل على جهازك فقط.</div><div class="gmGain up" style="text-align:center;margin:10px 0"><span class="num" style="font-size:28px">${N(tot)}</span> صلاة متبقية</div></div>
      ${SL.PRAYERS.map(p => `<div class="card" style="padding:12px"><div class="row" style="align-items:center;gap:10px"><div style="font-size:26px">${p.icon}</div><b class="grow">${p.name}</b><button class="qdb" data-act="qdAdd" data-p="${p.id}" data-n="-1">−</button><b class="num" style="min-width:34px;text-align:center;font-size:20px">${N(q[p.id] || 0)}</b><button class="qdb" data-act="qdAdd" data-p="${p.id}" data-n="1">+</button></div>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm sec grow" data-act="qdAdd" data-p="${p.id}" data-n="10">+١٠</button><button class="btn sm grow" data-act="qdDone" data-p="${p.id}" ${q[p.id] ? '' : 'disabled'}>✓ قضيتُ واحدة</button></div></div>`).join('')}`;
  };
  SL.act.qdAdd = el => { const q = SL.load('qada', { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }); q[el.dataset.p] = Math.max(0, (q[el.dataset.p] || 0) + (+el.dataset.n)); SL.save('qada', q); fv.set(qdView()); };
  SL.act.qdDone = el => { const q = SL.load('qada', {}); if (!q[el.dataset.p]) return; q[el.dataset.p]--; SL.save('qada', q); SL.sound.play('tick'); ui.toast('تقبّل الله منك 🤍'); fv.set(qdView()); };

  /* ---------- يوم الجمعة ---------- */
  const FRI = [
    { id: 'ghusl', i: '🚿', t: 'الاغتسال يوم الجمعة', v: '«غسل يوم الجمعة واجب على كل محتلم» — متفق عليه' },
    { id: 'tib', i: '👔', t: 'لبس أحسن الثياب والتطيّب', v: '«من اغتسل يوم الجمعة وتطهّر ولبس من أحسن ثيابه ومسّ من طيب إن كان عنده…» — رواه أبو داود' },
    { id: 'bakkar', i: '🚶', t: 'التبكير إلى المسجد', v: '«من راح في الساعة الأولى فكأنما قرّب بدنة…» — متفق عليه' },
    { id: 'jumua', i: '🕌', t: 'صلاة الجمعة وسماع الخطبة', v: '«إذا قلت لصاحبك أنصت يوم الجمعة والإمام يخطب فقد لغوت» — متفق عليه' },
    { id: 'kahf', i: '📖', t: 'قراءة سورة الكهف', v: '«من قرأ سورة الكهف يوم الجمعة أضاء له من النور ما بين الجمعتين» — رواه الحاكم والبيهقي' },
    { id: 'dua', i: '🤲', t: 'الدعاء في ساعة الإجابة (آخر ساعة بعد العصر)', v: '«فيه ساعة لا يوافقها عبد مسلم وهو قائم يصلي يسأل الله شيئاً إلا أعطاه إياه» — متفق عليه' },
    { id: 'sadaqa', i: '💰', t: 'صدقة ولو بالقليل', v: '«الصدقة تطفئ الخطيئة كما يطفئ الماء النار» — رواه الترمذي' }
  ];
  const isFri = () => new Date().getDay() === 5;
  const friView = () => {
    const z = SL.actGet(), s = SL.load('salawat', { d: '', n: 0 }), dk = SL.dkey(), n = s.d === dk ? s.n : 0, fri = isFri();
    const done = FRI.filter(x => (z['y_jm_' + x.id] || {}).done).length, left = ((5 - new Date().getDay() + 7) % 7) || 7;
    return `<div class="card hero" style="padding:16px;text-align:center"><div style="font-size:24px;font-weight:800">🌿 ${fri ? 'اليوم الجمعة — جمعة مباركة' : `الجمعة بعد ${N(left)} ${left === 1 ? 'يوم' : left === 2 ? 'يومين' : 'أيام'}`}</div><div style="opacity:.88;margin-top:6px;line-height:1.9">«خير يوم طلعت عليه الشمس يوم الجمعة» — رواه مسلم</div></div>
      <div class="card" style="padding:14px"><div class="row" style="margin-bottom:6px"><h3 class="grow" style="margin:0">✅ أعمال الجمعة</h3><span class="badge ${done === FRI.length ? 'ok' : 'acc'} num">${N(done)}/${N(FRI.length)}</span></div>${!fri ? '<div class="hint" style="margin-bottom:8px">تُفتح الأعمال يوم الجمعة فقط وتأخذ عليها نقاطاً.</div>' : ''}
        ${FRI.map(x => { const on = !!(z['y_jm_' + x.id] || {}).done; return `<div class="prow ${on ? 'done' : ''}" ${fri ? `data-act="fjTog" data-id="${x.id}"` : ''} style="cursor:${fri ? 'pointer' : 'default'};align-items:flex-start;${fri ? '' : 'opacity:.7'}"><div class="ic">${x.i}</div><div class="grow"><div class="nm" style="font-size:15.5px">${E(x.t)}</div><div class="small muted" style="line-height:1.7;margin-top:2px">${E(x.v)}</div></div><div class="go">${on ? '✅' : ''}</div></div>`; }).join('')}</div>
      <div class="card" style="padding:14px;text-align:center"><h3 style="margin:0 0 6px">ﷺ الصلاة على النبي</h3><div class="small muted" style="line-height:1.8">«أكثروا من الصلاة عليّ يوم الجمعة» — رواه أبو داود</div><div class="num" style="font-size:40px;font-weight:800;color:var(--accent);margin:8px 0" id="fjN">${N(n)}</div>
        <button class="gmTap" style="width:140px;height:140px;margin:0 auto" data-act="fjSal"><b style="font-size:20px">اللهم صلِّ وسلّم على نبينا محمد</b></button></div>
      <div class="card" style="padding:14px"><button class="btn sec block" data-act="fjAd">📿 أذكار الجمعة في «العبادة»</button></div>`;
  };
  SL.act.fjTog = el => {
    if (!isFri()) return; const id = el.dataset.id, key = 'y_jm_' + id, cur = SL.actGet()[key] || {}, on = !cur.done, t = Date.now(), it = FRI.find(x => x.id === id);
    SL.actSet(key, { n: on ? 1 : 0, g: 1, ts: t, done: on ? t : 0, p: 1, grp: 'j', title: 'الجمعة: ' + it.t });
    if (on) { SL.sound.play('tick'); ui.toast('تقبّل الله منك 🤍'); const z = SL.actGet(); if (FRI.every(x => (z['y_jm_' + x.id] || {}).done)) { SL.actSet('y_jm_all', { n: 1, g: 1, ts: t, done: t, p: 3, grp: 'j', title: 'أتممتُ أعمال الجمعة' }); SL.sound.play('wird'); ui.toast('ما شاء الله! أتممت أعمال الجمعة كلها 🌟 +٣', 4500); } }
    fv.set(friView());
  };
  SL.act.fjAd = () => { SL.act.gmClose && SL.act.gmClose(); SL.wTab = 'adhkar'; SL.act.tab({ dataset: { t: 'worship' } }); };
  SL.act.fjSal = () => { const dk = SL.dkey(), s = SL.load('salawat', { d: '', n: 0 }); if (s.d !== dk) { s.d = dk; s.n = 0; } s.n++; SL.save('salawat', s); const e = $('#fjN'); if (e) e.textContent = N(s.n); SL.sound.play('tick'); try { navigator.vibrate && navigator.vibrate(8); } catch (x) { } if (s.n === 100) ui.toast('أتممت ١٠٠ صلاة على النبي ﷺ 🌟'); };

  /* ---------- الأربعون النووية ---------- */
  let nwI = null;
  const nwView = () => {
    const A = D().nawawi, mem = SL.load('nwm', {}), c = Object.keys(mem).length;
    if (nwI == null) return `<div class="card" style="padding:14px"><h3 style="margin:0 0 6px">📜 الأربعون النووية</h3><div class="small muted" style="line-height:1.9">${N(A.length)} حديثاً مختصرة مع المعنى. النصوص مختصرة للحفظ والفهم، فاسأل معلّمك عن التفاصيل.</div><div class="gmP" style="margin:10px 0 4px"><i style="width:${Math.round(c / A.length * 100)}%"></i></div><div class="small muted">حفظتُ ${N(c)} من ${N(A.length)}</div></div>
      <div class="rqIdx">${A.map((a, i) => `<button class="rqi" data-act="nwOpen" data-i="${i}"><span class="no">${N(i + 1)}</span><span class="grow"><b>${E(a[0])}</b><small>${E(a[2])}</small></span>${mem[i] ? '<b style="color:#2e9d6a">✓</b>' : '<span class="go">‹</span>'}</button>`).join('')}</div>`;
    const a = A[nwI], m = !!mem[nwI];
    return `<div class="rqHead"><button class="btn sm sec" data-act="nwBack">‹ القائمة</button><b>الحديث ${N(nwI + 1)}</b></div>
      <div class="card" style="padding:16px"><h3 style="margin:0 0 10px">${E(a[0])}</h3><div class="duaitem" style="font-family:'Amiri',serif;font-size:21px;line-height:2.2">${E(a[1])}</div><div class="small muted" style="margin:8px 0">${E(a[2])}</div><div style="padding:12px;border-radius:14px;background:var(--card2);line-height:1.9"><b>💡 المعنى:</b> ${E(a[3])}</div></div>
      <div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" data-act="nwGo" data-n="-1">▶ السابق</button><button class="btn grow ${m ? '' : 'sec'}" data-act="nwMem" data-i="${nwI}">${m ? '✓ حفظتُه' : 'حفظتُه ✅'}</button><button class="btn sec" data-act="nwSay" data-i="${nwI}">🔊</button><button class="btn sec" data-act="nwGo" data-n="1">التالي ◀</button></div>`;
  };
  SL.act.nwOpen = el => { nwI = +el.dataset.i; fv.set(nwView()); const b = $('#fvB'); if (b) b.scrollTop = 0; };
  SL.act.nwBack = () => { nwI = null; fv.set(nwView()); };
  SL.act.nwGo = el => { const n = D().nawawi.length; nwI = (nwI + (+el.dataset.n) + n) % n; fv.set(nwView()); };
  SL.act.nwSay = el => { if (SL.speak) SL.speak(D().nawawi[+el.dataset.i][1]); };
  SL.act.nwMem = el => {
    const i = +el.dataset.i, mem = SL.load('nwm', {}), paid = SL.load('nwpaid', {}); if (mem[i]) delete mem[i]; else { mem[i] = Date.now(); if (!paid[i]) { paid[i] = 1; SL.save('nwpaid', paid); const t = Date.now(); SL.actSet('y_nw_' + i, { n: 1, g: 1, ts: t, done: t, p: 2, grp: 'n', title: 'حفظ حديث: ' + D().nawawi[i][0] }); ui.toast('ما شاء الله! +٢ نقطة 🌟'); } SL.sound.play('wird'); }
    SL.save('nwm', mem); fv.set(nwView());
  };

  /* ---------- السيرة النبوية ---------- */
  const sirahView = () => `<div class="card" style="padding:14px"><h3 style="margin:0 0 6px">🕋 السيرة النبوية</h3><div class="small muted" style="line-height:1.9">محطات من حياة النبي محمد ﷺ بالترتيب الزمني. اقرأ واحدة كل يوم.</div></div>
    <div class="tlWrap">${D().sirah.map((s, i) => `<div class="tlI"><div class="tlDot"></div><div class="tlC"><span class="badge acc">${E(s[0])}</span><b style="display:block;margin:6px 0 4px;font-size:16.5px">${E(s[1])}</b><div class="small" style="line-height:1.9;color:var(--muted)">${E(s[2])}</div></div></div>`).join('')}</div>
    <div class="hint center" style="margin:10px">للتفاصيل والتوثيق اسأل معلّمك، فالنص مختصر للأطفال.</div>`;

  /* ---------- الأسماء الحسنى ---------- */
  const asView = () => { const A = D().asma, m = SL.load('asm', {}), c = Object.keys(m).length;
    return `<div class="card" style="padding:14px"><h3 style="margin:0 0 6px">✨ الأسماء الحسنى</h3><div class="small muted" style="line-height:1.9">«إن لله تسعة وتسعين اسماً، من أحصاها دخل الجنة» — متفق عليه. اضغط الاسم لتعلّمه أو حفظه.</div><div class="gmP" style="margin:10px 0 4px"><i style="width:${Math.round(c / A.length * 100)}%"></i></div><div class="small muted">حفظتُ ${N(c)} من ${N(A.length)}</div>
      <input type="text" id="asQ" placeholder="ابحث عن اسم…" style="margin-top:10px"></div>
      <div class="asG">${A.map((a, i) => `<div class="asI ${m[i] ? 'ok' : ''}" data-act="asTog" data-i="${i}" data-q="${E(a[0] + ' ' + a[1])}"><b>${E(a[0])}</b><small>${E(a[1])}</small>${m[i] ? '<i>✓</i>' : ''}</div>`).join('')}</div>`; };
  SL.act.asTog = el => { const i = +el.dataset.i, m = SL.load('asm', {}); if (m[i]) delete m[i]; else { m[i] = 1; SL.sound.play('tick'); } SL.save('asm', m); const q = ($('#asQ') || {}).value || ''; fv.set(asView()); const e = $('#asQ'); if (e && q) { e.value = q; e.dispatchEvent(new Event('input')); } if (SL.speak && !m[i]) { } };
  document.addEventListener('input', e => { if (e.target && e.target.id === 'asQ') { const q = e.target.value.trim(); $$('.asI').forEach(x => { x.style.display = !q || x.dataset.q.includes(q) ? '' : 'none'; }); } });

  /* ---------- قائمة الأدوات وشاشة الرئيسية ---------- */
  const TOOLS = [
    { id: 'fri', ic: '🌿', n: 'يوم الجمعة', c1: '#43a047', c2: '#1b5e20', run: () => fv.open('🌿 يوم الجمعة', friView()) },
    { id: 'qibla', ic: '🧭', n: 'القبلة', c1: '#26a69a', c2: '#00695c', run: () => fv.open('🧭 اتجاه القبلة', qiblaView(), stopQ) },
    { id: 'hijri', ic: '📅', n: 'التقويم الهجري', c1: '#5c6bc0', c2: '#283593', run: () => { hjAnchor = null; fv.open('📅 التقويم الهجري', hijriView()); } },
    { id: 'ram', ic: '🌙', n: 'إمساكية رمضان', c1: '#7e57c2', c2: '#4527a0', run: () => fv.open('🌙 إمساكية رمضان', imsakiyaView()) },
    { id: 'nw', ic: '📜', n: 'الأربعون النووية', c1: '#d4a24c', c2: '#8c5a14', run: () => { nwI = null; fv.open('📜 الأربعون النووية', nwView()); } },
    { id: 'sirah', ic: '🕋', n: 'السيرة النبوية', c1: '#ef8a3c', c2: '#b4531a', run: () => fv.open('🕋 السيرة النبوية', sirahView()) },
    { id: 'asma', ic: '✨', n: 'الأسماء الحسنى', c1: '#f4b942', c2: '#b97a00', run: () => fv.open('✨ الأسماء الحسنى', asView()) },
    { id: 'zakat', ic: '🧮', n: 'حاسبة الزكاة', c1: '#29b6f6', c2: '#0277bd', run: () => fv.open('🧮 حاسبة الزكاة', zkView()) },
    { id: 'qada', ic: '🔁', n: 'قضاء الفوائت', c1: '#78909c', c2: '#37474f', run: () => fv.open('🔁 قضاء الفوائت', qdView()) }
  ];
  SL.TOOLS = TOOLS;
  SL.act.toolOpen = el => { const t = TOOLS.find(x => x.id === el.dataset.t); if (t) t.run(); };
  SL.toolsHome = () => {
    if (SL.isStaff && SL.isStaff()) return '';
    const fri = isFri(), pf = SL.pfBadge ? SL.pfBadge() : 0, all = TOOLS.concat(SL.EXTRA_TOOLS || []);
    return `<div class="gmPhone"><div class="gmSt"><b>🕌 أدواتك الإسلامية</b><span>${E(SL.hijriStr(new Date()))}</span></div>
      ${fri ? `<button class="friBan" data-act="toolOpen" data-t="fri">🌿 اليوم الجمعة — افتح أعمال الجمعة واكسب نقاطك</button>` : ''}
      <div class="gmGrid">${all.map(g => `<button class="gmApp" data-act="${g.act || 'toolOpen'}" data-t="${g.id}"><span class="ic" style="background:linear-gradient(145deg,${g.c1},${g.c2})">${g.ic}${g.id === 'pf' && pf ? `<i class="ck" style="background:#d9534f">${N(pf)}</i>` : ''}${g.id === 'fri' && fri ? '<i class="ck" style="background:#d9534f">!</i>' : ''}</span><span class="nm">${E(g.n)}</span><span class="stz">&nbsp;</span></button>`).join('')}</div></div>`;
  };
  SL.fvOpen = fv.open; SL.fvSet = fv.set;
})(window.SL);
