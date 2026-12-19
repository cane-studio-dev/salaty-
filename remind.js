/* صلاتي — مُرسِل التذكيرات (يعمل على GitHub Actions مجاناً كل ١٥ دقيقة، ويرسل عبر OneSignal)
   - مواقيت الصلاة لكل محافظة (نفس معادلات التطبيق بالضبط) + أذكار الصباح/المساء + الورد + التحدي + الجمعة.
   - التذكيرات الشرطية تُرسَل فقط لمن لم يُنجز المهمة اليوم (حسب Tags يحدّثها التطبيق).
   - كل رسالة لها idempotency_key فلا تتكرر حتى لو شُغّل السكربت أكثر من مرة.
   - MODE=manual يرسل إشعاراً يدوياً من الإدارة (workflow: إرسال إشعار). */
'use strict';
const crypto = require('crypto');
const KEY = process.env.ONESIGNAL_API_KEY, APP = process.env.ONESIGNAL_APP_ID;
const TEAM = process.env.TEAM_NAME || 'Marwan Dev';
const SITE = (process.env.SITE_URL || 'https://cane-studio-dev.github.io/salaty-/').replace(/\/?$/, '/');
const DRY = process.env.DRY_RUN === '1', MODE = process.env.MODE || 'cron';
const NOW = process.env.NOW_ISO ? Date.parse(process.env.NOW_ISO) : Date.now();
const PRAYERS = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
const PR_WINDOW = 45 * 60000, SLOT_WINDOW = 120 * 60000;
const OFF = '9999999999';

  const CITIES = [
    ['المنوفية (شبين الكوم)', 30.5588, 31.0095], ['القاهرة', 30.0444, 31.2357], ['الجيزة', 30.0131, 31.2089],
    ['الإسكندرية', 31.2001, 29.9187], ['الغربية (طنطا)', 30.7865, 31.0004], ['الدقهلية (المنصورة)', 31.0409, 31.3785],
    ['الشرقية (الزقازيق)', 30.5877, 31.5020], ['القليوبية (بنها)', 30.4660, 31.1848], ['كفر الشيخ', 31.1107, 30.9388],
    ['البحيرة (دمنهور)', 31.0341, 30.4682], ['دمياط', 31.4165, 31.8133], ['بورسعيد', 31.2653, 32.3019],
    ['الإسماعيلية', 30.5965, 32.2715], ['السويس', 29.9668, 32.5498], ['الفيوم', 29.3084, 30.8428],
    ['بني سويف', 29.0661, 31.0994], ['المنيا', 28.1099, 30.7503], ['أسيوط', 27.1809, 31.1837],
    ['سوهاج', 26.5591, 31.6948], ['قنا', 26.1551, 32.7160], ['الأقصر', 25.6872, 32.6396], ['أسوان', 24.0889, 32.8998],
    ['البحر الأحمر (الغردقة)', 27.2579, 33.8116], ['مطروح', 31.3543, 27.2373], ['شمال سيناء (العريش)', 31.1316, 33.7984],
    ['جنوب سيناء (شرم الشيخ)', 27.9158, 34.3300], ['الوادي الجديد (الخارجة)', 25.4390, 30.5586]
  ].map(([name, lat, lng], i) => ({ id: 'c' + i, name, lat, lng }));

  /* ---------- حساب المواقيت (طريقة الهيئة المصرية: فجر ١٩٫٥° وعشاء ١٧٫٥°) ---------- */
  const R = Math.PI / 180;
  const sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R);
  const asin = x => Math.asin(x) / R, acos = x => Math.acos(x) / R, atan2 = (y, x) => Math.atan2(y, x) / R, arccot = x => Math.atan(1 / x) / R;
  const fixA = a => { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; };
  const fixH = a => { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; };
  const julian = (y, m, d) => { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };
  const sunPos = jd => {
    const D = jd - 2451545.0, g = fixA(357.529 + 0.98560028 * D), q = fixA(280.459 + 0.98564736 * D);
    const L = fixA(q + 1.915 * sin(g) + 0.020 * sin(2 * g)), e = 23.439 - 0.00000036 * D;
    const RA = fixH(atan2(cos(e) * sin(L), cos(L)) / 15);
    return { decl: asin(sin(e) * sin(L)), eq: q / 15 - RA };
  };
  function computeTimes(date, lat, lng) {
    const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
    const mid = t => fixH(12 - sunPos(jd + t).eq);
    const ang = (a, t, ccw) => {
      const d = sunPos(jd + t).decl;
      const x = (-sin(a) - sin(d) * sin(lat)) / (cos(d) * cos(lat));
      const T = acos(Math.max(-1, Math.min(1, x))) / 15;
      return mid(t) + (ccw ? -T : T);
    };
    const asr = (f, t) => { const d = sunPos(jd + t).decl; return ang(-arccot(f + tan(Math.abs(lat - d))), t); };
    const h = { fajr: ang(19.5, 5 / 24, true), sunrise: ang(0.833, 6 / 24, true), dhuhr: mid(12 / 24), asr: asr(1, 13 / 24), maghrib: ang(0.833, 18 / 24, false), isha: ang(17.5, 18 / 24, false) };
    const base = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const out = {};
    for (const k in h) out[k] = Math.round(base + (h[k] - lng / 15) * 3600000);
    return out;
  }


/* ---------- وقت القاهرة ---------- */
const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', weekday: 'short' }).formatToParts(new Date(NOW)).reduce((o, p) => (o[p.type] = p.value, o), {});
const Y = +parts.year, M = +parts.month, D = +parts.day;
const OFFSET = Date.UTC(Y, M - 1, D, +parts.hour, +parts.minute, +parts.second) - Math.floor(NOW / 1000) * 1000;
const at = (h, m) => Date.UTC(Y, M - 1, D, h, m) - OFFSET;     // لحظة (بالمللي ثانية) لساعة محلية بتوقيت القاهرة
const base = Y * 10000 + M * 100 + D, dateKey = String(base), isFri = parts.weekday === 'Fri';

const uuid = s => { const h = crypto.createHash('sha1').update(s).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const tag = (key, relation, value) => ({ field: 'tag', key, relation, value: String(value) });
const AND = filters => filters.flatMap((f, i) => i ? [{ operator: 'AND' }, f] : [f]);

async function send({ id, title, body, filters, go, ttl = 7200, image }) {
  const payload = {
    app_id: APP, target_channel: 'push', idempotency_key: uuid(id),
    headings: { en: title, ar: title }, contents: { en: body, ar: body },
    url: `${SITE}index.html${go ? '?go=' + go : ''}`, web_url: `${SITE}index.html${go ? '?go=' + go : ''}`,
    chrome_web_icon: SITE + 'icon-192.png', chrome_web_badge: SITE + 'icon-192.png', ttl
  };
  if (image) payload.chrome_web_image = image;
  if (filters && filters.length) payload.filters = AND(filters); else payload.included_segments = ['Total Subscriptions'];
  if (DRY) { console.log('DRY', id, JSON.stringify({ t: title, b: body, f: payload.filters || 'ALL' })); return; }
  const r = await fetch('https://api.onesignal.com/notifications?c=push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + KEY }, body: JSON.stringify(payload) });
  const t = await r.text(); console.log(r.status, id, t.slice(0, 220));
  if (r.status === 401 || r.status === 403) { console.error('مفتاح OneSignal غير صحيح'); process.exitCode = 1; }
}

async function manual() {
  const title = process.env.TITLE || 'صلاتي 🕌', text = process.env.BODY || '', to = process.env.TO || 'nw';
  if (!text) { console.error('النص فارغ'); process.exit(1); }
  await send({ id: 'manual_' + NOW, title, body: `فريق ${TEAM} يذكّركم: ${text}`, filters: to === 'all' ? null : [tag('nw', '=', 1)], go: process.env.GO || 'home', image: /^https:\/\//.test(process.env.IMAGE || '') ? process.env.IMAGE : undefined, ttl: 86400 });
}

async function cron() {
  console.log('Cairo', parts.year + '-' + parts.month + '-' + parts.day, parts.hour + ':' + parts.minute, parts.weekday);
  /* مواقيت الصلاة */
  for (const c of CITIES) {
    const t = computeTimes(new Date(Y, M - 1, D), c.lat, c.lng);
    for (const [pid, nm] of PRAYERS) {
      if (NOW >= t[pid] && NOW < t[pid] + PR_WINDOW) await send({ id: `pr_${dateKey}_${c.id}_${pid}`, title: `حان وقت صلاة ${nm} 🕌`, body: `فريق ${TEAM} يذكّركم: حان الآن وقت صلاة ${nm} في ${c.name} — صلِّها في وقتها 🤍`, filters: [tag('city', '=', c.id), tag('pr', '=', 1)], go: 'home', ttl: 1800 });
    }
  }
  /* تذكيرات شرطية (فقط لمن لم يُنجز) */
  const slots = [
    ['az_s', 6, 30, 'أذكار الصباح ☀️', 'أذكار الصباح — دقائق قليلة تحفظك يومك 🤍', [tag('az', '<', base * 10 + 1)], 'adhkar'],
    ['az_m', 17, 30, 'أذكار المساء 🌆', 'أذكار المساء — اختم يومك بذكر الله 🤍', [tag('az', '<', base * 10 + 2)], 'adhkar'],
    ['ch', 16, 30, 'سؤال اليوم والتحدي 🎯', 'سؤال اليوم والتحدي — شارك واكسب نقاطاً 🎯', [tag('ch', '<', base)], 'world'],
    ['wd', 20, 30, 'ورد القرآن 📖', 'ورد القرآن اليوم 📖 — لا تدعه يفوتك', [tag('wd', '<', base)], 'wird']
  ];
  if (isFri) slots.push(['fri', 9, 30, 'يوم الجمعة 🌿', 'يوم الجمعة 🌿 — سورة الكهف والإكثار من الصلاة على النبي ﷺ', [tag('wd', '!=', OFF)], 'wird']);
  for (const [id, h, m, title, text, filters, go] of slots) {
    const t = at(h, m);
    if (NOW >= t && NOW < t + SLOT_WINDOW) await send({ id: `${id}_${dateKey}`, title, body: `فريق ${TEAM} يذكّركم ب${text}`, filters, go });
  }
}
(MODE === 'manual' ? manual() : cron()).catch(e => { console.error(e); process.exit(1); });
