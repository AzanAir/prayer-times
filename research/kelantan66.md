# Kelantan yatsı hesabının 2018–21 döneminde sınanması

[JAKIM e-Solat](https://www.e-solat.gov.my/) yıllık arşivinden 2018 ve 2019 için KTN01 ve KTN02 kayıtlarını aldık. Her bölge ve yıl için tek tarih aralığı isteği kullandık. Bu 1.460 yeni satırı 2020–21 arşivindeki 1.462 satırdan ayrı izledik. Aynı kurumun kayıtları olduklarından ikinci bir bağımsız takvim gibi değerlendirmedik. Araştırmada yalnızca yatsı sütunu kullanıldı.

[Kelantan’ın 2002 kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) iki bölgeye sırasıyla Bandar Rantau Panjang ve Pos Dakoh istasyonlarını atıyor. [2018 tarihli JUPEM sunumu, s. 8](https://pintu.instun.gov.my/storage/assets/file/attachment/kfd27gUjUJmLgsxJY1XYCbdfU1f8i7vV.pdf#page=8) Kelantan yatsısında 17° kullanıldığını bildiriyor. [2014 tarihli araştırma, s. 11](https://www.mygeoportal.gov.my/sites/default/files/2019/BGSA/Buletin_Geospatial_Sektor_Awam_Edisi%201_2014.pdf#page=11) aynı açıyı aktarıyor. Sonraki yıllarda kullanılan istasyon koordinatlarını ve yuvarlama kuralını değiştirmeden sınadık. Bu kontrol, istasyon koordinatlarının tarih boyunca hiç değişmediğini kanıtlamıyor.

| Bölge | Yıl | Gün | İstasyon 17° birebir | İstasyon 17° ±1 | Şehir 18° ±1 | Şehir 17° ±1 | Şehir 18° hesabına göre kötüleşen | Şehir 17° hesabına göre kötüleşen |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| KTN01 | 2018 | 365 | 336 | 365 | 0 | 298 | 0 | 0 |
| KTN01 | 2019 | 365 | 339 | 365 | 0 | 306 | 0 | 0 |
| KTN01 | 2020 | 366 | 335 | 366 | 0 | 306 | 0 | 0 |
| KTN01 | 2021 | 365 | 329 | 364 | 0 | 302 | 0 | 1 |
| KTN02 | 2018 | 365 | 328 | 365 | 12 | 196 | 0 | 3 |
| KTN02 | 2019 | 365 | 334 | 365 | 8 | 199 | 0 | 1 |
| KTN02 | 2020 | 366 | 347 | 366 | 9 | 200 | 0 | 0 |
| KTN02 | 2021 | 365 | 322 | 361 | 20 | 194 | 1 | 2 |

Şehir noktaları Kota Bharu için PLL9H, Jeli için 5,7025° K ve 101,8432° D. Kötüleşme, yayımlanan saate mutlak uzaklığın artmasıdır. İki tahmin aynı tolerans içinde kalsa veya ikisi de dışında kalsa bile bu değişimi izledik. [Sonuç dosyası](../site/calendar/review/kelantan66.json) her eşikte kaybı ve kazanımı, aynı istasyonda 18° denemesini ve Kota Bharu’nun daha önce kullanılan ikinci noktasını da içerir.

2018–20 döneminde her iki istasyonda 2.192 yatsının tamamı bir dakika içindeydi. Jeli’nin 17° şehir hesabındaki dört birebir eşleşme bir dakika kaydı. 2021’de KTN01 için 18 Nisan, KTN02 için 16 ve 17 Şubat ile 30 Ağustos tarihlerinde 719–720 dakikalık farklar var. Saat biçimi hatası olasılığını doğrulayamadık. KTN02’de 18 Mart’ta iki dakika erken çıkan sonuç, şehirde 18° ile sağlanan bir eşleşmeyi kaybediyor. Beş fark da sayımda tutuldu. Bu nedenle 2021 KTN02 için hedef karşılanmadı.

PyEphem 4.2.1 ile basınç sıfırken güneş merkezinin −17° batı geçişi hesaplandı. UTC+8 yerel saatte saniye kesrini atıp üst dakikaya tamamladık. İki hesap 2.922 vaktin tamamında bir dakika içindeydi. Bu bağımsız astronomik kontrol takvimdeki hatalı görünen satırların düzeltilmesi için yeterli sayılmadı.

Özel arşivdeki `test-data/private/swarm/kelantan66/solar.py` hesaplamasını çalıştırıp `node research/kelantan66.mjs` ile karşılaştırmayı yineleyin. `node --test test/kelantan66.test.mjs` yalnızca yayımlanabilir tahmin özetleriyle de sınamayı çalıştırır.
