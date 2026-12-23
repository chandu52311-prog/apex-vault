// Offline, read-only preflight for manually reviewed affiliate exports.
// Does not create tracked links, approve advertisers, publish data, or write to CMS.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {validAffiliateDestination} from '../src/data/affiliateLinks.ts';
import {isMarket} from '../src/data/markets.ts';
const str=x=>typeof x==='string'?x.trim():'';
const key=x=>JSON.stringify([x.productId,x.market,x.program,x.merchant]);
function exactMerchantOffer(row){
 const url=new URL(row.url);
 const sku=str(row.merchantProductId);
 if(!sku)return false;
 if(row.program==='Amazon'){
  const asin=url.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/i)?.[1];
  return !!asin&&asin.toUpperCase()===sku.toUpperCase()&&!!str(url.searchParams.get('tag'));
 }
 if(row.program==='Flipkart')return url.searchParams.get('pid')===sku&&!!str(url.searchParams.get('affid'));
 // Partner redirect destinations must have been independently resolved and reviewed.
 return (row.program==='CJ'||row.program==='Awin')&&row.redirectVerified===true;
}
export function prepareAffiliateImport({catalog,offers},today=new Date().toISOString().slice(0,10)){
 if(!Array.isArray(catalog)||!Array.isArray(offers))throw new Error('Expected catalog and offers arrays');
 const ids=new Set();
 for(const id of catalog){if(!str(id)||ids.has(id))throw new Error('Missing or duplicate catalog ID');ids.add(id)}
 const candidateRows=[],blocked=[],counts={submitted:offers.length,reviewReady:0,blocked:0};
 const duplicates=new Map();
 for(const row of offers){if(row&&typeof row==='object'){const k=key(row);duplicates.set(k,(duplicates.get(k)||0)+1)}}
 offers.forEach((row,index)=>{
  const reasons=[];
  if(!row||typeof row!=='object'||Array.isArray(row)){blocked.push({row:index+1,reasons:['Invalid offer row']});return}
  if(!ids.has(row.productId))reasons.push('Unknown catalog product ID');
  if(!isMarket(row.market)||row.market==='OTHER')reasons.push('Unsupported exact market');
  if(row.approvalStatus!=='approved'||!str(row.approvalReference))reasons.push('Missing advertiser/account approval evidence');
  if(row.exactProductReviewed!==true||!str(row.matchReference))reasons.push('Missing exact model/variant match review');
  if(!validAffiliateDestination(row,row.productId,row.market,today))reasons.push('Invalid destination or review evidence');
  else if(!exactMerchantOffer(row))reasons.push('Missing exact merchant identifier, trackable URL, or reviewed redirect');
  if(duplicates.get(key(row))>1)reasons.push('Duplicate competing product/market/merchant entry');
  if(reasons.length){blocked.push({row:index+1,reasons});return}
  const {productId,market,merchant,url,program,verifiedOn,approvedHost,destinationEvidence}=row;
  candidateRows.push({productId,market,merchant,url,program,verifiedOn,approvedHost,destinationEvidence});
 });
 counts.reviewReady=candidateRows.length;counts.blocked=blocked.length;
 return {status:'manual-review-required-no-publication',counts,candidateRows,blocked};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 if(process.argv.length!==3)throw new Error('Usage: node scripts/prepare-affiliate-import.mjs <private-reviewed-export.json>');
 console.log(JSON.stringify(prepareAffiliateImport(JSON.parse(readFileSync(process.argv[2],'utf8'))),null,2));
}
