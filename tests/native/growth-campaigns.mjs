import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a);
const ids=Object.fromEntries(["owner","staff","customer","outsider","business"].map(k=>[k,randomUUID()]));
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE authenticated")}
async function deny(s,a){await q("SAVEPOINT denied");try{await assert.rejects(()=>q(s,a))}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
const date=new Date().toISOString().slice(0,10),end=new Date(Date.now()+86400000).toISOString().slice(0,10);
try{
 await q("BEGIN");
 for(const key of ["owner","staff","customer","outsider"])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name',$3::text),now())",[ids[key],key+"-"+ids[key]+"@example.test",key]);
 await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Growth QA',$2,true,true)",[ids.business,"growth-"+ids.business.slice(0,8)]);
 await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',6,10,0)",[ids.business]);
 for(const key of ["owner","staff"])await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,$3)",[ids.business,ids[key],key==="owner"?"owner":"employee"]);
 const m=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id,card_token",[ids.business,ids.customer])).rows[0];
 const input={action:"create",kind:"wheel",title:"QA rueda",prize:"Café gratis",start:date,end,zone:"UTC",win_percent:100,cap:1};
 const manage="SELECT public.growth_manage($1,$2::jsonb) AS v";
 await actor(ids.outsider);await deny(manage,[ids.business,JSON.stringify(input)]);
 await actor(ids.owner);const campaign=(await q(manage,[ids.business,JSON.stringify(input)])).rows[0].v[0].id;
 await actor(ids.outsider);await deny("SELECT public.growth_customer($1,'claim',$2)",[m.id,campaign]);await deny("SELECT * FROM public.growth_entries",[]);
 await actor(ids.customer);const claim="SELECT public.growth_customer($1,'claim',$2) AS v";
 const a=(await q(claim,[m.id,campaign])).rows[0].v,b=(await q(claim,[m.id,campaign])).rows[0].v;
 assert.equal(a.won,true);assert.equal(a.token,b.token);
 await actor(ids.outsider);await deny("SELECT public.growth_staff($1,true)",[a.token]);
 await actor(ids.staff);assert.equal((await q("SELECT public.growth_staff($1,false) AS v",[a.token])).rows[0].v.prize,"Café gratis");
 await q("SELECT public.growth_staff($1,true)",[a.token]);await deny("SELECT public.growth_staff($1,true)",[a.token]);
 await actor(ids.owner);const report=(await q("SELECT public.growth_report($1,7) AS v",[ids.business])).rows[0].v[0];assert.equal(report.redeemed,1);
 // Create a promotion and challenge, and record exactly one purchase via the existing cashier function.
 await actor(ids.owner);
 const config=async(kind,title,extra={})=>(await q(manage,[ids.business,JSON.stringify({...input,kind,title,cap:100,...extra})])).rows[0].v.find(x=>x.title===title).id;
 const promo=await config("multiplier","QA doble",{multiplier:2});
 const challenge=await config("challenge","QA reto",{target:1});
 const birthday=await config("birthday","QA cumpleaños");
 const referral=await config("referral","QA referidos");
 await q("RESET ROLE");await q("UPDATE public.profiles SET birth_date=current_date-interval '25 years' WHERE id=$1",[ids.customer]);
 await actor(ids.customer);
 const code=(await q("SELECT public.growth_customer($1,'invite',$2) AS v",[m.id,referral])).rows[0].v.code;
 const birthdayEntry=(await q(claim,[m.id,birthday])).rows[0].v;assert.equal(birthdayEntry.won,true);
 await deny(claim,[m.id,challenge]);await deny(claim,[m.id,referral]);
 await actor(ids.outsider);const invitee=(await q("SELECT public.growth_join($1,$2) AS id",[ids.business,code])).rows[0].id;
 await q("RESET ROLE");const invitedToken=(await q("SELECT card_token FROM public.loyalty_memberships WHERE id=$1",[invitee])).rows[0].card_token;
 await actor(ids.staff);const access=(await q("SELECT * FROM public.staff_offline_access()")).rows.find(x=>x.business_id===ids.business);
 const award="SELECT public.staff_sync_award($1,$2,$3,$4,$5,$6,$7,$8,$9) AS balance";
 const args=[randomUUID(),ids.staff,ids.business,m.card_token,0,1,"growth-ticket",new Date().toISOString(),access.revision];
 assert.equal((await q(award,args)).rows[0].balance,2);
 assert.equal((await q(award,args)).rows[0].balance,2);
 const invited=[randomUUID(),ids.staff,ids.business,invitedToken,0,1,"growth-invited",new Date().toISOString(),access.revision];
 assert.equal((await q(award,invited)).rows[0].balance,2);
 await actor(ids.customer);assert.equal((await q(claim,[m.id,challenge])).rows[0].v.won,true);
 assert.equal((await q(claim,[m.id,referral])).rows[0].v.won,true);
 await actor(ids.outsider);assert.equal((await q(claim,[invitee,referral])).rows[0].v.won,true);
 await actor(ids.owner);const stats=(await q("SELECT public.growth_report($1,7) AS v",[ids.business])).rows[0].v;
 assert.equal(stats.find(x=>x.id===promo).boosted,2);
 assert.equal(stats.find(x=>x.id===referral).referrals,1);
 await q("ROLLBACK");console.log("OK growth campaign owner scope, idempotent prize, one-use coupon, multiplier, referral, birthday, challenge and reports");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
