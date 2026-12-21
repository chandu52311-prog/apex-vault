# Apex Vault — continuation audit (2026-12-22 IST)

## Starting checkpoint (PR #3)
- Branch `codex/verified-gallery-resume`, starting commit `3299381e097d92c6c0de72da77cf3cb3218c39bc`. PR open, draft, mergeable; Vercel reported success.
- Browser opened the Vercel preview homepage, which showed 62 curated references: 16 cars, 12 bikes, 12 phones, 13 laptops, 9 manufacturer-reference parts. Huracán STO detail loaded with one credited model-reference image and manufacturer/dealer links. This is not evidence of a verified HD gallery.
- Sanity read-only raw/published audit: 1,100 published documents (200 car, 200 bike, 200 gadget, 500 sparePart); 7 existing drafts; 278 documents with at least 4 gallery references; 600 vehicle/gadget records with color arrays; 0 approved official-media records; 0 sparePart records with manufacturerPartNumber, 0 with fitmentEvidenceUrl. 0 Amazon or Flipkart product URL fields populated in Sanity; existing website affiliate/link configuration is separate and unchanged. A reference, color array or gallery count is not proof of identity or rights.
- Pilot: 0 completed, 7 partial, 3 blocked; 1090 not individually reviewed. No CMS write, merge, schema deploy, publish, collaborator or CORS change.

## Defects addressed
1. Draft and published ID canonicalization: `galleryIdentity` uses the stable published ID and includes identity attributes, SKU, region and fitment evidence. Changing these invalidates the recorded approval. No release version IDs are normalized.
2. Native asset verification: reject mismatched image filename, dimensions, transformed URL, non-CDN URL and duplicate/near-identical images. These are metadata checks; image bytes and license still require manual verification.
3. Unify collection and detail cover logic; prioritize an approved exact record when deduplicating model references. Do not send unverified raw gallery/color values to frontend. A legacy alt claiming CC alone no longer qualifies for model reference photo; explicitly attributed existing references remain labelled.
4. Completion means approved primary cover plus at least four additional distinct same-finish photos. Partial photos are not falsely called complete. Reference and pending state remain distinct; confirmed finish choices are not generated swatches.
5. Manufacturer URL fallback for exact non-generated models; affiliate and stored price/spec data unchanged. UI image error state tied to URL, finish grouping case-insensitive.
6. Add optional manufacturer field to sparePart source schema to permit future exact evidence entry. Routes for unverified parts remain excluded; no schema deployment.

## Test and release gates
- Unit tests for draft/publish identity, native URL, cover consistency, proof-based completion, legacy reference withholding and curated selection. Both new collection/detail GROQ projections accepted by live Sanity for the Lamborghini pilot document.
- Need exact OEM permissions and photographs/retailer credentials before images can be marked approved. Finish pilot before resuming 1090 items. No new approval labels inserted by this change.
- Main remains unchanged. Previous PR commit and original 1,100-record immutable backup are rollback checkpoints. No production merge/deploy/bulk publish until user approves the verified pilot with preview evidence and rollback plan.

## Security follow-up: legacy storage maintenance API
Source inspection found the existing `/api/admin/storage` route used a Supabase service-role client without authenticating GET/POST callers. No live admin endpoint was probed and no storage operations performed; exploitability in production depends on server configuration. The fix fails closed before constructing the service client unless a separate server-only `APEX_STORAGE_ADMIN_TOKEN` of at least 32 non-whitespace characters is configured and supplied as a matching Bearer token. Initialization moves to authenticated POST; GET is read-only. Responses are private/no-store; unauthenticated callers receive 404. Existing UI has no references to this maintenance route. Do not configure credentials in public env variables or chat. This security fix is in the PR, not yet production; review and approve a separate security-only production release if immediate hardening is needed.
