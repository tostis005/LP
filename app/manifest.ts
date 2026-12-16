import type {MetadataRoute} from "next";
import {BRAND_NAME,BRAND_THEME} from "@/lib/brand";
export default function manifest(): MetadataRoute.Manifest {
 return {
  id:"/app",name:BRAND_NAME,short_name:BRAND_NAME,
  description:"Tus tarjetas, sellos y premios de tus negocios favoritos",
  start_url:"/entrar",scope:"/",display:"standalone",
  background_color:BRAND_THEME==="tinta-maiz"?"#F7F2E8":"#F5EFE6",
  theme_color:BRAND_THEME==="tinta-maiz"?"#1D2340":"#5E1A2B",
  categories:["shopping","lifestyle"],
  icons:[
   {src:"/kreyv-mark-v3.svg?v=k5",sizes:"any",type:"image/svg+xml",purpose:"any"},
   {src:"/kreyv-mark-v3-192.png?v=k5",sizes:"192x192",type:"image/png",purpose:"any"},
   {src:"/kreyv-mark-v3-512.png?v=k5",sizes:"512x512",type:"image/png",purpose:"any"},
   {src:"/kreyv-mark-v3-512.png?v=k5",sizes:"512x512",type:"image/png",purpose:"maskable"}
  ]
 };
}
