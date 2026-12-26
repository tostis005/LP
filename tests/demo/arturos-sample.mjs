// Run with Node 22.18+ (native type stripping).
import {arturosSample} from "../../lib/arturos-sample.ts";
import assert from "node:assert/strict";
const levels=[{"name":"Clásico","threshold":0,"rate":10,"color":"#AD6039"},{"name":"Plata","threshold":1500,"rate":12,"color":"#687A90"},{"name":"Oro","threshold":4000,"rate":15,"color":"#BD890E"},{"name":"VIP","threshold":10000,"rate":20,"color":"#6D3593"}];
const stores=Array.from({length:20},(_,i)=>({id:"s"+i,name:"s"+i,city:"Caracas"}));
for(const days of [7,30,90,365]){
 const d=arturosSample(stores,null,days,"2026-12-25",levels,10,"2026-12-25");
 for(const [key,emp] of [["visits","operations"],["stamps","awarded_units"],["redemptions","redemptions"],["sales_cents","sales_cents"]]){
 assert.equal(d.totals[key],d.stores.reduce((s,x)=>s+x[key],0));
 assert.equal(d.totals[key],d.activity.reduce((s,x)=>s+x[emp],0))}
 assert.equal(d.totals.visits,d.recent.length);
 assert.equal(d.spent,d.recent.reduce((s,x)=>s+x.redeemed,0));
 assert.ok(d.recent.every(x=>x.balance>=0));
 assert.equal(d.registered,d.tiers.reduce((s,x)=>s+x.count,0));
 let one=arturosSample(stores,["s0"],days,"2026-12-25",levels,10,"2026-12-25");assert.equal(one.totals.visits,d.stores.find(x=>x.id==="s0").visits);
 console.log(days,d.totals,d.tiers.map(x=>x.count))}
