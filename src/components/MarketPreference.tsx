'use client';
import {useEffect,useState} from 'react';
import {markets,isMarket,type MarketCode} from '@/data/markets';
import {cityList,localeMarket,matchCity,marketPrice} from '@/data/marketExperience';

export function useMarket(){
 const [preference,setPreference]=useState<{market:MarketCode;city:string}>({market:'OTHER',city:''});
 useEffect(()=>{
  let active=true;
  try{const saved=localStorage.getItem('apex-market')||'';if(isMarket(saved)){
   const city=matchCity(saved,localStorage.getItem('apex-city')||'');setPreference({market:saved,city});return;
  }}catch{}
  const fallback=localeMarket(navigator.language);
  fetch('/api/market',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
   if(active)setPreference(old=>{try{if(isMarket(localStorage.getItem('apex-market')||''))return old}catch{} return {market:isMarket(data?.market)?data.market:fallback,city:isMarket(data?.market)?matchCity(data.market,data.city||''):''}})
  }).catch(()=>{if(active)setPreference(old=>{try{if(isMarket(localStorage.getItem('apex-market')||''))return old}catch{}return {market:fallback,city:''}})});
  return ()=>{active=false};
 },[]);
 const setMarket=(market:MarketCode)=>{setPreference({market,city:''});try{localStorage.setItem('apex-market',market);localStorage.removeItem('apex-city')}catch{}};
 const setCity=(city:string)=>{setPreference(p=>({...p,city}));try{localStorage.setItem('apex-market',preference.market);localStorage.setItem('apex-city',city)}catch{}};
 return {...preference,setMarket,setCity};
}
export function MarketControls({market,city,setMarket,setCity}:{market:MarketCode;city:string;setMarket:(v:MarketCode)=>void;setCity:(v:string)=>void}){
 return <div className="av-market-controls"><label><span>Country & currency</span><select aria-label="Country and currency" value={market} onChange={e=>{if(isMarket(e.target.value))setMarket(e.target.value)}}>{markets.map(([code,name,currency])=><option value={code} key={code}>{name}{currency?' · '+currency:''}</option>)}</select></label><label><span>City</span><select aria-label="City" value={city} onChange={e=>setCity(e.target.value)}><option value="">All cities</option>{cityList(market).map(c=><option key={c}>{c}</option>)}</select></label></div>
}
export function ReferencePrice({id,market,link=false}:{id:string;market:MarketCode;link?:boolean}){
 const price=marketPrice(id,market);
 if(!price)return <div className="av-price"><strong>Price on request</strong><small>Confirm with official seller</small></div>;
 return <div className="av-price"><strong>{price.converted?'≈ ':''}{price.text}</strong><small>{price.local?'Market launch reference':price.converted?'Indicative FX · not a local quote':'Foreign launch reference'} · {price.date}</small>{link&&<a href={price.source} target="_blank" rel="noopener noreferrer">Manufacturer price source ↗</a>}</div>
}
