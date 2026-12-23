import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchAmazonMediaCandidates} from '../scripts/amazon-media-candidates.mjs';
const env={AMAZON_CREATORS_CREDENTIAL_VERSION:'3.2',AMAZON_CREATORS_CLIENT_ID:'fixture',AMAZON_CREATORS_CLIENT_SECRET:'fixture',AMAZON_ASSOCIATE_TAG:'sample-21'};
const asin='B012345678';
test('missing config and keyword requests fail before network',async()=>{
 const request=()=>{throw new Error('unexpected request')};
 await assert.rejects(fetchAmazonMediaCandidates(asin,{},request),/configuration missing/);
 await assert.rejects(fetchAmazonMediaCandidates('iPhone',env,request),/exact child ASIN/);
});
test('exact ASIN response and distinct native URLs only, candidate status',async()=>{
 const photo={large:{url:'https://m.media-amazon.com/images/I/test.jpg',width:1500,height:900}};
 const calls=[];
 const request=async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify(calls.length===1?{access_token:'fixture'}:{itemsResult:{items:[{asin,detailPageURL:'https://www.amazon.in/dp/'+asin+'?tag=sample-21',images:{primary:photo,variants:[photo]}}]}}));};
 const result=await fetchAmazonMediaCandidates(asin,env,request);
 assert.equal(result.images.length,1);
 assert.equal(result.status,'candidate-only');
 assert.equal(calls[0].url,'https://api.amazon.co.uk/auth/o2/token');
 assert.equal(JSON.parse(calls[1].options.body).itemIds[0],asin);
});
