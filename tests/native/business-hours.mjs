import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a);
const [owner,staff,customer,other,business,otherBusiness]=Array.from({length:6},()=>randomUUID());
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id||""]);await q(id?"SET LOCAL ROLE authenticated":"SET LOCAL ROLE anon")}
async function deny(fn){await q("SAVEPOINT denied");try{await assert.rejects(fn)}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
const read=async()=>(await q("SELECT public.business_hours_read($1) AS v",[business])).rows[0].v;
const save=async(v,doc)=>(await q("SELECT public.business_hours_save($1,$2,$3::jsonb) AS v",[business,v,JSON.stringify(doc)])).rows[0].v;
const heat=async()=>(await q("SELECT public.manager_business_heatmap($1,7) AS v",[business])).rows[0].v;
const cell=(h,weekday,hour)=>h.cells.find(x=>x.weekday===weekday&&x.hour===hour);
try{
 await q("BEGIN");
 for(const id of [owner,staff,customer,other])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name','Hours QA'),now())",[id,id+"@example.test"]);
 for(const id of [business,otherBusiness]){
  await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Hours QA',$2,true,true)",[id,"hours-"+id]);
  await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',20,10,0)",[id]);
 }
 for(const [b,u,role] of [[business,owner,"owner"],[business,staff,"employee"],[otherBusiness,other,"owner"]])await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,$3)",[b,u,role]);
 const m=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id,card_token",[business,customer])).rows[0];
 const zone="America/Mexico_City",dates=(await q("SELECT ((now() AT TIME ZONE $1)::date-2)::text AS special,((now() AT TIME ZONE $1)::date-3)::text AS regular,extract(isodow FROM (now() AT TIME ZONE $1)::date-2)::int AS weekday,extract(isodow FROM (now() AT TIME ZONE $1)::date-3)::int AS regular_weekday",[zone])).rows[0];
 const doc={timezone:zone,weekly:Array.from({length:7},()=>[{start:540,end:1080}]),exceptions:{[dates.special]:[{start:600,end:720}]}};
 await actor(null);await deny(()=>heat());await deny(()=>read());assert.equal((await q("SELECT public.public_business_hours($1) AS v",["hours-"+business])).rows[0].v,null);
 for(const id of [staff,customer,other]){await actor(id);await deny(()=>read());await deny(()=>save(0,doc));await deny(()=>heat());await deny(()=>q("SELECT * FROM public.business_opening_hours"))}
 await actor(owner);assert.equal((await read()).version,0);const unconfigured=await heat();assert.equal(unconfigured.configured,false);assert.equal(unconfigured.cells.length,168);assert.ok(unconfigured.cells.every(x=>x.schedule==="unknown"));
 await deny(()=>save(0,{...doc,timezone:"Not/AZone"}));
 await deny(()=>save(0,{...doc,weekly:[[{start:600,end:700},{start:650,end:800}],...doc.weekly.slice(1)]}));
 await deny(()=>save(0,{...doc,exceptions:{"2026-02-30":[]}}));
 assert.equal((await save(0,doc)).version,1);await deny(()=>save(0,doc));
 await actor(null);const publicHours=(await q("SELECT public.public_business_hours($1) AS v",["hours-"+business])).rows[0].v;assert.equal(publicHours.timezone,zone);assert.deepEqual(publicHours.weekly,doc.weekly);assert.deepEqual(publicHours.exceptions,{});assert.deepEqual(Object.keys(publicHours).sort(),["exceptions","timezone","weekly"]);await deny(()=>read());assert.equal((await q("SELECT public.public_business_hours($1) AS v",["hours-"+otherBusiness])).rows[0].v,null);
 await actor(staff);
 for(const [amount,stamps] of [[12000,2],[3000,1],[0,3],[9000,4]])await q("SELECT public.staff_award_card($1,$2,$3,NULL)",[m.card_token,amount,stamps]);
 await q("RESET ROLE");
 const tx=(await q("SELECT id,amount_delta FROM public.loyalty_transactions WHERE membership_id=$1 AND kind='earn'",[m.id])).rows;
 const stamp=Object.fromEntries(tx.map(t=>[t.amount_delta,t.id]));
 for(const [units,day,time] of [[2,dates.special,"11:15"],[1,dates.special,"13:30"],[3,dates.regular,"03:30"],[4,dates.regular,"14:15"]])
  await q("UPDATE public.loyalty_transactions SET captured_at=(($2||' '||$3)::timestamp AT TIME ZONE $4) WHERE id=$1",[stamp[units],day,time,zone]);
 await actor(owner);
 await q("SELECT public.manager_reverse_transaction($1,$2)",[stamp[4],"QA: revertir compra"]);
 const result=await heat();assert.equal(result.cells.length,168);assert.equal(result.timezone,zone);
 assert.equal(cell(result,dates.weekday,11).units,2);assert.equal(cell(result,dates.weekday,11).sales_cents,12000);assert.equal(cell(result,dates.weekday,11).outside,0);
 assert.equal(cell(result,dates.weekday,13).outside,1);assert.equal(cell(result,dates.weekday,13).schedule,"closed");
 assert.equal(cell(result,dates.regular_weekday,3).outside_units,3);assert.equal(cell(result,dates.regular_weekday,3).priced,0);assert.equal(cell(result,dates.regular_weekday,14).purchases,0);
 const details=(await q("SELECT public.manager_business_heatmap_details($1,7,$2,13,true,0) AS v",[business,dates.weekday])).rows[0].v;assert.equal(details.total,1);assert.equal(details.rows[0].id,stamp[1]);assert.equal(details.rows[0].outside,true);assert.notEqual(details.rows[0].captured_at,details.rows[0].registered_at);
 await deny(()=>q("SELECT public.manager_business_heatmap($1,7)",[otherBusiness]));
 const changed={...doc,exceptions:{[dates.special]:[]}};assert.equal((await save(1,changed)).version,2);assert.equal(cell(await heat(),dates.weekday,11).outside,1);
 assert.match(readFileSync("components/BusinessWorkspace.tsx","utf8"),/<BusinessActivityHeatmap/);assert.match(readFileSync("components/BusinessWorkspace.tsx","utf8"),/<BusinessHoursEditor/);
 await q("ROLLBACK");console.log("OK: opening hours, exceptions, local capture time, 168 cells, money, reversed purchases and permissions");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
