import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import nextEnv from '@next/env';
import { createClient } from '@sanity/client';
import sharp from 'sharp';

nextEnv.loadEnvConfig(process.cwd());

const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const BACKUP_PATH = path.resolve('scripts/backup-sanity-images-2026-12-07T22-08-54.985Z.json');
const MANIFEST_PATH = path.resolve('scripts/asset-manifest.json');
const BACKUP_SHA256 = 'B8613DA0A4575C1B13E179F3230326E0AB44FF8497C0889F1C7F6451DC668EBF';
const USER_AGENT = 'ApexVaultMediaEnrichment/1.0 (https://www.apex-vault.app; licensed-media-import)';
const TYPES = ['car', 'bike', 'gadget', 'sparePart'];
const PILOT_COUNTS = { car: 2, bike: 2, gadget: 3, sparePart: 3 };
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const BLOCKED_TITLE = /\b(logo|icon|diagram|schematic|map|watermark|illustration|drawing|manual|exploded view)\b/i;
const MIN_IMAGE_BYTES = 25 * 1024;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const ANGLES = {
  car: ['official press photo', 'exterior front', 'rear view', 'side profile', 'interior cockpit'],
  bike: ['motorcycle studio', 'side profile', 'rear', 'exhaust cockpit'],
  gadget: ['official product photo', 'front rear', 'side ports'],
  sparePart: ['product photo', 'OEM part'],
};
const SYNTHETIC_SUFFIXES = [
  'Weissach / Performance', 'Atelier Bespoke', 'Collector Series', 'Carbon Package',
  'Track Edition', 'Launch Edition', 'Nero Nemesis', 'Rosso Corsa', 'Final Edition',
  'Studio Spec', 'Touring Spec', 'GT Spec', 'Black Badge', 'SV Bespoke',
  'Creator Max', 'Founder Spec', 'Global Unlocked', 'Natural Titanium',
  'Titanium Gold', 'Emerald Ceramic', 'Cobalt Blue', 'Desert Titanium',
  'Silver Shadow', 'Obsidian Black', 'Carbon Edition', 'Collector Box',
  'Apex Edition', 'Leica Edition', 'Zeiss Edition', 'Mercury Edition',
  'Base Spec', 'Extreme', 'Enterprise', 'Ultimate', 'Studio Pro', 'Pro X',
  'OLED Edition', 'Competition', 'Performante', 'Ultimae', 'Speciale', 'Pista',
  'Creator', 'V2',
].sort((a, b) => b.length - a.length);

const { dryRun, limit, resume, assignDistinct } = parseArgs(process.argv.slice(2));
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_TOKEN;
if (!projectId || !token) {
  throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN are required.');
}

const client = createClient({
  projectId,
  dataset: DATASET,
  token,
  apiVersion: '2025-02-19',
  useCdn: false,
});

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assetLookupCache = new Map();
async function sanityReadWithRetry(label, read) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await read();
    } catch (error) {
      lastError = error;
      const status = error.statusCode || error.response?.statusCode;
      if (status && status !== 429 && status < 500) throw error;
      if (attempt < 3) await pause(1000 * (2 ** attempt));
    }
  }
  throw new Error(`${label} failed after retries: ${lastError?.message || 'unknown Sanity read error'}`);
}

const stableStringify = (value) => {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
};

function parseArgs(args) {
  const parsed = { dryRun: false, limit: null, resume: false, assignDistinct: false };
  for (const arg of args) {
    if (arg === '--dry-run') parsed.dryRun = true;
    else if (arg === '--resume') parsed.resume = true;
    else if (arg === '--assign-distinct') parsed.assignDistinct = true;
    else if (arg.startsWith('--limit=')) parsed.limit = Number(arg.slice('--limit='.length));
    else throw new Error(`Unknown argument: ${arg}`);
  }
  const selectedModes = [parsed.resume, parsed.limit !== null, parsed.assignDistinct].filter(Boolean).length;
  if (selectedModes !== 1) {
    throw new Error('Choose exactly one mode: --limit=10, --resume, or --assign-distinct.');
  }
  if (parsed.limit !== null && parsed.limit !== 10) {
    throw new Error('The category-aware pilot is exactly --limit=10.');
  }
  return parsed;
}

function normalizeModel(value) {
  let result = String(value || '').trim();
  result = result.replace(/\s*\(\s*\d+\s*GB\s*\/\s*\d+\s*(?:TB|GB)[^)]*\)\s*$/i, '');
  result = result.replace(/\s+\d+\s*GB(?:\s+\d+\s*(?:TB|GB))?\s*$/i, '');
  result = result.replace(/(?:\s|#|-)\d{3,}\s*$/i, '');
  let previous;
  do {
    previous = result;
    for (const suffix of SYNTHETIC_SUFFIXES) {
      result = result.replace(new RegExp(`\\s+${escapeRegExp(suffix)}\\s*$`, 'i'), '');
    }
  } while (result !== previous);
  return result.replace(/\s+/g, ' ').trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function queryVariants(doc) {
  const model = normalizeModel(doc._type === 'sparePart' ? doc.name : doc.model_name);
  const brand = String(doc.brand || '').trim();
  const trim = normalizeModel(doc.trim);
  const year = String(doc.year || '').trim();
  const identity = [model, trim && !model.toLowerCase().includes(trim.toLowerCase()) ? trim : '', year && !model.includes(year) ? year : '']
    .filter(Boolean)
    .join(' ')
    .trim();
  const exact = [brand, identity].filter(Boolean).join(' ').trim();
  if (!exact) return [];
  const variants = [{ query: exact, specificity: 'exact' }];
  if (doc._type === 'car' || doc._type === 'bike') {
    const baseModel = model.replace(/\s+F1\s+Edition$/i, '').trim();
    const baseIdentity = [baseModel, trim && !baseModel.toLowerCase().includes(trim.toLowerCase()) ? trim : '', year && !baseModel.includes(year) ? year : '']
      .filter(Boolean)
      .join(' ')
      .trim();
    const base = [brand, baseIdentity].filter(Boolean).join(' ').trim();
    if (base && base.toLowerCase() !== exact.toLowerCase()) {
      variants.push({ query: base, specificity: 'base-model' });
    }
  }
  return variants;
}

function discoveryCacheKey(doc) {
  const brand = String(doc.brand || '').trim().toLowerCase();
  const model = normalizeModel(doc._type === 'sparePart' ? doc.name : doc.model_name).toLowerCase();
  const trim = normalizeModel(doc.trim).toLowerCase();
  const year = String(doc.year || '').trim();
  const category = String(doc.category || '').trim().toLowerCase();
  return JSON.stringify([doc._type, category, brand, model, trim, year]);
}

async function cachedCandidates(doc, manifest) {
  const hashes = manifest.candidatesByModel?.[discoveryCacheKey(doc)];
  if (!Array.isArray(hashes) || hashes.length === 0) return null;
  const candidates = [];
  for (const sha256 of hashes) {
    const attribution = manifest.attributionBySha[sha256];
    const assetId = manifest.assetBySha[sha256];
    if (!attribution || !assetId) return null;
    let exists = assetLookupCache.get(assetId);
    if (exists === undefined) {
      exists = Boolean(await sanityReadWithRetry('Sanity cached asset lookup', () => client.getDocument(assetId)));
      assetLookupCache.set(assetId, exists);
    }
    if (!exists) return null;
    candidates.push({
      title: attribution.title,
      url: attribution.directUrl,
      normalizedUrl: normalizeUrl(attribution.directUrl),
      pageUrl: attribution.sourceUrl,
      source: attribution.source,
      mime: attribution.mime,
      width: attribution.width,
      height: attribution.height,
      sha256,
      phash: attribution.phash,
      angle: angleFromTitle(attribution.title),
      license: {
        license: attribution.license,
        usage: attribution.licenseTerms,
        licenseUrl: attribution.licenseUrl,
      },
      artist: attribution.artist,
    });
  }
  return candidates;
}

function tokens(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
}

function titleMatches(title, query) {
  const titleTokens = new Set(tokens(title));
  return tokens(query).every((token) => titleTokens.has(token));
}

function licenseDetails(extmetadata = {}) {
  const license = String(extmetadata.LicenseShortName?.value || '').replace(/<[^>]*>/g, '').trim();
  const usage = String(extmetadata.UsageTerms?.value || '').replace(/<[^>]*>/g, '').trim();
  const allowed = /public domain|^CC0(?:\s|$)|^CC BY(?:-SA)?(?:\s|$)/i.test(license) &&
    !/\bNC\b|non.?commercial/i.test(`${license} ${usage}`);
  const licenseUrl = String(extmetadata.LicenseUrl?.value || '');
  return { allowed, license, usage, licenseUrl };
}

function angleFromTitle(title) {
  const normalized = title.toLowerCase();
  for (const angle of ['front', 'rear', 'side', 'interior', 'cockpit', 'ports', 'exhaust', 'close-up', 'installed']) {
    if (normalized.includes(angle)) return angle;
  }
  return 'unspecified';
}

function completionStatus(candidates) {
  return candidates.length >= 4 ? 'completed' : 'partially_completed';
}

function phashDistance(left, right) {
  let bits = BigInt(`0x${left}`) ^ BigInt(`0x${right}`);
  let count = 0;
  while (bits) {
    count++;
    bits &= bits - 1n;
  }
  return count;
}

async function perceptualHash(buffer) {
  const pixels = await sharp(buffer).rotate().resize(32, 32, { fit: 'fill' }).greyscale().raw().toBuffer();
  const coefficients = [];
  for (let v = 0; v < 8; v++) {
    for (let u = 0; u < 8; u++) {
      let sum = 0;
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          sum += pixels[y * 32 + x] *
            Math.cos(((2 * x + 1) * u * Math.PI) / 64) *
            Math.cos(((2 * y + 1) * v * Math.PI) / 64);
        }
      }
      coefficients.push(sum);
    }
  }
  const sorted = coefficients.slice(1).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return coefficients.reduce((hash, value, index) => {
    if (index > 0) hash = (hash << 1n) | (value >= median ? 1n : 0n);
    return hash;
  }, 0n).toString(16).padStart(16, '0');
}

async function fetchWithRetry(url, options = {}, timeoutMs = 25000) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: { 'User-Agent': USER_AGENT, ...(options.headers || {}) },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status === 429 || response.status === 503) {
        await pause(1000 * (2 ** attempt));
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      if (error.name === 'TimeoutError' || error.name === 'AbortError') throw error;
      if (attempt < 3) await pause(1000 * (2 ** attempt));
    }
  }
  throw lastError || new Error(`Retries exhausted for ${url}`);
}

const searchCache = new Map();
const openverseCache = new Map();
let openverseUnavailable = false;
async function searchCommons(query) {
  if (searchCache.has(query)) return searchCache.get(query);
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: '6',
    gsrlimit: '20',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
  });
  const response = await fetchWithRetry(url);
  if (!response.ok) throw new Error(`Wikimedia API returned HTTP ${response.status} for "${query}".`);
  const data = await response.json();
  await pause(1100);
  const pages = Object.values(data.query?.pages || {});
  searchCache.set(query, pages);
  return pages;
}

const downloadCache = new Map();
function normalizeUrl(rawUrl) {
  const url = new URL(rawUrl);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}

function openverseLicenseDetails(result) {
  const license = String(result.license || '').toLowerCase();
  const allowed = ['cc0', 'pdm', 'by', 'by-sa'].includes(license);
  return {
    allowed,
    license: `${license}${result.license_version ? ` ${result.license_version}` : ''}`,
    usage: result.license_url || '',
    licenseUrl: result.license_url || '',
  };
}

async function searchOpenverse(query) {
  if (openverseUnavailable) return [];
  if (openverseCache.has(query)) return openverseCache.get(query);
  const url = new URL('https://api.openverse.org/v1/images/');
  url.search = new URLSearchParams({
    q: query,
    license_type: 'commercial',
    page_size: '20',
  });
  const headers = { Accept: 'application/json' };
  if (process.env.OPENVERSE_API_TOKEN) {
    headers.Authorization = `Bearer ${process.env.OPENVERSE_API_TOKEN}`;
  }
  try {
    const response = await fetchWithRetry(url, { headers }, 8000);
    if (!response.ok) throw new Error(`Openverse returned HTTP ${response.status}.`);
    const data = await response.json();
    const results = Array.isArray(data.results) ? data.results : [];
    openverseCache.set(query, results);
    await pause(500);
    return results;
  } catch (error) {
    openverseUnavailable = true;
    console.warn(`Openverse is unavailable; continuing with Wikimedia Commons: ${error.message}`);
    return [];
  }
}

async function verifyImageCandidate(source, query) {
  const title = String(source.title || '').trim();
  const rawUrl = String(source.url || '').trim();
  if (!title || !rawUrl || BLOCKED_TITLE.test(title) || !titleMatches(title, query)) return null;
  if (source.width && source.width < 600) return null;
  if (source.mime && !ALLOWED_MIME.has(source.mime)) return null;
  if (!source.license?.allowed) return null;
  if (/^(?:CC\s+)?BY(?:-SA)?\b/i.test(source.license.license) && !source.artist?.trim()) return null;
  const normalizedUrl = normalizeUrl(rawUrl);
  const cacheKey = `${normalizedUrl}|${source.license.license}`;
  if (downloadCache.has(cacheKey)) return downloadCache.get(cacheKey);

  const response = await fetchWithRetry(rawUrl, {}, 10000);
  if (!response.ok) throw new Error(`Image download returned HTTP ${response.status} for ${title}.`);
  const contentType = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
  if (!ALLOWED_MIME.has(contentType)) return null;
  const declaredLength = Number(response.headers.get('content-length') || 0);
  if (declaredLength > MAX_IMAGE_BYTES || (declaredLength > 0 && declaredLength < MIN_IMAGE_BYTES)) return null;
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > MAX_IMAGE_BYTES || buffer.length < MIN_IMAGE_BYTES) return null;
  const decoded = await sharp(buffer, { failOn: 'error' }).metadata();
  const decodedMime = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[decoded.format];
  if ((source.mime && decodedMime !== source.mime) || decodedMime !== contentType || decoded.width < 600) return null;

  const candidate = {
    title,
    url: rawUrl,
    normalizedUrl,
    pageUrl: source.pageUrl || rawUrl,
    source: source.source,
    mime: decodedMime,
    width: decoded.width,
    height: decoded.height,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    phash: await perceptualHash(buffer),
    angle: angleFromTitle(title),
    license: source.license,
    artist: source.artist || '',
    buffer,
  };
  downloadCache.set(cacheKey, candidate);
  return candidate;
}

async function discoverImages(doc) {
  const variants = queryVariants(doc);
  const found = new Map();
  const sourceErrors = [];
  const addCandidate = (candidate) => {
    if (!candidate || [...found.values()].some((existing) =>
      existing.normalizedUrl === candidate.normalizedUrl ||
      existing.sha256 === candidate.sha256 ||
      phashDistance(existing.phash, candidate.phash) <= 5
    )) return;
    found.set(candidate.sha256, candidate);
  };

  for (const variant of variants) {
    const queries = [variant.query, ...ANGLES[doc._type].map((angle) => `${variant.query} ${angle}`)];
    for (const query of queries) {
      try {
        const results = await searchOpenverse(query);
        for (const result of results) {
          try {
            const candidate = await verifyImageCandidate({
              title: result.title,
              url: result.url,
              pageUrl: result.foreign_landing_url || result.url,
              mime: result.mimetype || undefined,
              width: result.width,
              license: openverseLicenseDetails(result),
              artist: result.creator || '',
              source: `Openverse/${result.source || 'unknown'}`,
            }, variant.query);
            addCandidate(candidate);
          } catch (error) {
            console.warn(`Skipping Openverse candidate "${result.title}": ${error.message}`);
          }
          if (found.size >= 5) break;
        }
      } catch (error) {
        sourceErrors.push(`Openverse "${query}": ${error.message}`);
      }

      if (found.size < 5) {
        try {
          const pages = await searchCommons(query);
          for (const page of pages) {
            const info = page.imageinfo?.[0];
            if (!info || !ALLOWED_MIME.has(info.mime) || info.width < 600) continue;
            const candidate = await verifyImageCandidate({
              title: page.title,
              url: info.url,
              pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
              mime: info.mime,
              width: info.width,
              license: licenseDetails(info.extmetadata),
              artist: String(info.extmetadata?.Artist?.value || '').replace(/<[^>]*>/g, '').trim(),
              source: 'Wikimedia Commons',
            }, variant.query);
            addCandidate(candidate);
            if (found.size >= 5) break;
          }
        } catch (error) {
          sourceErrors.push(`Wikimedia Commons "${query}": ${error.message}`);
        }
      }
      if (found.size >= 5) break;
    }
    if (found.size >= 5) break;
  }

  return { candidates: [...found.values()].slice(0, 5), sourceErrors };
}

function getImageMeta(metadata) {
  return {
    thumbnail: metadata?.thumbnail || null,
    image: metadata?.image || null,
    gallery: metadata?.gallery || [],
    colors: metadata?.colors || [],
  };
}

function validBitmap(meta) {
  return Boolean(meta && ALLOWED_MIME.has(meta.mimeType) && meta.url &&
    meta.metadata?.dimensions?.width >= 600);
}

function makeImage(assetId, previous, candidate) {
  const attribution = candidate
    ? `${candidate.title}. Photo by ${candidate.artist || 'public-domain/CC0 source'}; ${candidate.license.license}. License: ${candidate.license.licenseUrl || candidate.license.usage}. Source: ${candidate.pageUrl}`
    : previous?.alt;
  return {
    _type: 'image',
    ...(previous?._key ? { _key: previous._key } : { _key: randomUUID() }),
    ...(attribution ? { alt: attribution } : {}),
    asset: { _type: 'reference', _ref: assetId },
  };
}

function mediaFieldsFor(doc, meta, assetIds, candidates) {
  const primaryId = assetIds[0];
  const candidateByAsset = new Map(assetIds.map((assetId, index) => [assetId, candidates[index]]));
  const make = (assetId, previous) => makeImage(assetId, previous, candidateByAsset.get(assetId));
  const fields = {};
  if (doc._type === 'sparePart') {
    if (!validBitmap(meta.image)) fields.image = make(primaryId, doc.image);
    return fields;
  }

  if (!validBitmap(meta.thumbnail)) fields.thumbnail = make(primaryId, doc.thumbnail);
  const existingGallery = doc.gallery || [];
  const existingValid = existingGallery.filter((entry, index) => validBitmap(meta.gallery[index]));
  const gallery = [...existingValid];
  const usedKeys = new Set(existingValid.map((entry) => entry._key).filter(Boolean));
  const replacementSlots = existingGallery.filter((entry, index) => !validBitmap(meta.gallery[index]));
  for (const assetId of assetIds) {
    const existing = existingGallery.find((entry) => entry.asset?._ref === assetId);
    if (!existing) {
      const previous = replacementSlots.shift();
      const image = make(assetId, previous);
      if (usedKeys.has(image._key)) image._key = randomUUID();
      usedKeys.add(image._key);
      gallery.push(image);
    }
  }
  const uniqueGallery = [];
  const refs = new Set();
  for (const entry of gallery) {
    const ref = entry.asset?._ref;
    if (ref && !refs.has(ref)) {
      refs.add(ref);
      uniqueGallery.push(entry);
    }
    if (uniqueGallery.length === 5) break;
  }
  if (uniqueGallery.length) fields.gallery = uniqueGallery;
  if (doc.colors?.length) {
    fields.colors = doc.colors.map((color, index) => {
      if (validBitmap(meta.colors[index])) return color;
      return { ...color, image: make(primaryId, color.image, candidateByAsset.get(primaryId)) };
    });
  }
  return fields;
}

async function ensureBackup(docs, manifest) {
  if (!fs.existsSync(BACKUP_PATH)) {
    throw new Error(`Required immutable backup is missing: ${BACKUP_PATH}`);
  }
  const backupBytes = fs.readFileSync(BACKUP_PATH);
  const backupHash = createHash('sha256').update(backupBytes).digest('hex').toUpperCase();
  if (backupHash !== BACKUP_SHA256) throw new Error('The immutable backup checksum does not match.');
  const backup = JSON.parse(backupBytes.toString('utf8'));
  const backedUp = new Map((backup.documents || []).map((doc) => [doc._id, doc]));
  if (backedUp.size !== 1100 || docs.length !== 1100) {
    throw new Error(`Backup/current dataset must both contain 1,100 documents (backup ${backedUp.size}, current ${docs.length}).`);
  }
  const recovered = [];
  const trackedAssetIds = new Set(
    Object.entries(manifest.assetBySha)
      .filter(([sha256]) => manifest.attributionBySha[sha256])
      .map(([, assetId]) => assetId),
  );
  for (const doc of docs) {
    const original = backedUp.get(doc._id);
    const expectedRev = manifest.updatedRevs[doc._id] || original?._rev;
    if (!original || stableStringify(stripMedia(original)) !== stableStringify(stripMedia(doc))) {
      throw new Error(`Backup/revision mismatch for ${doc._id}; refusing to continue.`);
    }
    if (doc._rev === expectedRev) continue;

    const mediaRefs = [
      doc.thumbnail?.asset?._ref,
      doc.image?.asset?._ref,
      ...(doc.gallery || []).map((image) => image.asset?._ref),
      ...(doc.colors || []).map((color) => color.image?.asset?._ref),
    ].filter(Boolean);
    const canRecoverLostPatchResponse = !manifest.updatedRevs[doc._id] &&
      manifest.statusById[doc._id]?.status === 'failed' &&
      mediaRefs.length > 0 &&
      mediaRefs.every((assetId) => trackedAssetIds.has(assetId));
    if (!canRecoverLostPatchResponse) {
      throw new Error(`Backup/revision mismatch for ${doc._id}; refusing to continue.`);
    }

    const verified = await verifyPatchedDocument(doc, doc._rev);
    const galleryAssetIds = [...new Set((doc.gallery || [])
      .map((image) => image.asset?._ref)
      .filter((assetId) => assetId && trackedAssetIds.has(assetId)))];
    const imageCount = galleryAssetIds.length || new Set(mediaRefs).size;
    recovered.push({ id: doc._id, rev: verified._rev, imageCount });
  }
  for (const { id, rev, imageCount } of recovered) {
    const status = imageCount >= 4 ? 'completed' : 'partially_completed';
    manifest.updatedRevs[id] = rev;
    manifest.statusById[id] = {
      status,
      imageCount,
      updatedRev: rev,
      verifiedRev: rev,
      recoveredAfterLostPatchResponse: true,
    };
    if (status === 'completed') manifest.completedIds = [...new Set([...manifest.completedIds, id])];
  }
  if (recovered.length) writeManifest(manifest);
  return backup;
}

function readManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    return {
      version: 1,
      backup: path.basename(BACKUP_PATH),
      pilotIds: [],
      verifiedPilotIds: [],
      completedIds: [],
      updatedRevs: {},
      statusById: {},
      assetBySha: {},
      attributionBySha: {},
    };
  }
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
}

function writeManifest(manifest) {
  const temp = `${MANIFEST_PATH}.${process.pid}.${randomUUID()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify({ ...manifest, updatedAt: new Date().toISOString() }, null, 2), { flag: 'wx' });
  const waitCell = new Int32Array(new SharedArrayBuffer(4));
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.renameSync(temp, MANIFEST_PATH);
      return;
    } catch (error) {
      if (!['EPERM', 'EBUSY', 'EACCES'].includes(error.code) || attempt === 4) {
        fs.rmSync(temp, { force: true });
        throw error;
      }
      Atomics.wait(waitCell, 0, 0, 100 * (attempt + 1));
    }
  }
}

function selectPilot(docs, manifest) {
  if (manifest.pilotIds?.length) {
    const pilot = manifest.pilotIds.map((id) => docs.find((doc) => doc._id === id)).filter(Boolean);
    const counts = Object.fromEntries(TYPES.map((type) => [type, pilot.filter((doc) => doc._type === type).length]));
    if (pilot.length !== 10 || TYPES.some((type) => counts[type] !== PILOT_COUNTS[type])) {
      throw new Error('Existing manifest pilotIds do not have the required 2/2/3/3 type distribution.');
    }
    return pilot;
  }
  return TYPES.flatMap((type) =>
    docs.filter((doc) => doc._type === type).sort((a, b) => a._id.localeCompare(b._id)).slice(0, PILOT_COUNTS[type])
  );
}

function summarize(docs, statuses) {
  const labels = ['completed', 'partially_completed', 'no_verified_images_found', 'failed', 'skipped'];
  const summary = Object.fromEntries(TYPES.map((type) => [
    type,
    Object.fromEntries(labels.map((label) => [label, 0])),
  ]));
  for (const doc of docs) {
    const status = statuses[doc._id]?.status || 'skipped';
    summary[doc._type][labels.includes(status) ? status : 'skipped']++;
  }
  console.log(JSON.stringify(summary, null, 2));
}

function candidateFromAttribution(sha256, manifest) {
  const attribution = manifest.attributionBySha[sha256];
  if (!attribution) return null;
  return {
    sha256,
    title: attribution.title,
    pageUrl: attribution.sourceUrl,
    artist: attribution.artist,
    license: {
      license: attribution.license,
      usage: attribution.licenseTerms,
      licenseUrl: attribution.licenseUrl,
    },
  };
}

async function assignDistinctVariantImages(docs, manifest, { dryRun: preview }) {
  const hashByAssetId = new Map(
    Object.entries(manifest.assetBySha).map(([sha256, assetId]) => [assetId, sha256]),
  );
  const groups = new Map();
  for (const doc of docs) {
    const key = discoveryCacheKey(doc);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(doc);
  }

  const hashPools = new Map();
  const poolAssetIds = new Set();
  for (const [key, group] of groups) {
    const hashes = new Set(manifest.candidatesByModel[key] || []);
    for (const doc of group) {
      for (const image of [
        doc.thumbnail,
        doc.image,
        ...(doc.gallery || []),
        ...(doc.colors || []).map((color) => color.image),
      ]) {
        const hash = hashByAssetId.get(image?.asset?._ref);
        if (hash && manifest.attributionBySha[hash]) hashes.add(hash);
      }
    }
    const pool = [...hashes]
      .filter((hash) => manifest.assetBySha[hash] && manifest.attributionBySha[hash])
      .slice(0, 5);
    if (group.length < 2 || pool.length < 2) continue;
    hashPools.set(key, pool);
    for (const hash of pool) poolAssetIds.add(manifest.assetBySha[hash]);
  }

  const assetIds = [...poolAssetIds];
  const assetRows = [];
  for (let offset = 0; offset < assetIds.length; offset += 100) {
    const batch = assetIds.slice(offset, offset + 100);
    assetRows.push(...await sanityReadWithRetry('Sanity verified image pool lookup', () => client.fetch(
      '*[_id in $ids]{_id, url, mimeType, metadata{dimensions{width, height}}}',
      { ids: batch },
    )));
  }
  const metaByAssetId = new Map(assetRows.map((asset) => [asset._id, asset]));

  const assignments = [];
  const groupSummaries = [];
  let groupsWithDistinctPools = 0;
  for (const [key, hashes] of hashPools) {
    const pool = hashes
      .map((hash) => ({
        assetId: manifest.assetBySha[hash],
        candidate: candidateFromAttribution(hash, manifest),
      }))
      .filter((item) => item.candidate && validBitmap(metaByAssetId.get(item.assetId)));
    if (pool.length < 2) continue;
    groupsWithDistinctPools++;

    const group = groups.get(key).slice().sort((left, right) => {
      const leftName = String(left.model_name || left.name || '');
      const rightName = String(right.model_name || right.name || '');
      return leftName.localeCompare(rightName) || left._id.localeCompare(right._id);
    });
    const assignmentCountBeforeGroup = assignments.length;
    for (let index = 0; index < group.length; index++) {
      const doc = group[index];
      const primaryField = doc._type === 'sparePart' ? 'image' : 'thumbnail';
      const primary = pool[index % pool.length];
      const fields = {};
      if (doc[primaryField]?.asset?._ref !== primary.assetId) {
        fields[primaryField] = makeImage(primary.assetId, doc[primaryField], primary.candidate);
      }

      if (primaryField === 'thumbnail' && doc.image && pool.length > 1) {
        const secondary = pool[(index + 1) % pool.length];
        if (doc.image.asset?._ref !== secondary.assetId) {
          fields.image = makeImage(secondary.assetId, doc.image, secondary.candidate);
        }
      }
      if (Object.keys(fields).length) assignments.push({ doc, fields });
    }
    groupSummaries.push({
      type: group[0]._type,
      brand: group[0].brand || '',
      model: normalizeModel(group[0]._type === 'sparePart' ? group[0].name : group[0].model_name),
      siblings: group.length,
      photos: pool.length,
      updates: assignments.length - assignmentCountBeforeGroup,
    });
  }

  console.log(JSON.stringify({
    variantGroups: groups.size,
    groupsWithDistinctPools,
    documentsToUpdate: assignments.length,
    families: groupSummaries,
    dryRun: preview,
  }, null, 2));
  if (preview) return;

  for (const { doc, fields } of assignments) {
    const latest = await sanityReadWithRetry(
      'Sanity pre-assignment document lookup',
      () => client.getDocument(doc._id),
    );
    if (!latest || latest._rev !== doc._rev) {
      throw new Error(`Revision conflict during thumbnail assignment for ${doc._id}.`);
    }

    let result;
    try {
      result = await client.patch(doc._id).ifRevisionId(doc._rev).set(fields).commit();
    } catch (error) {
      const afterError = await sanityReadWithRetry(
        'Sanity post-assignment recovery lookup',
        () => client.getDocument(doc._id),
      );
      const patchApplied = afterError &&
        stableStringify(stripMedia(afterError)) === stableStringify(stripMedia(doc)) &&
        Object.entries(fields).every(([field, image]) => afterError[field]?.asset?._ref === image.asset?._ref);
      if (!patchApplied) throw error;
      result = { _rev: afterError._rev };
    }

    const current = await sanityReadWithRetry(
      'Sanity post-assignment document lookup',
      () => client.getDocument(doc._id),
    );
    if (!current || current._rev !== result._rev ||
      stableStringify(stripMedia(current)) !== stableStringify(stripMedia(doc)) ||
      Object.entries(fields).some(([field, image]) => current[field]?.asset?._ref !== image.asset?._ref)) {
      throw new Error(`Post-assignment verification failed for ${doc._id}.`);
    }
    manifest.updatedRevs[doc._id] = current._rev;
    const previousStatus = manifest.statusById[doc._id] || {};
    manifest.statusById[doc._id] = previousStatus.verifiedRev
      ? { ...previousStatus, updatedRev: current._rev, verifiedRev: current._rev }
      : {
        status: 'partially_completed',
        imageCount: Math.max(previousStatus.imageCount || 0, 1),
        updatedRev: current._rev,
        verifiedRev: current._rev,
      };
    writeManifest(manifest);
  }
  console.log(`Distinct verified thumbnails assigned to ${assignments.length} documents.`);
}

async function currentMediaMeta(ids) {
  return sanityReadWithRetry('Sanity media metadata query', () => client.fetch(
      `*[_id in $ids]{
        _id,
        "thumbnail": thumbnail.asset->{_id, url, mimeType, metadata{dimensions{width, height}}},
        "image": image.asset->{_id, url, mimeType, metadata{dimensions{width, height}}},
        "gallery": gallery[].asset->{_id, url, mimeType, metadata{dimensions{width, height}}},
        "colors": colors[].image.asset->{_id, url, mimeType, metadata{dimensions{width, height}}}
      }`,
      { ids },
    ));
}

async function uploadCandidate(candidate, manifest) {
  const cachedId = manifest.assetBySha[candidate.sha256];
  if (cachedId) {
    let exists = assetLookupCache.get(cachedId);
    if (exists === undefined) {
      exists = Boolean(await sanityReadWithRetry('Sanity cached asset lookup', () => client.getDocument(cachedId)));
      assetLookupCache.set(cachedId, exists);
    }
    if (exists) return cachedId;
  }
  if (!candidate.buffer) throw new Error(`Cached image asset is unavailable for ${candidate.sha256}.`);
  const asset = await client.assets.upload('image', candidate.buffer, {
    filename: path.basename(new URL(candidate.url).pathname),
    contentType: candidate.mime,
  });
  assetLookupCache.set(asset._id, true);
  manifest.assetBySha[candidate.sha256] = asset._id;
  manifest.attributionBySha[candidate.sha256] = {
    title: candidate.title,
    sourceUrl: candidate.pageUrl,
    directUrl: candidate.url,
    source: candidate.source,
    license: candidate.license.license,
    licenseTerms: candidate.license.usage,
    licenseUrl: candidate.license.licenseUrl,
    artist: candidate.artist,
    sha256: candidate.sha256,
    phash: candidate.phash,
    mime: candidate.mime,
    width: candidate.width,
    height: candidate.height,
  };
  writeManifest(manifest);
  return asset._id;
}

function stripMedia(doc) {
  const copy = structuredClone(doc);
  delete copy._rev;
  delete copy._updatedAt;
  delete copy.thumbnail;
  delete copy.image;
  delete copy.gallery;
  if (copy.colors) copy.colors = copy.colors.map((color) => {
    const next = { ...color };
    delete next.image;
    return next;
  });
  return copy;
}

async function verifyCdnImage(meta) {
  if (!validBitmap(meta)) throw new Error(`Invalid Sanity asset metadata for ${meta?._id || '(missing asset)'}.`);
  const response = await fetchWithRetry(meta.url);
  if (!response.ok) throw new Error(`Sanity CDN returned HTTP ${response.status} for ${meta._id}.`);
  const contentType = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
  if (!ALLOWED_MIME.has(contentType)) throw new Error(`Sanity CDN returned ${contentType} for ${meta._id}.`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const decoded = await sharp(buffer, { failOn: 'error' }).metadata();
  const decodedMime = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[decoded.format];
  if (decodedMime !== contentType || decoded.width < 600) {
    throw new Error(`Sanity CDN bitmap validation failed for ${meta._id}.`);
  }
}

async function verifyPatchedDocument(original, expectedRev) {
  const current = await sanityReadWithRetry('Sanity post-patch document lookup', () => client.getDocument(original._id));
  if (!current || current._rev !== expectedRev) {
    throw new Error(`Unexpected revision after patch for ${original._id}.`);
  }
  if (stableStringify(stripMedia(current)) !== stableStringify(stripMedia(original))) {
    throw new Error(`Unrelated fields changed on ${original._id}.`);
  }
  const [meta] = await currentMediaMeta([original._id]);
  const refs = [
    ...(meta?.thumbnail ? [meta.thumbnail] : []),
    ...(meta?.image ? [meta.image] : []),
    ...(meta?.gallery || []),
    ...(meta?.colors || []),
  ].filter(Boolean);
  if (!refs.length || refs.some((asset) => asset.mimeType === 'image/svg+xml')) {
    throw new Error(`SVG or missing image reference remains on ${original._id}.`);
  }
  for (const asset of new Map(refs.map((ref) => [ref._id, ref])).values()) await verifyCdnImage(asset);
  return current;
}

async function processDocument(doc, meta, candidates, manifest, { dryRun: preview }) {
  if (!candidates.length) return { status: 'no_verified_images_found', imageCount: 0 };
  if (preview) {
    return { status: completionStatus(candidates), imageCount: candidates.length };
  }

  const latest = await sanityReadWithRetry('Sanity pre-patch document lookup', () => client.getDocument(doc._id));
  if (!latest || latest._rev !== doc._rev) {
    throw new Error(`Revision conflict for ${doc._id}: expected ${doc._rev}, found ${latest?._rev || 'missing'}.`);
  }
  const assetIds = [];
  for (const candidate of candidates) assetIds.push(await uploadCandidate(candidate, manifest));
  const fields = mediaFieldsFor(doc, meta, assetIds, candidates);
  if (!Object.keys(fields).length) {
    const verified = await verifyPatchedDocument(doc, doc._rev);
    const status = completionStatus(candidates);
    manifest.statusById[doc._id] = {
      status,
      imageCount: candidates.length,
      verifiedRev: verified._rev,
    };
    if (status === 'completed') manifest.completedIds = [...new Set([...manifest.completedIds, doc._id])];
    writeManifest(manifest);
    return manifest.statusById[doc._id];
  }
  const result = await client.patch(doc._id).ifRevisionId(doc._rev).set(fields).commit();
  manifest.updatedRevs[doc._id] = result._rev;
  writeManifest(manifest);
  const verified = await verifyPatchedDocument(doc, result._rev);
  const status = completionStatus(candidates);
  manifest.statusById[doc._id] = {
    status,
    imageCount: candidates.length,
    updatedRev: verified._rev,
    verifiedRev: verified._rev,
  };
  if (status === 'completed') manifest.completedIds = [...new Set([...manifest.completedIds, doc._id])];
  writeManifest(manifest);
  return manifest.statusById[doc._id];
}

async function main() {
  const docs = await sanityReadWithRetry(
    'Sanity catalog query',
    () => client.fetch('*[_type in ["car", "bike", "gadget", "sparePart"]]'),
  );
  const counts = Object.fromEntries(TYPES.map((type) => [type, docs.filter((doc) => doc._type === type).length]));
  if (docs.length !== 1100 || counts.car !== 200 || counts.bike !== 200 || counts.gadget !== 200 || counts.sparePart !== 500) {
    throw new Error(`Unexpected dataset counts: ${JSON.stringify(counts)}.`);
  }
  const manifest = readManifest();
  manifest.candidatesByModel ||= {};
  await ensureBackup(docs, manifest);
  const hashByAssetId = new Map(
    Object.entries(manifest.assetBySha).map(([sha256, assetId]) => [assetId, sha256]),
  );
  for (const doc of docs) {
    if (!manifest.statusById[doc._id]?.verifiedRev) continue;
    const key = discoveryCacheKey(doc);
    if (manifest.candidatesByModel[key]) continue;
    const hashes = [...new Set((doc.gallery || [])
      .map((image) => hashByAssetId.get(image.asset?._ref))
      .filter((sha256) => sha256 && manifest.attributionBySha[sha256]))].slice(0, 5);
    if (hashes.length) manifest.candidatesByModel[key] = hashes;
  }
  const completedIds = new Set(manifest.completedIds || []);
  for (const [id, status] of Object.entries(manifest.statusById)) {
    if (!status.verifiedRev) continue;
    status.status = status.imageCount >= 4 ? 'completed' : 'partially_completed';
    if (status.status === 'completed') completedIds.add(id);
    else completedIds.delete(id);
  }
  manifest.completedIds = [...completedIds];
  if (!dryRun) writeManifest(manifest);
  if (assignDistinct) {
    await assignDistinctVariantImages(docs, manifest, { dryRun });
    return;
  }
  const targets = limit === 10
    ? selectPilot(docs, manifest)
    : docs.filter((doc) =>
      !manifest.verifiedPilotIds.includes(doc._id) &&
      !manifest.statusById[doc._id]?.verifiedRev &&
      !(manifest.statusById[doc._id]?.status === 'no_verified_images_found' &&
        manifest.statusById[doc._id]?.phase === 'resume')
    );
  if (limit === 10 && !manifest.pilotIds.length) {
    manifest.pilotIds = targets.map((doc) => doc._id);
    if (!dryRun) writeManifest(manifest);
  }

  for (let offset = 0; offset < targets.length; offset += 50) {
    const batch = targets.slice(offset, offset + 50);
    const metadataRows = await currentMediaMeta(batch.map((doc) => doc._id));
    const metadataById = new Map(metadataRows.map((row) => [row._id, row]));
    for (let index = 0; index < batch.length; index++) {
      const doc = batch[index];
      try {
        const key = discoveryCacheKey(doc);
        let candidates = await cachedCandidates(doc, manifest);
        let sourceErrors = [];
        if (!candidates) {
          const discovered = await discoverImages(doc);
          candidates = discovered.candidates;
          sourceErrors = discovered.sourceErrors;
        }
        console.log(`[${offset + index + 1}/${targets.length}] ${doc._type} ${doc._id}: ${candidates.length} verified image candidate(s)`);
        if (dryRun) continue;
        if (!candidates.length) {
          if (sourceErrors.length) console.warn(`${doc._id}: ${sourceErrors.join('; ')}`);
          manifest.statusById[doc._id] = {
            status: 'no_verified_images_found',
            imageCount: 0,
            phase: resume ? 'resume' : 'pilot',
          };
          writeManifest(manifest);
          continue;
        }
        manifest.statusById[doc._id] = await processDocument(
          doc,
          getImageMeta(metadataById.get(doc._id)),
          candidates,
          manifest,
          { dryRun: false },
        );
        if (manifest.statusById[doc._id].verifiedRev) {
          manifest.candidatesByModel[key] = candidates.map((candidate) => candidate.sha256);
          writeManifest(manifest);
        }
      } catch (error) {
        manifest.statusById[doc._id] = { status: 'failed', error: error.message };
        if (!dryRun) writeManifest(manifest);
        console.error(`${doc._id}: ${error.message}`);
        if (error.message.startsWith('Revision conflict') || error.message.startsWith('Unrelated fields changed')) throw error;
      }
    }
    if (!dryRun) writeManifest(manifest);
    downloadCache.clear();
  }

  if (limit === 10 && !dryRun) {
    const verified = targets.filter((doc) => manifest.statusById[doc._id]?.verifiedRev).map((doc) => doc._id);
    manifest.verifiedPilotIds = [...new Set([...manifest.verifiedPilotIds, ...verified])];
    writeManifest(manifest);
  }
  summarize(docs, manifest.statusById);
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
