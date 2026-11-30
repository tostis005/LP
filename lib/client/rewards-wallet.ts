import {growth} from "./growth";
import type {GamePrize,GameResult} from "@/lib/game-preview";
export type WalletPrize={id:string;membership:string;business:string;slug:string;logo:string|null;kind:string;label:string;title:string;source:"voucher"|"growth"|"milestone";status:"available"|"redeemed"|"expired";issued_at:string;expires_at:string|null;redeemed_at:string|null};
export type WalletExperience={id:string;membership:string;business:string;slug:string;logo:string|null;kind:string;title:string;prize:string;prize_options:GamePrize[];win_percent:number;participation_frequency?:"once"|"daily";milestone_position?:number;entry:GameResult|null};
export type RewardsWallet={prizes:WalletPrize[];experiences:WalletExperience[]};
export const emptyRewards:RewardsWallet={prizes:[],experiences:[]};
export const loadRewards=()=>growth<RewardsWallet>({scope:"wallet",action:"list"});
export const prizeQr=(p:WalletPrize)=>p.source==="voucher"?window.location.origin+"/p/"+p.id:p.source==="milestone"?"kreyvi:milestone:"+p.id:"kreyvi:coupon:"+p.id;
export const prizeAvailable=(p:WalletPrize,now=Date.now())=>p.status==="available"&&(!p.expires_at||new Date(p.expires_at).getTime()>now);
