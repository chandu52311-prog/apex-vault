import assert from 'node:assert/strict';
import {test} from 'node:test';
import {markets,dealerLink,configurationLink} from '../src/data/markets.ts';
import {collectorModels} from '../src/data/collectorModels.ts';
import {affiliateFor} from '../src/data/affiliateLinks.ts';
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
