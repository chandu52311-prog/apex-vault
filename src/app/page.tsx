'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import { getSanityCatalog, getSanitySpareParts } from '@/sanity/lib/catalog';
import { deviceKind, type CatalogRecord } from '@/sanity/lib/quality';

const tabs = [
  {id:'cars', label:'Supercars', heading:'The automotive collection', description:'Exceptional automobiles, from grand tourers to track-focused supercars.'},
  {id:'bikes', label:'Superbikes', heading:'The motorcycle collection', description:'Precision engineering and uncompromising performance.'},
  {id:'phones', label:'Flagship phones', heading:'Flagship smartphones', description:'The finest mobile technology and craftsmanship.'},
  {id:'laptops', label:'Premium laptops', heading:'Performance, refined', description:'Flagship notebooks and mobile workstations.'},
  {id:'parts', label:'Spare parts', heading:'The performance atelier', description:'Manufacturer-listed components for select performance platforms.'},
] as const;
type Tab = typeof tabs[number]['id'];
const empty = (): Record<Tab,CatalogRecord[]> => ({cars:[],bikes:[],phones:[],laptops:[],parts:[]});
const val = (x:unknown) => String(x ?? '');
const name = (item:CatalogRecord) => val(item.model_name || item.name);
const href = (item:CatalogRecord, category:Tab) => '/item/'+encodeURIComponent(val(item.id))+'?t='+(category==='parts'?'spare-parts':category==='phones'||category==='laptops'?'gadgets':category)+(category==='phones'||category==='laptops'?'&device='+category:'');
function Photo({item,hero=false}:{item:CatalogRecord;hero?:boolean}) {
  const [failed,setFailed]=useState(false);
  const url=val(item.thumbnail_url || item.image_url);
  return url && !failed ? <img src={url} alt={name(item)} loading={hero?'eager':'lazy'} onError={()=>setFailed(true)} className="av-photo" /> : <div className="av-no-photo"><span>{val(item.brand || item.category || 'Apex Vault')}</span><small>{item._type === 'sparePart' ? 'Manufacturer reference' : 'Photography awaiting verification'}</small></div>;
}

export default function HomePage() {
  const [catalog,setCatalog]=useState(empty);
  const [loading,setLoading]=useState(true);
  const [errors,setErrors]=useState<Tab[]>([]);
  const [tab,setTab]=useState<Tab>('cars');
  const [query,setQuery]=useState('');
  const [brand,setBrand]=useState('all');
  const [limit,setLimit]=useState(12);
  useEffect(()=>{
    const legacyCategories: Record<string,Tab> = {supercars:'cars',superbikes:'bikes',flagships:'phones',workstations:'laptops','spare-parts':'parts'};
    const selected = legacyCategories[new URLSearchParams(window.location.search).get('cat') ?? ''];
    if(selected)setTab(selected);
    let cancelled=false;
    Promise.allSettled([getSanityCatalog('car'),getSanityCatalog('bike'),getSanityCatalog('gadget'),getSanitySpareParts()]).then(results=>{
      if(cancelled)return;
      const next=empty();
      const failed:Tab[]=[];
      const [cars,bikes,gadgets,parts]=results;
      if(cars.status==='fulfilled')next.cars=cars.value;else failed.push('cars');
      if(bikes.status==='fulfilled')next.bikes=bikes.value;else failed.push('bikes');
      if(gadgets.status==='fulfilled'){
        next.phones=gadgets.value.filter(x=>deviceKind(x)==='phones');
        next.laptops=gadgets.value.filter(x=>deviceKind(x)==='laptops');
      }else failed.push('phones','laptops');
      if(parts.status==='fulfilled')next.parts=parts.value;else failed.push('parts');
      setCatalog(next);setErrors(failed);setLoading(false);
    });
    return()=>{cancelled=true};
  },[]);
  const active=tabs.find(t=>t.id===tab)!;
  const brands=useMemo(()=>[...new Set(catalog[tab].map(i=>val(i.brand || i.vehicle_system)).filter(Boolean))].sort(),[catalog,tab]);
  const filtered=useMemo(()=>catalog[tab].filter(i=>(brand==='all'||val(i.brand||i.vehicle_system)===brand)&&[i.brand,name(i),i.category,i.fitment].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[catalog,tab,query,brand]);
  const featured=catalog.cars.find(i=>val(i.model_name).includes('Revuelto')&&i.thumbnail_url) || catalog.cars.find(i=>i.thumbnail_url);
  function select(t:Tab){setTab(t);setBrand('all');setQuery('');setLimit(12);}
  return <main className="av-site">
    <header className="av-header">
      <Link href="/" className="av-brand"><span className="av-mark">A</span><span>APEX <strong>VAULT</strong><small>Luxury collection</small></span></Link>
      <nav className="av-nav" aria-label="Collections">{tabs.map(t=><button key={t.id} onClick={()=>select(t.id)} aria-pressed={tab===t.id}>{t.label}</button>)}</nav>
      <a href="#collection" className="av-header-link">Explore collection <span>↗</span></a>
    </header>
    <section className="av-hero">
      {featured&&<div className="av-hero-media"><Photo key={val(featured.id)} item={featured} hero/></div>}
      <div className="av-hero-shade"/>
      <div className="av-hero-content"><p className="av-kicker"><span/> The Apex Vault collection</p>
        <h1>Extraordinary.<br/><em>By design.</em></h1>
        <p>Discover exceptional cars, motorcycles, flagship technology and performance components in one curated collection.</p>
        <a href="#collection" className="av-primary">Explore the collection <span>↓</span></a>
      </div>
      {featured&&<Link href={href(featured,'cars')} className="av-hero-credit">{val(featured.brand)} {name(featured)} <span>↗</span></Link>}
    </section>
    <section id="collection" className="av-collection">
      <div className="av-section-head"><div><p className="av-kicker"><span/> Collections</p><h2>{active.heading}</h2><p>{active.description}</p></div><span className="av-count">{loading?'Loading':filtered.length+' '+(tab==='parts'?(filtered.length===1?'part':'parts'):(filtered.length===1?'model':'models'))}</span></div>
      <div className="av-tabs" aria-label="Choose collection">{tabs.map(t=><button key={t.id} onClick={()=>select(t.id)} aria-pressed={tab===t.id}>{t.label}<span>{loading?'':catalog[t.id].length}</span></button>)}</div>
      <div className="av-filters"><input value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}} aria-label={'Search '+active.label} placeholder={'Search '+active.label.toLowerCase()+'…'}/><select aria-label="Filter by manufacturer" value={brand} onChange={e=>{setBrand(e.target.value);setLimit(12)}}><option value="all">All {tab==='parts'?'platforms':'manufacturers'}</option>{brands.map(b=><option key={b} value={b}>{b}</option>)}</select></div>
      {loading?<div className="av-status" role="status">Loading the collection…</div>:errors.includes(tab)?<div className="av-status" role="alert">This collection is temporarily unavailable. Please reload to try again.</div>:filtered.length===0?<div className="av-status">No matching models. Try another search or manufacturer.</div>:<div className="av-grid">{filtered.slice(0,limit).map(item=><Link prefetch={false} href={href(item,tab)} key={val(item.id)} className="av-card">
        <div className="av-card-media"><Photo key={val(item.id)} item={item}/></div>
        <div className="av-card-body"><p className="av-kicker">{val(item.brand || item.category)}</p><h3>{name(item)}</h3><p>{tab==='parts'?val(item.fitment):val(item.tier || item.category || active.label)}</p><div className="av-card-footer"><span>{tab==='parts'?'Manufacturer details':'Model overview'}</span><span>↗</span></div></div>
      </Link>)}</div>}
      {filtered.length>limit&&<button className="av-more" onClick={()=>setLimit(l=>l+12)}>Show more models</button>}
      {tab==='parts'&&<div className="av-atelier"><div><p className="av-kicker">Interactive studio</p><h3>Configure a performance platform.</h3><p>Explore manufacturer-listed components in an illustrative assembly view. Confirm fitment and road approval before purchasing or installing.</p></div><div className="av-atelier-links"><Link href="/assembly/porsche-911-gt3-rs">Porsche 911 GT3 RS ↗</Link><Link href="/assembly/ducati-panigale-v4-r">Ducati Panigale V4 R ↗</Link></div></div>}
      <p className="av-disclosure">Apex Vault is a model reference catalog, not a dealer. Prices, availability, configurations and vehicle fitment must be confirmed with the manufacturer or authorized dealer.</p>
    </section>
    <Footer/>
  </main>
}
