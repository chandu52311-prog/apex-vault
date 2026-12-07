import { cache } from 'react';
import type { Metadata } from 'next';
import { getSanityItemByIdentifier } from '@/sanity/lib/catalog';
import { isSanityConfigured } from '@/sanity/lib/client';
import ItemDetailClient from './item-detail-client';

const siteUrl = 'https://www.apex-vault.app';
const getItem = cache((id: string) => getSanityItemByIdentifier(id));

type PageProps = {
  params: Promise<{ id: string }>;
};

function itemName(item: Record<string, unknown>) {
  return String(item.model_name ?? item.name ?? 'Luxury item');
}

function itemBrand(item: Record<string, unknown>) {
  return String(item.brand ?? (item._type === 'sparePart' ? 'Apex Vault OEM' : ''));
}

function itemDescription(item: Record<string, unknown>) {
  const specs = item.specs;
  const specText = typeof specs === 'object' && specs !== null
    ? Object.entries(specs as Record<string, unknown>)
        .filter(([, value]) => typeof value === 'string' || typeof value === 'number')
        .map(([key, value]) => `${key.replace(/_/g, ' ')}: ${value}`)
        .join('; ')
    : '';
  const description = typeof item.description === 'string' ? item.description : '';
  return [description, specText]
    .filter(Boolean)
    .join(' — ')
    .slice(0, 300) || `${itemBrand(item)} ${itemName(item)} specifications and pricing from Apex Vault.`;
}

function pricesFor(item: Record<string, unknown>) {
  const inr = Number(
    item.base_price_inr ??
    item.price_inr ??
    item.current_price_inr,
  );
  const usd = Number(
    item.base_price_usd ??
    item.price_usd ??
    item.current_price_usd,
  );
  return [
    ...(Number.isFinite(inr) && inr > 0 ? [{ priceCurrency: 'INR', price: inr }] : []),
    ...(Number.isFinite(usd) && usd > 0 ? [{ priceCurrency: 'USD', price: usd }] : []),
  ];
}

function jsonLdFor(item: Record<string, unknown>) {
  const canonical = `${siteUrl}/item/${encodeURIComponent(String(item.slug ?? item._id))}`;
  const images = [
    item.thumbnail_url,
    ...(Array.isArray(item.gallery) ? item.gallery : []),
    ...(Array.isArray(item.colors)
      ? item.colors.map((color) =>
          typeof color === 'object' && color !== null
            ? (color as Record<string, unknown>).image
            : null,
        )
      : []),
    item.image_url,
  ].filter((image): image is string => typeof image === 'string' && image.startsWith('https://'));
  const offers = pricesFor(item).map((price) => ({
    '@type': 'Offer',
    ...price,
    url: canonical,
  }));
  const product = {
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name: `${itemBrand(item)} ${itemName(item)}`.trim(),
    description: itemDescription(item),
    brand: { '@type': 'Brand', name: itemBrand(item) },
    image: [...new Set(images)],
    category: String(item.category ?? item._type ?? 'Luxury item'),
    ...(offers.length ? { offers } : {}),
  };
  const graph: Record<string, unknown>[] = [product];

  if (item._type === 'car' || item._type === 'bike') {
    const specs = typeof item.specs === 'object' && item.specs !== null
      ? item.specs as Record<string, unknown>
      : {};
    graph.push({
      '@type': 'Vehicle',
      '@id': `${canonical}#vehicle`,
      name: product.name,
      model: itemName(item),
      brand: product.brand,
      image: product.image,
      vehicleEngine: specs.engine,
      vehicleTransmission: specs.transmission,
      fuelType: specs.fuel,
      speed: specs.top_speed,
      offers,
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const item = isSanityConfigured ? await getItem(id) : null;
  if (!item) {
    return {
      title: 'Luxury Registry Item | Apex Vault',
      description: 'Explore verified luxury vehicles and flagship technology at Apex Vault.',
      alternates: { canonical: `${siteUrl}/item/${encodeURIComponent(id)}` },
    };
  }

  const name = `${itemBrand(item)} ${itemName(item)}`.trim();
  const canonical = `${siteUrl}/item/${encodeURIComponent(String(item.slug ?? item._id))}`;
  const image = typeof item.thumbnail_url === 'string'
    ? item.thumbnail_url
    : typeof item.image_url === 'string'
      ? item.image_url
      : undefined;

  return {
    title: `${name} | Apex Vault`,
    description: itemDescription(item),
    alternates: { canonical },
    openGraph: {
      title: `${name} | Apex Vault`,
      description: itemDescription(item),
      url: canonical,
      siteName: 'Apex Vault',
      type: 'website',
      ...(image ? { images: [{ url: image, alt: name }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: `${name} | Apex Vault`,
      description: itemDescription(item),
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ItemDetailPage({ params }: PageProps) {
  const { id } = await params;
  const item = isSanityConfigured ? await getItem(id) : null;

  return (
    <>
      {item && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdFor(item)).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <ItemDetailClient />
    </>
  );
}
