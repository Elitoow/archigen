# Third-party notices

The ArchiGen-owned code and synthetic resources with verified provenance are licensed under MIT; see the repository `LICENSE`. Third-party packages listed below remain under their own licenses. This notice is provided for attribution and does not change those terms.

## Runtime dependency

| Package | Version | License | Use |
|---|---:|---|---|
| three | 0.187.0 | MIT | Local WebGL rendering, OrbitControls, and GLTFExporter addon |

Three.js upstream license: <https://github.com/mrdoob/three.js/blob/dev/LICENSE>.

The complete MIT license text shipped with Three.js 0.187.0 is redistributed as `public/licenses/three-MIT.txt` and appears in the static distribution at `licenses/three-MIT.txt`. It applies to Three.js, not to the ArchiGen project code. ArchiGen's own MIT text is in the repository root and as `public/LICENSE` in the static distribution.

## Build and test dependencies

| Package | Version | License |
|---|---:|---|
| vite | 8.4.1 | MIT |
| @playwright/test | 1.65.2 | Apache-2.0 |
| playwright | 1.65.2 | Apache-2.0 |
| playwright-core | 1.65.2 | Apache-2.0 |
| gltf-validator | 2.0.0-dev.3.10 | Apache-2.0 |
| rolldown | 1.3.4 | MIT |
| @rolldown/binding-win32-x64-msvc | 1.3.4 | MIT |
| @rolldown/binding-* optional platform packages | 1.3.4 | MIT |
| @rolldown/pluginutils | 1.1.1 | MIT |
| @oxc-project/types | 0.160.0 | MIT |
| detect-libc | 2.1.2 | Apache-2.0 |
| fdir | 6.5.0 | MIT |
| lightningcss | 1.33.0 | MPL-2.0 |
| lightningcss-win32-x64-msvc | 1.33.0 | MPL-2.0 |
| lightningcss-* optional platform packages | 1.33.0 | MPL-2.0 |
| fsevents | 2.3.3 | MIT |
| nanoid | 3.3.20 | MIT |
| napi-windows-process-start-time | 0.1.0 | MIT |
| picocolors | 1.1.1 | ISC |
| picomatch | 4.0.7 | MIT |
| postcss | 8.5.34 | MIT |
| source-map-js | 1.3.0 | BSD-3-Clause |
| tinyglobby | 0.2.17 | MIT |

Exact dependency resolutions are recorded in `package-lock.json`. License identifiers were read from the installed package metadata. No package source is copied into the application source tree. The test browser is installed separately by Playwright and is not distributed with this candidate.

The Khronos Validator package is published from the official KhronosGroup/glTF-Validator project and is currently a prerelease. It is development-only; the app does not load it at runtime. The version and validation result are recorded in the test evidence.

No third-party building models, textures, logos, fonts, or remote assets are included. The example GLBs are generated from synthetic project JSON by this implementation. No runtime uploads, analytics, or telemetry are used.
