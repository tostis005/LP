"use client";
import {AppFrame} from "@/components/AppFrame";
import {CityDemo} from "@/components/CityDemo";
import Link from "next/link";
export default function CityDemoPage(){return <AppFrame area="customer" title="Demostración de ciudades" subtitle="">{()=> <><Link className="button button-outline button-sm" href="/app/descubrir">Volver a Descubrir</Link><CityDemo/></>}</AppFrame>}
