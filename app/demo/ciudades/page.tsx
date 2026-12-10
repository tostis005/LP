"use client";
import {CityDemo} from "@/components/CityDemo";
import Link from "next/link";
export default function PublicDemoPage(){return <main className="public-city-demo"><header className="public-city-demo-header"><Link href="/"><img src="/brand/kreyv-pegada-vino-mostaza-claro.svg" alt="Kreyvi" width={130} height={34}/></Link><span>Demostración interactiva</span><Link className="button button-outline button-sm" href="/acceder">Acceder</Link></header><CityDemo/></main>}
