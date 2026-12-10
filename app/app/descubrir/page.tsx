"use client";
import {AppFrame} from "@/components/AppFrame";
import {DiscoverDirectory} from "@/components/DiscoverDirectory";
export default function DiscoverPage(){return <AppFrame area="customer" title="Descubrir negocios" subtitle="">{a=><DiscoverDirectory account={a}/>}</AppFrame>}
