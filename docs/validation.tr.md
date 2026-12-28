# Sonuçları nasıl doğruladık?

## Bölgesel hedef

Her karşılaştırılabilir vakit bir gözlemdir. %99 için gereken sayı toplamın 0,99 ile çarpılıp yukarı yuvarlanmasıyla bulunur. Birebir, ±1 dakika ve altı vaktin birlikte tuttuğu günler ayrı ölçülür. Diyanet için otomatik seçilen Türkiye ve Almanya’da 107.310 vaktin 107.064’ü bir dakika içindeydi. Bu sayı 750 konumun tamamına ait değildir. Yerel takvim, yazılım ve astronomi karşılaştırmaları birbirine eklenmez.

[English](validation.md) · [API](api.tr.md) · [Araştırma rehberi](https://github.com/AzanAir/prayer-times/blob/main/research/README.tr.md)

`npm test` paketi derler ve dışarıya açılan işlevleri sınar. Testler 21 yöntemi, iki ikindi kuralını, Londra’daki PR 243 düzeltmesini, sabit süreleri, geçersiz girdileri, tarih değiştirme çizgisini, kesirli saat farklarını ve yaz saati geçişlerini kapsar. CI farklı sistem saat dilimlerinde çalışır.

## Yayımlanmış takvimler

[Takvim karşılaştırmaları](https://docs.azanair.com/accuracy?lang=tr) 21 standart yöntem ile deneysel Diyanet profilini kapsar. Vakitleri, tarihleri, takvimi yayımlayan kurumu ve ölçüm sayılarını görmek için yöntemi seçin. Eksik gözlemler oranlara girmez. Kaynaklar ve örneklem büyüklükleri farklı olduğundan yüzdelerle yöntemleri sıralamak yanıltıcı olur.

## Önceki hesap motoruyla karşılaştırma

Haziran ve Aralık 2026 için kaydedilmiş 84 aylık takvimi kullandık. Her yöntem için bir konum ve iki ikindi kuralı seçildi. İkindi dışındaki beş vakit bu nedenle iki kez sayıldı. Karşılaştırılan alanlar imsak, güneş, öğle, ikindi, akşam ve yatsıydı. Arşiv pakette yer almaz.

| Karşılaştırma | Sonuç |
| --- | --- |
| Önceki AzanAir motoruyla aynı | 15.372 / 15.372 |
| AlAdhan arşiviyle aynı | 14.573 / 15.372 |
| AlAdhan arşiviyle farkı en fazla bir dakika | 15.360 / 15.372 |
| En büyük fark | İkindide 2 dakika |

Bu örnek tek başına astronomik doğruluğu, yıl boyunca her vaktin hesaplanabileceğini veya yerel takvimle uyumu kanıtlamaz. Yüksek enlem ve Ramazan ayarlarını ayrıca inceleyin.

## Diyanet ve kış dönemi

2027’ye ait ilk çalışmada 13 şehir ve 28.470 gözlem vardı. Diyanet’in yayımladığı imsak `fajr` ile karşılaştırıldı. AlAdhan çalışmasında `imsak` kullanıldı. Bu iki örneği birleştirmeyin.

Ek çalışmada 13 şehri dışarıda bıraktık. Orijinal konumlar ve arşivdeki imzalı 32 günlük kayıtlar kullanıldı.

| Örnek | Kapsanan tarihler | Birebir | En fazla 1 dk fark |
| --- | --- | --- | --- |
| Türkiye’de 74 ilçe | 14 Aralık 2026 – 21 Ocak 2027 | 13.490 / 14.208 | 14.208 / 14.208 |
| Avrupa’da 9 başka ilçe | 12 Aralık 2026 – 19 Ocak 2027 | 1.526 / 1.728 | 1.728 / 1.728 |

Kış sonuçları yaz geçişlerini doğrulamaz. Amerika’daki 13 kayıt hesaplanmış profiller kullandığı için resmî Diyanet karşılaştırmasına alınmadı. Deneysel model desteklenmeyen bölgeleri reddeder.

## Geçmiş entegrasyon testi

2027 beta.2 testinde o dönemin 8.529 ilçesi, 21 yöntem ve iki ikindi kuralı kullanıldı. Bu sayı [güncel katalog büyüklüğünden](https://github.com/AzanAir/location-catalog/blob/main/manifest.json) farklıdır. Ayrıca 1.529 tarihsel girdi ayrı denetlendi.

358.218 birleşimin 338.194’ü aynı gün denetimini geçti. Gece desteğiyle 19.250 birleşim daha geçti. 40 ilçedeki 774 birleşimde en az bir istisna görüldü. Bu sonuçlar belirli bir uygulamanın kuralları altında hesaplama kapsamını gösterir. Yerel takvimle uyumu garanti etmez.
