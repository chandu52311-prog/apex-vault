// Public configuration only. Never include a Sanity token or other secret
// here: Next.js embeds env values in browser bundles.
export function previewSanityEnv(env) {
  if (env.VERCEL_ENV !== 'preview') return {};
  return {
    NEXT_PUBLIC_SANITY_PROJECT_ID: env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || '9vergdvh',
    NEXT_PUBLIC_SANITY_DATASET: env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production',
  };
}
