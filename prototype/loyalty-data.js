/* D3 · Rezervasyon tesisi Loyalty kurgusal veri seti.
   ÖRNEK DEĞERLER: eşik, indirim oranı, üst sınır, bütçe, süre ve saha fiyatları onaylı ticari karar değildir.
   Ürün sahibinin fiyat çalışması geldiğinde yalnız aşağıdaki LOY_EXAMPLE bloğu değiştirilerek prototip güncellenebilir. */
(function () {
  "use strict";
  var OP = window.OP;

  var LOY_EXAMPLE = {
    stampThreshold: 5,        // kaç tamamlanan uygun rezervasyonda ödül
    rewardPercent: 20,        // ödül: sonraki rezervasyonda yüzde indirim
    rewardCap: 600,           // indirim üst sınırı (TL)
    couponValidityDays: 30,   // kupon geçerlilik süresi (gün)
    maxRewardsPerMonth: 2,    // kullanıcı başına aylık ödül sınırı
    programBudget: 15000,     // tesis sponsorlu dönem bütçesi (TL)
    fieldPrices: { h1: 2400, h2: 2000, p1: 1200, k1: 2200, s1: 1100 } // saatlik saha ücreti (TL)
  };
  OP.LOY_EXAMPLE = LOY_EXAMPLE;

  OP.seeders.push(function (d) {
    var X = LOY_EXAMPLE;
    var L = d.loy = {};
    L.adminName = "Tolga Er";
    L.facilities = [
      { id: "f1", name: "Demo Arena Spor Tesisleri", area: "Ataşehir / İstanbul", sports: ["Futbol", "Padel"], open: "10:00–24:00", desc: "Kapalı ve açık halı saha, padel kortu. Otopark ve duş var.", fields: [
        { id: "h1", name: "Halı Saha 1 (kapalı)", sport: "Futbol", price: X.fieldPrices.h1 },
        { id: "h2", name: "Halı Saha 2 (açık)", sport: "Futbol", price: X.fieldPrices.h2 },
        { id: "p1", name: "Padel Kort 1", sport: "Padel", price: X.fieldPrices.p1 }] },
      { id: "f2", name: "Demo Kuzey Halı Saha", area: "Sarıyer / İstanbul", sports: ["Futbol"], open: "12:00–24:00", desc: "Açık halı saha.", fields: [{ id: "k1", name: "Halı Saha (açık)", sport: "Futbol", price: X.fieldPrices.k1 }] },
      { id: "f3", name: "Demo Sahil Padel", area: "Kadıköy / İstanbul", sports: ["Padel"], open: "08:00–23:00", desc: "İki açık padel kortu.", fields: [{ id: "s1", name: "Padel Kort A", sport: "Padel", price: X.fieldPrices.s1 }] }
    ];
    L.programs = [
      { id: "lp1", facility: "f1", name: "5 tamamlanan rezervasyonda sonraki rezervasyona %20 indirim", type: "damga", threshold: X.stampThreshold, reward: { kind: "yuzde", value: X.rewardPercent, cap: X.rewardCap }, scope: { fields: ["h1", "h2"], when: "Tüm gün ve saatler" }, validityDays: X.couponValidityDays, maxPerMonth: X.maxRewardsPerMonth, budget: X.programBudget, sponsor: "Demo Arena (tesis)", start: "2026-10-01", end: "2027-03-31", status: "aktif", version: 2, versions: [{ v: 1, at: "2026-10-01", note: "6 tamamlanan rezervasyonda %20" }, { v: 2, at: "2026-11-15", note: "Eşik 5 rezervasyona indirildi. Başlamış ilerlemeler korundu." }] },
      { id: "lp2", facility: "f1", name: "Gündüz padel kuponu", type: "kupon", threshold: 1, reward: { kind: "tutar", value: 150 }, scope: { fields: ["p1"], when: "Hafta içi 10:00–16:00" }, validityDays: 14, maxPerMonth: 1, budget: 3000, sponsor: "Demo Arena (tesis)", start: "2026-11-01", end: "2027-01-31", status: "butce", version: 1, versions: [{ v: 1, at: "2026-11-01", note: "İlk sürüm" }] },
      { id: "lp3", facility: "f1", name: "Yaz akşam kampanyası", type: "damga", threshold: 4, reward: { kind: "yuzde", value: 15, cap: 400 }, scope: { fields: ["h2"], when: "Her gün 19:00 sonrası" }, validityDays: 21, maxPerMonth: 1, budget: 8000, sponsor: "Demo Arena (tesis)", start: "2026-06-01", end: "2026-08-31", status: "bitti", version: 1, versions: [{ v: 1, at: "2026-06-01", note: "İlk sürüm" }] }
    ];
    L.customers = [
      { id: "m1", name: "Kaan Yılmaz", phone: "0555 ••• •• 21", demo: true, since: "2026-09-12", favorites: ["f1", "f3"] },
      { id: "m2", name: "Can Ural", phone: "0555 ••• •• 47", demo: true, since: "2026-08-03", favorites: ["f1"] },
      { id: "m3", name: "Ece Tan", phone: "0555 ••• •• 08", since: "2026-10-02" },
      { id: "m4", name: "Barış Kaya", phone: "0555 ••• •• 63", since: "2026-07-19" },
      { id: "m5", name: "Deniz Uçar", phone: "0555 ••• •• 30", since: "2026-11-05" },
      { id: "m6", name: "Onur Sel", phone: "0555 ••• •• 92", since: "2026-09-28" }
    ];
    L.progress = { m1: { lp1: 4 }, m2: { lp1: 3 }, m3: { lp1: 2 }, m4: { lp1: 1, lp2: 0 }, m5: { lp1: 3 }, m6: { lp1: 0 } };

    var bk = [], ev = [], cp = [], n = 0;
    function B(cust, field, date, start, status, extra) { var f = field === "k1" ? "f2" : (field === "s1" ? "f3" : "f1"); var price = X.fieldPrices[field]; var b = { id: "r" + (100 + n++), facility: f, field: field, customer: cust, date: date, start: start, end: String(Number(start.slice(0, 2)) + 1).padStart(2, "0") + ":00", price: price, discount: 0, coupon: null, pay: status === "iade" ? "iade" : "odendi", status: status }; Object.keys(extra || {}).forEach(function (k) { b[k] = extra[k]; }); bk.push(b); return b; }
    function E(cust, prog, b, type, note, at) { ev.push({ id: "e" + (ev.length + 1), customer: cust, program: prog, booking: b ? b.id : null, type: type, at: at || (b ? b.date + " " + b.end : ""), note: note || "" }); }
    // Kaan: 4 tamamlanan uygun rezervasyon, 1 iptal, 1 padel, bu akşam 1 onaylı rezervasyon, Kasım'da süresi dolan kupon
    cp.push({ id: "k90", customer: "m1", program: "lp1", facility: "f1", kind: "yuzde", value: 20, cap: 600, issued: "2026-10-18", expires: "2026-11-17", status: "suresi", note: "1. sürüm kuralıyla kazanıldı" });
    E("m1", "lp1", null, "odul", "6/6 tamamlandı, kupon verildi (1. sürüm)", "2026-10-18 22:00");
    E("m1", "lp1", null, "sure", "Kullanılmayan kupon süresi doldu", "2026-11-17 23:59");
    [["h1", "2026-11-23", "21:00"], ["h2", "2026-12-01", "20:00"], ["h1", "2026-12-08", "21:00"], ["h1", "2026-12-15", "20:00"]].forEach(function (x, i) { var b = B("m1", x[0], x[1], x[2], "tamamlandi"); E("m1", "lp1", b, "damga", (i + 1) + "/5"); });
    var bc = B("m1", "h1", "2026-12-20", "19:00", "iptal", { pay: "iade" }); E("m1", "lp1", bc, "yok", "İptal edilen rezervasyon damga kazandırmaz", "2026-12-19 14:10");
    B("m1", "p1", "2026-12-12", "11:00", "tamamlandi");
    B("m1", "h1", "2026-12-28", "20:00", "onaylandi");
    // Can: bu ay 2 ödül kullandı (sınır), 1 gelmedi, 1 iade ile geri alma
    cp.push({ id: "k91", customer: "m2", program: "lp1", facility: "f1", kind: "yuzde", value: 20, cap: 600, issued: "2026-12-02", expires: "2027-01-01", status: "kullanildi", booking: "r-c1" });
    cp.push({ id: "k92", customer: "m2", program: "lp1", facility: "f1", kind: "yuzde", value: 20, cap: 600, issued: "2026-12-14", expires: "2027-01-13", status: "kullanildi", booking: "r-c2" });
    var c1 = B("m2", "h1", "2026-12-05", "21:00", "tamamlandi", { discount: 480, coupon: "k91" }); c1.id = "r-c1"; E("m2", "lp1", c1, "kullanim", "Kupon kullanıldı, −₺480");
    var c2 = B("m2", "h2", "2026-12-16", "20:00", "tamamlandi", { discount: 400, coupon: "k92" }); c2.id = "r-c2"; E("m2", "lp1", c2, "kullanim", "Kupon kullanıldı, −₺400");
    var c3 = B("m2", "h1", "2026-12-21", "22:00", "gelmedi"); E("m2", "lp1", c3, "yok", "Gelmedi (no-show) olarak işaretlendi, damga verilmedi");
    var c4 = B("m2", "h2", "2026-12-23", "20:00", "iade"); E("m2", "lp1", c4, "damga", "Tamamlandı"); E("m2", "lp1", c4, "geri", "Rezervasyon iade edildi, damga geri alındı", "2026-12-24 10:30");
    ["2026-12-26", "2026-12-27"].forEach(function (dt) { var b = B("m2", "h1", dt, "20:00", "tamamlandi"); E("m2", "lp1", b, "damga", "Sayıldı"); });
    // diğer müşteriler (rapor için)
    var others = [["m3", "h2", "2026-12-03"], ["m3", "h1", "2026-12-17"], ["m4", "h1", "2026-12-09"], ["m4", "p1", "2026-12-10"], ["m5", "h1", "2026-12-04"], ["m5", "h2", "2026-12-11"], ["m5", "h1", "2026-12-22"], ["m6", "h2", "2026-12-27"]];
    others.forEach(function (x) { var b = B(x[0], x[1], x[2], "20:00", x[0] === "m6" ? "gelmedi" : "tamamlandi"); if (x[1] !== "p1") E(x[0], "lp1", b, x[0] === "m6" ? "yok" : "damga", x[0] === "m6" ? "Gelmedi" : "Sayıldı"); });
    B("m3", "h1", "2026-12-30", "21:00", "onaylandi"); B("m5", "h2", "2026-12-29", "20:00", "onaylandi"); B("m4", "h1", "2026-12-28", "21:00", "onaylandi");
    // geçmiş ay ödül kullanımları (bütçe göstergesi için)
    L.pastSpend = { lp1: 3920, lp2: 3000, lp3: 6150 };
    L.bookings = bk; L.events = ev; L.coupons = cp;
    L.slotsTaken = {}; // "f1|h1|2026-12-29|20:00": true
    bk.forEach(function (b) { if (b.status === "onaylandi" || b.status === "tamamlandi") L.slotsTaken[b.facility + "|" + b.field + "|" + b.date + "|" + b.start] = true; });
    // birkaç dolu saat (başka müşteriler)
    ["2026-12-28|19:00", "2026-12-28|21:00", "2026-12-29|19:00", "2026-12-29|21:00", "2026-12-30|20:00", "2026-12-31|20:00", "2027-01-02|20:00", "2027-01-02|21:00"].forEach(function (k) { var p = k.split("|"); L.slotsTaken["f1|h1|" + p[0] + "|" + p[1]] = true; });
    ["2026-12-29|20:00", "2026-12-30|21:00"].forEach(function (k) { var p = k.split("|"); L.slotsTaken["f1|h2|" + p[0] + "|" + p[1]] = true; });
  });
})();

/* D3 · Loyalty kural çekirdeği (yalnız görsel akış; üretimde olay/işlem modeli yazılım ekibince belirlenir).
   CTO #10 revizyonu: program tarihi ve yapılandırılmış gün/saat koşulu hem kazanımda hem kupon kullanımında kontrol edilir;
   kupon verildiği sürümün şartlarını (terms) taşır; aylık sınır rezervasyonun ayına göre, kayıtlardan sayılır. */
(function () {
  "use strict";
  var OP = window.OP;
  var ALL = [0, 1, 2, 3, 4, 5, 6];
  function termsOf(p) { return { version: p.version, program: p.id, fields: p.scope.fields.slice(), days: p.scope.days.slice(), from: p.scope.from, to: p.scope.to, kind: p.reward.kind, value: p.reward.value, cap: p.reward.cap || 0, maxPerMonth: p.maxPerMonth, validityDays: p.validityDays, threshold: p.threshold }; }
  OP.seeders.push(function (d) {
    var L = d.loy, P = {}; L.programs.forEach(function (p) { P[p.id] = p; });
    P.lp1.scope = { fields: ["h1", "h2"], days: ALL.slice(), from: "00:00", to: "24:00" };
    P.lp2.scope = { fields: ["p1"], days: [0, 1, 2, 3, 4], from: "10:00", to: "16:00" };
    P.lp3.scope = { fields: ["h2"], days: ALL.slice(), from: "19:00", to: "24:00" };
    P.lp1.spent = 4800; P.lp2.spent = 3000; P.lp3.spent = 6150;
    // Kural sürümleri tam şart kopyasını saklar; kupon verildiği sürümün şartlarıyla kullanılır.
    var v2 = termsOf(P.lp1), v1 = JSON.parse(JSON.stringify(v2)); v1.version = 1; v1.threshold = 6;
    P.lp1.versions[0].terms = v1; P.lp1.versions[1].terms = v2;
    [P.lp2, P.lp3].forEach(function (p) { p.versions[0].terms = termsOf(p); });
    L.coupons.forEach(function (c) { c.terms = JSON.parse(JSON.stringify(c.id === "k90" ? v1 : v2)); });
    // Can Ural'ın yeni kuponu var ama Aralık'ta 2 ödül kullandı: aylık sınır örneği
    L.coupons.push({ id: "k93", customer: "m2", program: "lp1", facility: "f1", kind: "yuzde", value: 20, cap: 600, issued: "2026-12-27", expires: "2027-01-26", status: "aktif", fromBooking: null, terms: JSON.parse(JSON.stringify(v2)) });
    L.events.push({ id: "e" + (L.events.length + 1), customer: "m2", program: "lp1", booking: null, type: "odul", at: "2026-12-27 21:00", note: "5/5 tamamlandı, kupon verildi" });
    delete L.monthRewards; // aylık kullanım artık rezervasyon kayıtlarından sayılır
    L.seq = 500;
  });

  var X = OP.LOY_EXAMPLE;
  function L() { return OP.S.loy; }
  function fac(id) { return OP.byId(L().facilities, id); }
  function fieldOf(fid) { var out = null; L().facilities.forEach(function (f) { f.fields.forEach(function (x) { if (x.id === fid) out = { f: f, x: x }; }); }); return out; }
  function prog(id) { return OP.byId(L().programs, id); }
  function cust(id) { return OP.byId(L().customers, id); }
  function booking(id) { return OP.byId(L().bookings, id); }
  function coupon(id) { return OP.byId(L().coupons, id); }
  function month(iso) { return (iso || OP.S.today).slice(0, 7); }
  function monthName(ym) { return OP.dateTR(ym + "-01", { month: "long", year: "numeric" }); }
  function addDays(iso, n) { var t = new Date(iso + "T12:00"); t.setDate(t.getDate() + n); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); }
  function wd(iso) { return (new Date(iso + "T12:00").getDay() + 6) % 7; }
  function endOf(start) { return String(Number(start.slice(0, 2)) + 1).padStart(2, "0") + ":00"; }
  function ev(cust, program, bk, type, note, version) { var e = { id: "e" + (++L().seq), customer: cust, program: program, booking: bk, type: type, at: OP.nowStamp(), note: note }; if (version) e.version = version; L().events.push(e); return e; }
  function progOf(cid, pid) { var p = L().progress[cid] || (L().progress[cid] = {}); return p[pid] || 0; }
  function setProg(cid, pid, v) { L().progress[cid] = L().progress[cid] || {}; L().progress[cid][pid] = v; }
  function activePrograms(facId) { return L().programs.filter(function (p) { return p.facility === facId && p.status === "aktif"; }); }
  function activeProgram(facId) { return activePrograms(facId).filter(function (p) { return p.type === "damga"; })[0] || null; }
  function visibleProgram(facId) { return L().programs.filter(function (p) { return p.facility === facId && (p.status === "aktif" || p.status === "butce" || p.status === "duraklatildi"); })[0] || null; }
  function rewardText(p) { var r = p.reward || p; return r.kind === "yuzde" ? "%" + r.value + " indirim" + (r.cap ? " (en fazla " + OP.money(r.cap) + ")" : "") : OP.money(r.value) + " indirim"; }
  function couponFace(c) { return c.kind === "yuzde" ? "%" + c.value : OP.money(c.value); }
  // Gün/saat koşulu: rezervasyon başlangıcı "from"dan önce olmamalı, bitişi "to"dan sonra olmamalı. from > to ise gece yarısını aşan aralıktır.
  function whenLabel(sc) {
    var days = sc.days.slice().sort(), d;
    if (days.length === 7) d = "Her gün"; else if (days.join() === "0,1,2,3,4") d = "Hafta içi"; else if (days.join() === "5,6") d = "Hafta sonu"; else d = days.map(function (i) { return OP.DAYS_SHORT[i]; }).join(", ");
    return d + (sc.from === "00:00" && sc.to === "24:00" ? ", tüm saatler" : " " + sc.from + "–" + sc.to);
  }
  function timeFits(sc, date, start) {
    if (sc.days.indexOf(wd(date)) < 0) return false;
    var s = OP.toMin(start), e = OP.toMin(endOf(start)), f = OP.toMin(sc.from), t = OP.toMin(sc.to);
    return f < t ? (s >= f && e <= t) : (s >= f || e <= t);
  }
  // Kazanım kontrolü. preview=true: henüz oynanmamış rezervasyon için (özet ekranı) durum ve ödeme yok sayılır.
  function earnCheck(b, p, preview) {
    if (!p) return "Bu tesiste aktif sadakat programı yok";
    if (p.status !== "aktif") return p.status === "butce" ? "Programın bütçesi doldu" : p.status === "duraklatildi" ? "Program duraklatıldı" : "Program aktif değil";
    if (b.facility !== p.facility) return "Program başka tesise ait";
    if (b.date < p.start) return "Program " + OP.dateTR(p.start) + " tarihinde başlıyor";
    if (b.date > p.end) return "Program " + OP.dateTR(p.end) + " tarihinde sona erdi";
    if (p.scope.fields.indexOf(b.field) < 0) return "Saha program kapsamında değil";
    if (!timeFits(p.scope, b.date, b.start)) return "Gün/saat program koşulu dışında (" + whenLabel(p.scope) + ")";
    if (preview) return null;
    if (b.pay !== "odendi") return "Online ödeme doğrulanmadı";
    if (b.status !== "tamamlandi") return "Rezervasyon tamamlanmadı";
    return null;
  }
  function netStamps(bid, pid) { var E = L().events.filter(function (e) { return e.booking === bid && e.program === pid; }); return E.filter(function (e) { return e.type === "damga"; }).length - E.filter(function (e) { return e.type === "geri"; }).length; }
  function stampedBy(bid, pid) { return pid ? netStamps(bid, pid) > 0 : L().programs.some(function (p) { return netStamps(bid, p.id) > 0; }); }
  function maxDisc(t) { return t.kind === "yuzde" ? (t.cap || 0) : t.value; }
  function liability(pid) { return L().coupons.filter(function (c) { return c.program === pid && (c.status === "aktif" || c.status === "ayrildi") && c.expires >= OP.S.today; }).reduce(function (s, c) { return s + maxDisc(c.terms); }, 0); }
  function issueCoupon(cid, p, bid) {
    var t = termsOf(p);
    var c = { id: "k" + (++L().seq), customer: cid, program: p.id, facility: p.facility, kind: t.kind, value: t.value, cap: t.cap, issued: OP.S.today, expires: addDays(OP.S.today, t.validityDays), status: "aktif", fromBooking: bid, terms: t };
    L().coupons.push(c);
    ev(cid, p.id, bid, "odul", (p.type === "damga" ? p.threshold + "/" + p.threshold + " tamamlandı, " : "") + "kupon verildi (" + couponFace(c) + ", " + OP.dateTR(c.expires, { day: "numeric", month: "long" }) + " tarihine kadar, sürüm " + t.version + " şartları)", t.version);
    return c;
  }
  function complete(bid) {
    var b = booking(bid); if (!b || b.status !== "onaylandi") return { ok: false };
    b.status = "tamamlandi";
    var res = { ok: true, stamped: false, coupon: null, why: null, results: [] };
    L().programs.filter(function (p) { return p.facility === b.facility && p.status !== "taslak"; }).forEach(function (p) {
      var why = earnCheck(b, p);
      if (!why && !stampedBy(bid, p.id)) {
        var n = progOf(b.customer, p.id) + 1, cp = null;
        ev(b.customer, p.id, bid, "damga", n + "/" + p.threshold, p.version);
        if (n >= p.threshold) { setProg(b.customer, p.id, n - p.threshold); cp = issueCoupon(b.customer, p, bid); } else setProg(b.customer, p.id, n);
        res.results.push({ p: p, n: n, coupon: cp });
        if (!res.stamped) { res.stamped = true; res.n = n; res.p = p; } if (cp && !res.coupon) res.coupon = cp;
      } else if (why && p.scope.fields.indexOf(b.field) >= 0 && (p.status === "aktif" || p.status === "butce" || p.status === "duraklatildi")) {
        ev(b.customer, p.id, bid, "yok", "Damga verilmedi: " + why, p.version); if (!res.why) res.why = why;
      }
    });
    if (!res.stamped && !res.why) res.why = "Kapsamda program yok";
    OP.save(); return res;
  }
  function releaseCoupon(b, note) {
    if (!b.coupon) return; var c = coupon(b.coupon);
    if (c && (c.status === "ayrildi" || c.status === "kullanildi")) { var wasUsed = c.status === "kullanildi"; c.status = c.expires < OP.S.today ? "suresi" : "aktif"; c.booking = null; if (wasUsed) { var p = prog(c.program); if (p) p.spent = Math.max(0, (p.spent || 0) - b.discount); } ev(b.customer, c.program, b.id, "serbest", note + " (" + monthName(month(b.date)) + " kullanım hakkı geri verildi)"); }
    b.coupon = null; b.discount = 0;
  }
  function noShow(bid) { var b = booking(bid); if (!b || b.status !== "onaylandi") return; b.status = "gelmedi"; var p = visibleProgram(b.facility); if (p) ev(b.customer, p.id, bid, "yok", "Gelmedi (no-show) olarak işaretlendi, damga verilmedi"); releaseCoupon(b, "Gelinmeyen rezervasyonda kupon kullanılmış sayılmadı, geri yüklendi"); OP.save(); }
  // İade (CTO #10 P0): geçerli damga sayısı korunur, uydurulmaz ve kaybolmaz.
  // Kupon kazandıran rezervasyon iade edilirse: kupon geri alınır; o döngüden (kuponun verildiği sürümün eşiği − 1) geçerli damga
  // kalır ve kupondan sonra kazanılan damgalar korunur. Toplam güncel eşiği doldurursa ve program aktifse, eşiği tamamlayan en son
  // geçerli rezervasyona bir kupon yeniden verilir (açık karar: bekletme de seçilebilir). Hareket, kaynak kazanımın sürümüyle yazılır.
  function stampEvent(bid, pid) { return L().events.filter(function (e) { return e.booking === bid && e.program === pid && e.type === "damga"; })[0] || null; }
  function liveIssued(bid, pid) { return L().coupons.filter(function (c) { return c.fromBooking === bid && c.program === pid && c.status !== "geri"; })[0] || null; }
  function reissueSource(cid, p, exclude) {
    return L().bookings.filter(function (x) { return x.customer === cid && x.facility === p.facility && x.id !== exclude && x.status === "tamamlandi" && netStamps(x.id, p.id) > 0 && !liveIssued(x.id, p.id); })
      .sort(function (a, b) { return (b.date + b.start).localeCompare(a.date + a.start); })[0] || null;
  }
  function refund(bid) {
    var b = booking(bid); if (!b || b.status !== "tamamlandi") return { ok: false };
    b.status = "iade"; b.pay = "iade";
    var msgs = [];
    L().programs.forEach(function (p) {
      if (!stampedBy(bid, p.id)) return;
      var se = stampEvent(bid, p.id), ver = (se && se.version) || p.version, issued = liveIssued(bid, p.id), msg, re = null, reissue = false;
      if (issued && issued.status === "aktif") {
        issued.status = "geri";
        var tIss = (issued.terms && issued.terms.threshold) || p.threshold, after = progOf(b.customer, p.id), carry = (tIss - 1) + after;
        ver = (issued.terms && issued.terms.version) || ver;
        msg = "Rezervasyon iade edildi; sürüm " + ver + " şartlarıyla kazanılan kupon geri alındı. Geçerli damga: o döngüden " + (tIss - 1) + (after ? " + kupondan sonra " + after : "") + " = " + carry;
        if (carry >= p.threshold && p.type === "damga") {
          if (p.status === "aktif") { reissue = true; re = reissueSource(b.customer, p, bid); carry -= p.threshold; msg += "; güncel eşik (" + p.threshold + ") dolu olduğu için kupon son geçerli rezervasyona yeniden verildi"; }
          else msg += "; güncel eşik dolu ama program aktif değil, ödül verilmedi (açık karar)";
        }
        setProg(b.customer, p.id, carry);
        msg += ", ilerleme " + carry + "/" + p.threshold;
      } else if (issued && (issued.status === "kullanildi" || issued.status === "ayrildi")) {
        msg = "Rezervasyon iade edildi; bu rezervasyonla kazanılan kupon zaten kullanılmış, geri alınmadı ve ilerleme değişmedi (açık karar)";
      } else if (issued) {
        msg = "Rezervasyon iade edildi; bu rezervasyonla kazanılan kuponun süresi dolmuştu, ilerleme değişmedi";
      } else {
        var cur = progOf(b.customer, p.id);
        setProg(b.customer, p.id, Math.max(0, cur - 1));
        msg = "Rezervasyon iade edildi, damga geri alındı" + (cur ? "" : " (ilerleme zaten 0; açık karar)");
      }
      ev(b.customer, p.id, bid, "geri", msg, ver); msgs.push(msg);
      if (reissue) {
        var c = issueCoupon(b.customer, p, re ? re.id : null), e = L().events[L().events.length - 1];
        e.note = "Yeniden hesaplama (" + b.id + " iadesi): " + e.note; c.reissuedFrom = issued.id;
      }
    });
    releaseCoupon(b, "İade edilen rezervasyonda kullanılan kupon geri yüklendi");
    OP.save(); return { ok: true, msg: msgs[0] || "İade edildi; damga yoktu" };
  }
  function cancel(bid) { var b = booking(bid); if (!b || b.status !== "onaylandi") return; b.status = "iptal"; b.pay = "iade"; delete L().slotsTaken[b.facility + "|" + b.field + "|" + b.date + "|" + b.start]; var p = visibleProgram(b.facility); if (p) ev(b.customer, p.id, bid, "yok", "İptal edildi, damga kazandırmaz"); releaseCoupon(b, "İptal edilen rezervasyonda ayrılan kupon geri yüklendi"); OP.save(); }
  // Aylık kullanım: kuponla ödenmiş ve iptal/iade/gelmedi olmamış rezervasyonlar, REZERVASYON TARİHİNİN ayına göre sayılır.
  function usedInMonth(cid, ym, exceptBid) { return L().bookings.filter(function (b) { return b.customer === cid && b.coupon && b.id !== exceptBid && (b.status === "onaylandi" || b.status === "tamamlandi") && month(b.date) === ym; }).length; }
  function usedThisMonth(cid) { return usedInMonth(cid, month()); }
  // Kupon kullanım kontrolü: programın BUGÜNKÜ kuralına değil, kuponun verildiği sürümün şartlarına (c.terms) bakar.
  function couponCheck(c, draft) {
    var t = c.terms, fx = fieldOf(draft.field), p = prog(c.program);
    if (c.status === "kullanildi") return { why: "Kullanıldı" };
    if (c.status === "geri") return { why: "İade nedeniyle geri alındı" };
    if (c.status === "suresi" || c.expires < draft.date) return { why: "Süresi doldu (" + OP.dateTR(c.expires, { day: "numeric", month: "long" }) + ")" };
    if (c.status === "ayrildi") return { why: "Başka bir rezervasyon için ayrıldı" };
    if (c.facility !== draft.facility) return { why: "Yalnız " + fac(c.facility).name + " rezervasyonlarında geçerli" };
    if (t.fields.indexOf(draft.field) < 0) return { why: fx.x.name + " bu kuponun kapsamında değil (yalnız " + t.fields.map(function (f) { return fieldOf(f).x.name; }).join(", ") + ")" };
    if (!timeFits(t, draft.date, draft.slot || draft.start)) return { why: "Kupon yalnız " + whenLabel(t) + " geçerli" };
    var ym = month(draft.date), used = usedInMonth(c.customer, ym);
    if (used >= t.maxPerMonth) return { why: monthName(ym) + " için " + used + " ödül kullandınız; aylık sınır (" + t.maxPerMonth + ") doldu. Sonraki ayın bir tarihinde kullanılabilir" };
    var price = fx.x.price, disc = t.kind === "yuzde" ? Math.min(Math.round(price * t.value / 100), t.cap || Infinity) : Math.min(t.value, price);
    var note = p && p.status !== "aktif" ? (p.status === "butce" ? "Programın bütçesi doldu; verilmiş kuponunuz geçerli" : p.status === "bitti" ? "Program sona erdi; verilmiş kuponunuz son kullanım tarihine kadar geçerli" : "Program duraklatıldı; verilmiş kuponunuz geçerli") : (p && p.version !== t.version ? "Kural değişti; kuponunuz sürüm " + t.version + " şartlarıyla geçerli" : "");
    return { ok: true, disc: disc, note: note };
  }
  function myCoupons(cid) { return L().coupons.filter(function (c) { return c.customer === cid; }).sort(function (a, b) { return a.issued < b.issued ? 1 : -1; }); }
  function stampsHtml(n, t, sm) { var s = ""; for (var i = 1; i <= t; i++) s += '<span class="st' + (i <= n ? " on" : "") + (i === t ? " gift" : "") + '" aria-hidden="true">' + (i === t ? "★" : i) + "</span>"; return '<div class="stamps' + (sm ? " sm" : "") + '" role="img" aria-label="' + t + ' rezervasyondan ' + n + ' tamamlandı">' + s + "</div>"; }
  var BK = { onaylandi: ["Onaylandı", "b-info"], tamamlandi: ["Tamamlandı", "b-success"], gelmedi: ["Gelmedi", "b-danger"], iptal: ["İptal", "b-neutral"], iade: ["İade edildi", "b-warning"] };
  var EVT = { damga: ["Damga", "b-brand", ""], odul: ["Ödül verildi", "b-warning", "gift"], kullanim: ["Kupon kullanıldı", "b-success", ""], geri: ["Geri alındı", "b-danger", "neg"], yok: ["Damga yok", "b-neutral", "mut"], sure: ["Süresi doldu", "b-neutral", "mut"], serbest: ["Kupon geri yüklendi", "b-info", "mut"], ayrildi: ["Kupon ayrıldı", "b-info", ""], basarisiz: ["Ödeme başarısız", "b-danger", "neg"] };
  function bkBadge(b) { var s = BK[b.status]; return '<span class="badge ' + s[1] + '">' + s[0] + "</span>"; }
  function evBadge(e) { var s = EVT[e.type]; return '<span class="badge ' + s[1] + '">' + s[0] + "</span>"; }
  function loyEffect(b) {
    var es = L().events.filter(function (e) { return e.booking === b.id; });
    if (!es.length) { if (b.status === "onaylandi") { var ok = activePrograms(b.facility).filter(function (p) { return !earnCheck(b, p, true); }); return ok.length ? '<span class="small muted">Tamamlanınca damga</span>' : '<span class="small muted">Kapsam dışı</span>'; } return '<span class="small muted">—</span>'; }
    var last = es[es.length - 1]; return evBadge(last) + '<div class="small muted">' + OP.esc(last.note) + (last.program && L().programs.length > 1 ? " · " + OP.esc(prog(last.program).name) : "") + "</div>";
  }
  function slotKey(f, x, d, t) { return f + "|" + x + "|" + d + "|" + t; }
  function sample() { return '<span class="sample-tag" title="Onaylı ticari karar değildir; fiyat çalışmasıyla güncellenecek">ÖRNEK DEĞER</span>'; }
  OP.loy = { L: L, fac: fac, fieldOf: fieldOf, prog: prog, cust: cust, booking: booking, coupon: coupon, addDays: addDays, ev: ev, progOf: progOf, setProg: setProg, activeProgram: activeProgram, activePrograms: activePrograms, visibleProgram: visibleProgram, rewardText: rewardText, couponFace: couponFace, usedThisMonth: usedThisMonth, usedInMonth: usedInMonth, earnCheck: earnCheck, complete: complete, noShow: noShow, refund: refund, cancel: cancel, releaseCoupon: releaseCoupon, couponCheck: couponCheck, myCoupons: myCoupons, stampsHtml: stampsHtml, bkBadge: bkBadge, evBadge: evBadge, EVT: EVT, BK: BK, loyEffect: loyEffect, slotKey: slotKey, month: month, monthName: monthName, sample: sample, X: X, whenLabel: whenLabel, timeFits: timeFits, termsOf: termsOf, liability: liability, endOf: endOf, wd: wd, ALL: ALL };
})();
