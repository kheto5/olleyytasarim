const { JSDOM, VirtualConsole } = require(process.env.JSDOM_PATH || 'jsdom');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => /scrollTo/.test(e.message) || errors.push('jsdomError: ' + e.message + (e.detail ? ' ' + (e.detail.stack || e.detail) : '')));
vc.on('error', e => errors.push('console.error: ' + e));
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8') + '</script>');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://proto.test/index.html', virtualConsole: vc, pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; } });
const w = dom.window, d = w.document; w.HTMLElement.prototype.scrollIntoView = () => {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nav = async h => { w.location.hash = h; await sleep(25); };
const click = async sel => { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('missing ' + sel + ' @ ' + w.location.hash); el.click(); await sleep(25); };
const set = (id, v) => { const el = d.getElementById(id); if (!el) throw new Error('no field ' + id); if (el.type === 'checkbox') el.checked = v; else el.value = v; };
const text = () => d.getElementById('app').textContent.replace(/\s+/g, ' ');
let okc = 0; const assert = (c, m) => { if (!c) errors.push('ASSERT: ' + m + ' @ ' + w.location.hash); else { okc++; console.log('ok -', m); } };
const role = async v => { const s = d.getElementById('demo-role'); s.value = v; s.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30); };
const S = () => w.OP.S;
// CTO D4 kabul denetimi (PR #11): R1 grup görünürlüğü, R2 kapasite/üyelik, R3 saat ve gerçek durum. Negatif senaryolar.
const So = () => S().soc, Y = () => w.OP.loy, Lq = () => S().loy, A = () => w.OP.actions;
const ev = id => So().events.find(e => e.id === id), grp = id => So().groups.find(g => g.id === id);
const memOf = (g, id) => grp(g).members.find(m => m.id === id);
const btn = (act, ds) => { const b = d.createElement('button'); b.dataset.act = act; Object.assign(b.dataset, ds); return b; };
const run = async (act, ds) => { A()[act](btn(act, ds)); await sleep(30); };
const mkBooking = (o) => { const L = Lq(); const b = Object.assign({ id: 'rq' + (++L.seq), facility: 'f1', field: 'h1', customer: 'm1', date: '2026-12-30', start: '21:00', price: 2400, discount: 0, coupon: null, pay: 'odendi', status: 'onaylandi' }, o); b.end = Y().endOf(b.start); L.bookings.push(b); return b; };
const mkEvent = (b, invites) => { const e = { id: 'evq' + (++So().seq), booking: b.id, owner: b.customer, group: null, title: 'Test ' + b.start, note: '', created: '2026-12-28 09:00', link: { token: 'evt-Q' + So().seq, active: true }, snap: { date: b.date, start: b.start, field: b.field }, invites: invites.map(([id, st]) => ({ id, status: st, via: 'kisi' })), log: [] }; So().events.push(e); return e; };
const clock = t => { So().demoNow = t; };
const ct = () => (d.getElementById('content') || d.body).textContent.replace(/\s+/g, ' ');
const rerender = async () => { w.OP.render(); await sleep(30); };
(async () => {
  await sleep(50);
  // ===== R1 — özel grup görünürlüğü
  await role('musteri:m3');
  await nav('#/m/grup/g2');
  assert(ct().includes('Padel ikilisi') && !ct().includes('Kaan Yılmaz') && !d.querySelector('a[href^="#/m/kisi/"]'), 'R1 davetli: yalnız sınırlı davet özeti, üye listesi yok');
  await click('[data-act="s-grp-decline"][data-id="g2"]');
  await nav('#/m/grup/g2');
  assert(ct().includes('erişiminiz yok') && !ct().includes('Üyeler') && !ct().includes('Kaan Yılmaz'), 'R1 reddeden: eski grup rotası üye listesini göstermez');
  await nav('#/m/davet/grp-P4D3');
  assert(!ct().includes('Kaan Yılmaz') && !d.querySelector('a[href^="#/m/kisi/"]'), 'R1 reddeden: grup linki önizlemesi üye listesi göstermez');
  await run('s-grp-rebook', { id: 'g2' });
  assert(!S().ui.draft || S().ui.draft.group !== 'g2', 'R1 reddeden: grupla tekrar rezervasyon çalışmaz');
  await role('musteri:m1');
  await nav('#/m/grup/g1'); await click('[data-act="s-grp-remove"][data-id="g1"][data-p="u7"]');
  assert(memOf('g1', 'u7').status === 'cikarildi', 'R1 hazırlık: u7 çıkarıldı');
  // çıkarılmış kişiyi taklit: u7 rolü yok, bu yüzden Ece'yi g1'e alıp çıkarıyoruz
  grp('g1').members.push({ id: 'm3', role: 'uye', status: 'aktif' });
  await rerender(); await click('[data-act="s-grp-remove"][data-id="g1"][data-p="m3"]');
  await role('musteri:m3'); await nav('#/m/grup/g1');
  assert(text().includes('erişiminiz yok'), 'R1 çıkarılan: grup sayfası kapalı');
  await nav('#/m/etkinlik/ev1'); assert(text().includes('göremiyorsunuz'), 'R1 çıkarılan: grubun geçmiş etkinliği görünmez');
  await run('s-grp-link-off', { id: 'g1' }); assert(grp('g1').link.active === true, 'R1 çıkarılan: grup linkini kapatamaz');
  await run('s-grp-add', { id: 'g1' }); assert(!d.getElementById('overlay'), 'R1 çıkarılan: üye davet penceresi açılmaz'); w.OP.closeModal(true);
  // ayrılan
  await role('musteri:m2'); await nav('#/m/grup/g1'); await click('[data-act="s-grp-leave"]'); await click('[data-act="s-grp-leave-ok"]');
  await nav('#/m/grup/g1'); assert(text().includes('erişiminiz yok'), 'R1 ayrılan: grup sayfası kapalı');
  await run('s-grp-rebook', { id: 'g1' }); assert(!S().ui.draft || S().ui.draft.group !== 'g1', 'R1 ayrılan: grupla tekrar rezervasyon çalışmaz');
  // ===== R2 — kapasite ve üyelik geçişleri
  await role('musteri:m1');
  const g = grp('g1'), extra = So().extra;
  const active = () => g.members.filter(m => m.status === 'aktif').length;
  let k = 0; while (active() < 29) { const id = 'ux' + (++k); extra.push({ id, name: 'Kişi ' + k }); g.members.push({ id, role: 'uye', status: 'aktif' }); }
  assert(active() === 29, 'R2 hazırlık: 29 aktif üye');
  // Ece (çıkarılmış) eski linkle sessizce dönemez
  await role('musteri:m3'); await nav('#/m/davet/' + g.link.token);
  assert(!d.querySelector('[data-act="s-link-join"]') && /yeniden davet/i.test(text()), 'R2 çıkarılan: eski linkle otomatik dönüş yok, sahipten yeniden davet gerekir');
  await run('s-link-join', { t: g.link.token }); assert(memOf('g1', 'm3').status === 'cikarildi', 'R2 çıkarılan: doğrudan katıl çağrısı da reddedilir');
  // 29 → 30 (Can, ayrılmıştı, linkle kendisi döner)
  await role('musteri:m2'); await nav('#/m/davet/' + g.link.token);
  assert(d.querySelector('[data-act="s-link-join"]'), 'R2 29→30: ayrılan kişi linkten katılabilir');
  const stale = g.link.token;
  // aynı anda başka biri 30'u doldurur (eski ekran açık)
  extra.push({ id: 'uy1', name: 'Hızlı Kişi' }); g.members.push({ id: 'uy1', role: 'uye', status: 'aktif' });
  assert(active() === 30, 'R2 hazırlık: grup 30 ile doldu');
  await run('s-link-join', { t: stale });
  assert(memOf('g1', 'm2').status !== 'aktif' && active() === 30, 'R2 30→31: eski ekrandan katılma kabul aşamasında reddedilir');
  // davetli (u9) dolu gruba katılamaz
  await run('s-grp-join', { id: 'g1' });
  assert(active() === 30, 'R2 30→31: Can için grup daveti yolu da kapalı');
  g.members.find(m => m.id === 'uy1').status = 'ayrildi'; // 29'a düş
  await run('s-link-join', { t: stale }); assert(memOf('g1', 'm2').status === 'aktif' && active() === 30, 'R2 29→30: yer açılınca katılım kabul edilir');
  await role('musteri:m1'); await nav('#/m/grup/g1'); await click('[data-act="s-grp-add"][data-id="g1"]');
  const cb = d.querySelector('#s-pick-p input:not([disabled])');
  if (cb) { cb.checked = true; await click('[data-act="s-grp-add-ok"][data-id="g1"]'); } w.OP.closeModal(true);
  assert(active() === 30 && !g.members.some(m => m.status === 'davetli' && m.id === (cb && cb.value)), 'R2 30 doluyken yeni davet gönderilmez');
  // ===== R3 — saat ve gerçek durum
  const b20 = Lq().bookings.find(b => b.customer === 'm1' && b.date === '2026-12-28' && b.start === '20:00');
  const e2 = ev('ev2');
  await role('musteri:m3');
  clock('2026-12-28 19:59'); await nav('#/m/etkinlik/ev2');
  assert(d.querySelector('[data-act="s-rsvp"][data-id="ev2"]'), 'R3 19:59: başlangıçtan önce yanıt açık');
  clock('2026-12-28 20:00'); await rerender();
  assert(!d.querySelector('[data-act="s-rsvp"][data-id="ev2"]') && /başladı/i.test(text()), 'R3 20:00 (tam saat): yanıt kapalı, durum "başladı"');
  clock('2026-12-28 23:00'); const before = e2.invites.find(i => i.id === 'm3').status;
  await run('s-rsvp', { id: 'ev2', v: 'katiliyor' });
  assert(e2.invites.find(i => i.id === 'm3').status === before, 'R3 23:00: eski ekrandan yanıt kabul edilmez');
  await run('s-link-rsvp', { t: e2.link.token, v: 'katiliyor' });
  assert(e2.invites.find(i => i.id === 'm3').status === before, 'R3 23:00: linkten yanıt kabul edilmez');
  await nav('#/m/etkinlik/ev2'); assert(!text().includes('Oynandı'), 'R3 tesis tamamlamadan "Oynandı" görünmez (sonuç bekleniyor)');
  await role('musteri:m1');
  clock('2026-12-28 21:00'); await run('s-ev-invite', { id: 'ev2' }); assert(!d.getElementById('overlay'), 'R3 başladıktan sonra yeni davet açılmaz'); w.OP.closeModal(true);
  const lr = e2.log.length; await run('s-ev-remind', { id: 'ev2' }); assert(e2.log.length === lr, 'R3 başladıktan sonra hatırlatma yok');
  await run('s-ev-link-new', { id: 'ev2' }); assert(e2.link.token === 'evt-K8M2', 'R3 başladıktan sonra yeni link yok');
  const nb = mkBooking({ date: '2026-12-28', start: '18:00' });
  await run('s-ev-new', { id: nb.id }); assert(!d.getElementById('overlay'), 'R3 başlamış rezervasyona geç etkinlik açılmaz'); w.OP.closeModal(true);
  // gelmedi
  b20.status = 'gelmedi';
  await nav('#/m/etkinlik/ev2'); await rerender(); assert(!text().includes('Oynandı') && /gelmedi|oynanmadı/i.test(text()), 'R3 gelmedi: "Oynandı" değil, gelmedi gösterilir');
  await role('musteri:m2'); await nav('#/m/profil');
  assert(!ct().includes('Bu akşam 20:00') && !ct().includes('Pzt 28 Ara 20:00'), 'R3 gelmedi: davetlinin aktivitesinde sayılmaz');
  // tamamlanmamış (sonuç bekleyen) geçmiş rezervasyon öz-beyan aktivitesine girmez; tamamlanan girer, beyan olarak
  b20.status = 'onaylandi'; clock('2026-12-29 10:00');
  await nav('#/m/profil'); await rerender();
  assert(/sonuç bekliyor/.test(ct()), 'R3 sonuç bekleyen: profilde ayrıca belirtilir');
  assert(!/28 Ara 20:00/.test(ct()), 'R3 sonuç bekleyen: aktiviteye sayılmaz');
  const c0 = (ct().match(/Davetli · /g) || []).length;
  b20.status = 'tamamlandi'; await rerender();
  assert((ct().match(/Davetli · /g) || []).length === c0 + 1 && /kendi beyanı/.test(ct()), 'R3 tamamlanan: aktiviteye öz-beyan olarak girer');
  // 12 saat hatırlatma
  await role('musteri:m1');
  const fb = mkBooking({ date: '2026-12-30', start: '21:00' }); const fe = mkEvent(fb, [['m2', 'bekliyor']]);
  clock('2026-12-28 10:00'); await run('s-ev-remind', { id: fe.id }); const n1 = fe.log.length;
  clock('2026-12-28 21:59'); await run('s-ev-remind', { id: fe.id }); assert(fe.log.length === n1, 'R3 hatırlatma: 11 saat 59 dk sonra engellenir');
  clock('2026-12-28 22:00'); await run('s-ev-remind', { id: fe.id }); assert(fe.log.length === n1 + 1, 'R3 hatırlatma: 12 saat sonra izin verilir (metinle aynı kural)');
  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack, errors); process.exit(2); });
