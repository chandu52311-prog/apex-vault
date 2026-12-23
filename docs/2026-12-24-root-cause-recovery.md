# Apex Vault root-cause recovery — 2026-12-24 (IST)

Resume existing PR #3, branch codex/verified-gallery-resume, following 6410e357e49f47541bae9288e41b4c8a1d3fd2dd. No production CMS mutations, schema deployment, merge, paid services or affiliate-account changes. Security-only release is unchanged.

## Verified recovery facts

- Recovered original 1,100-document backup from private storage. SHA-256 verified against the repository's expected checksum (a0d160f43435963a907071f7df2f6b707cc546926d09ade8b365eea23571bba3). Private backup and raw snapshots are not committed.
- Read-only comparison of 10 published pilot originals, seven existing drafts and 29 referenced asset documents. All ten published originals match the backup; no protected draft field changes. Pilot remains 0 completed / 7 partial / 3 blocked.
- Generated private deterministic queue from that verified backup: 1,090 records (198 cars, 198 bikes, 197 gadgets, 497 components), 44 batches of up to 25. 815 queue records have fewer than four distinct additional asset references; this is a structural count, not a rights or visual assessment. The 497 queued parts lack complete manufacturer/MPN/fitment evidence; three pilot parts also lack exact evidence.
- 62 curated preview model references are not 62 fully verified CMS products. The prior 574 repeated cover/gallery records and 115 reused assets are historic baseline counts, not recomputed here.

| Pilot reference | Distinct HD gallery candidates excluding cover (structural only) | Exact evidence still required |
| --- | ---: | --- |
| Lamborghini Huracan STO | 2 | Correct model year, exact configuration and licensed angles; legacy 2026 value is inconsistent with manufacturer history and must not be silently relabeled. |
| McLaren 750S Coupe | 1 | 2025 coupe identity, exact finish and sufficient licensed angles. |
| Aprilia RSV4 Factory 1100 | 5 | Exact US/other market/variant and finish, independent image rights, actual viewpoints and perceptual hashes. |
| Kawasaki Ninja H2R | 5 | Exact 2026 ABS/market/finish match and commercial rights for each angle. |
| Sony Xperia 1 VI | 0 | Exact SKU, storage, region, finish, and approved HD images. Creator mode is a feature, not proof of a distinct edition. |
| Xiaomi 15 Ultra | 0 | Exact SKU and region; global and India specifications differ; finish-by-image rights. |
| vivo X200 Pro | 0 | Exact SKU/region/finish; India spec does not validate a Global Unlocked edition. |
| Akrapovic Evolution Line | 0 | Exact manufacturer part number, exact vehicle/year/fitment and licensed photographs. |
| Brembo CCM-R | 0 | Exact kit part number, vehicle/year/fitment and rights. |
| BBS FI-R | 0 | Exact wheel part number, size/offset/PCD, vehicle/year/fitment and rights. |

Numbers above count dimension-qualified, distinct asset references and distinct stored SHA-1 values, not independently downloaded bytes, perceptual hashes, known finish or approved product media. A four/five-angle threshold is necessary but never sufficient.

## Implemented in this recovery batch

- 7cae8fe / e949bfd / 783ff04 / b4d3c1f / d181112 / d6779bf / 7e93842 / 8c16773: exact identity and HD gates preserved; enable genuine independent photography only for asset-specific commercial-compatible Wikimedia file/CC BY, CC BY-SA or CC0 evidence, and label provenance accurately. OEM and authorized feeds remain preferred. No image was newly approved. Schema changes remain development-only.
- 478ac44 / 79f8d1d: repair pilot audit so narrow assets, missing hashes and repeated file bytes cannot satisfy HD distinct-angle counts.
- 4ecd893 / 0776e89 / 9bcd370: model-scoped manufacturer information on seven model detail pages, including original prose, key technical specs, source links and scope; exact matching rejects neighboring trims. No CMS specifications/prices/affiliate fields overwritten.
- Local reconstructed dependency-free regression subset: 72/72 passed. This is not a full Next.js, ESLint, TypeScript, Sanity Studio or browser test suite.
- Vercel status succeeded on 8c16773. Product detail profile commit status was pending at the initial check. Preview URL: https://apex-vault-git-codex-verified-gallery-resume-chandu-mic.vercel.app/
- Preview browser observed homepage, 62 references, India INR localization with daily FX labelled estimated, Huracan STO page, manufacturer and dealer links, source and license links, reference photo loading, enlarge dialog, actual-size toggle and close. At observed viewport 1363px document width was 1348px. The reference photograph is not an approved HD gallery. Dedicated 390/820/1440 tests, full gallery/360/colour and affiliate offer flow remain pending.

## Root causes and next executable gates

1. Raw bulk-seeded data has generated edition suffixes, reused media and unverified price/variant information. Preserve originals; derive exact evidence by model, market, year, trim and SKU and correct in reviewed staging records, not by blanket normalization or changing production. Keep reference-only display until each record passes.
2. Manufacturer media visible on a website is not evidence of a right to rehost it. Obtain explicit image-policy/asset evidence or authorized retailer program media with storage/serving restrictions. Independently licensed photos are fallback, not manufacturer photos. Download authorized native bytes, check SHA-256 and perceptual similarity, confirm dimensions, actual viewpoint and exact finish; require distinct views and attribution. Never pull generic photos or assume source rights.
3. Three spare pilot parts require genuine manufacturer fitment documents before the pilot gate releases. No guesses. Review private queue only after pilot gate; then stage batches of 25, preserve source evidence, and distinguish partial/blocked/verified counts.
4. Current regional selectors and price-reference labels are functional but real regional stock/approved affiliate offer evidence remains absent. Amazon, Flipkart, CJ and Awin approvals and credentials cannot be inferred from the registry. Obtain authorized destination data per exact product and market; do not invent tags or create account changes.
5. Run full validation in existing authenticated checkout with dependencies/configuration present. Use npm run validate:development; then browser smoke at exact widths, accessibility, performance, image/360, consent, indexing and link checks. Do not confuse Vercel success with full project validation. AdSense submission remains prohibited.
6. Catalog expansion is gated behind verified current inventory; no synthetic records.

## Rollback and release approval
No CMS writes were made. Retain verified private backup and existing seven drafts. Revert this batch's commits in reverse order or select prior successful Vercel preview, starting from pre-batch checkpoint 6410e35. Do not reset force-push, merge, deploy the production schema, or bulk-publish without owner approval and pilot evidence. Separate security-only review remains independent. After approved releases, smoke-test live site and compare production records with backup/protected fields.
