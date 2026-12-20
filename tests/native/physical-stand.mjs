import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(sql,params=[])=>c.query(sql,params);
const [admin,owner,one,two]=Array.from({length:4},()=>randomUUID()),code="7K4M2D";
const slug1="stand-test-"+one,slug2="stand-test-"+two;
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id||""]);await q(id?"SET LOCAL ROLE authenticated":"SET LOCAL ROLE anon")}
const resolve=async(code)=>(await q("SELECT public.resolve_physical_stand($1) AS slug",[code])).rows[0].slug;
try{
 await q("BEGIN");
 assert.equal((await q("SELECT count(*)::int AS n FROM public.physical_stands")).rows[0].n,1);
 for(const id of [admin,owner])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test','{}',now())",[id,id+"@example.test"]);
 await q("INSERT INTO public.platform_admins(user_id) VALUES($1)",[admin]);
 for(const [id,slug] of [[one,slug1],[two,slug2]]){
  await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Stand QA',$2,true,true)",[id,slug]);
  await q("INSERT INTO public.loyalty_programs(business_id,type) VALUES($1,'stamps')",[id]);
 }
 await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'owner')",[one,owner]);
 await actor(null);assert.equal(await resolve(code),"showcase-arturos","The printed QR must open the shared Arturo’s card after migrations.");assert.equal(await resolve("UNKNOWN"),null);
 await q("SAVEPOINT deny");await assert.rejects(()=>q("SELECT * FROM public.physical_stands"),e=>e.code==="42501");await q("ROLLBACK TO SAVEPOINT deny");await q("RELEASE SAVEPOINT deny");
 await actor(admin);assert.equal((await q("UPDATE public.physical_stands SET business_id=$1 WHERE code=$2",[one,code])).rowCount,1);
 await actor(null);assert.equal(await resolve(code),slug1);
 await actor(owner);assert.equal((await q("SELECT * FROM public.physical_stands")).rowCount,0);assert.equal((await q("UPDATE public.physical_stands SET business_id=$1 WHERE code=$2",[two,code])).rowCount,0);
 await actor(admin);assert.equal((await q("UPDATE public.physical_stands SET business_id=$1 WHERE code=$2",[two,code])).rowCount,1);
 await actor(null);assert.equal(await resolve(code),slug2);
 await q("RESET ROLE");await q("UPDATE public.businesses SET public_listing=false WHERE id=$1",[two]);
 await actor(null);assert.equal(await resolve(code),null,"Unpublished destinations must not be exposed.");
 await actor(admin);await q("UPDATE public.physical_stands SET business_id=NULL WHERE code=$1",[code]);
 await actor(null);assert.equal(await resolve(code),null);
 await q("ROLLBACK");console.log("OK: Arturo’s initial QR destination, dynamic reassignment, RLS, public access and unpublished destinations.");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
