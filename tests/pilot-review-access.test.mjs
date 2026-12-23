import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../src/app/pilot-review/[id]/route.ts';

test('review disabled, protected, and restricts document IDs', async()=>{
  const previous={...process.env};
  const params={params:Promise.resolve({id:'unrelated-private-document'})};
  try{
    process.env.VERCEL_ENV='production';
    process.env.NODE_ENV='production';
    delete process.env.APEX_PILOT_REVIEW_SECRET;
    delete process.env.SANITY_PILOT_READ_TOKEN;
    assert.equal((await GET(new Request('https://example.com/pilot-review/anything'),params)).status,404);
    process.env.VERCEL_ENV='preview';
    process.env.APEX_PILOT_REVIEW_SECRET='local-test-only-'.repeat(3);
    process.env.SANITY_PILOT_READ_TOKEN='local-test-only';
    const unauth=await GET(new Request('https://example.com/pilot-review/anything'),params);
    assert.equal(unauth.status,401);
    assert.match(unauth.headers.get('cache-control'),/no-store/);
    const authorization='Basic '+Buffer.from('review:'+process.env.APEX_PILOT_REVIEW_SECRET).toString('base64');
    const denied=await GET(new Request('https://example.com/pilot-review/anything',{headers:{authorization}}),params);
    assert.equal(denied.status,404);
  } finally {
    for(const k of ['VERCEL_ENV','NODE_ENV','APEX_PILOT_REVIEW_SECRET','SANITY_PILOT_READ_TOKEN']) {
      if(previous[k]===undefined) delete process.env[k]; else process.env[k]=previous[k];
    }
  }
});
