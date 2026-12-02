/** Mensajes enriquecidos de origen no confiable -> HTML permitido de correo.
 * Nunca se envía HTML introducido por el comercio sin escapar. */
function escapeHtml(input:string){
 return input.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
  .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
const imagePattern=/^\/api\/assets\/business-assets\/[0-9a-f-]{36}\/[a-z0-9][a-z0-9._-]{0,140}\.(?:png|jpe?g|webp)$/i;
export function campaignInlineImagePath(value:string):boolean{
 return imagePattern.test(value)&&!value.includes("..");
}
function formatInline(raw:string,absoluteImages=false){
 // Match original Markdown before escaping; generated markup is never parsed again.
 const token=/!\[([^\]\n]{0,120})\]\(([^)\s]+)\)|\[([^\]\n]{1,120})\]\((https?:\/\/[^\s)<>"]{1,400})\)|\*\*([^*\n]{1,500})\*\*|_([^_\n]{1,500})_/g;
 let result="",offset=0;
 for(const m of raw.matchAll(token)){
  const index=m.index!;result+=escapeHtml(raw.slice(offset,index));offset=index+m[0].length;
  if(m[2]){
   if(!campaignInlineImagePath(m[2])){result+=escapeHtml(m[1]||"Imagen");continue;}
   result+='<img alt="'+escapeHtml(m[1]||"Imagen de la campaña")+'" src="'+(absoluteImages?"https://kreyviapp.com":"")+escapeHtml(m[2])+'" style="display:block;max-width:100%;height:auto;border-radius:10px;margin:8px 0"/>';
  }else if(m[4]){
   result+='<a href="'+escapeHtml(m[4])+'" rel="noopener noreferrer">'+escapeHtml(m[3])+'</a>';
  }else if(m[5])result+="<strong>"+escapeHtml(m[5])+"</strong>";
  else result+="<em>"+escapeHtml(m[6])+"</em>";
 }
 return result+escapeHtml(raw.slice(offset));
}
export function safeCampaignHtml(markdown:string,absoluteImages=false):string{
 const lines=markdown.replace(/\r\n?/g,"\n").slice(0,12000).split("\n");
 const parts:string[]=[];let list="";
 for(const line of lines){
  const m=line.match(/^\s*([-•]|\d+\.)\s+(.+)$/);
  if(m){const tag=/^\d/.test(m[1])?"ol":"ul";if(list!==tag){if(list)parts.push("</"+list+">");parts.push("<"+tag+">");list=tag;}parts.push("<li>"+formatInline(m[2],absoluteImages)+"</li>");continue;}
  if(list){parts.push("</"+list+">");list="";}
  if(!line.trim()){parts.push("<div style=\"height:10px\"></div>");continue;}
  parts.push("<p style=\"margin:0 0 9px;line-height:1.65\">"+formatInline(line,absoluteImages)+"</p>");
 }
 if(list)parts.push("</"+list+">");
 return parts.join("");
}
export function campaignPlainText(markdown:string):string{
 return markdown.replace(/!\[([^\]\n]*)\]\([^\n)]*\)/g,"$1").replace(/\*\*([^*]+)\*\*/g,"$1")
  .replace(/_([^_]+)_/g,"$1")
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,"$1 ($2)").trim();
}
export function campaignWhatsAppText(markdown:string):string{
 return markdown.replace(/!\[([^\]\n]*)\]\([^\n)]*\)/g,"$1").replace(/\*\*([^*\n]+)\*\*/g,"*$1*")
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,"$1 $2").trim();
}
export function campaignEmailHtml(body:string,brand:string,unsubscribeUrl:string,imagePath?:string|null):string{
 const name=escapeHtml(brand),url=escapeHtml(unsubscribeUrl);
 // Solo imágenes subidas al almacenamiento propio, nunca HTML ni URLs arbitrarias.
 const image=imagePath&&/^\/api\/assets\/business-assets\/[0-9a-f-]{36}\/[a-z0-9][a-z0-9._-]{0,140}\.(?:png|jpe?g|webp)$/i.test(imagePath)
  ?'<img alt="" src="https://kreyviapp.com'+escapeHtml(imagePath)+'" style="display:block;width:100%;height:auto;max-width:544px;margin:0 0 18px;border-radius:10px">':"";
 return '<!doctype html><html lang="es"><meta charset="utf-8"><body style="margin:0;background:#faf5f8;font-family:Arial,sans-serif;color:#2d1b24">'
  +'<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 12px">'
  +'<table role="presentation" style="max-width:600px;width:100%;background:#fff;border:1px solid #eadce4;border-radius:17px" cellspacing="0" cellpadding="0">'
  +'<tr><td style="background:#571c32;color:white;padding:24px 28px;border-radius:17px 17px 0 0;font-size:20px;font-weight:bold">'+name+'</td></tr>'
  +'<tr><td style="padding:28px 28px 20px;font-size:15px;line-height:1.7">' +image+safeCampaignHtml(body,true)+'</td></tr>'
  +'<tr><td style="padding:20px 28px 26px;border-top:1px solid #eadce4;font-size:12px;color:#7b6571;line-height:1.7">'
  +'Recibes este mensaje porque aceptaste las comunicaciones de '+name+'.<br>'
  +'<a style="color:#571c32" href="'+url+'">Dejar de recibir mensajes</a></td></tr></table></td></tr></table></body></html>';
}
