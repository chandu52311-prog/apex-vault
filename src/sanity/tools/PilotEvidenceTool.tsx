'use client';

import { useEffect, useState } from 'react';
import { useClient, useCurrentUser } from 'sanity';
import { PILOT_IDS } from '../lib/pilot-ids.mjs';

type Media = { url?: string; alt?: string; width?: number; height?: number; mime?: string; source?: string; credit?: string; licenseUrl?: string };
type Pilot = { _id: string; _rev: string; brand?: string; model_name?: string; name?: string; year?: number; thumbnail?: Media; image?: Media; gallery?: Media[]; colors?: {name?: string; hex?: string}[]; manufacturerPartNumber?: string; fitmentEvidenceUrl?: string };
const media = '{alt,licenseUrl,"url":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,"mime":asset->mimeType,"source":coalesce(sourceUrl,asset->source.url),"credit":coalesce(credit,asset->creditLine)}';
const query = `*[_id in $ids]{_id,_rev,brand,model_name,name,year,manufacturerPartNumber,fitmentEvidenceUrl,thumbnail${media},image${media},gallery[]${media},colors[]{name,hex}}`;

function Candidate({item, label}: {item?: Media; label: string}) {
  let url: URL | undefined;
  try { if (item?.url) url = new URL(item.url); } catch {}
  const photo = url?.protocol === 'https:' && url.hostname === 'cdn.sanity.io' && /^image\/(jpeg|png|webp|avif)$/.test(item?.mime ?? '');
  return <figure style={{margin:0,border:'1px solid #8886',borderRadius:8,padding:12,minWidth:0,overflowWrap:'anywhere'}}>
    {photo ? <img src={url!.href} alt={label+' — unverified candidate'} loading="lazy" style={{width:'100%',height:240,objectFit:'contain'}} /> : <p>No photographic asset available.</p>}
    <figcaption><strong>{label}</strong> · {item?.width ?? '?'} × {item?.height ?? '?'}<p>{item?.alt ?? 'Attribution missing'}</p><p>{item?.credit} {item?.source} {item?.licenseUrl}</p></figcaption>
  </figure>;
}

export function PilotEvidenceTool() {
  const user = useCurrentUser();
  const client = useClient({apiVersion:'2025-02-19'});
  const [id,setId] = useState(PILOT_IDS[0]);
  const [result,setResult] = useState<{id:string,doc?:Pilot,error?:boolean}>();
  useEffect(()=>{
    if (!user?.id) return;
    let active = true;
    client.withConfig({perspective:'raw',useCdn:false}).fetch<Pilot[]>(query,{ids:[id,'drafts.'+id]})
      .then(rows=>{if(active)setResult({id,doc:rows.find(d=>d._id==='drafts.'+id)??rows.find(d=>d._id===id)});})
      .catch(()=>{if(active)setResult({id,error:true});});
    return ()=>{active=false;};
  },[client,id,user?.id]);
  const doc=result?.id===id?result.doc:undefined;
  return <main style={{maxWidth:1100,margin:'0 auto',padding:24,overflow:'auto',height:'100%',boxSizing:'border-box'}}>
    <h1>Pilot evidence — read only</h1>
    <p>All candidates remain unverified. Do not publish from this review. Exact identity, fitment, colour, distinct views, provenance and integrity still require sign-off.</p>
    {!user?.id ? <p>Sign in to Studio to view protected draft evidence.</p> : <>
      <label htmlFor="pilot-record">Pilot record</label>
      <select id="pilot-record" value={id} onChange={e=>setId(e.target.value)} style={{display:'block',maxWidth:'100%',padding:8,margin:'8px 0 24px'}}>{PILOT_IDS.map(x=><option key={x} value={x}>{x}</option>)}</select>
      {result?.id!==id ? <p role="status">Loading evidence…</p> : result.error ? <p role="alert">Unable to read draft evidence. Check Studio permissions.</p> : !doc ? <p>Record unavailable.</p> : <>
        <h2>{doc.brand} {doc.model_name??doc.name}</h2>
        <p>{doc._id.startsWith('drafts.')?'Partial — draft candidates':'Blocked — published baseline only'} · Year {doc.year??'not recorded'}</p>
        <p style={{overflowWrap:'anywhere'}}>Revision: {doc._rev}</p>
        <h3>Cover candidate</h3><Candidate item={doc.thumbnail??doc.image} label="Cover"/>
        <h3>Gallery candidates</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:12}}>{doc.gallery?.length?doc.gallery.map((m,i)=><Candidate key={i} item={m} label={'Candidate '+(i+1)}/>):<p>No gallery recorded.</p>}</div>
        <h3>Unverified colour values</h3>
        <ul>{doc.colors?.length?doc.colors.map((c,i)=><li key={i}>{c.name} — {c.hex}</li>):<li>None recorded</li>}</ul>
        {id.startsWith('part-')&&<><h3>Fitment evidence</h3><p>Manufacturer part number: {doc.manufacturerPartNumber??'Missing'}</p><p>Fitment evidence: {doc.fitmentEvidenceUrl??'Missing'}</p></>}
      </>}
    </>}
  </main>;
}
