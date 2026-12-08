/* صلاتي — مظهري: تخصيصات بصرية تُفتح بأيام الفجر وتُختار من الإعدادات */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const E = SL.esc, N = SL.n, ui = SL.ui;
  const isStudent = () => !!SL.me && SL.me.role === 'student';
  const LK = [
    { id: 'kid', ic: '🧒', n: 'وضع الصغار', d: 'واجهة أكبر وأفتح وأسهل للأعمار ٧ – ٩', need: 0 },
    { id: 'sky', ic: '🌌', n: 'سماء حيّة', d: 'سماء تتغير مع الوقت: فجر وشروق ونهار وغروب وليل بنجوم', need: 3 },
    { id: 'focus', ic: '🧘', n: 'وضع التركيز', d: 'شاشة هادئة وقت الورد والأذكار والأدعية بلا مشتتات', need: 5 },
    { id: 'dome', ic: '🕌', n: 'قبة الصلاة', d: 'خمس بوّابات تنوّر كل ما سجّلت صلاة', need: 7 },
    { id: 'crescent', ic: '🌙', n: 'هلال التقدّم', d: 'هلال يكتمل بدرًا مع التزامك بالفجر في الشهر', need: 10 },
    { id: 'orn', ic: '✨', n: 'زخرفة تنمو', d: 'نجوم على حواف الشاشة تنوّر وتكتمل مع أيام فجرك', need: 14 },
    { id: 'icons', ic: '🖋️', n: 'أيقونات الخط الذهبي', d: 'أيقونات مرسومة بخط ذهبي رفيع بدل الإيموجي', need: 18 },
    { id: 'door', ic: '🚪', n: 'بوّابة الانتقال', d: 'الصفحات تنفتح كباب عند التنقّل', need: 21 },
    { id: 'glass', ic: '🪟', n: 'زجاج المساجد', d: 'سمة زجاج ملوّن تتحرك انعكاساته مع حركة جهازك', need: 25, theme: true },
    { id: 'calli', ic: '🖌️', n: 'خط الرقعة', d: 'عناوين بخط الرقعة العربي مع بقاء النص واضحًا', need: 30 },
    { id: 'aura', ic: '💫', n: 'هالة الرتبة', d: 'هالة متوهجة تدور حول الصور الشخصية', need: 40 }
  ];
  const fdays = () => { try { return SL.honorLife().m.fajrTotal || 0; } catch (e) { return 0; } };
  const unlocked = l => !SL.me || SL.me.role !== 'student' || fdays() >= l.need;
  const pref = () => SL.load('looks', {});
  const on = id => { const l = LK.find(x => x.id === id); return !!pref()[id] && unlocked(l) && (id !== 'glass'); };
  const glassOn = () => SL.settings && SL.settings.theme === 'glass';

  /* ---------- سمة الزجاج ---------- */
  SL.THEMES.push({ id: 'glass', name: 'زجاج المساجد', c: 'linear-gradient(135deg,#e0533d,#f2b134,#2f9e8f,#3d5fd6)', tc: '#1d2b64' });
  const apTheme = SL.applyTheme; SL.applyTheme = () => { if (SL.settings.theme === 'glass' && !unlocked(LK.find(x => x.id === 'glass'))) SL.settings.theme = 'light'; apTheme(); bindTilt(); };
  const setTh = SL.act.setTheme; SL.act.setTheme = el => { if (el.dataset.t === 'glass' && !unlocked(LK.find(x => x.id === 'glass'))) return ui.toast(`🔒 زجاج المساجد يُفتح عند ${N(25)} يوم فجر`); setTh(el); };
  let tilt = false; const bindTilt = () => { if (!glassOn() || tilt) return; tilt = true; const set = (x, y) => { document.documentElement.style.setProperty('--lx', x + '%'); document.documentElement.style.setProperty('--ly', y + '%'); }; window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; set(Math.max(0, Math.min(100, 50 + e.gamma * 1.4)), Math.max(0, Math.min(100, 30 + (e.beta - 45) * 1.2))); }, true); window.addEventListener('pointermove', e => set(e.clientX / innerWidth * 100, e.clientY / innerHeight * 100), { passive: true }); };

  /* ---------- سماء حيّة ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const KF = [[0, '#050b1a', '#12204a'], [4.5, '#0b1a3a', '#2a2f6b'], [6, '#4b3a7b', '#f0905a'], [8, '#4aa8ff', '#cfeaff'], [15, '#4aa8ff', '#bfe6ff'], [17.5, '#6a8fd0', '#ffb86b'], [19, '#3b2a6b', '#e0663a'], [20.5, '#0b1a3a', '#1a2a5a'], [24, '#050b1a', '#12204a']];
  const skyCols = h => { let i = 0; while (i < KF.length - 2 && h >= KF[i + 1][0]) i++; const a = KF[i], b = KF[i + 1], t = (h - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
  const skyHtml = () => {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, c = skyCols(h), day = h >= 5.5 && h <= 18.5, t = day ? (h - 5.5) / 13 : ((h >= 18.5 ? h - 18.5 : h + 5.5) / 11), x = 40 + t * 320, y = 112 - Math.sin(Math.PI * t) * 84;
    let st = ''; if (!day || h < 6.5 || h > 17.5) { let s = 11; for (let i = 0; i < 28; i++) { s = (s * 9301 + 49297) % 233280; const a = s / 233280; s = (s * 9301 + 49297) % 233280; const b = s / 233280; st += `<circle cx="${(a * 400).toFixed(0)}" cy="${(b * 80).toFixed(0)}" r="${(.6 + a * 1.4).toFixed(1)}" fill="#fff" opacity="${day ? .35 : (.45 + b * .5).toFixed(2)}"/>`; } }
    const body = day ? `<circle cx="${x}" cy="${y}" r="15" fill="#ffd45a"/><circle cx="${x}" cy="${y}" r="26" fill="#ffd45a" opacity=".25"/>` : `<circle cx="${x}" cy="${y}" r="13" fill="#f4f1d8"/><circle cx="${x + 6}" cy="${y - 3}" r="12" fill="${c[0]}"/>`;
    const lbl = h < 4.5 ? 'قبل الفجر 🌌' : h < 6 ? 'وقت الفجر 🌅' : h < 12 ? 'الضحى ☀️' : h < 15.5 ? 'الظهيرة 🌤️' : h < 18 ? 'العصر 🌇' : h < 19.5 ? 'الغروب 🌆' : 'الليل 🌙';
    return `<div class="card lkcard lksky"><svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="400" height="130" fill="url(#lkg)"/>${st}${body}<g fill="#0a1a14" opacity=".88"><rect x="0" y="108" width="400" height="22"/><path d="M60 108v-20h6v-8c0-5 7-5 7 0v8h6v20z"/><path d="M150 108v-26h8v-14q10-18 20 0v14h8v26z"/><rect x="188" y="62" width="5" height="46"/><path d="M186 62l4.5-12 4.5 12z"/><path d="M262 108v-18h18v18zM290 108v-12h22v12z"/><path d="M330 108v-30h3v-6q-16 4-22 14 10-6 19-5-9 3-14 12 8-6 14-4z" opacity=".9"/></g></svg><div class="lkl">${lbl}</div></div>`;
  };
  /* ---------- قبة الصلاة ---------- */
  const todayRec = () => { try { return SL._h.myData().days[SL.dkey()] || {}; } catch (e) { return {}; } };
  const domeHtml = () => {
    const rec = todayRec(); let s = '', n = 0;
    SL.PRAYERS.forEach((p, i) => { const x = 14 + i * 70, ok = !!rec[p.id]; if (ok) n++;
      s += `<g ${ok ? 'filter="url(#lkgl)"' : ''}><path d="M${x} 104V52Q${x} 22 ${x + 28} 14Q${x + 56} 22 ${x + 56} 52V104Z" fill="${ok ? 'url(#lkgd)' : 'rgba(255,255,255,.06)'}" stroke="${ok ? '#ffe9a8' : 'rgba(216,180,90,.55)'}" stroke-width="2.4"/><path d="M${x + 12} 104V62Q${x + 12} 40 ${x + 28} 34Q${x + 44} 40 ${x + 44} 62V104Z" fill="${ok ? '#fff6cf' : 'rgba(0,0,0,.25)'}" opacity="${ok ? .9 : 1}"/><circle cx="${x + 28}" cy="8" r="3" fill="${ok ? '#ffe9a8' : 'rgba(216,180,90,.6)'}"/></g><text x="${x + 28}" y="${ok ? 80 : 84}" text-anchor="middle" font-size="${ok ? 22 : 18}">${ok ? '✓' : p.icon}</text><text x="${x + 28}" y="122" text-anchor="middle" font-size="12.5" font-weight="800" fill="${ok ? '#ffe9a8' : '#cfd8d4'}">${p.name}</text>`; });
    return `<div class="card lkcard lkdome"><svg viewBox="0 0 364 132"><defs><linearGradient id="lkgd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd45a"/><stop offset="1" stop-color="#c58a14"/></linearGradient><filter id="lkgl"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${s}</svg><div class="lkl">${N(n)} من ٥ بوّابات مضيئة اليوم</div></div>`;
  };
  /* ---------- هلال التقدّم ---------- */
  const crescHtml = () => {
    let f = 0, ft = 0; try { const m = SL._h.myMonth(SL._h.ymOf(new Date())); f = Math.max(0, Math.min(1, (m.fajrPct || 0) / 100)); ft = m.fajrTotal || 0; } catch (e) { }
    const d = (f * 94).toFixed(1);
    return `<div class="card lkcard lkcres"><svg viewBox="0 0 120 120" width="96" height="96"><defs><mask id="lkm"><rect width="120" height="120" fill="#fff"/><circle cx="${(60 + +d).toFixed(1)}" cy="60" r="46" fill="#000"/></mask></defs><circle cx="60" cy="60" r="46" fill="rgba(255,255,255,.08)" stroke="rgba(216,180,90,.5)" stroke-width="2"/><circle cx="60" cy="60" r="46" fill="#ffe08a" mask="url(#lkm)"/></svg><div><div class="lkb">${N(Math.round(f * 100))}٪</div><div class="small">من فجر هذا الشهر · ${N(ft)} يوم</div><div class="small muted">${f >= 1 ? 'اكتمل البدر! 🌕' : 'كل فجر يقرّبك من البدر'}</div></div></div>`;
  };
  const oldKit = SL.kitHome; SL.kitHome = () => (isStudent() ? (on('sky') ? skyHtml() : '') + (on('dome') ? domeHtml() : '') + (on('crescent') ? crescHtml() : '') : '') + (oldKit ? oldKit() : '');

  /* ---------- زخرفة تنمو ---------- */
  const ornSync = () => {
    let o = $('#lkOrn'); if (!on('orn')) { if (o) o.remove(); return; }
    const p = Math.min(1, fdays() / 40), k = Math.round(p * 18), key = k + '|' + (p >= 1);
    if (!o) { o = document.createElement('div'); o.id = 'lkOrn'; document.body.appendChild(o); }
    if (o.dataset.k === key) return; o.dataset.k = key;
    const side = c => `<div class="lks ${c}">${Array.from({ length: 18 }, (_, i) => `<i class="${i < k ? 'lit' : ''}"></i>`).join('')}</div>`;
    o.innerHTML = side('t') + side('b') + side('l') + side('r') + [0.25, 0.5, 0.75, 1].map((q, i) => `<b class="lkc c${i} ${p >= q ? 'lit' : ''}"></b>`).join('');
  };
  /* ---------- أيقونات الخط الذهبي ---------- */
  const IC = { home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', wird: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13M9 7h6', adhkar: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2', duas: 'M12 21c-4-3-7-6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4-3 7-7 10z', honor: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a2 2 0 0 0 2 4M16 6h3a2 2 0 0 1-2 4M12 13v4M8 21h8M9 17h6', achv: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6', admin: 'M14 6l4 4-9 9-4-4zM13 7l4 4M17 3l4 4', messages: 'M4 5h16v11H9l-5 4z' };
  const iconsSync = () => { const bs = document.querySelectorAll('nav.bottom button[data-t] .i'); bs.forEach(e => { const t = e.parentNode.dataset.t; if (on('icons') && IC[t]) { if (!e.dataset.emo) { e.dataset.emo = e.textContent; e.innerHTML = `<svg class="lkic" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[t]}"/></svg>`; } } else if (e.dataset.emo) { e.textContent = e.dataset.emo; delete e.dataset.emo; } }); };
  /* ---------- التركيز والتطبيق العام ---------- */
  let lastTab = null;
  const apply = () => {
    try {
      const b = document.body; if (!b || !SL.me) return;
      LK.forEach(l => b.classList.toggle('lk-' + l.id, l.id === 'glass' ? false : on(l.id)));
      const focus = on('focus') && ['wird', 'adhkar', 'duas', 'worship'].includes(SL.tab) && !SL._fx; b.classList.toggle('lkf', focus);
      let fx = $('#lkFx'); if (focus && !fx) { fx = document.createElement('button'); fx.id = 'lkFx'; fx.dataset.act = 'lkFxExit'; fx.textContent = '✕ خروج من التركيز'; b.appendChild(fx); } else if (!focus && fx) fx.remove();
      ornSync(); iconsSync();
    } catch (e) { console.warn('looks', e); }
  };
  SL.act.lkFxExit = () => { SL._fx = true; apply(); };
  const oldAR = SL.afterRender; SL.afterRender = tab => { if (oldAR) oldAR(tab); if (lastTab !== null && lastTab !== tab) { SL._fx = false; if (on('door')) { const p = $('#page'); if (p) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = 'lkdoor .62s cubic-bezier(.2,.8,.2,1)'; } } } lastTab = tab; apply(); setTimeout(apply, 60); };
  /* ---------- الإعدادات ---------- */
  SL.act.lkTog = el => {
    const l = LK.find(x => x.id === el.dataset.k); if (!l) return;
    if (!unlocked(l)) return ui.toast(`🔒 يُفتح عند ${N(l.need)} يوم فجر — عندك ${N(fdays())}`);
    if (l.theme) { SL.settings.theme = SL.settings.theme === 'glass' ? 'light' : 'glass'; SL.saveSettings(); SL.applyTheme(); SL.render(true); return; }
    const p = pref(); p[l.id] = !p[l.id]; SL.save('looks', p); apply(); ui.toast((p[l.id] ? '✅ فُعّل: ' : '⏸ أُوقف: ') + l.n); SL.render(true);
  };
  const looksSettings = () => {
    const d = fdays(), st = SL.me && SL.me.role !== 'student';
    return `<div class="lkset"><div style="font-weight:800;margin:10px 0 2px">🎨 مظهري <span class="small muted" style="font-weight:500">— تُفتح بأيام الفجر مثل الأوسمة${st ? ' (مفتوحة كلها للإدارة)' : ''}</span></div><div class="lkgrid">${LK.map(l => { const u = unlocked(l), act = l.theme ? glassOn() : !!pref()[l.id]; return `<button class="lkt ${u ? '' : 'lock'} ${act && u ? 'on' : ''}" data-act="lkTog" data-k="${l.id}"><span class="i">${u ? l.ic : '🔒'}</span><b>${l.n}</b><small>${l.d}</small>${u ? `<em>${act ? '✓ مفعّل' : 'تفعيل'}</em>` : `<div class="lkp"><i style="width:${Math.min(100, d / l.need * 100)}%"></i></div><em>${N(Math.min(d, l.need))} / ${N(l.need)} يوم فجر</em>`}</button>`; }).join('')}</div></div>`;
  };
  const oldHS = SL.honorsSettings; SL.honorsSettings = () => (oldHS ? oldHS() : '') + looksSettings();
  // إعلام فتح تخصيص جديد
  SL.on('data', () => { try { if (!isStudent()) return; const p = pref(), seen = p._seen; const now = LK.filter(l => unlocked(l)).map(l => l.id); if (!seen) { p._seen = now; SL.save('looks', p); return; } const nw = now.filter(x => !seen.includes(x)); if (nw.length) { p._seen = now; SL.save('looks', p); const l = LK.find(x => x.id === nw[0]); ui.toast(`🔓 فتحتَ تخصيصًا جديدًا: ${l.ic} ${l.n} — فعّله من الإعدادات`, 6000); } apply(); } catch (e) { } });
  new MutationObserver(() => { clearTimeout(apply._t); apply._t = setTimeout(apply, 120); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(apply, 1200); setInterval(apply, 20000);
})(window.SL);
