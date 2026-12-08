# AGENTS.md — Engineering & Workflow Directives (v2 — Real 3D Edition)

**Project:** KEYCRAFT // Studio (TYPE-65 Custom Mechanical Keyboard Configurator)
**Stack:** Svelte 5 (Runes) + Vite + TypeScript + Three.js (Procedural 3D) + Vanilla Modern CSS + Web Audio API

---

## 1. Strict Phase Gate Rule (WAJIB BERHENTI PER FASE)

* **NEVER execute multiple phases in one session.** Execute ONLY the single phase requested by the user.
* After completing the requested phase, **STOP IMMEDIATELY**, run `npm run check` and `npm run build`, report what was built, and wait for the user to inspect it in the browser and explicitly approve before moving to the next phase.
* **Phase Order (Visual-First):**
  1. **Fase 1:** Real 3D Studio Stage Only (Meja kayu hangat, deskmat matte, lampu tungsten, kabel coiled, keyboard 65% 3D presisi — TANPA panel kontrol ramai, TANPA audio, TANPA modal).
  2. **Fase 2:** Live Physical Typing, Web Audio API Engine & 5-Layer 3D Exploded View.
  3. **Fase 3:** Minimalist UI Controls (Slim Top Bar, Compact Bottom Workbench, Right-Click Keycap Menu, `ID / EN`).
  4. **Fase 4:** Business Flow (BOM Summary, LocalStorage Presets) & Flex UI/UX Spec Inspector (`?`).

---

## 2. Extreme UI Diet & Anti-Clutter Policy

* **80% Product Stage, 20% Chrome:** The 3D keyboard on the studio desk is always the hero.
* **Zero Wall-of-Text:** Never put long descriptive paragraphs inside cards or panels. Use short technical specs only (e.g., `62g · Creamy`).
* **Reference Moodboard Rule (`ref-moodboard.jpg`):** Use ONLY for warm tungsten desk-lamp lighting, matte felt deskmat texture, sculpted 3D keycap bevels, and color harmony. Never copy the floating pill navbar or stacked glass cards on the right.

---

## 3. Git & Version Control Policy (STRICT)

* **NEVER execute mutating Git commands** (`git commit`, `git push`, `git merge`, `git rebase`, `git reset`, `git checkout --`, `git clean`).
* After completing a phase, **ALWAYS** output a clean **Grouped Commit Plan** (Conventional Commits) for the user to run manually.

---

## 4. Three.js & Performance Guardrails (60fps Target)

* **Allowed 3D Dependencies:** `three` and `@types/three` ONLY. Do NOT load external `.glb`/`.gltf` files, heavy HDRI downloads, Tailwind, or bloated UI libraries. Build all 3D geometry & textures procedurally (CanvasTexture for keycap legends & desk/felt micro-grain).
* **Resource Discipline:** Reuse geometries and materials across the 68 keys (`InstancedMesh` or shared `BufferGeometry` + cached `CanvasTexture` per key). Always dispose Three.js geometries, materials, textures, and `WebGLRenderer` on component destroy.
* **Pixel Ratio Cap:** Clamp `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` to keep laptops cool and smooth at 60fps.
* **Svelte 5 Runes Only:** Strictly use `$state`, `$derived`, `$effect`, `$props`. Never mix legacy Svelte 4 syntax.

---

## 5. Mandatory Self-Review & Documentation Sync

* Before stopping at the end of a phase, run `npm run check` and `npm run build` (must pass with 0 errors).
* Keep `keycraft-studio-blueprint/` docs synced whenever architecture or file paths change.

---

## 6. Codebase & Architecture Guardrails
- **Svelte 5 Runes Only:** Use `$state`, `$derived`, `$effect`, `$props` cleanly. Do not mix legacy Svelte 4 `$:` reactive statements or `export let` props.
- **Zero Forbidden Dependencies:** Do NOT install Three.js, Spline, Tailwind, heavy UI component libraries, or external `.mp3`/`.wav` assets. Keep the bundle ultra-lightweight.
- **Bilingual Parity (`ID / EN`):** Every user-facing label, tooltip, error, and 12-topic Flex Spotlight explanation must live in `src/lib/i18n/translations.ts` or `src/lib/data/syllabusSpec.ts`—zero hardcoded copy in `.svelte` templates.
- **Safe Scope:** Never modify unrelated files outside the current phase's scope.

7. Penggunaan Gambar Referensi (`ref-moodboard.jpg` / gambar terlampir):
   - Perlakukan gambar ini HANYA sebagai referensi mood, pencahayaan studio hangat, tekstur material (matte deskmat, bevel keycap, kabel coiled), dan harmoni warna.
   - DILARANG meniru struktur layout dari gambar (jangan buat navbar pil melayang, tumpukan kartu kaca di sisi kanan, atau gizmo 3D).
   - Tetap gunakan tata letak Opsi A (Top Industrial Bar 48px + Center Stage lega + Collapsible Bottom Workbench) sesuai `02-UI-UX-SPEC.md` sebagai satu-satunya acuan struktur UI, sehingga hasil akhirnya terasa terinspirasi secara estetika namun lebih orisinal, fungsional, dan bersih.

8. Disiplin Arsitektur File & Keterhubungan Antar-Modul (`03-ARCHITECTURE.md`):
   - Ikuti secara ketat struktur direktori dan pemisahan tanggung jawab pada `03-ARCHITECTURE.md` (`src/styles/`, `src/lib/data/`, `src/lib/i18n/`, `src/lib/state/`, `src/lib/audio/`, dan `src/lib/components/`). DILARANG menumpuk seluruh logika, data, atau CSS di dalam `App.svelte`.
   - Jaga keterhubungan antar-file secara bersih dan konsisten: seluruh komponen wajib membaca/mengubah konfigurasi melalui store pusat (`src/lib/state/studio.svelte.ts`), mengambil seluruh teks UI dari `src/lib/i18n/translations.ts`, mengambil data statis dari `src/lib/data/`, dan memicu suara melalui `src/lib/audio/soundEngine.ts`.
   - Pastikan tidak ada *orphan file* (file yang dibuat tapi tidak pernah dipakai), ekspor mati (*unused exports*), atau *circular dependency* antar-modul.
   - Setiap kali selesai satu fase, audit kembali pohon folder (`src/`) dan jalur *import* untuk memastikan seluruh layer 2.5D, tab workbench, dan overlay saling terintegrasi tanpa ada bagian yang terputus. Jika ada penambahan file baru yang benar-benar diperlukan, tempatkan di folder yang sesuai dan langsung sinkronkan daftar strukturnya di `03-ARCHITECTURE.md`.