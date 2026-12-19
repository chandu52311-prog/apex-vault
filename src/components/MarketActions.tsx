'use client';
import {useEffect} from 'react';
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
 const {market}=pref;
 const vehicle=kind==='car'||kind==='bike';
 const dealer=vehicle?dealerLink(brand,market):null;
 const store=kind==='gadget'?officialStore(brand,market,category):null;
 const affiliate=affiliateFor(productId,market);
 const amazonSearch=amazonIndiaSearch({market,kind,brand,model,collector});
 const configurator=vehicle?configurationLink(brand):null;
 return <div className="av-market-panel">
   <MarketControls {...pref}/>
   <ReferencePrice id={productId} market={market} prices={pref.prices} link/>
   <p className="av-availability">{collector?'Collector reference · allocation not verified':'Availability · confirm with authorized seller'}</p>
   <div className="av-action-links">
     {manufacturerUrl&&<a href={manufacturerUrl} target="_blank" rel="noopener noreferrer" className="av-primary">{vehicle?'Official model information':kind==='sparePart'?'Official component details':'Official product information'} ↗</a>}
     {store&&<a className="av-secondary" href={store} target="_blank" rel="noopener noreferrer">Find official store / availability ↗</a>}
     {dealer&&<a href={dealer.url} target="_blank" rel="noopener noreferrer" className="av-secondary">{dealer.label} ↗</a>}
     {configurator&&<a href={configurator} target="_blank" rel="noopener noreferrer" className="av-secondary">Official configurator / colors ↗</a>}
   </div>
   {amazonSearch&&<div className="av-market-panel"><a className="av-secondary" href={amazonSearch} target="_blank" rel="sponsored noopener noreferrer">Search on Amazon India ↗</a><small className="block text-neutral-400 mt-2">Affiliate link. As an Amazon Associate I earn from qualifying purchases. Search results may include other models; confirm the exact model, seller and warranty before ordering.</small></div>}
   {affiliate.map(link=><p key={link.url}><a className="av-secondary" href={link.url} target="_blank" rel="sponsored noopener noreferrer">Shop at {link.merchant} ↗</a><small className="block text-neutral-400">Affiliate link — Apex Vault may earn a commission. {link.program==='Amazon'?'As an Amazon Associate I earn from qualifying purchases.':''}</small></p>)}
   <p className="av-disclosure">Apex Vault does not hold inventory or accept payments. {vehicle?'A dealer must confirm test-drive eligibility, availability and local registration.':'Check local seller stock, final price, warranty and shipping before purchasing.'} {configurator?'Model and view options vary by market.':''}</p>
 </div>
}
