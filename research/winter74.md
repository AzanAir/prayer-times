# Hanefî ikindi · yerel gölge ile takdirin ayrılması

[İlk üç takvimdeki 192 farkın bağımsız incelemesi](moon-source74.md) ve [JPL DE421 denetimi](shadow73.py) aynı sonuca ulaştı. Güneş 166 günde meridyen geçişinde ufkun altında. 20 günde iki gölge için hedef yükseklik en fazla 16 yay dakikası. Tam disk koşulunu sağlayan altı geçiş en yakın dakikada basılı öğleden geç değil. Tam disk eşiği kütüphanenin tercihidir. Komitenin sunucu kodu hakkında bir çıkarım yapmıyoruz.

## Sıralama

[Yedi yıllık çizelgenin denetiminde](../site/calendar/review/winter74.json) her satırın kaynak bağlantısı, özeti ve üç dakika dışına çıkan her günün neden sınıfı bulunur. [Dört ek kontrolde](../site/calendar/review/holdout74.json) aynı kurallar uygulandı. Gün batımı yazılmamış olsa da kütüphanenin sıralı bir program üretmesi gerekir. Aynı akşamda basılı ikindi yatsıdan en az beş dakika sonraysa ±3 dakika kaydırmalarla araya akşamı koymak mümkün değildir. Her iki vakitte %99 için 365 veya 366 günde toplam en fazla altı kayıp kabul edilebilir.

| Şehir | 2025 | 2026 | 2027 | 2028 |
|---|---:|---:|---:|---:|
| Longyearbyen, en az beş dakika ters sıra | 21 | 21 | 21 | 22 |
| Sveagruva, en az beş dakika ters sıra | 11 | 10 | 10 | 11 |

Her yıl bu alt sınırı aşıyor. Bu sonuç yalnızca bu noktalar, Hanefî ikindi ve kızıl şafak sütunları için geçerlidir. Buradaki ileri tarihli takvimler sağlayıcının projeksiyonlarıdır. Çelişkili tarihler yıllık paydada tutuldu. Meridyen deklinasyonunu sabitleyip gölge formülünü ufkun altına uzatmak bu 192 basılı değeri bir dakika içinde açıklasa da yerel gölgenin varlığını kanıtlamaz. Bu uzatma yalnızca [araştırma kodunda](winter74.mjs) kullanılır.

## Yerel ikindide bir dakikalık deneme

`red-hanafi-local-asr` açık seçimi, standart ikindideki mevcut denemenin aynı koşullarını iki gölge ile uygular. 55° kuzeyden itibaren yerel gölge geçişi ve meridyen deklinasyonu sabitken hesaplanan geçiş yuvarlandıktan sonra tam iki dakika farklıysa ortadaki dakika sınanır. Kütüphanenin hareketli Güneş geçişine en fazla 60 saniye uzaklık, değişmeyen UTC farkı ve sıkı vakit sırası gerekir. Yeni saat tahmin olarak işaretlenir. Uygulama sırasında basılı takvim okunmaz. Takdir edilmiş ikindiye veya diğer vakitlere müdahale edilmez.

| Örneklem | Gün | Değişen | Birebir | ±1 | ±3 |
|---|---:|---:|---:|---:|---:|
| İlk yedi şehir-yılı | 2.557 | 287 | 548 → 672 | 1.786 → 1.949 | 1.958 → 1.958 |
| Dört ek şehir-yılı | 1.460 | 278 | 96 → 239 | 866 → 1.001 | 1.004 → 1.004 |

[578 konumda 844.458 günlük taramada](../site/calendar/review/polar74.json) yalnızca Longyearbyen’de 290 ve Sveagruva’da 275 ikindi değişti. Bunların tamamı yukarıdaki 11 takvimde bulunuyor. Hiçbir basılı ikindiyle fark büyümedi. Bağımsız hareketli Güneş hesabında 564/565 sonuç 60 saniye içinde. [17 Ağustos 2027 Sveagruva](https://www.moonsighting.com/praytable.php?year=2027&tz=Arctic/Longyearbyen&lat=77.90029&lon=16.72006&method=2&both=true&time=0) için basılı 18.45, kütüphanenin 18.44.01 geçişinden 59 saniye, JPL’nin yaklaşık 18.43.59,97 geçişinden 60,03 saniye sonra. JPL sonucu bağımsız doğrulamadır. Bu nedenle dış hesap için 60 saniye garantisi vermiyoruz.

## Tekrar

Özel arşivle `python3 research/shadow73.py de421.bsp --winter74` çıktısı moon74/solar.csv ve `--holdout74` çıktısı moon74/holdout.csv olarak saklanır. `node research/winter74.mjs`, `node research/winter74.mjs --holdout` ve `node research/polar74.mjs` karşılaştırmaları yeniden üretir. Ham takvimler olmadan `node --test test/moon74.test.mjs` 11 takvimin hesap özetlerini ve sıralama sınırlarını doğrular.
