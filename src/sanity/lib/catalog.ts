import { fetchSanity } from './client';

export type SanityCatalogType = 'car' | 'bike' | 'gadget';

const catalogProjection = `{
  "_id": _id,
  "_type": _type,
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
  "gallery": gallery[].asset->url,
  "gallery_attributions": gallery[].alt,
  colors[]{name, hex, "image": image.asset->url, "image_attribution": image.alt},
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

export async function getSanityCatalog(type: SanityCatalogType) {
  return fetchSanity<Record<string, unknown>[]>(
    `*[_type == $type] | order(brand asc, model_name asc) ${catalogProjection}`,
    { type },
  );
}

export async function getSanityCatalogItem(
  type: SanityCatalogType,
  id: string,
) {
  return fetchSanity<Record<string, unknown> | null>(
    `*[_type == $type && (_id == $id || slug.current == $id)][0] ${catalogProjection}`,
    { type, id },
  );
}

export async function getSanityItemByIdentifier(
  id: string,
  type?: SanityCatalogType | 'sparePart',
) {
  const typeFilter = type ? '&& _type == $type' : '';
  const params: Record<string, string> = type ? { id, type } : { id };
  return fetchSanity<Record<string, unknown> | null>(
    `*[_type in ["car", "bike", "gadget", "sparePart"] && (_id == $id || slug.current == $id) ${typeFilter}][0] ${itemProjection}`,
    params,
  );
}

export async function getSanitySpareParts() {
  return fetchSanity<Record<string, unknown>[]>(
    `*[_type == "sparePart"] | order(name asc) {
      "_id": _id,
      "id": coalesce(slug.current, _id),
      "slug": coalesce(slug.current, _id),
      name,
      vehicle_system,
      category,
      "vehicle_id": compatible_model_slug,
      compatible_model_slug,
      description,
      fitment,
      price_inr,
      price_usd,
      "image_url": image.asset->url,
      "image_attribution": image.alt,
      "amazon_affiliate_url": amazon_affiliate_url,
      "flipkart_affiliate_url": flipkart_affiliate_url,
      "cj_affiliate_url": cj_affiliate_url
    }`,
  );
}

export async function getSanitySitemapEntries() {
  return fetchSanity<{ slug: string; updatedAt: string }[]>(
    `*[_type in ["car", "bike", "gadget", "sparePart"]] | order(_updatedAt desc) {
      "slug": coalesce(slug.current, _id),
      "updatedAt": _updatedAt
    }`,
  );
}
