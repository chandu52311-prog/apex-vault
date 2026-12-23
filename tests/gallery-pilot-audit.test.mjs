import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditPilot, verifyBackup, PILOT_IDS } from '../scripts/audit-gallery-pilot.mjs';

const baseline=()=>PILOT_IDS.map(_id=>({_id,_type:_id.startsWith('part')?'sparePart':'car',price_inr:1}));
const map=rows=>new Map(rows.map(x=>[x._id,x]));
test('invalid backup fails closed',()=>assert.throws(()=>verifyBackup(Buffer.from('invalid')), /checksum/));
test('restored pilot stays blocked without evidence',()=>{
  const rows=baseline();
  assert.ok(auditPilot(map(rows),rows,[]).every(x=>x.status==='blocked'));
});
test('draft photo counts do not imply completion',()=>{
  const rows=baseline();
  const draft={...rows[0],_id:'drafts.'+rows[0]._id,thumbnail:{asset:{_ref:'cover'}}};
  const audit=auditPilot(map(rows),[...rows,draft],[]);
  assert.equal(audit[0].status,'partial');
  assert.ok(audit[0].missing.includes('Manual exact identity, license, image-byte/perceptual and view verification'));
});
test('published changes or protected draft field changes abort audit',()=>{
  const rows=baseline();
  assert.throws(()=>auditPilot(map(rows),[{...rows[0],price_inr:2},...rows.slice(1)],[]),/Published baseline differs/);
  assert.throws(()=>auditPilot(map(rows),[...rows,{...rows[0],_id:'drafts.'+rows[0]._id,price_inr:2}],[]),/Protected field changed/);
});


test('narrow images, missing hashes and repeated bytes do not count as distinct HD angles',()=>{
 const rows=baseline(), image=ref=>({asset:{_ref:ref}});
 const draft={...rows[0],_id:'drafts.'+rows[0]._id,thumbnail:image('cover'),gallery:['a','b','c','d','e','f'].map(image)};
 const asset=(id,sha1,width=1600,height=900)=>({_id:id,sha1hash:sha1,mimeType:'image/jpeg',metadata:{dimensions:{width,height}}});
 const assets=[asset('cover','same',2000,300),asset('a','same'),asset('b','b'),asset('c','b'),asset('d','d',1800,400),asset('e',null),asset('f','f')];
 const result=auditPilot(map(rows),[...rows,draft],assets)[0];
 assert.equal(result.distinctGallery,6);
 assert.equal(result.distinctHDGallery,2);
 assert.ok(result.missing.includes('HD photographic cover'));
 assert.ok(result.missing.some(x=>x.includes('distinct HD photographic')));
 assert.equal(result.status,'partial');
});
