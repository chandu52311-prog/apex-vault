import { defineField } from 'sanity';

// Legacy alt strings are retained. A credited reference photo is not proof of
// the exact trim, model year, regional SKU, finish, or spare-part fitment.
export const mediaFields = [
  defineField({ name: 'alt', title: 'Alternative text / legacy attribution', type: 'string' }),
  defineField({ name: 'sourceUrl', title: 'Original image source', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
  defineField({ name: 'credit', title: 'Photographer / rights holder', type: 'string' }),
  defineField({ name: 'licenseUrl', title: 'Reuse license', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
  defineField({ name: 'identityEvidenceUrl', title: 'Exact identity evidence', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
  defineField({ name: 'identityEvidence', title: 'Exact identity and view evidence', type: 'text',
    description: 'Document model, trim, model year or regional SKU, colour/finish, view, and how the photograph was matched.' }),
  defineField({ name: 'sourceKind', type: 'string', options: {list: ['manufacturer','authorized-distributor','open-licensed-photographer']}, description: 'Official/partner assets preferred. Wikimedia fallback requires per-file commercial reuse license, creator credit and exact identity; retailer API media is excluded.' }),
  defineField({ name: 'reuseScope', type: 'string', options: {list: ['commercial-gallery-hosting']}, description: 'Only select after confirming commercial display, storage and gallery rights.' }),
  defineField({ name: 'reviewStatus', type: 'string', options: {list: ['pending','approved','rejected']}, description: 'Manual evidence review. Missing status never qualifies.' }),
  defineField({ name: 'reviewedIdentity', type: 'string', description: 'Exact record identity key from the gallery audit; changes invalidate the prior review.' }),
  defineField({ name: 'reviewedAssetId', type: 'string', description: 'Exact Sanity image asset ID inspected and hashed.' }),
  defineField({ name: 'viewLabel', type: 'string', description: 'Distinct actual camera view, e.g. front three-quarter.' }),
  defineField({ name: 'finishName', type: 'string', description: 'Exact manufacturer finish; not a guessed colour.' }),
  defineField({ name: 'sha256', title: 'Reviewed SHA-256', type: 'string', validation: rule => rule.regex(/^[a-f0-9]{64}$/) }),
  defineField({ name: 'perceptualHash', title: 'Reviewed pHash (64 bit)', type: 'string', validation: rule => rule.regex(/^[a-f0-9]{16}$/) }),
];
