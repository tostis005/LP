"use client";
import {AppFrame} from "@/components/AppFrame";
import {CityDemo} from "@/components/CityDemo";
import Link from "next/link";
export default function AdminDemoPage(){return <AppFrame area="admin" title="Demostración de ciudades" subtitle="Vista aislada de los negocios afiliados">{()=> <><Link className="button button-outline button-sm" href="/admin/negocios">Volver a negocios</Link><CityDemo/></>}</AppFrame>}
