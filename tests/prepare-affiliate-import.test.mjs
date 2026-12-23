import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareAffiliateImport} from '../scripts/prepare-affiliate-import.mjs';
const row={productId:'fixture',market:'IN',merchant:'Fixture Amazon',program:'Amazon',url:'https://www.amazon.in/dp/B000000001?tag=fixture-21',merchantProductId:'B000000001',approvedHost:'www.amazon.in',destinationEvidence:'https://example.invalid/review',verifiedOn:'2026-12-22',approvalStatus:'approved',approvalReference:'fixture approval',exactProductReviewed:true,matchReference:'fixture exact variant'};
const run=offers=>prepareAffiliateImport({catalog:['fixture'],offers},'2026-12-23');
test('only explicitly reviewed exact offers become private candidates',()=>{
 const result=run([row]);assert.equal(result.counts.reviewReady,1);
 assert.equal(result.status,'manual-review-required-no-publication');
 assert.equal(result.candidateRows[0].productId,'fixture');
 assert.equal('approvalReference' in result.candidateRows[0],false);
});
test('unapproved, search fallback, wrong ASIN, untracked, unknown product and duplicates block',()=>{
 for(const bad of [{...row,approvalStatus:'pending'},{...row,exactProductReviewed:false},{...row,url:'https://www.amazon.in/s?k=fixture&tag=fixture-21'},{...row,merchantProductId:'B000000002'},{...row,url:'https://www.amazon.in/dp/B000000001'},{...row,productId:'unknown'},{...row,market:'US'}]){
  assert.equal(run([bad]).counts.blocked,1);assert.equal(run([bad]).candidateRows.length,0);
 }
 assert.equal(run([row,row]).counts.blocked,2);
});
test('empty export, invalid rows, unreviewed CJ redirects and wrong Flipkart PID fail closed',()=>{
 assert.equal(run([]).counts.reviewReady,0);
 assert.equal(run([null]).counts.blocked,1);
 assert.equal(run([{...row,program:'CJ',url:'https://example.invalid/redirect',approvedHost:'example.invalid'}]).counts.blocked,1);
 assert.equal(run([{...row,program:'Flipkart',url:'https://www.flipkart.com/fixture?pid=OTHER&affid=fixture',approvedHost:'www.flipkart.com'}]).counts.blocked,1);
 assert.throws(()=>prepareAffiliateImport({catalog:['fixture','fixture'],offers:[]}));
});
