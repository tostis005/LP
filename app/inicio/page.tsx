import {publicMetadata} from "@/lib/public-metadata";
import CustomerHome from "../page";
export const dynamic="force-dynamic";
export async function generateMetadata({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const en=(await searchParams).lang==="en";return publicMetadata("/",en?"en":"es",en?"Kreyvi | Your loyalty cards":"Kreyvi | Tus tarjetas de lealtad",en?"Stamps, points and cashback in one place.":"Tus sellos, puntos y cashback en un solo lugar.");}
export default function CustomerPresentation({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){return <CustomerHome searchParams={searchParams}/>;}
