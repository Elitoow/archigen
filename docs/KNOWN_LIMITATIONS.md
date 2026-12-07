# Known limitations — v0.1.0-experimental candidate

- The generated models are exterior blockouts. There are no room interiors, complete door/window assemblies, construction-level wall junctions, structural calculations, BIM data, building-code checks, accessibility checks, site context, or real-building validation.
- Roof surfaces intentionally remain open sheet meshes. Roof edge/ridge geometry is checked for continuity and winding but is not a weather-tight assembly or a proof of whole-model manifoldness.
- No geometry simplification, mesh LOD, UV atlas, texture generation, or texture maps are provided. Material roles are color-only.
- The geometry complexity estimate is conservative and parameter-based. `typedBufferBytes` estimates CPU typed-array storage; it is not browser/GPU memory telemetry or a guarantee that a device has enough memory.
- Variant layouts intentionally vary facade composition and seed while holding principal dimensions, storeys and storey height constant. The gallery is capped at four actual generated variants.
- Six representative GLBs were checked with an independent reader and Khronos glTF Validator `2.0.0-dev.3.10`. Validator output: zero errors, zero warnings, 315 informational messages total; UV data without texture maps contributes informational messages.
- The minified Vite entry bundle is approximately 593 KiB (about 151 KiB gzip) and triggers Vite's 500 KiB advisory. The notice is retained; bundle optimization was not prioritized without a demonstrated runtime problem.
- Local validation was on Windows with Node.js 26.13.0, npm 11.20.0, and Chromium through Playwright 1.65.2. The Linux CI job is prepared but has not been run. No Unity, Unreal, Blender, or Beyond Horizon import was tested.
- Workflow YAML is prepared, with Actions pinned by full verified commit SHA. GitHub CI, GitHub Pages configuration and deployment have not been run remotely.
- MIT is limited to the owner-authorized project code and synthetic resources with established provenance. Historical Studio/Core/Realism code and assets are not included.
