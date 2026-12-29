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
// D4 · Normal rezervasyon çevresinde sosyal bağlılık (LOY-09…12), kapsam onayı bekliyor.
const So = () => S().soc, Y = () => w.OP.loy, Lq = () => S().loy;
const ev = id => So().events.find(e => e.id === id), grp = id => So().groups.find(g => g.id === id);
const book = async (date, slot, field) => {
  await nav('#/m/tesis/f1'); await click('[data-act="m-start"]');
  if (field) await click(`[data-act="m-field"][data-v="${field}"]`);
  await click(`[data-act="m-day"][data-v="${date}"]`); await click(`[data-act="m-slot"][data-v="${slot}"]`); await click('[data-act="m-summary"]');
  const none = d.querySelector('input[name="adv"][value=""]'); if (none) { none.click(); await sleep(25); }
  await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="basarili"]');
  return Lq().bookings[Lq().bookings.length - 1];
};
(async () => {
  await sleep(50);
  // --- Organizatör: Kaan
  await role('musteri:m1');
  assert(d.querySelector('.cnav a[href="#/m/gruplar"]') && d.querySelector('.mnav a[href="#/m/gruplar"]') && d.querySelector('a.cprof[href="#/m/profil"]'), 'customer nav has Gruplar (desktop + mobile) and profile link');
  await nav('#/m/gruplar');
  assert(text().includes('Perşembe halı saha ekibi') && text().includes('Padel ikilisi') && text().includes('Bu akşam 20:00 maç') && text().includes('Cumartesi oyunu'), 'groups, organised and invited events listed');
  await nav('#/m/etkinlik/ev2');
  assert(/2 katılıyor · 1 katılmıyor · 2 yanıt bekleniyor/.test(text()) && text().includes('Yalnız davet edilenler'), 'event shows who is coming and visibility');
  assert(text().includes('Davetlilerden Olleyy üzerinden ücret alınmaz'), 'payment stays with booking owner');
  await click('[data-act="s-ev-remind"][data-id="ev2"]'); assert(!!ev('ev2').lastRemind && ev('ev2').log.some(l => /hatırlatması/.test(l.note)), 'remind non-responders');
  const lr = ev('ev2').log.length; await click('[data-act="s-ev-remind"][data-id="ev2"]'); assert(ev('ev2').log.length === lr, 'second reminder same day is throttled');
  // yeni rezervasyon -> sonuçtan davet
  const nb = await book('2026-12-30', '22:00');
  assert(nb.customer === 'm1' && text().includes('Arkadaşlarını davet et'), 'success screen offers inviting friends');
  await click(`[data-act="s-ev-new"][data-id="${nb.id}"]`);
  set('s-title', ''); await click(`[data-act="s-ev-create"][data-id="${nb.id}"]`);
  assert(d.getElementById('s-title').closest('.field').classList.contains('invalid') && !So().events.some(e => e.booking === nb.id), 'empty title blocked');
  set('s-title', 'Çarşamba gecesi'); d.querySelector('#s-pick-g input[value="g1"]').checked = true;
  await click(`[data-act="s-ev-create"][data-id="${nb.id}"]`);
  const ne = So().events.find(e => e.booking === nb.id);
  assert(ne && ne.invites.map(i => i.id).sort().join() === 'm2,u7,u8' && ne.group === 'g1' && ne.link.active, 'group invite: active members only (pending u9 excluded), link created');
  assert(w.location.hash === '#/m/etkinlik/' + ne.id && /0 katılıyor · 0 katılmıyor · 3 yanıt bekleniyor/.test(text()), 'event page after create');
  await click(`[data-act="s-ev-invite"][data-id="${ne.id}"]`);
  assert(d.querySelector('#s-pick-p input[value="m2"]').disabled && !d.querySelector('#s-pick-p input[value="m3"]').disabled, 'already invited are disabled in invite picker');
  d.querySelector('#s-pick-p input[value="u10"]').checked = true; await click(`[data-act="s-ev-invite-ok"][data-id="${ne.id}"]`);
  assert(ne.invites.length === 4 && ne.invites.find(i => i.id === 'u10').via === 'kisi', 'invite one more person');
  await click(`[data-act="s-ev-remove"][data-id="${ne.id}"][data-p="u8"]`); assert(ne.invites.find(i => i.id === 'u8').status === 'cikarildi', 'organiser removes an invitee');
  await nav('#/m/rezervasyon/' + nb.id); assert(text().includes('Davet listesini aç') && text().includes('Çarşamba gecesi'), 'booking detail links to event');
  await nav('#/m/rezervasyonlar'); assert(text().includes('Çarşamba gecesi · 0 katılıyor'), 'booking card shows event summary');
  const tok = ne.link.token;
  // --- Davetli: Can
  await role('musteri:m2');
  assert(d.querySelector('.cnav a[href="#/m/gruplar"] .dotn'), 'invitee sees pending badge on Gruplar');
  await nav('#/m/gruplar'); assert(text().includes('Yanıt bekleyen davetler') && text().includes('Çarşamba gecesi'), 'pending invite listed for invitee');
  await click(`[data-act="s-rsvp"][data-id="${ne.id}"][data-v="katiliyor"]`); assert(ne.invites.find(i => i.id === 'm2').status === 'katiliyor', 'invitee accepts');
  await nav('#/m/etkinlik/' + ne.id); assert(!d.querySelector('[data-act="s-ev-invite"]') && !d.querySelector('[data-act="s-ev-remove"]'), 'invitee has no organiser tools');
  await click(`[data-act="s-rsvp"][data-id="${ne.id}"][data-v="katilmiyor"]`); assert(ne.invites.find(i => i.id === 'm2').status === 'katilmiyor', 'invitee can change answer');
  // --- Link ile katılım: Ece (davetli değil)
  await role('musteri:m3');
  await nav('#/m/etkinlik/' + ne.id); assert(text().includes('Bu etkinliği göremiyorsunuz'), 'non-invited user cannot open event');
  await nav('#/m/davet/' + tok); assert(text().includes('sizi davet ediyor') && text().includes('Telefon numaranız paylaşılmaz'), 'invite link landing');
  await click(`[data-act="s-link-rsvp"][data-t="${tok}"][data-v="katiliyor"]`);
  assert(ne.invites.find(i => i.id === 'm3' && i.via === 'link' && i.status === 'katiliyor') && w.location.hash === '#/m/etkinlik/' + ne.id, 'joined via link');
  await nav('#/m/davet/yok-BOYLE'); assert(text().includes('Davet linki bulunamadı'), 'unknown link error');
  await nav('#/m/gruplar'); assert(text().includes('Padel ikilisi') && text().includes('sizi gruba ekledi'), 'pending group invite for Ece');
  await click('[data-act="s-grp-join"][data-id="g2"]'); assert(grp('g2').members.find(m => m.id === 'm3').status === 'aktif', 'Ece joins group');
  // --- Kaan: link kapatma, iptal, değişiklik, görünürlük
  await role('musteri:m1');
  await nav('#/m/etkinlik/' + ne.id); await click(`[data-act="s-ev-link-off"][data-id="${ne.id}"]`);
  await role('musteri:m3'); await nav('#/m/davet/' + tok); assert(text().includes('artık geçerli değil'), 'closed link no longer opens');
  await nav('#/m/etkinlik/ev2'); assert(text().includes('Geliyor musunuz?'), 'Ece can answer her pending invite');
  await role('musteri:m1');
  await nav('#/m/etkinlik/ev2'); await click('[data-act="s-demo-shift"][data-id="ev2"]');
  await role('musteri:m2'); await nav('#/m/etkinlik/ev2'); assert(text().includes('Rezervasyon değişti') && /saat 20:00 → \d\d:00/.test(text()), 'invitee sees booking change');
  await role('musteri:m1');
  await nav('#/m/rezervasyonlar'); await click(`[data-act="m-cancel"][data-id="${nb.id}"]`); await click(`[data-act="m-cancel-ok"][data-id="${nb.id}"]`);
  await role('musteri:m3'); await nav('#/m/etkinlik/' + ne.id);
  assert(text().includes('Rezervasyon iptal edildi') && !d.querySelector(`[data-act="s-rsvp"][data-id="${ne.id}"]`), 'cancelled booking closes event, no answers');
  await nav('#/m/gruplar'); assert(!text().includes('Yanıt bekleyen davetler') || !text().includes('Çarşamba gecesi · '), 'cancelled event not in pending');
  await nav('#/m/etkinlik/ev1'); assert(text().includes('Bu etkinliği göremiyorsunuz'), 'Ece cannot see Kaan\'s past group event');
  await role('musteri:m1');
  await nav('#/m/kisi/m2'); assert(text().includes('Tamamlanan rezervasyon') && text().includes('ortak grup üyelerine açtı'), 'shared-group member sees Can\'s activity (Can chose group visibility)');
  await nav('#/m/kisi/m3'); assert(text().includes('gizli tutuyor') && !text().includes('Tamamlanan rezervasyon'), 'Ece keeps activity private');
  await nav('#/m/kisi/m5'); assert(text().includes('Bu profili göremiyorsunuz'), 'unknown person not visible');
  // profil ve tercihler
  await nav('#/m/profil'); assert(text().includes('Doğrulandı · kendi rezervasyonu') && text().includes('Davetli · kendi beyanı') && text().includes('Hiç kimse aktivite geçmişinizi görmez'), 'profile: verified vs self-reported activity, private by default');
  const r = d.querySelector('input[data-spref="gorunurluk"][value="grup"]'); r.checked = true; r.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30);
  assert(So().prefs.m1.gorunurluk === 'grup' && text().includes('Ortak gruptaki kişiler'), 'visibility preference saved with preview');
  const sel = d.getElementById('s-rem'); sel.value = 'kapali'; sel.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30);
  assert(So().prefs.m1.hatirlatma === 'kapali' && text().includes('Hatırlatma gönderilmez'), 'reminder preference saved');
  assert(!/sporcu|veli|çocuk adı/i.test(d.getElementById('content').textContent.replace('Spor okulu, çocuk ve veli bilgileri bu profile hiçbir zaman eklenmez', '')), 'no club/child data on social profile');
  // --- Gruplar: oluşturma, devretme, ayrılma, grupla tekrar rezervasyon
  await nav('#/m/gruplar'); await click('[data-act="s-grp-new"]'); set('s-gname', 'ab'); await click('[data-act="s-grp-create"]');
  assert(d.getElementById('s-gname').closest('.field').classList.contains('invalid'), 'group name min length');
  set('s-gname', 'Perşembe Halı Saha Ekibi'); await click('[data-act="s-grp-create"]'); assert(d.getElementById('s-gname-err').textContent.includes('zaten var'), 'duplicate group name (case-insensitive, Turkish)');
  set('s-gname', 'Salı ekibi'); d.querySelector('#s-pick-p input[value="m2"]').checked = true; await click('[data-act="s-grp-create"]');
  const ng = So().groups.find(g => g.name === 'Salı ekibi');
  assert(ng && ng.members.find(m => m.id === 'm2').status === 'davetli' && w.location.hash === '#/m/grup/' + ng.id, 'group created; added people must accept');
  await nav('#/m/grup/g1'); 
  assert(!d.querySelector('[data-act="s-grp-leave"]') && d.querySelector('[data-act="s-grp-delete"]'), 'owner sees delete, not leave');
  await click('[data-act="s-grp-rebook"][data-id="g1"]');
  assert(S().ui.draft && S().ui.draft.group === 'g1' && S().ui.draft.slot === '20:00' && w.location.hash === '#/m/saat', 'rebook with group pre-fills same field and time');
  await click('[data-act="m-summary"]'); await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="basarili"]');
  const gb = Lq().bookings[Lq().bookings.length - 1];
  assert(gb.groupHint === 'g1' && text().includes('Perşembe halı saha ekibi grubunu davet et'), 'after paying, group invite is one tap (not sent automatically)');
  assert(!So().events.some(e => e.booking === gb.id), 'no invite is sent without the organiser\'s action');
  await nav('#/m/grup/g1'); await click('[data-act="s-grp-owner"][data-id="g1"][data-p="m2"]'); await click('[data-act="s-grp-owner-ok"]');
  assert(grp('g1').owner === 'm2' && grp('g1').members.find(m => m.id === 'm1').role === 'uye', 'ownership transferred');
  await nav('#/m/grup/g1'); assert(d.querySelector('[data-act="s-grp-leave"]') && !d.querySelector('[data-act="s-grp-remove"]'), 'former owner is a member now');
  await click('[data-act="s-grp-leave"]'); await click('[data-act="s-grp-leave-ok"]'); assert(grp('g1').members.find(m => m.id === 'm1').status === 'ayrildi', 'member leaves group');
  await nav('#/m/grup/g1'); assert(text().includes('Bu gruba erişiminiz yok'), 'left group is no longer visible');
  // --- Kapsam dışı
  const src = fs.readFileSync(path.join(dir, 'social.js'), 'utf8');
  assert(!/garanti/i.test(src) && !/kontenjan doldu|kişi başı ₺|ilan ver|turnuva oluştur|skor gir/i.test(src.replace(/\/\*[\s\S]*?\*\//, '')), 'no out-of-scope features in social module');
  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack, errors); process.exit(2); });
