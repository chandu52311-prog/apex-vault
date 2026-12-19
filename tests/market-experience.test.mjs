import assert from 'node:assert/strict';
import {test} from 'node:test';
import {markets} from '../src/data/markets.ts';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){if(specifier==='./markets'&&context.parentURL?.endsWith('/marketExperience.ts'))return next('./markets.ts',context);return next(specifier,context)}});
const {cityList,localeMarket,matchCity,marketPrice,regionalPriority}=await import('../src/data/marketExperience.ts');
test('all supported markets have cities and unique choices',()=>{
 for(const [code] of markets) if(code!=='OTHER')assert.ok(cityList(code).length,code);
 assert.equal(new Set(markets.map(x=>x[0])).size,markets.length);
 assert.equal(matchCity('IN','Bangalore'),'Bengaluru');
 assert.equal(matchCity('GB','Dubai'),'');
 assert.equal(localeMarket('en-IN'),'IN');
 assert.equal(localeMarket('en-GB'),'GB');
 assert.equal(localeMarket('en'),'OTHER');
});
test('official Indian and UK launch prices outrank currency conversions',()=>{
 const id='apple-iphone-17-pro';
 assert.equal(marketPrice(id,'IN').amount,134900);
 assert.equal(marketPrice(id,'GB').amount,1099);
 assert.equal(marketPrice(id,'AE').converted,true);
 assert.equal(marketPrice(id,'AE').currency,'AED');
 assert.equal(marketPrice('made-up-product','IN'),null);
 assert.equal(regionalPriority(id,'Apple','IN','Smartphone'),2);
 assert.equal(regionalPriority('unknown','Ducati','IN','Bike'),1);
 assert.equal(regionalPriority('unknown','Ducati','GB','Bike'),0);
});
test('currency reference works for every market without fake local quote',()=>{
 for(const [code] of markets){const price=marketPrice('bugatti-tourbillon',code);assert.ok(price?.amount>0,code);if(code!=='FR')assert.equal(price.local,false)}
});
