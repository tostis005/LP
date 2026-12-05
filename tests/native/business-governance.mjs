import assert from "node:assert/strict";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD});
const client=await pool.connect();
const as=async(id)=>{await client.query("SET LOCAL ROLE authenticated");await client.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[id])};
async function denied(sql,params=[],message="Operation must be denied"){
 await client.query("SAVEPOINT protect");
 let blocked=false;
 try{await client.query(sql,params)}catch(e){blocked=true;assert.ok(["42501","P0001","23505"].includes(e.code),message+": "+e.message)}
 await client.query("ROLLBACK TO SAVEPOINT protect");
 assert.ok(blocked,message);
}
try{
 const users=Object.fromEntries((await client.query("SELECT id,email FROM auth.users WHERE email IN ('admin@demo.loyally.test','gestor@demo.loyally.test')")).rows.map(r=>[r.email.split("@")[0],r.id]));
 const business=(await client.query("SELECT id FROM public.businesses WHERE slug='cafe-noma'")).rows[0];
 assert.ok(users.admin&&users.gestor&&business?.id,"Seeded profiles and business required");
 await client.query("BEGIN");
 await as(users.gestor);
 const savedProfile=await client.query("UPDATE public.profiles SET birth_date=DATE '1990-05-10',gender=NULL WHERE id=$1 RETURNING birth_date::text,gender",[users.gestor]);
 assert.equal(savedProfile.rows[0].birth_date,"1990-05-10");assert.equal(savedProfile.rows[0].gender,null);
 const cleared=await client.query("UPDATE public.profiles SET birth_date=NULL WHERE id=$1 RETURNING birth_date",[users.gestor]);
 assert.equal(cleared.rows[0].birth_date,null,"Birthday is optional and can be cleared");
 await client.query("SAVEPOINT date_check");await assert.rejects(()=>client.query("UPDATE public.profiles SET birth_date=CURRENT_DATE+1 WHERE id=$1",[users.gestor]),e=>e.code==="23514");await client.query("ROLLBACK TO SAVEPOINT date_check");
 await denied("SELECT public.manager_create_branch($1::uuid,'Sucursal no autorizada','sucursal-no-autorizada','gestor@demo.loyally.test')",[business.id],"Manager cannot create a new company");
 await denied("INSERT INTO public.business_locations(business_id,name,address,city,country,lat,lng) VALUES($1,'Segundo local','Segunda dirección 33','Tijuana','México',32.5,-117.01)",[business.id],"Manager cannot add location");
 const blockedDelete=await client.query("DELETE FROM public.business_locations WHERE business_id=$1 RETURNING id",[business.id]);
 assert.equal(blockedDelete.rowCount,0,"Manager cannot delete location; RLS hides rows instead of throwing");
 await denied("UPDATE public.businesses SET parent_business_id=$1 WHERE id=$1",[business.id],"Manager cannot change franchise");
 await denied("SELECT public.admin_set_business_group($1,NULL)",[business.id],"Manager cannot change group via RPC");
 await denied("SELECT public.business_group_report($1,ARRAY[gen_random_uuid()],30)",[business.id],"Unauthorized report scope rejected");
 const address=(await client.query("SELECT id,address FROM public.business_locations WHERE business_id=$1 LIMIT 1",[business.id])).rows[0];
 assert.ok(address?.id,"Business should have its one location");
 const updated=await client.query("UPDATE public.business_locations SET address='Calle del Comercio 33' WHERE id=$1 RETURNING address",[address.id]);
 assert.equal(updated.rows[0]?.address,"Calle del Comercio 33","Manager can update own address");
 await client.query("ROLLBACK");

 await client.query("BEGIN");
 await as(users.admin);
 const created=await client.query("SELECT public.admin_provision_business($1,$2,$3,$4::uuid,$5::uuid,$6::integer) id",
  ["Sucursal Centro","sucursal-centro-test","gestor@demo.loyally.test",business.id,business.id,1290]);
 const newId=created.rows[0].id;
 const adminMembership=await client.query("SELECT count(*)::int AS count FROM public.business_members WHERE business_id=$1 AND user_id=$2",[newId,users.admin]);
 assert.equal(adminMembership.rows[0].count,0,"Admin must not become the owner");
 const allowed=await client.query("SELECT public.is_business_manager($1::uuid) AS manager,public.is_business_staff($1::uuid) AS staff,public.is_business_owner($1::uuid) AS owner",[newId]);
 assert.equal(allowed.rows[0].manager,true);assert.equal(allowed.rows[0].staff,false);assert.equal(allowed.rows[0].owner,false);
 const design=await client.query("UPDATE public.businesses SET accent_color=$2,card_logo_scale=160,card_logo_x=15,card_logo_y=-10 WHERE id=$1 RETURNING accent_color,card_logo_scale",[newId,"#123456"]);
 assert.equal(design.rows[0].accent_color,"#123456");assert.equal(design.rows[0].card_logo_scale,160);
 const publicDesign=await client.query("SELECT card_logo_scale,card_logo_x,card_logo_y FROM public.public_business_card_assets('sucursal-centro-test')");
 assert.deepEqual(publicDesign.rows[0],{card_logo_scale:160,card_logo_x:15,card_logo_y:-10});
 const metrics=await client.query("SELECT metric,current_value FROM public.business_dashboard_metrics($1,30)",[newId]);assert.ok(metrics.rows.some(x=>x.metric==="awarded_units"&&Number(x.current_value)===0));
 const groupReport=(await client.query("SELECT public.business_group_report($1,NULL,30) AS data",[business.id])).rows[0].data;
 assert.ok(groupReport.branches.some(b=>b.id===newId),"Group contains newly provisioned branch");
 const selectedReport=(await client.query("SELECT public.business_group_report($1,ARRAY[$2::uuid],30) AS data",[business.id,newId])).rows[0].data;
 assert.equal(selectedReport.rows.length,1);assert.equal(selectedReport.rows[0].id,newId);assert.equal(selectedReport.visits,0);
 assert.equal(selectedReport.multi_branch_customers,0);assert.equal(selectedReport.rows[0].awarded_units,0);
 assert.equal(selectedReport.financials.length,1);assert.equal(selectedReport.financials[0].sales_cents,0);
 const parentReport=(await client.query("SELECT public.business_group_report($1,ARRAY[$1::uuid],30) AS data",[business.id])).rows[0].data;
 const parentMetrics=(await client.query("SELECT metric,current_value FROM public.business_dashboard_metrics($1,30)",[business.id])).rows;
 assert.equal(parentReport.visits,Number(parentMetrics.find(x=>x.metric==="visits").current_value));
 assert.equal(parentReport.rows[0].awarded_units,Number(parentMetrics.find(x=>x.metric==="awarded_units").current_value));
 await denied("SELECT public.admin_set_business_group($1,$1)",[newId],"Self-parent rejected");
 const inviteOptions=(await client.query("SELECT * FROM public.business_group_invite_options($1,'manager')",[business.id])).rows;
 assert.ok(inviteOptions.some(b=>b.id===newId),"Platform admin can invite a manager across the group");
 const inviteEmail="cadena-responsable-test@example.invalid";
 const invitations=(await client.query("SELECT public.invite_group_staff($1,ARRAY[$1::uuid,$2::uuid],$3,'manager') AS total",[business.id,newId,inviteEmail])).rows[0];
 assert.equal(invitations.total,2);
 const repeatInvites=(await client.query("SELECT public.invite_group_staff($1,ARRAY[$1::uuid,$2::uuid],$3,'manager') AS total",[business.id,newId,inviteEmail])).rows[0];
 assert.equal(repeatInvites.total,0,"Repeated identical invitations do not duplicate");
 const localInvites=await client.query("SELECT business_id,role FROM public.business_invitations WHERE email=$1",[inviteEmail]);
 assert.equal(localInvites.rowCount,2);assert.ok(localInvites.rows.every(i=>i.role==="manager"));
 const planSql="SELECT public.admin_shared_program_plan($1,$2::uuid[]) AS data";
 const savePlanSql="SELECT public.admin_save_shared_program_plan($1,$2::uuid[]) AS data";
 const initialPlan=(await client.query(planSql,[business.id,null])).rows[0].data;
 assert.equal(initialPlan.saved,false);assert.equal(initialPlan.root,business.id);
 assert.ok(initialPlan.locations.some(l=>l.id===newId));
 // The preflight requires matching currency and program type.
 const rootCurrency=(await client.query("SELECT currency FROM public.businesses WHERE id=$1",[business.id])).rows[0].currency;
 await client.query("SELECT public.admin_set_business_currency($1,$2)",[newId,rootCurrency]);
 const plan=(await client.query(savePlanSql,[newId,[business.id,newId]])).rows[0].data;
 assert.equal(plan.saved,true);assert.equal(plan.root,business.id);assert.equal(plan.incompatible,0);
 assert.equal(plan.existing_branch_cards,0);assert.equal(plan.duplicate_customers,0);
 // A saved configuration must not merge memberships, even for an existing customer.
 await client.query("RESET ROLE");
 const existing=(await client.query("SELECT id,customer_id,balance FROM public.loyalty_memberships WHERE business_id=$1 LIMIT 1",[business.id])).rows[0];
 assert.ok(existing,"The seed includes a customer at the parent store");
 const localCard=(await client.query("INSERT INTO public.loyalty_memberships(business_id,customer_id,balance,total_earned) VALUES($1,$2,2,2) RETURNING id",[newId,existing.customer_id])).rows[0];
 await as(users.admin);
 const withCards=(await client.query(planSql,[business.id,null])).rows[0].data;
 assert.equal(withCards.existing_branch_cards,1);assert.equal(withCards.existing_branch_balances,1);assert.equal(withCards.duplicate_customers,1);
 const cards=(await client.query("SELECT id,balance FROM public.loyalty_memberships WHERE id=ANY($1::uuid[])",[[existing.id,localCard.id]])).rows;
 assert.equal(cards.length,2);assert.equal(cards.find(c=>c.id===existing.id).balance,existing.balance);assert.equal(cards.find(c=>c.id===localCard.id).balance,2);
 await denied(savePlanSql,[business.id,[business.id,"00000000-0000-0000-0000-000000000001"]],"Only locations in the same group may share a program");
 const otherCurrency=rootCurrency==="USD"?"EUR":"USD";
 await client.query("SELECT public.admin_set_business_currency($1,$2)",[newId,otherCurrency]);
 const incompatible=(await client.query(planSql,[business.id,null])).rows[0].data;
 assert.equal(incompatible.incompatible,1);
 await denied(savePlanSql,[business.id,[business.id,newId]],"Different currencies cannot be saved");
 await client.query("SELECT public.admin_set_business_currency($1,$2)",[newId,rootCurrency]);
 const logged=await client.query("SELECT actor_id FROM public.admin_business_actions WHERE business_id=$1 AND entity='businesses' AND operation='UPDATE'",[newId]);
 assert.ok(logged.rows.some(row=>row.actor_id===users.admin),"Administrative edits record the real actor");
 const campaign=await client.query("INSERT INTO public.business_offers(business_id,created_by,title,preview,details) VALUES($1,$2,'Prueba de soporte','Resumen de soporte','Detalle de soporte') RETURNING created_by",[newId,users.admin]);
 assert.equal(campaign.rows[0].created_by,users.admin);
 const asset=await client.query("SELECT public.register_business_asset($1::uuid,'logo-admin-test.webp') AS path",[newId]);
 assert.equal(asset.rows[0].path,newId+"/logo-admin-test.webp");
 const [linked,reference,cloned,contract]=await Promise.all([
  client.query("SELECT parent_business_id FROM public.businesses WHERE id=$1",[newId]),
  client.query("SELECT type,reward_label,reward_cost FROM public.loyalty_programs WHERE business_id=$1",[business.id]),
  client.query("SELECT type,reward_label,reward_cost FROM public.loyalty_programs WHERE business_id=$1",[newId]),
  client.query("SELECT agreed_monthly_cents FROM public.business_billing WHERE business_id=$1",[newId])
 ]);
 assert.equal(linked.rows[0]?.parent_business_id,business.id,"Franchise group links to parent");
 assert.equal(cloned.rows[0]?.type,reference.rows[0]?.type,"Card type cloned");
 assert.equal(cloned.rows[0]?.reward_label,reference.rows[0]?.reward_label,"Card reward cloned");
 assert.equal(Number(contract.rows[0]?.agreed_monthly_cents),1290,"Each site has independent negotiated price");
 const location=await client.query("SELECT public.admin_set_business_location($1::uuid,'Sucursal Centro','Avenida Centro 123','Tijuana','México',32.5,-117.01)",[newId]);
 assert.ok(location.rows[0]?.admin_set_business_location,"Admin creates first address");
 await denied("INSERT INTO public.business_locations(business_id,name,address,city,country,lat,lng) VALUES($1,'Otro local','Avenida Norte 333','Tijuana','México',32.5,-117.01)",[newId],"Even admin must use another business for a second location");
 await client.query("SELECT public.admin_set_business_contract($1::uuid,$2::integer)",[newId,990]);
 const changed=await client.query("SELECT agreed_monthly_cents FROM public.business_billing WHERE business_id=$1",[newId]);
 assert.equal(Number(changed.rows[0]?.agreed_monthly_cents),990,"Admin can grant a volume discount");
 await client.query("SELECT public.admin_set_business_group($1,NULL)",[newId]);
 const stalePlan=(await client.query(planSql,[business.id,null])).rows[0].data;
 assert.equal(stalePlan.outside_group,1,"A moved location invalidates the stored plan without changing balances");
 const unlinkedReport=(await client.query("SELECT public.business_group_report($1,NULL,30) AS data",[business.id])).rows[0].data;
 assert.ok(!unlinkedReport.branches.some(b=>b.id===newId),"Unlinked branch is not included in group totals");
 await client.query("SELECT public.admin_set_business_group($1,$2)",[newId,business.id]);
 const removedPlan=(await client.query(savePlanSql,[business.id,[business.id]])).rows[0].data;
 assert.equal(removedPlan.saved,false,"Admin can remove the draft without changing local memberships");
 await as(users.gestor);
 await denied(planSql,[business.id,null],"Only the platform administrator may inspect the shared program migration plan");
 await denied(savePlanSql,[business.id,[business.id,newId]],"Manager cannot opt a separate store into a shared program");
 const deniedScope=await client.query("SELECT public.is_business_manager($1::uuid) AS allowed",[newId]);
 assert.equal(deniedScope.rows[0].allowed,false,"Pending invitation does not authorize an unrelated merchant");
 const limitedReport=(await client.query("SELECT public.business_group_report($1,NULL,30) AS data",[business.id])).rows[0].data;
 assert.ok(!limitedReport.branches.some(b=>b.id===newId),"Group linkage alone does not grant access to a separate business");
 await denied("SELECT public.business_group_report($1,ARRAY[$2::uuid],30)",[business.id,newId],"Explicit unauthorized branch selection rejected");
 await denied("SELECT public.invite_group_staff($1,ARRAY[$2::uuid],'no-access@example.invalid','employee')",[business.id,newId],"A manager cannot grant access to a different branch");
 const hiddenAudit=await client.query("SELECT count(*)::int AS count FROM public.admin_business_actions WHERE business_id=$1",[newId]);
 assert.equal(hiddenAudit.rows[0].count,0,"Audit is private to platform admins");
 await client.query("ROLLBACK");
 console.log("OK: only platform admins create stores/branches, each site has independent price and one address, managers edit their address.");
}catch(e){await client.query("ROLLBACK").catch(()=>{});throw e;}finally{client.release();await pool.end();}
