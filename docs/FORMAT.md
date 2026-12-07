# ArchiGen project and geometry report formats

## Project JSON

Project files are UTF-8 JSON objects with `schema: "archigen.project"` and `version: 1`. Dimensions use metres; axes are fixed to X=width, Y=up, Z=depth. Unknown properties are ignored during normalization; invalid known values reject the project.

Top-level fields:

| Field | Type / allowed values | Notes |
|---|---|---|
| `typology` | `residential`, `commercial`, `vertical` | Must agree with `type`. |
| `type` | `house-single`, `townhouse`, `shop-single`, `shop-two-storey`, `tower-residential`, `tower-commercial` | Six implemented generated forms. |
| `width`, `depth` | numbers, 4–40 m / 3–40 m | Rectangular footprint dimensions. |
| `floors` | integer, 1–12 | Repeated storeys. |
| `storeyHeight` | number, 2.2–5 m | Height per floor. |
| `wallThickness`, `slabThickness` | numbers, 0.08–0.6 m / 0.08–0.5 m | Exterior shell dimensions. |
| `seed` | unsigned 32-bit integer | Controls repeatable facade variation. |
| `roof` | object | `type`: flat/shed/gable/hip; pitch: 0–55 degrees; eave: 0–2 m. |
| `facade` | object | Window count, dimensions, sill and door dimensions, material variation, and `windowLayout`. |
| `materials` | hex color map | wall, roof, trim, frame, glass, slab, door, metal, accent, awning. |

`windowLayout` is one of `balanced`, `clustered-left`, `clustered-right`, or `staggered`. Openings must fit the storey; no more than 300 are allowed per project. The form schema defaults omitted fields. Example files in `examples/` show representative projects.

## Geometry report

Downloads use `schema: "archigen.geometry-report"`, `version: 1`, and contain the normalized project, opening list, geometry metrics, validation diagnostics, and geometry scope notes. Metrics include vertices, triangles, primitive count, estimated typed-buffer bytes, material/component identifiers, and 3D bounds. Runtime metadata records browser generation elapsed time and GLB byte length when a GLB was exported in the same page session; `glbSizeBytes` is `null` if no GLB download has yet occurred.

## GLB

Binary glTF 2.0 exported by Three.js `GLTFExporter` from the browser's generated meshes. Coordinates remain X width, Y up, Z depth and dimensions remain metre-valued. It includes named nodes, material colors, geometry positions/normals/UVs and bounds. No external images or texture resources are referenced.
