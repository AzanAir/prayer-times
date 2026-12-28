// One set of source labels for the package guides and the bilingual site.
import { writeFileSync } from "node:fs";

const sources = {
  H: ["Joint calendar criteria for high latitudes", "İleri enlemler için ortak takvim ölçütleri", "https://www.awqatsalah.com/sub/34/tespit-kriterleri"],
  A: ["Diyanet proceedings, İlhami Aşıkkaya, pp. 222–223", "Diyanet istişare tutanağı, İlhami Aşıkkaya, s. 222–223", "https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf#page=112"],
  B: ["2021 congress announcement", "2021 kongresi duyurusu", "https://erzurum.diyanet.gov.tr/askale/sayfalar/contentdetail.aspx?ContentId=840&MenuCategory=Kurumsal"],
  C: ["TRT report of congress decisions", "TRT’nin aktardığı kongre kararları", "https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html"],
  D: ["IGMG statement, items 3–6", "İGMG açıklaması, 3–6. maddeler", "https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/"],
  E: ["Diyanet calendar used for comparison", "Karşılaştırmada kullanılan Diyanet takvimi", "https://namazvakitleri.diyanet.gov.tr/"],
  F: ["US Naval Observatory solar definitions", "ABD Deniz Gözlemevi’nin astronomik tanımları", "https://aa.usno.navy.mil/faq/RST_defs"],
  G: ["AMJA on polar estimates", "AMJA’nın kutup bölgelerinde takdir değerlendirmesi", "https://www.amjaonline.org/fatwa/en/21730/polar-prayer-times-fasting"]
};
const rules = [
  ["solar", "A", ["Türkiye", "Türkiye"],
   ["A Diyanet astronomer described 18° dawn and 17° nightfall, with no added margin for either. We use these angles. Rounding to seconds before minutes is our choice.",
    "Diyanet astronomu imsak için 18°, yatsı için 17° ve her ikisi için sıfır temkin bildiriyor. Bu açıları kullanıyoruz. Dakikadan önce saniyeye yuvarlama bizim tercihimiz."]],
  ["margins", "ACH", ["Daytime events", "Gündüz vakitleri"],
   ["We use a one-length shadow for Asr and add 5 minutes at noon and 4 at Asr. The proceedings describe 7.5–8 minutes around sunrise and sunset. Our fixed −7/+7 minutes and −0.833° horizon are approximations.",
    "İkindide öğle gölgesine bir cisim boyu ekliyoruz. Öğleye 5, ikindiye 4 dakika ekliyoruz. Tutanakta doğuş ve batış için 7,5–8 dakika anlatılıyor. Sabit −7/+7 dakika ve −0,833° ufuk açısı modelimizin yaklaşık değerleri."]],
  ["country", "CDH", ["16° or 17°", "16° veya 17°"],
   ["TRT reports 17° for the congress. IGMG specifies 16° for the joint calendar. Selecting by the northernmost catalog point of each country group (45° N cutoff) is our hypothesis.",
    "TRT’nin aktardığı kongre kararında 17°, İGMG’nin ortak takvim açıklamasında 16° geçiyor. Ülke grubunun katalogdaki en kuzey noktasına göre 45° kuzey eşiğiyle seçim yapmak bizim hipotezimiz."]],
  ["dawn", "CDH", ["Last dawn", "Son fecr"],
   ["IGMG describes one third of the sunset-to-dawn interval and the last observed dawn when twilight disappears. The joint calendar specifies transferring the ratio to later nights and accounting for two degrees. We implement this adjustment with a factor of 18/16. The reported 17° approach uses a different ratio.",
    "İGMG, akşamdan fecre kadar geçen sürenin üçte birini ve fecr oluşmadığında son oluşan fecri esas alıyor. Ortak takvim bu oranın sonraki gecelere taşınmasını ve iki derecelik farkın hesaba katılmasını öngörüyor. Bu farkı 18/16 çarpanıyla uygulamak bizim tercihimiz. Aktarılan 17° yaklaşımında oran farklı."]],
  ["limits", "BCH", ["Day and night limits", "Gece ve gündüz sınırları"],
   ["TRT reports a five-hour minimum centered on noon and limits based on June 21. We center on adjusted noon and apply June 21 bounds from 60° N. This threshold is an implementation choice. Missing sunrise or sunset can leave dates unresolved.",
    "TRT, öğle merkezli beş saatlik alt sınırı ve 21 Haziran sınırlarını aktarıyor. Modelimiz temkinli öğleyi merkez alıyor ve 21 Haziran sınırını 60° kuzeyden itibaren uyguluyor. Bu eşik bizim tercihimiz. Doğuş veya batış yoksa bazı günler çözümsüz kalabilir."]],
  ["transition", "EH", ["Summer transition", "Yaz geçişi"],
   ["The joint calendar specifies a 44.5° seasonal boundary and 20-minute offsets. It uses June 21 where dawn occurs year-round. AzanAir uses the shortest night, a 22.18° annual minimum night depth threshold and linear interpolation. The separate 45° country rule selects an Isha angle.",
    "Ortak takvim 44,5° enlem sınırını ve 20 dakikalık geçiş farklarını belirtiyor. Fecrin yıl boyunca oluştuğu yerlerde 21 Haziran’ı esas alıyor. AzanAir en kısa geceyi, yıllık en düşük gece derinliği için 22,18° eşiğini ve doğrusal geçişi kullanıyor. Ülke gruplarına uygulanan ayrı 45° eşiği ise yatsı açısını seçiyor."]],
  ["polar", "CDH", ["Northern polar estimates", "Kuzey kutup bölgelerinde takdir"],
   ["For a year with a missing sunrise or sunset, the northern 16° world model uses the experimental seasonal policy. It applies adjusted noon ±150 minutes on polar nights and ±570 minutes during midnight sun. Estimated Maghrib can precede physical sunset. When Asr is missing or tied with noon, we place it one minute later for scheduling. The June 21 bounds and seasonal direction apply before clock changes.",
    "Kuzeydeki 16° dünya modelinde yılın bir bölümünde Güneş doğmuyor veya batmıyorsa seasonal seçeneğiyle takdir yapılabilir. Kutup gecesinde doğuş ve akşam düzeltilmiş öğleden 150 dakika önce ve sonra, gece yarısı güneşinde 570 dakika önce ve sonra takdir edilebilir. Takdir edilen akşam fiziksel gün batımından önce olabilir. İkindi oluşmazsa veya öğleyle çakışırsa sıralamayı korumak için öğleden bir dakika sonraya alınır. Mevsim yönü ve 21 Haziran sınırları saat değişimlerinden önce uygulanır."]],
  ["horizon", "FG", ["Seasonal transition","Mevsim geçişi"],
   ["The seasonal policy uses a daily solar approximation. In polar years it limits autumn interpolation to 20 days. The return to solar times can be abrupt. The model was calibrated using Longyearbyen’s 2027 calendar.",
    "seasonal seçeneği günlük Güneş yaklaşımını kullanır. Kutup koşullarının görüldüğü yıllarda sonbahar geçişini 20 günle sınırlar. Astronomik vakitlere dönüşte ani değişimler olabilir. Modeli Longyearbyen’in 2027 takvimiyle geliştirdik."]]
];
const intro = ["The congress announcement confirms publication. For the decisions we cite TRT’s account. The IGMG statement describes the joint calendar. These sources have different scopes.",
  "Kongre duyurusu bildirgenin yayımlandığını doğruluyor. Kararların içeriği için TRT’nin aktarımına başvurduk. İGMG açıklaması ortak takvimi anlatıyor. Bu kaynakların kapsamları farklı."];
for (const lang of [0,1]) {
  const title = lang ? "Diyanet hesabında kurallar ve kaynaklar" : "Diyanet model rules and sources";
  const guide = lang ? "diyanet.tr.md" : "diyanet.md";
  const lines = ["# "+title, "", lang ? "[Kullanım kılavuzu]("+guide+")" : "[Usage guide]("+guide+")", "", intro[lang]];
  for (const [id,refs,label,body] of rules) {
    lines.push("", '<a id="'+id+'"></a>', "", "## "+label[lang], "", body[lang], "",
      [...refs].map(key => "["+sources[key][lang]+"]("+sources[key][2]+")").join(" · "));
  }
  writeFileSync(new URL("../docs/rules"+(lang?".tr":"")+".md",import.meta.url),lines.join("\n")+"\n");
}
writeFileSync(new URL("../site/rules.js",import.meta.url),
  "// Generated by research/rules.mjs\nconst ruleGuide = "+JSON.stringify({intro,sources,rules},null,2)+";\n");
