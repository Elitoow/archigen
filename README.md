# ArchiGen — EP-06.3 recovery study

![P0.7 Procedural LOD0-LOD3](media/archigen/P07_LOD_existing_EP024.png)

![P0.7 Procedural Workshop](media/archigen/P07_workshop_existing_EP024.png)

![EP-06.3 Controlled 4-Way Comparison](media/archigen/controlled_comparison_board.jpg)

This page summarizes a historical recovery and comparison of procedural architecture work. It distinguishes the P0.7 procedural baseline, the P0.8.2 Golden Sample and the P0.8.3 modular assembly. They are related records, not interchangeable outputs from one generator.

The public ArchiGen browser repository is a separate, independent implementation in JavaScript and Three.js. It is no longer the main presentation on this repository’s landing page and is not evidence of the historical Blender systems described here. Its source and license records remain intact in the repository.

## Findings recorded in EP-06.3

- **P0.7 / EP-02.4:** three recorded GLBs at 7,176, 4,486 and 4,548 triangles.
- **P0.8.2 Golden Sample:** the corresponding GLB report lists 91,968 triangles, 16 materials and 104,662,464 bytes. This is a detailed reference model, not a procedural generator result.
- **P0.8.3 modular assembly:** the full modular LOD0 report lists 5,532 triangles, 40 meshes and 25 materials. A separate compact export at 1,840 triangles was the one used in the controlled comparison.
- **Comparison:** four Blender renders at 1280 × 720 used a shared camera and scene setup. The report selected P0.8.2 as the art reference, retained P0.7 as the procedural baseline, and treated P0.8.3 as a distinct component route.

The comparison was visual, not a performance benchmark. P0.7 and P0.8.3 use different geometry and component contracts; an adapter would be needed to connect them. Some P0.8.3 sockets were inferred from bounds. No Beyond Horizon or Unity integration is established.

## Role and limitations

Elito Pavi directed the recovery scope and reference decision, compared the documented generations and prepared the viability record. Historical files were inspected read-only. The available records do not justify claiming authorship of every historical code line or model.

This experimental work is not BIM-compliant, structurally validated, construction-ready or certified. The gallery includes two existing P0.7 renders authorized by the owner. Their surface maps are the CC0 1.0 materials documented in [media credits](docs/MEDIA_CREDITS.md). This repository does not distribute the model GLBs, texture files, generator source or private evidence handoff. P0.8.2/P0.8.3 imagery remains omitted because scene context has not been cleared for distribution.

Development used AI assistance under owner direction. The public browser toolkit is also an AI-assisted independent implementation; that fact does not make it equivalent to the historical systems.

## Project History

- **Public release:** repository created 2026-12-07.
- **Lineage:** Earlier private versions and studies (Architecture Studio P0.6-P0.8) exist; this public browser edition is an independent implementation and did not reuse them. Original dates are not verified.
- **Last verified push:** 2026-12-16. Status: experimental.
- **Development and AI assistance:** Most code was generated with AI coding assistants (including Codex, ChatGPT and Claude) under the owner's direction; some parts were written by the owner. Line-by-line authorship is not claimed. Owner's contribution: requirements, technical direction, domain knowledge, testing, quality evaluation, integration and decisions.
- **Limits:** Experimental; limitations and negative results are kept in the docs.

## Links

- [Independent browser toolkit repository](https://github.com/Elitoow/archigen)
- [Elito Pavi’s professional portfolio](https://elitoow.github.io/beyond-systems-portfolio/)
- [Existing repository provenance and license notes](docs/PROVENANCE.md)
- [Gallery image and CC0 material credits](docs/MEDIA_CREDITS.md)

The GitHub Pages deployment workflow is manual. It stages only this case-study page, its stylesheet and the two selected captures.
