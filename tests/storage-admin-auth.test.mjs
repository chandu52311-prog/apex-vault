import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {storageAdminAuthorized} from '../src/lib/storage-admin-auth.ts';
const secret='example-fixture-not-a-real-secret-12345';
test('storage admin authorization fails closed without a separately configured key',()=>{
 for(const value of [undefined,'','short','a b'.repeat(20)])assert.equal(storageAdminAuthorized('Bearer '+value,value),false);
 assert.equal(storageAdminAuthorized(null,secret),false);
 assert.equal(storageAdminAuthorized('Bearer wrong',secret),false);
 assert.equal(storageAdminAuthorized('Basic '+secret,secret),false);
 assert.equal(storageAdminAuthorized('Bearer '+secret,secret),true);
});
test('GET/POST authenticate before client creation; GET cannot initialize storage',()=>{
 const s=readFileSync(new URL('../src/app/api/admin/storage/route.ts',import.meta.url),'utf8');
 const get=s.slice(s.indexOf('export async function GET'),s.indexOf('export async function POST'));
 const post=s.slice(s.indexOf('export async function POST'));
 for(const route of [get,post])assert.ok(route.indexOf('storageAdminAuthorized(')<route.indexOf('getAdminClient()'));
 assert.ok(!get.includes('.upload('));
 assert.ok(post.includes("type === 'init'"));
});
