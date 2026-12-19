// A real spin requires one licensed, consistent sequence covering the full rotation.
// Do not populate from unrelated photos, fabricated renders or synthetic recolors.
export type VehicleColorFrames={name:string;hex:string;frames:string[];source:string;license:string};
export type VehicleMedia={id:string;colors:VehicleColorFrames[]};
export const vehicleMedia:VehicleMedia[]=[];
export function verifiedVehicleMedia(id:string){
 const item=vehicleMedia.find(row=>row.id===id);
 return item?.colors.filter(c=>c.frames.length>=24&&new Set(c.frames).size===c.frames.length&&c.frames.every(url=>url.startsWith('https://')||url.startsWith('/media/'))&&c.source.startsWith('https://')&&c.license.length>0)??[];
}
