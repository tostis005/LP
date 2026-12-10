import type {PoolClient} from "pg";

export type BatchRecipient={id:string;name:string;email:string};
// Only use with server-built predicates and allowlisted order expressions.
// Parameterized values and limit are never interpolated into SQL.
export async function selectBatchRecipients(c:PoolClient,where:string[],args:unknown[],sort:string,direction:"ASC"|"DESC",limit:number):Promise<BatchRecipient[]>{
 if(!Number.isInteger(limit)||limit<1||limit>100)throw new RangeError("Invalid batch limit.");
 const emailExpr="lower(btrim(COALESCE(NULLIF(btrim(public_email),''),NULLIF(btrim(email),''))))";
 const eligible=[...where,"closed_at IS NULL","status IN ('qualified','pending_review')",
  emailExpr+" ~* '^[^[:space:]@,;<>?#&]+@[a-z0-9.-]+[.][a-z]{2,}$'",
  "NOT EXISTS (SELECT 1 FROM unnest(ARRAY[crm_prospects.email,crm_prospects.public_email]) AS candidate(address) WHERE NULLIF(btrim(candidate.address),'') IS NOT NULL AND public.crm_email_blocked_for_first_contact(candidate.address))"];
 const sql="WITH candidates AS (SELECT id,name,"+emailExpr+" AS recipient,row_number() OVER (ORDER BY "+sort+" "+direction+" NULLS LAST,id ASC) AS ord FROM public.crm_prospects WHERE "+eligible.join(" AND ")+"), unique_recipients AS (SELECT DISTINCT ON (recipient) id,name,recipient,ord FROM candidates ORDER BY recipient,ord) SELECT id,name,recipient AS email FROM unique_recipients ORDER BY ord LIMIT $"+(args.length+1);
 return (await c.query<BatchRecipient>(sql,[...args,limit])).rows;
}
