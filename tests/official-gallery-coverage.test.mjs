import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyOfficialMedia,galleryCoverage,galleryIdentity} from '../src/sanity/lib/official-gallery.ts';
import {curateCatalog} from '../src/sanity/lib/quality.ts';
const row={id:'product',_id:'record',_type:'gadget',brand:'Example',model_name:'Model',category:'Phone',year:2026};
const phashes=['0000000000000000','ffffffffffffffff','aaaaaaaaaaaaaaaa','5555555555555555','00ff00ff00ff00ff'];
const photo=(i,finish='Black')=>{
 const hash=(i+1).toString(16).repeat(40);
 const assetId='image-'+hash+'-1600x900-jpg';
 return {assetId,reviewedAssetId:assetId,reviewedIdentity:galleryIdentity(row),reviewStatus:'approved',sourceKind:'manufacturer',reuseScope:'commercial-gallery-hosting',sourceUrl:'https://example.com/photo',licenseUrl:'https://example.com/license',identityEvidenceUrl:'https://example.com/item',identityEvidence:'exact',credit:'OEM',viewLabel:'Angle '+i,finishName:finish,sha256:(i+1).toString(16).repeat(64),perceptualHash:phashes[i],url:'https://cdn.sanity.io/images/test/production/'+hash+'-1600x900.jpg',width:1600,height:900,mime:'image/jpeg'};
};
test('cards and details use same approved native cover, no raw gallery or synthetic colors leaks',()=>{
 const raw={...row,official_cover:photo(0),official_angles:[photo(1)],gallery:['unapproved'],colors:[{name:'guess'}],price_inr:123,amazon_affiliate_url:'https://www.amazon.in/example'};
 const card=applyOfficialMedia(raw,raw),detail=applyOfficialMedia(raw,raw,true);
 assert.equal(card.thumbnail_url,detail.thumbnail_url);
 assert.equal(card.official_photos,undefined);
 assert.equal(detail.official_photos.length,2);
 assert.deepEqual(detail.gallery,[]); assert.deepEqual(detail.colors,[]);
 assert.equal(detail.price_inr,123);assert.equal(detail.amazon_affiliate_url,raw.amazon_affiliate_url);
 assert.equal(card.media_status,'partial');
});
test('complete only when actual approved cover and four distinct same-finish angle images',()=>{
 const raw={...row,official_cover:photo(0),official_angles:[1,2,3,4].map(i=>photo(i))};
 const detail=applyOfficialMedia(raw,raw,true);
 assert.equal(detail.media_status,'complete');
 assert.equal(galleryCoverage(detail.official_photos,'missing').complete,false);
 const mixed={...raw,official_angles:[photo(1),photo(2),photo(3),photo(4,'Blue')]};
 assert.equal(applyOfficialMedia(mixed,mixed).media_status,'partial');
});
test('unreviewed source never becomes official or shows as a cover without provenance',()=>{
 const legacy={...row,thumbnail_url:'https://example.com/photo',thumbnail_attribution:'CC BY 4.0',gallery:['bad'],colors:['guess']};
 assert.equal(applyOfficialMedia(legacy,legacy).thumbnail_url,undefined);
 const reference={...legacy,thumbnail_source:'https://example.com/ref',thumbnail_license:'https://example.com/license'};
 assert.equal(applyOfficialMedia(reference,reference).media_status,'reference');
});
test('curated selection prefers approved exact record over alternate reference',()=>{
 const raw={...row,official_cover:photo(0)},other={...row,_id:'other',id:'other',thumbnail_url:'https://example.com/photo',thumbnail_attribution:'CC BY 4.0'};
 const chosen=curateCatalog([other,raw],'gadget',(r)=>applyOfficialMedia(r,r));
 assert.equal(chosen.length,1);assert.equal(chosen[0].id,'product');
});

test('independent licensed photography is not advertised as a manufacturer gallery',()=>{
 const raw={...row,official_cover:{...photo(0),sourceKind:'open-licensed-photographer',sourceUrl:'https://commons.wikimedia.org/wiki/File:Exact.jpg',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'},official_angles:[1,2,3,4].map(i=>photo(i))};
 assert.equal(applyOfficialMedia(raw,raw,true).media_origin,'licensed-independent');
 assert.equal(applyOfficialMedia({...row,official_cover:photo(0)},row).media_origin,'manufacturer');
});
