// Only media with an explicit, asset-bound review and a license permitting
// permanent hosting and commercial galleries may enter the shared product gallery.
// Amazon/Flipkart API images are deliberately excluded from this storage path.
type Row = Record<string, unknown>;
export type MediaSourceKind = 'manufacturer' | 'authorized-distributor' | 'open-licensed-photographer';
export type OfficialPhoto = {sourceKind:MediaSourceKind;url:string; assetId:string; width:number; height:number; view:string; finish:string; credit:string; sourceUrl:string; licenseUrl:string; sha256:string; perceptualHash:string};
const clean=(v:unknown)=>typeof v==='string'?v.trim():'';
function https(v:unknown) {
  try { const u=new URL(clean(v)); return u.protocol==='https:'&&!u.username&&!u.password&&!u.port; } catch {return false;}
}
// Wikimedia is a permitted fallback only when the individual file has a
// commercial-use license, source attribution, and exact identity review.
// NC, ND, arbitrary license URLs, and search-engine previews never qualify.
export function eligibleMediaSource(sourceKind:unknown,sourceUrl:unknown,licenseUrl:unknown): sourceKind is MediaSourceKind {
  if(!https(sourceUrl)||!https(licenseUrl))return false;
  if(sourceKind==='manufacturer'||sourceKind==='authorized-distributor')return true;
  if(sourceKind!=='open-licensed-photographer')return false;
  const source=new URL(clean(sourceUrl)),license=new URL(clean(licenseUrl));
  if(source.hostname!=='commons.wikimedia.org'||!/^\/wiki\/File:/i.test(source.pathname))return false;
  if(license.hostname!=='creativecommons.org'||license.search||license.hash)return false;
  return /^\/(?:licenses\/(?:by|by-sa)\/(?:2\.0|2\.5|3\.0|4\.0)|publicdomain\/zero\/1\.0)\/?$/.test(license.pathname);
}
export function galleryIdentity(row:Row) {
  const specs= row.specs && typeof row.specs==='object' ? row.specs as Row : {};
  return JSON.stringify([clean(row._id).replace(/^drafts\./,''),row._type,row.brand??'',row.model_name??row.name??'',row.year??'',row.category??'',specs.storage??'',specs.memory??'',row.manufacturerPartNumber??'',row.fitment??'',row.compatible_model_slug??'',row.trim??'',row.variant??'',row.region??'',row.sku??'',specs.processor??'',specs.engine??'',row.fitmentEvidenceUrl??'']);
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
      !eligibleMediaSource(m.sourceKind,m.sourceUrl,m.licenseUrl)||m.reuseScope!=='commercial-gallery-hosting'||
      !https(m.sourceUrl)||!https(m.licenseUrl)||!https(m.identityEvidenceUrl)||!clean(m.identityEvidence)||!clean(m.credit)||
      !clean(m.viewLabel)||!clean(m.finishName)||!/^([a-f0-9]{64})$/.test(clean(m.sha256))||!/^([a-f0-9]{16})$/.test(clean(m.perceptualHash))) continue;
    if(!https(m.url)||new URL(clean(m.url)).hostname!=='cdn.sanity.io'||!/^image-(?:[a-f0-9]+)-\d+x\d+-[a-z0-9]+$/.test(clean(m.assetId))||
      !/^image\/(jpeg|png|webp|avif)$/.test(clean(m.mime)))continue;
    const assetMatch=clean(m.assetId).match(/^image-([a-f0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/);
    if(!assetMatch)continue;
    const [,hash,assetWidth,assetHeight,format]=assetMatch;
    const nativeUrl=new URL(clean(m.url));
    // Only the actual native asset, not another CDN image or a transformed/upscaled URL.
    if(nativeUrl.port||nativeUrl.search||nativeUrl.hash||!/^\/images\/[a-z0-9]+\/[a-z0-9_-]+\/[^/]+$/i.test(nativeUrl.pathname)||
       nativeUrl.pathname.split('/').pop()!==hash+'-'+assetWidth+'x'+assetHeight+'.'+format)continue;
    const width=typeof m.width==='number'?m.width:0,height=typeof m.height==='number'?m.height:0;
    if(width!==Number(assetWidth)||height!==Number(assetHeight)||!Number.isInteger(width)||!Number.isInteger(height)||Math.max(width,height)<1280||Math.min(width,height)<720)continue;
    // Distinct angle labels per exact finish, and no repeated or near-identical files globally.
    const photo:OfficialPhoto={sourceKind:m.sourceKind,url:clean(m.url),assetId:clean(m.assetId),width,height,view:clean(m.viewLabel),finish:clean(m.finishName),credit:clean(m.credit),sourceUrl:clean(m.sourceUrl),licenseUrl:clean(m.licenseUrl),sha256:clean(m.sha256),perceptualHash:clean(m.perceptualHash)};
    if(out.some(p=>p.assetId===photo.assetId||p.url===photo.url||p.sha256===photo.sha256||distance(p.perceptualHash,photo.perceptualHash)<=5||(p.finish.toLowerCase()===photo.finish.toLowerCase()&&p.view.toLowerCase()===photo.view.toLowerCase())))continue;
    out.push(photo);
  }
  return out;
}

// One verified cover + four additional distinct same-finish views, not a raw
// array length or a count across different colour variants.
export function galleryCoverage(photos:OfficialPhoto[],coverAssetId:unknown) {
  const cover=photos.find(photo=>photo.assetId===coverAssetId);
  const views=cover?photos.filter(photo=>photo.finish.toLowerCase()===cover.finish.toLowerCase()).length:0;
  return {approvedPhotos:photos.length,coverVerified:Boolean(cover),sameFinishViews:views,complete:Boolean(cover&&views>=5)};
}
export function applyOfficialMedia(raw:Row,normalized:Row,detail=false):Row {
  const cover=raw.official_cover&&typeof raw.official_cover==='object'?raw.official_cover as Row:{};
  const photos=officialGallery({...raw,reference_only:normalized.reference_only,official_media:[cover,...(Array.isArray(raw.official_angles)?raw.official_angles:[])]});
  const coverage=galleryCoverage(photos,cover.assetId);
  // Never serialize unreviewed raw gallery or synthetic swatches to client.
  const safe={...normalized};
  delete safe.official_cover;delete safe.official_angles;delete safe.official_media;
  delete safe.official_photos;
  safe.gallery=[];safe.gallery_attributions=[];safe.colors=[];
  if(photos.length) {
    const first=photos[0];
    return {...safe,thumbnail_url:first.url,image_url:first.url,thumbnail_attribution:first.credit,thumbnail_source:first.sourceUrl,thumbnail_license:first.licenseUrl,
      media_status:coverage.complete?'complete':'partial',media_origin:photos.every(p=>p.sourceKind!=='open-licensed-photographer')?'manufacturer':'licensed-independent',official_photo_count:photos.length,media_coverage:coverage,...(detail?{official_photos:photos}:{})};
  }
  // Only explicit source + licence metadata can retain a model-reference
  // cover. A legacy alt string that mentions CC is not sufficient.
  if(!https(safe.thumbnail_source)||!https(safe.thumbnail_license)||!clean(safe.thumbnail_attribution)){
    delete safe.thumbnail_url;delete safe.image_url;delete safe.thumbnail_attribution;delete safe.thumbnail_source;delete safe.thumbnail_license;delete safe.image_attribution;
  }
  return {...safe,media_status:safe.thumbnail_url?'reference':'pending',official_photo_count:0,media_coverage:coverage};
}
