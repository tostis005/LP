// Private transactional notifications use the connected CRM Sendcorex mailbox.
// No browser access, no SMTP dependency and no marketing subscription.
import {createHmac} from "node:crypto";
export async function demoNotifications(){
 const time=String(Date.now()),signature=createHmac("sha256",process.env.PGPASSWORD).update("public-request-notifications-v1:"+time).digest("hex");
 const response=await fetch("http://web:3000/api/local/admin/crm/request-notifications",{method:"POST",headers:{"x-request-worker-time":time,"x-request-worker-signature":signature},redirect:"error",signal:AbortSignal.timeout(90000)});
 if(!response.ok)throw Error("Public request notification HTTP "+response.status);
 const data=await response.json();
 if(data.queued||data.retry||data.unknown||data.failed)console.log("Avisos formularios Sendcorex:",data.queued,"aceptados,",data.retry,"reintentos,",data.unknown,"sin confirmar,",data.failed,"rechazados");
}
