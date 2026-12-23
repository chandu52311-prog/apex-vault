import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validAffiliateDestination,affiliateFor} from '../src/data/affiliateLinks.ts';
const fixture={productId:'fixture',market:'GB',merchant:'Fixture seller',program:'Amazon',url:'https://www.amazon.co.uk/dp/FIXTURE',approvedHost:'www.amazon.co.uk',destinationEvidence:'https://example.invalid/review',verifiedOn:'2026-12-20'};
const valid=(link,product='fixture',market='GB')=>validAffiliateDestination(link,product,market,'2026-12-23');
test('affiliate registry rejects wrong products, countries and malformed destinations',()=>{
 assert.equal(valid(fixture),true);
 assert.equal(valid(fixture,'different'),false);
 assert.equal(valid(fixture,'fixture','IN'),false);
 assert.equal(valid({...fixture,url:'https://www.amazon.in/dp/FIXTURE',approvedHost:'www.amazon.in'}),false);
 assert.equal(valid({...fixture,url:'https://www.amazon.co.uk.evil.invalid/dp/FIXTURE',approvedHost:'www.amazon.co.uk.evil.invalid'}),false);
 assert.equal(valid({...fixture,url:'https://user:pass@www.amazon.co.uk/dp/FIXTURE'}),false);
 assert.equal(valid({...fixture,url:'http://www.amazon.co.uk/dp/FIXTURE'}),false);
 assert.equal(valid({...fixture,verifiedOn:'2027-01-01'}),false);
 assert.equal(valid({...fixture,verifiedOn:'2026-02-30'}),false);
 assert.equal(valid({...fixture,destinationEvidence:''}),false);
});
test('Flipkart fixture must be India and empty registry never invents checkout links',()=>{
 const flip={...fixture,program:'Flipkart',market:'IN',url:'https://www.flipkart.com/fixture',approvedHost:'www.flipkart.com'};
 assert.equal(valid(flip,'fixture','IN'),true);
 assert.equal(valid({...flip,market:'GB'}),false);
 assert.deepEqual(affiliateFor('fixture','IN'),[]);
});
