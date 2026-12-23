import {timingSafeEqual} from 'node:crypto';

// This is a private server-only maintenance interface, not a website-facing API.
// A separate high-entropy secret is required; never use the Supabase service key.
export function storageAdminAuthorized(authorization:string|null,secret:string|undefined):boolean {
  if(typeof secret!=='string'||secret.length<32||/\s/.test(secret)||!authorization?.startsWith('Bearer '))return false;
  const actual=Buffer.from(authorization.slice(7));
  const expected=Buffer.from(secret);
  return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
