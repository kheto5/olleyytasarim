# Tasarım QA Notları (D1–D2)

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

## 6. CTO #10 revizyonu: tekrar başvuru ve kapasite (DOM betiği `flowR1.js`)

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
