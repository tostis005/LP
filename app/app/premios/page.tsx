"use client";
import {AppFrame} from "@/components/AppFrame";
import {RewardsWallet} from "@/components/RewardsWallet";
export default function RewardsPage(){return <AppFrame area="customer" title="Mis premios" subtitle="">{account=><RewardsWallet key={account.user.id} user={account.user.id}/>}</AppFrame>}
