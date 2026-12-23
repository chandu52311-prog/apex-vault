import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildReviewQueue} from '../scripts/prepare-review-queue.mjs';
import {PILOT_IDS} from '../src/sanity/lib/pilot-ids.mjs';
const pilot=PILOT_IDS.map(id=>({_id:id,_type:id.startsWith('part-')?'sparePart':id.split('-')[0],brand:'Test'}));
const rest=[{_id:'part-other',_type:'sparePart',name:'Fixture component'},{_id:'car-b',_type:'car',gallery:[{asset:{_ref:'cover'}},{asset:{_ref:'other'}},{asset:{_ref:'other'}}],thumbnail:{asset:{_ref:'cover'}}},{_id:'car-a',_type:'car'}];
const map=rows=>new Map(rows.map(doc=>[doc._id,doc]));
test('review batches are deterministic, pilot first and locked',()=>{
 const q=buildReviewQueue(map([...rest,...pilot]),2);
 assert.deepEqual(q.counts,{pilot:10,queued:3,approved:0});
 assert.deepEqual(q.batches.map(b=>b.items.map(i=>i.id)),[['car-a','car-b'],['part-other']]);
 assert.ok(q.batches.every(b=>b.status==='locked-until-pilot-passes'));
 assert.ok(q.pilot.every(p=>p.status==='pilot-pending'));
 assert.deepEqual(q,buildReviewQueue(map([...pilot,...rest].reverse()),2));
});
test('queue flags asset duplicates and missing exact part fitment without approving anything',()=>{
 const q=buildReviewQueue(map([...pilot,...rest]));
 const items=q.batches.flatMap(b=>b.items);
 assert.ok(items.find(i=>i.id==='car-b').structuralGaps.includes('fewer than four distinct additional asset references'));
 assert.ok(items.find(i=>i.id==='part-other').structuralGaps.includes('manufacturer part number missing'));
 assert.ok(items.find(i=>i.id==='part-other').structuralGaps.includes('fitment evidence URL missing'));
 assert.ok(items.every(i=>i.status==='queued-not-reviewed'));
 assert.throws(()=>buildReviewQueue(map(rest)),/Pilot identity missing/);
 assert.throws(()=>buildReviewQueue(map(pilot),0),/Batch size/);
});
