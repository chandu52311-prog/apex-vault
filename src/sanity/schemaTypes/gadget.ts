import { defineArrayMember, defineField, defineType } from 'sanity';
import { mediaFields } from './mediaFields';

export const gadget = defineType({
  name: 'gadget',
  title: 'Gadget',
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
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: { list: ['Smartphone', 'Laptop', 'Workstation'] },
      validation: (rule) => rule.required().regex(/^(Smartphone|Laptop|Workstation)$/),
    }),
    defineField({ name: 'current_price_inr', title: 'Current price (INR)', type: 'number', validation: (rule) => rule.required().positive() }),
    defineField({ name: 'current_price_usd', title: 'Current price (USD)', type: 'number', validation: (rule) => rule.required().positive() }),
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
        defineField({ name: 'processor', title: 'Processor', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'display', title: 'Display', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'memory', title: 'Memory', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'storage', title: 'Storage', type: 'string', validation: (rule) => rule.required() }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'amazon_url', title: 'Amazon URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'flipkart_url', title: 'Flipkart URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'ebay_url', title: 'eBay URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'cj_url', title: 'CJ URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
  ],
});
