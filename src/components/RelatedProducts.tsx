'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {DetailCollection} from '@/lib/product-detail';

type Card={id:string;name:string;brand:string;category:string;image:string|null;credit:string|null;evidence:string};
function RelatedCard({card}:{card:Card}){
 const [failed,setFailed]=useState(false);
 const show=card.image&&!failed;
 return <Link className="av-related-card" prefetch={false} href={'/item/'+encodeURIComponent(card.id)}>
   <div className="av-related-media">{show?<img src={card.image!} alt={card.name+' — '+card.evidence} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>:<div className="av-no-photo"><span>{card.brand||card.name}</span><small>Photography not shown</small></div>}</div>
   <div className="av-related-text"><p className="av-kicker">{card.brand}</p><h3>{card.name}</h3>{card.category&&<p>{card.category}</p>}
   <small>{show?card.evidence:'Photography not shown'}{show&&card.credit?' · '+card.credit:''}</small><span className="av-related-link">View model <span>↗</span></span></div>
 </Link>
}
export default function RelatedProducts({cards,collection,collectionLabel}:{cards:Card[];collection:DetailCollection;collectionLabel:string}){
 if(!cards.length)return null;
 return <section className="av-related" aria-label="More from this collection"><div className="av-related-heading"><h2>More {collectionLabel.toLowerCase()}</h2><Link className="av-header-link" href={'/collections/'+collection}>View collection ↗</Link></div>
 {collection==='parts'&&<p className="av-disclosure">Other manufacturer-listed references, not compatible alternatives. Verify exact part number and fitment.</p>}
 <div className="av-related-grid">{cards.map(card=><RelatedCard key={card.id} card={card}/>)}</div></section>;
}
