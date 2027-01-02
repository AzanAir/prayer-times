# Beyaz şafakta kutup ikindisi

[Komite açıklaması](https://www.moonsighting.com/how-we.html) ikindi hesabında öğle gölgesine standartta bir ve Hanefîde iki cisim boyu ekliyor. [Çizelge seçimi](https://www.moonsighting.com/pray.php) beyaz şafakla iki ikindiyi birlikte gösterebiliyor. [Altı yıllık çizelgenin kaynak adresleri ve dosya özetleri](../site/calendar/review/moon86.json) 2025–2029 aralığındaki altı şehrin birer yılını kapsıyor.

Genel ve beyaz şafak çizelgelerinin tarih, sabah, doğuş, öğle, iki ikindi ve akşam hücreleri 2.191 gün boyunca birebir aynıydı. Yatsı hücresi 1.073 günde farklıydı. İki ikindi sütunu [genel şafak araştırmasıyla](moon85.md) ortak olduğundan bunlar ek bağımsız günler sayılmadı. Beyaz şafakta önceden belirlenmiş aynı kural uygulandı. Tahmin ile yerel gölge arasında en fazla bir dakika olduğunda veya yerel gölge öğle ile akşam arasında kalmadığında tahmin korunuyor. Bu eşik AzanAir tercihidir.

| Profil | Değişen | ±1 önce → sonra | ±3 önce → sonra | ±3 dışı |
|---|---:|---:|---:|---:|
| white-standard | 364 | 1504 → 1858 | 1611 → 1911 | 280 |
| method-1 | 387 | 1482 → 1837 | 1559 → 1904 | 287 |

Her satırda 2.191 ikindi var. Hiçbir tarihte mutlak hata artmadı. Değişen 751 saatin hepsi JPL DE421 ile bir dakika içinde uyuştu. Beş yıllık 29 konum taramasında 5.643 standart ve 6.145 Hanefî ikindi, 8.490 konumun dört mevsim taramasında 23 ve 26 ikindi değişti. Genel şafak, varsayılan profil ve ikindi dışındaki vakitler korundu. Bu taramalar takvim puanı değildir.

## Kalan 567 fark

Tümü takdirli. JPL DE421 ile atmosferik kırılma eklemeden Güneş merkezinin gölge yüksekliğini ve ufukta 16 yay dakikalık yarıçapı kullandık. Bu ölçüt komitenin takdir politikasını belirlemez.

| Yerel gölge kontrolü | Standart | Hanefî |
|---|---:|---:|
| Tam disk görünürken geçiş yok | 256 | 274 |
| Gölgede yuvarlanmış saat öğleden önce | 16 | 6 |
| Gölgede yuvarlanmış saat öğle ile aynı | 8 | 7 |

Öğleye eklenen beş dakika korundu. Örneğin Bodø’da 3 Aralık 2029’da öğle 11.57, bağımsız gölge 11.57, basılı ikindi 11.58, takdir 12.02. Takvime yaklaşmak için öğleyle aynı dakika seçilmedi. Karşılaştırmada hiçbir gün çıkarılmadı. Basılı sıranın bozulduğu gün sayısı ile bu tablodaki sayılar farklıdır. Burada yalnız ±3 dışındaki günler, yerel gölge ve hesaplanan öğle karşılaştırılıyor.

## Tekrar

Özel arşivdeki genel şafak gölge dosyaları ile beyaz şafak HTML dosyalarını kullanın. BEFORE beyaz şafak değişiminden hemen önceki derlemenin index.js dosyasıdır.

```sh
node research/moon85.mjs "$BEFORE" --white
node research/polar85.mjs "$BEFORE" --white
node research/residual86.mjs --detail
```
