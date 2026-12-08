/* صلاتي — الرقية الشرعية الصوتية: فهرس مرتّب كالمصحف، تلاوة آية بآية، وأدعية الرقية من السنة بصوت */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const Q = () => SL.quran;

  /* الأقسام: g = مقاطع [سورة، من آية، إلى آية] */
  const SEC = [
    { id: 'fatiha', t: 'سورة الفاتحة', v: 'رقى بها الصحابي الملدوغ فشفاه الله، وأقرّه النبي ﷺ وقال: «وما يدريك أنها رقية؟» — متفق عليه', g: [[1, 1, 7]] },
    { id: 'kursi', t: 'آية الكرسي', v: 'قال ﷺ: «من قرأها إذا أوى إلى فراشه لم يزل عليه من الله حافظ ولا يقربه شيطان حتى يصبح» — رواه البخاري', g: [[2, 255, 255]] },
    { id: 'bq', t: 'خواتيم سورة البقرة', v: 'قال ﷺ: «من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه» — متفق عليه', g: [[2, 285, 286]] },
    { id: 'ikhlas', t: 'سورة الإخلاص', v: 'كان ﷺ إذا أوى إلى فراشه نفث في كفيه وقرأ المعوّذات ومسح بهما جسده — رواه البخاري', g: [[112, 1, 4]] },
    { id: 'falaq', t: 'سورة الفلق', v: 'من المعوّذات التي كان النبي ﷺ يتعوّذ بها ويرقي بها', g: [[113, 1, 5]] },
    { id: 'nas', t: 'سورة الناس', v: 'من المعوّذات التي كان النبي ﷺ يتعوّذ بها ويرقي بها', g: [[114, 1, 6]] },
    { id: 'sihr', t: 'آيات إبطال السحر', v: 'آيات يذكرها أهل العلم في الرقية: الأعراف ١١٧–١٢٢ ويونس ٧٩–٨٢ وطه ٦٥–٦٩', g: [[7, 117, 122], [10, 79, 82], [20, 65, 69]] },
    { id: 'misc', t: 'آيات التحصين', v: 'آيات يذكرها أهل العلم في الرقية: آخر سورة الحشر (٢١–٢٤) وآيات من المؤمنون (١١٥–١١٨)', g: [[59, 21, 24], [23, 115, 118]] }
  ];
  const SUNNAH = [
    { t: 'بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ.', s: 'رقية جبريل عليه السلام للنبي ﷺ — رواه مسلم', n: 1 },
    { t: 'أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ، وَاشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا.', s: 'كان ﷺ يرقي بها المريض — متفق عليه', n: 1 },
    { t: 'بِسْمِ اللَّهِ (ثلاثاً)، أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ.', s: 'يضع يده على موضع الألم ويقولها سبع مرات — رواه مسلم', n: 7 },
    { t: 'أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ.', s: 'عند عيادة المريض سبع مرات — رواه أبو داود والترمذي', n: 7 },
    { t: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.', s: 'من قالها لم يضرّه شيء حتى يرتحل — رواه مسلم', n: 3 },
    { t: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', s: 'ثلاث مرات صباحاً ومساءً — رواه أبو داود والترمذي', n: 3 }
  ];
  SL.RUQYAH_SUNNAH = SUNNAH;

  const R = { open: null, q: [], idx: -1, au: null, rep: 1, left: 1, playing: false };
  const p3 = n => String(n).padStart(3, '0');
  const aidOf = (s, a) => window.QURAN.sf[s - 1] + a - 1;
  const secOf = id => id === 'all' ? { id: 'all', t: 'الرقية الشرعية كاملة', v: 'تُقرأ بالترتيب من الفاتحة إلى آيات التحصين، ثم أدعية الرقية من السنة', g: [].concat(...SEC.map(x => x.g)) } : SEC.find(x => x.id === id);
  const count = sec => sec.g.reduce((n, r) => n + (r[2] - r[1] + 1), 0);

  const stop = () => { const a = R.au; if (a) { a.onended = a.onerror = null; a.pause(); a.removeAttribute('src'); } R.au = null; R.idx = -1; R.playing = false; $$('.rqv.play').forEach(x => x.classList.remove('play')); const b = $('#rqPlay'); if (b) b.textContent = '▶'; };
  SL.rqStop = stop;
  const playIdx = i => {
    if (i >= R.q.length) { R.left--; if (R.left > 0) i = 0; else { stop(); ui.toast('تمّت التلاوة — تقبّل الله 🤍'); return; } }
    R.idx = i; R.playing = true; const it = R.q[i];
    $$('.rqv.play').forEach(x => x.classList.remove('play')); const el = $(`.rqv[data-q="${i}"]`); if (el) { el.classList.add('play'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    if (!R.au) { R.au = new Audio(); R.au.preload = 'auto'; }
    const au = R.au; au.onended = () => playIdx(R.idx + 1); au.onerror = () => { ui.toast('تعذّر تشغيل التلاوة — تحتاج اتصالاً بالإنترنت'); stop(); };
    au.src = `https://everyayah.com/data/${Q().rec()}/${p3(it[0])}${p3(it[1])}.mp3`;
    const pr = au.play(); if (pr && pr.catch) pr.catch(() => { ui.toast('تعذّر تشغيل التلاوة — تأكد من الاتصال بالإنترنت'); stop(); });
    const b = $('#rqPlay'); if (b) b.textContent = '⏸';
  };

  const index = () => `<div class="card" style="padding:14px"><h2 style="margin:0 0 6px">🛡️ الرقية الشرعية</h2>
      <div class="small muted" style="line-height:1.9">قراءة وتلاوة من القرآن والسنة، تُرتّب كفهرس المصحف: اختر قسماً واستمع بصوت القارئ آية بآية. الرقية دعاء والتجاء إلى الله، ولا تغني عن الطبيب والعلاج، والشفاء بيد الله وحده.</div>
      <button class="btn block" style="margin-top:12px" data-act="rqOpen" data-id="all">🎧 تشغيل الرقية الشرعية كاملة</button></div>
    <div class="rqIdx">${SEC.map((s, i) => `<button class="rqi" data-act="rqOpen" data-id="${s.id}"><span class="no">${N(i + 1)}</span><span class="grow"><b>${E(s.t)}</b><small>${N(count(s))} ${count(s) === 1 ? 'آية' : 'آيات'}</small></span><span class="go">‹</span></button>`).join('')}
      <button class="rqi" data-act="rqOpen" data-id="sunnah"><span class="no">${N(SEC.length + 1)}</span><span class="grow"><b>أدعية الرقية من السنة</b><small>${N(SUNNAH.length)} أدعية بصوت</small></span><span class="go">‹</span></button></div>`;

  const sunnahView = () => `<div class="rqHead"><button class="btn sm sec" data-act="rqBack">‹ الفهرس</button><b>أدعية الرقية من السنة</b></div>
    <div class="small muted" style="line-height:1.9;margin:4px 2px 10px">اضغط 🔊 لسماع الدعاء. يصلح الصوت إن كان على جهازك صوت عربي.</div>
    <div class="col">${SUNNAH.map((x, i) => `<div class="card" style="padding:14px"><div class="duaitem" style="margin:0 0 8px">${E(x.t)}</div><div class="small muted" style="line-height:1.8">${E(x.s)}${x.n > 1 ? ` · يُكرَّر ${N(x.n)} مرات` : ''}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-act="wSayTxt" data-s="${i}">🔊 استمع</button><button class="btn sm sec" data-act="rqCopy" data-s="${i}">نسخ</button></div></div>`).join('')}</div>`;

  const reader = sec => {
    if (!Q().ready()) { Q().load().then(() => { if (SL.tab === 'worship' && R.open) SL.render(true); }).catch(() => { }); return `<div class="rqHead"><button class="btn sm sec" data-act="rqBack">‹ الفهرس</button><b>${E(sec.t)}</b></div><div class="empty">جارٍ تحميل نص المصحف…</div>`; }
    const T = window.QURAN.t; R.q = []; let h = '';
    sec.g.forEach(r => {
      h += `<div class="rqSur">سورة ${E(Q().sName(r[0]))}${r[1] === r[2] ? ` — آية ${N(r[1])}` : ` — الآيات ${N(r[1])} إلى ${N(r[2])}`}</div><div class="rqText">`;
      for (let a = r[1]; a <= r[2]; a++) { const i = R.q.length; R.q.push([r[0], a]); h += `<span class="rqv" data-act="rqPlayAt" data-q="${i}">${E(T[aidOf(r[0], a) - 1] || '')} <i>﴿${N(a)}﴾</i></span> `; }
      h += '</div>';
    });
    const rname = (Q().RECITERS.find(x => x[0] === Q().rec()) || [0, ''])[1];
    return `<div class="rqHead"><button class="btn sm sec" data-act="rqBack">‹ الفهرس</button><b>${E(sec.t)}</b></div>
      ${sec.v ? `<div class="small muted" style="line-height:1.9;margin:4px 2px 8px">${E(sec.v)}</div>` : ''}
      <div class="rqBar"><button class="rqb" id="rqPlay" data-act="rqToggle">▶</button><button class="rqb sm" data-act="rqStopBtn">⏹</button><button class="rqb sm" data-act="rqRep">تكرار ×${N(R.rep)}</button><button class="rqb sm grow" data-act="rqRec">🎙️ ${E(rname)}</button></div>
      <div class="rqMush">${h}</div>
      ${sec.id === 'all' ? `<div class="hint center" style="margin-top:10px">بعد التلاوة: افتح «أدعية الرقية من السنة» من الفهرس.</div>` : ''}
      <div class="hint center" style="margin:10px 0">التلاوة تُبثّ من الإنترنت آية بآية.</div>`;
  };

  SL.pages.ruqyah = () => {
    if (!R.open) return index();
    if (R.open === 'sunnah') return sunnahView();
    const s = secOf(R.open); return s ? reader(s) : index();
  };
  SL.act.rqOpen = el => { stop(); R.open = el.dataset.id; R.rep = 1; SL.render(true); window.scrollTo(0, 0); };
  SL.act.rqBack = () => { stop(); try { speechSynthesis.cancel(); } catch (e) { } R.open = null; SL.render(true); window.scrollTo(0, 0); };
  SL.act.rqToggle = () => { if (R.au && R.playing) { R.au.pause(); R.playing = false; $('#rqPlay').textContent = '▶'; return; } if (R.au && R.idx >= 0) { R.au.play().catch(() => { }); R.playing = true; $('#rqPlay').textContent = '⏸'; return; } R.left = R.rep; playIdx(0); };
  SL.act.rqStopBtn = () => stop();
  SL.act.rqPlayAt = el => { R.left = R.rep; playIdx(+el.dataset.q); };
  SL.act.rqRep = () => { R.rep = R.rep === 1 ? 3 : R.rep === 3 ? 7 : 1; R.left = R.rep; const b = $('[data-act="rqRep"]'); if (b) b.textContent = 'تكرار ×' + N(R.rep); };
  SL.act.rqRec = () => {
    ui.sheet(`<h2 style="margin:0 0 10px">🎙️ اختر القارئ</h2>${Q().RECITERS.map(r => `<button class="ixr" data-act="rqPick" data-r="${r[0]}"><span class="grow">${r[1]}</span>${Q().rec() === r[0] ? '<b>✓</b>' : ''}</button>`).join('')}`);
  };
  SL.act.rqPick = el => { SL.save('mrec', el.dataset.r); ui.close(); const was = R.playing, at = R.idx; stop(); SL.render(true); if (was && at >= 0) setTimeout(() => { R.left = R.rep; playIdx(at); }, 300); };
  SL.act.rqCopy = el => ui.copy(SUNNAH[+el.dataset.s].t);
  SL.act.wSayTxt = el => { if (SL.speak) SL.speak(SUNNAH[+el.dataset.s].t); };

  /* التوقف عند مغادرة الصفحة */
  const oldAR = SL.afterRender;
  SL.afterRender = tab => { if (oldAR) oldAR(tab); if (tab !== 'worship') { stop(); try { speechSynthesis.cancel(); } catch (e) { } } };
})(window.SL);
