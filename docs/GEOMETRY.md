# Geometry contract

## Coordinate and dimension contract

- Right-handed world coordinates: X is footprint width, Y is up, Z is depth.
- All user dimensions are metres. Footprints are centered around X=0 and Z=0.
- Building storeys stack from Y=0. The roof datum is `floors * storeyHeight`.
- GLB output preserves the same coordinate system and metre-valued numbers; GLTF convention treats linear dimensions as metres.

## Generated parts

Every storey receives four exterior wall components and a floor slab. The front facade is partitioned around planned door/window/shopfront holes: wall cells do not occupy the aperture; frames/reveals and glazing are separate mesh objects. Residential doors have no pane and no lower frame bar. A shopfront is a single broad aperture and pane. Openings are deterministic; nearby windows may be omitted to avoid overlap.

The roof generators create a slab for flat roofs, two slope surfaces for shed roofs, two slopes plus triangular gable infill for gable roofs, and four hip facets for hip roofs. Sloped roof sheets are single-surface/open components. Roof pitch controls rise; eaves extend the roof footprint on all supported roof forms. Gable ridge edges and hip ridge/apex boundaries share their intended vertices. Automated tests check bounds, pitch rise, face normals, non-degenerate triangles, eaves and ridge endpoints for rectangular, portrait, and square footprints. Roofs are visualization geometry and do not contain rafters, gutters, waterproofing, or structural members.

## Facade composition

The facade pattern parameter supports `balanced`, `clustered-left`, `clustered-right`, and `staggered`. Seeded positions are repeatable and stay within the wall envelope. Door and window openings omit wall cells through the wall thickness. Frames, sills, a residential door leaf/knob, glazing, floor bands, shopfront mullions, and the shop marquee are separate named mesh components. Sills and trim are surface/details; they do not create a full architectural joinery or construction assembly. The model has no interior walls or room volumes.

## Measured output and budgets

The geometry report includes primitive/mesh count, vertices, triangles, distinct material identifiers, component identifiers, closed/open component classifications, bounds in metres, generation elapsed time and—after a GLB export during the current session—downloaded GLB byte length. `typedBufferBytes` is a calculated upper-bound-style estimate for position, normal, UV and 32-bit index buffers; it is not GPU memory telemetry. A conservative pre-allocation estimate rejects a single model above 120,000 triangles or 32 MiB estimated buffers. Variant generation is capped at four actual model builds, 90,000 aggregate estimated triangles and 48 MiB aggregate estimated buffers; the gallery releases mesh arrays after collecting each result summary.

All six building forms have browser-generated project JSON, geometry reports, and GLB examples under `examples/exports/`. Chromium checks the downloaded bytes. A small independent binary reader parses GLB v2 headers/chunks and reads exported accessors to cross-check positions, indices, normals, UVs, triangle/vertex/primitive totals and bounds against the geometry report. The Khronos glTF Validator also checks those GLBs. The validator package is currently a Khronos-published prerelease (`2.0.0-dev.3.10`); results are reported with its exact version. UVs are included for future material workflows although this candidate ships no texture maps; the validator can report unused TEXCOORD attributes as informational messages.

## Validation performed in code

Input normalization checks project schema/version, enums, metre units, fixed axes, finite dimension ranges, opening-height fit, and an upper bound on opening count. Mesh checks verify aligned attribute lengths, finite values, triangle indices, nonzero triangle area, unit normals, and UV range `[0,1]`. Reports expose component names marked closed or intentionally open.

These checks are geometric data-structure checks. They do not prove whole-building watertightness, manifold topology, collision quality, manufacturability, structural stability, accessibility, code compliance, or real-world fit. The procedural upper bound is intended to prevent runaway project allocation; it is not a hard guarantee of browser process memory usage. The candidate does not generate simplified LOD meshes and has not been tested for compatibility with Unity, Unreal, Blender, or Beyond Horizon.
