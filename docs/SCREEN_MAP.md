# Ekran Haritası (D0–D3)

> Tüm ekranlar `prototype/index.html` içinden açılır. Adresler `#/...` biçimindedir; tarayıcının geri tuşu çalışır.
> Roller üst demo şeridindeki **Rol** seçicisinden değişir: kulüp yöneticisi, antrenör (Emre Yıldız, Selin Kaya, Burak Demir) veya veli (Ayşe Arslan ve diğerleri). Antrenör ve veli arayüzleri mobil önceliklidir; masaüstünde telefon genişliğinde gösterilir.

## 1. Ekran listesi

| Ekran ID | Ekran | Adres | Giriş yolu | Ana eylemler | Sonuç | Kenar durumları | Story ID |
|---|---|---|---|---|---|---|---|
| A1-00 | Özet | `#/panel` | Menü, logo | KPI kartına tıkla, başvuru aç, grup aç, sporcu ekle | İlgili listeye gider | Bekleyen başvuru yok, bugün ders yok (boş durum) | — |
| A1-01 | Başvuru listesi | `#/basvurular` | Menü, Özet | Sekme değiştir (Karar bekleyen / Onaylanan / Reddedilen / Tümü), satır aç | Başvuru detayı | Boş sekme; uyarı rozetleri: Eksik belge, Olası tekrar, Grup dolu | OLB-SP-01, OLB-SP-02 |
| A1-02 | Başvuru detayı | `#/basvurular/:id` | Liste, Özet | İncelemeye al, Onayla, Reddet, belge önizle | Onay: sporcu kartı açılır. Ret: gerekçeli karar | Olası tekrar (onay kapalı), eksik belge (onayda zorunlu onay kutusu), talep edilen grup dolu, yaş aralığı uyuşmuyor, onaylanmış/reddedilmiş görünüm | OLB-SP-01, OLB-SP-02, OLB-SP-04, OLB-VL-01 |
| A1-02a | Onay penceresi | (pencere) | Başvuru detayı → Onayla | Onayla ve kartı oluştur | Sporcu kartı, "Sıradaki adım: gruba atama" | Eksik belge onay kutusu işaretlenmeden ilerlemez | OLB-SP-02 |
| A1-02b | Ret penceresi | (pencere) | Başvuru detayı → Reddet | Gerekçe seç, veliye açıklama yaz | Reddedildi durumu, bildirim metni önizlemesi | Gerekçe zorunlu; "Diğer" ise açıklama zorunlu; tekrar başvuruda gerekçe hazır gelir | OLB-SP-02 |
| A1-03 | Sporcu listesi | `#/sporcular` | Menü, üst arama | Ara, durum çipi, grup filtresi, satır aç, sporcu ekle | Sporcu kartı | Sonuç yok, grupsuz sporcu uyarısı | OLB-SP-03 |
| A1-04 | Sporcu kartı | `#/sporcular/:id` | Liste, grup, başvuru, finans | Gruba ata, Grup değiştir, Pasife al, Yeniden aktifleştir, Düzenle | Kart güncellenir, geçmişe satır düşer | Yeni kart (sıradaki adım), grupsuz, pasif, açık borçla pasife alma uyarısı, kardeş sporcular | OLB-SP-03, OLB-VL-01, OLB-VL-02 (yönetici tarafı) |
| A1-04a | Belgeler sekmesi | `?tab=belgeler` | Sporcu kartı | Önizle, İndir (maket), Belge ekle | Belge listesi güncellenir | Eksik belge türleri, tüm belgeler tamam | OLB-SP-04 |
| A1-04b | Dersler sekmesi | `?tab=dersler` | Sporcu kartı | Derse tıkla | Ders penceresi | Grupsuz sporcuda ders yok + "Gruba ata" | — |
| A1-04c | Aidat sekmesi | `?tab=aidat` | Sporcu kartı, Finans | İç ödeme kaydı, bilgi fişi | Bakiye güncellenir | Tahakkuk yok (yeni kayıt), kısmi, ödendi | OLB-FN-02, CLUB-FIN-02 |
| A1-04d | Geçmiş sekmesi | `?tab=gecmis` | Sporcu kartı | — | — | — | OLB-SP-03 |
| A1-04e | Gruba ata / Grup değiştir | (pencere) | Sporcu kartı, grup detayı | Grup seç, Gruba ata / Transfer et | Sporcu gruba geçer | Dolu grup seçilemez, yaş dışı uyarısı, uygun grup yok → yeni grup | CLUB-GRP-01 |
| A1-05 | Grup listesi | `#/gruplar` | Menü, Özet | Grup aç, yeni grup | Grup detayı | Şubede grup yok | CLUB-GRP-01 |
| A1-05a | Yeni grup / Grubu düzenle | (pencere) | Grup listesi, grup detayı, gruba ata | Kaydet | Grup oluşur veya güncellenir | Zorunlu alanlar, aynı adla grup, bitiş yılı < başlangıç, kapasite mevcut sporcudan az | CLUB-GRP-01 |
| A1-06 | Grup detayı | `#/gruplar/:id` | Grup listesi, sporcu kartı | Sporcu ekle, Transfer, Gruptan çıkar, Düzenle | Üye listesi güncellenir | Grup dolu (ekleme kapalı), grupsuz aday yok, yaş dışı üye | CLUB-GRP-01 |
| A1-07 | Ders programı | `#/ders-programi` | Menü, Özet | Derse tıkla, Yeni ders, hafta okları | Ders penceresi | Mobilde gün listesi; diğer haftalar demo dışı (bildirim) | CLUB-CAL-01 (yönetici), OLB-AN-04, OLB-AN-05 (yönetici tarafı) |
| A1-07a | Ders penceresi | (pencere) | Takvim, sporcu ve grup sekmeleri | Saati değiştir, İptal et, Telafi planla | Takvim güncellenir | İptal edilmiş ders, telafi dersi | OLB-AN-04, OLB-AN-05, OLB-IL-03 (önizleme) |
| A1-07b | Yeni ders / saat değiştir / telafi | (pencere) | Takvim, ders penceresi | Kaydet | Ders eklenir | Aynı mekân veya aynı antrenörle çakışma (kayıt engellenir), bitiş < başlangıç, tekrar seçeneği | CLUB-CAL-01 |
| A1-08 | Finans | `#/finans` | Menü, Özet (Açık aidat) | Filtre çipi, İç kayıt, Fiş, Aidat kuralı, Rapor önizle | Bakiye güncellenir | Tutar kalan bakiyeden büyük olamaz, kısmi ödeme, filtrede kayıt yok | OLB-FN-01, OLB-FN-02, OLB-FN-06 (önizleme), CLUB-FIN-02 |
| A1-08a | Otomatik aidat kuralı | (pencere) | Finans, sporcu aidat sekmesi | Günü seç, kaydet | Kural sonraki dönemden geçerli | Grupsuz sporcular dahil edilmez; aynı dönem için ikinci tahakkuk olmaz | OLB-FN-01 |
| V-01 | Veli başvuru formu (önizleme) | `#/basvuru-formu` | Demo şeridi, Başvurular | Formu doldur, gönder | Başarı ekranı, başvuru listeye düşer | Zorunlu alanlar, telefon ve e-posta biçimi, aydınlatma kutusu, aynı sporcu kayıtlı (uyarı + "yine de gönder") | OLB-SP-01 |

## 2. Dikey dilim (D1 kabul akışı)

1. `#/panel` → "Akışı başlat" veya Başvurular → **Arda Kaplan**
2. **İncelemeye al** → **Onayla** → "Onayla ve kartı oluştur"
3. Sporcu kartı açılır: "Sporcu kartı oluşturuldu. Sıradaki adım: gruba atama"
4. **Gruba ata** → velinin talebi olan U11 Futbol önceden seçili, kapasite 11/18 → **Gruba ata**
5. Kart: grup rozeti, geçmişte iki satır. Bildirimdeki "Grubu gör" ile U11 Futbol üye listesinde 12/18

Alternatif yollar:
- **Lina Demirtaş:** eksik belge + talep edilen U12 Basketbol dolu. Onayda eksik belge kutusu zorunlu; gruba atamada dolu grup seçilemez.
- **Ece Arslan:** aynı ad ve doğum tarihiyle kayıtlı sporcu var. Onay kapalı; ret gerekçesi "Tekrar başvuru" olarak hazır gelir.
- **Emir Taş:** reddedilmiş başvurunun görünümü. **Duru Kılıç:** onaylanmış başvurunun görünümü.
- Veli formundan yeni başvuru gönder → Başvurular listesinin en üstünde "Yeni".

## 3. Story kapsamı (D1'de dokunulanlar)

| Story ID | D1 durumu | Nerede |
|---|---|---|
| OLB-SP-01 | Tasarlandı | V-01, A1-01, A1-02 |
| OLB-SP-02 | Tasarlandı | A1-02, A1-02a, A1-02b, A1-04e |
| OLB-SP-03 | Tasarlandı | A1-03, A1-04, pasife al / aktifleştir |
| OLB-SP-04 | Tasarlandı (meta veri maketi) | A1-02, A1-04a |
| OLB-VL-01 | Yönetici tarafı tasarlandı (eşleşme durumu, yeniden davet) | A1-04 |
| OLB-VL-02 | Yönetici tarafı (kardeş listesi). Veli çocuk seçici D2 | A1-04 |
| OLB-AN-04, OLB-AN-05 | Yönetici tarafı tasarlandı. Antrenör mobil D2 | A1-07a, A1-07b |
| OLB-FN-01 | Tasarlandı (kural + önizleme) | A1-08a |
| OLB-FN-02 | Tasarlandı | A1-08, A1-04c |
| OLB-FN-06 | Yalnız önizleme maketi. Rapor ekranı D2 | A1-08 |
| OLB-IL-03 | İptal bildirimi önizlemesi. İletişim modülü D2 | A1-07a |
| CLUB-GRP-01 | Tasarlandı | A1-04e, A1-05, A1-05a, A1-06 |
| CLUB-CAL-01 | Yönetici tarafı tasarlandı (hafta görünümü, tekrar, çakışma, tatil notu). Ay görünümü ve antrenörün ders eklemesi D2 | A1-07 |
| CLUB-FIN-02 | Kısmen (sporcu bazlı borç, iç kayıt, fiş önizleme, gecikme). Toplu iç kayıt ve hatırlatma D2 | A1-08 |

Diğer story ID'ler (OLB-VL-03…06, OLB-AN-01…03, OLB-AN-06, OLB-FN-03…05, OLB-PE-01…04, OLB-IL-01/02/04/05/06, CLUB-PAY-01, CLUB-RPT-01, CLUB-COM-01) D2'ye bırakıldı. Loyalty (LOY-*) D3 ve sonrasıdır. LOY-14 kapsam dışıdır.

## 4. D2 ekranları

### 4.1 Yönetici (masaüstü) eklemeleri

| Ekran ID | Ekran | Adres | Ana eylemler | Kenar durumları | Story ID |
|---|---|---|---|---|---|
| A1-10 | Personel listesi | `#/antrenorler` | Personel ekle, düzenle (rol, şube erişimi) | Telefon ve şube zorunlu; son yönetici rolünden çıkarılamaz | OLB-PE-04 |
| A1-11 | Yetki matrisi | `#/antrenorler?tab=yetki` | Rol × yetki işaretle, kaydet | Kulüp yöneticisi sütunu kilitli | OLB-PE-01 |
| A1-12 | İzinler | `#/antrenorler?tab=izin` | Onayla, reddet | Etkilenen ders sayısı; bekleyen yoksa boş durum | OLB-PE-02 |
| A1-13 | Görevler | `#/antrenorler?tab=gorev` | Görev ata | Geciken görev rozeti | OLB-PE-03 |
| A1-14 | Personel ödemeleri | `#/antrenorler?tab=odeme` | Avans / prim gir, ödendi işaretle | Avans maaştan büyük olamaz | OLB-FN-05 |
| A1-15 | Duyurular | `#/iletisim` | Duyuru oluştur (alıcı, grup, kanal), okunma listesi | Alıcı sayısı önizlemesi, en az bir kanal | OLB-IL-01, OLB-IL-05, CLUB-COM-01 |
| A1-16 | Veli mesajları | `#/iletisim?tab=mesaj` | Mesaj seç, yanıtla | Yanıt bekleyen rozeti, boş yanıt engeli | OLB-VL-06 |
| A1-17 | Otomatik bildirimler | `#/iletisim?tab=ayar` | Aç/kapat, kanal seç | En az bir kanal açık kalır; doğum günü opt-in | OLB-IL-02, -03, -04, -06, CLUB-COM-01 |
| A1-18 | Devamsızlık raporu | `#/raporlar` | Tarih, grup, sporcu filtresi; Excel/PDF önizleme | Bitiş < başlangıç uyarısı, kayıt yoksa boş durum | OLB-AN-06, OLB-FN-06 |
| A1-19 | Aidat tahsilat raporu | `#/raporlar?tab=aidat` | — | Online ve iç kayıt ayrı | CLUB-RPT-01 |
| A1-20 | Gelir–gider | `#/raporlar?tab=gelir` | — | Resmî muhasebe değildir notu | CLUB-RPT-01, OLB-FN-06 |
| A1-21 | Grup ve ders doluluğu | `#/raporlar?tab=doluluk` | — | İptal sayısı | CLUB-RPT-01 |
| A1-22 | Şube ve ayarlar | `#/ayarlar` | Mekân ekle | Paket sporcu sınırı göstergesi, şube erişim tablosu | OLB-PE-04 |
| A1-08b | Finans ekleri | `#/finans` | Ek ücret, toplu iç kayıt, gecikme hatırlatması, düzenli gider şablonları, online ödeme hareketleri | Tutar ≥ 1, en az bir seçim, şablon günü 1–28 | OLB-FN-03, OLB-FN-04, CLUB-FIN-02 |
| A1-04f | Sporcu: yoklama geçmişi, dönem aidatı oluştur | `#/sporcular/:id?tab=dersler`, `?tab=aidat` | Elle dönem aidatı oluştur | Aynı dönem için ikinci aidat yok | OLB-AN-02 (yönetici görünümü), OLB-FN-01 |
| A1-07c | Ders programı ay görünümü | `#/ders-programi?gorunum=ay` | Hafta/Ay geçişi | Mobilde gün listesi | CLUB-CAL-01 |

### 4.2 Antrenör (mobil)

| Ekran ID | Ekran | Adres | Ana eylemler | Kenar durumları | Story ID |
|---|---|---|---|---|---|
| A2-01 | Bugün | `#/antrenor` | Yoklama al, ders işlemleri | Bugün ders yok, veli mazeret bildirimi, yeni duyuru, açık görevler | OLB-AN-01 |
| A2-02 | Yoklama | `#/antrenor/yoklama/:dersId` | Hepsini katıldı ile başlat / boş başlat, Katıldı–Gelmedi–Mazeretli, mazeret notu, kaydet | İşaretlenmeyen varken kayıt kapalı; veli bildirimi "mazeretli" gelir; iptal ders; ileri tarihli ders; başka grubun dersi (erişim yok) | OLB-AN-02, OLB-AN-03 |
| A2-02a | Yoklama özeti ve düzeltme | aynı adres | Yoklamayı düzelt, gerekçe | Gerekçe zorunlu, düzeltme geçmişi | OLB-AN-02 |
| A2-03 | Program | `#/antrenor/program` | Ders ekle (yalnız kendi grupları ve şubeleri), saat değiştir, iptal, telafi | Çakışma engeli | CLUB-CAL-01, OLB-AN-04, OLB-AN-05 |
| A2-04 | Gruplarım / grup detayı | `#/antrenor/gruplar(/:id)` | — | Katılım yüzdesi; veli telefonu ve aidat gösterilmez; başka grup erişim yok | OLB-AN-01 |
| A2-05 | Duyurular | `#/antrenor/duyurular` | Okudum | Personel ve grup velilerine gidenler ayrı | OLB-IL-05 |
| A2-06 | Profil: izin ve görev | `#/antrenor/profil` | İzin talebi, görev durumu | Tarih doğrulaması | OLB-PE-02, OLB-PE-03 |

### 4.3 Veli (mobil)

| Ekran ID | Ekran | Adres | Ana eylemler | Kenar durumları | Story ID |
|---|---|---|---|---|---|
| A3-00 | Kulüp daveti | `#/veli` (doğrulanmamış veli) | Kodu gir, daveti kabul et, "bu çocuk benim değil" | 6 haneli kod doğrulaması | OLB-VL-01 |
| A3-01 | Ana sayfa | `#/veli` | Çocuk seç, Olleyy ile öde, gelemeyecek bildir, duyuru aç | Pasif sporcu, grupsuz sporcu, diğer çocuğun açık borcu ipucu | OLB-VL-02 |
| A3-02 | Program | `#/veli/program` | Gelemeyecek bildir | İptal, yeni saat, telafi etiketleri | OLB-VL-03 |
| A3-03 | Yoklama geçmişi | `#/veli/yoklama` | — | Kayıt yok | OLB-VL-04 |
| A3-04 | Ödemeler | `#/veli/odemeler` | Olleyy ile online öde | Kalemler (aidat + ek ücret), kısmi ödeme, ödeme geçmişi | OLB-VL-05, CLUB-PAY-01 |
| A3-05 | Olleyy ile öde (maket) | `#/veli/odeme` | Başarılı / başarısız / vazgeç | Kart bilgisi istenmez; tesiste ödeme seçeneği yok | CLUB-PAY-01 |
| A3-06 | Ödeme sonucu | `#/veli/odeme-sonuc` | Tekrar dene, kulübe yaz | Başarısızda borç değişmez | CLUB-PAY-01 |
| A3-07 | Mesajlar ve duyurular | `#/veli/mesajlar(/:id)` | Yeni mesaj, yanıt, duyuru oku | Başka velinin mesajı açılmaz | OLB-VL-06, OLB-IL-05 |
| A3-08 | Bildirim tercihleri | `#/veli/ayarlar` | Aç/kapat, kanal | Kulüp kapattıysa pasif | OLB-IL-02, -03, -04, -06 |

## 5. Kritik A akışı (D2 kabulü)

Tek veri setiyle uçtan uca:

1. **Veli başvurusu** (V-01) veya hazır başvuru Arda Kaplan → **yönetici onayı** (A1-02) → **sporcu kartı** → **U11 Futbol'a atama**
2. Sporcu kartı Aidat sekmesi → **Aralık 2026 aidatı oluştur** (ay ortası kayıt)
3. Rol: **Antrenör Burak Demir** → Program → **Ders ekle** (Pazartesi 19:00, Saha 2) → Bugün → **Yoklama al** → Arda "Gelmedi" → kaydet → gerekirse düzelt
4. Rol: **Veli Nilay Kaplan** → davet kodu (herhangi 6 rakam) → Program ve Yoklama'da yeni ders ve kayıt → Ödemeler → **Olleyy ile öde** → önce "başarısız", sonra "başarılı"
5. Rol: **Yönetici** → Finans'ta Arda "Ödendi · Olleyy online", online ödeme hareketlerinde başarısız ve başarılı deneme; sporcu kartında yoklama geçmişi

İkinci senaryo (iki çocuk): Veli **Ayşe Arslan** → Deniz ↔ Ece geçişi (veriler karışmaz) → Deniz için "sıradaki derse gelemeyecek" → Rol **Antrenör Emre Yıldız** → Bugün'de "1 veli mazeret bildirdi" → yoklamada Deniz "mazeretli" hazır gelir.

## 6. Story kapsamı (D0–D2 toplam)

32 V7.4 + 6 kulüp tamamlayıcı işinin tamamı bir ekrana, akışa veya devir kuralına bağlandı:

| Alan | Story ID'ler | Nerede |
|---|---|---|
| Sporcu ve başvuru | OLB-SP-01…04 | A1-01…04, V-01 |
| Veli | OLB-VL-01…06 | A3-00…07, A1-04, A1-16 |
| Antrenör | OLB-AN-01…06 | A2-01…04, A1-07, A1-18 |
| Finans | OLB-FN-01…06 | A1-08, A1-08a, A1-08b, A1-14, A1-18…20 |
| Personel | OLB-PE-01…04 | A1-10…13, A1-22 |
| İletişim | OLB-IL-01…06 | A1-15…17, A2-05, A3-07…08, A1-07a |
| Kulüp tamamlayıcı | CLUB-GRP-01, CLUB-CAL-01, CLUB-PAY-01, CLUB-FIN-02, CLUB-RPT-01, CLUB-COM-01 | A1-04e…06, A1-07…07c, A2-03, A3-04…06, A1-08b, A1-18…21, A1-15…17 |

Loyalty (LOY-01…08) D3'te tamamlandı (§7–9). LOY-09…12 D4'tedir ve ayrıca kapsam onayı ister. LOY-14 kapsam dışıdır.


## 7. D3 ekranları · Rezervasyon tesisi Loyalty

Rol seçimi: demo çubuğunda **Rezervasyon tesisi** grubu (Tesis yöneticisi, Müşteri Kaan Yılmaz, Müşteri Can Ural).

### 7.1 Tesis paneli (masaüstü, 860px altında çekmece menü)

| ID | Ekran | Adres | Ekran görüntüsü |
|---|---|---|---|
| B1-01 | Tesis özeti (bugünkü rezervasyon, loyalty göstergeleri, aktif program) | `#/tesis` | 1440/t01 |
| B1-02 | Rezervasyonlar: Bugün / Yaklaşan / Geçmiş / Tümü, Loyalty etkisi sütunu | `#/tesis/rezervasyonlar` | 1440/t02, 390/t20 |
| B1-02a | Tamamlandı onayı · Gelmedi onayı · İade onayı (damga / kupon sonucu yazılı) | pencere | 1440/t03, t11 |
| B1-03 | Rezervasyon işlem detayı ve durum/sadakat geçmişi | `#/tesis/rezervasyon/:id` | 1440/t09 |
| B1-04 | Müşteriler (maskeli telefon, damga ilerlemesi, aktif kupon) | `#/tesis/musteriler` | — |
| B1-05 | Müşteri sadakat geçmişi ve kuponları | `#/tesis/musteriler/:id` | 1440/t07 |
| B1-06 | Loyalty özeti ve program listesi (bütçe dolu uyarısı) | `#/tesis/loyalty` | 1440/t04 |
| B1-07 | Program detayı: kural özeti, sürümler, son hareketler, duraklat / sürdür / sonlandır | `#/tesis/loyalty/:id` | 1440/t05, t10 |
| B1-08 | Program oluştur / düzenle (5 bölüm + canlı müşteri önizlemesi) | `#/tesis/loyalty/yeni`, `…/:id/duzenle` | 1440/t06 |
| B1-09 | Loyalty raporu: aylık özet, bütçeler, hareket geçmişi (türe göre süzme) | `#/tesis/rapor` | 1440/t08 |
| B1-10 | Mevcut ekranlar (Takvim, Kampanyalar, Sahalar ve Fiyatlar, Ayarlar): değişmedi | `#/tesis/takvim` … | — |

### 7.2 Müşteri Olleyy app/web (duyarlı: masaüstü üst menü, mobil alt menü)

| ID | Ekran | Adres | Ekran görüntüsü |
|---|---|---|---|
| B2-01 | Keşfet (program rozeti, kullanılabilir kupon bandı) | `#/m` | 1440/k01, 390/k10 |
| B2-02 | Tesis detay: sahalar, program kartı (damga), koşullar, bütçesi dolmuş ikinci program | `#/m/tesis/:id` | 1440/k02, 390/k11 |
| B2-03 | Müsaitlik: tarih, saha (kapsam notu), saat | `#/m/saat` | 390/k12 |
| B2-04 | Rezervasyon özeti: avantaj seçimi, kullanılamayanlar ve nedenleri, fiyat özeti, kazanım notu | `#/m/ozet` | 1440/k03, 390/k13, k15, k19, k20, k21 |
| B2-05 | Olleyy ile öde (maket; kupon "ayrıldı") | `#/m/odeme` | 390/k16 |
| B2-06 | Sonuç: onaylandı / ödeme alınamadı (kupon geri yüklendi) / vazgeçildi | `#/m/sonuc` | 390/k17, k18 |
| B2-07 | Rezervasyonlarım: Yaklaşan (iptal) / Geçmiş (tekrar rezervasyon), sadakat etkisi | `#/m/rezervasyonlar` | 390/k22, k24 |
| B2-08 | Rezervasyon detayı ve durum geçmişi | `#/m/rezervasyon/:id` | — |
| B2-09 | Avantajlarım: kuponlar, kazanım/kullanım geçmişi, programlarım, "kupon kazandınız" bandı | `#/m/avantajlar` | 1440/k04, 390/k14 |
| B2-10 | Favoriler ve son oynadıklarım (tekrar rezervasyon) | `#/m/favoriler` | 390/k25 |
| B2-11 | Tekrar rezervasyon: önerilen gün/saat, fiyat yeniden seçilir, otomatik ödeme yok | `#/m/saat` | 390/k23 |

## 8. Kritik B akışı (D3 kabulü)

1. Rol **Tesis yöneticisi** → Özet'teki demo bandı → Rezervasyonlar · Bugün → Kaan Yılmaz 20:00 **Tamamlandı** → onay → "5/5 tamamladı, kupon verildi"
   (Alternatif: rol **Müşteri Kaan** → Rezervasyonlarım → "Demo: maç oynandı")
2. Rol **Müşteri Kaan Yılmaz** → Avantajlarım'da yeni %20 kupon → Keşfet → Demo Arena → Müsaitliğe bak → Çarşamba 22:00 Halı Saha 1 → özet: kupon seçili, ₺2.400 − ₺480 = **₺1.920**
3. Olleyy ile öde → önce **başarısız** (kupon geri yüklendi) → Tekrar dene → **başarılı** → Rezervasyonlarım
4. Rol **Tesis yöneticisi** → Rapor'da "Kupon kullanıldı" hareketi, program bütçesinde ₺480 artış

Alternatif yollar: yanlış tesis (Demo Kuzey'de kupon devre dışı), süresi dolan kupon (Kasım), padel kortu kapsam dışı, Can Ural aylık sınır (Ocak tarihinde açılır), müşteri iptali (kupon geri yüklenir, damga yok), tesis "Gelmedi" (damga yok), tamamlanmış rezervasyonun iadesi (damga veya kazanılmış kupon geri alınır), bütçesi dolmuş program, duraklat / sürdür / sonlandır, kural düzenlemesi (yeni sürüm).

## 9. Story kapsamı (D3)

| ID | Teslim | Nerede |
|---|---|---|
| LOY-01 | Normal rezervasyon tamamlanma / ödeme / iptal / iade görsel durum akışı | B1-02, B1-02a, B1-03, B2-06, B2-07 |
| LOY-02 | Tesis sadakat programı yönetimi, koşul ve bütçe | B1-06, B1-07, B1-08 |
| LOY-03 | Kazanım geçmişi, geri alma / durum açıklaması | B1-03, B1-05, B1-09, B2-09 |
| LOY-04 | Müşteri avantajları ve koşullar | B2-01, B2-02, B2-09 |
| LOY-05 | Checkout'ta kupon/ödül seçimi ve fiyat özeti | B2-04, B2-05, B2-06 |
| LOY-06 | İptal / iade / no-show ve ödül geçmişi | B1-02a, B1-03, B2-07, B2-08 |
| LOY-07 | Tesis loyalty raporu ve bütçe | B1-06, B1-09 |
| LOY-08 | Favoriler / geçmişten yeniden rezervasyon | B2-07, B2-10, B2-11 |

LOY-09…13, 15, 16 bu dilimde yoktur. LOY-14 kapsam dışıdır.

## 10. D4 ekranları · Sosyal bağlılık (kapsam onayı bekliyor)

Müşteri Olleyy app/web. Alt menüye "Gruplar" eklendi (5 öğe); profil sağ üstteki avatardan açılır.

| Yol | Ekran | Story |
|---|---|---|
| `#/m/gruplar` | Bekleyen davetler, gruplarım, düzenlediğim ve davet edildiğim etkinlikler | LOY-09, LOY-10 |
| `#/m/grup/:id` | Grup detayı: üyeler, roller, grup linki, grubun etkinlikleri, grupla tekrar rezervasyon | LOY-10 |
| `#/m/etkinlik/:id` | Etkinlik: kimler geliyor, yanıt, davet yönetimi, link, değişiklik/iptal bilgisi, geçmiş | LOY-09, LOY-11 |
| `#/m/davet/:token` | Etkinlik veya grup davet linki açılışı ve hata durumları | LOY-09, LOY-10 |
| `#/m/profil` | Aktivite geçmişi, görünürlük, bildirim tercihleri | LOY-11, LOY-12 |
| `#/m/kisi/:id` | Tanıdık kişinin adı ve (izin verdiyse) aktivite özeti | LOY-12 |
| `#/m/rezervasyon/:id`, `#/m/sonuc` | "Arkadaşlarını davet et" / "Grubunu davet et" girişleri | LOY-09 |

Demo rolleri: Kaan Yılmaz (düzenleyen, grup sahibi), Can Ural (davetli, padel grubu sahibi), Ece Tan (bekleyen davetleri olan kişi; aktivitesi gizli).

## 11. Story kapsamı (D4)

| Story | Durum |
|---|---|
| LOY-09 Normal rezervasyona bağlı private etkinlik/arkadaş daveti | Tasarlandı (kapsam onayı bekliyor) |
| LOY-10 Kalıcı arkadaş/spor grupları | Tasarlandı (kapsam onayı bekliyor) |
| LOY-11 Rezervasyon/davet hatırlatma ve tercih | Tasarlandı (kapsam onayı bekliyor) |
| LOY-12 Spor aktivite geçmişi ve görünürlük | Tasarlandı (kapsam onayı bekliyor) |
| LOY-13, LOY-15, LOY-16 | Eklenmedi (yalnız ayrı onayla) |
| LOY-14 | İptal, kapsam dışı |
