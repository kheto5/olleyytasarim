# Olleyy — CTO Tasarım Master Planı V2.0
**28 Aralık 2026 · Tasarım reposu: kheto5/olleyytasarim · Durum: Tasarım direktifi**
**Sahiplik:** CEO/ürün sahibi → ChatGPT (CTO, ürün tasarım yönü ve kabul) → Claude (UI/UX prototip tasarımı) → Olleyy yazılım ekibi (daha sonra üretim geliştirme).

## 0. Değişen ve bağlayıcı direktif
Bu V2.0, önceki geliştirme odaklı master planın yerine bu tasarım çalışmasında geçer.
1. **YALNIZCA TASARIM.** Claude üretim kaynak kodu, backend/API, veritabanı/migration, gerçek authentication, gerçek ödeme, webhook, entegrasyon, deployment veya canlı ürün geliştirmeyecek. Teslimat, yazılım ekibine verilecek yüksek doğruluklu, tıklanabilir, kendi başına açılan **HTML/CSS/JS prototipi**, ekran tasarımları ve işlevsel tasarım açıklamalarıdır. HTML/CSS ve hafif tarayıcı içi JS, sadece etkileşimli maket amacıyla kullanılabilir. Gerçek uygulama veya üretim kodu olarak değerlendirilmez.
2. **Garantili maçlar kesinlikle kapsam dışı.** Altıpas'ın garantili maç özelliğini, Olleyy tarafından katılımcı toplanmasını, kontenjan dolunca otomatik maç kesinleşmesini, maç başına kişi katılımı tahsilatını, buna bağlı iade/garanti akışlarını tasarlama. Hiçbir menü, kart, boş durum veya metinde alternatif adıyla da ekleme. Kullanıcıların kendi normal saha rezervasyonu etrafında arkadaş daveti ve grup organizasyonu yapması (garanti olmadan) ayrı, opsiyonel bir sosyal deneyimdir.
3. Mevcut Olleyy ürünleri ve marka dili esas. Altıpas yalnızca işlevsel ilham; özel UI, metin, marka ve ekranı kopyalama. Yeni bir Olleyy uygulaması veya bağımsız ürün tasarlama; mevcut Olleyy Business ve müşteri app/web içine modül olarak düşün.
4. Bu repo yalnız tasarım koordinasyonu içindir; ürünün mevcut kodunu kopyalama veya üretim repo'suna yazma. Canlı gerçek veri, erişim anahtarı veya kişisel veri kullanma. Ticari kararları değiştirme; henüz onaylanmamış ödül oranları, kampanya koşulları ve paket yetkileri demonstrasyon varsayımı olarak etiketlenecek.

## 1. Ürün vizyonu & referans
- **A | Olleyy Business / Club Management:** Spor okulu ve kulüplerin kayıt, sporcu grupları, antrenör, ders, yoklama, veli, aidat ve günlük operasyonları tek panelden yönetmesi.
- **B | Rezervasyon yapan tesisler için Olleyy Loyalty:** Tekrar rezervasyon, tesis ödülleri, kullanıcı aktivite geçmişi ve tesisin müşteri bağlılığını kolayca yönetebilmesi. Sonraki dilimde normal rezervasyon etrafında arkadaş grupları/davet/organizatör deneyimi; hiçbir maç garantisi yok.
- Aynı marka/hesap ve tesis bağlamı; bir işletme spor okulu, saatlik rezervasyon tesisi veya her ikisi olabilir. Menü ve görünür ekranlar tesis tipine/aktör rolüne göre değişir. Tasarımda anlaşılır bağlam geçişi; üretim yetkilendirmesi değil.

**Referanslar:** https://www.olleyy.com/ ve https://www.olleyy.com/nasil-calisir — güncel marka, marketplace, kapsam ve terminoloji. Önce mevcut web/app için izinli görsel referansları incele; gerçek giriş gerekirse kullanıcıdan ekran görüntüsü iste, giriş bilgisi isteme; mevcut mobil UI doğrulanamıyorsa varsayımı açıkça yaz. Önceki 23 Aralık V7.4 spesifikasyonu (32 iş), 25 Aralık Olleyy Business birleşik prototipi (abonelik/reklam + tesis yönetimi) ürün sahibinde; kapsam burada bağımsız olarak aktarılmıştır. Bu prototipler canlı sistem değildir.
**Altıpas işlevsel referans:** https://play.google.com/store/apps/details?hl=tr&id=com.altipas.app ve https://apps.apple.com/tr/app/hal%C4%B1-saha-ma%C3%A7%C4%B1-bul-alt%C4%B1pas/id6761342905 . Uygulama mağazası açıklamalarındaki kullanıcıların kendi maçlarını organize etmesi, eski maçtan yeniden organizasyon, arkadaş ve spor grupları, eksik oyuncu/rakip ilanı, aktivite profili ve paylaşım mekanizmalarından yalnızca Olleyy'e uyan fikirleri değerlendir. Garantili maçlar referans alınmayacak. Rakibin sadakat puanı/kampanya sistemi doğrulanmış varsayılmayacak.

## 2. Ticari kapsam ve tasarım sınırları
V7 Business fiyatları korunur (KDV dahil aylık Free 0 / Starter 1.490 / Professional 3.490 / Premium 5.990 TL; yıllık %20 indirim; 0 / 14.304 / 33.504 / 57.504 TL). Aktif sporcu kapasitesi — / 100 / 500 / 2.000; dahil şube 1 / 1 / 1 / 3; aktif spor paketi 3 / sınırsız / sınırsız / sınırsız. Tam mevcut katalog ve paket yetkileri doğrulanmadan yeni hak yaratma. Satış kaynağına göre komisyon ayrımı yok, oran onay bekler; prototipte yeni komisyon/fiyat teklifi yok. Growth reklam paketleri değişmez ve bu tasarım çalışması dışıdır.
- **Tesis müşterisi için tesiste ödeme seçeneği yok.** Tesisin kendi iç muhasebe/borç/alacak kayıtları, Olleyy ödeme aracılığı veya komisyonu değildir. Veliye **Olleyy üzerinden online ödeme** tasarla; yalnız kurgusal ödeme önizlemesi, başarılı/başarısız durum; kredi kartı bilgisi isteme. Kasadan ödeme seçeneğini müşteriye sunma.
- Daha önce kapsam dışı bırakılan CRM, AI, QR/turnike, sporcu gelişim raporu, dinamik fiyatlandırma, kulüp kampı/turnuva, toplu pazarlama e-postası vb. tekrar eklenmez. Yeni loyalty yalnız rezervasyon tesislerine odaklanır; spor okulu çocuk verileri ve müşteri sosyal profili karışmaz.
- Sadakat ödülü programını işletme kendi koşullarıyla yönetebilir; ödül/puan değerleri örnek. Örn. 5 tamamlanan uygun rezervasyondan sonra tesis sponsorlu avantaj yalnız demo. Platform genelinde cüzdan/transfer/para çekme yok. Ödül mekanizması bütçe, sponsor, kural versiyonu, tarih, iptal/iade ve kullanım sınırları akışını açıklamalı, finansal oran veya gerçek sözleşme sunmamalı.

## 3. Ortak UI/UX standardı
- Önce Olleyy marka ve uygulama tasarım dili incelemesi: renk, tipografi, ikon, spacing, button, form, tablo, kart, nav, modal, toast, focus, mobil davranış. Mevcut UI'dan görsel referans mümkünse ekle; marka rengi kesinleşmediyse geçici token ve varsayım olarak işaretle. Markaya sadık, modern ve kendi içinde özgün tasarım. Görsel kirlilik, rastgele dekoratif sayaçlar ve jenerik dashboard şablonları yok.
- B2B masaüstü ekranı 1440 ve 1280 genişliklerinde; gerçekçi operasyonel içeriğe alan. Antrenör ve veli mobil öncelikli 390px/360px; müşteri mevcut app/web rezervasyon diline uygun 390px + desktop. Responsive: taşma, kesilme, sayfalar arası tutarsızlık yok. Türkçe locale, tarih/saat, TRY; kontrast, odak, klavye erişimi, gerekli label, dokunma hedefi.
- Tek giriş prototipi: **index.html**; rol/işletme/şube seçimi demo amaçlı görünür, gerçek login değildir. Tüm ekranlara bir demo giriş menüsü ve akış içi doğal navigasyon. Ekran/role/context değişimlerinde kurgusal fixture tutarlı olmalı; demo reset. Simülasyonda state memory veya localStorage kullanılabilir; sadece sentetik içerik.
- Her ekranın gerçekçi boş, yükleniyor/başarı/hata, yetkisiz, kapasite/çakışma, filtre, onay/iptal durumları (uygunsa). Tıklanamayan önemli buton, sahte link, dead-end ve lorem ipsum yok. UI gösteremediği üretim kuralını handoff notu açıkça tarif eder. Hesap/ödeme/permission doğrulaması simüledir, gerçek güvenlik kanıtı değildir.

## 4. A — Spor okulu / Club Management ekranları
### A1 Yönetici (masaüstü, responsive)
Özet: bugünün dersleri, başvurular, aktif sporcular, geciken aidatlar, hızlı aksiyonlar. Sol nav: Sporcular; Başvurular; Sporcu Grupları; Ders Programı; Antrenörler/Personel; Finans; İletişim; Raporlar; Şube/Ayarlar. Mevcut Olleyy Business nav'a uyarlanır; yalnız ilgili role/modüle açılır.
- Başvuru listesi, detay, onay/ret (gerekçe), kapasite uyarısı, onaydan sporcu kartına geçiş.
- Sporcu listesi/detay/düzenle (aktif/pasif, grup, kayıt, veli, belgeler, ders ve aidat özetleri); filtre/arama; belge örnekleri yalnız sahte meta.
- Sporcu grupları: liste/kartlar, oluştur/düzenle, branş, yaş, antrenör, plan, kapasite, üye listesi; sporcu ekleme, çıkarma ve transfer; doluluk/çakışma.
- Ders programı hafta/ay; yeni ders/tekrar/tatil/özel gün, saat değişimi/iptal/telafi, antrenör ve mekan; grup kapasitesi.
- Finans: dönem aidatları, sporcu borç/alacak, otomatik aidat kuralı, kısmi iç muhasebe kaydı, toplu kayıt, ek ücret, tahsilat durumu/gecikme, makbuz/fiş önizleme (resmi belge değil), düzenli gider, personel maaş/avans/prim, gelir-gider, finans raporları. İlgili olaylar mock; müşteri online ödemesi ayrı görünür.
- İletişim: grup duyuru, kişisel mesaj, işlem bildirimi tercihleri/önizleme; okunma durumu. Raporlar: devamsızlık, aidat tahsilat, gelir-gider, grup/ders doluluğu; date/group/branch filters; export önizleme. Personel ve yetki/şube ayarı, izin ve görev yönetimi.

### A2 Antrenör (mobil)
Bugün ve haftalık dersler; yalnız atanmış grup ve şubeler. Yeni ders ekleme, düzenleme/iptal, şube/grup seçimi, çakışma uyarı, telafi. Ders listesi → öğrenci yoklama (katıldı/gelmedi/mazeretli) toplu başlat + tekil değişiklik → kaydet → özet; mazeret notu, yanlış kaydı düzeltme örneği. Duyurular ve kendine ait izin/görev. Maaş/veli finansı gibi izinsiz ekranları gösterme.

### A3 Veli (mobil)
Doğrulanmış veli ekranı demo; iki çocuk arasında geçiş. Ana sayfa, ders programı/iptal-yeni saat, yoklama geçmişi, dönem aidat ve kalan borç, **Olleyy ile online öde** (mock ödeme sonucu), bildirim/duyuru ve kulübe özel mesaj. Çocuk değiştirince tüm bilgiler güncellenir; çocuk A'nın bilgisi B'ye karışmaz. Çocuklar sosyal/loyalty profillerine eklenmez.

### A4 Senaryo / izlenebilir iş envanteri (V7.4 — 32 madde)
Her story bir ekran/etkileşim veya açık handoff kuralına bağlanacak; atlanmaz. P0/P1/P2 önceki öneri önceliği, paket entitlement üretime taşınmayacak.
| ID | UI/UX teslimi | Öncelik |
|---|---|---|
| OLB-SP-01 | Online sporcu başvuru formu, eksik alan ve tekrar başvuru uyarısı | P0 |
| OLB-SP-02 | Başvuru onay/ret, kapasite kontrolü, gerekçe | P0 |
| OLB-SP-03 | Aktif/pasif sporcu yönetimi, filtre ve geçmiş | P0 |
| OLB-SP-04 | Sporcu evrakları/belge arşivi ve izinli indirme maketi | P0 |
| OLB-VL-01 | Veli-çocuk eşleştirme ve davet/doğrulama durumu | P0 |
| OLB-VL-02 | Birden fazla çocuk seçici | P0 |
| OLB-VL-03 | Veli ders takvimi; iptal ve yeni saat | P0 |
| OLB-VL-04 | Veli yoklama geçmişi | P0 |
| OLB-VL-05 | Veli aidat ve borç bilgisi | P0 |
| OLB-VL-06 | Veli-kulüp iki yönlü mesaj | P1 |
| OLB-AN-01 | Antrenöre özel mobil yönetim paneli | P0 |
| OLB-AN-02 | Mobil yoklama; tekrar düzenleme | P0 |
| OLB-AN-03 | Mazeretli/izinli devamsızlık ve not | P0 |
| OLB-AN-04 | Ders iptal/saat değişikliği | P1 |
| OLB-AN-05 | Telafi dersi, kaynak ders ve hak | P1 |
| OLB-AN-06 | Tarih/grup/sporcu filtreli devamsızlık raporu | P1 |
| OLB-FN-01 | Otomatik aylık aidat kuralı, dönem önizleme | P0 |
| OLB-FN-02 | Kısmi iç muhasebe kaydı, kalan bakiye | P0 |
| OLB-FN-03 | Sporcuya özel ek ücret tanımlama | P1 |
| OLB-FN-04 | Düzenli gider şablonu | P1 |
| OLB-FN-05 | Personel maaş, avans ve prim takibi | P1 |
| OLB-FN-06 | Excel/PDF finansal rapor önizleme | P1 |
| OLB-PE-01 | Personel özel yetki matrisi | P1 |
| OLB-PE-02 | Personel izin yönetimi | P2 |
| OLB-PE-03 | Personel görev atama/durum | P2 |
| OLB-PE-04 | Şubeye özel kullanıcı erişimi ve bağlam | P0 |
| OLB-IL-01 | Grup bazlı duyuru oluşturma | P1 |
| OLB-IL-02 | Devamsızlık bildirim senaryo/tercihi | P1 |
| OLB-IL-03 | Ders iptal/değişiklik bildirimi | P1 |
| OLB-IL-04 | Paket yenileme hatırlatma tercihi | P1 |
| OLB-IL-05 | Duyuru okunma takibi | P1 |
| OLB-IL-06 | Opt-in doğum günü bildirim ayarı | P2 |

### A5 Tamamlayıcı altı iş (önceki kullanıcı talepleri)
| ID | UI/UX teslimi |
|---|---|
| CLUB-GRP-01 | Grup oluşturma ve düzenleme; kapasite/grup transferi; grup listesi ve detay |
| CLUB-CAL-01 | Antrenörün yetkili ders eklemesi, hafta/ay, tekrar, tatil ve çakışma |
| CLUB-PAY-01 | Veli üzerinden online ödeme: doğru borç/tutar, mock başarı/başarısız/iptal |
| CLUB-FIN-02 | Sporcu bazlı borç/alacak, toplu iç muhasebe, makbuz/fiş önizleme, gecikme/hatırlatma |
| CLUB-RPT-01 | Devamsızlık, aidat tahsilat, gelir-gider, grup/ders doluluk raporları |
| CLUB-COM-01 | Toplu grup duyurusu, kişisel mesaj, otomatik işlem SMS/e-posta/push ayarı (gerçek gönderim yok) |

**Kritik A uçtan uca tıklanabilir demo:** Veli online başvuru → kulüp yönetici onay → sporcu kartı → gruba atama → antrenör ders ekle → öğrenci yoklama → veli ders/yoklama → aidat ve mock Olleyy online ödeme → yönetici aidat durumu. Ayrı örnek: pasife al, kapasitesi dolu gruba transfer dene, ödeme başarısız, tekrar eden aidat uyarısı. Her roller arası geçiş aynı sentetik veri setine bağlı olsun.

## 5. B — Rezervasyon tesisleri Loyalty (garanti yok)
### B1 Tesis yönetim paneli
Mevcut rezervasyon takvimi ve müşteri/kampanya alanlarının nasıl genişletileceğini göster. Loyalty menüsü yalnız rezervasyon tesisine.
1. Loyalty özet: aktif program, tamamlanan uygun rezervasyon, kazanılan/kullanılan hak, bütçe, tekrar rezervasyon göstergesi. Metric veri seti tutarlı ve kurgusal.
2. Program listesi; oluştur/düzenle: program adı, ödül tipi (ziyaret/damga veya kupon), kazanım eşiği ve koşullar, geçerli saha/branş/saat, süre, maksimum kullanıcı kullanımı, bütçe, sponsor, kural özeti; önizle/etkinleştir/duraklat/sonlandır. Kurallar örnek, onay bekler.
3. Müşteri sadakat geçmişi ve program raporu (yalnız işletmeye ait veri, gereksiz PII yok); işlem detayında rezervasyon durumu, kazanım, kullanım, iptal/iade/tarih geçmişi. Kural değişiminde verilmiş hakkın durumu için açık not.
4. Örnek durumlar: aktif/pasif program, bütçe dolu, iptal/no-show ödülsüz, iade ile kazanım geri alınmış, kullanımda süresi dolan/yanlış tesis kuponu. İnsan tarafından değiştirilen bakiyeyi gerçek işlem olarak simüle etme.

### B2 Müşteri app/web
Mevcut keşif → tesis detay → müsaitlik → rezervasyon adımları korunur. Tesis detayda (uygunsa) sadakat programı ve şartları; rezervasyon özetinde mevcut hak ve uygulanabilir örnek avantaj, hak ayrıldı/kullanıldı/başarısız durumları; rezervasyon tamamlanınca kurgusal ödül kazanımı. Profil altında avantajlarım, kazanım/kullanım geçmişi, son kullanım ve tesis kapsamı. Favori/geçmişten yeniden rezervasyon: zaman/saha önerisi, müsaitlik ve fiyat yeniden seçilir, otomatik ödeme yok.
- Önerilen demo örneği: 5 uygun tamamlanan rezervasyonda tesis sponsorlu indirim kuponu; 4/5 iken rezervasyon tamamlandı → 5/5, kupon kazanıldı → sonraki normal rezervasyonda indirimi seç → checkout maketinde fiyat özeti/başarı. Kupon oranları ve fiyatlar örnek, gerçek değildir. İptal/no-show, iade, geçersiz tesis, expired, limit, başarısız ödeme durumlarına erişilebilir alternatif yollar.
- Sadakat ödülü yalnız tamamlanan uygun ve online ödeme durumu doğrulanmış rezervasyon için açıklanır. Üretim sistemi olay/işlem detayını yazılım ekibi belirler. Tarayıcı içinde gösterilen durum gerçek ödeme, yetki veya güvenlik değildir.

### B3 Normal rezervasyon çevresinde sosyal bağlılık — ayrı ikinci tasarım dilimi
Kendi rezervasyonu olan kullanıcı etkinlik/grup oluşturur, arkadaşlarını linkle davet eder, kimlerin geleceğini görür, önceki grubuyla kolay tekrar rezervasyon yapar. Davet kabul/ret/iptal, grup sahibi/üye, görünürlük, bildirim tercihleri; rezervasyon değişti/iptal oldu bilgisi. Profil: doğrulanabilir rezervasyon/aktivite tarihçesi ve görünürlük tercihleri; çocuk profili yok. Daha sonraki opsiyonel tasarımda kullanıcıların kendi organizasyonları için eksik oyuncu/rakip ilanı; block/report, opt-in, kullanıcı izin ve konum sınırları. Olleyy tarafından maç organize edilmesi veya bir maçın garanti edilmesi yok. Turnuva, live score, diziliş editörü, kişisel saha içi performans detayları, kontenjan üzerinden katılım satışı yok.
| ID | UI/UX teslimi |
|---|---|
| LOY-01 | Normal rezervasyon tamamlanma/ödeme/iptal/iade senaryoları görsel durum akışı |
| LOY-02 | Tesis sadakat programı yönetimi, koşul ve bütçe |
| LOY-03 | Kazanım geçmişi, geri alma/durum açıklaması (UI mock) |
| LOY-04 | Müşteri avantajları ve koşullar |
| LOY-05 | Normal checkout sırasında kupon/ödül seçimi ve fiyat özeti (UI mock) |
| LOY-06 | İptal/iade/no-show ve ödül geçmişi |
| LOY-07 | Tesis loyalty raporu ve bütçe |
| LOY-08 | Favoriler/geçmişten yeniden rezervasyon |
| LOY-09 | Normal rezervasyona bağlı private etkinlik/arkadaş daveti |
| LOY-10 | Kalıcı arkadaş/spor grupları |
| LOY-11 | Rezervasyon/davet hatırlatma ve tercih |
| LOY-12 | Spor aktivite geçmişi ve görünürlük |
| LOY-13 | Opsiyonel kullanıcı organizasyonu eksik oyuncu/rakip ilanı ve moderasyon |
| LOY-15 | Opsiyonel aktivite görevleri / seviye; ödül şartları ürün sahibine bağlı |
| LOY-16 | Opsiyonel davet/referral teşviki ve tesis seçili saat avantajı; bütçe ve onay |
**LOY-14 iptal edildi / kapsamdan kaldırıldı.** Bu satır için ekran, flow, maket, backlog veya kabul işi hazırlanmayacak. LOY-13/15/16 yalnız CTO/CEO kabulünden sonra tasarım opsiyonu; ilk prototipe zorunlu şekilde ekleme. 32 + 6 club ve 15 loyalty kalemi = 53 izlenebilir tasarım kalemi (garantili maç işi hariç).

## 6. Claude görev sırası (tasarım milestone'ları)
| Faz | Öncelik | Teslimat / geçiş kapısı |
|---|---|---|
| D0 — UI inceleme & tasarım sistemi | İlk | Mevcut marka/ekran referansı ve erişim sınırları, rol bazlı bilgi mimarisi, ekran envanteri, renk/font/components, storyboard; CTO incelemesi |
| D1 — Kulüp yönetici prototipi | 1 | Dashboard, başvuru→sporcu→grup, ders takvimi, temel finans ve yönetim; tıklanabilir HTML, tüm temel states |
| D2 — Antrenör ve veli mobil | 2 | Antrenör ders/yoklama, veli çoklu çocuk/aidat/online ödeme maketi; D1 ile aynı fixture; kritik A akışı çalışır |
| D3 — Tesis Loyalty yönetimi + müşteri | 3 | Program oluşturma, örnek kazanım/kullanım/iptal, tekrar rezervasyon; kritik B akışı |
| D4 — Sosyal tasarım (gated) | 4 | Normal rezervasyona bağlı arkadaş daveti ve grup düzeni; kapsam dışı garantiye girilmez; opsiyonel ilan/aktivite/referral sonradan |
| D5 — Birleştirme, UX QA ve geliştirici devir | 5 | Tek index, mobil/desktop ekran görüntüleri, UI component listesi, sahte durumlar/fixture, traceability ve handoff; CEO/CTO kabul |

D0'da ürün sahibi onayı beklenen kritik görsel ve kural kararlarını sor; geri kalan tasarım için inisiyatif al. Tek ajan ve repo üzerinde küçük iterasyonlarla ilerle. D1-D3'ü bağımlılıklarına göre kontrol ettir, D4 opsiyonları önden dayatma, D5'te tüm yolları yeniden test et. Süre tahmini D0'dan sonra, üretim sprinti değil. Kalite hedefi: birkaç görsel değil, gerçek bir geliştiricinin tek HTML'den tüm davranışı anlayabileceği tasarım.

## 7. Teslimat klasörleri ve yazılım ekibi handoff
Önerilen yapı (repo içinde, üretim kaynak kodu DEĞİL):
- prototype/index.html (tek giriş; mümkünse tek HTML dosyası, bağımlılıksız/offline açılabilsin; gerekiyorsa yan assets/ ile birlikte)
- prototype/assets/ (kullanım hakkı doğrulanmış Olleyy referansları, özgün ikon/illustration; harici rakip asset yok)
- docs/DESIGN_SYSTEM.md (token değerleri, typography, spacing, durumlar ve komponent davranışları)
- docs/SCREEN_MAP.md (ekran ID, rol, giriş yolu, eylem, sonuç, edge state ve referans story ID)
- docs/HANDOFF.md (her ekran: alan/validation, görünürlük/rol, veri beklentisi; domain ve event iş kuralları yalnız doğal dil; açık varsayımlar, gerçek backend/PSP entegrasyonunun yazılım ekibine ait olduğunu belirt)
- docs/QA.md (tıklanan yollar, mobil/desktop viewport bulguları, screen captures; tasarım kabul kriterleri — üretim QA iddiası değil)
- screenshots/ (her kritik ekranın 1440/390 px görünümü, durumlar; sadece kurgusal veri)
- İsteğe bağlı tek ZIP: index.html + asset + devir notları, yazılım ekibi için doğrudan açılabilir. Ağ çağrısı, gerçek servis, API key, gerçek kullanıcı bilgisi, çalıştırma server'ı zorunlu değil. Tarayıcıda dosyayı açmak yeterli olsun.

### Handoff notlarının asgari iş kuralı içeriği
- Roller ve görünürlük: şirket/şube/grup/veli ilişkisi ve plan erişimi, yalnız yetkili aktör; UI gizleme gerçek güvenlik yerine geçmez.
- İş akışlarının state geçişi, veri kaynağı önerisi, hata ve geri alma. Örn. aynı aylık aidat veya yoklama iki kere oluşmamalı; sporcu pasife alınca geçmiş saklanır; iki velinin farklı çocuk verisi karışmaz; kapasite dolu olunca onay/transfer reddedilir. Online ödeme sonucu sağlayıcıdan doğrulanmalıdır (tasarımda mock).
- Rezervasyona bağlı ödül tekilleştirme, iptal/iade, sponsor bütçesi, geçerli tesis ve zaman, bir hakkı iki defa kullanmama: açıklama ve ekran varyantı, hiçbir backend implementasyonu yok.
- Örnek fiyat/ödül/abonelik yetkisi açıkça işaretlenir; dönüşüm oranı veya sonuç verisi uydurulmaz. Üretim analitiği, altyapı seçimi, test/provider, migration, KVKK/finans uzmanı, canlı no-show/iade politikası sonraki yazılım ekibine ait karar notlarıdır.

## 8. Tasarım kabul listesi
- [ ] Güncel Olleyy görsel diliyle uyum geri bildiriminde onaylandı; referansa erişilemediyse varsayımlar kaydedildi.
- [ ] 53 story ID ekran/akış/hand-off kuralına eşlendi; opsiyonel/gated olanlar ayrı işaretli. LOY-14 kapsam dışı.
- [ ] Tıklanabilir HTML tek girişten açılır; fake login, role switch ve fixture reset demo ibaresi taşır. Gerçek giriş/ödeme/mesaj veya network side effect yok.
- [ ] A ve B kritik akışları gerçekçi sentetik verilerle sonuna kadar tıklanır, ekranlar arasında state tutarlıdır; gerekli hata/boş/başarı durumları görülebilir.
- [ ] Desktop 1440/1280 ve mobil 390/360; tablo, form, modal, takvim, touch/focus ve Türkçe karakterler okunur; kırık link/düğme/taşma yok.
- [ ] Güncel navigasyon mevcut Olleyy'i gereksiz yere yeniden tasarlamaz, sadece yeni modülleri ekler. Çocuk, veli ve finance bağlamı sosyal/loyalty alanına taşınmaz.
- [ ] Her önemli UI akışı, business rule, veri alanı, izin ve validation devir dokümanında; mock ile gerçek uygulama açıkça ayrılmış.
- [ ] Ekran görüntüleri ve dev handoff README ile birlikte repo PR'ında. CTO inceleme/feedback ve CEO tasarım kabulü. Üretim kodu teslimatı veya deployment yok.

## 9. Claude için çalışma emri (ilk teslim D0/D1)
Claude, sen bu projede **uygulama geliştiricisi değil, ürün tasarımcısı ve UI/UX prototip uzmanısın**. Olleyy yazılım ekibinin daha sonra uygulayacağı tasarımı anlaşılır ve kullanılabilir hale getir.
1. Bu README'yi ve GitHub master issue'yu oku. Repo boş olduğu için üretim kodu arama veya yeni üretim app scaffold başlatma; sadece tasarım dokümanı + HTML/CSS/JS maket.
2. Olleyy web ve mümkünse mevcut mobil/business ekranlarını incele. Erişemediğini belirt ve gerekirse ekran görüntüsü/referans iste. Referanslardan marka token ve navigation çıkar. Altıpas'tan yalnız sosyal bağlılık prensipleri; garantili maçlar yok.
3. Önce D0 tasarım sistemi, bütün ekran/rol haritası ve ortak sentetik fixture; ardından D1'de kulüp başvuru→sporcu→grup akışını yüksek fidelity UI ile tıklanabilir hale getir. D1 teslimi diğer ekranların placeholder taslağıyla değil, en az bu akış baştan sona çalışacak seviyede olmalı. D0/D1 draft PR ve 1440/390 görselleri. CTO görsel inceleme sonrası D2/D3.
4. Her PR'da ekran yollarını, story ID kapsamını, açık tasarım kararlarını, neyin mock olduğunu, tıklanarak doğrulanan yolları ve kalan işi raporla. Değişiklikleri tasarım reposuna commit et, üretim reposuna dokunma.
5. Gerçek kayıt/auth, finans hareketi, ödeme entegrasyonu, prod deploy, yeni API/schema, framework altyapısı, sunucu, CI release, çalışma ortamı satın alma veya harici veri gönderme yok. Yalnız prototip ve tasarım handoff.
6. Garantili maçlar her koşulda dış kapsam. Tasarımın parçası olarak da eklenmeyecek.

**İlk kabul kapısı:** D0 + örnek D1 yönetici akışı + tıklanabilir prototip ve ekran görüntüleri. CTO'dan tasarım onayı aldıktan sonra D2 ile devam.