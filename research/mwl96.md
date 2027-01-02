# Conejo Valley ve Vista’da ikindi

[ICCV’nin Ramazan 1445 takvimi](https://img1.wsimg.com/blobby/go/7944d3a7-e2c4-4cea-89b6-6f8c14ed9116/downloads/ICCV%20Ramadan%20Calender%202024%20-%201445%20AH.pdf?ver=1725223278079#page=1) imsak için 18°, yatsı için 17° veriyor. İkindi sütununda gölge katsayısı yok. İki bağımsız aktarım aynı PDF’den alındı. 11 Mart–9 Nisan 2024 arasındaki 30 günün hafta günleri, Ramazan sırası ve 180 vakti uyuştu. Beş dakika erken sahur sınırı ve cemaat saatleri karşılaştırmaya katılmadı.

[Kurum adresi](https://iccv.org/customcontact) için [harita konumunu](https://mapcarta.com/W1328293431) kullandık. Kurumun hangi noktayı kullandığını bilmiyoruz. Kaliforniya’da Thousand Oaks katalog noktasını da aynı takvime karşı sınadık. Aşağıdaki sayılar 30 günde ±1 dakika içindeki gün sayısıdır.

| Nokta ve ikindi | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| ICCV standart | 30 | 30 | 30 | 0 | 30 | 30 |
| NBHH4 standart | 30 | 30 | 30 | 0 | 30 | 29 |
| ICCV Hanefi | 30 | 30 | 30 | 30 | 30 | 30 |

NBHH4’te bir yatsı iki dakika erken. Her iki noktada standart ikindi 52–60 dakika erken. Hanefi seçeneğinde tahmini cami noktasında ikindi 10 gün birebir, 20 gün bir dakika erken. Diğer beş vaktin çıktıları iki seçenekte aynı.

[Vista 2026](mwl95.md) takviminde standart ikindi her gün ±1 içinde kaldı. Hanefi seçeneğinde 30 günün tamamında fark üç dakikayı aştı. Aynı yöntem adına dayanarak otomatik ikindi seçimi yapmıyoruz. ICCV sonucunu kurumun mezhebine dair kanıt veya varsayılan hesabın başarısı olarak saymıyoruz. İki konumun ve üç satırın ortak paydası 30 gündür. Ana değerlendirmede Southall korunur.

[Özet ve tahmin doğrulama değerleri](../site/calendar/review/mwl96.json) yalnız toplu sonuçları içerir. Ham PDF ve aktarımlar özel arşivdedir. Yerel arşivle paket dizininde npm run build ardından node research/mwl96.mjs çalıştırılır.
