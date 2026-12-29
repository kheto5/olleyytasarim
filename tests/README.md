# Tasarım QA betikleri

Bu betikler prototipi bir DOM ortamında (jsdom) açıp tıklar. Gerçek tarayıcı testi değildir; gerçek tarayıcı sonuçları `docs/QA.md` içinde ayrı raporlanır.

```
npm install jsdom
node tests/flow.js prototype     # D1 yolları
node tests/flowR1.js prototype   # CTO #10: tekrar başvuru ve kapasite
```

Her betik sonunda `ALL GOOD` veya hata listesi yazar.
