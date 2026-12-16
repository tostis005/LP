import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
import "leaflet/dist/leaflet.css";
import "./brand-wine.css";
import "./brand-tokens.css";
import "./brand-kreyv.css";
import "./offers.css";
import "./product-polish.css";
import "./customer-app.css";
import "./customer-deck.css";
import "./role-app.css";
import "./public-pages.css";
import "./customer-entry.css";
import "./kreyvi-visual-refresh.css";
import "./merchant-prototype.css";
import {BRAND_NAME, BRAND_THEME} from "@/lib/brand";
import {PwaSetup} from "@/components/PwaSetup";
import {AppBottomNav} from "@/components/AppBottomNav";
import {ActionToast} from "@/components/ActionToast";
export const metadata: Metadata = {
  metadataBase:new URL("https://kreyviapp.com"),
  title: BRAND_NAME + " — Tus lugares favoritos, tus próximos premios",
  description: "Todas tus tarjetas de fidelización, sellos y recompensas en un solo lugar.",
  manifest:"/manifest.webmanifest?v=kreyvi-k5",
  appleWebApp:{capable:true,statusBarStyle:"default",title:BRAND_NAME},
  icons:{
   icon:[{url:"/kreyv-favicon-v3.svg?v=k5",type:"image/svg+xml"},{url:"/kreyv-favicon-v3-16.png?v=k5",sizes:"16x16",type:"image/png"},{url:"/kreyv-favicon-v3-32.png?v=k5",sizes:"32x32",type:"image/png"},{url:"/kreyv-favicon-v3-48.png?v=k5",sizes:"48x48",type:"image/png"}],
   shortcut:"/kreyv-favicon-v3.svg?v=k5",
   apple:"/kreyv-apple-touch-v3.png?v=k5"
  },
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="es" data-theme={BRAND_THEME}><body><PwaSetup/>{children}<AppBottomNav/><ActionToast/></body></html>;
}
