/* Olleyy Business · Kulüp Yönetimi · D0/D1 tıklanabilir tasarım prototipi
   YALNIZ TASARIM MAKETİ: gerçek giriş, API, ödeme, bildirim veya veri kaydı yoktur.
   Durum tarayıcıda localStorage içinde tutulur ve "Demoyu sıfırla" ile ilk hâline döner. */
(function () {
  "use strict";

  var STORE_KEY = "olleyy-proto-d4-v1";
  var OP = window.OP = window.OP || { routes: {}, seeders: [], adminViews: {} };
  var S; // uygulama durumu
  var lastFocus = null;

  /* ---------- Durum ---------- */
  var FIRST = ["Ada", "Aras", "Asya", "Bora", "Berk", "Beren", "Cem", "Defne", "Doruk", "Ege", "Eylül", "Efe", "Göktuğ", "Ilgın", "İpek", "Kaan", "Lara", "Mira", "Nehir", "Oğuz", "Poyraz", "Rüzgar", "Sarp", "Selin", "Tuna", "Umut", "Yağız", "Zeren", "Alp", "Batu", "Ceren", "Derin", "Eda", "Kuzey", "Melis", "Ömer", "Sena", "Toprak"];
  var LAST = ["Acar", "Bulut", "Çınar", "Doğan", "Ekinci", "Güler", "Işık", "Kara", "Polat", "Sezer", "Tekin", "Ünal", "Vural", "Yavuz", "Akın", "Başaran", "Coşkun", "Duman", "Erden", "Gündüz"];

  function buildInitial() {
    var d = window.OLLEYY_FIXTURE();
    var n = 0;
    d.groups.forEach(function (g) {
      var count = d.groupSeed[g.id] || 0;
      var years = g.ages.split("–");
      for (var i = 0; i < count; i++) {
        var f = FIRST[(n * 7 + 3) % FIRST.length], l = LAST[(n * 5 + 1) % LAST.length];
        var y = Number(years[i % years.length]);
        var id = "s2" + String(n).padStart(2, "0");
        var m = String((n % 12) + 1).padStart(2, "0"), day = String((n * 3) % 27 + 1).padStart(2, "0");
        d.athletes.push({ id: id, first: f, last: l, birth: y + "-" + m + "-" + day, sport: g.sport, branch: g.branch, group: g.id, status: "aktif", parent: FIRST[(n * 11 + 5) % FIRST.length] + " " + l, parentPhone: "0555 000 " + String(20 + n).padStart(2, "0") + " " + String(20 + n).padStart(2, "0"), parentStatus: "doğrulandı", joined: "2025-09-" + String((n % 20) + 1).padStart(2, "0"), docs: n % 6 === 0 ? ["veli-onay"] : ["saglik", "veli-onay", "foto"], dues: n % 9 === 0 ? "gecikti" : "odendi", history: [["2025-09-01", "Kayıt onaylandı"]], seeded: true });
        d.finance.dues[id] = { amount: g.fee, paid: n % 9 === 0 ? 0 : g.fee, channel: n % 9 === 0 ? "" : (n % 2 ? "Olleyy online" : "İç kayıt (havale)"), date: n % 9 === 0 ? "" : "2026-12-0" + ((n % 8) + 1) };
        n++;
      }
    });
    d.ui = { branch: "all", seq: 2405, role: "yonetici" };
    OP.seeders.forEach(function (f) { f(d); });
    return d;
  }
  function load() {
    try { var raw = localStorage.getItem(STORE_KEY); if (raw) { S = JSON.parse(raw); return; } } catch (e) { /* localStorage kapalıysa bellekte devam */ }
    S = buildInitial();
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { } }
  function resetDemo() { S = buildInitial(); save(); location.hash = "#/panel"; render(); toast("Demo verisi ilk hâline döndü", "ok"); }

  /* ---------- Yardımcılar ---------- */
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var tryFmt = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
  function money(v) { return tryFmt.format(v || 0); }
  function dateTR(iso, opts) { if (!iso) return "—"; var d = new Date(iso.length <= 10 ? iso + "T12:00" : iso); return d.toLocaleDateString("tr-TR", opts || { day: "numeric", month: "long", year: "numeric" }); }
  function dateTimeTR(iso) { var d = new Date(iso); return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); }
  function ageOf(birth) { var t = new Date(S.today + "T12:00"), b = new Date(birth + "T12:00"); var a = t.getFullYear() - b.getFullYear(); if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--; return a; }
  function initials(a, b) { return ((a || "")[0] || "") + ((b || "")[0] || ""); }
  function avatarClass(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h + id.charCodeAt(i)) % 5; return h ? " c" + (h + 1) : ""; }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function group(id) { return byId(S.groups, id); }
  function athlete(id) { return byId(S.athletes, id); }
  function app(id) { return byId(S.applications, id); }
  function coach(id) { return byId(S.coaches, id); }
  function venue(id) { return byId(S.venues, id); }
  function branchName(id) { var b = byId(S.branches, id); return b ? b.name : "—"; }
  function fullName(x) { return x.first + " " + x.last; }
  function members(gid) { return S.athletes.filter(function (a) { return a.group === gid && a.status === "aktif"; }); }
  function inBranch(x) { return S.ui.branch === "all" || x.branch === S.ui.branch; }
  function birthYear(b) { return b ? b.slice(0, 4) : ""; }
  function ageFits(g, birth) { var ys = g.ages.split("–").map(Number); var y = Number(birthYear(birth)); return y >= Math.min.apply(null, ys) && y <= Math.max.apply(null, ys); }
  function nowStamp() { var d = new Date(); return S.today + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function log(msg) { S.activity.unshift([nowStamp(), msg]); S.activity = S.activity.slice(0, 12); }

  function capHtml(g, extra) {
    var c = members(g.id).length + (extra || 0), pct = Math.min(100, Math.round(c / g.capacity * 100));
    var cls = c >= g.capacity ? " full" : (pct >= 85 ? " warn" : "");
    return '<div class="cap' + cls + '"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + g.capacity + '" aria-valuenow="' + c + '" aria-label="Doluluk"><i style="width:' + pct + '%"></i></div><span class="txt">' + c + " / " + g.capacity + " sporcu" + (c >= g.capacity ? " · dolu" : (g.capacity - c <= 2 ? " · " + (g.capacity - c) + " yer kaldı" : "")) + "</span></div>";
  }
  var APP_STATUS = { yeni: ["Yeni", "b-brand"], inceleme: ["İncelemede", "b-info"], onaylandi: ["Onaylandı", "b-success"], reddedildi: ["Reddedildi", "b-danger"] };
  function appBadge(a) { var s = APP_STATUS[a.status]; return '<span class="badge ' + s[1] + '">' + s[0] + "</span>"; }
  function statusBadge(a) { return a.status === "aktif" ? '<span class="badge b-success">Aktif</span>' : '<span class="badge b-neutral">Pasif</span>'; }
  function duesInfo(id) { var d = S.finance.dues[id]; if (!d) return null; var rest = d.amount - d.paid; return { d: d, rest: rest, state: rest <= 0 ? "odendi" : (d.paid > 0 ? "kismi" : "gecikti") }; }
  function duesBadge(id) {
    var i = duesInfo(id); if (!i) return '<span class="badge b-neutral">Tahakkuk yok</span>';
    if (i.state === "odendi") return '<span class="badge b-success">Ödendi</span>';
    if (i.state === "kismi") return '<span class="badge b-warning">Kısmi · ' + money(i.rest) + "</span>";
    return '<span class="badge b-danger">Gecikti · ' + money(i.rest) + "</span>";
  }
  function docCount(a) { return a.docs.length + " / 3"; }

  /* ---------- Bildirim ve modal ---------- */
  function toast(msg, kind, linkHtml) {
    var box = document.getElementById("toasts");
    var el = document.createElement("div");
    el.className = "toast " + (kind || "ok");
    el.innerHTML = '<span class="ti" aria-hidden="true">' + (kind === "err" ? "⚠" : "✓") + "</span><span>" + esc(msg) + (linkHtml ? " " + linkHtml : "") + "</span>";
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, 4200);
  }
  function openModal(title, body, foot, opts) {
    closeModal(true);
    lastFocus = document.activeElement;
    var ov = document.createElement("div");
    ov.className = "overlay"; ov.id = "overlay";
    ov.innerHTML = '<div class="modal' + (opts && opts.wide ? " wide" : "") + '" role="dialog" aria-modal="true" aria-labelledby="mtitle"><div class="modal-head"><h2 id="mtitle">' + title + '</h2><button class="x" data-act="close-modal" aria-label="Kapat">×</button></div><div class="modal-body">' + body + '</div><div class="modal-foot">' + foot + "</div></div>";
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) closeModal(); });
    document.body.appendChild(ov);
    var first = ov.querySelector("input:not([type=hidden]):not([disabled]), select, textarea, .modal-foot .btn");
    if (first) first.focus();
    if (opts && opts.onMount) opts.onMount(ov);
    return ov;
  }
  function closeModal(silent) { var ov = document.getElementById("overlay"); if (ov) ov.remove(); if (!silent && lastFocus && lastFocus.focus) lastFocus.focus(); }
  function fieldVal(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function invalid(id, on) { var el = document.getElementById(id); if (!el) return; var f = el.closest(".field"); if (f) f.classList.toggle("invalid", !!on); if (on) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); }
  function field(id, label, input, opts) {
    opts = opts || {};
    return '<div class="field' + (opts.full ? " full" : "") + '"><label for="' + id + '">' + label + (opts.req ? ' <span class="req" aria-hidden="true">*</span>' : "") + "</label>" + input + (opts.help ? '<span class="help">' + opts.help + "</span>" : "") + '<span class="err" id="' + id + '-err">' + (opts.err || "Bu alan zorunlu") + "</span></div>";
  }
  function options(list, sel) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === sel ? " selected" : "") + (o[2] ? " disabled" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }

  /* ---------- Yönlendirme ---------- */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    var q = {}, qi = h.indexOf("?");
    if (qi >= 0) { h.slice(qi + 1).split("&").forEach(function (p) { var kv = p.split("="); q[kv[0]] = decodeURIComponent(kv[1] || ""); }); h = h.slice(0, qi); }
    var parts = h.split("/").filter(Boolean);
    return { parts: parts, q: q };
  }
  function go(h) { location.hash = h; }

  var NAV = [
    { label: "Genel" },
    { id: "panel", text: "Özet", ico: "◎" },
    { label: "Kayıt ve sporcular" },
    { id: "basvurular", text: "Başvurular", ico: "✉", count: function () { return S.applications.filter(function (a) { return (a.status === "yeni" || a.status === "inceleme") && inBranch(a); }).length; } },
    { id: "sporcular", text: "Sporcular", ico: "☺" },
    { id: "gruplar", text: "Sporcu Grupları", ico: "▦" },
    { id: "ders-programi", text: "Ders Programı", ico: "◷" },
    { label: "Operasyon" },
    { id: "finans", text: "Finans", ico: "₺" },
    { id: "antrenorler", text: "Antrenörler ve Personel", ico: "♟", soon: "D2", count: function () { return (S.leaves || []).filter(function (x) { return x.status === "bekliyor"; }).length; } },
    { id: "iletisim", text: "İletişim", ico: "✆", soon: "D2", count: function () { return (S.threads || []).filter(function (t) { return t.unreadAdmin; }).length; } },
    { id: "raporlar", text: "Raporlar", ico: "▤", soon: "D2" },
    { id: "ayarlar", text: "Şube ve Ayarlar", ico: "⚙", soon: "D2" }
  ];
  var TITLES = { panel: "Özet", basvurular: "Başvurular", sporcular: "Sporcular", gruplar: "Sporcu Grupları", "ders-programi": "Ders Programı", finans: "Finans", antrenorler: "Antrenörler ve Personel", iletisim: "İletişim", raporlar: "Raporlar", ayarlar: "Şube ve Ayarlar" };

  function shell(section, crumbs, inner) {
    var nav = NAV.map(function (n) {
      if (n.label) return '<div class="group-label">' + n.label + "</div>";
      var c = n.count ? n.count() : 0;
      return '<a href="#/' + n.id + '" class="' + (section === n.id ? "active" : "") + '"' + (section === n.id ? ' aria-current="page"' : "") + '><span class="ico" aria-hidden="true">' + n.ico + "</span>" + n.text + (c ? '<span class="count" aria-label="' + c + ' bekleyen">' + c + "</span>" : "") + (n.soon && !OP.adminViews[n.id] ? '<span class="soon" title="Sonraki teslim">' + n.soon + "</span>" : "") + "</a>";
    }).join("");
    var bn = [["panel", "◎", "Özet"], ["basvurular", "✉", "Başvuru"], ["sporcular", "☺", "Sporcu"], ["gruplar", "▦", "Grup"]].map(function (b) { return '<a href="#/' + b[0] + '" class="' + (section === b[0] ? "active" : "") + '"><span class="ico" aria-hidden="true">' + b[1] + "</span>" + b[2] + "</a>"; }).join("") + '<a href="#" data-act="open-nav"><span class="ico" aria-hidden="true">☰</span>Diğer</a>';
    return '<div class="shell"><aside class="sidebar" aria-label="Ana menü"><a class="logo" href="#/panel" aria-label="Olleyy Business ana sayfa"><span class="word">olleyy</span><span class="sub">Business</span></a>' +
      '<div class="club-switch"><div class="name">' + esc(S.club.name) + '</div><div class="meta">' + esc(S.ui.branch === "all" ? "Tüm şubeler" : branchName(S.ui.branch)) + " · " + esc(S.club.plan) + "</div></div>" +
      '<nav class="nav">' + nav + "</nav></aside>" +
      '<div class="main"><header class="topbar"><button class="menu-btn" data-act="open-nav" aria-label="Menüyü aç">☰</button><div class="crumbs">' + crumbs + '</div><div class="spacer"></div><label class="search"><span aria-hidden="true">⌕</span><span class="sr-only">Sporcu ara</span><input id="global-search" type="search" placeholder="Sporcu veya veli ara"></label><div class="avatar" title="Demo yönetici: Gül Aksoy">GA</div></header>' +
      '<main class="content" id="content" tabindex="-1">' + inner + "</main></div></div><nav class=\"bottom-nav\" aria-label=\"Hızlı menü\">" + bn + "</nav>";
  }
  function crumb(list) { return list.map(function (c, i) { return i < list.length - 1 ? '<a href="' + c[1] + '">' + esc(c[0]) + "</a> / " : '<span aria-current="page">' + esc(c[0]) + "</span>"; }).join(""); }

  function render() {
    var r = parseHash(), p = r.parts, sec = p[0] || "panel";
    document.body.classList.remove("nav-open");
    var root = document.getElementById("app");
    var html;
    if (sec === "basvuru-formu") { root.innerHTML = demoBar() + viewPublicForm(r.q); bindDemoBar(); window.scrollTo(0, 0); return; }
    var role = S.ui.role || "yonetici";
    if (role !== "yonetici") {
      var home = { antrenor: "antrenor", veli: "veli", tesis: "tesis", musteri: "m" }[role] || "veli";
      if (sec !== home) { history.replaceState(null, "", "#/" + home); r = parseHash(); p = r.parts; sec = home; }
      var out = OP.routes[home] ? OP.routes[home](p, r.q) : { html: "", title: "" };
      root.innerHTML = demoBar() + out.html; bindDemoBar(); document.title = out.title + " · Olleyy (tasarım prototipi)"; window.scrollTo(0, 0);
      if (out.after) out.after();
      return;
    }
    if (sec === "antrenor" || sec === "veli" || sec === "tesis" || sec === "m") { history.replaceState(null, "", "#/panel"); sec = "panel"; p = ["panel"]; }
    if (sec === "panel") html = shell("panel", crumb([["Özet"]]), viewDashboard());
    else if (sec === "basvurular" && p[1]) html = viewApplicationDetail(p[1]);
    else if (sec === "basvurular") html = shell("basvurular", crumb([["Özet", "#/panel"], ["Başvurular"]]), viewApplications(r.q));
    else if (sec === "sporcular" && p[1]) html = viewAthlete(p[1], r.q);
    else if (sec === "sporcular") html = shell("sporcular", crumb([["Özet", "#/panel"], ["Sporcular"]]), viewAthletes(r.q));
    else if (sec === "gruplar" && p[1]) html = viewGroup(p[1]);
    else if (sec === "gruplar") html = shell("gruplar", crumb([["Özet", "#/panel"], ["Sporcu Grupları"]]), viewGroups());
    else if (sec === "ders-programi") html = shell("ders-programi", crumb([["Özet", "#/panel"], ["Ders Programı"]]), viewCalendar(r.q));
    else if (sec === "finans") html = shell("finans", crumb([["Özet", "#/panel"], ["Finans"]]), viewFinance(r.q));
    else if (OP.adminViews[sec]) html = shell(sec, crumb([["Özet", "#/panel"], [TITLES[sec]]].concat(p[1] ? [] : [])), OP.adminViews[sec](p, r.q));
    else if (TITLES[sec]) html = shell(sec, crumb([["Özet", "#/panel"], [TITLES[sec]]]), viewLater(sec));
    else html = shell("", crumb([["Özet", "#/panel"], ["Sayfa bulunamadı"]]), '<div class="card"><div class="empty"><div class="ei">🧭</div><h3>Bu ekran prototipte yok</h3><p>Adres yanlış olabilir.</p><a class="btn btn-primary" href="#/panel">Özete dön</a></div></div>');
    root.innerHTML = demoBar() + html;
    bindDemoBar();
    document.title = (TITLES[sec] || "Olleyy") + " · Olleyy Business (tasarım prototipi)";
    window.scrollTo(0, 0);
  }

  function demoBar() {
    return '<div class="demo-bar" role="region" aria-label="Demo kontrolleri"><span class="tag">DEMO</span><span class="hide-m">Tasarım prototipi · gerçek giriş, ödeme veya bildirim yok</span>' +
      '<label><span class="hide-m">Rol</span> <select id="demo-role" aria-label="Demo rolü">' + roleOptions() + "</select></label>" +
      (S.ui.role === "yonetici" || !S.ui.role ? '<label><span class="hide-m">Şube</span> <select id="demo-branch" aria-label="Şube bağlamı"><option value="all"' + (S.ui.branch === "all" ? " selected" : "") + ">Tüm şubeler</option>" + S.branches.map(function (b) { return '<option value="' + b.id + '"' + (S.ui.branch === b.id ? " selected" : "") + ">" + esc(b.name) + "</option>"; }).join("") + "</select></label>" : "") +
      '<span class="spacer"></span>' + (S.ui.role === "tesis" || S.ui.role === "musteri" ? "" : '<a href="#/basvuru-formu" style="color:#fde68a;font-weight:700" class="hide-m">Veli başvuru formu (önizleme)</a>') + '<button data-act="reset">Demoyu sıfırla</button></div>';
  }
  function roleOptions() {
    var cur = S.ui.role === "antrenor" ? "antrenor:" + S.ui.coachId : (S.ui.role === "veli" ? "veli:" + S.ui.parent : (S.ui.role === "tesis" ? "tesis" : (S.ui.role === "musteri" ? "musteri:" + S.ui.customerId : "yonetici")));
    var opts = [["yonetici", "Kulüp yöneticisi (Gül Aksoy)"]];
    S.coaches.forEach(function (c) { opts.push(["antrenor:" + c.id, "Antrenör: " + c.name]); });
    demoParents().forEach(function (pn) { var n = S.athletes.filter(function (a) { return a.parent === pn; }).length; opts.push(["veli:" + pn, "Veli: " + pn + (n > 1 ? " (" + n + " çocuk)" : "")]); });
    var club = '<optgroup label="Spor okulu · ' + esc(S.club.name) + '">' + options(opts, cur) + "</optgroup>";
    if (!S.loy) return club;
    var fo = [["tesis", "Tesis yöneticisi (" + S.loy.adminName + ")"]];
    S.loy.customers.filter(function (c) { return c.demo; }).forEach(function (c) { fo.push(["musteri:" + c.id, "Müşteri: " + c.name + " (Olleyy app/web)"]); });
    return club + '<optgroup label="Rezervasyon tesisi · ' + esc(S.loy.facilities[0].name) + '">' + options(fo, cur) + "</optgroup>";
  }
  function demoParents() {
    var base = (S.demoParents || []).slice();
    S.athletes.forEach(function (a) { if (a.fromApp && base.indexOf(a.parent) < 0) base.push(a.parent); });
    return base;
  }
  function setRole(v) {
    if (v === "yonetici") { S.ui.role = "yonetici"; save(); go("#/panel"); toast("Rol: kulüp yöneticisi"); return; }
    var k = v.split(":"), rest = k.slice(1).join(":");
    if (v === "tesis") { S.ui.role = "tesis"; save(); go("#/tesis"); if (location.hash === "#/tesis") render(); toast("Rol: tesis yöneticisi"); return; }
    if (k[0] === "musteri") { S.ui.role = "musteri"; S.ui.customerId = rest; save(); go("#/m"); if (location.hash === "#/m") render(); toast("Rol: müşteri " + byId(S.loy.customers, rest).name); return; }
    if (k[0] === "antrenor") { S.ui.role = "antrenor"; S.ui.coachId = rest; save(); go("#/antrenor"); if (location.hash === "#/antrenor") render(); toast("Rol: antrenör " + coach(rest).name); }
    else { S.ui.role = "veli"; S.ui.parent = rest; var kids = S.athletes.filter(function (a) { return a.parent === rest; }); S.ui.childId = kids[0] ? kids[0].id : null; save(); go("#/veli"); if (location.hash === "#/veli") render(); toast("Rol: veli " + rest); }
  }
  function bindDemoBar() {
    var rs = document.getElementById("demo-role");
    if (rs) rs.addEventListener("change", function () { setRole(rs.value); });
    var b = document.getElementById("demo-branch");
    if (b) b.addEventListener("change", function () { S.ui.branch = b.value; save(); render(); toast("Şube bağlamı: " + (b.value === "all" ? "Tüm şubeler" : branchName(b.value))); });
    var s = document.getElementById("global-search");
    if (s) s.addEventListener("keydown", function (e) { if (e.key === "Enter") go("#/sporcular?q=" + encodeURIComponent(s.value)); });
  }

  /* ---------- Özet (dashboard) ---------- */
  function viewDashboard() {
    var act = S.athletes.filter(function (a) { return a.status === "aktif" && inBranch(a); });
    var pend = S.applications.filter(function (a) { return (a.status === "yeni" || a.status === "inceleme") && inBranch(a); });
    var todayL = S.lessons.filter(function (l) { return l.day === 0 && inBranch(group(l.group)); });
    var late = act.filter(function (a) { var i = duesInfo(a.id); return i && i.state !== "odendi"; });
    var lateSum = late.reduce(function (t, a) { return t + duesInfo(a.id).rest; }, 0);
    var groups = S.groups.filter(inBranch);
    var arda = S.applications.filter(function (a) { return a.id === "b2401"; })[0];
    var unreadMsg = (S.threads || []).filter(function (t) { return t.unreadAdmin; }).length, pendLv = (S.leaves || []).filter(function (x) { return x.status === "bekliyor"; }).length;
    var inbox = unreadMsg || pendLv ? '<div class="alert alert-info" style="margin-bottom:16px"><span class="ai">✉</span><div>' + (unreadMsg ? '<a href="#/iletisim?tab=mesaj">' + unreadMsg + " veli mesajı yanıt bekliyor</a>" : "") + (unreadMsg && pendLv ? " · " : "") + (pendLv ? '<a href="#/antrenorler?tab=izin">' + pendLv + " izin talebi onay bekliyor</a>" : "") + "</div></div>" : "";
    var guide = arda && arda.status !== "onaylandi" && arda.status !== "reddedildi" && inBranch(arda) ? '<div class="alert alert-demo" style="margin-bottom:16px"><span class="ai">★</span><div><b>Önerilen demo akışı:</b> Arda Kaplan başvurusunu aç → onayla → sporcu kartını incele → U11 Futbol grubuna ata. <a href="#/basvurular/b2401">Akışı başlat</a></div></div>' : "";
    return '<div class="page-head"><div><h1>Günaydın, Gül</h1><p>' + dateTR(S.today, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · " + esc(S.ui.branch === "all" ? "Tüm şubeler" : branchName(S.ui.branch)) + '</p></div><div class="actions"><a class="btn btn-secondary" href="#/ders-programi">Ders programı</a><button class="btn btn-primary" data-act="new-athlete">+ Sporcu ekle</button></div></div>' + guide + inbox +
      '<div class="grid g-4" style="margin-bottom:16px">' +
      '<a class="card kpi" href="#/sporcular"><span class="label">Aktif sporcu</span><span class="value">' + act.length + '</span><span class="hint">' + S.groups.filter(inBranch).length + " grupta</span></a>" +
      '<a class="card kpi" href="#/basvurular"><span class="label">Bekleyen başvuru</span><span class="value">' + pend.length + '</span><span class="hint' + (pend.length ? " warn" : "") + '">' + (pend.length ? "Karar bekliyor" : "Bekleyen yok") + "</span></a>" +
      '<a class="card kpi" href="#/ders-programi"><span class="label">Bugünkü ders</span><span class="value">' + todayL.length + '</span><span class="hint">' + (todayL[0] ? "İlki " + todayL[0].start : "Bugün ders yok") + "</span></a>" +
      '<a class="card kpi" href="#/finans?f=acik"><span class="label">Açık aidat</span><span class="value">' + late.length + '</span><span class="hint' + (late.length ? " bad" : "") + '">' + money(lateSum) + " · " + esc(S.finance.period) + "</span></a></div>" +
      '<div class="grid g-main"><div class="stack">' +
      '<section class="card"><div class="card-head"><h2>Karar bekleyen başvurular</h2><a class="right btn btn-ghost btn-sm" href="#/basvurular">Tümü</a></div>' + (pend.length ? '<div class="list">' + pend.slice(0, 5).map(function (a) {
        var g = group(a.wanted);
        return '<a class="li" href="#/basvurular/' + a.id + '"><div class="avatar sm' + avatarClass(a.id) + '">' + esc(initials(a.first, a.last)) + '</div><div class="grow"><div class="strong">' + esc(fullName(a)) + '</div><div class="small muted">' + esc(g ? g.name : a.sport) + " · " + ageOf(a.birth) + " yaş · " + dateTimeTR(a.received) + "</div></div>" + flagBadges(a) + appBadge(a) + "</a>";
      }).join("") + "</div>" : emptyBox("✓", "Bekleyen başvuru yok", "Yeni başvurular burada görünür.")) + "</section>" +
      '<section class="card"><div class="card-head"><h2>Bugünün dersleri</h2><span class="right small muted">' + dateTR(S.today, { day: "numeric", month: "long" }) + "</span></div>" + (todayL.length ? '<div class="list">' + todayL.map(function (l) {
        var g = group(l.group);
        return '<div class="li"><div class="time-pill">' + l.start + '</div><div class="grow"><div class="strong">' + esc(g.name) + '</div><div class="small muted">' + esc(venue(l.venue).name) + " · " + esc(coach(l.coach).name) + " · " + members(g.id).length + ' sporcu</div></div>' + attBadge(l) + "</div>";
      }).join("") + "</div>" : emptyBox("◷", "Bugün ders yok", "Seçili şubede planlanmış ders bulunmuyor.")) + "</section></div>" +
      '<div class="stack"><section class="card"><div class="card-head"><h2>Grup doluluğu</h2><a class="right btn btn-ghost btn-sm" href="#/gruplar">Gruplar</a></div><div class="list">' + groups.map(function (g) {
        return '<a class="li" href="#/gruplar/' + g.id + '"><div class="grow"><div class="strong">' + esc(g.name) + '</div>' + capHtml(g) + "</div></a>";
      }).join("") + "</div></section>" +
      '<section class="card"><div class="card-head"><h2>Son hareketler</h2></div><div class="list">' + S.activity.slice(0, 5).map(function (x) { return '<div class="li"><div class="grow"><div>' + esc(x[1]) + '</div><div class="small muted">' + esc(x[0]) + "</div></div></div>"; }).join("") + "</div></section></div></div>";
  }
  function todaySession(l) { return (S.sessions || []).filter(function (x) { return x.lessonId === l.id && x.date === S.today; })[0]; }
  function attBadge(l) {
    if (l.state === "iptal") return '<span class="badge b-neutral">İptal</span>';
    var ss = todaySession(l);
    if (ss) { var k = Object.keys(ss.records).filter(function (x) { return ss.records[x] === "katildi"; }).length; return '<span class="badge b-success">Yoklama alındı · ' + k + "/" + Object.keys(ss.records).length + "</span>"; }
    return '<span class="badge b-warning">Yoklama bekliyor</span>';
  }
  function emptyBox(icon, title, text, action) { return '<div class="empty"><div class="ei" aria-hidden="true">' + icon + "</div><h3>" + esc(title) + "</h3><p>" + esc(text) + "</p>" + (action || "") + "</div>"; }
  /* Tekrar kontrolü (CTO #10): ad + soyad Türkçe kurallarıyla küçük harfe çevrilip boşluklar sadeleştirilir.
     "Kesin": normalize ad ve doğum tarihi aynı. "Olası": yalnız Türkçe harf farkı (ş/s, ı/i, ö/o, ü/u, ğ/g, ç/c) var.
     Gerçek kişi eşleştirmesi otomatik yapılmaz; karar yöneticidedir. */
  function normTR(s) { return String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLocaleLowerCase("tr-TR"); }
  function foldTR(s) { return normTR(s).replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function nameKey(x, fold) { var f = fold ? foldTR : normTR; return f(x.first) + "|" + f(x.last); }
  function matchesFor(a) {
    var out = [];
    S.athletes.forEach(function (x) { if (x.birth !== a.birth || x.id === a.athleteId) return; if (nameKey(x) === nameKey(a)) out.push({ kind: "sporcu", sure: "kesin", x: x }); else if (nameKey(x, true) === nameKey(a, true)) out.push({ kind: "sporcu", sure: "olasi", x: x }); });
    S.applications.forEach(function (x) { if (x.id === a.id || x.birth !== a.birth || (x.status !== "yeni" && x.status !== "inceleme")) return; if (nameKey(x) === nameKey(a)) out.push({ kind: "basvuru", sure: "kesin", x: x }); else if (nameKey(x, true) === nameKey(a, true)) out.push({ kind: "basvuru", sure: "olasi", x: x }); });
    return out;
  }
  function approveBlock(a) { var m = matchesFor(a).filter(function (k) { return k.kind === "sporcu"; }); return { exact: m.filter(function (k) { return k.sure === "kesin"; }), maybe: m.filter(function (k) { return k.sure === "olasi"; }) }; }
  function packageInfo() { var act = S.athletes.filter(function (x) { return x.status === "aktif"; }).length; var lim = S.ui.limitDemo ? act : S.club.athleteLimit; return { act: act, lim: lim, full: act >= lim }; }
  function flagBadges(a) {
    var h = "", openA = a.status !== "onaylandi" && a.status !== "reddedildi";
    if (a.flags.indexOf("eksik-belge") >= 0 && openA) h += '<span class="badge b-warning">Eksik belge</span> ';
    var mm = openA ? matchesFor(a) : [];
    if (mm.some(function (k) { return k.kind === "sporcu"; })) h += '<span class="badge b-danger">Kayıtlı sporcu eşleşmesi</span> ';
    else if (mm.length) h += '<span class="badge b-danger">Olası tekrar başvuru</span> ';
    var g = group(a.wanted);
    if (g && members(g.id).length >= g.capacity && (a.status === "yeni" || a.status === "inceleme")) h += '<span class="badge b-warning">Grup dolu</span> ';
    return h;
  }

  /* ---------- Başvurular ---------- */
  function viewApplications(q) {
    var tab = q.tab || "bekleyen";
    var all = S.applications.filter(inBranch);
    var sets = {
      bekleyen: all.filter(function (a) { return a.status === "yeni" || a.status === "inceleme"; }),
      onaylandi: all.filter(function (a) { return a.status === "onaylandi"; }),
      reddedildi: all.filter(function (a) { return a.status === "reddedildi"; }),
      tumu: all
    };
    var list = sets[tab] || sets.bekleyen;
    list = list.slice().sort(function (a, b) { return a.received < b.received ? 1 : -1; });
    var tabs = [["bekleyen", "Karar bekleyen"], ["onaylandi", "Onaylanan"], ["reddedildi", "Reddedilen"], ["tumu", "Tümü"]].map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-act="nav" data-href="#/basvurular?tab=' + t[0] + '">' + t[1] + '<span class="n">' + sets[t[0]].length + "</span></button>"; }).join("");
    return '<div class="page-head"><div><h1>Başvurular</h1><p>Veli online başvuru formundan gelen kayıt talepleri</p></div><div class="actions"><button class="btn btn-ghost btn-sm" data-act="limit-demo" title="Yalnız demo: paket sınırı dolu durumunu gösterir">' + (S.ui.limitDemo ? "Demo: paket sınırını normale al" : "Demo: paket sınırı dolu") + '</button><a class="btn btn-secondary" href="#/basvuru-formu">Başvuru formunu önizle</a></div></div>' +
      '<section class="card"><div style="padding:0 20px"><div class="tabs" role="tablist" aria-label="Başvuru durumu" style="margin-bottom:0;border-bottom:0">' + tabs + "</div></div>" +
      (list.length ? '<div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Sporcu</th><th>Talep edilen grup</th><th>Veli</th><th>Geliş</th><th>Uyarılar</th><th>Durum</th></tr></thead><tbody>' + list.map(function (a) {
        var g = group(a.wanted);
        return '<tr class="clickable" data-act="nav" data-href="#/basvurular/' + a.id + '" tabindex="0"><td><div class="person"><div class="avatar sm' + avatarClass(a.id) + '">' + esc(initials(a.first, a.last)) + '</div><div><div class="nm">' + esc(fullName(a)) + '</div><div class="sub">' + birthYear(a.birth) + " · " + ageOf(a.birth) + " yaş · " + esc(a.sport) + '</div></div></div></td><td data-label="Grup">' + esc(g ? g.name : "—") + '<div class="small muted">' + esc(branchName(a.branch)) + '</div></td><td data-label="Veli">' + esc(a.parent) + '</td><td data-label="Geliş">' + dateTimeTR(a.received) + '</td><td class="hide-m">' + (flagBadges(a) || '<span class="muted small">—</span>') + "</td><td>" + appBadge(a) + "</td></tr>";
      }).join("") + "</tbody></table></div>" : emptyBox("✉", tab === "bekleyen" ? "Karar bekleyen başvuru yok" : "Bu filtrede başvuru yok", tab === "bekleyen" ? "Veli formu gönderildiğinde başvuru burada görünür." : "Başka bir sekme seçin.", '<a class="btn btn-secondary" href="#/basvuru-formu">Örnek başvuru gönder</a>')) + "</section>";
  }

  function stepper(a) {
    var ath = a.athleteId ? athlete(a.athleteId) : null;
    var st = [
      ["Başvuru alındı", true],
      ["İnceleme", a.status !== "yeni"],
      ["Karar", a.status === "onaylandi" || a.status === "reddedildi"],
      ["Sporcu kartı", !!ath],
      ["Gruba atama", !!(ath && ath.group)]
    ];
    if (a.status === "reddedildi") st = st.slice(0, 3);
    var cur = st.findIndex(function (s) { return !s[1]; });
    return '<div class="steps" aria-label="Başvuru adımları">' + st.map(function (s, i) {
      var cls = s[1] ? "done" : (i === cur ? "current" : "");
      return (i ? '<span class="step-sep" aria-hidden="true"></span>' : "") + '<span class="step ' + cls + '"><span class="dot" aria-hidden="true">' + (s[1] ? "✓" : i + 1) + '</span><span class="lbl">' + s[0] + "</span>" + (s[1] ? '<span class="sr-only"> tamamlandı</span>' : "") + "</span>";
    }).join("") + '</div><div class="steps-caption" aria-hidden="true">' + (cur < 0 ? "Tüm adımlar tamamlandı" : "Adım " + (cur + 1) + " / " + st.length + ": " + st[cur][0]) + "</div>";
  }

  function viewApplicationDetail(id) {
    var a = app(id);
    if (!a) return shell("basvurular", crumb([["Başvurular", "#/basvurular"], ["Bulunamadı"]]), '<div class="card">' + emptyBox("✉", "Başvuru bulunamadı", "Demo sıfırlanmış olabilir.", '<a class="btn btn-primary" href="#/basvurular">Başvurulara dön</a>') + "</div>");
    var g = group(a.wanted);
    var mm = matchesFor(a), blk = approveBlock(a), dup = blk.exact.length > 0, pk = packageInfo();
    var missing = Object.keys(S.docTypes).filter(function (k) { return a.docs.indexOf(k) < 0; });
    var open = a.status === "yeni" || a.status === "inceleme";
    var alerts = "";
    if (open && mm.length) alerts += '<div class="alert alert-danger" id="match-alert"><span class="ai">⚠</span><div><b>' + (blk.exact.length ? "Bu sporcu için kart zaten var. Yeni kart açılamaz." : blk.maybe.length ? "Kayıtlı bir sporcuyla olası eşleşme var. Elle inceleyin." : "Aynı sporcu için bekleyen başka başvuru var.") + '</b><ul style="margin:6px 0 0;padding-left:18px">' + mm.map(function (k) {
        var lbl = k.sure === "kesin" ? "Kesin eşleşme: ad, soyad ve doğum tarihi aynı" : "Olası eşleşme: yalnız Türkçe harf farkı var";
        return k.kind === "sporcu" ? '<li>Kayıtlı sporcu <a href="#/sporcular/' + k.x.id + '">' + esc(fullName(k.x)) + "</a> · " + (k.x.status === "aktif" ? "aktif" : "pasif") + " · " + esc(k.x.group ? group(k.x.group).name : "grupsuz") + ' · <span class="small">' + lbl + "</span></li>" : '<li>Bekleyen başvuru <a href="#/basvurular/' + k.x.id + '">' + k.x.id.toUpperCase() + "</a> · " + esc(fullName(k.x)) + " · " + dateTimeTR(k.x.received) + ' · <span class="small">' + lbl + "</span></li>";
      }).join("") + '</ul><div class="small" style="margin-top:6px">' + (blk.exact.length ? "Başvuruyu mevcut karta bağlayın veya tekrar gerekçesiyle reddedin." : blk.maybe.length ? "Aynı kişiyse mevcut karta bağlayın; farklı kişiyse gerekçe yazarak yeni kart açabilirsiniz. Eşleştirme otomatik yapılmaz." : "Birini onaylarsanız diğerinde yeni kart açılamaz; o başvuru bu karta bağlanır veya reddedilir.") + "</div></div></div>";
    if (open && missing.length) alerts += '<div class="alert alert-warning"><span class="ai">!</span><div><b>Eksik belge:</b> ' + missing.map(function (k) { return esc(S.docTypes[k]); }).join(", ") + ". Onaylayabilirsiniz; eksikler sporcu kartında takip edilir.</div></div>";
    if (open && g && members(g.id).length >= g.capacity) alerts += '<div class="alert alert-warning"><span class="ai">▦</span><div><b>Grup dolu: ' + esc(g.name) + " (" + members(g.id).length + "/" + g.capacity + ").</b> Dolu gruba atama yapılamaz. Onaydan sonra uygun başka bir gruba atayabilir ya da grup kapasitesini artırabilirsiniz. Sporcunun grupsuz bekletilmesi prototipin varsayımıdır; bekleme listesi yoktur. " + '<span class="sample-tag">AÇIK KARAR</span></div></div>';
    if (open && g && !ageFits(g, a.birth)) alerts += '<div class="alert alert-warning"><span class="ai">☺</span><div><b>Yaş uyumsuz.</b> ' + esc(g.name) + " " + esc(g.ages) + " doğumlular için; sporcu " + birthYear(a.birth) + " doğumlu. Atamada bu grup “yaş aralığı dışında” olarak işaretlenir; engellenip engellenmeyeceği karara bağlanmadı. " + '<span class="sample-tag">AÇIK KARAR</span></div></div>';
    if (open && pk.full) alerts += '<div class="alert alert-danger"><span class="ai">₺</span><div><b>Paket aktif sporcu sınırı dolu (' + pk.act + "/" + pk.lim + ", örnek).</b> Sınır dolunca onayın engellenmesi veya uyarıyla devam edilmesi henüz karara bağlanmadı. Prototip uyarıyla devam etmeyi gösterir; bu kesin ticari kural değildir. " + '<span class="sample-tag">AÇIK KARAR</span></div></div>';
    var decision = "";
    if (a.status === "onaylandi") {
      var ath = athlete(a.athleteId);
      decision = '<div class="alert alert-success"><span class="ai">✓</span><div><b>' + dateTR(a.decidedAt) + (a.linked ? " tarihinde mevcut sporcu kartına bağlandı.</b> Yeni kart açılmadı. " : " tarihinde onaylandı.</b> ") + (ath ? 'Sporcu kartı: <a href="#/sporcular/' + ath.id + '">' + esc(fullName(ath)) + "</a>" + (ath.group ? " · " + esc(group(ath.group).name) : ' · <b>henüz gruba atanmadı</b>') : "") + "</div></div>";
    } else if (a.status === "reddedildi") {
      decision = '<div class="alert alert-danger"><span class="ai">✕</span><div><b>' + dateTR(a.decidedAt) + " tarihinde reddedildi.</b> Gerekçe: " + esc(a.reason) + '<div class="small" style="margin-top:4px">Veliye bildirim metni önizlemesi oluşturuldu (demo, gönderim yok).</div></div></div>';
    }
    var actions = open ? (a.status === "yeni" ? '<button class="btn btn-secondary" data-act="app-review" data-id="' + a.id + '">İncelemeye al</button>' : "") + '<button class="btn btn-danger" data-act="app-reject" data-id="' + a.id + '">Reddet</button>' + (blk.exact.length || blk.maybe.length ? '<button class="btn btn-secondary" data-act="app-link" data-id="' + a.id + '">Mevcut karta bağla</button>' : "") + (blk.maybe.length && !blk.exact.length ? '<button class="btn btn-secondary" data-act="app-approve" data-id="' + a.id + '" data-override="1">Farklı kişi, yeni kart aç</button>' : '<button class="btn btn-primary" data-act="app-approve" data-id="' + a.id + '"' + (dup ? ' disabled aria-disabled="true" title="Bu sporcu için kart zaten var"' : "") + ">Onayla</button>") : (a.status === "onaylandi" && a.athleteId ? '<a class="btn btn-primary" href="#/sporcular/' + a.athleteId + '">Sporcu kartına git</a>' : "");
    var inner = '<div class="page-head"><div><h1>' + esc(fullName(a)) + "</h1><p>Başvuru no " + a.id.toUpperCase() + " · " + dateTimeTR(a.received) + " · " + appBadge(a) + '</p></div><div class="actions">' + actions + "</div></div>" +
      '<section class="card card-pad" style="margin-bottom:16px">' + stepper(a) + "</section>" +
      (alerts || decision ? '<div class="stack" style="margin-bottom:16px">' + decision + alerts + "</div>" : "") +
      '<div class="grid g-main"><div class="stack"><section class="card"><div class="card-head"><h2>Sporcu bilgileri</h2></div><div class="card-pad"><dl class="kv"><dt>Ad soyad</dt><dd>' + esc(fullName(a)) + "</dd><dt>Doğum tarihi</dt><dd>" + dateTR(a.birth) + " (" + ageOf(a.birth) + " yaş)</dd><dt>Branş</dt><dd>" + esc(a.sport) + "</dd><dt>Şube</dt><dd>" + esc(branchName(a.branch)) + "</dd><dt>Talep edilen grup</dt><dd>" + (g ? esc(g.name) + ' <span class="muted small">· ' + esc(g.ages) + " · " + esc(g.plan) + "</span>" + '<div style="max-width:260px;margin-top:6px">' + capHtml(g) + "</div>" : "—") + "</dd><dt>Veli notu</dt><dd>" + (a.note ? esc(a.note) : '<span class="muted">Not yok</span>') + "</dd></dl></div></section>" +
      '<section class="card"><div class="card-head"><h2>Belgeler</h2><span class="right small muted">' + a.docs.length + " / 3 yüklendi · örnek dosya meta verisi</span></div><div class=\"list\">" + Object.keys(S.docTypes).map(function (k) {
        var has = a.docs.indexOf(k) >= 0;
        return '<div class="li"><span aria-hidden="true">' + (has ? "📄" : "▫") + '</span><div class="grow"><div class="strong">' + esc(S.docTypes[k]) + '</div><div class="small muted">' + (has ? "ornek-" + k + ".pdf · 240 KB (demo)" : "Yüklenmedi") + "</div></div>" + (has ? '<button class="btn btn-ghost btn-sm" data-act="doc-preview" data-name="' + esc(S.docTypes[k]) + '">Önizle</button>' : '<span class="badge b-warning">Eksik</span>') + "</div>";
      }).join("") + "</div></section></div>" +
      '<div class="stack"><section class="card"><div class="card-head"><h2>Veli</h2></div><div class="card-pad"><div class="person" style="margin-bottom:12px"><div class="avatar' + avatarClass(a.parent) + '">' + esc(initials.apply(null, a.parent.split(" "))) + '</div><div><div class="nm">' + esc(a.parent) + '</div><div class="sub">Başvuruyu gönderen</div></div></div><dl class="kv"><dt>Telefon</dt><dd>' + esc(a.parentPhone) + "</dd><dt>E-posta</dt><dd>" + esc(a.parentEmail) + '</dd></dl><div class="alert alert-info" style="margin-top:12px"><span class="ai">i</span><div>Onayda veliye hesap daveti gider ve veli–sporcu eşleşmesi "davet gönderildi" durumunda başlar (demo).</div></div></div></section>' +
      '<section class="card"><div class="card-head"><h2>Karar notları</h2></div><div class="card-pad small muted">Onay: sporcu kartı açılır, veli daveti oluşur, kayıt tarihi bugündür. Ret: gerekçe zorunlu, veliye bilgilendirme metni hazırlanır. Kararlar geçmişte saklanır.</div></section></div></div>';
    return shell("basvurular", crumb([["Özet", "#/panel"], ["Başvurular", "#/basvurular"], [fullName(a)]]), inner);
  }

  function approveModal(a, override) {
    var g = group(a.wanted), pend = matchesFor(a).filter(function (k) { return k.kind === "basvuru"; }), pk = packageInfo();
    var missing = Object.keys(S.docTypes).filter(function (k) { return a.docs.indexOf(k) < 0; });
    openModal("Başvuruyu onayla",
      "<p style=\"margin:0\"><b>" + esc(fullName(a)) + "</b> için sporcu kartı oluşturulacak.</p>" +
      '<ul style="margin:0;padding-left:18px;color:var(--ink-700)"><li>Durum: <b>Aktif</b>, kayıt tarihi ' + dateTR(S.today) + "</li><li>Veli " + esc(a.parent) + " için hesap daveti oluşturulur (gerçek gönderim yok)</li><li>Gruba atama sporcu kartında yapılır" + (g ? " · talep: " + esc(g.name) : "") + ". Atanana kadar sporcu grupsuz kalır (prototip varsayımı, açık karar)</li></ul>" +
      (pend.length ? '<div class="alert alert-warning"><span class="ai">!</span><div>Aynı sporcu için bekleyen ' + pend.map(function (k) { return k.x.id.toUpperCase(); }).join(", ") + " başvurusu var. Bu onaydan sonra o başvuruda yeni kart açılamaz; mevcut karta bağlanır veya reddedilir.</div></div>" : "") +
      (pk.full ? '<div class="alert alert-danger"><span class="ai">₺</span><div>Paket aktif sporcu sınırı dolu (' + pk.act + "/" + pk.lim + "). Prototip onaya izin verir; kural açık karardır.</div></div>" : "") +
      (override ? field("ov-note", "Neden farklı kişi?", '<textarea class="input" id="ov-note" placeholder="Örn. Veliyle görüşüldü, doğum tarihi aynı ama farklı çocuk."></textarea>', { req: true, err: "Gerekçe zorunlu", help: "Not sporcu kartı geçmişine ve başvuruya yazılır." }) : "") +
      (missing.length ? '<label class="radio-card"><input type="checkbox" id="ack-missing"><span class="rc-body"><span class="strong">Eksik belgeyle onaylıyorum</span><span class="small muted">' + missing.map(function (k) { return S.docTypes[k]; }).join(", ") + " sporcu kartında eksik olarak işaretlenir.</span></span></label><span class=\"err\" id=\"ack-err\" style=\"display:none;color:var(--danger-600);font-weight:700;font-size:12px\">Devam etmek için eksik belgeyi onaylayın</span>" : ""),
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="app-approve-confirm" data-id="' + a.id + '"' + (override ? ' data-override="1"' : "") + '>Onayla ve kartı oluştur</button>');
  }
  function doApprove(a, override) {
    // Onay anında mevcut kayıt ve bekleyen başvuru yeniden değerlendirilir (sayfa açıldıktan sonra başka bir onay yapılmış olabilir).
    var blk = approveBlock(a);
    if (a.status !== "yeni" && a.status !== "inceleme") { closeModal(true); render(); toast("Bu başvuru için karar zaten verildi", "err"); return; }
    if (blk.exact.length || (blk.maybe.length && !override)) { closeModal(true); render(); toast(blk.exact.length ? "Bu sporcu için kart zaten var; yeni kart açılmadı" : "Olası eşleşme var; önce inceleyin", "err"); return; }
    var ovNote = override ? fieldVal("ov-note") : "";
    if (override) { invalid("ov-note", !ovNote); if (!ovNote) return; }
    var ack = document.getElementById("ack-missing");
    if (ack && !ack.checked) { document.getElementById("ack-err").style.display = "block"; ack.focus(); return; }
    var id = "s" + (++S.ui.seq);
    var ath = { id: id, first: a.first, last: a.last, birth: a.birth, sport: a.sport, branch: a.branch, group: null, wantedGroup: a.wanted, status: "aktif", parent: a.parent, parentPhone: a.parentPhone, parentStatus: "davet gönderildi", joined: S.today, docs: a.docs.slice(), dues: "yok", history: [[S.today, "Başvuru " + a.id.toUpperCase() + " onaylandı, sporcu kartı oluşturuldu"], [S.today, "Veli daveti oluşturuldu (demo)"]].concat(ovNote ? [[S.today, "Olası eşleşme incelendi, farklı kişi: " + ovNote]] : []), fromApp: a.id };
    if (ovNote) a.overrideNote = ovNote;
    S.athletes.push(ath);
    a.status = "onaylandi"; a.decidedAt = S.today; a.athleteId = id;
    log("Başvuru onaylandı: " + fullName(a));
    save(); closeModal(true);
    go("#/sporcular/" + id + "?yeni=1");
    toast("Başvuru onaylandı, sporcu kartı oluşturuldu", "ok");
  }
  function linkModal(a) {
    var blk = approveBlock(a), cs = blk.exact.concat(blk.maybe);
    openModal("Mevcut karta bağla", '<p style="margin:0">' + esc(fullName(a)) + " · " + dateTR(a.birth) + " başvurusu yeni kart açmadan seçtiğiniz sporcu kartına bağlanır.</p>" +
      '<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:8px"><legend class="strong" style="margin-bottom:8px">Sporcu kartı</legend>' + cs.map(function (k, i) { return '<label class="radio-card"><input type="radio" name="lnk" value="' + k.x.id + '"' + (i === 0 ? " checked" : "") + '><span class="rc-body"><span class="strong">' + esc(fullName(k.x)) + " · " + (k.x.status === "aktif" ? "aktif" : "pasif") + '</span><span class="small muted">' + dateTR(k.x.birth) + " · " + esc(k.x.group ? group(k.x.group).name : "grupsuz") + " · veli " + esc(k.x.parent) + " · " + (k.sure === "kesin" ? "kesin eşleşme" : "olası eşleşme (harf farkı)") + "</span></span></label>"; }).join("") + "</fieldset>" +
      (cs.some(function (k) { return k.x.status === "pasif"; }) ? '<label class="radio-card"><input type="checkbox" id="lnk-react"><span class="rc-body"><span class="strong">Pasif sporcuyu yeniden aktifleştir</span><span class="small muted">İşaretlemezseniz kart pasif kalır, başvuru yalnız bağlanır. Yeniden aktifleştirmenin aidat ve grup etkisi açık karardır.</span></span></label>' : "") +
      '<p class="small muted" style="margin:0">Başvurudaki veli iletişim bilgisi karttakinden farklıysa kart değişmez; fark geçmişe not düşülür.</p>',
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="app-link-confirm" data-id="' + a.id + '">Bağla</button>', { wide: true });
  }
  function doLink(a) {
    var sel = document.querySelector('input[name="lnk"]:checked'); if (!sel) return;
    var x = athlete(sel.value), re = document.getElementById("lnk-react"), react = re && re.checked && x.status === "pasif";
    a.status = "onaylandi"; a.decidedAt = S.today; a.athleteId = x.id; a.linked = true;
    x.history.push([S.today, "Başvuru " + a.id.toUpperCase() + " bu karta bağlandı (yeni kart açılmadı)" + (a.parentPhone !== x.parentPhone ? "; başvurudaki veli telefonu farklı" : "")]);
    if (react) { x.status = "aktif"; x.wantedGroup = a.wanted; x.history.push([S.today, "Yeniden aktifleştirildi"]); }
    log("Başvuru mevcut karta bağlandı: " + fullName(x)); save(); closeModal(true); go("#/sporcular/" + x.id); toast("Başvuru mevcut karta bağlandı" + (react ? ", sporcu aktif" : ""), "ok");
  }
  function rejectModal(a) {
    var reasons = [["", "Gerekçe seçin"], ["Kapasite dolu", "Kapasite dolu"], ["Yaş aralığı uygun değil", "Yaş aralığı uygun değil"], ["Eksik belge", "Eksik belge"], ["Tekrar başvuru (mevcut kayıt var)", "Tekrar başvuru (mevcut kayıt var)"], ["Diğer", "Diğer"]];
    var pre = a.flags.indexOf("tekrar") >= 0 || matchesFor(a).length ? "Tekrar başvuru (mevcut kayıt var)" : "";
    openModal("Başvuruyu reddet",
      field("rej-reason", "Ret gerekçesi", '<select class="input" id="rej-reason" required>' + options(reasons, pre) + "</select>", { req: true, err: "Gerekçe seçin" }) +
      field("rej-note", "Veliye iletilecek açıklama", '<textarea class="input" id="rej-note" placeholder="Örn. Ocak döneminde açılacak U9 B grubu için tekrar başvurabilirsiniz."></textarea>', { help: "“Diğer” seçildiyse zorunlu. Veli bu metni bilgilendirme olarak görür.", err: "“Diğer” için açıklama yazın" }) +
      '<div class="alert alert-demo"><span class="ai">✉</span><div>Gerçek SMS / e-posta gönderilmez. Bildirim kanalları D2 İletişim modülünde tasarlanacak.</div></div>',
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="app-reject-confirm" data-id="' + a.id + '">Reddet</button>');
  }
  function doReject(a) {
    var r = fieldVal("rej-reason"), n = fieldVal("rej-note");
    invalid("rej-reason", !r); invalid("rej-note", r === "Diğer" && !n);
    if (!r || (r === "Diğer" && !n)) return;
    a.status = "reddedildi"; a.decidedAt = S.today; a.reason = r + (n ? " · " + n : "");
    log("Başvuru reddedildi: " + fullName(a));
    save(); closeModal(true); render(); toast("Başvuru reddedildi, veli bilgilendirme metni hazırlandı", "ok");
  }

  /* ---------- Sporcular ---------- */
  function viewAthletes(q) {
    var st = q.durum || "aktif", gq = q.grup || "", sq = (q.q || "").toLocaleLowerCase("tr-TR");
    var list = S.athletes.filter(inBranch).filter(function (a) {
      if (st !== "tumu" && a.status !== st) return false;
      if (gq === "grupsuz" && a.group) return false;
      if (gq && gq !== "grupsuz" && a.group !== gq) return false;
      if (sq && (fullName(a) + " " + a.parent).toLocaleLowerCase("tr-TR").indexOf(sq) < 0) return false;
      return true;
    }).sort(function (a, b) { return fullName(a).localeCompare(fullName(b), "tr"); });
    var chips = [["aktif", "Aktif"], ["pasif", "Pasif"], ["tumu", "Tümü"]].map(function (c) { return '<button class="chip" aria-pressed="' + (st === c[0]) + '" data-act="filter" data-key="durum" data-val="' + c[0] + '">' + c[1] + "</button>"; }).join("");
    var gopts = [["", "Tüm gruplar"], ["grupsuz", "Grupsuz"]].concat(S.groups.filter(inBranch).map(function (g) { return [g.id, g.name]; }));
    var ungrouped = S.athletes.filter(function (a) { return inBranch(a) && a.status === "aktif" && !a.group; }).length;
    return '<div class="page-head"><div><h1>Sporcular</h1><p>' + S.athletes.filter(function (a) { return a.status === "aktif" && inBranch(a); }).length + " aktif · " + S.athletes.filter(function (a) { return a.status === "pasif" && inBranch(a); }).length + ' pasif · paket sınırı ' + S.club.athleteLimit + ' aktif sporcu (demo)</p></div><div class="actions"><button class="btn btn-primary" data-act="new-athlete">+ Sporcu ekle</button></div></div>' +
      (ungrouped ? '<div class="alert alert-warning" style="margin-bottom:16px"><span class="ai">!</span><div><b>' + ungrouped + " aktif sporcu henüz bir gruba atanmadı.</b> <a href=\"#\" data-act=\"filter\" data-key=\"grup\" data-val=\"grupsuz\">Grupsuz sporcuları göster</a></div></div>" : "") +
      '<section class="card"><div class="toolbar"><label class="search"><span aria-hidden="true">⌕</span><span class="sr-only">Sporcu veya veli ara</span><input id="ath-search" type="search" placeholder="Sporcu veya veli adı" value="' + esc(q.q || "") + '"></label><div class="chips" role="group" aria-label="Durum">' + chips + '</div><label class="sr-only" for="ath-group">Grup</label><select class="input" id="ath-group" style="width:auto;min-height:36px">' + options(gopts, gq) + "</select></div>" +
      (list.length ? '<div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Sporcu</th><th>Grup</th><th>Şube</th><th>Veli</th><th>Belge</th><th>Aidat (' + esc(S.finance.period) + ")</th><th>Durum</th></tr></thead><tbody>" + list.map(function (a) {
        return '<tr class="clickable" data-act="nav" data-href="#/sporcular/' + a.id + '" tabindex="0"><td><div class="person"><div class="avatar sm' + avatarClass(a.id) + '">' + esc(initials(a.first, a.last)) + '</div><div><div class="nm">' + esc(fullName(a)) + '</div><div class="sub">' + birthYear(a.birth) + " · " + ageOf(a.birth) + " yaş · " + esc(a.sport) + '</div></div></div></td><td data-label="Grup">' + (a.group ? esc(group(a.group).name) : '<span class="badge b-warning">Grupsuz</span>') + '</td><td data-label="Şube" class="hide-m">' + esc(branchName(a.branch)) + '</td><td data-label="Veli">' + esc(a.parent) + '</td><td data-label="Belge">' + (a.docs.length < 3 ? '<span class="badge b-warning">' + docCount(a) + "</span>" : '<span class="muted">' + docCount(a) + "</span>") + '</td><td data-label="Aidat">' + (a.status === "aktif" ? duesBadge(a.id) : '<span class="muted small">—</span>') + "</td><td>" + statusBadge(a) + "</td></tr>";
      }).join("") + "</tbody></table></div>" : emptyBox("⌕", "Sonuç bulunamadı", "Filtreleri temizleyerek tekrar deneyin.", '<a class="btn btn-secondary" href="#/sporcular">Filtreleri temizle</a>')) + "</section>";
  }

  function viewAthlete(id, q) {
    var a = athlete(id);
    if (!a) return shell("sporcular", crumb([["Sporcular", "#/sporcular"], ["Bulunamadı"]]), '<div class="card">' + emptyBox("☺", "Sporcu bulunamadı", "Demo sıfırlanmış olabilir.", '<a class="btn btn-primary" href="#/sporcular">Sporculara dön</a>') + "</div>");
    var tab = q.tab || "genel";
    var g = a.group ? group(a.group) : null;
    var banner = "";
    if (a.status === "aktif" && !a.group) banner = '<div class="alert ' + (q.yeni ? "alert-success" : "alert-warning") + '" style="margin-bottom:16px"><span class="ai">' + (q.yeni ? "✓" : "!") + "</span><div style=\"flex:1\"><b>" + (q.yeni ? "Sporcu kartı oluşturuldu. Sıradaki adım: gruba atama." : "Bu sporcu henüz bir gruba atanmadı.") + "</b> Grup olmadan ders programı, yoklama ve aidat tahakkuku başlamaz." + (a.wantedGroup ? " Talep edilen grup: " + esc(group(a.wantedGroup).name) + "." : "") + '</div><button class="btn btn-primary btn-sm" data-act="assign" data-id="' + a.id + '">Gruba ata</button></div>';
    if (a.status === "pasif") banner = '<div class="alert alert-info" style="margin-bottom:16px"><span class="ai">i</span><div>Pasif sporcu kapasiteye sayılmaz ve yeni aidat tahakkuku oluşmaz. Geçmiş kayıtlar saklanır.</div></div>';
    var tabs = [["genel", "Genel"], ["belgeler", "Belgeler"], ["dersler", "Dersler"], ["aidat", "Aidat"], ["gecmis", "Geçmiş"]].map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-act="nav" data-href="#/sporcular/' + a.id + "?tab=" + t[0] + '">' + t[1] + (t[0] === "belgeler" && a.docs.length < 3 ? ' <span class="n">' + (3 - a.docs.length) + " eksik</span>" : "") + "</button>"; }).join("");
    var body = "";
    if (tab === "genel") {
      body = '<div class="grid g-2"><section class="card"><div class="card-head"><h2>Kayıt</h2><button class="right btn btn-ghost btn-sm" data-act="edit-athlete" data-id="' + a.id + '">Düzenle</button></div><div class="card-pad"><dl class="kv"><dt>Doğum tarihi</dt><dd>' + dateTR(a.birth) + " (" + ageOf(a.birth) + " yaş)</dd><dt>Branş</dt><dd>" + esc(a.sport) + "</dd><dt>Şube</dt><dd>" + esc(branchName(a.branch)) + "</dd><dt>Kayıt tarihi</dt><dd>" + dateTR(a.joined) + "</dd><dt>Grup</dt><dd>" + (g ? '<a href="#/gruplar/' + g.id + '">' + esc(g.name) + "</a> · " + esc(g.plan) : '<span class="badge b-warning">Grupsuz</span>') + "</dd><dt>Antrenör</dt><dd>" + (g ? esc(coach(g.coach).name) : "—") + "</dd></dl></div></section>" +
        '<section class="card"><div class="card-head"><h2>Veli</h2></div><div class="card-pad"><dl class="kv"><dt>Ad soyad</dt><dd>' + esc(a.parent) + "</dd><dt>Telefon</dt><dd>" + esc(a.parentPhone) + "</dd><dt>Hesap eşleşmesi</dt><dd>" + (a.parentStatus === "doğrulandı" ? '<span class="badge b-success">Doğrulandı</span>' : '<span class="badge b-warning">Davet gönderildi</span> <button class="btn btn-ghost btn-sm" data-act="resend-invite" data-id="' + a.id + '">Yeniden davet et</button>') + "</dd></dl>" + siblings(a) + "</div></section></div>";
    } else if (tab === "belgeler") {
      body = '<section class="card"><div class="card-head"><h2>Belge arşivi</h2><button class="right btn btn-secondary btn-sm" data-act="doc-add" data-id="' + a.id + '">+ Belge ekle</button></div><div class="list">' + Object.keys(S.docTypes).map(function (k) {
        var has = a.docs.indexOf(k) >= 0;
        return '<div class="li"><span aria-hidden="true">' + (has ? "📄" : "▫") + '</span><div class="grow"><div class="strong">' + esc(S.docTypes[k]) + '</div><div class="small muted">' + (has ? "ornek-" + k + ".pdf · yükleyen: veli · görme yetkisi: yönetici (demo)" : "Henüz yüklenmedi") + "</div></div>" + (has ? '<button class="btn btn-ghost btn-sm" data-act="doc-preview" data-name="' + esc(S.docTypes[k]) + '">Önizle</button><button class="btn btn-ghost btn-sm" data-act="doc-download">İndir</button>' : '<span class="badge b-warning">Eksik</span><button class="btn btn-ghost btn-sm" data-act="doc-add" data-id="' + a.id + '" data-type="' + k + '">Yükle</button>') + "</div>";
      }).join("") + '</div><div class="card-pad small muted">Belgeler yalnız örnek meta veridir. Gerçek dosya saklama ve indirme yetkisi yazılım ekibinin kararıdır (bkz. HANDOFF).</div></section>';
    } else if (tab === "dersler") {
      var ls = g ? S.lessons.filter(function (l) { return l.group === g.id; }) : [];
      body = '<section class="card"><div class="card-head"><h2>Bu haftanın dersleri</h2><a class="right btn btn-ghost btn-sm" href="#/ders-programi">Ders programı</a></div>' + (ls.length ? '<div class="list">' + ls.map(function (l) { return lessonRow(l); }).join("") + "</div>" : emptyBox("◷", g ? "Bu hafta ders yok" : "Grup atanmadığı için ders yok", g ? "Ders programını kontrol edin." : "Sporcuyu bir gruba atadığınızda dersleri burada görünür.", !g && a.status === "aktif" ? '<button class="btn btn-primary" data-act="assign" data-id="' + a.id + '">Gruba ata</button>' : "")) + '</section>' + athleteAttendance(a);
    } else if (tab === "aidat") {
      var i = duesInfo(a.id);
      body = '<section class="card"><div class="card-head"><h2>' + esc(S.finance.period) + ' dönemi</h2><a class="right btn btn-ghost btn-sm" href="#/finans">Finans</a></div>' + (i ? '<div class="card-pad"><div class="grid g-3"><div><div class="small muted">Tahakkuk</div><div class="strong" style="font-size:20px">' + money(i.d.amount) + '</div></div><div><div class="small muted">Ödenen</div><div class="strong" style="font-size:20px">' + money(i.d.paid) + '</div></div><div><div class="small muted">Kalan</div><div class="strong" style="font-size:20px">' + money(Math.max(0, i.rest)) + "</div></div></div><div class=\"divider\"></div><div class=\"row wrap\">" + duesBadge(a.id) + (i.d.channel ? '<span class="small muted">' + esc(i.d.channel) + " · " + dateTR(i.d.date) + "</span>" : "") + '<span style="flex:1"></span>' + (i.rest > 0 ? '<button class="btn btn-secondary btn-sm" data-act="pay-record" data-id="' + a.id + '">İç ödeme kaydı ekle</button>' : '<button class="btn btn-ghost btn-sm" data-act="receipt" data-id="' + a.id + '">Bilgi fişi önizle</button>') + "</div></div>" : emptyBox("₺", "Bu dönem aidat tahakkuku yok", a.group ? "Grup ataması dönem başladıktan sonra yapıldı. Otomatik kural ilk aidatı 1 Ocak 2027'de oluşturur; isterseniz bu dönem için elle oluşturabilirsiniz." : "Aidat, sporcu bir gruba atanınca dönem başında tahakkuk eder.", a.group && a.status === "aktif" ? '<button class="btn btn-secondary" data-act="dues-create" data-id="' + a.id + '">' + esc(S.finance.period) + " aidatı oluştur</button>" : "")) + '<div class="card-pad small muted" style="border-top:1px solid var(--line)">Veli, borcunu Olleyy üzerinden online öder (veli ekranı). Müşteriye tesiste ödeme seçeneği sunulmaz; buradaki iç kayıt kulübün kendi muhasebesidir.</div></section>';
    } else {
      body = '<section class="card"><div class="card-head"><h2>Geçmiş</h2></div><div class="list">' + a.history.slice().reverse().map(function (h) { return '<div class="li"><div class="time-pill" style="min-width:110px">' + dateTR(h[0], { day: "numeric", month: "short", year: "numeric" }) + '</div><div class="grow">' + esc(h[1]) + "</div></div>"; }).join("") + "</div></section>";
    }
    var actions = a.status === "aktif" ? '<button class="btn btn-secondary" data-act="deactivate" data-id="' + a.id + '">Pasife al</button>' + (a.group ? '<button class="btn btn-secondary" data-act="transfer" data-id="' + a.id + '">Grup değiştir</button>' : '<button class="btn btn-primary" data-act="assign" data-id="' + a.id + '">Gruba ata</button>') : '<button class="btn btn-primary" data-act="activate" data-id="' + a.id + '">Yeniden aktifleştir</button>';
    var inner = '<section class="card" style="margin-bottom:16px"><div class="profile-head"><div class="ph-avatar"><div class="avatar lg' + avatarClass(a.id) + '">' + esc(initials(a.first, a.last)) + '</div></div><div><h1>' + esc(fullName(a)) + '</h1><div class="row wrap" style="margin-top:6px">' + statusBadge(a) + (g ? '<span class="badge b-brand">' + esc(g.name) + "</span>" : (a.status === "aktif" ? '<span class="badge b-warning">Grupsuz</span>' : "")) + '<span class="muted small">' + ageOf(a.birth) + " yaş · " + esc(a.sport) + " · " + esc(branchName(a.branch)) + '</span></div></div><div class="actions">' + actions + "</div></div></section>" + banner +
      '<div class="tabs" role="tablist" aria-label="Sporcu kartı">' + tabs + "</div>" + body;
    return shell("sporcular", crumb([["Özet", "#/panel"], ["Sporcular", "#/sporcular"], [fullName(a)]]), inner);
  }
  function athleteAttendance(a) {
    var ST = { katildi: ["Katıldı", "b-success"], gelmedi: ["Gelmedi", "b-danger"], mazeretli: ["Mazeretli", "b-warning"] };
    var ss = (S.sessions || []).filter(function (x) { return x.records[a.id]; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    var c = { katildi: 0, gelmedi: 0, mazeretli: 0 }; ss.forEach(function (x) { c[x.records[a.id]]++; });
    return '<section class="card" style="margin-top:16px"><div class="card-head"><h2>Yoklama geçmişi</h2><span class="right small muted">' + c.katildi + " katıldı · " + c.gelmedi + " gelmedi · " + c.mazeretli + ' mazeretli</span></div>' + (ss.length ? '<div class="list">' + ss.slice(0, 12).map(function (x) { var st = ST[x.records[a.id]]; var ed = x.edits.filter(function (e) { return e.athlete === a.id; })[0]; return '<div class="li"><div class="time-pill" style="min-width:90px">' + dateTR(x.date, { day: "numeric", month: "short" }) + '</div><div class="grow"><div class="strong">' + esc(group(x.group).name) + '</div><div class="small muted">' + x.start + " · " + esc(coach(x.coach).name) + (x.notes[a.id] ? " · " + esc(x.notes[a.id]) : "") + (ed ? " · düzeltildi: " + esc(ed.reason) : "") + '</div></div><span class="badge ' + st[1] + '">' + st[0] + "</span></div>"; }).join("") + "</div>" : emptyBox("✓", "Yoklama kaydı yok", "Antrenör yoklama kaydettiğinde burada görünür.")) + "</section>";
  }
  function siblings(a) {
    var sib = S.athletes.filter(function (x) { return x.parent === a.parent && x.id !== a.id; });
    if (!sib.length) return "";
    return '<div class="divider"></div><div class="small muted strong" style="margin-bottom:6px">Aynı veliye bağlı</div>' + sib.map(function (s) { return '<a href="#/sporcular/' + s.id + '" class="person" style="text-decoration:none;color:inherit;margin-bottom:6px"><div class="avatar sm' + avatarClass(s.id) + '">' + esc(initials(s.first, s.last)) + '</div><div><div class="nm">' + esc(fullName(s)) + '</div><div class="sub">' + esc(s.group ? group(s.group).name : "Grupsuz") + "</div></div></a>"; }).join("");
  }
  var DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var DAYS_SHORT = ["Pzt", "Sal", "Çrş", "Prş", "Cum", "Cmt", "Paz"];
  function dayDate(d) { var x = new Date(S.today + "T12:00"); x.setDate(x.getDate() + d); return x; }
  function lessonRow(l, noDay) {
    var g = group(l.group);
    var st = l.state === "iptal" ? '<span class="badge b-neutral">İptal</span>' : (l.state === "telafi" ? '<span class="badge b-info">Telafi</span>' : "");
    return '<button class="li" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left;cursor:pointer" data-act="lesson" data-id="' + l.id + '"><div class="time-pill">' + l.start + '</div><div class="grow"><div class="strong">' + (noDay ? "" : DAYS[l.day] + ", " + dayDate(l.day).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " · ") + esc(g.name) + '</div><div class="small muted">' + l.start + "–" + l.end + " · " + esc(venue(l.venue).name) + " · " + esc(coach(l.coach).name) + (l.note ? " · " + esc(l.note) : "") + "</div></div>" + st + "</button>";
  }

  function assignModal(a, isTransfer) {
    var cands = S.groups.filter(function (g) { return g.sport === a.sport && g.branch === a.branch && g.id !== a.group; });
    var other = S.groups.filter(function (g) { return !(g.sport === a.sport && g.branch === a.branch); });
    var pre = a.wantedGroup && a.wantedGroup !== a.group ? a.wantedGroup : null;
    var cards = cands.map(function (g) {
      var full = members(g.id).length >= g.capacity, fits = ageFits(g, a.birth);
      if (!pre && !full && fits) pre = g.id;
      return '<label class="radio-card' + (full ? " disabled" : "") + '"><input type="radio" name="grp" value="' + g.id + '"' + (full ? " disabled" : "") + (pre === g.id && !full ? " checked" : "") + '><span class="rc-body"><span class="row"><span class="strong">' + esc(g.name) + "</span>" + (a.wantedGroup === g.id ? '<span class="badge b-brand">Velinin talebi</span>' : "") + (!fits ? '<span class="badge b-warning">Yaş aralığı dışında</span>' : "") + '</span><span class="small muted">' + esc(g.ages) + " · " + esc(g.plan) + " · " + esc(coach(g.coach).name) + '</span><span style="max-width:280px">' + capHtml(g) + "</span>" + (full ? '<span class="small" style="color:var(--danger-600);font-weight:700">Grup dolu. Atama yapılamaz; kapasiteyi grup ayarlarından artırabilirsiniz.</span>' : "") + "</span></label>";
    }).join("");
    openModal(isTransfer ? "Grup değiştir" : "Gruba ata",
      '<p style="margin:0">' + esc(fullName(a)) + " · " + birthYear(a.birth) + " doğumlu · " + esc(a.sport) + " · " + esc(branchName(a.branch)) + (isTransfer && a.group ? "<br><span class=\"muted\">Mevcut grup: " + esc(group(a.group).name) + "</span>" : "") + "</p>" +
      (cands.length ? '<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:8px"><legend class="strong" style="margin-bottom:8px">Aynı branş ve şubedeki gruplar</legend>' + cards + "</fieldset>" : '<div class="alert alert-warning"><span class="ai">!</span><div>Bu branş ve şubede uygun başka grup yok. <a href="#" data-act="new-group">Yeni grup oluşturun</a>.</div></div>') +
      (other.length ? '<p class="small muted" style="margin:0">' + other.length + " grup farklı branş veya şubede olduğu için listelenmedi.</p>" : "") +
      '<span id="grp-err" style="display:none;color:var(--danger-600);font-weight:700;font-size:12px">Bir grup seçin</span>' +
      (isTransfer ? '<div class="alert alert-info"><span class="ai">i</span><div>Transfer sonrası eski grubun gelecek dersleri sporcudan kalkar; geçmiş yoklama ve aidat kayıtları değişmez.</div></div>' : ""),
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="assign-confirm" data-id="' + a.id + '"' + (cands.length ? "" : " disabled") + ">" + (isTransfer ? "Transfer et" : "Gruba ata") + "</button>", { wide: true });
  }
  function doAssign(a) {
    var sel = document.querySelector('input[name="grp"]:checked');
    if (!sel) { document.getElementById("grp-err").style.display = "block"; return; }
    var g = group(sel.value);
    if (members(g.id).length >= g.capacity) { toast("Grup dolu, atama yapılamadı", "err"); return; }
    var old = a.group ? group(a.group) : null;
    a.group = g.id; delete a.wantedGroup;
    a.history.push([S.today, old ? old.name + " → " + g.name + " transfer edildi" : g.name + " grubuna atandı"]);
    log(fullName(a) + (old ? " transfer: " + old.name + " → " + g.name : " → " + g.name));
    save(); closeModal(true);
    var hash = location.hash;
    if (hash.indexOf("?yeni=1") >= 0) go("#/sporcular/" + a.id); else render();
    toast(old ? "Transfer tamamlandı: " + g.name : "Gruba atandı: " + g.name, "ok", '<a href="#/gruplar/' + g.id + '">Grubu gör</a>');
  }

  function athleteForm(a) {
    a = a || { first: "", last: "", birth: "", sport: "Futbol", branch: S.ui.branch === "all" ? "kdk" : S.ui.branch, parent: "", parentPhone: "" };
    return '<div class="form-grid">' + field("f-first", "Ad", '<input class="input" id="f-first" value="' + esc(a.first) + '" autocomplete="off">', { req: true }) + field("f-last", "Soyad", '<input class="input" id="f-last" value="' + esc(a.last) + '" autocomplete="off">', { req: true }) +
      field("f-birth", "Doğum tarihi", '<input class="input" type="date" id="f-birth" value="' + esc(a.birth) + '" max="' + S.today + '">', { req: true }) +
      field("f-sport", "Branş", '<select class="input" id="f-sport">' + options([["Futbol", "Futbol"], ["Basketbol", "Basketbol"]], a.sport) + "</select>") +
      field("f-branch", "Şube", '<select class="input" id="f-branch">' + options(S.branches.map(function (b) { return [b.id, b.name]; }), a.branch) + "</select>") +
      field("f-parent", "Veli adı soyadı", '<input class="input" id="f-parent" value="' + esc(a.parent) + '">', { req: true }) +
      field("f-phone", "Veli telefonu", '<input class="input" id="f-phone" inputmode="tel" placeholder="05xx xxx xx xx" value="' + esc(a.parentPhone) + '">', { req: true, err: "Geçerli bir telefon girin (10–11 hane)", full: true }) + "</div>";
  }
  function readAthleteForm() {
    var v = { first: fieldVal("f-first"), last: fieldVal("f-last"), birth: fieldVal("f-birth"), sport: fieldVal("f-sport"), branch: fieldVal("f-branch"), parent: fieldVal("f-parent"), parentPhone: fieldVal("f-phone") };
    var digits = v.parentPhone.replace(/\D/g, "");
    var bad = { "f-first": !v.first, "f-last": !v.last, "f-birth": !v.birth, "f-parent": !v.parent, "f-phone": digits.length < 10 || digits.length > 11 };
    var ok = true; Object.keys(bad).forEach(function (k) { invalid(k, bad[k]); if (bad[k]) ok = false; });
    if (!ok) { var f = document.querySelector(".field.invalid .input"); if (f) f.focus(); return null; }
    return v;
  }

  /* ---------- Gruplar ---------- */
  function viewGroups() {
    var gs = S.groups.filter(inBranch);
    return '<div class="page-head"><div><h1>Sporcu Grupları</h1><p>Branş, yaş, antrenör ve kapasiteye göre ders grupları</p></div><div class="actions"><button class="btn btn-primary" data-act="new-group">+ Yeni grup</button></div></div>' +
      (gs.length ? '<div class="grid g-3">' + gs.map(function (g) {
        var c = coach(g.coach);
        return '<a class="card group-card" href="#/gruplar/' + g.id + '"><div class="row"><span class="gtitle">' + esc(g.name) + '</span><span style="flex:1"></span><span class="badge ' + (g.sport === "Basketbol" ? "b-warning" : "b-brand") + '">' + esc(g.sport) + '</span></div><div class="meta"><span class="badge b-neutral">' + esc(g.ages) + '</span><span class="badge b-neutral">' + esc(branchName(g.branch)) + '</span></div><div class="small muted">' + esc(g.plan) + "<br>Antrenör: " + esc(c ? c.name : "Atanmadı") + " · Aylık " + money(g.fee) + " (demo)</div>" + capHtml(g) + "</a>";
      }).join("") + "</div>" : '<div class="card">' + emptyBox("▦", "Bu şubede grup yok", "İlk grubu oluşturarak başlayın.", '<button class="btn btn-primary" data-act="new-group">+ Yeni grup</button>') + "</div>");
  }
  function viewGroup(id) {
    var g = group(id);
    if (!g) return shell("gruplar", crumb([["Sporcu Grupları", "#/gruplar"], ["Bulunamadı"]]), '<div class="card">' + emptyBox("▦", "Grup bulunamadı", "", '<a class="btn btn-primary" href="#/gruplar">Gruplara dön</a>') + "</div>");
    var m = members(g.id).sort(function (a, b) { return fullName(a).localeCompare(fullName(b), "tr"); });
    var full = m.length >= g.capacity;
    var ls = S.lessons.filter(function (l) { return l.group === g.id; });
    var inner = '<div class="page-head"><div><h1>' + esc(g.name) + "</h1><p>" + esc(g.sport) + " · " + esc(g.ages) + " · " + esc(branchName(g.branch)) + " · " + esc(coach(g.coach).name) + '</p></div><div class="actions"><button class="btn btn-secondary" data-act="edit-group" data-id="' + g.id + '">Grubu düzenle</button><button class="btn btn-primary" data-act="group-add" data-id="' + g.id + '"' + (full ? ' disabled aria-disabled="true"' : "") + ">+ Sporcu ekle</button></div></div>" +
      (full ? '<div class="alert alert-warning" style="margin-bottom:16px"><span class="ai">!</span><div><b>Grup kapasitesi dolu (' + m.length + "/" + g.capacity + ").</b> Yeni atama ve gelen transferler engellenir. Kapasiteyi artırmak için grubu düzenleyin.</div></div>" : "") +
      '<div class="grid g-main"><section class="card"><div class="card-head"><h2>Sporcular</h2><span class="right" style="width:220px">' + capHtml(g) + "</span></div>" + (m.length ? '<div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Sporcu</th><th>Doğum</th><th>Aidat</th><th><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' + m.map(function (a) {
        return '<tr><td><a href="#/sporcular/' + a.id + '" class="person" style="text-decoration:none;color:inherit"><div class="avatar sm' + avatarClass(a.id) + '">' + esc(initials(a.first, a.last)) + '</div><div><div class="nm">' + esc(fullName(a)) + '</div><div class="sub">' + esc(a.parent) + '</div></div></a></td><td data-label="Doğum">' + birthYear(a.birth) + (ageFits(g, a.birth) ? "" : ' <span class="badge b-warning">Yaş dışı</span>') + '</td><td data-label="Aidat">' + duesBadge(a.id) + '</td><td class="num"><button class="btn btn-ghost btn-sm" data-act="transfer" data-id="' + a.id + '">Transfer</button><button class="btn btn-ghost btn-sm" data-act="group-remove" data-id="' + a.id + '" style="color:var(--danger-600)">Çıkar</button></td></tr>';
      }).join("") + "</tbody></table></div>" : emptyBox("☺", "Grupta sporcu yok", "Grupsuz sporcuları ekleyerek başlayın.", '<button class="btn btn-primary" data-act="group-add" data-id="' + g.id + '">+ Sporcu ekle</button>')) + "</section>" +
      '<div class="stack"><section class="card"><div class="card-head"><h2>Grup bilgileri</h2></div><div class="card-pad"><dl class="kv"><dt>Program</dt><dd>' + esc(g.plan) + "</dd><dt>Mekân</dt><dd>" + esc(venue(g.venue).name) + "</dd><dt>Kapasite</dt><dd>" + g.capacity + " sporcu</dd><dt>Aylık aidat</dt><dd>" + money(g.fee) + ' <span class="muted small">(demo)</span></dd></dl></div></section>' +
      '<section class="card"><div class="card-head"><h2>Bu hafta</h2><a class="right btn btn-ghost btn-sm" href="#/ders-programi">Takvim</a></div>' + (ls.length ? '<div class="list">' + ls.map(function (l) { return lessonRow(l); }).join("") + "</div>" : emptyBox("◷", "Ders yok", "")) + "</section></div></div>";
    return shell("gruplar", crumb([["Özet", "#/panel"], ["Sporcu Grupları", "#/gruplar"], [g.name]]), inner);
  }
  function groupForm(g) {
    g = g || { name: "", sport: "Futbol", branch: S.ui.branch === "all" ? "kdk" : S.ui.branch, ages: "", coach: "", capacity: 16, fee: 2400, venue: "" };
    var y = (g.ages || "").split("–");
    return '<div class="form-grid">' + field("g-name", "Grup adı", '<input class="input" id="g-name" value="' + esc(g.name) + '" placeholder="Örn. U10 Futbol B">', { req: true, full: true }) +
      field("g-sport", "Branş", '<select class="input" id="g-sport">' + options([["Futbol", "Futbol"], ["Basketbol", "Basketbol"]], g.sport) + "</select>") +
      field("g-branch", "Şube", '<select class="input" id="g-branch">' + options(S.branches.map(function (b) { return [b.id, b.name]; }), g.branch) + "</select>") +
      field("g-y1", "Doğum yılı (başlangıç)", '<input class="input" id="g-y1" type="number" min="2005" max="2024" value="' + esc(y[0] || "") + '">', { req: true, err: "Geçerli bir yıl girin" }) +
      field("g-y2", "Doğum yılı (bitiş)", '<input class="input" id="g-y2" type="number" min="2005" max="2024" value="' + esc(y[1] || y[0] || "") + '">', { req: true, err: "Bitiş yılı başlangıçtan küçük olamaz" }) +
      field("g-coach", "Antrenör", '<select class="input" id="g-coach">' + options([["", "Seçin"]].concat(S.coaches.map(function (c) { return [c.id, c.name + " · " + c.sport]; })), g.coach) + "</select>", { req: true, err: "Antrenör seçin" }) +
      field("g-cap", "Kapasite", '<input class="input" id="g-cap" type="number" min="1" max="60" value="' + esc(g.capacity) + '">', { req: true, err: "Kapasite 1 ile 60 arasında ve mevcut sporcu sayısından az olmamalı" }) +
      field("g-fee", "Aylık aidat (₺)", '<input class="input" id="g-fee" type="number" min="0" step="50" value="' + esc(g.fee) + '">', { help: "Demo tutar. Gerçek ücretlendirme kulübün kararıdır." }) +
      field("g-venue", "Mekân", '<select class="input" id="g-venue">' + options(S.venues.map(function (v) { return [v.id, v.name]; }), g.venue) + "</select>") + "</div>";
  }
  function readGroupForm(existing) {
    var v = { name: fieldVal("g-name"), sport: fieldVal("g-sport"), branch: fieldVal("g-branch"), y1: Number(fieldVal("g-y1")), y2: Number(fieldVal("g-y2")), coach: fieldVal("g-coach"), capacity: Number(fieldVal("g-cap")), fee: Number(fieldVal("g-fee")) || 0, venue: fieldVal("g-venue") };
    var minCap = existing ? members(existing.id).length : 0;
    var bad = { "g-name": !v.name || S.groups.some(function (g) { return g.name.toLocaleLowerCase("tr") === v.name.toLocaleLowerCase("tr") && (!existing || g.id !== existing.id); }), "g-y1": !(v.y1 >= 2005 && v.y1 <= 2024), "g-y2": !(v.y2 >= v.y1 && v.y2 <= 2024), "g-coach": !v.coach, "g-cap": !(v.capacity >= 1 && v.capacity <= 60 && v.capacity >= minCap) };
    var nameErr = document.getElementById("g-name-err"); if (nameErr) nameErr.textContent = v.name ? "Bu adla bir grup zaten var" : "Bu alan zorunlu";
    var capErr = document.getElementById("g-cap-err"); if (capErr && minCap) capErr.textContent = "Kapasite mevcut " + minCap + " sporcudan az olamaz";
    var ok = true; Object.keys(bad).forEach(function (k) { invalid(k, bad[k]); if (bad[k]) ok = false; });
    if (!ok) { var f = document.querySelector(".field.invalid .input"); if (f) f.focus(); return null; }
    v.ages = v.y1 === v.y2 ? String(v.y1) : v.y1 + "–" + v.y2;
    return v;
  }

  /* ---------- Ders programı ---------- */
  var HSTART = 9, HEND = 21, HPX = 56;
  function toMin(t) { var p = t.split(":"); return Number(p[0]) * 60 + Number(p[1]); }
  function viewMonth(ls) {
    var cells = [], start = new Date("2026-11-30T12:00"); // Pazartesi
    for (var i = 0; i < 35; i++) { var d = new Date(start); d.setDate(start.getDate() + i); cells.push(d); }
    function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    var weekStart = S.today, weekEnd = "2027-01-03";
    function lessonsOn(d) {
      var di = (d.getDay() + 6) % 7, k = iso(d);
      if (k >= weekStart && k <= weekEnd) return ls.filter(function (l) { return l.day === di; });
      if (k > weekEnd) return [];
      return ls.filter(function (l) { return l.day === di && l.state !== "telafi"; }).map(function (l) { return { group: l.group, start: l.start, state: "planli", day: l.day }; });
    }
    var grid = '<div class="month">' + DAYS_SHORT.map(function (d) { return '<div class="mh">' + d + "</div>"; }).join("") + cells.map(function (d) {
      var k = iso(d), out = d.getMonth() !== 11, ev = lessonsOn(d);
      return '<div class="md' + (out ? " out" : "") + (k === S.today ? " today" : "") + '"><span class="dn">' + d.getDate() + "</span>" + ev.slice(0, 3).map(function (l) { var g = group(l.group); var cls = l.state === "iptal" ? " cancelled" : (l.state === "telafi" ? " makeup" : (g.sport === "Basketbol" ? " basket" : "")); return '<span class="ev' + cls + '">' + l.start + " " + esc(g.name) + "</span>"; }).join("") + (ev.length > 3 ? '<span class="muted">+' + (ev.length - 3) + " ders</span>" : "") + "</div>";
    }).join("") + "</div>";
    var agenda = '<div class="month-agenda list">' + cells.filter(function (d) { return d.getMonth() === 11 && iso(d) >= "2026-12-21"; }).map(function (d) { var ev = lessonsOn(d); return ev.length ? '<div class="li"><div class="time-pill" style="min-width:76px">' + d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + '</div><div class="grow small">' + ev.map(function (l) { return l.start + " " + esc(group(l.group).name) + (l.state === "iptal" ? " (iptal)" : ""); }).join(" · ") + "</div></div>" : ""; }).join("") + "</div>";
    return grid + agenda + '<div class="card-pad small muted">Ay görünümü haftalık şablondan üretilir; iptal ve telafiler yalnız işlendikleri haftada görünür. Ocak dönemi programı henüz yayınlanmadı (demo).</div>';
  }
  function viewCalendar(q) {
    q = q || {};
    var ls = S.lessons.filter(function (l) { return inBranch(group(l.group)); });
    var month = q.gorunum === "ay";
    var head = '<div class="ch" aria-hidden="true"></div>' + DAYS.map(function (d, i) { return '<div class="ch' + (i === 0 ? " today" : "") + '"><abbr title="' + d + '" style="text-decoration:none">' + DAYS_SHORT[i] + '</abbr><span class="d">' + dayDate(i).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + "</span></div>"; }).join("");
    var times = '<div class="times">' + Array.from({ length: HEND - HSTART }, function (_, i) { return '<div class="tl">' + String(HSTART + i).padStart(2, "0") + ":00</div>"; }).join("") + "</div>";
    var cols = DAYS.map(function (d, i) {
      return '<div class="daycol' + (i === 0 ? " today" : "") + '" style="height:' + (HEND - HSTART) * HPX + 'px" aria-label="' + d + '">' + ls.filter(function (l) { return l.day === i; }).map(function (l) {
        var g = group(l.group), top = (toMin(l.start) - HSTART * 60) / 60 * HPX, h = (toMin(l.end) - toMin(l.start)) / 60 * HPX - 4;
        var cls = l.state === "iptal" ? " cancelled" : (l.state === "telafi" ? " makeup" : (g.sport === "Basketbol" ? " basket" : ""));
        return '<button class="lesson' + cls + '" style="top:' + (top + 2) + "px;height:" + h + 'px" data-act="lesson" data-id="' + l.id + '" aria-label="' + esc(g.name + ", " + d + " " + l.start + "–" + l.end + (l.state === "iptal" ? ", iptal" : "")) + '"><b>' + esc(g.name) + "</b>" + l.start + "–" + l.end + "<br>" + esc(venue(l.venue).name.split(" · ")[1] || venue(l.venue).name) + "</button>";
      }).join("") + "</div>";
    }).join("");
    var agenda = DAYS.map(function (d, i) { var dl = ls.filter(function (l) { return l.day === i; }); return dl.length ? '<div class="small strong muted" style="padding:12px 20px 4px">' + d + " · " + dayDate(i).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + "</div>" + dl.map(function (l) { return lessonRow(l, true); }).join("") : ""; }).join("");
    return '<div class="page-head"><div><h1>Ders Programı</h1><p>' + (month ? "Aralık 2026 · aylık görünüm" : "28 Aralık 2026 – 3 Ocak 2027 · haftalık görünüm") + '</p></div><div class="actions"><span class="seg-toggle" role="group" aria-label="Görünüm"><button aria-pressed="' + !month + '" data-act="nav" data-href="#/ders-programi">Hafta</button><button aria-pressed="' + month + '" data-act="nav" data-href="#/ders-programi?gorunum=ay">Ay</button></span>' + (month ? "" : '<button class="btn btn-secondary btn-sm" data-act="week-nav" aria-label="Önceki hafta">‹ Önceki</button><button class="btn btn-secondary btn-sm" data-act="week-nav" aria-label="Sonraki hafta">Sonraki ›</button>') + '<button class="btn btn-primary" data-act="new-lesson">+ Yeni ders</button></div></div>' + (month ? '<section class="card">' + viewMonth(ls) + "</section>" :
      '<section class="card"><div class="toolbar"><div class="cal-legend"><span style="--c:var(--brand-500)">Futbol</span><span style="--c:#c96a26">Basketbol</span><span style="--c:var(--info-600)">Telafi</span><span style="--c:var(--ink-400)">İptal</span></div><span style="flex:1"></span><span class="small muted">Derse tıklayarak saat değiştirebilir, iptal edebilir veya telafi planlayabilirsiniz</span></div>' +
      '<div class="cal">' + head + times + cols + '</div><div class="agenda list">' + (agenda || emptyBox("◷", "Bu hafta ders yok", "")) + "</div></section>");
  }
  function lessonModal(l) {
    var g = group(l.group);
    var st = l.state === "iptal" ? '<span class="badge b-neutral">İptal edildi</span>' : (l.state === "telafi" ? '<span class="badge b-info">Telafi dersi</span>' : '<span class="badge b-success">Planlı</span>');
    openModal(esc(g.name),
      '<div class="row wrap">' + st + '<span class="muted">' + DAYS[l.day] + ", " + dateTR(dayDate(l.day).toISOString().slice(0, 10), { day: "numeric", month: "long" }) + " · " + l.start + "–" + l.end + "</span></div>" +
      '<dl class="kv"><dt>Mekân</dt><dd>' + esc(venue(l.venue).name) + "</dd><dt>Antrenör</dt><dd>" + esc(coach(l.coach).name) + "</dd><dt>Sporcu</dt><dd>" + members(g.id).length + " / " + g.capacity + "</dd>" + (l.note ? "<dt>Not</dt><dd>" + esc(l.note) + "</dd>" : "") + "</dl>" +
      (l.state === "iptal" ? '<div class="alert alert-info"><span class="ai">i</span><div>İptal bildirimi velilere iletildi olarak işaretlendi (demo). Telafi planlamak hakkı koruyan önerilen adımdır.</div></div>' : ""),
      (l.state === "iptal" ? '<button class="btn btn-secondary" data-act="close-modal">Kapat</button><button class="btn btn-primary" data-act="lesson-makeup" data-id="' + l.id + '">Telafi planla</button>' : '<button class="btn btn-danger" data-act="lesson-cancel" data-id="' + l.id + '">Dersi iptal et</button><button class="btn btn-secondary" data-act="lesson-edit" data-id="' + l.id + '">Saati değiştir</button><button class="btn btn-secondary" data-act="close-modal">Kapat</button>'));
  }
  function lessonForm(l, mode, groupList, venueList) {
    l = l || { group: "", day: 0, start: "17:00", end: "18:15", venue: "", coach: "" };
    var gs = groupList || S.groups.filter(inBranch);
    return '<div class="form-grid">' + field("l-group", "Grup", '<select class="input" id="l-group"' + (mode === "edit" || mode === "makeup" ? " disabled" : "") + ">" + options([["", "Grup seçin"]].concat(gs.map(function (g) { return [g.id, g.name]; })), l.group) + "</select>", { req: true, full: true, err: "Grup seçin" }) +
      field("l-day", "Gün", '<select class="input" id="l-day">' + options(DAYS.map(function (d, i) { return [String(i), d + " · " + dayDate(i).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })]; }), String(l.day)) + "</select>") +
      field("l-venue", "Mekân", '<select class="input" id="l-venue">' + options([["", "Grubun varsayılanı"]].concat((venueList || S.venues).map(function (v) { return [v.id, v.name]; })), l.venue) + "</select>") +
      field("l-start", "Başlangıç", '<input class="input" type="time" id="l-start" value="' + l.start + '" step="900">', { req: true }) +
      field("l-end", "Bitiş", '<input class="input" type="time" id="l-end" value="' + l.end + '" step="900">', { req: true, err: "Bitiş başlangıçtan sonra olmalı" }) +
      (mode === "new" ? field("l-repeat", "Tekrar", '<select class="input" id="l-repeat">' + options([["tek", "Tek seferlik"], ["haftalik", "Her hafta (dönem sonuna kadar)"]], "tek") + "</select>", { full: true, help: "Tekrarlayan derslerde tatil günleri otomatik atlanır (demo kural)." }) : "") +
      '</div><div id="l-conflict"></div>';
  }
  function readLessonForm(ignoreId, fixedGroup) {
    var gid = fixedGroup || fieldVal("l-group"), g = group(gid);
    var v = { group: gid, day: Number(fieldVal("l-day")), start: fieldVal("l-start"), end: fieldVal("l-end"), venue: fieldVal("l-venue") || (g ? g.venue : ""), coach: g ? g.coach : "" };
    invalid("l-group", !g); invalid("l-start", !v.start); invalid("l-end", !v.end || (v.start && toMin(v.end) <= toMin(v.start)));
    if (!g || !v.start || !v.end || toMin(v.end) <= toMin(v.start)) return null;
    var clash = S.lessons.filter(function (x) { return x.id !== ignoreId && x.state !== "iptal" && x.day === v.day && toMin(x.start) < toMin(v.end) && toMin(v.start) < toMin(x.end) && (x.venue === v.venue || x.coach === v.coach); });
    var box = document.getElementById("l-conflict");
    if (clash.length) {
      box.innerHTML = '<div class="alert alert-danger"><span class="ai">⚠</span><div><b>Çakışma var, kaydedilemez.</b><br>' + clash.map(function (x) { return esc(group(x.group).name) + " · " + x.start + "–" + x.end + " · " + (x.venue === v.venue ? "aynı mekân (" + esc(venue(x.venue).name) + ")" : "aynı antrenör (" + esc(coach(x.coach).name) + ")"); }).join("<br>") + "</div></div>";
      return null;
    }
    box.innerHTML = "";
    return v;
  }

  /* ---------- Finans ---------- */
  function viewFinance(q) {
    var f = q.f || "tumu";
    var rows = S.athletes.filter(function (a) { return inBranch(a) && S.finance.dues[a.id] && a.status === "aktif"; }).map(function (a) { return { a: a, i: duesInfo(a.id) }; });
    var tot = rows.reduce(function (t, r) { return t + r.i.d.amount; }, 0), paid = rows.reduce(function (t, r) { return t + r.i.d.paid; }, 0);
    var open = rows.filter(function (r) { return r.i.state !== "odendi"; });
    var online = rows.filter(function (r) { return r.i.d.channel === "Olleyy online"; }).reduce(function (t, r) { return t + r.i.d.paid; }, 0);
    var exp = S.finance.expenses.reduce(function (t, e) { return t + e.amount; }, 0);
    var shown = rows.filter(function (r) { return f === "tumu" || (f === "acik" && r.i.state !== "odendi") || (f === "kismi" && r.i.state === "kismi") || (f === "odendi" && r.i.state === "odendi"); }).sort(function (x, y) { return y.i.rest - x.i.rest; });
    var chips = [["tumu", "Tümü"], ["acik", "Açık borç"], ["kismi", "Kısmi"], ["odendi", "Ödendi"]].map(function (c) { return '<button class="chip" aria-pressed="' + (f === c[0]) + '" data-act="nav" data-href="#/finans?f=' + c[0] + '">' + c[1] + "</button>"; }).join("");
    return '<div class="page-head"><div><h1>Finans</h1><p>' + esc(S.finance.period) + ' dönemi · aidat ve iç muhasebe özeti</p></div><div class="actions"><button class="btn btn-secondary" data-act="fn-extra">Ek ücret</button><button class="btn btn-secondary" data-act="fn-bulk">Toplu iç kayıt</button><button class="btn btn-secondary" data-act="fn-remind">Gecikme hatırlatması</button><button class="btn btn-secondary" data-act="dues-rule">Otomatik aidat kuralı</button></div></div>' +
      '<div class="alert alert-demo" style="margin-bottom:16px"><span class="ai">₺</span><div>Tutarlar kurgusaldır. Veli ödemeleri yalnız <b>Olleyy üzerinden online</b> yapılır (veli ekranında maket). Buradaki “iç kayıt” kulübün kendi muhasebesidir, Olleyy tahsilatı değildir.</div></div>' +
      '<div class="grid g-4" style="margin-bottom:16px"><div class="card kpi"><span class="label">Tahakkuk</span><span class="value">' + money(tot) + '</span><span class="hint">' + rows.length + ' sporcu</span></div><div class="card kpi"><span class="label">Tahsil edilen</span><span class="value">' + money(paid) + '</span><span class="hint">Olleyy online: ' + money(online) + '</span></div><div class="card kpi"><span class="label">Açık bakiye</span><span class="value">' + money(tot - paid) + '</span><span class="hint' + (open.length ? " bad" : "") + '">' + open.length + ' sporcu</span></div><div class="card kpi"><span class="label">Dönem gideri</span><span class="value">' + money(exp) + '</span><span class="hint">Net: ' + money(paid - exp) + "</span></div></div>" +
      '<div class="grid g-main"><section class="card"><div class="toolbar"><div class="chips" role="group" aria-label="Aidat durumu">' + chips + "</div></div>" + (shown.length ? '<div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Sporcu</th><th class="num">Tahakkuk</th><th class="num">Ödenen</th><th>Durum</th><th>Kanal</th><th><span class="sr-only">İşlem</span></th></tr></thead><tbody>' + shown.map(function (r) {
        return '<tr><td><a href="#/sporcular/' + r.a.id + '?tab=aidat" class="person" style="text-decoration:none;color:inherit"><div class="avatar sm' + avatarClass(r.a.id) + '">' + esc(initials(r.a.first, r.a.last)) + '</div><div><div class="nm">' + esc(fullName(r.a)) + '</div><div class="sub">' + esc(r.a.group ? group(r.a.group).name : "—") + '</div></div></a></td><td class="num" data-label="Tahakkuk">' + money(r.i.d.amount) + '</td><td class="num" data-label="Ödenen">' + money(r.i.d.paid) + "</td><td>" + duesBadge(r.a.id) + '</td><td data-label="Kanal" class="small">' + esc(r.i.d.channel || "—") + '</td><td class="num">' + (r.i.rest > 0 ? '<button class="btn btn-ghost btn-sm" data-act="pay-record" data-id="' + r.a.id + '">İç kayıt</button>' : '<button class="btn btn-ghost btn-sm" data-act="receipt" data-id="' + r.a.id + '">Fiş</button>') + "</td></tr>";
      }).join("") + "</tbody></table></div>" : emptyBox("₺", "Bu filtrede kayıt yok", "Başka bir filtre seçin.")) + "</section>" +
      '<div class="stack"><section class="card"><div class="card-head"><h2>Otomatik aidat</h2></div><div class="card-pad stack" style="gap:8px"><div class="small">' + esc(S.finance.rule.label) + '</div><div class="small muted">Sonraki tahakkuk: <b>1 Ocak 2027</b> · ' + S.athletes.filter(function (a) { return a.status === "aktif" && a.group && inBranch(a); }).length + ' gruplu aktif sporcu</div><button class="btn btn-secondary btn-sm" data-act="dues-rule">Önizle ve düzenle</button></div></section>' +
      '<section class="card"><div class="card-head"><h2>Dönem giderleri</h2></div><div class="list">' + S.finance.expenses.map(function (e) { return '<div class="li"><div class="grow">' + esc(e.label) + '</div><span class="strong">' + money(e.amount) + "</span></div>"; }).join("") + '</div><div class="card-pad row wrap" style="gap:8px"><button class="btn btn-secondary btn-sm" data-act="fn-recurring">Düzenli gider şablonları</button><a class="btn btn-ghost btn-sm" href="#/raporlar?tab=gelir">Gelir–gider raporu</a><a class="btn btn-ghost btn-sm" href="#/antrenorler?tab=odeme">Personel ödemeleri</a></div></section>' + onlineCard() + "</div></div>";
  }
  function onlineCard() {
    var PS = { basarili: ["Başarılı", "b-success"], basarisiz: ["Başarısız", "b-danger"], iptal: ["Vazgeçildi", "b-neutral"] };
    var ps = (S.payments || []).slice().sort(function (x, y) { return x.at < y.at ? 1 : -1; }).slice(0, 6);
    return '<section class="card"><div class="card-head"><h2>Olleyy online ödemeleri</h2></div>' + (ps.length ? '<div class="list">' + ps.map(function (x) { var a = athlete(x.athlete); return '<div class="li"><div class="grow"><div class="strong">' + esc(a ? fullName(a) : "—") + " · " + money(x.amount) + '</div><div class="small muted">' + esc(x.at) + (x.reason ? " · " + esc(x.reason) : "") + '</div></div><span class="badge ' + PS[x.status][1] + '">' + PS[x.status][0] + "</span></div>"; }).join("") + "</div>" : emptyBox("₺", "Online ödeme yok", "")) + '<div class="card-pad small muted">Ödeme sonucu üretimde ödeme sağlayıcısından doğrulanır; burada maket.</div></section>';
  }
  function payModal(a) {
    var i = duesInfo(a.id);
    openModal("İç ödeme kaydı",
      '<p style="margin:0"><b>' + esc(fullName(a)) + "</b> · " + esc(S.finance.period) + " · kalan " + money(i.rest) + "</p>" +
      '<div class="form-grid">' + field("p-amount", "Tutar (₺)", '<input class="input" id="p-amount" type="number" min="1" max="' + i.rest + '" value="' + i.rest + '">', { req: true, err: "Tutar 1 ile kalan bakiye (" + money(i.rest) + ") arasında olmalı" }) + field("p-method", "Kayıt türü", '<select class="input" id="p-method">' + options([["İç kayıt (havale)", "Havale / EFT"], ["İç kayıt (nakit)", "Nakit"], ["İç kayıt (diğer)", "Diğer"]], "İç kayıt (havale)") + "</select>") + field("p-note", "Not", '<input class="input" id="p-note" placeholder="Örn. dekont no">', { full: true }) + "</div>" +
      '<div class="alert alert-info"><span class="ai">i</span><div>Kısmi tutar girilirse kalan bakiye açık kalır. Aynı ödeme iki kez kaydedilmemeli; üretimde tekilleştirme kuralı gerekir (HANDOFF).</div></div>',
      '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="pay-confirm" data-id="' + a.id + '">Kaydı ekle</button>');
  }

  /* ---------- Sonraki modüller ---------- */
  var LATER = {
    antrenorler: ["Antrenörler ve Personel", "D2", "Antrenör listesi, şube/grup ataması, personel yetki matrisi, izin ve görev yönetimi, maaş/avans/prim takibi.", "OLB-PE-01…04, OLB-FN-05"],
    iletisim: ["İletişim", "D2", "Grup duyurusu, kişisel mesaj, okunma takibi, işlem bildirimi tercihleri (gerçek gönderim yok).", "OLB-IL-01…06, OLB-VL-06, CLUB-COM-01"],
    raporlar: ["Raporlar", "D2", "Devamsızlık, aidat tahsilatı, gelir–gider ve grup/ders doluluk raporları; tarih/grup/şube filtreleri ve Excel/PDF önizleme.", "OLB-AN-06, OLB-FN-06, CLUB-RPT-01"],
    ayarlar: ["Şube ve Ayarlar", "D2", "Şube tanımları, şubeye özel kullanıcı erişimi ve bağlam, kulüp profili.", "OLB-PE-04"]
  };
  function viewLater(sec) {
    var x = LATER[sec];
    return '<div class="page-head"><div><h1>' + x[0] + '</h1><p>Bu modül sonraki teslimde (' + x[1] + ") tasarlanacak</p></div></div>" +
      '<section class="card card-pad stack"><div class="alert alert-demo"><span class="ai">◇</span><div><b>D1 kapsamı dışında.</b> Menüde yeri ve bilgi mimarisi sabitlendi; ekranlar CTO kabulünden sonra eklenecek.</div></div><dl class="kv"><dt>Planlanan içerik</dt><dd>' + x[2] + "</dd><dt>Story ID</dt><dd>" + x[3] + '</dd></dl><div><a class="btn btn-secondary" href="#/panel">Özete dön</a></div></section>';
  }

  /* ---------- Veli başvuru formu (herkese açık önizleme) ---------- */
  function viewPublicForm(q) {
    if (q.ok) {
      var a = app(q.ok);
      return '<div class="public-wrap"><div class="public-head"><span class="logo"><span class="word">olleyy</span></span></div><section class="card card-pad stack" style="text-align:center;align-items:center"><div style="font-size:44px" aria-hidden="true">✓</div><h1 style="margin:0;font-size:22px">Başvurunuz alındı</h1><p class="muted" style="margin:0">' + esc(S.club.name) + " başvurunuzu inceleyecek. Sonuç size bildirilecek (demo, gerçek gönderim yok).</p>" + (a ? '<p class="small muted" style="margin:0">Başvuru no ' + a.id.toUpperCase() + "</p>" : "") + '<div class="row wrap" style="justify-content:center"><a class="btn btn-primary" href="#/basvurular/' + esc(q.ok) + '">Yönetici panelinde gör (demo)</a><a class="btn btn-secondary" href="#/basvuru-formu">Yeni başvuru</a></div></section></div>';
    }
    var gs = S.groups;
    return '<div class="public-wrap"><div class="public-head"><span class="logo"><span class="word">olleyy</span></span><span style="flex:1"></span><a class="btn btn-ghost btn-sm" href="#/basvurular">← Yönetici paneli</a></div>' +
      '<section class="card"><div class="card-head" style="display:block"><div class="small muted strong">Spor okulu kayıt başvurusu</div><h1 style="margin:4px 0 0;font-size:22px">' + esc(S.club.name) + '</h1></div><div class="card-pad stack">' +
      '<div id="pf-dup"></div>' +
      '<fieldset style="border:0;padding:0;margin:0" class="stack"><legend class="strong" style="font-size:16px;margin-bottom:8px">Sporcu</legend><div class="form-grid">' +
      field("pf-first", "Ad", '<input class="input" id="pf-first" autocomplete="off">', { req: true }) + field("pf-last", "Soyad", '<input class="input" id="pf-last" autocomplete="off">', { req: true }) +
      field("pf-birth", "Doğum tarihi", '<input class="input" type="date" id="pf-birth" max="' + S.today + '">', { req: true }) +
      field("pf-group", "Tercih edilen grup", '<select class="input" id="pf-group">' + options([["", "Seçin"]].concat(gs.map(function (g) { return [g.id, g.name + " · " + branchName(g.branch) + " · " + g.ages]; })), "") + "</select>", { req: true, err: "Grup seçin" }) +
      field("pf-note", "Not (isteğe bağlı)", '<textarea class="input" id="pf-note" placeholder="Önceki spor deneyimi, sağlık notu vb."></textarea>', { full: true }) + "</div></fieldset>" +
      '<fieldset style="border:0;padding:0;margin:0" class="stack"><legend class="strong" style="font-size:16px;margin-bottom:8px">Veli</legend><div class="form-grid">' +
      field("pf-parent", "Ad soyad", '<input class="input" id="pf-parent" autocomplete="off">', { req: true }) + field("pf-phone", "Telefon", '<input class="input" id="pf-phone" inputmode="tel" placeholder="05xx xxx xx xx">', { req: true, err: "Geçerli bir telefon girin (10–11 hane)" }) +
      field("pf-email", "E-posta", '<input class="input" id="pf-email" type="email" placeholder="ornek@eposta.test">', { req: true, err: "Geçerli bir e-posta girin", full: true }) + "</div></fieldset>" +
      '<fieldset style="border:0;padding:0;margin:0" class="stack"><legend class="strong" style="font-size:16px;margin-bottom:8px">Belgeler <span class="muted small">(maket, dosya seçilmez)</span></legend>' + Object.keys(S.docTypes).map(function (k) { return '<label class="radio-card"><input type="checkbox" name="pf-doc" value="' + k + '"' + (k !== "foto" ? " checked" : "") + '><span class="rc-body"><span class="strong">' + esc(S.docTypes[k]) + '</span><span class="small muted">Örnek dosya eklendi olarak işaretle</span></span></label>'; }).join("") + "</fieldset>" +
      '<label class="radio-card" id="pf-kvkk-card"><input type="checkbox" id="pf-kvkk"><span class="rc-body"><span class="strong">Aydınlatma metnini okudum</span><span class="small muted">Metin içeriği kulüp ve hukuk ekibince belirlenir (yer tutucu).</span></span></label><span id="pf-kvkk-err" style="display:none;color:var(--danger-600);font-weight:700;font-size:12px">Devam etmek için işaretleyin</span>' +
      '<div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="pf-submit">Başvuruyu gönder</button></div></div></section><p class="small muted" style="text-align:center">Tasarım prototipi · gönderilen veri yalnız bu tarayıcıda saklanır</p></div>';
  }
  function submitPublic(force) {
    var v = { first: fieldVal("pf-first"), last: fieldVal("pf-last"), birth: fieldVal("pf-birth"), wanted: fieldVal("pf-group"), note: fieldVal("pf-note"), parent: fieldVal("pf-parent"), phone: fieldVal("pf-phone"), email: fieldVal("pf-email") };
    var d = v.phone.replace(/\D/g, "");
    var bad = { "pf-first": !v.first, "pf-last": !v.last, "pf-birth": !v.birth, "pf-group": !v.wanted, "pf-parent": !v.parent, "pf-phone": d.length < 10 || d.length > 11, "pf-email": !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email) };
    var ok = true; Object.keys(bad).forEach(function (k) { invalid(k, bad[k]); if (bad[k]) ok = false; });
    var kv = document.getElementById("pf-kvkk").checked; document.getElementById("pf-kvkk-err").style.display = kv ? "none" : "block"; if (!kv) ok = false;
    if (!ok) { var f = document.querySelector(".field.invalid .input") || document.getElementById("pf-kvkk"); if (f) f.focus(); return; }
    var dup = matchesFor({ id: null, first: v.first, last: v.last, birth: v.birth }).length > 0;
    if (dup && !force) {
      document.getElementById("pf-dup").innerHTML = '<div class="alert alert-warning"><span class="ai">!</span><div><b>Bu bilgilerle kayıtlı bir sporcu ya da bekleyen başvuru var.</b> Kulüp tekrar başvuruları ayrıca inceler. Yine de göndermek istiyor musunuz?<div class="row" style="margin-top:8px"><button class="btn btn-secondary btn-sm" data-act="pf-submit-force">Yine de gönder</button></div></div></div>';
      document.getElementById("pf-dup").scrollIntoView({ block: "center" });
      return;
    }
    var g = group(v.wanted);
    var docs = Array.prototype.map.call(document.querySelectorAll('input[name="pf-doc"]:checked'), function (x) { return x.value; });
    var id = "b" + (++S.ui.seq);
    var flags = []; if (docs.length < 3) flags.push("eksik-belge"); if (dup) flags.push("tekrar");
    var t = new Date();
    S.applications.push({ id: id, status: "yeni", received: S.today + "T" + String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0"), first: v.first, last: v.last, birth: v.birth, sport: g.sport, branch: g.branch, wanted: g.id, parent: v.parent, parentPhone: v.phone, parentEmail: v.email, note: v.note, docs: docs, flags: flags });
    log("Yeni başvuru: " + v.first + " " + v.last + " (" + g.name + ")");
    save(); go("#/basvuru-formu?ok=" + id);
  }

  /* ---------- Olay yönetimi ---------- */
  var ACT = {
    "close-modal": function () { closeModal(); },
    reset: function () { openModal("Demoyu sıfırla", "<p style=\"margin:0\">Yaptığınız tüm demo değişiklikleri silinir ve örnek veri ilk hâline döner.</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="reset-confirm">Sıfırla</button>'); },
    "reset-confirm": function () { closeModal(true); resetDemo(); },
    nav: function (el) { go(el.dataset.href); },
    "open-nav": function () { document.body.classList.add("nav-open"); },
    filter: function (el) { var r = parseHash(); r.q[el.dataset.key] = el.dataset.val; go("#/" + r.parts.join("/") + "?" + Object.keys(r.q).map(function (k) { return k + "=" + encodeURIComponent(r.q[k]); }).join("&")); },
    "app-review": function (el) { var a = app(el.dataset.id); a.status = "inceleme"; log("İncelemeye alındı: " + fullName(a)); save(); render(); toast("Başvuru incelemeye alındı"); },
    "app-approve": function (el) { var a = app(el.dataset.id); if (el.disabled) return; approveModal(a, !!el.dataset.override); },
    "app-approve-confirm": function (el) { doApprove(app(el.dataset.id), !!el.dataset.override); },
    "app-link": function (el) { linkModal(app(el.dataset.id)); },
    "app-link-confirm": function (el) { doLink(app(el.dataset.id)); },
    "limit-demo": function () { S.ui.limitDemo = !S.ui.limitDemo; save(); render(); toast(S.ui.limitDemo ? "Demo: paket sınırı dolu gösteriliyor" : "Demo: paket sınırı normal"); },
    "app-reject": function (el) { rejectModal(app(el.dataset.id)); },
    "app-reject-confirm": function (el) { doReject(app(el.dataset.id)); },
    assign: function (el) { assignModal(athlete(el.dataset.id), false); },
    transfer: function (el) { assignModal(athlete(el.dataset.id), true); },
    "assign-confirm": function (el) { doAssign(athlete(el.dataset.id)); },
    "group-remove": function (el) { var a = athlete(el.dataset.id); openModal("Gruptan çıkar", "<p style=\"margin:0\"><b>" + esc(fullName(a)) + "</b> " + esc(group(a.group).name) + " grubundan çıkarılacak ve grupsuz kalacak. Aktif durumu ve geçmişi değişmez.</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="group-remove-confirm" data-id="' + a.id + '">Gruptan çıkar</button>'); },
    "group-remove-confirm": function (el) { var a = athlete(el.dataset.id), g = group(a.group); a.history.push([S.today, g.name + " grubundan çıkarıldı"]); a.group = null; log(fullName(a) + " gruptan çıkarıldı"); save(); closeModal(true); render(); toast(fullName(a) + " gruptan çıkarıldı", "ok", '<a href="#/sporcular/' + a.id + '">Karta git</a>'); },
    "group-add": function (el) {
      var g = group(el.dataset.id);
      if (members(g.id).length >= g.capacity) { toast("Grup dolu", "err"); return; }
      var c = S.athletes.filter(function (a) { return a.status === "aktif" && !a.group && a.sport === g.sport && a.branch === g.branch; });
      openModal("Gruba sporcu ekle", c.length ? '<p class="small muted" style="margin:0">' + esc(g.sport) + " · " + esc(branchName(g.branch)) + " · grupsuz aktif sporcular · boş yer: " + (g.capacity - members(g.id).length) + "</p>" + c.map(function (a) { return '<label class="radio-card"><input type="radio" name="add-ath" value="' + a.id + '"><span class="rc-body"><span class="strong">' + esc(fullName(a)) + '</span><span class="small muted">' + birthYear(a.birth) + " doğumlu" + (ageFits(g, a.birth) ? "" : " · yaş aralığı dışında") + "</span></span></label>"; }).join("") : '<div class="empty" style="padding:16px"><div class="ei">☺</div><h3>Eklenebilecek sporcu yok</h3><p>Bu branş ve şubede grupsuz aktif sporcu bulunmuyor. Yeni sporcular başvuru onayıyla gelir.</p></div>',
        '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button>' + (c.length ? '<button class="btn btn-primary" data-act="group-add-confirm" data-id="' + g.id + '">Ekle</button>' : '<a class="btn btn-primary" href="#/basvurular" data-act="close-modal">Başvurulara git</a>'));
    },
    "group-add-confirm": function (el) { var g = group(el.dataset.id), s = document.querySelector('input[name="add-ath"]:checked'); if (!s) { toast("Bir sporcu seçin", "err"); return; } var a = athlete(s.value); a.group = g.id; a.history.push([S.today, g.name + " grubuna atandı"]); log(fullName(a) + " → " + g.name); save(); closeModal(true); render(); toast(fullName(a) + " gruba eklendi"); },
    "new-group": function () { openModal("Yeni grup", groupForm(), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="group-save">Grubu oluştur</button>', { wide: true }); },
    "edit-group": function (el) { var g = group(el.dataset.id); openModal("Grubu düzenle", groupForm(g), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="group-save" data-id="' + g.id + '">Kaydet</button>', { wide: true }); },
    "group-save": function (el) {
      var ex = el.dataset.id ? group(el.dataset.id) : null, v = readGroupForm(ex); if (!v) return;
      if (ex) { ["name", "sport", "branch", "ages", "coach", "capacity", "fee", "venue"].forEach(function (k) { ex[k] = v[k]; }); log("Grup güncellendi: " + ex.name); save(); closeModal(true); render(); toast("Grup güncellendi"); return; }
      var id = "g" + (++S.ui.seq);
      S.groups.push({ id: id, name: v.name, sport: v.sport, branch: v.branch, ages: v.ages, coach: v.coach, capacity: v.capacity, fee: v.fee, plan: "Program henüz eklenmedi", venue: v.venue });
      log("Yeni grup: " + v.name); save(); closeModal(true); go("#/gruplar/" + id); toast("Grup oluşturuldu. Ders programından ders ekleyebilirsiniz.");
    },
    "new-athlete": function () { openModal("Sporcu ekle", '<div class="alert alert-info"><span class="ai">i</span><div>Önerilen yol veli başvuru formudur. Elle ekleme, kulübe yüz yüze gelen kayıtlar içindir.</div></div>' + athleteForm(), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="athlete-save">Kartı oluştur</button>', { wide: true }); },
    "edit-athlete": function (el) { var a = athlete(el.dataset.id); openModal("Sporcuyu düzenle", athleteForm(a), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="athlete-save" data-id="' + a.id + '">Kaydet</button>', { wide: true }); },
    "athlete-save": function (el) {
      var v = readAthleteForm(); if (!v) return;
      if (el.dataset.id) {
        var a = athlete(el.dataset.id);
        if (a.group && (v.sport !== a.sport || v.branch !== a.branch)) { toast("Branş veya şube değişince önce grup değiştirilmeli", "err"); return; }
        Object.keys(v).forEach(function (k) { a[k] = v[k]; }); a.history.push([S.today, "Kayıt bilgileri güncellendi"]); save(); closeModal(true); render(); toast("Sporcu bilgileri güncellendi"); return;
      }
      var id = "s" + (++S.ui.seq);
      S.athletes.push({ id: id, first: v.first, last: v.last, birth: v.birth, sport: v.sport, branch: v.branch, group: null, status: "aktif", parent: v.parent, parentPhone: v.parentPhone, parentStatus: "davet gönderildi", joined: S.today, docs: [], dues: "yok", history: [[S.today, "Elle kayıt oluşturuldu"]] });
      log("Elle sporcu eklendi: " + v.first + " " + v.last); save(); closeModal(true); go("#/sporcular/" + id + "?yeni=1"); toast("Sporcu kartı oluşturuldu");
    },
    deactivate: function (el) { var a = athlete(el.dataset.id); openModal("Sporcuyu pasife al", "<p style=\"margin:0\"><b>" + esc(fullName(a)) + "</b> pasife alınınca gruptan çıkar, kapasiteye sayılmaz ve yeni aidat tahakkuku oluşmaz. Geçmiş kayıtlar saklanır.</p>" + field("d-reason", "Gerekçe", '<select class="input" id="d-reason">' + options([["", "Seçin"], ["Sezon sonu ayrıldı", "Sezon sonu ayrıldı"], ["Sağlık nedeniyle ara", "Sağlık nedeniyle ara"], ["Başka kulübe geçti", "Başka kulübe geçti"], ["Diğer", "Diğer"]], "") + "</select>", { req: true, err: "Gerekçe seçin" }) + (duesInfo(a.id) && duesInfo(a.id).rest > 0 ? '<div class="alert alert-warning"><span class="ai">!</span><div>Açık bakiye var (' + money(duesInfo(a.id).rest) + "). Pasife almak borcu silmez.</div></div>" : ""), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="deactivate-confirm" data-id="' + a.id + '">Pasife al</button>'); },
    "deactivate-confirm": function (el) { var a = athlete(el.dataset.id), r = fieldVal("d-reason"); invalid("d-reason", !r); if (!r) return; var g = a.group ? group(a.group).name : null; a.status = "pasif"; a.group = null; a.history.push([S.today, "Pasife alındı · gerekçe: " + r + (g ? " · " + g + " grubundan çıktı" : "")]); log(fullName(a) + " pasife alındı"); save(); closeModal(true); render(); toast("Sporcu pasife alındı"); },
    activate: function (el) { var a = athlete(el.dataset.id); a.status = "aktif"; a.history.push([S.today, "Yeniden aktifleştirildi"]); log(fullName(a) + " yeniden aktif"); save(); render(); toast("Sporcu yeniden aktif. Şimdi bir gruba atayın."); },
    "resend-invite": function () { toast("Davet yeniden oluşturuldu (demo, gönderim yok)"); },
    "doc-preview": function (el) { openModal("Belge önizleme", '<div style="border:1px dashed var(--line-strong);border-radius:12px;padding:40px;text-align:center;background:var(--canvas)"><div style="font-size:40px">📄</div><div class="strong">' + esc(el.dataset.name) + '</div><div class="small muted">Örnek belge · gerçek dosya değildir</div></div>', '<button class="btn btn-secondary" data-act="close-modal">Kapat</button>'); },
    "doc-download": function () { toast("İndirme maketi: yalnız yetkili rol indirebilir (demo)"); },
    "doc-add": function (el) { var a = athlete(el.dataset.id); var miss = Object.keys(S.docTypes).filter(function (k) { return a.docs.indexOf(k) < 0; }); if (!miss.length) { toast("Tüm belge türleri yüklü"); return; } openModal("Belge ekle", field("doc-type", "Belge türü", '<select class="input" id="doc-type">' + options(miss.map(function (k) { return [k, S.docTypes[k]]; }), el.dataset.type || miss[0]) + "</select>") + '<div style="border:1px dashed var(--line-strong);border-radius:12px;padding:24px;text-align:center;background:var(--canvas)" class="small muted">Dosya seçimi maketi · PDF/JPG, en fazla 5 MB (öneri)</div>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="doc-add-confirm" data-id="' + a.id + '">Örnek dosyayı ekle</button>'); },
    "doc-add-confirm": function (el) { var a = athlete(el.dataset.id), t = fieldVal("doc-type"); a.docs.push(t); a.history.push([S.today, S.docTypes[t] + " eklendi"]); save(); closeModal(true); render(); toast(S.docTypes[t] + " eklendi"); },
    lesson: function (el) { lessonModal(byId(S.lessons, el.dataset.id)); },
    "lesson-cancel": function (el) { var l = byId(S.lessons, el.dataset.id); openModal("Dersi iptal et", "<p style=\"margin:0\">" + esc(group(l.group).name) + " · " + DAYS[l.day] + " " + l.start + "</p>" + field("lc-reason", "İptal nedeni", '<input class="input" id="lc-reason" placeholder="Örn. saha bakımı">', { req: true }) + '<label class="radio-card"><input type="checkbox" id="lc-notify" checked><span class="rc-body"><span class="strong">Velileri bilgilendir</span><span class="small muted">Bildirim önizlemesi oluşur, gerçek gönderim yok.</span></span></label>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="lesson-cancel-confirm" data-id="' + l.id + '">İptal et</button>'); },
    "lesson-cancel-confirm": function (el) { var l = byId(S.lessons, el.dataset.id), r = fieldVal("lc-reason"); invalid("lc-reason", !r); if (!r) return; l.state = "iptal"; l.note = r; log("Ders iptal: " + group(l.group).name + " " + DAYS[l.day]); save(); closeModal(true); render(); toast("Ders iptal edildi. Telafi planlayabilirsiniz."); },
    "lesson-edit": function (el) { var l = byId(S.lessons, el.dataset.id); openModal("Saati değiştir · " + esc(group(l.group).name), lessonForm(l, "edit"), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="lesson-save" data-id="' + l.id + '" data-mode="edit">Kaydet</button>'); },
    "lesson-makeup": function (el) { var l = byId(S.lessons, el.dataset.id); openModal("Telafi dersi · " + esc(group(l.group).name), lessonForm({ group: l.group, day: Math.min(6, l.day + 2), start: l.start, end: l.end, venue: l.venue, coach: l.coach }, "makeup"), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="lesson-save" data-src="' + l.id + '" data-mode="makeup">Telafiyi planla</button>'); },
    "new-lesson": function () { openModal("Yeni ders", lessonForm(null, "new"), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="lesson-save" data-mode="new">Dersi ekle</button>'); },
    "lesson-save": function (el) {
      var mode = el.dataset.mode;
      if (mode === "edit") { var l = byId(S.lessons, el.dataset.id), v = readLessonForm(l.id, l.group); if (!v) return; l.day = v.day; l.start = v.start; l.end = v.end; l.venue = v.venue; l.note = "Saat değişti (veliler bilgilendirildi, demo)"; log("Ders saati değişti: " + group(l.group).name); save(); closeModal(true); render(); toast("Ders saati güncellendi"); return; }
      if (mode === "makeup") { var src = byId(S.lessons, el.dataset.src), m = readLessonForm(null, src.group); if (!m) return; S.lessons.push({ id: "l" + (++S.ui.seq), group: src.group, day: m.day, start: m.start, end: m.end, venue: m.venue, coach: m.coach, state: "telafi", note: DAYS[src.day] + " iptalinin telafisi" }); log("Telafi planlandı: " + group(src.group).name); save(); closeModal(true); render(); toast("Telafi dersi takvime eklendi"); return; }
      var n = readLessonForm(null, null); if (!n) return;
      var rep = fieldVal("l-repeat");
      S.lessons.push({ id: "l" + (++S.ui.seq), group: n.group, day: n.day, start: n.start, end: n.end, venue: n.venue, coach: n.coach, state: "planli", note: rep === "haftalik" ? "Her hafta tekrar eder" : "" });
      log("Yeni ders: " + group(n.group).name); save(); closeModal(true); render(); toast(rep === "haftalik" ? "Tekrarlayan ders eklendi" : "Ders eklendi");
    },
    "week-nav": function () { toast("Demo yalnız 28 Aralık – 3 Ocak haftasını içerir"); },
    "pay-record": function (el) { payModal(athlete(el.dataset.id)); },
    "pay-confirm": function (el) { var a = athlete(el.dataset.id), i = duesInfo(a.id), amt = Number(fieldVal("p-amount")); var bad = !(amt >= 1 && amt <= i.rest); invalid("p-amount", bad); if (bad) return; i.d.paid += amt; i.d.channel = fieldVal("p-method"); i.d.date = S.today; a.history.push([S.today, "İç ödeme kaydı: " + money(amt)]); log("İç ödeme kaydı: " + fullName(a) + " " + money(amt)); save(); closeModal(true); render(); var left = i.d.amount - i.d.paid; toast(left > 0 ? "Kısmi kayıt eklendi, kalan " + money(left) : "Ödeme kaydı eklendi, bakiye kapandı"); },
    receipt: function (el) { var a = athlete(el.dataset.id), i = duesInfo(a.id); openModal("Bilgi fişi önizleme", '<div style="border:1px solid var(--line);border-radius:12px;padding:20px;font-size:13px"><div class="row"><span class="logo"><span class="word" style="font-size:22px">olleyy</span></span><span style="flex:1"></span><span class="badge b-neutral">Resmî belge değildir</span></div><div class="divider"></div><dl class="kv"><dt>Kulüp</dt><dd>' + esc(S.club.name) + "</dd><dt>Sporcu</dt><dd>" + esc(fullName(a)) + "</dd><dt>Dönem</dt><dd>" + esc(S.finance.period) + "</dd><dt>Tutar</dt><dd>" + money(i.d.paid) + "</dd><dt>Kanal</dt><dd>" + esc(i.d.channel) + "</dd><dt>Tarih</dt><dd>" + dateTR(i.d.date) + "</dd></dl></div>", '<button class="btn btn-secondary" data-act="close-modal">Kapat</button><button class="btn btn-primary" data-act="toast" data-msg="PDF maketi: gerçek dosya üretilmez">PDF olarak indir</button>'); },
    "dues-rule": function () {
      var act = S.athletes.filter(function (a) { return a.status === "aktif" && a.group; });
      var sum = act.reduce(function (t, a) { return t + group(a.group).fee; }, 0);
      var ung = S.athletes.filter(function (a) { return a.status === "aktif" && !a.group; }).length;
      openModal("Otomatik aidat kuralı", '<div class="form-grid">' + field("r-day", "Tahakkuk günü", '<select class="input" id="r-day">' + options([["1", "Her ayın 1'i"], ["5", "Her ayın 5'i"], ["15", "Her ayın 15'i"]], String(S.finance.rule.day)) + "</select>") + field("r-due", "Son ödeme", '<select class="input" id="r-due">' + options([["10", "Tahakkuktan 10 gün sonra"], ["15", "Tahakkuktan 15 gün sonra"]], "10") + "</select>") + "</div>" +
        '<section class="card"><div class="card-head"><h3>Ocak 2027 önizlemesi</h3></div><div class="card-pad"><div class="row"><div class="grow"><div class="strong" style="font-size:20px">' + money(sum) + '</div><div class="small muted">' + act.length + " sporcu · grup ücretine göre</div></div></div>" + (ung ? '<div class="alert alert-warning" style="margin-top:10px"><span class="ai">!</span><div>' + ung + " grupsuz aktif sporcu tahakkuka dahil edilmez.</div></div>" : "") + '<div class="alert alert-info" style="margin-top:10px"><span class="ai">i</span><div>Aynı sporcu ve dönem için ikinci tahakkuk oluşmaz. Kural değişikliği yalnız sonraki dönemleri etkiler.</div></div></div></section>',
        '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="rule-save">Kuralı kaydet</button>', { wide: true });
    },
    "rule-save": function () { var d = Number(fieldVal("r-day")); S.finance.rule.day = d; S.finance.rule.label = "Her ayın " + d + "'inde, gruba tanımlı aylık aidat tahakkuk eder (demo kural)"; save(); closeModal(true); render(); toast("Aidat kuralı kaydedildi · sonraki dönemden itibaren"); },
    export: function () { openModal("Finans raporu önizleme", '<p style="margin:0" class="muted">' + esc(S.finance.period) + " · aidat tahsilat özeti</p><div class=\"alert alert-demo\"><span class=\"ai\">▤</span><div>Excel/PDF dışa aktarma maketidir; dosya üretilmez. Ayrıntılı rapor ekranları D2'de.</div></div>", '<button class="btn btn-secondary" data-act="close-modal">Kapat</button><button class="btn btn-primary" data-act="toast" data-msg="Excel maketi: dosya üretilmez">Excel</button><button class="btn btn-primary" data-act="toast" data-msg="PDF maketi: dosya üretilmez">PDF</button>'); },
    toast: function (el) { toast(el.dataset.msg); },
    "pf-submit": function () { submitPublic(false); },
    "pf-submit-force": function () { submitPublic(true); }
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) { if (document.body.classList.contains("nav-open") && !e.target.closest(".sidebar")) document.body.classList.remove("nav-open"); return; }
    var fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.tagName === "A" && el.getAttribute("href") === "#") e.preventDefault();
    if (el.tagName === "A" && el.dataset.act === "close-modal") { closeModal(true); return; }
    if (el.disabled) return;
    e.preventDefault();
    fn(el, e);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (document.getElementById("overlay")) closeModal(); else document.body.classList.remove("nav-open"); }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("tr[data-act]")) { e.preventDefault(); go(e.target.dataset.href); }
    if (e.key === "Tab") { var ov = document.getElementById("overlay"); if (!ov) return; var f = ov.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea"); if (!f.length) return; var first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "ath-group") { var r = parseHash(); r.q.grup = e.target.value; go("#/sporcular?" + Object.keys(r.q).map(function (k) { return k + "=" + encodeURIComponent(r.q[k]); }).join("&")); }
    if (e.target.id === "pf-kvkk") document.getElementById("pf-kvkk-err").style.display = "none";
  });
  var searchTimer;
  document.addEventListener("input", function (e) {
    if (e.target.id === "ath-search") { clearTimeout(searchTimer); var val = e.target.value; searchTimer = setTimeout(function () { var r = parseHash(); r.q.q = val; history.replaceState(null, "", "#/sporcular?" + Object.keys(r.q).map(function (k) { return k + "=" + encodeURIComponent(r.q[k]); }).join("&")); render(); var s = document.getElementById("ath-search"); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }, 250); }
    var f = e.target.closest && e.target.closest(".field.invalid"); if (f) { f.classList.remove("invalid"); e.target.removeAttribute("aria-invalid"); }
  });
  window.addEventListener("hashchange", render);

  /* ---------- D2 modülleri için ortak arayüz ---------- */
  var api = {
    save: save, render: render, go: go, esc: esc, money: money, dateTR: dateTR, dateTimeTR: dateTimeTR, ageOf: ageOf, initials: initials, avatarClass: avatarClass, byId: byId,
    group: group, athlete: athlete, app: app, coach: coach, venue: venue, branchName: branchName, fullName: fullName, members: members, inBranch: inBranch, birthYear: birthYear,
    log: log, capHtml: capHtml, duesInfo: duesInfo, duesBadge: duesBadge, statusBadge: statusBadge, toast: toast, openModal: openModal, closeModal: closeModal, fieldVal: fieldVal, invalid: invalid,
    field: field, options: options, parseHash: parseHash, shell: shell, crumb: crumb, emptyBox: emptyBox, lessonRow: lessonRow, lessonForm: lessonForm, readLessonForm: readLessonForm, toMin: toMin,
    DAYS: DAYS, DAYS_SHORT: DAYS_SHORT, dayDate: dayDate, nowStamp: nowStamp, actions: ACT, demoParents: demoParents, setRole: setRole
  };
  Object.keys(api).forEach(function (k) { OP[k] = api[k]; });
  Object.defineProperty(OP, "S", { get: function () { return S; }, configurable: true });
  OP.boot = function () {
    load();
    if (!location.hash) history.replaceState(null, "", "#/panel");
    render();
  };
})();
