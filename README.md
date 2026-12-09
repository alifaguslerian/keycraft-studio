<div align="center">

# KEYCRAFT // Studio

**Interactive Procedural 3D Mechanical Keyboard Configurator & Zero-Asset Web Audio Acoustic Lab**

*TYPE-65 Custom 65% Compact (68-Key, 16.0u) · Sculpted Cherry Frustum Keycaps · 8.8° Unibody CNC Wedge · 5-Layer Diagonal Explode 3D*

[![Svelte 5](https://img.shields.io/badge/Svelte_5-Runes-FF3E00?style=flat-square&logo=svelte&logoColor=white)](https://svelte.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-Procedural_WebGL2-181716?style=flat-square&logo=threedotjs&logoColor=D49B54)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Zero_Assets-D49B54?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

<br />

<img src="./docs/media/hero-studio.png" alt="KEYCRAFT Studio — 3D Mechanical Keyboard Workbench" width="100%" />

</div>

---

## Overview

**KEYCRAFT // Studio** is a browser-native 3D custom mechanical keyboard studio built with **Svelte 5 (Runes)**, **procedural Three.js WebGL2**, and the **native Web Audio API**.

Every visual and acoustic detail is synthesized **100% procedurally in code**—with **zero external `.glb`/`.gltf` 3D models, zero `.hdr` environment downloads, and zero `.mp3`/`.wav` audio samples**. From Sobel tangent-space normal maps for oiled American walnut and pressed merino wool felt to multi-part MX switches and real-time physical keystroke acoustics, the entire experience runs smoothly in a single-pass native MSAA viewport.

---

## Visual Showcase

### 5-Layer Diagonal Explode 3D (`Alt+E`)

Toggle **Explode 3D** to smoothly cascade all five physical hardware layers along a world-calibrated diagonal trajectory (`+5.4` right, `+4.2` up, `-3.4` back per layer) with zero overlap:

- **`01 KEYCAPS`** — 68 sculpted Cherry-profile frustum PBT keycaps (`1.5mm` double-shot legends, cylindrical saddle scoop, convex spacebar)
- **`02 SWITCHES`** — 68 multi-part instanced MX switches (gold contact pins, lower housing, smoked top housing, color-coded cross-stems)
- **`03 SWITCH PLATE`** — 68-cutout CNC plate with live Brass, Frosted Polycarbonate, Matte FR4, and Aluminum shaders
- **`04 HOT-SWAP PCB`** — 1.6mm FR4 board with gold copper traces, STM32 MCU, 5-pin sockets, USB-C header, and `KEYCRAFT REV 2.4` silkscreen
- **`05 CNC CASE`** — Single grounded `8.8°` unibody 6063 CNC wedge chassis with matte Poron acoustic foam and 6 brass gasket standoffs

<img src="./docs/media/explode-3d.png" alt="KEYCRAFT Studio — 5-Layer Diagonal Explode 3D with Engineering Spec Callouts" width="100%" />

---

### Curated 3-Angle Studio Camera & Live Sound Lab

Switch smoothly (`650ms` cubic ease-out, zero camera wobble) between three curated `32°` studio lens perspectives, or open **Sound Lab (`Alt+A`)** to test live keystroke acoustics and typing WPM directly over the 3D workbench.

<table>
  <tr>
    <td width="50%">
      <img src="./docs/media/typing-pov.png" alt="Symmetrical Typing Camera Preset" width="100%" />
      <p align="center"><strong>Typing POV</strong> — Symmetrical front-center perspective highlighting tight Cherry frustum bevels & double-shot legends</p>
    </td>
    <td width="50%">
      <img src="./docs/media/detail-pov.png" alt="Right 3/4 Detail Camera Preset" width="100%" />
      <p align="center"><strong>Detail POV</strong> — Right 3/4 studio angle showcasing the 8.8° CNC wedge silhouette, amber Enter & arrow cluster</p>
    </td>
  </tr>
</table>

<img src="./docs/media/sound-lab.png" alt="KEYCRAFT Studio — Live Web Audio Sound Lab & Acoustic Halo" width="100%" />

---

## Key Features

### 1. Procedural PBR 3D Studio Engine
- **Sculpted Cherry Frustum Keycaps:** Outward-wound 9-ring custom `BufferGeometry` with tight `0.42mm`-scale base seams, asymmetric trapezoidal inward taper, uniform normal-inset rounded shoulder fillets, cylindrical concave finger dishes, and R1–R4 row sculpting across an exact **68-key / 16.0u** layout.
- **Sobel PBR Material Synthesis:** Procedural 3×3 Sobel heightfield-to-normal-map pipeline generating seamless oiled walnut wood, 14,000-fiber pressed charcoal merino felt, bead-blasted anodized aluminum, micro-grain matte PBT, braided Techflex coiled cable + chrome GX16 aviator connector, and an enclosed warm-neutral PMREM studio room environment.
- **Zero-Collision Workbench Environment:** Articulated spring-arm architect desk lamp, nearfield studio monitor pair, 3×3 CNC switch tester macro-pad (8 textured keycaps + 1 exposed switch), ESD tweezers, wire keycap puller, and sculpted wireless mouse arranged with mathematically verified clearances.

### 2. Zero-Asset Web Audio API Synthesizer
- **4 Distinct Switch DSP Profiles:** `Creamy Linear (62g)`, `Deep Thock (58g)`, `Crisp Clicky (55g)` with dual clickbar transient, and `Muted Silent (50g)`.
- **4 Plate Resonance Modifiers:** `Brushed Brass`, `Frosted Polycarbonate`, `Matte Black FR4`, and `Silver Aluminum` modify live filter cutoff, decay, and harmonic ping in real time.
- **Mechanical Realism:** Stabilized key pitch-shifting (`Space`, `Enter`, `Backspace`, `LShift`) with toggleable *Stabilizer Thock Boost*, subtle organic pitch/gain variance per keystroke, upstroke return ticks on `keyup`, and real-time `AnalyserNode` EQ + peak dB visualization.

### 3. Real-Time Hardware Configurator & UX Craft
- **Live Physical & 3D Raycast Typing:** Press any physical key on your keyboard—or click any 3D keycap directly—for instant `3.4mm` physical key travel and synchronized Web Audio feedback.
- **Per-Keycap 3D Right-Click Menu:** Right-click any of the 68 3D keycaps to apply individual artisan accent colors (6 curated swatches), reset a single key, inspect its mounted switch, or test its acoustic signature.
- **Bill of Materials & Local Presets:** Live itemized BOM pricing (`Base Kit + Switches + Keycaps + Plate + Case + Custom Accents`), one-click spec clipboard copy, simulated reservation flow, and `localStorage` preset save/load/delete.
- **Bilingual (`ID / EN`) & 12-Topic UI/UX Spec Inspector (`?`):** Instant Indonesian/English translation across 100% of UI surfaces plus an interactive dual-mode HCI/UI-UX Spec Modal and **Flex Spotlight** DOM cutout walkthrough.

---

## Performance Architecture

Built to stay cool and fluid at **60–120fps** even on integrated laptop GPUs:

| Optimization | Implementation |
| :--- | :--- |
| **Single-Pass Native WebGL2 MSAA** | Direct `WebGLRenderer({ antialias: true })` + `ACESFilmicToneMapping` (`dpr <= 1.5`) — zero `EffectComposer`, `GTAOPass`, or `UnrealBloomPass` overhead |
| **Demand-Driven Render Loop** | `requestAnimationFrame` sleeps automatically at **0% idle GPU** once transitions and key-return springs settle |
| **Static Shadow Map Caching** | `1024×1024` `PCFSoftShadowMap` (`autoUpdate = false`), refreshed only during `Explode 3D` elevation — never during rapid typing |
| **Frozen Static Scene Graph** | Static desk architecture and studio props freeze world matrices once at startup (`matrixAutoUpdate = false`) |
| **Auto-Sleeping 2D Canvases** | Both right-rail EQ bars and Sound Lab waveform sleep cleanly when audio is idle, with zero `backdrop-filter` compositor stalls over WebGL |
| **Compact Production Bundle** | App bundle `~198 kB` (`~67.5 kB` gzip) + isolated `three` vendor chunk |

---

## Controls, Shortcuts & URL Deep-Links

Global keyboard shortcuts automatically pause whenever an `<input>` or `<textarea>` has focus:

| Action | Shortcut / Interaction |
| :--- | :--- |
| **Type & Hear Live Acoustics** | Any of the 68 physical keys or left-click any 3D keycap |
| **Customize Single Keycap Accent** | Right-click any 3D keycap |
| **Toggle 5-Layer Explode 3D** | `Alt + E` |
| **Toggle Sound Lab (Acoustic Halo)** | `Alt + A` |
| **Collapse / Expand Inspector Rail** | `Alt + H` |
| **Switch Language (`ID / EN`)** | `Alt + L` |
| **Close Active Overlay / Modal** | `Escape` |

**URL Query Parameters:**
- `?cam=studio` | `?cam=typing` | `?cam=detail` — Open directly in a curated studio camera angle
- `?explode=1` — Launch directly in 5-Layer Diagonal Explode 3D mode
- `?sound=1` — Launch with the Sound Lab Acoustic Halo active
- `?lang=en` | `?lang=id` — Override initial interface language

---

## Project Structure

```text
src/
├── App.svelte                              # Root 100vw×100vh shell & global keyboard/hotkey router
├── styles/                                 # Design tokens (tokens.css) & base reset (reset.css)
└── lib/
    ├── three/
    │   ├── scene.ts                        # Single-pass WebGL2 renderer, demand loop, lighting, props & 3 camera presets
    │   ├── keyboardMesh.ts                 # Cherry frustum keycaps, 8.8° CNC wedge, 5-layer Explode 3D & coiled cable
    │   └── textures.ts                     # Sobel PBR normal/roughness maps, legends, PCB texture & PMREM studio room
    ├── audio/
    │   └── soundEngine.ts                  # Zero-asset Web Audio API synthesizer + AnalyserNode telemetry
    ├── state/
    │   └── studio.svelte.ts                # Central Svelte 5 Runes reactive store + BOM pricing + localStorage
    ├── data/
    │   ├── layout65.ts                     # Verified 68-key 65% Compact matrix (5 rows × 16.0u exact)
    │   ├── catalog.ts                      # Switches, keycap themes, plates, case finishes & accent swatches
    │   └── syllabusSpec.ts                 # 12 bilingual HCI / UI-UX syllabus topics with DOM spotlight targets
    ├── i18n/
    │   └── translations.ts                 # Complete ID / EN dictionary
    └── components/
        ├── TopBar.svelte                   # Floating studio mode pill & global controls
        ├── CenterStage.svelte              # Full-bleed WebGL stage + 5-layer bilingual spec callouts & SVG leaders
        ├── workbench/
        │   ├── StudioInspectorRail.svelte  # 4-module hardware configurator rail + live SVG switch & auto-sleep EQ
        │   └── BottomDock.svelte           # Floating build identity, camera presets, Explode/Reset & Summary CTA
        └── overlays/
            ├── StageAcousticHalo.svelte    # Sound Lab waveform arc, peak dB & live-WPM typing strip
            ├── KeyContextMenu.svelte       # Per-keycap 3D raycast accent swatch popover
            ├── PresetsPopover.svelte       # LocalStorage preset save/load/delete
            ├── SummarySheet.svelte         # Slide-over itemized BOM & spec export
            └── SpecInspector.svelte        # 12-topic modal & interactive Flex Spotlight mask
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+` (with `npm`)

### Installation & Development

```bash
# Install dependencies
npm install

# Start local development server (Vite)
npm run dev
```

### Verification & Production Build

```bash
# Run strict TypeScript & Svelte 5 diagnostics
npm run check

# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Documentation

Detailed engineering and design specifications live in [`docs/`](./docs):

- [`docs/01-PRD.md`](./docs/01-PRD.md) — Product Requirements & Vision
- [`docs/02-UI-UX-SPEC.md`](./docs/02-UI-UX-SPEC.md) — Studio Visual System, Window Typology & Interaction Matrix
- [`docs/03-ARCHITECTURE.md`](./docs/03-ARCHITECTURE.md) — Procedural WebGL2 Rendering Pipeline, State Schema & Web Audio DSP
- [`docs/04-IMPLEMENTATION-PLAN.md`](./docs/04-IMPLEMENTATION-PLAN.md) — Phased Engineering Roadmap
