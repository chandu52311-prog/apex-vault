'use client';

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, TouchEvent } from 'react';
import type { OfficialPhoto } from '@/sanity/lib/official-gallery';
import { galleryThumbnail, galleryView, shiftGallery, galleryPreview, galleryResponsiveSources } from '@/sanity/lib/gallery-view';

export default function OfficialProductGallery({ photos, title }: { photos: OfficialPhoto[]; title: string }) {
  const [selected, setSelected] = useState(photos[0]?.assetId ?? '');
  const [failed, setFailed] = useState<string[]>([]);
  const [previewFailed, setPreviewFailed] = useState<string[]>([]);
  const [nativeFailed, setNativeFailed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [thumbFailed, setThumbFailed] = useState<string[]>([]);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { current, angles, finishes, index } = galleryView(photos, selected);
  useEffect(() => {
    if (viewerOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [viewerOpen]);
  if (!current) return null;

  const rememberFailure = (id: string, thumbnail = false) => {
    (thumbnail ? setThumbFailed : setFailed)(old => old.includes(id) ? old : [...old, id]);
  };
  const select = (id: string) => { setSelected(id); setZoom(false); };
  const shift = (step: -1 | 1) => select(shiftGallery(photos, current.assetId, step));
  const onKeyDown = (event: KeyboardEvent) => {
    if (angles.length < 2) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      shift(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  const startTouch = (event: TouchEvent) => {
    const point = event.touches[0];
    touch.current = event.touches.length === 1 && point ? { x: point.clientX, y: point.clientY } : null;
  };
  const endTouch = (event: TouchEvent) => {
    const start = touch.current, end = event.changedTouches[0];
    touch.current = null;
    if (!start || !end || zoom || angles.length < 2) return;
    const dx = end.clientX - start.x, dy = end.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) shift(dx < 0 ? 1 : -1);
  };
  const open = () => { setZoom(false); setViewerOpen(true); };
  const close = () => dialog.current?.close();
  const picture = (inViewer = false) => {
    const id = current.assetId;
    const broken = (inViewer ? nativeFailed : failed).includes(id);
    const fallback = previewFailed.includes(id);
    const key = (inViewer ? 'native:' : fallback ? 'fallback:' : 'preview:') + id;
    const retry = () => {
      setFailed(old => old.filter(value => value !== id));
      setNativeFailed(old => old.filter(value => value !== id));
      setPreviewFailed(old => old.filter(value => value !== id));
      setLoaded(old => old.filter(value => !value.endsWith(':'+id)));
    };
    if (broken) return <div className="av-detail-img av-no-photo"><small role="status">Image temporarily unavailable</small><button className="av-secondary" type="button" onClick={retry}>Retry image</button></div>;
    return <div className={inViewer ? 'av-full-image-wrap' : 'av-preview-image-wrap'} aria-busy={!loaded.includes(key)}>
      <img key={key} className={inViewer ? 'av-full-photo' : 'av-detail-img'} src={inViewer || fallback ? current.url : galleryPreview(current, 1440)}
        srcSet={inViewer || fallback ? undefined : galleryResponsiveSources(current)} sizes={inViewer || fallback ? undefined : '(max-width: 820px) 100vw, 55vw'}
        alt={title + ' — ' + current.finish + ' — ' + current.view} width={current.width} height={current.height}
        decoding="async" onLoad={() => setLoaded(old => old.includes(key) ? old : [...old,key])}
        onError={() => {
          if (inViewer) setNativeFailed(old => [...new Set([...old,id])]);
          else if (!fallback) setPreviewFailed(old => [...new Set([...old,id])]);
          else rememberFailure(id);
        }} draggable={false}/>
      {!loaded.includes(key) && <span className="av-gallery-loading" role="status">Loading photograph…</span>}
    </div>;
  };
  const thumbnail = (photo: OfficialPhoto) => thumbFailed.includes(photo.assetId) || failed.includes(photo.assetId)
    ? <span>{photo.view}</span>
    : <img src={galleryThumbnail(photo)} alt="" loading="lazy" decoding="async" onError={() => rememberFailure(photo.assetId, true)}/>;
  const arrows = () => angles.length > 1 && <>
    <button className="av-gallery-prev" type="button" aria-label="Previous image" onClick={() => shift(-1)}>‹</button>
    <button className="av-gallery-next" type="button" aria-label="Next image" onClick={() => shift(1)}>›</button>
  </>;
  const count = `${index + 1} / ${angles.length}`;

  return <section className="av-official-gallery" aria-label={title + ' verified product photography'} data-testid="official-gallery" onKeyDown={onKeyDown}>
    <div className="av-gallery-stage" onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }}>
      {picture()}
      {arrows()}
      <button ref={opener} className="av-gallery-expand" type="button" onClick={open} aria-label="Open full-screen HD gallery">⤢ Full screen</button>
      <span className="av-gallery-counter" aria-live="polite">{count}</span>
    </div>
    {finishes.length > 1 && <div className="av-gallery-finish-section">
      <p>Finish: <strong>{current.finish}</strong></p>
      <div className="av-gallery-finishes" aria-label="Verified finishes">{finishes.map(photo => <button className="av-finish-choice" key={photo.assetId} type="button" title={photo.finish} aria-label={'Select ' + photo.finish} aria-pressed={photo.finish.trim().toLowerCase() === current.finish.trim().toLowerCase()} onClick={() => select(photo.assetId)}>{thumbnail(photo)}<span>{photo.finish}</span></button>)}</div>
    </div>}
    <div className="av-gallery-thumbs" aria-label="Product angles">{angles.map(photo => <button key={photo.assetId} type="button" title={photo.view} aria-label={photo.view} aria-pressed={photo.assetId === current.assetId} onClick={() => select(photo.assetId)}>{thumbnail(photo)}</button>)}</div>
    <p className="av-gallery-description" aria-live="polite">{current.finish} · {current.view} · {current.width} × {current.height}</p>
    <p className="av-disclosure av-gallery-credits">{current.sourceKind==='open-licensed-photographer'?'Independent licensed photograph · ':''}{current.credit} · <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer">Original source</a> · <a href={current.licenseUrl} target="_blank" rel="noopener noreferrer">Reuse permission</a> · <a href={current.url} target="_blank" rel="noopener noreferrer">Open original HD image</a>{current.sourceKind==='open-licensed-photographer'?' · Display previews resized; original license applies.':''}</p>
    <dialog ref={dialog} className="av-gallery-dialog" aria-label={title + ' full-screen gallery'} onClose={() => { setViewerOpen(false); setZoom(false); opener.current?.focus(); }}>
      {viewerOpen && <><div className="av-full-toolbar">
        <div><strong>{title}</strong><small>{current.finish} · {current.view} · {count}</small></div>
        <button type="button" onClick={() => setZoom(value => !value)} aria-pressed={zoom} disabled={nativeFailed.includes(current.assetId)}>{zoom ? 'Fit image' : 'Actual size'}</button>
        <button type="button" onClick={close} aria-label="Close full-screen gallery">✕</button>
      </div>
      <div className="av-full-stage">
        <div className={'av-full-scroll' + (zoom ? ' av-full-zoom' : '')} onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }}>
          {picture(true)}
        </div>
        {arrows()}
      </div>
      <div className="av-gallery-thumbs av-full-thumbs" aria-label="Full-screen product angles">{angles.map(photo => <button key={photo.assetId} type="button" aria-label={photo.view} aria-pressed={photo.assetId === current.assetId} onClick={() => select(photo.assetId)}>{thumbnail(photo)}</button>)}</div>
      </>}
    </dialog>
  </section>;
}
