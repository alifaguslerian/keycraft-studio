# 02 — UI/UX Design Specification
## KEYCRAFT // Studio (TYPE-65 Real 3D Edition)

This document reflects the production visual system, full-bleed 3D studio chrome, window typology, and motion choreography implemented in **KEYCRAFT // Studio**.

---

## 1. Visual Direction & Design Tokens

**Aesthetic Reference:** Industrial dark hardware studio (Braun / Dieter Rams functional restraint + warm tungsten chiaroscuro desk photography). Surfaces use opaque-to-satin smoked-obsidian gradients with hairline borders (`1px`) and warm brushed brass accents — strictly avoiding expensive `backdrop-filter` stalls over the live WebGL canvas, neon glows, or generic SaaS templates.

### Color System (`src/styles/tokens.css`)
```css
:root {
  --bg-desk-base: #121110;
  --surface-bar: rgba(20, 19, 18, 0.94);
  --surface-panel: #191716;
  --surface-card: #211F1D;
  --surface-card-hover: #292623;
  --surface-elevated: #262320;

  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.14);
  --border-accent: rgba(212, 155, 84, 0.55);

  --text-primary: #F2EFE9;
  --text-secondary: #A69F95;
  --text-muted: #6E6860;
  --text-inverse: #141210;

  --accent-brass: #D49B54;
  --accent-brass-soft: rgba(212, 155, 84, 0.16);
  --status-active: #7FB086;
  --status-alert: #C96A5B;
}
```

### Typography System
- **UI Sans:** `'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif` (clean labels, control headers, modal copy).
- **Technical Monospace:** `'JetBrains Mono', 'SF Mono', 'Fira Code', monospace` (`tabular-nums` for live pricing, actuation force `62g`, dB telemetry, WPM counter, and layer spec badges).

### Curated Hardware Palettes (`src/lib/data/catalog.ts`)
1. **Keycap Themes (4 Double-Shot PBT Sets):**
   - `braun-sand` (*Studio Sand* — Default): Warm cream alpha `#DDD5C6`, taupe modifiers `#6B675C`, amber brass accents `#DC993E` (`Esc`, `Enter`, arrow cluster).
   - `obsidian-amber` (*Obsidian Brass*): Matte black alpha `#232220`, charcoal modifiers `#181716`, brushed brass accents `#D49B54`.
   - `nordic-slate` (*Nordic Slate*): Cool slate `#353B42`, deep graphite `#23282E`, glacier blue accents `#7E9EB3`.
   - `botanical-cream` (*Matcha Chalk*): Warm ivory `#EAE4D7`, sage green modifiers `#4E5D50`, terracotta accents `#B96B4B`.
2. **CNC Case Finishes (4 Finishes):**
   - `raw-titanium` (Default), `anodized-obsidian`, `warm-chalk`, `olive-drab`.
3. **Switch Plates (4 Acoustic & Visual Shaders):**
   - `brass` (*Brushed Brass*, Default, `+$25`), `polycarbonate` (*Frosted Polycarbonate*, `+$0`), `fr4` (*Matte Black FR4*, `+$10`), `aluminum` (*Silver Aluminum*, `+$15`).

---

## 2. Full-Bleed Studio Layout Architecture

The application locks cleanly to `100vw × 100vh` (`overflow: hidden`) with the live WebGL 3D studio stage spanning 100% edge-to-edge behind compact floating smoked-obsidian chrome:

```text
+---------------------------------------------------------------------------------------------------+
|                   [K] KEYCRAFT // STUDIO  |  Workbench  Explode 3D  Sound Lab  |  ID/EN  [B] [?] [|]|
+---------------------------------------------------------------------------------------------------+
|                                                                              +------------------+ |
|                                                                              | 01 / SWITCHES    | |
|            [Architect Lamp]          [Monitor]                               |  SVG Cross-Sec   | |
|                                                                              +------------------+ |
|              [Coiled Aviator Cable]                                          | 02 / KEYCAPS     | |
|         ╭──────────────────────────────────────╮                             |  Themes & Legend | |
| [3x3]   │   REAL 3D 65% TYPE-65 KEYBOARD (68)  │ [Mouse]                     +------------------+ |
| [Tools] │   8.8° CNC Wedge · Cherry Frustum    │                             | 03 / HARDWARE    | |
|         ╰──────────────────────────────────────╯                             |  Plate & Chassis | |
|                                                                              +------------------+ |
|                                                                              | 04 / ACOUSTICS   | |
|                                                                              |  EQ · Vol · Test | |
|                                                                              +------------------+ |
|        +---------------------------------------------------------------------+                    |
|        | KEYCRAFT // TYPE-65 · $230 | Studio Ketik Detail | [Explode] [Reset] | [SUMMARY] [Save] | |
|        +---------------------------------------------------------------------+                    |
+---------------------------------------------------------------------------------------------------+
```

---

## 3. Window & Overlay Typology (6 Distinct Surfaces)

1. **Full-Bleed WebGL2 3D Stage (`CenterStage.svelte`):** Edge-to-edge procedural studio desk environment with subtle radial vignette, live 3D raycast typing, and an ordered right-column **5-Layer Engineering Spec Callout** overlay during `Explode 3D` (`256px` cards with live material swatches, spec badges, bilingual technical descriptions, and non-crossing SVG elbow leader lines).
2. **Floating Top Mode Pill (`TopBar.svelte`):** Centered top studio navigation pill housing brand monogram, 3 primary workspace modes (`Workbench`, `Explode 3D`, `Sound Lab`), bilingual toggle (`ID / EN`), saved presets trigger, 12-topic UI/UX Spec Inspector trigger (`?`), and right-rail collapse toggle (`Alt+H`).
3. **Modular Right Studio Inspector Rail (`StudioInspectorRail.svelte`):** 4 numbered hardware modules (`01 Switch Selection` with inline SVG MX cross-section, `02 Keycaps & Legends`, `03 Plate & Chassis`, `04 Acoustics & Testing` with auto-sleeping 2D Canvas EQ curve, volume slider, stabilizer boost, desk lamp toggle, and demo playback). Automatically hides during `Explode 3D` or via `Alt+H`.
4. **Floating Bottom Command Dock (`BottomDock.svelte`):** Compact bottom studio bar showing live build identity & price (`KEYCRAFT // TYPE-65 · $230`), active spec summary, 3 curated camera angle presets (`Studio | Typing | Detail`), `Explode 3D` toggle, `Reset` button, brushed-brass `Summary` CTA, and quick `Save` button.
5. **Contextual & Interactive Overlays:**
   - **Stage Acoustic Halo (`StageAcousticHalo.svelte`):** Floating live waveform arc, peak dB readout, demo playback, and interactive live-WPM typing strip anchored cleanly above the 3D keyboard when `Sound Lab` (`Alt+A`) is active.
   - **Per-Keycap 3D Context Menu (`KeyContextMenu.svelte`):** Right-clicking any of the 68 3D keycaps opens a viewport-clamped popover with 6 instant artisan accent swatches, single-key reset, acoustic test button, and mounted switch telemetry.
   - **Saved Presets Popover (`PresetsPopover.svelte`):** LocalStorage build save/load/delete manager.
   - **Slide-Over BOM Summary Sheet (`SummarySheet.svelte`):** Live itemized Bill of Materials, copyable specification sheet, local preset save, and simulated studio reservation flow.
   - **Dual-Mode UI/UX Spec Inspector (`SpecInspector.svelte`):** Full 12-topic syllabus modal + **Flex Spotlight Mode** with live SVG `<mask>` DOM cutout highlighting across `[data-uiux-topic="topic-01"]`..`"topic-12"`.

---

## 4. Global Keyboard Shortcuts & Interaction Matrix

Global listeners in `src/App.svelte` pause automatically while typing inside `<input>` or `<textarea>` fields:

- **Any of the 68 physical keys:** Depresses matching 3D sculpted keycap (`3.4mm` travel), triggers zero-asset Web Audio synthesis (downstroke + upstroke), and animates live acoustics.
- **`Alt + E`:** Toggle 5-Layer Diagonal `Explode 3D` view.
- **`Alt + A`:** Toggle `Sound Lab` Stage Acoustic Halo.
- **`Alt + H`:** Collapse / expand the Right Studio Inspector Rail.
- **`Alt + L`:** Switch interface language (`ID / EN`) in real time.
- **`Escape`:** Close active Context Menu, Presets Popover, Summary Sheet, or Spec Inspector.
- **Right-click on any 3D keycap:** Open per-keycap accent & switch popover.

---

## 5. Camera & Motion Discipline

- **3 Curated Static Camera Presets (`studio`, `typing`, `detail`):** Natural `32°` studio lens with zero mouse parallax or idle camera sway. Transitions between presets and `Explode 3D` use smooth `650ms` cubic ease-out interpolation (`prefers-reduced-motion` snaps immediately).
- **Bold 5-Layer Diagonal Explode Cascade:** Transitions smoothly via `easeInOutCubic` along world-calibrated offsets (`+5.4` right, `+4.2` up, `-3.4` back per layer) so `05 CNC Case` glides flush along the felt deskmat (`worldY = 0`) while `04 PCB`, `03 Switch Plate`, `02 Switches`, and `01 Keycaps` separate with zero overlap.
