import {sign} from 'node:crypto';
try {
 const key=JSON.parse(Buffer.from(process.env.KREYVI_FCM_B64||'','base64').toString());
 if(key.project_id!=='kreyvi')throw Error();
 const now=Math.floor(Date.now()/1000);
 const url='https://oauth2.googleapis.com/token';
 const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url');
 const input=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iss:key.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:url,iat:now,exp:now+3600});
 const assertion=input+'.'+sign('RSA-SHA256',Buffer.from(input),key.private_key).toString('base64url');
 const res=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),body:new URLSearchParams({assertion,grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer'})});
 if(!res.ok){console.error('FCM OAuth HTTP',res.status);process.exit(1)}
 const {access_token}=await res.json();
 const result=await fetch('https://fcm.googleapis.com/v1/projects/kreyvi/messages:send',{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({validate_only:true,message:{topic:'kreyvi-deploy-validation',data:{check:'ok'}}})});
 if(!result.ok){console.error('FCM validate_only HTTP',result.status);process.exit(1)}
 console.log('FCM validate_only OK');
} catch {console.error('FCM: revisar credenciales o conectividad');process.exit(1)}
