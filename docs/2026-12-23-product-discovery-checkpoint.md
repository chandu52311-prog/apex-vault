# Apex Vault development checkpoint — 2026-12-23

Continue PR #3 on `codex/verified-gallery-resume`. Do not merge, deploy production, publish CMS drafts, or begin another site. Previous checkpoint: be6fe1a32ce4c1b1690dbdd7d3fba05b49386da0. Implementation head before this document: cf8731f0f7749a46d7f8c9166c2157cf4a2ad277.

## Implemented since work-lock
- Shared local wishlist, accessible save button, catalog saved filter synchronization.
- Same-collection related product navigation with brand/category preference and duplicate identities/images suppressed; React cache for catalog fetch.
- Product detail purchase shortcut, related cards, native-size reference photograph viewer and scale-down styling.
- Exact normalized brand/model manufacturer reference mapping; no cross-brand substring or neighboring-trim fallback. Brand homepages labeled as such; unsafe URL schemes rejected. Model references do not prove a year, finish, local stock, or image license.
- Regressions extended from 61 to 66, all passed in the reconstructed dependency-free source/test subset (Node 24). This is not a full repository build, TypeScript/ESLint, or schema validation.

## Verified interactions
- Development preview: https://apex-vault-git-codex-verified-gallery-resume-chandu-mic.vercel.app
- Porsche 911 GT3 RS page: save, navigate to Cars, saved filter shows one, remove, saved shows zero; related 911 Turbo S link opens correct item.
- Reference viewer displayed native 960×631 image at 960×631. Not an approved HD gallery; desktop browser window approximately 1363px.
- Previous Vercel deployment succeeded; manufacturer link batch status pending at checkpoint creation. Dedicated 390/820/1440 browser tests and full local build remain outstanding.

## Catalog truth
Previously recorded CMS inventory 1,100, seven partial pilot drafts retained, three blocked, 1,090 individual reviews pending, zero approved HD galleries. 500 legacy parts need exact manufacturer number and fitment evidence. No new CMS mutations or image approvals were performed in this batch; do not reinterpret model-level reference photos as approved exact variants.
External affiliate-dashboard approvals have not been independently counted. Existing approved configuration and links remain untouched. Do not add invented tags, prices, stock or unauthorized images.

## Next executable steps
1. Verify newest Vercel deployment and exact Porsche manufacturer destination on preview. Check mobile/tablet layouts with a supported responsive browser; run complete build, typecheck, lint and schema validation when a full dependency environment is accessible.
2. Continue authorized media evidence review; require asset-specific rights, exact model/year/trim/finish, distinct angles and recorded provenance. Keep partial products partial. Do not bulk-write CMS until backup/checksum verification is independently available.
3. Resolve spare parts individually from OEM number and vehicle/model/year fitment documents. Do not publish misleading matches.
4. Verify authentic regional merchant feeds, account approvals and affiliate destination matching. No paid services or live account changes.
5. Keep security-only release separate. Approval required before production schema, merge, bulk publish or live deployment.

## Rollback
No production changes. Revert only affected development commits, restore previous preview deployment if needed, and keep PR #3 open. Earlier work-lock SHA is retained; do not hard-reset or overwrite unrelated changes. CMS backup restoration is not needed for this read-only batch; verify backup/checksum before any future CMS mutation.
