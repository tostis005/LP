"use client";
import {AppFrame} from "@/components/AppFrame";
import {DiscoverDirectory} from "@/components/DiscoverDirectory";
export default function AdminDemoPage(){return <AppFrame area="admin" title="Descubrir negocios" subtitle="">{a=><div className="workspace-customer"><DiscoverDirectory account={a} showcaseMode/></div>}</AppFrame>}
