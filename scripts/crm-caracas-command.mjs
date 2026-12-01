// Invoked only by the authorized GitHub SSH workflow inside the existing worker.
import {createHmac} from "node:crypto";
const [command,orderId,rawCount,...extra]=process.argv.slice(2);
const count=Number(rawCount);
if(!["preview","send","authorize","authorize_dns","authorize_manual","authorize_next","authorize_rest","review"].includes(command)||!/^[0-9]{1,20}$/.test(orderId||"")||extra.length||process.env.PGUSER!=="lp_auth"||!process.env.PGPASSWORD||command==="send"&&(!/^[1-9][0-9]{0,9}$/.test(rawCount||"")||!Number.isInteger(count)||count>30)||["authorize","authorize_dns","authorize_manual","authorize_next","authorize_rest"].includes(command)&&(!/^[1-9][0-9]?$/.test(rawCount||"")||!Number.isInteger(count)||count>30)||["preview","review"].includes(command)&&rawCount!=="0")process.exit(2);
try{
 const body=JSON.stringify(["preview","review"].includes(command)?{command,orderId}:{command,orderId,count}),time=String(Date.now());
 const signature=createHmac("sha256",process.env.PGPASSWORD).update("crm-github-caracas-v1:"+time+":"+body).digest("hex");
 const response=await fetch("http://web:3000/api/local/admin/crm/campaigns/caracas",{method:"POST",headers:{"Content-Type":"application/json","x-crm-github-time":time,"x-crm-github-signature":signature},body,redirect:"error",signal:AbortSignal.timeout(3000000)});
 if(!response.ok)throw Error("HTTP");
 const j=await response.json();
 const states=["enabled","disabled","not_ready","completed","stopped","already_processed","unauthorized","invalid","error"];
 const queued=Number(j.queued),eligible=Number(j.eligible??0);
 if(!states.includes(j.state)||!Number.isInteger(queued)||queued<0||queued>(command==="send"?count:0)||!Number.isInteger(eligible)||eligible<0||eligible>2147483647)throw Error("response");
 const reasons=new Set(["NONE","TOKEN_EXPIRED","INVALID_TOKEN","MISSING_AUTH_HEADER","READ_ONLY_ACCESS","RECIPIENT_UNSUBSCRIBED","NO_CREDITS","RATE_LIMITED","INVALID_ARGS","INVALID_TOADDRESS","SENDER_NOT_FOUND","SENDER_NO_DOMAIN","AUTH_UNAVAILABLE","INTERNAL","MARKETING_LIMIT_REACHED","DAILY_LIMIT","ACCOUNT_RESTRICTED","SPAM_DETECTED","UNSUBSCRIBE_UNAVAILABLE","FORBIDDEN_HTML_CONTENT","PAID_PLAN_REQUIRED","PROVIDER_NETWORK","PROVIDER_REJECTED","REFRESH_FAILED","DB_PERMISSION","DB_CONSTRAINT","CRM_REJECTED_400","CRM_REJECTED_401","CRM_REJECTED_403","CRM_REJECTED_409","CRM_REJECTED_429","CRM_REJECTED_502","CRM_REJECTED_503","DEADLINE","QUEUE_UNCONFIRMED","AUDIENCE_MISMATCH","VALIDATOR_UNCONFIGURED","VALIDATION_PARTIAL","UNKNOWN"]);
 console.log("CRM_RESULT "+j.state+" "+queued+" "+eligible);
 if(Array.isArray(j.audience)&&j.audience.length===7&&j.audience.every((n)=>Number.isInteger(n)&&n>=0&&n<=2147483647))console.log("CRM_AUDIENCE "+j.audience.join(" "));
 if(Array.isArray(j.review)&&j.review.length===3&&j.review.every(n=>Number.isInteger(n)&&n>=0&&n<=300))console.log("CRM_REVIEW "+j.review.join(" "));
 if(j.validator==="configured"||j.validator==="missing")console.log("CRM_VALIDATOR "+j.validator);
 if(j.reason)console.log("CRM_REASON "+(reasons.has(j.reason)?j.reason:"UNKNOWN"));
 if(["unauthorized","invalid","error","not_ready","stopped"].includes(j.state)||command!=="preview"&&j.state==="disabled")process.exitCode=1;
}catch{console.log("CRM_RESULT error 0 0");process.exitCode=1;}
