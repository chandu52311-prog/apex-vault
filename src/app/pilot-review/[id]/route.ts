import { createClient } from '@sanity/client';
import { timingSafeEqual } from 'node:crypto';
import { PILOT_IDS } from '../../../../scripts/audit-gallery-pilot.mjs';

export const dynamic = 'force-dynamic';
const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; img-src https://cdn.sanity.io; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
};
type Media = { url?: string; alt?: string; credit?: string; source?: string; license?: string; width?: number; height?: number; mime?: string };
type Record = { _id: string; name?: string; model_name?: string; brand?: string; year?: number; thumbnail?: Media; image?: Media; gallery?: Media[]; colors?: {name?: string; hex?: string; image?: Media}[]; manufacturerPartNumber?: string; fitmentEvidenceUrl?: string; fitment?: string };
const escape = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function authorised(request: Request, secret: string) {
  const expected = Buffer.from('Basic ' + Buffer.from('review:'+secret).toString('base64'));
  const actual = Buffer.from(request.headers.get('authorization') ?? '');
  return actual.length === expected.length && timingSafeEqual(actual,expected);
}
const mediaProjection = '{alt,sourceUrl,licenseUrl,"url":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,"mime":asset->mimeType,"source":coalesce(sourceUrl,asset->source.url),"credit":coalesce(credit,asset->creditLine),"license":licenseUrl}';
function card(m: Media | undefined, title: string) {
  let photo = false;
  try { photo = !!m?.url && new URL(m.url).hostname==='cdn.sanity.io' && /^image\/(jpeg|png|webp|avif)$/.test(m.mime??''); } catch {}
  return `<figure>${photo ? `<img loading="lazy" src="${escape(m!.url)}" alt="${escape(title)} — unverified candidate" />` : '<div class="empty">No photographic asset verified</div>'}
  <figcaption><strong>${escape(title)}</strong> · ${escape(m?.width)}×${escape(m?.height)}<p>${escape(m?.credit)} ${escape(m?.alt)}</p><p>${escape(m?.source)} ${escape(m?.license)}</p></figcaption></figure>`;
}
function render(d: Record) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Apex Vault pilot evidence</title><style>
  *{box-sizing:border-box}body{margin:0;background:#111619;color:#edf1f2;font:16px/1.55 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:24px}h1{font-size:clamp(1.8rem,5vw,3rem);line-height:1.1}h2{font-size:1.25rem}p,figcaption{overflow-wrap:anywhere}aside{background:#392b18;border:1px solid #ca974f;border-radius:12px;padding:16px;color:#ffe3ad}figure{margin:0;background:#20282c;border-radius:12px;overflow:hidden;min-width:0}figure img{display:block;width:100%;height:clamp(190px,32vw,420px);object-fit:contain;background:#090c0d}figcaption{padding:14px;font-size:14px;color:#dae1e2}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}.empty{min-height:130px;display:grid;place-items:center;padding:18px;color:#aebabe}.cover{max-width:760px}li{margin:8px 0}small{color:#bac4c7}</style></head><body><main>
  <small>APEX VAULT / PRIVATE PILOT REVIEW</small><h1>${escape([d.brand,d.model_name??d.name].filter(Boolean).join(' '))}</h1>
  <aside><strong>${d._id.startsWith('drafts.')?'Partial — draft candidates':'Blocked — published baseline only'}</strong><p>Not approved for publication. Exact model, trim, year, finish, fitment, license and binary integrity require independent verification. Images below are evidence candidates, not a verified product gallery.</p></aside>
  <p>Record: ${escape(d._id)} · Catalog year: ${escape(d.year??'not recorded')}</p>
  <h2>Cover candidate</h2><div class="cover">${card(d.thumbnail??d.image,'Cover')}</div>
  <h2>Gallery candidates</h2><div class="grid">${(d.gallery??[]).map((m,i)=>card(m,'Candidate '+(i+1))).join('')||'<p>No gallery available.</p>'}</div>
  <h2>Colour evidence</h2><p>Unverified finish values are listed as evidence only; no certified swatches are shown.</p><ul>${(d.colors??[]).map(c=>`<li>${escape(c.name)} — ${escape(c.hex)} (unverified)</li>`).join('')||'<li>None recorded</li>'}</ul>
  ${d.fitment?'<h2>Fitment record (unverified)</h2><p>'+escape(d.fitment)+'</p><p>Manufacturer part number: '+escape(d.manufacturerPartNumber??'missing')+'; fitment evidence: '+escape(d.fitmentEvidenceUrl??'missing')+'</p>':''}
  </main></body></html>`;
}
export async function GET(request: Request, {params}: {params: Promise<{id:string}>}) {
  const enabled = process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development';
  const secret = process.env.APEX_PILOT_REVIEW_SECRET;
  const token = process.env.SANITY_PILOT_READ_TOKEN;
  if (!enabled || !secret || secret.length<32 || !token) return new Response('Review not configured',{status:404,headers});
  if (!authorised(request,secret)) return new Response('Authentication required',{status:401,headers:{...headers,'WWW-Authenticate':'Basic realm="Apex Vault pilot review", charset="UTF-8"'}});
  const {id}=await params;
  if (!PILOT_IDS.includes(id)) return new Response('Not found',{status:404,headers});
  try {
    const client=createClient({projectId:'9vergdvh',dataset:'production',apiVersion:'2025-02-19',useCdn:false,token,perspective:'raw'});
    const rows=await client.fetch<Record[]>(`*[_id in $ids]{_id,name,model_name,brand,year,fitment,manufacturerPartNumber,fitmentEvidenceUrl,thumbnail${mediaProjection},image${mediaProjection},gallery[]${mediaProjection},colors[]{name,hex,image${mediaProjection}}}`,{ids:[id,'drafts.'+id]});
    const doc=rows.find(d=>d._id==='drafts.'+id)??rows.find(d=>d._id===id);
    if (!doc) return new Response('Not found',{status:404,headers});
    return new Response(render(doc),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
  } catch {
    return new Response('Review data unavailable',{status:503,headers});
  }
}
