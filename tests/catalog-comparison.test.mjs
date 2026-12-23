import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchesCatalogSearch,toggleComparison,comparisonItems,comparisonRows,comparisonGalleryStatus,manufacturerPartEvidence,matchesPartEvidenceFilter} from '../src/lib/catalog-comparison.ts';
const car={id:'a',brand:'Lamborghini',model_name:'Huracán STO',category:'Supercar',media_status:'reference',price_inr:123,colors:['fake']};
test('search handles reordered words, accents and punctuation',()=>{
 assert.equal(matchesCatalogSearch(car,'STO huracan'),true);
 assert.equal(matchesCatalogSearch(car,'huracán-sto'),true);
 assert.equal(matchesCatalogSearch(car,'Porsche'),false);
 assert.equal(matchesCatalogSearch(car,''),true);
 assert.equal(matchesCatalogSearch({name:'Brake kit',manufacturerPartNumber:'ABC-123'},'abc 123'),true);
});
test('comparison caps selection, removes items, ignores stale or duplicate IDs',()=>{
 assert.deepEqual(toggleComparison(['a','b','c'],'d'),['a','b','c']);
 assert.deepEqual(toggleComparison(['a','b'],'a'),['b']);
 assert.deepEqual(toggleComparison(['a'],'b'),['a','b']);
 assert.deepEqual(comparisonItems([car,{id:'b'}],['a','a','missing','b']).map(x=>x.id),['a','b']);
 assert.deepEqual(comparisonItems([car,{id:'b'}],['b','a']).map(x=>x.id),['b','a']);
});
test('comparison never presents unverified price, color, stock or exact part numbers from raw references',()=>{
 const rows=comparisonRows([car],false);
 assert.ok(!JSON.stringify(rows).includes('123'));
 assert.ok(!JSON.stringify(rows).includes('fake'));
 assert.equal(comparisonGalleryStatus(car),'Model reference photograph');
 assert.equal(comparisonGalleryStatus({}),'Verified photography pending');
 const parts=comparisonRows([{id:'part',manufacturerPartNumber:'fake',reference_only:true}],true);
 assert.equal(parts.find(r=>r.label==='Manufacturer part number').values[0],'Confirm with supplier');
 assert.equal(rows.find(r=>r.label==='Current availability').values[0],'Confirm with authorized seller');
});

import {verifiedParts} from '../src/data/verifiedParts.ts';
test('only manufacturer-evidenced part numbers and years appear in search, filters and comparison',()=>{
 const listed=verifiedParts.filter(p=>matchesPartEvidenceFilter(p,'listed'));
 assert.equal(listed.length,2);
 assert.deepEqual(listed.map(p=>manufacturerPartEvidence(p).number),['S-PO/TI/23','96482681AA']);
 assert.ok(matchesCatalogSearch(listed[1],'96482681AA'));
 assert.deepEqual(comparisonRows(listed,true).find(r=>r.label==='Manufacturer part number').values,['S-PO/TI/23','96482681AA']);
 assert.deepEqual(comparisonRows(listed,true).find(r=>r.label==='Listed model year').values,['2024','2026']);
 assert.equal(verifiedParts.filter(p=>matchesPartEvidenceFilter(p,'pending')).length,7);
 const raw={...listed[0],fitmentEvidenceUrl:'javascript:alert(1)'};
 assert.equal(manufacturerPartEvidence(raw),null);
 assert.equal(matchesPartEvidenceFilter(raw,'listed'),false);
 assert.equal(manufacturerPartEvidence({...listed[0],partEvidenceStatus:'pending'}),null);
});
