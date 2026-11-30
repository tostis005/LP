import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a),[customer,other,owner,staff,b1,b2]=Array.from({length:6},()=>randomUUID());
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE authenticated")}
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
 await q("INSERT INTO public.reward_vouchers(business_id,membership_id,reward_label) VALUES($1,$2,'Café'),($3,$4,'Cookie')",[b1,m1,b2,m2]);
 await actor(customer);const v=await wallet();assert.equal(v.prizes.length,2);assert.equal(new Set(v.prizes.map(p=>p.membership)).size,2);
 await actor(other);assert.equal((await wallet()).prizes.length,0);
 await q("RESET ROLE");await q("UPDATE public.reward_vouchers SET status='redeemed',redeemed_at=now() WHERE membership_id=$1",[m1]);
 await actor(customer);assert.equal((await wallet()).prizes.filter(p=>p.status==="redeemed").length,1);
 await q("ROLLBACK");console.log("OK: rewards wallet across businesses, history and customer isolation");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
