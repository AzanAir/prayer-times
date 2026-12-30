# Moskova’da 2023 imsak geçişi

[Moskova Katedral Camisi’nin 22 Mart 2023 tarihli yayını](https://www.mihrab.ru/news/374-raspisanie-molitv) ve [DUM RF'nin orijinal çizelgesi](https://www.mihrab.ru/images/news/Ramadan_2023.jpeg) Moskova ile Moskova bölgesini kapsıyor. 23 Mart–21 Nisan arasındaki 29 Ramazan günü ve 1 Şevval için altı sütunu doğrudan görselden okuduk. Kenar notu sahurun imsak vaktinde bittiğini belirtiyor. Ek süre çıkarmadık.

[DUM RF Âlimler Kurulunun 11 Nisan 2021 açıklamasında](https://new.dumrf.ru/articles/sufatwa/ramadan-o-perexode-na-uslovnoe-vremia-v-raspisaniiax-namazov-dlia-tex-rai774onov-gde-ne-nastupaet-noc-v-letnii774-period) Moskova’nın yaz takdirine kademeli geçtiği yazıyor. Kurul, ani saat değişikliklerinin ibadet edenler için zorluk oluşturduğunu belirtiyor. Metinde geçen 1,5 ve 2 saat, ani geçiş yaklaşımındaki örnekler. Moskova’nın takdir algoritması için belirlenmiş katsayılar değiller. [2023 tarihli 1/23 sayılı karar](https://new.dumrf.ru/articles/sufatwa/bogoslovskoe-zakliucenie-123-sobliudenie-posta-v-mesiac-ramadan-2023) sahur sınırını açıklıyor. Bu kaynaklarda Moskova için 18° eşiğini, gecenin %30’unu veya belirli bir tarihte başlayan günlük dakika adımını doğrulayamadık.

## Önceden belirlenmiş kurallarla 30 yeni gün

[2025 ve 2026 kurallarını](../docs/regional-controls.md#moscow-calendar-trial) yeniden ayarlamadan denedik. Araştırma kodundaki iki hesap kendi yıllarında kütüphanedeki karşılıklarıyla 4.380 vakitte birebir aynı. Aşağıda 2023 çizelgesine ±1 / ±3 dakika içinde uyan gün sayıları yer alıyor.

| Hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Standart Rusya | 0 / 0 | 0 / 0 | 0 / 0 | 30 / 30 | 0 / 0 | 30 / 30 |
| Moskova 2025 | 26 / 27 | 30 / 30 | 30 / 30 | 30 / 30 | 21 / 30 | 27 / 30 |
| Moskova 2026 | 17 / 26 | 30 / 30 | 30 / 30 | 30 / 30 | 30 / 30 | 30 / 30 |

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) ile atmosferik kırılmayı kapatıp 55,741469° K ve 37,615561° D noktasında Güneş merkezinin sabah geçişini kontrol ettik. 17 Nisan dahil ilk 26 günün tamamında 18° geçişi ±3 dakika içinde, 16° geçişi ise tümünde dışarıda. 18–21 Nisan’da çizelgedeki imsak her gün yalnız bir dakika erkene geliyor. 18° geçişi sırasıyla 3, 7, 10 ve 14 dakika daha erken. Güneş bu günlerde hâlâ 18° eşiğini geçiyor. Geçişin tam kuralını yalnızca astronomik olayın kaybolmasından çıkaramıyoruz.

[Önceki kontrol](years47.md) için kullanılan 2020 ve 2021 çizelgelerine aynı iki yeni modeli uygulayınca 60 imsağın hiçbiri ±3 dakikada eşleşmedi. 2025 ve 2026 modelleri birbirlerinin yıllarında 365 imsağın tamamına uyuyor. Buna karşılık 2026 modeli 2025’te daha önce doğru olan üç yatsıyı ±3 dakika dışına çıkarıyor. Dolayısıyla 2023’teki dört günlük örüntüyü kütüphaneye taşımadık ve tarih sınırlarını koruduk.

## 2027 için kanıt düzeyi

[Kakras’ın Moskova sayfası](https://www.kakras.ru/calendar/namaz/moskva.html) 2027 için hesaplanmış aylık örnekler sunuyor. İlk gölge ikindisini seçtik. Her ayın ilk günü için her iki model de 72 vaktin tamamında ±3 dakika içinde. Ancak yayıncı yaz yatsısında 2026 tablosunun aralıklarını yeniden kullandığını açıklıyor. Bu sonuç resmî 2027 doğrulamasına veya başarı oranına eklenmedi.

Özel arşiv ve PyEphem 4.2.1 ile `node research/russia48.mjs` çalıştırılır. [Sonuçlar, kaynak özetleri ve geçiş farkları](../site/calendar/review/russia48.json). Negatif fark, hesabın takvimden erken olduğu anlamına gelir.
