import test from 'node:test';
import assert from 'node:assert/strict';
import { createMesh, addBox, addQuad, validateMeshes, measureMeshes } from '../src/core/mesh.js';

test('closed box has 12 non-degenerate triangles and expected bounds', () => {
  const mesh = createMesh('slab','concrete',{closed:true});
  addBox(mesh,[0,1,0],[4,0.2,3]);
  const result = validateMeshes([mesh]);
  const report = measureMeshes([mesh]);
  assert.deepEqual(result, []);
  assert.equal(report.triangles,12);
  assert.deepEqual(report.bounds.min,[-2,0.9,-1.5]);
  assert.deepEqual(report.bounds.max,[2,1.1,1.5]);
  assert.deepEqual(report.closedComponents,['slab']);
});

test('quads retain finite unit normals, UVs, and valid winding', () => {
  const mesh = createMesh('facade','wall',{closed:false});
  addQuad(mesh,[[0,0,0],[0,2,0],[3,2,0],[3,0,0]]);
  assert.deepEqual(validateMeshes([mesh]),[]);
  assert.equal(measureMeshes([mesh]).triangles,2);
});

test('rejects a zero-area triangle in an imported mesh record', () => {
  const mesh = {name:'bad',material:'x',closed:false,positions:[0,0,0,1,0,0,2,0,0],uvs:[0,0,1,0,1,0],indices:[0,1,2],normals:[0,0,1,0,0,1,0,0,1]};
  assert.ok(validateMeshes([mesh]).some(item=>item.code==='DEGENERATE_TRIANGLE'));
});
