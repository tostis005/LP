import {MerchantCard} from "@/components/StampCard";
import type {Business,Program} from "@/lib/types";
import type {LandingLanguage} from "@/lib/landing-copy";

// Fictional, display-only brands. No database rows, memberships, join links or QR codes.
// Each appearance uses precisely the saved design fields supported by the merchant editor.
const examples={
 coffee:{name:"Lúmora Café",category:"Cafetería",logo:"/brand/public-examples/lumora.svg",photo:"/brand/card-photos/cafe-noma-latte.webp",fallback:"/brand/card-designs/coffee.svg",color:"#402a22",ink:"#75452c",font:"editorial",icon:"coffee",total:8,earned:5,es:{message:"Café de especialidad",reward:"Un café gratis"},en:{message:"Specialty coffee",reward:"A coffee on us"}},
 gelato:{name:"Nivela Gelato",category:"Heladería y postres",logo:"/brand/public-examples/nivela.svg",photo:"/brand/card-photos/nivela-gelato.webp",fallback:"/catalog/menu/helado.webp",color:"#60304e",ink:"#b04d78",font:"rounded",icon:"icecream",total:6,earned:2,es:{message:"Helados artesanales",reward:"Una bola de regalo"},en:{message:"Artisan gelato",reward:"A scoop on us"}},
 tacos:{name:"Nopal & Brasa",category:"Restaurante",logo:"/brand/public-examples/nopal.svg",photo:"/brand/card-photos/taco-lumbre.webp",fallback:"/catalog/menu/tacos-asada.webp",color:"#203a30",ink:"#276b49",font:"geometric",icon:"taqueria",total:8,earned:5,es:{message:"Sabores a la brasa",reward:"Tres tacos de regalo"},en:{message:"Flame-grilled flavors",reward:"Three tacos on us"}},
 bakery:{name:"Maison Dorée",category:"Panadería y pastelería",logo:null,photo:"/catalog/monterrey-card-art/mty-demo-bread-arboleda.webp",fallback:"/catalog/menu/galletas.webp",color:"#79433d",ink:"#8a4c39",font:"editorial",icon:"pasteleria",total:8,earned:2,es:{message:"Recién hecho para ti",reward:"Un dulce de regalo"},en:{message:"Freshly made for you",reward:"A sweet treat on us"}},
 burger:{name:"Bun & Co.",category:"Hamburguesería",logo:null,photo:"/catalog/monterrey-card-art/mty-demo-valo-smash-burgers.webp",fallback:"/catalog/menu/hamburguesa.webp",color:"#4c3021",ink:"#8f4b24",font:"geometric",icon:"hamburgueseria",total:8,earned:2,es:{message:"Tu burger favorita",reward:"Una hamburguesa de regalo"},en:{message:"Your favourite burger",reward:"A burger on us"}},
 pizza:{name:"Forno & Masa",category:"Pizzería",logo:null,photo:"/catalog/menu/pizza-margarita.webp",fallback:"/brand/card-designs/gallery-food-pizza-pop.svg",color:"#572d25",ink:"#813d25",font:"editorial",icon:"pizzeria",total:8,earned:3,es:{message:"Pizza recién hecha",reward:"Una pizza de regalo"},en:{message:"Freshly made pizza",reward:"A pizza on us"}},
 barber:{name:"Barba & Estilo",category:"Barbería",logo:null,photo:"/brand/card-photos/barba-norte.webp",fallback:"/brand/card-designs/showcase-barba-norte.svg",color:"#302c26",ink:"#5d4935",font:"geometric",icon:"barberia",total:8,earned:4,es:{message:"Tu estilo, tu rutina",reward:"Un arreglo de barba"},en:{message:"Your style, your routine",reward:"A beard trim on us"}},
 fitness:{name:"Pulso Club",category:"Gimnasio",logo:null,photo:"/brand/card-photos/punto-fit.webp",fallback:"/brand/card-designs/showcase-punto-fit.svg",color:"#203a30",ink:"#276b49",font:"geometric",icon:"gimnasio",total:8,earned:4,es:{message:"Tu constancia tiene premio",reward:"Una sesión de cortesía"},en:{message:"Consistency pays off",reward:"A complimentary session"}},
 beauty:{name:"Studio Blush",category:"Belleza",logo:"/brand/studio-blush-logo.svg",photo:"/brand/card-photos/studio-verde.webp",fallback:"/brand/studio-blush-background.svg",color:"#63405c",ink:"#7d3859",font:"editorial",icon:"nails",stampImage:"/brand/studio-blush-stamp.svg",total:8,earned:5,es:{message:"Tu momento de cuidado",reward:"Diseño de uñas de regalo"},en:{message:"A moment just for you",reward:"Complimentary nail art"}}
} as const;
export type PublicExampleKind=keyof typeof examples;
export const PUBLIC_DEMO_BACKGROUNDS=[
 {kind:"gelato",es:"Helados",en:"Gelato",stamp:"heladeria",photo:examples.gelato.photo,fallback:examples.gelato.fallback},
 {kind:"coffee",es:"Café",en:"Coffee",stamp:"cafeteria",photo:examples.coffee.photo,fallback:examples.coffee.fallback},
 {kind:"bakery",es:"Pastelería",en:"Bakery",stamp:"pasteleria",photo:examples.bakery.photo,fallback:examples.bakery.fallback},
 {kind:"burger",es:"Burgers",en:"Burgers",stamp:"hamburgueseria",photo:examples.burger.photo,fallback:examples.burger.fallback}
] as const;
export function PublicExampleCard({kind,lang="es",balance,stampKind,total,programType="stamps",animateEarned=false}:{kind:PublicExampleKind;lang?:LandingLanguage;balance?:number;stampKind?:string;total?:number;programType?:Program["type"];animateEarned?:boolean}){
 const ex=examples[kind],copy=ex[lang],id="public-example-"+kind;
 const business:Business={id,slug:id,name:ex.name,description:null,category:ex.category,currency:"EUR",active:false,public_listing:false,logo_url:ex.logo,card_logo_scale:100,card_logo_x:0,card_logo_y:0,accent_color:ex.color,card_text_color:"#ffffff",card_title_font:ex.font,stamp_color:ex.ink,stamp_icon:stampKind??ex.icon,stamp_image_url:stampKind?null:"stampImage" in ex?ex.stampImage:null,card_background:ex.fallback,card_photo_url:ex.photo,card_text:copy.message};
 const program:Pick<Program,"type"|"reward_label"|"reward_cost">={type:programType,reward_label:programType==="points"?(lang==="en"?"Reward at 300 points":"Premio al alcanzar 300 puntos"):programType==="cashback"?(lang==="en"?"Balance for your next purchase":"Saldo para tu próxima compra"):copy.reward,reward_cost:programType==="points"?300:programType==="cashback"?0:total??ex.total};
 return <MerchantCard business={business} program={program} balance={balance??(programType==="points"?240:programType==="cashback"?150:ex.earned)} locale={lang} animateEarned={animateEarned} priority/>;
}
