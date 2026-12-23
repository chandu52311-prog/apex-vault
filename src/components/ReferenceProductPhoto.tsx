'use client';
import {useEffect,useRef,useState} from 'react';

type Photo={url:string;source:string;license:string;credit:string};
export default function ReferenceProductPhoto({photo,title,brand}:{photo:Photo|null;title:string;brand:string}){
 const [failed,setFailed]=useState(false);
 const [opened,setOpened]=useState(false);
 const [fullFailed,setFullFailed]=useState(false);
 const opener=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(opened&&dialog.current&&!dialog.current.open)dialog.current.showModal()},[opened]);
 const showPhoto=photo&&!failed;
 return <section className="av-reference-media" aria-label={title+' model reference photography'}>
   <div className="av-reference-stage">
    {showPhoto?<img className="av-detail-img" src={photo.url} alt={title+' — model reference only'} decoding="async" onError={()=>setFailed(true)}/>:<div className="av-detail-img av-no-photo"><span>{brand||title}</span><small>{photo?'Reference image could not load':'Official product photography awaiting verification'}</small>{photo&&<button className="av-secondary" type="button" onClick={()=>setFailed(false)}>Retry image</button>}</div>}
    {showPhoto&&<button ref={opener} className="av-gallery-expand" type="button" onClick={()=>{setFullFailed(false);setOpened(true)}}>⤢ Enlarge reference photo</button>}
    <span className="av-reference-label">{showPhoto?'Reference image':'No verified image'}</span>
   </div>
   {photo&&<p className="av-disclosure">{photo.credit} · <a href={photo.source} target="_blank" rel="noopener noreferrer">Photo source</a> · <a href={photo.license} target="_blank" rel="noopener noreferrer">License</a></p>}
   <dialog className="av-gallery-dialog av-reference-dialog" aria-label={title+' reference photo viewer'} ref={dialog} onClose={()=>{setOpened(false);opener.current?.focus()}}>
    {opened&&photo&&<><div className="av-full-toolbar"><div><strong>{title}</strong><small>Reference photo · not an approved exact-variant gallery</small></div><button type="button" onClick={()=>dialog.current?.close()} aria-label="Close reference photo">✕</button></div><div className="av-full-stage">{fullFailed?<div className="av-no-photo"><small>Image unavailable</small><button className="av-secondary" onClick={()=>setFullFailed(false)}>Retry image</button></div>:<img className="av-reference-full-photo" src={photo.url} alt={title+' — reference only'} onError={()=>setFullFailed(true)}/>}</div><p className="av-disclosure">{photo.credit} · <a href={photo.source} target="_blank" rel="noopener noreferrer">Open original source</a></p></>}
   </dialog>
 </section>
}
