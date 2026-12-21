import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchFlipkartMediaCandidates} from '../scripts/flipkart-media-candidates.mjs';
const env={FLIPKART_AFFILIATE_ID:'test',FLIPKART_AFFILIATE_TOKEN:'fixture'};
const productId='MOBTEST123456789';
test('Flipkart exact ID and largest image, resolution variants are not gallery angles',async()=>{
 const fake=async()=>new Response(JSON.stringify({productBaseInfoV1:{productId,imageUrls:{'800x800':'https://img.fkcdn.com/test-800.jpg','200x200':'https://img.fkcdn.com/test-200.jpg'}}}));
 const result=await fetchFlipkartMediaCandidates(productId,env,fake);
 assert.equal(result.cardImage.size,'800x800');assert.equal(result.maximumDistinctAngles,1);
});
test('unconfigured or mismatched product fails closed',async()=>{
 await assert.rejects(fetchFlipkartMediaCandidates(productId,{},()=>{throw new Error('unexpected request')}),/configuration/);
 await assert.rejects(fetchFlipkartMediaCandidates(productId,env,async()=>new Response(JSON.stringify({productBaseInfoV1:{productId:'OTHER'}}))),/Exact Flipkart/);
});
