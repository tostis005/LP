import { createHash } from "node:crypto";
import pg, { type PoolClient } from "pg";
import {isAllowedOrigin} from "./origin";

export type Actor = { id: string; email: string; user_metadata: {full_name?:string;managed_staff_account?:boolean}; expires_at?: string; created_at?: string; email_verified?: boolean };
const options = {
  host: process.env.PGHOST || "127.0.0.1",
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || "lp",
  max: 12,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
};
export const apiPool = new pg.Pool({ ...options, user: process.env.PGUSER || "lp_api", password: process.env.PGPASSWORD });
export const authPool = new pg.Pool({ ...options, user: process.env.AUTH_PGUSER || "lp_auth", password: process.env.AUTH_PGPASSWORD });

export function hashToken(value:string) { return createHash("sha256").update(value).digest("hex"); }
export function cookieToken(request:Request) {
  const cookie = request.headers.get("cookie") || "";
  const value = cookie.split(";").map(p=>p.trim()).find(p=>p.startsWith("lp_session="));
  return value?.slice("lp_session=".length) || "";
}
export async function actorFromRequest(request:Request):Promise<Actor|null> {
  const token = cookieToken(request);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const r = await authPool.query(
    "SELECT u.id,u.email,u.raw_user_meta_data,u.email_confirmed_at,u.created_at,s.expires_at FROM auth.sessions s JOIN auth.users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND public.managed_staff_login_allowed(u.id) AND (u.email_confirmed_at IS NOT NULL OR u.raw_user_meta_data->>\'customer_pending_verification\'=\'true\') LIMIT 1",
    [hashToken(token)]
  );
  const u=r.rows[0];
  return u?{id:u.id,email:u.email,user_metadata:u.raw_user_meta_data||{},expires_at:u.expires_at,created_at:u.created_at,email_verified:!!u.email_confirmed_at}:null;
}
export async function asActor<T>(actor:Actor|null, fn:(client:PoolClient)=>Promise<T>):Promise<T> {
  const client=await apiPool.connect();
  try {
    await client.query("BEGIN");
    await client.query(actor?"SET LOCAL ROLE authenticated":"SET LOCAL ROLE anon");
    await client.query("SELECT set_config('request.jwt.claim.sub',$1,true), set_config('request.jwt.claim.email',$2,true)",[actor?.id||"",actor?.email||""]);
    if(actor?.email_verified===false){
      const privileged=await client.query("SELECT public.is_platform_admin() OR public.crm_is_marketing() OR EXISTS(SELECT 1 FROM public.business_members WHERE user_id=$1 AND active) AS privileged",[actor.id]);
      if(privileged.rows[0]?.privileged)throw new ApiError("Verifica tu correo para acceder a este perfil.",403);
    }
    const result=await fn(client);
    await client.query("COMMIT");
    return result;
  }catch(e){await client.query("ROLLBACK").catch(()=>{});throw e}
  finally{client.release()}
}
export class ApiError extends Error {
  constructor(message:string,public status:number=400){super(message)}
}
export function checkOrigin(request:Request) {
  if(!isAllowedOrigin(request.headers.get("origin"),process.env.NEXT_PUBLIC_SITE_URL,process.env.LP_ALLOWED_ORIGINS))
    throw new ApiError("Origen de solicitud no permitido.",403);
}
export function responseError(e:unknown) {
  if(e instanceof ApiError)return Response.json({error:e.message},{status:e.status});
  if(e instanceof SyntaxError)return Response.json({error:"Solicitud JSON no válida."},{status:400});
  const err=e as {code?:string;message?:string};
  if(err.code==="42501")return Response.json({error:"No tienes permisos para realizar esa operación."},{status:403});
  if(err.code==="23505")return Response.json({error:"Ya existe un registro con esos datos."},{status:409});
  if(err.code==="23514"||err.code==="23503"||err.code==="22P02")return Response.json({error:"Los datos indicados no son válidos."},{status:400});
  if(err.code==="P0001")return Response.json({error:String(err.message||"Operación rechazada.").slice(0,240)},{status:400});
  console.error("LP API",err?.code||"error");
  return Response.json({error:"No se pudo completar la operación."},{status:500});
}