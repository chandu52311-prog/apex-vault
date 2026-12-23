import {test} from 'node:test';
import assert from 'node:assert/strict';
import {galleryView,shiftGallery,galleryThumbnail,galleryPreview,galleryResponsiveSources} from '../src/sanity/lib/gallery-view.ts';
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

test('responsive previews preserve native identity and never upscale',()=>{
 const p=photos[0];
 assert.equal(galleryPreview(p,1920),p.url);
 assert.equal(new URL(galleryPreview(p,720)).searchParams.get('w'),'720');
 const sources=galleryResponsiveSources(p).split(', ');
 assert.deepEqual(sources.map(x=>Number(x.split(' ')[1].replace('w',''))),[480,768,1080,1440,1600]);
 assert.ok(sources.every(x=>new URL(x.split(' ')[0]).pathname===new URL(p.url).pathname));
 assert.equal(galleryResponsiveSources({...p,width:300}),p.url+' 300w');
});
