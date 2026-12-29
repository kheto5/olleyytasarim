# Tasarım QA Notları (D1–D3)

> Bu bir tasarım kabul kontrolüdür, üretim QA'sı değildir.

## 1. Tıklanarak doğrulanan yollar

Aşağıdaki yollar, prototip bir DOM ortamında (jsdom) betikle uçtan uca tıklandı. 50 kontrolün tamamı geçti; konsolda hata yok.

| # | Yol | Beklenen | Sonuç |
|---|---|---|---|
| 1 | Tüm ekran adresleri (20 adres + 4 sporcu sekmesi) | Her ekran içerikle açılır, bilinmeyen adres "ekran yok" boş durumuna düşer | Geçti |
| 2 | Arda Kaplan: İncelemeye al → Onayla → kart | Sporcu kartı "Sıradaki adım: gruba atama" ile açılır | Geçti |
| 3 | Kartta Gruba ata | Velinin talebi U11 Futbol önceden seçili; atama sonrası uyarı kalkar | Geçti |
| 4 | Lina Demirtaş: Onayla (eksik belge) | Onay kutusu işaretlenmeden ilerlemez | Geçti |
| 5 | Lina: Gruba ata | Dolu U12 Basketbol seçilemez | Geçti |
| 6 | Ece Arslan (tekrar) | Onay düğmesi kapalı; Reddet'te gerekçe hazır | Geçti |
| 7 | Yeni grup: boş kaydet → doldur → kaydet | Zorunlu alan hataları, sonra grup detayına geçiş | Geçti |
| 8 | Grup detayından transfer | Sporcu yeni gruba geçer | Geçti |
| 9 | Yeni ders: çakışan mekân | "Çakışma var, kaydedilemez" ve çakışan ders | Geçti |
| 10 | Yeni ders: boş saat | Ders takvime eklenir | Geçti |
| 11 | Ders iptal → telafi planla | İptal üstü çizili, telafi mavi | Geçti |
| 12 | Finans: kalan bakiyeden büyük tutar | Hata; geçerli kısmi tutarla kayıt | Geçti |
| 13 | Otomatik aidat kuralı kaydet | Kural metni güncellenir | Geçti |
| 14 | Sporcuyu pasife al | Gerekçe zorunlu, durum Pasif | Geçti |
| 15 | Veli formu: boş gönder → kayıtlı sporcuyla gönder → yine de gönder | Alan hataları, tekrar uyarısı, başarı ekranı | Geçti |
| 16 | Şube bağlamını değiştir, sonuçsuz arama | Listeler süzülür, "Sonuç bulunamadı" | Geçti |
| 17 | Demoyu sıfırla | Onay penceresi, veri ilk hâline döner | Geçti |

## 2. Görünüm kontrolü

- `screenshots/` içinde 1440px (16 görüntü) ve 390px (9 görüntü) var.
- Görüntüler, bu çalışma ortamında gerçek tarayıcı bulunmadığı için prototipin o anki ekranından **statik HTML/CSS çizimiyle** (WeasyPrint) üretildi. Gerçek tarayıcıda yazı tipi yumuşatma, seçim kutusu okları ve bazı hizalamalar küçük farklar gösterebilir. Davranış için prototipin kendisi esastır.
- Kontrol edilenler: 1440'ta taşma yok; 390'da tablolar kart listesine, takvim gün listesine döner, pencereler alttan açılır, alt menü görünür; Türkçe karakterler doğru.

## 3. Bilinen sınırlar

- D1'de 1280 ve 360px görüntü yoktu; D2'de 360px (antrenör ve veli) ve 1280px (özet) eklendi. Tüm ekranların 1280/360 kontrolü D5 birleşik QA'da yapılacak.
- Ders programında yalnız 28 Aralık 2026 – 3 Ocak 2027 haftası var; hafta okları bilgi bildirimi verir.
- Klavye: tüm eylemler düğme veya bağlantıdır, tablo satırları Enter ile açılır, pencere içinde Tab döngüsü ve Esc ile kapanma var. Ekran okuyucuyla ayrıca test edilmedi.
- Font dosyası gömülmedi; Nunito yüklü değilse sistem fontu görünür.


## 4. D2 tıklanarak doğrulanan yollar

D2 betiği 82 kontrolün tamamını geçti; D1 betiği (50 kontrol) D2 değişikliklerinden sonra da geçiyor. Konsolda hata yok.

| # | Yol | Sonuç |
|---|---|---|
| 1 | Yönetici D2 adresleri (personel 5 sekme, iletişim 3 sekme, raporlar 4 sekme, ayarlar, ay görünümü, yoklama geçmişi) | Geçti |
| 2 | **Kritik A akışı:** Arda onay → U11 atama → dönem aidatı → Antrenör Burak ders ekler → yoklama (Arda gelmedi) → düzeltme (gerekçeli) → Veli Nilay davet kabulü → program ve yoklama → ödeme başarısız (borç aynı) → vazgeç → başarılı → yönetici finans ve sporcu kartı | Geçti |
| 3 | Antrenör kısıtları: ders formunda yalnız kendi grupları, başka grubun yoklaması açılmaz, finans ve veli telefonu görünmez | Geçti |
| 4 | Yoklama kuralları: işaretlenmeyen varken kayıt kapalı, veli mazereti "mazeretli" hazır gelir | Geçti |
| 5 | Veli Ayşe: iki çocuk geçişi, her ekranda yalnız seçili çocuk, gelemeyecek bildirimi, mesaj yanıtı, yeni mesaj doğrulaması, tercih kaydı, başka velinin mesajı açılmaz | Geçti |
| 6 | Veli Hande: doğrulanmamış hesapta yalnız davet ekranı | Geçti |
| 7 | Antrenör izin talebi (doğrulama) → yönetici onayı; görev durumu | Geçti |
| 8 | Yetki matrisi kaydı, personel ekleme doğrulaması, görev atama, avans doğrulaması, ödendi işareti | Geçti |
| 9 | Duyuru oluşturma (alıcı önizlemesi), okunma listesi, veli mesajına yanıt, bildirim kanalı en az bir kuralı | Geçti |
| 10 | Devamsızlık raporu tarih ve grup filtresi | Geçti |
| 11 | Finans: ek ücret, toplu iç kayıt, gecikme hatırlatması, gider şablonu; mekân ekleme | Geçti |

## 5. D2 görünüm

- `screenshots/390/` içinde antrenör (c01–c07) ve veli (p01–p11), `screenshots/360/` içinde 4 dar ekran görüntüsü, `screenshots/1440/` içinde yönetici D2 ekranları (a01–a16) ve `screenshots/1280/` içinde 1280px özet var.
- Görüntüler yine statik çizimle (WeasyPrint) üretildi; bildirim baloncukları görüntülerden çıkarıldı.
- Antrenör ve veli arayüzü masaüstünde 480px genişlikte ortalanır.


## 6. D3 tıklanarak doğrulanan yollar

D3 betiği 61 kontrolün tamamını geçti. D1 (50) ve D2 (82) betikleri D3 değişikliklerinden sonra da geçiyor. Konsolda hata yok.

| # | Yol | Sonuç |
|---|---|---|
| 1 | Tesis paneli 17 adresi açılıyor; kulüp menüsü tesiste, Loyalty menüsü kulüpte görünmüyor | Geçti |
| 2 | **Kritik B:** Kaan 4/5 → tesis Tamamlandı → 5/5, kupon verildi, ilerleme sıfırlandı → ikinci işaretleme yeni damga üretmiyor → yeni rezervasyonda kupon önceden seçili, ₺480 indirim → ödeme başarısız (kupon geri) → vazgeç (kupon duruyor) → başarılı (₺1.920, kupon kullanıldı, saat doldu) | Geçti |
| 3 | Kullanılamayan kupon nedenleri: yanlış tesis, süresi doldu, padel kapsam dışı, aylık sınır (Ocak tarihinde açılıyor) | Geçti |
| 4 | Dolu saat seçilemiyor | Geçti |
| 5 | Müşteri iptali: kupon geri yüklendi, damga yok | Geçti |
| 6 | Tekrar rezervasyon: aynı saha ve gün/saat önerisi, "otomatik ödeme yapılmaz" notu; Favoriler | Geçti |
| 7 | Tesis: iade damgayı geri alıyor; gelmedi damga vermiyor; kupon kazandıran rezervasyonun iadesi kullanılmamış kuponu geri alıyor ve ilerlemeyi 4/5'e döndürüyor | Geçti |
| 8 | Program: duraklat, sürdür, bütçe artırınca yeniden aktif, düzenleme sürüm 3 üretiyor, form doğrulaması (ad, saha), taslak kaydet, etkinleştir, sonlandır | Geçti |
| 9 | Kaynakta kart alanı, tesiste ödeme, cüzdan ve garanti ifadesi yok; durum localStorage'da kalıcı | Geçti |

## 7. D3 görünüm

- `screenshots/1440/` içinde tesis paneli (t01–t11) ve müşteri masaüstü (k01–k04), `screenshots/390/` içinde müşteri mobil (k10–k25) ve tesis rezervasyonları mobil (t20) var.
- Görüntüler statik çizimle (WeasyPrint) üretildi. Flex ve grid düzenleri görüntü için tablo düzenine çevrildi; tarayıcıda ızgara aralıkları ve hizalar biraz farklı görünebilir.
- Müşteri arayüzü 860px altında alt menüye geçer.

## 8. CTO #10 revizyonu (D1): tekrar başvuru ve kapasite (DOM betiği `flowR1.js`)

DOM simülasyonu (jsdom) ile 18 kontrolün tamamı geçti. Gerçek tarayıcı doğrulaması ayrı başlıkta raporlanır.

| # | Senaryo | Beklenen | Sonuç |
|---|---|---|---|
| R1 | B2391 "Mert Yılmaz" ve B2392 "MERT YILMAZ" (ilkinde bayrak yok) | İkisi de "Olası tekrar başvuru" rozeti alır; B2391 detayında B2392 listelenir | Geçti |
| R2 | B2391 onay | Onay penceresi B2392'yi uyarır; tek kart açılır | Geçti |
| R3 | B2392 açılır | "Bu sporcu için kart zaten var", Onayla kapalı, kesin eşleşme | Geçti |
| R4 | B2392 için onay düğmesi zorla tetiklenir | Onay anında yeniden değerlendirme, ikinci kart açılmaz | Geçti |
| R5 | B2392 → Mevcut karta bağla | Başvuru bağlandı, kart sayısı 1 | Geçti |
| R6 | B2393 "ali koç" ↔ pasif "Ali Koç" | Kesin eşleşme, onay kapalı; bağla + yeniden aktifleştir, kart sayısı 1 | Geçti |
| R7 | B2394 "Kerem Ozturk" ↔ aktif "Kerem Öztürk" | Olası eşleşme; "Farklı kişi, yeni kart aç" gerekçesiz ilerlemez, gerekçeyle kart açar | Geçti |
| R8 | B2403 Ece Arslan ↔ aktif Ece Arslan | Onay kapalı | Geçti |
| R9 | B2402 Lina (U12 dolu) | "Grup dolu" uyarısı, bekleme listesi yok, açık karar etiketi | Geçti |
| R10 | Demo: paket sınırı dolu | "Paket aktif sporcu sınırı dolu" ve açık karar etiketi | Geçti |
| R11 | Veli formu "ELİF yilmaz" 17.05.2016 | Kayıtlı "Elif Yılmaz" için tekrar uyarısı | Geçti |

Tekrarlamak için: `node tests/flowR1.js prototype` (betik `tests/` klasöründe; jsdom gerekir).

## 9. CTO #10 revizyonu (D3): sadakat kuralları (DOM betiği `flowR3.js`)

DOM simülasyonu (jsdom) ile 32 kontrolün tamamı geçti; D3 akış betiği (`flow3.js`, 61) de geçiyor. Gerçek tarayıcı sonuçları ayrı başlıktadır.

| # | Senaryo | Beklenen | Sonuç |
|---|---|---|---|
| T1 | Program 1 Ocak'ta başlıyor, 28 Aralık rezervasyonu tamamlandı | Damga yok, neden "başlıyor" | Geçti |
| T2 | Başlangıç ve bitiş günü rezervasyonu | Damga var (iki uç dahil) | Geçti |
| T3 | Bitişten sonraki rezervasyon | Damga yok, neden "sona erdi" | Geçti |
| G1 | Hafta içi 10:00–16:00 padel programı, 20:00 rezervasyon | Damga yok, neden gün/saat | Geçti |
| G2 | 16:00–17:00 (sınırı aşar), Cumartesi 11:00 | Damga yok | Geçti |
| G3 | Salı 15:00 | Damga ve ₺150 kupon; kupon 10:00–16:00 şartını taşır | Geçti |
| G4 | Padel kuponu 20:00'de / 12:00'de | 20:00 red ("Kupon yalnız Hafta içi 10:00–16:00"), 12:00 kabul | Geçti |
| G5 | Gece aralığı 22:00–02:00 | 23:00 içinde, 20:00 dışında | Geçti |
| G6 | Müsaitlik ve özet ekranı | Saat seçilince ve özette neden yazılı | Geçti |
| M1 | Padel rezervasyonu halı saha programını etkilemez | Çoklu program ayrımı | Geçti |
| V1 | Kaan 5/5 → kupon sürüm 2 (h1, h2) → program yalnız h2'ye daraltılır (sürüm 3) | Eski kupon h1'de geçerli, "sürüm 2" notu; h1 yeni damga vermez; sürüm 3 kuponu h1'de red | Geçti |
| A1 | Can: Aralık'ta 2 kullanım | 29 Aralık red, 2 Ocak kabul | Geçti |
| A2 | Can: Ocak 2027'de 2 kullanım | 2 Ocak red ("Ocak 2027 için 2 ödül") | Geçti |
| A3 | Ocak kullanımlarından biri iptal | Ocak hakkı ve kupon geri gelir | Geçti |
| P1 | Ödeme başarısız / vazgeç | Rezervasyon yok, kupon geri, bütçe aynı | Geçti |
| P2 | Ödeme başarılı → tamamlandı → iade | Bütçe +indirim, ay sayacı +1; iadede ikisi de geri, kupon aktif | Geçti |
| B1 | Program bütçesi doldu | Verilmiş kupon kullanılabilir, notla (açık karar) | Geçti |
| N1 | Program adı | "5 tamamlanan rezervasyonda sonraki rezervasyona %20 indirim" | Geçti |

Tekrarlamak için: `node tests/flowR3.js prototype`.

## 10. Gerçek tarayıcı testi (CTO #10)

Bu bölüm DOM betiklerinden (bölüm 8–9, `tests/flow*.js`, jsdom) ayrıdır. Önceki ekran görüntüleri (`screenshots/d*`, `m*` vb.) WeasyPrint ile statik çizimdir ve tarayıcı kanıtı sayılmaz.

- **Tarayıcı:** Chromium 159 (masaüstü), dosyalar commit SHA'sı ile raw.githack.com üzerinden açıldı.
- **Çalıştırma:** `tests/browser-qa.html` prototipi iframe içinde açar, akışları tıklayarak yürütür ve her görünüm alanında yatay taşmayı ölçer; taşma varsa taşan öğeyi raporlar. Tek ekranı belirli bir genişlikte görmek için `tests/viewport.html?w=390&h=844&setup=b` (parametreler: `w`, `h`, `hash`, `role`, `setup=d1|b|padel|att`, `reset`).
- **Görünüm alanları:** 1440, 1280, 390, 360 px. Pencere en az 500 px'e küçülebildiği için 390 ve 360 px, aynı Chromium içinde o genişlikte iframe ile test edildi (CSS medya sorguları iframe genişliğine göre çalışır). Gerçek telefon cihazında test yapılmadı.
- **Kapsam:** taşma kontrolü (tüm roller), veli çocuk seçici, antrenör yoklama, sabit alt menü, kritik akış A (başvuru → kart → grup), D1 revizyonu (tekrar başvuru engeli, bağlama, paket sınırı), kritik akış B (5/5 damga → kupon → kullanım), D3 kuralları (saat koşulu, aylık sınır).

| Tur | Sonuç | Bulunan | Düzeltme |
|---|---|---|---|
| 1 | 33/37 | 390/360 px'te `#/panel`, `#/tesis/rapor`, `#/m` yatay taşma; müşteri alt menü kontrolü | `.grid > * { min-width: 0 }`, dar ekranda liste satırı kaydırma, keşfet rozetinin kısaltılması |
| 2 | **37/37** | — | — |

Gerçek tarayıcı ekran görüntüleri: `screenshots/browser/` (r01 sonuç ekranı, r02–r06 ekranlar).

**Marka notu:** Renk, yazı tipi ve logo hâlâ geçici tokenlarla. Kesinleştirmek için gerekenler: resmî Olleyy logo dosyaları (SVG), kurumsal yazı tipi ve lisansı, mevcut Olleyy uygulama/panel ekranlarından referans görüntüler, renk paleti.

## 11. CTO #10 ikinci kontrol: kupon kazandıran rezervasyonun iadesi (`flowR4.js`)

Kural: `docs/HANDOFF.md` §18. DOM betiği `tests/flowR4.js` (18 kontrol); gerçek tarayıcıda `tests/browser-qa.html` son grup.

| # | Adım | Beklenen |
|---|---|---|
| İ1 | Müşteri 3/5 → 2 tamamlanan rezervasyon (5/5, kupon) → 1 tamamlanan daha (1/5) → kuponu kazandıran rezervasyonu iade et | Kupon geri alınır; 4 + 1 = 5 geçerli damga, kupon son rezervasyona yeniden verilir; ilerleme 0/5; aktif kupon sayısı değişmez |
| İ2 | İ1'deki hareket | "sürüm 2 şartlarıyla … o döngüden 4 + kupondan sonra 1 = 5", hareket sürümü 2 |
| İ3 | Aynı rezervasyonu tekrar iade etmeyi dene | Hiçbir şey olmaz, ikinci hareket ve ikinci kupon yok |
| İ4 | İ1'deki son rezervasyonu da iade et | Yeniden verilen kupon geri alınır, 4/5, aktif kupon yok |
| İ5 | Program duraklatılmışken İ1 benzeri iade | Damgalar korunur (5/5), ödül verilmez, hareket "açık karar" der. Program aktif olunca sonraki rezervasyonda kupon ve 1/5 |
| İ6 | Kupon kullanılmışken kuponu kazandıran rezervasyonu iade et | Kupon geri alınmaz, ilerleme değişmez (açık karar) |
| İ7 | Kuponun süresi dolmuşken iade | İlerleme değişmez |
| İ8 | Normal damga iadesi | İlerleme 1 düşer, hareket damganın sürümüyle |
| İ9 | Kaan 4/5 → tamamla (sürüm 2 kuponu) → programı sürüm 3, eşik 10 yap → kuponu kazandıran rezervasyonu iade et | **4/10** (9/10 değil), hareket sürüm 2, tesis rezervasyon detayında iade nedeni görünür |

Önceki senaryolar (normal iade, başka program, bütçe ve aylık hakkın geri verilmesi) `flow3.js` ve `flowR3.js` ile yeniden çalıştırıldı ve geçti.

## 12. D4 sosyal bağlılık (kapsam onayı bekliyor)

DOM betiği `tests/flow4.js`: 51/51. Gerçek tarayıcıda `tests/browser-qa.html` iki "D4" grubu (1440 ve 390 px, 8'er kontrol) ve 33 ekranda taşma kontrolü (D4 ekranları dahil): **55/55** (Chromium 159, iframe genişliği; fiziksel telefon değil).

| # | Adım | Beklenen |
|---|---|---|
| S1 | Kaan → Gruplar | 2 grup, düzenlediği ve davet edildiği etkinlikler |
| S2 | "Bu akşam 20:00 maç" | 2 katılıyor · 1 katılmıyor · 2 yanıt bekleniyor; görünürlük "Yalnız davet edilenler" |
| S3 | Yanıt vermeyenlere hatırlat, sonra tekrar | İlki kaydedilir, ikincisi aynı gün engellenir |
| S4 | Yeni rezervasyon → sonuç → Arkadaşlarını davet et → adı boş bırak | Kayıt yok, alan hatası |
| S5 | Grubu seç → Davetleri gönder | Yalnız aktif üyeler (3), daveti bekleyen grup üyesi yok; link açık |
| S6 | Kişi davet et | Zaten davetli olanlar seçilemez; yeni kişi eklenir; biri çıkarılır |
| S7 | Can → Gruplar | Alt menüde rozet; bekleyen davet; Katılıyorum → Katılamıyorum değişir; düzenleyen araçları yok |
| S8 | Ece → etkinliği aç | Davetli değil, görüntüleyemez; davet linkiyle katılır |
| S9 | Kaan linki kapatır → Ece eski linki açar | "Artık geçerli değil" |
| S10 | Demo: tesis saati değiştirdi → Can etkinliği açar | "Rezervasyon değişti: saat 20:00 → …" |
| S11 | Kaan rezervasyonu iptal eder → Ece etkinliği açar | "Rezervasyon iptal edildi", yanıt düğmesi yok |
| S12 | Kaan → Can'ın profili / Ece'nin profili / tanımadığı kişi | Can (grup görünürlüğü) özet görünür; Ece gizli; tanımadığı kişi açılmaz |
| S13 | Profil → görünürlük ve hatırlatma değiştir | Kaydedilir, önizleme güncellenir; çocuk/veli verisi yok |
| S14 | Yeni grup: "ab", mevcut adın büyük harflisi, geçerli ad | Kısa ad hatası, tekrar ad hatası, eklenen kişi "davetli" |
| S15 | Grup → Bu grupla tekrar rezervasyon → öde | Aynı saha/saat önerilir; sonuçta "grubunu davet et"; davet otomatik gitmez |
| S16 | Sahipliği devret → gruptan ayrıl | Yeni sahip Can; Kaan üye olur, ayrılır, gruba erişemez |
| S17 | Kaynak tarama | `social.js` içinde kapsam dışı özellik metni yok |
