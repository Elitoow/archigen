import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const FALLBACKS={wall:'#d8d2c4',roof:'#45515b',trim:'#f1eee7',frame:'#35444a',glass:'#91b8c4',slab:'#89877f'};
export class BuildingViewer {
  constructor(container){
    this.container=container; this.group=new THREE.Group(); this.wireframe=false;
    this.scene=new THREE.Scene(); this.scene.background=new THREE.Color('#f3f0e8');
    this.camera=new THREE.PerspectiveCamera(35,1,0.1,500); this.camera.position.set(13,10,15);
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); this.renderer.shadowMap.enabled=true;
    this.renderer.outputColorSpace=THREE.SRGBColorSpace; this.renderer.toneMapping=THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure=1.2;
    this.renderer.domElement.setAttribute('aria-label','Interactive generated building model'); this.renderer.domElement.tabIndex=0;
    container.prepend(this.renderer.domElement);
    this.controls=new OrbitControls(this.camera,this.renderer.domElement); this.controls.enableDamping=true; this.controls.target.set(0,3,0); this.controls.maxPolarAngle=Math.PI*0.49;
    this.scene.add(new THREE.HemisphereLight(0xf8f5ed,0x746f68,2.1));
    const key=new THREE.DirectionalLight(0xfff4df,3.2); key.position.set(-8,15,10); key.castShadow=true; this.scene.add(key);
    const fill=new THREE.DirectionalLight(0xd8e5f0,1.15); fill.position.set(9,8,-6); this.scene.add(fill);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#d9d4ca',roughness:0.95})); ground.rotation.x=-Math.PI/2; ground.position.y=-0.08; ground.receiveShadow=true; this.scene.add(ground);
    const grid=new THREE.GridHelper(60,60,'#c6c0b4','#d5d0c6'); grid.position.y=-0.075; this.scene.add(grid);
    this.scene.add(this.group); this.resizeObserver=new ResizeObserver(()=>this.resize()); this.resizeObserver.observe(container); this.animate();
  }
  replace(meshes,project){
    for(const child of [...this.group.children]){this.group.remove(child);child.geometry.dispose();if(Array.isArray(child.material))child.material.forEach(m=>m.dispose());else child.material.dispose();}
    const cache=new Map();
    for(const data of meshes){
      const geometry=new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3)); geometry.setAttribute('normal',new THREE.Float32BufferAttribute(data.normals,3)); geometry.setAttribute('uv',new THREE.Float32BufferAttribute(data.uvs,2)); geometry.setIndex(data.indices); geometry.computeBoundingSphere();
      const color=project.materials[data.material]||FALLBACKS[data.material]||(typeof data.material==='string'&&/^#[0-9a-f]{6}$/i.test(data.material)?data.material:'#b7b1a5');
      const key=`${data.material}:${color}`;
      if(!cache.has(key)) cache.set(key,new THREE.MeshStandardMaterial({color,roughness:data.material==='glass'?0.24:0.84,metalness:data.material==='frame'?0.28:0.02,transparent:data.material==='glass',opacity:data.material==='glass'?0.68:1,side:THREE.DoubleSide,wireframe:this.wireframe}));
      const obj=new THREE.Mesh(geometry,cache.get(key).clone()); obj.name=data.name; obj.userData.component=data.component; obj.castShadow=true; obj.receiveShadow=true; this.group.add(obj);
    }
    const box=new THREE.Box3().setFromObject(this.group); const size=box.getSize(new THREE.Vector3()); const center=box.getCenter(new THREE.Vector3()); const distance=Math.max(size.x,size.y,size.z)*2.05; this.controls.target.copy(center); this.camera.position.set(center.x+distance*0.5,center.y+distance*0.34,center.z-distance*0.7); this.controls.update(); this.resize();
  }
  setWireframe(value){this.wireframe=value;for(const obj of this.group.children){obj.material.wireframe=value;}}
  setView(view){const box=new THREE.Box3().setFromObject(this.group),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),range=Math.max(size.x,size.y,size.z)*1.6;
    if(view==='front') this.camera.position.set(center.x,size.y*0.55,center.z-range);
    else if(view==='top') this.camera.position.set(center.x,center.y+range,center.z+0.01);
    else this.camera.position.set(center.x+range*0.72,center.y+range*0.52,center.z-range*0.92);
    this.controls.target.copy(center);this.controls.update();
  }
  async exportGlb(){const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');return await new GLTFExporter().parseAsync(this.group,{binary:true,onlyVisible:true,trs:false,includeCustomExtensions:false});}
  resize(){const width=this.container.clientWidth,height=this.container.clientHeight;if(!width||!height)return;this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.renderer.setSize(width,height,false);}
  animate=()=>{this.frame=requestAnimationFrame(this.animate);this.controls.update();this.renderer.render(this.scene,this.camera);};
  dispose(){cancelAnimationFrame(this.frame);this.resizeObserver.disconnect();this.controls.dispose();this.renderer.dispose();}
}
