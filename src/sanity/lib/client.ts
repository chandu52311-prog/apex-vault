import { createClient } from '@sanity/client';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';

export const sanityDataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
export const isSanityConfigured = Boolean(projectId);

export const sanityClient = isSanityConfigured
  ? createClient({
      projectId,
      dataset: sanityDataset,
      apiVersion: '2025-02-19',
      useCdn: true,
      perspective: "published",
    })
  : null;

export async function fetchSanity<T>(
  query: string,
  params: Record<string, string> = {},
): Promise<T> {
  if (!sanityClient) {
    throw new Error('Sanity is not configured. Set NEXT_PUBLIC_SANITY_PROJECT_ID.');
  }
  return sanityClient.fetch<T>(query, params);
}
