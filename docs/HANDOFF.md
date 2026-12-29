# Yazılım Ekibine Devir Notu (D0–D3 taslağı)

> Bu not, `prototype/` içindeki tıklanabilir tasarımın **neyi gösterdiğini** ve üretimde **hangi kuralların gerektiğini** doğal dille anlatır.
> Prototip üretim kodu değildir. Giriş, yetki, ödeme, bildirim, dosya saklama ve veri kaydı yalnız tarayıcıda taklit edilir (localStorage).
> Gerçek backend, ödeme sağlayıcısı (PSP) ve bildirim entegrasyonu yazılım ekibinin kararıdır.

## 0. Prototipi açma

- `prototype/index.html` dosyasını tarayıcıda açmak yeterli. Sunucu, internet veya kurulum gerekmez.
- Üstteki siyah **DEMO** şeridi üründe yoktur: rol seçici (D1'de yalnız yönetici), şube bağlamı, veli başvuru formu kısayolu ve **Demoyu sıfırla**.
- Tüm kişi, kulüp, tutar ve telefon bilgileri kurgusaldır. Ücretler ve kapasiteler onaylı ticari karar değildir.

## 1. Roller ve görünürlük

| Konu | Tasarımdaki davranış | Üretim kuralı |
|---|---|---|
| Yönetici | Kulübün tüm şubelerini veya seçtiği şubeyi görür | Yetki sunucuda kontrol edilmeli; arayüzde gizlemek güvenlik değildir |
| Şube bağlamı | Seçili şube tüm listeleri ve sayaçları süzer | Şubeye özel yetkili kullanıcılar (OLB-PE-04, D2) yalnız kendi şubelerini görmeli |
| Antrenör | Yalnız kendisine atanmış grupları, bu grupların derslerini ve şubelerindeki mekânları görür. Veli telefonu, aidat, maaş ve finans ekranı yoktur | Başka grubun yoklama adresi açılırsa "erişiminiz yok" gösterilir; sunucu da aynı kuralı uygulamalı |
| Veli | Yalnız kendisine bağlı çocukları görür. Çocuk değişince tüm ekranlar o çocuğun verisine geçer; başka velinin mesajı açılmaz | Veli–çocuk eşleşmesi doğrulanmadan (davet kabulü) hiçbir sporcu verisi gösterilmez |
| Rol değişimi | Demo şeridindeki seçiciyle | Üründe her rol kendi girişiyle gelir; aynı kişi hem antrenör hem veli olabilir (açık karar: hesap ve rol geçişi) |
| Belge | Yönetici önizler ve indirir (maket) | Sağlık raporu gibi belgeler hassas veridir. Saklama, erişim ve silme süresi KVKK uzmanıyla belirlenmeli |

## 2. Başvuru (OLB-SP-01, OLB-SP-02)

**Durumlar:** Yeni → İncelemede → Onaylandı veya Reddedildi. Karar verilmiş başvuru tekrar açılmaz.

Veli formu:
- Zorunlu: sporcu adı, soyadı, doğum tarihi, tercih edilen grup, veli adı, telefon (10–11 hane), e-posta, aydınlatma metni onayı.
- Belgeler isteğe bağlı gönderilebilir; eksik belge başvuruyu engellemez, rozetle işaretlenir.
- **Tekrar kontrolü (CTO #10 revizyonu):** Ad, soyad ve doğum tarihi karşılaştırılır. Ad ve soyad önce Türkçe kurallarıyla küçük harfe çevrilir ve boşluklar sadeleştirilir (`İ→i`, `I→ı`; "MERT YILMAZ" = "Mert Yılmaz").
  - **Kesin eşleşme:** normalize ad, soyad ve doğum tarihi aynı.
  - **Olası eşleşme:** yalnız Türkçe harf farkı var (ş/s, ı/i, ö/o, ü/u, ğ/g, ç/c; "Kerem Ozturk" ~ "Kerem Öztürk").
  - Karşılaştırma hem **kayıtlı sporcularla (aktif ve pasif)** hem **bekleyen başvurularla** yapılır; başvurudaki bayrağa bağlı değildir.
  - Veli formunda eşleşme varsa veli uyarılır, isterse yine gönderir.
  - Gerçek kişi eşleştirmesi otomatik yapılmaz. Veli telefonu/e-postası ile ek eşleştirme ürün kararıdır (§8 madde 3).

Yönetici kararı:
- **Onay** sporcu kartı oluşturur (durum Aktif, kayıt tarihi bugün, grup boş), veli için hesap daveti oluşturur ("davet gönderildi").
- **Kayıtlı sporcuyla kesin eşleşme:** yeni kart açılamaz, "Onayla" kapalıdır. Seçenekler: **Mevcut karta bağla** (başvuru "mevcut karta bağlandı" olarak kapanır, yeni kart açılmaz; pasif sporcu için "yeniden aktifleştir" isteğe bağlı kutudur) veya **Reddet** ("Tekrar başvuru" gerekçesi hazır gelir).
- **Kayıtlı sporcuyla olası eşleşme:** **Mevcut karta bağla**, **Farklı kişi, yeni kart aç** (gerekçe zorunlu, sporcu geçmişine yazılır) veya **Reddet**.
- **Yalnız bekleyen başvuruyla eşleşme:** biri onaylanabilir; onay penceresi diğer başvuruyu adıyla uyarır. Onaydan sonra diğer başvuru kayıtlı sporcuyla kesin eşleşmeye döner ve yeni kart açamaz.
- **Onay anında yeniden değerlendirme:** "Onayla ve kartı oluştur" basıldığında eşleşmeler yeniden hesaplanır. Sayfa açıldıktan sonra başka bir onay yapılmışsa kart açılmaz ve yönetici uyarılır. Karar verilmiş başvuruya ikinci karar verilmez.
- **Eksik belge** varsa onay penceresinde "Eksik belgeyle onaylıyorum" işaretlenmeden ilerlenmez.
- Üç kapasite durumu ayrı uyarı olarak gösterilir:
  - **Grup dolu:** dolu gruba atama engellenir (atama penceresinde grup seçilemez). Onay sporcuyu grupsuz açar. Bekleme listesi yoktur. Grupsuz onayın kalıcı kural olup olmadığı **açık karar** (§8 madde 8).
  - **Yaş uyumsuz:** atamada grup "yaş aralığı dışında" rozetiyle seçilebilir. Engellenip engellenmeyeceği **açık karar** (§8 madde 9).
  - **Paket aktif sporcu sınırı dolu:** Başvurular ekranındaki "Demo: paket sınırı dolu" ile gösterilir. Prototip uyarıyla onaya izin verir; bu kesin ticari kural değildir (§8 madde 7).
- **Ret** gerekçe ister: Kapasite dolu / Yaş aralığı uygun değil / Eksik belge / Tekrar başvuru / Diğer. "Diğer" seçilince veliye açıklama zorunlu. Veliye bilgilendirme metni hazırlanır; gerçek gönderim kanalı D2 İletişim modülünde.
- Her karar tarihiyle saklanır ve sporcu geçmişine yazılır.

## 3. Sporcu kartı (OLB-SP-03, OLB-SP-04, OLB-VL-01)

- **Grupsuz aktif sporcu** kartında "Sıradaki adım: gruba atama" uyarısı çıkar. Grup olmadan ders programı, yoklama ve aidat tahakkuku başlamaz.
- **Pasife alma** gerekçe ister. Sporcu gruptan çıkar, kapasiteye sayılmaz, yeni aidat tahakkuku oluşmaz. Geçmiş, yoklama ve açık borç silinmez; açık borç varsa pencerede uyarı çıkar.
- **Yeniden aktifleştirme** sporcuyu grupsuz aktif yapar; yönetici tekrar gruba atar.
- **Düzenleme:** Sporcu bir gruptayken branş veya şube değiştirilemez; önce grup değiştirilmeli (tasarımdaki engel). Kural ürün sahibinin onayını bekler.
- **Veli eşleşmesi:** "Doğrulandı" veya "Davet gönderildi". Davet yeniden oluşturulabilir. Aynı veliye bağlı kardeşler kartta listelenir.
- **Belgeler:** Sağlık raporu, veli onay formu, vesikalık fotoğraf (örnek üç tür). Eksik türler işaretlenir. Belge türleri ve zorunluluğu kulüp ayarı olabilir (açık soru).
- Kart sekmeleri adreste tutulur (`?tab=belgeler`), paylaşılabilir ve geri tuşu çalışır.

## 4. Gruplar ve atama (CLUB-GRP-01)

- Grup alanları: ad (kulüp içinde tekil), branş, şube, doğum yılı aralığı, antrenör, kapasite (1–60), aylık aidat, mekân.
- **Kapasite:** Aktif üye sayısı kapasiteye ulaşınca grup "dolu" olur. Dolu gruba atama, sporcu ekleme ve gelen transfer engellenir. Kapasite mevcut üye sayısının altına düşürülemez.
- Kapasite göstergesi: %85 ve üstü sarı, dolu kırmızı. "2 yer kaldı" metni son iki yerde çıkar.
- **Atama penceresi** yalnız aynı branş ve şubedeki grupları listeler; velinin talep ettiği grup önceden seçilir ve rozetle gösterilir. Yaş aralığı dışındaki gruplar seçilebilir ama uyarı taşır.
- **Transfer:** Eski grubun gelecek dersleri sporcudan kalkar; geçmiş yoklama ve aidat kayıtları değişmez. Aidatın yeni grubun ücretine geçeceği tarih (anında mı, sonraki dönem mi) **açık karar**.
- **Gruptan çıkarma** sporcuyu aktif ama grupsuz bırakır.
- Üretimde eşzamanlılık: iki yönetici aynı anda son boş yere atama yaparsa kapasite sunucuda tekrar kontrol edilmeli.

## 5. Ders programı (CLUB-CAL-01, OLB-AN-04, OLB-AN-05)

- Haftalık ızgara 09:00–21:00 (masaüstü), gün gün liste (mobil). Branş rengiyle ayrılır; iptal üstü çizili, telafi mavi.
- **Yeni ders:** grup, gün, başlangıç–bitiş (15 dk adım), mekân (boşsa grubun varsayılanı), tekrar (tek seferlik / her hafta).
- **Çakışma:** Aynı gün ve saat aralığında aynı mekân veya aynı antrenörde iptal edilmemiş başka ders varsa kayıt engellenir ve çakışan ders gösterilir.
- **İptal** neden ister; "Velileri bilgilendir" seçeneği bildirim önizlemesi oluşturur (OLB-IL-03, gerçek gönderim D2).
- **Telafi** iptal edilen dersten açılır, aynı grup için yeni tarih seçilir ve "telafi" olarak işaretlenir. Telafi hakkının kime ve kaç kez verileceği (OLB-AN-05) ürün kuralı olarak açık.
- **Tatil:** Tekrarlayan dersler resmî tatilde atlanır (tasarım varsayımı). Tatil takvimi kaynağı açık soru.
- D1'de takvim tek hafta içerir; diğer haftalar demo dışıdır. Ay görünümü ve antrenörün yetkili ders eklemesi D2'de.

## 6. Finans (OLB-FN-01, OLB-FN-02, CLUB-FIN-02)

- **Ödeme ilkesi:** Veli aidatı yalnız **Olleyy üzerinden online** öder (D2 veli ekranı, maket). Müşteriye **tesiste ödeme seçeneği sunulmaz.**
- **İç kayıt:** Kulübün kendi muhasebesi için havale/nakit/diğer kaydı. Olleyy tahsilatı veya komisyonu değildir. Tutar 1 ile kalan bakiye arasında olmalı; kısmi tutar kalan bakiyeyi açık bırakır.
- **Otomatik aidat:** Her ayın seçilen gününde (1, 5 veya 15) gruplu aktif sporculara grup ücreti kadar tahakkuk. Grupsuz ve pasif sporcu dahil edilmez. **Aynı sporcu ve dönem için ikinci tahakkuk oluşmamalı** (tekilleştirme). Kural değişikliği yalnız sonraki dönemleri etkiler.
- Ay ortasında katılan sporcu için kıstelyevm (oransal aidat) yapılıp yapılmayacağı **açık karar**. Tasarımda ilk tahakkuk sonraki dönem başındadır.
- **Bilgi fişi** resmî belge değildir ("Resmî belge değildir" ibaresi). E-arşiv/e-fatura gerekip gerekmediği finans uzmanının kararı.
- Online ödeme sonucu ödeme sağlayıcısından doğrulanmadan "ödendi" yazılmamalı. Aynı ödeme iki kez işlenmemeli.
- Toplu iç kayıt, ek ücret, düzenli gider, personel ödemeleri ve finans raporları D2'de.

## 7. Bildirim ve iletişim

D1'de hiçbir yerde gerçek SMS, e-posta veya push yoktur. Davet, ret bilgisi ve ders iptali yalnız "hazırlandı / önizleme" olarak gösterilir. Kanal, şablon ve tercih ekranları D2 İletişim modülündedir.

## 8. Açık kararlar (ürün sahibi / CTO)

1. Marka: resmî renk kodları, logo dosyası ve font (şu an olleyy.com'dan örneklenen geçici değerler).
2. Mevcut Olleyy Business menüsüne "Kulüp Yönetimi" nasıl eklenecek? Mevcut panelden ekran görüntüsü gerekiyor.
3. Tekrar başvuru eşleştirme kuralı (ad + doğum tarihi yeterli mi, veli iletişimi de mi?).
4. Zorunlu belge türleri kulüp ayarı mı olacak?
5. Transfer ve ay ortası kayıtta aidatın hangi tarihten değişeceği.
6. Telafi hakkı kuralı ve tatil takvimi kaynağı.
7. Aktif sporcu paket sınırı (Professional: 500, örnek) dolunca davranış: onay engeli mi, uyarıyla devam mı, paket yükseltme önerisi mi?
8. Talep edilen grup doluyken onay: sporcu grupsuz mu açılır, onay mı ertelenir? (Prototip grupsuz açar; bekleme listesi yok.)
9. Yaş aralığı dışındaki gruba atama: engel mi, gerekçeli izin mi?
10. Kesin eşleşmede "mevcut karta bağla" sonrası veli iletişim bilgisindeki farkın nasıl ele alınacağı.

## 9. Prototipin teknik notu

- Dosyalar: `index.html` (giriş), `styles.css` (token ve bileşenler), `data.js` ve `d2-data.js` (kurgusal veri seti), `app.js` (yönetici ekranları), `coach.js` (antrenör), `parent.js` (veli), `admin-d2.js` (yönetici D2 modülleri). Harici kütüphane yok.
- Bu dosyalar mimari öneri değildir. Üretim uygulaması kendi teknolojisiyle baştan yazılmalıdır.


## 10. Antrenör: yoklama (OLB-AN-01…03)

- Yoklama ders gününde açılır (demo yalnız bugünün derslerini açar). İptal edilmiş dersin yoklaması alınmaz.
- **Başlatma:** "Hepsini katıldı ile başlat" (önerilen, hızlı) veya "Boş başlat". Velinin "gelemeyecek" bildirimi olan sporcu **mazeretli** ve notuyla hazır gelir.
- Üç durum: **Katıldı / Gelmedi / Mazeretli**. Mazeretli için not isteğe bağlı.
- İşaretlenmemiş sporcu varken kayıt düğmesi kapalıdır ve sayısı gösterilir.
- **Tekil kayıt:** Aynı ders ve tarih için tek yoklama kaydı olur; ikinci kez kaydetmek düzeltme sayılır.
- **Düzeltme:** Kaydedilmiş yoklamada değişiklik gerekçe ister; her değişiklik eski/yeni durum, gerekçe, kişi ve zamanla saklanır, yönetici sporcu kartında "düzeltildi" notunu görür.
- Kaydedilen "Gelmedi" kayıtları, kulübün devamsızlık bildirimi açıksa ve veli tercihi izin veriyorsa veliye bildirim üretir (demo: yalnız metin).
- Antrenör kendi gruplarına ders ekleyebilir, saat değiştirebilir, iptal edebilir ve telafi planlayabilir. Çakışma kuralı yöneticiyle aynıdır (aynı mekân veya aynı antrenör).

## 11. Veli (OLB-VL-01…06)

- **Davet:** Yönetici onayıyla veli daveti oluşur. Veli telefonuna gelen kodla daveti kabul eder (demo: herhangi 6 rakam). "Bu çocuk benim değil" kulübe bildirim olarak düşer ve hiçbir sporcu verisi gösterilmez.
- **Çocuk seçici:** Birden fazla çocukta üstte gösterilir. Ana sayfa, program, yoklama ve ödemeler yalnız seçili çocuğun verisidir. Diğer çocuğun açık borcu yalnız "Ece için de açık ödeme var" ipucuyla belirtilir, tutarı gösterilmez.
- **Program:** Haftalık dersler; iptal, yeni saat ve telafi etiketlenir. Veli bir ders için "gelemeyecek" bildirebilir (neden: hastalık, okul etkinliği, aile programı, diğer).
- **Yoklama geçmişi:** Tarih, grup, antrenör, durum ve mazeret notu. Veli yoklamayı değiştiremez; yanlış kayıt için kulübe yazar.
- **Mesajlar:** Veli–kulüp iki yönlü yazışma (konu + çocuk). Kulüp yanıtları "yeni yanıt" olarak işaretlenir. Duyurular okununca okundu sayılır (yöneticinin okunma takibine yansır).
- **Bildirim tercihleri:** Devamsızlık, ders değişikliği, dönem yenileme, doğum günü (opt-in) ve kanal (uygulama, e-posta, SMS). Kulüp bir bildirimi kapattıysa velide pasif görünür.

## 12. Olleyy ile online ödeme (CLUB-PAY-01)

- Tutar, seçili çocuğun dönem kalanıdır (aidat + ek ücret kalemleri − ödenen). Prototipte kalanın tamamı ödenir; kısmi online ödeme açık karar.
- Prototip kart bilgisi **istemez**. Üründe kart bilgisi Olleyy'nin ödeme sağlayıcısının güvenli sayfasında girilir; Olleyy veya kulüp kart verisi saklamaz.
- **Sonuçlar:** Başarılı (borç kapanır, kanal "Olleyy online", işlem no), Başarısız (borç değişmez, "tekrar dene" ve "kulübe yaz"), Vazgeç (işlem yok). Her deneme yöneticinin Finans ekranında "Olleyy online ödemeleri" listesinde görünür.
- Ödeme "başarılı" ancak ödeme sağlayıcısından doğrulama geldikten sonra yazılmalı; aynı borç iki kez tahsil edilmemeli (tekilleştirme, idempotency).
- **Tesiste ödeme seçeneği müşteriye sunulmaz.** Kulübün kendi tahsilatları yalnız yönetici tarafında "iç kayıt"tır.

## 13. Yönetici D2 eklemeleri

- **Personel ve yetki (OLB-PE-01…04):** Roller: Kulüp yöneticisi, Şube sorumlusu, Muhasebe, Antrenör. Yetki matrisi rol bazlıdır; yönetici sütunu kilitlidir ve kulübün en az bir yöneticisi kalmalıdır. Şube erişimi kişi bazlıdır.
- **İzin:** Antrenör talep eder, yönetici onaylar/reddeder; etkilenen ders sayısı gösterilir. İzinli günlere yedek antrenör atama akışı **açık karar**.
- **Görev:** Başlık, atanan, son tarih, durum (açık / devam / tamam). Gecikme rozeti.
- **Personel ödemeleri (OLB-FN-05):** Maaş − avans + prim = net; "ödendi" yalnız iç kayıttır. Avans maaştan büyük olamaz.
- **Duyuru (OLB-IL-01, -05):** Alıcı (veliler / antrenörler), grup, kanal (en az bir). Alıcı sayısı önizlenir. Okunma oranı ve kişi listesi.
- **Otomatik bildirimler (OLB-IL-02…04, -06):** Aç/kapat ve kanal; en az bir kanal açık kalır. Doğum günü yalnız velinin opt-in verdiği çocuklar için.
- **Raporlar (OLB-AN-06, OLB-FN-06, CLUB-RPT-01):** Devamsızlık (tarih, grup, sporcu), aidat tahsilat (online / iç kayıt), gelir–gider (resmî muhasebe değildir), grup ve ders doluluğu. Excel/PDF yalnız önizleme.
- **Finans ekleri:** Ek ücret (OLB-FN-03) sporcunun dönem borcuna kalem olarak eklenir. Düzenli gider şablonları (OLB-FN-04) etkin/pasif. Toplu iç kayıt (CLUB-FIN-02) seçilen sporcuların kalanını kapatır. Gecikme hatırlatması açık bakiyeli velilere örnek metinle hazırlanır.
- **Elle dönem aidatı:** Gruba ay ortasında atanan sporcu için "bu dönem aidatı oluştur". Aynı dönem için ikinci aidat oluşmaz.
- **Ay görünümü:** Haftalık şablondan üretilir; iptal ve telafi yalnız işlendiği haftada.

## 14. D2 açık kararları

8. Yoklama hangi aralıkta düzeltilebilir (ör. 7 gün)? Antrenör mü, yalnız yönetici mi?
9. Devamsızlık bildirimi ne zaman gider: yoklama kaydında mı, ders bitiminde mi?
10. Veli kısmi online ödeme yapabilir mi? Ek ücretler ayrı ödenebilir mi?
11. İzinli antrenörün dersleri için yedek atama veya otomatik iptal.
12. Ay ortası kayıtta oransal aidat.
13. Aynı kişinin hem veli hem antrenör olması durumunda rol geçişi.
14. Gecikme hatırlatmasının sıklığı ve otomatik mi elle mi olacağı.


---

# D3 · Rezervasyon tesisi Loyalty (LOY-01…08)

Loyalty yalnız **rezervasyon tesisi** paneline eklenir. Spor okulu (kulüp) panelinde Loyalty menüsü yoktur; çocuk, veli ve aidat verisi loyalty alanına taşınmaz. Garantili maç ve katılımcı tahsilatı yoktur (LOY-14 kapsam dışı).

## 15. Roller ve demo verisi

- **Tesis yöneticisi (Tolga Er)** · Demo Arena Spor Tesisleri: Halı Saha 1 (kapalı), Halı Saha 2 (açık), Padel Kort 1. İkinci ve üçüncü tesis (Demo Kuzey Halı Saha, Demo Sahil Padel) yalnız "yanlış tesis" durumunu göstermek içindir ve programı yoktur.
- **Müşteri Kaan Yılmaz:** 4/5 damga, Kasım'da süresi dolmuş bir kupon, bugün 20:00 onaylı rezervasyon (kritik B akışının başlangıcı), bir iptal ve bir padel rezervasyonu.
- **Müşteri Can Ural:** Bu ay 2 ödül kullandı (aylık sınır dolu), aktif bir kuponu var; geçmişinde bir gelmedi (no-show) ve iade ile geri alınan bir damga var.
- Programlar: **lp1** "5 tamamlanan rezervasyonda sonraki rezervasyona %20 indirim" (aktif, sürüm 2; program adı şartı açıkça söyler, "bedava maç" izlenimi vermez), **lp2** "Gündüz padel kuponu" (bütçe doldu), **lp3** "Yaz akşam kampanyası" (sona erdi).
- Rol geçişi demo çubuğundan yapılır; tüm roller aynı veri setini kullanır.

## 16. Örnek değerler: tek yerde

Eşik (5), ödül (%20, en fazla ₺600), kupon süresi (30 gün), aylık kullanım sınırı (2), dönem bütçesi (₺15.000) ve saatlik saha ücretleri (₺2.400 / ₺2.000 / ₺1.200 …) **onaylı ticari karar değildir**. Hepsi `prototype/loyalty-data.js` başındaki `LOY_EXAMPLE` bloğundadır. Ürün sahibinin fiyat çalışması geldiğinde yalnız bu blok değiştirilir; ekranlar bu değerlerden üretilir. Arayüzde ilgili alanlar "ÖRNEK DEĞER" etiketi taşır.

## 17. Kazanım kuralı (LOY-01)

- Damga **yalnız** şu koşullar birlikte sağlanınca verilir (kontrol sırası; ilk sağlanmayan koşul neden olarak gösterilir):
  1. Program **aktif** (duraklatılmış, bütçesi dolmuş, sona ermiş veya taslak değil)
  2. Rezervasyon programın tesisinde
  3. **Rezervasyon tarihi** program başlangıcı ile bitişi arasında (iki uç dahil)
  4. Saha programın kapsamında
  5. **Gün ve saat:** rezervasyonun günü programın günlerinden biri, başlangıcı programın başlangıç saatinden önce değil, bitişi bitiş saatinden sonra değil (örnek: hafta içi 10:00–16:00 programında 15:00–16:00 sayılır, 16:00–17:00 sayılmaz). Başlangıç saati bitişten büyükse aralık gece yarısını aşar (22:00–02:00).
  6. Ödeme **Olleyy ile online** yapılmış ve doğrulanmış
  7. Tesis rezervasyonu **Tamamlandı** olarak işaretlemiş
- Gün/saat koşulu serbest metin değil, yapılandırılmış alandır (günler + başlangıç/bitiş saati). Ekranlardaki metin bu alandan üretilir; simülasyon aynı alanı kontrol eder.
- Aynı tesiste birden fazla aktif program varsa her biri ayrı değerlendirilir; damga ve kupon kendi programına yazılır (ör. padel gündüz kuponu halı saha ilerlemesini etkilemez).
- Müsaitlik ve özet ekranı aynı kuralı "önizleme" olarak çalıştırır ve damga verilmeyecekse nedenini yazar.
- **Tamamlandı** işareti tesis tarafındadır (prototipte Rezervasyonlar ekranı; müşteri tarafında yalnız demo amaçlı "Demo: maç oynandı" düğmesi vardır, üründe yoktur).
- Aynı rezervasyon bir kez sayılır (tekilleştirme). Tekrar işaretleme yeni damga üretmez.
- Eşiğe ulaşınca kupon verilir, ilerleme 0'dan başlar. Kupon, verildiği sürümün **tam şartlarını** taşır: sahalar, gün/saat, ödül, üst sınır, aylık sınır, süre.
- **Sayılmayanlar:** iptal, gelmedi (no-show), iade edilen rezervasyon, online ödemesi doğrulanmayan rezervasyon, kapsam dışı saha (ör. padel). Bunlar geçmişte "Damga yok" satırıyla ve nedeniyle görünür.

## 18. İptal, gelmedi, iade ve geri alma (LOY-06, LOY-03)

| Olay | Damga | Kullanılan kupon |
|---|---|---|
| Müşteri iptali (oynanmadan) | Verilmez | Geri yüklenir (süresi dolmadıysa) |
| Gelmedi (tesis işaretler) | Verilmez | Geri yüklenir |
| Tamamlanmış rezervasyonun iadesi | Geri alınır | Geri yüklenir |
| İade edilen rezervasyon kupon kazandırmıştı, kupon kullanılmadı | Kupon **geri alınır**; ilerleme aşağıdaki kurala göre yeniden hesaplanır | — |
| İade edilen rezervasyon kupon kazandırmıştı, kupon kullanıldı | Geri alınmaz, ilerleme değişmez | **Açık karar** (§22 madde 16) |
| İade edilen rezervasyon kupon kazandırmıştı, kuponun süresi dolmuştu | Geri alınacak bir şey yok, ilerleme değişmez | — |

**Kupon kazandıran rezervasyonun iadesi (CTO #10, 2. kontrol).** Amaç: geçerli damga sayısı ne artar ne kaybolur.

1. Kuponun verildiği sürümün eşiği T₀ ise, o döngüden **T₀ − 1** geçerli damga kalır (iade edilen rezervasyon düşer).
2. Kupondan sonra kazanılmış damgalar (şu anki ilerleme) korunur ve buna eklenir: yeni ilerleme = (T₀ − 1) + sonraki damgalar.
3. Eşik sonradan değiştiyse güncel eşikle gösterilir. Örnek: sürüm 2 (eşik 5) kuponu, sonra sürüm 3 (eşik 10), iade → **4/10**. 9/10 olmaz.
4. Toplam güncel eşiği doldurursa (örnek: 4 + 1 = 5/5) ve program aktifse, kupon **eşiği tamamlayan en son geçerli rezervasyona** yeniden verilir ve ilerleme kalan fazlaya iner. Ödül sayısı artmaz: biri geri alınır, biri verilir. O rezervasyon da iade edilirse aynı kural tekrar işler.
5. Program aktif değilse (duraklatılmış, bütçe dolu, bitmiş) ödül verilmez, damgalar korunur (ilerleme eşiği gösterebilir). Program yeniden aktif olunca sonraki tamamlanan rezervasyonda ödül verilir ve eşiği aşan damga sonraki döngüye taşınır.
6. İade hareketi, kaynak kazanımın sürümüyle (kuponun verildiği sürüm, yoksa damganın sürümü) kaydedilir. Aynı rezervasyon ikinci kez iade edilemez; aynı olay için ikinci ödül oluşmaz.
7. Normal damganın iadesinde (kupon kazandırmamış) ilerleme 1 düşer. İlerleme 0'sa (damga önceki döngüde kalmış) prototip 0'da bırakır: açık karar §22 madde 27.

Bu, prototip simülasyonudur. Üründe ledger, olay kaydı ve iade mantığını yazılım ekibi tasarlar.

- Hiçbir bakiye elle değiştirilemez; düzeltme yalnız rezervasyon durumunun değişmesiyle olur. Hareket geçmişi salt okunurdur.
- Üründe olay ve işlem kaydı, denetim izi ve ledger modelini yazılım ekibi tasarlar; prototipteki geçmiş yalnız görsel akıştır.

## 19. Checkout'ta avantaj seçimi (LOY-05, LOY-04)

- Rezervasyon özetinde müşterinin kuponları **kullanılabilir** ve **kullanılamayan** diye ayrılır. Kullanılabilir ilk kupon önceden seçilidir; müşteri "Avantaj kullanmadan devam et" diyebilir, kupon saklanır.
- Kupon kontrolü programın **bugünkü** kuralına değil, kuponun **verildiği sürümün** şartlarına bakar.
- Kullanılamama nedenleri (öncelik sırasıyla): kullanıldı, geri alındı, **süresi doldu** (rezervasyon tarihi son kullanım tarihinden sonra), başka rezervasyona ayrıldı, **yanlış tesis**, **kapsam dışı saha**, **gün/saat dışında**, **aylık sınır doldu**.
- **Aylık sınır** rezervasyonun **tarihinin ayına** göre sayılır (bugünün ayına göre değil). Sayım kayıtlardan yapılır: kuponla ödenmiş ve iptal/iade/gelmedi olmamış rezervasyonlar. İptal, iade ve gelmedi o ayın hakkını geri verir. Sınır tüm programların kuponları için birlikte sayılır (açık karar, §22 madde 23).
- Program duraklatılmış, sona ermiş veya bütçesi dolmuş olsa da **verilmiş kupon silinmez**; müşteriye "verilmiş kuponunuz geçerli" notu gösterilir. Bu, bütçenin aşılabileceği anlamına gelir; açık karar (§22 madde 24).
- İndirim: yüzde × saha ücreti, üst sınırla kesilir (örnek: ₺2.400 × %20 = ₺480).
- "Olleyy ile online öde" adımına geçince kupon **ayrılır**. Ödeme başarılı → **kullanıldı**, tesis bütçesinden düşer, aylık sayaç artar. Ödeme başarısız veya vazgeç → kupon **geri yüklenir**, rezervasyon oluşmaz, saat tutulmaz.
- Ödeme ekranı kart bilgisi istemez. **Tesiste ödeme seçeneği yoktur.** Cüzdan, bakiye, para çekme veya transfer yoktur; yeni komisyon veya ücret kalemi yoktur.
- Saat, ödeme adımına geçerken yeniden kontrol edilir; dolmuşsa müşteri saat seçimine döner.

## 20. Tesis program yönetimi ve rapor (LOY-02, LOY-07)

- **Program alanları:** ad, ödül tipi (ziyaret/damga kartı veya tek kupon), eşik, indirim türü ve değeri, üst sınır, kupon süresi, geçerli sahalar (en az biri zorunlu), geçerli gün/saat, aylık kullanım sınırı, bütçe, sponsor, başlangıç ve bitiş (bitiş başlangıçtan sonra).
- **Durumlar:** Taslak → Aktif ⇄ Duraklatıldı → Sona erdi. Bütçe dolunca durum **Bütçe doldu** olur ve yeni damga/ödül verilmez; bütçe artırılınca yeniden aktif olur. Sona eren program yeniden başlatılamaz, kopyası oluşturulabilir.
- **Kural değişikliği:** her kayıt yeni sürüm üretir ve sürümün tam şart kopyası saklanır. Yeni sürüm yalnız **yeni kazanımları** etkiler. Verilmiş kuponlar verildiği sürümün şartlarıyla geçerli kalır (örnek: kapsam h1+h2'den yalnız h2'ye daraltılınca, eski kupon h1'de kullanılabilir; yeni kupon yalnız h2'de). Başlamış ilerleme korunur ve yeni eşiğe göre sayılır. Program detayında her sürümün şartları ve o sürümle geçerli aktif kupon sayısı görünür; müşteri kuponda "sürüm N şartları" notunu görür.
- **Bütçe:** kullanılan indirim tutarı bütçeden düşer, iptal/iade/gelmedi ile geri eklenir; başarısız veya vazgeçilen ödeme bütçeyi değiştirmez. Harcama bütçeye ulaşınca program "Bütçe doldu" olur. Program ekranı ayrıca kullanılmamış kuponların en fazla tutarını gösterir.
- Duraklatma ve sonlandırma onay penceresi ister ve sonuçlarını açıkça söyler.
- **Sponsor:** Bu dilimde indirimi tesis karşılar. Olleyy sponsorluğu ayrı ticari karardır.
- **Rapor:** aylık rezervasyon, tamamlanan, damga, ödül, kullanım, gelmedi/iptal-iade, toplam indirim; program bütçeleri; türe göre süzülebilen salt okunur hareket geçmişi. CSV yalnız tasarım.
- **Veri kapsamı:** yalnız bu tesise ait rezervasyon ve müşteri; telefon maskeli, sadakat için ek kişisel veri istenmez.
- Mevcut Olleyy ekranları (Takvim, Kampanyalar, Sahalar ve Fiyatlar, Tesis Ayarları) menüde "mevcut" etiketiyle durur ve bu prototipte değişmez. Rezervasyonlar ekranına yalnız "Loyalty etkisi" sütunu ve tamamlandı / gelmedi / iade işaretlerinin sadakat sonucu eklenir.

## 21. Müşteri tarafı ve tekrar rezervasyon (LOY-04, LOY-08)

- Mevcut keşif → tesis detay → müsaitlik → özet → ödeme sırası korunur. Keşifte programı olan tesise "★ program adı" rozeti eklenir; tesis detayında program kartı (damga ilerlemesi) ve koşullar listesi görünür.
- Müsaitlik ekranında seçilen sahanın programa dahil olup olmadığı yazılır.
- **Avantajlarım:** kullanılabilir kuponlar (tesis, kapsam, üst sınır, son kullanım), kazanım ve kullanım geçmişi, geçmiş kuponlar, programlarım.
- **Tekrar rezervasyon:** Geçmiş rezervasyondan veya Favoriler'den başlatılır. Aynı tesis ve saha seçili gelir, bu haftanın aynı günü ve saati boşsa önerilir. Müşteri müsaitliği ve **güncel fiyatı** yeniden görür ve onaylar; **otomatik ödeme yapılmaz**.
- Müşteri arayüzü duyarlıdır: masaüstünde üst menü ve iki sütun, 860px altında alt menü ve tek sütun.

## 22. D3 açık kararları

(CTO #10 revizyonu ile 23–26, ikinci kontrolüyle 27–29 eklendi.)

15. Gerçek eşik, oran, üst sınır, süre, aylık sınır ve bütçe değerleri (ürün sahibinin fiyat çalışması).
16. İade edilen rezervasyonla kazanılmış ve **kullanılmış** kupon: geri alınmaz mı, sonraki ödülden mi düşülür?
17. Kampanya indirimi ile sadakat kuponu aynı rezervasyonda birleşebilir mi?
18. Müşteri iptalinde kuponun geri yüklenmesi tesisin iptal süresine bağlı mı?
19. Kural değişikliğinde müşteriye bildirim gidip gitmeyeceği ve metni.
20. Bütçe azaldığında (ör. %80) tesise uyarı gönderilmesi.
21. Kuponun yalnız bir sahada mı yoksa tesisin tüm sahalarında mı geçerli olacağının varsayılanı.
22. "Tamamlandı" işaretinin elle mi, rezervasyon bitişinden belirli süre sonra otomatik mi olacağı.
23. Aylık kullanım sınırı programa göre mi, kullanıcının tüm kuponları için mi sayılır? (Prototip: tümü birlikte.)
24. Bütçe dolunca veya program duraklatılınca/sona erince verilmiş kuponlar kullanılabilir mi? (Prototip: evet, bütçe aşılabilir; hak sessizce silinmez.)
25. Kupon bir sonraki sürümde tamamen kaldırılan bir sahada kullanılabilir mi? (Prototip: verildiği sürüme göre evet.)
26. Gece yarısını aşan rezervasyonun (23:30–00:30) hangi günün kuralına sayılacağı.
27. Önceki döngüye ait (kuponu zaten verilmiş) bir damganın iadesi: sonraki ilerlemeden mi düşülür, yok mu sayılır? (Prototip: varsa ilerlemeden 1 düşer, 0'sa değişmez.)
28. Kupon kazandıran rezervasyonun iadesinden sonra eşik yine doluyorsa: kupon hemen yeniden mi verilir, bir sonraki tamamlanan rezervasyona mı bırakılır? Yeniden verilen kuponun süresi baştan mı başlar? (Prototip: hemen, son geçerli rezervasyona, güncel sürüm şartlarıyla ve yeni süreyle.)
29. Program aktif değilken iade sonrası eşik doluyorsa ödülün ne zaman verileceği. (Prototip: program aktif olunca sonraki tamamlanan rezervasyonda.)

# D4 · Normal rezervasyon çevresinde sosyal bağlılık (LOY-09…12)

> **Kapsam onayı bekliyor.** Master plan D4'ü CTO/CEO kapsam onayına bağlıyor. Bu taslak ürün sahibinin isteğiyle onaydan önce hazırlandı; onayla birlikte değişebilir. LOY-13 (ilan/moderasyon), LOY-15 (görev/seviye) ve LOY-16 (referral teşviki) eklenmedi.

Kod: `prototype/social.js` (veri, ekranlar, eylemler). Müşteri ekranlarına `loyalty-customer.js` içindeki kancalarla bağlanır (`OP.mHooks`, `OP.mRoutes`). Örnek değerler tek yerde: `OP.SOC_EXAMPLE` (grup üye sınırı 30, hatırlatma sıklığı 12 saat, ad uzunlukları).

## 23. Temel ilke

- Etkinlik **her zaman kullanıcının kendi, ödenmiş Olleyy rezervasyonuna** bağlıdır. Rezervasyonsuz etkinlik yoktur.
- Rezervasyon ve ödeme rezervasyonu yapan kişiye aittir. Davetlilerden Olleyy üzerinden ücret alınmaz; kişi başı bedel, ödeme bölüşme yok.
- Olleyy oyuncu toplamaz, katılım sayısına göre hiçbir şeyi onaylamaz veya iptal etmez. Davet yalnız haber verme ve yanıt toplama aracıdır.
- Etkinliğin durumu rezervasyondan türetilir (CTO D4 kabul denetimi, §29a):
  - iptal/iade → **Rezervasyon iptal edildi / iade edildi**, etkinlik kapanır;
  - onaylı ve başlangıç (rezervasyon tarihi + saati) gelmedi → **Yaklaşıyor**;
  - onaylı ve başlangıç geldi → **Başladı · sonuç bekleniyor** (tarih geçse bile "Oynandı" denmez);
  - tesis tamamlandı işaretledi → **Oynandı**;
  - tesis gelmedi işaretledi → **Gelmedi · oynanmadı**;
  - tarih/saat/saha değişti → davetlilere değişiklik bilgisi.
- Çocuk hesabı, spor okulu sporcusu veya veli bilgisi bu alana hiçbir zaman girmez. Tesis davetli listesini görmez (yalnız rezervasyon sahibini görür).

## 24. Davet ve etkinlik (LOY-09)

| Ekran | Yol | Kim görür |
|---|---|---|
| Rezervasyon detayı → "Arkadaşlarını davet et" | `#/m/rezervasyon/:id` | Rezervasyon sahibi, yalnız ödenmiş, onaylı ve başlamamış rezervasyonda. Maç saati gelince düğme gizlenir, "davet kapandı" yazar |
| Ödeme sonucu → "Arkadaşlarını davet et" / "X grubunu davet et" | `#/m/sonuc` | Rezervasyon sahibi |
| Etkinlik | `#/m/etkinlik/:id` | Düzenleyen ve davetliler (çıkarılanlar hariç) |
| Davet linki açılışı | `#/m/davet/:token` | Linki açan Olleyy kullanıcısı |

- **Oluşturma:** ad zorunlu (1–60), not isteğe bağlı (140). Davet edilecekler: grup(lar) (yalnız **aktif** üyeler; daveti bekleyen grup üyeleri dahil edilmez) ve/veya tanıdık kişiler. Davet linki isteğe bağlı. Hiç kimse seçilmez ve link kapalıysa kaydedilmez.
- **Tanıdık kişi:** ortak aktif grup üyesi veya daha önce aynı etkinlikte bulunduğu kişi. Rehber, telefon numarası veya arama yok.
- **Durumlar:** Yanıt bekleniyor / Katılıyor / Katılmıyor / Çıkarıldı. Davetli yanıtını maç başlayana kadar değiştirir; başlangıç anında (ör. 20:00 maçında tam 20:00) yanıt, davet, link ve hatırlatma kapanır. Düzenleyen her zaman "Katılıyor" sayılır.
- **Düzenleyen araçları:** kişi/grup ekle (zaten davetli olanlar seçilemez), davetten çıkar, yanıt vermeyenlere hatırlat (en sık 12 saatte bir, örnek), davet linkini kopyala/kapat/yenile. Linki kapatmak eski linki geçersiz yapar.
- **Görünürlük:** etkinlik yalnız davet edilenlere görünür; yanıtlar düzenleyene ve davetlilere görünür. Herkese açık etkinlik yok.
- **Hata/kenar durumları:** geçmiş veya iptal rezervasyona davet oluşturulamaz; aynı rezervasyona ikinci etkinlik açılmaz (mevcut olana gider); bulunamayan link, kapatılmış link, iptal edilmiş veya geçmiş etkinlik, kendi etkinliği, zaten davetli, çıkarılmış kişi için ayrı ekranlar.
- **Değişiklik:** tesis rezervasyonun saatini/sahasını değiştirirse etkinlik ilk anlık görüntüyle karşılaştırılır ve uyarı gösterilir. Prototipte bunu tetiklemek için düzenleyen ekranında "Demo: tesis rezervasyon saatini değiştirdi" düğmesi var; üründe bu olay tesis tarafından gelir.

## 25. Kalıcı gruplar (LOY-10)

- **Yollar:** `#/m/gruplar` (bekleyen davetler, gruplarım, düzenlediğim ve davet edildiğim etkinlikler), `#/m/grup/:id`.
- **Oluşturma:** ad 3–40 karakter, aynı sahibin gruplarında büyük/küçük harf (Türkçe) farkı gözetmeden tekil; spor: Halı saha / Padel / Karışık. Eklenen kişiler **davet alır ve kabul edene kadar üye sayılmaz**.
- **Roller:** sahip (bir tane) ve üye. Sahip üye davet eder, çıkarır, daveti geri alır, sahipliği devreder, grup linkini kapatır/yeniler, grubu siler. Sahip gruptan ayrılamaz; önce devretmeli veya silmeli. Üye gruptan ayrılır.
- **Grup linki:** linki açan kişi onay vererek katılır. Sınır (30, örnek) katılma anında yeniden kontrol edilir; doluysa katılamaz. Gruptan **çıkarılan** kişi eski veya yeni linkle geri dönemez, sahibin yeniden davet etmesi gerekir. **Ayrılan** veya daveti **reddeden** kişi geçerli linkle yeniden katılabilir.
- **Silme:** üyeler gruptan çıkar; rezervasyonlar ve mevcut etkinlik davetleri etkilenmez.
- **Erişim:** grup yalnız aktif üyelerine görünür; davetli kişi yalnız katıl/reddet ekranını görür (üye listesi ve kişi bağlantısı yok). Reddeden, ayrılan, çıkarılan ve yabancı "erişiminiz yok" görür; eski rota veya eski ekrandan yapılan işlem (tekrar rezervasyon, üye davet, link kapat/yenile, sahiplik) sunucu tarafında da reddedilir. Grup linki önizlemesi üye listesi göstermez.

## 26. Grupla tekrar rezervasyon (LOY-10, LOY-08 ile bağlantılı)

- Grup sayfasında "Bu grupla tekrar rezervasyon": grubun son **tamamlanmış** etkinliğinin sahası ve saati, haftanın aynı gününe önerilir (dolu ise kullanıcı başka saat seçer). Normal rezervasyon akışı ve "Olleyy ile online öde" aynen kullanılır.
- Ödeme başarılı olunca sonuç ekranında "X grubunu davet et" çıkar. **Davet otomatik gönderilmez**; kullanıcı onaylayınca gider.

## 27. Hatırlatma ve bildirim tercihleri (LOY-11)

Profil (`#/m/profil`) → Bildirim tercihleri: davet geldiğinde; rezervasyon değişince/iptal olunca; düzenlediğim etkinlikte yanıt vermeyenler için bana hatırlat; maç hatırlatması (1 gün önce / 2 saat önce / kapalı); kanal (uygulama bildirimi / e-posta / SMS). Örnek metin önizlemesi gösterilir. Gerçek bildirim gönderilmez.

## 28. Aktivite geçmişi ve görünürlük (LOY-12)

- **Doğrulanmış aktivite:** kullanıcının kendi, Olleyy ile ödenmiş ve tesisin tamamladığı rezervasyonları ("Doğrulandı · kendi rezervasyonu").
- **Davetli katılım:** başkasının rezervasyonunda "Katılıyorum" demiş ve **tesisin tamamlandı işaretlediği** etkinlikler; kendi beyanıdır ("Davetli · kendi beyanı"), doğrulanmış sayılmaz. Gelmedi, iptal ve iade edilen rezervasyonlar hiç sayılmaz; başlamış ama sonucu gelmemiş oyunlar "sonuç bekliyor" olarak ayrıca belirtilir.
- **Görünürlük:** "Yalnız ben" (varsayılan) veya "Ortak gruplarımdaki kişiler". İkincisinde ortak gruptakiler yalnız özet görür (tamamlanan rezervasyon sayısı, sporlar, davetli katılım sayısı); tesis adı, saat ve ödeme bilgisi görünmez. Herkese açık profil ve kişi arama yok.
- Başka kişinin profili (`#/m/kisi/:id`) yalnız tanıdık kişiler için açılır; ad her zaman görünür, aktivite o kişinin tercihine göre.

## 29. D4 açık kararları

30. D4 kapsamının kendisi: CTO/CEO onayı (bu taslak onaydan önce hazırlandı).
31. Olleyy hesabı olmayan kişiye davet linki gönderilebilir mi? (Prototip: linki açan Olleyy kullanıcısı varsayıldı; kayıt/giriş akışı tasarlanmadı.)
32. Grup üye sınırı ve hatırlatma sıklığı (örnek: 30 üye, 12 saat).
33. Davetli yanıtının son değiştirme zamanı (prototip: maç başlayana kadar).
34. Tesis rezervasyonu değiştirdiğinde davetli yanıtları sıfırlansın mı? (Prototip: korunur, uyarı gösterilir.)
35. Aktivite görünürlüğünde "herkese açık" seçeneği olacak mı (ve LOY-13 ile ilişkisi).
36. Davet bildirimi kanalı: davetlinin tercihi mi, düzenleyenin seçimi mi? (Prototip: davetlinin tercihi.)
37. Grup silindiğinde geçmiş etkinliklerde grup adı gösterilsin mi? (Prototip: "Silinmiş grup".)
38. Gruptan çıkarılan kişinin yeniden davet edilmesi: sahip istediği zaman yeniden davet edebilir mi, bekleme süresi veya çıkarılana bildirim olacak mı? (Prototip: sahip yeniden davet edebilir; çıkarılan linkle dönemez.)
39. Tesis sonuç işaretlemezse "Başladı · sonuç bekleniyor" ne kadar sürer, otomatik "Oynandı" olur mu? (Prototip: tesis işaretleyene kadar bekler, aktiviteye sayılmaz.)
40. Hatırlatma 12 saat kuralı etkinlik başına mı, davetli başına mı? (Prototip: etkinlik başına, son hatırlatmanın zaman damgasından itibaren 12 saat.)

## 29a. CTO D4 kabul denetimi düzeltmeleri (PR #11)

| # | Sorun | Kural |
|---|---|---|
| R1 | Daveti reddeden eski grup rotasından üye listesini görüyordu; çıkarılan/ayrılan eski ekrandan işlem yapabiliyordu | Grup içeriği yalnız aktif üyeye; davetliye sınırlı davet özeti. Tüm grup eylemleri rol/üyelik kontrolü yapar |
| R2 | Kapasite katılma anında kontrol edilmiyordu; çıkarılan linkle sessizce geri dönüyordu | Katılma ve davet anında 30 sınırı; çıkarılan için yeniden davet şartı |
| R3 | Durum yalnız tarihe bakıyordu; gelmedi "Oynandı" görünüyordu; hatırlatma "aynı gün" ile kısıtlanıyordu | Tarih + saat; Başladı/Oynandı/Gelmedi ayrımı; aktivite yalnız tamamlanan; hatırlatma 12 saat zaman damgasıyla |

| R5-A | Etkinlik son onayı rezervasyonun sahibine bakmıyordu | Son onayda birlikte denetlenir: rezervasyon var, sizin, Olleyy ile ödenmiş, onaylı, başlamamış ve henüz etkinliği yok. Biri tutmazsa pencere kapanır, neden yazar |
| R5-B | Davet penceresi açıkken grup üyeliği değişirse eski seçimle tüm üyelere davet gidebiliyordu; silinen grup hata veriyordu | Son onayda (etkinlik oluşturma ve davet ekleme) her seçili grup yeniden doğrulanır: grup var ve siz hâlâ aktif üyesiniz; kişi hâlâ tanıdık. Geçersiz seçim varsa hiçbir şey kaydedilmez, "Seçiminiz artık güncel değil" yazar. Reddet yalnız davetli, ayrıl yalnız aktif üye; sil, devret ve çıkar yalnız sahip; çıkar yalnız aktif üye veya bekleyen davete; devir yalnız aktif üyeye. Silinmiş grup hata vermez |
| R5-C | Saat geçince "Davet oluştur" görünüyor, basınca reddediliyordu | Rezervasyon detayı ve ödeme sonucu aynı kuralı kullanır: düğme yalnız davet açılabilirken görünür. Başlamış rezervasyonda "davet kapandı", ödenmemişte "ödeme tamamlanınca açılır" yazar; etkinliği olan rezervasyonda davet listesine gider |

Prototipte saat **demo saati** ile sürülür (`d.soc.demoNow`, varsayılan 28 Ara 16:00); etkinlik sayfasındaki "Demo saati" seçicisi başlamadan 1 dk önce, başlangıç anı ve maçtan sonra durumlarını gösterir. Üründe sunucu saati kullanılır.
