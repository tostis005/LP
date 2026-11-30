import {createHmac,timingSafeEqual} from "node:crypto";
import {dispatchRewardReminders} from "@/lib/server/reward-reminders";
import {dispatchAutomaticExternal} from "@/lib/server/automation-external";
import {ApiError,responseError} from "@/lib/server/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function POST(request:Request){
 try{
 const time=request.headers.get("x-automation-worker-time")||"",sig=request.headers.get("x-automation-worker-signature")||"",secret=process.env.AUTH_PGPASSWORD;
 if(!secret||!/^\d{13}$/.test(time)||Math.abs(Date.now()-Number(time))>60000||! /^[a-f0-9]{64}$/.test(sig))throw new ApiError("No autorizado.",401);
 if(!timingSafeEqual(createHmac("sha256",secret).update("automation-external-v1:"+time).digest(),Buffer.from(sig,"hex")))throw new ApiError("No autorizado.",401);
 const [automatic,reminders]=await Promise.all([dispatchAutomaticExternal(),dispatchRewardReminders().catch(()=>{console.warn("Recordatorios de premios: no disponibles en este ciclo.");return 0;})]);
 return Response.json({...automatic,reminders},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
