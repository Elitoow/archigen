const EPSILON = 1e-9;
export function createMesh(name, material, { closed = false, component = name } = {}) {
  return { name, material, component, closed, positions: [], normals: [], uvs: [], indices: [] };
}

function crossNormal(a,b,c) {
  const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  const n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
  const length=Math.hypot(...n);
  return length < EPSILON ? [0,0,0] : n.map(value=>value/length);
}

function distance(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);}

export function addTriangle(mesh,a,b,c,uv) {
  if(!uv){
    const ab=distance(a,b),ac=distance(a,c),scale=Math.max(ab,ac,EPSILON);
    const projection=((c[0]-a[0])*(b[0]-a[0])+(c[1]-a[1])*(b[1]-a[1])+(c[2]-a[2])*(b[2]-a[2]))/Math.max(ab,EPSILON);
    const height=Math.sqrt(Math.max(0,ac*ac-projection*projection));
    uv=[[0,0],[ab/scale,0],[projection/scale,height/scale]];
  }
  const base=mesh.positions.length/3, normal=crossNormal(a,b,c);
  for (let i=0;i<3;i++) {
    mesh.positions.push(...[a,b,c][i]);
    mesh.normals.push(...normal);
    mesh.uvs.push(...uv[i]);
    mesh.indices.push(base+i);
  }
  return mesh;
}

export function addQuad(mesh, points, uv) {
  if (!Array.isArray(points) || points.length!==4) throw new Error('addQuad requires four points.');
  if(!uv){
    const edgeV=distance(points[0],points[1]),edgeU=distance(points[1],points[2]),scale=Math.max(edgeU,edgeV,EPSILON);
    uv=[[0,0],[0,edgeV/scale],[edgeU/scale,edgeV/scale],[edgeU/scale,0]];
  }
  const base=mesh.positions.length/3, normal=crossNormal(points[0],points[1],points[2]);
  for (let i=0;i<4;i++) {
    mesh.positions.push(...points[i]);
    mesh.normals.push(...normal);
    mesh.uvs.push(...uv[i]);
  }
  mesh.indices.push(base,base+1,base+2,base,base+2,base+3);
  return mesh;
}

export function addBox(mesh, center, size) {
  const [cx,cy,cz]=center, [sx,sy,sz]=size;
  if (![...center,...size].every(Number.isFinite) || size.some(v=>v<=0)) throw new Error('Box dimensions must be finite and positive.');
  const x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2;
  addQuad(mesh,[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]); // +X
  addQuad(mesh,[[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[x0,y0,z0]]); // -X
  addQuad(mesh,[[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]]); // +Y
  addQuad(mesh,[[x0,y0,z1],[x0,y0,z0],[x1,y0,z0],[x1,y0,z1]]); // -Y
  addQuad(mesh,[[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x0,y0,z1]]); // +Z
  addQuad(mesh,[[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]]); // -Z
  return mesh;
}

export function validateMeshes(meshes) {
  const issues=[];
  const fail=(code,mesh,index,message)=>issues.push({code,mesh:mesh?.name??'unknown',index,message});
  if (!Array.isArray(meshes)) return [{code:'INVALID_MESHES',mesh:'unknown',index:-1,message:'Mesh collection must be an array.'}];
  for (const mesh of meshes) {
    if (!mesh || !Array.isArray(mesh.positions) || !Array.isArray(mesh.indices) || !Array.isArray(mesh.normals) || !Array.isArray(mesh.uvs)) { fail('INVALID_MESH',mesh,-1,'Mesh attributes must be arrays.'); continue; }
    const vertexCount=mesh.positions.length/3;
    if (!Number.isInteger(vertexCount) || mesh.normals.length!==mesh.positions.length || mesh.uvs.length!==vertexCount*2 || mesh.indices.length%3) { fail('ATTRIBUTE_LENGTH',mesh,-1,'Attribute lengths or triangle index count do not align.'); continue; }
    let finite=true;
    for(const value of mesh.positions) if(!Number.isFinite(value)){finite=false;break;}
    if(finite) for(const value of mesh.normals) if(!Number.isFinite(value)){finite=false;break;}
    if(finite) for(const value of mesh.uvs) if(!Number.isFinite(value)){finite=false;break;}
    if(!finite) fail('NON_FINITE_ATTRIBUTE',mesh,-1,'Mesh attributes must be finite.');
    for (let i=0;i<mesh.indices.length;i+=3) {
      const ids=mesh.indices.slice(i,i+3);
      if (ids.some(v=>!Number.isInteger(v)||v<0||v>=vertexCount)) { fail('INDEX_RANGE',mesh,i/3,'Triangle index is outside the vertex array.'); continue; }
      const point=id=>mesh.positions.slice(id*3,id*3+3), n=crossNormal(point(ids[0]),point(ids[1]),point(ids[2]));
      if (Math.hypot(...n)<0.99) fail('DEGENERATE_TRIANGLE',mesh,i/3,'Triangle area is below tolerance.');
      for (const id of ids) {
        const normal=mesh.normals.slice(id*3,id*3+3), length=Math.hypot(...normal);
        if (!Number.isFinite(length)||Math.abs(length-1)>1e-3) fail('NORMAL_LENGTH',mesh,i/3,'Vertex normal is not a unit vector.');
      }
    }
    for (let i=0;i<mesh.uvs.length;i+=2) if (mesh.uvs[i]<-1e-7||mesh.uvs[i]>1+1e-7||mesh.uvs[i+1]<-1e-7||mesh.uvs[i+1]>1+1e-7) fail('UV_RANGE',mesh,i/2,'UV coordinates must be within [0,1].');
  }
  return issues;
}

export function measureMeshes(meshes) {
  let vertices=0,triangles=0;const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for (const mesh of meshes) {
    vertices += mesh.positions.length/3; triangles += mesh.indices.length/3;
    for(let i=0;i<mesh.positions.length;i+=3) for(let axis=0;axis<3;axis++){const v=mesh.positions[i+axis];min[axis]=Math.min(min[axis],v);max[axis]=Math.max(max[axis],v);}
  }
  const typedBufferBytes=vertices*32+triangles*3*4;
  if (!vertices) return {vertices,triangles,primitiveCount:meshes.length,typedBufferBytes,bounds:{min:[0,0,0],max:[0,0,0],size:[0,0,0]},materials:[],components:[],closedComponents:[],openComponents:[]};
  return {vertices,triangles,primitiveCount:meshes.length,typedBufferBytes,bounds:{min,max,size:max.map((v,i)=>v-min[i])},materials:[...new Set(meshes.map(m=>m.material))],components:[...new Set(meshes.map(m=>m.component))],closedComponents:[...new Set(meshes.filter(m=>m.closed).map(m=>m.component))],openComponents:[...new Set(meshes.filter(m=>!m.closed).map(m=>m.component))]};
}
