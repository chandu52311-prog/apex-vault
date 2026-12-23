'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import {useSavedProducts} from '@/components/SaveProductButton';
import { MarketControls, ReferencePrice, useMarket } from './MarketPreference';
import { marketInfo, marketPrice, regionalPriority } from '@/data/marketExperience';
import { type CatalogRecord } from '@/sanity/lib/quality';
import { emptyReferenceFilters, matchesReferenceFilters, referenceOptions } from '@/lib/catalog-filters';
import { comparisonItems, comparisonRows, matchesCatalogSearch, manufacturerPartEvidence, matchesPartEvidenceFilter, MAX_COMPARISON_ITEMS, toggleComparison } from '@/lib/catalog-comparison';

const tabs = [
  {id:'cars', label:'Supercars', heading:'The automotive collection', description:'Exceptional automobiles, from grand tourers to track-focused supercars.', line:'The art of motion'},
  {id:'bikes', label:'Superbikes', heading:'The motorcycle collection', description:'Precision engineering and uncompromising performance.',line:'Pure exhilaration'},
  {id:'phones', label:'Flagship phones', heading:'Flagship smartphones', description:'The finest mobile technology and craftsmanship.',line:'Innovation in hand'},
  {id:'laptops', label:'Premium laptops', heading:'Performance, refined', description:'Flagship notebooks and mobile workstations.',line:'Power without compromise'},
  {id:'parts', label:'Spare parts', heading:'The performance atelier', description:'Manufacturer-listed components for select performance platforms.',line:'Precision in every detail'},
] as const;
export type Tab = typeof tabs[number]['id'];
const val = (x:unknown) => String(x ?? '');
const name = (item:CatalogRecord) => val(item.model_name || item.name);
const href = (item:CatalogRecord, category:Tab) => '/item/'+encodeURIComponent(val(item.id))+'?t='+(category==='parts'?'spare-parts':category==='phones'||category==='laptops'?'gadgets':category)+(category==='phones'||category==='laptops'?'&device='+category:'');
function Photo({item,hero=false}:{item:CatalogRecord;hero?:boolean}) {
 const [failed,setFailed]=useState('');
 const url=val(item.thumbnail_url || item.image_url);
 return url && failed!==url ? <img src={url} alt={name(item)} loading={hero?'eager':'lazy'} onError={()=>setFailed(url)} className="av-photo" /> : <div className="av-no-photo"><span>{val(item.brand || item.category || 'Apex Vault')}</span><small>{item._type === 'sparePart' ? 'Manufacturer reference' : 'Photography awaiting verification'}</small></div>;
}

export default function CatalogHome({catalog,errors,initialTab='cars'}:{catalog:Record<Tab,CatalogRecord[]>;errors:Tab[];initialTab?:Tab}) {
 const [tab,setTab]=useState<Tab>(initialTab);
 const [query,setQuery]=useState('');
 const [brand,setBrand]=useState('all');
 const [sort,setSort]=useState('regional');
 const [limit,setLimit]=useState(12);
 const {saved,toggleSave}=useSavedProducts();
 const [onlySaved,setOnlySaved]=useState(false);
 const [referenceFilters,setReferenceFilters]=useState(emptyReferenceFilters);
 const [partFilter,setPartFilter]=useState('all');
 const [comparison,setComparison]=useState<string[]>([]);
 const selected=useMemo(()=>comparisonItems(catalog[tab],comparison),[catalog,tab,comparison]);
 const pref=useMarket();
 const {market,city,prices}=pref;
 const marketName=marketInfo(market)[1];
 useEffect(()=>{setTab(initialTab);setQuery('');setBrand('all');setLimit(12);setComparison([]);setReferenceFilters(emptyReferenceFilters);setPartFilter('all')},[initialTab]);
 const active=tabs.find(t=>t.id===tab)!;
 const brands=useMemo(()=>[...new Set(catalog[tab].map(i=>val(i.brand || i.vehicle_system)).filter(Boolean))].sort(),[catalog,tab]);
 const filtered=useMemo(()=>{
  const list=catalog[tab].filter(i=>(!onlySaved||saved.includes(val(i.id)))&&(brand==='all'||val(i.brand||i.vehicle_system)===brand)&&matchesCatalogSearch(i,query)&&matchesReferenceFilters(i,referenceFilters)&&(tab!=='parts'||matchesPartEvidenceFilter(i,partFilter)));
  const priority=(i:CatalogRecord)=>regionalPriority(val(i.id),val(i.brand),market,val(i.category));
  if(sort==='low'||sort==='high')return list.sort((a,b)=>{const price=(i:CatalogRecord)=>{const p=prices?.[val(i.id)]??marketPrice(val(i.id),market);return p?.currencyMatches?p.amount:undefined};const ap=price(a),bp=price(b);if(ap==null)return bp==null?0:1;if(bp==null)return -1;return sort==='low'?ap-bp:bp-ap});
  if(sort==='name')return list.sort((a,b)=>(val(a.brand)+' '+name(a)).localeCompare(val(b.brand)+' '+name(b)));
  return list.sort((a,b)=>priority(b)-priority(a)||Number(Boolean(marketPrice(val(b.id),market)))-Number(Boolean(marketPrice(val(a.id),market)))||Number(Boolean(b.thumbnail_url))-Number(Boolean(a.thumbnail_url)));
 },[catalog,tab,query,brand,market,sort,onlySaved,saved,prices,referenceFilters,partFilter]);
 const featured=catalog[tab].find(i=>tab==='cars'&&val(i.model_name).includes('Revuelto')&&i.thumbnail_url)||catalog[tab].find(i=>i.thumbnail_url)||catalog.cars.find(i=>i.thumbnail_url);
 const heroCategory=catalog[tab].includes(featured!)?tab:'cars';
 function select(t:Tab,scroll=false){if(t!==tab)setComparison([]);setTab(t);setBrand('all');setQuery('');setLimit(12);setOnlySaved(false);setReferenceFilters(emptyReferenceFilters);setPartFilter('all');window.history.replaceState(null,'','/collections/'+t);if(scroll)document.getElementById('collection')?.scrollIntoView({behavior:'smooth'});}
 const total=Object.values(catalog).reduce((sum,items)=>sum+items.length,0);
 return <main className="av-site av-vault-home">
  <header className="av-header">
   <Link href="/" className="av-brand"><img className="av-mark" src="/apex-vault-logo.png" alt="" width={72} height={72} /><span>APEX <strong>VAULT</strong><small>Global luxury discovery</small></span></Link>
   <nav className="av-nav" aria-label="Collections">{tabs.map(t=><button key={t.id} onClick={()=>select(t.id,true)} aria-pressed={tab===t.id}>{t.label}</button>)}</nav>
   <a className="av-header-link av-region-jump" href="#market">◎ {market==='OTHER'?'Global market':marketName} · {marketInfo(market)[2]||'USD'} <span>⌄</span></a>
  </header>
  <section className="av-hero">
   {featured&&<div className="av-hero-media"><Photo key={val(featured.id)} item={featured} hero/></div>}
   <div className="av-hero-shade"/>
   <div className="av-hero-content"><p className="av-kicker"><span/> The world of Apex Vault</p>
    <h1>Beyond<br/><em>ordinary.</em></h1>
    <p>Exceptional machines. Extraordinary technology. Discover the world's most coveted models, in your market.</p>
    <a href="#collection" className="av-primary">Explore the collection <span>↓</span></a>
    <div className="av-hero-stats"><span><strong>{total}</strong> curated references</span><span><strong>{tabs.length}</strong> collections</span></div>
   </div>
   {featured&&<Link href={href(featured,heroCategory)} className="av-hero-credit">{val(featured.brand)} {name(featured)} <span>↗</span></Link>}
  </section>
  <section className="av-market-strip" id="market"><div><p className="av-kicker">Your market</p><h2>{city?city+', ':''}{market==='OTHER'?'Explore globally':marketName}</h2><p>Regional references first. Change your market anytime.</p></div><MarketControls {...pref}/></section>
  <section className="av-showcase" aria-label="Explore all collections"><div className="av-showcase-heading"><h2>Find your next obsession.</h2><Link href="/guides">The buying guides ↗</Link></div><div className="av-showcase-grid">{tabs.map(t=>{
   const picture=t.id==='parts'?catalog.cars.find(i=>name(i)==='911 GT3 RS'&&i.thumbnail_url):catalog[t.id].find(i=>i.thumbnail_url)||catalog[t.id][0];
   return <button key={t.id} className="av-showcase-card" onClick={()=>select(t.id,true)} aria-pressed={tab===t.id}>{picture&&<Photo key={val(picture.id)} item={picture}/>}<div className="av-showcase-overlay"><span>{t.id==='parts'&&picture?'911 GT3 RS platform':t.line}</span><strong>{t.label}</strong><small>{catalog[t.id].length} references <span>↗</span></small></div></button>
  })}</div></section>
  <section id="collection" className="av-collection">
   <div className="av-section-head"><div><p className="av-kicker"><span/> Explore the vault</p><h2>{active.heading}</h2><p>{active.description}</p></div><span className="av-count">{filtered.length} {tab==='parts'?(filtered.length===1?'part':'parts'):(filtered.length===1?'model':'models')}</span></div>
   <div className="av-tabs" aria-label="Choose collection">{tabs.map(t=><button key={t.id} onClick={()=>select(t.id)} aria-pressed={tab===t.id}>{t.label}<span>{catalog[t.id].length}</span></button>)}</div>
   {tab==='phones'&&<aside className="av-atelier" aria-label="Travel connectivity partner"><div><p className="av-kicker">Travel connectivity</p><h3>Stay connected beyond borders.</h3><p>Explore Wanderly eSIM data plans for international travel. Check destination coverage, device compatibility and plan terms with Wanderly before purchasing.</p><p className="text-xs mt-2">Affiliate link — Apex Vault may earn a commission on qualifying purchases.</p></div><div className="av-atelier-links"><a href="https://www.awin1.com/cread.php?awinmid=132005&amp;awinaffid=3194122&amp;ued=https%3A%2F%2Fgetwanderly.com%2F" target="_blank" rel="sponsored noopener noreferrer">Explore Wanderly eSIM ↗</a></div></aside>}
   <div className="av-filters"><input value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}} aria-label={'Search '+active.label} placeholder={'Search '+active.label.toLowerCase()+'…'}/><select aria-label="Filter by manufacturer" value={brand} onChange={e=>{setBrand(e.target.value);setLimit(12)}}><option value="all">All manufacturers</option>{brands.map(b=><option key={b} value={b}>{b}</option>)}</select><select aria-label="Sort models" value={sort} onChange={e=>{setSort(e.target.value);setLimit(12)}}><option value="regional">My market first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A–Z</option></select><button className="av-save-filter" aria-pressed={onlySaved} onClick={()=>{setOnlySaved(!onlySaved);setLimit(12)}}>♡ Saved ({saved.length})</button></div>
   <div className="av-filters" aria-label="Catalog evidence filters">
    <select aria-label="Filter by product category" value={referenceFilters.category} onChange={e=>{setReferenceFilters(old=>({...old,category:e.target.value}));setLimit(12)}}><option value="all">All product categories</option>{referenceOptions(catalog[tab],'category').map(value=><option key={value} value={value}>{value}</option>)}</select>
    {tab==='parts'&&<select aria-label="Filter by manufacturer-listed vehicle platform" value={referenceFilters.platform} onChange={e=>{setReferenceFilters(old=>({...old,platform:e.target.value}));setLimit(12)}}><option value="all">All listed vehicle platforms</option>{referenceOptions(catalog.parts,'compatible_model_slug').map(value=><option key={value} value={value}>{value.replaceAll('-',' ').toUpperCase()}</option>)}</select>}
    {tab==='parts'&&<select aria-label="Filter by part number evidence" value={partFilter} onChange={e=>{setPartFilter(e.target.value);setLimit(12)}}><option value="all">All part evidence states</option><option value="listed">Manufacturer part number + year listed</option><option value="pending">Part number evidence pending</option></select>}
    <select aria-label="Filter by photography evidence" value={referenceFilters.photography} onChange={e=>{setReferenceFilters(old=>({...old,photography:e.target.value}));setLimit(12)}}><option value="all">All photography states</option><option value="approved">Verified licensed product photos</option><option value="reference">Model reference photos</option><option value="pending">Awaiting verified photography</option></select>
    <button type="button" className="av-save-filter" onClick={()=>{setReferenceFilters(emptyReferenceFilters);setPartFilter('all');setBrand('all');setQuery('');setOnlySaved(false);setLimit(12)}}>Clear filters</button>
   </div>
   {tab==='parts'&&<p className="av-market-note">Platform filters reflect manufacturer-listed references, not confirmed fitment for your specific vehicle. Confirm exact part number, year and compatibility before purchase.</p>}
   <p className="av-market-note">Prices are dated manufacturer references or indicative currency conversions, not live quotes. City-level stock is not verified. {prices&&Object.values(prices).some(p=>p.fxDate)&&<a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a>}</p>
   {selected.length>0&&<section aria-label="Product comparison" className="mb-6 rounded-sm border border-[#494231] bg-[#171815] p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-serif text-2xl text-[#f1ebde]">Compare {active.label.toLowerCase()} ({selected.length}/{MAX_COMPARISON_ITEMS})</h3><button type="button" className="av-secondary" onClick={()=>setComparison([])}>Clear comparison</button></div>
    <p className="mt-2 text-sm text-[#c5bdad]" role="status">{selected.length===1?'Add another model to compare side by side.':'Reference information only. Check exact configuration and current local offers with the manufacturer.'}</p>
    <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable comparison table">
     <table className="w-full border-collapse text-left text-sm"><caption className="sr-only">Selected products with dated market prices and evidence status</caption>
      <thead><tr><th scope="col" className="min-w-28 p-3">Model</th>{selected.map(item=><th key={val(item.id)} scope="col" className="min-w-44 border-l border-[#39372f] p-3 align-top"><div className="mb-3 aspect-[16/10] overflow-hidden"><Photo item={item}/></div><Link className="text-[#e0c28b] underline" href={href(item,tab)}>{name(item)} ↗</Link><button className="mt-2 block text-xs text-[#c5bdad] underline" type="button" onClick={()=>setComparison(old=>toggleComparison(old,val(item.id)))} aria-label={'Remove '+name(item)+' from comparison'}>Remove</button></th>)}</tr></thead>
      <tbody><tr className="border-t border-[#39372f]"><th scope="row" className="p-3">Market price reference</th>{selected.map(item=><td key={val(item.id)} className="border-l border-[#39372f] p-3"><ReferencePrice id={val(item.id)} market={market} prices={prices} link/></td>)}</tr>{comparisonRows(selected,tab==='parts').map(row=><tr key={row.label} className="border-t border-[#39372f]"><th scope="row" className="p-3">{row.label}</th>{row.values.map((value,index)=><td key={val(selected[index].id)} className="border-l border-[#39372f] p-3">{value}</td>)}</tr>)}</tbody>
     </table>
    </div>
   </section>}
   {errors.includes(tab)?<div className="av-status" role="alert">This collection is temporarily unavailable. Please reload to try again.</div>:filtered.length===0?<div className="av-status">No matching models. Try another search or manufacturer.</div>:<div className="av-grid">{filtered.slice(0,limit).map(item=>{
    const id=val(item.id);const priority=regionalPriority(id,val(item.brand),market,val(item.category));
    const partEvidence=tab==='parts'?manufacturerPartEvidence(item):null;
    return <article key={id} className="av-card"><button className="av-save" aria-label={(saved.includes(id)?'Remove from saved: ':'Save ')+name(item)} aria-pressed={saved.includes(id)} onClick={()=>toggleSave(id)}>{saved.includes(id)?'♥':'♡'}</button><Link prefetch={false} href={href(item,tab)}><div className="av-card-media"><Photo key={id} item={item}/><span className="av-card-evidence">{item.media_status==='complete'?'Verified gallery':item.media_status==='partial'?`${Number(item.official_photo_count)||0} verified photos`:item.thumbnail_url||item.image_url?'Model reference photo':'Photography pending'}</span></div><div className="av-card-body"><p className="av-kicker">{val(item.brand || item.category)}</p><h3>{name(item)}</h3><p>{tab==='parts'?val(item.fitment):val(item.tier || item.category || active.label)}</p>{tab==='parts'&&<small className="av-photo-credit">{partEvidence?'Part no. '+partEvidence.number+' · '+partEvidence.year:'Exact part number pending'}</small>}<ReferencePrice id={id} market={market} prices={prices}/>{Boolean(item.thumbnail_attribution)&&<small className="av-photo-credit">{item.media_status==='complete'?'Verified gallery · ':item.media_status==='partial'?'Verified photo · ':item.media_status==='reference'?'Model reference · ':''}{val(item.thumbnail_attribution)}</small>}<div className="av-card-footer"><span>{priority?'Regional reference · check stock':item.collector?'Collector · allocation unverified':'View model & official seller'}</span><span>↗</span></div></div></Link><div className="px-5 pb-5"><button type="button" aria-label={(comparison.includes(id)?'Remove from comparison: ':'Compare ')+name(item)} aria-pressed={comparison.includes(id)} disabled={!comparison.includes(id)&&selected.length>=MAX_COMPARISON_ITEMS} onClick={()=>setComparison(old=>toggleComparison(old,id))} className="w-full rounded-sm border border-[#706348] px-3 py-2 text-sm text-[#e0c28b] disabled:cursor-not-allowed disabled:opacity-40">{comparison.includes(id)?'✓ Added to comparison':'Compare model'}</button></div></article>
   })}</div>}
   {filtered.length>limit&&<button className="av-more" onClick={()=>setLimit(l=>l+12)}>Show more models</button>}
   {tab==='parts'&&<div className="av-atelier"><div><p className="av-kicker">Interactive studio</p><h3>Configure a performance platform.</h3><p>Explore manufacturer-listed components in an illustrative assembly view. Confirm fitment and road approval before purchasing or installing.</p></div><div className="av-atelier-links"><Link href="/assembly/porsche-911-gt3-rs">Porsche 911 GT3 RS ↗</Link><Link href="/assembly/ducati-panigale-v4-r">Ducati Panigale V4 R ↗</Link></div></div>}
   <div className="av-editorial-links" aria-label="Collection pages">{tabs.map(t=><Link key={t.id} href={'/collections/'+t.id}>{t.label}</Link>)}<Link href="/guides">Luxury buying guides ↗</Link><Link href="/affiliate-disclosure">Commercial disclosure ↗</Link></div><p className="av-disclosure">Apex Vault is a model reference catalog, not a dealer. Prices, availability, configurations and vehicle fitment must be confirmed with the manufacturer or authorized dealer.</p>
  </section>
  <Footer/>
 </main>
}
