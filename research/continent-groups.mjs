import assert from "node:assert/strict";
export const groups={
  AF:"AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG ER ET GA GH GM GN GQ KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SL SN SO SZ TD TG TN TZ UG YT ZA ZM",
  AS:"AE AF AM AZ BD BH BN BT CN CY GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE",
  EU:"AD AL AT AX BA BE BG BY CH CZ DE DK EE ES FI FR GB GI GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK UA VA XK",
  NA:"AG AI AW BB BM BS BZ CA CR CU CW DM DO GD GL GP GT HN HT JM LC MQ MS MX NI PA PR SV TT US",
  SA:"AR BO BR CL CO EC GY PE PY SR UY VE",
  OC:"AU FJ FM GU NC NU NZ PG PN PW TO VU WS",
  AN:"AQ"
};
export const byCode={};
for(const [group,list] of Object.entries(groups))for(const code of list.split(" ")){
  assert(!byCode[code]);byCode[code]=group;
}
