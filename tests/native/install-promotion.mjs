import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a);
const [admin,customer,other,disabled,origin,second,owner]=Array.from({length:7},()=>randomUUID());
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE authenticated")}
async function deny(s,a){await q("SAVEPOINT denied");try{await assert.rejects(()=>q(s,a))}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
const claim=async observed=>(await q("SELECT public.customer_install_stamp($1) AS v",[observed])).rows[0].v;
try{
 await q("BEGIN");
 for(const [id,business,confirmed] of [[admin,null,true],[customer,origin,false],[other,null,true],[disabled,second,true],[owner,null,true]]){
  await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',$3::jsonb,CASE WHEN $4::boolean THEN now() END)",[id,id+"@example.test",JSON.stringify({full_name:"Install QA",registration_origin_business:business,customer_pending_verification:!confirmed,card_notifications_opt_in:false}),confirmed]);
 }
 await q("INSERT INTO public.platform_admins(user_id) VALUES($1)",[admin]);
 for(const b of [origin,second]){
  await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Install QA',$2,true,true)",[b,"install-"+b.slice(0,8)]);
  await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',6,10,0)",[b]);
 }
 for(const [id,b] of [[customer,origin],[customer,second],[other,origin],[disabled,second]])await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2)",[b,id]);
 assert.equal((await q("UPDATE public.profiles SET birth_date=NULL WHERE id=$1",[customer])).rowCount,1);
 assert.equal((await q("SELECT global_business_opt_in FROM public.marketing_consents WHERE customer_id=$1 AND business_id IS NULL",[customer])).rows[0].global_business_opt_in,false);
 await q("INSERT INTO public.business_members(business_id,user_id,role,active) VALUES($1,$2,'owner',true)",[origin,owner]);
 await actor(owner);await deny("SELECT public.admin_install_stamp_promotion($1,true)",[origin]);await deny("SELECT public.admin_install_stamp_promotion($1,NULL)",[origin]);
 await actor(customer);await deny("SELECT public.admin_install_stamp_promotion($1,true)",[origin]);await deny("SELECT * FROM public.install_stamp_observations",[]);
 await actor(admin);assert.equal((await q("SELECT public.admin_install_stamp_promotion($1,true) AS v",[origin])).rows[0].v.enabled,true);
 await actor(customer);assert.equal((await claim(false)).status,"available");assert.equal((await claim(true)).status,"pending");
 await q("RESET ROLE");assert.equal(Number((await q("SELECT balance FROM public.loyalty_memberships WHERE customer_id=$1 AND business_id=$2",[customer,origin])).rows[0].balance),0);
 await q("UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1",[customer]);
 await actor(customer);assert.equal((await claim(false)).status,"granted");assert.equal((await claim(true)).status,"already");
 await actor(other);assert.equal((await claim(true)).status,"none");
 await actor(disabled);assert.equal((await claim(true)).status,"none");
 await actor(admin);await q("SELECT public.admin_install_stamp_promotion($1,true)",[second]);
 await actor(disabled);assert.equal((await claim(true)).status,"none");
 await q("RESET ROLE");
 assert.equal(Number((await q("SELECT balance FROM public.loyalty_memberships WHERE customer_id=$1 AND business_id=$2",[customer,origin])).rows[0].balance),1);
 assert.equal(Number((await q("SELECT balance FROM public.loyalty_memberships WHERE customer_id=$1 AND business_id=$2",[customer,second])).rows[0].balance),0);
 assert.equal(Number((await q("SELECT count(*) AS n FROM public.loyalty_transactions t JOIN public.loyalty_memberships m ON m.id=t.membership_id WHERE m.customer_id=$1 AND t.kind='bonus'",[customer])).rows[0].n),1);
 await q("ROLLBACK");console.log("OK install stamp: origin, opt-in, pending email, authorization and idempotency");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
