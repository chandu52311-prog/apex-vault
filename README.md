This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Catalog configuration

Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and optionally `NEXT_PUBLIC_SANITY_DATASET` (defaults to `production`) to use Sanity for the catalog. The embedded Studio is available at `/studio`. The existing Supabase catalog remains a fallback when a Sanity project ID is not configured.

The Studio route uses the requested static segment configuration. Next.js 16 does not allow route-segment `dynamic` settings with Cache Components, so Cache Components and its dependent partial-prefetching option are disabled in the existing Next.js config.

The API seeder uses `SANITY_API_TOKEN` for write access and fetches each configured endpoint below. Endpoint responses must be a JSON array, or an object with an `items` or `results` array, using the exact field names defined by the Sanity schemas. `SANITY_CATALOG_API_TOKEN` is an optional bearer token for those source APIs.

| Environment variable | Document type |
| --- | --- |
| `SANITY_CATALOG_CARS_API_URL` | `car` |
| `SANITY_CATALOG_BIKES_API_URL` | `bike` |
| `SANITY_CATALOG_GADGETS_API_URL` | `gadget` |
| `SANITY_CATALOG_SPARE_PARTS_API_URL` | `sparePart` |

Vehicle and gadget API records must include `thumbnail_url`, optional `gallery_urls` (HTTPS image URLs), and `colors` with `name`, `hex`, and `image_url`. Spare-part records use `image_url`. The seeder validates required specs and prices, verifies image MIME types and file signatures, uploads each record's own media assets, and does not invent affiliate links. Run `npm run seed:sanity` after configuring at least one endpoint.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
