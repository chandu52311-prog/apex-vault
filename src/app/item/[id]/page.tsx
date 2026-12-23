import { cache } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import type { Metadata } from 'next';
import { getSanityItemByIdentifier, getSanityCatalog, getSanitySpareParts } from '@/sanity/lib/catalog';
import SaveProductButton from '@/components/SaveProductButton';
import RelatedProducts from '@/components/RelatedProducts';
import OfficialProductGallery from '@/components/OfficialProductGallery';
import ReferenceProductPhoto from '@/components/ReferenceProductPhoto';
import { detailCollection, detailCollections, licensedReferencePhoto, photoEvidence, selectRelatedProducts, relatedCardData } from '@/lib/product-detail';
import {manufacturerPartEvidence} from '@/lib/catalog-comparison';
import { manufacturerModelProfile } from '@/data/manufacturerModelProfiles';
import { deviceKind } from '@/sanity/lib/quality';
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

function qualifiedItemName(item: Record<string, unknown>) {
  const brand=itemBrand(item),name=itemName(item);
  return name.toLowerCase()===brand.toLowerCase()||name.toLowerCase().startsWith(brand.toLowerCase()+' ')?name:(brand+' '+name).trim();
}

function itemDescription(item: Record<string, unknown>) {
  const part=manufacturerPartEvidence(item);
  if(item._type==='sparePart')return part?`${qualifiedItemName(item)} — manufacturer part ${part.number}, listed model year ${part.year}. Confirm exact vehicle compatibility and availability with an authorized dealer.`:`${qualifiedItemName(item)} — component reference. Exact part number, compatibility and availability require supplier confirmation.`;
  // Raw CMS specifications have not been individually verified; don't advertise them in search snippets.
  return `${qualifiedItemName(item)} — independent model reference. Confirm exact specifications, regional pricing and current availability with the manufacturer or authorized seller.`.trim();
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

  const name = qualifiedItemName(item);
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
    const collection = detailCollection(item._type, deviceKind(item));
    const collectionLabel = detailCollections.find(entry => entry.id === collection)?.label;
    const collectionHref = collection ? '/collections/'+collection : '/';
    const kind = item._type;
    const relatedCatalog = await (kind==='sparePart'?getSanitySpareParts():kind==='car'||kind==='bike'||kind==='gadget'?getSanityCatalog(kind):Promise.resolve([])).catch(()=>[]);
    const related = relatedCardData(item,selectRelatedProducts(item,relatedCatalog.filter(row=>detailCollection(row._type,deviceKind(row))===collection)));
    const breadcrumb = {
      '@context':'https://schema.org', '@type':'BreadcrumbList',
      itemListElement:[
        {'@type':'ListItem',position:1,name:'Apex Vault',item:siteUrl},
        ...(collectionLabel ? [{'@type':'ListItem',position:2,name:collectionLabel,item:siteUrl+collectionHref}] : []),
        {'@type':'ListItem',position:collectionLabel?3:2,name:qualifiedItemName(item),item:`${siteUrl}/item/${encodeURIComponent(String(item.slug ?? item.id))}`}
      ]
    };
    const url = typeof item.manufacturer_url === 'string' ? item.manufacturer_url : null;
    const officialPhotos = Array.isArray(item.official_photos) ? item.official_photos as OfficialPhoto[] : [];
    const referencePhoto = licensedReferencePhoto(item);
    const evidence = photoEvidence(item.media_status,officialPhotos.length,Boolean(referencePhoto));
    const profile=manufacturerModelProfile(item);
    const partEvidence=kind==='sparePart'?manufacturerPartEvidence(item):null;
    const assembly = item._type === 'car' && /911 gt3 rs/i.test(name) ? 'porsche-911-gt3-rs' :
      item._type === 'bike' && /panigale v4 r/i.test(name) ? 'ducati-panigale-v4-r' : null;
    return <main className="av-site av-product-page"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumb).replace(/</g,'\\u003c')}}/>
      <header className="av-detail-header">
        <Link href="/" className="av-brand"><img className="av-mark" src="/apex-vault-logo.png" alt="" width={72} height={72}/><span>APEX <strong>VAULT</strong><small>Global luxury discovery</small></span></Link>
        <nav aria-label="Product collections">{detailCollections.map(entry=><Link key={entry.id} href={'/collections/'+entry.id} aria-current={entry.id===collection?'page':undefined}>{entry.label}</Link>)}</nav>
      </header>
      <div className="av-detail">
      <nav className="av-detail-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link>{collectionLabel&&<><span aria-hidden="true">/</span><Link href={collectionHref}>{collectionLabel}</Link></>}<span aria-hidden="true">/</span><span aria-current="page">{name}</span></nav>
      <div className="av-detail-grid">
        <div className="av-detail-photography">
          {officialPhotos.length ? <OfficialProductGallery key={String(item.id)} photos={officialPhotos} title={name}/> : <ReferenceProductPhoto key={String(item.id)} photo={referencePhoto} title={name} brand={itemBrand(item)}/>}
          <div className="av-photo-evidence"><span className={'av-photo-evidence-status'+(officialPhotos.length?' av-photo-evidence-approved':'')}>{evidence.label}</span><p>{evidence.detail}</p>{!officialPhotos.length&&url&&<a href={url} target="_blank" rel="noopener noreferrer">View manufacturer information ↗</a>}</div>
        </div>
        <div className="av-product-summary"><p className="av-kicker">{itemBrand(item)} · {String(item.category ?? item.tier ?? 'Collection')}</p><h1>{name}</h1>
          {Boolean(item.fitment) && <p>{String(item.fitment)}</p>}
          {kind==='sparePart'&&<section className="av-photo-evidence" aria-label="Part number and fitment evidence"><span className="av-photo-evidence-status">{partEvidence?'Manufacturer-listed part number':'Exact part number awaiting verification'}</span>{partEvidence&&<><p><strong>{partEvidence.number}</strong> · Listed model year: {partEvidence.year}</p>{partEvidence.installationNote&&<p>{partEvidence.installationNote}</p>}<a href={partEvidence.source} target="_blank" rel="noopener noreferrer">Manufacturer fitment evidence ↗</a></>}<p>Check the exact vehicle configuration and part compatibility with an authorized dealer before ordering.</p></section>}
          <p>{item._type==='sparePart' && typeof item.description==='string' ? item.description : 'Explore this model with the manufacturer. Specifications, trims, colors, availability and pricing vary by market and model year.'}</p>
          {profile&&<section className="av-photo-evidence" aria-label="Manufacturer model specifications"><span className="av-photo-evidence-status">Manufacturer model reference</span><p>{profile.scope}</p><p>{profile.summary}</p><dl>{profile.specs.map(([label,value])=><div key={label}><dt><strong>{label}</strong></dt><dd>{value}</dd></div>)}</dl><a href={profile.source} target="_blank" rel="noopener noreferrer">Official specification source ↗</a></section>}
          <div className="av-product-quick-actions"><SaveProductButton id={String(item.id)} title={name}/><a href="#product-purchase" className="av-secondary">View purchase options ↓</a></div>
          <div id="product-purchase"><MarketActions productId={String(item.id)} brand={itemBrand(item)} model={name} kind={String(item._type)} category={String(item.category??'')} manufacturerUrl={url??''} collector={Boolean(item.collector)}/></div>
          {assembly && <p><Link href={'/assembly/'+assembly} className="av-header-link">Explore assembly studio ↗</Link></p>}
        </div>
      </div>
      {(item._type==='car'||item._type==='bike')&&<VehicleSpin id={String(item.id)} title={name}/>}
      {collection&&collectionLabel&&<RelatedProducts cards={related} collection={collection} collectionLabel={collectionLabel}/>}
      <div className="av-detail-continue"><Link href={collectionHref} className="av-secondary">← Browse {collectionLabel?.toLowerCase()??'all collections'}</Link><Link href="/guides" className="av-header-link">Buying guides ↗</Link></div>
      <p className="av-disclosure">{item.media_status==='complete'?item.media_origin==='licensed-independent'?'Verified licensed product gallery (includes independent photography).':'Verified manufacturer gallery.':item.media_status==='partial'?'Verified photos available; additional angles awaiting verification.':'Model reference only; HD gallery awaiting verification.'} No unverified prices, inventory or configurations are published.</p>
    </div><Footer/></main>;
  }
}
