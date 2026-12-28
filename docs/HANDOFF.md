# Yazılım Ekibine Devir Notu (D1 taslağı)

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
| Antrenör, veli | D1'de yok | D2'de ayrı, mobil öncelikli arayüzler. Antrenör veli finansını görmez; veli yalnız kendi çocuklarını görür |
| Belge | Yönetici önizler ve indirir (maket) | Sağlık raporu gibi belgeler hassas veridir. Saklama, erişim ve silme süresi KVKK uzmanıyla belirlenmeli |

## 2. Başvuru (OLB-SP-01, OLB-SP-02)

**Durumlar:** Yeni → İncelemede → Onaylandı veya Reddedildi. Karar verilmiş başvuru tekrar açılmaz.

Veli formu:
- Zorunlu: sporcu adı, soyadı, doğum tarihi, tercih edilen grup, veli adı, telefon (10–11 hane), e-posta, aydınlatma metni onayı.
- Belgeler isteğe bağlı gönderilebilir; eksik belge başvuruyu engellemez, rozetle işaretlenir.
- **Tekrar kontrolü:** Aynı ad + soyad + doğum tarihiyle kayıtlı sporcu veya bekleyen başvuru varsa veli uyarılır ve isterse yine de gönderir. Başvuru "Olası tekrar" rozetiyle gelir.
  - Öneri: üretimde eşleştirme veli telefonu/e-postası ve Türkçe karakter normalizasyonuyla da yapılmalı. Kesin eşleştirme kuralı ürün sahibinin kararı.

Yönetici kararı:
- **Onay** sporcu kartı oluşturur (durum Aktif, kayıt tarihi bugün, grup boş), veli için hesap daveti oluşturur ("davet gönderildi").
- **Olası tekrar** başvuruda onay kapalıdır (aynı çocuk için ikinci kart açılmamalı). Ret gerekçesi "Tekrar başvuru" hazır gelir.
- **Eksik belge** varsa onay penceresinde "Eksik belgeyle onaylıyorum" işaretlenmeden ilerlenmez.
- **Talep edilen grup dolu** veya **yaş aralığı uymuyor** ise uyarı gösterilir ama onay engellenmez; atama aşamasında çözülür.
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
7. Aktif sporcu paket sınırı (Professional: 500) aşılınca davranış: onay engeli mi, uyarı mı?

## 9. Prototipin teknik notu

- Dosyalar: `index.html` (giriş), `styles.css` (token ve bileşenler), `data.js` (kurgusal veri seti), `app.js` (ekranlar ve etkileşim). Harici kütüphane yok.
- Bu dosyalar mimari öneri değildir. Üretim uygulaması kendi teknolojisiyle baştan yazılmalıdır.
