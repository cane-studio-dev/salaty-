/* صلاتي — الألعاب الدينية: ٢١ لعبة على شكل شاشة هاتف في الرئيسية */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = SL.esc, N = SL.n, ui = SL.ui, D = () => window.GM_DATA;
  const CAP = 15; // أقصى نقاط يومية من الألعاب
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const snd = k => { try { SL.sound.play(k); } catch (e) { } };
  const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
  const stats = () => SL.load('gmst', {});
  const isStaff = () => !!SL.isStaff && SL.isStaff();

  /* ---------- نقاط اليوم ---------- */
  const todayPts = () => { const z = SL.actGet(); let s = 0; for (const k in z) if (k[0] === 'g' && k[1] === '_') s += (z[k].p || 0); return Math.min(CAP, s); };
  const record = (g, stars, score) => {
    const key = 'g_' + g.id, cur = SL.actGet()[key] || {}, now = Date.now(), p = Math.max(cur.p || 0, stars);
    const before = todayPts();
    SL.actSet(key, { n: (cur.n || 0) + 1, g: 3, ts: now, done: stars > 0 ? (cur.done || now) : 0, p, title: g.n });
    const st = stats(), s = st[g.id] || { plays: 0, best: 0, stars: 0 };
    s.plays++; s.best = Math.max(s.best, score); s.stars = Math.max(s.stars, stars); st[g.id] = s; SL.save('gmst', st);
    return { gained: todayPts() - before, total: todayPts() };
  };

  /* ---------- الغلاف الكامل للعبة ---------- */
  let T = { ints: [], raf: 0, cur: null };
  const later = (f, ms) => { const id = setTimeout(f, ms); T.ints.push(id); return id; };
  const clean = () => { T.ints.forEach(clearInterval); T.ints.forEach(clearTimeout); T.ints = []; cancelAnimationFrame(T.raf); T.raf = 0; };
  const body = () => $('#gmB');
  const alive = () => !!body();
  const setSc = t => { const s = $('#gmSc'); if (s) s.innerHTML = t; };
  const bar = (i, n) => `<div class="gmP"><i style="width:${Math.round(i / n * 100)}%"></i></div>`;

  function openGame(id) {
    const g = GAMES.find(x => x.id === id); if (!g) return;
    clean(); T.cur = g;
    const sh = ui.sheet(`<div class="gmH"><button class="gmX" data-act="gmClose" aria-label="إغلاق">✕</button><div class="gmT">${g.ic} ${E(g.n)}</div><div class="gmSc" id="gmSc"></div></div><div class="gmB" id="gmB"></div>`, { sticky: true });
    sh.classList.add('gmF'); SL._onClose = () => { clean(); T.cur = null; if (SL.tab === 'home') SL.render(true); };
    intro(g);
  }
  SL.act.gmOpen = el => openGame(el.dataset.g);
  SL.act.gmClose = () => ui.close();
  SL.act.gmAgain = () => { const g = T.cur; if (g) { clean(); intro(g, true); } };

  function intro(g, quick) {
    const st = stats()[g.id] || {}, b = body();
    b.innerHTML = `<div class="gmIn"><div class="gmBig" style="background:linear-gradient(135deg,${g.c1},${g.c2})">${g.ic}</div><h2>${E(g.n)}</h2><p>${E(g.d)}</p>
      <div class="gmRule">⭐ نجمة واحدة = نقطة · نجمتان = نقطتان · ثلاث نجوم = ٣ نقاط<br><span class="muted small">كل لعبة تحسب مرة في اليوم بأفضل نتيجة، وسقف الألعاب ${N(CAP)} نقطة يومياً</span></div>
      ${st.plays ? `<div class="gmBest">أفضل نتيجة: ${'⭐'.repeat(st.stars || 0) || '—'} · لعبتها ${N(st.plays)} مرة</div>` : ''}
      <button class="btn block" id="gmGo" style="margin-top:14px">ابدأ اللعب 🎮</button></div>`;
    setSc(`اليوم ${N(todayPts())}/${N(CAP)}`);
    $('#gmGo').onclick = () => { snd('tick'); g.run({ g, finish: (score, max, stars, note) => finish(g, score, max, stars, note) }); };
  }

  function finish(g, score, max, stars, note) {
    if (!alive() || T.cur !== g) return; clean();
    const r = record(g, stars, score);
    snd(stars ? 'wird' : 'tick'); if (stars) vib([40, 30, 40]);
    const msg = stars === 3 ? 'ما شاء الله! نتيجة ممتازة 🌟' : stars === 2 ? 'أحسنت! قريب من الكمال 👏' : stars === 1 ? 'جيد! حاول مرة أخرى لتأخذ أكثر 💪' : 'لا بأس، جرّب مرة ثانية وستتحسّن 🤍';
    const b = body();
    b.innerHTML = `<div class="gmIn gmRes"><div class="gmStars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">⭐</span>`).join('')}</div>
      <h2>${msg}</h2><div class="gmScore">${N(score)}<small> / ${N(max)}</small></div>${note ? `<div class="muted" style="margin:4px 0 8px">${note}</div>` : ''}
      <div class="gmGain ${r.gained ? 'up' : ''}">${r.gained ? `+${N(r.gained)} نقطة 🎉` : (r.total >= CAP ? 'وصلت لسقف نقاط الألعاب اليوم 👏' : 'لم تزد نقاط اليوم — هذه اللعبة أخذت أفضل نتيجة سابقة')}</div>
      <div class="muted small">نقاط الألعاب اليوم: ${N(r.total)}/${N(CAP)}</div>
      <div class="row" style="margin-top:16px"><button class="btn grow" data-act="gmAgain">العب مرة أخرى 🔁</button><button class="btn sec grow" data-act="gmClose">رجوع للألعاب</button></div></div>`;
    setSc(`اليوم ${N(r.total)}/${N(CAP)}`);
  }

  /* ---------- محرك الاختبارات (اختيار من متعدد) ---------- */
  function mcq(ctx, items, o = {}) {
    const total = items.length; let i = 0, ok = 0, lock = false;
    const show = () => {
      if (!alive()) return; if (i >= total) return end();
      const it = items[i], opts = shuffle([it.a].concat(it.w)), b = body();
      b.innerHTML = `${o.timer ? '' : bar(i, total)}<div class="gmMeta"><span>سؤال ${N(i + 1)} من ${N(total)}</span><span>✅ ${N(ok)}</span></div>
        <div class="gmQ ${it.cls || ''}">${E(it.q)}${it.tail ? `<span class="gmBlank">${E(it.tail)}</span>` : ''}</div>
        <div class="gmO ${it.cls || ''}">${opts.map((x, k) => `<button data-k="${k}">${E(x)}</button>`).join('')}</div>`;
      lock = false;
      $$('.gmO button', b).forEach(btn => btn.onclick = () => {
        if (lock) return; lock = true; const good = opts[+btn.dataset.k] === it.a;
        if (good) { ok++; btn.classList.add('ok'); snd('tick'); vib(15); } else { btn.classList.add('bad'); vib([60, 40, 60]); $$('.gmO button', b).forEach(x => { if (opts[+x.dataset.k] === it.a) x.classList.add('ok'); }); }
        later(() => { i++; show(); }, good ? 650 : 1150);
      });
    };
    const end = () => { const r = ok / total; ctx.finish(ok, total, r >= .9 ? 3 : r >= .7 ? 2 : r >= .5 ? 1 : 0); };
    show();
  }
  const fromPool = (arr, n) => pick(arr, n).map(x => ({ q: x[0], a: x[1], w: pick(x.slice(2), 3) }));
  const quizGame = key => ctx => mcq(ctx, fromPool(D().quiz[key], 8));

  /* ---------- الأسماء الحسنى ---------- */
  function asmaGame(ctx) {
    const A = D().asma, sel = pick(A, 8);
    mcq(ctx, sel.map(x => ({ q: `ما معنى اسم الله «${x[0]}»؟`, a: x[1], w: pick(A.filter(y => y[0] !== x[0]).map(y => y[1]), 3) })));
  }

  /* ---------- صح أم خطأ ---------- */
  function tfGame(ctx) {
    const items = pick(D().tf, 10); let i = 0, ok = 0, lock = false;
    const show = () => {
      if (!alive()) return; if (i >= items.length) { const r = ok / items.length; return ctx.finish(ok, items.length, r >= .9 ? 3 : r >= .7 ? 2 : r >= .5 ? 1 : 0); }
      const it = items[i]; lock = false;
      body().innerHTML = `${bar(i, items.length)}<div class="gmMeta"><span>عبارة ${N(i + 1)} من ${N(items.length)}</span><span>✅ ${N(ok)}</span></div><div class="gmQ">${E(it[0])}</div>
        <div class="gmTF"><button data-v="1" class="t">✔️ صحيح</button><button data-v="0" class="f">✖️ خطأ</button></div>`;
      $$('.gmTF button').forEach(btn => btn.onclick = () => {
        if (lock) return; lock = true; const good = (+btn.dataset.v) === it[1];
        if (good) { ok++; btn.classList.add('ok'); snd('tick'); vib(15); } else { btn.classList.add('bad'); vib([60, 40, 60]); }
        later(() => { i++; show(); }, 700);
      });
    };
    show();
  }

  /* ---------- تحدي السرعة ---------- */
  function speedGame(ctx) {
    const pool = [].concat(...Object.values(D().quiz)); let left = 60, ok = 0, bad = 0, lock = false, cur;
    const next = () => {
      if (!alive()) return; const x = pool[Math.floor(Math.random() * pool.length)], opts = shuffle([x[1]].concat(pick(x.slice(2), 3))); cur = { x, opts }; lock = false;
      body().innerHTML = `<div class="gmClock"><b id="gmT">${N(left)}</b><span>ثانية</span></div><div class="gmMeta"><span>✅ ${N(ok)}</span><span>❌ ${N(bad)}</span></div><div class="gmQ">${E(x[0])}</div>
        <div class="gmO">${opts.map((o, k) => `<button data-k="${k}">${E(o)}</button>`).join('')}</div>`;
      $$('.gmO button').forEach(btn => btn.onclick = () => {
        if (lock) return; lock = true; const good = cur.opts[+btn.dataset.k] === cur.x[1];
        if (good) { ok++; btn.classList.add('ok'); snd('tick'); } else { bad++; btn.classList.add('bad'); vib(40); }
        later(next, 280);
      });
    };
    T.ints.push(setInterval(() => { left--; const t = $('#gmT'); if (t) t.textContent = N(left); if (left <= 0) { clean(); ctx.finish(ok, Math.max(20, ok), ok >= 14 ? 3 : ok >= 9 ? 2 : ok >= 5 ? 1 : 0, 'عدد الإجابات الصحيحة في دقيقة'); } }, 1000));
    next();
  }

  /* ---------- مين أنا؟ ---------- */
  function whoGame(ctx) {
    const sel = pick(D().who, 5); let i = 0, pts = 0;
    const round = () => {
      if (!alive()) return; if (i >= sel.length) return ctx.finish(pts, 15, pts >= 13 ? 3 : pts >= 9 ? 2 : pts >= 5 ? 1 : 0);
      const [ans, clues, dec] = sel[i], opts = shuffle([ans].concat(dec)); let shown = 1, over = false;
      const paint = () => {
        body().innerHTML = `${bar(i, sel.length)}<div class="gmMeta"><span>لغز ${N(i + 1)} من ${N(sel.length)}</span><span>⭐ ${N(pts)}</span></div>
          <div class="gmClues">${clues.slice(0, shown).map((c, k) => `<div class="gmClue"><b>${N(k + 1)}</b> ${E(c)}</div>`).join('')}</div>
          <div class="hint center" style="margin:6px 0">${shown === 1 ? 'إجابة صحيحة الآن = ٣ نقاط' : shown === 2 ? 'إجابة صحيحة الآن = نقطتان' : 'إجابة صحيحة الآن = نقطة'}</div>
          <div class="gmO">${opts.map((x, k) => `<button data-k="${k}">${E(x)}</button>`).join('')}</div>
          ${shown < 3 ? '<button class="btn sec block" id="gmHint" style="margin-top:10px">💡 تلميح آخر</button>' : ''}`;
        const h = $('#gmHint'); if (h) h.onclick = () => { shown++; paint(); };
        $$('.gmO button').forEach(btn => btn.onclick = () => {
          if (over) return; const good = opts[+btn.dataset.k] === ans;
          if (good) { over = true; pts += 4 - shown; btn.classList.add('ok'); snd('tick'); vib(15); later(() => { i++; round(); }, 800); }
          else { btn.classList.add('bad'); btn.disabled = true; vib([60, 40, 60]); if (shown < 3) { shown++; later(() => { if (alive() && !over) paint(); }, 600); } else { over = true; $$('.gmO button').forEach(x => { if (opts[+x.dataset.k] === ans) x.classList.add('ok'); }); later(() => { i++; round(); }, 1200); } }
        });
      };
      paint();
    };
    round();
  }

  /* ---------- كمّل الآية / الحديث ---------- */
  const completeGame = (key, cls) => ctx => mcq(ctx, pick(D()[key], 8).map(x => ({ q: x[0], tail: ' ……', a: x[1], w: pick(x[2], 3), cls })));

  /* ---------- لعبة الذاكرة ---------- */
  function memoryGame(ctx) {
    const pairs = pick(D().memo, 6); let cards = [];
    pairs.forEach((p, k) => { cards.push({ k, t: p[0], n: 1 }); cards.push({ k, t: p[1], n: 0 }); });
    cards = shuffle(cards); let first = null, lock = false, moves = 0, found = 0;
    body().innerHTML = `<div class="gmMeta"><span>طابق الاسم مع ما يخصّه</span><span id="gmMv">حركات: ${N(0)}</span></div><div class="gmMem">${cards.map((c, i) => `<button data-i="${i}" class="mc"><span class="fr">❔</span><span class="bk ${c.n ? 'nm' : ''}">${E(c.t)}</span></button>`).join('')}</div>`;
    $$('.mc').forEach(btn => btn.onclick = () => {
      const i = +btn.dataset.i; if (lock || btn.classList.contains('up') || btn.classList.contains('ok')) return;
      btn.classList.add('up'); snd('tick');
      if (first == null) { first = i; return; }
      moves++; $('#gmMv').textContent = 'حركات: ' + N(moves);
      const a = cards[first], b = cards[i], ba = $(`.mc[data-i="${first}"]`);
      if (a.k === b.k) { ba.classList.add('ok'); btn.classList.add('ok'); first = null; found++; vib(15); if (found === pairs.length) later(() => ctx.finish(Math.max(0, 30 - moves), 30, moves <= 9 ? 3 : moves <= 14 ? 2 : 1, `أنهيتها في ${N(moves)} حركة`), 700); }
      else { lock = true; later(() => { ba.classList.remove('up'); btn.classList.remove('up'); first = null; lock = false; }, 800); }
    });
  }

  /* ---------- فك الحروف ---------- */
  function scrGame(ctx) {
    const sel = pick(D().scr, 6); let i = 0, ok = 0;
    const round = () => {
      if (!alive()) return; if (i >= sel.length) return ctx.finish(ok, sel.length, ok >= 6 ? 3 : ok >= 4 ? 2 : ok >= 2 ? 1 : 0);
      const [w, hint] = sel[i], letters = w.split(''); let t = shuffle(letters), g = 0; while (letters.length > 1 && t.join('') === w && g++ < 20) t = shuffle(letters);
      let cur = [], hints = 0, used = {};
      const paint = () => {
        body().innerHTML = `${bar(i, sel.length)}<div class="gmMeta"><span>كلمة ${N(i + 1)} من ${N(sel.length)}</span><span>✅ ${N(ok)}</span></div><div class="gmQ">${E(hint)}</div>
          <div class="gmSlots">${letters.map((_, k) => `<span class="${cur[k] ? 'f' : ''}">${cur[k] ? E(cur[k].c) : ''}</span>`).join('')}</div>
          <div class="gmTiles">${t.map((c, k) => `<button data-k="${k}" ${used[k] ? 'disabled' : ''}>${E(c)}</button>`).join('')}</div>
          <div class="row" style="margin-top:12px"><button class="btn sec grow" id="gmClr">مسح</button><button class="btn sec grow" id="gmHnt">💡 حرف</button></div>`;
        $$('.gmTiles button').forEach(b => b.onclick = () => { const k = +b.dataset.k; used[k] = 1; cur.push({ c: t[k], k }); snd('tick'); check(); });
        $('#gmClr').onclick = () => { cur = []; used = {}; paint(); };
        $('#gmHnt').onclick = () => { hints++; cur = []; used = {}; const c = letters[0]; const k = t.findIndex(x => x === c); cur.push({ c, k }); used[k] = 1; paint(); ui.toast('أول حرف: ' + c); };
      };
      const check = () => {
        if (cur.length < letters.length) return paint();
        if (cur.map(x => x.c).join('') === w) { paint(); if (!hints) ok++; snd('wird'); vib(30); later(() => { i++; round(); }, 900); }
        else { paint(); const s = $('.gmSlots'); if (s) s.classList.add('shake'); vib([60, 40, 60]); later(() => { cur = []; used = {}; if (alive()) paint(); }, 700); }
      };
      paint();
    };
    round();
  }

  /* ---------- رتّب الكلمات ---------- */
  function sentGame(ctx) {
    const sel = pick(D().sent, 6); let i = 0, ok = 0;
    const round = () => {
      if (!alive()) return; if (i >= sel.length) return ctx.finish(ok, sel.length, ok >= 6 ? 3 : ok >= 4 ? 2 : ok >= 2 ? 1 : 0);
      const words = sel[i].split(' '); let pool = shuffle(words.map((w, k) => ({ w, k }))), g = 0; while (words.length > 1 && pool.map(x => x.w).join(' ') === sel[i] && g++ < 20) pool = shuffle(pool);
      let ans = [], tries = 0;
      const paint = () => {
        body().innerHTML = `${bar(i, sel.length)}<div class="gmMeta"><span>جملة ${N(i + 1)} من ${N(sel.length)}</span><span>✅ ${N(ok)}</span></div><div class="gmQ" style="font-size:16px">رتّب الكلمات لتكوّن الذكر أو الآية الصحيحة</div>
          <div class="gmAns" id="gmAns">${ans.length ? ans.map(x => `<button data-k="${x.k}">${E(x.w)}</button>`).join('') : '<span class="muted small">اضغط الكلمات بالترتيب</span>'}</div>
          <div class="gmWords">${pool.filter(x => !ans.some(a => a.k === x.k)).map(x => `<button data-k="${x.k}">${E(x.w)}</button>`).join('')}</div>`;
        $$('.gmWords button').forEach(b => b.onclick = () => { ans.push(pool.find(x => x.k === +b.dataset.k)); snd('tick'); if (ans.length === words.length) check(); else paint(); });
        $$('#gmAns button').forEach(b => b.onclick = () => { ans = ans.filter(x => x.k !== +b.dataset.k); paint(); });
      };
      const check = () => {
        paint();
        if (ans.map(x => x.w).join(' ') === sel[i]) { if (!tries) ok++; $('#gmAns').classList.add('good'); snd('wird'); vib(30); later(() => { i++; round(); }, 1000); }
        else { tries++; $('#gmAns').classList.add('shake'); vib([60, 40, 60]); later(() => { ans = []; if (alive()) paint(); }, 750); }
      };
      paint();
    };
    round();
  }

  /* ---------- رتّب بالترتيب ---------- */
  function ordGame(ctx) {
    const sel = pick(D().ord, 5); let i = 0, pts = 0;
    const round = () => {
      if (!alive()) return; if (i >= sel.length) return ctx.finish(pts, 10, pts >= 9 ? 3 : pts >= 7 ? 2 : pts >= 4 ? 1 : 0);
      const [title, correct] = sel[i], items = shuffle(correct.map((t, k) => ({ t, k }))); let nxt = 0, mist = 0;
      body().innerHTML = `${bar(i, sel.length)}<div class="gmMeta"><span>مجموعة ${N(i + 1)} من ${N(sel.length)}</span><span>⭐ ${N(pts)}</span></div><div class="gmQ" style="font-size:17px">${E(title)}<br><span class="muted small">اضغط العناصر بالترتيب الصحيح</span></div>
        <div class="gmOrd">${items.map((x, k) => `<button data-k="${x.k}"><i></i>${E(x.t)}</button>`).join('')}</div>`;
      $$('.gmOrd button').forEach(b => b.onclick = () => {
        if (b.classList.contains('done')) return; const k = +b.dataset.k;
        if (k === nxt) { nxt++; b.classList.add('done'); $('i', b).textContent = N(nxt); snd('tick'); vib(12); if (nxt === correct.length) { pts += Math.max(0, 2 - mist); later(() => { i++; round(); }, 800); } }
        else { mist++; b.classList.add('bad'); vib([60, 40, 60]); later(() => b.classList.remove('bad'), 450); }
      });
    };
    round();
  }

  /* ---------- البحث عن الكلمة ---------- */
  function wsGame(ctx) {
    const n = 7, words = pick(D().ws, 1)[0], cells = Array(n * n).fill(''), LET = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
    const place = w => {
      for (let t = 0; t < 300; t++) {
        const h = Math.random() < .55, r = Math.floor(Math.random() * (h ? n : n - w.length + 1)), c = Math.floor(Math.random() * (h ? n - w.length + 1 : n)), idx = [];
        for (let k = 0; k < w.length; k++) idx.push(h ? r * n + c + k : (r + k) * n + c);
        if (idx.every((x, k) => !cells[x] || cells[x] === w[k])) { idx.forEach((x, k) => cells[x] = w[k]); return true; }
      } return false;
    };
    words.slice().sort((a, b) => b.length - a.length).forEach(place);
    for (let k = 0; k < cells.length; k++) if (!cells[k]) cells[k] = LET[Math.floor(Math.random() * LET.length)];
    const found = {}; let start = -1; const t0 = Date.now();
    const paint = () => {
      body().innerHTML = `<div class="gmMeta"><span>اضغط أول حرف ثم آخر حرف من الكلمة</span><span>${N(Object.keys(found).length)}/${N(words.length)}</span></div>
        <div class="gmWl">${words.map(w => `<span class="${found[w] ? 'f' : ''}">${E(w)}</span>`).join('')}</div>
        <div class="gmWs" style="grid-template-columns:repeat(${n},1fr)">${cells.map((c, k) => `<button data-k="${k}" class="${start === k ? 'st' : ''} ${isF(k) ? 'fd' : ''}">${E(c)}</button>`).join('')}</div>`;
      $$('.gmWs button').forEach(b => b.onclick = () => tap(+b.dataset.k));
    };
    const fcells = {}; const isF = k => !!fcells[k];
    const tap = k => {
      if (start < 0) { start = k; snd('tick'); return paint(); }
      const r1 = Math.floor(start / n), c1 = start % n, r2 = Math.floor(k / n), c2 = k % n;
      let line = [];
      if (r1 === r2) { const a = Math.min(c1, c2), b = Math.max(c1, c2); for (let c = a; c <= b; c++) line.push(r1 * n + c); if (c1 > c2) line.reverse(); }
      else if (c1 === c2) { const a = Math.min(r1, r2), b = Math.max(r1, r2); for (let r = a; r <= b; r++) line.push(r * n + c1); if (r1 > r2) line.reverse(); }
      start = -1;
      if (line.length > 1) {
        const s = line.map(x => cells[x]).join(''), rs = line.slice().reverse().map(x => cells[x]).join(''), w = words.find(x => !found[x] && (x === s || x === rs));
        if (w) { found[w] = 1; line.forEach(x => fcells[x] = 1); snd('wird'); vib(25); }
        else vib(40);
      }
      paint();
      if (Object.keys(found).length === words.length) { const sec = Math.round((Date.now() - t0) / 1000); later(() => ctx.finish(words.length, words.length, sec <= 90 ? 3 : sec <= 150 ? 2 : 1, `الوقت: ${N(sec)} ثانية`), 600); }
    };
    paint();
  }

  /* ---------- اجمع الحسنات ---------- */
  function deedsGame(ctx) {
    let score = 0, left = 30, items = [], last = performance.now(), sp = 0, h = 0;
    body().innerHTML = `<div class="gmMeta"><span>اضغط الأعمال الصالحة وتجنّب السيئة</span><span>⏱️ <b id="gmT">${N(left)}</b></span></div><div class="gmArena" id="gmAr"><div class="gmScr" id="gmS">${N(0)}</div></div>`;
    const ar = $('#gmAr'); h = ar.clientHeight || 380;
    const spawn = () => {
      const bad = Math.random() < .28, src = D().deeds[bad ? 'bad' : 'good'], d = src[Math.floor(Math.random() * src.length)], w = ar.clientWidth || 300;
      const el = document.createElement('button'); el.className = 'gmFall ' + (bad ? 'bd' : 'gd'); el.innerHTML = `<span>${d[0]}</span><small>${E(d[1])}</small>`;
      const o = { el, x: 8 + Math.random() * (w - 90), y: -70, v: 90 + Math.random() * 90 + (30 - left) * 3, bad }; items.push(o);
      el.style.transform = `translate(${o.x}px,${o.y}px)`; ar.appendChild(el);
      el.onpointerdown = ev => { ev.preventDefault(); if (o.dead) return; o.dead = 1; el.classList.add('pop'); if (bad) { score = Math.max(0, score - 2); vib([50, 30, 50]); snd('tick'); fl('-٢', o, '#d9534f'); } else { score++; snd('tick'); vib(10); fl('+١', o, '#2e9d6a'); } $('#gmS').textContent = N(score); later(() => el.remove(), 220); };
    };
    const fl = (t, o, c) => { const f = document.createElement('div'); f.className = 'gmFl'; f.textContent = t; f.style.cssText = `transform:translate(${o.x + 20}px,${o.y}px);color:${c}`; ar.appendChild(f); later(() => f.remove(), 700); };
    const loop = now => {
      if (!alive()) return; const dt = Math.min(.05, (now - last) / 1000); last = now; sp += dt;
      if (sp > Math.max(.45, .8 - (30 - left) * .01)) { sp = 0; spawn(); }
      items = items.filter(o => { if (o.dead) return false; o.y += o.v * dt; o.el.style.transform = `translate(${o.x}px,${o.y}px)`; if (o.y > h) { o.el.remove(); return false; } return true; });
      T.raf = requestAnimationFrame(loop);
    };
    T.raf = requestAnimationFrame(loop);
    T.ints.push(setInterval(() => { left--; const t = $('#gmT'); if (t) t.textContent = N(left); if (left <= 0) { clean(); ctx.finish(score, Math.max(30, score), score >= 26 ? 3 : score >= 16 ? 2 : score >= 8 ? 1 : 0, 'عدد الحسنات التي جمعتها'); } }, 1000));
  }

  /* ---------- مكية أم مدنية ---------- */
  function mkGame(ctx) {
    const sel = pick(D().mk, 12); let i = 0, ok = 0, lock = false;
    const show = () => {
      if (!alive()) return; if (i >= sel.length) return ctx.finish(ok, sel.length, ok >= 11 ? 3 : ok >= 9 ? 2 : ok >= 7 ? 1 : 0);
      const it = sel[i]; lock = false;
      body().innerHTML = `${bar(i, sel.length)}<div class="gmMeta"><span>سورة ${N(i + 1)} من ${N(sel.length)}</span><span>✅ ${N(ok)}</span></div><div class="gmQ gmSur">سورة<br><b>${E(it[0])}</b></div>
        <div class="gmTF"><button data-v="1" class="t">🕋 مكية</button><button data-v="0" class="f">🕌 مدنية</button></div>`;
      $$('.gmTF button').forEach(btn => btn.onclick = () => {
        if (lock) return; lock = true; const good = (+btn.dataset.v) === it[1];
        if (good) { ok++; btn.classList.add('ok'); snd('tick'); vib(15); } else { btn.classList.add('bad'); vib([60, 40, 60]); }
        later(() => { i++; show(); }, 650);
      });
    };
    show();
  }

  /* ---------- سباق التسبيح ---------- */
  function tasbihGame(ctx) {
    let n = 0, left = 15, started = false;
    body().innerHTML = `<div class="gmMeta"><span>اضغط بأسرع ما تستطيع وقل: سبحان الله</span><span>⏱️ <b id="gmT">${N(left)}</b></span></div><div class="gmQ" style="font-size:17px">سبحان الله وبحمده 📿</div>
      <button class="gmTap" id="gmTap"><b id="gmN">${N(0)}</b><small>اضغط للبدء</small></button>`;
    $('#gmTap').onpointerdown = e => {
      e.preventDefault(); if (left <= 0) return; n++; $('#gmN').textContent = N(n); snd('tick'); vib(8);
      if (!started) { started = true; $('#gmTap small').textContent = 'استمر!'; T.ints.push(setInterval(() => { left--; const t = $('#gmT'); if (t) t.textContent = N(left); if (left <= 0) { clean(); ctx.finish(n, Math.max(80, n), n >= 65 ? 3 : n >= 45 ? 2 : n >= 25 ? 1 : 0, 'عدد التسبيحات في ١٥ ثانية'); } }, 1000)); }
    };
  }

  /* ---------- قائمة الألعاب ---------- */
  const mk = (id, ic, n, d, cat, c1, c2, run) => ({ id, ic, n, d, cat, c1, c2, run });
  const GAMES = [
    mk('prophets', '🕊️', 'الأنبياء', 'اختبر معلوماتك عن قصص الأنبياء عليهم السلام (٨ أسئلة).', 'q', '#2ea67a', '#0f6b50', quizGame('prophets')),
    mk('arkan', '🕌', 'الأركان', 'أركان الإسلام والإيمان والملائكة والكتب.', 'q', '#26a69a', '#00695c', quizGame('arkan')),
    mk('seera', '📜', 'السيرة', 'محطات من حياة النبي محمد ﷺ.', 'q', '#d4a24c', '#8c5a14', quizGame('seera')),
    mk('sahaba', '👥', 'الصحابة', 'تعرّف على الخلفاء والصحابة والصحابيات.', 'q', '#7e8fd9', '#3f4fa3', quizGame('sahaba')),
    mk('quran', '📖', 'القرآن', 'أسئلة عن السور والآيات والأجزاء.', 'q', '#43a047', '#1b5e20', quizGame('quran')),
    mk('salah', '🧼', 'الصلاة والوضوء', 'عدد الركعات وأذكار الصلاة وخطوات الوضوء.', 'q', '#29b6f6', '#0277bd', quizGame('salah')),
    mk('asma', '✨', 'الأسماء الحسنى', 'اختر المعنى الصحيح لاسم الله الحسنى.', 'q', '#f4b942', '#b97a00', asmaGame),
    mk('animals', '🐪', 'حيوانات القرآن', 'قصص الحيوانات والطيور التي ذُكرت في القرآن.', 'q', '#8d6e63', '#4e342e', quizGame('animals')),
    mk('tf', '✔️', 'صح أم خطأ', 'عشر عبارات: هل هي صحيحة أم خاطئة؟', 'q', '#66bb6a', '#2e7d32', tfGame),
    mk('speed', '⚡', 'تحدي السرعة', 'أجب عن أكبر عدد من الأسئلة في دقيقة واحدة.', 'a', '#ff7043', '#d84315', speedGame),
    mk('who', '🕵️', 'مين أنا؟', 'خمّن الشخصية أو المكان من التلميحات. كلما قلّت التلميحات زادت نقاطك.', 'p', '#ab47bc', '#6a1b9a', whoGame),
    mk('verse', '🌙', 'كمّل الآية', 'اختر الكلمة التي تكمل الآية الكريمة.', 'p', '#5c6bc0', '#283593', completeGame('verse', 'qv')),
    mk('hadith', '💬', 'كمّل الحديث', 'اختر الكلمة التي تكمل الحديث أو الدعاء.', 'p', '#ec407a', '#ad1457', completeGame('hadith', 'qh')),
    mk('memo', '🃏', 'لعبة الذاكرة', 'اقلب البطاقات وطابق كل نبي بما يخصّه بأقل عدد من الحركات.', 'p', '#26c6da', '#00838f', memoryGame),
    mk('scr', '🔤', 'فك الحروف', 'رتّب الحروف لتكوّن كلمة إسلامية بمساعدة التلميح.', 'p', '#9ccc65', '#558b2f', scrGame),
    mk('sent', '🧩', 'رتّب الكلمات', 'رتّب كلمات الآية أو الذكر أو الحديث.', 'p', '#ffa726', '#e65100', sentGame),
    mk('ord', '🔢', 'رتّب بالترتيب', 'رتّب الصلوات والشهور والأحداث والخلفاء.', 'p', '#5d9cec', '#1e5fb4', ordGame),
    mk('search', '🔍', 'البحث عن الكلمة', 'ابحث عن الكلمات المخبّأة أفقياً ورأسياً.', 'p', '#4db6ac', '#00796b', wsGame),
    mk('deeds', '⭐', 'اجمع الحسنات', 'اضغط الأعمال الصالحة المتساقطة وتجنّب السيئة.', 'a', '#ffca28', '#f57f17', deedsGame),
    mk('mk', '🕋', 'مكية أم مدنية', 'هل نزلت هذه السورة في مكة أم المدينة؟', 'q', '#8bc34a', '#33691e', mkGame),
    mk('tasbih', '📿', 'سباق التسبيح', 'كم تسبيحة تقولها في ١٥ ثانية؟', 'a', '#ef5350', '#b71c1c', tasbihGame)
  ];
  SL.GAMES = GAMES;

  /* ---------- شاشة الألعاب (تظهر في الرئيسية كشاشة هاتف) ---------- */
  SL.gamesHome = () => {
    const st = stats(), tp = todayPts();
    const played = GAMES.filter(g => { const z = SL.actGet()['g_' + g.id]; return z && z.done; }).length;
    const app = g => { const s = st[g.id], z = SL.actGet()['g_' + g.id], star = s && s.stars ? '⭐'.repeat(s.stars) : '';
      return `<button class="gmApp" data-act="gmOpen" data-g="${g.id}"><span class="ic" style="background:linear-gradient(145deg,${g.c1},${g.c2})">${g.ic}${z && z.done ? '<i class="ck">✓</i>' : ''}</span><span class="nm">${E(g.n)}</span><span class="stz">${star || '&nbsp;'}</span></button>`; };
    const dock = [['📖', 'الورد', 'wird'], ['🕌', 'العبادة', 'worship'], ['🎬', 'فيديوهات', 'videos'], ['🏆', 'الشرف', 'honor']];
    return `<div class="gmPhone"><div class="gmSt"><b>🎮 ألعاب أشبال الفجر</b><span>اليوم ${N(tp)}/${N(CAP)} نقطة · لعبت ${N(played)}</span></div>
      <div class="gmGrid">${GAMES.map(app).join('')}</div>
      <div class="gmDock">${dock.map(d => `<button data-act="tab" data-t="${d[2]}"><span>${d[0]}</span><small>${d[1]}</small></button>`).join('')}</div></div>`;
  };
})(window.SL);
