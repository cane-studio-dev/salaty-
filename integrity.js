/* صلاتي — مراقبة الصدق: وقت أدنى للقراءة حسب طول الذكر/الدعاء، تحذير فوري، عدم احتساب النقاط، وتبويب للإدارة */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;

  /* ---------- حساب الوقت المعقول (متوسط، يتناسب مع الطول) ---------- */
  const PACE = 2.6;      // كلمة/ثانية: قراءة متأنية متوسطة (لا بطيئة جداً ولا سريعة)
  const TOL = 0.65;      // هامش تسامح: نقبل ٦٥٪ من الزمن المثالي
  const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  const perRep = t => Math.max(1000, words(t) / PACE * 1000);            // زمن المرة الواحدة (مللي ثانية)
  const thrRep = t => perRep(t) * TOL;                                   // أقل فاصل مقبول بين مرتين
  const need1 = t => Math.max(2500, words(t) / PACE * 1000 * TOL);       // أقل زمن لقراءة دعاء/ذكر مرة واحدة

  /* ---------- حالة اليوم (محلية) ---------- */
  const st = () => { const d = SL.dkey(); let S = SL.load('integ', null); if (!S || S.d !== d) { S = { d, k: {}, lr: {} }; SL.save('integ', S); } return S; };
  const put = S => SL.save('integ', S);
  const slot = (S, key) => S.k[key] || (S.k[key] = { n: 0, fast: 0, cf: 0, last: 0, t0: 0, bad: 0 });

  let warnAt = 0;
  const warn = msg => { const t = Date.now(); if (t - warnAt < 6000) return; warnAt = t; ui.toast(msg || '⚠️ تمهّل واقرأ بتدبّر — لو استمررت بهذه السرعة لن تُحتسب نقاط هذا الذكر', 4200); try { if (navigator.vibrate) navigator.vibrate([80, 60, 80]); } catch (e) { } };

  /** تسجيل مخالفة للإدارة (تبقى حتى لو صفّر الطالب العدّاد) */
  const strike = (id, info) => {
    if (SL.demo || !SL.me || SL.me.role !== 'student') return;
    const k = 'x_' + id, old = SL.actGet()[k] || {};
    SL.actSet(k, Object.assign({ n: 0, g: 1, done: 0, bad: 1 }, info, { n: (old.n || 0) + 1, ts: Date.now() }));
    try { SL.pushActs && SL.pushActs(); } catch (e) { }
  };

  const api = {
    words, perRep, need1, warn, strike,
    /** ضغطة عدّاد: تُرجع هل كانت أسرع من المعقول */
    tap(key, text, since) {
      const S = st(), o = slot(S, key), now = Date.now(), prev = Math.max(o.last || 0, since || 0), gap = prev ? now - prev : Infinity;
      if (!o.t0) o.t0 = prev || now; o.last = now; o.n++;
      const fast = gap < thrRep(text); if (fast) { o.fast++; o.cf++; } else o.cf = 0; put(S);
      return { fast, cf: o.cf, n: o.n, ratio: o.fast / o.n };
    },
    /** عند إتمام العدّ: هل أُنجز بسرعة غير معقولة؟ */
    finish(key, info) {
      const S = st(), o = slot(S, key), n = o.n || 0; if (!n) return { bad: false };
      const bad = o.fast / n > (n < 3 ? 0.5 : 0.35); o.bad = bad ? 1 : 0; put(S);
      if (bad) {
        const secs = Math.round((o.last - o.t0) / 1000), reps = Math.max(1, info.g || n), need = Math.round(thrRep(info.text) * reps / 1000);
        strike(key, { kind: info.kind || 't', title: info.title || '', why: 'speed', reps, secs, need });
      }
      return { bad };
    },
    isBad(key) { const o = st().k[key]; return !!(o && o.bad); },
    reset(prefix) { const S = st(); Object.keys(S.k).forEach(k => { if (k.indexOf(prefix) === 0) delete S.k[k]; }); put(S); },
    /** بوابة قراءة: لا يُحتسب إلا إذا مرّ وقت قراءة النص منذ آخر قراءة/فتح الصفحة */
    gate(scope, text, openT, id, title) {
      const S = st(), now = Date.now(), last = Math.max(S.lr[scope] || 0, openT || 0), gap = now - last, need = need1(text);
      if (gap >= need) { S.lr[scope] = now; put(S); return { ok: true }; }
      const blind = gap < need * 0.4;
      if (blind) strike(id, { kind: 'u', title: title || String(text).slice(0, 40), why: 'rush', secs: Math.round(gap / 1000), need: Math.round(need / 1000) });
      return { ok: false, need: Math.ceil((need - gap) / 1000), blind };
    }
  };
  SL.integ = api;

  /* ---------- تبويب الإدارة ---------- */
  const incidents = () => {
    const acts = Object.values(SL.cache.actsAll || {}), by = {};
    acts.forEach(d => { if (!d || !d.z) return; for (const k in d.z) { if (k.charAt(0) !== 'x' || k.charAt(1) !== '_') continue; const e = d.z[k]; if (!e || !e.bad) continue; (by[d.sid] = by[d.sid] || { sid: d.sid, name: d.name || '—', list: [] }).list.push(Object.assign({ date: d.date, key: k }, e)); } });
    return Object.values(by).map(s => { s.list.sort((a, b) => (b.ts || 0) - (a.ts || 0)); s.cnt = s.list.length; s.last = s.list[0] ? s.list[0].ts : 0; s.liar = s.cnt >= 2; return s; }).sort((a, b) => b.cnt - a.cnt || b.last - a.last);
  };
  const KIND = { t: 'تسبيح', a: 'أذكار', u: 'دعاء' };
  const why = e => e.why === 'speed' ? `أنهى ${N(e.reps || 0)} مرة في ${N(e.secs || 0)} ث (المعقول ≥ ${N(e.need || 0)} ث)` : `ضغط «قرأته» بعد ${N(e.secs || 0)} ث فقط (المعقول ≥ ${N(e.need || 0)} ث)${e.n > 1 ? ' · تكرر ' + N(e.n) + ' مرات' : ''}`;
  let FL = 'all', OPEN = '';
  const tInteg = () => {
    const all = incidents(), liars = all.filter(s => s.liar), list = all.filter(s => FL === 'all' || (FL === 'liar' ? s.liar : !s.liar));
    const today = SL.dkey(), tdy = all.reduce((a, s) => a + s.list.filter(x => x.date === today).length, 0);
    return `<div class="card"><h3 style="margin:0 0 6px">🛡️ مراقبة الصدق</h3>
      <div class="small muted" style="line-height:1.9">يحسب التطبيق وقتاً معقولاً لكل ذكر ودعاء حسب عدد كلماته (قراءة متوسطة وبها تسامح). من يسرع بلا قراءة يظهر له تحذير فوري ولا تُحتسب نقاط هذا الذكر. من تتكرر منه المخالفة في ذكرين أو أكثر يظهر هنا «غير صادق».</div>
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><div class="card" style="box-shadow:none;padding:10px;flex:1;min-width:90px;text-align:center"><b class="num" style="font-size:22px;color:#c0392b">${N(liars.length)}</b><div class="small muted">غير صادق</div></div><div class="card" style="box-shadow:none;padding:10px;flex:1;min-width:90px;text-align:center"><b class="num" style="font-size:22px">${N(all.length - liars.length)}</b><div class="small muted">تنبيه واحد</div></div><div class="card" style="box-shadow:none;padding:10px;flex:1;min-width:90px;text-align:center"><b class="num" style="font-size:22px">${N(tdy)}</b><div class="small muted">مخالفات اليوم</div></div></div></div>
      <div class="chips" style="margin:8px 0">${[['all', 'الكل'], ['liar', '🚩 غير صادقين'], ['one', '⚠️ تنبيه واحد']].map(c => `<button data-act="intFl" data-f="${c[0]}" class="${FL === c[0] ? 'on' : ''}">${c[1]}</button>`).join('')}</div>
      ${list.length ? list.map(s => `<div class="card" style="padding:12px"><div class="row" style="gap:8px;align-items:center" data-act="intOpen" data-s="${E(s.sid)}"><div class="grow"><b>${E(s.name)}</b><div class="small muted">${N(s.cnt)} مخالفة · آخر مرة ${s.last ? SL.fmtShort(SL.dkey(new Date(s.last))) + ' ' + SL.fmtTime(s.last) : '—'}</div></div><span class="badge" style="background:${s.liar ? '#c0392b' : '#d68910'};color:#fff">${s.liar ? '🚩 غير صادق' : '⚠️ تنبيه'}</span></div>
        ${OPEN === s.sid ? `<div style="margin-top:8px;border-top:1px solid var(--border);padding-top:8px">${s.list.map(x => `<div class="small" style="padding:4px 0;line-height:1.8"><b>${KIND[x.kind] || ''}</b> · ${E(x.title || '')}<br><span class="muted">${SL.fmtShort(x.date)} — ${why(x)}</span></div>`).join('')}</div>` : ''}</div>`).join('') : '<div class="card empty">لا توجد مخالفات في الفترة المحمّلة (آخر ٣ أسابيع تقريباً) 👏</div>'}`;
  };
  SL.act.intFl = el => { FL = el.dataset.f; SL.render(true); };
  SL.act.intOpen = el => { OPEN = OPEN === el.dataset.s ? '' : el.dataset.s; SL.render(true); };
  const tab = ['integ', '🛡️ مراقبة الصدق', tInteg];
  Object.defineProperty(tab, 1, { get: () => { let n = 0; try { n = incidents().filter(s => s.liar).length; } catch (e) { } return '🛡️ مراقبة الصدق' + (n ? ' (' + N(n) + ')' : ''); }, enumerable: true, configurable: true });
  (SL.xTabs = SL.xTabs || []).push(tab);
})(window.SL);
