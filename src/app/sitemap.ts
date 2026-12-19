import type { MetadataRoute } from 'next';
import { getSanitySitemapEntries } from '@/sanity/lib/catalog';
import { isSanityConfigured } from '@/sanity/lib/client';

const siteUrl = 'https://www.apex-vault.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/about', '/contact', '/privacy-policy', '/terms'].map((path) => ({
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
