import { createClient } from '@sanity/client';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
const writeToken = process.env.SANITY_API_TOKEN?.trim();

if (!projectId || !writeToken) {
  throw new Error('Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN before seeding.');
}

const client = createClient({
  projectId,
  dataset,
  token: writeToken,
  apiVersion: '2025-02-19',
  useCdn: false,
});

const catalogs = [
  ['car', 'SANITY_CATALOG_CARS_API_URL'],
  ['bike', 'SANITY_CATALOG_BIKES_API_URL'],
  ['gadget', 'SANITY_CATALOG_GADGETS_API_URL'],
  ['sparePart', 'SANITY_CATALOG_SPARE_PARTS_API_URL'],
].filter(([, envName]) => process.env[envName]?.trim());

if (catalogs.length === 0) {
  throw new Error(
    'Configure at least one source endpoint: SANITY_CATALOG_CARS_API_URL, SANITY_CATALOG_BIKES_API_URL, SANITY_CATALOG_GADGETS_API_URL, or SANITY_CATALOG_SPARE_PARTS_API_URL.',
  );
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  return value.trim();
}

function positiveNumber(value, label) {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${label} must be a positive number.`);
  }
  return number;
}

function requiredYear(value) {
  const year = Number(value);
  if (!Number.isInteger(year) || year < 1886) {
    throw new Error('year must be an integer of 1886 or later.');
  }
  return year;
}

function requiredHttpsUrl(value, label) {
  const url = requiredText(value, label);
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${label} must be an HTTPS URL.`);
  }
  if (
    parsed.protocol !== 'https:' ||
    parsed.username ||
    parsed.password ||
    ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname.toLowerCase())
  ) {
    throw new Error(`${label} must be a public HTTPS URL.`);
  }
  return parsed.toString();
}

function optionalPartnerUrl(value, label) {
  if (value === undefined || value === null || value === '') return undefined;
  return requiredHttpsUrl(value, label);
}

function mediaUrls(record, primary, gallery) {
  const galleryUrls = record[gallery] ?? [];
  if (!Array.isArray(galleryUrls)) {
    throw new Error(`${gallery} must be an array of HTTPS image URLs.`);
  }
  return {
    thumbnail: requiredHttpsUrl(record[primary], primary),
    gallery: galleryUrls.map((url, index) =>
      requiredHttpsUrl(url, `${gallery}[${index}]`),
    ),
  };
}

function assertImageSignature(buffer, contentType) {
  const bytes = new Uint8Array(buffer);
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isGif = bytes.length >= 6 && Buffer.from(bytes.subarray(0, 6)).toString('ascii').match(/^GIF8[79]a$/);
  const isWebp =
    bytes.length >= 12 &&
    Buffer.from(bytes.subarray(0, 4)).toString('ascii') === 'RIFF' &&
    Buffer.from(bytes.subarray(8, 12)).toString('ascii') === 'WEBP';
  const isAvif =
    bytes.length >= 12 &&
    Buffer.from(bytes.subarray(4, 8)).toString('ascii') === 'ftyp' &&
    Buffer.from(bytes.subarray(8, 12)).toString('ascii').startsWith('avif');

  const mime = contentType.split(';', 1)[0].trim().toLowerCase();
  const verifiedMime = isPng
    ? 'image/png'
    : isJpeg
      ? 'image/jpeg'
      : isGif
        ? 'image/gif'
        : isWebp
          ? 'image/webp'
          : isAvif
            ? 'image/avif'
            : null;

  if (!verifiedMime || mime !== verifiedMime) {
    throw new Error(`Media bytes do not match an allowed image type (${mime || 'unknown'}).`);
  }
  return verifiedMime;
}

async function uploadVerifiedImage(url, label) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}.`);
  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > 15 * 1024 * 1024) {
    throw new Error(`${label} exceeds the 15 MB image limit.`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0 || buffer.length > 15 * 1024 * 1024) {
    throw new Error(`${label} is empty or exceeds the 15 MB image limit.`);
  }
  const contentType = response.headers.get('content-type') || '';
  const verifiedType = assertImageSignature(buffer, contentType);
  const asset = await client.assets.upload('image', buffer, {
    contentType: verifiedType,
    filename: `${label.replace(/[^a-z0-9-]+/gi, '-')}.${verifiedType.split('/')[1]}`,
  });
  return { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
}

function requiredPartnerFields(record, names) {
  return Object.fromEntries(
    names
      .map((field) => [field, optionalPartnerUrl(record[field], field)])
      .filter(([, value]) => value !== undefined),
  );
}

function documentId(type, record) {
  const sourceId = record.id ?? record._id ?? '';
  const identity = [
    type,
    record.brand ?? record.name ?? '',
    record.model_name ?? '',
    record.year ?? '',
    sourceId,
  ]
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  if (identity === type) throw new Error(`${type} record has no usable identity.`);
  return identity;
}

function documentSlug(type, record) {
  const source = type === 'sparePart'
    ? record.name
    : `${record.brand ?? ''} ${record.model_name ?? ''}`;
  const slug = String(source)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
    .replace(/-+$/g, '');
  if (!slug) throw new Error(`${type} record has no usable slug.`);
  return slug;
}

async function mapColors(colors, uploadForRecord) {
  if (colors === undefined) return [];
  if (!Array.isArray(colors)) throw new Error('colors must be an array.');
  return Promise.all(
    colors.map(async (color, index) => {
      if (!isRecord(color)) throw new Error(`colors[${index}] must be an object.`);
      const hex = requiredText(color.hex, `colors[${index}].hex`);
      if (!/^#[0-9a-f]{6}$/i.test(hex)) {
        throw new Error(`colors[${index}].hex must be a six-digit hex color.`);
      }
      const imageUrl = requiredHttpsUrl(color.image_url, `colors[${index}].image_url`);
      return {
        _type: 'object',
        _key: `color-${index}`,
        name: requiredText(color.name, `colors[${index}].name`),
        hex,
        image: await uploadForRecord(imageUrl, `color-${index}`),
      };
    }),
  );
}

function validateCatalogRecord(type, record) {
  if (type === 'car' || type === 'bike' || type === 'gadget') {
    requiredText(record.brand, 'brand');
    requiredText(record.model_name, 'model_name');
    mediaUrls(record, 'thumbnail_url', 'gallery_urls');
    if (record.colors !== undefined) {
      if (!Array.isArray(record.colors)) throw new Error('colors must be an array.');
      for (const [index, color] of record.colors.entries()) {
        if (!isRecord(color)) throw new Error(`colors[${index}] must be an object.`);
        requiredText(color.name, `colors[${index}].name`);
        if (!/^#[0-9a-f]{6}$/i.test(requiredText(color.hex, `colors[${index}].hex`))) {
          throw new Error(`colors[${index}].hex must be a six-digit hex color.`);
        }
        requiredHttpsUrl(color.image_url, `colors[${index}].image_url`);
      }
    }

    if (type === 'car' || type === 'bike') {
      requiredYear(record.year);
      if (type === 'car') {
        requiredText(record.tier, 'tier');
        positiveNumber(record.base_price_inr, 'base_price_inr');
        positiveNumber(record.base_price_usd, 'base_price_usd');
      } else {
        requiredText(record.category, 'category');
        positiveNumber(record.price_inr, 'price_inr');
        positiveNumber(record.price_usd, 'price_usd');
      }
    } else {
      const category = requiredText(record.category, 'category');
      if (!['Smartphone', 'Laptop', 'Workstation'].includes(category)) {
        throw new Error('gadget.category must be Smartphone, Laptop, or Workstation.');
      }
      positiveNumber(record.current_price_inr, 'current_price_inr');
      positiveNumber(record.current_price_usd, 'current_price_usd');
    }

    const specs = record.specs;
    if (!isRecord(specs)) throw new Error(`${type}.specs must be an object.`);
    const requiredSpecs = type === 'gadget'
      ? ['processor', 'display', 'memory', 'storage']
      : ['engine', 'horsepower', 'torque', 'transmission', 'fuel', 'top_speed'];
    for (const field of requiredSpecs) requiredText(specs[field], `specs.${field}`);
    requiredPartnerFields(record, ['amazon_url', 'flipkart_url', 'ebay_url', 'cj_url']);
    return;
  }

  requiredText(record.name, 'name');
  requiredText(record.compatible_model_slug, 'compatible_model_slug');
  requiredText(record.description, 'description');
  requiredText(record.fitment, 'fitment');
  const vehicleSystem = requiredText(record.vehicle_system, 'vehicle_system');
  const category = requiredText(record.category, 'category');
  if (!['car', 'bike'].includes(vehicleSystem)) {
    throw new Error('vehicle_system must be car or bike.');
  }
  if (!['Aero', 'Brakes', 'Exhaust', 'Wheels', 'Other'].includes(category)) {
    throw new Error('sparePart.category must be Aero, Brakes, Exhaust, Wheels, or Other.');
  }
  positiveNumber(record.price_inr, 'price_inr');
  positiveNumber(record.price_usd, 'price_usd');
  requiredHttpsUrl(record.image_url, 'image_url');
  requiredPartnerFields(record, [
    'amazon_affiliate_url',
    'flipkart_affiliate_url',
    'cj_affiliate_url',
  ]);
}

async function mapCatalogDocument(type, record) {
  if (!isRecord(record)) throw new Error('Each API catalog entry must be an object.');
  validateCatalogRecord(type, record);
  const imageCache = new Map();
  const uploadForRecord = async (url, label) => {
    if (!imageCache.has(url)) imageCache.set(url, uploadVerifiedImage(url, label));
    return imageCache.get(url);
  };
  const common = {
    _id: documentId(type, record),
    _type: type,
    slug: { _type: 'slug', current: documentSlug(type, record) },
  };

  if (type === 'car' || type === 'bike' || type === 'gadget') {
    const images = mediaUrls(record, 'thumbnail_url', 'gallery_urls');
    const colors = await mapColors(record.colors, uploadForRecord);
    const media = {
      thumbnail: await uploadForRecord(images.thumbnail, 'thumbnail'),
      gallery: await Promise.all(
        images.gallery.map(async (url, index) => ({
          ...(await uploadForRecord(url, `gallery-${index}`)),
          _key: `gallery-${index}`,
        })),
      ),
      colors,
    };

    if (type === 'car') {
      const specs = record.specs;
      if (!isRecord(specs)) throw new Error('car.specs must be an object.');
      return {
        ...common,
        brand: requiredText(record.brand, 'brand'),
        model_name: requiredText(record.model_name, 'model_name'),
        tier: requiredText(record.tier, 'tier'),
        year: requiredYear(record.year),
        base_price_inr: positiveNumber(record.base_price_inr, 'base_price_inr'),
        base_price_usd: positiveNumber(record.base_price_usd, 'base_price_usd'),
        ...media,
        specs: {
          engine: requiredText(specs.engine, 'specs.engine'),
          horsepower: requiredText(specs.horsepower, 'specs.horsepower'),
          torque: requiredText(specs.torque, 'specs.torque'),
          transmission: requiredText(specs.transmission, 'specs.transmission'),
          fuel: requiredText(specs.fuel, 'specs.fuel'),
          top_speed: requiredText(specs.top_speed, 'specs.top_speed'),
        },
        ...requiredPartnerFields(record, ['amazon_url', 'flipkart_url', 'ebay_url', 'cj_url']),
      };
    }

    if (type === 'bike') {
      const specs = record.specs;
      if (!isRecord(specs)) throw new Error('bike.specs must be an object.');
      return {
        ...common,
        brand: requiredText(record.brand, 'brand'),
        model_name: requiredText(record.model_name, 'model_name'),
        category: requiredText(record.category, 'category'),
        year: requiredYear(record.year),
        price_inr: positiveNumber(record.price_inr, 'price_inr'),
        price_usd: positiveNumber(record.price_usd, 'price_usd'),
        ...media,
        specs: {
          engine: requiredText(specs.engine, 'specs.engine'),
          horsepower: requiredText(specs.horsepower, 'specs.horsepower'),
          torque: requiredText(specs.torque, 'specs.torque'),
          transmission: requiredText(specs.transmission, 'specs.transmission'),
          fuel: requiredText(specs.fuel, 'specs.fuel'),
          top_speed: requiredText(specs.top_speed, 'specs.top_speed'),
        },
        ...requiredPartnerFields(record, ['amazon_url', 'flipkart_url', 'ebay_url', 'cj_url']),
      };
    }

    const specs = record.specs;
    if (!isRecord(specs)) throw new Error('gadget.specs must be an object.');
    const category = requiredText(record.category, 'category');
    if (!['Smartphone', 'Laptop', 'Workstation'].includes(category)) {
      throw new Error('gadget.category must be Smartphone, Laptop, or Workstation.');
    }
    return {
      ...common,
      brand: requiredText(record.brand, 'brand'),
      model_name: requiredText(record.model_name, 'model_name'),
      category,
      current_price_inr: positiveNumber(record.current_price_inr, 'current_price_inr'),
      current_price_usd: positiveNumber(record.current_price_usd, 'current_price_usd'),
      ...media,
      specs: {
        processor: requiredText(specs.processor, 'specs.processor'),
        display: requiredText(specs.display, 'specs.display'),
        memory: requiredText(specs.memory, 'specs.memory'),
        storage: requiredText(specs.storage, 'specs.storage'),
      },
      ...requiredPartnerFields(record, ['amazon_url', 'flipkart_url', 'ebay_url', 'cj_url']),
    };
  }

  const imageUrl = requiredHttpsUrl(record.image_url, 'image_url');
  const vehicleSystem = requiredText(record.vehicle_system, 'vehicle_system');
  const category = requiredText(record.category, 'category');
  if (!['car', 'bike'].includes(vehicleSystem)) {
    throw new Error('vehicle_system must be car or bike.');
  }
  if (!['Aero', 'Brakes', 'Exhaust', 'Wheels', 'Other'].includes(category)) {
    throw new Error('sparePart.category must be Aero, Brakes, Exhaust, Wheels, or Other.');
  }
  return {
    ...common,
    name: requiredText(record.name, 'name'),
    vehicle_system: vehicleSystem,
    category,
    compatible_model_slug: requiredText(record.compatible_model_slug, 'compatible_model_slug'),
    description: requiredText(record.description, 'description'),
    fitment: requiredText(record.fitment, 'fitment'),
    price_inr: positiveNumber(record.price_inr, 'price_inr'),
    price_usd: positiveNumber(record.price_usd, 'price_usd'),
    image: await uploadForRecord(imageUrl, 'part-image'),
    ...requiredPartnerFields(record, [
      'amazon_affiliate_url',
      'flipkart_affiliate_url',
      'cj_affiliate_url',
    ]),
  };
}

async function readApiRows(type, envName) {
  const endpoint = requiredHttpsUrl(process.env[envName], envName);
  const headers = { accept: 'application/json' };
  const apiToken = process.env.SANITY_CATALOG_API_TOKEN?.trim();
  if (apiToken) headers.authorization = `Bearer ${apiToken}`;

  const response = await fetch(endpoint, {
    headers,
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${envName} returned HTTP ${response.status}.`);
  const body = await response.json();
  const rows = Array.isArray(body)
    ? body
    : isRecord(body) && Array.isArray(body.items)
      ? body.items
      : isRecord(body) && Array.isArray(body.results)
        ? body.results
        : null;
  if (!rows) {
    throw new Error(`${envName} must return an array or an object containing an items or results array.`);
  }
  console.log(`Fetched ${rows.length} ${type} records from ${envName}.`);
  return rows;
}

for (const [type, envName] of catalogs) {
  const rows = await readApiRows(type, envName);
  const ids = new Set();
  const slugs = new Set();
  for (const [index, row] of rows.entries()) {
    try {
      if (!isRecord(row)) throw new Error('Each API catalog entry must be an object.');
      const id = documentId(type, row);
      if (ids.has(id)) throw new Error(`Duplicate source identity would overwrite ${id}.`);
      ids.add(id);
      const slug = documentSlug(type, row);
      if (slugs.has(slug)) throw new Error(`Duplicate SEO slug would overwrite ${slug}.`);
      slugs.add(slug);
      const document = await mapCatalogDocument(type, row);
      await client.createOrReplace(document);
      console.log(`Published ${type} ${document._id} (${index + 1}/${rows.length}).`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`${type} record ${index + 1} was not imported: ${message}`, { cause: error });
    }
  }
}
