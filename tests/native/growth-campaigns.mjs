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
 await q("ROLLBACK");console.log("OK growth campaign owner scope, idempotent prize, one-use coupon and reports");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
