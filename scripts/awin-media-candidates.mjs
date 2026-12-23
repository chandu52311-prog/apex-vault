// Private offline candidate extraction from an authorized Awin publisher export.
// No network requests, image downloads, CMS mutations, or automatic approvals.
// Inputs are JSON rows converted from the publisher CSV preserving exact string IDs.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const text=v=>typeof v==='string'?v.trim():'';
const imageFields=['merchant_image_url','alternate_image','alternate_image_two','alternate_image_three','alternate_image_four'];
const recordKey=(a,b)=>JSON.stringify([a,b]);
function trustedImage(value,hosts){
 try{
  const u=new URL(text(value));
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!hosts.includes(u.hostname))return null;
  if(/(?:no[-_]?image|placeholder|default[-_]?image|spacer|logo)(?:[._/-]|$)/i.test(u.pathname))return null;
  return u.href;
 }catch{return null}
}
export function prepareAwinMediaCandidates({rows,mappings}){
 if(!Array.isArray(rows)||!Array.isArray(mappings))throw new Error('Expected publisher rows and reviewed mappings');
 const index=new Map();
 for(const row of rows){
  if(!row||typeof row!=='object')continue;
  const key=recordKey(text(row.merchant_id),text(row.merchant_product_id));
  const entries=index.get(key)??[];entries.push(row);index.set(key,entries);
 }
 const mappingCounts=new Map(),candidates=[],blocked=[];
 for(const map of mappings){const k=recordKey(text(map?.productId),text(map?.market));mappingCounts.set(k,(mappingCounts.get(k)??0)+1);}

 for(const map of mappings){
  const productId=text(map?.productId),merchantId=text(map?.merchantId),sku=text(map?.merchantProductId),market=text(map?.market);
  const key=recordKey(productId,market);
  const matching=index.get(recordKey(merchantId,sku))??[];
  const reasons=[];
  if(!productId||!merchantId||!sku||!/^[A-Z]{2}$/.test(market))reasons.push('Exact catalog, merchant SKU and market required');
  if(mappingCounts.get(key)!==1)reasons.push('Duplicate mapping for catalog item and market');
  if(map?.approvalStatus!=='approved'||!text(map?.approvalReference)||!text(map?.displayRightsReference))reasons.push('Advertiser approval and media display permission evidence required');
  if(map?.exactVariantReviewed!==true||!text(map?.matchReference))reasons.push('Exact regional variant identity not reviewed');
  const hosts=Array.isArray(map?.approvedImageHosts)?map.approvedImageHosts.filter(h=>typeof h==='string'&&/^[a-z0-9][a-z0-9.-]+\.[a-z]{2,}$/i.test(h)): [];
  if(!hosts.length)reasons.push('Reviewed merchant image hosts required');
  if(matching.length!==1)reasons.push('Missing or ambiguous exact merchant product ID');
  if(reasons.length){blocked.push({productId,market,reasons});continue;}
  const row=matching[0],images=[];
  for(const field of imageFields){
   const url=trustedImage(row[field],hosts);
   if(url&&!images.some(i=>i.url===url))images.push({field,url});
  }
  if(!images.length){blocked.push({productId,market,reasons:['No eligible merchant original image links']});continue;}
  candidates.push({productId,market,merchantId,merchantProductId:sku,images,
   status:'candidate-only',verifiedHD:0,verifiedDistinctAngles:0,
   evidence:{approvalReference:map.approvalReference,displayRightsReference:map.displayRightsReference,matchReference:map.matchReference}});
 }
 // Even two different URLs may show the same photo. No approval until independently verified.
 return {status:'private-review-only-no-publication',counts:{mapped:mappings.length,candidates:candidates.length,blocked:blocked.length,approved:0},candidates,blocked};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 try{
  if(process.argv.length!==3)throw new Error('Usage: node scripts/awin-media-candidates.mjs <private-reviewed-publisher-export.json>');
  const report=prepareAwinMediaCandidates(JSON.parse(readFileSync(process.argv[2],'utf8')));
  // Only aggregate diagnostics to stdout; no private URLs, partner IDs or approval references.
  console.log(JSON.stringify({status:report.status,counts:report.counts,candidateImageCounts:report.candidates.map(c=>c.images.length)},null,2));
 }catch{console.error('Awin export could not be processed; check private input structure');process.exitCode=1;}
}
