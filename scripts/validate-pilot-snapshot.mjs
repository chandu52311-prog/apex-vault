// Validate a trusted local export against the actual Studio definitions without
// deployment or a Sanity CLI login. The snapshots must remain outside Git.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { createSchema } from 'sanity';
import { validateDocuments } from '@sanity/validation';
import { createClient } from '@sanity/client';

// Studio imports extensionless TS modules; Node's type stripping requires the
// extension. Only resolve the known schema module's relative imports this way.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.includes('/src/sanity/schemaTypes/') &&
        /^\.\/[\w-]+$/.test(specifier)) return nextResolve(specifier+'.ts', context);
    return nextResolve(specifier, context);
  }
});
const {schemaTypes}=await import('../src/sanity/schemaTypes/index.ts');
const [documentsPath,assetsPath]=process.argv.slice(2);
if(!documentsPath||!assetsPath) throw new Error('Usage: node scripts/validate-pilot-snapshot.mjs <documents.json> <assets.json>');
const documents=JSON.parse(readFileSync(documentsPath,'utf8'));
const assets=JSON.parse(readFileSync(assetsPath,'utf8'));
const types=new Map([...documents,...assets].map(d=>[d._id,d._type]));
const client=createClient({projectId:'9vergdvh',dataset:'production',apiVersion:'2025-02-19',perspective:'published',useCdn:false});
const schema=createSchema({name:'apex-pilot',types:schemaTypes});
const results=await validateDocuments({
  documents,schema,client,
  getLocalReferenceType: id=>types.get(id),
  getDocumentExists: async ({id})=>types.has(id),
  validateReferenceTypes:true,
});
const rows=results.map((r,i)=>({id:documents[i]._id,complete:r.complete,status:r.status,markers:r.markers.map(({level,message,path,code})=>({level,message,path,code}))}));
const summary={documents:rows.length,complete:rows.filter(r=>r.complete).length,errors:rows.flatMap(r=>r.markers).filter(m=>m.level==='error').length,warnings:rows.flatMap(r=>r.markers).filter(m=>m.level==='warning').length};
console.log(JSON.stringify({summary,rows},null,2));
if(summary.complete!==rows.length||summary.errors) process.exitCode=1;
