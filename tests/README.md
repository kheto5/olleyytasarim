# Tasarım QA betikleri

Bu betikler prototipi bir DOM ortamında (jsdom) açıp tıklar. Gerçek tarayıcı testi değildir; gerçek tarayıcı sonuçları `docs/QA.md` içinde ayrı raporlanır.

```
npm install jsdom
node tests/flow.js prototype     # D1 yolları
node tests/flowR1.js prototype   # CTO #10: tekrar başvuru ve kapasite
node tests/flow2.js prototype    # D2 kritik A akışı
node tests/flow3.js prototype    # D3 kritik B akışı
node tests/flowR3.js prototype   # CTO #10: sadakat kuralları
node tests/flowR4.js prototype   # CTO #10 2. kontrol: kupon kazandıran rezervasyonun iadesi
node tests/flow4.js prototype    # D4: davet, grup, tekrar rezervasyon, aktivite ve tercihler
node tests/flowR5.js prototype   # CTO D4 kabul denetimi: grup görünürlüğü, kapasite, saat (negatif)
node tests/flowR6.js prototype   # CTO D4 R5: son onay, eski grup seçimi, üyelik işlemleri, davet düğmesi (negatif)
```

Her betik sonunda `ALL GOOD` veya hata listesi yazar.
