# Amman’da iki kurumun mayıs çizelgeleri

Ürdün Genel Fetva Dairesi'nin (Dâiretü’l-İftâ) kendi sayfalarında Amman yerel saatine göre yayımlanan altı vaktin tarihli arama dizini kayıtlarını kullandık. İncelenen sayfalar [13 Mayıs](https://www.aliftaa.jo/Default.aspx/questions-new/content/56/content/80/SuspicionExtremism/News/7341325/theme/images/fatwa.journal/js/add-question), [14 Mayıs](https://www.aliftaa.jo/Default.aspx/Article/5986/ShafiiChannelLibrary/Research/270/research-fatwas/4454/content/71/SuspicionExtremism/theme/images/subscriptions), [15 Mayıs](https://www.aliftaa.jo/Default.aspx/photos/Research/267/content/80/SuspicionExtremism/research-fatwas/4192/Article/5982/News/7341325/إجراء-مقابلات-شخصية-لوظيفة-مصمم-فوتوغرافي-), [16 Mayıs](https://www.aliftaa.jo/Default.aspx/questions-new/research-fatwas/4271/fatwa.journal/Article/5978/Research/271/News/7341320/ShafiiChannelLibrary/Decision/1746/قرار-رقم-330-هلال-رمضان-1447هـ) 2026 tarihlerine ait. Sayfalarda vakitler günlük değiştiği için bağlantı açıldığında aynı gün görünmeyebilir. Yalnız şehir, tam tarih ve altı sütunu birlikte okuyabildiğimiz kayıtları aldık. İkindi, akşam ve yatsı için 12 saatlik gösterimi öğleden sonraya çevirdik.

[Bakanlığın 2026 takviminin](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf) dizin okumasıyla 24 hücreden 20'si birebir aynı. Ayrılan dört hücrenin tamamı [önceki incelemenin](jordan48.md) şüpheli vakitleri arasında.

| Gün ve vakit | İftâ eksi Bakanlık dizini | Yerel deneme eksi İftâ |
|---|---:|---:|
| 14 Mayıs akşam | +10 dk | −1 dk |
| 15 Mayıs güneş | +9 dk | +1 dk |
| 15 Mayıs akşam | +11 dk | −1 dk |
| 16 Mayıs güneş | +9 dk | 0 dk |

Amman denemesi İftâ'nın 24 vaktinden 16’sını aynı dakikada, tamamını ±1 dakika içinde hesapladı. Bu dört gün 177 günlük örnekleme dahildi. Yeni gün eklemedik. İki yayının aynı temel takvimi kullanıp kullanmadığı bilinmiyor. Bakanlığın basılı sayfasını doğrudan doğrulayamadığımızdan baskı ile dizin okuması arasındaki hata kaynağı belirsiz. Şubattaki diğer yedi akşam farkına ait ikinci bir tarihli resmî kayıt bulunamadı. Mevcut sayımlar ve yöntem korundu.

[Karşılaştırma](../site/calendar/review/jordan51.json) özel arşivle `node research/jordan51.mjs`, tahmin kontrolü `node --test test/jordan51.test.mjs` ile çalıştırılır.
