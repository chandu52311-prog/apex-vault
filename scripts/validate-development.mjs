// Local release validation. Uses installed dependencies only; no installs, deploys or CMS mutations.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
function packageBin(pkg,command){
 const file=resolve(root,'node_modules',pkg,'package.json');
 if(!existsSync(file))return null;
 const meta=JSON.parse(readFileSync(file,'utf8'));
 const bin=typeof meta.bin==='string'?meta.bin:meta.bin?.[command];
 if(!bin)return null;
 const path=resolve(dirname(file),bin);
 return existsSync(path)?path:null;
}
const results=[];
function run(name,args,timeout=180000){
 if(!args||args.some(arg=>arg===null)){
  results.push({name,status:'BLOCKED',reason:'Required installed dependency or test directory unavailable'});return;
 }
 console.log('\n--- '+name+' ---');
 const t=Date.now();
 const result=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',timeout,env:process.env});
 results.push({name,status:result.status===0?'PASS':'FAIL',exitCode:result.status,seconds:Math.round((Date.now()-t)/1000),...(result.error?{reason:result.error.code??'Process error'}:{})});
}
const testDir=resolve(root,'tests');
const tests=existsSync(testDir)?readdirSync(testDir).filter(name=>name.endsWith('.test.mjs')).sort().map(name=>resolve(testDir,name)):[];
run('Automated regression tests',tests.length?['--test',...tests]:null);
run('ESLint',[packageBin('eslint','eslint'),'.']);
run('Sanity schema validation',[packageBin('sanity','sanity'),'schemas','validate','--level','error']);
run('Next.js production build',[packageBin('next','next'),'build'],900000);
run('TypeScript',[packageBin('typescript','tsc'),'--noEmit']);
console.log('\nValidation summary: '+JSON.stringify(results,null,2));
if(results.some(result=>result.status!=='PASS'))process.exitCode=1;
