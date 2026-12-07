import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProject } from '../src/core/schema.js';
import { buildFacadeWall, planFacadeOpenings } from '../src/core/facade.js';
import { buildRoof } from '../src/core/roof.js';
import { validateMeshes, measureMeshes } from '../src/core/mesh.js';
import { createRandom } from '../src/core/seed.js';

test('front facade omits wall cells at door and window openings', () => {
  const project=createDefaultProject();
  const openings=planFacadeOpenings(project,0,createRandom(2));
  const result=buildFacadeWall({project,openings,width:project.width,height:project.storeyHeight,zFront:-project.depth/2,zBack:-project.depth/2+project.wallThickness,floorIndex:0});
  assert.equal(openings.filter(o=>o.kind==='door').length,1);
  assert.ok(openings.some(o=>o.kind==='window'));
  const wall=result.meshes.find(m=>m.component==='facade-wall');
  for (const opening of openings) {
    const cx=opening.x, cy=opening.y+opening.height/2, cz=-project.depth/2;
    const hasExteriorTriangle=wall.indices.some((_,i)=>i%3===0 && (()=>{const ids=wall.indices.slice(i,i+3);const ps=ids.map(id=>wall.positions.slice(id*3,id*3+3)); const c=[0,1,2].map(a=>ps.reduce((s,p)=>s+p[a],0)/3); return Math.abs(c[0]-cx)<opening.width/2-0.05&&Math.abs(c[1]-cy)<opening.height/2-0.05&&Math.abs(c[2]-cz)<1e-5;})());
    assert.equal(hasExteriorTriangle,false,`wall still fills opening ${opening.id}`);
  }
  assert.deepEqual(validateMeshes(result.meshes),[]);
});

test('roof generators produce valid measurable geometry for each supported form', () => {
  const project=createDefaultProject();
  for (const type of ['flat','shed','gable','hip']) {
    const meshes=buildRoof({...project,roof:{...project.roof,type}},project.width,project.depth,project.floors*project.storeyHeight);
    assert.ok(meshes.length>0,type);
    assert.deepEqual(validateMeshes(meshes),[],type);
    const bounds=measureMeshes(meshes).bounds;
    assert.ok(bounds.size[1]>0,type);
    assert.ok(bounds.size[0]>=project.width,type);
  }
});

test('seeded random sequence is repeatable and distinct by seed', () => {
  const a=createRandom(77), b=createRandom(77), c=createRandom(78);
  assert.deepEqual([a(),a(),a()],[b(),b(),b()]);
  assert.notEqual(c(),createRandom(77)());
});

test('hip roof on a rectangular footprint has a central ridge rather than a point apex',()=>{
  const project=createDefaultProject();
  const meshes=buildRoof({...project,roof:{...project.roof,type:'hip'}},12,6,3);
  const roof=meshes[0];
  const ridgeVertices=Array.from({length:roof.positions.length/3},(_,i)=>roof.positions.slice(i*3,i*3+3)).filter(p=>Math.abs(p[1]-3-Math.tan(project.roof.pitch*Math.PI/180)*3.35)<1e-5);
  assert.ok(ridgeVertices.some(p=>Math.abs(p[0])>1));
  assert.deepEqual(validateMeshes(meshes),[]);
});
