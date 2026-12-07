import { createMesh, addBox, addQuad } from './mesh.js';

function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
export function planFacadeOpenings(project,floorIndex,random=Math.random){
  const {width,storeyHeight,facade}=project, floorY=floorIndex*storeyHeight, openings=[];
  const isShop=project.type.startsWith('shop');
  if(floorIndex===0 && !isShop){
    const doorX=-width*0.28;
    openings.push({id:'entry-door',kind:'door',x:doorX,y:floorY,width:facade.doorWidth,height:facade.doorHeight});
  }
  if(floorIndex===0 && isShop){
    openings.push({id:'shopfront',kind:'shopfront',x:0,y:floorY+0.1,width:width*0.66,height:Math.min(storeyHeight-0.2,facade.doorHeight)});
  }
  for(let i=0;i<facade.windowsPerFloor;i++){
    if(floorIndex===0 && isShop) continue;
    const slot=(i+1)/(facade.windowsPerFloor+1);
    let fraction=slot;
    if(facade.windowLayout==='clustered-left') fraction=0.08+slot*0.42;
    else if(facade.windowLayout==='clustered-right') fraction=0.5+slot*0.42;
    else if(facade.windowLayout==='staggered') fraction=clamp(slot+((i+floorIndex)%2===0?0.08:-0.08),0.08,0.92);
    const baseX=-width/2+fraction*width;
    const maxJitter=Math.min(0.18, width*0.02);
    const x=clamp(baseX+(random()-0.5)*2*maxJitter,-width/2+facade.windowWidth/2,width/2-facade.windowWidth/2);
    const opening={id:`window-${floorIndex}-${i+1}`,kind:'window',x,y:floorY+facade.sillHeight,width:facade.windowWidth,height:facade.windowHeight};
    if(openings.some(o=>Math.abs(o.x-opening.x)<(o.width+opening.width)/2+0.1)) continue;
    openings.push(opening);
  }
  return openings;
}

function addPart(meshes,name,material,closed,component){
  const mesh=createMesh(name,material,{closed,component}); meshes.push(mesh); return mesh;
}

export function buildFacadeWall({project,openings,width,height,zFront,zBack,floorIndex=0}){
  const wallT=Math.abs(zBack-zFront), x0=-width/2,x1=width/2,y0=floorIndex*project.storeyHeight,y1=y0+height;
  const valid=openings.filter(o=>o.x-o.width/2>=x0-1e-6&&o.x+o.width/2<=x1+1e-6&&o.y>=y0-1e-6&&o.y+o.height<=y1+1e-6);
  if(valid.length!==openings.length) throw new Error('Facade opening lies outside its wall bounds.');
  const xs=[x0,x1,...valid.flatMap(o=>[o.x-o.width/2,o.x+o.width/2])].sort((a,b)=>a-b);
  const ys=[y0,y1,...valid.flatMap(o=>[o.y,o.y+o.height])].sort((a,b)=>a-b);
  const unique=a=>a.filter((v,i)=>i===0||Math.abs(v-a[i-1])>1e-7);
  const ux=unique(xs),uy=unique(ys),meshes=[];
  const wall=addPart(meshes,`facade-wall-${floorIndex}`,'wall',true,'facade-wall');
  for(let xi=0;xi<ux.length-1;xi++) for(let yi=0;yi<uy.length-1;yi++){
    const xa=ux[xi],xb=ux[xi+1],ya=uy[yi],yb=uy[yi+1],cx=(xa+xb)/2,cy=(ya+yb)/2;
    if(valid.some(o=>cx>o.x-o.width/2+1e-7&&cx<o.x+o.width/2-1e-7&&cy>o.y+1e-7&&cy<o.y+o.height-1e-7)) continue;
    if(xb-xa>1e-5&&yb-ya>1e-5) addBox(wall,[cx,cy,(zFront+zBack)/2],[xb-xa,yb-ya,wallT]);
  }
  for(const o of valid){
    const isDoor=o.kind==='door',x0=o.x-o.width/2,x1=o.x+o.width/2,y0=o.y,y1=o.y+o.height;
    const frameDepth=Math.min(0.06,Math.max(0.035,wallT*0.24)),frameZ=zFront-frameDepth/2-0.008;
    const bar=Math.min(0.075,o.width*0.07,o.height*0.07),frame=addPart(meshes,`${o.id}-frame`,'frame',true,isDoor?'door-frame':'window-frame');
    const jambHeight=o.height-bar;
    addBox(frame,[x0+bar/2,y0+jambHeight/2,frameZ],[bar,jambHeight,frameDepth]);
    addBox(frame,[x1-bar/2,y0+jambHeight/2,frameZ],[bar,jambHeight,frameDepth]);
    addBox(frame,[o.x,y1-bar/2,frameZ],[o.width,bar,frameDepth]);

    const reveal=addPart(meshes,`${o.id}-reveal`,'trim',false,'opening-reveal');
    addQuad(reveal,[[x0,y0,zFront],[x0,y1,zFront],[x0,y1,zBack],[x0,y0,zBack]]);
    addQuad(reveal,[[x1,y0,zBack],[x1,y1,zBack],[x1,y1,zFront],[x1,y0,zFront]]);
    addQuad(reveal,[[x0,y1,zFront],[x1,y1,zFront],[x1,y1,zBack],[x0,y1,zBack]]);
    if(!isDoor) addQuad(reveal,[[x0,y0,zBack],[x1,y0,zBack],[x1,y0,zFront],[x0,y0,zFront]]);

    if(isDoor){
      const leaf=addPart(meshes,`${o.id}-leaf`,'door',true,'door-leaf');
      const leafWidth=o.width-0.08,leafHeight=o.height-0.04,leafDepth=Math.min(0.07,wallT*0.38),midZ=(zFront+zBack)/2;
      addBox(leaf,[o.x,y0+leafHeight/2,midZ],[leafWidth,leafHeight,leafDepth]);
      const handle=addPart(meshes,`${o.id}-handle`,'metal',true,'door-handle');
      const handleDepth=0.024,leafFace=midZ-leafDepth/2;
      addBox(handle,[o.x+leafWidth*0.34,y0+leafHeight*0.5,leafFace-handleDepth/2-0.002],[0.035,0.11,handleDepth]);
    }else{
      const pane=addPart(meshes,`${o.id}-pane`,'glass',true,'window-pane');
      const paneWidth=Math.max(0.05,o.width-2*bar),paneHeight=Math.max(0.05,o.height-2*bar),paneDepth=0.022,midZ=(zFront+zBack)/2;
      addBox(pane,[o.x,o.y+o.height/2,midZ],[paneWidth,paneHeight,paneDepth]);
      if(o.kind==='window'){
        const sill=addPart(meshes,`${o.id}-sill`,'trim',true,'window-sill');
        addBox(sill,[o.x,y0-0.035,zFront-0.085],[o.width+0.12,0.07,0.16]);
      }else{
        const mullions=addPart(meshes,`${o.id}-mullions`,'metal',true,'storefront-mullion');
        const mullionDepth=0.035,mullionZ=midZ-paneDepth/2-mullionDepth/2-0.003;
        for(const ratio of [-1/3,1/3])addBox(mullions,[o.x+o.width*ratio,o.y+o.height/2,mullionZ],[0.035,o.height, mullionDepth]);
      }
    }
  }
  return {meshes,openings:valid};
}
