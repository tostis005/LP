// Private transactional demo notifications. Never use commercial campaign
// sending or subscribe a visitor to marketing.
import nodemailer from "nodemailer";
const valid=/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
export async function demoNotifications(pool){
 if(!process.env.SMTP_HOST||!process.env.SMTP_FROM)return;
 const copies=[...new Set((process.env.LP_DEMO_COPY_EMAILS||"").split(",").map(x=>x.trim().toLowerCase()).filter(x=>valid.test(x)))];
 if(copies.length===0)console.warn("Demo CRM: faltan destinatarios internos.");
 // Only copy exact registered, verified accounts; do not guess an alias or
 // expose a prospect to a mistyped recipient. The CRM mailbox still receives it.
 const confirmed=(await pool.query("SELECT DISTINCT lower(email) AS email FROM auth.users WHERE lower(email)=ANY($1::text[]) AND email_confirmed_at IS NOT NULL",[copies])).rows.map(r=>r.email);
 if(confirmed.length!==copies.length)console.warn("Demo CRM: "+(copies.length-confirmed.length)+" copia(s) interna(s) no coinciden con cuentas verificadas.");
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==="true",connectionTimeout:8000,greetingTimeout:8000,socketTimeout:15000,...(process.env.SMTP_USER?{auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD||""}}:{})});
 try{
  for(let i=0;i<5;i++){
   const row=(await pool.query("SELECT * FROM public.claim_demo_notification()")).rows[0];
   if(!row)break;
   let sent=false;
   try{
    const cc=confirmed.filter(x=>x!==row.mailbox);
    const subject="Kreyvi | Nueva solicitud de demo: "+row.business_name.replace(/[\r\n]/g," ").slice(0,120);
    const text=["Nueva solicitud de demostración recibida desde la web de Kreyvi.","","Negocio: "+row.business_name,"Contacto: "+row.contact_name,"Correo: "+row.contact_email,"Teléfono: "+(row.contact_phone||"No indicado"),"Sector: "+(row.category||"No indicado"),"Ciudad: "+row.city,"País: "+row.country_code,"Mensaje: "+(row.message||"Sin mensaje"),"","Ficha CRM: "+(row.crm_prospect_id||"Sin vincular"),"Referencia: "+row.lead_id,"El contacto ha autorizado responder a su solicitud, no el envío de publicidad."].join("\n");
    const result=await transport.sendMail({from:process.env.SMTP_FROM,to:row.mailbox,cc,replyTo:row.contact_email,subject,text,messageId:"<demo-"+row.lead_id+"@kreyviapp.com>"});
    const accepted=new Set((result.accepted||[]).map(x=>String(x).toLowerCase()));
    sent=[row.mailbox,...cc].every(x=>accepted.has(x));
    if(!sent)console.warn("Demo CRM: SMTP no confirmó todos los destinatarios.");
   }catch{console.warn("Demo CRM: envío no confirmado; se reintentará.");}
   await pool.query("SELECT public.finish_demo_notification($1,$2,$3)",[row.lead_id,row.lease,sent]);
  }
 }finally{transport.close();}
}
