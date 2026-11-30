export type MenuTranslation={name:string;description?:string};
export type MenuTranslations=Record<string,MenuTranslation>;
export type MenuDish={id:string;translations:MenuTranslations;price_cents:number|null;image_url:string|null;available:boolean};
export type MenuCategory={id:string;translations:MenuTranslations;items:MenuDish[]};
export type MenuDocument={languages:string[];default_language:string;published:boolean;categories:MenuCategory[]};
export type OwnerMenu={version:number;currency:string;document:MenuDocument};
export type PublicMenu={currency:string;languages:string[];default_language:string;categories:Array<Omit<MenuCategory,"items">&{items:Array<Omit<MenuDish,"available">>}>};
export const MENU_LANGUAGES=[["es","Español"],["en","English"],["fr","Français"],["de","Deutsch"],["it","Italiano"],["pt","Português"],["ca","Català"],["eu","Euskara"],["gl","Galego"],["nl","Nederlands"],["ar","العربية"],["zh","中文"],["ja","日本語"],["ko","한국어"],["ru","Русский"],["uk","Українська"],["pl","Polski"],["sv","Svenska"],["tr","Türkçe"],["hi","हिन्दी"],["af","Afrikaans"],["el","Ελληνικά"],["th","ไทย"],["vi","Tiếng Việt"],["id","Bahasa Indonesia"],["he","עברית"]] as const;
export function menuLanguage(code:string){return MENU_LANGUAGES.find(x=>x[0]===code)?.[1]||code;}
export function menuText(translations:MenuTranslations,language:string,base:string){
 const selected=translations[language],original=translations[base];
 const fallback=!selected?.name?.trim();
 return {name:fallback?original?.name||"":selected.name,description:fallback?original?.description||"":selected.description?.trim()||original?.description||"",fallback:fallback&&language!==base||language!==base&&!!original?.description&&!selected?.description?.trim()};
}
export function menuPrice(cents:number,currency:string,language:string){try{return new Intl.NumberFormat(language,{style:"currency",currency,minimumFractionDigits:0,maximumFractionDigits:2}).format(cents/100);}catch{return (cents/100).toFixed(2)+" "+currency;}}
export function moveMenuItem<T>(items:T[],index:number,direction:number){const next=index+direction;if(next<0||next>=items.length)return items;const result=[...items];[result[index],result[next]]=[result[next],result[index]];return result;}
