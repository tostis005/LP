type Recipient={id:string;name:string;email:string};
type BatchResult={accepted:number;skipped:number;total:number;stopped:string;cancelled:boolean;selected:boolean};

async function requestJson(request:typeof fetch,url:string,init:RequestInit,timeout:number){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const response=await request(url,{...init,signal:controller.signal});
  return {ok:response.ok,body:await response.json()};
 }catch(error){
  if(controller.signal.aborted)throw new Error("Tiempo de espera agotado.");
  throw error;
 }finally{clearTimeout(timer);}
}

// One click: freeze the current filters, select eligible recipients once, and
// queue them in order using the existing individually protected send endpoint.
export async function sendFilteredBatch(params:string,onProgress:(message:string)=>void,shouldStop:()=>boolean,request:typeof fetch=fetch):Promise<BatchResult>{
 const result:BatchResult={accepted:0,skipped:0,total:0,stopped:"",cancelled:false,selected:false};
 let current="";
 try{
  onProgress("Buscando destinatarios con los filtros actuales…");
  const selection=await requestJson(request,"/api/local/admin/crm?"+params,{cache:"no-store"},30000);
  if(!selection.ok||!Array.isArray(selection.body?.recipients))throw new Error(selection.body?.error||"No se pudieron seleccionar los destinatarios.");
  const recipients:Recipient[]=selection.body.recipients;
  result.selected=true;result.total=recipients.length;
  for(const recipient of recipients){
   if(shouldStop()){result.cancelled=true;break;}
   current=recipient.name;
   onProgress("Aceptados: "+result.accepted+" · Omitidos: "+result.skipped+" · "+result.total+" seleccionados. Enviando a "+current+"…");
   const {ok,body}=await requestJson(request,"/api/local/admin/crm/send-message",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...recipient,permitted:true})},60000);
   if(!ok&&body?.skipped===true){result.skipped++;continue;}
   if(!ok||body?.queued!==true)throw new Error(body?.error||"Sendcorex no confirmó el envío.");
   result.accepted++;
  }
 }catch(e){
  result.stopped=(current?current+": ":"")+(e instanceof Error?e.message:"No se pudo completar el envío.");
 }
 return result;
}
