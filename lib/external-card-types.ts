export const externalFormats={qrcode:"QR",ean13:"EAN-13",ean8:"EAN-8",upca:"UPC-A",upce:"UPC-E",code128:"Code 128",code39:"Code 39",code93:"Code 93",itf:"ITF",codabar:"Codabar",datamatrix:"Data Matrix",azteccode:"Aztec",pdf417:"PDF417",databaromni:"GS1 DataBar",databarexpanded:"GS1 DataBar Expanded"} as const;
export type ExternalFormat=keyof typeof externalFormats;
export type ExternalCode={format:ExternalFormat;value:string};
export type ExternalCard=ExternalCode&{id:string;name:string;color:string;customer_favorite:boolean;created_at:string};
export const externalColors=["#315B50","#76283E","#244D85","#34343A","#A24634","#705386","#8D681F","#007D78","#0088C8","#0A3870","#482589","#BE2968","#D0393F","#F36B28","#E9A928","#F6D34A","#9FBC45","#4D853F","#84CAB2","#A4D7F4","#C5B4E8","#F6C5D5","#E6D4BF","#F5F4F1","#121212"] as const;
