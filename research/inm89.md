# Tunus · altı Ramazan imsakiyesiyle akşam kontrolü

[INM namaz vakitleri](https://www.meteo.tn/ar/heures-prieres) ile [güneş çizelgelerinin](https://www.meteo.tn/ar/lever-coucher-soleil) 2025–26 arşivini, enstitünün aşağıdaki altı Ramazan tablosuyla karşılaştırdık. Şehir adını ve ilk tablo başlığını kontrol ettik. Sayılar takvim satırlarıdır. Bir ayın fiilen kaç gün sürdüğüne ilişkin karar değildir.

| Şehir ve INM sayfası | İftar birebir / ±1 | Hatırlatma birebir / ±1 |
|---|---:|---:|
| [Kafsa 2025](https://www.meteo.tn/sites/default/files/2025-02/imsakia%20Gafsa.pdf#page=1) | 29 / 30 | 29 / 30 |
| [Kafsa 2026](https://www.meteo.tn/sites/default/files/2026-02/imsakia%20Gafsa%201447.pdf#page=1) | 29 / 30 | 30 / 30 |
| [Kayrevan 2025](https://www.meteo.tn/sites/default/files/2025-02/imsakia%20kairouan_0.pdf#page=1) | 29 / 30 | 28 / 30 |
| [Kayrevan 2026](https://www.meteo.tn/sites/default/files/2026-02/imsakia%20kairouan%201447.pdf#page=1) | 30 / 30 | 0 / 18 |
| [Bizerte 2025](https://www.meteo.tn/sites/default/files/2025-02/imsakia%20bizerte.pdf#page=1) | 18 / 30 | 11 / 30 |
| [Bizerte 2026](https://www.meteo.tn/sites/default/files/2026-02/imsakia%20bizerte.pdf#page=1) | 21 / 30 | — |

Her ölçülen hücre 30 gün üzerinden INM konumundaki mevcut denemeyi gösteriyor. İftar için 156/180 birebir ve 180/180 bir dakika içinde. Önceki günlük karşılaştırmada da bulunan beş tarih çıkarılınca 151/175 birebir, 175/175 bir dakika içinde. İftar, akşam başlangıcı için ek bir kontrol. İmsak hatırlatması sabah başlangıcı puanına girmedi.

## Kaynak sınırları

Günlük servise yeni bağlantı ve Kafsa PDF dosyasının doğrudan indirilmesi zaman aşımına uğradı. PDF sayfa görüntüsüne ulaşılamadı. Kurumun PDF’lerinin web dizinindeki tablo metni kullanıldı. Saatlerin görsel teyidi eksik. Bizerte 2026 hatırlatma saatinin yalnız dakika hanesi okunabildi. Eksik 30 saat tahmin edilmedi. Kayrevan 2026 için [ikinci kopyada](https://www.meteo.tn/sites/default/files/2026-02/imsakia%20kairouan%201447%20%281%29.pdf#page=1) gün, ay ve iftar alanları aynı. İlk metinde 9–13 Mart gün adları takvimle çelişiyor. İkinci kopyayla uyuşan sayısal tarihler kullanıldı. İki kopya tek çizelge sayıldı.

Kayrevan 2026’da imsak hatırlatması 12 günde iki dakika geç. 68 metreye göre sabah ufku da değiştirilirse hatırlatmalarda 29 birebir, 30 ±1 elde ediliyor. Ancak 20 Mart günlük çizelgesinde sabah 04.58, imsakiyede hatırlatma 04.47. İkisi arasında 11 dakika var. Hatırlatmadan sabah saatini çıkarsamak bu doğru sonucu değiştirebilir. Mevcut sabah hesabını koruduk.

## Katalog denetimi

[Tunus Astronomi Derneğinin yıllığı](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=37) doğuş ve batışta yüksekliği ele alıyor. Kayrevan 68 m ve Bizerte 3 m, [önceki istasyon modelindeki](../docs/regional-controls.md#tunisia-site-trial) sabit girdiler. Güneş merkezinin 50 yay dakikalık batış açısına acos(6371000 / (6371000 + h)) eklendi. İki dakikalık akşam payı korundu. INM’nin aynı formülü kullandığı doğrulanmadı.

İki şehirde 120 iftar ve 20 günlük kayıt var. Her birinde aynı 20 Mart tarihleri iki kaynakta da eşleşti. Toplam dört tekrar bir kez sayıldı.

| Katalog kimliği | Birebir önce → sonra | ±1 önce → sonra | ±3 önce → sonra |
|---|---:|---:|---:|
| Kayrevan 6B3BY | 0 → 68 | 52 → 70 | 70 → 70 |
| Bizerte JL2RS | 11 → 43 | 66 → 66 | 66 → 66 |

2025–26 için yerel katalog hesabı yalnız akşamı değiştirir. Kayrevan’da 730, Bizerte’de 188 gün değişti. [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile aynı ufuk varsayımında 1.420/1.460 birebir, tamamı ±1 içinde. Bu sayılar kurum takvimi örneklemine eklenmedi. Kalan 8.488 katalog kaydı dört tarihte aynı kaldı. Koordinat girdileri, açık bölge profilleri ve standart katalog seçimi korundu. Ana karşılaştırmadaki INM yerleri bu iki katalog kimliğini taşımıyor. İlk 132 çiftin puanı değişmedi.

Özel arşiv ve önceki derleme ile yeniden üretim için aşağıdaki komutlar kullanılabilir. [İmsakiye karşılaştırması](../site/calendar/review/inm89.json) ve [katalog taraması](../site/calendar/review/inm89-sweep.json) ham takvimleri içermez.

```sh
node research/inm89.mjs
python3 research/inm89.py /path/to/de421.bsp
node research/inm89-sweep.mjs /path/to/previous/dist/index.js
```
