import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a);
const [owner,customer,stranger,staff,business]=Array.from({length:5},()=>randomUUID()),slug="profile-"+business,secret="guest-only-123";
const doc={links:[{id:randomUUID(),type:"review",label:"Reseñas",url:"https://example.com/review",visible:true},{id:randomUUID(),type:"web",label:"Oculto",url:"https://example.com",visible:false}],wifi:{enabled:true,ssid:"Guest",password:secret,access:"member"}};
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id||""]);await q(id?"SET LOCAL ROLE authenticated":"SET LOCAL ROLE anon")}
async function deny(fn){await q("SAVEPOINT denied");try{await assert.rejects(fn)}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
const value=async(s,a)=>(await q(s,a)).rows[0].v;
const save=(version,document=doc)=>value("SELECT public.profile_extras_save($1,$2,$3) AS v",[business,version,JSON.stringify(document)]);
const access=(lat=null,lng=null,accuracy=null)=>value("SELECT public.profile_wifi_access($1,$2,$3,$4) AS v",[slug,lat,lng,accuracy]);
try{await q("BEGIN");
 for(const id of [owner,customer,stranger,staff])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test','{}',now())",[id,id+"@example.test"]);
 await q("INSERT INTO public.businesses(id,name,slug,active) VALUES($1,'Profile QA',$2,true)",[business,slug]);
 await q("INSERT INTO public.loyalty_programs(business_id) VALUES($1)",[business]);
 await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'owner'),($1,$3,'employee')",[business,owner,staff]);
 const m=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id",[business,customer])).rows[0].id;
 await q("INSERT INTO public.business_locations(business_id,name,address,city,country,lat,lng,visible) VALUES($1,'QA','QA','QA','ES',40,-3,true)",[business]);
 await actor(owner);assert.equal((await save(0)).version,1);await deny(()=>save(0));await deny(()=>save(1,{...doc,links:[{...doc.links[0],url:"javascript:alert(1)"}]}));
 await actor(null);const profile=await value("SELECT public.profile_extras_public($1) AS v",[slug]);assert.equal(profile.links.length,1);assert.ok(!JSON.stringify(profile).includes(secret));assert.equal(await access(),null);await deny(()=>q("SELECT * FROM public.business_profile_extras"));await deny(()=>save(1));
 await actor(stranger);assert.equal(await access(),null);await deny(()=>save(1));await deny(()=>value("SELECT public.profile_stats($1,30) AS v",[business]));
 await actor(staff);await deny(()=>save(1));await actor(customer);assert.equal((await access()).password,secret);
 await actor(owner);await save(1,{...doc,wifi:{...doc.wifi,access:"recent"}});await actor(customer);assert.equal(await access(),null);
 await q("RESET ROLE");await q("INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta) VALUES($1,$2,$3,'earn',1)",[business,m,staff]);await actor(customer);assert.equal((await access()).password,secret);
 await actor(owner);await save(2,{...doc,wifi:{...doc.wifi,access:"nearby"}});await actor(null);assert.equal(await access(),null);assert.equal(await access(40,-3,100),null);assert.equal(await access(41,-3,10),null);assert.equal((await access(40,-3,10)).password,secret);
 await actor(owner);await save(3,{...doc,wifi:{...doc.wifi,access:"public"}});await actor(null);assert.equal((await access()).password,secret);
 for(const event of ["view","view","link:"+doc.links[0].id,"link:"+doc.links[1].id,"fake"])await q("SELECT public.profile_track($1,$2)",[slug,event]);
 await actor(owner);const stats=await value("SELECT public.profile_stats($1,30) AS v",[business]);assert.equal(stats.totals.find(x=>x.event==="view").hits,2);assert.equal(stats.totals.length,2);
 await save(4,{...doc,wifi:{...doc.wifi,enabled:false}});await actor(null);assert.equal(await access(),null);await q("ROLLBACK");console.log("OK: public links, WiFi access modes, isolation and anonymous totals");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
