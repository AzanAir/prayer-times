# Amman'da kurum takvimi ve yüksekliğe bağlı doğuş

[1, 18 ve 19 Ocak 2026](jordan60.md) için 07.03 okumasını teyit edecek ikinci bir resmî yayın bulamadık. Bakanlığın basılı sayfasını görüntüleyemedik. Şehir noktası, Marka, altı dakika erken yerel deneme ve aşağıdaki üç bağımsız hesap dizin değerinden 26–34 dakika sonra doğuş veriyor. Bu üç kayıt hâlâ açık.

## İki ayrı yerel yayın

[Amman Arap Üniversitesi'nin 2026 afişindeki](https://www.aau.edu.jo/sites/default/files/inline-images/ramadan%202026%20%D8%A7%D9%85%D8%B3%D8%A7%D9%83%D9%8A%D8%A9%20A4.png) 19 Şubat–20 Mart tarihli 30 doğuşu doğrudan **الشروق** sütunundan okuduk. Bunlar afişin miladi tarihleridir. [Bakanlık takviminin arama dizininde](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf#page=75) aynı günlerden 27'siyle eşleştirdik. 7 Mart'ta doğuş sütunu yok, 12 Mart'ta tarih numarası görünmüyor, 20 Mart olması beklenen satır cuma günüyle uyuşmayan bir tarih taşıyor. Bu üç tarihi üniversite karşılaştırmasında koruduk.

Üniversitenin doğuşu ortak 27 günde 11 kez bir, 16 kez iki dakika daha geç. [İftâ Dairesinin Ramazan kararına](https://www.aliftaa.jo/DecisionPrint.aspx?DecisionId=1746) göre 11 Ramazan 1 Mart'a denk geliyor. [Sivil Savunma görselinin](https://pbs.twimg.com/media/HCQ3JHzXEAAEIZs.jpg) o güne ait doğuşu bakanlık diziniyle aynı, üniversiteden bir dakika erken. Görselde şehir belirtilmediğinden bu tek gözlemi skora eklemedik.

## Aynı 27 günde farklı hesaplar

Hücrelerde sırasıyla birebir, ±1 ve ±3 dakikadaki gün sayıları bulunuyor. Sonuçlar iki ayrı yayınla uyumu gösterir. Kurumların kendi hesap algoritmasını doğrulamaz.

| Hesap | Bakanlık dizini | Üniversite afişi |
|---|---:|---:|
| Şehir noktası | 0 / 0 / 0 | 0 / 0 / 0 |
| Marka eksi altı dakika | 26 / 27 / 27 | 0 / 10 / 27 |
| Marka, 752 metre ve geometrik ufuk alçalması | 0 / 5 / 27 | 21 / 27 / 27 |
| Aynı yükseklikte atmosfer denemesi | 20 / 27 / 27 | 0 / 4 / 27 |

[Al Athan Al Shareef'in Arapça açıklaması](https://www.alathanalshareef.com/home/) büyük Ürdün şehirlerinde bakanlık takvimini kullandığını, diğer yerlerde koordinat ve yüksekliğe göre hesap yaptığını bildiriyor. Açıklama doğuşu sabah namazının bitişiyle ilişkilendiriyor. Güneş kırılması için 10 °C ve 1100 mbar değerlerini anıyor. Bunları Bakanlığın veya üniversitenin kuralı olarak kabul etmedik. Kaynak altı dakikalık sabit payı doğrulamıyor.

[Marka noktası](https://mapcarta.com/12842026) için [geometrik ufuk alçalmasını](https://aty.sdsu.edu/explain/atmos_refr/dip.html) 6371 km yarıçaplı kürede hesapladık. PyEphem 4.2.1 ile önce sıfır basınçta −50′ güneş merkezi geçişini, sonra buna ufuk alçalmasını ekleyerek aynı geçişi ölçtük. Ayrı atmosfer denemesinde −50′ terimini kaldırıp uygulamanın belirttiği basınç ve sıcaklıkta güneşin üst kenarını alçalmış ufukla karşılaştırdık. Bu değerler tarihli hava gözlemi değil. Gerçek arazi engellerini bilmiyoruz.

Geometrik hesap üniversitenin 30 gününün 24'ünde birebir, tamamında bir dakika içinde. Ancak yerel denemenin yerine geçirilirse ortak 27 günde bakanlıkla 26 birebir ve 22 adet ±1 dakika eşleşmesi kayboluyor. Bu nedenle hiçbir hesabı değiştirmedik.

[Özet ve giriş özet değerleri](../site/calendar/review/amman62.json). Özel arşivle derlemeden sonra `python3 research/amman62.py` ve `node research/amman62.mjs`, çevrimdışı kontrol için `node --test test/amman62.test.mjs` kullanılır.
