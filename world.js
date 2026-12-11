/* صلاتي — عالم الأشبال: شجرة الفجر · رحلة الأربعين · الصندوق المفاجئ · بطاقات الصحابة · الألعاب · بطاقة الهوية · الشريط الإخباري */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isStaff = () => !!(SL.isStaff && SL.isStaff());
  const isStu = () => !!SL.me && !isStaff();
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem('salaty.w.' + k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem('salaty.w.' + k, JSON.stringify(v)); } catch (e) { } };
  const H = () => SL._h || {};
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const life = () => { try { return SL.honorLife && SL.honorLife(); } catch (e) { return null; } };
  const dayMap = () => SL.load('days', {});
  const fajrOn = d => !!(dayMap()[d] || {}).fajr;
  const total = () => { const L = life(); return L ? (L.m.fajrTotal || 0) : 0; };
  const curStreak = () => { const D = new Date(); let n = 0; if (!fajrOn(SL.dkey(D))) D.setDate(D.getDate() - 1); while (fajrOn(SL.dkey(D)) && n < 4000) { n++; D.setDate(D.getDate() - 1); } return n; };
  const wilted = () => { const T = total(); return T > 0 && !fajrOn(SL.dkey()) && !fajrOn(SL.dkey(new Date(Date.now() - 864e5))); };
  const W = { tab: 'tree' };

  /* ================= ١) شجرة الفجر ================= */
  const LVN = ['بذرة تنتظر', 'نبتة صغيرة', 'شتلة', 'شجيرة', 'شجرة فتية', 'شجرة كبيرة', 'شجرة مثمرة', 'شجرة ذهبية'];
  const NEXTD = [1, 3, 7, 15, 30, 40, 100, null];
  const lvOf = T => T <= 0 ? 0 : T < 3 ? 1 : T < 7 ? 2 : T < 15 ? 3 : T < 30 ? 4 : T < 40 ? 5 : T < 100 ? 6 : 7;
  const treeSvg = (T, wilt) => {
    const lv = lvOf(T), G = lv === 7 ? ['#fde68a', '#fbbf24', '#f59e0b'] : wilt ? ['#d9c274', '#c4a24a', '#a8832f'] : ['#86efac', '#22c55e', '#15803d'];
    let s = `<ellipse cx="100" cy="182" rx="74" ry="12" fill="#5b3a1e" opacity=".85"/><ellipse cx="100" cy="177" rx="70" ry="10" fill="${wilt ? '#a3a046' : '#4ade80'}"/>`;
    if (lv === 0) s += `<path d="M78 176q22-26 44 0z" fill="#7c4a1e"/><ellipse cx="100" cy="166" rx="9" ry="6" fill="#a16207"/><text x="100" y="140" text-anchor="middle" font-size="20">💤</text>`;
    else if (lv <= 2) { const h = lv === 1 ? 24 : 52; s += `<path d="M100 176V${176 - h}" stroke="${G[2]}" stroke-width="5" stroke-linecap="round" fill="none"/>`; const leaves = lv === 1 ? [[-14, 8], [14, 14]] : [[-18, 6], [18, 14], [-16, 30], [16, 38]]; leaves.forEach((l, i) => { s += `<ellipse cx="${100 + l[0]}" cy="${176 - h + l[1]}" rx="14" ry="7" fill="${G[i % 3]}" transform="rotate(${l[0] < 0 ? -25 : 25} ${100 + l[0]} ${176 - h + l[1]})"/>`; }); }
    else {
      const th = [0, 0, 0, 52, 66, 80, 86, 90][lv], tw = [0, 0, 0, 9, 12, 16, 18, 18][lv];
      s += `<path d="M${100 - tw / 2} 178L${100 - tw / 2 + 1} ${178 - th}H${100 + tw / 2 - 1}L${100 + tw / 2} 178z" fill="#8b5a2b"/><path d="M100 ${178 - th * .55}l-18-16M100 ${178 - th * .7}l16-14" stroke="#8b5a2b" stroke-width="${Math.max(3, tw / 3)}" stroke-linecap="round"/>`;
      const base = 178 - th, B = [[], [], [], [[100, base - 6, 24], [82, base + 6, 18], [118, base + 6, 18]], [[100, base - 12, 30], [76, base + 4, 24], [124, base + 4, 24], [100, base + 8, 22]], [[100, base - 20, 34], [68, base - 2, 28], [132, base - 2, 28], [84, base + 14, 25], [116, base + 14, 25], [100, base - 2, 30]], [], []];
      B[6] = B[5]; B[7] = B[5]; (B[lv] || []).forEach((c, i) => { s += `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${G[i % 3]}"/>`; });
      if (lv >= 6) [[88, base - 20], [112, base - 24], [70, base], [130, base], [96, base + 8], [104, base - 6], [84, base + 16], [118, base + 14]].forEach((f, i) => { s += `<circle cx="${f[0]}" cy="${f[1]}" r="4.2" fill="${lv === 7 ? '#fff7cc' : (i % 3 ? '#ef4444' : '#f97316')}" stroke="rgba(0,0,0,.18)" stroke-width=".8"/>`; });
      if (lv === 7) [[40, 70], [160, 60], [58, 110], [150, 118]].forEach(p => { s += `<path d="M${p[0]} ${p[1] - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fde047"/>`; });
    }
    return `<svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true">${s}</svg>`;
  };
  const treeBlock = (compact) => {
    const T = total(), lv = lvOf(T), wl = wilted(), nx = NEXTD[lv], cs = curStreak(), done = fajrOn(SL.dkey());
    const msg = wl ? '🥀 شجرتك عطشانة! صلِّ الفجر اليوم لتسقيها وتعود خضراء.' : done ? '💧 سُقيت شجرتك اليوم بصلاة الفجر، بارك الله فيك!' : '🌅 ما زالت تنتظر فجرك اليوم لتشرب.';
    const pct = nx ? Math.round((T - (NEXTD[lv - 1] || 0)) / (nx - (NEXTD[lv - 1] || 0)) * 100) : 100;
    return `<div class="wtree ${wl ? 'wl' : ''} ${compact ? 'cp' : ''}"><div class="wtv">${treeSvg(T, wl)}</div><div class="grow"><div class="wtn">🌳 ${LVN[lv]}</div><div class="small muted">${N(T)} يوم فجر · متصل الآن <b class="num">${N(cs)}</b></div>
      <div class="bar" style="margin:8px 0 4px"><i style="width:${pct}%"></i></div><div class="small muted">${nx ? `باقي <b class="num">${N(Math.max(0, nx - T))}</b> يوم لتصير «${LVN[lv + 1]}»` : 'وصلت لأعلى مرحلة 👑'}</div>
      <div class="small" style="line-height:1.8;margin-top:6px">${msg}</div></div></div>`;
  };

  /* ================= ٢) رحلة الأربعين ================= */
  const ST = [
    ['مكة المكرمة', 'فيها الكعبة المشرفة وبدأت منها دعوة الإسلام.'], ['جبل النور', 'يقع فيه غار حراء.'], ['غار حراء', 'نزل فيه الوحي أول مرة: «اقرأ».'], ['دار الأرقم', 'كانت مقراً للدعوة في بدايتها.'],
    ['شِعب أبي طالب', 'صبر فيه المسلمون على الحصار ثلاث سنين.'], ['الطائف', 'ذهب إليها النبي ﷺ يدعو أهلها إلى الله.'], ['الإسراء إلى الأقصى', 'أُسري بالنبي ﷺ من المسجد الحرام إلى المسجد الأقصى.'], ['العقبة بمنى', 'بايع فيها الأنصار النبي ﷺ على النصرة.'],
    ['غار ثور', 'اختبأ فيه النبي ﷺ وأبو بكر أثناء الهجرة.'], ['قُباء', 'أول مسجد أُسّس على التقوى.'], ['المدينة المنورة', 'دار الهجرة وعاصمة الإسلام الأولى.'], ['المسجد النبوي', 'بناه النبي ﷺ بعد وصوله إلى المدينة.'],
    ['بدر', 'غزوة بدر الكبرى، أول انتصار عظيم للمسلمين.'], ['أُحُد', 'غزوة أحد، ودرس في طاعة القائد.'], ['الخندق', 'حفر المسلمون الخندق بفكرة سلمان الفارسي.'], ['الحديبية', 'صلح الحديبية الذي سماه الله فتحاً.'],
    ['خيبر', 'غزوة خيبر في السنة السابعة للهجرة.'], ['مؤتة', 'غزوة مؤتة، واستشهد فيها زيد وجعفر وابن رواحة.'], ['فتح مكة', 'دخل النبي ﷺ مكة فاتحاً وعفا عن أهلها.'], ['حُنين', 'غزوة حنين، ودرس في عدم الاغترار بالكثرة.'],
    ['تبوك', 'غزوة العسرة، وأنفق فيها الصحابة أموالهم.'], ['عرفة', 'حجة الوداع وخطبة النبي ﷺ العظيمة.'], ['اليمامة', 'معركة اليمامة في خلافة أبي بكر.'], ['دمشق', 'فتحها المسلمون في خلافة أبي بكر وعمر.'],
    ['اليرموك', 'معركة اليرموك الكبرى بقيادة خالد بن الوليد.'], ['القادسية', 'معركة القادسية بقيادة سعد بن أبي وقاص.'], ['القدس', 'فتحها عمر بن الخطاب رضي الله عنه وتسلّم مفاتيحها.'], ['الفسطاط', 'أسسها عمرو بن العاص في مصر وبنى فيها مسجده.'],
    ['الإسكندرية', 'فُتحت على يد عمرو بن العاص رضي الله عنه.'], ['القيروان', 'أسسها عقبة بن نافع لتكون مركزاً للعلم والجهاد.'], ['الأندلس', 'عبر إليها طارق بن زياد بجيش المسلمين.'], ['قرطبة', 'صارت في الأندلس مدينة للعلم والمكتبات.'],
    ['بغداد', 'ازدهرت فيها العلوم في العصر العباسي.'], ['الأزهر', 'جامع وجامعة في القاهرة يدرس فيها العلم منذ أكثر من ألف عام.'], ['عين جالوت', 'انتصر فيها المسلمون بقيادة سيف الدين قطز.'], ['حطّين', 'انتصار صلاح الدين الأيوبي الذي مهّد لتحرير القدس.'],
    ['القسطنطينية', 'فتحها محمد الفاتح وهو شاب في الحادية والعشرين.'], ['المدينة (زيارة الروضة)', 'السلام على النبي ﷺ والصلاة في مسجده.'], ['عرفات', 'الوقوف بعرفة هو ركن الحج الأعظم.'], ['مكة المكرمة (الوصول)', 'أتممت الرحلة بحمد الله! 🎉']
  ];
  const pos = T => T <= 0 ? 0 : ((T - 1) % 40) + 1, lap = T => T <= 0 ? 1 : Math.floor((T - 1) / 40) + 1;
  const mapBlock = () => {
    const T = total(), P = pos(T), pts = ST.map((s, i) => { const r = Math.floor(i / 5), c = i % 5, cc = r % 2 ? 4 - c : c; return [320 - cc * 70 + 0, 44 + r * 78]; });
    let line = '', done = ''; pts.forEach((p, i) => { line += (i ? 'L' : 'M') + p[0] + ' ' + p[1]; if (i < P) done += (done ? 'L' : 'M') + p[0] + ' ' + p[1]; });
    const nodes = pts.map((p, i) => { const st = i < P ? 'd' : i === P ? 'c' : 'l'; return `<g data-act="wSt" data-i="${i}" style="cursor:pointer"><circle cx="${p[0]}" cy="${p[1]}" r="${st === 'c' ? 17 : 14}" class="wn ${st}"/><text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" class="wnt ${st}">${st === 'd' ? '✓' : N(i + 1)}</text>${st === 'c' ? `<text x="${p[0]}" y="${p[1] - 22}" text-anchor="middle" font-size="22">🧒</text>` : ''}</g>`; }).join('');
    return `<div class="card"><div class="row"><h3 class="grow" style="margin:0">🗺️ رحلة الأربعين</h3><span class="badge acc num">الرحلة ${N(lap(T))}</span></div>
      <div class="small muted" style="line-height:1.8;margin:6px 0">كل يوم فجر تتقدم محطة واحدة في رحلة المسلمين عبر التاريخ. اضغط أي محطة لتعرف قصتها.</div>
      <svg viewBox="0 0 360 ${44 + 8 * 78}" width="100%" class="wmap"><path d="${line}" class="wl0"/><path d="${done}" class="wl1"/>${nodes}</svg>
      <div class="center small" style="margin-top:6px">${P >= 40 ? '🎉 أتممت الرحلة كاملة! تبدأ رحلة جديدة بفجر الغد.' : `📍 أنت عند: <b>${E(ST[Math.min(P, 39)][0])}</b> — المحطة ${N(P + 1)} من ٤٠`}</div></div>`;
  };
  SL.act.wSt = el => { const i = +el.dataset.i, T = total(), P = pos(T), s = ST[i]; if (!s) return; ui.sheet(`<div class="center"><div style="font-size:46px">${i < P ? '✅' : i === P ? '📍' : '🔒'}</div><h2 style="margin:6px 0">${E(s[0])}</h2><div style="line-height:2">${E(s[1])}</div>${i >= P ? `<div class="small muted" style="margin-top:8px">تصل إليها بعد ${N(i - P + 1)} يوم فجر</div>` : ''}</div><button class="btn sec block" style="margin-top:14px" data-act="closeSheet">إغلاق</button>`); };

  /* ================= ٣) الصندوق المفاجئ ================= */
  const BOX = [
    ['حديث', '«من صلّى الصبح فهو في ذمة الله».', 'رواه مسلم'], ['حديث', '«ركعتا الفجر خير من الدنيا وما فيها».', 'رواه مسلم'], ['حديث', '«أحبّ الأعمال إلى الله أدومها وإن قلّ».', 'متفق عليه'], ['حديث', '«تبسّمك في وجه أخيك لك صدقة».', 'رواه الترمذي'],
    ['حديث', '«الكلمة الطيبة صدقة».', 'متفق عليه'], ['حديث', '«خيركم من تعلّم القرآن وعلّمه».', 'رواه البخاري'], ['حديث', '«لا يؤمن أحدكم حتى يحبّ لأخيه ما يحبّ لنفسه».', 'متفق عليه'], ['حديث', '«المسلم من سلم المسلمون من لسانه ويده».', 'متفق عليه'],
    ['حديث', '«من لا يَرحم لا يُرحم».', 'متفق عليه'], ['حديث', '«الطُّهور شطر الإيمان».', 'رواه مسلم'], ['حديث', '«الدالّ على الخير كفاعله».', 'رواه مسلم'], ['حديث', '«من سلك طريقاً يلتمس فيه علماً سهّل الله له به طريقاً إلى الجنة».', 'رواه مسلم'],
    ['حديث', '«رضا الربّ في رضا الوالد».', 'رواه الترمذي'], ['حديث', '«كلمتان خفيفتان على اللسان ثقيلتان في الميزان: سبحان الله وبحمده، سبحان الله العظيم».', 'متفق عليه'],
    ['دعاء', 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك.', 'رواه أبو داود'], ['دعاء', 'ربِّ زدني علماً.', 'القرآن الكريم — سورة طه'], ['دعاء', 'اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً.', 'رواه ابن ماجه'], ['دعاء', 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار.', 'القرآن الكريم — سورة البقرة'],
    ['دعاء', 'ربِّ اجعلني مقيم الصلاة ومن ذريتي ربنا وتقبل دعاء.', 'القرآن الكريم — سورة إبراهيم'], ['دعاء', 'اللهم اهدني وسدّدني.', 'رواه مسلم'], ['دعاء', 'اللهم إني أعوذ بك من الهمّ والحزن والعجز والكسل.', 'رواه البخاري'],
    ['معلومة', 'عدد ركعات الصلوات الخمس المفروضة في اليوم ١٧ ركعة.', 'الفجر ٢ والظهر ٤ والعصر ٤ والمغرب ٣ والعشاء ٤'], ['معلومة', 'سُمّيت سورة الفاتحة بأم الكتاب لأنها تُقرأ في كل ركعة.', ''], ['معلومة', 'عدد سور القرآن الكريم ١١٤ سورة.', 'أطولها البقرة وأقصرها الكوثر'],
    ['معلومة', 'أول من أذّن في الإسلام هو بلال بن رباح رضي الله عنه.', ''], ['معلومة', 'أول مسجد بُني في الإسلام هو مسجد قُباء.', ''], ['معلومة', 'عدد أركان الإسلام خمسة وأركان الإيمان ستة.', ''], ['معلومة', 'ليلة القدر خير من ألف شهر.', 'سورة القدر'], ['معلومة', 'الجمعة سيد الأيام، وفيها ساعة إجابة.', ''],
    ['لقب اليوم', '🦅 صقر الفجر — لأنك استيقظت قبل الناس!', 'يكون هذا لقبك حتى الغد'], ['لقب اليوم', '🦁 أسد الفجر — لأنك غلبت النوم!', 'يكون هذا لقبك حتى الغد'], ['لقب اليوم', '⭐ نجم الصباح — لأنك أضأت يومك بالصلاة!', 'يكون هذا لقبك حتى الغد'], ['لقب اليوم', '🛡️ فارس الفجر — لأنك وفيت بعهدك مع الله!', 'يكون هذا لقبك حتى الغد'],
    ['وصية', 'ابدأ يومك بالبسملة ثم اذكر الله، وقل للناس حسناً.', ''], ['وصية', 'اجعل لك كل يوم صفحة من القرآن، فالقليل الدائم خير من الكثير المنقطع.', ''], ['وصية', 'ساعد أحداً اليوم: ولو بكلمة طيبة.', '']
  ];
  const boxIdx = () => hash((SL.me.sid || '') + SL.dkey()) % BOX.length;
  const boxOpened = () => !!((SL.actGet() || {}).y_box || {}).done;
  const boxBlock = () => {
    const ok = fajrOn(SL.dkey()), op = boxOpened(), b = BOX[boxIdx()];
    return `<div class="card center"><h3 style="margin:0 0 8px">🎁 صندوق اليوم</h3>
      ${op ? `<div class="wbox open"><div class="wbt">${E(b[0])}</div><div class="wbx">${E(b[1])}</div>${b[2] ? `<div class="small muted" style="margin-top:6px">${E(b[2])}</div>` : ''}</div><div class="small muted" style="margin-top:8px">تعال غداً لصندوق جديد 🤍</div>`
        : ok ? `<button class="wgift" data-act="wBox">🎁</button><div class="small" style="margin-top:6px">اضغط لتفتح مفاجأة اليوم!</div>`
          : `<div class="wgift lk">🔒</div><div class="small muted" style="margin-top:6px;line-height:1.8">يُفتح الصندوق بعد أن تصلي الفجر اليوم.</div>`}</div>`;
  };
  SL.act.wBox = () => { if (!fajrOn(SL.dkey()) || boxOpened()) return; const t = Date.now(); SL.actSet('y_box', { n: 1, g: 1, ts: t, done: t, p: 3, grp: 'b', title: '🎁 صندوق اليوم' }); try { SL.sound.play('tick'); } catch (e) { } ui.toast('+٣ نقاط 🎁', 2500); SL.render(true); };

  /* ================= ٤) بطاقات الصحابة ================= */
  const SB = () => SL.SAHABA || [];
  const unl = () => Math.min(SB().length, Math.floor(total() / 3));
  const sahabaBlock = () => {
    const S = SB(), U = unl(), T = total();
    return `<div class="card"><div class="row"><h3 class="grow" style="margin:0">🌟 ألبوم الصحابة</h3><span class="badge acc num">${N(U)}/${N(S.length)}</span></div>
      <div class="small muted" style="line-height:1.8;margin:6px 0 10px">تفتح بطاقة صحابي أو صحابية جديدة كل ٣ أيام فجر. هنا ${N(S.length)} من أشهرهم رضي الله عنهم، وهم آلاف، وسنُضيف المزيد.</div>
      <div class="sbgrid">${S.map((s, i) => i < U ? `<button class="sbc" data-act="wCard" data-i="${i}" style="background:linear-gradient(150deg,${s.c[0]},${s.c[1]})"><span class="sbe">${s.e}</span><span class="sbn">${E(s.n)}</span>${i === U - 1 ? '<em>جديد</em>' : ''}</button>` : `<button class="sbc lk" data-act="wLock" data-i="${i}"><span class="sbe">🔒</span><span class="sbn num">بعد ${N((i + 1) * 3 - T)} يوم</span></button>`).join('')}</div></div>`;
  };
  SL.act.wLock = el => ui.toast(`تفتح هذه البطاقة بعد ${N((+el.dataset.i + 1) * 3 - total())} يوم فجر 🔒`);
  SL.act.wCard = el => {
    const s = SB()[+el.dataset.i]; if (!s) return;
    ui.sheet(`<div class="sbcard" style="background:linear-gradient(150deg,${s.c[0]},${s.c[1]})"><div class="sbe2">${s.e}</div><h2>${E(s.n)}</h2><div class="sbt">${E(s.t)} ${s.w === 'f' ? '🌸' : '⭐'}</div></div>
      <div class="sbsec"><b>🎯 دوره</b><div>${E(s.role)}</div></div>
      <div class="sbsec"><b>🏅 أعماله</b><ul>${s.d.map(x => `<li>${E(x)}</li>`).join('')}</ul></div>
      <div class="sbsec"><b>💡 الدرس لنا</b><div>${E(s.l)}</div></div>
      <div class="small muted center" style="margin-top:8px">رضي الله عنه وعن الصحابة أجمعين</div><button class="btn sec block" style="margin-top:10px" data-act="closeSheet">إغلاق</button>`);
  };

  /* ================= ٧) الألعاب ================= */
  const playBlock = () => `<div class="card"><h3 style="margin:0 0 6px">🎮 الألعاب</h3><div class="small muted" style="line-height:1.8;margin-bottom:10px">العب وتعلّم عن الصحابة، وتأخذ نقاطاً عن أول لعبة في اليوم.</div>
    <div class="col"><button class="btn block" data-act="wQuiz">🧠 تحدّي الصحابة (١٠ أسئلة)</button><button class="btn sec block" data-act="wMem">🃏 لعبة الذاكرة (اللقب والصحابي)</button></div>
    <div class="small muted center" style="margin-top:8px">${gameDone() ? '✅ أخذت نقاط اليوم — العب للمتعة والتعلّم' : 'نقاط اليوم متاحة 🎁'}</div></div>`;
  const gameDone = () => !!((SL.actGet() || {}).y_game || {}).done;
  const award = pts => { if (gameDone()) return 0; const t = Date.now(); SL.actSet('y_game', { n: 1, g: 1, ts: t, done: t, p: pts, grp: 'b', title: '🎮 لعبة اليوم' }); SL.render(true); return pts; };
  const poolQ = () => {
    const S = SB(), uniq = {}, tc = {}; S.forEach(s => { tc[s.t] = (tc[s.t] || 0) + 1; });
    const qs = []; const bad = /^(شهد|روى|روت|كان |صبر|صبرت|أسلم|أسلمت|هاجر|هاجرت|استشهد|اشتُهر|ثبت|ثبتت|أنفق|حمل)/;
    S.forEach((s, i) => { if (tc[s.t] === 1) qs.push({ i, q: `من الصحابي الملقّب «${s.t}»؟` }); s.d.filter(x => !bad.test(x)).forEach(x => qs.push({ i, q: `من الصحابي الذي ${x}؟` })); });
    return qs;
  };
  const Q = { list: [], k: 0, score: 0, t: 0, iv: null, lock: false };
  SL.act.wQuiz = () => {
    const S = SB(); if (S.length < 8) return; const pool = shuffle(poolQ()), used = {}, list = [];
    for (const p of pool) { if (used[p.i]) continue; used[p.i] = 1; const same = S.map((s, i) => i).filter(i => i !== p.i && S[i].w === S[p.i].w); list.push({ q: p.q, a: p.i, o: shuffle([p.i].concat(shuffle(same).slice(0, 3))) }); if (list.length >= 10) break; }
    Object.assign(Q, { list, k: 0, score: 0, lock: false }); ui.sheet('<div id="gq"></div>'); qDraw();
  };
  const qStop = () => { if (Q.iv) { clearInterval(Q.iv); Q.iv = null; } };
  const qDraw = () => {
    const box = $('#gq'); if (!box) return qStop(); qStop();
    if (Q.k >= Q.list.length) {
      const sc = Q.score; if (sc >= 9 && SL.me) SL.event('game', `🧠 ${SL.me.name} حقق ${N(sc)} من ١٠ في تحدّي الصحابة`, `gq_${SL.me.sid}_${SL.dkey()}`); const pts = sc >= 9 ? 6 : sc >= 7 ? 5 : sc >= 5 ? 3 : sc >= 3 ? 2 : 1, got = award(pts);
      box.innerHTML = `<div class="center"><div style="font-size:56px">${sc >= 9 ? '🏆' : sc >= 6 ? '🌟' : '👍'}</div><h2>نتيجتك ${N(sc)} من ${N(Q.list.length)}</h2><div class="muted" style="line-height:1.9">${got ? `🎁 حصلت على +${N(got)} نقاط` : 'أخذت نقاط اليوم من قبل، أحسنت على المحاولة!'}</div>
        <div class="col" style="margin-top:12px"><button class="btn" data-act="wQuiz">🔁 العب مرة أخرى</button><button class="btn sec" data-act="closeSheet">إغلاق</button></div></div>`; return;
    }
    const q = Q.list[Q.k], S = SB(); Q.t = 15; Q.lock = false;
    box.innerHTML = `<div class="row" style="margin-bottom:6px"><span class="badge num">${N(Q.k + 1)}/${N(Q.list.length)}</span><span class="grow"></span><span class="badge ok num">✓ ${N(Q.score)}</span></div>
      <div class="bar"><i id="gqb" style="width:100%;transition:width 1s linear"></i></div>
      <h3 style="margin:14px 0;line-height:1.9;text-align:center">${E(q.q)}</h3><div class="col">${q.o.map(i => `<button class="btn sec block gqo" data-act="wAns" data-i="${i}">${E(S[i].n)}</button>`).join('')}</div>`;
    Q.iv = setInterval(() => { const b = $('#gqb'); if (!b) return qStop(); Q.t--; b.style.width = (Q.t / 15 * 100) + '%'; if (Q.t <= 0) { qStop(); wAnswer(-1); } }, 1000);
  };
  const wAnswer = i => {
    if (Q.lock) return; Q.lock = true; qStop(); const q = Q.list[Q.k]; if (!q) return; const ok = i === q.a; if (ok) Q.score++;
    document.querySelectorAll('.gqo').forEach(b => { const v = +b.dataset.i; b.disabled = true; if (v === q.a) b.classList.add('okk'); else if (v === i) b.classList.add('nok'); });
    try { SL.sound.play(ok ? 'tick' : 'tap'); } catch (e) { }
    setTimeout(() => { Q.k++; qDraw(); }, 1100);
  };
  SL.act.wAns = el => wAnswer(+el.dataset.i);
  const M = { cards: [], open: [], done: {}, moves: 0, lock: false };
  SL.act.wMem = () => {
    const S = SB(), tc = {}; S.forEach(s => { tc[s.t] = (tc[s.t] || 0) + 1; }); const pick = shuffle(S.map((s, i) => i).filter(i => tc[S[i].t] === 1)).slice(0, 6); if (pick.length < 6) return;
    M.cards = shuffle(pick.flatMap(i => [{ k: i, s: S[i].n, g: 'n' }, { k: i, s: S[i].t, g: 't' }])); Object.assign(M, { open: [], done: {}, moves: 0, lock: false }); ui.sheet('<div id="gm"></div>'); mDraw();
  };
  const mDraw = () => {
    const box = $('#gm'); if (!box) return; const fin = Object.keys(M.done).length === M.cards.length / 2;
    if (fin) { if (M.moves <= 10 && SL.me) SL.event('game', `🃏 ${SL.me.name} أنهى لعبة الذاكرة في ${N(M.moves)} حركات فقط`, `gm_${SL.me.sid}_${SL.dkey()}`); const pts = M.moves <= 10 ? 5 : M.moves <= 16 ? 3 : 2, got = award(pts); box.innerHTML = `<div class="center"><div style="font-size:56px">🏆</div><h2>أحسنت! أنهيت اللعبة بـ ${N(M.moves)} حركة</h2><div class="muted">${got ? `🎁 حصلت على +${N(got)} نقاط` : 'أخذت نقاط اليوم من قبل 👍'}</div><div class="col" style="margin-top:12px"><button class="btn" data-act="wMem">🔁 العب مرة أخرى</button><button class="btn sec" data-act="closeSheet">إغلاق</button></div></div>`; return; }
    box.innerHTML = `<div class="row" style="margin-bottom:8px"><h3 class="grow" style="margin:0">🃏 طابِق الصحابي بلقبه</h3><span class="badge num">حركات ${N(M.moves)}</span></div><div class="mgrid">${M.cards.map((c, i) => { const on = M.open.includes(i) || M.done[c.k]; return `<button class="mc ${on ? 'on' : ''} ${M.done[c.k] ? 'dn' : ''}" data-act="wFlip" data-i="${i}">${on ? E(c.s) : '❔'}</button>`; }).join('')}</div>`;
  };
  SL.act.wFlip = el => {
    const i = +el.dataset.i, c = M.cards[i]; if (!c || M.lock || M.done[c.k] || M.open.includes(i)) return; M.open.push(i); mDraw();
    if (M.open.length === 2) { M.moves++; const [a, b] = M.open.map(x => M.cards[x]); if (a.k === b.k && a.g !== b.g) { M.done[a.k] = 1; M.open = []; try { SL.sound.play('tick'); } catch (e) { } setTimeout(mDraw, 450); } else { M.lock = true; setTimeout(() => { M.open = []; M.lock = false; mDraw(); }, 900); } }
  };

  /* ================= ١٠) بطاقة الهوية ================= */
  const titleOf = T => T >= 100 ? '🏆 بطل الفجر' : T >= 40 ? '🗡️ سيف الفجر' : T >= 30 ? '🦁 أسد الفجر' : T >= 7 ? '🛡️ فارس الفجر' : '🐣 شبل الفجر';
  const idNo = sid => 'AF-' + String(hash(sid) % 90000 + 10000);
  const drawId = async o => {
    const h = H(), Wd = 1200, Ht = 720, c = document.createElement('canvas'); c.width = Wd; c.height = Ht; const x = c.getContext('2d'); await h.fonts();
    const g = x.createLinearGradient(0, 0, Wd, Ht); g.addColorStop(0, '#0f6b50'); g.addColorStop(.6, '#0a3f31'); g.addColorStop(1, '#052a21'); x.fillStyle = g; x.fillRect(0, 0, Wd, Ht);
    x.globalAlpha = .07; h.T(x, '✦', Wd * .22, 470, `800 640px ${h.FONT}`, '#f6e3a1'); x.globalAlpha = 1;
    x.strokeStyle = '#d8b45a'; x.lineWidth = 8; x.strokeRect(22, 22, Wd - 44, Ht - 44); x.lineWidth = 2; x.strokeRect(40, 40, Wd - 80, Ht - 80);
    await h.drawLogo(x, Wd - 120, 120, 100, o.noLogo);
    h.T(x, 'بطاقة هوية عضو', Wd - 200, 100, `800 44px ${h.FONT}`, '#f6e3a1', 'right'); h.T(x, 'مبادرة أشبال الفجر', Wd - 200, 150, `600 30px ${h.FONT}`, 'rgba(255,255,255,.85)', 'right');
    const av = await h.avatarCanvas(o.sid, 300); x.save(); x.beginPath(); x.arc(220, 380, 150, 0, 7); x.clip(); x.drawImage(av, 70, 230, 300, 300); x.restore(); x.strokeStyle = '#d8b45a'; x.lineWidth = 8; x.beginPath(); x.arc(220, 380, 154, 0, 7); x.stroke();
    h.fit(x, o.name, 800, 290, 66, 800, '#ffffff', 700); h.T(x, o.title, 800, 360, `700 42px ${h.FONT}`, '#f6e3a1'); h.T(x, `${o.rank[2]} ${o.rank[1]}`, 800, 420, `600 34px ${h.FONT}`, 'rgba(255,255,255,.9)');
    const tiles = [['أيام الفجر', N(o.T)], ['أطول فجر متصل', N(o.best)], ['الأوسمة', N(o.bd) + '/' + N(o.bt)], ['بطاقات الصحابة', N(o.sb) + '/' + N(o.sbt)]];
    tiles.forEach((t, i) => { const cx = 860 - (i % 2) * 330 + 0, cy = 490 + Math.floor(i / 2) * 110; x.fillStyle = 'rgba(255,255,255,.10)'; x.beginPath(); (x.roundRect ? x.roundRect(cx - 150, cy - 40, 300, 92, 18) : x.rect(cx - 150, cy - 40, 300, 92)); x.fill(); h.T(x, t[1], cx, cy + 18, `800 40px ${h.FONT}`, '#f6e3a1'); h.T(x, t[0], cx, cy + 46, `500 22px ${h.FONT}`, 'rgba(255,255,255,.8)'); });
    h.T(x, 'رقم العضوية', 220, 600, `500 24px ${h.FONT}`, 'rgba(255,255,255,.7)'); h.T(x, o.no, 220, 646, `800 40px ${h.FONT}`, '#f6e3a1');
    return c;
  };
  SL.act.wId = () => {
    const h = H(), L = life(); if (!h.showImg || !L || !SL.me) return ui.toast('تعذّر إنشاء البطاقة الآن'); const T = L.m.fajrTotal || 0;
    h.showImg(drawId, { sid: SL.me.sid, name: SL.me.name, title: titleOf(T), rank: L.rk.r, T, best: L.m.fajrStreak || 0, bd: L.list.length, bt: SL.badgeTotal(), sb: unl(), sbt: SB().length, no: idNo(SL.me.sid) }, 'ashbal-id.png', '🪪 بطاقة هويتي', v => `🪪 ${SL.me.name} ${v} بطاقة هويته (${titleOf(T)})`);
  };
  const idBlock = () => { const T = total(); return `<div class="card center"><h3 style="margin:0 0 6px">🪪 بطاقة هويتي</h3><div style="font-size:20px;font-weight:800">${titleOf(T)}</div><div class="small muted" style="margin:4px 0 10px">رقم العضوية: <b class="num">${idNo(SL.me.sid)}</b></div><button class="btn block" data-act="wId">إنشاء بطاقتي كصورة</button></div>`; };

  /* ================= صفحة عالم الأشبال ================= */
  const TABS = [['tree', '🌳 شجرتي'], ['map', '🗺️ الرحلة'], ['box', '🎁 الصندوق'], ['sahaba', '🌟 الصحابة'], ['play', '🎮 ألعاب'], ['id', '🪪 هويتي']];
  SL.pages.world = () => {
    if (!isStu()) return '<div class="card"><div class="empty">عالم الأشبال متاح لحسابات الطلاب.</div></div>';
    const body = { tree: () => `<div class="card">${treeBlock(false)}</div>${boxBlock()}`, map: mapBlock, box: boxBlock, sahaba: sahabaBlock, play: playBlock, id: idBlock }[W.tab]();
    return `<div class="card hero"><div class="big">🌟 عالم الأشبال</div><div class="sub">كل فجر يقرّبك من شجرتك ورحلتك وأبطال التاريخ.</div></div>
      <div class="wtabs">${TABS.map(t => `<button data-act="wTab" data-t="${t[0]}" class="${W.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>${body}`;
  };
  SL.act.wTab = el => { W.tab = el.dataset.t; SL.render(true); };
  SL.worldHome = () => !isStu() ? '' : `<div class="card" style="padding:14px">${treeBlock(true)}<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm grow" data-act="tab" data-t="world">🌟 عالم الأشبال</button><button class="btn sm sec" data-act="wGoBox">${fajrOn(SL.dkey()) && !boxOpened() ? '🎁 افتح صندوقك' : '🎁'}</button></div></div>`;
  SL.act.wGoBox = () => { W.tab = 'box'; SL.tab = 'world'; SL.render(true); };

  /* ================= ٥) الشريط الإخباري المتحرك ================= */
  const tickOn = () => SL.settings && SL.settings.ticker !== false;
  SL.event = (kind, text, key) => {
    if (!SL.me || SL.demo || !text || (SL.isHidden && SL.isHidden(SL.me.sid))) return; const id = 'e_' + hash(key || (kind + text)).toString(36), now = Date.now();
    const log = lsGet('news', []); if (!log.some(n => n.id === id)) { log.push({ id, t: now, x: text }); lsSet('news', log.filter(n => now - n.t < 3 * 864e5).slice(-60)); }
    if ((SL.cache.events || []).some(e => e.id === id)) return;
    const who = isStu() ? SL.me.name : 'الإدارة';
    try { SL.queue('events', id, { sid: SL.me.sid || 'staff', name: who, kind, text: String(text).slice(0, 160), ts: now }, { merge: false }); } catch (e) { }
    SL.cache.events = [{ id, sid: SL.me.sid || 'staff', name: who, kind, text, ts: now }].concat(SL.cache.events || []);
  };
  const diffPF = () => {
    const h = H(); if (!h.PF) return; const PF = h.PF(), cur = {}; Object.keys(PF).forEach(k => { cur[k] = { rk: PF[k].rk || 0, tb: PF[k].tb || [] }; });
    const snap = lsGet('pfsnap', null); const had = snap && Object.keys(snap).length > 0;
    if (had && Object.keys(cur).length) {
      let joined = 0;
      Object.keys(cur).forEach(sid => {
        const o = snap[sid], nm = (PF[sid].name || '').trim(); if (!nm) return;
        if (!o) { if (joined++ < 2) SL.event('join', `👋 انضمّ ${nm} إلى أشبال الفجر`, 'jn_' + sid); return; }
        cur[sid].tb.forEach(k => { if (!o.tb.includes(k)) { const b = h.badgeInfo(k); if (b) SL.event('badge', `🏅 ${nm} حصل على وسام «${b.title}»`, 'bd_' + sid + '_' + k); } });
        if (cur[sid].rk > o.rk) { const r = h.rankInfo(cur[sid].rk); SL.event('rank', `🎖️ ${nm} ترقّى إلى رتبة ${r[2]} ${r[1]}`, 'rn_' + sid + '_' + cur[sid].rk); }
      });
    }
    if (Object.keys(cur).length) lsSet('pfsnap', cur);
  };
  /* ترتيب لوحة الشرف: من تقدّم ومن تفوّق على من */
  const curBoard = () => { try { const now = new Date(), cur = SL.cycleOf(now), rng = SL.cycleRange(cur); return { c: cur, l: SL.aggregateAll(SL.allDays(), SL.allActs(), SL.allWird(), rng.from, rng.to).filter(b => b.pts > 0 && !(SL.isHidden && SL.isHidden(b.sid))).slice(0, 12).map(b => ({ sid: b.sid, name: b.name, pts: Math.round(b.pts) })) }; } catch (e) { return { c: 0, l: [] }; } };
  const rankWatch = () => {
    if (!SL.me || !SL._daysLoaded) return; const B = curBoard(); if (!B.l.length) return; const snap = lsGet('board', null); lsSet('board', { c: B.c, t: Date.now(), l: B.l });
    if (!snap || snap.c !== B.c || Date.now() - snap.t > 864e5) return;
    const old = {}; snap.l.forEach((b, i) => { old[b.sid] = i + 1; }); let n = 0;
    B.l.forEach((b, i) => {
      const r1 = i + 1, r0 = old[b.sid] || 99; if (r1 >= r0 || r1 > 10 || n >= 4) return;
      const passed = snap.l.filter(o => { const orr = old[o.sid], nr = (B.l.findIndex(x => x.sid === o.sid) + 1) || 99; return o.sid !== b.sid && orr < r0 && nr > r1; }).map(o => o.name);
      const tx = r0 === 99 ? `🚀 ${b.name} يدخل لوحة الشرف في المركز ${N(r1)}` : r1 === 1 ? `👑 ${b.name} يتصدّر لوحة الشرف الآن${passed.length ? ' بعد أن تفوّق على ' + passed[0] : ''}` : `📈 ${b.name} صعد من المركز ${N(r0)} إلى المركز ${N(r1)}${passed.length ? ' وتفوّق على ' + passed.slice(0, 2).join(' و') : ''}`;
      SL.event('rankup', tx, `ru_${B.c}_${b.sid}_${r0}_${r1}_${Math.floor(b.pts / 10)}`); n++;
    });
  };
  /* كسر الحواجز: نقاط، فجر متصل، أيام الفجر، شجرة، بطاقات، رحلة */
  const msWatch = () => {
    if (!isStu() || !SL._daysLoaded) return; const L = life(); if (!L) return; const T = L.m.fajrTotal || 0, pts = Math.round(L.m.points || 0), cs = curStreak(), lv = lvOf(T), un = unl(), lp = lap(T), st = lsGet('ms', null), nm = SL.me.name, sid = SL.me.sid;
    lsSet('ms', { pts, T, cs, lv, un, lp }); if (!st) return;
    [100, 250, 500, 1000, 1500, 2000, 3000, 5000, 10000, 20000].forEach(th => { if (st.pts < th && pts >= th) SL.event('barrier', `💥 ${nm} يكسر حاجز ${N(th)} نقطة!`, `bar_${sid}_${th}`); });
    [3, 7, 10, 14, 21, 30, 40, 50, 75, 100].forEach(th => { if (st.cs < th && cs >= th) SL.event('streak', `🔥 ${nm} أكمل ${N(th)} ${th > 10 ? 'يوماً' : 'أيام'} متتالية من صلاة الفجر`, `st_${sid}_${th}_${SL.dkey()}`); });
    [7, 10, 20, 30, 40, 50, 75, 100, 150, 200, 365].forEach(th => { if (st.T < th && T >= th) SL.event('fajr', `🌅 ${nm} صلّى الفجر ${N(th)} يوماً`, `ft_${sid}_${th}`); });
    if (lv > st.lv) SL.event('tree', `🌳 شجرة ${nm} صارت «${LVN[lv]}»`, `tr_${sid}_${lv}`);
    if (un > st.un && SB()[un - 1]) SL.event('card', `🌟 ${nm} فتح بطاقة ${SB()[un - 1].n}`, `cd_${sid}_${un}`);
    if (lp > st.lp) SL.event('lap', `🗺️ ${nm} أتمّ رحلة الأربعين`, `lp_${sid}_${st.lp}`);
  };
  const newsItems = () => {
    const out = [], today = SL.dkey(), D = SL.cache.daysAll || {}, now = Date.now();
    const evs = (SL.cache.events || []).filter(e => e && e.text && !(SL.isHidden && SL.isHidden(e.sid)) && now - (e.ts || 0) < 3 * 864e5).sort((a, b) => (b.ts || 0) - (a.ts || 0)).map(e => e.text);
    Array.from(new Set(evs.concat(lsGet('news', []).slice().reverse().map(n => n.x)))).slice(0, 14).forEach(x => out.push(x));
    const BD = curBoard().l; for (let i = 0, k = 0; i < Math.min(7, BD.length - 1) && k < 2; i++) { const g = BD[i].pts - BD[i + 1].pts; if (g >= 0 && g <= 8) { out.push(`🏁 منافسة ساخنة على المركز ${N(i + 1)}: ${BD[i].name} و${BD[i + 1].name} يفصل بينهما ${N(g)} نقطة فقط`); k++; } }
    const docs = Object.keys(D).map(k => D[k]).filter(d => d && d.sid && d.date && d.p && !(SL.isHidden && SL.isHidden(d.sid)));
    const fj = docs.filter(d => d.date === today && d.p.fajr).length; if (fj) out.push(`🌅 صلّى الفجر اليوم ${N(fj)} من أشبال الفجر، تقبّل الله منهم`);
    const wk = new Set(); for (let i = 0; i < 7; i++) wk.add(SL.dkey(new Date(now - i * 864e5))); let pr = 0; docs.forEach(d => { if (wk.has(d.date)) ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(p => { if (d.p[p]) pr++; }); }); if (pr > 5) out.push(`🕌 سُجّلت ${N(pr)} صلاة هذا الأسبوع على المنصة`);
    const by = {}; docs.forEach(d => { if (d.p.fajr) (by[d.sid] = by[d.sid] || { n: d.name, s: new Set() }).s.add(d.date); }); let best = null;
    Object.keys(by).forEach(sid => { const e = by[sid], dd = new Date(now); if (!e.s.has(SL.dkey(dd))) dd.setDate(dd.getDate() - 1); let c = 0; while (e.s.has(SL.dkey(dd)) && c < 400) { c++; dd.setDate(dd.getDate() - 1); } if (c >= 2 && (!best || c > best.c)) best = { n: e.n, c }; });
    if (best) out.push(`🔥 أطول سلسلة فجر الآن: ${best.n} — ${N(best.c)} يوماً متتالياً`);
    (SL.cache.ann || []).filter(a => a.kind !== 'honor' && a.show !== false).slice(0, 3).forEach(a => { const t = (a.title || a.text || '').toString().replace(/\s+/g, ' ').trim().slice(0, 90); if (t) out.push('📢 ' + t); });
    (SL.cache.dhikr || []).forEach(d => { const age = now - (d.ts || 0); if (age > 5 * 864e5) return; if (d.kind === 'challenge' && d.title && d.show !== false) out.push(`🎯 تحدٍّ جديد: ${d.title}`); else if (d.kind === 'video' && d.title && d.show !== false) out.push(`🎬 فيديو جديد: ${d.title}`); else if (d.kind === 'top10') out.push('🎓 صدرت شهادات تقدير أفضل الطلاب لهذا الشهر'); else if (d.kind === 'donor' && d.name && d.show !== false) out.push(`🤝 ${d.name} شريك جديد في دعم المنصة — جزاه الله خيراً`); else if (d.kind === 'dua' && d.title) out.push(`🤲 دعاء جديد: ${d.title}`); else if (d.kind === 'dhikr' && d.title) out.push(`📿 ذكر جديد: ${d.title}`); else if (d.kind === 'quiz') out.push('❓ سؤال اليوم الجديد متاح الآن'); else if (d.kind === 'deed' && d.title) out.push(`🌙 عمل صالح جديد: ${d.title}`); });
    (SL.cache.wird || []).slice(0, 1).forEach(w => { if (now - (w.ts || 0) < 3 * 864e5) out.push('📖 ورد جديد متاح في تبويب الورد'); });
    if (isStu()) { const T = total(), U = unl(); if (U < SB().length) out.push(`🌟 باقي ${N((U + 1) * 3 - T)} يوم فجر على بطاقة صحابي جديدة`); if (wilted()) out.push('🥀 شجرتك تنتظر فجرك اليوم لتعود خضراء'); }
    if (out.length < 3) ['🌅 صلاة الفجر في جماعة نور وبركة وأمان', '📖 خيركم من تعلّم القرآن وعلّمه', '🤲 اللهم بارك لنا في أشبال الفجر وتقبّل منهم'].forEach(x => out.push(x));
    return Array.from(new Set(out)).slice(0, 26);
  };
  SL.tickerHtml = () => !SL.me || !tickOn() ? '' : `<div class="tick" id="tick" dir="ltr"><div class="tkl">🔔 آخر الأخبار</div><div class="tkw"><div class="tkt" id="tkt"></div></div></div>`;
  let lastSig = '';
  const paintTick = (force) => {
    const el = $('#tkt'); if (!el || !tickOn()) return; const items = newsItems(), sig = items.join('|'); if (!force && sig === lastSig && el.childNodes.length) return; lastSig = sig;
    el.innerHTML = items.map(t => `<span dir="rtl">${E(t)}</span>`).join('<i>✦</i>'); const w = $('#tkw') || el.parentNode, dur = Math.max(30, Math.round((el.scrollWidth + w.clientWidth) / 62)); el.style.setProperty('--d', dur + 's');
    const hd = $('header.top'); if (hd) document.documentElement.style.setProperty('--hh', hd.offsetHeight + 'px');
  };
  SL.on('data', () => { try { diffPF(); rankWatch(); msWatch(); paintTick(); } catch (e) { console.warn('world', e); } });
  setInterval(() => { try { paintTick(); } catch (e) { } }, 60000);
  new MutationObserver(() => { if ($('#tkt') && !$('#tkt').childNodes.length) setTimeout(() => paintTick(true), 50); }).observe(document.body, { childList: true, subtree: true });
  SL._w = { rankWatch, curBoard, msWatch, diffPF, newsItems };
  SL.act.tickToggle = () => { SL.settings.ticker = SL.settings.ticker === false; SL.saveSettings(); SL.render(true); };
})(window.SL);
