# 03 — Technical & Component Architecture
## KEYCRAFT // Studio (Svelte 5 Runes + Procedural Three.js WebGL2 + Web Audio API)

---

## 1. Tech Stack

- **Framework:** Svelte 5 (strict Runes API: `$state`, `$derived`, `$effect`, `$props`)
- **Build Tool & Language:** Vite 6 + TypeScript 5 (strict mode, `svelte-check`)
- **3D Graphics Engine:** Procedural Three.js (`three@0.187.0`, `@types/three` — **zero** external `.glb`/`.gltf` models or `.hdr` files; all meshes, normal maps, roughness maps, keycap legends, PCB traces, and PMREM studio lighting are procedurally generated on the fly)
- **Styling:** Vanilla Modern CSS (CSS Custom Properties, Grid/Flexbox, zero runtime CSS frameworks, zero `backdrop-filter` stalls over WebGL)
- **Audio Engine:** Pure Browser Web Audio API (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`, reusable noise buffer, `AnalyserNode` — zero `.mp3`/`.wav` assets)
- **Visualizers & Icons:** Auto-sleeping HTML5 2D Canvas (EQ & acoustic halo waveform) + inline monoline SVG icons & switch cross-section
- **Persistence:** `window.localStorage` (saved custom builds + `ID`/`EN` language preference) + URL query deep-links (`?cam=studio|typing|detail`, `?explode=1`, `?sound=1`, `?lang=en|id`)

---

## 2. Verified Directory Structure

```text
WEB 3D/
├── index.html
├── package.json
├── README.md
├── svelte.config.js
├── tsconfig.json
├── vite.config.ts
├── docs/
│   ├── 01-PRD.md
│   ├── 02-UI-UX-SPEC.md
│   ├── 03-ARCHITECTURE.md
│   ├── 04-IMPLEMENTATION-PLAN.md
│   └── media/                              # Live WebGL screenshots embedded in README.md
└── src/
    ├── main.ts
    ├── App.svelte                          # Root viewport shell + global physical typing & hotkey router
    ├── styles/
    │   ├── tokens.css                      # Matte dark studio design tokens & typography
    │   └── reset.css                       # Clean browser reset + focus-visible accessibility
    └── lib/
        ├── data/
        │   ├── layout65.ts                 # Exact 68-key 65% Compact matrix (5 rows × 16.0u exact)
        │   ├── catalog.ts                  # 4 Switches, 4 Keycap Themes, 4 Plates, 4 Cases & BOM pricing
        │   └── syllabusSpec.ts             # 12 UI/UX HCI syllabus topics (ID & EN + DOM spotlight targets)
        ├── i18n/
        │   └── translations.ts             # Complete bilingual dictionary (ID / EN)
        ├── state/
        │   └── studio.svelte.ts            # Central Svelte 5 Runes reactive store + localStorage + URL query sync
        ├── audio/
        │   └── soundEngine.ts              # Zero-asset Web Audio API synthesizer + AnalyserNode telemetry
        ├── three/
        │   ├── textures.ts                 # Sobel heightfield->NormalMap, walnut wood, wool felt, PBT grain, PCB & PMREM studio env
        │   ├── keyboardMesh.ts             # Sculpted Cherry frustum keycaps, 8.8° unibody CNC wedge, 5-layer diagonal Explode 3D & coiled aviator cable
        │   └── scene.ts                    # Single-pass WebGL2 MSAA renderer, demand-driven loop, studio props & 3 static camera presets
        └── components/
            ├── TopBar.svelte               # Floating mode pill (Workbench | Explode 3D | Sound Lab), ID/EN, Presets, Spec, Rail toggle
            ├── CenterStage.svelte          # Full-bleed WebGL host, edge vignette & 5-layer bilingual spec callouts + SVG leader lines
            ├── workbench/
            │   ├── StudioInspectorRail.svelte # 4-module right hardware rail (Switch SVG, Keycaps, Plate/Case, Auto-Sleep EQ Lab)
            │   └── BottomDock.svelte       # Floating bottom build identity, camera presets, Explode/Reset & Summary CTA
            ├── overlays/
            │   ├── StageAcousticHalo.svelte # Sound Lab floating waveform arc, peak dB & live-WPM typing test strip
            │   ├── KeyContextMenu.svelte   # Right-click 3D raycast per-keycap accent swatch & switch inspector
            │   ├── PresetsPopover.svelte   # Save/Load/Delete localStorage custom configurations
            │   ├── SummarySheet.svelte     # Slide-over itemized BOM breakdown, copy spec & simulated studio reservation
            │   └── SpecInspector.svelte    # 12-topic HCI/UI-UX modal + live SVG-mask Flex Spotlight overlay
            └── ui/
                └── Icons.svelte            # Monoline SVG icon library
```

---

## 3. Exact 65% Compact (68-Key, 16.0u) Matrix

Every row sums to **exactly `16.0u`** across **68 physical keys** (`UNIT = 1.9`, inner matrix `30.40 × 9.50`):

| Row | Keys (`width` in `u`) | Count | Total |
| :--- | :--- | :---: | :---: |
| **Row 0** | `Esc`(1), `1`–`0`(10×1), `-`(1), `=`(1), `Bksp`(2), `Del`(1) | 15 | `16.0u` |
| **Row 1** | `Tab`(1.5), `Q`–`P`(10×1), `[`(1), `]`(1), `\`(1.5), `PgUp`(1) | 15 | `16.0u` |
| **Row 2** | `Caps`(1.75), `A`–`L`(9×1), `;`(1), `'`(1), `Enter`(2.25), `PgDn`(1) | 14 | `16.0u` |
| **Row 3** | `LShift`(2.25), `Z`–`M`(7×1), `,`(1), `.`(1), `/`(1), `RShift`(1.75), `↑`(1), `End`(1) | 14 | `16.0u` |
| **Row 4** | `Ctrl`(1.25), `Win`(1.25), `Alt`(1.25), `Space`(6.25), `RAlt`(1), `Fn`(1), `RCtrl`(1), `←`(1), `↓`(1), `→`(1) | 10 | `16.0u` |

---

## 4. Single-Pass Native WebGL2 Performance Architecture (`src/lib/three/`)

Designed for silky 60–120fps interactivity even on integrated laptop GPUs (`index.js` ~`198 kB` / `67.5 kB` gzip):

1. **Single-Pass Native MSAA Rendering:** Renders directly via `THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })` with `ACESFilmicToneMapping` (`exposure: 0.98`) and capped `dpr <= 1.5` — zero `EffectComposer`, `GTAOPass`, `UnrealBloomPass`, or `RectAreaLight` shader bottlenecks.
2. **Demand-Driven Render Loop (`0%` Idle GPU):** `requestAnimationFrame` automatically sleeps whenever camera transitions, Explode 3D animations, lighting fades, and key-travel springs have settled.
3. **Static Shadow Map Caching:** `renderer.shadowMap.autoUpdate = false` with `1024×1024` `PCFSoftShadowMap`. Shadows bake once on mount and refresh ONLY during `Explode 3D` layer movement — never during rapid typing.
4. **Frozen Static Studio Matrices:** All static furniture and studio props (plaster back wall, seamless hand-oiled walnut tabletop, stitched charcoal merino felt deskmat, architect desk lamp, nearfield studio monitor pair, 3×3 macro-pad tester, ESD tweezers, wire keycap puller, and wireless mouse) run `freezeStaticSubtree()` (`matrixAutoUpdate = false`) with mathematically verified zero-collision clearances.
5. **Procedural PBR Texture Synthesis (`textures.ts`):**
   - Custom 3×3 Sobel heightfield-to-tangent-space `NormalMap` generator.
   - Seamless periodic walnut wood (`1024×512`), pressed charcoal wool felt (`512×512`, 14,000 rasterized fibers), bead-blasted anodized aluminum, micro-grain PBT, braided Techflex cable normal map, Poron acoustic foam, and `1024×320` Hot-Swap PCB texture (gold traces, STM32 MCU, 68 sockets, `KEYCRAFT REV 2.4`).
   - Enclosed warm-neutral studio room `PMREMGenerator` environment so anodized CNC aluminum and brushed chrome GX16 aviator reflect natural studio bounce light on every facet.
6. **Sculpted Cherry Frustum Keycaps & 8.8° Unibody CNC Wedge (`keyboardMesh.ts`):**
   - Outward-wound 9-ring custom `BufferGeometry` per `(width, row, isSpace)` cached across keys: tight `0.042` base hairline seam (`~0.42mm`), bold asymmetric trapezoidal taper (`topW = bottomW - 0.43`, `topD = bottomD - 0.48`, `topZShift = -0.10`), uniform normal-inset shoulder fillet (`0.072`), and continuous cylindrical saddle scoop across the top shoulder lip (convex arch on Spacebar).
   - True `8.8°` tapered CNC wedge unibody housing with rear riser foot, front silicone bumpons, recessed matte Poron acoustic foam cavity, 6 brass gasket mounting standoffs, and a flat-seated 28-turn coiled Techflex cable with two-part chrome GX16 aviator connector.
7. **Bold 5-Layer Diagonal Explode 3D (`EXPLODED_WORLD_OFFSETS`):**
   - World-space diagonal cascade (`+5.4` right, `+4.2` up, `-3.4` back per layer) converted via `worldOffsetToKbLocal()` against the `8.8°` typing tilt so `05 CNC Case` glides flush along the felt deskmat (`worldY = 0.000`, zero desk penetration) while `04 Hot-Swap PCB`, `03 Switch Plate`, `02 Multi-Part MX Switches` (`5× InstancedMesh`: gold pins, lower housing, smoked top housing, and colored cross-stems), and `01 Sculpted Keycaps` separate with zero overlap, framed by 4 diagonal dashed brass CAD guide rails.

---

## 5. Zero-Asset Web Audio API Engine (`src/lib/audio/soundEngine.ts`)

Lazy-initialized on first user interaction (`keydown` or pointer click) using a pre-allocated shared noise buffer (zero per-keystroke GC pressure):
- **4 Switch DSP Profiles:** `creamy-linear` (`62g`), `deep-thock` (`58g`), `crisp-clicky` (`55g` dual clickbar transient), `muted-silent` (`50g` silicone-damped).
- **4 Plate Resonance Modifiers:** `brass` (`2100 Hz` subtle ping), `polycarbonate` (warm low-end boost), `fr4` (balanced), `aluminum` (tight crisp decay).
- **Stabilizer Physics & Organic Jitter:** `2u+` keys (`Space`, `Enter`, `Backspace`, `LShift`) pitch-shift down `0.78×` with optional `Stabilizer Thock Boost`; every stroke applies subtle pitch/gain variance plus a crisp upstroke return tick on `keyup`.
- **Live AnalyserNode Telemetry:** Feeds both the right-rail auto-sleeping EQ bars (`StudioInspectorRail.svelte`) and the `StageAcousticHalo.svelte` live waveform arc + peak dB meter.
