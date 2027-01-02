import test from "node:test";
import assert from "node:assert/strict";
import report from "../site/calendar/review/marl148.json" with {type:"json"};
import prior from "../site/calendar/review/routes147.json" with {type:"json"};
test("German monthly counts reconcile with all 39 annual calendars at each tolerance",()=>{
 const sites=prior.bySite.filter(s=>s.method==="diyanet"&&s.countryCode==="DE");
 assert.equal(sites.length,39);
 assert.deepEqual(report.events,prior.events);
 for(const t of [1,2,3]){
  const sum=f=>report.months.reduce((n,m)=>n+f(m.counts[t-1]),0);
  const misses=(s,j)=>s.observed[j]-s.hits[j][t];
  const focus=sites.find(s=>s.source==="U3YA6");
  assert.equal(sum(c=>c.days),365);
  assert.equal(sum(c=>c.otherDays),38*365);
  assert.equal(sum(c=>c.onlyFajr+c.both),misses(focus,0));
  assert.equal(sum(c=>c.onlyIsha+c.both),misses(focus,5));
  assert.equal(sum(c=>c.daytime),[1,2,3,4].reduce((n,j)=>n+misses(focus,j),0));
  for(let j=0;j<6;j++){
   const other=sum(c=>c.other[j]);
   assert.equal(other,sites.reduce((n,s)=>n+misses(s,j),0)-misses(focus,j));
   if(t===3)assert.equal(other,0);
  }
  if(t===3)assert.equal(sum(c=>c.both),105);
 }
});
test("Marl-Hamm has opposite twilight residuals within one continuous Fajr interval",()=>{
 const [f,...rest]=report.spans;
 assert.deepEqual(f,[{start:"2027-04-22",end:"2027-08-24",days:125,min:4,max:6}]);
 const nights=rest.pop();
 assert.deepEqual(rest,[[],[],[],[]]);
 assert.equal(nights.reduce((n,r)=>n+r.days,0),105);
 for(const r of nights)assert.ok(r.start>=f[0].start&&r.end<=f[0].end&&r.min>=-5&&r.max<=-4);
});
