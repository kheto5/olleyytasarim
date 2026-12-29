# Olleyy Business prototipi (D0–D3): Kulüp Yönetimi ve Rezervasyon tesisi Loyalty

**Tasarım prototipidir, üretim kodu değildir.** Gerçek giriş, API, ödeme, bildirim veya kişisel veri yoktur; tüm veriler kurgusaldır.

## Açma

`index.html` dosyasını tarayıcıda açın. İnternet veya sunucu gerekmez. Yapılan değişiklikler yalnız bu tarayıcıda saklanır; üst şeritteki **Demoyu sıfırla** ile ilk hâline döner.

## Önerilen gezinti (3 dakika)

1. Özet ekranındaki **Akışı başlat** bağlantısı → Arda Kaplan başvurusu
2. **İncelemeye al** → **Onayla** → **Onayla ve kartı oluştur**
3. Sporcu kartında **Gruba ata** → U11 Futbol → **Gruba ata**
4. Bildirimdeki **Grubu gör** ile grup doluluğunun arttığını görün
5. Kenar durumları: Lina Demirtaş (eksik belge + dolu grup), Ece Arslan (olası tekrar), U12 Basketbol (dolu grup), Ders Programı → Yeni ders (çakışma), Finans → İç kayıt (kısmi ödeme)
6. Üst şeritten **Veli başvuru formu (önizleme)** ile yeni başvuru gönderin

## D2: antrenör ve veli (5 dakika)

1. Üst şeritte **Rol → Antrenör: Emre Yıldız** → Bugün → **Yoklama al** → Hepsini katıldı ile başlat → birini Gelmedi yapın → kaydedin → **Yoklamayı düzelt**
2. **Rol → Veli: Ayşe Arslan** → üstte Deniz / Ece geçişi → Ece için **Olleyy ile öde** → başarısız, sonra başarılı sonucu deneyin
3. **Rol → Kulüp yöneticisi** → Finans'ta online ödeme hareketleri, İletişim'de veli mesajı, Antrenörler'de izin ve yetki matrisi, Raporlar'da devamsızlık
4. Tam zincir (başvurudan ödemeye): `../docs/SCREEN_MAP.md` §5

## D3: rezervasyon tesisi Loyalty (4 dakika)

1. **Rol → Tesis yöneticisi (Tolga Er)** → Özet'teki demo bandı → Rezervasyonlar · Bugün → Kaan Yılmaz 20:00 **Tamamlandı** → 5/5, kupon verildi
2. **Rol → Müşteri: Kaan Yılmaz** → Avantajlarım'da kupon → Keşfet → Demo Arena → **Müsaitliğe bak** → Çarşamba 22:00 → özette kupon seçili (₺1.920) → **Olleyy ile online öde** → başarısız, sonra başarılı
3. Kenar durumları: Demo Kuzey Halı Saha (yanlış tesis), Padel Kort 1 (kapsam dışı), **Müşteri: Can Ural** (aylık sınır), Rezervasyonlarım → İptal et / Tekrar rezervasyon
4. **Tesis yöneticisi** → Loyalty → program oluştur, duraklat, bütçesi dolan program; Rapor'da hareket geçmişi; Rezervasyonlar · Geçmiş → İade et
5. Tüm oran, eşik, bütçe ve fiyatlar örnektir ve `loyalty-data.js` başındaki `LOY_EXAMPLE` bloğundadır.

Ekranların tam listesi: `../docs/SCREEN_MAP.md` · İş kuralları: `../docs/HANDOFF.md` · Tasarım sistemi: `../docs/DESIGN_SYSTEM.md`
