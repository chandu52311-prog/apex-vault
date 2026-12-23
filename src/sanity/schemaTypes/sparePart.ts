import { defineArrayMember, defineField, defineType } from 'sanity';
import { mediaFields } from './mediaFields';

export const sparePart = defineType({
  name: 'sparePart',
  title: 'Spare part',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'brand', title: 'Manufacturer', type: 'string', description: 'Exact manufacturer; required by the official gallery review gate. Do not infer from a similar part.' }),
    defineField({
      name: 'slug',
      title: 'SEO slug',
      type: 'slug',
      options: { source: 'name' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'vehicle_system',
      title: 'Vehicle system',
      type: 'string',
      options: { list: ['car', 'bike'] },
      validation: (rule) => rule.required().regex(/^(car|bike)$/),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: { list: ['Aero', 'Brakes', 'Exhaust', 'Wheels', 'Other'] },
      validation: (rule) => rule.required().regex(/^(Aero|Brakes|Exhaust|Wheels|Other)$/),
    }),
    defineField({ name: 'compatible_model_slug', title: 'Compatible model slug', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'description', title: 'Description', type: 'text', validation: (rule) => rule.required() }),
    defineField({ name: 'manufacturerPartNumber', title: 'Manufacturer part number', type: 'string',
      description: 'Use the exact manufacturer-issued SKU, not the catalog sequence suffix.' }),
    defineField({ name: 'fitmentEvidenceUrl', title: 'Manufacturer fitment evidence', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'fitment', title: 'Fitment', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'price_inr', title: 'Price (INR)', type: 'number', validation: (rule) => rule.required().positive() }),
    defineField({ name: 'price_usd', title: 'Price (USD)', type: 'number', validation: (rule) => rule.required().positive() }),
    defineField({ name: 'image', title: 'Verified image', type: 'image', options: { hotspot: true }, fields: mediaFields, validation: (rule) => rule.required() }),
    defineField({ name: 'gallery', type: 'array', of: [defineArrayMember({type:'image',fields:mediaFields,options:{hotspot:true}})] }),
    defineField({ name: 'amazon_affiliate_url', title: 'Amazon affiliate URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'flipkart_affiliate_url', title: 'Flipkart affiliate URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'cj_affiliate_url', title: 'CJ affiliate URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
  ],
});
