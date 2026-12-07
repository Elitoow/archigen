import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProject, normalizeProject } from '../src/core/schema.js';
import { addBox, createMesh, validateMeshes, measureMeshes } from '../src/core/mesh.js';
import { buildRoof } from '../src/core/roof.js';
import { generateBuilding } from '../src/core/building.js';
import { planFacadeOpenings } from '../src/core/facade.js';
import { createRandom } from '../src/core/seed.js';

function eachTriangle(mesh,visit){
  for(let i=0;i<mesh.indices.length;i+=3){
    const points=mesh.indices.slice(i,i+3).map(id=>mesh.positions.slice(id*3,id*3+3));
    const center=[0,1,2].map(axis=>points.reduce((s,p)=>s+p[axis],0)/3);
    const normal=mesh.normals.slice(mesh.indices[i]*3,mesh.indices[i]*3+3);
    visit({center,normal,points});
  }
}

test('box face winding points outward and aspect-aware UVs preserve relative face proportions',()=>{
  const mesh=createMesh('test-box','wall',{closed:true});addBox(mesh,[0,0,0],[4,2,1]);
  eachTriangle(mesh,({center,normal})=>assert.ok(normal[0]*center[0]+normal[1]*center[1]+normal[2]*center[2]>0));
  const firstFaceUvs=mesh.uvs.slice(0,8),uSpan=Math.max(...firstFaceUvs.filter((_,i)=>i%2===0)),vSpan=Math.max(...firstFaceUvs.filter((_,i)=>i%2===1));
  assert.ok(Math.abs(uSpan/vSpan-0.5)<1e-6,'the 1m by 2m face maps with a 1:2 UV ratio');
});

test('all sloped roof faces point up and gable end walls point away from the footprint',()=>{
  const project=createDefaultProject();
  for(const type of ['shed','gable','hip'])for(const [width,depth] of [[12,8],[8,12],[10,10]]){
    for(const mesh of buildRoof({...project,roof:{...project.roof,type}},width,depth,6).filter(m=>m.component==='roof-surface')){
      eachTriangle(mesh,({normal})=>assert.ok(normal[1]>0,`${type} slope normal must point upward`));
    }
  }
  const gables=buildRoof({...project,roof:{...project.roof,type:'gable'}},12,8,6).find(m=>m.component==='gable-wall');
  eachTriangle(gables,({center,normal})=>assert.ok(normal[2]*center[2]>0,'gable end face must point outside'));
});

test('roof pitch, eaves, envelope bounds, and ridge joins match each footprint',()=>{
  const base=createDefaultProject(),baseY=9,width=12,depth=8,eave=0.4,pitch=30;
  for(const type of ['flat','shed','gable','hip']){
    const roof=buildRoof({...base,roof:{...base.roof,type,pitch,eave}},width,depth,baseY);
    const meshes=roof,metrics=measureMeshes(meshes),bounds=metrics.bounds;
    assert.ok(Math.abs(bounds.size[0]-(width+2*eave))<1e-6,`${type} roof width includes both eaves`);
    assert.ok(Math.abs(bounds.size[2]-(depth+2*eave))<1e-6,`${type} roof depth includes both eaves`);
    assert.ok(Math.abs(bounds.min[1]-baseY)<1e-6);
    const expectedRise=type==='flat'?0.16:type==='hip'?Math.tan(pitch*Math.PI/180)*(depth+2*eave)/2:Math.tan(pitch*Math.PI/180)*(width/2+eave);
    assert.ok(Math.abs(bounds.max[1]-(baseY+expectedRise))<1e-6,`${type} rise follows pitch`);
    assert.deepEqual(validateMeshes(meshes),[]);
  }
  const gable=buildRoof({...base,roof:{...base.roof,type:'gable',pitch,eave}},width,depth,baseY).filter(m=>m.component==='roof-surface');
  const ridgePoints=gable.flatMap(m=>m.positions.reduce((out,v,i,a)=>{if(i%3===0&&Math.abs(v)<1e-7&&Math.abs(a[i+1]-(baseY+Math.tan(pitch*Math.PI/180)*(width/2+eave)))<1e-7)out.push(a.slice(i,i+3));return out;},[]));
  assert.ok(ridgePoints.some(p=>Math.abs(p[2]-depth/2-eave)<1e-7));
  assert.ok(ridgePoints.some(p=>Math.abs(p[2]+depth/2+eave)<1e-7));
  const hip=buildRoof({...base,roof:{...base.roof,type:'hip',pitch,eave}},width,depth,baseY).find(m=>m.component==='roof-surface');
  const hipRise=baseY+Math.tan(pitch*Math.PI/180)*(depth/2+eave),hipHalf=(width-depth)/2;
  for(const x of [-hipHalf,hipHalf])assert.ok(hip.positions.some((v,i,a)=>i%3===0&&Math.abs(v-x)<1e-7&&Math.abs(a[i+1]-hipRise)<1e-7&&Math.abs(a[i+2])<1e-7),'hip facets meet at the shared ridge endpoint');
});

test('reports measured primitives and typed geometry buffer estimate',()=>{
  const mesh=createMesh('single','wall');addBox(mesh,[0,0,0],[1,1,1]);
  const metrics=measureMeshes([mesh]);
  assert.equal(metrics.primitiveCount,1);
  assert.equal(metrics.triangles,12);
  assert.equal(metrics.typedBufferBytes,metrics.vertices*32+metrics.triangles*3*4);
});

test('residential facade composes a distinct door leaf, window sills, and aligned floor bands',()=>{
  const result=generateBuilding(normalizeProject({type:'townhouse',typology:'residential',floors:2}));
  const components=new Set(result.meshes.map(m=>m.component));
  assert.ok(components.has('door-leaf'));
  assert.ok(components.has('window-sill'));
  assert.ok(components.has('horizontal-band'));
  assert.deepEqual(result.issues,[]);
});

test('commercial facade creates a projecting marquee outside the wall plane',()=>{
  const project=normalizeProject({typology:'commercial',type:'shop-single'});
  const result=generateBuilding(project),awning=result.meshes.find(m=>m.component==='marquee');
  assert.ok(awning);
  const front=-project.depth/2;
  assert.ok(Math.max(...awning.positions.filter((_,i)=>i%3===2))<front-0.001);
});

test('window composition patterns remain seed-stable and do not move the building envelope',()=>{
  const left=normalizeProject({facade:{windowLayout:'clustered-left'}}),right=normalizeProject({facade:{windowLayout:'clustered-right'}});
  const leftA=planFacadeOpenings(left,1,createRandom(51)),leftB=planFacadeOpenings(left,1,createRandom(51)),rightA=planFacadeOpenings(right,1,createRandom(51));
  assert.deepEqual(leftA,leftB);assert.ok(leftA.reduce((s,o)=>s+o.x,0)<0);assert.ok(rightA.reduce((s,o)=>s+o.x,0)>0);
  const leftModel=generateBuilding(left),rightModel=generateBuilding(right);
  assert.deepEqual(measureMeshes(leftModel.meshes).bounds,measureMeshes(rightModel.meshes).bounds);
});
