export const SAVED_PRODUCTS_KEY='apex-saved';
export function normalizeSavedProducts(value:unknown):string[]{
 return Array.isArray(value)?[...new Set(value.filter((id):id is string=>typeof id==='string'&&id.trim().length>0))]:[];
}
export function readSavedProducts(raw:string|null):string[]{
 try{return normalizeSavedProducts(JSON.parse(raw??'[]'))}catch{return []}
}
export function toggleSavedProduct(ids:string[],id:string):string[]{
 const list=normalizeSavedProducts(ids);
 if(!id.trim())return list;
 return list.includes(id)?list.filter(value=>value!==id):[...list,id];
}
