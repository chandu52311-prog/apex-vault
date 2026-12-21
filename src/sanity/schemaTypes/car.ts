import { defineArrayMember, defineField, defineType } from 'sanity';
import { mediaFields } from './mediaFields';

export const car = defineType({
  name: 'car',
  title: 'Car',
  type: 'document',
  fields: [
    defineField({ name: 'brand', title: 'Brand', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'model_name', title: 'Model name', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      title: 'SEO slug',
      type: 'slug',
      options: { source: (document) => [document.brand, document.model_name].filter(Boolean).join(' ') },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'tier', title: 'Tier', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'year', title: 'Year', type: 'number', validation: (rule) => rule.required().integer().min(1886) }),
    defineField({ name: 'base_price_inr', title: 'Base price (INR)', type: 'number', validation: (rule) => rule.required().positive() }),
    defineField({ name: 'base_price_usd', title: 'Base price (USD)', type: 'number', validation: (rule) => rule.required().positive() }),
    defineField({ name: 'thumbnail', title: 'Thumbnail', type: 'image', options: { hotspot: true }, fields: mediaFields, validation: (rule) => rule.required() }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: mediaFields })],
    }),
    defineField({
      name: 'colors',
      title: 'Verified colors',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
          defineField({ name: 'hex', title: 'Hex color', type: 'string', validation: (rule) => rule.required().regex(/^#[0-9A-Fa-f]{6}$/) }),
          defineField({ name: 'image', title: 'Color-specific image', type: 'image', options: { hotspot: true }, fields: mediaFields, validation: (rule) => rule.required() }),
        ],
        preview: { select: { title: 'name', media: 'image' } },
      }],
    }),
    defineField({
      name: 'specs',
      title: 'Specifications',
      type: 'object',
      fields: [
        defineField({ name: 'engine', title: 'Engine', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'horsepower', title: 'Horsepower', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'torque', title: 'Torque', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'transmission', title: 'Transmission', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'fuel', title: 'Fuel', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'top_speed', title: 'Top speed', type: 'string', validation: (rule) => rule.required() }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'amazon_url', title: 'Amazon URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'flipkart_url', title: 'Flipkart URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'ebay_url', title: 'eBay URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'cj_url', title: 'CJ URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
  ],
});
