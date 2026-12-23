# Authorized product image acceleration — 2026-12-24 IST

Continue PR #3; no production mutation, merge or publication. Existing record verification counts unchanged.

## Manufacturer permissions are not universal
- Lamborghini website terms: https://www.lamborghini.com/en-en/privacy-legal — reproduction, download and reuse require authorization.
- McLaren terms: https://www.mclaren.com/cars/me_en/terms-conditions — commercial copying requires a valid licence.
- Porsche newsroom: https://newsroom.porsche.com/en/images-videos/porsche-newsroom-terms-and-conditions.html — media reporting permission is not commercial advertising permission.
- Apple third-party guidelines and rights request: https://www.apple.com/legal/intellectual-property/guidelinesfor3rdparties.html and https://www.apple.com/legal/contact/rights-permissions.html — Apple-owned photos require permission; partner exceptions must be documented.
- Sony India terms: https://www.sony.co.in/microsite/termsofuse/ — commercial reuse requires written permission.
- TECHART does offer a large HD marketing image library to authorized partners: https://www.techart.de/fileadmin/content/Newsletter/TECHART_Brand_Communication_EN.pdf — partner authorization is required; not a public image download entitlement.

## Bulk feed routes
- Amazon Creators API is the supported successor to deprecated PA-API: https://affiliate-program.amazon.in/creatorsapi/docs/en-us/paapiv5-deprecation . Existing candidate script already uses Creators API. Verify current marketplace access and credentials; do not preserve Amazon product image bytes in CMS. https://affiliate-program.amazon.in/help/operating/agreement
- Flipkart registered-affiliate APIs: https://affiliate.flipkart.com/api-docs/af_overview.html . Multiple resolution keys are not distinct photo angles.
- Awin publisher documentation: https://help.awin.com/developers/docs/product-feed-publisher-guide-intro and https://help.awin.com/developers/docs/hosting-feeds . Primary and four optional alternate image fields can accelerate genuine candidate sourcing. Awin cached thumbnails are not HD proof: https://help.awin.com/developers/docs/awin-resize-and-caching-service .

## Implementation
8ee9b44 / de722e2 / 78f9ce6 / a1da9b4: offline Awin publisher CSV or JSON candidate extractor; preserve exact string IDs including leading zeros; require exact advertiser+merchant SKU, reviewed market/variant, approval and media display rights evidence, approved image hosts; reject ambiguous mappings, unsafe URLs and placeholders. Candidate-only, no automatic HD or angle approval. This is a preparation stage, not an active integration. No credentials, raw feeds or outputs committed. Source fields are merchant_image_url and alternate_image/two/three/four. The CSV command takes publisher export and separately reviewed mapping JSON. For nonstandard publisher export headers, map them explicitly rather than guessing.

Private command:
```
node scripts/awin-media-candidates.mjs /private/publisher.csv /private/reviewed-mappings.json
```
Mapping properties: productId, merchantId, merchantProductId, market, approvalStatus, approvalReference, displayRightsReference, exactVariantReviewed, matchReference, approvedImageHosts. Use exact source values, not fictional placeholders. CLI prints aggregate counts only. Function returns in-memory candidate evidence. Keep private export, mappings and actual advertiser approvals outside GitHub.

## Actual media review
Two independently licensed Xiaomi 15 Ultra files were inspected visually and their source metadata checked: https://commons.wikimedia.org/wiki/File:Xiaomi_15_Ultra_001.jpg and https://commons.wikimedia.org/wiki/File:Xiaomi_15_Ultra_002.jpg . Original source reports 2304 x 4096 and CC BY-SA 4.0 for both. The photographed unit shows a China-market configuration instead of a confirmed Global Unlocked SKU, and the rear shows a visible device identifier label. Reject for the current pilot; no images downloaded into CMS or approved. A usable license alone does not prove the right model or privacy suitability.

## Verification and next gate
77/77 reconstructed dependency-free regression tests pass, not a full build/lint/schema/mobile validation. Previous product detail profile checkpoint a35190b now has Vercel success. No Awin advertiser export or verified approval was accessible here; newly verified galleries remain 0. Use authorized Awin exports first, then exact ASIN/product IDs in existing Amazon and Flipkart scripts; independently verify native dimensions, bytes, license constraints and real distinct angles before any display. No paid services. Revert the four importer commits if necessary; no data rollback required.
