import type { MetadataRoute } from 'next';
import { getSanitySitemapEntries } from '@/sanity/lib/catalog';
import { isSanityConfigured } from '@/sanity/lib/client';

import {collectionTabs} from '@/lib/catalog-page';
import {guides} from '@/data/guides';
const siteUrl = 'https://www.apex-vault.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/about', '/contact', '/privacy-policy', '/terms','/affiliate-disclosure','/guides',...guides.map(g=>'/guides/'+g.slug),...collectionTabs.map(c=>'/collections/'+c)].map((path) => ({
    url: `${siteUrl}${path}`,
  }));
  const items = isSanityConfigured ? await getSanitySitemapEntries() : [];

  return [
    ...staticRoutes,
    ...items.map((item) => ({
      url: `${siteUrl}/item/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
    })),
  ];
}
