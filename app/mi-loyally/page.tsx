import MiLoyally from "./MiLoyally";
import {publicMetadata} from "@/lib/public-metadata";
type Props={searchParams:Promise<{lang?:string|string[]}>};
export async function generateMetadata({searchParams}:Props){const en=(await searchParams).lang==="en";return publicMetadata("/mi-loyally",en?"en":"es",en?"Kreyvi app | Your loyalty cards":"La app de Kreyvi | Tus tarjetas de lealtad",en?"Keep your stamps, points and cashback together.":"Reúne tus sellos, puntos y cashback en tu celular.");}
export default async function Page({searchParams}:Props){return <MiLoyally initialLang={(await searchParams).lang==="en"?"en":"es"}/>;}
