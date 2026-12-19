import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curateCatalog, deviceKind } from '../src/sanity/lib/quality.ts';
test('synthetic car variants collapse and fake prices are withheld',()=>{
  const cars=curateCatalog(['Base Spec','Track Edition','Carbon Package'].map((suffix,i)=>({id:String(i),brand:'Porsche',model_name:'Porsche 911 GT3 RS '+suffix,_type:'car',base_price_inr:123,thumbnail_url:'https://fake.example/photo',thumbnail_attribution:'Generated image'})), 'car');
  assert.equal(cars.length,1);
  assert.equal(cars[0].model_name,'Porsche 911 GT3 RS');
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
