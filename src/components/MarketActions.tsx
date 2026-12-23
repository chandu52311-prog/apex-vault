'use client';
import {useEffect} from 'react';
import {manufacturerDestination} from '@/lib/product-detail';
import {useMarket,MarketControls,ReferencePrice} from './MarketPreference';
import {affiliateFor,amazonIndiaSearch} from '@/data/affiliateLinks';
import {dealerLink,configurationLink,officialStore,type MarketCode} from '@/data/markets';

export function MarketSelector({onChange}:{onChange?:(code:MarketCode)=>void}) {
 const pref=useMarket();
 useEffect(()=>{onChange?.(pref.market)},[pref.market,onChange]);
 return <MarketControls {...pref}/>
}

export default function MarketActions({productId,brand,model,kind,category='',manufacturerUrl,collector=false}:{productId:string;brand:string;model:string;kind:string;category?:string;manufacturerUrl:string;collector?:boolean}) {
 const pref=useMarket();
 const manufacturer=manufacturerDestination(manufacturerUrl);
 const {market}=pref;
 const vehicle=kind==='car'||kind==='bike';
 const dealer=vehicle?dealerLink(brand,market):null;
 const store=kind==='gadget'?officialStore(brand,market,category):null;
 const affiliate=affiliateFor(productId,market);
 const amazonSearch=affiliate.some(link=>link.program==='Amazon')?null:amazonIndiaSearch({market,kind,brand,model,collector});
 const configurator=vehicle?configurationLink(brand):null;
 return <div className="av-market-panel">
   <MarketControls {...pref}/>
   <ReferencePrice id={productId} market={market} prices={pref.prices} link/>
   <p className="av-availability">{collector?'Collector reference · allocation not verified':'Availability · confirm with authorized seller'}</p>
   <div className="av-action-links">
     {manufacturer&&<a href={manufacturer.href} target="_blank" rel="noopener noreferrer" className="av-primary">{manufacturer.label} ↗</a>}
     {store&&<a className="av-secondary" href={store} target="_blank" rel="noopener noreferrer">Find official store / availability ↗</a>}
     {dealer&&<a href={dealer.url} target="_blank" rel="noopener noreferrer" className="av-secondary">{dealer.label} ↗</a>}
     {configurator&&<a href={configurator} target="_blank" rel="noopener noreferrer" className="av-secondary">Official configurator / colors ↗</a>}
   </div>
   <section className="av-seller-offers" aria-label="Purchase destinations">
    <h2>{kind==='sparePart'?'Purchase and fitment':'Purchase options'}</h2>
    {affiliate.length>0?<div className="av-offer-list">{affiliate.map(link=><div key={link.url} className="av-offer-row"><div><strong>{link.merchant}</strong><small>Reviewed product destination · {link.program}</small></div><a className="av-secondary" href={link.url} target="_blank" rel="sponsored noopener noreferrer">Shop ↗</a></div>)}</div>:<p className="av-offer-empty">No exact-product affiliate offer verified for this market. Confirm price and availability with the official seller.</p>}
    {amazonSearch&&<div className="av-offer-row"><div><strong>Amazon India</strong><small>Search results only · confirm model and warranty</small></div><a className="av-secondary" href={amazonSearch} target="_blank" rel="sponsored noopener noreferrer">Search ↗</a></div>}
    {kind==='sparePart'&&<p className="av-offer-empty">Confirm manufacturer part number, exact vehicle year, fitment and installation requirements before purchasing.</p>}
    {(amazonSearch||affiliate.length>0)&&<small className="av-offer-disclosure">Affiliate links — Apex Vault may earn commissions from qualifying purchases. {(amazonSearch||affiliate.some(link=>link.program==='Amazon'))&&'As an Amazon Associate I earn from qualifying purchases.'}</small>}
   </section>
   <p className="av-disclosure">Apex Vault does not hold inventory or accept payments. {vehicle?'A dealer must confirm test-drive eligibility, availability and local registration.':'Check local seller stock, final price, warranty and shipping before purchasing.'} {configurator?'Model and view options vary by market.':''}</p>
 </div>
}
