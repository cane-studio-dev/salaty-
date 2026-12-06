/* صلاتي — إحساس التطبيق: زر الرجوع، اهتزاز، سحب بين الصفحات، بصمة، رقم على الأيقونة، حالة الاتصال، التحديث */
(function (SL) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), ui = SL.ui, E = SL.esc;

  /* ---------- اهتزاز خفيف ---------- */
  const hOn = () => SL.load('haptic', true) !== false;
  document.addEventListener('click', e => { try { if (hOn() && navigator.vibrate && e.target.closest && e.target.closest('nav.bottom button,.btn,.pad button,.iconbtn,.tbtn,[data-act]')) navigator.vibrate(7); } catch (x) { } }, true);

  /* ---------- زر الرجوع ---------- */
  let hist = SL.tab || 'home', armed = 0, ready = false;
  try { history.replaceState({ root: 1 }, ''); history.pushState({ t: hist }, ''); ready = true; } catch (e) { }
  const oldAR = SL.afterRender;
  SL.afterRender = tab => {
    if (oldAR) oldAR(tab);
    if (ready && tab !== hist) { hist = tab; try { history.pushState({ t: tab }, ''); } catch (e) { } pageIn(); }
  };
  const blocked = () => $('#lock') || $('#banGate') || $('#mtGate');
  window.addEventListener('popstate', e => {
    if (!ready) return; const s = e.state || {};
    if (blocked()) { try { history.pushState({ t: hist }, ''); } catch (x) { } return; }
    if ($('#overlay.on')) { ui.close(); try { history.pushState({ t: hist }, ''); } catch (x) { } return; }
    if (s.t) { SL.tab = s.t; hist = s.t; SL.save('tab', s.t); window.scrollTo(0, 0); SL.render(true); return; }
    if (Date.now() - armed < 2200) { history.back(); return; }
    armed = Date.now(); ui.toast('اضغط رجوع مرة أخرى للخروج'); try { history.pushState({ t: 'home' }, ''); } catch (x) { }
    if (SL.tab !== 'home') { SL.tab = 'home'; hist = 'home'; SL.save('tab', 'home'); SL.render(true); }
  });

  /* ---------- انتقال ناعم بين الصفحات ---------- */
  function pageIn() { const p = $('#page'); if (!p || document.body.classList.contains('lk-door')) return; p.classList.remove('afIn'); void p.offsetWidth; p.classList.add('afIn'); }

  /* ---------- السحب بين التبويبات ---------- */
  let sx = 0, sy = 0, st = 0, ok = false;
  const scrollableX = el => { if (!(el instanceof Element)) return false; for (let n = el; n && n !== document.body; n = n.parentElement) { if (n.tagName === 'CANVAS' || n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT' || n.tagName === 'AUDIO' || n.tagName === 'VIDEO') return true; const o = getComputedStyle(n).overflowX; if ((o === 'auto' || o === 'scroll') && n.scrollWidth > n.clientWidth + 2) return true; } return false; };
  document.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); ok = e.touches.length === 1 && !!$('#page') && !$('#overlay.on') && !blocked() && !scrollableX(e.target) && SL.tab !== 'mushaf' && !document.body.classList.contains('lkf'); }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!ok) return; ok = false; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 80 || Math.abs(dy) > 50 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - st > 600) return;
    const tabs = [...document.querySelectorAll('nav.bottom button[data-t]')].map(b => b.dataset.t), i = tabs.indexOf(SL.tab); if (i < 0) return;
    const j = dx < 0 ? i + 1 : i - 1; if (j < 0 || j >= tabs.length) return;
    SL.tab = tabs[j]; SL.save('tab', SL.tab); window.scrollTo(0, 0); SL.render();
  }, { passive: true });

  /* ---------- رقم على أيقونة التطبيق ---------- */
  const badge = () => { try { if (!navigator.setAppBadge) return; const d = $('nav.bottom button[data-t=messages] .dot'), n = d ? parseInt(SL.latinDigits ? SL.latinDigits(d.textContent) : d.textContent) || 0 : 0; if (n > 0) navigator.setAppBadge(n); else navigator.clearAppBadge(); } catch (e) { } };
  setInterval(badge, 6000); SL.on('data', badge);

  /* ---------- حالة الاتصال ---------- */
  const bar = (id, html, cls) => { let b = $('#' + id); if (!b) { b = document.createElement('div'); b.id = id; b.className = 'afBar ' + (cls || ''); document.body.appendChild(b); } b.innerHTML = html; return b; };
  const net = () => { const o = $('#afOff'); if (navigator.onLine) { if (o) o.remove(); } else bar('afOff', '📡 أنت غير متصل — بياناتك محفوظة وهتترفع لما النت يرجع', 'off'); };
  window.addEventListener('online', () => { net(); ui.toast('✅ رجع الاتصال'); }); window.addEventListener('offline', net); setTimeout(net, 1800);

  /* ---------- تحديث جاهز ---------- */
  if ('serviceWorker' in navigator) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; bar('afUpd', '🔄 نسخة جديدة من التطبيق جاهزة <button onclick="location.reload()">تحديث الآن</button>', 'upd'); }); }

  /* ---------- البصمة ---------- */
  const supported = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const bioId = () => SL.load('bioId', null);
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  SL.act.apBio = async () => {
    if (!supported()) return ui.toast('جهازك أو متصفحك لا يدعم البصمة');
    if (bioId()) { SL.save('bioId', null); ui.toast('تم إيقاف الفتح بالبصمة'); return SL.render(true); }
    if (!SL.me || !SL.me.pinHash) return ui.toast('فعّل الرمز السري أولًا من الإعدادات');
    try {
      const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'صلاتي', id: location.hostname }, user: { id: rnd(16), name: SL.me.phone || SL.me.name, displayName: SL.me.name }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000 } });
      SL.save('bioId', b64(c.rawId)); ui.toast('✅ تم تفعيل الفتح بالبصمة'); SL.render(true);
    } catch (e) { ui.toast('لم يتم التفعيل'); }
  };
  const bioUnlock = async lk => {
    try { await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: un(bioId()) }], userVerification: 'required', timeout: 60000 } }); sessionStorage.setItem('unlocked', '1'); lk.remove(); if (SL.afterUnlock) SL.afterUnlock(); }
    catch (e) { const m = $('#lkMsg'); if (m) m.textContent = 'لم تتم المطابقة — أدخل الرمز'; }
  };
  const oldLock = SL.showLock;
  SL.showLock = () => { const r = oldLock ? oldLock() : false; try { const lk = $('#lock'); if (r && lk && bioId() && supported()) { const b = document.createElement('button'); b.className = 'btn sec sm'; b.style.cssText = 'background:rgba(255,255,255,.12);color:#f6e3a1;border:0'; b.textContent = '👆 فتح بالبصمة'; b.onclick = () => bioUnlock(lk); lk.insertBefore(b, $('#lkOut')); setTimeout(() => bioUnlock(lk), 400); } } catch (e) { } return r; };

  /* ---------- إعدادات التجربة ---------- */
  SL.act.apHaptic = () => { SL.save('haptic', !hOn()); if (hOn() && navigator.vibrate) navigator.vibrate(20); SL.render(true); };
  const appSettings = () => `<div style="margin-top:12px"><div style="font-weight:800;margin-bottom:6px">📲 تجربة التطبيق</div><div class="col"><button class="btn sec" data-act="apHaptic">📳 الاهتزاز عند الضغط: ${hOn() ? 'مفعّل ✓' : 'متوقف'}</button>${supported() && SL.me && SL.me.pinHash ? `<button class="btn sec" data-act="apBio">👆 الفتح بالبصمة: ${bioId() ? 'مفعّل ✓' : 'غير مفعّل'}</button>` : ''}</div></div>`;
  const oldHS = SL.honorsSettings; SL.honorsSettings = () => (oldHS ? oldHS() : '') + appSettings();
})(window.SL);
