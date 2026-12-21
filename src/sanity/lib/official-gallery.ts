// Only media with an explicit, asset-bound review and a license permitting
// permanent hosting and commercial galleries may enter the shared product gallery.
// Amazon/Flipkart API images are deliberately excluded from this storage path.
type Row = Record<string, unknown>;
export type OfficialPhoto = {url:string; assetId:string; width:number; height:number; view:string; finish:string; credit:string; sourceUrl:string; licenseUrl:string; sha256:string; perceptualHash:string};
const clean=(v:unknown)=>typeof v==='string'?v.trim():'';
function https(v:unknown) {
  try { const u=new URL(clean(v)); return u.protocol==='https:'&&!u.username&&!u.password; } catch {return false;}
}
export function galleryIdentity(row:Row) {
  const specs= row.specs && typeof row.specs==='object' ? row.specs as Row : {};
  return JSON.stringify([row._id,row._type,row.brand??'',row.model_name??row.name??'',row.year??'',row.category??'',specs.storage??'',specs.memory??'',row.manufacturerPartNumber??'',row.fitment??'',row.compatible_model_slug??'']);
}
function distance(a:string,b:string) {
  let n=BigInt('0x'+a)^BigInt('0x'+b),d=0;
  while(n){n&=n-BigInt(1);d++;}
  return d;
}
export function officialGallery(row:Row): OfficialPhoto[] {
  if(row.reference_only || !row._id || !clean(row.brand) || !clean(row.model_name??row.name)) return [];
  if(row._type==='sparePart'&&(!clean(row.manufacturerPartNumber)||!https(row.fitmentEvidenceUrl)||!clean(row.fitment))) return [];
  const candidates = Array.isArray(row.official_media)?row.official_media:[];
  const out:OfficialPhoto[]=[];
  const identity=galleryIdentity(row);
  for(const raw of candidates){
    if(!raw||typeof raw!=='object')continue;
    const m=raw as Row;
    if(m.reviewStatus!=='approved'||m.reviewedIdentity!==identity||m.reviewedAssetId!==m.assetId ||
      !['manufacturer','authorized-distributor'].includes(clean(m.sourceKind))||m.reuseScope!=='commercial-gallery-hosting'||
      !https(m.sourceUrl)||!https(m.licenseUrl)||!https(m.identityEvidenceUrl)||!clean(m.identityEvidence)||!clean(m.credit)||
      !clean(m.viewLabel)||!clean(m.finishName)||!/^([a-f0-9]{64})$/.test(clean(m.sha256))||!/^([a-f0-9]{16})$/.test(clean(m.perceptualHash))) continue;
    if(!https(m.url)||new URL(clean(m.url)).hostname!=='cdn.sanity.io'||!/^image-(?:[a-f0-9]+)-\d+x\d+-[a-z0-9]+$/.test(clean(m.assetId))||
      !/^image\/(jpeg|png|webp|avif)$/.test(clean(m.mime)))continue;
    const width=typeof m.width==='number'?m.width:0,height=typeof m.height==='number'?m.height:0;
    if(!Number.isInteger(width)||!Number.isInteger(height)||Math.max(width,height)<1280||Math.min(width,height)<720)continue;
    // Distinct angle labels per exact finish, and no repeated or near-identical files globally.
    const photo={url:clean(m.url),assetId:clean(m.assetId),width,height,view:clean(m.viewLabel),finish:clean(m.finishName),credit:clean(m.credit),sourceUrl:clean(m.sourceUrl),licenseUrl:clean(m.licenseUrl),sha256:clean(m.sha256),perceptualHash:clean(m.perceptualHash)};
    if(out.some(p=>p.assetId===photo.assetId||p.url===photo.url||p.sha256===photo.sha256||distance(p.perceptualHash,photo.perceptualHash)<=5||(p.finish===photo.finish&&p.view.toLowerCase()===photo.view.toLowerCase())))continue;
    out.push(photo);
  }
  return out;
}
