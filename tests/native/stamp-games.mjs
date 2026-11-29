import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(sql,args=[])=>c.query(sql,args);
const ids=Object.fromEntries(["owner","staff","customer","outsider","business"].map(k=>[k,randomUUID()]));
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE authenticated")}
async function deny(sql,args){await q("SAVEPOINT denied");try{await assert.rejects(()=>q(sql,args))}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
try{
 await q("BEGIN");
 for(const key of ["owner","staff","customer","outsider"])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name',$3::text),now())",[ids[key],key+"-"+ids[key]+"@example.test",key]);
 await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Stamp games QA',$2,true,true)",[ids.business,"stamp-game-"+ids.business.slice(0,8)]);
 await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',6,10,0)",[ids.business]);
 for(const key of ["owner","staff"])await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,$3)",[ids.business,ids[key],key==="owner"?"owner":"employee"]);
 const m=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id,card_token",[ids.business,ids.customer])).rows[0];
 const reward=(await q("INSERT INTO public.reward_options(business_id,label,cost_cents,active,position) VALUES($1,'Premio final',100,true,0) RETURNING id",[ids.business])).rows[0].id;
 const cfg=JSON.stringify({kind:"wheel",prize_options:[{label:"Café por sello",chance:100,stock:1}]});
 const add="SELECT public.manager_add_stamp_game($1,$2,$3) AS id",claim="SELECT public.growth_customer($1,'claim',$2) AS v";
 const list=async()=> (await q("SELECT public.growth_customer($1,'list',NULL) AS v",[m.id])).rows[0].v.filter(x=>x.milestone_position===2);
 await actor(ids.outsider);await deny(add,[ids.business,"[2,4,6]",cfg]);
 await actor(ids.owner);const campaign=(await q(add,[ids.business,"[2,4,6]",cfg])).rows[0].id;
 await deny(add,[ids.business,"[2,3]",cfg]);await deny(add,[ids.business,"[7]",cfg]);
 await deny(add,[ids.business,"[3]",JSON.stringify({kind:"scratch",prize_options:[{label:"Inválido",chance:101,stock:1}]})]);
 await q("RESET ROLE");assert.deepEqual((await q("SELECT position FROM public.stamp_milestone_rules WHERE game_campaign_id=$1 ORDER BY position",[campaign])).rows.map(r=>r.position),[2,4,6]);
 await actor(ids.customer);assert.equal((await list()).length,0);await deny(claim,[m.id,campaign]);
 await actor(ids.staff);await q("SELECT public.staff_award_card($1,0,1,NULL)",[m.card_token]);
 await actor(ids.customer);assert.equal((await list()).length,0);
 await actor(ids.staff);await q("SELECT public.staff_award_card($1,0,1,NULL)",[m.card_token]);
 await actor(ids.customer);const first=(await list())[0];assert.ok(first&&first.eligible&&first.kind==="wheel");
 const a=(await q(claim,[m.id,first.id])).rows[0].v;assert.equal(a.won,true);assert.equal(a.prize_label,"Café por sello");
 assert.equal((await q(claim,[m.id,first.id])).rows[0].v.token,a.token);
 await actor(ids.outsider);await deny(claim,[m.id,first.id]);await deny("SELECT public.growth_staff($1,true)",[a.token]);
 await actor(ids.staff);await deny("SELECT public.staff_claim_stamp_milestone($1)",[first.id]);await q("SELECT public.growth_staff($1,true)",[a.token]);await deny("SELECT public.growth_staff($1,true)",[a.token]);
 await q("SELECT public.staff_award_card($1,0,4,NULL)",[m.card_token]);
 await actor(ids.customer);const other=(await q("SELECT public.growth_customer($1,'list',NULL) AS v",[m.id])).rows[0].v.filter(x=>x.milestone_position===4||x.milestone_position===6);
 assert.equal(other.length,2);for(const game of other)assert.equal((await q(claim,[m.id,game.id])).rows[0].v.won,false,"Inventory shared across positions");
 await actor(ids.staff);await q("SELECT public.staff_redeem_card_choice($1,NULL,$2)",[m.card_token,reward]);await q("SELECT public.staff_award_card($1,0,2,NULL)",[m.card_token]);
 await actor(ids.customer);const second=(await list())[0];assert.ok(second&&second.id!==first.id);
 const b=(await q(claim,[m.id,second.id])).rows[0].v;assert.equal(b.won,false);assert.equal((await q(claim,[m.id,second.id])).rows[0].v.token,b.token);assert.equal((await list()).length,0);
 await actor(ids.owner);assert.ok((await q("SELECT public.growth_manage($1,$2::jsonb) AS v",[ids.business,JSON.stringify({action:"list"})])).rows[0].v.every(x=>x.id!==campaign));
 const stats=(await q("SELECT public.growth_report($1,7) AS v",[ids.business])).rows[0].v.find(x=>x.id===campaign);assert.equal(Number(stats.participants),4);assert.equal(Number(stats.prizes),1);assert.equal(Number(stats.redeemed),1);
 await q("SELECT public.manager_disable_stamp_game($1)",[campaign]);
 await actor(ids.staff);await q("SELECT public.staff_award_card($1,0,4,NULL)",[m.card_token]);await q("SELECT public.staff_redeem_card_choice($1,NULL,$2)",[m.card_token,reward]);await q("SELECT public.staff_award_card($1,0,2,NULL)",[m.card_token]);
 await actor(ids.customer);assert.equal((await list()).length,0);
 await q("ROLLBACK");console.log("OK stamp games: threshold, authorization, cycles, shared inventory, common coupon and reports.");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
