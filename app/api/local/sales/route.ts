import {randomBytes} from "node:crypto";
import {actorFromRequest,asActor,checkOrigin,responseError,ApiError,authPool} from "@/lib/server/db";
import {hashPassword,validateEmail,emailToken} from "@/lib/server/auth";
export const runtime="nodejs";
const headers={"Cache-Control":"no-store"};
const uuid=(x:unknown)=>{if(typeof x!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x))throw new ApiError("Identificador no válido.");return x;};
const str=(x:unknown,max=120)=>{if(typeof x!=="string"||!x.trim()||x.trim().length>max)throw new ApiError("Completa los datos requeridos.");return x.trim();};
const now=()=>new Date().toISOString().slice(0,10);
function date(x:unknown){if(typeof x!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x)||!Number.isFinite(Date.parse(x))||new Date(x).toISOString().slice(0,10)!==x||x<"2000-01-01"||x>"2200-01-01")throw new ApiError("Fecha no válida.");return x;}
function month(x:unknown){return date(String(x)+"-01");}
function cents(x:unknown){if(typeof x!=="number"||!Number.isSafeInteger(x)||x<=0||x>100000000000)throw new ApiError("Importe no válido.");return x;}
function currency(x:unknown){if(x!=="EUR"&&x!=="USD"&&x!=="MXN")throw new ApiError("Moneda no válida.");return x;}
type Rule={from:number;to:number|null;bps:number};
function rules(x:unknown):Rule[]{
 if(!Array.isArray(x)||x.length<1||x.length>60)throw new ApiError("Añade al menos un tramo de comisión.");
 let end=0;return x.map((r,i)=>{if(!r||!Number.isInteger(r.from)||r.from<1||r.from>1200||r.from<=end||!(r.to===null&&i===x.length-1||Number.isInteger(r.to)&&r.to>=r.from&&r.to<=1200)||!Number.isInteger(r.bps)||r.bps<0||r.bps>10000)throw new ApiError("Revisa los meses, porcentajes y solapamientos.");end=r.to??Infinity;return {from:r.from,to:r.to,bps:r.bps};});
}
function age(start:string,period:string){return (Number(period.slice(0,4))-Number(start.slice(0,4)))*12+Number(period.slice(5,7))-Number(start.slice(5,7))+1;}
export async function GET(request:Request){
 try{const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 const view=new URL(request.url).searchParams.get("view");
 const data=await asActor(actor,async c=>{
  if(view==="self")return (await c.query("SELECT public.sales_self() AS data")).rows[0].data;
  if(actor.email_verified===false)throw new ApiError("Verifica tu correo.",403);
  if(view==="seller")return (await c.query("SELECT public.sales_portfolio() AS data")).rows[0].data;
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("No autorizado.",403);
  const plans=(await c.query("SELECT * FROM public.sales_plans ORDER BY name,created_at DESC")).rows;
  const people=(await c.query("SELECT * FROM public.sales_people ORDER BY name")).rows;
  const assignments=(await c.query("SELECT a.*,b.name AS business_name,b.currency,b.active AS business_active,bb.agreed_monthly_cents AS monthly_cents FROM public.sales_assignments a JOIN public.businesses b ON b.id=a.business_id LEFT JOIN public.business_billing bb ON bb.business_id=b.id ORDER BY a.start_month DESC")).rows;
  const businesses=(await c.query("SELECT b.id,b.name,b.currency,b.active,bb.agreed_monthly_cents AS monthly_cents FROM public.businesses b LEFT JOIN public.business_billing bb ON bb.business_id=b.id ORDER BY b.name")).rows;
  const receipts=(await c.query("SELECT * FROM public.sales_receipts ORDER BY period DESC")).rows;
  const payouts=(await c.query("SELECT * FROM public.sales_payouts ORDER BY paid_at DESC")).rows;
  return {plans,people,assignments,businesses,receipts,payouts};
 });return Response.json(data,{headers});
 }catch(e){return responseError(e);}
}
export async function POST(request:Request){
 try{checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);if(actor.email_verified===false)throw new ApiError("Verifica tu correo.",403);
 const raw=await request.text();if(raw.length>50000)throw new ApiError("Solicitud demasiado larga.");const v=JSON.parse(raw);
 const result=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("No autorizado.",403);
  if(v.action==="plan"){
   const name=str(v.name),r=rules(v.rules);
   if(v.id){await c.query("UPDATE public.sales_plans SET name=$2,rules=$3::jsonb WHERE id=$1",[uuid(v.id),name,JSON.stringify(r)]);}
   else await c.query("INSERT INTO public.sales_plans(name,rules) VALUES($1,$2::jsonb)",[name,JSON.stringify(r)]);
   return {};
  }
  if(v.action==="planActive"){if(typeof v.active!=="boolean")throw new ApiError("Estado inválido.");await c.query("UPDATE public.sales_plans SET active=$2 WHERE id=$1",[uuid(v.id),v.active]);return {};}
  if(v.action==="person"){
   const name=str(v.name),plan=uuid(v.plan);
   if(!(await c.query("SELECT id FROM public.sales_plans WHERE id=$1 AND active",[plan])).rowCount)throw new ApiError("Selecciona un plan activo.");
   if(v.id){if(typeof v.active!=="boolean")throw new ApiError("Estado inválido.");await c.query("UPDATE public.sales_people SET name=$2,default_plan_id=$3,active=$4 WHERE user_id=$1",[uuid(v.id),name,plan,v.active]);return {};}
   const email=str(v.email,254).toLowerCase();if(!validateEmail(email))throw new ApiError("Correo no válido.");
   const hash=await hashPassword(randomBytes(32).toString("hex"));
   const userId=(await c.query("SELECT public.sales_provision($1,$2,$3,$4) AS id",[email,name,hash,plan])).rows[0].id as string;
   return {invite:{userId,email}};
  }
  if(v.action==="assign"){
   const seller=uuid(v.seller),business=uuid(v.business),start=month(v.start);
   const s=(await c.query("SELECT * FROM public.sales_people WHERE user_id=$1 AND active FOR UPDATE",[seller])).rows[0];if(!s)throw new ApiError("Selecciona un vendedor activo.");
   const b=(await c.query("SELECT b.id,b.active,bb.agreed_monthly_cents FROM public.businesses b LEFT JOIN public.business_billing bb ON bb.business_id=b.id WHERE b.id=$1",[business])).rows[0];if(!b||!b.active||b.agreed_monthly_cents==null)throw new ApiError("El negocio debe estar activo y tener un precio mensual pactado.");
   let name:string,r:Rule[];
   if(v.custom===true){name=str(v.name);r=rules(v.rules);}
   else{const p=(await c.query("SELECT * FROM public.sales_plans WHERE id=$1 AND active",[uuid(v.plan||s.default_plan_id)])).rows[0];if(!p)throw new ApiError("Selecciona un plan activo.");name=p.name;r=rules(p.rules);}
   await c.query("INSERT INTO public.sales_assignments(business_id,seller_id,plan_name,rules,start_month) VALUES($1,$2,$3,$4::jsonb,$5)",[business,seller,name,JSON.stringify(r),start]);return {};
  }
  if(v.action==="end"){
   const id=uuid(v.id),end=v.end?month(v.end):null;
   const a=(await c.query("SELECT * FROM public.sales_assignments WHERE id=$1 FOR UPDATE",[id])).rows[0];if(!a)throw new ApiError("Venta no encontrada.");
   if(end&&(await c.query("SELECT 1 FROM public.sales_receipts WHERE assignment_id=$1 AND period>$2",[id,end])).rowCount)throw new ApiError("Hay cobros registrados después de esa fecha.");
   await c.query("UPDATE public.sales_assignments SET end_month=$2 WHERE id=$1",[id,end]);return {};
  }
  if(v.action==="receipt"){
   const id=uuid(v.assignment),period=month(v.period),receivedAt=date(v.receivedAt),amount=cents(v.amount),ref=str(v.reference,200),cur=currency(v.currency);
   if(receivedAt>now()||period>now())throw new ApiError("No puedes confirmar cobros futuros.");
   const a=(await c.query("SELECT a.*,to_char(a.start_month,'YYYY-MM-DD') AS start_key,to_char(a.end_month,'YYYY-MM-DD') AS end_key,b.currency FROM public.sales_assignments a JOIN public.businesses b ON b.id=a.business_id WHERE a.id=$1 FOR UPDATE OF a",[id])).rows[0];
   if(!a||period<a.start_key||a.end_key&&period>a.end_key)throw new ApiError("El periodo queda fuera del acuerdo.");
   const previous=(await c.query("SELECT currency,payout_id FROM public.sales_receipts WHERE assignment_id=$1 AND period=$2 FOR UPDATE",[id,period])).rows[0];
   if(cur!==(previous?.currency||a.currency))throw new ApiError("La moneda no coincide con la del negocio.");
   if(previous?.payout_id)throw new ApiError("Este cobro ya se liquidó; no se puede modificar.");
   const n=age(a.start_key,period),bps=rules(a.rules).find(r=>n>=r.from&&(r.to===null||n<=r.to))?.bps??0;
   await c.query("INSERT INTO public.sales_receipts(assignment_id,period,currency,received_cents,rate_bps,received_at,reference,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(assignment_id,period) DO UPDATE SET received_cents=excluded.received_cents,received_at=excluded.received_at,reference=excluded.reference,created_by=excluded.created_by WHERE sales_receipts.payout_id IS NULL",[id,period,cur,amount,bps,receivedAt,ref,actor.id]);return {};
  }
  if(v.action==="payout"){
   const seller=uuid(v.seller),cur=currency(v.currency),cutoff=date(v.cutoff),paid=date(v.paid),ref=str(v.reference,200),expected=cents(v.amount);
   if(cutoff>paid||paid>now())throw new ApiError("Revisa las fechas de la liquidación.");
   const s=(await c.query("SELECT user_id FROM public.sales_people WHERE user_id=$1 FOR UPDATE",[seller])).rows[0];if(!s)throw new ApiError("Vendedor no encontrado.");
   const eligible=(await c.query("SELECT r.id,r.commission_cents FROM public.sales_receipts r JOIN public.sales_assignments a ON a.id=r.assignment_id WHERE a.seller_id=$1 AND r.currency=$2 AND r.received_at<=$3 AND r.payout_id IS NULL AND r.commission_cents>0 ORDER BY r.id FOR UPDATE OF r",[seller,cur,cutoff])).rows;
   const total=eligible.reduce((sum,r)=>sum+Number(r.commission_cents),0);
   if(!Number.isSafeInteger(total)||total!==expected)throw new ApiError("El importe pendiente ha cambiado. Actualiza antes de liquidar.",409);
   const payout=(await c.query("INSERT INTO public.sales_payouts(seller_id,currency,amount_cents,paid_at,reference,created_by) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",[seller,cur,total,paid,ref,actor.id])).rows[0].id;
   await c.query("UPDATE public.sales_receipts SET payout_id=$1 WHERE id=ANY($2::uuid[])",[payout,eligible.map(r=>r.id)]);return {};
  }
  throw new ApiError("Acción no válida.");
 });
 let message="Cambios guardados.";
 if(result.invite){
  const {userId,email}=result.invite;
  try{const u=(await authPool.query("SELECT email_confirmed_at FROM auth.users WHERE id=$1",[userId])).rows[0];if(!u?.email_confirmed_at){await emailToken(userId,"verify",email);message="Vendedor creado. Invitación de verificación enviada; podrá configurar su contraseña mediante recuperación.";}else message="Vendedor asociado a su cuenta existente.";}
  catch{message="Vendedor creado. No se pudo enviar la invitación; puede utilizar recuperación de contraseña.";}
 }
 return Response.json({ok:true,message},{headers});
 }catch(e){return responseError(e);}
}
