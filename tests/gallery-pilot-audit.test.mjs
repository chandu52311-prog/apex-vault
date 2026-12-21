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
