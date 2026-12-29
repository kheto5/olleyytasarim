# Olleyy Business · Tasarım Sistemi (D0 taslağı)

> Durum: D0 taslağı, CTO incelemesi bekliyor. Bu belge tasarım kararlarını anlatır; üretim kodu veya bileşen kütüphanesi değildir.
> Token değerlerinin tamamı `prototype/styles.css` içindeki `:root` bloğuyla aynıdır.

## 1. Kaynak ve varsayımlar

| Konu | Kaynak | Durum |
|---|---|---|
| Logo rengi, ana buton sarısı, zemin | olleyy.com ana sayfasının 28 Aralık 2026 tarihli ekran görüntüsünden piksel örneklemesi | **Geçici.** Resmî marka kılavuzu gelince değiştirilecek |
| Yazı tipi | olleyy.com yuvarlak hatlı bir sans-serif kullanıyor (Nunito ailesine benziyor) | **Varsayım.** Prototip çevrim dışı açılsın diye font dosyası gömülmedi; `Nunito` yoksa sistem fontuna düşer |
| Olleyy Business mevcut paneli | Erişilemedi (giriş gerektiriyor) | **Açık soru.** Mevcut panelden ekran görüntüsü gelirse navigasyon ve tablo dili hizalanacak |
| Mevcut mobil uygulama | İncelenmedi | **Açık soru** (D2 öncesi gerekli) |

Logo, prototipte metin olarak (`olleyy` + `BUSINESS`) çizildi; gerçek logo dosyası kullanılmadı.

## 2. Renkler

| Token | Değer | Kullanım |
|---|---|---|
| `--brand-500` | `#8a4f9e` | Marka moru: logo, aktif menü, seçili durum, odak halkası, kapasite çubuğu |
| `--brand-600` / `--brand-700` | `#7d4691` / `#6a3a7b` | Mor üzerine metin, hover |
| `--brand-100` / `--brand-50` | `#f1e8f5` / `#f8f3fa` | Seçili satır, aktif menü zemini, bilgi yüzeyi |
| `--accent-500` | `#fbc131` | **Ana eylem (primary) butonu**, sayaç rozeti. olleyy.com'daki "Ara" butonuyla aynı |
| `--accent-600` | `#e9ad16` | Ana buton hover, kapasite "neredeyse dolu" |
| `--ink-900` | `#18181b` | Ana metin, ana buton yazısı (sarı üzerinde siyah: kontrast ≈ 11:1) |
| `--ink-500` | `#71717a` | İkincil metin (beyaz üzerinde ≈ 4.8:1) |
| `--canvas` | `#f7f6fb` | Sayfa zemini (olleyy.com'daki açık lila gri) |
| `--line` | `#e7e5ee` | Kart ve tablo çizgileri |
| `--success-600` | `#16834a` | Ödendi, onaylandı, aktif |
| `--warning-700` | `#a15c00` | Eksik belge, kısmi ödeme, dolmak üzere |
| `--danger-600` | `#c62f3a` | Gecikmiş borç, reddedildi, grup dolu, çakışma |
| `--info-600` | `#2563a8` | İncelemede, telafi dersi, bilgilendirme |

Kurallar:
- Bir ekranda **yalnız bir sarı ana buton** olur (sayfanın birincil eylemi). İkincil eylemler beyaz kenarlıklı.
- Mor, eylem rengi değil marka ve seçim rengidir. "Onayla" gibi ana kararlar sarıdır, "Reddet" ve "Pasife al" kırmızı kenarlıklı, onay penceresinde dolu kırmızıdır.
- Durum renkleri her zaman metinle birlikte kullanılır (renk körlüğü için yalnız renk yeterli sayılmaz).

## 3. Tipografi

| Rol | Boyut / ağırlık |
|---|---|
| Sayfa başlığı | 24px / 800 (mobil 20px) |
| Kart başlığı | 16px / 800 |
| Gövde | 14px / 400–600 |
| Etiket, tablo başlığı | 12–13px / 800, tablo başlığı büyük harf ve 0.05em aralık |
| KPI değeri | 28px / 800 (mobil 24px), rakamlar `tabular-nums` |

Türkçe karakterler (ç, ğ, ı, İ, ö, ş, ü) tüm boyutlarda test edildi. Büyük harf dönüşümünde `İ` doğru görünüyor (`lang="tr"`).

## 4. Boşluk, köşe, gölge

- Boşluk ölçeği: 4 · 8 · 12 · 16 · 20 · 24 · 32 px.
- Köşe: 8px (input), 12px (uyarı, seçim kartı), 16px (kart, pencere), tam yuvarlak (buton, çip, rozet). Butonların hap biçimi olleyy.com'daki "Ara" ve sekme butonlarından alındı.
- Kart gölgesi hafif ve iki katmanlı; olleyy.com'daki kategori kartlarına benzer.

## 5. Bileşenler ve davranışları

| Bileşen | Varyantlar | Davranış |
|---|---|---|
| Buton | primary (sarı), brand (mor), secondary, ghost, danger, danger-solid; normal 40px, küçük 32px | Devre dışı olduğunda %45 opaklık ve `aria-disabled`; neden devre dışı olduğu yakındaki uyarıda yazar |
| Rozet | neutral, brand, success, warning, danger, info | Durum etiketleri: Yeni, İncelemede, Onaylandı, Reddedildi, Aktif, Pasif, Grupsuz, Eksik belge, Olası tekrar, Grup dolu, Ödendi, Kısmi, Gecikti |
| KPI kartı | Tıklanabilir | İlgili listeye filtreli gider |
| Kapasite çubuğu | normal / %85+ uyarı / dolu | Metinde "14 / 16 sporcu · 2 yer kaldı" veya "dolu" yazar |
| Sekme | Sayaçlı | Adres çubuğunda `?tab=` ile tutulur, geri tuşu çalışır |
| Filtre çipi | Basılı / değil | `aria-pressed` |
| Tablo | Masaüstü tablo, 860px altı kart listesi | Satırın tamamı tıklanır, klavyeyle Enter |
| Form alanı | Zorunlu işaretli, yardım metni, hata metni | Hata alanın altında kırmızı; kayıt denemesinde ilk hatalı alana odaklanır; yazmaya başlayınca hata kalkar |
| Seçim kartı (radio-card) | Normal, seçili, devre dışı | Grup seçiminde kapasite ve yaş uyarısını gösterir |
| Uyarı kutusu | info, warning, danger, success, demo | "demo" varyantı (sarı kesik çizgi) yalnız prototip açıklaması içindir, üründe olmaz |
| Pencere (modal) | Normal 560px, geniş 720px; mobilde alttan açılır | Esc ve dış tıklama kapatır, odak pencere içinde döner, kapanınca tetikleyen düğmeye geri döner |
| Bildirim (toast) | Başarı, hata | 4 saniye görünür, `aria-live="polite"`; gerektiğinde "Grubu gör" gibi bağlantı taşır |
| Adım göstergesi | Tamam, şimdiki, bekleyen | Başvuru → İnceleme → Karar → Sporcu kartı → Gruba atama |
| Takvim | Haftalık ızgara (masaüstü), gün gün liste (mobil) | Branş rengi, iptal üstü çizili, telafi mavi |
| Boş durum | İkon + başlık + açıklama + varsa eylem | Hiçbir liste "boş tablo" olarak kalmaz |

## 6. Düzen ve duyarlılık

| Genişlik | Düzen |
|---|---|
| 1440 / 1280px | Sol menü 248px sabit, içerik en fazla 1360px. Özet 4 KPI yan yana |
| 1100px altı | Ana + yan sütun alt alta |
| 860px altı (mobil, 390/360px hedef) | Sol menü çekmeceye döner (☰), altta 5 öğeli hızlı menü, tablolar kart listesine döner, takvim gün listesine döner, pencereler alttan açılır, sayfa düğmeleri tam genişlik |

Dokunma hedefleri en az 40px (alt menü 56px). Odak halkası mor, 3px.

## 7. Bilgi mimarisi (yönetici rolü)

```
Genel
  Özet
Kayıt ve sporcular
  Başvurular        (bekleyen sayısı rozeti)
  Sporcular
  Sporcu Grupları
  Ders Programı
Operasyon
  Finans
  Antrenörler ve Personel   (D2)
  İletişim                  (D2)
  Raporlar                  (D2)
  Şube ve Ayarlar           (D2)
```

- Menü, plandaki A1 sırasını takip eder; yalnız "Kayıt" ve "Operasyon" diye iki başlık altında toplandı.
- Antrenör ve veli rolleri ayrı arayüzlerdir (D2, mobil öncelikli). Yöneticinin menüsünde görünmezler; demo şeridindeki "Rol" seçicisinden açılacaklar.
- Şube bağlamı tek yerden seçilir (prototipte demo şeridi, üründe kulüp kartı). Tüm listeler bu bağlama göre süzülür.
- Bu modüller mevcut Olleyy Business menüsüne "Kulüp Yönetimi" olarak eklenecek şekilde düşünüldü. Mevcut menü görülmeden kesin yerleşim yapılmadı (açık soru).

## 8. Yazım dili

- Kullanıcıya "siz" diye hitap edilir, cümleler kısa.
- Eylem düğmeleri fiille başlar: "Onayla ve kartı oluştur", "Gruba ata", "Transfer et".
- Bir eylem engellendiğinde neden ve çözüm aynı yerde yazar: "Grup dolu. Atama yapılamaz; kapasiteyi grup ayarlarından artırabilirsiniz."
- Para `₺2.400`, tarih `28 Aralık 2026`, saat `17:00` biçiminde (tr-TR).
