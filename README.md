# ArchiGen

ArchiGen is an experimental browser toolkit for deterministic procedural building exteriors. It generates editable mesh geometry in metres, previews it in WebGL, and exports GLB, project JSON, and geometry reports.

> This is an independent implementation prepared for the PAVI Lab portfolio. Historical Architecture Studio/Core files, code, models, and textures were reviewed read-only and were not copied into this workspace.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm. This workspace was exercised with Node 26.13.0 and npm 11.20.0.

```sh
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite. To build and verify the GitHub Pages subpath:

```sh
npm run build
npm run preview -- --port 4373
```

Then open `http://127.0.0.1:4373/archigen/`. `npm run test:e2e` runs the Chromium checks and writes real browser captures under `captures/`.

## Features present

- Six presets across residential, commercial, and vertical families.
- Parametric footprint, storey count and height, facade windows and door proportions, four window-composition patterns, roof type/pitch/eaves, ten separately editable material roles, material variation, and repeatable seed.
- Exterior 3D orbit, front/top views, zoom, and wireframe.
- Facade openings are omitted from the wall mesh; frames and glazing are separate geometry. Residential entry doors remain open to the ground.
- Flat, shed, gable, and hip roofs. Rectangular hip roofs use a ridge; square hip roofs converge at an apex.
- Mesh/primitive, vertex, triangle, material, opening, buffer-size estimate, generation-time, exported-GLB-size and envelope measurements.
- A reproducible gallery that builds up to four real model variants and applies explicit per-model and aggregate geometry/memory budgets.
- Local project JSON import/save, binary GLB export, and geometry report export. Browser E2E verifies the downloaded bytes; the independent Khronos glTF Validator checks six generated GLB examples.
- No runtime network calls, uploads, analytics, or telemetry. Project imports are capped at 1 MiB, normalized against a known schema, and remain in the browser.

## Geometry and limits

Coordinates are X width, Y up, Z depth; dimensions are metres. Footprints are centered at the origin. Seed and normalized parameters determine facade placement and mesh buffers.

This is an exterior blockout shell, not a room/interior generator. Wall openings are real gaps in wall geometry. Door frames do not include a bottom sill. Window and shopfront glazing are separate shallow boxes; they are visible panes, not physically validated glazing assemblies. Roof sheets are intentionally open surfaces; gable-end infill and wall boxes are closed solids. Storey slabs are closed solids. Geometry validation checks finite attributes, triangle area, index ranges, normals and UV bounds; it does not prove watertightness of the whole building or physical/structural correctness. The geometry buffer figure is a typed-array estimate, not browser/GPU memory telemetry. Explicit model and gallery budgets reduce excessive allocation but cannot guarantee available memory on every device.

The generator does not provide interiors, BIM compliance, structural analysis, building-code compliance, construction drawings, certified dimensions, or load/material calculations. No building has been validated against a real structure or site. It does not generate simplified LOD meshes and has not been tested for compatibility with Unity, Unreal, Blender, or Beyond Horizon.

## Data format

Project JSON uses schema `archigen.project`, version `1`. See [docs/FORMAT.md](docs/FORMAT.md) and [examples/house-gable.json](examples/house-gable.json). Chromium-generated synthetic JSON, GLB and geometry reports for all six forms are in [examples/exports](examples/exports). Parameters include `units`, fixed `axes`, `typology`, `type`, `width`, `depth`, `floors`, `storeyHeight`, `wallThickness`, `slabThickness`, `seed`, roof parameters, facade parameters, and component colours. Unknown fields are discarded during normalization. Invalid enums, dimensions, incompatible opening heights, unsupported axes, and excessive openings are rejected.

## Development and validation

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The automated suite covers geometry and schema invariants, all presets, deterministic variants, roof pitch/eaves/ridge joins, invalid JSON, local import, downloaded GLB/JSON/report bytes, mobile layout, the `/archigen/` subpath, external requests, independent GLB accessor/bounds roundtrip, and Khronos validation. A Windows/Linux CI workflow and a manual GitHub Pages workflow are prepared but have not been run remotely. See [docs/FORMAT.md](docs/FORMAT.md), [docs/GEOMETRY.md](docs/GEOMETRY.md), [docs/PROVENANCE.md](docs/PROVENANCE.md), and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Provenance and licensing

This independent implementation was developed with AI assistance under the project owner's direction. Historical project material was inspected read-only and was not reused. The owner authorized MIT for the project-owned code and synthetic resources with verified provenance; see [LICENSE](LICENSE). Third-party software retains its own licenses and notices in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), including the bundled Three.js MIT text copied to the static distribution. The Khronos validator is a development-only Apache-2.0 prerelease listed in the notices. This is an experimental candidate: remote CI and GitHub Pages have not yet run.

