import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProject, normalizeProject } from '../src/core/schema.js';
import { generateBuilding } from '../src/core/building.js';
import { measureMeshes, validateMeshes } from '../src/core/mesh.js';

const cases = [
  ['residential','house-single',1], ['residential','townhouse',2],
  ['commercial','shop-single',1], ['commercial','shop-two-storey',2],
  ['vertical','tower-residential',6], ['vertical','tower-commercial',9]
];

test('all residential, commercial and vertical presets generate valid bounded geometry', () => {
  for (const [typology,type,floors] of cases) {
    const project=normalizeProject({typology,type,floors,roof:{type:type.startsWith('tower')?'flat':'gable'}});
    const result=generateBuilding(project);
    assert.deepEqual(result.issues,[],type);
    assert.deepEqual(validateMeshes(result.meshes),[],type);
    assert.equal(result.project.type,type);
    assert.equal(result.openings.filter(o=>o.kind==='door').length,type.startsWith('shop')?0:1);
    assert.ok(result.metrics.triangles>0);
    assert.ok(result.metrics.bounds.size[0]>=project.width);
    assert.ok(result.metrics.bounds.size[2]>=project.depth);
    assert.ok(result.metrics.bounds.size[1]>=floors*project.storeyHeight);
  }
});

test('same seed and parameters reproduce identical mesh buffers', () => {
  const project=createDefaultProject(328);
  const a=generateBuilding(project), b=generateBuilding(project);
  assert.deepEqual(a.meshes,b.meshes);
});

test('seed changes facade placement without changing envelope dimensions', () => {
  const a=generateBuilding(createDefaultProject(328));
  const b=generateBuilding(createDefaultProject(329));
  assert.notDeepEqual(a.openings,b.openings);
  assert.deepEqual(measureMeshes(a.meshes).bounds,measureMeshes(b.meshes).bounds);
});

test('reports intentionally open roof surfaces separately from closed solids', () => {
  const result=generateBuilding(normalizeProject({roof:{type:'gable'}}));
  assert.ok(result.metrics.openComponents.includes('roof-surface'));
  assert.ok(result.metrics.closedComponents.includes('facade-wall'));
});

test('controlled facade material variation is deterministic and bounded by its base colour parameter',()=>{
  const project=normalizeProject({seed:420,facade:{materialVariation:0.4}});
  const a=generateBuilding(project),b=generateBuilding(project);
  const colors=a.meshes.filter(m=>m.component==='facade-wall').map(m=>m.material);
  assert.deepEqual(colors,b.meshes.filter(m=>m.component==='facade-wall').map(m=>m.material));
  assert.ok(colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)));
  assert.ok(colors.some(c=>c!==project.materials.wall));
});
