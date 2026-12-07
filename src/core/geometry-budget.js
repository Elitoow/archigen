import { normalizeProject } from './schema.js';

export const MODEL_GEOMETRY_BUDGET=Object.freeze({maxTriangles:120_000,maxEstimatedBufferBytes:32*1024*1024,bytesPerTriangleUpper:240});

/** Conservative ceiling for the partitioned facade mesh before allocation. */
export function estimateGeometryCost(input){
  const project=normalizeProject(input);
  const openingsPerFloor=project.facade.windowsPerFloor+1;
  const intervals=2*openingsPerFloor+1;
  const wallCellTriangles=intervals*intervals*12;
  const trimAndEnvelopeTriangles=openingsPerFloor*144+240;
  const trianglesUpperBound=project.floors*(wallCellTriangles+trimAndEnvelopeTriangles)+120;
  const estimatedBytes=trianglesUpperBound*MODEL_GEOMETRY_BUDGET.bytesPerTriangleUpper;
  return {trianglesUpperBound,estimatedBytes,openingsPerFloor,limits:{maxTriangles:MODEL_GEOMETRY_BUDGET.maxTriangles,maxEstimatedBufferBytes:MODEL_GEOMETRY_BUDGET.maxEstimatedBufferBytes}};
}
