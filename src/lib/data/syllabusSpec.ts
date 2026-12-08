import type { BilingualText } from './catalog';

export interface SyllabusTopic {
  id: string;
  number: string;
  selector: string;
  title: BilingualText;
  principle: BilingualText;
  implementation: BilingualText;
  whyItWorks: BilingualText;
}

export const SYLLABUS_TOPICS: SyllabusTopic[] = [
  {
    id: 'topic-01',
    number: '01',
    selector: '[data-uiux-topic~="topic-01"]',
    title: {
      id: 'Pengenalan Konsep Definisi UI dan UX',
      en: 'Introduction to UI and UX Concepts'
    },
    principle: {
      id: 'Pemisahan & Harmoni UI Visual vs UX Pengalaman',
      en: 'Separation & Harmony of Visual UI vs Experiential UX'
    },
    implementation: {
      id: 'UI hadir melalui permukaan studio matte gelap, tipografi Swiss, dan bevel keycap 2.5D; UX hadir melalui pengetikan fisik langsung tanpa hambatan dan umpan balik akustik instan.',
      en: 'UI shines through matte dark studio surfaces, Swiss typography, and sculpted 2.5D keycaps; UX delivers zero-friction physical typing and instant acoustic clarity.'
    },
    whyItWorks: {
      id: 'Pengguna langsung merasakan produk secara visual dan fungsional sejak detik pertama tanpa membaca panduan panjang.',
      en: 'Users immediately see and feel the product from second one without wading through instructions.'
    }
  },
  {
    id: 'topic-02',
    number: '02',
    selector: '[data-uiux-topic~="topic-02"]',
    title: {
      id: 'Metode Perancangan User Interface',
      en: 'User Interface Design Methodology'
    },
    principle: {
      id: 'Task-Centered & Progressive Assembly Workflow',
      en: 'Task-Centered & Progressive Assembly Workflow'
    },
    implementation: {
      id: 'Alur perakitan mengikuti urutan fisik nyata dalam 4 tab berurutan: 01 Switches → 02 Keycaps → 03 Plate & Case → 04 Sound Lab.',
      en: 'Assembly mirrors real physical keyboard building in 4 sequential tabs: 01 Switches → 02 Keycaps → 03 Plate & Case → 04 Sound Lab.'
    },
    whyItWorks: {
      id: 'Mengurangi beban kognitif dengan memecah konfigurasi kompleks menjadi tahapan logis yang rapi.',
      en: 'Reduces cognitive load by breaking complex hardware choices into logical, digestible steps.'
    }
  },
  {
    id: 'topic-03',
    number: '03',
    selector: '[data-uiux-topic~="topic-03"]',
    title: {
      id: 'Memahami Pengguna / Klien',
      en: 'Understanding Users & Clients'
    },
    principle: {
      id: 'Menjawab Keraguan Utama Pembeli Keyboard Custom',
      en: 'Solving Core Buyer Anxiety Before Purchase'
    },
    implementation: {
      id: 'Telemetri langsung di Top Bar menampilkan tombol terakhir, gaya aktuasi (g), dan profil suara, dipadukan dukungan dwibahasa ID/EN.',
      en: 'Live Top Bar telemetry displays the last pressed key, actuation force (g), and sound profile alongside instant ID/EN localization.'
    },
    whyItWorks: {
      id: 'Pemula tidak perlu menghafal jargon teknis—cukup tekan tombol dan dengar karakter switch secara nyata.',
      en: 'Beginners do not have to memorize mechanical jargon—just type and hear the switch character live.'
    }
  },
  {
    id: 'topic-04',
    number: '04',
    selector: '[data-uiux-topic~="topic-04"]',
    title: {
      id: 'Fungsi Bisnis',
      en: 'Business Functions'
    },
    principle: {
      id: 'Transparansi Harga BOM, Retensi Preset & Konversi',
      en: 'Dynamic BOM Pricing, Preset Retention & Conversion'
    },
    implementation: {
      id: 'Kalkulasi harga Bill of Materials (BOM) real-time, penyimpanan preset ke localStorage, salin spesifikasi, serta slide-over Ringkasan & Reservasi.',
      en: 'Real-time Bill of Materials (BOM) pricing, localStorage preset persistence, spec export, and a slide-over Summary & Reservation sheet.'
    },
    whyItWorks: {
      id: 'Menjembatani eksplorasi kreatif dengan nilai bisnis nyata tanpa mengganggu area kerja utama.',
      en: 'Bridges creative customization with real e-commerce conversion without cluttering the workbench.'
    }
  },
  {
    id: 'topic-05',
    number: '05',
    selector: '[data-uiux-topic~="topic-05"]',
    title: {
      id: 'Prinsip-Prinsip Desain UI',
      en: 'UI Design Principles'
    },
    principle: {
      id: 'Hierarki Visual, Affordance Taktil & Error Forgiveness',
      en: 'Visual Hierarchy, Tactile Affordance & Error Forgiveness'
    },
    implementation: {
      id: '75% ruang didedikasikan untuk objek hero 2.5D, bevel tombol memberi sinyal bisa ditekan, dan tombol Reset menyediakan pemulihan instan.',
      en: '75% viewport dominance for the 2.5D hero rig, sculpted keycap bevels signaling pressability, and one-click Reset controls for safe experimentation.'
    },
    whyItWorks: {
      id: 'Pengguna bebas bereksperimen tanpa takut merusak konfigurasi karena setiap perubahan mudah dikembalikan.',
      en: 'Users experiment freely knowing every change provides immediate feedback and is effortlessly reversible.'
    }
  },
  {
    id: 'topic-06',
    number: '06',
    selector: '[data-uiux-topic~="topic-06"]',
    title: {
      id: 'Struktur Menu',
      en: 'Menu Structure'
    },
    principle: {
      id: 'Arsitektur Menu Multi-Tingkat Tanpa Redundansi',
      en: 'Multi-Tiered Non-Redundant Menu Architecture'
    },
    implementation: {
      id: 'Memadukan Top Industrial Bar (aksi global), Tabbed Workbench (kategori part), Presets Popover, dan Contextual Menu klik kanan langsung di tiap keycap.',
      en: 'Combines a Horizontal Top Bar (global actions), Tabbed Workbench (part categories), Presets Popover, and per-keycap Right-Click Contextual Menu.'
    },
    whyItWorks: {
      id: 'Setiap aksi berada tepat di lokasi konteksnya sehingga antarmuka tetap ringkas dan cepat dijangkau.',
      en: 'Every action lives exactly where the user expects it, keeping the chrome minimal and efficient.'
    }
  },
  {
    id: 'topic-07',
    number: '07',
    selector: '[data-uiux-topic~="topic-07"]',
    title: {
      id: 'Pemilihan Tipe Windows',
      en: 'Window Typology Selection'
    },
    principle: {
      id: '5 Tipe Window Berbeda Sesuai Tugas Spesifik',
      en: '5 Purpose-Matched Window Types'
    },
    implementation: {
      id: 'Primary Stage Window, Collapsible Bottom Drawer (Alt+H), Draggable Floating Palette (Acoustic HUD Alt+A), Slide-Over Sheet (Summary), dan Flex Inspector (?).',
      en: 'Primary Stage Window, Collapsible Bottom Drawer (Alt+H), Draggable Floating Palette (Acoustic HUD Alt+A), Slide-Over Sheet (Summary), and Flex Inspector (?).'
    },
    whyItWorks: {
      id: 'Alat bantu akustik bisa digeser bebas tanpa menutupi tombol yang sedang diuji.',
      en: 'Floating acoustic tools move freely out of the way while modal/sheet views isolate focused tasks.'
    }
  },
  {
    id: 'topic-08',
    number: '08',
    selector: '[data-uiux-topic~="topic-08"]',
    title: {
      id: 'Pemilihan Perangkat Interaksi',
      en: 'Interaction Device Selection'
    },
    principle: {
      id: 'Interaksi Dual-Modality: Keyboard Fisik + Pointer Presisi',
      en: 'Dual-Modality Input: Physical Keyboard + Precision Pointer'
    },
    implementation: {
      id: 'Mengetik di keyboard fisik menggerakkan 68 tombol 2.5D dan sintesis suara; mouse mendukung klik, klik kanan aksen, drag HUD, dan pintasan aman Alt+E/A/H/L.',
      en: 'Physical keystrokes actuate all 68 2.5D keys and Web Audio DSP; mouse supports click, right-click accents, HUD dragging, and safe Alt+E/A/H/L shortcuts.'
    },
    whyItWorks: {
      id: 'Modifier Alt mencegah huruf biasa saat mengetik memicu shortcut secara tidak sengaja.',
      en: 'Alt-modified shortcuts prevent normal typing letters from accidentally triggering studio commands.'
    }
  },
  {
    id: 'topic-09',
    number: '09',
    selector: '[data-uiux-topic~="topic-09"]',
    title: {
      id: 'Memilih Screen-Based Controls',
      en: 'Selecting Screen-Based Controls'
    },
    principle: {
      id: 'Kontrol Tepat Guna Berdasarkan Tipe Data',
      en: 'Data-Matched Screen Controls'
    },
    implementation: {
      id: 'Radio Cards (Switches), Color Swatches (Keycaps & Case), Segmented Control (ID/EN & Legend), Range Slider (Volume & Tilt), Toggle Switch, dan Text Input (Preset).',
      en: 'Radio Cards (Switches), Color Swatches (Keycaps & Case), Segmented Controls (ID/EN & Legend), Range Sliders (Volume & Tilt), Toggles, and Text Input (Presets).'
    },
    whyItWorks: {
      id: 'Setiap tipe input meminimalkan salah klik dan langsung mengomunikasikan rentang pilihan yang tersedia.',
      en: 'Every control communicates its valid state range at a glance and minimizes input friction.'
    }
  },
  {
    id: 'topic-10',
    number: '10',
    selector: '[data-uiux-topic~="topic-10"]',
    title: {
      id: 'Menerapkan Graphics, Icons, Images dan Warna',
      en: 'Applying Graphics, Icons, Images & Color'
    },
    principle: {
      id: 'Grafis Vektor Presisi, Shader Material & Palet Terkendali',
      en: 'Precision Vector Graphics, Material Shaders & Controlled Palette'
    },
    implementation: {
      id: '5-layer hardware 2.5D (PCB jalur tembaga SVG, switch stem, plate shader), kabel coiled SVG, ikon monoline, palet matte gelap beraksen brass, dan waveform Canvas.',
      en: '5-layer 2.5D hardware (copper-trace SVG PCB, switch stems, plate shaders), coiled aviator cable SVG, monoline icons, matte dark + brass palette, and Canvas waveform.'
    },
    whyItWorks: {
      id: 'Menghasilkan ketajaman retina di semua DPI dengan beban aset mendekati nol tanpa gambar berat.',
      en: 'Delivers razor-sharp clarity at any DPI with near-zero payload and cohesive studio lighting.'
    }
  },
  {
    id: 'topic-11',
    number: '11',
    selector: '[data-uiux-topic~="topic-11"]',
    title: {
      id: 'Pengorganisasian dan Penyusunan Windows dan Halaman',
      en: 'Organizing Windows & Page Layout'
    },
    principle: {
      id: 'Disiplin Spasial 100vw×100vh & Progressive Disclosure',
      en: '100vw×100vh Spatial Discipline & Progressive Disclosure'
    },
    implementation: {
      id: 'Viewport terkunci tanpa scrollbar halaman; Bottom Workbench bisa dilipat ke 38px (Alt+H) agar panggung keyboard tampil maksimal.',
      en: 'Locked viewport with zero page scrollbars; Bottom Workbench collapses smoothly to 38px (Alt+H) to showcase the keyboard stage.'
    },
    whyItWorks: {
      id: 'Menjaga fokus penuh pada objek desain layaknya perangkat lunak CAD atau audio workstation profesional.',
      en: 'Maintains laser focus on the crafted hardware just like a native industrial CAD or studio workstation.'
    }
  },
  {
    id: 'topic-12',
    number: '12',
    selector: '[data-uiux-topic~="topic-12"]',
    title: {
      id: 'Membuat Project UI',
      en: 'Building a Complete UI Project'
    },
    principle: {
      id: 'Integrasi Menyeluruh: Arsitektur, Audio DSP & Self-Documentation',
      en: 'End-to-End Integration: Architecture, Audio DSP & Self-Documentation'
    },
    implementation: {
      id: 'Aplikasi Svelte 5 Runes + TypeScript lokal yang menyatukan state reaktif, Web Audio API tanpa aset, dwibahasa penuh, dan Flex Spec Inspector interaktif.',
      en: 'A cohesive local Svelte 5 Runes + TypeScript app uniting reactive state, zero-asset Web Audio DSP, full bilingual copy, and this interactive Flex Spec Inspector.'
    },
    whyItWorks: {
      id: 'Membuktikan seluruh 12 prinsip UI/UX tidak sekadar teori di slide, melainkan hidup dan bisa diuji langsung.',
      en: 'Proves all 12 UI/UX principles are not just slide theory—they are live, interactive, and verifiable.'
    }
  }
];
