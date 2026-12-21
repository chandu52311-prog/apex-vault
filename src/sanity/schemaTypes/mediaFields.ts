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
];
