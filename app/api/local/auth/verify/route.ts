import {safeJoinTarget,PUBLIC_SITE_URL} from "@/lib/public-url";
import { NextRequest,NextResponse } from "next/server";
import {randomBytes} from "node:crypto";
import { authPool, hashToken, cookieToken } from "@/lib/server/db";
import {createSession,setSessionCookie,hashPassword} from "@/lib/server/auth";
export const runtime="nodejs";

export async function GET(request:NextRequest) {
  const purpose=request.nextUrl.searchParams.get("purpose");
  const token=request.nextUrl.searchParams.get("token")||"";
  const root=process.env.NEXT_PUBLIC_SITE_URL||PUBLIC_SITE_URL;
  const invalid=()=>NextResponse.redirect(new URL("/acceder?enlace=caducado",root));
  if(!["verify","reset"].includes(purpose||"")||!/^[a-f0-9]{64}$/.test(token))return invalid();
  try {
    const c=await authPool.connect();
    let userId="",resetOnOtherDevice=false;
    try{
      await c.query("BEGIN");
      const target=(await c.query("SELECT user_id FROM auth.email_tokens WHERE token_hash=$1 AND purpose=$2 AND expires_at>now()",[hashToken(token),purpose])).rows[0];
      if(!target){await c.query("ROLLBACK");return invalid();}
      userId=target.user_id;
      const u=(await c.query("SELECT raw_user_meta_data,email_confirmed_at FROM auth.users WHERE id=$1 FOR UPDATE",[userId])).rows[0];
      const consumed=await c.query("DELETE FROM auth.email_tokens WHERE token_hash=$1 AND purpose=$2 AND expires_at>now() RETURNING user_id",[hashToken(token),purpose]);
      if(!u||!consumed.rowCount){await c.query("ROLLBACK");return invalid();}
      if(purpose==="verify"){
        const pending=u.raw_user_meta_data?.customer_pending_verification===true&&!u.email_confirmed_at;
        if(pending){
          const same=await c.query("SELECT 1 FROM auth.sessions WHERE user_id=$1 AND token_hash=$2 AND expires_at>now()",[userId,hashToken(cookieToken(request))]);
          resetOnOtherDevice=!same.rowCount;
          await c.query("DELETE FROM auth.sessions WHERE user_id=$1",[userId]);
          if(resetOnOtherDevice)await c.query("UPDATE auth.users SET password_hash=$2 WHERE id=$1",[userId,await hashPassword(randomBytes(48).toString("hex"))]);
        }
        await c.query("UPDATE auth.users SET email_confirmed_at=now(),raw_user_meta_data=raw_user_meta_data-'customer_pending_verification',updated_at=now() WHERE id=$1",[userId]);
      }
      await c.query("COMMIT");
    }catch(e){await c.query("ROLLBACK");throw e}finally{c.release()}
    const session=await createSession(userId);
    const invited=(await authPool.query("SELECT raw_user_meta_data->>\x27crm_marketing_invited\x27 AS invited FROM auth.users WHERE id=$1",[userId])).rows[0]?.invited==="true";
    const response=NextResponse.redirect(new URL(purpose==="reset"||invited||resetOnOtherDevice?"/restablecer-clave":safeJoinTarget(request.nextUrl.searchParams.get("next"))||"/entrar",root));
    response.headers.set("Referrer-Policy","no-referrer");
    return setSessionCookie(response,session.token,session.expires);
  }catch{return invalid()}
}