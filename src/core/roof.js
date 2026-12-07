import { createMesh, addBox, addQuad, addTriangle } from './mesh.js';

function mesh(name,material,closed=false,component='roof') { return createMesh(name,material,{closed,component}); }
export function buildRoof(project,width,depth,baseY){
  const {type,pitch,eave}=project.roof, w=width+2*eave,d=depth+2*eave,x=w/2,z=d/2,rise=Math.tan(pitch*Math.PI/180)*(width/2+eave),out=[];
  if(type==='flat'){
    const slab=mesh('roof-flat','roof',true,'roof-solid'); addBox(slab,[0,baseY+0.08,0],[w,0.16,d]); return [slab];
  }
  if(type==='shed'){
    const slope=mesh('roof-shed-surface','roof',false,'roof-surface');
    addQuad(slope,[[-x,baseY,-z],[-x,baseY+rise,z],[x,baseY+rise,z],[x,baseY,-z]]);
    out.push(slope);
    const edge=mesh('roof-shed-edge','roof',false,'roof-edge');
    addQuad(edge,[[-x,baseY,-z],[x,baseY,-z],[x,baseY+rise,z],[-x,baseY+rise,z]]);
    out.push(edge); return out;
  }
  if(type==='gable'){
    const ridgeY=baseY+rise;
    const left=mesh('roof-gable-left','roof',false,'roof-surface');
    addQuad(left,[[-x,baseY,-z],[-x,baseY,z],[0,ridgeY,z],[0,ridgeY,-z]]); out.push(left);
    const right=mesh('roof-gable-right','roof',false,'roof-surface');
    addQuad(right,[[0,ridgeY,-z],[0,ridgeY,z],[x,baseY,z],[x,baseY,-z]]); out.push(right);
    if(rise>1e-7){
      const gables=mesh('roof-gable-ends','wall',true,'gable-wall');
      addTriangle(gables,[-x,baseY,-depth/2],[0,ridgeY,-depth/2],[x,baseY,-depth/2]);
      addTriangle(gables,[-x,baseY,depth/2],[x,baseY,depth/2],[0,ridgeY,depth/2]); out.push(gables);
    }
    return out;
  }
  if(type==='hip'){
    const hip=mesh('roof-hip-facets','roof',false,'roof-surface');
    if(w>=d){
      const halfRidge=(w-d)/2,hipRise=Math.tan(pitch*Math.PI/180)*z;
      if(halfRidge<1e-7){const apex=[0,baseY+hipRise,0],corners=[[-x,baseY,-z],[x,baseY,-z],[x,baseY,z],[-x,baseY,z]];for(let i=0;i<4;i++)addTriangle(hip,corners[i],apex,corners[(i+1)%4]);}
      else{
        const left=[-halfRidge,baseY+hipRise,0],right=[halfRidge,baseY+hipRise,0];
        addQuad(hip,[[-x,baseY,-z],left,right,[x,baseY,-z]]);
        addQuad(hip,[[x,baseY,z],right,left,[-x,baseY,z]]);
        addTriangle(hip,[-x,baseY,z],left,[-x,baseY,-z]);
        addTriangle(hip,[x,baseY,-z],right,[x,baseY,z]);
      }
    }else{
      const halfRidge=(d-w)/2,hipRise=Math.tan(pitch*Math.PI/180)*x;
      if(halfRidge<1e-7){const apex=[0,baseY+hipRise,0],corners=[[-x,baseY,-z],[x,baseY,-z],[x,baseY,z],[-x,baseY,z]];for(let i=0;i<4;i++)addTriangle(hip,corners[i],apex,corners[(i+1)%4]);}
      else{
        const front=[0,baseY+hipRise,-halfRidge],back=[0,baseY+hipRise,halfRidge];
        addQuad(hip,[[-x,baseY,-z],[-x,baseY,z],back,front]);
        addQuad(hip,[[x,baseY,z],[x,baseY,-z],front,back]);
        addTriangle(hip,[-x,baseY,-z],front,[x,baseY,-z]);
        addTriangle(hip,[-x,baseY,z],[x,baseY,z],back);
      }
    }
    out.push(hip); return out;
  }
  throw new Error(`Unsupported roof type: ${type}`);
}
