/* D2 kurgusal veri eki: geçmiş yoklamalar, duyurular, mesajlar, personel, izin ve görevler, bordro, gider şablonları.
   Gerçek kişi veya kurum verisi değildir. Tutarlar gösterim amaçlıdır. */
(function () {
  "use strict";
  var OP = window.OP;
  function monIdx(iso) { return (new Date(iso + "T12:00").getDay() + 6) % 7; }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }

  OP.seeders.push(function (d) {
    d.demoParents = ["Ayşe Arslan", "Murat Öztürk", "Hande Çelik"];

    /* Geçmiş ders oturumları (1–27 Aralık) ve yoklama kayıtları */
    var days = { g1: [0, 2], g2: [1, 3], g3: [0, 2, 4], g4: [5] };
    var times = {};
    d.lessons.forEach(function (l) { if (!times[l.group]) times[l.group] = { start: l.start, end: l.end, venue: l.venue, coach: l.coach }; });
    d.sessions = [];
    var n = 0;
    for (var day = 1; day <= 27; day++) {
      var iso = "2026-12-" + String(day).padStart(2, "0");
      d.groups.forEach(function (g) {
        if ((days[g.id] || []).indexOf(monIdx(iso)) < 0) return;
        var t = times[g.id];
        var ses = { id: "ss" + (n++), group: g.id, date: iso, start: t.start, end: t.end, venue: t.venue, coach: t.coach, records: {}, notes: {}, savedBy: t.coach, savedAt: iso + " " + t.end, edits: [] };
        d.athletes.forEach(function (a) {
          if (a.group !== g.id || a.status !== "aktif" || a.joined > iso) return;
          var h = hash(a.id + iso);
          var st = h % 13 === 0 ? "gelmedi" : (h % 17 === 0 ? "mazeretli" : "katildi");
          ses.records[a.id] = st;
          if (st === "mazeretli") ses.notes[a.id] = h % 2 ? "Hastalık (veli bildirdi)" : "Okul gezisi";
        });
        // Demo velisinin çocukları için okunaklı örnekler
        if (g.id === "g1" && iso === "2026-12-16") { ses.records.s101 = "mazeretli"; ses.notes.s101 = "Grip, veli mesajla bildirdi"; }
        if (g.id === "g4" && iso === "2026-12-19") { ses.records.s102 = "gelmedi"; }
        if (g.id === "g1" && iso === "2026-12-21") { ses.edits.push({ at: "2026-12-21 19:02", by: "c1", athlete: "s107", from: "gelmedi", to: "katildi", reason: "Geç geldi, yanlış işaretlenmişti" }); ses.records.s107 = "katildi"; }
        d.sessions.push(ses);
      });
    }

    /* Duyurular */
    d.announcements = [
      { id: "an1", title: "Yılbaşı haftası ders programı", body: "31 Aralık Perşembe U11 Futbol dersi resmî tatil nedeniyle yapılmayacak. Telafi dersi 2 Ocak Cumartesi 12:00'de Kadıköy Saha 2'de.", audience: "veli", groups: ["g2"], channels: ["push", "email"], at: "2026-12-24 10:00", by: "Gül Aksoy", readBy: ["Murat Öztürk"] },
      { id: "an2", title: "Kış dönemi kayıt yenileme", body: "Ocak–Mart dönemi kayıt yenilemeleri 5 Ocak'a kadar uygulama üzerinden yapılabilir. Dönem ücretleri değişmedi.", audience: "veli", groups: "all", channels: ["push"], at: "2026-12-20 09:30", by: "Gül Aksoy", readBy: ["Ayşe Arslan", "Murat Öztürk", "Seda Yılmaz", "Gökhan Şahin"] },
      { id: "an3", title: "Antrenör koordinasyon toplantısı", body: "30 Aralık Çarşamba 14:00, Kadıköy ofis. Ocak dönemi grup planları konuşulacak.", audience: "personel", groups: "all", channels: ["push"], at: "2026-12-26 11:00", by: "Gül Aksoy", readBy: ["c2"] }
    ];

    /* Veli–kulüp mesajları */
    d.threads = [
      { id: "t1", parent: "Ayşe Arslan", athlete: "s102", subject: "Ece'nin Aralık aidatı", unreadAdmin: true, unreadParent: false, messages: [
        { from: "veli", text: "Merhaba, Ece'nin aralık aidatını bu hafta online ödeyeceğim. Geç kaldığım için ek ücret çıkar mı?", at: "2026-12-26 20:10" }
      ] },
      { id: "t2", parent: "Murat Öztürk", athlete: "s103", subject: "Kalan bakiye", unreadAdmin: false, unreadParent: true, messages: [
        { from: "veli", text: "Kerem'in aralık aidatının yarısını havaleyle gönderdim, kalanını ay sonu ödeyeceğim.", at: "2026-12-05 12:40" },
        { from: "kulup", text: "Teşekkürler Murat Bey, ödemeniz kaydedildi. Kalan bakiye 1.200 TL görünüyor.", at: "2026-12-05 15:02" }
      ] }
    ];

    /* Personel, yetkiler, izin ve görevler */
    d.staff = [
      { id: "u1", name: "Gül Aksoy", role: "yonetici", branches: ["kdk", "ats"], phone: "0555 100 00 01" },
      { id: "u2", name: "Mert Kaan", role: "muhasebe", branches: ["kdk", "ats"], phone: "0555 100 00 02" },
      { id: "u3", name: "Sena Er", role: "sube", branches: ["ats"], phone: "0555 100 00 03" },
      { id: "c1", name: "Emre Yıldız", role: "antrenor", branches: ["kdk"], phone: "0555 100 00 11" },
      { id: "c2", name: "Selin Kaya", role: "antrenor", branches: ["ats"], phone: "0555 100 00 12" },
      { id: "c3", name: "Burak Demir", role: "antrenor", branches: ["kdk", "ats"], phone: "0555 100 00 13" }
    ];
    d.roles = { yonetici: "Kulüp yöneticisi", sube: "Şube sorumlusu", muhasebe: "Muhasebe", antrenor: "Antrenör" };
    d.permLabels = [["basvuru", "Başvuru onayı"], ["sporcu", "Sporcu düzenleme"], ["grup", "Grup yönetimi"], ["ders", "Ders programı"], ["yoklama", "Yoklama"], ["finans-gor", "Finansı görme"], ["finans-kayit", "Finans kaydı"], ["personel", "Personel yönetimi"], ["iletisim", "Duyuru gönderme"], ["rapor", "Raporlar"]];
    d.perms = {
      yonetici: ["basvuru", "sporcu", "grup", "ders", "yoklama", "finans-gor", "finans-kayit", "personel", "iletisim", "rapor"],
      sube: ["basvuru", "sporcu", "grup", "ders", "yoklama", "iletisim", "rapor"],
      muhasebe: ["finans-gor", "finans-kayit", "rapor"],
      antrenor: ["ders", "yoklama"]
    };
    d.leaves = [
      { id: "lv1", staff: "c3", from: "2027-01-05", to: "2027-01-06", reason: "Antrenörlük kursu", status: "bekliyor", at: "2026-12-22" },
      { id: "lv2", staff: "c2", from: "2026-12-11", to: "2026-12-11", reason: "Sağlık kontrolü", status: "onaylandi", at: "2026-12-08" }
    ];
    d.tasks = [
      { id: "tk1", title: "U9 Futbol A forma bedenlerini topla", staff: "c1", due: "2026-12-30", status: "acik" },
      { id: "tk2", title: "Ocak dönemi seviye değerlendirme listesi", staff: "c3", due: "2027-01-08", status: "devam" },
      { id: "tk3", title: "Kapalı salon malzeme sayımı", staff: "c2", due: "2026-12-23", status: "tamam" }
    ];

    /* Bordro (personel ödemeleri, kulübün iç kaydı) */
    d.payroll = [
      { staff: "c1", base: 22000, advance: 3000, bonus: 1500, status: "bekliyor" },
      { staff: "c2", base: 20000, advance: 0, bonus: 0, status: "odendi" },
      { staff: "c3", base: 21000, advance: 2000, bonus: 0, status: "bekliyor" },
      { staff: "u2", base: 25000, advance: 0, bonus: 0, status: "bekliyor" }
    ];

    /* Gider şablonları, ek ücretler, bildirim ayarları, ödeme denemeleri */
    d.finance.recurring = [
      { id: "rc1", label: "Saha kirası (Kadıköy)", amount: 18000, day: 1, active: true },
      { id: "rc2", label: "Muhasebe hizmeti", amount: 4500, day: 15, active: true },
      { id: "rc3", label: "Kapalı salon temizlik", amount: 2500, day: 5, active: false }
    ];
    Object.keys(d.finance.dues).forEach(function (k) { var x = d.finance.dues[k]; x.items = [{ label: d.finance.period + " aidatı", amount: x.amount }]; });
    var k = d.finance.dues.s103; k.items.push({ label: "Forma seti (ek ücret)", amount: 950 }); k.amount += 950;
    d.notify = { absence: { on: true, ch: ["push"] }, cancel: { on: true, ch: ["push", "sms"] }, renewal: { on: true, ch: ["push", "email"], days: 7 }, birthday: { on: false, ch: ["push"] } };
    d.parentPrefs = {};
    d.payments = [];
    Object.keys(d.finance.dues).forEach(function (id) { var x = d.finance.dues[id]; if (x.channel === "Olleyy online") d.payments.push({ athlete: id, amount: x.paid, status: "basarili", at: x.date + " 10:00", ref: "OLY-" + (1000 + d.payments.length) }); });
  });
})();
