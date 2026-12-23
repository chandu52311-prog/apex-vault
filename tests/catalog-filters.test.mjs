import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyReferenceFilters,matchesReferenceFilters,referenceOptions} from '../src/lib/catalog-filters.ts';
const parts=[{id:'p1',category:'Brakes',compatible_model_slug:'porsche-911-gt3-rs',media_status:'reference'},{id:'p2',category:'Brakes',compatible_model_slug:'ducati-panigale-v4-r',media_status:'pending'},{id:'p3',category:'Wheels',compatible_model_slug:'porsche-911-gt3-rs',media_status:'partial'}];
test('platform and category require exact matches, not similarity',()=>{
 assert.deepEqual(referenceOptions(parts,'compatible_model_slug'),['ducati-panigale-v4-r','porsche-911-gt3-rs']);
 assert.deepEqual(referenceOptions(parts,'category'),['Brakes','Wheels']);
 assert.deepEqual(parts.filter(p=>matchesReferenceFilters(p,{...emptyReferenceFilters,category:'Brakes',platform:'porsche-911-gt3-rs'})).map(p=>p.id),['p1']);
 assert.equal(matchesReferenceFilters(parts[0],{...emptyReferenceFilters,platform:'porsche-911'}),false);
});
test('photo evidence filters do not trust raw image or gallery counts',()=>{
 const raw={thumbnail_url:'https://example.com/image.jpg',gallery:['a','b','c','d']};
 assert.equal(matchesReferenceFilters(raw,{...emptyReferenceFilters,photography:'approved'}),false);
 assert.equal(matchesReferenceFilters(raw,{...emptyReferenceFilters,photography:'pending'}),true);
 assert.equal(matchesReferenceFilters(parts[2],{...emptyReferenceFilters,photography:'approved'}),true);
 assert.equal(matchesReferenceFilters(parts[0],{...emptyReferenceFilters,photography:'reference'}),true);
 assert.equal(matchesReferenceFilters(parts[0],{...emptyReferenceFilters,photography:'unknown'}),false);
});
