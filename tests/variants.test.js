import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProject, normalizeProject } from '../src/core/schema.js';
import { generateVariantGallery, VARIANT_BUDGET } from '../src/core/variants.js';
import { estimateGeometryCost } from '../src/core/geometry-budget.js';

test('variant gallery produces distinct generated configurations while preserving fundamental dimensions',()=>{
  const base=createDefaultProject(141),result=generateVariantGallery(base,{count:4});
  assert.equal(result.variants.length,4);
  assert.equal(new Set(result.variants.map(v=>v.project.seed)).size,4);
  assert.ok(result.variants.every(v=>v.metrics.triangles>0&&v.meshesGenerated===true));
  assert.ok(result.variants.every(v=>v.project.width===base.width&&v.project.depth===base.depth&&v.project.floors===base.floors&&v.project.storeyHeight===base.storeyHeight));
  assert.ok(new Set(result.variants.map(v=>v.project.facade.windowLayout)).size>1);
});

test('same base configuration recreates the same gallery geometry summaries',()=>{
  const base=createDefaultProject(780);
  assert.deepEqual(generateVariantGallery(base,{count:3}),generateVariantGallery(base,{count:3}));
});

test('variant count and aggregate geometry budgets reject oversized galleries before generation',()=>{
  const base=createDefaultProject();
  assert.throws(()=>generateVariantGallery(base,{count:VARIANT_BUDGET.maxVariants+1}),/variant count/);
  const expensive=normalizeProject({floors:12,facade:{windowsPerFloor:20}});
  const estimate=estimateGeometryCost(expensive);
  assert.ok(estimate.trianglesUpperBound>VARIANT_BUDGET.maxGalleryTriangles);
  assert.throws(()=>generateVariantGallery(expensive,{count:4}),/geometry budget/);
});
