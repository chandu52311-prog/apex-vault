import { NextRequest, NextResponse } from 'next/server';
import {storageAdminAuthorized} from '@/lib/storage-admin-auth';

export const dynamic='force-dynamic';
function denied(){return NextResponse.json({error:'Not found'},{status:404,headers:{'Cache-Control':'private, no-store'}});}
function adminJson(body:unknown,init?:ResponseInit){return NextResponse.json(body,{...init,headers:{'Cache-Control':'private, no-store'}});}
import { createClient } from '@supabase/supabase-js';
import {
  CAR_BRANDS,
  BIKE_BRANDS,
  LAPTOP_BRANDS,
  PHONE_BRANDS,
  OTHER_ELECTRONICS_CATEGORIES,
  PRIVATE_DOC_DIRECTORIES,
  generateVehiclePath,
  generateProductPath,
  generatePrivateDocumentPath,
  slugify,
  type VehiclePathParams,
  type ProductPathParams,
} from '@/lib/storage-registry';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

function getAdminClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase configuration missing in environment variables.');
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const MAX_BODY_BYTES = 8192;
function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function segment(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 120 &&
    !/[\\/\u0000-\u001f\u007f]/.test(value) && slugify(value).length > 0;
}
function validYear(value: unknown): value is number | string | undefined {
  return value === undefined || ((typeof value === 'number' || typeof value === 'string') &&
    /^\d{4}$/.test(String(value)));
}
function optionalSegment(value: unknown): value is string | undefined {
  return value === undefined || segment(value);
}
function resolvePath(type: unknown, payload: unknown): string | null {
  if (!object(payload)) return null;
  if (type === 'resolve_private_path') {
    if (!PRIVATE_DOC_DIRECTORIES.some(value => value === payload.docType) || !segment(payload.entityId)) return null;
    return generatePrivateDocumentPath(payload.docType as typeof PRIVATE_DOC_DIRECTORIES[number], payload.entityId);
  }
  if (!segment(payload.brand) || !segment(payload.model) || !validYear(payload.year) ||
      !optionalSegment(payload.variant)) return null;
  if (type === 'resolve_vehicle_path') {
    if ((payload.category !== 'cars' && payload.category !== 'bikes') || !optionalSegment(payload.color)) return null;
    return generateVehiclePath(payload as unknown as VehiclePathParams);
  }
  if (type === 'resolve_product_path') {
    if (payload.category !== 'laptops' && payload.category !== 'phones' &&
        !OTHER_ELECTRONICS_CATEGORIES.some(value => value === payload.category)) return null;
    return generateProductPath(payload as unknown as ProductPathParams);
  }
  return null;
}
async function readBody(req: Request): Promise<unknown> {
  if (!req.headers.get('content-type')?.split(';')[0].trim().toLowerCase().match(/^application\/json$/)) return null;
  const length = req.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BODY_BYTES)) return null;
  const reader = req.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch { return null; }
  finally { reader.releaseLock(); }
}

export async function GET(req: NextRequest) {
  if(!storageAdminAuthorized(req.headers.get('authorization'),process.env.APEX_STORAGE_ADMIN_TOKEN))return denied();
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action') || 'status';
    if (action !== 'status' && action !== 'audit') return adminJson({ error: 'Unsupported action' }, { status: 400 });
    const supabase = getAdminClient();

    // 1. Audit Check: Database, Storage, and Environment Verification
    if (action === 'audit') {
      const auditReport = {
        timestamp: new Date().toISOString(),
        environment: {
          NEXT_PUBLIC_SUPABASE_URL: !!supabaseUrl,
          SUPABASE_SERVICE_ROLE_KEY: !!serviceRoleKey,
          NEXT_PUBLIC_SUPABASE_ANON_KEY: !!anonKey,
        },
        tables: {} as Record<string, unknown>,
        storage_buckets: {} as Record<string, unknown>,
        overall_status: 'HEALTHY',
        issues_detected: [] as string[],
      };

      // Check Database Tables
      const tablesToCheck = ['cars', 'bikes', 'gadgets'];
      for (const table of tablesToCheck) {
        try {
          const { data, count, error } = await supabase
            .from(table)
            .select('id, brand, model_name, thumbnail_url, gallery, colors', { count: 'exact', head: false })
            .limit(10);

          if (error) {
            auditReport.tables[table] = { status: 'FAILED', error: 'Storage maintenance failed' };
            auditReport.issues_detected.push(`Table ${table} query failed`);
            auditReport.overall_status = 'WARNING';
          } else {
            const inconsistencies: string[] = [];
            data?.forEach((item) => {
              if (!item.thumbnail_url) inconsistencies.push(`${item.model_name} missing thumbnail`);
              if (!item.gallery || item.gallery.length === 0) inconsistencies.push(`${item.model_name} empty gallery`);
            });

            auditReport.tables[table] = {
              status: 'OK',
              total_records: count,
              sample_checked: data?.length || 0,
              inconsistencies,
            };
          }
        } catch {
          auditReport.tables[table] = { status: 'EXCEPTION', error: 'Storage maintenance failed' };
          auditReport.issues_detected.push(`Exception querying table ${table}`);
          auditReport.overall_status = 'WARNING';
        }
      }

      // Check Storage Buckets
      try {
        const { data: buckets, error: bucketErr } = await supabase.storage.listBuckets();
        if (bucketErr) {
          auditReport.storage_buckets = { status: 'FAILED', error: 'Storage maintenance failed' };
          auditReport.issues_detected.push(`Storage check failed`);
          auditReport.overall_status = 'WARNING';
        } else {
          const expectedBuckets = ['vehicles', 'products', 'private-documents'];
          const foundBuckets = buckets?.map((b) => b.id) || [];
          const missing = expectedBuckets.filter((b) => !foundBuckets.includes(b));

          auditReport.storage_buckets = {
            status: missing.length === 0 ? 'OK' : 'MISSING_BUCKETS',
            active_buckets: foundBuckets,
            missing_buckets: missing,
          };
          if (missing.length > 0) auditReport.overall_status = 'WARNING';
        }
      } catch {
        auditReport.storage_buckets = { status: 'EXCEPTION', error: 'Storage maintenance failed' };
        auditReport.issues_detected.push('Exception checking storage');
        auditReport.overall_status = 'WARNING';
      }

      return adminJson(auditReport);
    }

    // 2. Storage Buckets Status
    if (action === 'status') {
      const { data: buckets, error } = await supabase.storage.listBuckets();
      if (error) return adminJson({ error: 'Storage maintenance failed' }, { status: 500 });

      return adminJson({
        success: true,
        buckets: buckets.map((b) => ({
          id: b.id,
          name: b.name,
          public: b.public,
          created_at: b.created_at,
        })),
      });
    }


    return adminJson({ error: 'Unsupported action' }, { status: 400 });
  } catch {
    return adminJson({ error: 'Storage maintenance failed' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if(!storageAdminAuthorized(req.headers.get('authorization'),process.env.APEX_STORAGE_ADMIN_TOKEN))return denied();
  try {
    const body = await readBody(req);
    if (!object(body)) return adminJson({ error: 'Invalid request body' }, { status: 400 });
    const { type, payload } = body;
    const computedPath = type === 'init' ? null : resolvePath(type, payload);
    if (type !== 'init' && computedPath === null) return adminJson({ error: 'Invalid operation or payload' }, { status: 400 });
    const supabase = getAdminClient();

    // 3. Storage Folders Sync (.keep initialization)
    if (type === 'init') {
      const pathsToProcess: { bucket: string; dir: string }[] = [];

      CAR_BRANDS.forEach((b) => pathsToProcess.push({ bucket: 'vehicles', dir: `cars/${b}` }));
      BIKE_BRANDS.forEach((b) => pathsToProcess.push({ bucket: 'vehicles', dir: `bikes/${b}` }));
      LAPTOP_BRANDS.forEach((b) => pathsToProcess.push({ bucket: 'products', dir: `laptops/${b}` }));
      PHONE_BRANDS.forEach((b) => pathsToProcess.push({ bucket: 'products', dir: `phones/${b}` }));
      OTHER_ELECTRONICS_CATEGORIES.forEach((cat) => pathsToProcess.push({ bucket: 'products', dir: `${cat}` }));
      PRIVATE_DOC_DIRECTORIES.forEach((doc) => pathsToProcess.push({ bucket: 'private-documents', dir: `${doc}` }));

      const report = { initialized: 0, already_existed: 0, failed: 0 };

      for (const item of pathsToProcess) {
        const cleanDir = item.dir.replace(/^\/+|\/+$/g, '');
        const placeholderKey = `${cleanDir}/.keep`;

        const { data: list, error: listError } = await supabase.storage.from(item.bucket).list(cleanDir, { limit: 1 });
        if (listError || !list) { report.failed++; continue; }

        if (list.length > 0) {
          report.already_existed++;
          continue;
        }

        const { error: uploadErr } = await supabase.storage
          .from(item.bucket)
          .upload(placeholderKey, Buffer.from(''), {
            contentType: 'application/octet-stream',
            upsert: false,
          });

        if (uploadErr) {
          if (uploadErr.message.includes('already exists')) {
            report.already_existed++;
          } else {
            report.failed++;
          }
        } else {
          report.initialized++;
        }
      }

      return adminJson({
        success: report.failed === 0,
        message: report.failed === 0 ? 'Storage hierarchy synchronization completed.' : 'Storage hierarchy synchronization incomplete.',
        report,
      }, { status: report.failed === 0 ? 200 : 502 });
    }


    if (computedPath === null) return adminJson({ error: 'Invalid operation' }, { status: 400 });

    const targetBucket = computedPath.split('/')[0];
    const internalDir = computedPath.substring(targetBucket.length + 1).replace(/\/$/, '');

    const { data: existingFiles, error: listError } = await supabase.storage.from(targetBucket).list(internalDir, { limit: 1 });
    if (listError || !existingFiles) return adminJson({ error: 'Storage maintenance failed' }, { status: 502 });
    let isNew = false;
    if (existingFiles.length === 0) {
      const { error: uploadError } = await supabase.storage.from(targetBucket).upload(`${internalDir}/.keep`, Buffer.from(''), {
        contentType: 'application/octet-stream',
        upsert: false,
      });
      if (uploadError) return adminJson({ error: 'Storage maintenance failed' }, { status: 502 });
      isNew = true;
    }

    return adminJson({
      success: true,
      bucket: targetBucket,
      storage_path: computedPath,
      internal_dir: internalDir,
      is_new_path: isNew,
      public_base_url:
        targetBucket !== 'private-documents'
          ? `${supabaseUrl}/storage/v1/object/public/${computedPath}`
          : null,
    });
  } catch {
    return adminJson({ error: 'Storage maintenance failed' }, { status: 500 });
  }
}
