import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectRelatedProducts,relatedCardData} from '../src/lib/product-detail.ts';
import {readSavedProducts,toggleSavedProduct} from '../src/lib/saved-products.ts';
const current={id:'car-1',brand:'Porsche',model_name:'911',category:'GT',_type:'car',thumbnail_url:'https://example.invalid/one.webp'};
const row=(id,brand,model_name,category='GT',_type='car')=>({id,brand,model_name,category,_type});
test('related list stays in collection and favors same brand/category without duplicates',()=>{
 const list=selectRelatedProducts(current,[row('bike-1','Porsche','Bike','GT','bike'),row('car-1','Porsche','911'),row('clone','Porsche','911'),row('car-2','Ferrari','F8'),row('car-3','Porsche','718'),row('car-4','Porsche','Taycan','EV'),row('dup','Porsche','718')],3);
 assert.deepEqual(list.map(x=>x.id),['car-3','car-4','car-2']);
});
test('related card suppresses shared images and unlicensed images rather than substituting',()=>{
 const license={thumbnail_source:'https://example.invalid/source',thumbnail_license:'https://example.invalid/license',thumbnail_attribution:'Credit'};
 const cards=relatedCardData(current,[{...row('a','Porsche','718'),...license,thumbnail_url:current.thumbnail_url},{...row('b','Porsche','Taycan'),...license,thumbnail_url:'https://example.invalid/two.webp'},{...row('c','Ferrari','F8'),...license,thumbnail_url:'https://example.invalid/two.webp'},{...row('d','Ferrari','F40'),thumbnail_url:'https://example.invalid/unlicensed.webp'}]);
 assert.deepEqual(cards.map(c=>c.image),[null,'https://example.invalid/two.webp',null,null]);
});
test('wishlist preserves existing data, removes duplicates and toggles exact IDs',()=>{
 assert.deepEqual(readSavedProducts('["x","x",null,"","y"]'),['x','y']);
 assert.deepEqual(readSavedProducts('{'),[]);
 assert.deepEqual(toggleSavedProduct(['x','y'],'x'),['y']);
 assert.deepEqual(toggleSavedProduct(['x'],'z'),['x','z']);
});
