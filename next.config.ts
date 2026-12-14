import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: "standalone",
  // Keep the browser URL at / and resolve the customer landing in its own compiled route.
  async rewrites(){return {beforeFiles:[{source:"/",destination:"/inicio"},{source:"/en",destination:"/inicio?lang=en"},...["para-negocios","contacto","mi-loyally","demo","nosotros","preguntas-frecuentes","privacidad","terminos","kreyvi-vs-tarjeta-de-carton","kreyvi-vs-tarjeta-en-wallet"].map(path=>({source:"/en/"+path,destination:"/"+path+"?lang=en"}))],afterFiles:[],fallback:[]};}
};
export default nextConfig;