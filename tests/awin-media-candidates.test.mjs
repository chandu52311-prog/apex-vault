import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareAwinMediaCandidates} from '../scripts/awin-media-candidates.mjs';
const mapping={productId:'test',merchantId:'123',merchantProductId:'00SKU',market:'IN',approvalStatus:'approved',approvalReference:'fixture',displayRightsReference:'fixture',exactVariantReviewed:true,matchReference:'fixture',approvedImageHosts:['images.example.com']};
const row={merchant_id:'123',merchant_product_id:'00SKU',merchant_image_url:'https://images.example.com/front.jpg',alternate_image:'https://images.example.com/back.jpg',alternate_image_two:'https://images.example.com/front.jpg',alternate_image_three:'https://images.example.com/side.jpg',awin_image_url:'https://images.example.com/thumb.jpg'};
test('exact authorized merchant mapping returns only original and alternate image candidates',()=>{
 const r=prepareAwinMediaCandidates({rows:[row],mappings:[mapping]});
 assert.equal(r.counts.candidates,1);
 assert.equal(r.counts.approved,0);
 assert.equal(r.candidates[0].images.length,3);
 assert.equal(r.candidates[0].verifiedDistinctAngles,0);
 assert.equal(r.candidates[0].verifiedHD,0);
});
test('missing permission or different SKU/merchant never yields candidates',()=>{
 for(const m of [{...mapping,approvalStatus:'pending'},{...mapping,displayRightsReference:''},{...mapping,exactVariantReviewed:false},{...mapping,merchantProductId:'SKU'},{...mapping,merchantId:'124'}]){
  assert.equal(prepareAwinMediaCandidates({rows:[row],mappings:[m]}).counts.candidates,0);
 }
});
test('duplicate source rows are ambiguous and unsafe links, placeholder, and cached thumbnail ignored',()=>{
 assert.equal(prepareAwinMediaCandidates({rows:[row,row],mappings:[mapping]}).counts.candidates,0);
 const suspicious={...row,merchant_image_url:'https://images.example.com/noimage.png',alternate_image:'https://images.example.com.evil.test/a.jpg',alternate_image_two:'http://images.example.com/a.jpg',alternate_image_three:'https://login@images.example.com/legit.jpg'};
 assert.equal(prepareAwinMediaCandidates({rows:[suspicious],mappings:[mapping]}).counts.candidates,0);
});
test('competing mappings both fail closed',()=>{const r=prepareAwinMediaCandidates({rows:[row],mappings:[mapping,mapping]});assert.equal(r.counts.candidates,0);assert.equal(r.counts.blocked,2);});
