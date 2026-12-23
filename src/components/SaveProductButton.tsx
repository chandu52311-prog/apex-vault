'use client';
import {useEffect,useState} from 'react';
import {readSavedProducts,toggleSavedProduct,SAVED_PRODUCTS_KEY} from '@/lib/saved-products';

const eventName='apex-saved-changed';
export function useSavedProducts(){
 const [saved,setSaved]=useState<string[]>([]);
 useEffect(()=>{
  const sync=()=>{try{setSaved(readSavedProducts(localStorage.getItem(SAVED_PRODUCTS_KEY)))}catch{}};
  const storage=(event:StorageEvent)=>{if(event.key===SAVED_PRODUCTS_KEY||event.key===null)sync()};
  sync();
  window.addEventListener('storage',storage);
  window.addEventListener(eventName,sync);
  return ()=>{window.removeEventListener('storage',storage);window.removeEventListener(eventName,sync)};
 },[]);
 function toggleSave(id:string){
  let current=saved;
  try{current=readSavedProducts(localStorage.getItem(SAVED_PRODUCTS_KEY))}catch{}
  const next=toggleSavedProduct(current,id);setSaved(next);
  try{localStorage.setItem(SAVED_PRODUCTS_KEY,JSON.stringify(next));window.dispatchEvent(new Event(eventName))}catch{}
 }
 return {saved,toggleSave};
}
export default function SaveProductButton({id,title}:{id:string;title:string}){
 const {saved,toggleSave}=useSavedProducts();
 const selected=saved.includes(id);
 return <button className="av-secondary av-detail-save" aria-pressed={selected} aria-label={(selected?'Remove from saved: ':'Save ')+title} type="button" onClick={()=>toggleSave(id)}>{selected?'♥ Saved':'♡ Save model'}</button>;
}
