import {test} from 'node:test';
import assert from 'node:assert/strict';
import {manufacturerModelProfile} from '../src/data/manufacturerModelProfiles.ts';
test('seven exact model profiles have scoped manufacturer evidence',()=>{
 const cases=[['car','Lamborghini','Huracán STO'],['car','McLaren','750S Coupe'],['bike','Aprilia','RSV4 Factory 1100'],['bike','Kawasaki','Ninja H2R'],['gadget','Sony','Xperia 1 VI'],['gadget','Xiaomi','15 Ultra'],['gadget','Vivo','X200 Pro']];
 for(const [_type,brand,model_name] of cases){ const p=manufacturerModelProfile({_type,brand,model_name});assert.ok(p);assert.ok(p.scope);assert.ok(p.source.startsWith('https://'));assert.equal(p.specs.length,3); }
});
test('never substitute neighbouring trim or unrelated category',()=>{
 for(const row of [{_type:'car',brand:'McLaren',model_name:'750S Spider'},{_type:'bike',brand:'Kawasaki',model_name:'Ninja H2'},{_type:'gadget',brand:'Vivo',model_name:'X200'},{_type:'sparePart',brand:'Xiaomi',model_name:'15 Ultra'},{_type:'gadget',brand:'Sony',model_name:'Xperia 1 VI Creator'}])assert.equal(manufacturerModelProfile(row),null);
});
