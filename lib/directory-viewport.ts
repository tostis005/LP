export type MapViewport={south:number;north:number;west:number;east:number};
/** Leaflet longitudes can extend beyond ±180 when the map wraps. */
export function inMapViewport(point:{lat:number;lng:number},bounds:MapViewport):boolean{
 if(!Number.isFinite(point.lat)||!Number.isFinite(point.lng)||Math.abs(point.lat)>90||Math.abs(point.lng)>180)return false;
 if(point.lat<bounds.south||point.lat>bounds.north)return false;
 const width=bounds.east-bounds.west;
 if(width>=360)return true;
 const longitude=((point.lng-bounds.west)%360+360)%360;
 return longitude<=((width%360)+360)%360;
}
