import {test} from 'node:test';
import assert from 'node:assert/strict';
import {galleryView,shiftGallery,galleryThumbnail} from '../src/sanity/lib/gallery-view.ts';
const photo=(assetId,finish,view)=>({assetId,finish,view,url:'https://cdn.sanity.io/images/test/production/'+assetId+'.jpg',width:1600,height:900});
const photos=[photo('a','Black','Front'),photo('b','Blue','Front'),photo('c','black','Rear'),photo('d','Blue','Rear')];
test('finish navigation never mixes colors',()=>{
 assert.deepEqual(galleryView(photos,'a').angles.map(p=>p.assetId),['a','c']);
 assert.equal(shiftGallery(photos,'a',1),'c');
 assert.equal(shiftGallery(photos,'a',-1),'c');
 assert.equal(shiftGallery(photos,'c',1),'a');
 assert.equal(shiftGallery(photos,'b',1),'d');
});
test('finish selectors use first real image in original order',()=>{
 assert.deepEqual(galleryView(photos,'a').finishes.map(p=>p.assetId),['a','b']);
 assert.deepEqual(galleryView(photos.slice(0,3),'a').finishes.map(p=>p.assetId),['a','b']);
});
test('empty and stale selections safely recover',()=>{
 assert.equal(galleryView([], 'missing').current,undefined);
 assert.equal(shiftGallery([],'missing',1),'');
 assert.equal(galleryView(photos,'missing').current.assetId,'a');
 assert.equal(shiftGallery(photos,'missing',1),'c');
});
test('thumbnail is downscaled from the same immutable original',()=>{
 const thumbnail=galleryThumbnail(photos[0]);
 const url=new URL(thumbnail);
 assert.equal(url.pathname,new URL(photos[0].url).pathname);
 assert.equal(url.searchParams.get('w'),'240');
 assert.equal(new URL(photos[0].url).search,'');
 assert.equal(new URL(galleryThumbnail({...photos[0],width:120})).searchParams.get('w'),'120');
});
