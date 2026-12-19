import {getSanityCatalog,getSanitySpareParts} from '@/sanity/lib/catalog';
import {deviceKind,type CatalogRecord} from '@/sanity/lib/quality';
export type Tab='cars'|'bikes'|'phones'|'laptops'|'parts';
export const collectionTabs:Tab[]=['cars','bikes','phones','laptops','parts'];
export async function loadCatalogPage(){
 const [cars,bikes,gadgets,parts]=await Promise.allSettled([getSanityCatalog('car'),getSanityCatalog('bike'),getSanityCatalog('gadget'),getSanitySpareParts()]);
 const catalog:Record<Tab,CatalogRecord[]>={cars:[],bikes:[],phones:[],laptops:[],parts:[]};
 const errors:Tab[]=[];
 if(cars.status==='fulfilled')catalog.cars=cars.value;else errors.push('cars');
 if(bikes.status==='fulfilled')catalog.bikes=bikes.value;else errors.push('bikes');
 if(gadgets.status==='fulfilled'){catalog.phones=gadgets.value.filter(row=>deviceKind(row)==='phones');catalog.laptops=gadgets.value.filter(row=>deviceKind(row)==='laptops')}else errors.push('phones','laptops');
 if(parts.status==='fulfilled')catalog.parts=parts.value;else errors.push('parts');
 return {catalog,errors};
}
