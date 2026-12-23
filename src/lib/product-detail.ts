export const detailCollections = [
 {id:'cars',label:'Cars'},{id:'bikes',label:'Bikes'},{id:'phones',label:'Phones'},
 {id:'laptops',label:'Laptops'},{id:'parts',label:'Spare parts'},
] as const;
export type DetailCollection = typeof detailCollections[number]['id'];
export function detailCollection(kind:unknown,device:unknown):DetailCollection|null{
 if(kind==='car')return 'cars';
 if(kind==='bike')return 'bikes';
 if(kind==='sparePart')return 'parts';
 return kind==='gadget'&&(device==='phones'||device==='laptops')?device:null;
}
export function photoEvidence(status:unknown,approvedCount:number,hasReference:boolean){
 const count=Number.isSafeInteger(approvedCount)&&approvedCount>0?approvedCount:0;
 if(count>0)return {label:status==='complete'?'Verified gallery':'Verified photos · partial gallery',detail:count+' verified '+(count===1?'photograph':'photographs'),count};
 return {label:hasReference?'Model reference photo':'Photography pending',detail:hasReference?'A model-level reference, not certification of the exact year, trim or finish.':'No approved product photography is available yet.',count:0};
}
export function secureReferenceUrl(value:unknown){
 if(typeof value!=='string')return '';
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&!url.port?url.href:''}catch{return ''}
}
export function licensedReferencePhoto(item:Record<string,unknown>){
 const raw=item.thumbnail_url;
 const url=typeof raw==='string'&&/^\/catalog-photos\/[a-z0-9][a-z0-9._-]*\.(?:webp|jpg|jpeg|png|avif)$/i.test(raw)?raw:secureReferenceUrl(raw);
 const source=secureReferenceUrl(item.thumbnail_source),license=secureReferenceUrl(item.thumbnail_license);
 const credit=typeof item.thumbnail_attribution==='string'?item.thumbnail_attribution.trim():'';
 return url&&source&&license&&credit?{url,source,license,credit}:null;
}
