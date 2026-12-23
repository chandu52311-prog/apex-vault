import type { CatalogRecord } from '../sanity/lib/quality';
export type ReferenceFilters = { category: string; platform: string; photography: string };
export const emptyReferenceFilters: ReferenceFilters = {category:'all',platform:'all',photography:'all'};
const text = (value:unknown) => typeof value==='string' ? value.trim() : '';
export function referenceOptions(items:readonly CatalogRecord[],field:'category'|'compatible_model_slug') {
 return [...new Set(items.map(item=>text(item[field])).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
}
export function matchesReferenceFilters(item:CatalogRecord,filters:ReferenceFilters) {
 if (filters.category!=='all' && text(item.category)!==filters.category) return false;
 if (filters.platform!=='all' && text(item.compatible_model_slug)!==filters.platform) return false;
 switch(filters.photography) {
  case 'all': return true;
  case 'approved': return item.media_status==='complete'||item.media_status==='partial';
  case 'reference': return item.media_status==='reference';
  case 'pending': return !['complete','partial','reference'].includes(text(item.media_status));
  default: return false;
 }
}
