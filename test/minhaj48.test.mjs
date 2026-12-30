import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const original=read("mwl48");
const r=read("minhaj48");

test("Minhaj Hijri event selection supplies no new prayer dates",()=>{
  assert.equal(r.newPortalDays,0);
  assert.equal(r.site,original.site);
  assert.equal(r.date,original.date);
  assert.deepEqual(r.keys,original.keys);
  assert.deepEqual(r.prayerButtons,["تغيير المدينة","الموقع الحالي"]);
  assert.equal(r.target,"https://portal.themwl.org/ar/media-center/events/list/2026-12-15");
});

test("Makkah printed and portal differences reconcile against both profiles",()=>{
  const p=original.portal.find(p=>p.id==="9TBAN");
  const {portalMinusPrint,mwlMinusPrint,ummMinusPrint}=r.makkah;
  assert.deepEqual(portalMinusPrint,[-1,1,-1,0,0,0]);
  assert.deepEqual(mwlMinusPrint,p.delta.map((v,i)=>v+portalMinusPrint[i]));
  assert.deepEqual(ummMinusPrint,p.umm.map((v,i)=>v+portalMinusPrint[i]));
  assert.equal(mwlMinusPrint[5],-16);
  assert.equal(ummMinusPrint[5],0);
});

test("Southall estimated events are a seasonal engine check only",()=>{
  const {latitude,longitude,timezone}=original.portal.find(p=>p.id==="southall");
  assert.deepEqual(Object.keys(r.southallEstimatedByEngine),["3","6","9","12"]);
  for (const [month,counts] of Object.entries(r.southallEstimatedByEngine)) {
    const days=new Date(Date.UTC(2026,+month,0)).getUTCDate();
    const expected=month==="6"?30:0;
    assert.deepEqual(counts,{days,fajr:expected,isha:expected});
    for(let i=1;i<=days;i++){
      const date=new Date(Date.UTC(2026,month-1,i)).toISOString().slice(0,10);
      const e=calculatePrayerEvents({latitude,longitude,timezone,date,method:"mwl"});
      for(const k of ["fajr","isha"]) assert.equal(e[k].estimated,month==="6",date+" "+k);
    }
  }
});
