import { createImageUrlBuilder } from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';
import { sanityDataset } from './client';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';

const imageBuilder = projectId
  ? createImageUrlBuilder({ projectId, dataset: sanityDataset })
  : null;

export function urlFor(source: SanityImageSource) {
  if (!imageBuilder) {
    throw new Error('Sanity image URLs require NEXT_PUBLIC_SANITY_PROJECT_ID.');
  }
  return imageBuilder.image(source);
}
