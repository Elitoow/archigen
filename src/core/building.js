import { normalizeProject } from './schema.js';
import { createRandom } from './seed.js';
import { createMesh, addBox, validateMeshes, measureMeshes } from './mesh.js';
import { buildFacadeWall, planFacadeOpenings } from './facade.js';
import { buildRoof } from './roof.js';
import { estimateGeometryCost, MODEL_GEOMETRY_BUDGET } from './geometry-budget.js';

function box(name,material,component,center,size){
  const mesh=createMesh(name,material,{closed:true,component});
  addBox(mesh,center,size);
  return mesh;
}
function variedColor(color,amount,random){
  if(amount<=0)return color;
  const factor=1+(random()*2-1)*amount;
  const rgb=color.match(/[0-9a-f]{2}/gi).map(v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*factor))));
  return `#${rgb.map(v=>v.toString(16).padStart(2,'0')).join('')}`;
}

/** Build a deterministic, meter-based exterior shell. Door/window openings are absent wall geometry. */
export function generateBuilding(input){
  const project=normalizeProject(input), budget=estimateGeometryCost(project), meshes=[], openings=[], random=createRandom(project.seed);
  if(budget.trianglesUpperBound>MODEL_GEOMETRY_BUDGET.maxTriangles||budget.estimatedBytes>MODEL_GEOMETRY_BUDGET.maxEstimatedBufferBytes)throw new Error(`Model geometry budget exceeded (${budget.trianglesUpperBound.toLocaleString()} estimated triangles).`);
  const {width,depth,floors,storeyHeight,wallThickness:t,slabThickness:s}=project;
  for(let floor=0;floor<floors;floor++){
    const y=floor*storeyHeight+storeyHeight/2;
    const planned=planFacadeOpenings(project,floor,random);
    openings.push(...planned);
    const facade=buildFacadeWall({project,openings:planned,width,height:storeyHeight,zFront:-depth/2,zBack:-depth/2+t,floorIndex:floor});
    const wallMesh=facade.meshes.find(mesh=>mesh.component==='facade-wall');
    if(wallMesh) wallMesh.material=variedColor(project.materials.wall,project.facade.materialVariation,random);
    meshes.push(...facade.meshes);
    if(floor>0)meshes.push(box(`facade-belt-${floor}`,'accent','horizontal-band',[0,floor*storeyHeight,-depth/2-0.055],[width+0.04,0.08,0.1]));
    meshes.push(box(`rear-wall-${floor}`,'wall','rear-wall',[0,y,depth/2-t/2],[width,storeyHeight,t]));
    meshes.push(box(`left-wall-${floor}`,'wall','side-wall',[-width/2+t/2,y,0],[t,storeyHeight,depth-2*t]));
    meshes.push(box(`right-wall-${floor}`,'wall','side-wall',[width/2-t/2,y,0],[t,storeyHeight,depth-2*t]));
    meshes.push(box(`floor-slab-${floor}`,'slab','floor-slab',[0,floor*storeyHeight-s/2,0],[width-2*t,s,depth-2*t]));
  }
  if(project.type.startsWith('shop')){
    const shopfront=openings.find(o=>o.kind==='shopfront');
    if(shopfront)meshes.push(box('shopfront-marquee','awning','marquee',[shopfront.x,shopfront.y+shopfront.height+0.14,-depth/2-0.34],[shopfront.width+0.24,0.12,0.65]));
  }
  meshes.push(...buildRoof(project,width,depth,floors*storeyHeight));
  const issues=validateMeshes(meshes);
  const metrics=measureMeshes(meshes);
  return {project,meshes,openings,metrics,issues,budget,geometryNotes:{
    closedComponents:metrics.closedComponents,
    intentionallyOpenComponents:metrics.openComponents,
    scope:'Exterior shell only; no room interiors, structural analysis, BIM compliance, or electrical/physical certification.'
  }};
}
