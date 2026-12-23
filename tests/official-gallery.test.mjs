import {test} from 'node:test';
import assert from 'node:assert/strict';
import {officialGallery,galleryIdentity} from '../src/sanity/lib/official-gallery.ts';
const row={_id:'test-record',_type:'gadget',brand:'Test Brand',model_name:'Exact model',category:'Smartphone',year:2026,specs:{storage:'512GB'}};
const media=(overrides={})=>({reviewStatus:'approved',reviewedIdentity:galleryIdentity(row),reviewedAssetId:'image-aabb-1600x900-jpg',assetId:'image-aabb-1600x900-jpg',sourceKind:'manufacturer',reuseScope:'commercial-gallery-hosting',sourceUrl:'https://example.com/media',licenseUrl:'https://example.com/terms',identityEvidenceUrl:'https://example.com/specs',identityEvidence:'Exact SKU and colour evidence',credit:'Test manufacturer',viewLabel:'Front',finishName:'Official black',sha256:'a'.repeat(64),perceptualHash:'0'.repeat(16),url:'https://cdn.sanity.io/images/test/production/aabb-1600x900.jpg',mime:'image/jpeg',width:1600,height:900,...overrides});
const check=(m,r=row)=>officialGallery({...r,official_media:m});
test('approved, HD, exact identity rights-cleared photo is accepted',()=>assert.equal(check([media()]).length,1));
test('legacy, missing or pending review, API media, insufficient resolution or absent license never qualifies',()=>{
 for(const changes of [{reviewStatus:undefined},{reviewStatus:'pending'},{sourceKind:'amazon'},{reuseScope:undefined},{licenseUrl:undefined},{width:300},{mime:'image/svg+xml'},{reviewedAssetId:'other'}])assert.equal(check([media(changes)]).length,0);
});
test('changed identity or synthetic reference cannot inherit approval',()=>{
 assert.equal(check([media()],{...row,year:2025}).length,0);
 assert.equal(check([media()],{...row,reference_only:true}).length,0);
});
test('same and near-duplicate photographs, duplicate views not repeated',()=>{
 const second={assetId:'image-ccdd-1600x900-jpg',reviewedAssetId:'image-ccdd-1600x900-jpg',url:'https://cdn.sanity.io/images/test/production/ccdd-1600x900.jpg',sha256:'b'.repeat(64),viewLabel:'Rear'};
 assert.equal(check([media(),media(),media(second)]).length,1);
 assert.equal(check([media(),media({...second,perceptualHash:'f'.repeat(16)})]).length,2);
});
test('spare parts without exact fitment and part number cannot qualify',()=>assert.equal(check([media()],{...row,_type:'sparePart'}).length,0));

test('draft review identity survives publication but changes in exact variant invalidate it',()=>{
 const draft={...row,_id:'drafts.'+row._id};
 assert.equal(galleryIdentity(draft),galleryIdentity(row));
 assert.equal(check([media({reviewedIdentity:galleryIdentity(draft)})]).length,1);
 assert.equal(check([media()],{...row,sku:'other'}).length,0);
 assert.equal(check([media()],{...row,region:'other'}).length,0);
});
test('native asset ID, dimensions and URL must agree',()=>{
 for(const change of [
  {url:'https://cdn.sanity.io/images/test/production/other-1600x900.jpg'},
  {url:'https://cdn.sanity.io/images/test/production/aabb-1600x900.jpg?w=4000'},
  {width:2400},
  {url:'https://cdn.sanity.io:8443/images/test/production/aabb-1600x900.jpg'},
 ])assert.equal(check([media(change)]).length,0);
});

test('open-licensed fallback requires exact Wikimedia file and permitted commercial license',()=>{
 const source={sourceKind:'open-licensed-photographer',sourceUrl:'https://commons.wikimedia.org/wiki/File:Exact_model.jpg',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'};
 assert.equal(check([media(source)])[0].sourceKind,'open-licensed-photographer');
 for(const bad of [{licenseUrl:'https://creativecommons.org/licenses/by-nc/4.0/'},{licenseUrl:'https://creativecommons.org/licenses/by-nd/4.0/'},{licenseUrl:'https://example.com/license'},{sourceUrl:'https://commons.wikimedia.org/wiki/Category:Cars'},{sourceUrl:'https://commons.wikimedia.org.evil.invalid/wiki/File:Exact_model.jpg'},{reviewStatus:'pending'},{identityEvidence:''}])assert.equal(check([media({...source,...bad})]).length,0);
 assert.equal(check([media(source)],{...row,reference_only:true}).length,0);
});
