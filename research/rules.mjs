// One set of source labels for the package guides and the bilingual site.
import { writeFileSync } from "node:fs";

const sources = {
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
  ["margins", "AC", ["Daytime events", "Gündüz vakitleri"],
   ["We use a one-length shadow for Asr and add 5 minutes at noon and 4 at Asr. The proceedings describe 7.5–8 minutes around sunrise and sunset. Our fixed −7/+7 minutes and −0.833° horizon are approximations.",
    "İkindide öğle gölgesine bir cisim boyu ekliyoruz. Öğleye 5, ikindiye 4 dakika ekliyoruz. Tutanakta doğuş ve batış için 7,5–8 dakika anlatılıyor. Sabit −7/+7 dakika ve −0,833° ufuk açısı modelimizin yaklaşık değerleri."]],
  ["country", "CD", ["16° or 17°", "16° veya 17°"],
   ["TRT reports 17° for the congress. IGMG specifies 16° for the joint calendar. Selecting by the northernmost catalog point of each country group (45° N cutoff) is our hypothesis.",
    "TRT’nin aktardığı kongre kararında 17°, İGMG’nin ortak takvim açıklamasında 16° geçiyor. Ülke grubunun katalogdaki en kuzey noktasına göre 45° kuzey eşiğiyle seçim yapmak bizim hipotezimiz."]],
  ["dawn", "CD", ["Last dawn", "Son fecr"],
   ["IGMG describes one third of the sunset-to-dawn interval and the last observed dawn when twilight disappears. We transfer that fraction to subsequent nights and scale the dawn interval by 18/16. The reported 17° approach uses a different ratio.",
    "İGMG, akşamdan fecre kadar geçen sürenin üçte birini ve fecr oluşmadığında son oluşan fecri esas alıyor. Bu oranı sonraki gecelere taşımak ve imsak aralığını 18/16 ile ölçeklemek bizim yorumumuz. Aktarılan 17° yaklaşımında oran farklı."]],
  ["limits", "BC", ["Day and night limits", "Gece ve gündüz sınırları"],
   ["TRT reports a five-hour minimum centered on noon and limits based on June 21. We center on adjusted noon and apply June 21 bounds from 60° N. This threshold is an implementation choice. Missing sunrise or sunset can leave dates unresolved.",
    "TRT, öğle merkezli beş saatlik alt sınırı ve 21 Haziran sınırlarını aktarıyor. Modelimiz temkinli öğleyi merkez alıyor ve 21 Haziran sınırını 60° kuzeyden itibaren uyguluyor. Bu eşik bizim tercihimiz. Doğuş veya batış yoksa bazı günler çözümsüz kalabilir."]],
  ["transition", "E", ["Summer transition", "Yaz geçişi"],
   ["AzanAir inferred the 22.18° annual minimum night depth, shortest-night reference and linear 20-minute transition from archived times. Calendar agreement does not establish an official formula.",
    "Yıllık en düşük gece derinliği için 22,18° eşiğini, en kısa gece referansını ve 20 dakikalık doğrusal geçişi arşivden çıkardık. Takvimle eşleşme bu formüllerin resmî olduğunu kanıtlamaz."]],
  ["polar", "CD", ["Northern polar estimates", "Kuzey kutup bölgelerinde takdir"],
   ["For a year with a missing sunrise or sunset, the northern 16° world model offers two experimental estimates. Both use adjusted noon ±150 minutes on polar nights and ±570 minutes during midnight sun. Estimated Maghrib can precede physical sunset. When Asr is missing or tied with noon, we place it one minute later for scheduling. The June 21 bounds and seasonal direction apply before clock changes.",
    "Kuzeydeki 16° dünya modelinde yılın bir bölümünde Güneş doğmuyor veya batmıyorsa iki deneysel seçenek vardır. Kutup gecesinde doğuş ve akşam düzeltilmiş öğleden 150 dakika önce ve sonra, gece yarısı güneşinde 570 dakika önce ve sonra takdir edilebilir. Takdir edilen akşam fiziksel gün batımından önce olabilir. İkindi oluşmazsa veya öğleyle çakışırsa sıralamayı korumak için öğleden bir dakika sonraya alınır. Mevsim yönü ve 21 Haziran sınırları saat değişimlerinden önce uygulanır."]],
  ["horizon", "FG", ["Seasonal and horizon options", "Mevsim ve ufuk seçenekleri"],
   ["The seasonal option uses a daily solar approximation and caps the autumn transition at 20 days. The seasonal-horizon option uses event-time solar positions with a horizon of −50 arcminutes, checks rise and set separately and uses the preceding sunset for the last dawn. The transition can exceed 20 days if sunrise exists at the dawn crossover or sunset at the Isha crossover. These are experimental choices. Abrupt changes are possible. The original seasonal model used Longyearbyen 2027 for calibration.",
    "seasonal seçeneği günlük Güneş yaklaşımını kullanır ve sonbahar geçişini 20 günle sınırlar. seasonal-horizon seçeneği −50 yay dakikası ufuk açısıyla her olayın kendi anındaki Güneş konumunu kullanır. Doğuş ve batış ayrı hesaplanır. Son fiziksel imsak için önceki akşamın batışı esas alınır. İmsak geçişinde doğuş, yatsı geçişinde batış varsa geçiş 20 günü aşabilir. Bunlar deneysel tercihlerdir ve ani değişimler görülebilir. İlk seasonal modeli Longyearbyen’in 2027 takvimiyle geliştirildi."]]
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
