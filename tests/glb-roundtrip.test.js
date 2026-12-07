import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

function readGlb(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  assert.equal(bytes.subarray(0,4).toString(),'glTF');assert.equal(view.getUint32(4,true),2);assert.equal(view.getUint32(8,true),bytes.length);
  const jsonLength=view.getUint32(12,true);assert.equal(bytes.subarray(16,20).toString(),'JSON');
  const gltf=JSON.parse(bytes.subarray(20,20+jsonLength).toString('utf8').trim());
  const binHeader=20+jsonLength;assert.equal(bytes.subarray(binHeader+4,binHeader+8).toString(),'BIN\0');
  const binStart=binHeader+8,binLength=view.getUint32(binHeader,true);assert.equal(binStart+binLength,bytes.length);
  assert.equal(gltf.buffers[0].byteLength,binLength);
  function accessor(index){
    const item=gltf.accessors[index],bufferView=gltf.bufferViews[item.bufferView],offset=binStart+(bufferView.byteOffset||0)+(item.byteOffset||0);
    const size={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}[item.componentType],components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4, MAT2:4,MAT3:9,MAT4:16}[item.type];
    assert.ok(size&&components,`accessor ${index} has a supported representation`);
    const stride=bufferView.byteStride||size*components,values=[];
    for(let row=0;row<item.count;row++)for(let col=0;col<components;col++){
      const at=offset+row*stride+col*size;let value;
      if(item.componentType===5126)value=view.getFloat32(at,true);else if(item.componentType===5125)value=view.getUint32(at,true);else if(item.componentType===5123)value=view.getUint16(at,true);else if(item.componentType===5121)value=view.getUint8(at);else if(item.componentType===5122)value=view.getInt16(at,true);else value=view.getInt8(at);
      values.push(value);
    }
    assert.ok(values.every(Number.isFinite));return {item,values,components};
  }
  return {gltf,accessor};
}

test('independent GLB reader confirms exported geometry, attributes, bounds and report roundtrip',async()=>{
  const folder=new URL('../examples/exports/',import.meta.url),files=(await readdir(folder)).filter(name=>name.endsWith('.glb')).sort();
  assert.equal(files.length,6,'Chromium E2E produces six exported forms before the geometry-reader suite');
  for(const file of files){
    const stem=file.slice(0,-4),{gltf,accessor}=readGlb(await readFile(new URL(file,folder)));
    const report=JSON.parse(await readFile(new URL(`${stem}-report.json`,folder),'utf8'));
    const materialNames=new Set((gltf.materials||[]).map(x=>x.name));let vertices=0,indices=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],primitiveCount=0;
    for(const mesh of gltf.meshes){for(const primitive of mesh.primitives){primitiveCount++;assert.equal(primitive.mode??4,4);assert.ok(Number.isInteger(primitive.material));materialNames.add(gltf.materials[primitive.material]?.name);
      const positions=accessor(primitive.attributes.POSITION);assert.equal(positions.components,3);vertices+=positions.item.count;
      assert.equal(positions.values.length,positions.item.count*3);
      for(let i=0;i<positions.values.length;i+=3)for(let axis=0;axis<3;axis++){const value=positions.values[i+axis];min[axis]=Math.min(min[axis],value);max[axis]=Math.max(max[axis],value);}
      const normals=accessor(primitive.attributes.NORMAL);assert.equal(normals.components,3);for(let i=0;i<normals.values.length;i+=3)assert.ok(Math.abs(Math.hypot(...normals.values.slice(i,i+3))-1)<0.002);
      const uv=accessor(primitive.attributes.TEXCOORD_0);assert.equal(uv.components,2);assert.ok(uv.values.every(value=>value>=-1e-6&&value<=1+1e-6));
      const indexData=accessor(primitive.indices);indices+=indexData.values.length;assert.ok(indexData.values.every(id=>id<positions.item.count));
      for(let i=0;i<indexData.values.length;i+=3){const pt=id=>positions.values.slice(id*3,id*3+3),a=pt(indexData.values[i]),b=pt(indexData.values[i+1]),c=pt(indexData.values[i+2]);const ab=b.map((v,j)=>v-a[j]),ac=c.map((v,j)=>v-a[j]);const cross=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];assert.ok(Math.hypot(...cross)>1e-9,`${file} has no degenerate triangles`);}
    }}
    assert.equal(gltf.asset.version,'2.0');assert.ok(primitiveCount>0);assert.ok(materialNames.size>0);
    assert.equal(vertices,report.metrics.vertices,`${file} vertex total matches the geometry report`);assert.equal(indices/3,report.metrics.triangles,`${file} triangle total matches the report`);assert.equal(primitiveCount,report.metrics.primitiveCount);
    for(let axis=0;axis<3;axis++){assert.ok(Math.abs(min[axis]-report.metrics.bounds.min[axis])<1e-5);assert.ok(Math.abs(max[axis]-report.metrics.bounds.max[axis])<1e-5);}
  }
});
