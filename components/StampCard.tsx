"use client";
import {QRCodeSVG} from "qrcode.react";
import {WalletCardPreview} from "@/components/WalletCardFace";
import {ExpandableQr} from "@/components/ScanCodeDialog";
import {StampGrid,LiveBalanceValue} from "@/components/StampMarks";
import {cardTitleFont} from "@/lib/card-fonts";
import {qualityCardPhoto} from "@/lib/catalog-photo-quality";
import {showcaseCardPhoto} from "@/lib/card-images";
import {CardArtwork} from "@/components/CardArtwork";
import {logoImageUrl} from "@/lib/asset-images";
import {units} from "@/lib/format";
import {cardProgramLabel,displayRewardLabel} from "@/lib/program-presentation";
import {Stamp,Star,Wallet} from "lucide-react";
import {BRAND_NAME,BRAND_THEME} from "@/lib/brand";
import type {MilestoneRule} from "@/lib/milestones";
import type {Business,Program} from "@/lib/types";

type StampCardProps={
 name:string;color:string;reward:string;total:number;earned:number;
 informational?:boolean;unconfirmed?:boolean;programType?:Program["type"];balanceLabel?:string;milestones?:MilestoneRule[];animateEarned?:boolean;
 icon?:string|null;imageUrl?:string|null;logoUrl?:string|null;logoScale?:number;logoX?:number;logoY?:number;
 backgroundUrl?:string|null;showcasePhoto?:string;message?:string|null;qrValue?:string;expandableQr?:boolean;textColor?:string|null;titleFont?:string|null;stampColor?:string|null;locale?:"es"|"en";
};
export function StampCard({name,color,reward,total,earned,icon,imageUrl,logoUrl,logoScale=100,logoX=0,logoY=0,backgroundUrl,showcasePhoto,message,qrValue,expandableQr=false,textColor,titleFont,stampColor,balanceLabel,locale="es",milestones,animateEarned=false,informational=false,programType,unconfirmed=false}:StampCardProps){
 const complete=earned>=total;
 const ProgramIcon=programType==="stamps"?Stamp:programType==="points"?Star:Wallet;
 const photo=showcasePhoto||backgroundUrl||undefined;
 const shade=showcasePhoto?"linear-gradient(90deg,#0009,transparent)":backgroundUrl&&/^\/brand\/card-designs\/gallery-(food|vivid)-/.test(backgroundUrl)?"linear-gradient(0deg,transparent,transparent)":backgroundUrl&&/^\/brand\/card-designs\/(showcase|gallery)-/.test(backgroundUrl)?"linear-gradient(120deg,rgba(0,0,0,.12),rgba(0,0,0,.06))":"linear-gradient(120deg,rgba(0,0,0,.44),rgba(0,0,0,.20))";
 return <div className={"stamp-visual-card stamp-visual-rebalanced"+(showcasePhoto?" has-showcase-photo":"")+(qrValue?" has-qr":"")+(total>=21?" is-very-dense":total>12?" is-dense":"")}
  style={{backgroundColor:color,color:showcasePhoto?"#ffffff":textColor||"#ffffff"}}>
  {photo&&<CardArtwork key={photo} source={photo} fallback={showcasePhoto?backgroundUrl||undefined:undefined} shade={shade}/>}
  <div className="stamp-visual-main">
   <span className="stamp-business-logo">{logoUrl?<img src={logoImageUrl(logoUrl,192)} alt="" decoding="async" style={{transform:`translate(${logoX}%, ${logoY}%) scale(${logoScale/100})`,transformOrigin:"center"}}/>:name.slice(0,1).toUpperCase()}</span>
   <strong className="stamp-visual-name" style={{fontFamily:cardTitleFont(titleFont)}}>{name}</strong>
   {informational?null:balanceLabel===undefined?<StampGrid total={total} earned={earned} kind={icon} imageUrl={imageUrl} color={stampColor} locale={locale} milestones={milestones} animateEarned={animateEarned}/>:<strong className="merchant-balance"><LiveBalanceValue balance={earned} animate={animateEarned}>{balanceLabel}</LiveBalanceValue></strong>}
   <span className="stamp-visual-message">{message||(locale==="en"?"GREAT TO SEE YOU AGAIN":"QUÉ BIEN QUE HAS VUELTO")}</span>
   {!informational&&<div className="stamp-visual-footer">
    <strong>{balanceLabel!==undefined?(locale==="en"?"Your rewards":"Tus recompensas"):complete?(locale==="en"?"Reward ready!":"¡Premio disponible!"):(locale==="en"?Math.min(earned,total)+" of "+total+" stamps":Math.min(earned,total)+" de "+total+" sellos")}</strong>
    <small className="stamp-reward-name">{displayRewardLabel(reward)}</small>
   </div>}
  </div>
  <div className="stamp-visual-side">
   <span className="stamp-visual-pill stamp-visual-brand" style={{backgroundColor:"rgba(255,255,255,.88)",border:"1px solid rgba(255,255,255,.64)",boxShadow:"0 1px 3px rgba(0,0,0,.06)",display:"inline-flex",alignItems:"center",justifyContent:"center",boxSizing:"border-box",maxWidth:"100%",padding:"3px 6px"}}>
    <img src={BRAND_THEME==="tinta-maiz"?"/brand/kreyv-pegada-tinta-maiz-claro.svg?v=wordmark-k6":"/brand/kreyv-pegada-vino-mostaza-claro.svg?v=wordmark-k6"} alt={BRAND_NAME} width={62} height={16} style={{display:"block",width:"62px",maxWidth:"100%",height:"auto",objectFit:"contain"}}/>
   </span>
   {programType&&<span className="stamp-program-label" data-program-type={programType}><ProgramIcon size={12} aria-hidden="true"/><span>{cardProgramLabel(programType,locale)}{(informational||unconfirmed)&&<small>{locale==="en"?"Personal goal":"Objetivo personal"}</small>}</span></span>}
   {/* Compact card preview; the dedicated customer scan view preserves the full four-module quiet zone. */}
   {qrValue&&(expandableQr?<ExpandableQr value={qrValue} title={name} compact size={240} margin={2}/>:<div className="stamp-qr-white" aria-label="Código QR de la tarjeta"><QRCodeSVG value={qrValue} size={240} marginSize={2} level="M"/></div>)}
  </div>
 </div>;
}

/** All business-facing and customer-facing cards use the same saved appearance. */
export function MerchantCard({business,program,balance,qrValue,expandableQr=false,milestones,animateEarned=false,informational=false,locale="es",priority=false}:{business:Business;locale?:"es"|"en";priority?:boolean;informational?:boolean;program?:Pick<Program,"type"|"reward_label"|"reward_cost">;balance:number;qrValue?:string;expandableQr?:boolean;milestones?:MilestoneRule[];animateEarned?:boolean}){
 if(!qrValue&&!informational)return <WalletCardPreview business={business} program={program} balance={balance} milestones={milestones} animate={animateEarned} locale={locale} priority={priority}/>;
 const isStamps=program?.type==="stamps";
 return <StampCard locale={locale} informational={informational} programType={program?.type||business.card_preview_type} unconfirmed={!!business.card_preview_type} name={business.name} color={business.accent_color||"#571c32"} reward={program?.reward_label||"Tu próxima recompensa"} total={isStamps?program.reward_cost:0} earned={balance}
  balanceLabel={isStamps?undefined:units(balance,program?.type,business.currency)} icon={business.stamp_icon} imageUrl={business.stamp_image_url} logoUrl={business.logo_url} logoScale={business.card_logo_scale} logoX={business.card_logo_x} logoY={business.card_logo_y}
  backgroundUrl={business.card_background} showcasePhoto={qualityCardPhoto(business.slug,business.card_photo_url||showcaseCardPhoto(business.slug,business.card_background))} message={business.card_text} textColor={business.card_text_color} titleFont={business.card_title_font} stampColor={business.stamp_color} qrValue={qrValue} expandableQr={expandableQr} milestones={isStamps?milestones:undefined} animateEarned={animateEarned}/>;
}
