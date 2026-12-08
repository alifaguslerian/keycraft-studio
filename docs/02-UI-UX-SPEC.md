# 02 — UI/UX Design Specification
## KEYCRAFT // Studio

This document defines the exact visual system, spatial layout (**Option A — Bottom Collapsible Workbench**), component inventory, window typology, and motion choreography required to deliver a premium, studio-grade interface.

---

## 1. Visual Direction & Design Tokens

**Aesthetic Reference:** Industrial matte dark studio (Braun / Dieter Rams functional restraint + warm studio desk photography lighting). Avoid glowing neon borders, generic SaaS purple gradients, or cluttered card grids.

### Color System (CSS Custom Properties)
```css
:root {
  /* Studio Environment */
  --bg-desk-base: #121110;
  --bg-desk-glow: radial-gradient(ellipse 75% 60% at 50% 38%, #26211C 0%, #171513 55%, #0F0E0D 100%);
  --bg-deskmat: #1A1817;
  --bg-deskmat-edge: rgba(255, 255, 255, 0.055);

  /* Chrome & Workbench Surfaces */
  --surface-bar: rgba(20, 19, 18, 0.92);
  --surface-panel: #191716;
  --surface-card: #211F1D;
  --surface-card-hover: #292623;
  --surface-elevated: #262320;

  /* Borders (Hairline Industrial Precision) */
  --border-subtle: rgba(255, 255, 255, 0.075);
  --border-strong: rgba(255, 255, 255, 0.14);
  --border-accent: rgba(212, 155, 84, 0.55);

  /* Typography */
  --text-primary: #F2EFE9;
  --text-secondary: #A69F95;
  --text-muted: #6E6860;
  --text-inverse: #141210;

  /* Accents & Semantic Status */
  --accent-brass: #D49B54;
  --accent-brass-soft: rgba(212, 155, 84, 0.16);
  --accent-amber-glow: rgba(212, 155, 84, 0.35);
  --status-active: #7FB086;
  --status-alert: #C96A5B;

  /* Radii & Spacing */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-pill: 999px;
  --topbar-height: 42px;
  --tray-height: 128px;
  --tray-collapsed-height: 38px;
}
```

### Typography System
- **UI Sans:** `'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif` (weights `400`, `500`, `600`). Used for labels, tab titles, descriptions, and modal text.
- **Technical Monospace:** `'JetBrains Mono', 'SF Mono', 'Fira Code', monospace` (weights `400`, `500`, `600`). Used for keycap legends, prices (`$210`), actuation specs (`62g`), shortcut badges (`[E]`), layer tags, and telemetry.
- **Typographic Rules:**
  - Section micro-headers: `10px`, uppercase, `letter-spacing: 0.12em`, `var(--text-muted)`.
  - Numeric values: `font-variant-numeric: tabular-nums` so prices, dB meters, and timestamps never jitter.

### Curated Product Palettes (Selectable by User)

1. **Keycap Themes (4 Themes)**
   - `braun-sand` (*Studio Sand — Default, matching preview*): Alpha `#DFD9CE` (legend `#2A2724`), Modifiers `#9A9285` (legend `#1E1C1A`), Accent (`Esc`, `Enter`, Arrows) `#D6984B` (legend `#1A1714`).
   - `obsidian-amber` (*Obsidian Brass*): Alpha `#232220` (legend `#E8E2D5`), Modifiers `#181716` (legend `#9A9389`), Accent `#D49B54` (legend `#141210`).
   - `nordic-slate` (*Nordic Slate*): Alpha `#353B42` (legend `#EAECEF`), Modifiers `#23282E` (legend `#A8B2BD`), Accent `#7E9EB3` (legend `#14181C`).
   - `botanical-cream` (*Matcha Chalk*): Alpha `#EAE4D7` (legend `#2E332C`), Modifiers `#4E5D50` (legend `#F0ECE1`), Accent `#B96B4B` (legend `#FAF7F2`).

2. **Case Finishes (4 Finishes)**
   - `anodized-obsidian`: `#242220` matte metallic gradient + dark inner bevel.
   - `raw-titanium`: `#76736E` brushed light-grey metallic sheen.
   - `warm-chalk`: `#D9D3C7` e-white ceramic matte coating.
   - `olive-drab`: `#444A3E` military-industrial matte anodized green.

3. **Plate Materials (4 Materials — Visible in Exploded Mode + Affects Audio)**
   - `brass` (*Brushed Brass*, +$25): Warm metallic gold-brass gradient `#B88E4A → #8A672F`.
   - `polycarbonate` (*Frosted Polycarbonate*, +$0): Translucent frosted acrylic `rgba(225, 232, 240, 0.28)` with subtle edge specular.
   - `fr4` (*Matte Black FR4*, +$10): Deep matte charcoal `#1C1E20` with gold edge accents.
   - `aluminum` (*Silver Aluminum*, +$15): Clean satin silver `#A6ABB0`.

---

## 2. Layout Architecture — Option A (Bottom Collapsible Workbench)

```text
+---------------------------------------------------------------------------------------------------+
| [K] KEYCRAFT // STUDIO  TYPE-65   |  ● ESC · 62g · Creamy Linear   | [ID|EN] [E] [A] [Presets] [?] [Summary $210] |  <- 48px Top Bar
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|                                  [subtle floating typing hint]                                    |
|                                                                                                   |
|                       ╭───────────────────────────────────────────────╮                           |
|                       │  [Coiled Aviator Cable SVG]                   │                           |
|                       │                                               │      [Floating Acoustic   |
|                       │          65% COMPACT 2.5D KEYBOARD            │       HUD — Draggable     |
|                       │       (Typing Mode <-> 5-Layer Explode)       │       when [A] active]    |
|                       │                                               │                           |
|                       ╰───────────────────────────────────────────────╯                           |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
|  [01 Switches]  [02 Keycaps]  [03 Plate & Case]  [04 Sound Lab]         [Reset] [Collapse [H] ⌄]  |  <- 38px Tab Header
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|   [ Active Tab Horizontal Control Strip — Clean, spacious, zero vertical scroll needed ]          |  <- 168px Tray Body
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

### Spatial Rules
- **No Page Scrollbar:** The application locks cleanly to `100vw × 100vh` (`overflow: hidden`) like a native desktop industrial app.
- **Center Stage Dominance:** Even with the Bottom Workbench open, the keyboard sits cleanly centered on a matte felt deskmat (`border-radius: 14px`) with generous breathing room. Collapsing the tray (`[H]`) expands the stage smoothly for dramatic presentation shots.
- **Top Bar Discipline:** Single horizontal row (`48px`), clean dividers, zero wrapping, crisp monochrome SVG icons + subtle keyboard shortcut badges (`E`, `A`, `H`, `?`).

---

## 3. Window Typology Specification (5 Distinct Window Types)

1. **Full-Bleed Primary Studio Canvas Window:** Edge-to-edge `100vw × 100vh` WebGL 3D desk environment with subtle cinematic edge vignette (`pointer-events: none`), never sliced by opaque solid bars.
2. **Floating Warm Smoked Obsidian Chrome (`TopBar` + `BottomWorkbench`):**
   - **Floating Minimalist Top Pill (`38px`, `top: 16px`, centered `max-content` pill `border-radius: 999px`):** Warm smoked obsidian glass (`rgba(19, 18, 16, 0.58)` + `backdrop-filter: blur(22px) saturate(125%)` + `1px` border + inset top highlight). Houses ONLY monogram `[K] KEYCRAFT`, hairline dividers, borderless inline telemetry (`ESC · Creamy`), `ID / EN` text toggle, pure icon triggers for *Audio HUD* & `?` (hover tooltips only, zero shortcut badges), and brushed brass `Summary · $XXX` pill.
   - **Floating Bottom Studio Control Strip (`94px` expanded / `34px` collapsed via `[Alt+H]`, `bottom: 16px`, `max-width: 690px`, `border-radius: 16px`):** Industrial minimalist strip (Braun / Linear / Teenage Engineering) with 4 clean text tabs (`Switches`, `Keycaps`, `Hardware`, `Sound`) on the left, micro-links (`Studio · Typing · Detail`, `Explode`, `Reset`, `Collapse`) on the right, and a fluid `60px` single-row pill/swatch content strip free of boxy bordered dashboard cards.
3. **Draggable Floating Palette (`Acoustic HUD`):** Invoked via `[A]` or Top Bar button. Compact (`260px × 148px`), freely draggable within viewport bounds via pointer drag handle. Displays live HTML5 Canvas frequency waveform, peak dB readout, active switch/plate acoustic tag, and quick mute toggle.
4. **Contextual Popover Menu (Per-Keycap Right-Click):** Opens at pointer `(x, y)` (clamped inside viewport edges) when right-clicking any of the 68 keycaps.
   - Header: Key Legend & Event Code (e.g., `ENTER • KeyEnter`).
   - Action 1: 6 Accent Color Swatches (Amber, Terracotta, Sage, Slate Blue, Obsidian, Chalk) + `Reset Key` button.
   - Action 2: `Test Key Acoustic` trigger button.
   - Action 3: Inline readout of currently mounted switch beneath that key.
5. **Slide-Over Sheet (`Build Summary & BOM`):** Slides from right edge (`380px` width) with soft backdrop scrim. Shows live itemized BOM table (Base 65% Kit, Switch Pack, Keycap Set, Plate Material, Case Finish, Custom Key Accents count), Total Price, Save Preset form (`input` + Save button), `Copy Build Spec`, and `Confirm Studio Build` simulated order feedback.
6. **Flex Presentation Inspector (`?` Button):**
   - **Mode 1 — Full Spec Modal:** Centered dialog (`max-width: 820px`) presenting all 12 UI/UX syllabus topics in a scannable 2-column grid (bilingual `ID / EN`), plus a prominent `"Enter Flex Spotlight Mode"` button.
   - **Mode 2 — Flex Spotlight Checklist (Minimized Floating Inspector):** Collapses the modal into a sleek `290px`-wide floating inspector panel pinned to the top-left or right side. Clicking any topic (`01` through `12`):
     1. Ensures the target UI component is visible (e.g., opens Bottom Tray, opens Acoustic HUD, triggers Explode, or opens Summary Sheet automatically if needed).
     2. Renders a full-screen translucent spotlight mask (`rgba(8, 7, 6, 0.72)`) with a sharp illuminated cutout around the target `[data-uiux-topic="topic-XX"]` DOM element.
     3. Displays a compact anchored callout badge next to the highlighted element stating the **Syllabus Topic**, **Applied Principle**, and **Why It Works** (in `ID` or `EN`).
     4. Supports `←` / `→` next/prev topic navigation and `Esc` to exit spotlight cleanly.

---

## 4. Screen-Based Controls & Interaction Matrix

| Control Type | Where Used | Behavior |
| :--- | :--- | :--- |
| **Radio Cards (with Mini SVG)** | `01 Switches` tab | 4 switch profiles with stem color icon, actuation force (`g`), sound tag, and price delta. Selecting plays an instant sample click. |
| **Color Swatch Palettes** | `02 Keycaps` & `03 Case` & Right-Click Menu | Multi-tone circular/pill swatches showing exact Alpha/Mod/Accent ratios with active brass ring indicator. |
| **Segmented Control** | Top Bar (`ID / EN`), `02 Keycaps` (Legend Style: Classic / Minimal / Blank), `03 Plate` | Crisp pill/boxed switcher with sliding active thumb. |
| **Range Slider** | `04 Sound Lab` (Master Volume `0–100%`) | Custom hairline track with tactile brass circular thumb + monospace readout. |
| **Toggle Switch** | Floating Stage Pill (`Explode [Alt+E]`), `04 Sound Lab` (`Stabilizer Thock Boost`, `Desk Lamp Ambience`) | Smooth mechanical toggle switch with clear ON/OFF state contrast; `Desk Lamp Ambience` smoothly modulates Three.js warm tungsten spotlight intensity. |
| **Text Input** | Slide-Over Summary / Presets Popover (Preset Name) | Styled dark input with `Enter` submit and **automatic global-typing pause** while focused (so typing a preset name does not fire studio hotkeys `E`/`A`/`H`). |
| **Interactive Typing Test Strip** | `04 Sound Lab` | Optional short pangram / studio test phrase where typed characters light up in real time with live WPM counter. |

### Global Keyboard Shortcuts (Active when no `<input>` is focused)
- **Any of the 68 physical keys:** Depresses corresponding 2.5D keycap + synthesizes audio + updates Live Telemetry Pill.
- **`Alt + E`** (or clicking Top Bar `Explode` — note: use `Alt+E` or dedicated button when free-typing, OR provide a clean mode switch so typing the letter `E` doesn't accidentally explode the keyboard while typing words!).
  - **CRITICAL UX RULE:** Because users can type normal sentences on their physical keyboard to test sounds, single-letter shortcuts like `E`, `A`, `H` MUST use **`Shift + Alt`** or **`Ctrl/Alt`** modifier OR **Function/Nav keys** — specifically:
    - `Alt + E` → Toggle 5-Layer Exploded View
    - `Alt + A` → Toggle Floating Acoustic HUD
    - `Alt + H` → Collapse/Expand Bottom Workbench
    - `Alt + L` → Toggle `ID / EN` Language
    - `F1` or `Alt + /` → Toggle UI/UX Spec Flex Inspector
    - `Escape` → Close active Context Menu / Modal / Spotlight / Summary Sheet
  - This prevents accidental UI jumps when a user or lecturer types "hello" or "test" on the keyboard!

---

## 5. Micro-Interactions & Motion Choreography

- **Key Depression (`keydown`):** `40ms cubic-bezier(0.2, 0, 0, 1)` — 3D keycap mesh translates down cleanly along its local Y-axis with tactile acoustic trigger.
- **Key Release (`keyup`):** `130ms cubic-bezier(0.22, 1, 0.36, 1)` — crisp spring return + upstroke acoustic tick.
- **Curated Static 3-Angle Camera Presets (`studio` / `typing` / `detail`):** 100% static rock-solid framing (0% mouse parallax or camera sway). Default `studio` preset mirrors `ref-moodboard.jpg` with a warm 3/4 diagonal composition (~54% viewport width) framing the stitched wool-felt deskmat, walnut desk, coiled aviator cable, and upper-left architect desk lamp; `typing` gives a balanced front-center view (~57% width, zero edge clipping); `detail` highlights the right CNC chamfer, `ENTER`, and arrow cluster. Switching presets transitions smoothly via `650ms` cubic ease-out.
- **5-Layer Exploded Transition:** Smooth vertical separation along the 3D Y-axis (`Keycaps`, `Switches`, `Plate`, `PCB`, `Case`) paired with studio angle framing and hardware callouts.
- **Accessibility:** Respect `@media (prefers-reduced-motion: reduce)` by disabling mouse parallax and snapping camera presets without prolonged motion.
