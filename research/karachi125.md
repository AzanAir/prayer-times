# Karaçi öğlesi · iki daimî çizelge

[Davet-i İslami’nin vakit birimi](https://departments.dawateislami.net/toqeet/pakistan.php) [Karaçi](https://departments.dawateislami.net/toqeet/ppt/karachi.pdf#page=13) ve [Ravalpindi–İslamabad](https://departments.dawateislami.net/toqeet/ppt/rawalpindi-and-islamabad.pdf#page=13) için farklı hesap noktaları, dönemler ve paylar yayımlıyor. İlk 12 sayfada ظہر (öğle) ayrı bir sütun. Önceki ضحوہ کبریٰ sütunu öğle hesabına girmedi. İlk ve sondan ikinci sütun sahur sonu ve iftarı gösteriyor. Bunları resmî imsak ve akşam ölçümü saymadık.

Karaçi için 24°53′41″ K, 67°03′41″ D, 2008–2033 ve öğle, ikindi, yatsı için +28 saniye belirtiliyor. Fecr-i sadık ve doğuş için 44 saniye çıkarılmış. İkinci çizelgede 33°38′39″ K, 73°04′12″ D, 2010–2035 ve öğle için +32 saniye yazıyor. Paylar basılı saatlere zaten dahil. Semt farklarını uygulamadık.

## Mevcut Karaçi hesabı

Tüm 366 satırı bir kez sınamak için 2028 kullanıldı. Kütüphanenin tam dakikasından çizelgedeki saniyeli öğle saatini çıkardık. Karşılaştırma toleransı saniye üzerinden, ikinci bir yuvarlama yok.

| Nokta | ±60 sn | ±120 sn | ±180 sn |
|---|---:|---:|---:|
| Basılı merkez | 333 | 366 | 366 |
| VSUY9 | 363 | 366 | 366 |
| Merkez ve sabit +1 dakika | 364 | 366 | 366 |

Aynı 366 satırın 26 yıl için 9.497 uygulaması bağımsız yeni takvimler değildir. UTC+5 ile basılı merkezde öğle farkı −78…+2 saniye. [2008](https://www.timeanddate.com/time/change/pakistan/karachi?year=2008) ve [2009](https://www.timeanddate.com/time/change/pakistan/karachi?year=2009) yaz saatinde 353 günün resmî yerel saati farklı. Yerel saati değiştirmeden ham eşleşme 9.144/9.497, standart saate göre karşılaştırma 9.497/9.497 ±3. [Sonuçlar](../site/calendar/review/karachi125.json) iki ölçümü saklıyor. [Önceki beş şehirdeki](karachi93.md) güncel aralık tablosunda +1 dakika daha az eşleşme verdiğinden ortak düzeltme yapmadık.

## Dönemdeki en geç geçiş varsayımı

Her ay ve gün için geçerli yılların meridyen geçişlerini hesapladık. En geç olana yayıncının payını ekledik. Dönem ve pay sayfa 13’ten geliyor. En geç geçişi seçme işlemi bir hipotez. İkinci çizelge aynı yayıncının farklı noktada hazırladığı sınama. Aynı kurumun iki çizelgesi başka bir otoritenin kuralını kanıtlamaz.

| Çizelge | PyEphem ±1 sn | AzanAir ±1 sn | AzanAir ±3 sn | Yalnız ilk yıl ve pay ±3 sn |
|---|---:|---:|---:|---:|
| Karaçi | 365 | 335 | 365 | 92 |
| Ravalpindi–İslamabad | 365 | 343 | 365 | 85 |

PyEphem 4.2.1 ile basınç sıfır, Güneş merkezi, meridyen geçişi kullanıldı. AzanAir’de aynı olayı yuvarlanmamış SolarTime.transit ile sınadık. Her iki çizelgede de 29 Şubat sapmasını ikinci sayfadan görsel olarak kontrol ettik. Basılı öğle PyEphem tahmininden sırasıyla 9,794 ve 11,210 saniye sonra. Ek bir gün düzeltmesi yapmadık. [İki noktanın sonuçları](../site/calendar/review/karachi125-pair.json).

Bu karşılaştırma Benûrî çizelgesinin zeval hücresini öğleye dönüştürmüyor. Karaçi yönteminin varsayılan hesabı ve katalog koordinatları korundu.

## Tekrarlama

Özel klasördeki iki PDF için `research/karachi125.py` önce parametresiz sonra `--paired` ile çalışır. PyEphem ortamında `research/karachi125-solar.py` ve `research/karachi125-pair.py`, derlenmiş paketle `node research/karachi125.mjs` ve `node research/karachi125-pair.mjs` kullanılır. Arşivsiz kontrol için `node --test test/karachi125.test.mjs` yeterli.
