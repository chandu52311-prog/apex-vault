import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewSanityEnv } from '../scripts/preview-sanity-env.mjs';

test('missing preview public IDs resolve to the existing Apex Vault project',()=>{
  assert.deepEqual(previewSanityEnv({VERCEL_ENV:'preview'}),{
    NEXT_PUBLIC_SANITY_PROJECT_ID:'9vergdvh',
    NEXT_PUBLIC_SANITY_DATASET:'production'
  });
});
test('explicit preview configuration is preserved',()=>{
  assert.deepEqual(previewSanityEnv({VERCEL_ENV:'preview',NEXT_PUBLIC_SANITY_PROJECT_ID:' other ',NEXT_PUBLIC_SANITY_DATASET:' staging '}),{
    NEXT_PUBLIC_SANITY_PROJECT_ID:'other',NEXT_PUBLIC_SANITY_DATASET:'staging'
  });
});
test('production and local environments are not overridden',()=>{
  assert.deepEqual(previewSanityEnv({VERCEL_ENV:'production'}),{});
  assert.deepEqual(previewSanityEnv({}),{});
});
test('no secret variable is forwarded to browser bundles',()=>{
  assert.deepEqual(Object.keys(previewSanityEnv({VERCEL_ENV:'preview',SANITY_API_TOKEN:'test-secret',APEX_PILOT_REVIEW_SECRET:'test-secret'})).sort(),
    ['NEXT_PUBLIC_SANITY_DATASET','NEXT_PUBLIC_SANITY_PROJECT_ID']);
});
