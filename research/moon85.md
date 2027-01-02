# Genel şafakta kutup ikindisi

[Komite açıklaması](https://www.moonsighting.com/how-we.html) ve [sık sorulan sorular](https://www.moonsighting.com/faq_pt.html) bağlam sağlar. Bir dakikalık koruma AzanAir kararıdır. [Altı yıllık çizelgenin bağlantıları ve özetleri](../site/calendar/review/moon85.json) 0 seçeneğindeki Asr(S) ve Asr(H) sütunlarını ayrı tutar. Her şehir için bir yıl kullanıldı. 2025–2029 aralığındaki örneklem 2028’in artık gününü içerir.

Güneş doğuşu veya batışı için başka bir enlem kullanıldığında ikindi gölgesi yerelde oluşabilir. general-standard tek, method-0 çift gölgeyi kullanır. Yerel dakika öğle ve akşam arasındaysa ve takdirden bir dakikadan fazla farklıysa onunla değiştirilir. Aksi halde takdir işareti korunur. Korumasız deneme 776 sonucu değiştirdi ve Longyearbyen’de 18–19 Nisan 2027’de tam eşleşen iki standart ikindiyi birer dakika geciktirdi. Bu nedenle altı çizelge geliştirme örneklemidir.

| Sütun | Toplam | ±1 önce → sonra | ±3 önce → sonra | İkindi ≤ öğle |
|---|---:|---:|---:|---:|
| Standart | 2191 | 1504 → 1858 | 1611 → 1911 | 95 |
| Hanefî | 2191 | 1482 → 1837 | 1559 → 1904 | 69 |

Çakışan saatler paydada kaldı. Değişen 364 ve 387 ikindinin tamamı JPL DE421 ile hesaplanan yerel gölge zamanına bir dakika içinde uydu. Bu kontrol komitenin takdir kuralını kanıtlamaz. Sonuçlar varsayılan profile veya dünya puanına eklenmedi.

Ayrı kontrolde ilk altı şehir çıkarıldı. 15 farklı şehrin 2027 arşivinde yalnız Asr(S) karşılaştırıldı. 5475 sonuçta ±1 uyumu 4133’ten 4846’ya, ±3 uyumu 4377’den 4939’a çıktı. Değişen 728 sonuçta mutlak hata artmadı. Şafak veya Hanefî sütunu için bu kontrolden sonuç çıkarılamaz.

Katalog taramasında 29 konumda 2025–2029 boyunca 1826 günün her birinde 5643 standart ve 6145 Hanefî ikindi değişikliği görüldü. Ayrıca 8490 konumda 2027 için dört mevsim tarihi tarandı. Sırasıyla 23 ve 26 değişiklik vardı. Her iki taramada varsayılan profil ve ikindi dışındaki saatler korundu. Bu taramalar takvim doğrulaması sayılmaz.

## Yerel tekrar

Önceki derleme yolunu BEFORE, DE421 dosyasını BSP olarak ayarlayın. Skyfield gereklidir. Ham çizelgeler ve kontrol klasörü özel arşivde kalır.

```sh
for side in standard hanafi; do
  python3 research/shadow73.py "$BSP" --general85 --"$side" > "test-data/private/swarm/moon85/$side.csv"
done
node research/moon85.mjs "$BEFORE"
node research/holdout85.mjs "$BEFORE" test-data/private/swarm/moon85/control
node research/polar85.mjs "$BEFORE"
```
