import {MerchantCard} from "@/components/StampCard";
import type {Business,Program} from "@/lib/types";
import type {LandingLanguage} from "@/lib/landing-copy";

// Fictional, display-only brands. No database rows, memberships, join links or QR codes.
// Each appearance uses precisely the saved design fields supported by the merchant editor.
const examples={
 coffee:{name:"Lúmora Café",category:"Cafetería",logo:"/brand/public-examples/lumora.svg",photo:"/brand/card-photos/cafe-noma-latte.webp",fallback:"/brand/card-designs/coffee.svg",color:"#402a22",ink:"#75452c",font:"editorial",icon:"coffee",total:8,earned:5,es:{message:"Café de especialidad",reward:"Un café gratis"},en:{message:"Specialty coffee",reward:"A coffee on us"}},
 gelato:{name:"Nivela Gelato",category:"Heladería y postres",logo:"/brand/public-examples/nivela.svg",photo:"/brand/card-photos/nivela-gelato.webp",fallback:"/catalog/menu/helado.webp",color:"#60304e",ink:"#b04d78",font:"rounded",icon:"icecream",total:6,earned:2,es:{message:"Helados artesanales",reward:"Una bola de regalo"},en:{message:"Artisan gelato",reward:"A scoop on us"}},
 tacos:{name:"Nopal & Brasa",category:"Restaurante",logo:"/brand/public-examples/nopal.svg",photo:"/brand/card-photos/taco-lumbre.webp",fallback:"/catalog/menu/tacos-asada.webp",color:"#203a30",ink:"#276b49",font:"geometric",icon:"taqueria",total:8,earned:5,es:{message:"Sabores a la brasa",reward:"Tres tacos de regalo"},en:{message:"Flame-grilled flavors",reward:"Three tacos on us"}},
 beauty:{name:"Studio Blush",category:"Belleza",logo:"/brand/studio-blush-logo.svg",photo:"/brand/card-photos/studio-verde.webp",fallback:"/brand/studio-blush-background.svg",color:"#63405c",ink:"#7d3859",font:"editorial",icon:"nails",stampImage:"/brand/studio-blush-stamp.svg",total:8,earned:5,es:{message:"Tu momento de cuidado",reward:"Diseño de uñas de regalo"},en:{message:"A moment just for you",reward:"Complimentary nail art"}}
} as const;
export type PublicExampleKind=keyof typeof examples;
export function PublicExampleCard({kind,lang="es",balance}:{kind:PublicExampleKind;lang?:LandingLanguage;balance?:number}){
 const ex=examples[kind],copy=ex[lang],id="public-example-"+kind;
 const business:Business={id,slug:id,name:ex.name,description:null,category:ex.category,currency:"EUR",active:false,public_listing:false,logo_url:ex.logo,card_logo_scale:100,card_logo_x:0,card_logo_y:0,accent_color:ex.color,card_text_color:"#ffffff",card_title_font:ex.font,stamp_color:ex.ink,stamp_icon:ex.icon,stamp_image_url:"stampImage" in ex?ex.stampImage:null,card_background:ex.fallback,card_photo_url:ex.photo,card_text:copy.message};
 const program:Pick<Program,"type"|"reward_label"|"reward_cost">={type:"stamps",reward_label:copy.reward,reward_cost:ex.total};
 return <MerchantCard business={business} program={program} balance={balance??ex.earned} locale={lang} priority/>;
}
