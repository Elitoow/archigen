import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProject, normalizeProject } from '../src/core/schema.js';

test('creates the canonical residential project in metres and Y-up', () => {
  const project = createDefaultProject();
  assert.equal(project.schema, 'archigen.project');
  assert.equal(project.version, 1);
  assert.equal(project.units, 'm');
  assert.deepEqual(project.axes, { up: 'Y', width: 'X', depth: 'Z' });
  assert.ok(project.seed >= 0);
});

test('normalizes only known fields and retains stable defaults', () => {
  const project = normalizeProject({typology:'vertical', type:'tower-residential', width:18, depth:14, floors:8, storeyHeight:3.2, seed:44, unknown:'discard'});
  assert.equal(project.typology, 'vertical');
  assert.equal(project.floors, 8);
  assert.equal(project.seed, 44);
  assert.equal('unknown' in project, false);
});

test('rejects non-finite and out-of-range dimensions', () => {
  for (const patch of [{width:Infinity},{width:-2},{depth:0},{floors:13},{seed:-1}]) {
    assert.throws(() => normalizeProject(patch), /Invalid project/);
  }
});

test('caps generated opening complexity including the entry opening', () => {
  assert.throws(() => normalizeProject({floors:12,facade:{windowsPerFloor:25}}), /Invalid project/);
});

test('rejects unsupported enum values', () => {
  assert.throws(() => normalizeProject({roof:{type:'dome'}}), /Invalid project/);
  assert.throws(() => normalizeProject({typology:'industrial'}), /Invalid project/);
});

test('rejects openings that cannot fit in a storey and invalid axis payloads',()=>{
  assert.throws(()=>normalizeProject({storeyHeight:2.2,facade:{sillHeight:1.1,windowHeight:1.5}}),/window sill and height/);
  assert.throws(()=>normalizeProject({axes:null}),/axis convention/);
});

test('normalizes composition patterns and separate facade material roles',()=>{
  const project=normalizeProject({facade:{windowLayout:'staggered'},materials:{door:'#513b32',metal:'#71808a',accent:'#798c74',awning:'#b8a985'}});
  assert.equal(project.facade.windowLayout,'staggered');
  for(const key of ['door','metal','accent','awning'])assert.match(project.materials[key],/^#[0-9a-f]{6}$/);
});

