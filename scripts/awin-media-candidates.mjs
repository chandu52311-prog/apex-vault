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
// Publisher CSVs use quoted fields (commas, embedded line breaks, escaped quotes).
export function parseAwinPublisherCsv(csv){
 const rows=[];let row=[],field='',quoted=false,closed=false;
 const pushField=()=>{row.push(field);field='';closed=false;};
 const pushRow=()=>{pushField();if(row.some(v=>v!==''))rows.push(row);row=[];};
 for(let i=0;i<csv.length;i++){
  const c=csv[i];if(i===0&&c==='\uFEFF')continue;
  if(quoted){if(c==='"'){if(csv[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
  if(c===','){pushField();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&csv[i+1]==='\n')i++;pushRow();continue;}
  if(closed)throw new Error('Invalid text after CSV quoted field');
  if(c==='"'){if(field!=='')throw new Error('Unexpected CSV quote');quoted=true;continue;}
  field+=c;
 }
 if(quoted)throw new Error('Unterminated CSV quote');
 if(field!==''||row.length||closed)pushRow();
 const header=rows.shift();
 if(!header||new Set(header).size!==header.length||!header.includes('merchant_id')||!header.includes('merchant_product_id'))throw new Error('Missing or duplicate Awin publisher columns');
 return rows.map(cols=>{if(cols.length!==header.length)throw new Error('Inconsistent CSV column count');return Object.fromEntries(header.map((key,i)=>[key,cols[i]]));});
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
  if(![3,4].includes(process.argv.length))throw new Error('Supply JSON export or publisher CSV and private mappings JSON');
  const input=process.argv.length===4?{rows:parseAwinPublisherCsv(readFileSync(process.argv[2],'utf8')),mappings:JSON.parse(readFileSync(process.argv[3],'utf8'))}:JSON.parse(readFileSync(process.argv[2],'utf8'));
  const report=prepareAwinMediaCandidates(input);
  // Only aggregate diagnostics to stdout; no private URLs, partner IDs or approval references.
  console.log(JSON.stringify({status:report.status,counts:report.counts,candidateImageCounts:report.candidates.map(c=>c.images.length)},null,2));
 }catch{console.error('Awin export could not be processed; check private input structure');process.exitCode=1;}
}
