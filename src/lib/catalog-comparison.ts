import type { CatalogRecord } from '../sanity/lib/quality';

export const MAX_COMPARISON_ITEMS = 3;
const text = (value: unknown) => typeof value === 'string' ? value.trim() : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
const normalized = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function matchesCatalogSearch(item: CatalogRecord, query: string): boolean {
  const tokens = normalized(query).split(' ').filter(Boolean);
  const haystack = normalized([item.brand,item.model_name,item.name,item.category,item.fitment,item.manufacturerPartNumber,item.sku,item.vehicle_system].map(text).join(' '));
  return tokens.every(token => haystack.includes(token));
}

export function toggleComparison(ids: readonly string[], id: string): string[] {
  if (!id) return [...ids];
  if (ids.includes(id)) return ids.filter(value => value !== id);
  return ids.length >= MAX_COMPARISON_ITEMS ? [...ids] : [...ids,id];
}

export function comparisonItems(catalog: readonly CatalogRecord[], ids: readonly string[]): CatalogRecord[] {
  const indexed = new Map(catalog.map(item => [text(item.id),item]));
  return [...new Set(ids)].slice(0,MAX_COMPARISON_ITEMS).flatMap(id => {
    const item = indexed.get(id);
    return item ? [item] : [];
  });
}

export function comparisonGalleryStatus(item: CatalogRecord): string {
  if (item.media_status === 'complete') return item.media_origin==='licensed-independent'?'Verified licensed product gallery':'Verified manufacturer gallery';
  if (item.media_status === 'partial') return 'Verified photos; more angles pending';
  if (item.media_status === 'reference') return 'Model reference photograph';
  return 'Verified photography pending';
}

// Only explicitly reviewed number/year records with a safe source can expose the identifier.
export function manufacturerPartEvidence(item: CatalogRecord) {
 if(item._type!=='sparePart'||item.partEvidenceStatus!=='manufacturer-listed')return null;
 const number=text(item.manufacturerPartNumber),fitment=text(item.fitment),brand=text(item.brand);
 const year=item.fitmentYear;
 if(!number||!fitment||!brand||typeof year!=='number'||!Number.isInteger(year)||year<1900||year>2200)return null;
 try{
  const url=new URL(text(item.fitmentEvidenceUrl));
  if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
  return {number,fitment,year,source:url.href,installationNote:text(item.installationNote)};
 }catch{return null;}
}
export function matchesPartEvidenceFilter(item:CatalogRecord,filter:string){
 if(filter==='all')return true;
 if(item._type!=='sparePart')return false;
 const evidence=manufacturerPartEvidence(item);
 return filter==='listed'?Boolean(evidence):filter==='pending'?!evidence:false;
}

export function comparisonRows(items: readonly CatalogRecord[], parts: boolean) {
  const read = (item: CatalogRecord, field: string) => text(item[field]) || 'Not confirmed';
  return [
    {label:'Manufacturer / brand',values:items.map(item=>read(item,'brand'))},
    {label:'Category',values:items.map(item=>read(item,'category'))},
    ...(parts?[{label:'Manufacturer-listed application',values:items.map(item=>read(item,'fitment'))},
      {label:'Manufacturer part number',values:items.map(item=>manufacturerPartEvidence(item)?.number ?? 'Confirm with supplier')},
      {label:'Listed model year',values:items.map(item=>manufacturerPartEvidence(item)?.year.toString() ?? 'Not confirmed')}]:[]),
    {label:'Photography',values:items.map(comparisonGalleryStatus)},
    {label:'Current availability',values:items.map(()=> 'Confirm with authorized seller')},
  ];
}
