export const PROJECT_SCHEMA = 'archigen.project';
export const PROJECT_VERSION = 1;

const DEFAULTS = Object.freeze({
  schema: PROJECT_SCHEMA,
  version: PROJECT_VERSION,
  units: 'm',
  axes: { up: 'Y', width: 'X', depth: 'Z' },
  typology: 'residential',
  type: 'house-single',
  width: 9,
  depth: 8,
  floors: 1,
  storeyHeight: 3,
  wallThickness: 0.2,
  slabThickness: 0.18,
  seed: 141,
  roof: { type: 'gable', pitch: 32, eave: 0.35 },
  facade: { windowsPerFloor: 3, windowWidth: 1.2, windowHeight: 1.3, sillHeight: 0.9, doorWidth: 1, doorHeight: 2.1, materialVariation: 0.12, windowLayout:'balanced' },
  materials: { wall: '#d8d2c4', roof: '#45515b', trim: '#f1eee7', frame: '#35444a', glass: '#91b8c4', slab: '#89877f', door:'#59443b', metal:'#69777a', accent:'#82927b', awning:'#b5a17e' }
});

const TYPES = new Set(['house-single','townhouse','shop-single','shop-two-storey','tower-residential','tower-commercial']);
const ROOFS = new Set(['flat','shed','gable','hip']);
const TYPOLOGIES = new Set(['residential','commercial','vertical']);
const COLOR = /^#[0-9a-fA-F]{6}$/;
const WINDOW_LAYOUTS=new Set(['balanced','clustered-left','clustered-right','staggered']);

function finiteIn(value, min, max, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new Error(`Invalid project: ${name} must be between ${min} and ${max}.`);
  return value;
}
function integerIn(value, min, max, name) {
  finiteIn(value, min, max, name);
  if (!Number.isInteger(value)) throw new Error(`Invalid project: ${name} must be an integer.`);
  return value;
}
function objectOrEmpty(value, name) {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`Invalid project: ${name} must be an object.`);
  return value;
}

export function createDefaultProject(seed = DEFAULTS.seed) {
  return normalizeProject({ ...DEFAULTS, seed });
}

export function normalizeProject(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid project: root must be an object.');
  if (input.schema !== undefined && input.schema !== PROJECT_SCHEMA) throw new Error(`Invalid project: schema must be ${PROJECT_SCHEMA}.`);
  if (input.version !== undefined && input.version !== PROJECT_VERSION) throw new Error(`Invalid project: version must be ${PROJECT_VERSION}.`);
  if (input.units !== undefined && input.units !== 'm') throw new Error('Invalid project: units must be metres (m).');
  const roofIn = objectOrEmpty(input.roof, 'roof');
  const facadeIn = objectOrEmpty(input.facade, 'facade');
  const materialsIn = objectOrEmpty(input.materials, 'materials');
  const out = {
    schema: PROJECT_SCHEMA,
    version: PROJECT_VERSION,
    units: 'm',
    axes: { up: 'Y', width: 'X', depth: 'Z' },
    typology: input.typology ?? DEFAULTS.typology,
    type: input.type ?? DEFAULTS.type,
    width: input.width ?? DEFAULTS.width,
    depth: input.depth ?? DEFAULTS.depth,
    floors: input.floors ?? DEFAULTS.floors,
    storeyHeight: input.storeyHeight ?? DEFAULTS.storeyHeight,
    wallThickness: input.wallThickness ?? DEFAULTS.wallThickness,
    slabThickness: input.slabThickness ?? DEFAULTS.slabThickness,
    seed: input.seed ?? DEFAULTS.seed,
    roof: {
      type: roofIn.type ?? DEFAULTS.roof.type,
      pitch: roofIn.pitch ?? DEFAULTS.roof.pitch,
      eave: roofIn.eave ?? DEFAULTS.roof.eave
    },
    facade: {
      windowsPerFloor: facadeIn.windowsPerFloor ?? DEFAULTS.facade.windowsPerFloor,
      windowWidth: facadeIn.windowWidth ?? DEFAULTS.facade.windowWidth,
      windowHeight: facadeIn.windowHeight ?? DEFAULTS.facade.windowHeight,
      sillHeight: facadeIn.sillHeight ?? DEFAULTS.facade.sillHeight,
      doorWidth: facadeIn.doorWidth ?? DEFAULTS.facade.doorWidth,
      doorHeight: facadeIn.doorHeight ?? DEFAULTS.facade.doorHeight,
      materialVariation: facadeIn.materialVariation ?? DEFAULTS.facade.materialVariation,
      windowLayout: facadeIn.windowLayout ?? DEFAULTS.facade.windowLayout
    },
    materials: {}
  };
  if (!TYPOLOGIES.has(out.typology)) throw new Error('Invalid project: unsupported typology.');
  if (!TYPES.has(out.type)) throw new Error('Invalid project: unsupported building type.');
  const typeFamily = out.type.startsWith('house') || out.type === 'townhouse' ? 'residential' : out.type.startsWith('shop') ? 'commercial' : 'vertical';
  if (typeFamily !== out.typology) throw new Error('Invalid project: type does not belong to typology.');
  out.width = finiteIn(out.width, 4, 40, 'width');
  out.depth = finiteIn(out.depth, 3, 40, 'depth');
  out.floors = integerIn(out.floors, 1, 12, 'floors');
  out.storeyHeight = finiteIn(out.storeyHeight, 2.2, 5, 'storeyHeight');
  out.wallThickness = finiteIn(out.wallThickness, 0.08, 0.6, 'wallThickness');
  out.slabThickness = finiteIn(out.slabThickness, 0.08, 0.5, 'slabThickness');
  out.seed = integerIn(out.seed, 0, 0xffffffff, 'seed');
  if (!ROOFS.has(out.roof.type)) throw new Error('Invalid project: unsupported roof type.');
  out.roof.pitch = finiteIn(out.roof.pitch, 0, 55, 'roof.pitch');
  out.roof.eave = finiteIn(out.roof.eave, 0, 2, 'roof.eave');
  out.facade.windowsPerFloor = integerIn(out.facade.windowsPerFloor, 0, 30, 'facade.windowsPerFloor');
  if (out.facade.windowsPerFloor * out.floors + 1 > 300) throw new Error('Invalid project: generated opening count exceeds 300.');
  out.facade.windowWidth = finiteIn(out.facade.windowWidth, 0.4, 4, 'facade.windowWidth');
  out.facade.windowHeight = finiteIn(out.facade.windowHeight, 0.4, 4, 'facade.windowHeight');
  out.facade.sillHeight = finiteIn(out.facade.sillHeight, 0.2, 3, 'facade.sillHeight');
  out.facade.doorWidth = finiteIn(out.facade.doorWidth, 0.6, 2, 'facade.doorWidth');
  out.facade.doorHeight = finiteIn(out.facade.doorHeight, 1.8, 3, 'facade.doorHeight');
  out.facade.materialVariation = finiteIn(out.facade.materialVariation, 0, 0.5, 'facade.materialVariation');
  if(!WINDOW_LAYOUTS.has(out.facade.windowLayout)) throw new Error('Invalid project: unsupported facade window layout.');
  if(out.facade.sillHeight+out.facade.windowHeight>out.storeyHeight) throw new Error('Invalid project: window sill and height must fit within a storey.');
  if(!out.type.startsWith('shop') && out.facade.doorHeight>out.storeyHeight) throw new Error('Invalid project: door height must fit within a storey.');
  for (const key of Object.keys(DEFAULTS.materials)) {
    const color = materialsIn[key] ?? DEFAULTS.materials[key];
    if (typeof color !== 'string' || !COLOR.test(color)) throw new Error(`Invalid project: materials.${key} must be a 6-digit hex color.`);
    out.materials[key] = color.toLowerCase();
  }
  if (input.axes !== undefined && (!input.axes || input.axes.up !== 'Y' || input.axes.width !== 'X' || input.axes.depth !== 'Z')) throw new Error('Invalid project: unsupported axis convention.');
  return out;
}
