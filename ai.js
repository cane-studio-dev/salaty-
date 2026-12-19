/* صلاتي — «AI صلاتي»: مساعد محادثة داخل التطبيق
   الترتيب الموفّر للحدود: (1) ردود محلية بلا أي استدعاء: التقرير الشخصي، أحسن الناس، دليل التطبيق  (2) كاش الأسئلة المتكررة  (3) الذكاء عبر Worker مجاني
   الحد اليومي يتجدد تلقائياً بعد ٢٤ ساعة من أول رسالة محتسبة (دون تراكم). */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui, D = window.AI_DATA || { tones: [], kb: [] };
  const CFG = () => window.AI_CFG || {};
  const isStaff = () => !!SL.me && (SL.me.role === 'admin' || SL.me.role === 'super');
  const LIM = () => isStaff() ? { n: 15, img: 4 } : { n: 8, img: 2 };
  const DAY = 864e5;

  /* ---------- الحد اليومي (٢٤ ساعة متجددة) ---------- */
  const quota = () => { let q = SL.load('aiQ', null); if (!q || Date.now() - q.t0 >= DAY) q = { t0: 0, n: 0, img: 0 }; return q; };
  const use = img => { const q = quota(); if (!q.t0) q.t0 = Date.now(); q.n++; if (img) q.img++; SL.save('aiQ', q); };
  const left = () => { const q = quota(), L = LIM(); return { n: Math.max(0, L.n - q.n), img: Math.max(0, L.img - q.img), reset: q.t0 ? q.t0 + DAY : 0 }; };
  const resetTxt = () => { const r = left().reset; if (!r) return ''; const m = Math.max(1, Math.ceil((r - Date.now()) / 60000)), h = Math.floor(m / 60); return h ? `${N(h)} ساعة${m % 60 ? ' و' + N(m % 60) + ' دقيقة' : ''}` : `${N(m)} دقيقة`; };

  /* ---------- حالة المحادثة ---------- */
  let tone = SL.load('aiTone', 'friendly'), chat = SL.load('aiChat', []), busy = false, pendingImg = null;
  const saveChat = () => SL.save('aiChat', chat.slice(-30));
  const norm = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[؟?!.,،]/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- كاش الأسئلة المتكررة (محلي) ---------- */
  const ckey = q => tone + '|' + norm(q);
  const cGet = q => { const c = SL.load('aiCache', {}), e = c[ckey(q)]; return e && Date.now() - e.t < 3 * DAY ? e : null; };
  const cPut = (q, a, fatwa) => { const c = SL.load('aiCache', {}); c[ckey(q)] = { a, f: fatwa ? 1 : 0, t: Date.now() }; const ks = Object.keys(c); if (ks.length > 40) ks.sort((x, y) => c[x].t - c[y].t).slice(0, ks.length - 40).forEach(k => delete c[k]); SL.save('aiCache', c); };

  /* ---------- ردود محلية (بلا ذكاء اصطناعي وبلا خصم من الرصيد) ---------- */
  const me = () => SL.demo ? { sid: 'demo', name: 'طالب تجريبي' } : SL.me;
  const agg = (from, to) => { const Dt = SL._D; if (!Dt) return []; return SL.aggregateAll(Dt.days(), Dt.acts(), Dt.wird(), SL.dkey(from), SL.dkey(to)); };
  const report = () => {
    const m = me(); if (!m || !m.sid || !SL._D) return 'لا توجد بيانات كافية لعمل تقرير الآن.';
    const now = new Date(), ws = SL.weekStart(now), days = SL.daysBetween(ws, now) + 1;
    const cur = agg(ws, now).find(r => r.sid === m.sid), prev = agg(SL.addDays(ws, -7), SL.addDays(ws, -1)).find(r => r.sid === m.sid);
    if (!cur) return 'لم أجد نشاطاً لك هذا الأسبوع بعد 🌱 ابدأ بتسجيل صلاتك القادمة وسأجهّز لك تقرير تقدّمك.';
    const exp = days * 5, pc = Math.round(cur.cnt / exp * 100);
    const byP = {}; SL.PRAYERS.forEach(p => byP[p.id] = 0); const dd = SL._D.days();
    for (const id in dd) { const d = dd[id]; if (d.sid === m.sid && d.date >= SL.dkey(ws) && d.date <= SL.dkey(now)) for (const p in (d.p || {})) if (p in byP) byP[p]++; }
    const weakest = SL.PRAYERS.map(p => [p, byP[p.id]]).sort((a, b) => a[1] - b[1])[0];
    const cyc = SL.cycleRange(SL.cycleOf(now)), board = agg(SL.fromKey(cyc.from), SL.fromKey(cyc.to)).filter(b => !(SL.isHidden && SL.isHidden(b.sid))), rank = board.findIndex(b => b.sid === m.sid) + 1;
    const dp = prev ? cur.pts - prev.pts : null;
    const tips = [];
    if (pc < 80) tips.push(`ركّز على صلاة **${weakest[0].name}** — هي الأقل عندك (${N(weakest[1])} من ${N(days)})`);
    if (cur.mosque < cur.cnt / 2 && cur.cnt) tips.push('جرّب تصلّي بعض الصلوات في المسجد — نقاطها وأجرها أكبر');
    if (cur.wd < days) tips.push(`ورد القرآن: أتممته ${N(cur.wd)} من ${N(days)} أيام — خصّص له وقتاً ثابتاً`);
    if (!cur.ad) tips.push('ابدأ بأذكار الصباح والمساء — دقائق قليلة وتأخذ نقاطاً');
    if (!cur.du) tips.push('اقرأ دعاءً أو اثنين يومياً من مكتبة الأدعية');
    if (!tips.length) tips.push('أداؤك رائع! حافظ عليه وجرّب تحدياً جديداً أو ادعُ صديقاً 🤝');
    const intro = tone === 'formal' ? 'تقرير التزامك لهذا الأسبوع:' : tone === 'short' ? '📊 تقريرك:' : `يا ${(m.name || '').split(' ')[0]} دا ملخّص أسبوعك 👇`;
    return `${intro}\n🕌 الصلوات: **${N(cur.cnt)}** من ${N(exp)} (${N(Math.min(100, pc))}٪) · في المسجد: ${N(cur.mosque)}\n📿 أذكار: ${N(cur.ad)} · تسبيح: ${N(cur.dh)} · أدعية: ${N(cur.du)}\n📖 الورد: ${N(cur.wd)} من ${N(days)} أيام\n⭐ نقاط الأسبوع: **${N(cur.pts)}**${dp != null ? ` (${dp >= 0 ? '+' : ''}${N(dp)} عن الأسبوع الماضي)` : ''}${rank ? `\n🏅 ترتيبك في الدورة الحالية: **${N(rank)}** من ${N(board.length)}` : ''}\n\n✅ **الخطوة الجاية:**\n${tips.slice(0, 3).map(t => '- ' + t).join('\n')}`;
  };
  const top = () => {
    if (!SL._D) return 'لا توجد بيانات الآن.';
    const now = new Date(), cyc = SL.cycleRange(SL.cycleOf(now)), board = agg(SL.fromKey(cyc.from), SL.fromKey(cyc.to)).filter(b => !(SL.isHidden && SL.isHidden(b.sid)));
    if (!board.length) return 'لسه الدورة في بدايتها — كن أول من يتصدّر 🌟';
    const med = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'], m = me();
    const byCnt = board.slice().sort((a, b) => b.cnt - a.cnt || b.pts - a.pts).slice(0, 3);
    const idx = board.findIndex(b => m && b.sid === m.sid);
    let t = `🏆 **نجوم الدورة الحالية** (من لوحة الشرف)\n${board.slice(0, 5).map((b, i) => `${med[i]} ${b.name} — ${N(b.pts)} نقطة`).join('\n')}\n\n🕌 **الأكثر مواظبة على الصلاة**\n${byCnt.map(b => `- ${b.name} (${N(b.cnt)} صلاة)`).join('\n')}`;
    if (idx > 4) t += `\n\n💪 أنت في المركز ${N(idx + 1)} — قدّامك ${N(board[idx - 1].pts - board[idx].pts)} نقطة فقط وتلحق اللي قبلك!`;
    return t + '\n\n🔒 الأسماء هي نفس لوحة الشرف، ومن فعّل «وضع الخصوصية» لا يظهر.';
  };
  const kbFind = q => {
    const nq = norm(q); let best = null, bs = 0;
    D.kb.forEach(e => { let s = 0; e.k.forEach(k => { const nk = norm(k); if (nq.includes(nk)) s += nk.length; }); if (s > bs) { bs = s; best = e; } });
    return bs >= 4 && /كيف|ازاي|فين|اين|ايه|شرح|اشرح|يعني|طريقه|اعمل|استخدم|اتسجل|اسجل|اعرف|اغير|افعل|ينفع|الغي|اوقف/.test(nq) ? best : null;
  };
  const isRep = q => /تقرير|تقدمي|مستواي|التزامي|حالتي|اخباري انا|حاسس اني/.test(norm(q));
  const isTop = q => /احسن|افضل|اول ناس|المتصدر|المتفاعل|الملتزم|نجوم|لوحه الشرف|الاوائل/.test(norm(q)) && /ناس|طلاب|اشبال|متفاعل|ملتزم|متصدر|نجوم|شرف|اوائل/.test(norm(q));
  const FOLLOW = /^(طيب|و|يعني|ليه|لماذا|كمان|وايه|ده|دي|هو|هي|اشرح اكتر|زياده|اكمل|تمام)\b/;
  const selfC = q => norm(q).split(' ').length >= 3 && !FOLLOW.test(norm(q));
  const FQ = /حكم|يجوز|حلال|حرام|فتوي|فتوى|مكروه|يبطل|ينقض|كفاره|هل يصح|حديث|فقه|ما حكم|يصح/;
  const DISC = '⚠️ هذا شرح عام وأنا مساعد آلي ولست مفتياً. للفتاوى الخاصة والحالات الدقيقة ارجع لأهل العلم (دار الإفتاء المصرية أو شيخ تثق به).';

  /* ---------- الواجهة ---------- */
  const md = s => E(String(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^- (.+)$/gm, '<span class="aiLi">• $1</span>').replace(/\n/g, '<br>').replace(/(<\/span>)<br>/g, '$1');
  const bub = m => `<div class="aiB ${m.r === 'u' ? 'u' : 'm'}">${m.img ? `<img src="${m.img}" alt="">` : ''}<div>${m.h ? m.t : md(m.t)}</div>${m.f ? `<div class="aiD">${DISC}</div>` : ''}</div>`;
  const lim = () => { const l = left(); return `<div class="aiLim">متبقّي لك اليوم: <b class="num">${N(l.n)}</b> رسالة · <b class="num">${N(l.img)}</b> صورة${l.reset ? ` · يتجدد بعد ${resetTxt()}` : ' · يتجدد تلقائياً كل ٢٤ ساعة'}</div>`; };
  const view = () => `<div class="aiW">
    <div class="aiTone">${D.tones.map(t => `<button class="${tone === t[0] ? 'on' : ''}" data-act="aiTone" data-t="${t[0]}">${t[1]}</button>`).join('')}<button data-act="aiNew" title="محادثة جديدة">🗑️</button></div>
    <div class="aiQ">${[['📊 تقريري', 'تقريري'], ['🏆 أحسن الناس', 'مين أحسن الناس في التطبيق؟'], ['📰 أخبار اليوم', '@news'], ['❓ شرح التطبيق', 'اشرح لي أقسام التطبيق'], ['🕌 سؤال ديني', 'ما حكم ']].map(c => `<button data-act="aiQuick" data-q="${E(c[1])}">${c[0]}</button>`).join('')}</div>
    <div id="aiMsgs">${chat.length ? chat.map(bub).join('') : `<div class="aiB m"><div>السلام عليكم 🤍 أنا <b>AI صلاتي</b>. أشرح لك التطبيق، وأعطيك تقريراً عن التزامك، وأجيب عن أسئلة الدين والمعلومات العامة، وأفهم الصور أيضاً.<br><small>أنا مساعد آلي ولست مفتياً — الفتاوى الخاصة ترجع لأهل العلم.</small></div></div>`}</div>
    <div class="aiBar"><div id="aiLim">${lim()}</div><div id="aiPrev"></div>
      <div class="aiRow"><button class="aiCam" data-act="aiPick" aria-label="صورة">📷</button><input type="file" id="aiFile" accept="image/*" hidden><textarea id="aiIn" rows="1" placeholder="اكتب سؤالك…" maxlength="600"></textarea><button class="aiSend" data-act="aiSend" aria-label="إرسال">➤</button></div></div></div>`;
  const scroll = () => { const b = $('#fvB'); if (b) b.scrollTop = b.scrollHeight; };
  const addMsg = (m, save = true) => { chat.push(Object.assign({ ts: Date.now() }, m.img ? Object.assign({}, m) : m)); const mm = $('#aiMsgs'); if (mm) { mm.insertAdjacentHTML('beforeend', bub(m)); scroll(); } if (save) { const c = chat.map(x => x.img ? Object.assign({}, x, { img: '' }) : x); SL.save('aiChat', c.slice(-30)); } };
  const typing = on => { const mm = $('#aiMsgs'); if (!mm) return; const o = $('#aiTyp'); if (o) o.remove(); if (on) { mm.insertAdjacentHTML('beforeend', '<div class="aiB m" id="aiTyp"><div class="aiDots"><i></i><i></i><i></i></div></div>'); scroll(); } };
  const refreshLim = () => { const l = $('#aiLim'); if (l) l.innerHTML = lim(); };

  /* ---------- الإرسال ---------- */
  const shrink = file => new Promise((res, rej) => { const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); }; im.src = fr.result; }; fr.readAsDataURL(file); });
  const token = async () => { await SL.ensureAuth(); const u = window.firebase && firebase.auth().currentUser; return u ? u.getIdToken() : ''; };
  const callAI = async body => {
    const url = (CFG().url || '').replace(/\/$/, ''); if (!url) throw { code: 'off' };
    if (!navigator.onLine) throw { code: 'offline' };
    const tk = await token(); if (!tk) throw { code: 'auth' };
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
    try { const r = await fetch(url + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(body), signal: ctl.signal }); const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw { code: j.err || 'http', retry: j.retry }; return j; } finally { clearTimeout(to); }
  };
  const errTxt = e => ({ off: 'خدمة الذكاء الاصطناعي لم تُفعَّل بعد من الإدارة. تقدر الآن تستخدم: تقريري، أحسن الناس، وشرح التطبيق 👍', offline: 'لا يوجد اتصال بالإنترنت الآن. جرّب «تقريري» أو «شرح التطبيق» فهما يعملان بدون نت.', limit: 'وصل الخدمة لحدّها اليوم — جرّب لاحقاً بإذن الله.', busy: 'الخدمة مشغولة قليلاً، أعد المحاولة بعد لحظات.', auth: 'تعذّر التحقق من حسابك الآن، أعد المحاولة.', big: 'الصورة كبيرة — جرّب صورة أصغر.', bad: 'لم أستطع معالجة هذا الطلب.' })[e && e.code] || 'حدث خطأ مؤقت، أعد المحاولة بعد قليل.';

  const send = async (text, img, mode) => {
    if (busy) return; text = String(text || '').trim(); const news = mode === 'news';
    if (!text && !img && !news) return;
    const shown = news ? '📰 أخبار اليوم' : text; addMsg({ r: 'u', t: shown || '📷 صورة', img: img || '' });
    const input = $('#aiIn'); if (input) input.value = '';
    if (!img && !news) { /* ردود محلية مجانية */
      if (isRep(text)) return addMsg({ r: 'm', t: report() });
      if (isTop(text)) return addMsg({ r: 'm', t: top() });
      const kb = kbFind(text); if (kb) return addMsg({ r: 'm', t: kb.a });
      if (/اقسام التطبيق|اقسام صلاتي|ايه الموجود|اشرح.*التطبيق|مميزات التطبيق/.test(norm(text))) return addMsg({ r: 'm', t: '📱 **أقسام صلاتي**\n- 🏠 الرئيسية: الصلوات والتسبيح والأدوات\n- 🌙 العبادة: الأذكار والرقية وأعمالي\n- 📖 الورد والمصحف\n- 🤲 مكتبة الأدعية\n- 🎯 التحديات والألعاب\n- 🏆 لوحة الشرف وملفي\n- 💬 الرسائل واللحظات\n- ⚙️ الإعدادات (المدينة، الخصوصية، تنبيهاتي)\n\nاسألني عن أي قسم وأشرحه لك بالتفصيل.' });
      const c = selfC(text) ? cGet(text) : null; if (c) return addMsg({ r: 'm', t: c.a, f: c.f });
    }
    const l = left(); if (l.n <= 0) return addMsg({ r: 'm', t: `وصلتَ للحد اليومي (${N(LIM().n)} رسائل) 🌙 رصيدك يتجدد تلقائياً بعد ${resetTxt()} (لا يتراكم). في الأثناء استخدم «تقريري» و«أحسن الناس» و«شرح التطبيق» — بلا حد.` });
    if (img && l.img <= 0) return addMsg({ r: 'm', t: `انتهى رصيد الصور اليوم (${N(LIM().img)} صور) — يتجدد بعد ${resetTxt()}. يمكنك كتابة سؤالك نصاً.` });
    busy = true; typing(true);
    try {
      const hist = chat.slice(-8, -1).filter(m => !m.h).map(m => ({ r: m.r, t: String(m.t).slice(0, 500) }));
      const j = await callAI({ mode: news ? 'news' : 'chat', tone, q: text, hist: news || selfC(text) ? [] : hist, img: img || undefined, name: (me() || {}).name ? String((me().name || '').split(' ')[0]) : '' });
      use(!!img); typing(false);
      const fatwa = !!j.fatwa || FQ.test(norm(text));
      addMsg({ r: 'm', t: j.text, f: fatwa });
      if (!img && !news && selfC(text)) cPut(text, j.text, fatwa);
    } catch (e) { typing(false); if (e && e.code === 'limit' && e.retry) { addMsg({ r: 'm', t: `وصلتَ للحد اليومي — يتجدد بعد ${N(Math.ceil(e.retry / 3600))} ساعة تقريباً 🌙` }); } else addMsg({ r: 'm', t: errTxt(e) }); }
    busy = false; refreshLim();
  };

  SL.act.aiOpen = () => { SL.fvOpen('🤖 AI صلاتي', view()); setTimeout(() => { scroll(); const t = $('#aiIn'); if (t) { t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); SL.act.aiSend(); } }); t.addEventListener('input', () => { t.style.height = 'auto'; t.style.height = Math.min(110, t.scrollHeight) + 'px'; }); } const f = $('#aiFile'); if (f) f.addEventListener('change', async () => { const file = f.files && f.files[0]; f.value = ''; if (!file) return; try { pendingImg = await shrink(file); const p = $('#aiPrev'); if (p) p.innerHTML = `<div class="aiPv"><img src="${pendingImg}" alt=""><button data-act="aiNoImg">✕</button></div>`; } catch (e) { ui.toast('تعذّر قراءة الصورة'); } }); }, 50); };
  SL.act.aiSend = () => { const t = $('#aiIn'), img = pendingImg; pendingImg = null; const p = $('#aiPrev'); if (p) p.innerHTML = ''; send(t ? t.value : '', img); };
  SL.act.aiQuick = el => { const q = el.dataset.q; if (q === '@news') return send('', null, 'news'); if (q.slice(-1) === ' ') { const t = $('#aiIn'); if (t) { t.value = q; t.focus(); } return; } send(q); };
  SL.act.aiPick = () => { const f = $('#aiFile'); if (f) f.click(); };
  SL.act.aiNoImg = () => { pendingImg = null; const p = $('#aiPrev'); if (p) p.innerHTML = ''; };
  SL.act.aiTone = el => { tone = el.dataset.t; SL.save('aiTone', tone); document.querySelectorAll('.aiTone [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tone)); ui.toast('تم تغيير الأسلوب', 1500); };
  SL.act.aiNew = () => { chat = []; saveChat(); const m = $('#aiMsgs'); if (m) m.innerHTML = '<div class="aiB m"><div>بدأنا محادثة جديدة 🌱 اسألني ما تشاء.</div></div>'; };

  /* ---------- مدخل من الرئيسية ---------- */
  (SL.EXTRA_TOOLS = SL.EXTRA_TOOLS || []).push({ id: 'ai', ic: '🤖', n: 'AI صلاتي', c1: '#7c4dff', c2: '#3f1dcb', act: 'aiOpen' });
})(window.SL);
