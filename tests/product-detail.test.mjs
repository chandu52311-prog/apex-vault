import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detailCollection,photoEvidence,licensedReferencePhoto,manufacturerDestination} from '../src/lib/product-detail.ts';
test('detail navigation returns to exact category, never guesses unknown device',()=>{
 assert.equal(detailCollection('car',null),'cars');assert.equal(detailCollection('bike',null),'bikes');assert.equal(detailCollection('gadget','phones'),'phones');assert.equal(detailCollection('gadget','laptops'),'laptops');assert.equal(detailCollection('sparePart',null),'parts');assert.equal(detailCollection('gadget',null),null);
});
test('reference photographs are never counted as approved',()=>{
 assert.equal(photoEvidence('complete',0,true).label,'Model reference photo');
 assert.equal(photoEvidence('partial',2,true).count,2);
 assert.equal(photoEvidence('complete',0,false).label,'Photography pending');
});
test('reference display requires recorded credit, licensed source and safe URL',()=>{
 const item={thumbnail_url:'/catalog-photos/fixture.webp',thumbnail_source:'https://example.invalid/source',thumbnail_license:'https://example.invalid/license',thumbnail_attribution:'Credit'};
 assert.equal(licensedReferencePhoto(item).url,item.thumbnail_url);
 for(const bad of [{...item,thumbnail_license:''},{...item,thumbnail_url:'javascript:alert(1)'},{...item,thumbnail_url:'//evil.invalid/photo'},{...item,thumbnail_source:'https://user:pass@example.invalid'},{...item,thumbnail_attribution:''}]) assert.equal(licensedReferencePhoto(bad),null);
});

test('manufacturer homepages are labeled honestly and unsafe links are rejected',()=>{
 assert.equal(manufacturerDestination('https://www.porsche.com/').label,'Manufacturer website');
 assert.equal(manufacturerDestination('https://www.porsche.com/models/911/').label,'Official manufacturer reference');
 for(const url of ['http://example.com','javascript:alert(1)','https://person:secret@example.com',''])assert.equal(manufacturerDestination(url),null);
});
