import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a),[customer,other,owner,staff,b1,b2]=Array.from({length:6},()=>randomUUID());
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE authenticated")}
async function deny(s,a){await q("SAVEPOINT deny");try{await assert.rejects(()=>q(s,a))}finally{await q("ROLLBACK TO SAVEPOINT deny");await q("RELEASE SAVEPOINT deny")}}
const wallet=async()=>(await q("SELECT public.customer_rewards_wallet() AS v")).rows[0].v;
try{
 await q("BEGIN");
 for(const id of [customer,other,owner,staff])await q("INSERT INTO auth.users(id,email,password_hash,email_confirmed_at,raw_user_meta_data) VALUES($1,$2,'test',now(),jsonb_build_object('full_name','Wallet QA'))",[id,id+"@example.test"]);
 for(const id of [b1,b2]){
  await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Wallet QA',$2,true,true)",[id,"rewards-"+id]);
  await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',6,10,0)",[id]);
  await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'owner'),($1,$3,'employee')",[id,owner,staff]);
 }
 const m1=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id",[b1,customer])).rows[0].id;
 const m2=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id",[b2,customer])).rows[0].id;
 await q("UPDATE public.loyalty_memberships SET balance=6,total_earned=6 WHERE id IN ($1,$2)",[m1,m2]);
 await actor(customer);const v=await wallet();assert.equal(v.prizes.length,2);assert.equal(new Set(v.prizes.map(p=>p.membership)).size,2);
 await actor(other);assert.equal((await wallet()).prizes.length,0);
 await q("RESET ROLE");await q("UPDATE public.reward_vouchers SET status='redeemed',redeemed_at=now() WHERE membership_id=$1",[m1]);
 await actor(customer);assert.equal((await wallet()).prizes.filter(p=>p.status==="redeemed").length,1);
 const day=new Date().toISOString().slice(0,10),end=new Date(Date.now()+86400000).toISOString().slice(0,10);
 await actor(owner);
 const campaign=(await q("SELECT public.growth_manage($1,$2::jsonb) AS v",[b2,JSON.stringify({action:"create",kind:"wheel",title:"QA premio",prize:"Café gratis",start:day,end,zone:"UTC",win_percent:100,cap:100,validity_days:7})])).rows[0].v.find(x=>x.title==="QA premio").id;
 await actor(customer);assert.ok((await wallet()).experiences.some(x=>x.id===campaign&&x.membership===m2));
 const result=(await q("SELECT public.growth_customer($1,'claim',$2) AS v",[m2,campaign])).rows[0].v;
 assert.equal(result.won,true);const token=result.token;
 assert.ok((await wallet()).prizes.some(x=>x.id===token&&x.status==="available"));assert.ok(!(await wallet()).experiences.some(x=>x.id===campaign));
 await actor(other);assert.ok(!(await wallet()).prizes.some(x=>x.id===token));await deny("SELECT public.growth_staff($1,true)",[token]);
 await q("RESET ROLE");
 await q("UPDATE public.growth_entries SET created_at=now()-interval '5 days',expires_at=now()+interval '2 days' WHERE token=$1",[token]);
 await q("INSERT INTO public.marketing_consents(customer_id,business_id,opted_in,push_opted_in) VALUES($1,$2,true,false) ON CONFLICT DO NOTHING",[customer,b2]);
 await q("UPDATE public.marketing_consents SET opted_in=true,push_opted_in=false WHERE customer_id=$1 AND business_id=$2",[customer,b2]);
 await q("SET LOCAL ROLE lp_auth");const first=(await q("SELECT public.claim_reward_expiry_reminder(false,true) AS v")).rows[0].v;assert.equal(first.token,token);assert.equal(first.days,3);assert.equal(first.channel,"email");
 assert.equal((await q("SELECT public.reward_expiry_reminder_allowed($1,'email',$2,NULL) AS ok",[first.delivery_id,customer+"@example.test"])).rows[0].ok,true);
 assert.equal((await q("SELECT public.reward_expiry_reminder_allowed($1,'email',$2,NULL) AS ok",[first.delivery_id,"incorrect@example.test"])).rows[0].ok,false);
 await q("SELECT public.finish_reward_expiry_reminder($1,'sent','email')",[first.delivery_id]);assert.equal((await q("SELECT public.claim_reward_expiry_reminder(false,true) AS v")).rows[0].v,null);
 await q("RESET ROLE");await q("UPDATE public.growth_entries SET expires_at=now()+interval '12 hours' WHERE token=$1",[token]);await q("SET LOCAL ROLE lp_auth");
 const last=(await q("SELECT public.claim_reward_expiry_reminder(false,true) AS v")).rows[0].v;assert.equal(last.token,token);assert.equal(last.days,0);
 await actor(staff);await q("SELECT public.growth_staff($1,true)",[token]);await deny("SELECT public.growth_staff($1,true)",[token]);
 await q("RESET ROLE");await q("SET LOCAL ROLE lp_auth");assert.equal((await q("SELECT public.reward_expiry_reminder_allowed($1,'email',$2,NULL) AS ok",[last.delivery_id,customer+"@example.test"])).rows[0].ok,false);
 await actor(customer);assert.ok((await wallet()).prizes.some(x=>x.id===token&&x.status==="redeemed"));
 await q("RESET ROLE");
 const pointBusiness=randomUUID();
 await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,\x27Points QA\x27,$2,true,true)",[pointBusiness,"points-"+pointBusiness]);
 await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,points_per_euro,min_seconds_between_awards) VALUES($1,\x27points\x27,300,1,0)",[pointBusiness]);
 await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,\x27employee\x27)",[pointBusiness,staff]);
 const low=(await q("INSERT INTO public.reward_options(business_id,label,points_cost) VALUES($1,\x27Agua\x27,300) RETURNING id",[pointBusiness])).rows[0].id;
 const high=(await q("INSERT INTO public.reward_options(business_id,label,points_cost) VALUES($1,\x27Pollo\x27,1000) RETURNING id",[pointBusiness])).rows[0].id;
 const pm=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id,balance,total_earned) VALUES($1,$2,1250,1250) RETURNING id,card_token",[pointBusiness,customer])).rows[0];
 await actor(other);await deny("SELECT public.customer_select_point_reward($1,$2)",[pm.id,high]);
 await actor(customer);const choices=(await q("SELECT * FROM public.reward_catalog_choices($1)",[pointBusiness])).rows;assert.deepEqual(choices.map(x=>x.points_cost),[300,1000]);
 const pv=(await q("SELECT public.customer_select_point_reward($1,$2) AS v",[pm.id,high])).rows[0].v;
 assert.ok((await wallet()).prizes.some(x=>x.id===pv.token&&x.status==="available"));
 await actor(staff);await deny("SELECT public.staff_redeem_voucher_choice($1,$2)",[pv.token,low]);await deny("SELECT public.staff_redeem_voucher($1)",[pv.token]);
 assert.equal((await q("SELECT public.staff_redeem_voucher_choice($1,$2) AS balance",[pv.token,high])).rows[0].balance,250);
 await deny("SELECT public.staff_redeem_voucher_choice($1,$2)",[pv.token,high]);await deny("SELECT public.staff_redeem_card_choice($1,NULL,$2)",[pm.card_token,low]);
 await q("RESET ROLE");assert.equal((await q("SELECT reward_label FROM public.reward_redemptions WHERE membership_id=$1",[pm.id])).rows[0].reward_label,"Pollo");
 await q("ROLLBACK");console.log("OK: tiered points, exact debit, customer isolation, voucher replay protection; global wallet, customer isolation, game claims, one-use coupons and deduplicated expiry reminders");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
