# Spare-parts evidence checkpoint — 2026-12-23

Continue existing PR #3, branch `codex/verified-gallery-resume`. Prior checkpoint de0e1ebf7c9625978df7f7d94242aac6b804972f. Code head for this batch: 263bf2b77d8c83cb12f2bee15fe103ca99e1854e. No production or CMS changes.

## Implemented
- Verified manufacturer part numbers and listed model years for two **existing curated code references**, not the 500 legacy CMS rows.
- Part number and year evidence displayed on product details, comparison, collection cards; search supports these numbers and filters distinguish evidence listed vs pending.
- Source link and installation/race restrictions included, unknown part numbers suppressed. Brand attribution corrected for all nine curated references.
- 67/67 dependency-free regression tests passed on Node 24 in reconstructed test subset. Full local build, lint, schema validation, 390/820/1440 browser widths remain outstanding. Vercel preview build for 263bf2b77d8c83cb12f2bee15fe103ca99e1854e succeeded. Desktop browser on branch preview confirmed: listed filter 2, pending filter 7, exact 96482681AA search 1, comparison displayed both numbers and years, Ducati product detail linked the manufacturer fitment source and showed track-use restrictions. Browser also exposed duplicated brand in page title; patched SEO metadata at 64697732e27bbb8f85e213313f36eca86ac590f7 (new preview check pending).

| Existing curated reference | Manufacturer part number | Listed fitment | Evidence URL |
|---|---|---|---|
| Akrapovič Slip-On Race Line (Titanium) | S-PO/TI/23 | Porsche 911 GT3 RS (992), 2024 | https://akrapovic.com/en/car/product/22122?brandId=15&modelId=1287&yearId=7531 |
| Ducati Performance PRO titanium exhaust | 96482681AA | Panigale V4 R, 2026 | https://www.ducati.com/ca/en/accessories/ACC013186 |

These are manufacturer listings, not proof of VIN-specific fitment, actual stock, local price, affiliate approval or media permission. The two references remain reference-only for media. Ducati specifies single-seat closed-course use and related required parts. Seven other curated references remain part-number pending.

## Legacy CMS parts — read-only record-level structural classification
Queried 500 published sparePart rows in five 100-row pages, sorted by ID. 500 unique IDs, all lack manufacturer part number and fitment-evidence URL. Numbered names group into ten repeated product families, each associated with 20 distinct legacy platform slugs. These are not certified matches. The two curated source-backed references cannot be copied into these legacy rows because they do not match their model/platform identity.

| Legacy name family | Records | Part number absent | Fitment evidence URL absent | Unique platform slugs |
|---|---:|---:|---:|---:|
| Akrapovic Evolution Line Titanium Exhaust | 50 | 50 | 50 | 20 |
| Akrapovic Racing Line Titanium Exhaust | 50 | 50 | 50 | 20 |
| BBS FI-R Forged Monoblock Wheel Set | 50 | 50 | 50 | 20 |
| Brembo CCM-R Carbon Ceramic Brake Kit | 50 | 50 | 50 | 20 |
| Brembo GP4-MS Billet Nickel Caliper Kit | 50 | 50 | 50 | 20 |
| Ilmberger Autoclave Carbon Fairing Kit | 50 | 50 | 50 | 20 |
| Marchesini M7RS Genesi Forged Magnesium Wheels | 50 | 50 | 50 | 20 |
| Novitec Visible Carbon Aero Package | 50 | 50 | 50 | 20 |
| Ohlins FGR 300 WSBK Gas Front Fork | 50 | 50 | 50 | 20 |
| Ohlins TTX Pro Coilover Suspension | 50 | 50 | 50 | 20 |
| Total | 500 | 500 | 500 | — |

Do not count structural classification as completed individual product verification. Preserve all records, do not expose synthetic labels as confirmed parts, and do not mutate CMS until backup/checksum gate is satisfied. Pilot continues at seven partial and three blocked; zero verified HD galleries; 1,090 individual reviews remain.

## Next evidence leads (not attached or approved)
- Ducati carbon rims, 96380272AA: https://www.ducati.com/in/en/accessories/ACC012687 — V4 R 2026 listed. Need exact cross-match to the existing track-configuration wheels description; no substitution.
- Ducati GP4 Sport Production brake callipers, 96181001AA: https://www.ducati.com/gb/en/accessories/ACC013127 — V4 R 2026 listed; requires discs 96180991AA. Not evidence for the complete Pro+ package.
- Ducati carbon wings, 96982281AA: https://www.ducati.com/in/en/accessories/ACC013209 — V4 R 2026 listed; not interchangeable with racing fairing.
- No manufacturer part numbers confirmed for the remaining four Manthey references; obtain kit component identifiers and exact 992.1 application evidence individually.

## Rollback
Revert the five part-evidence code/test commits and follow-up metadata fix individually if necessary, retaining unrelated prior development. Prior checkpoint is available. No CMS restoration required; no merge, bulk publishing or production deploy authorized.
