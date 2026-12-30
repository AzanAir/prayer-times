# Kemenag yönteminin iki şehirde Ramazan takvimleriyle karşılaştırılması

Dört takvimdeki 119 şehir-gününün her birinde altı vaktin tamamı ±1 dakika içinde kaldı. 714 karşılaştırmanın 400'ü aynı dakikaya denk geldi. Bu sonuç yalnızca incelenen Ramazan günlerini kapsıyor. Yılın diğer mevsimleri ve tüm Endonezya için %99 uyum kanıtı sağlamıyor.

| Şehir ve takvim | İlk ve son gün | Tam eşleşme | ±1, ±2 ve ±3 dakikanın her birinde |
| --- | --- | ---: | ---: |
| [Semarang 1445](https://jateng.kemenag.go.id/wp-content/uploads/2024/03/Jadwal-Imsakiyah-2024.pdf) | 12 Mart – 9 Nisan 2024 | 96/174 | 174/174 |
| [Semarang 1446](https://jateng.kemenag.go.id/wp-content/uploads/2025/02/Hijau-dan-Putih-Dekorasi-Islami-Jadwal-Imsakiyah-Ramadhan-Dokumen-A4-1-1.pdf) | 1–30 Mart 2025 | 100/180 | 180/180 |
| [Semarang 1447](https://jateng.kemenag.go.id/wp-content/uploads/2026/02/Jadwal-Imsakiyah-Bulan-Ramadan-1447-H.pdf) | 19 Şubat – 20 Mart 2026 | 98/180 | 180/180 |
| [Bandar Lampung 1447](https://lampung.bawaslu.go.id/sites/prov_lampung/files/2026-02/JADWAL%20IMSAKIYAH%202026.pdf) | 19 Şubat – 20 Mart 2026 | 106/180 | 180/180 |

| Vakit | İmsak (Subuh) | Güneş | Öğle | İkindi | Akşam | Yatsı |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Aynı dakika | 114 | 15 | 18 | 89 | 51 | 113 |
| ±1 dakika | 119 | 119 | 119 | 119 | 119 | 119 |

Orta Cava Kemenag il müdürlüğünün üç PDF belgesinde dizine alınmış tablo metinlerini kullandık. Bu belgelerin yerel özet değerleri çıkarılan metne ait. Lampung'da il seçim denetim kurulunun (Bawaslu) yayımladığı PDF'yi doğrudan okuyup altı vakti elle aktardık. Belge [Kemenag Bimas Islam](https://bimasislam.kemenag.go.id/jadwalimsakiyah) kaynağını gösteriyor. Ramazan gün numarasını Bakanlığın [19 Şubat başlangıç](https://dki.kemenag.go.id/berita/pemerintah-tetapkan-1-ramadan-1447-h-jatuh-pada-19-februari-2026-0pIkk) ve [21 Mart bayram](https://bimasislam.kemenag.go.id/artikel/pemerintah-tetapkan-1-syawal-1447-h-jatuh-pada-21-maret-2026) duyurularıyla miladi tarihe çevirdik. Aynı kurumun verilerini kullanan yayınlar bağımsız algoritma doğrulaması sayılmıyor.

Sabah için SUBUH sütununu kullandık. Semarang tablolarındaki IMSAK on dakika erken uyarı veriyor. DUHA sütununu karşılaştırmaya almadık. Asia/Jakarta saat diliminde mevcut katalog noktalarını kullandık. Semarang JMWMA (-7.02385, 110.403742) ve Bandar Lampung Y4YND (-5.402455, 105.257957) şehirleri temsil ediyor. Kurumun aynı koordinatları kullandığını varsaymıyoruz.

Şehir kimliği ve miladi tarihle tekilleştirme yaptık. 2026'da iki şehir aynı 30 günü kapsıyor. [Cakarta il takvimi](https://dki.kemenag.go.id/storage/files/Jadwal%20Imsakiyah%202026%20%281%29.pdf#page=1) ile de tarih örtüşmesi var. Bu dört takvim Cakarta'nın sekiz SIMAS tarihi ve 30 il takvimi tarihine yeni bir Cakarta günü eklemiyor. 21 Mart 2026 öğle farkı bu örneklemle açıklanamıyor. Hesaplama ve koordinatlarda değişiklik yapmadık.

Özel arşiv ve kardeş konum deposu mevcutsa `node research/indonesia48.mjs` ile [sayım ve fark dökümü](../site/calendar/review/indonesia48.json) yeniden üretilir. Ham takvimler olmadan `node --test test/indonesia48.test.mjs` komutu tahminlerin değişmediğini ve sayıların tutarlılığını denetler.
