'use client';

import { useRef, useState } from 'react';
import type { KeyboardEvent, TouchEvent } from 'react';
import type { OfficialPhoto } from '@/sanity/lib/official-gallery';
import { galleryThumbnail, galleryView, shiftGallery } from '@/sanity/lib/gallery-view';

export default function OfficialProductGallery({ photos, title }: { photos: OfficialPhoto[]; title: string }) {
  const [selected, setSelected] = useState(photos[0]?.assetId ?? '');
  const [failed, setFailed] = useState<string[]>([]);
  const [thumbFailed, setThumbFailed] = useState<string[]>([]);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { current, angles, finishes, index } = galleryView(photos, selected);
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
  const open = () => { setZoom(false); if (dialog.current && !dialog.current.open) dialog.current.showModal(); };
  const close = () => dialog.current?.close();
  const picture = (inViewer = false) => failed.includes(current.assetId)
    ? <div className="av-detail-img av-no-photo" role="status"><small>Image temporarily unavailable</small></div>
    : <img className={inViewer ? 'av-full-photo' : 'av-detail-img'} src={current.url} alt={title + ' — ' + current.finish + ' — ' + current.view} width={current.width} height={current.height} onError={() => rememberFailure(current.assetId)} draggable={false}/>;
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
    <p className="av-disclosure av-gallery-credits">{current.credit} · <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer">Original source</a> · <a href={current.licenseUrl} target="_blank" rel="noopener noreferrer">Reuse permission</a> · <a href={current.url} target="_blank" rel="noopener noreferrer">Open original HD image</a></p>
    <dialog ref={dialog} className="av-gallery-dialog" aria-label={title + ' full-screen gallery'} onClose={() => { setZoom(false); opener.current?.focus(); }}>
      <div className="av-full-toolbar">
        <div><strong>{title}</strong><small>{current.finish} · {current.view} · {count}</small></div>
        <button type="button" onClick={() => setZoom(value => !value)} aria-pressed={zoom} disabled={failed.includes(current.assetId)}>{zoom ? 'Fit image' : 'Actual size'}</button>
        <button type="button" onClick={close} aria-label="Close full-screen gallery">✕</button>
      </div>
      <div className="av-full-stage">
        <div className={'av-full-scroll' + (zoom ? ' av-full-zoom' : '')} onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }}>
          {picture(true)}
        </div>
        {arrows()}
      </div>
      <div className="av-gallery-thumbs av-full-thumbs" aria-label="Full-screen product angles">{angles.map(photo => <button key={photo.assetId} type="button" aria-label={photo.view} aria-pressed={photo.assetId === current.assetId} onClick={() => select(photo.assetId)}>{thumbnail(photo)}</button>)}</div>
    </dialog>
  </section>;
}
