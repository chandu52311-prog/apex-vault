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

type DetailRow=Record<string,unknown>;
const clean=(value:unknown)=>typeof value==='string'?value.trim():'';
const identity=(row:DetailRow)=>[clean(row.brand),clean(row.model_name??row.name)].join('|').toLowerCase();
export function selectRelatedProducts(current:DetailRow,candidates:DetailRow[],limit=3){
 if(!Number.isInteger(limit)||limit<1)return [];
 const currentId=clean(current.id),currentName=identity(current);
 const seen=new Set<string>([currentName]),ids=new Set<string>([currentId]);
 const matches=candidates.filter(row=>row._type===current._type&&clean(row.id)&&clean(row.model_name??row.name)&&clean(row.id)!==currentId&&identity(row)!==currentName);
 const rank=(row:DetailRow)=>{
  const brand=clean(current.brand),category=clean(current.category),platform=clean(current.compatible_model_slug);
  return (platform&&platform===clean(row.compatible_model_slug)?8:0)+(brand&&brand===clean(row.brand)?4:0)+(category&&category===clean(row.category)?2:0)+(licensedReferencePhoto(row)?1:0);
 };
 const out:DetailRow[]=[];
 for(const row of matches.sort((a,b)=>rank(b)-rank(a)||identity(a).localeCompare(identity(b)))){
  const id=clean(row.id),name=identity(row);
  if(ids.has(id)||seen.has(name))continue;
  ids.add(id);seen.add(name);out.push(row);
  if(out.length===limit)break;
 }
 return out;
}
export function relatedCardData(current:DetailRow,rows:DetailRow[]){
 const used=new Set([clean(current.thumbnail_url),clean(current.image_url)].filter(Boolean));
 return rows.map(row=>{
  const photo=licensedReferencePhoto(row);
  const image=photo&&!used.has(photo.url)?photo:null;
  if(image)used.add(image.url);
  const approved=typeof row.official_photo_count==='number'?row.official_photo_count:0;
  return {id:clean(row.id),name:clean(row.model_name??row.name),brand:clean(row.brand)||clean(row.category),category:clean(row.category??row.tier),image:image?.url??null,credit:image?.credit??null,
    evidence:image?photoEvidence(row.media_status,approved,true).label:'Photography not shown'};
 });
}

// A manufacturer homepage is not a verified product-specific destination.
export function manufacturerDestination(value:unknown){
 const href=secureReferenceUrl(value);
 if(!href)return null;
 const url=new URL(href);
 return {href,label:url.pathname==='/'?'Manufacturer website':'Official manufacturer reference'};
}
