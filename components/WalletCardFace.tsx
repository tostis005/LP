"use client";
import {Gift,ArrowUpRight,Star} from "lucide-react";
import type {CSSProperties} from "react";
import {cardTitleFont} from "@/lib/card-fonts";
import {readableCardText} from "@/lib/customer-card-contrast";
import {logoImageUrl} from "@/lib/asset-images";
import {qualityCardPhoto} from "@/lib/catalog-photo-quality";
import {showcaseCardPhoto} from "@/lib/card-images";
import {cardProgramLabel,displayRewardLabel} from "@/lib/program-presentation";
import {CardArtwork} from "@/components/CardArtwork";
import {StampGrid,LiveBalanceValue} from "@/components/StampMarks";
import {units} from "@/lib/format";
import type {Business,Program} from "@/lib/types";
import type {MilestoneRule} from "@/lib/milestones";
type Props={business:Business;program?:Pick<Program,"type"|"reward_label"|"reward_cost">;balance:number;favorite?:boolean;membershipLabel?:string;milestones?:MilestoneRule[];priority?:boolean;critical?:boolean;animate?:boolean;locale?:"es"|"en"};
export function walletCardAppearance(b:Business){
 const color=b.accent_color||"#5e1a2b",original=b.card_background||undefined,showcase=qualityCardPhoto(b.slug,b.card_photo_url||showcaseCardPhoto(b.slug,b.card_background)),photo=showcase||original,hasPhoto=!!photo&&!/^\/brand\/card-designs\//.test(photo);
 return {color,original,showcase,photo,hasPhoto,text:readableCardText(color,b.card_text_color||"#fff",hasPhoto)};
}
export function WalletCardFace({business:b,program:p,balance,favorite=false,membershipLabel,milestones=[],priority=false,critical=false,animate=false,locale="es"}:Props){
 const {photo,showcase,original,hasPhoto}=walletCardAppearance(b),stamps=p?.type==="stamps";
 return <>
     {photo&&<CardArtwork key={photo} source={photo} fallback={showcase?original:undefined} shade={hasPhoto?"linear-gradient(90deg,#0005,transparent 80%)":/^\/brand\/card-designs\/gallery-(food|vivid)-/.test(photo)?"linear-gradient(0deg,transparent,transparent)":"linear-gradient(135deg,#0002,#0001)"} priority={priority} critical={critical}/>}
     <span className="customer-wallet-card-head"><span className="customer-wallet-logo">{b.logo_url?<img src={logoImageUrl(b.logo_url,96)} alt="" draggable={false} style={{transform:`translate(${b.card_logo_x??0}%, ${b.card_logo_y??0}%) scale(${(b.card_logo_scale??100)/100})`}}/>:<Gift size={22}/>}</span><span className="wallet-face-title"><strong style={{fontFamily:cardTitleFont(b.card_title_font)}}>{b.name}</strong>{b.card_text&&<small>{b.card_text}</small>}</span>{favorite&&<Star size={17} fill="#f2ca7e" color="#f2ca7e" aria-label="Destacada"/>}<ArrowUpRight size={19}/></span>
     {stamps&&p.reward_cost>0&&<span className="customer-wallet-progress"><strong><LiveBalanceValue balance={balance} animate={animate}>{Math.min(Math.max(0,balance),p.reward_cost)+(locale==="en"?" of ":" de ")+p.reward_cost+(locale==="en"?" stamps":" sellos")}</LiveBalanceValue></strong><small>{balance>=p.reward_cost?(locale==="en"?"Reward ready!":"¡Premio disponible!"):(locale==="en"?"Remaining: ":"Faltan ")+Math.max(0,p.reward_cost-balance)}</small></span>}
     <div className="customer-wallet-card-body" style={{"--wallet-stamp-paper":readableCardText(b.stamp_color||"#5e1a2b","#FFFFFF")} as CSSProperties}>{stamps&&(p.reward_cost<=12||(p.reward_cost<=30&&milestones.length>0))?<StampGrid className="wallet-fitted-stamps" total={p.reward_cost} earned={balance} kind={b.stamp_icon} imageUrl={b.stamp_image_url} color={b.stamp_color} milestones={milestones} animateEarned={animate} locale={locale}/>:<strong className="customer-wallet-balance"><LiveBalanceValue balance={balance} animate={animate}>{stamps?Math.min(balance,p.reward_cost)+" / "+p.reward_cost+(locale==="en"?" stamps":" sellos"):units(balance,p?.type,b.currency)}</LiveBalanceValue></strong>}</div>
     <span className="customer-wallet-card-foot"><span><b className="wallet-program-label">{cardProgramLabel(p?.type||b.card_preview_type,locale)}{membershipLabel?" · "+membershipLabel:""}</b>{b.card_preview_type?(locale==="en"?"Goal: ":"Objetivo: "):""}{displayRewardLabel(p?.reward_label)}</span><img src="/brand/kreyv-pegada-vino-mostaza-claro.svg" alt="Kreyvi" draggable={false}/></span>

 </>;
}
export function WalletCardPreview(props:Props){
 const {color,text,hasPhoto}=walletCardAppearance(props.business);
 return <div className={"customer-wallet-tab wallet-card-static"+(hasPhoto?" has-photo":"")} style={{backgroundColor:color,color:text}}><WalletCardFace {...props}/></div>;
}
