import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/studio','/api/'],
    },
    sitemap: 'https://www.apex-vault.app/sitemap.xml',
  };
}
