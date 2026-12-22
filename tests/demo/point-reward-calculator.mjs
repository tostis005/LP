import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculatePointReward,effectiveRewardPoints,parseRewardMoney,percentOfGrossMargin,pointsForCustomerPercent,validRewardPoints,MAX_REWARD_POINTS} from "../../lib/point-reward-calculator.ts";

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} ≈ ${expected}`);

// A $20 reward costing $5 at 1 point/$ and 100 points returns 20%
// perceived value for just 5% of qualifying revenue.
let metrics=calculatePointReward(100,1,2000,500);
assert.deepEqual(metrics,{spend:100,customerPercent:20,costPercent:5});
assert.equal(pointsForCustomerPercent(2000,1,20),100);
near(percentOfGrossMargin(metrics.costPercent,40),12.5);

// The target works in both directions, including rounding up to a whole
// point and a subsequent merchant override.
assert.equal(pointsForCustomerPercent(2013,1,15),135);
metrics=calculatePointReward(140,1,2013,500);
near(metrics.customerPercent,20.13/140*100);
near(metrics.costPercent,5/140*100);
assert.ok(calculatePointReward(135,1,2013,500).customerPercent<=15);

// The configured accumulation rate is used, not an assumed 1 point/$.
assert.deepEqual(calculatePointReward(150,1.5,2000,500),{spend:100,customerPercent:20,costPercent:5});
assert.equal(pointsForCustomerPercent(2000,1.5,20),150);
assert.equal(pointsForCustomerPercent(100,0.01,1),1);
assert.equal(pointsForCustomerPercent(600,0.1,10),6);
assert.equal(pointsForCustomerPercent(100,1,1000),1);

// An empty threshold uses the general redemption threshold; unknown
// prices and costs do not masquerade as zero.
assert.equal(effectiveRewardPoints("",250),250);
assert.equal(effectiveRewardPoints("150",250),150);
assert.equal(effectiveRewardPoints("2.5",250),null);
assert.equal(effectiveRewardPoints("0",250),null);
assert.equal(effectiveRewardPoints("",0),null);
assert.deepEqual(calculatePointReward(100,1,null,0),{spend:100,customerPercent:null,costPercent:0});
assert.deepEqual(calculatePointReward(100,1,0,null),{spend:100,customerPercent:0,costPercent:null});
assert.equal(parseRewardMoney(""),null);
assert.equal(parseRewardMoney("0"),0);
assert.equal(parseRewardMoney("20.13"),2013);
for(const value of ["-1","no","Infinity","1000000.01"])assert.ok(Number.isNaN(parseRewardMoney(value)));
assert.equal(parseRewardMoney("1000000"),100000000);

for(const rate of [0,-1,NaN,Infinity])assert.equal(calculatePointReward(100,rate,2000,500),null);
for(const points of [null,0,-1,1.5,NaN,Infinity,MAX_REWARD_POINTS+1])assert.equal(calculatePointReward(points,1,2000,500),null);
for(const target of [0,-1,NaN,Infinity,0.000000001])assert.equal(pointsForCustomerPercent(2000,1,target),null);
assert.equal(pointsForCustomerPercent(null,1,20),null);
assert.equal(pointsForCustomerPercent(0,1,20),null);
assert.equal(pointsForCustomerPercent(2000,0,20),null);
assert.equal(validRewardPoints(MAX_REWARD_POINTS),true);
assert.equal(validRewardPoints(MAX_REWARD_POINTS+1),false);
assert.equal(percentOfGrossMargin(null,40),null);
assert.equal(percentOfGrossMargin(5,0),null);
assert.equal(percentOfGrossMargin(5,101),null);
assert.equal(percentOfGrossMargin(50,20),250);

// Check the actual owner/admin integration and both database write paths.
const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const catalog=read("components/RewardCatalog.tsx");
const owner=read("components/BusinessWorkspace.tsx");
assert.match(owner,/pointsRate=\{Number\(prog.points_per_euro\)\} defaultPoints=\{Number\(prog.reward_cost\)\}/);
assert.match(catalog,/const pointReward=points&&!intermediate/);
assert.match(catalog,/setRetail\(option.retail_cents==null\?"":String\(option.retail_cents\/100\)\)/);
assert.match(catalog,/pointReward\?\{points_cost:pts,retail_cents:retailCents\}:\{\}/);
assert.match(catalog,/\.update\(\{label:name,cost_cents:costCents,\.\.\.pointFields\}\)/);
assert.match(catalog,/\.insert\(\{[^\n]*\.\.\.pointFields\}\)/);
assert.match(catalog,/\{pointReward\?<PointRewardCalculator/);
console.log("Point reward calculator: math, limits, fallback and catalogue integration OK.");
