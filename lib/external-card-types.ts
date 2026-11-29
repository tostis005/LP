export const externalFormats={qrcode:"QR",ean13:"EAN-13",ean8:"EAN-8",upca:"UPC-A",upce:"UPC-E",code128:"Code 128",code39:"Code 39",code93:"Code 93",itf:"ITF",codabar:"Codabar",datamatrix:"Data Matrix",azteccode:"Aztec",pdf417:"PDF417"} as const;
export type ExternalFormat=keyof typeof externalFormats;
export type ExternalCode={format:ExternalFormat;value:string};
export type ExternalCard=ExternalCode&{id:string;name:string;color:string;customer_favorite:boolean;created_at:string};
export const externalColors=["#315B50","#76283E","#244D85","#34343A","#A24634","#705386","#8D681F"] as const;
