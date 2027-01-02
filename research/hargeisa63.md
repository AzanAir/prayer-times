# Hargeysa · İlçe içinde başka bir nokta altı vakti açıklayabilir mi?

**2027 dünya hesabında, OCHA ilçe çokgeninin içinde hiçbir sabit nokta altı vakitte ayrı ayrı %99’u ±1 dakika içinde karşılayamıyor.** ±3 dakikada eşik aşılabiliyor ancak taranan yerleşimler arasında en yakın başarılı örnek katalogdan 31,84 km uzakta. Bu sonuç bir koordinat hatasını kanıtlamıyor.

## Bağımsız yerleşim kaydı

[Somali Yerleşimleri 2022](https://data.humdata.org/dataset/cod-st-som) dosyasının [11.283 kaydını](https://data.humdata.org/dataset/a9842100-0f5a-498b-956e-b0990e9e86a5/resource/9ee1df23-8015-40ac-b8b6-193c569dbe3c/download/som_settlements_2022.zip) inceledik. Kaynak FAO, UNHCR, UNSOS, IOM-DTM ve PRMN/OCHA, lisans CC BY-IGO. Kayıtlar farklı yıllara ait. Taramada yerleşim dosyasının ilçe adlarını ve ayrı bir denetimde [OCHA idari sınırlarını](https://data.humdata.org/dataset/cod-ab-som) kullandık. Bu sınırlar dinî yetki alanlarını veya güncel belediye sınırlarını göstermeyebilir.

Hargeysa/Hargeisa ve yazım varyantlarını arayınca iki yerleşim bulundu. Hargeysa ilçesindeki kayıt TMBJ3 noktasından 163 m, Jilib’deki adaş 1.019 km uzakta. [Merkez cami](https://so.near-place.com/hargeisa-central-mosque-hargeisa/en) 471 m ve [2023 tarihli coğrafi araştırmadaki şehir noktası](https://www.mdpi.com/2071-1050/15/10/8192) 603 m uzakta. [Drenaj çalışmasında](https://ir.amu.edu.et/xmlui/bitstream/handle/123456789/2775/final%20THESIS%208.pdf?isAllowed=y&sequence=1#page=35) verilen nokta ise 1,59 km uzakta. Bu noktaların hiçbirinde tek bir öğle bile ±1 dakika içinde değil.

| Her vakitte en az 362/365 | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|
| İlçedeki 431 yerleşimden geçen | 0 | 29 | 97 |
| Kataloğa en yakın geçen yerleşim (km) | — | 58,823 | 31,843 |
| Sınırdaki 254 köşeden geçen | 0 | 25 | 34 |

[Önceki deneyin](africa45.md) bir derece doğuya kaydırılmış noktasına en yakın kayıt Afka arooryeed. Owdweyne ilçesindeki bu yerleşim deneme noktasından 9 km, katalogdan 116 km uzakta. Orada 2.190 vaktin tamamı ±1 dakika içinde. Ancak yerleşimin adı ve ilçesi farklı. Burası için hesaplanan vakitleri Hargeysa puanına katmadık.

## Çokgenin tamamı için sınır

Hesap [mevcut dünya profilinin](../src/turkey.ts) sabit günlük güneş modeli ve Africa/Mogadishu için geçerli. Öğle, enlemden bağımsız olarak tarihe bağlı bir sabitten doğu boylamının dört katı çıkarılıp en yakın dakikaya yuvarlanıyor. Her gün için basılı öğleden en fazla bir dakika geç kalmaya izin veren en batı boylam sınırını çıkardık. 365 günde en fazla üç hataya izin verildiğinden dördüncü en büyük alt sınır aşılmalı. ±1 dakikada bu değer 44,81111157° D. ±2 ve ±3 dakikada sırasıyla 44,56111157° ve 44,31111157° D.

İlçe çokgenini daha geniş 44,8111° D kesiminden doğuya doğru kırptık. Doğrusal kenar kesişimleri ile içerdeki köşelerin en güneyi 9,7830037° K, en doğusu 44,8976822° D. İzin verilen alanı biraz daha genişletip 9,783° K ve 44,8977° D’yi güneydoğu köşesi aldık.

Aralıkta modelin güneş sapması δ her gün −20°’nin altında. Doğuş için h = −0,833° ve enlem φ olmak üzere cos(H)’nin φ’ye göre türevinin işareti sin(h)sin(φ) − sin(δ) ile aynı ve bu aralıkta pozitif. Kuzeye gidildikçe saat açısı H küçülüyor, doğuş gecikiyor. Batıya gidildikçe güneş öğlesi ve doğuş gecikiyor. Böylece en erken doğuş genişletilmiş kutunun güneydoğu köşesinde. Bu noktada bile 17, 19, 21, 23 ve 25 Aralık’ta doğuş iki dakika geç. En çok 360/365 mümkün. Bu sınır başka bir kurumun ufuk payı veya yuvarlama kuralını kapsamaz.

[Sonuçlar](../site/calendar/review/hargeisa63.json) arşivdeki aynı 365 günü koruyor. Yeni Diyanet isteği yapılmadı. 2022 yerleşim ZIP’i özel arşivde `swarm/hargeisa63/settlements.zip` olarak saklandı. Diğer girdiler önceki [ilçe kontrolü](africa48.md) ile aynı.

```sh
node research/hargeisa63.mjs
node --test test/hargeisa63.test.mjs
```
