/* Kurgusal demo veri seti (fixture). Gerçek kişi, kulüp veya ödeme verisi değildir.
   Tüm ücretler ve kapasiteler gösterim amaçlı varsayımdır, onaylı ticari karar değildir. */
window.OLLEYY_FIXTURE = function () {
  return {
    today: "2026-12-28", // Pazartesi
    club: { name: "Demo Yıldızlar Spor Akademisi", plan: "Professional (demo)", athleteLimit: 500 },
    branches: [
      { id: "kdk", name: "Kadıköy Şube" },
      { id: "ats", name: "Ataşehir Şube" }
    ],
    venues: [
      { id: "v1", branch: "kdk", name: "Kadıköy · Saha 1" },
      { id: "v2", branch: "kdk", name: "Kadıköy · Saha 2" },
      { id: "v3", branch: "ats", name: "Ataşehir · Kapalı Salon" }
    ],
    coaches: [
      { id: "c1", name: "Emre Yıldız", sport: "Futbol", branches: ["kdk"] },
      { id: "c2", name: "Selin Kaya", sport: "Basketbol", branches: ["ats"] },
      { id: "c3", name: "Burak Demir", sport: "Futbol", branches: ["kdk", "ats"] }
    ],
    groups: [
      { id: "g1", name: "U9 Futbol A", sport: "Futbol", branch: "kdk", ages: "2017–2018", coach: "c1", capacity: 16, fee: 2400, plan: "Pzt · Çrş 17:00–18:15", venue: "v1" },
      { id: "g2", name: "U11 Futbol", sport: "Futbol", branch: "kdk", ages: "2015–2016", coach: "c3", capacity: 18, fee: 2400, plan: "Sal · Prş 18:00–19:30", venue: "v2" },
      { id: "g3", name: "U12 Basketbol", sport: "Basketbol", branch: "ats", ages: "2014–2015", coach: "c2", capacity: 14, fee: 2200, plan: "Pzt · Çrş · Cum 18:30–20:00", venue: "v3" },
      { id: "g4", name: "U8 Futbol Başlangıç", sport: "Futbol", branch: "kdk", ages: "2018–2019", coach: "c1", capacity: 12, fee: 2100, plan: "Cmt 10:00–11:15", venue: "v1" }
    ],
    // Gruplar gerçekçi dolulukta görünsün diye app.js bu sayıda ek kurgusal sporcu üretir.
    groupSeed: { g1: 12, g2: 9, g3: 11, g4: 4 },
    athletes: [
      { id: "s101", first: "Deniz", last: "Arslan", birth: "2017-04-12", sport: "Futbol", branch: "kdk", group: "g1", status: "aktif", parent: "Ayşe Arslan", parentPhone: "0555 000 01 01", parentStatus: "doğrulandı", joined: "2025-09-08", docs: ["saglik", "veli-onay", "foto"], dues: "odendi", history: [["2025-09-08", "Kayıt onaylandı"], ["2025-09-08", "U9 Futbol A grubuna atandı"]] },
      { id: "s102", first: "Ece", last: "Arslan", birth: "2019-02-03", sport: "Futbol", branch: "kdk", group: "g4", status: "aktif", parent: "Ayşe Arslan", parentPhone: "0555 000 01 01", parentStatus: "doğrulandı", joined: "2026-02-02", docs: ["saglik", "veli-onay"], dues: "gecikti", history: [["2026-02-02", "Kayıt onaylandı"], ["2026-02-02", "U8 Futbol Başlangıç grubuna atandı"]] },
      { id: "s103", first: "Kerem", last: "Öztürk", birth: "2015-07-21", sport: "Futbol", branch: "kdk", group: "g2", status: "aktif", parent: "Murat Öztürk", parentPhone: "0555 000 02 02", parentStatus: "doğrulandı", joined: "2024-10-01", docs: ["saglik", "veli-onay", "foto"], dues: "kismi", history: [["2024-10-01", "Kayıt onaylandı"]] },
      { id: "s104", first: "Zeynep", last: "Çelik", birth: "2014-11-30", sport: "Basketbol", branch: "ats", group: "g3", status: "aktif", parent: "Hande Çelik", parentPhone: "0555 000 03 03", parentStatus: "davet gönderildi", joined: "2026-09-15", docs: ["veli-onay"], dues: "odendi", history: [["2026-09-15", "Kayıt onaylandı"]] },
      { id: "s105", first: "Mert", last: "Şahin", birth: "2015-01-09", sport: "Basketbol", branch: "ats", group: "g3", status: "aktif", parent: "Gökhan Şahin", parentPhone: "0555 000 04 04", parentStatus: "doğrulandı", joined: "2025-09-20", docs: ["saglik", "veli-onay"], dues: "odendi", history: [["2025-09-20", "Kayıt onaylandı"]] },
      { id: "s106", first: "Elif", last: "Yılmaz", birth: "2016-05-17", sport: "Futbol", branch: "kdk", group: "g2", status: "aktif", parent: "Seda Yılmaz", parentPhone: "0555 000 05 05", parentStatus: "doğrulandı", joined: "2025-03-03", docs: ["saglik", "veli-onay", "foto"], dues: "gecikti", history: [["2025-03-03", "Kayıt onaylandı"]] },
      { id: "s107", first: "Can", last: "Aydın", birth: "2018-08-25", sport: "Futbol", branch: "kdk", group: "g1", status: "aktif", parent: "Pınar Aydın", parentPhone: "0555 000 06 06", parentStatus: "doğrulandı", joined: "2026-01-12", docs: ["saglik"], dues: "odendi", history: [["2026-01-12", "Kayıt onaylandı"]] },
      { id: "s108", first: "Ali", last: "Koç", birth: "2016-12-02", sport: "Futbol", branch: "kdk", group: null, status: "pasif", parent: "Serkan Koç", parentPhone: "0555 000 07 07", parentStatus: "doğrulandı", joined: "2024-09-02", docs: ["saglik", "veli-onay"], dues: "yok", history: [["2024-09-02", "Kayıt onaylandı"], ["2026-06-30", "Pasife alındı · gerekçe: sezon sonu ayrıldı"]] },
      { id: "s109", first: "Duru", last: "Kılıç", birth: "2015-03-14", sport: "Basketbol", branch: "ats", group: "g3", status: "aktif", parent: "Ozan Kılıç", parentPhone: "0555 000 08 08", parentStatus: "doğrulandı", joined: "2026-10-05", docs: ["saglik", "veli-onay"], dues: "odendi", history: [["2026-10-05", "Kayıt onaylandı"]] }
    ],
    applications: [
      { id: "b2401", status: "yeni", received: "2026-12-27T19:42", first: "Arda", last: "Kaplan", birth: "2015-06-02", sport: "Futbol", branch: "kdk", wanted: "g2", parent: "Nilay Kaplan", parentPhone: "0555 000 11 11", parentEmail: "nilay.kaplan@ornek.test", note: "Daha önce 1 yıl okul takımında oynadı.", docs: ["saglik", "veli-onay", "foto"], flags: [] },
      { id: "b2402", status: "yeni", received: "2026-12-27T11:05", first: "Lina", last: "Demirtaş", birth: "2014-09-19", sport: "Basketbol", branch: "ats", wanted: "g3", parent: "Kaan Demirtaş", parentPhone: "0555 000 12 12", parentEmail: "kaan.d@ornek.test", note: "", docs: ["veli-onay"], flags: ["eksik-belge"] },
      { id: "b2403", status: "yeni", received: "2026-12-26T09:30", first: "Ece", last: "Arslan", birth: "2019-02-03", sport: "Futbol", branch: "kdk", wanted: "g4", parent: "Ayşe Arslan", parentPhone: "0555 000 01 01", parentEmail: "ayse.a@ornek.test", note: "Kardeşi de kulübümüzde.", docs: ["saglik", "veli-onay"], flags: ["tekrar"] },
      { id: "b2404", status: "inceleme", received: "2026-12-23T16:10", first: "Yusuf", last: "Erdem", birth: "2017-10-11", sport: "Futbol", branch: "kdk", wanted: "g1", parent: "Gizem Erdem", parentPhone: "0555 000 13 13", parentEmail: "gizem.e@ornek.test", note: "Deneme dersine katıldı, antrenör olumlu.", docs: ["saglik", "veli-onay", "foto"], flags: [] },
      // D1 revizyon (CTO #10): tekrar uyarısı bayrağa değil, normalize ad + doğum tarihi eşleşmesine dayanır.
      { id: "b2391", status: "yeni", received: "2026-12-28T08:40", first: "Mert", last: "Yılmaz", birth: "2016-03-08", sport: "Futbol", branch: "kdk", wanted: "g2", parent: "Seda Yılmaz", parentPhone: "0555 000 05 05", parentEmail: "seda.y@ornek.test", note: "", docs: ["saglik", "veli-onay", "foto"], flags: [] },
      { id: "b2392", status: "yeni", received: "2026-12-28T09:15", first: "MERT", last: "YILMAZ", birth: "2016-03-08", sport: "Futbol", branch: "kdk", wanted: "g2", parent: "Seda Yılmaz", parentPhone: "0555 000 05 05", parentEmail: "seda.y@ornek.test", note: "Form iki kez gönderildi galiba.", docs: ["saglik", "veli-onay", "foto"], flags: [] },
      { id: "b2393", status: "yeni", received: "2026-12-27T21:02", first: "ali", last: "koç", birth: "2016-12-02", sport: "Futbol", branch: "kdk", wanted: "g2", parent: "Serkan Koç", parentPhone: "0555 000 07 07", parentEmail: "serkan.k@ornek.test", note: "Yeni sezonda tekrar başlamak istiyor.", docs: ["saglik", "veli-onay"], flags: [] },
      { id: "b2394", status: "inceleme", received: "2026-12-26T14:20", first: "Kerem", last: "Ozturk", birth: "2015-07-21", sport: "Futbol", branch: "kdk", wanted: "g2", parent: "Murat Ozturk", parentPhone: "0555 000 02 02", parentEmail: "murat.o@ornek.test", note: "", docs: ["saglik", "veli-onay", "foto"], flags: [] },
      { id: "b2398", status: "onaylandi", received: "2026-12-15T10:00", first: "Duru", last: "Kılıç", birth: "2015-03-14", sport: "Basketbol", branch: "ats", wanted: "g3", parent: "Ozan Kılıç", parentPhone: "0555 000 08 08", parentEmail: "ozan.k@ornek.test", note: "", docs: ["saglik", "veli-onay"], flags: [], athleteId: "s109", decidedAt: "2026-12-16" },
      { id: "b2395", status: "reddedildi", received: "2026-12-10T14:20", first: "Emir", last: "Taş", birth: "2010-01-05", sport: "Futbol", branch: "kdk", wanted: "g2", parent: "Volkan Taş", parentPhone: "0555 000 14 14", parentEmail: "volkan.t@ornek.test", note: "", docs: ["veli-onay"], flags: [], reason: "Yaş aralığı uygun değil (U11 grubu 2015–2016 doğumlular için).", decidedAt: "2026-12-11" }
    ],
    docTypes: { saglik: "Sağlık raporu", "veli-onay": "Veli onay formu", foto: "Vesikalık fotoğraf" },
    lessons: [
      // gün: 0=Pzt … 6=Paz (hafta 28 Ara 2026 – 3 Oca 2027)
      { id: "l1", group: "g1", day: 0, start: "17:00", end: "18:15", venue: "v1", coach: "c1", state: "planli" },
      { id: "l2", group: "g3", day: 0, start: "18:30", end: "20:00", venue: "v3", coach: "c2", state: "planli" },
      { id: "l3", group: "g2", day: 1, start: "18:00", end: "19:30", venue: "v2", coach: "c3", state: "planli" },
      { id: "l4", group: "g1", day: 2, start: "17:00", end: "18:15", venue: "v1", coach: "c1", state: "planli" },
      { id: "l5", group: "g3", day: 2, start: "18:30", end: "20:00", venue: "v3", coach: "c2", state: "planli" },
      { id: "l6", group: "g2", day: 3, start: "18:00", end: "19:30", venue: "v2", coach: "c3", state: "iptal", note: "Yılbaşı arifesi · resmî tatil (demo)" },
      { id: "l7", group: "g3", day: 4, start: "18:30", end: "20:00", venue: "v3", coach: "c2", state: "planli" },
      { id: "l8", group: "g4", day: 5, start: "10:00", end: "11:15", venue: "v1", coach: "c1", state: "planli" },
      { id: "l9", group: "g2", day: 5, start: "12:00", end: "13:30", venue: "v2", coach: "c3", state: "telafi", note: "31 Ara iptalinin telafisi" }
    ],
    finance: {
      period: "Aralık 2026",
      rule: { day: 1, label: "Her ayın 1'inde, gruba tanımlı aylık aidat tahakkuk eder (demo kural)" },
      dues: {
        s101: { amount: 2400, paid: 2400, channel: "Olleyy online", date: "2026-12-02" },
        s102: { amount: 2100, paid: 0, channel: "", date: "" },
        s103: { amount: 2400, paid: 1200, channel: "İç kayıt (havale)", date: "2026-12-05" },
        s104: { amount: 2200, paid: 2200, channel: "Olleyy online", date: "2026-12-01" },
        s105: { amount: 2200, paid: 2200, channel: "Olleyy online", date: "2026-12-03" },
        s106: { amount: 2400, paid: 0, channel: "", date: "" },
        s107: { amount: 2400, paid: 2400, channel: "İç kayıt (nakit)", date: "2026-12-04" },
        s109: { amount: 2200, paid: 2200, channel: "Olleyy online", date: "2026-12-16" }
      },
      expenses: [
        { label: "Saha kirası (Kadıköy)", amount: 18000 },
        { label: "Antrenör ödemeleri", amount: 42000 },
        { label: "Malzeme", amount: 3500 }
      ]
    },
    activity: [
      ["2026-12-27 19:42", "Yeni başvuru: Arda Kaplan (U11 Futbol)"],
      ["2026-12-27 11:05", "Yeni başvuru: Lina Demirtaş · eksik belge"],
      ["2026-12-26 18:20", "Emre Yıldız U9 Futbol A yoklamasını kaydetti"],
      ["2026-12-16 10:12", "Duru Kılıç başvurusu onaylandı"]
    ]
  };
};
