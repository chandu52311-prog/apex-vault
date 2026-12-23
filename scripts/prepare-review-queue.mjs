// Private offline queue. Never writes to Sanity. Keep generated manifests outside Git.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {verifyBackup,PILOT_IDS} from './audit-gallery-pilot.mjs';
const typeOrder=['car','bike','gadget','sparePart'];
const text=value=>typeof value==='string'?value.trim():'';
export function buildReviewQueue(backup,batchSize=25){
 if(!Number.isInteger(batchSize)||batchSize<1||batchSize>100)throw new Error('Batch size must be an integer between 1 and 100');
 const pilot=new Set(PILOT_IDS),rows=[...backup.values()].filter(doc=>typeOrder.includes(doc._type));
 const ids=new Set(rows.map(doc=>doc._id));
 if(ids.size!==rows.length)throw new Error('Duplicate document ID');
 if(PILOT_IDS.some(id=>!ids.has(id)))throw new Error('Pilot identity missing from input');
 const task=doc=>{
  const cover=doc.thumbnail?.asset?._ref??doc.image?.asset?._ref??null;
  const distinctAngles=new Set((Array.isArray(doc.gallery)?doc.gallery:[]).map(image=>image?.asset?._ref).filter(ref=>ref&&ref!==cover)).size;
  const required=['exact manufacturer/model/year/trim/region or SKU','official specification and regional price/availability evidence','commercial-reuse permission and image-byte/visual review'];
  const gaps=[];
  if(!text(doc.brand))gaps.push('manufacturer not recorded');
  if(!cover)gaps.push('no cover reference');
  if(distinctAngles<4)gaps.push('fewer than four distinct additional asset references');
  if(doc._type==='sparePart'){
   required.push('exact manufacturer part number and published vehicle/year fitment evidence');
   if(!text(doc.manufacturerPartNumber))gaps.push('manufacturer part number missing');
   if(!text(doc.fitmentEvidenceUrl))gaps.push('fitment evidence URL missing');
  }
  return {id:doc._id,type:doc._type,identityAsRecorded:text(doc.model_name)||text(doc.name),status:pilot.has(doc._id)?'pilot-pending':'queued-not-reviewed',requiredEvidence:required,structuralGaps:gaps};
 };
 const pending=rows.filter(doc=>!pilot.has(doc._id)).sort((a,b)=>typeOrder.indexOf(a._type)-typeOrder.indexOf(b._type)||a._id.localeCompare(b._id)).map(task);
 const batches=[];
 for(let i=0;i<pending.length;i+=batchSize)batches.push({batch:i/batchSize+1,status:'locked-until-pilot-passes',items:pending.slice(i,i+batchSize)});
 return {status:'planning-only-no-approvals',pilot:PILOT_IDS.map(id=>task(backup.get(id))),counts:{pilot:PILOT_IDS.length,queued:pending.length,approved:0},batches};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 if(process.argv.length<3||process.argv.length>4)throw new Error('Usage: node scripts/prepare-review-queue.mjs <verified-backup.ndjson> [batch-size]');
 const backup=verifyBackup(readFileSync(process.argv[2]));
 console.log(JSON.stringify(buildReviewQueue(backup,process.argv[3]===undefined?25:Number(process.argv[3])),null,2));
}
