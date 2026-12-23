import { cache } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import type { Metadata } from 'next';
import { getSanityItemByIdentifier } from '@/sanity/lib/catalog';
import OfficialProductGallery from '@/components/OfficialProductGallery';
import type {OfficialPhoto} from '@/sanity/lib/official-gallery';
import VehicleSpin from '@/components/VehicleSpin';
import MarketActions from '@/components/MarketActions';
import { notFound } from 'next/navigation';

const siteUrl = 'https://www.apex-vault.app';
const getItem = cache((id: string) => getSanityItemByIdentifier(id));

type PageProps = {
  params: Promise<{ id: string }>;
};

function itemName(item: Record<string, unknown>) {
  return String(item.model_name ?? item.name ?? 'Luxury item');
}

function itemBrand(item: Record<string, unknown>) {
  return String(item.brand ?? (item._type === 'sparePart' ? 'Performance component' : ''));
}

function itemDescription(item: Record<string, unknown>) {
  // Raw CMS specifications have not been individually verified; don't advertise them in search snippets.
  return `${itemBrand(item)} ${itemName(item)} — independent model reference. Confirm exact specifications, regional pricing and current availability with the manufacturer or authorized seller.`.trim();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const item = await getItem(id).catch(() => null);
  if (!item) {
    return {
      title: 'Luxury Registry Item | Apex Vault',
      description: 'This model is not available in the curated catalog.',
      robots: { index: false, follow: false },
      alternates: { canonical: `${siteUrl}/item/${encodeURIComponent(id)}` },
    };
  }

  const name = `${itemBrand(item)} ${itemName(item)}`.trim();
  const canonical = `${siteUrl}/item/${encodeURIComponent(String(item.slug ?? item._id ?? item.id))}`;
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
  const item = await getItem(id).catch(() => null);

  if (!item) notFound();
  {
    const name = itemName(item);
    const breadcrumb = {
      '@context':'https://schema.org', '@type':'BreadcrumbList',
      itemListElement:[
        {'@type':'ListItem',position:1,name:'Apex Vault',item:siteUrl},
        {'@type':'ListItem',position:2,name:`${itemBrand(item)} ${name}`.trim(),item:`${siteUrl}/item/${encodeURIComponent(String(item.slug ?? item.id))}`}
      ]
    };
    const url = typeof item.manufacturer_url === 'string' ? item.manufacturer_url : null;
    const thumbnail = typeof item.thumbnail_url === 'string' ? item.thumbnail_url : null;
    const officialPhotos = Array.isArray(item.official_photos) ? item.official_photos as OfficialPhoto[] : [];
    const assembly = item._type === 'car' && /911 gt3 rs/i.test(name) ? 'porsche-911-gt3-rs' :
      item._type === 'bike' && /panigale v4 r/i.test(name) ? 'ducati-panigale-v4-r' : null;
    return <main className="av-site"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumb).replace(/</g,'\\u003c')}}/><div className="av-detail">
      <Link href="/" className="av-header-link">← Back to the collection</Link>
      <div className="av-detail-grid">
        <div>{officialPhotos.length ? <OfficialProductGallery key={String(item.id)} photos={officialPhotos} title={name}/> : <>{thumbnail ? <img className="av-detail-img" src={thumbnail} alt={name}/> : <div className="av-detail-img av-no-photo"><span>{itemBrand(item)}</span><small>Photography awaiting verification</small></div>}
        {typeof item.thumbnail_attribution === 'string' && <p className="av-disclosure">Model reference photo · {item.thumbnail_attribution}{typeof item.thumbnail_source === 'string' && <> · <a href={item.thumbnail_source} target="_blank" rel="noopener noreferrer">Photo source</a></>}{typeof item.thumbnail_license === 'string' && <> · <a href={item.thumbnail_license} target="_blank" rel="noopener noreferrer">License</a></>}</p>}</>}</div>
        <div><p className="av-kicker">{itemBrand(item)} · {String(item.category ?? item.tier ?? 'Collection')}</p><h1>{name}</h1>
          {Boolean(item.fitment) && <p>{String(item.fitment)}</p>}
          <p>{item._type==='sparePart' && typeof item.description==='string' ? item.description : 'Explore this model with the manufacturer. Specifications, trims, colors, availability and pricing vary by market and model year.'}</p>
          <MarketActions productId={String(item.id)} brand={itemBrand(item)} model={name} kind={String(item._type)} category={String(item.category??'')} manufacturerUrl={url??''} collector={Boolean(item.collector)}/>
          {assembly && <p><Link href={'/assembly/'+assembly} className="av-header-link">Explore assembly studio ↗</Link></p>}
        </div>
      </div>
      {(item._type==='car'||item._type==='bike')&&<VehicleSpin id={String(item.id)} title={name}/>}
      <p className="av-disclosure">{item.media_status==='complete'?'Verified manufacturer gallery.':item.media_status==='partial'?'Verified photos available; additional angles awaiting verification.':'Model reference only; official HD gallery awaiting verification.'} No unverified prices, inventory or configurations are published.</p>
    </div><Footer/></main>;
  }
}
