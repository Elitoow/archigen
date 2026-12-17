# Provenance and reuse boundary

## Historical review

Architecture Studio P11, Architecture Core P0.9, Architecture P0.7/P0.8, Architecture Realism Lab P0.6-D references, and ARCH-CONTRACT01 were reviewed as read-only references. Their existing records describe historical source trees and assets with redistribution terms that were not established for this candidate. No historic code, models, textures, shaders, or proprietary assets were copied into this project.

ARCH-CONTRACT01 is treated as a synthetic contract-test reference only. Its historical result does not establish compatibility with Architecture Studio, Architecture Core, or any proprietary export pipeline.

The procedural geometry, schema, viewer, UI and tests in this folder are an independent implementation created with AI assistance under the project owner's direction. There is no claim that this is recovered historical source or that it is equivalent to earlier Architecture tools.

## Included third-party software

Three.js is the bundled runtime renderer and GLB exporter, under the MIT license. Vite is a development/build dependency, under MIT. Playwright and its browser automation packages are test-only development dependencies, under Apache-2.0 and associated package licenses. See `THIRD_PARTY_NOTICES.md` and the exact package lock for versions. The browser downloads Chromium separately when the user runs `npx playwright install chromium`; Chromium is not bundled into the candidate.

No third-party building models, textures, logos, fonts, remote APIs, or analytics are included. System font stacks are used; no font is fetched at runtime.

## Current rights status

The owner confirmed development under their direction and authorized redistribution of the project-owned code, presets, procedural models, and synthetic resources whose provenance is established. MIT applies only to those ArchiGen-owned materials, as shown in the root `LICENSE`. Third-party dependencies retain their own terms and notices. The public candidate excludes all historical Architecture Studio/Core/Realism materials and unapproved assets. The repository and static distribution contain the ArchiGen MIT text plus the Three.js notice/license. This remains an experimental release candidate; remote CI, GitHub Pages, and external-engine integration have not been validated.

## Project History

- **Public release:** repository created 2026-12-07.
- **Lineage:** Earlier private versions and studies (Architecture Studio P0.6-P0.8) exist; this public browser edition is an independent implementation and did not reuse them. Original dates are not verified.
- **Last verified push:** 2026-12-16. Status: experimental.
- **Development and AI assistance:** Most code was generated with AI coding assistants (including Codex, ChatGPT and Claude) under the owner's direction; some parts were written by the owner. Line-by-line authorship is not claimed. Owner's contribution: requirements, technical direction, domain knowledge, testing, quality evaluation, integration and decisions.
- **Limits:** Experimental; limitations and negative results are kept in the docs.
