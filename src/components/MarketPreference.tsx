'use client';
import {useEffect,useRef,useState} from 'react';
import {markets,isMarket,type MarketCode} from '@/data/markets';
import {cityGroups,cityLabel,localeMarket,matchCity,marketPrice,type PriceBook} from '@/data/marketExperience';

export function useMarket(){
 const [preference,setPreference]=useState<{market:MarketCode;city:string}>({market:'OTHER',city:''});
 const manualSelection=useRef(false);
 useEffect(()=>{
  const controller=new AbortController();
  // Hydrate browser storage after the server-rendered default; never override an explicit selection.
  async function hydratePreference(){
   await Promise.resolve();
   if(controller.signal.aborted||manualSelection.current)return;
   try{const saved=localStorage.getItem('apex-market')||'';if(isMarket(saved)){
    const city=matchCity(saved,localStorage.getItem('apex-city')||'');
    setPreference({market:saved,city});return;
   }}catch{}
   const fallback=localeMarket(navigator.language);
   try{
    const response=await fetch('/api/market',{cache:'no-store',signal:controller.signal});
    const data=response.ok?await response.json():null;
    if(!controller.signal.aborted&&!manualSelection.current)setPreference({market:isMarket(data?.market)?data.market:fallback,city:isMarket(data?.market)?matchCity(data.market,data.city||''):''});
   }catch{
    if(!controller.signal.aborted&&!manualSelection.current)setPreference({market:fallback,city:''});
   }
  }
  void hydratePreference();
  return ()=>controller.abort();
 },[]);
 const [daily,setDaily]=useState<{market:MarketCode;prices:PriceBook}|null>(null);
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/market-prices?market='+preference.market,{signal:controller.signal}).then(r=>r.ok?r.json():null).then(data=>{if(!controller.signal.aborted&&data?.market===preference.market&&data.prices)setDaily(data)}).catch(()=>{});
  return ()=>controller.abort();
 },[preference.market]);
 const prices=daily?.market===preference.market?daily.prices:undefined;
 const setMarket=(market:MarketCode)=>{manualSelection.current=true;setPreference({market,city:''});try{localStorage.setItem('apex-market',market);localStorage.removeItem('apex-city')}catch{}};
 const setCity=(city:string)=>{manualSelection.current=true;setPreference(p=>({...p,city}));try{localStorage.setItem('apex-market',preference.market);localStorage.setItem('apex-city',city)}catch{}};
 return {...preference,setMarket,setCity,prices};
}
export function MarketControls({market,city,setMarket,setCity}:{market:MarketCode;city:string;setMarket:(v:MarketCode)=>void;setCity:(v:string)=>void}){
 return <div className="av-market-controls"><label><span>Country & currency</span><select aria-label="Country and currency" value={market} onChange={e=>{if(isMarket(e.target.value))setMarket(e.target.value)}}>{markets.map(([code,name,currency])=><option value={code} key={code}>{name}{currency?' · '+currency:''}</option>)}</select></label><label><span>City</span><select aria-label="City" value={city} onChange={e=>setCity(e.target.value)}><option value="">All cities</option>{cityGroups(market).map(([group,cities])=>group?<optgroup key={group} label={group}>{cities.map(c=><option key={c} value={c}>{cityLabel(c)}</option>)}</optgroup>:cities.map(c=><option key={c} value={c}>{cityLabel(c)}</option>))}</select></label></div>
}
export function ReferencePrice({id,market,prices,link=false}:{id:string;market:MarketCode;prices?:PriceBook;link?:boolean}){
 const price=prices?.[id]??marketPrice(id,market);
 if(!price)return <div className="av-price"><strong>Price on request</strong><small>Confirm with official seller</small></div>;
 return <div className="av-price"><strong>{price.converted?'≈ ':''}{price.text}</strong><small>{price.local?'Market launch reference':price.converted?(price.fxDate?'Daily FX '+price.fxDate+' · estimated':'Fixed FX estimate · not live'):!price.currencyMatches?'Local conversion unavailable · source currency':'Foreign launch reference'} · {price.date}</small>{link&&price.fxDate&&<a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a>}{link&&<a href={price.source} target="_blank" rel="noopener noreferrer">Manufacturer price source ↗</a>}</div>
}
