/* صلاتي — قسم «العبادة»: اليوم · الأذكار (بالصوت) · الأدعية · الرقية · أعمالي */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isStu = () => !!SL.me && !SL.isStaff();
  SL.wTab = SL.wTab || 'day'; SL.adOpen = null;
  const SEGS = [['day', '🌅', 'اليوم'], ['adhkar', '📿', 'الأذكار'], ['duas', '🤲', 'الأدعية'], ['ruqyah', '🛡️', 'الرقية'], ['amal', '🌙', 'أعمالي']];
  const GROUPS = [
    ['الأساسية كل يوم', ['sabah', 'masaa', 'salah', 'nawm', 'istayqaza']],
    ['الصلاة والطهارة', ['wudu', 'adhan', 'masjid', 'insalah', 'jumua']],
    ['الحياة اليومية', ['manzil', 'khala', 'taam', 'safar', 'majlis', 'ahwal']],
    ['الهمّ والتوبة والحماية', ['karb', 'istikhara', 'tawba', 'mareed', 'hawadith', 'shaytan']],
    ['المواسم', ['siyam', 'hajj']],
    ['تسابيح', ['jawami']]
  ];

  /* ---------- الصوت: قراءة الذكر بصوت عربي من الجهاز ---------- */
  const synth = () => ('speechSynthesis' in window) ? window.speechSynthesis : null;
  const arVoice = () => { const s = synth(); if (!s) return null; const v = s.getVoices() || []; return v.find(x => /^ar[-_]/i.test(x.lang) || x.lang === 'ar') || null; };
  if (synth()) { try { synth().getVoices(); synth().onvoiceschanged = () => { }; } catch (e) { } }
  let warned = false;
  SL.speak = (txt, onend) => {
    const s = synth(); if (!s) { ui.toast('جهازك لا يدعم القراءة الصوتية'); return false; }
    try { s.cancel(); } catch (e) { }
    const u = new SpeechSynthesisUtterance(String(txt).replace(/\([^)]*\)/g, ' ').replace(/[«»]/g, ' ').replace(/\s+/g, ' ').trim());
    u.lang = 'ar-SA'; u.rate = .82; const v = arVoice(); if (v) u.voice = v; else if (!warned) { warned = true; ui.toast('لم نجد صوتاً عربياً على جهازك — ثبّت «العربية» من إعدادات اللغة والصوت في هاتفك', 6000); }
    u.onend = u.onerror = () => { if (onend) onend(); };
    s.speak(u); return true;
  };
  SL.stopSpeak = () => { try { synth() && synth().cancel(); } catch (e) { } };

  /* ---------- شريط الأقسام ---------- */
  const seg = () => `<div class="wtabs wsegs">${SEGS.map(s => `<button data-act="wTab" data-t="${s[0]}" class="${SL.wTab === s[0] ? 'on' : ''}">${s[1]} ${s[2]}</button>`).join('')}</div>`;
  SL.act.wTab = el => { SL.wTab = el.dataset.t; SL.adOpen = null; SL.stopSpeak(); if (SL.rqStop) SL.rqStop(); SL.render(true); window.scrollTo(0, 0); };

  /* ---------- اليوم ---------- */
  const dayView = () => { const H = SL._home || {}; return (SL.mushafCard ? SL.mushafCard() : '') + (H.quranCard ? H.quranCard() : '') + (H.dhikrBoard ? H.dhikrBoard() : '') + (H.sduaCards ? H.sduaCards() : '') + `<div class="card" style="padding:14px"><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm grow" data-act="wTab" data-t="adhkar">📿 الأذكار</button><button class="btn sm sec grow" data-act="wTab" data-t="ruqyah">🛡️ الرقية</button><button class="btn sm sec grow" data-act="wTab" data-t="amal">🌙 أعمالي</button></div></div>`; };

  /* ---------- الأذكار ---------- */
  const todayCounts = () => (SL.load('adhkar', {})[SL.dkey()] || {});
  const progress = (k, a) => { const it = window.ADHKAR_DATA[k].items, c = a[k] || {}; return { done: it.filter((x, j) => (c[j] || 0) >= x.n).length, total: it.length }; };
  const adGrid = () => {
    const D = window.ADHKAR_DATA, a = todayCounts(), used = new Set(); let h = '';
    const tile = k => { const p = progress(k, a), ok = p.done === p.total; used.add(k);
      return `<button class="adT ${ok ? 'ok' : ''}" data-act="wAd" data-k="${k}"><span class="ic">${D[k].icon}</span><span class="nm">${E(D[k].name)}</span><span class="pg"><i style="width:${Math.round(p.done / p.total * 100)}%"></i></span><small>${ok ? '✓ تمّ' : N(p.done) + '/' + N(p.total)}</small></button>`; };
    GROUPS.forEach(g => { const ks = g[1].filter(k => D[k]); if (ks.length) h += `<div class="adG">${g[0]}</div><div class="adGrid">${ks.map(tile).join('')}</div>`; });
    const rest = Object.keys(D).filter(k => !used.has(k)); if (rest.length) h += `<div class="adG">أخرى</div><div class="adGrid">${rest.map(tile).join('')}</div>`;
    const tot = Object.keys(D).reduce((n, k) => n + D[k].items.length, 0);
    return `<div class="card" style="padding:14px"><div class="row"><h3 class="grow" style="margin:0">📿 الأذكار والأوراد</h3><span class="badge">${N(Object.keys(D).length)} قسماً · ${N(tot)} ذكراً</span></div>
      <div class="hint" style="margin-top:6px;line-height:1.8">اختر القسم، واضغط على الذكر للعدّ، واضغط 🔊 لتسمعه بصوت عربي من جهازك.</div></div>${h}`;
  };
  const adCat = () => {
    const D = window.ADHKAR_DATA, k = SL.adOpen, cur = D[k], c = todayCounts()[k] || {}; SL.adTab = k;
    return `<div class="rqHead"><button class="btn sm sec" data-act="wAdBack">‹ الأقسام</button><b>${cur.icon} ${E(cur.name)}</b></div>
      <div class="row" style="gap:8px;margin:8px 0"><button class="btn sm grow" data-act="wSayAll" id="wAll">🔊 تشغيل الكل</button><button class="btn sm sec" data-act="adReset">إعادة العدّ</button></div>
      <div class="col">${cur.items.map((it, i) => { const n = c[i] || 0, p = Math.min(100, n / it.n * 100); return `<div class="dh ${n >= it.n ? 'done' : ''}" data-act="dh" data-i="${i}"><button class="spk" data-act="wSay" data-i="${i}" aria-label="استمع">🔊</button><div class="tx">${E(it.t)}</div><div class="ct" style="--p:${p}%"><b class="num">${N(Math.min(n, it.n))}/${N(it.n)}</b></div></div>`; }).join('')}</div>`;
  };
  SL.act.wAd = el => { SL.adOpen = el.dataset.k; SL.render(true); window.scrollTo(0, 0); };
  SL.act.wAdBack = () => { SL.adOpen = null; SL.stopSpeak(); SL.render(true); window.scrollTo(0, 0); };
  SL.act.wSay = el => { const it = window.ADHKAR_DATA[SL.adOpen].items[+el.dataset.i]; if (it) SL.speak(it.t); };
  let allOn = false;
  SL.act.wSayAll = () => {
    const b = $('#wAll'); if (allOn) { allOn = false; SL.stopSpeak(); if (b) b.textContent = '🔊 تشغيل الكل'; return; }
    const items = window.ADHKAR_DATA[SL.adOpen].items; let i = 0; allOn = true; if (b) b.textContent = '⏹ إيقاف';
    const next = () => { if (!allOn || SL.tab !== 'worship') { allOn = false; return; } if (i >= items.length) { allOn = false; const x = $('#wAll'); if (x) x.textContent = '🔊 تشغيل الكل'; return; } const el = $$('.dh')[i]; if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); SL.speak(items[i++].t, () => setTimeout(next, 350)); };
    next();
  };

  /* ---------- الصفحة ---------- */
  SL.pages.worship = () => {
    let v;
    switch (SL.wTab) {
      case 'adhkar': v = SL.adOpen && window.ADHKAR_DATA[SL.adOpen] ? adCat() : adGrid(); break;
      case 'duas': v = SL.pages.duas ? SL.pages.duas() : ''; break;
      case 'ruqyah': v = SL.pages.ruqyah ? SL.pages.ruqyah() : ''; break;
      case 'amal': v = SL.amalHome ? SL.amalHome() : ''; break;
      default: v = dayView();
    }
    return seg() + v;
  };

  /* روابط قديمة: تبويب الأذكار/الأدعية/الرقية تفتح داخل «العبادة» */
  const oldTab = SL.act.tab;
  SL.act.tab = el => { const t = el.dataset && el.dataset.t; if (t === 'adhkar' || t === 'duas' || t === 'ruqyah') { SL.wTab = t; SL.adOpen = null; return oldTab({ dataset: { t: 'worship' } }); } if (t === 'worship' && SL.wTab === 'ruqyah' && SL.rqStop) { /* يبقى */ } return oldTab(el); };

  const oldAR = SL.afterRender;
  SL.afterRender = tab => { if (oldAR) oldAR(tab); if (tab !== 'worship') { allOn = false; SL.stopSpeak(); } };

  /* ملفي: بطاقات عالم الأشبال والفيديوهات والإنجازات (انتقلت من الرئيسية) */
  const oldAchv = SL.pages.achv;
  if (oldAchv) SL.pages.achv = () => { const base = oldAchv(); if (!isStu()) return base; return base + `<div class="hint" style="margin:14px 4px 6px">عالمي</div>${SL.worldHome ? SL.worldHome() : ''}${SL.videosHome ? SL.videosHome() : ''}`; };
})(window.SL);
