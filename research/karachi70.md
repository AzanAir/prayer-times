# Karaçi · Binoria’nın öğle başlangıcı ve bir dakikalık pay

[Benûrî’nin barındırdığı daimî çizelgede](karachi65.md) ayrı öğle dakikası bulunmuyor. Farklı bir kurum olan [Jamia Binoria Aalamia’nın Urduca ana sayfası](https://binoria.com.pk/ur/) ise اوقات نماز bölümünde ظہر alanını açıkça gösteriyor. Notta bunların hesaplanmış namaz başlangıçları olduğu ve cemaat saatlerinin yerel camiden teyit edilmesi gerektiği yazıyor.

Kurumun [vakit betiğinin](https://binoria.com.pk/assets/js/islamic-prayers-v2-ur.js) 3–10. satırlarında varsayılan yer 24,8607° K ve 67,0011° D, saat dilimi Asia/Karachi. Hesap yöntemi Karachi, ikindi tercihi Hanefî. Kurumun sayfaya yüklediği [Adhan 4.4.3 dosyasında](https://binoria.com.pk/assets/vendor/adhan-4.4.3.min.js) `Karachi` tanımı 18°/18° ve `methodAdjustments.dhuhr=1` içeriyor. Böylece bu sayfada öğleye **bir dakika eklendiğini** doğrudan doğrulayabiliyoruz. Bu payın kaynağı yazılımda seçilen hazır ayar. Kurumun aynı payı ayrıca dinî kural olarak kararlaştırdığını gösteren belge bulamadık.

## Yerel hesap deneyi

Güncel ekran her gün tarayıcıda hesaplanıyor. Kaynakta tarihli yıllık saat dizisi yok. [Depodaki Adhan ayarı](../src/vendor/adhan/CalculationMethod.ts#L19) ile aynı parametreleri kurup [AzanAir Karaçi hesabını](../src/methods.ts) sınadık. Fark AzanAir eksi yerel Adhan denemesi. Birinci sütunda her iki hesap Binoria noktasında. Son iki sütunda yalnız AzanAir koordinatını VSUY9’a (24,8608° K ve 67,0104° D) değiştirdik.

| Yıl | Aynı noktada −1 dk | Katalogla −1 dk | Katalogla −2 dk |
|---|---:|---:|---:|
| 2026 | 365 | 350 | 15 |
| 2027 | 365 | 349 | 16 |
| 2028 | 366 | 354 | 12 |

1.096 günün 43’ünde koordinat farkı yuvarlanan dakikayı da değiştirdi. Bu, [Rabania Ghousia’nın yedi günlük karşılaştırmasındaki](karachi65.md) tek yönlü fark için olası bir açıklama. İki kurumun aynı yazılımı kullandığını göstermiyor.

Bu deneme bir hesaplama seçeneğinin etkisini ölçüyor. 1.096 günü resmî takvim örneklemine eklemedik. Varsayılanı değiştirmedik. Benûrî için ayrıca tarihli, doğrudan basılmış bir öğle başlangıcı doğrulanamadı.

Yerel tekrar komutu `TZ=UTC node test-data/private/swarm/karachi70/replay.mjs`. İndirilen kurum betikleri yalnız metin olarak incelendi. Hesaplar depodaki kodla yapıldı.
