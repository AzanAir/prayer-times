import test from "node:test";
import assert from "node:assert/strict";
import {inverse} from "../research/reference-distance.mjs";

test("reference audit uses km and initial bearings clockwise from north",()=>{
  for(const ellipsoid of [false,true]){
    const radius=ellipsoid?6378.137:6371;
    const east=inverse([0,179],[0,-179],ellipsoid);
    assert.ok(Math.abs(east.km-radius*Math.PI/90)<1e-7);
    assert.equal(east.angle,90);
    assert.equal(inverse([0,0],[1,0],ellipsoid).angle,0);
    const a=inverse([44.587427,33.517461],[21.4225,39.8262],ellipsoid);
    const b=inverse([21.4225,39.8262],[44.587427,33.517461],ellipsoid);
    assert.ok(Math.abs(a.km-b.km)<1e-7);
  }
  assert.ok(Math.abs(inverse([0,0],[1,0],true).km-110.574389)<0.00001);
  assert.throws(()=>inverse([10,20],[10,20]));
});
