import type { OfficialPhoto } from './official-gallery';

const finishKey = (finish: string) => finish.trim().toLowerCase();

export function galleryView(photos: OfficialPhoto[], assetId: string) {
  const current = photos.find(photo => photo.assetId === assetId) ?? photos[0];
  const angles = current ? photos.filter(photo => finishKey(photo.finish) === finishKey(current.finish)) : [];
  const firstByFinish = new Map<string, OfficialPhoto>();
  for (const photo of photos) {
    if (!firstByFinish.has(finishKey(photo.finish))) firstByFinish.set(finishKey(photo.finish), photo);
  }
  const finishes = [...firstByFinish.values()];
  return { current, angles, finishes, index: current ? angles.findIndex(photo => photo.assetId === current.assetId) : -1 };
}

export function shiftGallery(photos: OfficialPhoto[], assetId: string, step: -1 | 1) {
  const { angles, index } = galleryView(photos, assetId);
  return angles.length ? angles[(index + step + angles.length) % angles.length].assetId : '';
}

// These are small previews of the same approved native asset. Full-size viewing
// always uses the unmodified original URL; no upscaling, colour edits or AI.
export function galleryThumbnail(photo: OfficialPhoto) {
  const url = new URL(photo.url);
  url.searchParams.set('w', String(Math.min(240, photo.width)));
  return url.toString();
}
