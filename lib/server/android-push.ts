import {sign} from "node:crypto";
import {readFileSync} from "node:fs";

export const androidPrefix="https://fcm.googleapis.com/kreyvi-native/v1/";
export const iosPrefix="https://fcm.googleapis.com/kreyvi-ios/v1/";
export function iosToken(endpoint:string){return endpoint.startsWith(iosPrefix)?androidToken(androidPrefix+endpoint.slice(iosPrefix.length)):"";}
export function androidToken(endpoint:string){
 if(!endpoint.startsWith(androidPrefix))return "";
 const token=endpoint.slice(androidPrefix.length);
 return /^[a-zA-Z0-9_:-]{32,1600}$/.test(token)?token:"";
}
function credentials(){
 const raw=process.env.KREYVI_FCM_SERVICE_ACCOUNT||Buffer.from(process.env.KREYVI_FCM_B64||"","base64").toString("utf8");
 const file=process.env.KREYVI_FCM_CREDENTIALS_FILE;
 if(!raw&&!file)throw Error("FCM sin configurar");
 const key=JSON.parse(file?readFileSync(file,"utf8"):raw!);
 if(key.project_id!=="kreyvi"||!key.client_email||!key.private_key)throw Error("Cuenta FCM incorrecta");
 return key;
}
export function androidConfigured(){
 try{credentials();return true;}catch{return false;}
}
let cached:{value:string;until:number}|undefined;
async function accessToken(){
 if(cached&&Date.now()<cached.until)return cached.value;
 const key=credentials(),now=Math.floor(Date.now()/1000);
 const url="https://oauth2.googleapis.com/token";
 const encode=(obj:object)=>Buffer.from(JSON.stringify(obj)).toString("base64url");
 const input=encode({alg:"RS256",typ:"JWT"})+"."+encode({iss:key.client_email,scope:"https://www.googleapis.com/auth/firebase.messaging",aud:url,iat:now,exp:now+3600});
 const assertion=input+"."+sign("RSA-SHA256",Buffer.from(input),key.private_key).toString("base64url");
 const res=await fetch(url,{method:"POST",redirect:"error",signal:AbortSignal.timeout(7000),body:new URLSearchParams({assertion,grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer"})});
 if(!res.ok)throw Error("FCM OAuth");
 const data=await res.json();
 if(!data.access_token)throw Error("FCM OAuth");
 cached={value:data.access_token,until:Date.now()+Math.max(0,Number(data.expires_in)-120)*1000};
 return cached.value;
}
export async function sendAndroid(token:string,data:Record<string,string>,ios=false){
 const res=await fetch("https://fcm.googleapis.com/v1/projects/kreyvi/messages:send",{
  method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),
  headers:{Authorization:"Bearer "+await accessToken(),"Content-Type":"application/json"},
  body:JSON.stringify({message:ios?{
    token,data:{binding:data.binding,path:data.path,id:data.id},
    apns:{headers:{"apns-push-type":"alert","apns-priority":"10","apns-expiration":String(Math.floor(Date.now()/1000)+86400)},
      payload:{aps:{alert:{title:"Kreyvi",body:data.id.startsWith("test-")?"Notificación de prueba recibida.":"Tienes un nuevo aviso. Abre Kreyvi para consultarlo."},sound:"default"}}}
  }:{token,data,android:{priority:"HIGH",ttl:"86400s"}}})
 });
 if(res.ok)return;
 if(res.status===401)cached=undefined;
 const body=await res.json().catch(()=>null);
 const expired=body?.error?.details?.some((e:{errorCode?:string})=>e.errorCode==="UNREGISTERED");
 throw Object.assign(Error("FCM rechazó la entrega"),{statusCode:expired?410:502});
}
