import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const read=file=>readFileSync(new URL("../site/"+file,import.meta.url),"utf8");
const code=["research-data.js","portal.js","research.js"].map(read).join("\n");
for(const language of [false,true])test("Research initial markup renders before binding controls · "+(language?"tr":"en"),()=>{
 let markup;
 const complete=Symbol("markup ready");
 const main={set innerHTML(value){markup=value;throw complete;}};
 const document={querySelector:s=>s==="main"?main:null,getElementById:id=>id==="lang"?{}:null};
 // Stop at the first DOM write. Any earlier template error must fail the test.
 try{
  runInNewContext(code,{document,language,root:"",location:{hash:""},navigation(){},window:{}});
 }catch(err){if(err!==complete)throw err;}
 assert.ok(markup?.includes(language?"22 yöntemde namaz vakitleri":"Prayer times across 22 methods"));
 for(const id of ["inm89","moon88","kelantan87","moon86","moon85","kelantan84","kelantan83","london82","atlas81","marl80","doha79","beni79","moscow77","moscow76","amman142","amman75","routes67","my69","tn69","moon70","winter74","jakim74","moon73","jakim73","karachi70","iran70","gulf70"])
  assert.equal(markup.split('id="'+id+'"').length,2,id);
 for(const id of ["inm89","moon88","kelantan87","moon86","moon85","kelantan84","kelantan83","london82","marl80","atlas81"]){
  const area=markup.split('id="'+id+'"')[1].split('</details>')[0];
  assert.ok(area.includes('calculator.html?lang='+(language?"tr":"en")+'&amp;'),id);
 }
 const panel=markup.split('id="profile78"')[1].split('</table>')[0];
 assert.equal(panel.split("<tr>").length,18);
 assert.equal(panel.split('href="calculator.html?').length,18);
 assert.doesNotMatch(panel,/undefined|NaN|<td>—<\/td>/);
 for(const key of ["white-standard","red-hanafi"])assert.ok(markup.includes("moonLondon="+key+"&amp;date=2024-06-21"));
});

for(const language of [false,true])test("Research calendar tables initialize at all three tolerances · "+(language?"tr":"en"),()=>{
 const elements=new Map();
 const document={
  querySelector:()=>({}),
  getElementById(id){
   if(!elements.has(id))elements.set(id,{});
   return elements.get(id);
  }
 };
 const context={document,language,root:"",location:{hash:""},navigation(){},window:{}};
 const script=code.slice(0,code.lastIndexOf("mount(researchPage)"));
 runInNewContext(script+"\nfor(minutes of [1,2,3])calendarChecks();",context);
 for(const [id,n] of [["moscow136Rows",8],["moscow135Rows",15],["moscow134Rows",5],["moscow134Rules",12],["gulf144Rows",11],["gulf133Rows",4],["iran132Rows",2],["karachi131Rows",6],["karachi146Rows",8],["karachi126Rows",8],["karachi126Check",6],["karachi125Rows",12],["karachiPairRows",2],["amman129Rows",3],["amman124Rows",14],["moon149Rows",18],["moon140Rows",12],["moon130Rows",2],["moon123Totals",4],["moon123Rows",23],["gafsa122Rows",2],["moon121Rows",36],["moon120Rows",41],["moon119Rows",9],["moon118Rows",38],["moon108Rows",27],["moon107Rows",24],["moon106Rows",22],["moon105Rows",12],["moon104Rows",32],["moscowYearRows",15],["moscow127Rows",12],["moscow116Rows",9],["moscow110Rows",6],["moscow101Rows",15],["gulfBookRows",4],["gulf117Rows",12],["gulf100Rows",14],["mwl96Rows",3],["mwl95Rows",9],["iran94Rows",12],["iran94Exact",2],["karachi93Rows",7],["gafsa103Rows",10],["kelantan109Rows",6],["kelantan102Rows",12],["kelantan98Rows",4],["kelantan97Rows",2],["kelantan91Rows",6],["moscowSummerTable",6],["amman142Rows",21],["amman142Windows",4],["amman75Rows",24],["paper75Rows",21],["moon86Rows",12],["moon85Rows",12],["kelantan87Rows",2],["kelantan84Rows",2],["kelantan83Rows",4],["london143Rows",7],["london82Rows",7],["atlas81Rows",2],["marl80Rows",11],["doha79Rows",3],["moscow77Rows",6],["noon77Rows",4],["moscow76Rows",8],["isna76Rows",2],["southall71Rows",12],["moscow71Rows",24],["moon70Totals",4],["winter74Rows",7],["moon73Rows",3],["inm89Rows",6],["inm89Catalog",2],["mwlHistoryTable",24],["mwl115Rows",12],["moon112Rows",6],["moon99Rows",6],["moon88Rows",3],["marl148Rows",12],["routes147Rows",22],["routes147Totals",1],["routeRows",16]]){
  const html=elements.get(id).innerHTML;
  assert.equal(html.split("<tr>").length,n+2);
  assert.doesNotMatch(html,/undefined|NaN/);
 }
});
