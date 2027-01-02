# Ketta · Doğuş ve akşamda ortak süre

[Ketta çizelgesinin açıklamasında](https://departments.dawateislami.net/toqeet/ppt/quetta.pdf#page=13) 2011–2036 aralığı ile sabah ve akşam yönünde 12 saniyelik paylar belirtiliyor. Üç dakika notu Ziyaret ve çevresindeki yüksek yerlerle ilgili. Bu nottan Ketta merkezi için iki dakikalık kural çıkarılamıyor.

[İlk tahminlerde](karachi145.md) doğuş geç, akşam erken kaldı. Bu sonuçları gördükten sonra doğuşu 120 saniye erkene ve akşamı 120 saniye ileriye almayı denedik. Aynı 366 ay ve gün için hem ilk tahmini hem bu değişikliği hem de karşılaştırma amacıyla üç dakikalık kaydırmayı koruduk. Yeni bir yıl veya bağımsız takvim eklenmedi.

| Ek süre | AzanAir doğuş ±60 sn | AzanAir akşam ±60 sn | PyEphem doğuş ±3 sn | PyEphem akşam ±3 sn |
|---|---:|---:|---:|---:|
| 0 sn | 0 | 0 | 0 | 0 |
| 120 sn | 366 | 366 | 365 | 365 |
| 180 sn | 237 | 150 | 0 | 0 |

PyEphem 4.2.1 ile basınç sıfırda, Güneş merkezinin −50 yay dakikası geçişleri kullanıldı. Pakistan standart saatinde aynı ay ve günün en erken doğuşunu ve en geç batışını seçtik. 120 saniyelik denemede 29 Şubat doğuşu 16,648 saniye erken ve akşamı 9,565 saniye geç. Aynı takvim için ikinci astronomi hesabı, yayınevinin kuralını doğrulamaz.

Diğer beş şehirde eski paylar aynı kaldı. [Lahor 4 Mart akşamı](https://departments.dawateislami.net/toqeet/ppt/lahore.pdf#page=3) ve [11 Ekim doğuşu](https://departments.dawateislami.net/toqeet/ppt/lahore.pdf#page=10) görüntüden kontrol edildi. İki hesap da ilkinde yaklaşık 29 saniye geç, ikincisinde yaklaşık 10 saniye erken. İki kayıt da korundu.

[Sonuçlar](../site/calendar/review/karachi146.json) en küçük ve en büyük farkları milisaniye, toleransları saniye cinsinden içerir. Özel arşivde karachi146 dizini oluşturulduktan sonra PyEphem ile research/karachi146.py ve node research/karachi146.mjs çalıştırılır. Araştırma sonucu kütüphaneye uygulanmadı.
