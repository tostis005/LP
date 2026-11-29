export const platforms={
 google:["Google","Tu opinión nos importa","Cuéntanos cómo ha sido tu experiencia.","Escribir una reseña"],
 tripadvisor:["Tripadvisor","Comparte tu experiencia","Nos gustaría conocer tu opinión sobre tu visita.","Escribir una opinión"],
 instagram:["Instagram","Síguenos en Instagram","Descubre nuestras novedades y promociones.","Seguir en Instagram"],
 facebook:["Facebook","Síguenos en Facebook","Mantente al día con nuestras novedades.","Visitar Facebook"],
 tiktok:["TikTok","Síguenos en TikTok","Descubre nuestros últimos vídeos.","Ver TikTok"],
 whatsapp:["WhatsApp","Estamos en WhatsApp","Ponte en contacto con nosotros.","Abrir WhatsApp"],
 website:["Página web","Visita nuestra web","Descubre más sobre nuestro negocio.","Visitar web"],
 custom:["Personalizado","Descubre más","Consulta toda la información en este enlace.","Abrir enlace"]
} as const;
export type Platform=keyof typeof platforms;
export type ActionLink={platform:Platform;label:string;url:string};
export function parseAction(v:unknown):ActionLink|null{
 if(v==null)return null;
 if(typeof v!=="object"||Array.isArray(v))throw Error("Acción inválida.");
 const a=v as Record<string,unknown>;
 if(typeof a.platform!=="string"||!Object.prototype.hasOwnProperty.call(platforms,a.platform)||typeof a.label!=="string"||typeof a.url!=="string")throw Error("Configura la plataforma, el botón y la URL.");
 const label=a.label.trim(),raw=a.url.trim();
 if(label.length<2||label.length>60||/[\[\]\r\n<>]/.test(label)||raw.length>400||/\s|[<>"']/.test(raw))throw Error("Revisa el botón y el enlace.");
 let u:URL;try{u=new URL(raw)}catch{throw Error("Introduce un enlace HTTPS válido.");}
 if(u.protocol!=="https:"||u.username||u.password||!u.hostname)throw Error("Introduce un enlace HTTPS válido.");
 const url=u.href.replace(/\(/g,"%28").replace(/\)/g,"%29");
 if(url.length>400)throw Error("El enlace es demasiado largo.");
 return {platform:a.platform as Platform,label,url};
}
export function actionText(a:ActionLink|null|undefined){const v=parseAction(a);return v?"\n\n["+v.label+"]("+v.url+")":"";}
