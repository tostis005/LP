import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
assert.equal(process.env.POSTGRES_DB,"lp_test","Only run with isolated CI database");
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),tag=randomUUID(),email=tag+"@example.test";
try{
 await c.query("BEGIN");
 await c.query("INSERT INTO public.crm_mailbox(id,email,secret) VALUES(true,'demo-inbox@example.test','test-only') ON CONFLICT(id) DO UPDATE SET email=EXCLUDED.email");
 await c.query("SET LOCAL ROLE lp_auth");
 const submit=()=>c.query("SELECT public.submit_business_demo($1,$2,$3,$4,$5,$6,$7,$8,true) AS id",["Demo "+tag,"Test contact",email,"Cafetería","Test city","ES","+34000000000","Demo requested"]);
 const id=(await submit()).rows[0].id;
 assert.equal((await submit()).rows[0].id,id);
 const claim=(await c.query("SELECT * FROM public.claim_demo_notification()")).rows[0];
 assert.equal(claim.lead_id,id);
 assert.equal(claim.mailbox,"demo-inbox@example.test");
 assert.equal(claim.contact_email,email);
 assert.ok(claim.crm_prospect_id);
 assert.equal((await c.query("SELECT * FROM public.claim_demo_notification()")).rowCount,0);
 await c.query("SELECT public.finish_demo_notification($1,$2,true)",[id,claim.lease]);
 assert.equal((await c.query("SELECT * FROM public.claim_demo_notification()")).rowCount,0);
 await c.query("RESET ROLE");
 const lead=(await c.query("SELECT request_kind,crm_prospect_id FROM public.business_leads WHERE id=$1",[id])).rows[0];
 assert.equal(lead.request_kind,"demo");
 assert.equal(lead.crm_prospect_id,claim.crm_prospect_id);
 assert.equal((await c.query("SELECT count(*)::int AS n FROM public.crm_prospects WHERE lower(email)=$1",[email])).rows[0].n,1);
 assert.equal((await c.query("SELECT status FROM public.crm_prospects WHERE id=$1",[lead.crm_prospect_id])).rows[0].status,"interested");
 assert.ok((await c.query("SELECT sent_at FROM public.demo_notification_outbox WHERE lead_id=$1",[id])).rows[0].sent_at);
 assert.equal((await c.query("SELECT count(*)::int AS n FROM public.demo_notification_outbox WHERE lead_id=$1",[id])).rows[0].n,1);
 // All three public forms must queue independent copies for the connected
 // inbox and the two operator-designated addresses, regardless of app accounts.
 await c.query("SET LOCAL ROLE lp_auth");
 await c.query("SELECT public.submit_business_lead($1,$2,$3,$4,$5,$6,true)",["Access "+tag,"Test contact","access-"+email,"Cafetería","Test city","Access requested"]);
 await c.query("RESET ROLE");
 const accessId=(await c.query("SELECT id FROM public.business_leads WHERE contact_email=$1",["access-"+email])).rows[0].id;
 await c.query("SET LOCAL ROLE lp_auth");
 const supportId=(await c.query("SELECT public.submit_support_request($1,$2,$3,$4) AS id",["Test contact","support-"+email,"other","A test contact request"])).rows[0].id;
 const copies=["jose@example.test","dasha@example.test"];
 const rows=[];
 for(let i=0;i<9;i++){
  const item=(await c.query("SELECT * FROM public.claim_public_request_delivery($1::text[])",[copies])).rows[0];
  assert.ok(item,"Every form must have three separate deliveries");
  assert.ok([id,accessId,supportId].includes(item.request_id));
  assert.ok(["demo","access","support"].includes(item.kind));
  rows.push(item);
  await c.query("SELECT public.finish_public_request_delivery($1,$2,$3,$4,$5)",[item.delivery_id,item.lease,"queued",null,"test-provider-id"]);
 }
 assert.equal((await c.query("SELECT * FROM public.claim_public_request_delivery($1::text[])",[copies])).rowCount,0);
 for(const requestId of [id,accessId,supportId])assert.deepEqual(rows.filter(r=>r.request_id===requestId).map(r=>r.recipient).sort(),[...copies,"demo-inbox@example.test"].sort());
 await c.query("RESET ROLE");
 assert.equal((await c.query("SELECT count(*)::int AS n FROM public.public_request_deliveries WHERE request_id=ANY($1::uuid[]) AND status='queued'",[[id,accessId,supportId]])).rows[0].n,9);
 assert.equal((await c.query("SELECT count(*)::int AS n FROM public.public_request_notifications WHERE request_id=ANY($1::uuid[])",[[id,accessId,supportId]])).rows[0].n,3);
 await c.query("SET LOCAL ROLE anon");
 await c.query("SAVEPOINT anonymous_attempt");
 await assert.rejects(c.query("SELECT * FROM public.claim_demo_notification()"),{code:"42501"});
 await c.query("ROLLBACK TO SAVEPOINT anonymous_attempt");
 await c.query("SAVEPOINT anonymous_delivery");
 await assert.rejects(c.query("SELECT * FROM public.claim_public_request_delivery(ARRAY['test@example.test'])"),{code:"42501"});
 await c.query("ROLLBACK TO SAVEPOINT anonymous_delivery");
 await c.query("RESET ROLE");
 console.log("Demo CRM: atomic inbound lead, prospect, duplicate protection, private notification claim and mailbox.");
}finally{await c.query("ROLLBACK");c.release();await pool.end();}
