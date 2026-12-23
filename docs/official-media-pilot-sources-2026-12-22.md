# Official media continuation — 22 Dec 2026

PR #3 remains the single draft review branch. Backup `ApexVault-production-backup-2026-12-21.ndjson` retrieved and checked: SHA-256 `a0d160f43435963a907071f7df2f6b707cc546926d09ade8b365eea23571bba3`, 1,100 unique records. Fresh 17-document pilot snapshot passed the existing backup/protected-fields audit: 10 published documents exactly match backup; seven drafts differ only in permitted media/system fields. No CMS writes. Raw dataset counts: 200 cars, 200 bikes, 200 gadgets, 500 parts; zero records with an approved cover or gallery item; zero published spare-part records with both part number and fitment evidence URL. Do not treat unreviewed inventory as verified.

## Official manufacturer identity/reference sources

These are reference pages and rights-clearance leads, not image licenses, downloaded assets or approved galleries. Verify exact variants and ask for commercial, affiliate-site display/storage rights for original HD files before upload. Retain draft candidates, do not substitute products.

| Pilot | Manufacturer reference | Outstanding evidence |
|---|---|---|
| Lamborghini Huracan STO Base Spec | https://www.lamborghini.com/en-en/history/huracan-sto ; https://previeweu.thenewsmarket.com/Previews/lamb/DocumentAssets/659078_v2.pdf#page=2 | Record says 2026; manufacturer release schedules final Huracan deliveries through 2025. Need exact year/trim/finish confirmation and rights. |
| McLaren 750S Coupe Base Spec | https://www.mclaren.com/cars/us_en/750s | Coupe (not Spider), specific MY2025 configuration/finish, native multi-angle grant. |
| Aprilia RSV4 Factory 1100 Base Spec | https://press.piaggiogroup.com/en_EN/post/show/308733/new-aprilia-rsv4-and-rsv4-fact.html | 2025 production livery and exact finish; press portal is intended for press, not a blanket commercial gallery grant. Do not use 2026 or race variants. |
| Kawasaki Ninja H2R Base Spec | https://www.kawasaki.com/en-us/products/ProductSpecSheetPDF/2026-ninja-h2r-abs#page=1 | Official US 2026 sheet identifies Mirror Coated Matte Spark Black; need exact market/variant match and original image grant. [Site terms](https://www.kawasaki.com/en-us/about/legal-policies) are not a public-gallery license. |
| Sony Xperia 1 VI Creator - Global Unlocked | https://www.sony.co.uk/electronics/xperia-1m6/campaign ; https://www.sony.co.uk/electronics/support/mobile-phones-tablets-mobile-phones/xperia-1-vi-512gb/specifications | Resolve exact regional SKU and storage/finish; “Creator” naming unconfirmed. Obtain written permission; [Sony India terms](https://www.sony.co.in/microsite/termsofuse/) restrict commercial reuse. |
| Xiaomi 15 Ultra Leica Edition - Global Unlocked | https://www.mi.com/in/product/xiaomi-15-ultra/specs/ | India listing identifies Silver Chrome, 16GB+512GB; exact global SKU/edition and colour need confirmation. Obtain explicit rights. |
| Vivo X200 Pro Zeiss Edition - Global Unlocked | https://www.vivo.com/in/products/param/x200-pro | India listing identifies Titanium Gray / Cosmos Black, 16GB+512GB; exact “Zeiss Edition” and regional SKU need confirmation; [vivo terms](https://www.vivo.com/en/activity/termsofuse) require prior consent for commercial reuse. |
| Akrapovic Evolution Line Titanium Exhaust #001 | No exact manufacturer part number established | Exact part number and explicitly documented Ferrari SF90 fitment; original part photo and rights. |
| Brembo CCM-R Carbon Ceramic Brake Kit #002 | No exact manufacturer kit code established | Exact kit code and explicitly documented Ferrari 296 GTB fitment; original part photo and rights. |
| BBS FI-R Forged Monoblock Wheel Set #003 | No exact manufacturer wheel code established | Exact wheel code, size, offset and explicitly documented Lamborghini Revuelto fitment; original part photo and rights. |

Pilot counts remain 0 complete / 7 partial / 3 blocked. Remaining 1,090 not individually reviewed. No bulk draft batches or product fact changes before pilot sign-off.

## Gallery viewing improvements

The verified-only product gallery now supports full-screen native-original HD viewing, actual-size/fit controls, keyboard arrows, swipe navigation, image-derived finish selector, and responsive smaller previews derived from the same approved original. Full-size and main display use unmodified verified source URL. There are no fake swatch colors, new affiliate links, or new image approvals. Regression tests exercise finish grouping, navigation wrapping, stale/empty state, and thumbnail URL construction. Actual gallery on approved product still needs browser review once rights-cleared pilot media is present.

## Rollback and gate

Keep existing Sanity drafts; no new uploads, schema deployments or CMS mutations in this continuation. Revert this continuation commit on the PR branch if needed (do not reset main or republish). The pre-existing backup is immutable and must be checked again before CMS mutations. Production merge, schema deployment and publish remain approval-gated.
