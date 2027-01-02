# Marl-Hamm · gündüz saatlerinden konum seçilebilir mi?

[Diyanet 10200](https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times) için 2027 arşivinde 365 gün var. İlk incelemedeki [OpenStreetMap noktası](https://mapcarta.com/18168156) (51.72056, 7.17091) ile [GeoNames noktası](https://www.geonames.org/2911239/hamm.html) (51.72341, 7.17098) Haltern’e bağlı Hamm için iki ayrı kayıt. [Katalogdaki Marl-Hamm](https://www.geonames.org/11611460/) (51.68363, 7.13107) ayrı bir yer. Üçü de Europe/Berlin saat diliminde.

11 adayı ocak–mart dönemindeki güneş, öğle, ikindi ve akşam vakitlerinin birebir eşleşme sayısıyla sıraladık. İmsak ve yatsı bu sıralamayı etkilemedi. Adayları seçerken yıllık sonuçlar daha önce görüldüğü için bu geriye dönük bir duyarlılık analizi.

| Nokta | İlk üç ay gündüz birebir / 360 | Mayıs–ağustos imsak ve yatsı ±1 / 246 | Yıllık altı vakit birebir / 2190 | Önceden birebir olup kaybedilen |
|---|---:|---:|---:|---:|
| U3YA6 | 272 | 18 | 1525 | 0 |
| Hamm-Bossendorf | 356 | 246 | 2101 | 46 |
| Bossendorf | 355 | 246 | 2103 | 50 |
| Hamm OSM | 346 | 246 | 2067 | 2 |
| Hamm GeoNames | 346 | 246 | 2077 | 1 |

Katalogda yıl boyunca imsak ve yatsıda 730 vaktin 484’ü ±1, 500’ü ±3 dakika içinde. Yılın tamamında bir dakikayı aşan 246 vakit ile yaz örneğindeki 246 vakit farklı kümeler. İlk dört adayın hepsinde 730 vaktin tamamı ±1 içinde. [18° geçiş günü](marl62.md) bu ortak sonucu açıklıyor. En yüksek gündüz puanı en az kayıp sağlayan noktayı seçmiyor.

[Kıble verileri](marl80-meta.md) iki noktayı ayırmıyor. [Temmuz 2026](marl80-de.md) ikincil kaynaktan geldi ve geçiş günlerini kapsamıyor. [Sekiz şehirdeki sınır deneyi](marl80-polar.md) hem kuzey hem güney yönünde değişimler gösterdi. U3YA6 ve üretim hesabı korundu. 2023 veya 2031 için 10200 kimlikli mayıs geçiş kaydı ya da kurumun referans koordinatı yeni kanıt sağlayabilir.

Özel arşiv kuruluysa depo kökünde `npm run build && node research/marl80.mjs` ile [11 satırlık özeti](../site/calendar/review/marl80.json) üretin. Aynı arşiv okuyucusuyla `node research/marl62.mjs` önceki deneyi tekrarlar.
