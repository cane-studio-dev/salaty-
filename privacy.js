/* صلاتي — وضع الخصوصية: إخفاء الطالب عن باقي الأشبال (لوحة الشرف والأخبار والملف) */
(function (SL) {
  'use strict';
  const ui = SL.ui, isStu = () => !!SL.me && SL.me.role === 'student' && !SL.demo;
  const on = () => !!SL.load('priv', 0);
  const body = () => `<div style="text-align:center;font-size:46px">${on() ? '🔒' : '👀'}</div><h2 style="margin:6px 0;text-align:center;font-size:19px">وضع الخصوصية</h2>
    <div class="card" style="padding:12px;background:var(--card2)"><b>🌿 لماذا قد أرغب في الإخفاء؟</b><div class="small" style="line-height:1.95;margin-top:4px">كثيرون يفضّلون أن تبقى عبادتهم وإنجازاتهم بينهم وبين الله. قال تعالى: ﴿وَإِن تُخْفُوهَا وَتُؤْتُوهَا الْفُقَرَاءَ فَهُوَ خَيْرٌ لَّكُمْ﴾ [البقرة: ٢٧١]، وفي حديث السبعة الذين يظلهم الله: «ورجلٌ تصدّق بصدقة فأخفاها حتى لا تعلم شماله ما تنفق يمينه» (متفق عليه). والإخفاء أقرب للإخلاص، وأسلم من الرياء.</div></div>
    <div class="card" style="padding:12px;background:var(--card2)"><b>👁️ وماذا عن الحسد والعين؟</b><div class="small" style="line-height:1.95;margin-top:4px">قال النبي ﷺ: «العين حق» (متفق عليه)، وقال يعقوب لابنه يوسف عليهما السلام: ﴿لَا تَقْصُصْ رُؤْيَاكَ عَلَىٰ إِخْوَتِكَ فَيَكِيدُوا لَكَ كَيْدًا﴾ [يوسف: ٥]. ليس كل ما نفعله يلزم أن يراه الناس. فمن أخفى تفوّقه تجنّب إثارة الحسد في قلوب بعض الناس، وارتاح من المقارنات. وهذا ليس خوفاً ولا ضعفاً، بل حكمة. ولا تنسَ الأذكار: «بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم» ثلاثاً صباحاً ومساءً.</div></div>
    <div class="card" style="padding:12px"><b>ماذا يحدث عند التفعيل؟</b><div class="small" style="line-height:2;margin-top:4px">✅ نقاطك وأوسمتك وشهاداتك وتقرير ولي أمرك تبقى كما هي<br>✅ تتابع تقدّمك وحدك في «الشرف» و«ملفي» كالمعتاد<br>🚫 لا يظهر اسمك ولا صورتك في لوحة الشرف<br>🚫 لا تظهر أخبارك (الأوسمة والرتب والإنجازات) في الشريط الإخباري<br>🚫 لا يرى الأشبال أوسمتك ولا ترتيبك<br>ℹ️ الإدارة ترى نشاطك للمتابعة والتقارير فقط</div></div>
    <div class="card" style="padding:12px"><b>🤔 وما فائدة لوحة الشرف لمن لا يريدها؟</b><div class="small" style="line-height:1.95;margin-top:4px">اللوحة وُضعت لتحفيز من يحبّ التنافس الشريف، وهي <b>اختيارية تماماً</b>. إن كان الظهور يزعجك أو لا تحبه فأخفِ نفسك وتابع عبادتك براحتك، فالأجر عند الله لا يتغيّر. وتستطيع إلغاء الإخفاء في أي وقت.</div></div>
    <button class="btn block" style="margin-top:12px" data-act="privToggle">${on() ? '👀 إلغاء وضع الخصوصية (إظهاري)' : '🔒 تفعيل وضع الخصوصية'}</button>
    <button class="btn sec block" style="margin-top:8px" data-act="closeSheet">إغلاق</button>
    <div class="hint center" style="margin-top:8px">قد يستغرق ظهور التغيير عند الآخرين دقائق قليلة.</div>`;
  SL.act.privOpen = () => ui.sheet(body());
  SL.act.privToggle = () => {
    SL.save('priv', on() ? 0 : 1); if (SL.pushProfileNow) SL.pushProfileNow();
    ui.close(); ui.toast(on() ? '🔒 تم تفعيل الخصوصية، لن يراك أحد غير الإدارة' : '👀 تم إلغاء الخصوصية', 4500); SL.render(true);
  };
  const old = SL.pages.settings;
  SL.pages.settings = () => { let h = old(); if (isStu()) h += `<div class="card"><h3>🔒 الخصوصية</h3><div class="setrow"><span>وضع الخصوصية<br><small class="muted">${on() ? 'مفعّل — أنت مخفي عن باقي الأشبال' : 'غير مفعّل — اسمك يظهر في لوحة الشرف'}</small></span><button class="btn sm ${on() ? '' : 'sec'}" data-act="privOpen">${on() ? 'مفعّل' : 'اعرف أكثر'}</button></div></div>`; return h; };
})(window.SL);
