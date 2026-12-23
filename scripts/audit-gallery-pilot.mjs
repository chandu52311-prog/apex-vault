// Read-only, resumable pilot audit. Snapshots are kept OUTSIDE the checkout.
// Usage: node scripts/audit-gallery-pilot.mjs <backup.ndjson> <current.json> <assets.json>
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

export const BACKUP_SHA256 = 'a0d160f43435963a907071f7df2f6b707cc546926d09ade8b365eea23571bba3';
import { PILOT_IDS } from '../src/sanity/lib/pilot-ids.mjs';
export { PILOT_IDS };
export const mediaOnly = new Set(['thumbnail','gallery','colors','image','_id','_rev','_updatedAt','_system']);
export function verifyBackup(bytes) {
  if (createHash('sha256').update(bytes).digest('hex') !== BACKUP_SHA256) throw new Error('Backup checksum mismatch; stop');
  const rows = bytes.toString().trim().split('\n').map(JSON.parse);
  if (rows.length !== 1100 || new Set(rows.map(d=>d._id)).size !== 1100) throw new Error('Invalid backup record count');
  return new Map(rows.map(d=>[d._id,d]));
}
export function changedFields(a,b) {
  return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!isDeepStrictEqual(a[k],b[k]));
}
export function auditPilot(backup, current, assets) {
  const byId = new Map(current.map(d=>[d._id,d]));
  const imageAssets = new Map(assets.map(a=>[a._id,a]));
  return PILOT_IDS.map(id=>{
    const published = byId.get(id), original = backup.get(id);
    if (!published || !original || changedFields(published,original).length) throw new Error('Published baseline differs: '+id);
    const draft = byId.get('drafts.'+id);
    const d = draft ?? published;
    if (changedFields(published,d).some(k=>!mediaOnly.has(k))) throw new Error('Protected field changed: '+id);
    const inventory = [
      {role:'cover',image:d.thumbnail??d.image},
      ...(d.gallery??[]).map(image=>({role:'gallery',image})),
      ...(d.colors??[]).map(c=>({role:'colour',colour:c.name,hex:c.hex,image:c.image}))
    ].map(({image,...role})=>{
      const a = imageAssets.get(image?.asset?._ref);
      return {...role,ref:image?.asset?._ref??null,dimensions:a?.metadata?.dimensions??null,
        mime:a?.mimeType??null,sha1:a?.sha1hash??null,source:a?.source?.url??null,
        credit:a?.creditLine??null,description:a?.description??null,alt:image?.alt??null,
        identityEvidence:image?.identityEvidence??null,identityEvidenceUrl:image?.identityEvidenceUrl??null};
    });
    const cover=inventory[0], gallery=inventory.filter(x=>x.role==='gallery');
    // Structural checks alone NEVER approve identity or visual similarity.
    const isPhoto=x=>Boolean(x?.mime && /^image\/(jpeg|png|webp|avif)$/.test(x.mime));
    const isHD=x=>isPhoto(x)&&Math.max(x.dimensions?.width??0,x.dimensions?.height??0)>=1280&&Math.min(x.dimensions?.width??0,x.dimensions?.height??0)>=720;
    const missing=[];
    if (!isHD(cover)) missing.push('HD photographic cover');
    const distinctGallery= new Set(gallery.filter(x=>isPhoto(x)&&x.ref!==cover.ref).map(x=>x.ref)).size;
    const refs=new Set([cover.ref]), hashes=new Set(cover.sha1?[cover.sha1]:[]);
    let distinctHDGallery=0;
    for(const photo of gallery){
      if(!isHD(photo)||!photo.ref||refs.has(photo.ref)||!photo.sha1||hashes.has(photo.sha1))continue;
      refs.add(photo.ref); hashes.add(photo.sha1); distinctHDGallery++;
    }
    if (distinctHDGallery<4 || distinctHDGallery>5) missing.push('4–5 distinct HD photographic gallery assets (excluding cover; file hash required)');
    if (d._type==='sparePart' && (!d.manufacturerPartNumber || !d.fitmentEvidenceUrl)) missing.push('Manufacturer part number and exact fitment evidence');
    missing.push('Manual exact identity, license, image-byte/perceptual and view verification');
    if (d.colors?.length) missing.push('Manufacturer colour and matching image verification');
    return {id,type:d._type,status:draft?'partial':'blocked',draft:Boolean(draft),protectedFieldsUnchanged:true,
      distinctGallery,distinctHDGallery,missing,inventory};
  });
}
if (process.argv[1] && new URL(import.meta.url).pathname===process.argv[1]) {
  if (process.argv.length!==5) throw new Error('Supply backup, current document snapshot, and asset snapshot');
  const backup=verifyBackup(readFileSync(process.argv[2]));
  const rows=auditPilot(backup,JSON.parse(readFileSync(process.argv[3])),JSON.parse(readFileSync(process.argv[4])));
  const counts={completed:0,partial:rows.filter(r=>r.status==='partial').length,blocked:rows.filter(r=>r.status==='blocked').length};
  console.log(JSON.stringify({backupSha256:BACKUP_SHA256,counts,rows},null,2));
}
