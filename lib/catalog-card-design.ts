import type {DemoVenue} from "./demo-city-venues";
type Palette=[string,string,string];
type Style={category:string;colors:Palette[];font:string;message:string;motif:string};
const styles:Record<string,Style>={
 "café":{category:"Cafetería",colors:[["#42291f","#a36539","#f0c992"],["#233e35","#6c9e78","#e1cf9f"],["#332c43","#8b719d","#e9bbac"],["#3b3430","#a56b51","#e7cdb5"],["#173c52","#43959e","#f4d493"]],font:"editorial",message:"UN CAFÉ MÁS, UN BUEN MOMENTO",motif:"bean"},
 "panadería":{category:"Panadería",colors:[["#60371f","#c78748","#ffddae"],["#334b3c","#899f76","#ead4a6"],["#5a303d","#c17f85","#f6d5bd"],["#3a354e","#887ba4","#f0cc97"]],font:"classic",message:"RECIÉN HECHO, SIEMPRE CERCA",motif:"wheat"},
 "tacos":{category:"Taquería",colors:[["#812a25","#e08138","#f7d568"],["#314a2e","#85aa4e","#ffdb76"],["#713c22","#d0973f","#f9ebbf"]],font:"display",message:"EL SABOR DE VOLVER",motif:"taco"},
 "brunch":{category:"Restaurante",colors:[["#875234","#d29455","#f4e3ba"],["#354a42","#85a88e","#f4dfb2"],["#704054","#ca8ea6","#ffe2c8"],["#354d70","#7399c6","#f8daa0"]],font:"rounded",message:"EMPIEZA BIEN EL DÍA",motif:"sun"},
 "postres":{category:"Heladería y postres",colors:[["#7b345e","#cb82b0","#ffdec5"],["#37645b","#9ebfaa","#ffdeaa"],["#69403c","#df9b85","#f9e2b4"]],font:"rounded",message:"UN DULCE MOTIVO PARA VOLVER",motif:"swirl"},
 "asiática":{category:"Restaurante",colors:[["#50232c","#c54f47","#f6c391"],["#243944","#5e9d9c","#fae3b1"],["#3c2b43","#9e739a","#f6d8b8"],["#4c2b23","#aa603e","#f0cc83"]],font:"geometric",message:"CADA VISITA, UN NUEVO SABOR",motif:"wave"},
 "italiana":{category:"Restaurante",colors:[["#334d3c","#9fa56d","#f0d7a4"],["#772d33","#c3674a","#f6d7a9"],["#323954","#788ea9","#f0d9a8"],["#5f422c","#c39b66","#f3dfb2"]],font:"editorial",message:"A LA MESA, OTRA VEZ",motif:"arch"},
 "bar":{category:"Restaurante",colors:[["#262e3b","#748ba0","#d9bb7a"],["#41263d","#a16d91","#f0c48d"],["#304235","#7e9460","#d6cb99"]],font:"geometric",message:"BUENOS MOMENTOS, BUENA COMPAÑÍA",motif:"rays"},
 "mariscos":{category:"Restaurante",colors:[["#13485e","#45a6ad","#f7e1b5"],["#234b55","#77a49e","#f4dc9e"]],font:"modern",message:"EL SABOR DE LA COSTA",motif:"wave"},
 "venezolana":{category:"Restaurante",colors:[["#785022","#d6a049","#f9e4ac"],["#8b342b","#dc8960","#fbe2b0"],["#354b36","#91a564","#f3d996"]],font:"rounded",message:"EL SABOR DE CASA",motif:"sun"},
 "hamburguesas":{category:"Restaurante",colors:[["#762f27","#db8a38","#ffe5a0"],["#2b3636","#719384","#efd4a2"]],font:"display",message:"VUELVE POR TU FAVORITA",motif:"stack"},
 "parrilla":{category:"Restaurante",colors:[["#3c2925","#ac6541","#f6c57f"],["#302c32","#92736c","#efc194"]],font:"display",message:"EL SABOR DEL FUEGO",motif:"rays"},
 "restaurante":{category:"Restaurante",colors:[["#273e42","#62918b","#e2d4a9"],["#4a2c3c","#ab7184","#f3d3a6"],["#374735","#91a277","#efd6a4"],["#3c405c","#888fb1","#edcba7"]],font:"editorial",message:"BUENOS MOMENTOS A LA MESA",motif:"arch"}
};
// Colour choices inspired by observed interiors / product imagery where available;
// all remaining colours are independent creative designs, not claimed brand guidelines.
const special:Record<string,{colors:Palette;font?:string;motif?:string}>={
 "Café Motatán":{colors:["#38271f","#c47835","#eccc99"],font:"display"},
 "Carbone Coffee Shop":{colors:["#632222","#c44c45","#f1dfca"],font:"modern"},
 "Chelitē":{colors:["#284e3c","#91ae85","#e9e9cc"],font:"editorial"},
 "Labranza Coffee Roasters":{colors:["#582a24","#c64f39","#f2d4af"],font:"classic"},
 "Lunetto":{colors:["#234d39","#719c7f","#f4dfb3"],font:"editorial"},
 "Café Arábica":{colors:["#24554f","#4d9d90","#f5c77d"],font:"classic"},
 "Mantequilla Cacho":{colors:["#76512a","#e0af57","#fff0c2"],font:"rounded"},
 "IMPUNTUAL social coffee":{colors:["#342d46","#9074b1","#f1b6ca"],font:"geometric"},
 "Euphoria Café":{colors:["#422c54","#aa70bd","#f1bfde"],font:"modern"},
 "Golden Espresso Coffee Bar":{colors:["#4c3a24","#c19449","#f5e1b2"],font:"classic"},
 "Kōkō Sushi Bar":{colors:["#46303c","#aa6f77","#efceae"],font:"geometric"},
 "Arepa Factory":{colors:["#704324","#dbab4d","#fce2a4"],font:"display"},
 "Restaurante Babel":{colors:["#334645","#799783","#ecd2a2"],font:"editorial"},
 "Taquería Tres Amigos Las Mercedes":{colors:["#6e2929","#d77a43","#f3d193"],font:"display"}
};
const hash=(s:string)=>{let h=2166136261;for(const c of s){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;};
const xmlEntities:Record<string,string>={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"};
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>xmlEntities[c]||c);
function motif(name:string,c:string):string{
 const paths:Record<string,string>={
 bean:'<ellipse rx="66" ry="99" transform="rotate(32)"/><path d="M-45 75Q45 30-7-10T44-82"/>',
 wheat:'<path d="M0 112V-100 M0-30Q-73-98-44-110Q4-95 0-30 M0 12Q70-60 44-73Q-4-58 0 12 M0 54Q-70-18-43-31Q5-18 0 54 M0 90Q70 19 43 7Q-5 19 0 90"/>',
 taco:'<path d="M-104 55A104 104 0 0 1 104 55Z M-82 29Q-54-12-27 21T28 9T82 29 M-75 43H75"/><circle cx="-24" cy="-29" r="7"/><circle cx="29" cy="-25" r="6"/>',
 sun:'<circle r="69"/>'+Array.from({length:12},(_,i)=>'<path d="M0-82V-115" transform="rotate('+i*30+')"/>').join(""),
 swirl:'<path d="M-70 55Q-110-4-40-54Q28-104 62-37Q83 8 21 21Q-15 24-10-10 M-70 55H70L0 117Z"/>',
 wave:'<path d="M-115 30Q-80-48-40 9T40 9T120-10 M-115 69Q-80-9-40 48T40 48T120 29 M-100-55Q-35-105 32-42T115-35"/>',
 arch:'<path d="M-105 110V-12A105 105 0 0 1 105-12V110 M-70 110V-12A70 70 0 0 1 70-12V110 M-35 110V-12A35 35 0 0 1 35-12V110"/>',
 rays:'<circle r="41"/>'+Array.from({length:14},(_,i)=>'<path d="M0-50V-118" transform="rotate('+i*360/14+')"/>').join(""),
 stack:'<path d="M-100-28Q-98-100 0-100T100-28Z M-100-10Q-75-23-50-10T0-10T50-10T100-10 M-100 12H100 M-100 31H100Q98 88 0 88T-100 31Z"/>'
 };
 return '<g fill="none" stroke="'+c+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.arch)+'</g>';
}
export function catalogCardDesign(v:DemoVenue){
 const style=styles[v.kind]||styles.restaurante,seed=hash(v.name+"|"+v.city),override=special[v.name];
 const [base,accent,ink]=override?.colors||style.colors[seed%style.colors.length];
 const mode=(seed>>>8)%4,angle=(seed>>>14)%60-30,initial=v.name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]||"").join("").toUpperCase();
 const pattern=mode===0?'<circle cx="805" cy="272" r="355" fill="'+accent+'"/><circle cx="805" cy="272" r="304" fill="none" stroke="'+ink+'" stroke-width="2" opacity=".55"/>':mode===1?'<path d="M525 0H860V540H370Z" fill="'+accent+'"/><path d="M570 0L415 540 M610 0L455 540" stroke="'+ink+'" stroke-width="3" opacity=".55"/>':mode===2?'<path d="M535 0H860V540H535Q688 405 530 270T535 0" fill="'+accent+'"/><path d="M580 0Q420 135 580 270T580 540" fill="none" stroke="'+ink+'" stroke-width="3" opacity=".55"/>':'<rect x="547" y="0" width="313" height="540" fill="'+accent+'"/><rect x="572" y="24" width="264" height="492" rx="120" fill="none" stroke="'+ink+'" stroke-width="3" opacity=".65"/>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="860" height="540" viewBox="0 0 860 540"><rect width="860" height="540" fill="'+base+'"/>'+pattern+'<g transform="translate(712 284) rotate('+angle+') scale(.9)" opacity=".74">'+motif(override?.motif||style.motif,ink)+'</g><g opacity=".36" fill="'+ink+'"><text x="704" y="462" font-family="Georgia,serif" text-anchor="middle" font-weight="700" font-size="54" letter-spacing="3">'+esc(initial)+'</text><path d="M25 25H835V515H25Z" fill="none" stroke="'+ink+'" stroke-width="2"/></g><g opacity=".2" fill="'+ink+'">'+Array.from({length:8},(_,i)=>'<circle cx="'+(565+((seed>>>i)%260))+'" cy="'+(55+i*58)+'" r="'+(2+i%4)+'"/>').join("")+'</g></svg>';
 return {category:style.category,color:base,font:override?.font||style.font,message:style.message,artwork:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)};
}
