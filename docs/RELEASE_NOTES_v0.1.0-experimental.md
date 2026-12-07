# ArchiGen v0.1.0 — Experimental Release

ArchiGen is a browser-based procedural building generation, visualization, and geometry toolkit for game development.

## Included

- Six deterministic synthetic building forms across residential, commercial, and vertical families.
- Flat, shed, gable, and hip roof geometry with pitch and eave parameters.
- Parametric facades, genuine wall gaps for openings, editable material colors, and seed-based repeatability.
- Local WebGL preview, front/top/wireframe views, project JSON import/save, GLB export, geometry reports, and a bounded variant gallery.

## Validation

Local Windows validation from the release candidate: 36 Node tests and four Chromium flows passed; static build passed; six synthetic GLBs passed Khronos Validator with zero errors and zero warnings; full and production-only npm audits reported zero vulnerabilities. The build warns that the main minified JavaScript chunk exceeds 500 kB. CI Windows/Linux and manual GitHub Pages workflows are prepared but have not run remotely.

## Limits

Exterior blockout geometry only. No interiors, structural/BIM/building-code validation, construction drawings, LOD simplification, or verified game-engine integration. Some roof sheets and opening reveals are intentionally open surfaces. See `docs/KNOWN_LIMITATIONS.md`.

## License

MIT applies only to ArchiGen-owned code and authorized synthetic resources with established provenance. Third-party software retains its own license terms and notices in `THIRD_PARTY_NOTICES.md`.
