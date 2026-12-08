# 04 — Phased Implementation Plan & AI Agent Handoff
## KEYCRAFT // Studio

Execute sequentially in **5 disciplined phases**. Verify each phase runs cleanly without TypeScript or console errors before advancing.

---

## Phase 1 — Project Scaffold, Design Tokens & Reactive Core
**Goal:** Working Vite + Svelte 5 + TypeScript app with matte dark studio styling, bilingual i18n, and verified data models.
1. Initialize Vite + Svelte 5 (TypeScript) project (`npm create vite@latest` or clean `package.json` with `svelte@^5`, `vite`, `@sveltejs/vite-plugin-svelte`, `typescript`).
2. Create `src/styles/tokens.css` and `src/styles/reset.css` with the exact Matte Dark Studio palette, Inter/JetBrains Mono fonts (with system fallbacks), and `100vw × 100vh` locked viewport.
3. Build `src/lib/data/layout65.ts` with all **68 keys** verifying every row sums to exactly **`16.0u`**.
4. Build `src/lib/data/catalog.ts` (4 switches, 4 keycap themes, 4 plates, 4 case finishes, base pricing & deltas) and `src/lib/data/syllabusSpec.ts` (all 12 UI/UX course topics in `ID` and `EN` with target DOM selectors).
5. Build `src/lib/i18n/translations.ts` (`ID / EN` complete dictionary) and `src/lib/state/studio.svelte.ts` using Svelte 5 Runes (`$state`, `$derived`, `$effect` for `localStorage` persistence).

**Phase 1 Exit Check:** `npm run build` succeeds with zero TypeScript errors; store calculates BOM price reactively.

---

## Phase 2 — Ultra-Sharp 2.5D 65% Keyboard & 5-Layer Exploded View
**Goal:** Stunning centerpiece hardware rig that feels tactile, crisp, and smoothly explodes into 5 distinct layers.
1. Build `src/styles/keyboard-3d.css` implementing CSS 3D perspective (`1450px`), sculpted double-shot keycap bevels, key-travel depression states, and 5-layer `translateZ` transitions.
2. Implement the 5 hardware layers:
   - `CaseLayer.svelte` (CNC chamfered chassis + 4 finish shaders + inner Poron foam)
   - `PcbLayer.svelte` (crisp inline SVG PCB with gold-copper traces, hot-swap sockets, USB-C port)
   - `PlateLayer.svelte` (68-key cutout plate with Brass / Polycarbonate / FR4 / Aluminum surface shaders)
   - `SwitchesLayer.svelte` (68 switch housings + color-coded cross stems per selected switch)
   - `KeycapsLayer.svelte` (68 interactive keycaps supporting theme colors, legend styles `classic/minimal/blank`, custom per-key accent overrides, mouse click trigger, and right-click context menu trigger)
3. Assemble `Keyboard25D.svelte` + `CenterStage.svelte` with matte deskmat texture, warm overhead studio lighting gradient, coiled aviator cable SVG, and floating exploded layer annotations (`01 KEYCAPS` .. `05 CNC CASE`).

**Phase 2 Exit Check:** Keyboard aligns cleanly at `16.0u` across all 5 rows; toggling `isExploded` smoothly separates all 5 layers without clipping or layout shift.

---

## Phase 3 — Web Audio API Engine, Physical Typing & Floating Acoustic HUD
**Goal:** Instantaneous tactile sound feedback on physical keystrokes + draggable real-time audio visualizer.
1. Implement `src/lib/audio/soundEngine.ts` with downstroke/upstroke synthesis, 4 distinct switch DSP profiles, 4 plate resonance modifiers, stabilized key pitch shifting, organic pitch/gain jitter, and an exposed `AnalyserNode`.
2. Wire global `keydown` and `keyup` listeners in `App.svelte`:
   - Ignore repeat keydown (`e.repeat`) for audio triggers.
   - Ignore shortcuts & typing triggers when focus is inside `<input>` or `<textarea>`.
   - Trigger visual keycap depression + audio downstroke on `keydown`, visual release + soft upstroke tick on `keyup`.
   - Bind safe modifier hotkeys: `Alt+E` (Explode), `Alt+A` (Acoustic HUD), `Alt+H` (Tray Collapse), `Alt+L` (`ID/EN`), `Alt+/` (Spec Inspector), `Esc` (Close overlays).
3. Build `AcousticHud.svelte`: Draggable floating palette window (pointer drag constrained to viewport) rendering live 60fps HTML5 Canvas frequency bars/waveform from `AnalyserNode`, peak dB badge, active switch/plate tag, and mute toggle.

**Phase 3 Exit Check:** Pressing physical keys on the laptop triggers crisp, distinct acoustics across all 4 switches and animates both the matching 2.5D keycap and Canvas waveform.

---

## Phase 4 — Option A Layout Assembly (Top Bar, Bottom Workbench & Windows)
**Goal:** Complete anti-template studio workbench with all screen-based controls and business workflow.
1. Build `TopBar.svelte` (48px): Brand `KEYCRAFT // STUDIO`, Live Telemetry Pill (last pressed key, actuation force, sound profile), `ID / EN` toggle, `Explode [Alt+E]`, `Audio HUD [Alt+A]`, `Presets` trigger, discreet `?` Spec trigger, and `Summary • $XXX` primary button.
2. Build `BottomWorkbench.svelte` (collapsible drawer `[Alt+H]`) + 4 clean horizontal tabs:
   - `TabSwitches.svelte` (4 switch radio cards with mini SVG stem icons & sample sound on click)
   - `TabKeycaps.svelte` (4 theme swatches, `Classic / Minimal / Blank` legend segmented control, Reset Custom Accents button)
   - `TabPlateCase.svelte` (4 plate material segmented cards + 4 case finish swatches)
   - `TabSoundLab.svelte` (Master volume slider, camera tilt slider, Stabilizer Thock Boost toggle, Desk Lamp Ambience toggle, compact interactive typing test phrase strip with live WPM)
3. Build `KeyContextMenu.svelte` (right-click on any keycap -> 6 accent swatches, reset single key, inspect switch, test sound).
4. Build `PresetsPopover.svelte` (save/load/delete custom builds in `localStorage`) and `SummarySheet.svelte` (slide-over BOM breakdown, total price, Copy Build Spec button, simulated reservation confirmation).

**Phase 4 Exit Check:** Every single control updates visuals, pricing, and/or audio live; switching `ID / EN` translates 100% of visible UI text cleanly.

---

## Phase 5 — Flex UI/UX Spec Inspector (`?`) & Final Presentation Polish
**Goal:** Killer classroom demo weapon — interactive 12-topic syllabus spotlight + zero visual defects.
1. Attach `data-uiux-topic="topic-01"` .. `"topic-12"` attributes across the relevant DOM regions per `01-PRD.md`.
2. Build `SpecInspector.svelte` supporting both:
   - **Full Modal View:** Structured 12-topic syllabus grid (bilingual `ID / EN`) with one-click switch to Flex Spotlight Mode.
   - **Flex Spotlight Mode:** Compact floating checklist + live viewport spotlight cutout (`getBoundingClientRect()` + SVG `<mask>`) + automatic UI preparation hooks (e.g., auto-opens Explode / HUD / Summary when inspecting their topics) + Previous/Next step controls.
3. Run full Demo Readiness Verification:
   - Test all 68 physical keys + mouse click + right-click context menu.
   - Test switching `ID / EN` across every tab, popover, slide-over, and Flex Spotlight tooltip.
   - Test collapsing tray (`Alt+H`), exploding 5 layers (`Alt+E`), dragging Acoustic HUD (`Alt+A`), and stepping through all 12 Flex Spotlight topics (`1 -> 12`).
   - Verify zero console errors, zero horizontal/vertical overflow scrollbars on 1366×768 and 1920×1080 laptop viewports, and clean `npm run build`.

---

## Ready-to-Copy AI Coding Agent Handoff Prompt

```text
Act as a Senior Frontend & UI/UX Engineer. Build the complete local web application **KEYCRAFT // Studio** strictly following the 4 blueprint documents inside this folder (`01-PRD.md`, `02-UI-UX-SPEC.md`, `03-ARCHITECTURE.md`, and `04-IMPLEMENTATION-PLAN.md`).

Core Non-Negotiable Requirements:
1. Stack: Svelte 5 (Runes API: $state, $derived, $effect), Vite, TypeScript, Vanilla Modern CSS (custom properties + CSS 3D transforms), Web Audio API, HTML5 Canvas, inline SVG. Zero backend, zero external 3D libraries, zero external audio files.
2. Visual Quality: Ultra-sharp Matte Dark Studio aesthetic (`#121110` / `#1A1816`, hairline 1px borders, warm brass `#D49B54`, Inter + JetBrains Mono). No generic SaaS templates, no glowing neon, no page scrollbars (`100vw x 100vh`).
3. Layout (Option A): 48px Top Industrial Bar + unobstructed Center Stage (~75%) + Collapsible Bottom Workbench Tray (`Alt+H`) with 4 horizontal tabs (`01 Switches`, `02 Keycaps`, `03 Plate & Case`, `04 Sound Lab`).
4. 2.5D Hardware Centerpiece: Exact 65% Compact (68 keys, every row summing to exactly 16.0u) with tactile double-shot keycap bevels, physical key-travel depression, and smooth 5-layer 2.5D Exploded View (`Alt+E`: Keycaps -> Switches -> Plate -> PCB -> Case) with floating hardware annotations.
5. Interactivity & Audio: Live physical keyboard typing + right-click per-keycap contextual menu (custom accent color & switch inspector) + zero-asset Web Audio API synthesizer (4 distinct switch profiles + 4 plate resonance modifiers + stabilizer physics) + draggable Floating Acoustic HUD (`Alt+A`) with live Canvas waveform.
6. Bilingual & Flex Spec Inspector: Full real-time `ID / EN` language switch + discreet `?` button opening the dual-mode UI/UX Spec Inspector (Full 12-Topic Modal + Minimized Floating Checklist with live DOM Spotlight Highlight across `data-uiux-topic="topic-01"`..`"topic-12"`).

Execution Order:
Follow Phase 1 through Phase 5 in `04-IMPLEMENTATION-PLAN.md` sequentially. Do not cut corners on the 68-key 16u alignment, 5-layer CSS 3D visual craft, Web Audio sound realism, or the Flex Spotlight cutout overlay. Verify `npm run build` passes cleanly when finished.
```
