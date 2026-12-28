# Tasarım QA Notları (D1)

> Bu bir tasarım kabul kontrolüdür, üretim QA'sı değildir.

## 1. Tıklanarak doğrulanan yollar

Aşağıdaki yollar, prototip bir DOM ortamında (jsdom) betikle uçtan uca tıklandı. 38 kontrolün tamamı geçti; konsolda hata yok.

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

- 1280 ve 360px için ayrı görüntü alınmadı. Düzen bu genişliklerde de çalışacak şekilde kuruldu (1280 altında KPI'lar ikişer, 380 altında KPI değerleri küçülür); D5 birleşik QA'da görüntülenecek.
- Ders programında yalnız 28 Aralık 2026 – 3 Ocak 2027 haftası var; hafta okları bilgi bildirimi verir.
- Klavye: tüm eylemler düğme veya bağlantıdır, tablo satırları Enter ile açılır, pencere içinde Tab döngüsü ve Esc ile kapanma var. Ekran okuyucuyla ayrıca test edilmedi.
- Font dosyası gömülmedi; Nunito yüklü değilse sistem fontu görünür.
