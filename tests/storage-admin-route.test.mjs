import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

test('storage admin route rejects invalid requests before privileged work and reports storage failures', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'apex-storage-test-'));
  const routePath = new URL('../src/app/api/admin/storage/route.ts', import.meta.url);
  const secret = 'test-only-token-not-a-production-secret';
  const previous = Object.fromEntries(['APEX_STORAGE_ADMIN_TOKEN','NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY'].map(k => [k,process.env[k]]));
  try {
    process.env.APEX_STORAGE_ADMIN_TOKEN = secret;
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.invalid';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
    for (const file of ['storage-registry','storage-admin-auth']) {
      await writeFile(join(temp,file+'.ts'),await readFile(new URL('../src/lib/'+file+'.ts',import.meta.url)));
    }
    const route = (await readFile(routePath,'utf8'))
      .replace("'next/server'", "'./next.ts'")
      .replace("'@supabase/supabase-js'", "'./supabase.ts'")
      .replace("'@/lib/storage-admin-auth'", "'./storage-admin-auth.ts'")
      .replace("'@/lib/storage-registry'", "'./storage-registry.ts'");
    await writeFile(join(temp,'route.ts'),route);
    await writeFile(join(temp,'next.ts'), 'export const NextRequest = Request; export const NextResponse = Response;');
    await writeFile(join(temp,'supabase.ts'), `
      export const state = {clients:0, lists:0, uploads:0, failList:false, failUpload:false};
      export function createClient() {
        state.clients++;
        return {storage:{listBuckets:async()=>({data:[],error:null}), from:()=>({
          list:async()=>{state.lists++;return state.failList?{data:null,error:{message:'sensitive'}}:{data:[],error:null}},
          upload:async()=>{state.uploads++;return {error:state.failUpload?{message:'sensitive'}:null}}
        })}};
      }`);
    const { GET, POST } = await import(pathToFileURL(join(temp,'route.ts')).href);
    const { state } = await import(pathToFileURL(join(temp,'supabase.ts')).href);
    const base = 'https://example.invalid/api/admin/storage';
    const auth = {authorization:'Bearer '+secret};
    const post = (body, headers=auth) => POST(new Request(base,{method:'POST',headers:{'content-type':'application/json',...headers},body:typeof body==='string'?body:JSON.stringify(body)}));
    assert.equal((await GET(new Request(base))).status,404);
    assert.equal((await post({type:'init'},{})).status,404);
    assert.equal((await post({type:'init'},{authorization:'Bearer wrong'})).status,404);
    delete process.env.APEX_STORAGE_ADMIN_TOKEN;
    assert.equal((await GET(new Request(base,{headers:auth}))).status,404);
    process.env.APEX_STORAGE_ADMIN_TOKEN=secret;
    assert.equal((await GET(new Request(base+'?action=init',{headers:auth}))).status,400);
    for(const body of ['{', 'null', '[]', {type:'unknown'}, {type:'resolve_vehicle_path',payload:{category:'../private-documents',brand:'BMW',model:'M5'}},
      {type:'resolve_vehicle_path',payload:{category:'cars',brand:'BMW',model:'M5',year:'../2026'}},
      {type:'resolve_private_path',payload:{docType:'../../orders',entityId:'123'}},
      {type:'resolve_product_path',payload:{category:'phones',brand:'Apple',model:'/'}}]) {
      assert.equal((await post(body)).status,400);
    }
    assert.equal((await post({type:'init',padding:'x'.repeat(9000)})).status,400);
    assert.equal(state.clients,0);
    assert.equal(state.uploads,0);
    const status=await GET(new Request(base,{headers:auth}));
    assert.equal(status.status,200);
    assert.equal(status.headers.get('cache-control'),'private, no-store');
    assert.equal(state.uploads,0);
    const valid={type:'resolve_vehicle_path',payload:{category:'cars',brand:'BMW',model:'M5',year:2026}};
    state.failList=true;
    assert.equal((await post(valid)).status,502);
    assert.equal(state.uploads,0);
    state.failList=false;
    state.failUpload=true;
    const failed=await post(valid);
    assert.equal(failed.status,502);
    assert.equal((await failed.json()).error,'Storage maintenance failed');
    state.failUpload=false;
    const success=await post(valid);
    assert.equal(success.status,200);
    assert.equal((await success.json()).storage_path,'vehicles/cars/bmw/m5/2026/');
  } finally {
    for(const [key,value] of Object.entries(previous)) {
      if (value===undefined) delete process.env[key]; else process.env[key]=value;
    }
    await rm(temp,{recursive:true,force:true});
  }
});
