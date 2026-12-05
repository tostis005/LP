import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a),[owner,staff,outsider,business,other,...customers]=Array.from({length:10},()=>randomUUID());
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id]);await q("SET LOCAL ROLE authenticated")}
async function deny(s,a){await q("SAVEPOINT denied");try{await assert.rejects(()=>q(s,a))}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
const cfg=(rules=[],rank=null,budget_cents=null,match="all")=>({match,rules,rank,budget_cents});
const rule=(metric,op,value)=>({metric,op,value});
const quote=async(config,offer=null)=>(await q("SELECT public.campaign_audience_preview($1,$2::jsonb,$3::uuid) AS v",[business,config?JSON.stringify(config):null,offer])).rows[0].v;
try{
 await q("BEGIN");
 for(const id of [owner,staff,outsider,...customers])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name','QA Segment'),now())",[id,id+"@example.test"]);
 for(const id of [business,other]){await q("INSERT INTO public.businesses(id,name,slug,active,public_listing) VALUES($1,'QA audience',$2,true,true)",[id,"audience-"+id]);await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',30,10,0)",[id]);}
 await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'owner'),($1,$3,'employee')",[business,owner,staff]);
 await q("INSERT INTO public.business_marketing_rates(business_id,price_cents,whatsapp_price_cents,push_price_cents,currency) VALUES($1,5,7,12,'MXN')",[business]);
 const members=[];
 for(let i=0;i<customers.length;i++){const m=(await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2) RETURNING id,card_token",[business,customers[i]])).rows[0];members.push(m);await q("UPDATE public.loyalty_memberships SET balance=$2,total_earned=$2 WHERE id=$1",[m.id,i*5]);await q("INSERT INTO public.marketing_consents(business_id,customer_id,opted_in,push_opted_in,whatsapp_opted_in) VALUES($1,$2,$3,false,false) ON CONFLICT DO NOTHING",[business,customers[i],i!==3]);await q("UPDATE public.marketing_consents SET opted_in=$3,push_opted_in=false,whatsapp_opted_in=false WHERE business_id=$1 AND customer_id=$2",[business,customers[i],i!==3]);}
 await q("INSERT INTO public.loyalty_memberships(business_id,customer_id) VALUES($1,$2)",[other,outsider]);
 await actor(staff);await q("SELECT public.staff_award_card($1,5000,1,NULL)",[members[4].card_token]);
 await actor(outsider);await deny("SELECT public.campaign_audience_preview($1,$2,NULL)",[business,JSON.stringify(cfg())]);
 await actor(owner);await deny("SELECT public.campaign_audience_targets($1,$2)",[business,JSON.stringify(cfg())]);await deny("SELECT public.campaign_audience_preview($1,$2,NULL)",[other,JSON.stringify(cfg())]);
 const initial=await quote(cfg());assert.equal(initial.audience,4);assert.equal(initial.eligible_base,4);assert.equal(initial.base_channels.email,4);
 assert.equal((await quote({...cfg(),channels:["whatsapp"]})).audience,0);
 assert.equal((await quote({...cfg(),channels:["email"]})).audience,4);
 assert.equal((await quote(cfg([rule("earned","gte",10),rule("balance","lte",15)]))).audience,1);
 assert.equal((await quote(cfg([rule("earned","gte",20),rule("earned","eq",0)],null,null,"any"))).audience,2);
 assert.equal((await quote(cfg([rule("visits","gte",1),rule("spend","gte",50)]))).audience,1);
 assert.equal((await quote(cfg([rule("inactive_days","gte",0)]))).audience,1);
 assert.equal((await quote(cfg([],{metric:"earned",direction:"desc",mode:"count",value:1}))).audience,1);
 const selection={...cfg([rule("earned","gte",5)],{metric:"earned",direction:"desc",mode:"percent",value:50},10),channels:["email"]};
 const price=await quote(selection);assert.equal(price.audience,2);assert.equal(price.channels.email.recipients,2);assert.equal(price.channels.email.total_cents,10);
 const offer=(await q("INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind) VALUES($1,$2,'Segment test','Segment preview','Segment details','notice') RETURNING id",[business,owner])).rows[0].id;
 await q("SELECT public.save_offer_audience($1,$2)",[offer,JSON.stringify(selection)]);
 const campaign=(await q("INSERT INTO public.marketing_campaigns(business_id,created_by,subject,body_text,channel,status,offer_id) VALUES($1,$2,'Segment test','Segment details','email','draft',$3) RETURNING id",[business,owner,offer])).rows[0].id;
 assert.equal((await quote(null,offer)).hash,price.hash);
 await deny("SELECT public.queue_business_campaign($1,20)",[campaign]);await deny("SELECT public.confirm_offer_campaign($1,10)",[offer]);
 await deny("SELECT public.confirm_offer_campaign($1,10,$2)",[offer,"0".repeat(32)]);
 await q("SELECT public.manager_communication_budget($1,'save',4)",[business]);await deny("SELECT public.confirm_offer_campaign($1,10,$2)",[offer,price.hash]);
 await q("SELECT public.manager_communication_budget($1,'save',10)",[business]);
 const confirmed=(await q("SELECT public.confirm_offer_campaign($1,10,$2) AS v",[offer,price.hash])).rows[0].v;assert.equal(Number(confirmed),10);
 const budget=(await q("SELECT public.manager_communication_budget($1,'get',NULL) AS v",[business])).rows[0].v;assert.equal(budget.remaining_cents,0);
 await deny("SELECT public.save_offer_audience($1,$2)",[offer,JSON.stringify(cfg())]);
 await q("RESET ROLE");await deny("INSERT INTO public.automation_external_deliveries(offer_id,business_id,customer_id,channel,price_cents,currency,status) VALUES($1,$2,$3,'email',1,'MXN','sending')",[offer,business,customers[4]]);const deliveries=(await q("SELECT customer_id FROM public.marketing_deliveries WHERE campaign_id=$1",[campaign])).rows;assert.deepEqual(deliveries.map(x=>x.customer_id).sort(),[customers[2],customers[4]].sort());
 await q("UPDATE public.marketing_consents SET opted_in=false WHERE business_id=$1 AND customer_id=ANY($2::uuid[])",[business,[customers[2],customers[4]]]);
 await q("SET LOCAL ROLE lp_auth");assert.equal((await q("SELECT * FROM public.claim_campaign_delivery($1)",[campaign])).rowCount,0);
 await q("RESET ROLE");assert.deepEqual((await q("SELECT status FROM public.marketing_deliveries WHERE campaign_id=$1",[campaign])).rows.map(x=>x.status),["failed","failed"]);
 await actor(owner);await deny("SELECT public.archive_unsent_offer($1,$2)",[business,offer]);
 const draft=(await q("INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind) VALUES($1,$2,'Draft archive','Draft preview','Draft details','notice') RETURNING id",[business,owner])).rows[0].id;
 await actor(outsider);await deny("SELECT public.archive_unsent_offer($1,$2)",[business,draft]);
 await actor(owner);await q("SELECT public.archive_unsent_offer($1,$2)",[business,draft]);await deny("SELECT public.archive_unsent_offer($1,$2)",[business,draft]);
 await q("RESET ROLE");assert.ok((await q("SELECT archived_at FROM public.business_offers WHERE id=$1",[draft])).rows[0].archived_at);assert.equal((await q("SELECT count(*)::int n FROM public.offer_campaign_charges WHERE offer_id=$1",[offer])).rows[0].n,1);
 await actor(owner);await q("SELECT public.archive_manual_offer($1,$2)",[business,offer]);
 await q("RESET ROLE");assert.ok((await q("SELECT archived_at FROM public.business_offers WHERE id=$1",[offer])).rows[0].archived_at);assert.equal((await q("SELECT count(*)::int n FROM public.offer_campaign_charges WHERE offer_id=$1",[offer])).rows[0].n,1);
 await actor(owner);const legacy=(await q("SELECT public.growth_manage($1,$2) AS v",[business,JSON.stringify({action:"create",kind:"follow",title:"Instagram QA",prize:"Invitación",action_url:"https://www.instagram.com/example/",action_message:"Síguenos en Instagram",zone:"UTC",start:new Date().toISOString().slice(0,10),end:new Date(Date.now()+86400000*30).toISOString().slice(0,10)})])).rows[0].v[0].offer_id;
 const info=(await q("SELECT public.manager_manual_offer_incentive($1) AS v",[legacy])).rows[0].v;assert.equal(info.kind,"follow");
 const edit={title:"Instagram editado",preview:"Síguenos en redes",details:"Síguenos en Instagram para conocer las novedades",kind:"notice",channels:["email"],audience:{...cfg(),channels:["email"]},incentive:{...info,action_url:"https://www.instagram.com/example2/"}};
 await actor(outsider);await deny("SELECT public.edit_manual_offer($1,$2,$3)",[business,legacy,JSON.stringify(edit)]);
 await actor(owner);await q("SELECT public.edit_manual_offer($1,$2,$3)",[business,legacy,JSON.stringify(edit)]);
 assert.equal((await q("SELECT public.manager_manual_offer_incentive($1) AS v",[legacy])).rows[0].v.action_url,"https://www.instagram.com/example2/");
 await q("SELECT public.edit_manual_offer($1,$2,$3)",[business,legacy,JSON.stringify({...edit,title:"Instagram actualizado"})]);
 assert.equal((await q("SELECT subject FROM public.marketing_campaigns WHERE offer_id=$1",[legacy])).rows[0].subject,"Instagram actualizado");
 await actor(outsider);await deny("SELECT public.archive_manual_offer($1,$2)",[business,legacy]);await actor(owner);await q("SELECT public.archive_manual_offer($1,$2)",[business,legacy]);
 await q("RESET ROLE");assert.ok((await q("SELECT archived_at FROM public.business_offers WHERE id=$1",[legacy])).rows[0].archived_at);
 // Shared program: one contact consent, filtered by actual shop visits or signup.
 await q("RESET ROLE");
 const branch=randomUUID(),second=randomUUID();
 for(const id of [branch,second]){
  await q("INSERT INTO public.businesses(id,name,slug,active,public_listing,parent_business_id) SELECT $1,'QA sucursal',$2,true,true,id FROM public.businesses WHERE id=$3",[id,"audience-"+id,business]);
  await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',30,10,0)",[id]);
  await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'employee')",[id,staff]);
  await q("INSERT INTO public.shared_loyalty_locations(location_id,program_business_id) VALUES($1,$2)",[id,business]);
 }
 await q("UPDATE public.loyalty_memberships SET signup_business_id=$2 WHERE id=$1",[members[0].id,branch]);
 await q("UPDATE public.marketing_consents SET opted_in=true WHERE business_id=$1 AND customer_id=ANY($2::uuid[])",[business,[customers[2],customers[4]]]);
 await actor(staff);
 for(const loc of [branch,second]){const access=(await q("SELECT * FROM public.staff_offline_access()")).rows.find(x=>x.business_id===loc);
  await q("SELECT public.staff_sync_award($1,$2,$3,$4,1000,1,NULL,$5,$6)",[randomUUID(),staff,loc,members[4].card_token,new Date().toISOString(),access.revision]);}
 await actor(owner);
 const options=(await q("SELECT * FROM public.campaign_shared_locations($1)",[business])).rows;
 assert.equal(options.length,3);
 assert.equal((await quote({...cfg(),location_ids:[branch]})).audience,2);
 assert.equal((await quote({...cfg(),location_ids:[branch,second]})).audience,2,"Same visitor at two branches is counted once");
 assert.equal((await quote({...cfg([rule("visits","gte",2)]),location_ids:[branch,second]})).audience,1);
 assert.equal((await quote({...cfg([rule("spend","gte",20)]),location_ids:[branch]})).audience,0,"Spend criteria use the selected physical shops");
 await deny("SELECT public.campaign_audience_preview($1,$2,NULL)",[business,JSON.stringify({...cfg(),location_ids:[other]})]);
 await deny("SELECT public.campaign_audience_preview($1,$2,NULL)",[business,JSON.stringify({...cfg(),location_ids:[]})]);
 await actor(outsider);await deny("SELECT * FROM public.campaign_shared_locations($1)",[business]);
 await q("RESET ROLE");
 await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,'owner')",[branch,owner]);
 await q("UPDATE public.business_billing SET agreed_monthly_cents=CASE WHEN business_id=$1 THEN 1000 ELSE 500 END WHERE business_id=ANY($2::uuid[])",[business,[business,branch]]);
 await actor(owner);
 const bill=(await q("SELECT public.business_group_billing($1) AS v",[business])).rows[0].v;
 assert.deepEqual(bill.locations.map(x=>x.id).sort(),[business,branch].sort(),"Only locations with ownership, not every shared shop");
 assert.equal(Number(bill.monthly[0].monthly_cents),1500);
 assert.equal(Number(bill.pending[0].amount_cents),10);
 await actor(staff);await deny("SELECT public.business_group_billing($1)",[business]);
 await actor(outsider);await deny("SELECT public.business_group_billing($1)",[business]);
 await q("ROLLBACK");console.log("OK: compound audience, rank, price, draft, consent, isolation, immutable recipient snapshot, monthly cap and shared location filters");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
