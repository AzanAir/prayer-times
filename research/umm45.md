# Mekke · 1448 yılı takvimi

[Kral Fahd Kur’an-ı Kerim Basım Kompleksinin Mekke takvimi](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf) 16 Haziran 2026–5 Haziran 2027 arasında 355 gün içeriyor. [Ümmü’l-Kurâ sitesindeki](https://ummulqura.org.sa/ar/prayer-times/makkah) önceki beş şehir-günlük karşılaştırmayla 25 ve 26 Aralık 2026 tarihleri örtüşüyor. On iki vakit iki kaynakta da aynı. Yeni takvim 353 ek şehir-gün sağlıyor. Bu Mekke karşılaştırmasına diğer üç şehri katmadık. PDF üzerinden kurumun hesaplama yazılımını veya kesin koordinatlarını doğrulayamıyoruz.

Önceki Mekke noktası (9TBAN, 21,399587° K, 39,820917° D, Asia/Riyadh) sabit tutuldu. Güneş merkezinin −18,5° ve −50′ geçişlerini, meridyen geçişini ve tek gölge ikindisini ayrıca [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) 4.2.1 ile basınç sıfırken hesapladık. Yatsı için iki hesap da aynı basılı ay kuralını sınadı.

| ±1 dakika | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Varsayılan, hep 90 dakika | 355 | 355 | 355 | 355 | 354 | 325 |
| Ramazan sayfasında 120 dakika | 355 | 355 | 355 | 355 | 354 | 354 |
| PyEphem, aynı ay kuralı | 355 | 355 | 355 | 355 | 354 | 354 |
| Farklı yuvarlama denemesi | 355 | 355 | 355 | 355 | 355 | 355 |

[Şaban’ın son satırı](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=8) ile [Şevval’in ilk satırında](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=10) 90 dakika, [Ramazan’ın 29 satırında](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9) 120 dakika var. Bu basılı takvimi karşılaştırırken 8 Şubat–8 Mart 2027 günlerinde `ramadanNight: true` verdik. Bu seçim yayımlanan tabloyla sınırlı. Gerçek uygulamada yerel duyuru ayrıca kontrol edilmeli.

[15 Ekim 2026](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=5) akşam ve yatsı iki hesapta da iki dakika erken. Basılı satırı ayrıca görsel olarak kontrol ettik. Güneşi aşağı, diğer beş vakti yukarı yuvarlamak bütün farkları bir dakika içine getirdi. Ancak bu deneme sırayla 64, 6, 5, 18, 9 ve 9 birebir eşleşmeyi değiştirdi. Genel kural olarak benimsemedik.

[Sonuçlar](../site/calendar/review/umm45.json) vakit başına birebir, ±1, ±2 ve ±3 dakikayı saklar. Ayların sütun konumlarıyla ayrıştırılan 355 satırda hicri ve miladi gün numaraları tek tek kontrol edildi. Ham takvim ve önceki beş satır yerel arşivde kalır. Özel PDF yolu `test-data/private/swarm/umm45/makkah.pdf`. Kütüphane derlendikten sonra PyMuPDF ve PyEphem 4.2.1 bulunan ortamda denetimi tekrarlamak için

```sh
node research/umm45.mjs "$FIVE_DAY_CSV" python3
node --test test/umm45.test.mjs
```
