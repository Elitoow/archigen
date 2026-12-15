import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

test('loads the local studio at the GitHub Pages subpath and generates a deterministic model',async({page})=>{
  test.setTimeout(60_000);
  await fs.mkdir('captures',{recursive:true});
  const externals=[],failedResponses=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4373'))externals.push(r.url());});page.on('response',r=>{if(r.status()>=400)failedResponses.push(`${r.status()} ${r.url()}`);});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('/archigen/');
  await expect(page.getByRole('heading',{name:/Configure a building/})).toBeVisible();
  await expect(page.locator('#metric-triangles')).not.toHaveText('—');
  await page.getByRole('button',{name:'Front'}).click();await page.getByRole('button',{name:'Top'}).click();await page.getByRole('button',{name:'3D'}).click();
  await page.getByRole('button',{name:'Wireframe'}).click();await expect(page.getByRole('button',{name:'Wireframe'})).toHaveClass(/selected/);await page.getByRole('button',{name:'Wireframe'}).click();
  const first=await page.locator('#metric-triangles').textContent();
  await page.getByLabel('Seed').fill('142');await page.getByRole('button',{name:'Regenerate model'}).click();
  await expect(page.getByRole('status')).toHaveText('Model regenerated.');
  expect(await page.locator('#metric-triangles').textContent()).toBe(first);
  await page.getByRole('button',{name:'Open JSON'}).click();
  await page.locator('#project-file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({typology:'vertical',type:'tower-residential',floors:5,seed:48}))});
  await expect(page.locator('#model-name')).toHaveText('Residential tower');
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export GLB'}).click();const glb=await downloadPromise;
  const glbPath=await glb.path();const header=await fs.readFile(glbPath);expect(header.subarray(0,4).toString()).toBe('glTF');expect(header.readUInt32LE(4)).toBe(2);expect(header.readUInt32LE(8)).toBe(header.length);const jsonLength=header.readUInt32LE(12);expect(header.subarray(16,20).toString()).toBe('JSON');const gltf=JSON.parse(header.subarray(20,20+jsonLength).toString().trim());expect(gltf.asset.version).toBe('2.0');expect(gltf.meshes.length).toBeGreaterThan(5);expect(gltf.meshes.some(m=>m.primitives.some(p=>p.attributes.POSITION!==undefined))).toBe(true);expect(gltf.accessors.some(a=>Array.isArray(a.min)&&Array.isArray(a.max))).toBe(true);const binOffset=20+jsonLength;expect(header.subarray(binOffset+4,binOffset+8).toString()).toBe('BIN\0');expect(header.readUInt32LE(binOffset)+binOffset+8).toBe(header.length);expect(header.length).toBeGreaterThan(1000);await glb.saveAs('examples/tower-residential.glb');
  const jsonPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Save project'}).click();const jsonFile=await jsonPromise;const jsonPath=await jsonFile.path();const jsonBytes=await fs.readFile(jsonPath);const saved=JSON.parse(jsonBytes.toString('utf8'));expect(saved.schema).toBe('archigen.project');await jsonFile.saveAs('examples/tower-residential.json');
  await page.locator('#project-file').setInputFiles({name:'roundtrip.json',mimeType:'application/json',buffer:jsonBytes});await expect(page.getByRole('status')).toHaveText('Project loaded locally.');await expect(page.locator('#model-name')).toHaveText('Residential tower');
  const reportPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Geometry report'}).click();const reportFile=await reportPromise;const reportJson=JSON.parse(await fs.readFile(await reportFile.path(),'utf8'));expect(reportJson.schema).toBe('archigen.geometry-report');expect(reportJson.metrics.vertices).toBeGreaterThan(0);expect(reportJson.validation).toEqual([]);await reportFile.saveAs('examples/tower-residential-report.json');
  expect(externals).toEqual([]);expect(failedResponses).toEqual([]);expect(errors).toEqual([]);
  await page.screenshot({path:'captures/archigen-desktop.png',fullPage:true});
});

test('rejects invalid projects and remains usable on mobile',async({page})=>{
  await fs.mkdir('captures',{recursive:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.setViewportSize({width:390,height:844});await page.goto('/archigen/');
  await page.locator('#project-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{not json')});
  await expect(page.getByRole('status')).toHaveText('Could not read project. Check JSON and parameter limits.');
  await page.locator('#project-file').setInputFiles({name:'too-large.json',mimeType:'application/json',buffer:Buffer.alloc(1024*1024+1,0x20)});
  await expect(page.getByRole('status')).toHaveText('File exceeds the 1 MB project limit.');
  await page.getByLabel('Typology').selectOption('commercial');
  await expect(page.locator('#model-name')).toHaveText('Street shop');
  await page.getByRole('button',{name:'Switch language'}).click();
  await expect(page.getByRole('heading',{name:/Configure um edifício/})).toBeVisible();
  await expect(page.locator('#model-name')).toHaveText('Loja térrea');
  await expect(page.locator('#viewer canvas')).toBeVisible();
  expect(await page.locator('body').evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(390);expect(errors).toEqual([]);
  await page.screenshot({path:'captures/archigen-mobile.png',fullPage:true});
});

test('shows measured geometry, creates deterministic variants, and reports real GLB size',async({page})=>{
  await fs.mkdir('captures',{recursive:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('/archigen/');
  await expect(page.locator('#metric-primitives')).not.toHaveText('—');
  await expect(page.locator('#metric-materials')).toContainText('materials');
  await expect(page.locator('#metric-generation-time')).toContainText('ms');
  await page.getByLabel('Window composition').selectOption('staggered');
  await page.getByLabel('Door width · m').fill('1.2');
  await page.getByLabel('Door height · m').fill('2.2');
  await page.getByRole('button',{name:'Generate variants'}).click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  const firstVariant=await page.locator('.variant-card').first().innerText();
  await page.locator('.variant-card').first().click();
  await expect(page.locator('#status')).toHaveText('Variant loaded.');
  expect(await page.locator('#metric-triangles').textContent()).not.toBe('—');
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Export GLB'}).click();
  const glb=await downloadPromise;const bytes=await fs.readFile(await glb.path());
  expect(bytes.subarray(0,4).toString()).toBe('glTF');
  await expect(page.locator('#metric-glb-size')).toContainText('KB');
  const reportPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Geometry report'}).click();
  const report=JSON.parse(await fs.readFile(await (await reportPromise).path(),'utf8'));
  expect(report.metrics.primitiveCount).toBeGreaterThan(0);expect(report.runtime.generationTimeMs).toBeGreaterThanOrEqual(0);expect(report.runtime.glbSizeBytes).toBe(bytes.length);expect(report.openings.find(o=>o.kind==='door').width).toBe(1.2);expect(report.openings.find(o=>o.kind==='door').height).toBe(2.2);
  expect(firstVariant).toContain('Seed');expect(errors).toEqual([]);
  await page.screenshot({path:'captures/archigen-variants-desktop.png',fullPage:true});
});

test('exports real synthetic GLBs for all building forms and roof families',async({page})=>{
  test.setTimeout(120000);
  await fs.mkdir('examples/exports',{recursive:true});
  await page.goto('/archigen/');
  const baseProject=JSON.parse(await fs.readFile('examples/house-gable.json','utf8'));
  const samples=[
    ['residential','house-single','flat'],['residential','townhouse','gable'],
    ['commercial','shop-single','shed'],['commercial','shop-two-storey','hip'],
    ['vertical','tower-residential','flat'],['vertical','tower-commercial','gable']
  ];
  for(const [family,type,roof] of samples){
    const floors=type==='townhouse'||type==='shop-two-storey'?2:type.startsWith('tower')?6:1;
    const project={...baseProject,typology:family,type,floors,roof:{...baseProject.roof,type:roof},facade:{...baseProject.facade,windowLayout:'balanced'},materials:{...baseProject.materials}};
    await page.locator('#project-file').setInputFiles({name:`${type}.json`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});await expect(page.getByRole('status')).toHaveText('Project loaded locally.');
    if(type==='shop-single')await page.screenshot({path:'captures/archigen-commercial-desktop.png',fullPage:true});
    if(type==='tower-residential')await page.screenshot({path:'captures/archigen-vertical-desktop.png',fullPage:true});
    const projectPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Save project'}).click();const projectDownload=await projectPromise;const projectBytes=await fs.readFile(await projectDownload.path());const projectJson=JSON.parse(projectBytes.toString('utf8'));expect(projectJson.type).toBe(type);await projectDownload.saveAs(`examples/exports/${type}.json`);
    const glbPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export GLB'}).click();const glbDownload=await glbPromise;const bytes=await fs.readFile(await glbDownload.path());expect(bytes.subarray(0,4).toString()).toBe('glTF');expect(bytes.readUInt32LE(4)).toBe(2);expect(bytes.readUInt32LE(8)).toBe(bytes.length);await glbDownload.saveAs(`examples/exports/${type}.glb`);
    const reportPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Geometry report'}).click();const reportDownload=await reportPromise;const report=JSON.parse(await fs.readFile(await reportDownload.path(),'utf8'));expect(report.metrics.triangles).toBeGreaterThan(0);await reportDownload.saveAs(`examples/exports/${type}-report.json`);
  }
});
