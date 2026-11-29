import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const client=await pool.connect(),q=(s,a=[])=>client.query(s,a);
const ids=Object.fromEntries(["owner","customer","second","outsider","business"].map(k=>[k,randomUUID()]));
async function actor(role,id=ids.owner){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE "+role)}
async function deny(s,a){await q("SAVEPOINT denied");try{await assert.rejects(()=>q(s,a))}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
try{
 await q("BEGIN");
 for(const k of ["owner","customer","second","outsider"])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name',$3::text),now())",[ids[k],k+"-"+ids[k]+"@example.test",k]);
 await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'Auto QA',$2,true,true)",[ids.business,"auto-ext-"+ids.business.slice(0,8)]);
 await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'owner')",[ids.business,ids.owner]);
 await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost) VALUES($1,'stamps',6)",[ids.business]);
 await q("INSERT INTO public.business_marketing_rates(business_id,price_cents,push_price_cents,whatsapp_price_cents,currency) VALUES($1,5,3,8,'MXN') ON CONFLICT(business_id) DO UPDATE SET price_cents=5,push_price_cents=3,whatsapp_price_cents=8,currency='MXN'",[ids.business]);
 const offer=(await q("INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind) VALUES($1,$2,'QA aviso','Resumen','Detalle','notice') RETURNING id",[ids.business,ids.owner])).rows[0].id;
 await q("INSERT INTO public.automation_rules(business_id,created_by,offer_id,name,trigger_kind,delay_days) VALUES($1,$2,$3,'QA regla','signup',0)",[ids.business,ids.owner,offer]);
 const manage="SELECT public.automation_external_manage($1,$2,$3::jsonb) AS value",args=(x)=>[ids.business,offer,JSON.stringify(x)];
 const conf={action:"save",channels:["email"],budget_cents:5,currency:"MXN",rates:{email:5}};
 await actor("authenticated",ids.outsider);await deny(manage,args(conf));
 await deny("SELECT public.automation_external_claim(ARRAY['email'])",[]);
 await actor("authenticated");await deny(manage,args({...conf,rates:{email:4}}));
 assert.equal((await q(manage,args(conf))).rows[0].value.settings.enabled,true);
 await actor("postgres");
 for(const k of ["customer","second"]){
  await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2)",[ids.business,ids[k]]);
  await q("INSERT INTO public.marketing_consents(business_id,customer_id,opted_in) VALUES($1,$2,true) ON CONFLICT(business_id,customer_id) WHERE business_id IS NOT NULL DO UPDATE SET opted_in=true",[ids.business,ids[k]]);
  await q("INSERT INTO public.offer_receipts(offer_id,customer_id) VALUES($1,$2)",[offer,ids[k]]);
 }
 await q("UPDATE public.offer_receipts SET received_at=now()-interval '1 minute' WHERE offer_id=$1 AND customer_id=$2",[offer,ids.second]);
 await actor("lp_auth");
 const claim=async()=> (await q("SELECT public.automation_external_claim(ARRAY['email']) AS value")).rows[0].value;
 const first=await claim();assert.equal(first.offer_id,offer);assert.ok(first.email.startsWith("customer-"));assert.equal(first.unit_price,5);
 assert.equal(await claim(),null,"Budget reservation blocks a second claim");
 await q("SELECT public.automation_external_finish($1,true,false)",[first.delivery_id]);
 await q("SELECT public.automation_external_finish($1,true,false)",[first.delivery_id]);
 await actor("authenticated");const report=(await q("SELECT public.automation_external_report($1,7) AS value",[ids.business])).rows[0].value;
 assert.equal(report[0].accepted,1);assert.equal(report[0].amount_cents,5);
 const usage=(await q("SELECT * FROM public.business_marketing_usage($1)",[ids.business])).rows;assert.equal(Number(usage.find(x=>x.channel==="email").amount_cents),5);
 await deny("SELECT * FROM public.automation_external_invoice_lines(false)",[]);
 await q(manage,args({...conf,budget_cents:20}));
 await actor("postgres");await q("UPDATE public.offer_receipts SET received_at=now() WHERE offer_id=$1 AND customer_id=$2",[offer,ids.second]);
 await q("UPDATE public.business_marketing_rates SET price_cents=6 WHERE business_id=$1",[ids.business]);
 await actor("lp_auth");assert.equal(await claim(),null,"Changed tariff blocks sending");
 await actor("postgres");await q("UPDATE public.business_marketing_rates SET price_cents=5 WHERE business_id=$1",[ids.business]);await q("UPDATE public.marketing_consents SET opted_in=false WHERE business_id=$1 AND customer_id=$2",[ids.business,ids.second]);
 await actor("lp_auth");assert.equal(await claim(),null,"Revoked consent blocks sending");
 await actor("postgres");await q("UPDATE public.marketing_consents SET opted_in=true WHERE business_id=$1 AND customer_id=$2",[ids.business,ids.second]);
 await actor("lp_auth");const second=await claim();assert.ok(second.email.startsWith("second-"));await q("SELECT public.automation_external_finish($1,false,false)",[second.delivery_id]);assert.equal(await claim(),null,"Unconfirmed provider result is not retried");
 assert.equal((await q("SELECT public.automation_external_unsubscribe($1) AS ok",[first.unsubscribe_token])).rows[0].ok,true);
 await actor("authenticated");const after=(await q("SELECT public.automation_external_report($1,7) AS value",[ids.business])).rows[0].value[0];assert.equal(after.amount_cents,5);assert.equal(after.unconfirmed,1);
 await actor("postgres");const admin=(await q("SELECT id FROM auth.users WHERE email='admin@kreyvi.com'")).rows[0];if(admin){
 await actor("authenticated",admin.id);const lines=(await q("SELECT * FROM public.automation_external_invoice_lines(false)")).rows.filter(x=>x.business_id===ids.business);assert.equal(lines.length,1);assert.equal(Number(lines[0].amount_cents),5);assert.equal(lines[0].can_invoice,false);
 await deny("SELECT public.automation_external_invoice_mark($1,'QA-001')",[lines[0].offer_id]);
 }
 await q("ROLLBACK");console.log("OK automatic external authorization, budget, consent, changed prices, idempotency and accepted-only billing");
}finally{await q("ROLLBACK").catch(()=>{});client.release();await pool.end()}
