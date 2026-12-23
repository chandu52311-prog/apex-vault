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
- Latest Vercel preview check for faa69c4bd4c814f77154452e308e11c3b7ebea6a succeeded. Browser confirmed Porsche 911 GT3 RS links now point to https://www.porsche.com/international/models/911/911-gt3-rs/911-gt3-rs/ with the new Official manufacturer reference label. PR #3 open, draft, mergeable, not merged. Dedicated 390/820/1440 browser tests and full local build remain outstanding.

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

## iPhone 16 Pro Max media research leads (not approved)
Independent photographer references, not Apple-authorized marketing artwork. All listed originals are 3024 × 4032. Preserve existing draft and do not mix finishes. No local binary SHA-256 or perceptual hashes obtained in this session.

| Candidate source page | Source-stated finish / view | License / credit | Disposition |
|---|---|---|---|
| https://commons.wikimedia.org/wiki/File:Back_view_of_iPhone_16_Pro_Max_Natural_Titanium.jpg | Natural Titanium, rear | CC BY-SA 4.0, メイド理世 | Candidate; visual and exact draft identity match pending |
| https://commons.wikimedia.org/wiki/File:Right_view_of_iPhone_16_Pro_Max_Natural_Titanium.jpg | Natural Titanium, right | CC BY-SA 4.0, メイド理世 | Candidate; visual and exact draft identity match pending |
| https://commons.wikimedia.org/wiki/File:About_iPhone_16_Pro_Max_Natural_Titanium.jpg | Natural Titanium, About display | CC BY-SA 4.0, メイド理世 | Identity evidence candidate, not a clean product angle |
| https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_White_256g.jpg | White, 256 GB | CC BY-SA 4.0, 茅野ふたば | Separate finish; existing reference, not interchangeable |
| https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_(54252162478).jpg | Finish unspecified | CC BY-SA 2.0, メイド理世 | Hold for visual identity and finish review |
| https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_(54252162653).jpg | Finish unspecified | CC BY-SA 2.0, メイド理世 | Hold for visual identity and finish review |
| https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_(54252176424).jpg | Finish unspecified | CC BY-SA 2.0, メイド理世 | Hold for visual identity and finish review |
| https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_(54252176444).jpg | Finish unspecified | CC BY-SA 2.0, メイド理世 | Hold for visual identity and finish review |

License references: https://creativecommons.org/licenses/by-sa/4.0/ and https://creativecommons.org/licenses/by-sa/2.0/. Publication requires source-specific attribution, license compliance and documented asset review. Do not count these leads as approved pictures or an approved gallery. For Natural Titanium, at least two additional distinct clean product angles and identity/hash review are still required for a 4-photo gallery.
