import type {PoolClient} from "pg";

export type BatchRecipient={id:string;name:string;email:string};
// Only use with server-built predicates and allowlisted order expressions.
// Parameterized values and limit are never interpolated into SQL.
export async function selectBatchRecipients(c:PoolClient,where:string[],args:unknown[],sort:string,direction:"ASC"|"DESC",limit:number):Promise<BatchRecipient[]>{
 if(!Number.isInteger(limit)||limit<1||limit>100)throw new RangeError("Invalid batch limit.");
 const emailExpr="lower(btrim(COALESCE(NULLIF(btrim(public_email),''),NULLIF(btrim(email),''))))";
 const eligible=[...where,"closed_at IS NULL","status IN ('qualified','pending_review')",
  emailExpr+" ~* '^[^[:space:]@,;<>?#&]+@[a-z0-9.-]+[.][a-z]{2,}$'"];
 // Build the suppression set once instead of invoking the first-contact SQL
 // function (and its five history/directory checks) for every matching row.
 // Keep both addresses protected, including addresses on other CRM records.
 // The send endpoint still performs the authoritative check under its lock.
 const blockedStatuses="('contacted','interested','trial','converted','discarded','do_not_contact')";
 const sql="WITH blocked AS MATERIALIZED ("+
  "SELECT email AS address FROM public.crm_contacted_emails UNION "+
  "SELECT lower(btrim(email)) FROM public.crm_email_exclusions UNION "+
  "SELECT lower(btrim(recipient)) FROM public.crm_mail_attempts UNION "+
  "SELECT lower(btrim(correspondent)) FROM public.crm_mail_history WHERE direction='outbound' UNION "+
  "SELECT lower(btrim(email)) FROM public.crm_prospects WHERE status IN "+blockedStatuses+" UNION "+
  "SELECT lower(btrim(public_email)) FROM public.crm_prospects WHERE status IN "+blockedStatuses+
  "), candidates AS (SELECT id,name,"+emailExpr+" AS recipient,"+sort+" AS sort_value FROM public.crm_prospects WHERE "+eligible.join(" AND ")+
  " AND NOT EXISTS (SELECT 1 FROM blocked b WHERE b.address=NULLIF(lower(btrim(crm_prospects.email)),''))"+
  " AND NOT EXISTS (SELECT 1 FROM blocked b WHERE b.address=NULLIF(lower(btrim(crm_prospects.public_email)),'')))"+
  ", unique_recipients AS (SELECT DISTINCT ON (recipient) id,name,recipient,sort_value FROM candidates ORDER BY recipient,sort_value "+direction+" NULLS LAST,id ASC)"+
  " SELECT id,name,recipient AS email FROM unique_recipients ORDER BY sort_value "+direction+" NULLS LAST,id ASC LIMIT $"+(args.length+1);
 return (await c.query<BatchRecipient>(sql,[...args,limit])).rows;
}
