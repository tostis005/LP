import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const client=await pool.connect(),q=(sql,args=[])=>client.query(sql,args);
const id={owner:randomUUID(),staff:randomUUID(),customer:randomUUID(),outsider:randomUUID(),business:randomUUID()};
const levels=[{name:"Bronce",threshold:0,rate:10,color:"#b87333"},{name:"Plata",threshold:100,rate:11,color:"#64748b"},{name:"Oro",threshold:300,rate:12,color:"#a16207"}];
const config={enabled:true,levels};
async function identity(user){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[user]);await q("SET LOCAL ROLE authenticated")}
async function rejected(sql,args,pattern){await q("SAVEPOINT denied");try{await assert.rejects(()=>q(sql,args),pattern)}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
try{
 await q("BEGIN");
 for(const key of ["owner","staff","customer","outsider"])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name',$3::text),now())",[id[key],key+"-"+id[key]+"@example.test",key]);
 await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Niveles QA',$2,true,true)",[id.business,"levels-"+id.business.slice(0,8)]);
 await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,points_per_euro,min_seconds_between_awards) VALUES($1,'points',50,10,0)",[id.business]);
 for(const key of ["owner","staff"])await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,$3)",[id.business,id[key],key==="owner"?"owner":"employee"]);
 const m=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id,balance,total_earned) VALUES($1,$2,90,90) RETURNING id,card_token",[id.business,id.customer])).rows[0];
 const state=async()=> (await q("SELECT balance,total_earned,membership_level FROM public.loyalty_memberships WHERE id=$1",[m.id])).rows[0];
 const configure="UPDATE public.loyalty_programs SET membership_levels=$2 WHERE business_id=$1";
 await identity(id.outsider);
 assert.equal((await q(configure,[id.business,config])).rowCount,0);
 await identity(id.owner);
 assert.equal((await q(configure,[id.business,config])).rowCount,1);
 await rejected(configure,[id.business,{...config,levels:[levels[0],{...levels[1],threshold:0}]}],/umbrales/);
 await rejected(configure,[id.business,{...config,levels:[levels[0],{...levels[1],rate:9}]}],/tasas/);
 assert.deepEqual(await state(),{balance:90,total_earned:90,membership_level:0});
 await identity(id.staff);
 const buy="SELECT public.staff_award_card($1,$2,1,$3) AS balance";
 assert.equal((await q(buy,[m.card_token,100,"first"])).rows[0].balance,100);
 assert.deepEqual(await state(),{balance:100,total_earned:100,membership_level:1});
 assert.equal((await q(buy,[m.card_token,200,"second"])).rows[0].balance,122);
 assert.equal((await q("SELECT public.staff_redeem_card($1,NULL) AS balance",[m.card_token])).rows[0].balance,72);
 assert.deepEqual(await state(),{balance:72,total_earned:122,membership_level:1});
 await identity(id.owner);
 const raised={...config,levels:[levels[0],{...levels[1],threshold:200},levels[2]]};
 await q(configure,[id.business,raised]);
 await rejected(configure,[id.business,{...config,levels:[levels[0]]}],/nivel que algún cliente/);
 assert.equal((await state()).membership_level,1);
 const original=(await q("SELECT id FROM public.loyalty_transactions WHERE membership_id=$1 AND ticket_ref='first'",[m.id])).rows[0].id;
 await q("SELECT public.manager_reverse_transaction($1,'Corrección de ticket')",[original]);
 assert.deepEqual(await state(),{balance:62,total_earned:112,membership_level:1});
 await q(configure,[id.business,{...raised,enabled:false}]);
 await identity(id.staff);
 assert.equal((await q(buy,[m.card_token,100,"disabled"])).rows[0].balance,72);
 await identity(id.owner);
 await q(configure,[id.business,raised]);
 // Offline replay uses the same pre-purchase tier and must not award twice.
 await identity(id.staff);
 const access=(await q("SELECT * FROM public.staff_offline_access()")).rows.find(r=>r.business_id===id.business);
 const args=[randomUUID(),id.staff,id.business,m.card_token,100,1,"offline",new Date().toISOString(),access.revision];
 const offline="SELECT public.staff_sync_award($1,$2,$3,$4,$5,$6,$7,$8,$9) AS balance";
 assert.equal((await q(offline,args)).rows[0].balance,83);
 assert.equal((await q(offline,args)).rows[0].balance,83);
 assert.deepEqual(await state(),{balance:83,total_earned:133,membership_level:1});
 // Lowering thresholds promotes existing members without altering balance.
 await identity(id.owner);
 await q(configure,[id.business,{...config,levels:[levels[0],{...levels[1],threshold:50},{...levels[2],threshold:120}]}]);
 assert.deepEqual(await state(),{balance:83,total_earned:133,membership_level:2});
 await identity(id.customer);
 assert.equal((await state()).membership_level,2);
 await q("SAVEPOINT member_edit");
 try{const r=await q("UPDATE public.loyalty_memberships SET membership_level=0 WHERE id=$1",[m.id]);assert.equal(r.rowCount,0)}catch(e){assert.equal(e.code,"42501");await q("ROLLBACK TO SAVEPOINT member_edit")}finally{await q("RELEASE SAVEPOINT member_edit")}
 await q("ROLLBACK");
 console.log("OK: membership owner validation, live and offline rates, no downgrade, reward redemption and historical promotion.");
}catch(e){await q("ROLLBACK").catch(()=>{});throw e}finally{client.release();await pool.end()}
