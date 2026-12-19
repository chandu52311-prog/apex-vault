import assert from 'node:assert/strict';
import {test} from 'node:test';
import {markets,dealerLink,configurationLink} from '../src/data/markets.ts';
import {collectorModels} from '../src/data/collectorModels.ts';
import {affiliateFor,amazonIndiaSearch} from '../src/data/affiliateLinks.ts';
import {verifiedVehicleMedia} from '../src/data/vehicleMedia.ts';
test('market choices are unique and both US/India Ducati leads route to real country-specific pages',()=>{
 assert.equal(new Set(markets.map(m=>m[0])).size,markets.length);
 assert.match(dealerLink('Ducati','US').url,/\/us\/en\/test-ride$/);
 assert.match(dealerLink('Ducati','IN').url,/\/in\/en\/dealers$/);
 assert.match(configurationLink('Porsche'),/^https:\/\//);
});
test('collector references are individually sourced and not falsely in stock',()=>{
 assert.equal(new Set(collectorModels.map(m=>m.id)).size,collectorModels.length);
 for(const m of collectorModels){assert.match(m.source_url,/^https:\/\//);assert.equal(m.reference_only,true);assert.equal(m.availability,'not_listed');assert.ok(m.description.length>100);}
});
test('no invented affiliate links or 360 media',()=>{
 assert.deepEqual(affiliateFor('bugatti-tourbillon','US'),[]);
 assert.deepEqual(verifiedVehicleMedia('bugatti-tourbillon'),[]);
});

test('Amazon India tagged search only applies to India-market gadgets',()=>{
 const base={brand:'Apple',model:'Apple iPhone 17 Pro',kind:'gadget',market:'IN'};
 const url=new URL(amazonIndiaSearch(base));
 assert.equal(url.origin,'https://www.amazon.in');
 assert.equal(url.pathname,'/s');
 assert.equal(url.searchParams.get('tag'),'apexvault-21');
 assert.equal(url.searchParams.get('k'),'Apple iPhone 17 Pro');
 assert.equal(amazonIndiaSearch({...base,market:'US'}),null);
 assert.equal(amazonIndiaSearch({...base,kind:'car'}),null);
 assert.equal(amazonIndiaSearch({...base,kind:'sparePart'}),null);
 assert.equal(amazonIndiaSearch({...base,collector:true}),null);
});
