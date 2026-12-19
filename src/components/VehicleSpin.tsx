'use client';
import {useState} from 'react';
import {verifiedVehicleMedia} from '@/data/vehicleMedia';
export default function VehicleSpin({id,title}:{id:string;title:string}){
 const colors=verifiedVehicleMedia(id);
 const [color,setColor]=useState(0);
 const [frame,setFrame]=useState(0);
 if(!colors.length)return null;
 const current=colors[color];
 const count=current.frames.length;
 const index=frame%count;
 return <section className="av-market-panel"><h2 className="text-xl mb-3">360° exterior view</h2><img className="av-detail-img" src={current.frames[index]} alt={title+' in '+current.name+' — angle '+Math.round(index/count*360)+'°'} /><input className="w-full mt-3" type="range" min="0" max={count-1} value={index} onChange={e=>setFrame(Number(e.target.value))} aria-label="Rotate vehicle"/><p>{Math.round(index/count*360)}° · {current.name}</p><div className="av-action-links">{colors.map((c,i)=><button key={c.name} type="button" className="av-secondary" aria-pressed={color===i} onClick={()=>{setColor(i);setFrame(0)}}>{c.name}</button>)}</div><p className="av-disclosure"><a href={current.source} target="_blank" rel="noopener noreferrer">Photography source</a> · {current.license}</p></section>
}
