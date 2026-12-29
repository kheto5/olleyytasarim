/* D4 · Normal rezervasyon çevresinde sosyal bağlılık (LOY-09…12). KAPSAM ONAYI BEKLİYOR (CTO/CEO).
   Kullanıcı kendi Olleyy rezervasyonuna arkadaş davet eder, kalıcı grup kurar, önceki grubuyla tekrar rezervasyon yapar,
   bildirim tercihlerini ve aktivite geçmişinin görünürlüğünü yönetir.
   YOK (master plan kapsam dışı listesi): Olleyy'nin oyuncu toplaması, kontenjan dolunca onay, kişi başı bedel, ilan, turnuva/skor,
   çocuk hesabı. Ödeme yalnız rezervasyonu yapan kişiye aittir. Gerçek bildirim, link veya paylaşım yoktur. */
(function () {
  "use strict";
  var OP = window.OP, Y = OP.loy, esc = OP.esc;
  var SOC = OP.SOC_EXAMPLE = { maxGroupMembers: 30, remindEveryHours: 12, nameMin: 3, nameMax: 40, titleMax: 60 };

  OP.seeders.push(function (d) {
    var L = d.loy;
    L.customers.forEach(function (c) { if (c.id === "m3") c.demo = true; });
    function bk(cust, date, start) { return L.bookings.filter(function (b) { return b.customer === cust && b.date === date && b.start === start; })[0]; }
    var past = bk("m1", "2026-12-15", "20:00"), today = bk("m1", "2026-12-28", "20:00"), canPast = bk("m2", "2026-12-26", "20:00");
    d.soc = {
      seq: 900,
      demoNow: "2026-12-28 16:00", // demo saati: tarih + saat kuralları buna göre çalışır (gerçek saat kullanılmaz)
      extra: [{ id: "u7", name: "Mert Aydın" }, { id: "u8", name: "Selin Öz" }, { id: "u9", name: "Tolga Yurt" }, { id: "u10", name: "Arda Şen" }],
      groups: [
        { id: "g1", name: "Perşembe halı saha ekibi", sport: "Halı saha", owner: "m1", created: "2026-11-20", link: { token: "grp-7Q2K", active: true },
          members: [{ id: "m1", role: "sahip", status: "aktif" }, { id: "m2", role: "uye", status: "aktif" }, { id: "u7", role: "uye", status: "aktif" }, { id: "u8", role: "uye", status: "aktif" }, { id: "u9", role: "uye", status: "davetli" }] },
        { id: "g2", name: "Padel ikilisi", sport: "Padel", owner: "m2", created: "2026-12-02", link: { token: "grp-P4D3", active: true },
          members: [{ id: "m2", role: "sahip", status: "aktif" }, { id: "m1", role: "uye", status: "aktif" }, { id: "m3", role: "uye", status: "davetli" }] }
      ],
      events: [
        { id: "ev1", booking: past.id, owner: "m1", group: "g1", title: "Perşembe maçı", note: "", created: "2026-12-10 18:00", link: { token: "evt-PAST1", active: false }, snap: { date: past.date, start: past.start, field: past.field },
          invites: [{ id: "m2", status: "katiliyor", via: "grup" }, { id: "u7", status: "katiliyor", via: "grup" }, { id: "u8", status: "katilmiyor", via: "grup" }], log: [{ at: "2026-12-10 18:00", note: "Etkinlik oluşturuldu, grup davet edildi" }] },
        { id: "ev2", booking: today.id, owner: "m1", group: null, title: "Bu akşam 20:00 maç", note: "Kapalı saha, krampon gerekmez.", created: "2026-12-26 12:30", link: { token: "evt-K8M2", active: true }, snap: { date: today.date, start: today.start, field: today.field },
          invites: [{ id: "m2", status: "katiliyor", via: "kisi" }, { id: "m3", status: "bekliyor", via: "kisi" }, { id: "u7", status: "katiliyor", via: "link" }, { id: "u8", status: "katilmiyor", via: "kisi" }, { id: "u10", status: "bekliyor", via: "kisi" }],
          log: [{ at: "2026-12-26 12:30", note: "Etkinlik oluşturuldu, 4 kişi davet edildi" }, { at: "2026-12-26 13:05", note: "Mert Aydın davet linkiyle katıldı" }] },
        { id: "ev3", booking: canPast.id, owner: "m2", group: "g2", title: "Cumartesi oyunu", note: "", created: "2026-12-24 10:00", link: { token: "evt-C3N9", active: false }, snap: { date: canPast.date, start: canPast.start, field: canPast.field },
          invites: [{ id: "m1", status: "katiliyor", via: "grup" }], log: [{ at: "2026-12-24 10:00", note: "Etkinlik oluşturuldu" }] }
      ],
      prefs: {
        m1: { davet: true, degisiklik: true, hatirlatma: "24", yanitsiz: true, kanal: "push", gorunurluk: "yalniz" },
        m2: { davet: true, degisiklik: true, hatirlatma: "2", yanitsiz: true, kanal: "push", gorunurluk: "grup" },
        m3: { davet: true, degisiklik: true, hatirlatma: "kapali", yanitsiz: false, kanal: "eposta", gorunurluk: "yalniz" }
      }
    };
  });

  function S() { return OP.S.soc; }
  function L() { return OP.S.loy; }
  function meId() { return OP.S.ui.customerId || "m1"; }
  function person(id) { return OP.byId(L().customers, id) || OP.byId(S().extra, id) || { id: id, name: "Bilinmeyen kişi" }; }
  function pname(id) { return id === meId() ? person(id).name + " (siz)" : person(id).name; }
  function ini(id) { return person(id).name.split(" ").map(function (x) { return x[0]; }).join(""); }
  function av(id, sm) { return '<span class="avatar' + (sm ? " sm" : "") + OP.avatarClass(id) + '" aria-hidden="true">' + esc(ini(id)) + "</span>"; }
  function group(id) { return OP.byId(S().groups, id); }
  function event(id) { return OP.byId(S().events, id); }
  function seq(p) { return p + (++S().seq); }
  function token(p) { return p + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }
  function fieldName(id) { var x = Y.fieldOf(id); return x ? x.x.name : id; }
  function sportOf(b) { var x = Y.fieldOf(b.field); return x ? x.x.sport : ""; }
  function wd(iso) { return (new Date(iso + "T12:00").getDay() + 6) % 7; }
  function dshort(iso) { return OP.DAYS_SHORT[wd(iso)] + " " + OP.dateTR(iso, { day: "numeric", month: "short" }); }
  function prefs(id) { var p = S().prefs; return p[id] || (p[id] = { davet: true, degisiklik: true, hatirlatma: "24", yanitsiz: true, kanal: "push", gorunurluk: "yalniz" }); }
  function mem(g, id) { return g.members.filter(function (m) { return m.id === id; })[0] || null; }
  function activeMembers(g) { return g.members.filter(function (m) { return m.status === "aktif"; }); }
  function myGroups() { return S().groups.filter(function (g) { var m = mem(g, meId()); return m && m.status === "aktif"; }); }
  function inv(e, id) { return e.invites.filter(function (i) { return i.id === id; })[0] || null; }
  function evByBooking(bid) { return S().events.filter(function (e) { return e.booking === bid; })[0] || null; }
  function canSee(e, id) { if (e.owner === id) return true; var i = inv(e, id); return !!i && i.status !== "cikarildi"; }
  // Durum her zaman rezervasyondan türetilir: etkinlik rezervasyondan bağımsız yaşamaz.
  function nowStr() { return S().demoNow || OP.nowStamp(); }
  function mins(t) { return Date.parse(t.slice(0, 10) + "T" + t.slice(11, 16) + ":00Z") / 60000; }
  function startOf(b) { return b.date + " " + b.start; }
  function notStarted(b) { return !!b && b.status === "onaylandi" && startOf(b) > nowStr(); }
  // Davet açılabilir mi: kendi, Olleyy ile ödenmiş, onaylı, başlamamış ve henüz etkinliği olmayan rezervasyon.
  function canInvite(b) { return !!b && b.customer === meId() && b.pay === "odendi" && notStarted(b) && !evByBooking(b.id); }
  // Başlangıç: rezervasyonun tarihi + saati. Başladıktan sonra yanıt, davet, link ve hatırlatma kapanır.
  // Oynandı yalnız tesis "tamamlandı" işaretleyince; gelmedi ve iptal/iade ayrı durumlardır.
  function evState(e) {
    var b = Y.booking(e.booking);
    if (!b || b.status === "iptal" || b.status === "iade") return "iptal";
    if (b.status === "gelmedi") return "gelmedi";
    if (b.status === "tamamlandi") return "oynandi";
    return notStarted(b) ? "aktif" : "basladi";
  }
  function changed(e) { var b = Y.booking(e.booking); if (!b) return null; var s = e.snap, out = []; if (s.date !== b.date) out.push("tarih " + dshort(s.date) + " → " + dshort(b.date)); if (s.start !== b.start) out.push("saat " + s.start + " → " + b.start); if (s.field !== b.field) out.push("saha " + fieldName(s.field) + " → " + fieldName(b.field)); return out.length ? out.join(", ") : null; }
  function counts(e) { var c = { katiliyor: 0, katilmiyor: 0, bekliyor: 0 }; e.invites.forEach(function (i) { if (c[i.status] !== undefined) c[i.status]++; }); return c; }
  function knownPeople() {
    var me = meId(), set = {};
    myGroups().forEach(function (g) { g.members.forEach(function (m) { if (m.status === "aktif") set[m.id] = 1; }); });
    S().events.forEach(function (e) { if (e.owner === me) e.invites.forEach(function (i) { set[i.id] = 1; }); else if (canSee(e, me)) set[e.owner] = 1; });
    delete set[me];
    return Object.keys(set).sort(function (a, b) { return person(a).name.localeCompare(person(b).name, "tr"); });
  }
  function shareGroup(a, b) { return S().groups.some(function (g) { var x = mem(g, a), y = mem(g, b); return x && y && x.status === "aktif" && y.status === "aktif"; }); }
  function pendingForMe() {
    var me = meId();
    var evs = S().events.filter(function (e) { var i = inv(e, me); return i && i.status === "bekliyor" && evState(e) === "aktif"; });
    var gs = S().groups.filter(function (g) { var m = mem(g, me); return m && m.status === "davetli"; });
    return { events: evs, groups: gs, n: evs.length + gs.length };
  }
  function linkUrl(t) { return "https://olleyy.com/d/" + t; }
  var ST = { katiliyor: ["Katılıyor", "b-success"], katilmiyor: ["Katılmıyor", "b-neutral"], bekliyor: ["Yanıt bekleniyor", "b-warning"], cikarildi: ["Çıkarıldı", "b-neutral"] };
  var EVS = { aktif: ["Yaklaşıyor", "b-brand"], basladi: ["Başladı · sonuç bekleniyor", "b-warning"], oynandi: ["Oynandı", "b-neutral"], gelmedi: ["Gelmedi · oynanmadı", "b-danger"], iptal: ["Rezervasyon iptal edildi", "b-danger"] };
  function badge(pair) { return '<span class="badge ' + pair[1] + '">' + esc(pair[0]) + "</span>"; }
  function scopeNote() { return '<span class="sample-tag" title="CTO/CEO kapsam onayı bekleniyor; tasarım bu onaya göre değişebilir">KAPSAM ONAYI BEKLİYOR</span>'; }
  function payNote() { return '<p class="small muted" style="margin:0">Rezervasyon ve ödeme <b>' + "rezervasyonu yapan kişiye" + "</b> aittir. Davetlilerden Olleyy üzerinden ücret alınmaz; davet yalnız arkadaşlarınızı haberdar eder.</p>"; }

  /* ---------- Kancalar (loyalty-customer.js çağırır) ---------- */
  OP.mHooks = {
    navBadge: function () { return pendingForMe().n; },
    cardLine: function (b) {
      var e = evByBooking(b.id); if (!e) return "";
      var c = counts(e);
      return '<a class="small strong" href="#/m/etkinlik/' + e.id + '">☷ ' + esc(e.title) + " · " + c.katiliyor + " katılıyor" + (c.bekliyor ? ", " + c.bekliyor + " yanıt bekleniyor" : "") + "</a>";
    },
    bookingSection: function (b) {
      var e = evByBooking(b.id);
      if (e) return '<section class="card card-pad stack"><div class="row"><span class="strong" style="flex:1">Arkadaş daveti</span>' + badge(EVS[evState(e)]) + '</div><div class="small">' + esc(e.title) + " · " + counts(e).katiliyor + ' kişi katılıyor</div><a class="btn btn-secondary btn-sm" style="align-self:flex-start" href="#/m/etkinlik/' + e.id + '">Davet listesini aç</a></section>';
      if (b.status !== "onaylandi" || b.customer !== meId()) return "";
      if (!canInvite(b)) return '<section class="card card-pad stack"><span class="strong">Arkadaş daveti</span><div class="small muted">' + (b.pay !== "odendi" ? "Davet, ödeme tamamlanınca açılır." : "Maç saati başladı; bu rezervasyon için davet kapandı. Tesis maçı tamamlandı olarak işaretleyince oynandı sayılır.") + "</div></section>";
      var hint = b.groupHint && group(b.groupHint); if (hint && !myGroups().some(function (g) { return g.id === hint.id; })) hint = null;
      return '<section class="card card-pad stack"><div class="row"><span class="strong" style="flex:1">Arkadaşlarını davet et</span>' + scopeNote() + '</div><div class="small">Bu rezervasyona kimlerin geleceğini görmek için arkadaşlarınızı ya da grubunuzu davet edin. Davet yalnız davet ettiğiniz kişilere görünür.</div>' +
        '<div class="row wrap">' + (hint ? '<button class="btn btn-primary btn-sm" data-act="s-ev-new" data-id="' + b.id + '" data-group="' + hint.id + '">' + esc(hint.name) + " grubunu davet et</button>" : "") + '<button class="btn ' + (hint ? "btn-secondary" : "btn-primary") + ' btn-sm" data-act="s-ev-new" data-id="' + b.id + '">Davet oluştur</button></div>' + payNote() + "</section>";
    },
    resultSection: function (b) {
      if (!b || b.customer !== meId()) return "";
      var ex = evByBooking(b.id);
      if (ex) return '<div class="stack" style="gap:6px;align-items:center"><a class="btn btn-secondary btn-sm" href="#/m/etkinlik/' + ex.id + '">☷ Davet listesini aç</a></div>';
      if (!canInvite(b)) return b.status === "onaylandi" && b.pay === "odendi" ? '<div class="small muted" style="text-align:center">Maç saati başladığı için davet kapandı.</div>' : "";
      var hint = b.groupHint && group(b.groupHint); if (hint && !myGroups().some(function (g) { return g.id === hint.id; })) hint = null;
      return '<div class="stack" style="gap:6px;align-items:center"><span class="small muted">Kimlerin geleceğini görmek ister misiniz?</span><div class="row wrap" style="justify-content:center">' + (hint ? '<button class="btn btn-secondary btn-sm" data-act="s-ev-new" data-id="' + b.id + '" data-group="' + hint.id + '">☷ ' + esc(hint.name) + " grubunu davet et</button>" : '<button class="btn btn-secondary btn-sm" data-act="s-ev-new" data-id="' + b.id + '">☷ Arkadaşlarını davet et</button>') + "</div></div>";
    }
  };

  /* ---------- Gruplar ve davetlerim (LOY-10, LOY-09) ---------- */
  function evRow(e, mine) {
    var b = Y.booking(e.booking), c = counts(e), i = inv(e, meId());
    return '<a class="li" href="#/m/etkinlik/' + e.id + '" style="text-decoration:none;color:inherit"><div class="grow"><div class="strong">' + esc(e.title) + '</div><div class="small muted">' + esc(Y.fac(b.facility).name) + " · " + esc(dshort(b.date)) + " " + b.start + (mine ? " · " + c.katiliyor + " katılıyor" : " · düzenleyen " + esc(person(e.owner).name)) + "</div></div>" + (mine || !i ? badge(EVS[evState(e)]) : (evState(e) === "aktif" ? badge(ST[i.status]) : badge(EVS[evState(e)]))) + "</a>";
  }
  function viewGroups() {
    var pend = pendingForMe(), gs = myGroups();
    var invited = S().events.filter(function (e) { return e.owner !== meId() && canSee(e, meId()); }).sort(function (a, b) { var x = Y.booking(a.booking), y = Y.booking(b.booking); return (x.date + x.start) < (y.date + y.start) ? 1 : -1; });
    var mine = S().events.filter(function (e) { return e.owner === meId(); }).sort(function (a, b) { var x = Y.booking(a.booking), y = Y.booking(b.booking); return (x.date + x.start) < (y.date + y.start) ? 1 : -1; });
    var pendHtml = pend.n ? '<section class="card"><div class="card-head"><span class="strong">Yanıt bekleyen davetler</span><span class="badge b-warning">' + pend.n + "</span></div><div class=\"list\">" +
      pend.events.map(function (e) { var b = Y.booking(e.booking); return '<div class="li wrap-m"><div class="grow"><a class="strong" href="#/m/etkinlik/' + e.id + '">' + esc(e.title) + '</a><div class="small muted">' + esc(person(e.owner).name) + " davet etti · " + esc(Y.fac(b.facility).name) + " · " + esc(dshort(b.date)) + " " + b.start + '</div></div><div class="row"><button class="btn btn-primary btn-sm" data-act="s-rsvp" data-id="' + e.id + '" data-v="katiliyor">Katılıyorum</button><button class="btn btn-secondary btn-sm" data-act="s-rsvp" data-id="' + e.id + '" data-v="katilmiyor">Katılamıyorum</button></div></div>'; }).join("") +
      pend.groups.map(function (g) { return '<div class="li wrap-m"><div class="grow"><div class="strong">' + esc(g.name) + '</div><div class="small muted">' + esc(person(g.owner).name) + " sizi gruba ekledi · " + activeMembers(g).length + ' üye</div></div><div class="row"><button class="btn btn-primary btn-sm" data-act="s-grp-join" data-id="' + g.id + '">Katıl</button><button class="btn btn-secondary btn-sm" data-act="s-grp-decline" data-id="' + g.id + '">Reddet</button></div></div>'; }).join("") + "</div></section>" : "";
    var body = '<div class="row wrap" style="align-items:flex-end"><h1 class="dsk" style="flex:1">Gruplar ve davetler</h1>' + scopeNote() + '</div>' + pendHtml +
      '<div class="cgrid"><div class="stack"><div class="row"><h2 class="sec" style="flex:1">Gruplarım</h2><button class="btn btn-primary btn-sm" data-act="s-grp-new">+ Yeni grup</button></div>' +
      (gs.length ? '<div class="grid g-2">' + gs.map(function (g) { var am = activeMembers(g); return '<a class="card card-pad stack" style="gap:8px;text-decoration:none;color:inherit" href="#/m/grup/' + g.id + '"><div class="row"><span class="strong" style="flex:1">' + esc(g.name) + "</span>" + (g.owner === meId() ? '<span class="badge b-brand">Sahibi</span>' : '<span class="badge b-neutral">Üye</span>') + '</div><div class="small muted">' + esc(g.sport) + " · " + am.length + ' üye</div><div class="avs">' + am.slice(0, 6).map(function (m) { return av(m.id, true); }).join("") + "</div></a>"; }).join("") + "</div>"
        : '<div class="card">' + OP.emptyBox("☷", "Henüz grubunuz yok", "Birlikte oynadığınız arkadaşlarınızla bir grup kurun; sonraki rezervasyonda tek dokunuşla davet edin.", '<button class="btn btn-primary" data-act="s-grp-new">Grup kur</button>') + "</div>") +
      '<h2 class="sec">Düzenlediğim etkinlikler</h2><section class="card"><div class="list">' + (mine.length ? mine.map(function (e) { return evRow(e, true); }).join("") : OP.emptyBox("▦", "Düzenlediğiniz etkinlik yok", "Rezervasyon detayından arkadaşlarınızı davet edebilirsiniz.")) + "</div></section></div>" +
      '<div class="stack sticky-side"><h2 class="sec">Davet edildiğim etkinlikler</h2><section class="card"><div class="list">' + (invited.length ? invited.map(function (e) { return evRow(e, false); }).join("") : OP.emptyBox("✉", "Davet yok", "Arkadaşlarınız sizi davet ettiğinde burada görünür.")) + "</div></section>" + payNote() + "</div></div>";
    return OP.cshell("gruplar", "Gruplar", "", body);
  }
  function viewGroup(id) {
    var g = group(id), me = meId(), m = g && mem(g, me);
    if (!g || !m || (m.status !== "aktif" && m.status !== "davetli")) return OP.cshell("gruplar", "Grup", "", '<div class="card">' + OP.emptyBox("☷", "Bu gruba erişiminiz yok", "Grup yalnız üyelerine görünür. Grup sahibinden davet isteyin.", '<a class="btn btn-primary" href="#/m/gruplar">Gruplarıma dön</a>') + "</div>", "#/m/gruplar");
    if (m.status === "davetli") return OP.cshell("gruplar", g.name, "", '<div class="card card-pad stack" style="max-width:560px;margin:0 auto"><h1 style="margin:0">' + esc(g.name) + '</h1><div class="small muted">' + esc(person(g.owner).name) + " sizi bu gruba ekledi · " + activeMembers(g).length + ' üye</div><p style="margin:0">Katılırsanız grup üyeleri adınızı görür ve sizi bu grubun etkinliklerine davet edebilir.</p><div class="row"><button class="btn btn-primary" data-act="s-grp-join" data-id="' + g.id + '">Katıl</button><button class="btn btn-secondary" data-act="s-grp-decline" data-id="' + g.id + '">Reddet</button></div></div>', "#/m/gruplar");
    var own = g.owner === me, evs = S().events.filter(function (e) { return e.group === g.id && canSee(e, me); });
    var last = evs.filter(function (e) { var b = Y.booking(e.booking); return b && b.status === "tamamlandi"; }).sort(function (a, b) { return Y.booking(a.booking).date < Y.booking(b.booking).date ? 1 : -1; })[0];
    var members = '<section class="card"><div class="card-head"><span class="strong">Üyeler</span><span class="small muted">' + activeMembers(g).length + " / " + SOC.maxGroupMembers + ' (örnek sınır)</span></div><div class="list">' + g.members.filter(function (x) { return x.status === "aktif" || x.status === "davetli"; }).map(function (x) {
      return '<div class="li wrap-m">' + av(x.id) + '<div class="grow"><a class="strong" href="#/m/kisi/' + x.id + '" style="color:inherit">' + esc(pname(x.id)) + '</a><div class="small muted">' + (x.role === "sahip" ? "Grup sahibi" : x.status === "davetli" ? "Davet edildi, yanıt bekleniyor" : "Üye") + "</div></div>" +
        (own && x.id !== me ? (x.status === "davetli" ? '<button class="btn btn-ghost btn-sm" data-act="s-grp-remove" data-id="' + g.id + '" data-p="' + x.id + '">Daveti geri al</button>' : '<button class="btn btn-ghost btn-sm" data-act="s-grp-owner" data-id="' + g.id + '" data-p="' + x.id + '">Sahip yap</button><button class="btn btn-ghost btn-sm" data-act="s-grp-remove" data-id="' + g.id + '" data-p="' + x.id + '">Çıkar</button>') : "") + "</div>";
    }).join("") + "</div></section>";
    var side = '<div class="stack sticky-side"><section class="card card-pad stack"><span class="strong">Tekrar oynayın</span>' + (last ? '<div class="small">Son oyun: ' + esc(Y.fac(Y.booking(last.booking).facility).name) + " · " + esc(dshort(Y.booking(last.booking).date)) + " " + Y.booking(last.booking).start + '</div><button class="btn btn-primary" data-act="s-grp-rebook" data-id="' + g.id + '">↻ Bu grupla tekrar rezervasyon</button><div class="small muted">Aynı saha ve saat önerilir; rezervasyonu ve ödemeyi siz yaparsınız. Ödemeden sonra grubu tek dokunuşla davet edersiniz.</div>' : '<div class="small muted">Bu grupla tamamlanmış bir oyun yok. Rezervasyon yaptıktan sonra grubu davet edin.</div><a class="btn btn-secondary" href="#/m">Tesis keşfet</a>') + "</section>" +
      '<section class="card card-pad stack"><span class="strong">Gruba davet linki</span>' + (g.link.active ? '<code class="small">' + esc(linkUrl(g.link.token)) + '</code><div class="row wrap"><button class="btn btn-secondary btn-sm" data-act="s-copy" data-v="' + esc(linkUrl(g.link.token)) + '">Linki kopyala</button><a class="btn btn-ghost btn-sm" href="#/m/davet/' + g.link.token + '">Önizle</a>' + (own ? '<button class="btn btn-ghost btn-sm" data-act="s-grp-link-off" data-id="' + g.id + '">Linki kapat</button>' : "") + "</div>" : '<div class="small muted">Link kapalı.</div>' + (own ? '<button class="btn btn-secondary btn-sm" style="align-self:flex-start" data-act="s-grp-link-new" data-id="' + g.id + '">Yeni link oluştur</button>' : "")) + '<div class="small muted">Linki açan kişi katılmak için onay verir; grup sahibi istediği zaman çıkarabilir. Gerçek link üretilmez (demo).</div></section>' +
      (own ? '<button class="btn btn-ghost" style="color:var(--danger-600)" data-act="s-grp-delete" data-id="' + g.id + '">Grubu sil</button>' : '<button class="btn btn-ghost" style="color:var(--danger-600)" data-act="s-grp-leave" data-id="' + g.id + '">Gruptan ayrıl</button>') + "</div>";
    var head = '<div class="row wrap"><div style="flex:1"><h1>' + esc(g.name) + '</h1><div class="muted">' + esc(g.sport) + " · " + (own ? "Sahibi sizsiniz" : "Sahibi " + esc(person(g.owner).name)) + "</div></div>" + (own ? '<button class="btn btn-secondary btn-sm" data-act="s-grp-add" data-id="' + g.id + '"' + (activeMembers(g).length >= SOC.maxGroupMembers ? ' disabled title="Grup dolu"' : "") + ">+ Üye davet et</button>" : "") + "</div>";
    var evHtml = '<h2 class="sec">Grubun etkinlikleri</h2><section class="card"><div class="list">' + (evs.length ? evs.map(function (e) { return evRow(e, e.owner === me); }).join("") : OP.emptyBox("▦", "Henüz etkinlik yok", "Bir rezervasyona bu grubu davet ettiğinizde burada görünür.")) + "</div></section>";
    return OP.cshell("gruplar", g.name, g.sport, head + '<div class="cgrid"><div class="stack">' + members + evHtml + "</div>" + side + "</div>", "#/m/gruplar");
  }

  /* ---------- Etkinlik (LOY-09, LOY-11) ---------- */
  function viewEvent(id) {
    var e = event(id), me = meId();
    if (!e || !canSee(e, me)) return OP.cshell("gruplar", "Etkinlik", "", '<div class="card">' + OP.emptyBox("✉", "Bu etkinliği göremiyorsunuz", "Etkinlikler yalnız düzenleyene ve davet edilenlere görünür.", '<a class="btn btn-primary" href="#/m/gruplar">Davetlerime dön</a>') + "</div>", "#/m/gruplar");
    var b = Y.booking(e.booking), f = Y.fac(b.facility), st = evState(e), own = e.owner === me, c = counts(e), my = inv(e, me), ch = changed(e);
    var banner = st === "iptal" ? '<div class="alert alert-danger"><span class="ai">!</span><div><b>Rezervasyon ' + (b.status === "iade" ? "iade edildi" : "iptal edildi") + ".</b> Etkinlik kapandı; davetlilere bilgi verildi (demo). Yanıt verilemez.</div></div>"
      : st === "oynandi" ? '<div class="alert alert-info"><span class="ai">i</span><div>Bu oyun ' + esc(dshort(b.date)) + " tarihinde oynandı; tesis tamamlandı olarak işaretledi." + (e.group ? " Grupla tekrar oynamak için grup sayfasını açın." : "") + "</div></div>"
      : st === "gelmedi" ? '<div class="alert alert-danger"><span class="ai">!</span><div><b>Gelmedi · oynanmadı.</b> Tesis bu rezervasyonu gelmedi olarak işaretledi. Bu oyun kimsenin aktivitesine sayılmaz.</div></div>'
      : st === "basladi" ? '<div class="alert alert-warning"><span class="ai">!</span><div><b>Maç saati başladı.</b> Yanıtlar, davetler ve hatırlatmalar kapandı. Tesis maçı tamamlandı olarak işaretleyince oynandı sayılır; o zamana kadar sonuç bekleniyor.</div></div>' : "";
    if (ch && st === "aktif") banner += '<div class="alert alert-warning"><span class="ai">!</span><div><b>Rezervasyon değişti:</b> ' + esc(ch) + ". Davetlilere bilgi verildi (demo). Yanıtınızı kontrol edin.</div></div>";
    var info = '<section class="card card-pad stack"><div class="row"><h1 style="flex:1;margin:0">' + esc(e.title) + "</h1>" + badge(EVS[st]) + '</div><dl class="kv"><dt>Tesis</dt><dd>' + esc(f.name) + " · " + esc(f.area) + "</dd><dt>Saha</dt><dd>" + esc(fieldName(b.field)) + "</dd><dt>Tarih</dt><dd>" + esc(OP.DAYS[wd(b.date)]) + ", " + OP.dateTR(b.date, { day: "numeric", month: "long" }) + " · " + b.start + "–" + b.end + "</dd><dt>Düzenleyen</dt><dd>" + esc(pname(e.owner)) + "</dd>" + (e.group ? "<dt>Grup</dt><dd>" + esc(group(e.group) ? group(e.group).name : "Silinmiş grup") + "</dd>" : "") + (e.note ? "<dt>Not</dt><dd>" + esc(e.note) + "</dd>" : "") + "<dt>Görünürlük</dt><dd>Yalnız davet edilenler</dd></dl>" + payNote() + "</section>";
    var rsvp = !own && st === "aktif" ? '<section class="card card-pad stack"><span class="strong">Geliyor musunuz?</span><div class="row wrap"><button class="btn ' + (my.status === "katiliyor" ? "btn-primary" : "btn-secondary") + '" data-act="s-rsvp" data-id="' + e.id + '" data-v="katiliyor" aria-pressed="' + (my.status === "katiliyor") + '">✓ Katılıyorum</button><button class="btn ' + (my.status === "katilmiyor" ? "btn-primary" : "btn-secondary") + '" data-act="s-rsvp" data-id="' + e.id + '" data-v="katilmiyor" aria-pressed="' + (my.status === "katilmiyor") + '">Katılamıyorum</button></div><div class="small muted">' + (my.status === "bekliyor" ? "Henüz yanıt vermediniz." : "Yanıtınızı maç başlayana kadar değiştirebilirsiniz.") + " Yanıtınız yalnız düzenleyene ve davetlilere görünür.</div></section>" : "";
    var list = '<section class="card"><div class="card-head"><span class="strong">Kimler geliyor</span><span class="small muted">' + c.katiliyor + " katılıyor · " + c.katilmiyor + " katılmıyor · " + c.bekliyor + ' yanıt bekleniyor</span></div><div class="list"><div class="li">' + av(e.owner) + '<div class="grow"><div class="strong">' + esc(pname(e.owner)) + '</div><div class="small muted">Düzenleyen · rezervasyon sahibi</div></div>' + badge(["Katılıyor", "b-success"]) + "</div>" +
      e.invites.filter(function (i) { return i.status !== "cikarildi"; }).map(function (i) { return '<div class="li">' + av(i.id) + '<div class="grow"><div class="strong">' + esc(pname(i.id)) + '</div><div class="small muted">' + ({ grup: "Grup daveti", link: "Davet linkiyle", kisi: "Kişisel davet" }[i.via] || "") + "</div></div>" + badge(ST[i.status]) + (own && st === "aktif" ? '<button class="btn btn-ghost btn-sm" data-act="s-ev-remove" data-id="' + e.id + '" data-p="' + i.id + '" aria-label="' + esc(person(i.id).name) + ' davetini kaldır">Kaldır</button>' : "") + "</div>"; }).join("") + "</div></section>";
    var tools = own && st === "aktif" ? '<section class="card card-pad stack"><span class="strong">Davet yönetimi</span><button class="btn btn-primary" data-act="s-ev-invite" data-id="' + e.id + '">+ Kişi veya grup davet et</button><button class="btn btn-secondary" data-act="s-ev-remind" data-id="' + e.id + '"' + (c.bekliyor ? "" : " disabled") + ">Yanıt vermeyenlere hatırlat (" + c.bekliyor + ")</button>" + (e.lastRemind ? '<div class="small muted">Son hatırlatma: ' + esc(e.lastRemind) + " · en sık " + SOC.remindEveryHours + " saatte bir (örnek)</div>" : '<div class="small muted">Hatırlatma en sık ' + SOC.remindEveryHours + " saatte bir gönderilir (örnek).</div>") +
      '<div class="divider"></div><span class="strong small">Davet linki</span>' + (e.link.active ? '<code class="small">' + esc(linkUrl(e.link.token)) + '</code><div class="row wrap"><button class="btn btn-secondary btn-sm" data-act="s-copy" data-v="' + esc(linkUrl(e.link.token)) + '">Linki kopyala</button><a class="btn btn-ghost btn-sm" href="#/m/davet/' + e.link.token + '">Önizle</a><button class="btn btn-ghost btn-sm" data-act="s-ev-link-off" data-id="' + e.id + '">Linki kapat</button></div>' : '<div class="small muted">Link kapalı; yalnız seçtiğiniz kişiler görür.</div><button class="btn btn-secondary btn-sm" style="align-self:flex-start" data-act="s-ev-link-new" data-id="' + e.id + '">Link oluştur</button>') +
      '<div class="small muted">Linki açan Olleyy kullanıcısı katılım yanıtı verebilir. Linki kapatmak eski linki geçersiz yapar. Rezervasyonu iptal etmek için rezervasyon sayfasını kullanın; etkinlik de kapanır.</div><a class="small strong" href="#/m/rezervasyon/' + b.id + '">Rezervasyona git</a>' +
      '<div class="divider"></div><div class="small muted"><b>Demo:</b> tesis rezervasyon saatini değiştirirse davetliler bilgilendirilir.</div><button class="btn btn-ghost btn-sm" style="align-self:flex-start" data-act="s-demo-shift" data-id="' + e.id + '">Demo: tesis rezervasyon saatini değiştirdi</button></section>' : "";
    var cl = [["2026-12-28 16:00", "28 Ara 16:00 (varsayılan)"], [b.date + " " + String(Number(b.start.slice(0, 2)) - 1).padStart(2, "0") + ":59", "Başlamadan 1 dk önce"], [startOf(b), "Başlangıç anı (" + b.start + ")"], [b.date + " " + String(Math.min(23, Number(b.start.slice(0, 2)) + 3)).padStart(2, "0") + ":00", "Maçtan sonra"]];
    if (!cl.some(function (x) { return x[0] === nowStr(); })) cl.push([nowStr(), nowStr().slice(5) + " (şu an)"]);
    var clock = '<section class="card card-pad stack"><label class="small" for="s-clock"><b>Demo saati</b> · yalnız prototip</label><select class="input" id="s-clock" data-sclock="1">' + OP.options(cl, nowStr()) + '</select><span class="small muted">Yanıt ve davet kuralları rezervasyonun başlangıç saatine göre çalışır.</span></section>';
    var log = '<section class="card card-pad stack"><span class="strong">Etkinlik geçmişi</span><ul class="timeline">' + e.log.slice().reverse().map(function (x) { return "<li><div>" + esc(x.note) + '</div><div class="small muted">' + esc(x.at) + "</div></li>"; }).join("") + "</ul></section>";
    return OP.cshell("gruplar", e.title, f.name, banner + '<div class="cgrid"><div class="stack">' + info + rsvp + list + "</div><div class=\"stack sticky-side\">" + tools + log + clock + "</div></div>", own ? "#/m/rezervasyon/" + b.id : "#/m/gruplar");
  }

  /* ---------- Davet linki açılışı ---------- */
  function viewInvite(tok) {
    var me = meId(), e = S().events.filter(function (x) { return x.link.token === tok; })[0], g = !e && S().groups.filter(function (x) { return x.link.token === tok; })[0];
    function box(icon, t, s, a) { return OP.cshell("gruplar", "Davet", "", '<div class="card" style="max-width:560px;margin:0 auto">' + OP.emptyBox(icon, t, s, a || '<a class="btn btn-primary" href="#/m">Keşfete dön</a>') + "</div>", "#/m/gruplar"); }
    if (!e && !g) return box("!", "Davet linki bulunamadı", "Link hatalı yazılmış olabilir. Davet edeninizden yeni link isteyin.");
    if (e) {
      if (!e.link.active) return box("!", "Bu davet linki artık geçerli değil", "Düzenleyen linki kapattı veya yeniledi. Davet edeninizden yeni link isteyin.");
      var st = evState(e), b = Y.booking(e.booking);
      if (st === "iptal") return box("×", "Bu etkinlik iptal edildi", "Rezervasyon iptal edildiği için etkinlik kapandı.");
      if (st === "oynandi") return box("i", "Bu etkinlik geçti", "Oyun " + dshort(b.date) + " tarihinde oynandı.");
      if (st === "gelmedi") return box("i", "Bu oyun oynanmadı", "Tesis rezervasyonu gelmedi olarak işaretledi.");
      if (st === "basladi") return box("i", "Maç saati başladı", "Yanıtlar maç başlangıcında (" + b.start + ") kapandı.");
      if (e.owner === me) return box("☷", "Bu sizin etkinliğiniz", "Davet linkini paylaştığınız kişiler bu ekranı görür.", '<a class="btn btn-primary" href="#/m/etkinlik/' + e.id + '">Etkinliğe git</a>');
      var i = inv(e, me);
      if (i && i.status === "cikarildi") return box("!", "Bu etkinliğe katılamazsınız", "Düzenleyen sizi davet listesinden çıkardı.");
      if (i) return box("✓", "Zaten davetlisiniz", "Yanıtınız: " + ST[i.status][0] + ".", '<a class="btn btn-primary" href="#/m/etkinlik/' + e.id + '">Etkinliği aç</a>');
      return OP.cshell("gruplar", "Davet", "", '<div class="card card-pad stack" style="max-width:560px;margin:0 auto"><span class="small muted">' + esc(person(e.owner).name) + ' sizi davet ediyor</span><h1 style="margin:0">' + esc(e.title) + '</h1><div>' + esc(Y.fac(b.facility).name) + " · " + esc(fieldName(b.field)) + "<br>" + esc(OP.DAYS[wd(b.date)]) + ", " + OP.dateTR(b.date, { day: "numeric", month: "long" }) + " · " + b.start + "–" + b.end + '</div><div class="small muted">' + counts(e).katiliyor + ' kişi katılıyor</div><div class="row wrap"><button class="btn btn-primary" data-act="s-link-rsvp" data-t="' + tok + '" data-v="katiliyor">✓ Katılıyorum</button><button class="btn btn-secondary" data-act="s-link-rsvp" data-t="' + tok + '" data-v="katilmiyor">Katılamıyorum</button></div><div class="small muted">Yanıt verdiğinizde adınız düzenleyene ve diğer davetlilere görünür. Telefon numaranız paylaşılmaz.</div>' + payNote() + "</div>", "#/m/gruplar");
    }
    if (!g.link.active) return box("!", "Bu grup linki artık geçerli değil", "Grup sahibi linki kapattı. Yeni link isteyin.");
    var m = mem(g, me);
    if (m && m.status === "aktif") return box("☷", "Zaten bu grubun üyesisiniz", "", '<a class="btn btn-primary" href="#/m/grup/' + g.id + '">Gruba git</a>');
    if (m && m.status === "cikarildi") return box("!", "Bu gruba linkle katılamazsınız", "Grup sahibi sizi gruptan çıkardı. Yeniden katılmak için sahibin sizi yeniden davet etmesi gerekir.");
    if (activeMembers(g).length >= SOC.maxGroupMembers) return box("!", "Grup dolu", "Grup üye sınırına ulaştı (" + SOC.maxGroupMembers + ", örnek). Grup sahibiyle iletişime geçin.");
    return OP.cshell("gruplar", "Grup daveti", "", '<div class="card card-pad stack" style="max-width:560px;margin:0 auto"><span class="small muted">' + esc(person(g.owner).name) + ' sizi gruba çağırıyor</span><h1 style="margin:0">' + esc(g.name) + '</h1><div class="small muted">' + esc(g.sport) + " · " + activeMembers(g).length + ' üye</div><p style="margin:0">Katılırsanız grup üyeleri adınızı görür ve sizi bu grubun etkinliklerine davet edebilir. İstediğiniz zaman ayrılabilirsiniz.</p><div class="row"><button class="btn btn-primary" data-act="s-link-join" data-t="' + tok + '">Gruba katıl</button><a class="btn btn-secondary" href="#/m">Vazgeç</a></div></div>', "#/m/gruplar");
  }

  /* ---------- Profil: aktivite geçmişi, görünürlük, bildirim (LOY-12, LOY-11) ---------- */
  function activity(id) {
    var bs = L().bookings.filter(function (b) { return b.customer === id && b.status === "tamamlandi" && b.pay === "odendi"; });
    var sports = {}, facs = {}; bs.forEach(function (b) { sports[sportOf(b)] = (sports[sportOf(b)] || 0) + 1; facs[b.facility] = 1; });
    // Davetli katılım: yalnız tesisin tamamladığı rezervasyonlar ve "katılıyorum" yanıtı (öz-beyan). Gelmedi, iptal, iade sayılmaz.
    var joined = S().events.filter(function (e) { var i = inv(e, id); return e.owner !== id && i && i.status === "katiliyor" && evState(e) === "oynandi"; });
    var pending = L().bookings.filter(function (b) { return b.customer === id && b.status === "onaylandi" && !notStarted(b); }).length +
      S().events.filter(function (e) { var i = inv(e, id); return e.owner !== id && i && i.status === "katiliyor" && evState(e) === "basladi"; }).length;
    var last = bs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
    return { bookings: bs, sports: sports, facs: Object.keys(facs), joined: joined, last: last, pending: pending };
  }
  function activityHtml(a, full) {
    var sp = Object.keys(a.sports).map(function (k) { return esc(k) + " " + a.sports[k]; }).join(" · ") || "—";
    return '<div class="grid g-3"><div class="card card-pad stat"><span class="lbl">Tamamlanan rezervasyon</span><span class="val">' + a.bookings.length + '</span><span class="small muted">Olleyy ile ödenmiş, tesisin tamamladığı</span></div><div class="card card-pad stat"><span class="lbl">Spor</span><span class="val" style="font-size:18px">' + sp + '</span></div><div class="card card-pad stat"><span class="lbl">Davetli katıldığı oyun</span><span class="val">' + a.joined.length + '</span><span class="small muted">Kendi beyanı; tesis maçı tamamladı</span></div></div>' +
      (full ? '<section class="card"><div class="card-head"><span class="strong">Aktivite geçmişi</span><span class="small muted">' + a.facs.length + " tesis</span></div><div class=\"list\">" + (a.bookings.length + a.joined.length ? a.bookings.slice().sort(function (x, y) { return x.date < y.date ? 1 : -1; }).map(function (b) { return '<div class="li"><div class="grow"><div class="strong">' + esc(Y.fac(b.facility).name) + '</div><div class="small muted">' + esc(dshort(b.date)) + " " + b.start + " · " + esc(fieldName(b.field)) + '</div></div><span class="badge b-success">Doğrulandı · kendi rezervasyonu</span></div>'; }).join("") + a.joined.map(function (e) { var b = Y.booking(e.booking); return '<div class="li"><div class="grow"><div class="strong">' + esc(Y.fac(b.facility).name) + '</div><div class="small muted">' + esc(dshort(b.date)) + " " + b.start + " · " + esc(person(e.owner).name) + ' davet etti</div></div><span class="badge b-neutral">Davetli · kendi beyanı</span></div>'; }).join("") : OP.emptyBox("★", "Henüz aktivite yok", "")) + "</div>" + (a.pending ? '<div class="small muted" style="padding:10px 18px">' + a.pending + " oyun sonuç bekliyor; tesis tamamlandı olarak işaretleyince eklenir. Gelmedi, iptal ve iade edilen rezervasyonlar hiç sayılmaz.</div>" : "") + "</section>" : "");
  }
  function viewProfile() {
    var id = meId(), p = prefs(id), a = activity(id);
    function sw(k, label, help) { return '<label class="switch-row"><input type="checkbox" data-spref="' + k + '"' + (p[k] ? " checked" : "") + '><span><b>' + esc(label) + '</b><br><span class="small muted">' + esc(help) + "</span></span></label>"; }
    function rad(k, v, label) { return '<label class="check-inline"><input type="radio" name="' + k + '" data-spref="' + k + '" value="' + v + '"' + (p[k] === v ? " checked" : "") + "> " + esc(label) + "</label>"; }
    var preview = p.gorunurluk === "grup" ? "Ortak gruptaki kişiler: tamamlanan rezervasyon sayısı (" + a.bookings.length + "), oynadığınız sporlar ve son oyun tarihi. Tesis adları, saatler ve ödeme bilgisi görünmez." : "Hiç kimse aktivite geçmişinizi görmez. Grup üyeleri yalnız adınızı görür.";
    var reminderText = p.hatirlatma === "kapali" ? "Hatırlatma gönderilmez." : "“Yarın 20:00 Demo Arena Spor Tesisleri · Halı Saha 1. 4 kişi katılıyor.”".replace("Yarın", p.hatirlatma === "2" ? "2 saat sonra" : "Yarın");
    var body = '<div class="row wrap" style="align-items:flex-end"><div style="flex:1"><h1>' + esc(person(id).name) + '</h1><div class="muted">Olleyy üyesi · ' + OP.dateTR((OP.byId(L().customers, id) || {}).since || OP.S.today, { month: "long", year: "numeric" }) + "’den beri</div></div>" + scopeNote() + "</div>" +
      activityHtml(a, true) +
      '<div class="grid g-2"><section class="card card-pad stack"><span class="strong">Aktivite geçmişimi kim görsün?</span>' + rad("gorunurluk", "yalniz", "Yalnız ben (varsayılan)") + rad("gorunurluk", "grup", "Ortak gruplarımdaki kişiler") + '<div class="alert alert-info"><span class="ai">i</span><div><b>Önizleme:</b> ' + esc(preview) + '</div></div><div class="small muted">Herkese açık profil ve arama bu aşamada yok (açık karar). Spor okulu, çocuk ve veli bilgileri bu profile hiçbir zaman eklenmez.</div></section>' +
      '<section class="card card-pad stack"><span class="strong">Bildirim tercihleri</span>' + sw("davet", "Davet geldiğinde", "Biri sizi etkinliğe veya gruba davet ettiğinde") + sw("degisiklik", "Rezervasyon değişince veya iptal olunca", "Davetli olduğunuz oyunun saati, sahası değişirse ya da iptal edilirse") + sw("yanitsiz", "Davetlilerim yanıt vermezse bana hatırlat", "Düzenlediğiniz etkinlikte oyundan 1 gün önce (örnek)") +
      '<div class="field"><label for="s-rem">Maç hatırlatması</label><select class="input" id="s-rem" data-spref="hatirlatma">' + OP.options([["24", "1 gün önce"], ["2", "2 saat önce"], ["kapali", "Kapalı"]], p.hatirlatma) + '</select></div><div class="field"><label for="s-kanal">Kanal</label><select class="input" id="s-kanal" data-spref="kanal">' + OP.options([["push", "Uygulama bildirimi"], ["eposta", "E-posta"], ["sms", "SMS"]], p.kanal) + '</select><span class="help">Gerçek bildirim gönderilmez (demo).</span></div><div class="small"><b>Örnek metin:</b> ' + esc(reminderText) + "</div></section></div>";
    return OP.cshell("profil", "Profilim", "", body);
  }
  function viewPerson(id) {
    var me = meId();
    if (id === me) return viewProfile();
    var known = knownPeople().indexOf(id) >= 0, shared = shareGroup(me, id), vis = (S().prefs[id] || {}).gorunurluk || "yalniz";
    if (!known) return OP.cshell("gruplar", "Profil", "", '<div class="card">' + OP.emptyBox("☺", "Bu profili göremiyorsunuz", "Yalnız ortak grubunuz veya etkinliğiniz olan kişilerin adını görebilirsiniz.") + "</div>", "#/m/gruplar");
    var body = '<div class="row">' + av(id) + '<h1 style="margin:0">' + esc(person(id).name) + "</h1></div>";
    if (vis === "grup" && shared) { var a = activity(id); body += activityHtml(a, false) + '<div class="small muted">' + esc(person(id).name) + " aktivite özetini ortak grup üyelerine açtı. Tesis adları ve saatler görünmez.</div>"; }
    else body += '<div class="card card-pad small muted">' + esc(person(id).name) + (vis === "grup" ? " aktivite geçmişini yalnız ortak grup üyelerine gösteriyor; ortak grubunuz yok." : " aktivite geçmişini gizli tutuyor.") + "</div>";
    return OP.cshell("gruplar", person(id).name, "", body, "#/m/gruplar");
  }

  OP.mRoutes = { gruplar: viewGroups, grup: viewGroup, etkinlik: viewEvent, davet: viewInvite, profil: viewProfile, kisi: viewPerson };

  /* ---------- Eylemler ---------- */
  var A = OP.actions;
  function pickList(exclude, preGroup) {
    var gs = myGroups(), ppl = knownPeople();
    return '<div class="field"><span class="lbl">Grup</span><div class="check-col" id="s-pick-g">' + (gs.length ? gs.map(function (g) { return '<label><input type="checkbox" value="' + g.id + '"' + (g.id === preGroup ? " checked" : "") + "> " + esc(g.name) + ' <span class="small muted">' + activeMembers(g).filter(function (m) { return m.id !== meId(); }).length + " kişi</span></label>"; }).join("") : '<span class="small muted">Grubunuz yok.</span>') + '</div></div><div class="field"><span class="lbl">Kişiler</span><div class="check-col" id="s-pick-p">' + (ppl.length ? ppl.map(function (id) { var dis = exclude.indexOf(id) >= 0; return '<label' + (dis ? ' class="muted"' : "") + '><input type="checkbox" value="' + id + '"' + (dis ? " disabled" : "") + "> " + esc(person(id).name) + (dis ? ' <span class="small">zaten davetli</span>' : "") + "</label>"; }).join("") : '<span class="small muted">Henüz tanıdık kişi yok; davet linkini paylaşabilirsiniz.</span>') + '</div><span class="help">Yalnız ortak grup veya etkinlikten tanıdığınız Olleyy kullanıcıları listelenir. Rehber veya telefon numarası istenmez.</span></div>';
  }
  // Son onayda seçim güncel duruma göre yeniden doğrulanır: grup hâlâ var ve kullanıcı hâlâ aktif üyesi mi, kişi hâlâ tanıdık mı.
  function readPick() {
    var ids = [], via = {}, bad = [], ppl = knownPeople(), gid = null;
    document.querySelectorAll("#s-pick-g input:checked").forEach(function (x) {
      var g = group(x.value), m = g && mem(g, meId());
      if (!g || !m || m.status !== "aktif") { bad.push(g ? g.name : "silinmiş grup"); return; }
      if (!gid) gid = g.id;
      activeMembers(g).forEach(function (m) { if (m.id !== meId() && ids.indexOf(m.id) < 0) { ids.push(m.id); via[m.id] = "grup"; } });
    });
    document.querySelectorAll("#s-pick-p input:checked").forEach(function (x) { if (ppl.indexOf(x.value) < 0) { bad.push(person(x.value).name); return; } if (ids.indexOf(x.value) < 0) { ids.push(x.value); via[x.value] = "kisi"; } });
    return { ids: ids, via: via, group: gid, bad: bad };
  }
  function staleMsg(pk) { OP.toast("Seçiminiz artık güncel değil (" + pk.bad.join(", ") + "). Pencereyi kapatıp yeniden açın.", "err"); }
  function copy(text) { try { if (navigator.clipboard) navigator.clipboard.writeText(text); } catch (e) { } OP.toast("Link kopyalandı (demo): " + text); }
  A["s-copy"] = function (el) { copy(el.dataset.v); };
  A["s-ev-new"] = function (el) {
    var b = Y.booking(el.dataset.id);
    if (!b || b.customer !== meId()) return;
    if (b.pay !== "odendi") { OP.toast("Davet, ödeme tamamlanınca açılır", "err"); return; }
    if (!notStarted(b)) { OP.toast("Yalnız henüz başlamamış rezervasyona davet oluşturulur", "err"); return; }
    if (evByBooking(b.id)) { OP.go("#/m/etkinlik/" + evByBooking(b.id).id); return; }
    OP.openModal("Arkadaşlarını davet et", '<div class="small muted">' + esc(Y.fac(b.facility).name) + " · " + esc(fieldName(b.field)) + " · " + esc(dshort(b.date)) + " " + b.start + "</div>" + OP.field("s-title", "Etkinlik adı", '<input class="input" id="s-title" maxlength="' + SOC.titleMax + '" value="' + esc(dshort(b.date) + " " + b.start + " maç") + '">', { req: true, err: "Ad 1–" + SOC.titleMax + " karakter olmalı" }) + OP.field("s-note", "Not (isteğe bağlı)", '<input class="input" id="s-note" maxlength="140" placeholder="Örn. kapalı saha, krampon gerekmez">') + pickList([], el.dataset.group || null) + '<label class="check-inline"><input type="checkbox" id="s-link" checked> Davet linki de oluştur</label>' + payNote(),
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="s-ev-create" data-id="' + b.id + '">Davetleri gönder</button>', { wide: true });
  };
  A["s-ev-create"] = function (el) {
    var b = Y.booking(el.dataset.id);
    if (!canInvite(b)) { OP.closeModal(true); OP.toast(b && evByBooking(b.id) ? "Bu rezervasyonun davet listesi zaten var" : "Rezervasyon davete açık değil (sizin, ödenmiş ve başlamamış olmalı)", "err"); OP.render(); return; }
    var t = OP.fieldVal("s-title");
    if (!t || t.length > SOC.titleMax) { OP.invalid("s-title", true); return; }
    var pk = readPick(), lkEl = document.getElementById("s-link"), lk = !!(lkEl && lkEl.checked);
    if (pk.bad.length) { staleMsg(pk); return; }
    if (!pk.ids.length && !lk) { OP.toast("En az bir kişi seçin veya davet linki oluşturun", "err"); return; }
    var e = { id: seq("ev"), booking: b.id, owner: meId(), group: pk.group, title: t, note: OP.fieldVal("s-note"), created: OP.nowStamp(), link: { token: token("evt"), active: lk }, snap: { date: b.date, start: b.start, field: b.field }, invites: pk.ids.map(function (id) { return { id: id, status: "bekliyor", via: pk.via[id] }; }), log: [] };
    e.log.push({ at: OP.nowStamp(), note: "Etkinlik oluşturuldu" + (pk.ids.length ? ", " + pk.ids.length + " kişi davet edildi" : "") + (lk ? ", davet linki açıldı" : "") });
    S().events.push(e); OP.save(); OP.closeModal(true); OP.go("#/m/etkinlik/" + e.id); OP.toast(pk.ids.length ? pk.ids.length + " kişiye davet gönderildi (demo, gerçek bildirim yok)" : "Davet linki hazır");
  };
  A["s-ev-invite"] = function (el) {
    var e = event(el.dataset.id); if (!e || e.owner !== meId() || evState(e) !== "aktif") return;
    OP.openModal("Kişi veya grup davet et", pickList(e.invites.filter(function (i) { return i.status !== "cikarildi"; }).map(function (i) { return i.id; }), null), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="s-ev-invite-ok" data-id="' + e.id + '">Davet et</button>', { wide: true });
  };
  A["s-ev-invite-ok"] = function (el) {
    var e = event(el.dataset.id), pk = readPick(), added = 0;
    if (!e || e.owner !== meId() || evState(e) !== "aktif") { OP.closeModal(true); OP.toast("Etkinlik artık davete açık değil", "err"); OP.render(); return; }
    if (pk.bad.length) { staleMsg(pk); return; }
    pk.ids.forEach(function (id) { var i = inv(e, id); if (id === e.owner) return; if (!i) { e.invites.push({ id: id, status: "bekliyor", via: pk.via[id] }); added++; } else if (i.status === "cikarildi") { i.status = "bekliyor"; i.via = pk.via[id]; added++; } });
    if (!added) { OP.toast("Seçtikleriniz zaten davetli", "err"); return; }
    if (pk.group && !e.group) e.group = pk.group;
    e.log.push({ at: OP.nowStamp(), note: added + " kişi daha davet edildi" }); OP.save(); OP.closeModal(true); OP.render(); OP.toast(added + " kişiye davet gönderildi (demo)");
  };
  A["s-ev-remove"] = function (el) { var e = event(el.dataset.id), i = inv(e, el.dataset.p); if (!i || e.owner !== meId() || evState(e) !== "aktif") return; i.status = "cikarildi"; e.log.push({ at: OP.nowStamp(), note: person(i.id).name + " davet listesinden çıkarıldı" }); OP.save(); OP.render(); OP.toast(person(i.id).name + " çıkarıldı"); };
  A["s-ev-remind"] = function (el) {
    var e = event(el.dataset.id); if (!e || e.owner !== meId() || evState(e) !== "aktif") return;
    var c = counts(e); if (!c.bekliyor) return;
    if (e.lastRemind && mins(nowStr()) - mins(e.lastRemind) < SOC.remindEveryHours * 60) { OP.toast("Son hatırlatmadan bu yana " + SOC.remindEveryHours + " saat geçmedi (örnek kural)", "err"); return; }
    e.lastRemind = nowStr(); e.log.push({ at: e.lastRemind, note: c.bekliyor + " kişiye yanıt hatırlatması gönderildi (demo)" }); OP.save(); OP.render(); OP.toast(c.bekliyor + " kişiye hatırlatma gönderildi (demo)");
  };
  A["s-ev-link-off"] = function (el) { var e = event(el.dataset.id); if (!e || e.owner !== meId()) return; e.link.active = false; e.log.push({ at: OP.nowStamp(), note: "Davet linki kapatıldı" }); OP.save(); OP.render(); OP.toast("Link kapatıldı; eski link artık açılmaz"); };
  A["s-ev-link-new"] = function (el) { var e = event(el.dataset.id); if (!e || e.owner !== meId() || evState(e) !== "aktif") return; e.link = { token: token("evt"), active: true }; e.log.push({ at: OP.nowStamp(), note: "Yeni davet linki oluşturuldu" }); OP.save(); OP.render(); OP.toast("Yeni davet linki hazır"); };
  A["s-rsvp"] = function (el) {
    var e = event(el.dataset.id), i = e && inv(e, meId()), v = el.dataset.v;
    if (v !== "katiliyor" && v !== "katilmiyor") return;
    if (!i || i.status === "cikarildi") return;
    if (evState(e) !== "aktif") { OP.toast("Etkinlik artık yanıt almıyor", "err"); OP.render(); return; }
    if (i.status === v) return;
    i.status = v; e.log.push({ at: OP.nowStamp(), note: person(meId()).name + (v === "katiliyor" ? " katılıyor" : " katılamayacak") }); OP.save(); OP.render(); OP.toast(v === "katiliyor" ? "Katılımınız iletildi" : "Katılamayacağınız iletildi");
  };
  A["s-link-rsvp"] = function (el) {
    var e = S().events.filter(function (x) { return x.link.token === el.dataset.t && x.link.active; })[0];
    if (!e || evState(e) !== "aktif") { OP.toast("Davet linki artık geçerli değil", "err"); OP.render(); return; }
    var i = inv(e, meId());
    if (i && i.status === "cikarildi") { OP.render(); return; }
    if (!i) { i = { id: meId(), status: "bekliyor", via: "link" }; e.invites.push(i); }
    i.status = el.dataset.v; e.log.push({ at: OP.nowStamp(), note: person(meId()).name + " davet linkiyle " + (i.status === "katiliyor" ? "katıldı" : "yanıt verdi: katılamıyor") }); OP.save(); OP.go("#/m/etkinlik/" + e.id); OP.toast("Yanıtınız iletildi");
  };
  A["s-demo-shift"] = function (el) {
    var e = event(el.dataset.id); if (!e || e.owner !== meId() || evState(e) !== "aktif") return;
    var b = Y.booking(e.booking), h = Number(b.start.slice(0, 2)), ns = null;
    [1, 2, 3, -1, -2, -3].some(function (k) { var x = h + k; if (x < 10 || x > 23) return false; var t = String(x).padStart(2, "0") + ":00"; if (!L().slotsTaken[Y.slotKey(b.facility, b.field, b.date, t)]) { ns = t; return true; } return false; });
    if (!ns) { OP.toast("Yakın saatler dolu; demo değişiklik yapılamadı", "err"); return; }
    delete L().slotsTaken[Y.slotKey(b.facility, b.field, b.date, b.start)]; b.start = ns; b.end = Y.endOf(ns); L().slotsTaken[Y.slotKey(b.facility, b.field, b.date, ns)] = true;
    e.log.push({ at: OP.nowStamp(), note: "Tesis rezervasyon saatini değiştirdi (" + changed(e) + "); davetlilere bilgi verildi (demo)" }); OP.save(); OP.render(); OP.toast("Davetlilere değişiklik bilgisi gönderildi (demo)");
  };
  // Gruplar
  A["s-grp-new"] = function () {
    OP.openModal("Yeni grup", OP.field("s-gname", "Grup adı", '<input class="input" id="s-gname" maxlength="' + SOC.nameMax + '" placeholder="Örn. Salı akşamı halı saha">', { req: true, err: SOC.nameMin + "–" + SOC.nameMax + " karakter girin" }) + OP.field("s-gsport", "Spor", '<select class="input" id="s-gsport">' + OP.options([["Halı saha", "Halı saha"], ["Padel", "Padel"], ["Karışık", "Karışık"]], "Halı saha") + "</select>") +
      '<div class="field"><span class="lbl">Üyeler</span><div class="check-col" id="s-pick-p">' + (knownPeople().length ? knownPeople().map(function (id) { return '<label><input type="checkbox" value="' + id + '"> ' + esc(person(id).name) + "</label>"; }).join("") : '<span class="small muted">Tanıdık kişi yok; grubu kurduktan sonra davet linkini paylaşın.</span>') + '</div><span class="help">Eklediğiniz kişiler davet alır; kabul edene kadar üye sayılmaz.</span></div>',
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="s-grp-create">Grubu kur</button>');
  };
  A["s-grp-create"] = function () {
    var n = OP.fieldVal("s-gname");
    if (n.length < SOC.nameMin || n.length > SOC.nameMax) { OP.invalid("s-gname", true); return; }
    if (myGroups().some(function (g) { return g.name.toLocaleLowerCase("tr") === n.toLocaleLowerCase("tr") && g.owner === meId(); })) { OP.invalid("s-gname", true); document.getElementById("s-gname-err").textContent = "Bu adla bir grubunuz zaten var"; return; }
    var ids = []; document.querySelectorAll("#s-pick-p input:checked").forEach(function (x) { ids.push(x.value); });
    var g = { id: seq("g"), name: n, sport: document.getElementById("s-gsport").value, owner: meId(), created: OP.S.today, link: { token: token("grp"), active: true }, members: [{ id: meId(), role: "sahip", status: "aktif" }].concat(ids.map(function (id) { return { id: id, role: "uye", status: "davetli" }; })) };
    S().groups.push(g); OP.save(); OP.closeModal(true); OP.go("#/m/grup/" + g.id); OP.toast("Grup kuruldu" + (ids.length ? "; " + ids.length + " kişiye davet gönderildi (demo)" : ""));
  };
  A["s-grp-add"] = function (el) {
    var g = group(el.dataset.id); if (!g || g.owner !== meId()) return;
    if (activeMembers(g).length >= SOC.maxGroupMembers) { OP.toast("Grup dolu (" + SOC.maxGroupMembers + " üye, örnek)", "err"); return; }
    var ex = g.members.filter(function (m) { return m.status === "aktif" || m.status === "davetli"; }).map(function (m) { return m.id; });
    var ppl = knownPeople(); g.members.forEach(function (m) { if ((m.status === "cikarildi" || m.status === "ayrildi" || m.status === "reddetti") && m.id !== meId() && ppl.indexOf(m.id) < 0) ppl.push(m.id); });
    OP.openModal("Üye davet et", '<div class="field"><span class="lbl">Kişiler</span><div class="check-col" id="s-pick-p">' + (ppl.length ? ppl.map(function (id) { var dis = ex.indexOf(id) >= 0; return "<label" + (dis ? ' class="muted"' : "") + '><input type="checkbox" value="' + id + '"' + (dis ? " disabled" : "") + "> " + esc(person(id).name) + (dis ? ' <span class="small">zaten grupta</span>' : "") + "</label>"; }).join("") : '<span class="small muted">Tanıdık kişi yok.</span>') + '</div><span class="help">Davet linkini de paylaşabilirsiniz.</span></div>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="s-grp-add-ok" data-id="' + g.id + '">Davet et</button>');
  };
  A["s-grp-add-ok"] = function (el) {
    var g = group(el.dataset.id), ids = []; if (!g || g.owner !== meId()) return; document.querySelectorAll("#s-pick-p input:checked").forEach(function (x) { ids.push(x.value); });
    if (!ids.length) { OP.toast("En az bir kişi seçin", "err"); return; }
    if (activeMembers(g).length + ids.length > SOC.maxGroupMembers) { OP.toast("Grup üye sınırı " + SOC.maxGroupMembers + " (örnek)", "err"); return; }
    ids.forEach(function (id) { var m = mem(g, id); if (m) { m.status = "davetli"; m.role = "uye"; } else g.members.push({ id: id, role: "uye", status: "davetli" }); });
    OP.save(); OP.closeModal(true); OP.render(); OP.toast(ids.length + " kişiye grup daveti gönderildi (demo)");
  };
  A["s-grp-remove"] = function (el) { var g = group(el.dataset.id), m = g && mem(g, el.dataset.p); if (!m || g.owner !== meId() || m.role === "sahip" || (m.status !== "aktif" && m.status !== "davetli")) { OP.render(); return; } var was = m.status; m.status = "cikarildi"; OP.save(); OP.render(); OP.toast(was === "davetli" ? "Davet geri alındı" : person(m.id).name + " gruptan çıkarıldı"); };
  A["s-grp-owner"] = function (el) {
    var g = group(el.dataset.id), p = el.dataset.p, n = g && mem(g, p);
    if (!g || g.owner !== meId() || !n || n.status !== "aktif" || p === meId()) { OP.toast("Sahiplik yalnız grubun aktif bir üyesine devredilebilir", "err"); OP.render(); return; }
    OP.openModal("Sahipliği devret", '<p style="margin:0"><b>' + esc(person(p).name) + "</b> grubun yeni sahibi olur. Üye ekleme, çıkarma ve grubu silme yetkisi ona geçer; siz üye olarak kalırsınız.</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="s-grp-owner-ok" data-id="' + g.id + '" data-p="' + p + '">Devret</button>');
  };
  A["s-grp-owner-ok"] = function (el) { var g = group(el.dataset.id), n = g && mem(g, el.dataset.p), o = g && mem(g, meId()); if (!n || !o || n.status !== "aktif" || g.owner !== meId()) { OP.closeModal(true); OP.render(); return; } g.owner = n.id; n.role = "sahip"; o.role = "uye"; OP.save(); OP.closeModal(true); OP.render(); OP.toast("Grup sahibi artık " + person(n.id).name); };
  A["s-grp-leave"] = function (el) {
    var g = group(el.dataset.id), m = g && mem(g, meId());
    if (!m || m.status !== "aktif") { OP.toast("Bu grubun aktif üyesi değilsiniz", "err"); OP.render(); return; }
    if (g.owner === meId()) { OP.toast("Sahip gruptan ayrılamaz; önce sahipliği devredin veya grubu silin", "err"); return; }
    OP.openModal("Gruptan ayrıl", '<p style="margin:0"><b>' + esc(g.name) + "</b> grubundan ayrılırsınız. Grubun yeni etkinliklerine davet almazsınız; mevcut davetleriniz kalır.</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="s-grp-leave-ok" data-id="' + g.id + '">Ayrıl</button>');
  };
  A["s-grp-leave-ok"] = function (el) { var g = group(el.dataset.id), m = g && mem(g, meId()); if (!m || m.role === "sahip" || g.owner === meId() || m.status !== "aktif") { OP.closeModal(true); OP.render(); return; } m.status = "ayrildi"; OP.save(); OP.closeModal(true); OP.go("#/m/gruplar"); OP.toast("Gruptan ayrıldınız"); };
  A["s-grp-delete"] = function (el) {
    var g = group(el.dataset.id);
    if (!g || g.owner !== meId()) { OP.toast("Grubu yalnız sahibi silebilir", "err"); OP.render(); return; }
    OP.openModal("Grubu sil", '<p style="margin:0"><b>' + esc(g.name) + "</b> silinir ve üyeler gruptan çıkar. Rezervasyonlar ve mevcut etkinlik davetleri etkilenmez. Bu işlem geri alınamaz.</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="s-grp-delete-ok" data-id="' + g.id + '">Grubu sil</button>');
  };
  A["s-grp-delete-ok"] = function (el) { var g = group(el.dataset.id); if (!g || g.owner !== meId()) { OP.closeModal(true); OP.render(); return; } S().groups = S().groups.filter(function (x) { return x.id !== g.id; }); S().events.forEach(function (e) { if (e.group === g.id) e.group = null; }); OP.save(); OP.closeModal(true); OP.go("#/m/gruplar"); OP.toast("Grup silindi"); };
  A["s-grp-join"] = function (el) { var g = group(el.dataset.id), m = g && mem(g, meId()); if (!m || m.status !== "davetli") return; if (activeMembers(g).length >= SOC.maxGroupMembers) { OP.toast("Grup dolu; sahibi yer açınca katılabilirsiniz", "err"); OP.render(); return; } m.status = "aktif"; OP.save(); OP.go("#/m/grup/" + g.id); OP.toast(g.name + " grubuna katıldınız"); };
  A["s-grp-decline"] = function (el) { var g = group(el.dataset.id), m = g && mem(g, meId()); if (!m || m.status !== "davetli") { OP.render(); return; } m.status = "reddetti"; OP.save(); OP.go("#/m/gruplar"); OP.toast("Grup daveti reddedildi"); };
  A["s-link-join"] = function (el) {
    var g = S().groups.filter(function (x) { return x.link.token === el.dataset.t && x.link.active; })[0];
    if (!g) { OP.toast("Link artık geçerli değil", "err"); OP.render(); return; }
    var m = mem(g, meId());
    if (m && m.status === "aktif") { OP.go("#/m/grup/" + g.id); return; }
    if (m && m.status === "cikarildi") { OP.toast("Grup sahibi sizi çıkardı; yeniden davet gerekir", "err"); OP.render(); return; }
    if (activeMembers(g).length >= SOC.maxGroupMembers) { OP.toast("Grup dolu (" + SOC.maxGroupMembers + " üye, örnek)", "err"); OP.render(); return; }
    if (m) { m.status = "aktif"; m.role = "uye"; } else g.members.push({ id: meId(), role: "uye", status: "aktif" });
    OP.save(); OP.go("#/m/grup/" + g.id); OP.toast(g.name + " grubuna katıldınız");
  };
  A["s-grp-link-off"] = function (el) { var g = group(el.dataset.id); if (!g || g.owner !== meId()) return; g.link.active = false; OP.save(); OP.render(); OP.toast("Grup linki kapatıldı"); };
  A["s-grp-link-new"] = function (el) { var g = group(el.dataset.id); if (!g || g.owner !== meId()) return; g.link = { token: token("grp"), active: true }; OP.save(); OP.render(); OP.toast("Yeni grup linki hazır"); };
  A["s-grp-rebook"] = function (el) {
    var g = group(el.dataset.id), gm = g && mem(g, meId()); if (!gm || gm.status !== "aktif") return;
    var evs = S().events.filter(function (e) { var b = Y.booking(e.booking); return e.group === g.id && b && b.status === "tamamlandi" && canSee(e, meId()); }).sort(function (a, b) { return Y.booking(a.booking).date < Y.booking(b.booking).date ? 1 : -1; });
    if (!evs.length) return;
    var b = Y.booking(evs[0].booking), d = { facility: b.facility, field: b.field, date: null, rebook: b.id, group: g.id };
    for (var i = 0; i < 7; i++) { var dt = Y.addDays(OP.S.today, i); if (wd(dt) === wd(b.date)) { d.date = dt; break; } }
    if (!L().slotsTaken[Y.slotKey(d.facility, d.field, d.date, b.start)]) d.slot = b.start;
    OP.S.ui.draft = d; OP.save(); OP.go("#/m/saat"); OP.toast(d.slot ? "Aynı saha ve saat önerildi; ödemeden sonra grubu davet edebilirsiniz" : "Önceki saat dolu, başka saat seçin");
  };
  document.addEventListener("change", function (e) {
    if (e.target.dataset && e.target.dataset.sclock && OP.S.soc) { S().demoNow = e.target.value; OP.save(); OP.render(); OP.toast("Demo saati: " + e.target.value); return; }
    var el = e.target; if (!el.dataset || !el.dataset.spref || !OP.S.soc) return;
    var p = prefs(meId()); p[el.dataset.spref] = el.type === "checkbox" ? el.checked : el.value; OP.save(); OP.render(); OP.toast("Tercih kaydedildi");
  });
})();
