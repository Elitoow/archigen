import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readdir } from 'node:fs/promises';
import { validateBytes, version } from 'gltf-validator';

test('synthetic building GLBs pass the Khronos glTF Validator without errors',async()=>{
  const files=(await readdir(new URL('../examples/exports/',import.meta.url))).filter(name=>name.endsWith('.glb')).sort();
  assert.equal(files.length,6,'Chromium E2E generates one real GLB per building form before validation');
  let warnings=0,infos=0;
  for(const name of files){
    const bytes=await readFile(new URL(`../examples/exports/${name}`,import.meta.url));
    const report=await validateBytes(new Uint8Array(bytes));
    assert.equal(report.issues.numErrors,0,`${name}: ${JSON.stringify(report.issues.messages.filter(issue=>issue.severity===0))}`);
    assert.equal(report.info.version,'2.0');assert.ok(report.info.drawCallCount>0);warnings+=report.issues.numWarnings;infos+=report.issues.numInfos;
  }
  console.log(`Khronos glTF Validator ${version()}: ${files.length} GLBs, 0 errors, ${warnings} warnings, ${infos} infos`);
});
