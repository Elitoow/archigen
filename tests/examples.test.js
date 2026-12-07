import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeProject } from '../src/core/schema.js';
import { generateBuilding } from '../src/core/building.js';

for(const file of ['house-gable.json','shop-gable.json','tower-flat.json','townhouse-hip.json']){
  test(`synthetic example ${file} normalizes and generates clean geometry`,async()=>{
    const project=normalizeProject(JSON.parse(await readFile(new URL(`../examples/${file}`,import.meta.url),'utf8')));
    const result=generateBuilding(project);
    assert.deepEqual(result.issues,[]);
    assert.ok(result.metrics.triangles>0);
  });
}

test('Chromium-generated sample GLB has a complete v2 container and valid JSON chunk',async()=>{
  const bytes=await readFile(new URL('../examples/tower-residential.glb',import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);
  const jsonLength=bytes.readUInt32LE(12);assert.equal(bytes.toString('ascii',16,20),'JSON');
  const document=JSON.parse(bytes.toString('utf8',20,20+jsonLength).trim());
  assert.equal(document.asset.version,'2.0');assert.ok(document.meshes.length>5);assert.ok(document.accessors.length>0);
});
