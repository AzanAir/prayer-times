# Şehir koordinatı ve yerel hesap kuralı

İlk karşılaştırmadaki her tarihi üç kez hesapladık. Önce arşiv koordinatını, sonra aynı yöntemle katalog koordinatını, son olarak aynı katalog noktasında kimliğe bağlı yerel kuralı kullandık. İlk iki sütun arasındaki fark konumdan, son ikisi arasındaki fark kuraldan gelir. Tablodaki sayılar ±3 dakika içindeki sonuçları gösterir.

| Kaynak ve vakit | Arşiv noktası | Katalog noktası | Katalog ve yerel kural |
|---|---:|---:|---:|
| [JAKIM](https://www.e-solat.gov.my/) KTN01 yatsı | 277/365 | 315/365 | 365/365 |
| [INM](https://www.meteo.tn/ar/heures-prieres) Kafsa imsak | 3/4 | 3/4 | 4/4 |
| Kafsa akşam | 2/4 | 3/4 | 4/4 |
| Kafsa yatsı | 3/4 | 3/4 | 4/4 |
| [Katar Takvim Evi](https://mail.qatarch.com/dar-releases) Doha akşam | 88/90 | 88/90 | 90/90 |
| Doha yatsı | 88/90 | 88/90 | 90/90 |

Kota Bharu’da 6,1254° K ve 102,2381° D yerine PLL9H noktasına (6,04861° K ve 102,273206° D) geçince diğer beş vakitte ±3 dakika uyumu değişmedi. ±1 dakikada ise sırasıyla 25, 36, 51, 50 ve 28 eşleşme azaldı. Aynı katalog noktasında yerel kural yalnız yatsıyı değiştirir. 339 yatsı birebir, kalan 26 yatsı bir dakika içinde. İki noktayı birbirinin yerine kullanmak GPS doğruluğunu kanıtlamaz.

Yalnız KTN01 satırlarını PLL9H sonuçlarıyla değiştirirsek 12 bölge için yatsı uyumu 4.177/4.380’den 4.265/4.380’e (%97,37) çıkar. [KTN02 için doğrulanmış bir katalog kimliği yok](kelantan48.md). İki bölgenin kodlarını açıkça kullanan deneme ayrı tutuldu. Bu hesap yeni bir örneklem veya ülke geneli başarı sayılmıyor.

Doha’da iki nokta aynı. Kafsa’da 34,421° K ve 8,787° D yerine 34,425° K ve 8,78417° D kullanıldı. Dört gün için elde edilen sonuçlar [32 günlük kontrolün](../docs/regional-controls.md#gafsa-catalog) yerine geçmez. [Doha’daki ek gözlemler](qatar49.md) de ilk 90 güne eklenmedi.

[Altı vakit ve dört tolerans](../site/calendar/review/catalog57.json) için her satırdaki sayılar sırasıyla birebir, ±1, ±2 ve ±3 dakikadır. Kayıp ve kazanımlar aynı katalog noktasında ölçüldü. Özel arşivle derlemeden sonra `node research/catalog57.mjs` çalıştırılır. `node --test test/catalog57.test.mjs` arşiv olmadan hesaplayıcıyı ve örnek kodu sınar.
