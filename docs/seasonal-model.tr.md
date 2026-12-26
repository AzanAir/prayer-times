# Deneysel Diyanet modeli

[English](seasonal-model.md) · [Kullanım](diyanet.tr.md) · [Kaynaklar](rules.tr.md) · [Standart yöntemler](methods.tr.md)

`diyanet-experimental` veya geriye dönük uyumluluk için `turkey-experimental` kullanın. Bu seçenek 21 standart yöntemden ayrıdır. `methods` ve `isMethod` değişmez.

Standart ikindi kuralı ve adıyla belirtilmiş bir saat dilimi gerekir. Yüksek enlem ayarları ve Ramazan gecesi düzeltmesi uygulanmaz. İmsak ve sabah aynı vakittir. On dakika çıkarılmaz. Her vakit tahmin olarak işaretlenir. AzanAir sunucusu yayımlanan Diyanet takvimini kullanmaya devam eder.

## Konum ve açılar

Model [adhan-js 244 numaralı öneriyi](https://github.com/batoulapps/adhan-js/issues/244) temel alır. Saat 00:00 UTC için Meeus denklemleriyle Güneş’in geometrik boylamını ve düzeltilmiş eksen eğikliğini hesaplar. Ufuk açısı −0,833° alınır. Güneşin doğuşundan 7 dakika çıkarılır. Öğleye 5, ikindiye 4, gün batımına 7 dakika eklenir.

Bu bölüm günlük yaklaşımı anlatır. Dünya profilindeki [kutup seçeneklerinden](rules.tr.md#polar) `seasonal-horizon`, kutup yıllarında her olayın anındaki Güneş konumunu kullanır.

- **Türkiye** için `Europe/Istanbul` veya `Asia/Istanbul` kullanılır. Yaklaşık sınırlar 35,5–42,5° K ve 25,5–45° D’dir. İmsak açısı 18°, yatsı açısı 17°’dir. Önce saniyeye, ardından dakikaya yuvarlanır.
- **Kuzey modeli** diğer `Europe/*` bölgelerini, İzlanda, Faroe Adaları, Azorlar, Madeira ve Kanarya Adaları’nı kapsar. `America/*` için nokta ekvatorun kuzeyinde ve Greenwich’in batısında olmalıdır. Konumla uyumlu IANA saat dilimini verin. Hesap için takvim, konuma özel düzeltme veya ağ bağlantısı gerekmez.
- **Asya** için şu ülke ve saat dilimi çiftleri desteklenir — `CN` (`Asia/Shanghai`), `GE` (`Asia/Tbilisi`), `KZ` (`Asia/Almaty`, `Asia/Atyrau`, `Asia/Qyzylorda`, `Asia/Aqtau`, `Asia/Aqtobe`, `Asia/Qostanay`, `Asia/Oral`). Çin ve Kazakistan kuzey modelini, Gürcistan 17° yatsı açısını kullanır. Bunlar deneysel tahminlerdir. Her yer için resmî takvim uyumu doğrulanmamıştır.

## Yaz geçişi

Kuzey modelinde temel açılar 18° ve 16°’dir.

1. Fecrin oluşmadığı dönemde, ilkbaharda fecrin oluştuğu son günü bulun. O gün gün batımından fecre kadar geçen süreyi gün batımından gün doğumuna kadar geçen süreye bölün.
2. Bu oranın üçte birini düzeltilmiş gece süresiyle çarparak akşam aralığını bulun. Sabah aralığı bunun 18/16 katıdır.
3. Fecrin hâlâ oluştuğu yerlerde yıllık en düşük gece derinliği 22,18° veya altındaysa en kısa geceyi kullanın. Daha yüksekse doğrudan güneş hesabını koruyun. Eşik yatsı açısından bağımsızdır.
4. Geçişte astronomik fark beklenen yönde en az 20 dakikaya ulaşana kadar tahmin aralığının dışına ilerleyin. Bu 20 dakikayı önceki gün boyunca doğrusal dağıtın.

Günlük sınırlar düzeltilmiş öğleye göre kışın ±150, yazın ±570 dakikadır. 60° K ve üzerinde 21 Haziran sınırları da uygulanır. Güneşin doğmadığı veya batmadığı kutup günlerinde `local_prayer_unresolved`, desteklenmeyen bölgelerde `turkey_experimental_unsupported_profile` hatası oluşabilir.

## Ülke kodu ve bölgesel seçenekler

[Ülke koduyla hesaplama](diyanet.tr.md) iki harfli kod ister. Ülke grubunun katalogdaki en kuzey noktası 45° K’nin güneyindeyse yatsı 17° alınır. Diğer gruplarda kuzey modeli korunur. Kod almayan önceki çağrılar eski davranışını sürdürür. Türkiye dışında açıkça verilen profil önceliklidir.

| Profil | Hesap |
| --- | --- |
| `solar-17` | 18° imsak ve 17° yatsı |
| `solar-16` | 18° imsak ve 16° yatsı |
| `seasonal-16` | Fecrin oluştuğu günlerde de yaz geçişini uygulayan 16° kuzey modeli |

Gerekli açıya ulaşılamazsa güneş profilleri hata verir. Mevsimsel seçeneği yalnızca geçişin doğrulandığı kuzey enlemlerinde kullanın. Eksik doğuş veya batışı telafi etmez. Saat diliminden ülke ya da şehir çıkarılmaz. Bu seçenekler Türkiye ve 21 standart yönteme uygulanmaz.

Ayrı [dünya seçeneği](diyanet.tr.md#dünya-genelinde-deneysel-hesaplama)
Türkiye ve kuzey kurallarını koruyarak ülke ve saat dilimi kapsamını genişletir.
