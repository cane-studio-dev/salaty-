/* صلاتي — غرفة الشغل: مكتب ثلاثي الأبعاد بموظفين افتراضيين (ردود معتمدة + مراقبة نشاط الطلاب) يعملون أثناء فتح تطبيق الإدارة العليا */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isSuper = () => !!SL.me && SL.me.role === 'super' && !SL.demo;
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem('salaty.o.' + k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem('salaty.o.' + k, JSON.stringify(v)); } catch (e) { } };
  const BY = 'فريق الأشبال (رد آلي)';
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ================= المكتبة والإعدادات ================= */
  const DEF = {
    thanks: ['وإياكم بارك الله فيكم، ونفع بكم 💚', 'جزاكم الله خيرًا، نسعد بكم دائمًا في أشبال الفجر 🌅', 'الله يبارك فيكم ويثبّتكم على الخير 🤍', 'شكرًا لكلماتكم الطيبة، هي وقود لنا! ✨'],
    mile: 'ما شاء الله يا {name}! 🎉 أتممتَ {n} يومًا متصلًا من صلاة الفجر. ثبّتك الله وزادك من فضله 🌅',
    nudge: 'يا {name}، نفتقدك في الفجر 🌅 عُد إلينا اليوم بإذن الله، وستجد شجرتك تنتظرك 🌳',
    qa: ['وضوء، صلاة => لا تصحّ الصلاة بغير وضوء، فالوضوء شرط من شروط صحة الصلاة.', 'ركعات، فجر => صلاة الفجر ركعتان، وقبلها سنة الفجر ركعتان خفيفتان.', 'كم، صلوات => الصلوات المفروضة في اليوم والليلة خمس: الفجر والظهر والعصر والمغرب والعشاء.']
  };
  const SK = ['#f3cfa8', '#e5b588', '#c98f5e', '#a8693d'], HC = ['#1c130e', '#3a2416', '#5a3a20', '#262626'], SH = ['#2f80ed', '#e0533d', '#27ae60', '#8e44ad', '#f2994a', '#16a085', '#34495e', '#d63384', '#c0392b', '#2d9cdb'];
  const rnd = (g) => ({ g, sk: pick(SK), hc: pick(HC), sh: pick(SH), hj: g === 'f' && Math.random() < .65 ? 1 : 0 });
  const TYPES = {
    thanks: { e: '💌', n: 'موظف الشكر والتحية', d: 'يرد على رسائل الشكر والدعاء من ردودك الجاهزة', job: 'thanks' },
    qa: { e: '❓', n: 'موظف الأسئلة المعتمدة', d: 'يجيب فقط الأسئلة المطابقة لإجاباتك المعتمدة، والباقي للمدرس', job: 'qa' },
    mile: { e: '🎉', n: 'موظف التهنئة', d: 'يهنّئ الطالب عند ٧ و١٤ و٣٠ و٤٠ يوم فجر متصل', job: 'mile' },
    watch: { e: '👀', n: 'مراقب الغياب', d: 'يرصد من غاب عن الفجر عدد أيام تحدّدها ويجهّز تذكيرًا', job: 'rep', p: 'days' },
    nofajr: { e: '🌅', n: 'مراقب فجر اليوم', d: 'يرصد من لم يسجّل الفجر اليوم حتى الآن', job: 'rep' },
    quiet: { e: '😴', n: 'مراقب الخاملين', d: 'يرصد الطلاب بلا أي نشاط خلال عدد أيام تحدّده', job: 'rep', p: 'days' },
    top: { e: '🏆', n: 'محلل المتصدرين', d: 'يجلب أعلى ٥ طلاب في الفجر هذا الشهر', job: 'rep' },
    student: { e: '🔎', n: 'متابع طلاب محدّدين', d: 'تحدّد أسماء طلاب ويجلب لك نشاط كل واحد اليوم', job: 'rep', p: 'sel' },
    stat: { e: '📊', n: 'محلل الإحصاءات', d: 'يحدّث أرقام اليوم على لوحة الغرفة', job: 'stat' }
  };
  const DEFW = [
    { id: 'w_amina', name: 'أمينة', type: 'thanks', look: { g: 'f', sk: SK[0], hc: HC[1], sh: SH[1], hj: 1 } },
    { id: 'w_omar', name: 'عمر', type: 'qa', look: { g: 'm', sk: SK[1], hc: HC[0], sh: SH[0], hj: 0 } },
    { id: 'w_hoda', name: 'هدى', type: 'mile', look: { g: 'f', sk: SK[2], hc: HC[2], sh: SH[3], hj: 1 } },
    { id: 'w_karim', name: 'كريم', type: 'watch', params: { days: 3 }, look: { g: 'm', sk: SK[0], hc: HC[2], sh: SH[5], hj: 0 } },
    { id: 'w_salma', name: 'سلمى', type: 'stat', look: { g: 'f', sk: SK[1], hc: HC[3], sh: SH[4], hj: 0 } }
  ];
  const botCfg = () => ((SL.cache.settings || {}).bot) || {};
  const cfg = () => { const b = botCfg(); return { on: b.on !== false, off: b.off || {}, workers: (b.workers && b.workers.length) ? b.workers : DEFW, thanks: (b.thanks && b.thanks.length) ? b.thanks : DEF.thanks, mile: b.mile || DEF.mile, nudge: b.nudge || DEF.nudge, qa: (b.qa && b.qa.length) ? b.qa : DEF.qa }; };
  const saveCfg = patch => { const b = Object.assign({}, botCfg(), patch); SL.queue('settings', 'app', { bot: b }, { merge: true }); SL.cache.settings = Object.assign({}, SL.cache.settings || {}, { bot: b }); };

  /* ================= حالة الموظفين والسجلّ ================= */
  const ST = {}, REP = {}, LOG = lsGet('log', []), done = lsGet('done', {});
  const st = id => ST[id] || (ST[id] = { done: lsGet('cnt_' + id, 0), until: 0, bub: '', info: '', x: 0, y: 0, mode: 'sit', path: null, pt: 0, wait: 0, next: Date.now() + 8000 + Math.random() * 20000 });
  const mark = id => { done[id] = 1; const k = Object.keys(done); if (k.length > 800) k.slice(0, 300).forEach(x => delete done[x]); lsSet('done', done); };
  const work = (w, bub, ms = 5200, count = true) => { const s = st(w.id); s.until = Date.now() + ms; s.bub = bub; if (count) { s.done++; lsSet('cnt_' + w.id, s.done); } LOG.unshift({ ts: Date.now(), w: w.name, e: TYPES[w.type].e, t: bub }); LOG.length = Math.min(LOG.length, 40); lsSet('log', LOG); };
  const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();
  const THX = /(شكرا|جزاكم الله|جزاك الله|بارك الله|ماشاء الله|ما شاء الله|تسلم|يكرمكم|الله يكرم|الله يبارك|ربنا يبارك|ربنا يكرم|ممتن)/;

  /* ================= بيانات الطلاب ================= */
  const students = () => (SL.cache.users || []).filter(u => u.role === 'student' && u.sid);
  const fajrMap = () => { const m = {}; Object.keys(SL.cache.daysAll || {}).forEach(k => { const d = SL.cache.daysAll[k]; if (d && d.sid && d.p && d.p.fajr) (m[d.sid] = m[d.sid] || new Set()).add(d.date); }); return m; };
  const anyMap = () => { const m = {}; Object.keys(SL.cache.daysAll || {}).forEach(k => { const d = SL.cache.daysAll[k]; if (d && d.sid && d.p && Object.keys(d.p).length) (m[d.sid] = m[d.sid] || new Set()).add(d.date); }); return m; };
  const dAgo = i => { const d = new Date(); d.setDate(d.getDate() - i); return SL.dkey(d); };
  const streakOf = set => { let s = 0; const d = new Date(); if (!set.has(SL.dkey(d))) d.setDate(d.getDate() - 1); while (set.has(SL.dkey(d))) { s++; d.setDate(d.getDate() - 1); } return s; };
  const absent = n => { const fm = fajrMap(), rec = [], bef = []; for (let i = 0; i < n; i++) rec.push(dAgo(i)); for (let i = n; i < n + 14; i++) bef.push(dAgo(i)); return students().filter(u => { const s = fm[u.sid]; return s && bef.some(d => s.has(d)) && !rec.some(d => s.has(d)); }); };
  const stats = () => { const t = SL.dkey(), D = SL.cache.daysAll || {}; let f = 0, act = 0; Object.keys(D).forEach(k => { const d = D[k]; if (d && d.date === t) { act++; if (d.p && d.p.fajr) f++; } }); return { f, act, total: students().length }; };
  const nm = u => u.name.split(' ').slice(0, 2).join(' ');
  const REPORTS = {
    watch: (w) => { const n = +(w.params || {}).days || 3, a = absent(n); return { head: a.length ? `${N(a.length)} غائب ${N(n)} أيام+` : 'الكل حاضر 👏', title: `غابوا عن الفجر ${N(n)} أيام فأكثر`, lines: a.map(nm), sids: a.map(u => u.sid) }; },
    nofajr: () => { const fm = fajrMap(), t = SL.dkey(), a = students().filter(u => !(fm[u.sid] && fm[u.sid].has(t))); return { head: `${N(a.length)} لم يسجّلوا الفجر`, title: 'لم يسجّلوا فجر اليوم بعد', lines: a.map(nm), sids: a.map(u => u.sid) }; },
    quiet: (w) => { const n = +(w.params || {}).days || 7, am = anyMap(), rec = []; for (let i = 0; i < n; i++) rec.push(dAgo(i)); const a = students().filter(u => !(am[u.sid] && rec.some(d => am[u.sid].has(d)))); return { head: `${N(a.length)} بلا نشاط`, title: `بلا أي نشاط منذ ${N(n)} أيام`, lines: a.map(nm), sids: a.map(u => u.sid) }; },
    top: () => { const fm = fajrMap(), ym = SL.dkey().slice(0, 7), c = students().map(u => ({ u, n: fm[u.sid] ? [...fm[u.sid]].filter(d => d.startsWith(ym)).length : 0 })).sort((a, b) => b.n - a.n).slice(0, 5); return { head: c[0] && c[0].n ? `الأول: ${nm(c[0].u)}` : 'لا بيانات', title: 'أعلى ٥ في الفجر هذا الشهر', lines: c.map((x, i) => `${N(i + 1)}. ${nm(x.u)} — ${N(x.n)} يوم`), sids: [] }; },
    student: (w) => { const sel = (w.params || {}).sel || [], fm = fajrMap(), am = anyMap(), t = SL.dkey(), us = students().filter(u => sel.includes(u.sid)); return { head: `${N(us.length)} طلاب تحت المتابعة`, title: 'نشاط الطلاب المتابَعين', lines: us.map(u => `${nm(u)}: ${fm[u.sid] && fm[u.sid].has(t) ? '✅ الفجر' : '❌ لم يُسجَّل'} · متصل ${N(fm[u.sid] ? streakOf(fm[u.sid]) : 0)} يوم · ${am[u.sid] && am[u.sid].has(t) ? 'نشط اليوم' : 'لا نشاط اليوم'}`), sids: us.map(u => u.sid) }; }
  };
  /* ================= مهام الموظفين ================= */
  const JOBS = {
    thanks: (w, c) => {
      const ms = (SL.cache.staffMsgs || []), now = Date.now(); let n = 0;
      ms.filter(m => m.to === 'staff' && m.from && m.from !== 'staff' && !done['t_' + m.id] && now - m.ts < 3 * 864e5).sort((a, b) => a.ts - b.ts).forEach(m => {
        if (n >= 2) return; mark('t_' + m.id);
        if (m.text.length > 90 || /[؟?]/.test(m.text) || !THX.test(norm(m.text).replace(/ه\b/g, 'ة'))) return;
        if (ms.some(x => x.to === m.from && x.from === 'staff' && x.ts > m.ts)) return;
        SL.queue('messages', 'auto_' + m.id, { from: 'staff', fromName: BY, to: m.from, text: pick(c.thanks), ts: Date.now(), auto: true }, { merge: false });
        work(w, `رددتُ على ${m.fromName || 'طالب'} 💌`); n++;
      });
    },
    qa: (w, c) => {
      const lib = c.qa.map(l => { const i = l.indexOf('=>'); return i < 0 ? null : { k: l.slice(0, i).split(/[،,]/).map(norm).filter(Boolean), a: l.slice(i + 2).trim() }; }).filter(x => x && x.k.length && x.a); let n = 0;
      (SL.cache.qa || []).filter(r => !r.a && !done['q_' + r.id]).sort((a, b) => a.ts - b.ts).forEach(r => {
        if (n >= 2) return; mark('q_' + r.id); const t = norm(r.q), hit = lib.find(x => x.k.every(k => t.includes(k)));
        if (hit) { const rec = { a: hit.a.slice(0, 500), at: Date.now(), by: BY, pub: false, auto: true }; SL.queue('qa', r.id, rec, { merge: true }); Object.assign(r, rec); work(w, `أجبتُ سؤال ${r.name || 'طالب'} ✅`); }
        else work(w, `سؤال ${r.name || 'طالب'} — حوّلته للمدرس 👆`, 6000, false);
        n++;
      });
    },
    mile: (w, c) => {
      const fm = fajrMap(), us = {}; students().forEach(u => { us[u.sid] = u; }); let n = 0;
      Object.keys(fm).forEach(sid => {
        if (n >= 2 || !us[sid]) return; const s = streakOf(fm[sid]), ms = [7, 14, 21, 30, 40, 60, 100].filter(x => s >= x).pop(); if (!ms) return; const id = 'auto_ms_' + sid + '_' + ms; if (done[id]) return; mark(id);
        SL.queue('messages', id, { from: 'staff', fromName: BY, to: sid, text: c.mile.replace('{name}', us[sid].name.split(' ')[0]).replace('{n}', N(ms)), ts: Date.now(), auto: true }, { merge: false });
        work(w, `هنّأتُ ${us[sid].name.split(' ')[0]} بـ ${N(ms)} يوم 🎉`); n++;
      });
    },
    rep: (w) => {
      const s = st(w.id), now = Date.now(); if (REP[w.id] && now - REP[w.id].at < 20000) return;
      const r = REPORTS[w.type](w); const old = REP[w.id]; REP[w.id] = Object.assign(r, { at: now }); s.info = r.head;
      if (!old || old.head !== r.head) work(w, `تقرير جديد: ${r.head} 📋`, 6000, !!old);
    },
    stat: (w) => { const s = st(w.id), x = stats(); s.info = `فجر اليوم ${N(x.f)} · نشطون ${N(x.act)}`; if (s.lastF !== x.f) { s.lastF = x.f; work(w, `${N(x.f)} طالب صلّى الفجر اليوم 📊`, 4500, false); } }
  };
  let busy = false;
  const tick = () => {
    if (busy || !isSuper()) return; busy = true;
    try { const c = cfg(); if (c.on) c.workers.forEach(w => { if (!c.off[w.id] && TYPES[w.type]) { try { JOBS[TYPES[w.type].job](w, c); } catch (e) { console.warn('office', w.id, e); } } }); } finally { busy = false; }
    paintDom();
  };
  /* ================= الإجراءات ================= */
  const OF = { type: null, sel: [], q: '', edit: null, look: null, zoom: false };
  SL.act.ofMaster = () => { const c = cfg(); saveCfg({ on: !c.on }); SL.render(true); };
  SL.act.ofZoom = () => { OF.zoom = !OF.zoom; const b = $('.ofcv'); if (b) b.classList.toggle('zm', OF.zoom); };
  SL.act.ofWk = el => { ui.close(); const c = cfg(), o = Object.assign({}, c.off); if (o[el.dataset.w]) delete o[el.dataset.w]; else o[el.dataset.w] = 1; saveCfg({ off: o }); SL.render(true); };
  SL.act.ofRun = el => { ui.close(); const c = cfg(), w = c.workers.find(x => x.id === el.dataset.w); if (!w) return; if (REP[w.id]) REP[w.id].at = 0; try { JOBS[TYPES[w.type].job](w, c); } catch (e) { } work(w, 'جارٍ العمل الآن… 🔄', 3000, false); paintDom(); };
  SL.act.ofFire = async el => { if (!await ui.confirm('فصل هذا الموظف؟', 'فصل', true)) return; ui.close(); const c = cfg(); saveCfg({ workers: c.workers.filter(w => w.id !== el.dataset.w) }); SL.render(true); };
  SL.act.ofNudge = async el => {
    const c = cfg(), w = c.workers.find(x => x.id === el.dataset.w), r = w && REP[w.id]; if (!r || !r.sids.length) return ui.toast('لا يوجد من يُذكَّر');
    if (!await ui.confirm(`إرسال تذكير لطيف إلى ${N(Math.min(40, r.sids.length))} طالب؟`, 'إرسال')) return; const us = {}; students().forEach(u => us[u.sid] = u);
    r.sids.slice(0, 40).forEach(sid => us[sid] && SL.queue('messages', SL.uid(), { from: 'staff', fromName: BY, to: sid, text: c.nudge.replace('{name}', us[sid].name.split(' ')[0]), ts: Date.now(), auto: true }, { merge: false }));
    work(w, `أرسلتُ تذكيرًا لـ ${N(Math.min(40, r.sids.length))} طالب 📣`, 6000, false); ui.toast('تم الإرسال ✓');
  };
  SL.act.ofSave = () => {
    const ls = id => (($('#' + id) || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean);
    saveCfg({ thanks: ls('ofTh').slice(0, 30), mile: (($('#ofMi') || {}).value || '').trim() || DEF.mile, nudge: (($('#ofNu') || {}).value || '').trim() || DEF.nudge, qa: ls('ofQa').slice(0, 60) }); ui.toast('تم حفظ ردود الفريق ✓'); SL.render(true);
  };
  /* ---- توظيف / تعديل ---- */
  const faceHtml = look => `<canvas id="ofFace" width="120" height="120" style="width:84px;height:84px;border-radius:50%;background:linear-gradient(#cfe6ff,#fff)"></canvas>`;
  const drawFace = () => { const c = $('#ofFace'); if (!c || !OF.look) return; const x = c.getContext('2d'); x.clearRect(0, 0, 120, 120); x.save(); x.translate(60, 112); x.scale(2.1, 2.1); person(x, OF.look, { mode: 'stand', t: 0 }); x.restore(); };
  SL.act.ofHire = () => { OF.edit = null; ui.sheet(`<h2 style="margin:0 0 8px;font-size:18px;text-align:center">➕ توظيف موظف جديد</h2><div class="col">${Object.keys(TYPES).map(k => `<button class="btn sec" style="text-align:right;display:block" data-act="ofType" data-k="${k}"><b>${TYPES[k].e} ${TYPES[k].n}</b><div class="small muted" style="font-weight:500;white-space:normal">${TYPES[k].d}</div></button>`).join('')}</div><button class="btn sec block" style="margin-top:8px" data-act="closeSheet">إلغاء</button>`); };
  SL.act.ofType = el => { OF.type = el.dataset.k; OF.edit = null; const g = Math.random() < .5 ? 'f' : 'm'; OF.look = rnd(g); OF.sel = []; OF.q = ''; form(); };
  const NAMES = { m: ['محمود', 'ياسين', 'طارق', 'إيهاب', 'مصطفى', 'هشام', 'أنس', 'خالد'], f: ['نورهان', 'منى', 'دينا', 'ريم', 'ياسمين', 'سارة', 'آية', 'رحمة'] };
  const form = () => {
    const t = TYPES[OF.type], w = OF.edit, p = (w && w.params) || {}, name = ($('#ofNm') || {}).value || (w ? w.name : pick(NAMES[OF.look.g]));
    const stu = t.p === 'sel' ? `<div class="row" style="gap:6px"><input type="text" id="ofQ" class="grow" placeholder="ابحث باسم الطالب" value="${E(OF.q)}"><button class="btn sm" data-act="ofFind">بحث</button></div><div style="max-height:30vh;overflow:auto">${students().filter(u => !OF.q || u.name.includes(OF.q)).slice(0, 40).map(u => `<label class="row" style="gap:8px;padding:5px 2px;border-bottom:1px dashed var(--border)"><input type="checkbox" ${OF.sel.includes(u.sid) ? 'checked' : ''} data-act="ofPick" data-s="${E(u.sid)}"> ${E(u.name)}</label>`).join('') || '<div class="muted small">لا نتائج</div>'}</div><div class="small muted">المختارون: ${N(OF.sel.length)}</div>` : '';
    ui.sheet(`<h2 style="margin:0 0 6px;font-size:17px;text-align:center">${w ? 'تعديل' : 'توظيف'} — ${t.e} ${t.n}</h2><div class="center">${faceHtml()}<div><button class="btn sm sec" data-act="ofLook">🎲 شكل جديد</button> <button class="btn sm sec" data-act="ofGender">${OF.look.g === 'f' ? '👩 → 👨' : '👨 → 👩'}</button></div></div><div class="col" style="margin-top:8px"><label class="small">اسم الموظف</label><input type="text" id="ofNm" maxlength="20" value="${E(name)}">${t.p === 'days' ? `<label class="small">عدد الأيام</label><input type="number" id="ofDays" min="1" max="30" value="${+p.days || (OF.type === 'quiet' ? 7 : 3)}">` : ''}${stu}<button class="btn" data-act="ofConfirm">${w ? 'حفظ' : 'توظيف'}</button><button class="btn sec" data-act="closeSheet">إلغاء</button></div>`);
    setTimeout(drawFace, 30);
  };
  SL.act.ofLook = () => { OF.look = rnd(OF.look.g); keepForm(); };
  SL.act.ofGender = () => { OF.look = rnd(OF.look.g === 'f' ? 'm' : 'f'); const e = $('#ofNm'); if (e) e.value = pick(NAMES[OF.look.g]); keepForm(); };
  const keepForm = () => { const n = ($('#ofNm') || {}).value, d = ($('#ofDays') || {}).value; form(); if ($('#ofNm') && n) $('#ofNm').value = n; if ($('#ofDays') && d) $('#ofDays').value = d; };
  SL.act.ofFind = () => { OF.q = (($('#ofQ') || {}).value || '').trim(); keepForm(); };
  SL.act.ofPick = el => { const s = el.dataset.s, i = OF.sel.indexOf(s); if (i < 0) OF.sel.push(s); else OF.sel.splice(i, 1); };
  SL.act.ofConfirm = () => {
    const c = cfg(), t = TYPES[OF.type], name = (($('#ofNm') || {}).value || '').trim().slice(0, 20); if (!name) return ui.toast('اكتب اسم الموظف');
    const params = {}; if (t.p === 'days') params.days = Math.max(1, Math.min(30, +(($('#ofDays') || {}).value) || 3)); if (t.p === 'sel') { if (!OF.sel.length) return ui.toast('اختر طالبًا واحدًا على الأقل'); params.sel = OF.sel.slice(); }
    let list = c.workers.slice();
    if (OF.edit) list = list.map(w => w.id === OF.edit.id ? Object.assign({}, w, { name, look: OF.look, params }) : w);
    else { if (list.length >= 12) return ui.toast('الغرفة ممتلئة (١٢ موظفًا)'); list.push({ id: 'w' + Date.now().toString(36), name, type: OF.type, look: OF.look, params }); }
    saveCfg({ workers: list }); ui.close(); ui.toast(OF.edit ? 'تم الحفظ ✓' : `تم توظيف ${name} 🎉`); SL.render(true);
  };
  SL.act.ofEdit = el => { const w = cfg().workers.find(x => x.id === el.dataset.w); if (!w) return; OF.edit = w; OF.type = w.type; OF.look = Object.assign({}, w.look); OF.sel = ((w.params || {}).sel || []).slice(); OF.q = ''; form(); };
  const openWorker = w => {
    const c = cfg(), s = st(w.id), t = TYPES[w.type], r = REP[w.id], off = c.off[w.id] || !c.on; OF.look = w.look;
    ui.sheet(`<div class="center"><canvas id="ofFace" width="120" height="120" style="width:84px;height:84px;border-radius:50%;background:linear-gradient(#cfe6ff,#fff)"></canvas><h2 style="margin:6px 0 0;font-size:19px">${E(w.name)}</h2><div class="muted small">${t.e} ${t.n} · أنجز ${N(s.done)} مهمة</div></div>
      <div class="card" style="margin-top:8px;padding:10px"><div class="small muted">${t.d}</div>${r ? `<h3 style="margin:8px 0 4px;font-size:15px">📋 ${E(r.title)}</h3><div style="max-height:30vh;overflow:auto;line-height:1.9;font-size:14px">${r.lines.map(l => `<div>• ${E(l)}</div>`).join('') || '<div class="muted">لا أحد 👏</div>'}</div>` : ''}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm grow" data-act="ofRun" data-w="${w.id}">🔄 شغّل الآن</button>${r && r.sids.length ? `<button class="btn sm grow" data-act="ofNudge" data-w="${w.id}">📣 تذكير لهم</button>` : ''}<button class="btn sm sec grow" data-act="ofWk" data-w="${w.id}">${off ? '▶️ تشغيل' : '⏸ إيقاف'}</button></div>
      <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm sec grow" data-act="ofEdit" data-w="${w.id}">✏️ تعديل</button><button class="btn sm sec grow" data-act="ofFire" data-w="${w.id}">🗑️ فصل</button><button class="btn sm sec grow" data-act="closeSheet">إغلاق</button></div>`);
    setTimeout(drawFace, 30);
  };

  /* ================= رسم المكتب (ثلاثي الأبعاد إيزومتري) ================= */
  const TW = 84, TH = 42, COLS = 8, ROWS = 7, CW = 670, CH = 525, OX = 7 * 42 + 20, OY = 170, WH = 150;
  const iso = (gx, gy, z = 0) => [OX + (gx - gy) * TW / 2, OY + (gx + gy) * TH / 2 - z];
  const poly = (x, pts, fill, stroke) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1; x.stroke(); } };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const box = (x, gx, gy, w, d, h, z0, col) => { const z1 = z0 + h; poly(x, [iso(gx, gy, z1), iso(gx + w, gy, z1), iso(gx + w, gy + d, z1), iso(gx, gy + d, z1)], shade(col, 1.08)); poly(x, [iso(gx, gy + d, z1), iso(gx + w, gy + d, z1), iso(gx + w, gy + d, z0), iso(gx, gy + d, z0)], shade(col, .82)); poly(x, [iso(gx + w, gy, z1), iso(gx + w, gy + d, z1), iso(gx + w, gy + d, z0), iso(gx + w, gy, z0)], shade(col, .62)); };
  const wallT = (x, side, fn) => { x.save(); const u = 1 / 42; if (side === 'A') x.transform(TW / 2 * u, TH / 2 * u, 0, -1, OX, OY); else x.transform(-TW / 2 * u, TH / 2 * u, 0, -1, OX, OY); fn(); x.restore(); };
  const bg = document.createElement('canvas');
  const drawBg = () => {
    bg.width = CW; bg.height = CH; const x = bg.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, CH); sky.addColorStop(0, '#0b1220'); sky.addColorStop(1, '#101a2c'); x.fillStyle = sky; x.fillRect(0, 0, CW, CH);
    for (let gx = 0; gx < COLS; gx++) for (let gy = 0; gy < ROWS; gy++) poly(x, [iso(gx, gy), iso(gx + 1, gy), iso(gx + 1, gy + 1), iso(gx, gy + 1)], (gx + gy) % 2 ? '#d5dbe5' : '#c6cedb');
    [1.0, 2.85, 4.7].forEach(r => poly(x, [iso(.2, r - .9), iso(COLS - .2, r - .9), iso(COLS - .2, r + 1.0), iso(.2, r + 1.0)], 'rgba(30,120,140,.28)'));
    poly(x, [iso(0, 0), iso(COLS, 0), iso(COLS, 0, WH), iso(0, 0, WH)], '#e7ecf3'); poly(x, [iso(0, 0), iso(0, ROWS), iso(0, ROWS, WH), iso(0, 0, WH)], '#d3dae6');
    poly(x, [iso(0, 0), iso(COLS, 0), iso(COLS, 0, 14), iso(0, 0, 14)], '#aeb8c8'); poly(x, [iso(0, 0), iso(0, ROWS), iso(0, ROWS, 14), iso(0, 0, 14)], '#9aa6ba');
    // نوافذ
    wallT(x, 'A', () => { for (let i = 0; i < 4; i++) { const a = (.45 + i * 1.95) * 42, g = x.createLinearGradient(0, 40, 0, 125); g.addColorStop(0, '#8fd0ff'); g.addColorStop(1, '#e9f6ff'); x.fillStyle = g; x.fillRect(a, 40, 1.45 * 42, 90); x.strokeStyle = '#5b6b82'; x.lineWidth = 3; x.strokeRect(a, 40, 1.45 * 42, 90); x.beginPath(); x.moveTo(a + .725 * 42, 40); x.lineTo(a + .725 * 42, 130); x.stroke(); } });
    wallT(x, 'B', () => { for (let i = 0; i < 3; i++) { const a = (.4 + i * 2.2) * 42, g = x.createLinearGradient(0, 40, 0, 125); g.addColorStop(0, '#7cc3f6'); g.addColorStop(1, '#dff1ff'); x.fillStyle = g; x.fillRect(a, 40, 1.6 * 42, 90); x.strokeStyle = '#5b6b82'; x.lineWidth = 3; x.strokeRect(a, 40, 1.6 * 42, 90); x.beginPath(); x.moveTo(a + .8 * 42, 40); x.lineTo(a + .8 * 42, 130); x.stroke(); } });
    // ضوء النوافذ على الأرض
    x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 4; i++) poly(x, [iso(.45 + i * 1.95, 0), iso(1.9 + i * 1.95, 0), iso(3.2 + i * 1.95, 3.2), iso(1.75 + i * 1.95, 3.2)], 'rgba(255,255,255,.07)');
    // نبات + برّاد + ماكينة قهوة
    const plant = (gx, gy) => { box(x, gx, gy, .35, .35, 16, 0, '#9a5b34'); const [px, py] = iso(gx + .17, gy + .17, 18); [['#2f9e5a', 0, -16, 13], ['#3cbf6f', -9, -8, 11], ['#27874b', 9, -8, 11], ['#44c97a', 0, -26, 9]].forEach(l => { x.fillStyle = l[0]; x.beginPath(); x.arc(px + l[1], py + l[2], l[3], 0, 7); x.fill(); }); };
    plant(.15, 5.95); plant(7.4, 5.9); plant(.15, .25);
    box(x, 7.2, .35, .5, .5, 48, 0, '#f4f7fb'); const [cx, cy] = iso(7.45, .6, 60); x.fillStyle = '#5ac8fa'; x.beginPath(); x.ellipse(cx, cy, 11, 13, 0, 0, 7); x.fill();
    box(x, 7.25, 1.45, .45, .5, 40, 0, '#2b2f3a'); const [lx, ly] = iso(7.55, 2.0, 30); x.fillStyle = '#ff4d4d'; x.beginPath(); x.arc(lx, ly, 3, 0, 7); x.fill();
  };
  const drawWallLive = (x) => {
    const s = stats(), ab = absent(3).length;
    wallT(x, 'A', () => { const a = 3.1 * 42, b = 1.0 * 42; x.fillStyle = '#05140f'; x.fillRect(a, 48, 3.8 * 42, 80); x.strokeStyle = '#2b3a52'; x.lineWidth = 4; x.strokeRect(a, 48, 3.8 * 42, 80); x.textAlign = 'center'; x.fillStyle = '#5dffb0'; x.shadowColor = '#2cff98'; x.shadowBlur = 8;
      [[s.f, 'صلّوا الفجر'], [s.act, 'نشطون'], [s.total, 'مسجَّلون'], [ab, 'غائبون']].forEach((v, i) => { const cx = a + (i + .5) * (3.8 * 42 / 4); x.font = 'bold 26px monospace'; x.fillText(String(v[0]), cx, 86); x.font = '12px Tajawal,sans-serif'; x.direction = 'rtl'; x.fillText(v[1], cx, 106); }); x.shadowBlur = 0; });
    wallT(x, 'B', () => { const cx = 3.3 * 42, cy = 92, r = 26, d = new Date(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#334'; x.lineWidth = 4; x.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6)); x.lineTo(cx + Math.sin(a) * (r - 2), cy - Math.cos(a) * (r - 2)); x.lineWidth = 2; x.stroke(); }
      const hand = (a, l, w) => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); x.lineWidth = w; x.strokeStyle = '#223'; x.stroke(); }; hand((d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, 13, 4); hand(d.getMinutes() * Math.PI / 30, 20, 3); x.strokeStyle = '#e33'; hand(d.getSeconds() * Math.PI / 30, 22, 1.5); });
  };
  /* ---- شخص ---- */
  function person(x, L, o) {
    const t = o.t || 0, mode = o.mode, sit = mode === 'sit' || mode === 'sleep', k = o.k || 1;
    x.save(); x.scale(k, k);
    x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(0, 0, 15, 6, 0, 0, 7); x.fill();
    const dy = sit ? 13 : 0, bob = mode === 'walk' ? Math.abs(Math.sin(t * 9)) * 2 : 0;
    if (!sit) { const sw = mode === 'walk' ? Math.sin(t * 9) * 7 : 0; x.fillStyle = '#2b3345'; x.fillRect(-8 + sw * .3, -24, 7, 24); x.fillRect(1 - sw * .3, -24, 7, 24); x.fillStyle = '#111'; x.fillRect(-9 + sw * .3, -3, 9, 3); x.fillRect(1 - sw * .3, -3, 9, 3); }
    if (sit) { x.fillStyle = '#2b3345'; x.fillRect(-9, -14, 18, 14); }
    const ty = -50 + dy - bob; // قمة الجذع
    x.fillStyle = L.sh; x.beginPath(); if (x.roundRect) x.roundRect(-12, ty, 24, 28, 6); else x.rect(-12, ty, 24, 28); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(-12, ty, 24, 5);
    // أذرع
    const ty2 = mode === 'sit' ? Math.sin(t * (o.fast ? 22 : 12)) * 2.2 : 0, arm = mode === 'walk' ? Math.sin(t * 9) * 8 : 0;
    x.strokeStyle = L.sh; x.lineWidth = 6; x.lineCap = 'round';
    if (sit) { x.beginPath(); x.moveTo(-12, ty + 6); x.lineTo(-7, ty + 24 + ty2); x.moveTo(12, ty + 6); x.lineTo(7, ty + 24 - ty2); x.stroke(); x.fillStyle = L.sk; x.beginPath(); x.arc(-7, ty + 25 + ty2, 3.2, 0, 7); x.arc(7, ty + 25 - ty2, 3.2, 0, 7); x.fill(); }
    else { x.beginPath(); x.moveTo(-12, ty + 6); x.lineTo(-14, ty + 24 + arm); x.moveTo(12, ty + 6); x.lineTo(14, ty + 24 - arm); x.stroke(); x.fillStyle = L.sk; x.beginPath(); x.arc(-14, ty + 25 + arm, 3.2, 0, 7); x.arc(14, ty + 25 - arm, 3.2, 0, 7); x.fill(); }
    const hy = ty - 10 + (mode === 'sleep' ? 7 : 0), hx = mode === 'sleep' ? 4 : 0;
    x.fillStyle = L.sk; x.fillRect(-3 + hx, ty - 3, 6, 5);
    if (L.g === 'f' && L.hj) { x.fillStyle = shade(L.sh, 1.15); x.beginPath(); x.ellipse(hx, hy + 1, 12.5, 13.5, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-12, hy + 4); x.quadraticCurveTo(0, ty + 10, 12, hy + 4); x.lineTo(13, ty + 8); x.lineTo(-13, ty + 8); x.fill(); x.fillStyle = L.sk; x.beginPath(); x.ellipse(hx, hy + 2, 8, 9.5, 0, 0, 7); x.fill(); }
    else { x.fillStyle = L.hc; if (L.g === 'f') { x.fillRect(-10 + hx, hy - 4, 20, 22); } x.fillStyle = L.sk; x.beginPath(); x.ellipse(hx, hy + 1, 9, 10, 0, 0, 7); x.fill(); x.fillStyle = L.hc; x.beginPath(); x.ellipse(hx, hy - 3, 10, 8, 0, Math.PI, 0); x.fill(); if (L.g === 'm') x.fillRect(-10 + hx, hy - 4, 3, 7); }
    // الوجه
    x.fillStyle = '#222'; if (mode === 'sleep') { x.fillRect(-5 + hx, hy + 1, 4, 1.4); x.fillRect(2 + hx, hy + 1, 4, 1.4); } else { const bl = (Math.sin(t * 2.3) > .96) ? 0.5 : 2.4; x.beginPath(); x.ellipse(-3.6 + hx, hy + 1, 1.5, bl, 0, 0, 7); x.ellipse(3.6 + hx, hy + 1, 1.5, bl, 0, 0, 7); x.fill(); x.strokeStyle = '#7a3f2a'; x.lineWidth = 1.4; x.beginPath(); x.arc(hx, hy + 5, 3.2, .15, Math.PI - .15); x.stroke(); }
    x.restore();
  }
  const slotPos = i => { const c = i % 4, r = Math.floor(i / 4); return { gx: .5 + c * 1.9, gy: 1.35 + r * 1.85 }; };
  const label = (x, sx, sy, w, s, off) => {
    x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.font = '800 12px Tajawal,sans-serif'; const wd = Math.max(46, x.measureText(w.name).width + 18), t = TYPES[w.type];
    x.fillStyle = off ? 'rgba(60,66,80,.9)' : 'rgba(10,20,34,.92)'; if (x.roundRect) { x.beginPath(); x.roundRect(sx - wd / 2, sy - 94, wd, 18, 9); x.fill(); } else x.fillRect(sx - wd / 2, sy - 94, wd, 18);
    x.fillStyle = '#fff'; x.fillText(w.name, sx, sy - 81); x.font = '600 9px Tajawal,sans-serif'; x.fillStyle = off ? '#8b93a3' : '#7ee7b5'; x.fillText(t.e + ' ' + t.n, sx, sy - 70);
    if (Date.now() < s.until && s.bub) { x.font = '700 11px Tajawal,sans-serif'; const bw = Math.min(190, x.measureText(s.bub).width + 18), by = sy - 126; x.fillStyle = '#fff'; if (x.roundRect) { x.beginPath(); x.roundRect(sx - bw / 2, by, bw, 24, 10); x.fill(); } else x.fillRect(sx - bw / 2, by, bw, 24); x.beginPath(); x.moveTo(sx - 5, by + 24); x.lineTo(sx + 5, by + 24); x.lineTo(sx, by + 31); x.fill(); x.fillStyle = '#12202f'; let tx = s.bub; while (x.measureText(tx).width > bw - 12 && tx.length > 4) tx = tx.slice(0, -2); x.fillText(tx === s.bub ? tx : tx + '…', sx, by + 16); }
    x.restore();
  };
  let HIT = [], LOOP = false, T0 = performance.now(), lastT = T0;
  const frame = () => {
    const cv = $('#ofCv'); if (!cv) { LOOP = false; return; }
    const now = performance.now(), t = (now - T0) / 1000, dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if (cv.__w !== window.devicePixelRatio) { cv.__w = window.devicePixelRatio; cv.width = CW * Math.min(2, window.devicePixelRatio || 1); cv.height = CH * Math.min(2, window.devicePixelRatio || 1); }
    const x = cv.getContext('2d'), k = cv.width / CW; x.setTransform(k, 0, 0, k, 0, 0); x.drawImage(bg, 0, 0); drawWallLive(x);
    const c = cfg(), items = []; HIT = [];
    c.workers.slice(0, 12).forEach((w, i) => {
      const s = st(w.id), p = slotPos(i), off = c.off[w.id] || !c.on, busy = Date.now() < s.until, seat = { gx: p.gx + .75, gy: p.gy - .38 };
      if (!s.path && !off && !busy && Date.now() > s.next) { s.path = [[seat.gx, seat.gy], [7.9, seat.gy], [7.9, 1.2]]; s.pt = 0; s.mode = 'walk'; s.pos = [seat.gx, seat.gy]; s.back = false; }
      if (s.path) {
        const tgt = s.path[Math.min(s.path.length - 1, Math.floor(s.pt) + 1)], cur = s.pos, dx = tgt[0] - cur[0], dy2 = tgt[1] - cur[1], dist = Math.hypot(dx, dy2), sp = 1.5 * dt;
        if (s.wait > 0) { s.wait -= dt; s.mode = 'stand'; if (s.wait <= 0) { s.path = s.path.slice().reverse(); s.pt = 0; s.mode = 'walk'; s.back = true; } }
        else if (dist <= sp) { s.pos = [tgt[0], tgt[1]]; s.pt += 1; if (s.pt >= s.path.length - 1) { if (!s.back) { s.wait = 3 + Math.random() * 3; } else { s.path = null; s.mode = 'sit'; s.next = Date.now() + 25000 + Math.random() * 40000; } } }
        else { s.pos = [cur[0] + dx / dist * sp, cur[1] + dy2 / dist * sp]; s.mode = 'walk'; }
        if (off || busy) { s.path = null; s.pos = null; }
      }
      const walking = s.path && s.pos, g = walking ? s.pos : [seat.gx, seat.gy];
      items.push({ k: walking ? g[1] : p.gy - .4, kind: 'p', w, s, g, mode: walking ? s.mode : (off ? 'sleep' : 'sit'), off, busy });
      items.push({ k: p.gy + .4, kind: 'd', w, p, off, busy, s });
    });
    items.sort((a, b) => a.k - b.k || (a.kind === 'p' ? -1 : 1));
    items.forEach(it => {
      if (it.kind === 'd') { const p = it.p; // طاولة + شاشة + كرسي
        box(x, p.gx, p.gy, 1.5, .8, 34, 0, '#e9e1d2'); box(x, p.gx + .1, p.gy + .78, 1.3, .04, 34, 0, '#cfc6b3');
        box(x, p.gx + .55, p.gy + .22, .45, .05, 20, 34, '#20242e'); box(x, p.gx + .72, p.gy + .22, .1, .08, 6, 34, '#444');
        const [sx, sy] = iso(p.gx + .775, p.gy + .28, 52); x.fillStyle = it.off ? '#444' : it.busy ? '#3cff9e' : '#ffd54a'; x.beginPath(); x.arc(sx, sy + 8, 1.8, 0, 7); x.fill();
        box(x, p.gx + 1.15, p.gy + .35, .22, .22, 4, 34, '#f4f4f4'); box(x, p.gx + .15, p.gy + .4, .16, .16, 8, 34, '#e8553d');
        return; }
      const g = it.g, [px, py] = iso(g[0], g[1]);
      if (it.mode === 'sit' || it.mode === 'sleep') { const [cx, cy] = iso(g[0] - .2, g[1] - .2); box(x, g[0] - .22, g[1] - .22, .44, .44, 16, 0, '#2c3446'); }
      x.save(); x.translate(px, py); person(x, it.w.look, { mode: it.mode, t: t + it.w.id.length, fast: it.busy }); x.restore();
      label(x, px, py - (it.mode === 'sit' || it.mode === 'sleep' ? 0 : 6), it.w, it.s, it.off);
      if (it.mode === 'sleep') { x.font = '16px sans-serif'; x.fillStyle = '#9fb4d0'; x.fillText('💤', px + 14, py - 70 + Math.sin(t * 2) * 3); }
      HIT.push({ id: it.w.id, x: px, y: py });
    });
    requestAnimationFrame(frame);
  };
  const startLoop = () => { if (LOOP || !$('#ofCv') || document.hidden) return; LOOP = true; lastT = performance.now(); requestAnimationFrame(frame); };
  document.addEventListener('click', e => {
    const cv = e.target.closest && e.target.closest('#ofCv'); if (!cv) return; const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * CW, py = (e.clientY - r.top) / r.height * CH;
    const h = HIT.map(h => ({ h, d: Math.hypot(px - h.x, (py - (h.y - 40)) * .8) })).sort((a, b) => a.d - b.d)[0]; if (h && h.d < 40) { const w = cfg().workers.find(x => x.id === h.h.id); if (w) openWorker(w); }
  });
  /* ================= الواجهة ================= */
  const ago = ts => { const s = Math.max(0, Math.round((Date.now() - ts) / 1000)); return s < 60 ? 'الآن' : s < 3600 ? `منذ ${N(Math.floor(s / 60))} د` : `منذ ${N(Math.floor(s / 3600))} س`; };
  const clock = () => new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const logHtml = () => LOG.slice(0, 14).map(l => `<div class="lg"><span>${l.e} <b>${E(l.w)}</b> — ${E(l.t)}</span><em>${ago(l.ts)}</em></div>`).join('') || '<div class="lg muted">لا نشاط بعد — سيبدأ الفريق عند وصول رسائل أو أسئلة.</div>';
  const repHtml = () => { const c = cfg(); const L = c.workers.filter(w => REP[w.id]); return L.map(w => { const r = REP[w.id]; return `<details class="rpc"><summary><b>${TYPES[w.type].e} ${E(w.name)}</b> — ${E(r.head)} <em>${ago(r.at)}</em></summary><div class="small" style="line-height:1.9;padding:4px 6px"><b>${E(r.title)}</b>${r.lines.map(l => `<div>• ${E(l)}</div>`).join('') || '<div class="muted">لا أحد 👏</div>'}</div></details>`; }).join('') || '<div class="muted small">ستظهر هنا تقارير المراقبين خلال لحظات.</div>'; };
  const tOffice = () => {
    if (!isSuper()) return '<div class="card"><div class="empty">هذا القسم للإدارة العليا فقط.</div></div>';
    const c = cfg(); setTimeout(() => { startLoop(); tick(); }, 60);
    return `<div class="card" style="padding:12px"><div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><h2 style="margin:0;font-size:18px">🏢 غرفة الشغل</h2><div class="row" style="gap:6px"><button class="btn sm" data-act="ofHire">➕ توظيف</button><button class="btn sm ${c.on ? '' : 'sec'}" data-act="ofMaster">${c.on ? '🟢 يعمل' : '⚪ متوقف'}</button></div></div>
      <div class="hint">فريق افتراضي (${N(c.workers.length)} من ١٢) يرد من ردود <b>جهّزتَها أنت</b> ويراقب نشاط الطلاب ويجلب لك ما تحدّده. يعمل <b>طالما تطبيق الإدارة العليا مفتوح</b> على أحد أجهزتك. اضغط على أي موظف لتفتح ملفه. ردودهم تظهر للطالب موقَّعة «${BY}».</div></div>
      <div class="ofcv ${OF.zoom ? 'zm' : ''}"><div class="cam"><span class="rec">● REC</span><span>CAM-01 · غرفة الشغل</span><span id="ofClk">${clock()}</span></div><div class="cvw"><canvas id="ofCv"></canvas></div><button class="zbtn" data-act="ofZoom">🔍</button></div>
      <div class="card"><h3 style="margin:0 0 6px">📥 تقارير المراقبين</h3><div id="ofRep">${repHtml()}</div></div>
      <div class="card"><h3 style="margin:0 0 6px">📋 سجلّ العمل</h3><div id="ofLog">${logHtml()}</div></div>
      <div class="card"><h3 style="margin:0 0 6px">✍️ ردود الفريق (تكتبها أنت)</h3><div class="col">
        <label class="small">ردود الشكر (سطر لكل رد، يُختار أحدها عشوائيًا)</label><textarea id="ofTh" rows="4">${E(c.thanks.join('\n'))}</textarea>
        <label class="small">رسالة التهنئة بالإنجاز — استخدم {name} و{n}</label><textarea id="ofMi" rows="2">${E(c.mile)}</textarea>
        <label class="small">رسالة «نفتقدك» (للتذكير) — استخدم {name}</label><textarea id="ofNu" rows="2">${E(c.nudge)}</textarea>
        <label class="small">الأسئلة المعتمدة: «كلمات، مفتاحية => الإجابة» (يجب أن تظهر كل الكلمات في السؤال). ما لا يطابق شيئًا يبقى للمدرس.</label><textarea id="ofQa" rows="7">${E(c.qa.join('\n'))}</textarea>
        <div class="hint">⚠️ راجع الأجوبة الشرعية مع شيخ أو مدرس مختص قبل اعتمادها.</div><button class="btn" data-act="ofSave">حفظ</button></div></div>`;
  };
  const paintDom = () => { const k = $('#ofClk'); if (k) k.textContent = clock(); const lg = $('#ofLog'); if (lg) lg.innerHTML = logHtml(); const r = $('#ofRep'); if (r && !r.querySelector('details[open]')) r.innerHTML = repHtml(); };
  (SL.xTabs = SL.xTabs || []).push(['office', '🏢 غرفة الشغل', tOffice, isSuper]);
  setInterval(() => { if ($('#ofClk')) { const k = $('#ofClk'); k.textContent = clock(); startLoop(); } }, 1000);
  setInterval(tick, 7000); setTimeout(tick, 4000);
  setInterval(() => { const lg = $('#ofLog'); if (lg) lg.innerHTML = logHtml(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) startLoop(); });
  SL.on('data', () => { try { if (isSuper()) setTimeout(tick, 800); } catch (e) { } });
  drawBg();
  SL._o = { tick, st, LOG, cfg, stats, REP, JOBS, person, openWorker };
})(window.SL);
