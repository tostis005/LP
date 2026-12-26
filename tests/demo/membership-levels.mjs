import assert from "node:assert/strict";
import {activeMembershipLevels,attainedLevelIndex,membershipLevelsError,membershipProgress,membershipRate} from "../../lib/membership-levels.ts";
import {calculatePointReward,marginAfterReward,pointsForCustomerPercent} from "../../lib/point-reward-calculator.ts";

const levels=[{name:"Bronce",threshold:0,rate:10,color:"#b87333"},{name:"Plata",threshold:1000,rate:11,color:"#64748b"},{name:"Oro",threshold:3000,rate:12,color:"#a16207"}];
const config={enabled:true,levels};
assert.equal(membershipLevelsError(config),null);
assert.equal(membershipLevelsError({enabled:false,levels:[]}),null);
assert.ok(membershipLevelsError({enabled:true,levels:[]}));
assert.ok(membershipLevelsError({...config,levels:[levels[0],{...levels[1],threshold:0}]}));
assert.ok(membershipLevelsError({...config,levels:[levels[0],{...levels[1],rate:9}]}));
assert.ok(membershipLevelsError({...config,levels:[{...levels[0],rate:NaN}]}));
assert.ok(membershipLevelsError({...config,levels:[{...levels[0],rate:10.001}]}));
assert.equal(attainedLevelIndex(levels,999),0);
assert.equal(attainedLevelIndex(levels,1000),1);
assert.equal(attainedLevelIndex(levels,3000),2);
assert.equal(attainedLevelIndex(levels,0,2),2);
assert.equal(membershipRate(config,10,999),10);
assert.equal(membershipRate(config,10,1000),11);
assert.equal(membershipRate(config,10,200,2),12);
assert.equal(membershipRate({...config,enabled:false},10,3000,2),10);
assert.equal(activeMembershipLevels(undefined).length,0);
assert.equal(membershipProgress(config,2400,1).remaining,600);
assert.equal(membershipProgress(config,2400,1).percent,70);
assert.equal(membershipProgress(config,3000,1).next,undefined);
assert.equal(membershipProgress(config,500,1).percent,0);

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8);
for(const [rate,value,cost,profit] of [[10,10,3,27],[11,11,3.3,26.7],[12,12,3.6,26.4]]){
 const result=calculatePointReward(1000,rate,1000,300);
 near(result.customerPercent,value);near(result.costPercent,cost);
 near(marginAfterReward(result.costPercent,30),profit);
}
assert.equal(pointsForCustomerPercent(1000,12,15),800);
assert.equal(marginAfterReward(5,2),-3);
assert.equal(marginAfterReward(5,0),-5);
assert.equal(marginAfterReward(null,30),null);
assert.equal(marginAfterReward(5,NaN),null);
assert.equal(marginAfterReward(5,101),null);
console.log("OK: permanent membership progression, rates, target by level and gross margin after rewards.");
