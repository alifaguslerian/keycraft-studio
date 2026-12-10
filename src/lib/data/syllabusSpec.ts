import type { BilingualText } from './catalog';

export interface SyllabusTopic {
  id: string;
  number: string;
  selector: string;
  title: BilingualText;
  principle: BilingualText;
  implementation: BilingualText;
  whyItWorks: BilingualText;
  demoCue: BilingualText;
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
      id: 'UI itu tampilan visual yang dilihat, sedangkan UX itu rasa dan kemudahan saat dipakai.',
      en: 'UI is the visual surface you see; UX is how smooth and intuitive it feels to use.'
    },
    implementation: {
      id: 'Di tengah ini UI-nya berupa panggung keyboard 3D matte gelap. UX-nya langsung terasa—begitu tombol ditekan, keycap 3D turun dan suaranya langsung keluar.',
      en: 'In the center here, UI is the matte dark 3D studio stage. UX happens right away—press any key and the 3D cap moves with instant switch sound.'
    },
    whyItWorks: {
      id: 'Pengguna langsung paham bentuk sekaligus rasa produknya tanpa perlu baca panduan panjang.',
      en: 'Users immediately see the craft and feel the product without reading a manual.'
    },
    demoCue: {
      id: 'Tekan beberapa tombol di keyboard laptop sekarang.',
      en: 'Press a few physical keys right now.'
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
      id: 'Alur UI disusun mengikuti urutan kerja asli pengguna (task-centered), bukan acak.',
      en: 'The interface follows the user’s real assembly workflow step by step (task-centered).'
    },
    implementation: {
      id: 'Di panel kanan ini tersusun urut dari atas ke bawah sesuai proses rakit keyboard asli: 01 Switch, 02 Keycap, 03 Plate & Case, sampai 04 Akustik.',
      en: 'On the right panel here, controls flow top to bottom like a real build: 01 Switches, 02 Keycaps, 03 Plate & Case, down to 04 Acoustics.'
    },
    whyItWorks: {
      id: 'Alurnya runtut jadi pengguna pemula maupun pro tidak bingung harus mulai dari mana.',
      en: 'The clear sequence keeps cognitive load low so anyone knows where to start.'
    },
    demoCue: {
      id: 'Tunjuk urutan 01 → 02 → 03 → 04 di panel kanan.',
      en: 'Point down modules 01 → 02 → 03 → 04 on the right.'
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
      id: 'Desain berangkat dari masalah utama pembeli, yaitu takut salah beli switch tanpa tahu suaranya.',
      en: 'Good design solves the buyer’s biggest fear: picking the wrong switch without hearing it.'
    },
    implementation: {
      id: 'Di bar bawah ini tampil ringkasan rakitan aktif, lalu di kanan ada diagram switch dan tes suara langsung, plus tombol ganti bahasa ID/EN.',
      en: 'Along the bottom bar here is the active build summary, paired with switch previews, live sound testing on the right, and instant ID/EN switching.'
    },
    whyItWorks: {
      id: 'Pemula tidak perlu hafal istilah teknis—tinggal klik dan dengar sendiri beda tiap switch.',
      en: 'Beginners skip the jargon—just click and hear each switch profile live.'
    },
    demoCue: {
      id: 'Ganti profil switch di kanan atau klik ID/EN (Alt+L).',
      en: 'Switch profiles on the right or toggle ID/EN (Alt+L).'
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
      id: 'UI membantu sisi bisnis lewat transparansi harga, simpan rakitan, dan alur konversi yang jelas.',
      en: 'UI supports business goals through live price transparency, saved builds, and smooth checkout.'
    },
    implementation: {
      id: 'Di bar bawah ini ada tombol Ringkasan yang otomatis menghitung total harga BOM tiap ganti part, lengkap dengan tombol Simpan Preset.',
      en: 'On the bottom bar here, the Summary button updates total BOM pricing live on every part swap, right beside Save Build.'
    },
    whyItWorks: {
      id: 'Tidak ada harga kaget di akhir, dan pengguna bisa simpan racikannya sebelum pesan.',
      en: 'Eliminates checkout sticker shock and keeps users coming back to saved builds.'
    },
    demoCue: {
      id: 'Klik tombol kuning Ringkasan untuk lihat rincian harga BOM.',
      en: 'Click the brass Summary button to open the live BOM sheet.'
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
      id: 'Menerapkan hierarki visual jelas, sinyal tombol bisa ditekan (affordance), dan aman dari salah klik.',
      en: 'Built on clear visual hierarchy, tactile affordance, instant feedback, and error forgiveness.'
    },
    implementation: {
      id: 'Di tengah ini panggung 3D mendominasi layar biar fokus ke produk, bentuk keycap cekung terasa bisa ditekan, dan di bar bawah ada tombol Reset instan.',
      en: 'In the center here, the 3D stage dominates focus, sculpted keycaps invite pressing, and the bottom bar offers one-click Reset.'
    },
    whyItWorks: {
      id: 'Pengguna bebas coba-coba warna dan part tanpa takut rakitannya berantakan.',
      en: 'Users experiment freely knowing every change is reversible in one click.'
    },
    demoCue: {
      id: 'Tunjuk keycap 3D di tengah dan ikon Reset di bar bawah.',
      en: 'Point to the 3D keycaps and the Reset icon at the bottom.'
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
      id: 'Menu dibagi per tingkatan supaya rapi dan tidak ada tombol bertumpuk yang bikin bingung.',
      en: 'Menus are tiered cleanly so global, category, and object actions never clutter each other.'
    },
    implementation: {
      id: 'Di bar atas ini menu global (Workbench, Explode 3D, Sound Lab, bahasa). Di kanan menu part, di bawah kamera & ringkasan, plus klik kanan tombol untuk menu aksen.',
      en: 'Up top here are global modes and utilities; on the right are part controls; at the bottom are cameras & BOM; and right-clicking a 3D key opens its own menu.'
    },
    whyItWorks: {
      id: 'Setiap aksi ada di lokasi yang paling masuk akal, jadi cepat ditemukan.',
      en: 'Every command lives right where you expect it, keeping the UI lean.'
    },
    demoCue: {
      id: 'Tunjuk bar atas, lalu klik kanan salah satu keycap 3D.',
      en: 'Point to the top bar, then right-click any 3D keycap.'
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
      id: 'Tiap tugas memakai tipe jendela berbeda sesuai tingkat fokusnya.',
      en: 'Each task uses the right window type matched to its focus level.'
    },
    implementation: {
      id: 'Di sini ada panggung utama 3D, panel kanan yang bisa dilipat (Alt+H), jendela melayang Sound Lab di atas keyboard ini (Alt+A), popover, dan slide-over Ringkasan.',
      en: 'We combine the primary 3D stage, collapsible right rail (Alt+H), this floating Sound Lab halo above the board (Alt+A), popovers, and a slide-over Summary.'
    },
    whyItWorks: {
      id: 'Tes suara melayang ringan tanpa mengganggu, sementara Ringkasan BOM punya ruang fokus sendiri.',
      en: 'Quick tools float cleanly over the desk while BOM review stays isolated.'
    },
    demoCue: {
      id: 'Klik Play di jendela Sound Lab di atas keyboard ini.',
      en: 'Click Play on the Sound Lab halo above the keyboard.'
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
      id: 'Mendukung dua perangkat sekaligus—keyboard fisik dan mouse—tanpa bentrok shortcut.',
      en: 'Supports dual-modality input—physical keyboard and mouse—with zero shortcut conflicts.'
    },
    implementation: {
      id: 'Ketik di keyboard laptop langsung menggerakkan 68 tombol 3D dan suaranya. Mouse untuk klik tombol, klik kanan warna aksen, dan shortcut pakai Alt (Alt+E/A/H/L).',
      en: 'Typing physically actuates all 68 3D keys and audio; the mouse clicks keys, opens right-click accents, and global hotkeys safely use Alt (Alt+E/A/H/L).'
    },
    whyItWorks: {
      id: 'Pakai tombol Alt biar saat mengetik huruf biasa tidak sengaja memicu Explode atau menutup panel.',
      en: 'Alt modifiers ensure normal typing never accidentally triggers studio commands.'
    },
    demoCue: {
      id: 'Ketik 1 kata di laptop lalu klik tombol 3D pakai mouse.',
      en: 'Type a word on your laptop, then click a 3D key with the mouse.'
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
      id: 'Tiap pilihan memakai kontrol layar yang pas dengan tipe datanya, bukan dropdown semua.',
      en: 'Every option uses a data-matched screen control instead of buried generic dropdowns.'
    },
    implementation: {
      id: 'Di panel kanan ini ada Radio Card untuk switch, Swatch warna untuk keycap & case, Segmented untuk legenda, Slider untuk volume, dan Toggle untuk Lampu Meja.',
      en: 'On the right panel here: Radio Cards for switches, Color Swatches for keycaps & case, Segmented legends, Volume Slider, and Desk Lamp Toggle.'
    },
    whyItWorks: {
      id: 'Semua opsi langsung kelihatan sekilas, jadi jauh lebih cepat dipilih dan minim salah klik.',
      en: 'Options stay visible at a glance, speeding up customization with fewer mistakes.'
    },
    demoCue: {
      id: 'Tunjuk Radio, Swatch warna, Segmented, dan Slider di kanan.',
      en: 'Point out the Radios, Swatches, Segmented bar, and Slider on the right.'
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
      id: 'Grafis, tekstur, ikon, dan warna dipakai untuk menjelaskan struktur produk, bukan sekadar hiasan.',
      en: 'Graphics, textures, icons, and color clarify hardware structure rather than adding clutter.'
    },
    implementation: {
      id: 'Di tengah ini 5 layer 3D terbuka diagonal—dari Keycaps, Switch, Plate, PCB, sampai CNC Case—semuanya dibuat prosedural dari kode dengan warna gelap + aksen brass.',
      en: 'In the center here, all 5 3D layers cascade diagonally—Keycaps, Switches, Plate, PCB, and CNC Case—generated 100% procedurally in dark matte + brass.'
    },
    whyItWorks: {
      id: 'Tampilannya tajam, ringan di browser, dan langsung menjelaskan isi dalam keyboard.',
      en: 'Stays razor-sharp and lightweight while teaching internal hardware anatomy instantly.'
    },
    demoCue: {
      id: 'Klik Studio / Ketik / Detail di bar bawah untuk lihat 5 layer.',
      en: 'Toggle Studio / Typing / Detail at the bottom to inspect all 5 layers.'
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
      id: 'Layout dikunci penuh satu layar (100vw×100vh) tanpa scrollbar, dan panel bisa disembunyikan.',
      en: 'Viewport locks cleanly to 100vw×100vh with zero scrollbars and progressive disclosure.'
    },
    implementation: {
      id: 'Panel kanan ini bisa dilipat lewat Alt+H dan otomatis hilang saat Explode 3D, jadi panggung 3D di tengah selalu dapat ruang paling lega.',
      en: 'This right panel collapses with Alt+H and auto-clears during Explode 3D so the 3D stage always gets maximum breathing room.'
    },
    whyItWorks: {
      id: 'Rasanya tenang dan fokus seperti software desain atau studio profesional.',
      en: 'Delivers the calm spatial focus of a native CAD or audio studio tool.'
    },
    demoCue: {
      id: 'Tekan Alt+H (atau ikon lipat kanan atas) untuk tes ruang lega.',
      en: 'Press Alt+H (or the top-right collapse button) to clear the stage.'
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
      id: 'Menyatukan seluruh 12 teori UI/UX menjadi satu produk nyata yang berjalan lancar.',
      en: 'Uniting all 12 UI/UX principles into one cohesive, smooth production application.'
    },
    implementation: {
      id: 'Aplikasi ini menggabungkan Svelte 5, Three.js 3D prosedural ringan, Web Audio tanpa MP3, dwibahasa ID/EN, dan mode Flex Spotlight ini sebagai bukti langsungnya.',
      en: 'Brings together Svelte 5, lightweight procedural Three.js, zero-asset Web Audio, ID/EN switching, and this live Flex Spotlight walkthrough.'
    },
    whyItWorks: {
      id: 'Membuktikan 12 materi UI/UX bukan cuma teori di slide, tapi benar-benar hidup dan bisa dicoba.',
      en: 'Proves all 12 UI/UX topics aren’t just slide theory—they’re live and interactive.'
    },
    demoCue: {
      id: 'Tekan Esc untuk kembali ke panggung utama & tutup presentasi.',
      en: 'Press Esc to return to the hero workbench and wrap up.'
    }
  }
];
