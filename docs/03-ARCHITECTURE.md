# 03 — Technical & Component Architecture
## KEYCRAFT // Studio (Svelte 5 Runes + Vite + Modern CSS)

---

## 1. Tech Stack

- **Framework:** Svelte 5 (Runes API: `$state`, `$derived`, `$effect`, `$props`)
- **Build Tool:** Vite + TypeScript (strict mode)
- **3D Engine:** Procedural Three.js (`three`, `@types/three` — zero external `.glb`/`.gltf` or HDRI downloads; procedural `CanvasTexture`, `ExtrudeGeometry`, custom Cherry-profile `BufferGeometry`, `TubeGeometry`, `PMREMGenerator` softbox env)
- **Styling:** Vanilla Modern CSS (CSS Custom Properties, Grid/Flexbox — zero heavy runtime CSS frameworks)
- **Audio Engine:** Native Browser Web Audio API (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`, `BufferSource`, `AnalyserNode`)
- **Graphics & Visualizers:** Precision Inline SVG (PCB traces, switch cross-sections, coiled cable, monoline icons) + HTML5 2D Canvas (live acoustic waveform)
- **Persistence:** `window.localStorage` (saved custom keyboard presets & language preference)

---

## 2. Project Directory Structure

```text
keycraft-studio/
├── index.html
├── package.json
├── svelte.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.ts
    ├── App.svelte                          # Root layout shell + global keyboard/shortcut listener
    ├── styles/
    │   ├── tokens.css                      # Matte dark studio design tokens & typography
    │   ├── reset.css                       # Clean browser reset + focus-visible accessibility
    │   └── keyboard-3d.css                 # 2.5D perspective, 5-layer explode & key-travel CSS
    └── lib/
        ├── data/
        │   ├── layout65.ts                 # Exact 68-key 65% Compact geometry matrix (16.0u width)
        │   ├── catalog.ts                  # Switches, Keycap Themes, Plates, Cases & BOM pricing
        │   └── syllabusSpec.ts             # 12 UI/UX course topics (ID & EN + DOM spotlight selectors)
        ├── i18n/
        │   └── translations.ts             # Complete bilingual dictionary (ID / EN) + helper
        ├── state/
        │   └── studio.svelte.ts            # Central Svelte 5 Runes reactive store + localStorage
        ├── audio/
        │   └── soundEngine.ts              # Zero-asset Web Audio API synthesizer + AnalyserNode
        ├── three/
        │   ├── textures.ts                 # Procedural walnut wood, felt grain, keycap legends & PMREM studio env
        │   ├── keyboardMesh.ts             # Procedural 68-key 16.0u Cherry-profile 3D keyboard & coiled aviator cable
        │   └── scene.ts                    # Three.js renderer, studio lighting, 3 curated camera presets & mouse parallax
        └── components/
            ├── TopBar.svelte               # 48px Industrial Top Bar + Live Telemetry + Controls
            ├── CenterStage.svelte          # Full-viewport WebGL 3D studio stage + KIRI/TENGAH/KANAN camera pill
            ├── keyboard/
            │   ├── Keyboard25D.svelte      # 5-Layer CSS 3D orchestrator + layer callout pins
            │   ├── KeycapsLayer.svelte     # Layer 5: 68 sculpted tactile keycaps
            │   ├── SwitchesLayer.svelte    # Layer 4: 68 color-coded switch housings & stems
            │   ├── PlateLayer.svelte       # Layer 3: Material-shaded switch plate with cutouts
            │   ├── PcbLayer.svelte         # Layer 2: Precision SVG hot-swap PCB + copper traces
            │   └── CaseLayer.svelte        # Layer 1: CNC chamfered case + acoustic foam bed
            ├── workbench/
            │   ├── BottomWorkbench.svelte  # Collapsible bottom drawer ([Alt+H]) + 4 tab header
            │   ├── TabSwitches.svelte      # 01 Switches radio cards
            │   ├── TabKeycaps.svelte       # 02 Keycap themes, legend style & reset accents
            │   ├── TabPlateCase.svelte     # 03 Plate material & Case finish selectors
            │   └── TabSoundLab.svelte      # 04 Volume, tilt, stabilizer boost & mini typing test
            ├── overlays/
            │   ├── AcousticHud.svelte      # Draggable floating Canvas waveform & dB meter
            │   ├── KeyContextMenu.svelte   # Right-click per-keycap accent & switch inspector
            │   ├── PresetsPopover.svelte   # Save/Load/Delete localStorage custom builds
            │   ├── SummarySheet.svelte     # Slide-over BOM pricing & simulated checkout
            │   └── SpecInspector.svelte    # Flex UI/UX Spec Modal + Live DOM Spotlight overlay
            └── ui/
                └── Icons.svelte            # Clean monoline SVG icon set
```

---

## 3. Exact 65% Compact (68-Key, 16.0u) Geometry Matrix

Every row MUST sum to **exactly `16.0u`** (standard 65% width) across **68 total keys** so all 5 hardware layers align with surgical precision.

| Row | Keys (`label` / `width` in `u`) | Key Count | Total Width |
| :--- | :--- | :---: | :---: |
| **Row 0** | `Esc`(1), `1`(1), `2`(1), `3`(1), `4`(1), `5`(1), `6`(1), `7`(1), `8`(1), `9`(1), `0`(1), `-`(1), `=`(1), `Bksp`(2), `Del`(1) | 15 | `16.0u` |
| **Row 1** | `Tab`(1.5), `Q`(1), `W`(1), `E`(1), `R`(1), `T`(1), `Y`(1), `U`(1), `I`(1), `O`(1), `P`(1), `[`(1), `]`(1), `\`(1.5), `PgUp`(1) | 15 | `16.0u` |
| **Row 2** | `Caps`(1.75), `A`(1), `S`(1), `D`(1), `F`(1), `G`(1), `H`(1), `J`(1), `K`(1), `L`(1), `;`(1), `'`(1), `Enter`(2.25), `PgDn`(1) | 14 | `16.0u` |
| **Row 3** | `LShift`(2.25), `Z`(1), `X`(1), `C`(1), `V`(1), `B`(1), `N`(1), `M`(1), `,`(1), `.`(1), `/`(1), `RShift`(1.75), `↑`(1), `End`(1) | 14 | `16.0u` |
| **Row 4** | `Ctrl`(1.25), `Win`(1.25), `Alt`(1.25), `Space`(6.25), `RAlt`(1), `Fn`(1), `RCtrl`(1), `←`(1), `↓`(1), `→`(1) | 10 | `16.0u` |

**Verified Totals:** `15 + 15 + 14 + 14 + 10 = 68 keys` | All 5 rows = **`16.0u` exact**.

```ts
// src/lib/data/layout65.ts
export type KeyRole = 'alpha' | 'mod' | 'accent' | 'space';

export interface KeyDef {
  code: string;        // Matches KeyboardEvent.code (e.g., 'KeyA', 'Escape', 'Space')
  label: string;       // Primary legend
  subLabel?: string;   // Secondary legend (e.g., '!' above '1')
  width: number;       // Width in standard key units (1u = ~48px responsive via CSS var --u)
  row: 0 | 1 | 2 | 3 | 4;
  role: KeyRole;
  stabilized?: boolean; // True for width >= 2u (Bksp, Enter, LShift, Space) -> deeper acoustic profile
}
```

---

## 4. Central Reactive State Schema (Svelte 5 Runes)

```ts
// src/lib/state/studio.svelte.ts
export type Lang = 'id' | 'en';
export type SwitchId = 'creamy-linear' | 'deep-thock' | 'crisp-clicky' | 'muted-silent';
export type KeycapThemeId = 'braun-sand' | 'obsidian-amber' | 'nordic-slate' | 'botanical-cream';
export type LegendStyle = 'classic' | 'minimal' | 'blank';
export type PlateId = 'brass' | 'polycarbonate' | 'fr4' | 'aluminum';
export type CaseFinishId = 'anodized-obsidian' | 'raw-titanium' | 'warm-chalk' | 'olive-drab';
export type WorkbenchTab = 'switches' | 'keycaps' | 'plate-case' | 'sound-lab';
export type SpecMode = 'closed' | 'modal' | 'spotlight';

export interface SavedPreset {
  id: string;
  name: string;
  createdAt: string;
  switchType: SwitchId;
  keycapTheme: KeycapThemeId;
  legendStyle: LegendStyle;
  plateMaterial: PlateId;
  caseFinish: CaseFinishId;
  customKeyAccents: Record<string, string>;
}

export interface StudioState {
  lang: Lang;
  switchType: SwitchId;
  keycapTheme: KeycapThemeId;
  legendStyle: LegendStyle;
  plateMaterial: PlateId;
  caseFinish: CaseFinishId;
  customKeyAccents: Record<string, string>; // key: KeyboardEvent.code -> hex color

  // Live Hardware & Camera State
  activeKeys: Set<string>;
  isExploded: boolean;
  stageTilt: number;                        // 0..24 deg in Typing Mode (default 14)
  deskLampAmbience: boolean;

  // Audio State
  volume: number;                           // 0.0..1.0 (default 0.78)
  isMuted: boolean;
  stabilizerBoost: boolean;
  lastKeystroke: { code: string; label: string; timestamp: number } | null;

  // Window & Overlay Visibility
  activeTab: WorkbenchTab;
  isTrayCollapsed: boolean;
  showAcousticHud: boolean;
  showPresetsPopover: boolean;
  showSummarySheet: boolean;
  contextMenu: { open: boolean; x: number; y: number; keyCode: string | null };

  // Flex UI/UX Spec Inspector
  specMode: SpecMode;
  activeSpotlightTopicId: string | null;    // 'topic-01' .. 'topic-12'

  // Persistence
  savedPresets: SavedPreset[];
}
```

### Derived Computations (`$derived`)
- `bomBreakdown`: Computes Base Kit (`$145`) + Switch Pack delta + Keycap Theme delta + Plate delta + Case Finish delta + Custom Artisan Accents (`$2` per customized individual key).
- `totalPrice`: Sum of `bomBreakdown`.
- `activeSwitchMeta`, `activePlateMeta`, `activeThemeMeta`: Instant object lookup for UI & Audio Engine.

---

## 5. Procedural 3D Hardware & Curated 3-Angle Camera (`src/lib/three/`)

The centerpiece runs in a dedicated procedural Three.js WebGL stage (`PCFSoftShadowMap`, `ACESFilmicToneMapping`, `pixelRatio <= 2`) with zero external 3D models or HDRI downloads:
- **Studio Environment (`scene.ts`, `textures.ts`):** Procedural dark warm walnut desk, rounded matte wool-felt deskmat, directional warm tungsten key + desk-lamp spotlight from top-left, delicate cool right rim light, and `PMREMGenerator` softbox reflections.
- **Curated 3-Angle Camera System:** Replaces free 360° `OrbitControls` with 3 locked studio presets (`left`, `center`, `right`) transitioning via smooth exponential damping (~600ms) + subtle `±1.5°` mouse parallax (disabled under `prefers-reduced-motion`). In Exploded Mode, all 3 presets automatically pull back and elevate so all 5 layers can be inspected from any angle.
- **5-Layer 3D Hardware & Raycaster Typing (`keyboardMesh.ts`, `scene.ts`):**
  1. `Keycaps`: 68 sculpted trapezoidal Cherry-profile 3D keycaps (`16.0u` exact) with high-DPI `CanvasTexture` legends, `THREE.Raycaster` mouse clicks, and live physical key-travel depression (~3.6mm).
  2. `Switches`: 68 switch housings + color-coded MX cross-stems (`InstancedMesh`) updating live with the active switch profile.
  3. `Plate`: 68-cutout perforated `ExtrudeGeometry` plate with Brass / Polycarbonate / FR4 / Aluminum surface shaders.
  4. `PCB`: 1.6mm FR4 board with high-res `CanvasTexture` (gold-copper routing traces, 68 hot-swap sockets, STM32 MCU, `KEYCRAFT REV 2.4` silkscreen).
  5. `CNC Case`: Beveled Raw Titanium outer chassis + acoustic Poron foam cavity + `TubeGeometry` coiled aviator cable docked flush into the rear-left USB-C port with an extended tail exiting past the upper viewport edge.
- **Projected 3D Layer Annotations:** While `isExploded` is true, 5 right-edge 3D anchor nodes project to 2D screen space (`Vector3.project(camera)`) to drive GPU-accelerated floating callout labels (`01 KEYCAPS` .. `05 CNC CASE`).

### Layer Z-Elevation Map

| Layer | Component | Assembled `translateZ` | Exploded `translateZ` | Visual Craft Details |
| :--- | :--- | :---: | :---: | :--- |
| **L5 (Top)** | `KeycapsLayer.svelte` | `0px` | `+145px` | 68 tactile keycaps with sculpted concave top dish (`radial-gradient`), 3D lower skirt bevel (`box-shadow`), crisp monospace legend, and `3.5px` key-travel depression on press. |
| **L4** | `SwitchesLayer.svelte` | `-8px` | `+88px` | 68 switch sockets + cross-stem (`+`) visibly colored per selected switch (`#E8DEC8` Creamy, `#2B303A` Deep Thock, `#52A6B8` Crisp Clicky, `#787B80` Muted Silent). |
| **L3** | `PlateLayer.svelte` | `-16px` | `+32px` | Precision cutout grid matching 68 keys with metallic brushed / frosted polycarbonate / matte FR4 CSS surface shaders. |
| **L2** | `PcbLayer.svelte` | `-24px` | `-24px` | High-craft inline SVG PCB: matte charcoal substrate, gold-copper diagonal routing traces, 68 hot-swap pads, USB-C daughterboard port, and `KEYCRAFT REV 2.4` silkscreen text. |
| **L1 (Base)** | `CaseLayer.svelte` | `-34px` | `-82px` | CNC-chamfered aluminum/ceramic outer bezel (`14px` lip), recessed acoustic Poron foam grid inside, soft grounded drop shadow on the matte deskmat. |

**Exploded Layer Annotations:** When `isExploded === true`, render 5 crisp hairline leader-line tags anchored to the right edge of each layer (`01 KEYCAPS`, `02 SWITCHES`, `03 PLATE`, `04 PCB`, `05 CNC CASE`) that dynamically display the currently chosen material name.

---

## 6. Web Audio API Acoustic Synthesis Engine

`src/lib/audio/soundEngine.ts` uses pure Web Audio synthesis (lazy-initialized on first user click or keydown to comply with browser autoplay policies).

### Synthesis Chain per Keystroke
```text
[Filtered Noise Burst (Keycap Impact)] ──┐
                                         ├──> [Plate Resonance BiquadFilter] ──> [Master Gain] ──> [AnalyserNode] ──> Destination
[Pitched Body Oscillator (Switch Thock)] ┘
```

### Switch DSP Parameter Matrix

| Switch Profile | Base Body Freq | Filter Cutoff | Noise Decay | Click Jacket Pulse | Perceived Sound |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `creamy-linear` (62g) | `215 Hz → 95 Hz` | `1450 Hz` (LP) | `38 ms` | None | Smooth, marble-like creamy pop |
| `deep-thock` (58g) | `145 Hz → 62 Hz` | `820 Hz` (LP) | `48 ms` | None | Deep, woody, low-frequency thock |
| `crisp-clicky` (55g) | `310 Hz → 150 Hz` | `4200 Hz` (BP) | `24 ms` | `+2.8 kHz` double transient | Sharp, tactile mechanical click |
| `muted-silent` (50g) | `120 Hz → 75 Hz` | `520 Hz` (LP) | `18 ms` | None (gain × 0.35) | Soft, damped rubberized thud |

### Physics Modifiers
- **Plate Resonance:**
  - `brass`: Adds subtle high-mid bandpass ping (`2100 Hz`, low gain `0.08`).
  - `polycarbonate`: Lowers cutoff by `-15%` and boosts `140 Hz` warmth by `+3dB`.
  - `fr4`: Neutral balanced response.
  - `aluminum`: Tightens decay by `-12%` and slightly raises brightness (`+10%` cutoff).
- **Stabilized Keys (`Space`, `Enter`, `Backspace`, `LShift`):** Pitch shifted down `0.78×` (and extra warm low-end thump when `stabilizerBoost === true`).
- **Organic Variance:** Every keystroke jitters pitch by `±3.5%` and gain by `±6%` so fast typing feels remarkably lifelike.
- **Upstroke Return (`keyup`):** Triggers a subtle `0.35×` gain, `1.35×` higher-pitched keycap return tick.

---

## 7. Interactive Flex Spotlight Architecture (`SpecInspector.svelte`)

1. Every major UI element carries an explicit semantic attribute: `data-uiux-topic="topic-01"` through `data-uiux-topic="topic-12"` (elements can list space-separated IDs, e.g., `data-uiux-topic="topic-06 topic-08"`).
2. When a topic is selected in **Flex Spotlight Mode**:
   - The controller runs a tiny `prepareTopic(topicId)` hook (e.g., `topic-07` opens the Acoustic HUD; `topic-04` opens Build Summary; `topic-10` triggers 5-Layer Explode; `topic-09` ensures Bottom Workbench is expanded).
   - After `requestAnimationFrame` (or a brief `300ms` settle for drawer transitions), `getBoundingClientRect()` measures the highlighted element with `8px` padding.
   - An SVG `<mask>` renders a smooth dark scrim across the viewport with a rounded rectangular cutout over the target element, surrounded by a pulsing hairline brass border + anchored bilingual explanation popover.
