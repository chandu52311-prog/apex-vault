import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curateCatalog, deviceKind, manufacturerUrl } from '../src/sanity/lib/quality.ts';
test('synthetic car variants collapse and fake prices are withheld',()=>{
  const cars=curateCatalog(['Base Spec','Track Edition','Carbon Package'].map((suffix,i)=>({id:String(i),brand:'Porsche',model_name:'Porsche 918 Spyder '+suffix,_type:'car',base_price_inr:123,thumbnail_url:'https://fake.example/photo',thumbnail_attribution:'Generated image'})), 'car');
  assert.equal(cars.length,1);
  assert.equal(cars[0].model_name,'Porsche 918 Spyder');
  assert.equal(cars[0].base_price_inr,undefined);
  assert.equal(cars[0].thumbnail_url,undefined);
});
test('bike without vehicle_type is no longer excluded',()=>{
  assert.equal(curateCatalog([{id:'bike1',_type:'bike',brand:'Ducati',model_name:'Ducati Panigale V4 R Base Spec'}],'bike').length,1);
});
test('phone and laptop remain distinct and unverified variant names are cleaned',()=>{
  const models=curateCatalog([{id:'1',brand:'Apple',category:'Smartphone',model_name:'Apple iPhone 16 Pro Max 1TB - Carbon Edition'},{id:'2',brand:'Apple',category:'Laptop',model_name:'Apple MacBook Pro 16 M4 Max (128GB/4TB)'}],'gadget');
  assert.equal(models.length,2);
  assert.equal(models.filter(r=>deviceKind(r)==='phones').length,1);
  assert.equal(models.filter(r=>deviceKind(r)==='laptops').length,1);
  assert.ok(models.some(r=>r.model_name==='Apple iPhone 16 Pro Max'));
});
test('incorrect neighboring trim photographs are withheld',()=>{
 const row=curateCatalog([{id:'1',brand:'MV Agusta',model_name:'Brutale 1000 RR Base Spec',thumbnail_url:'https://example.com/989R.jpg',thumbnail_attribution:'CC BY 4.0'}],'bike')[0];
 assert.notEqual(row.thumbnail_url,'https://example.com/989R.jpg');
});
test('unverified special edition has no substitute photo',()=>{
 const row=curateCatalog([{id:'1',brand:'Indian',model_name:'Challenger Elite Base Spec',thumbnail_url:'https://example.com/darkhorse.jpg',thumbnail_attribution:'CC BY 4.0'}],'bike')[0];
 assert.equal(row.thumbnail_url,undefined);
});

test('known different generation, year or special edition images are withheld instead of substituted',()=>{
 for(const [brand,model_name,kind] of [['Bentley','Continental GT Speed','car'],['BMW','M 1000 RR','bike'],['Yamaha','YZF-R1M','bike'],['MV Agusta','Brutale 1000 RR','bike'],['Apple','MacBook Pro 16 M4 Max','gadget']]){
  const row=curateCatalog([{id:'1',brand,model_name: model_name+(kind==='gadget'?'':' Base Spec'),category:kind==='gadget'?'Laptop':undefined,thumbnail_url:'https://example.com/other-model.jpg',thumbnail_attribution:'CC BY 4.0'}],kind)[0];
  assert.equal(row.thumbnail_url,undefined,model_name);assert.equal(row.thumbnail_source,undefined);
 }
});

test('manufacturer destinations identify exact model families, not neighboring trims or brands',()=>{
 assert.match(manufacturerUrl({brand:'Porsche',model_name:'Porsche 911 GT3 RS'}),/911-gt3-rs/);
 assert.equal(manufacturerUrl({brand:'Porsche',model_name:'911 GT3'}),'https://www.porsche.com/');
 assert.match(manufacturerUrl({brand:'Lamborghini',model_name:'Huracán STO'}),/huracan-sto/);
 assert.equal(manufacturerUrl({brand:'Sony',model_name:'iPhone 16 Pro Max'}),'https://www.sony.com/');
 assert.match(manufacturerUrl({brand:'Xiaomi',model_name:'15 Ultra'}),/xiaomi-15-ultra/);
 assert.equal(manufacturerUrl({brand:'Unknown',model_name:'Galaxy S25 Ultra'}),undefined);
 assert.match(curateCatalog([{id:'test1',brand:'Kawasaki',model_name:'Ninja H2R Base Spec'}],'bike')[0].manufacturer_url,/ninja-h2r/);
});
