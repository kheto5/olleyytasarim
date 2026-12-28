# Ekran Haritası (D0/D1)

> Tüm ekranlar `prototype/index.html` içinden açılır. Adresler `#/...` biçimindedir; tarayıcının geri tuşu çalışır.
> Rol: kulüp yöneticisi. Antrenör ve veli ekranları D2'dedir.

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
| A1-09 | Sonraki modül sayfaları | `#/antrenorler`, `#/iletisim`, `#/raporlar`, `#/ayarlar` | Menü (D2 rozetli) | Özete dön | — | Kapsam ve story ID listesi | OLB-PE-01…04, OLB-IL-01…06, OLB-AN-06, OLB-FN-05…06, CLUB-RPT-01, CLUB-COM-01 |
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
