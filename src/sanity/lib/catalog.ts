import {cache} from 'react';
import { fetchSanity } from './client';
import { curateCatalog, normalizeRecord, applyVerifiedPhoto, manufacturerUrl } from './quality';
import { applyOfficialMedia } from './official-gallery';
import { collectorModels } from '@/data/collectorModels';
import { verifiedParts } from '@/data/verifiedParts';

export type SanityCatalogType = 'car' | 'bike' | 'gadget';

const officialMedia = `{sourceKind,reuseScope,reviewStatus,reviewedIdentity,reviewedAssetId,viewLabel,finishName,credit,sourceUrl,licenseUrl,identityEvidenceUrl,identityEvidence,sha256,perceptualHash,"assetId":asset->_id,"url":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,"mime":asset->mimeType}`;
const catalogProjection = `{
  "_id": _id,
  "_type": _type,
  "_updatedAt": _updatedAt,
  "slug": coalesce(slug.current, _id),
  "id": coalesce(slug.current, _id),
  brand,
  model_name,
  tier,
  category,
  year,
  base_price_inr,
  base_price_usd,
  price_inr,
  price_usd,
  current_price_inr,
  current_price_usd,
  "ex_showroom_inr": base_price_inr,
  "price": price_inr,
  "thumbnail_url": coalesce(thumbnail.asset->url, image.asset->url),
  "thumbnail_attribution": coalesce(thumbnail.alt, image.alt),
  "official_cover": select(thumbnail.reviewStatus=="approved" => thumbnail${officialMedia}, image.reviewStatus=="approved" => image${officialMedia}),
  "official_angles": gallery[reviewStatus=="approved"]${officialMedia},
  trim,variant,region,sku,manufacturerPartNumber,fitment,fitmentEvidenceUrl,compatible_model_slug,
  specs,
  "engine_displacement": specs.engine,
  "max_power": specs.horsepower,
  "torque": specs.torque,
  "transmission": specs.transmission,
  "fuel_type": specs.fuel,
  "top_speed_kmh": specs.top_speed,
  "amazon_affiliate_url": amazon_url,
  "flipkart_affiliate_url": flipkart_url,
  "ebay_url": ebay_url,
  "cj_url": cj_url
}`;


const itemProjection = `{
  "_id": _id,
  "_type": _type,
  "slug": coalesce(slug.current, _id),
  "id": coalesce(slug.current, _id),
  brand,
  model_name,
  name,
  tier,
  category,
  year,
  base_price_inr,
  base_price_usd,
  price_inr,
  price_usd,
  current_price_inr,
  current_price_usd,
  "ex_showroom_inr": base_price_inr,
  "price": price_inr,
  "thumbnail_url": coalesce(thumbnail.asset->url, image.asset->url),
  "thumbnail_attribution": coalesce(thumbnail.alt, image.alt),
  "image_url": image.asset->url,
  "gallery": gallery[].asset->url,
  "gallery_attributions": gallery[].alt,
  "image_attribution": image.alt,
  "official_cover": select(thumbnail.reviewStatus=="approved" => thumbnail${officialMedia}, image.reviewStatus=="approved" => image${officialMedia}),
  "official_angles": gallery[reviewStatus=="approved"]${officialMedia},
  trim,variant,region,sku,manufacturerPartNumber,fitmentEvidenceUrl,
  colors[]{name, hex, "image": image.asset->url, "image_attribution": image.alt},
  specs,
  "engine_displacement": specs.engine,
  "max_power": specs.horsepower,
  "torque": specs.torque,
  "transmission": specs.transmission,
  "fuel_type": specs.fuel,
  "top_speed_kmh": specs.top_speed,
  vehicle_system,
  "vehicle_id": compatible_model_slug,
  compatible_model_slug,
  description,
  fitment,
  "amazon_affiliate_url": coalesce(amazon_url, amazon_affiliate_url),
  "flipkart_affiliate_url": coalesce(flipkart_url, flipkart_affiliate_url),
  ebay_url,
  "cj_url": coalesce(cj_url, cj_affiliate_url),
  "cj_affiliate_url": cj_affiliate_url
}`;

function prepare(row:Record<string,unknown>,kind:SanityCatalogType,detail=false) {
  const normalized=normalizeRecord(row,kind);
  return applyOfficialMedia(row,{...normalized,manufacturer_url:normalized.manufacturer_url??manufacturerUrl(normalized)},detail);
}

export const getSanityCatalog = cache(async (type: SanityCatalogType) => {
  const rows = await fetchSanity<Record<string, unknown>[]>(
    `*[_type == $type && !(_id in path("drafts.**"))] | order(brand asc, model_name asc) ${catalogProjection}`,
    { type },
  );
  const models = curateCatalog(rows,type,(row,kind)=>prepare(row,kind));
  const extras = collectorModels.filter(x=>x._type===type && !models.some(y=>String(y.brand).toLowerCase()===String(x.brand).toLowerCase() && String(y.model_name).toLowerCase()===String(x.model_name).toLowerCase()));
  return [...models, ...extras.map(row=>applyOfficialMedia(row,applyVerifiedPhoto(row,type)))];
});

export async function getSanityCatalogItem(
  type: SanityCatalogType,
  id: string,
) {
  const row = await fetchSanity<Record<string, unknown> | null>(
    `*[_type == $type && !(_id in path("drafts.**")) && (_id == $id || slug.current == $id)][0] ${catalogProjection}`,
    { type, id },
  );
  if (!row) return null;
  return getSanityItemByIdentifier(id,type);
}

export async function getSanityItemByIdentifier(
  id: string,
  type?: SanityCatalogType | 'sparePart',
): Promise<Record<string, unknown> | null> {
  const extra = collectorModels.find(x=>x.id===id && (!type || x._type===type));
  if(extra) return applyOfficialMedia(extra,applyVerifiedPhoto(extra, extra._type as SanityCatalogType),true);
  const knownPart = verifiedParts.find(part => part.id === id);
  if (knownPart && (!type || type === 'sparePart')) return {...knownPart, slug: knownPart.id};
  if (type === 'sparePart') return null;
  const typeFilter = type ? '&& _type == $type' : '';
  const params: Record<string, string> = type ? { id, type } : { id };
  const row = await fetchSanity<Record<string, unknown> | null>(
    `*[_type in ["car", "bike", "gadget"] && !(_id in path("drafts.**")) && (_id == $id || slug.current == $id) ${typeFilter}][0] ${itemProjection}`,
    params,
  );
  if (!row) return null;
  const kind = row._type as SanityCatalogType;
  // Direct URLs must follow the same curated identity rules as collection cards.
  // Unreviewed alternative records remain in CMS for research, not public product pages.
  const curated = await getSanityCatalog(kind);
  if (!curated.some(model => model.id === row.id && model._id === row._id)) return null;
  return prepare(row,kind,true);
}

export async function getSanitySpareParts(): Promise<Record<string, unknown>[]> {
  return verifiedParts;
}

export async function getSanitySitemapEntries() {
  const groups = await Promise.all((['car','bike','gadget'] as const).map(getSanityCatalog));
  return groups.flat().concat(verifiedParts).map(row => ({slug:String(row.id), updatedAt: typeof row._updatedAt === 'string' ? row._updatedAt : undefined}));
}
