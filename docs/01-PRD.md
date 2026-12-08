# 01 — Product Requirements Document (PRD)
## KEYCRAFT // Studio — Custom Mechanical Keyboard Configurator

**Project Scale:** Medium (Single-Page Flagship Interactive Web Application)  
**Target Runtime:** 100% Local in Browser (`vite` dev server / static build — Zero Backend)  
**Primary Objective:** Academic UI/UX Engineering Flagship Project demonstrating all 12 Human-Computer Interaction (HCI) & UI/UX Design syllabus principles through a tactile, non-generic, studio-grade product configurator.

---

## 1. Product Vision & Concept

**KEYCRAFT // Studio** is an industrial-grade, single-page web workbench inspired by Braun/Dieter Rams minimalism and modern studio hardware configurators. Users assemble, inspect, customize, and acoustically test a **65% Compact (68-key)** mechanical keyboard rendered in ultra-sharp **2.5D tactile perspective**.

Instead of a static e-commerce form or generic template cards, the workspace turns the user's own physical keyboard and mouse into live studio instruments: pressing keys on a laptop immediately depresses matching 2.5D keycaps on screen, synthesizes real-time switch-and-plate acoustics via Web Audio API, and drives an interactive acoustic visualizer.

---

## 2. Locked Product Decisions

| Decision Area | Approved Specification |
| :--- | :--- |
| **Brand Name** | `KEYCRAFT // Studio` (Model code: `TYPE-65`) |
| **Language System** | Bilingual live toggle **`ID / EN`** in Top Bar (switches all UI copy, component descriptions, telemetry, build summary, and 12-topic UI/UX Spec instantly) |
| **Visual Atmosphere** | **Matte Dark Studio** — warm obsidian matte studio desk (`#121110` / `#1A1816`), tungsten desk-lamp directional lighting, hairline `1px` borders, warm brass/amber accents (`#D49B54`), zero neon clutter |
| **Layout Structure** | **Option A — Bottom Collapsible Workbench**: 48px Top Industrial Bar + ~75% unobstructed Center Stage + Collapsible Bottom Workbench Tray (`[H]`) |
| **Keyboard Form Factor** | Locked to **65% Compact (68 keys, 16.0u grid)** to maximize 2.5D bevel precision, key legend sharpness, and structural proportion |
| **2.5D Hardware Explode** | **5-Layer Smooth Exploded View** (`Keycaps → Switches → Plate → PCB → Case`) toggled via `[E]` or Top Bar button |
| **Per-Key Customization** | **Right-Click Contextual Menu** directly on any individual keycap (accent color override, reset single key, inspect switch specs, test key acoustics) |
| **Audio Engine** | **Zero-Asset Web Audio API Synthesizer** with 4 switch profiles (`Creamy Linear`, `Deep Thock`, `Crisp Clicky`, `Muted Silent`), plate resonance modifiers, and physical upstroke/downstroke physics |
| **Presentation Helper** | Discreet **`?` Button — Flex Mode**: Dual-mode UI/UX Spec Inspector (Full 12-Topic Modal + Minimized Floating Checklist with **Live Spotlight Highlight** on actual UI elements) |

---

## 3. Target Users & Business Value

### Primary User Personas
1. **Custom Keyboard Enthusiast / Builder:** Wants to experiment with keycap colorways, plate acoustics, and switch feel before committing $180–$300+ to physical parts.
2. **Developer / Designer (First-Time Custom Buyer):** Intimidated by mechanical keyboard jargon; needs immediate visual + auditory feedback rather than reading spec sheets.
3. **Lecturer / UI/UX Evaluator:** Evaluates adherence to UI design principles, menu structures, window typologies, screen-based controls, interaction devices, and business viability during a live classroom demonstration.

### Business Functions (Fungsi Bisnis)
- **Interactive Product Customization:** Guided assembly across Switches, Keycaps, Plate & Case, and Acoustic tuning.
- **Dynamic Bill of Materials (BOM) & Pricing:** Real-time price calculation updating as premium parts (e.g., Brushed Brass plate, Anodized Titanium finish, Artisan keycaps) are selected.
- **Local Build Persistence (Wishlist / Drafts):** Save, rename, reload, and delete custom keyboard builds via browser `localStorage`.
- **Conversion & Export Flow:** Slide-over Build Summary sheet with itemized BOM, Copy Build Spec action, and simulated reservation/order confirmation.

---

## 4. Mapping to 12 UI/UX Course Syllabus Topics

This matrix serves as the single source of truth for both the product design and the in-app **Flex UI/UX Spec Inspector (`?`)**. Every topic MUST be mapped to real DOM selectors (`data-uiux-topic="topic-XX"`) so clicking any topic in Flex Mode triggers a live spotlight on the corresponding UI feature.

| ID | Course Topic (Materi) | Concrete Implementation in KEYCRAFT // Studio | Target DOM Spotlight |
| :--- | :--- | :--- | :--- |
| `topic-01` | Pengenalan Konsep Definisi UI dan UX | Clear separation & harmony between **UI** (matte dark industrial surfaces, Swiss typography, 2.5D tactile keycap bevels) and **UX** (zero-friction live typing feedback, guided assembly order, instant acoustic clarity). | `[data-uiux-topic="topic-01"]` (Center Stage Canvas) |
| `topic-02` | Metode Perancangan User Interface | **Task-Centered & Progressive Design**: Assembly workflow mirrors physical keyboard building in 4 sequential bottom tabs (`01 Switches → 02 Keycaps → 03 Plate & Case → 04 Sound Lab`) without overwhelming the viewport. | `[data-uiux-topic="topic-02"]` (Bottom Workbench Tabs) |
| `topic-03` | Memahami Pengguna / Klien | Solves the buyer's core anxiety ("How will this switch & plate actually sound and look?") via physical keyboard live typing, bilingual `ID / EN` support, and per-key visual accent previews. | `[data-uiux-topic="topic-03"]` (Live Telemetry Pill + Typing Stage) |
| `topic-04` | Fungsi Bisnis | Real-time dynamic BOM pricing, component upsell transparency, local preset saving, and a clean slide-over Build Summary / Order Confirmation flow. | `[data-uiux-topic="topic-04"]` (Summary CTA & Slide-Over Sheet) |
| `topic-05` | Prinsip-Prinsip Desain UI | Visual hierarchy (75% hero product stage, 25% controls), tactile affordance on keycaps, immediate audio-visual feedback, strict consistency, and error forgiveness (reset single key / reset all accents / undo build). | `[data-uiux-topic="topic-05"]` (Keyboard 2.5D Surface & Reset Controls) |
| `topic-06` | Struktur Menu | Multi-tiered non-redundant menu architecture: **Horizontal Top Bar** (global actions), **Tabbed Workbench Menu** (component categories), **Presets Popover**, and **Right-Click Contextual Menu** on individual keycaps. | `[data-uiux-topic="topic-06"]` (Top Industrial Bar & Contextual Menu) |
| `topic-07` | Pemilihan Tipe Windows | Purposeful combination of 5 distinct window types: Primary Stage Window, Collapsible Bottom Drawer (`[H]`), Draggable Floating Palette (`Acoustic HUD [A]`), Slide-Over Sheet (`Build Summary`), and Modal/Floating Flex Inspector (`?`). | `[data-uiux-topic="topic-07"]` (Floating Acoustic HUD & Drawers) |
| `topic-08` | Pemilihan Perangkat Interaksi | Dual-modality interaction pairing **Mouse/Pointer** (click, hover, drag floating HUD, right-click keycap) with **Physical Keyboard Input** (live 68-key mechanical trigger + global shortcuts `E`, `A`, `H`, `?`, `Esc`). | `[data-uiux-topic="topic-08"]` (Keyboard Stage + Shortcut Badges) |
| `topic-09` | Memilih Screen-Based Controls | Purpose-matched UI controls: Radio Cards (Switches), Color Swatches (Keycaps & Case), Segmented Controls (`ID/EN`, Legend Style, Plate), Range Sliders (Master Volume & Camera Tilt), Toggle Switches (`Explode`, `Stabilizer Boost`), and Text Input (Preset Name). | `[data-uiux-topic="topic-09"]` (Bottom Workbench Active Controls) |
| `topic-10` | Menerapkan Graphics, Icons, Images dan Warna | Precision monoline SVG icons, procedural tactile noise-grain desk surface, semantic low-contrast matte dark palette with warm brass accents, 5-layer inline SVG hardware graphics (PCB traces, switch stems), and live HTML5 Canvas waveform. | `[data-uiux-topic="topic-10"]` (5-Layer 2.5D Hardware & Acoustic Waveform) |
| `topic-11` | Pengorganisasian dan Penyusunan Windows dan Halaman | Strict spatial discipline via **Progressive Disclosure**: Bottom workbench collapses cleanly (`[H]`), secondary tools float only when invoked, zero wall-of-text clutter, balanced whitespace framing the keyboard. | `[data-uiux-topic="topic-11"]` (Collapsible Tray Handle & Viewport Grid) |
| `topic-12` | Membuat Project UI | Complete, cohesive, locally runnable Svelte 5 web application uniting visual craft, real-time Web Audio DSP, bilingual localization, and interactive self-documentation. | `[data-uiux-topic="topic-12"]` (Full Application Shell + Flex Spec Button) |

---

## 5. Out-of-Scope Guardrails (Anti-Overengineering)

To keep code quality razor-sharp and demo stability high:
- **No external 3D engine (Three.js / Spline / `.glb`):** Visuals are pure ultra-sharp 2.5D CSS 3D transforms + precision inline SVGs so loading is instantaneous and crisp at any DPI.
- **No external `.mp3`/`.wav` sound packs:** 100% synthesized in Web Audio API so offline local demos never suffer missing asset errors.
- **No backend / database / login system:** Presets persist in `localStorage`.
- **No 60% / TKL / 75% form factors in v1:** Focus all craftsmanship on perfecting the **65% Compact (68-key)** geometry and 5-layer explode animation.
