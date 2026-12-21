'use client';
import {useState} from 'react';
import type {OfficialPhoto} from '@/sanity/lib/official-gallery';

export default function OfficialProductGallery({photos,title}:{photos:OfficialPhoto[];title:string}) {
  const [selected,setSelected]=useState(0);
  const [failed,setFailed]=useState<string[]>([]);
  const current=photos[selected]??photos[0];
  if(!current)return null;
  const visible=photos.map((p,i)=>({p,i})).filter(({p})=>p.finish.toLowerCase()===current.finish.toLowerCase());
  const finishes=[...new Map(photos.map(p=>[p.finish.toLowerCase(),p.finish])).values()];
  const shift=(step:number)=>{
    const position=visible.findIndex(({i})=>i===selected);
    setSelected(visible[(position+step+visible.length)%visible.length].i);
  };
  return <section className="av-official-gallery" aria-label={title+' official product photography'} data-testid="official-gallery">
    <div className="av-gallery-stage" onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();shift(-1);}if(e.key==='ArrowRight'){e.preventDefault();shift(1);}}}>
      {failed.includes(current.url)?<div className="av-detail-img av-no-photo"><small>Image temporarily unavailable</small></div>:<img className="av-detail-img" src={current.url} alt={title+' — '+current.finish+' — '+current.view} onError={()=>setFailed(old=>old.includes(current.url)?old:[...old,current.url])}/>}
      {visible.length>1&&<><button className="av-gallery-prev" type="button" aria-label="Previous image" onClick={()=>shift(-1)}>‹</button><button className="av-gallery-next" type="button" aria-label="Next image" onClick={()=>shift(1)}>›</button></>}
    </div>
    {finishes.length>1&&<div className="av-gallery-finishes" aria-label="Verified finishes">{finishes.map(f=><button className="av-secondary" key={f} type="button" aria-pressed={current.finish.toLowerCase()===f.toLowerCase()} onClick={()=>setSelected(photos.findIndex(p=>p.finish.toLowerCase()===f.toLowerCase()))}>{f}</button>)}</div>}
    <div className="av-gallery-thumbs" aria-label="Product angles">{visible.map(({p,i})=><button key={p.assetId} type="button" aria-label={p.view} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{failed.includes(p.url)?p.view:<img src={p.url} alt="" loading="lazy" onError={()=>setFailed(old=>old.includes(p.url)?old:[...old,p.url])}/>}</button>)}</div>
    <p className="av-disclosure" aria-live="polite">{current.finish} · {current.view} · {current.width}×{current.height} · {visible.findIndex(x=>x.i===selected)+1}/{visible.length}</p>
    <p className="av-disclosure">{current.credit} · <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer">Original source</a> · <a href={current.licenseUrl} target="_blank" rel="noopener noreferrer">Reuse permission</a> · <a href={current.url} target="_blank" rel="noopener noreferrer">Open HD image</a></p>
  </section>;
}
