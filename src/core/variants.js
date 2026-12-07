import { normalizeProject } from './schema.js';
import { generateBuilding } from './building.js';
import { estimateGeometryCost, MODEL_GEOMETRY_BUDGET } from './geometry-budget.js';

export const VARIANT_BUDGET=Object.freeze({maxVariants:4,maxGalleryTriangles:90_000,maxGalleryEstimatedBytes:48*1024*1024});
const LAYOUTS=['balanced','clustered-left','clustered-right','staggered'];

export function generateVariantProjects(input,{count=4}={}){
  const base=normalizeProject(input);
  if(!Number.isInteger(count)||count<1||count>VARIANT_BUDGET.maxVariants)throw new Error(`Invalid variant count: choose 1 to ${VARIANT_BUDGET.maxVariants}.`);
  return Array.from({length:count},(_,i)=>normalizeProject({...base,seed:(base.seed+Math.imul(i+1,0x9e3779b9))>>>0,facade:{...base.facade,windowLayout:LAYOUTS[(LAYOUTS.indexOf(base.facade.windowLayout)+i+1)%LAYOUTS.length]}}));
}

export function generateVariantGallery(input,{count=4}={}){
  const projects=generateVariantProjects(input,{count});
  const costs=projects.map(project=>estimateGeometryCost(project));
  const projectedTriangles=costs.reduce((sum,cost)=>sum+cost.trianglesUpperBound,0);
  const projectedBytes=costs.reduce((sum,cost)=>sum+cost.estimatedBytes,0);
  if(costs.some(cost=>cost.trianglesUpperBound>MODEL_GEOMETRY_BUDGET.maxTriangles)||projectedTriangles>VARIANT_BUDGET.maxGalleryTriangles||projectedBytes>VARIANT_BUDGET.maxGalleryEstimatedBytes){
    throw new Error(`Variant geometry budget exceeded (${projectedTriangles.toLocaleString()} estimated triangles, ${(projectedBytes/1024/1024).toFixed(1)} MiB upper bound).`);
  }
  const variants=projects.map((project,index)=>{
    const model=generateBuilding(project);
    return {id:`variant-${index+1}`,project,metrics:model.metrics,meshesGenerated:true};
  });
  return {variants,budget:{projectedTriangles,projectedBytes,maxTriangles:VARIANT_BUDGET.maxGalleryTriangles,maxEstimatedBytes:VARIANT_BUDGET.maxGalleryEstimatedBytes}};
}
