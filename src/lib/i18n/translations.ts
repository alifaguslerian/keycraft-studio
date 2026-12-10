export type Lang = 'id' | 'en';

export interface TranslationSchema {
  brand: {
    subtitle: string;
    model: string;
  };
  topbar: {
    workbench: string;
    explode: string;
    soundLab: string;
    presets: string;
    specTooltip: string;
    summary: string;
    saveBuild: string;
    langToggleAria: string;
    hidePanel: string;
    showPanel: string;
  };
  stage: {
    camStudio: string;
    camTyping: string;
    camDetail: string;
    cameraAria: string;
    typingHint: string;
    explodedHint: string;
    rightClickHint: string;
    layerKeycaps: string;
    layerSwitches: string;
    layerPlate: string;
    layerPcb: string;
    layerCase: string;
    pcbSubtitle: string;
    layerKeycapsDetail: string;
    layerPlateDetail: string;
    layerPcbDetail: string;
    layerCaseDetail: string;
    layerBadgeKeycaps: string;
    layerBadgeSwitches: string;
    layerBadgePlate: string;
    layerBadgePcb: string;
    layerBadgeCase: string;
  };
  workbench: {
    secSwitch: string;
    secKeycaps: string;
    secHardware: string;
    secAcoustics: string;
    resetBuild: string;
    actuationLabel: string;
    travelLabel: string;
    included: string;
    themeSection: string;
    legendSection: string;
    legendClassic: string;
    legendMinimal: string;
    legendBlank: string;
    customAccentsHint: string;
    resetAccents: string;
    plateSection: string;
    caseSection: string;
    volumeLabel: string;
    stabilizerBoost: string;
    deskLamp: string;
    testSoundBtn: string;
    playingDemo: string;
    typingTestReset: string;
    wpmLabel: string;
    typingPhrase: string;
  };
  hud: {
    title: string;
    soundProfilePrefix: string;
    peakDb: string;
    mute: string;
    unmute: string;
    close: string;
    playDemo: string;
    idleSignal: string;
  };
  contextMenu: {
    accentTitle: string;
    resetKey: string;
    testAcoustic: string;
    mountedSwitch: string;
    stabilizedTag: string;
    standardTag: string;
  };
  presets: {
    title: string;
    placeholder: string;
    saveBtn: string;
    emptyTitle: string;
    emptyHint: string;
    loadBtn: string;
    deleteBtn: string;
    savedToast: string;
    defaultName: string;
  };
  summary: {
    title: string;
    subtitle: string;
    baseKit: string;
    switchesLine: string;
    keycapsLine: string;
    plateLine: string;
    caseLine: string;
    customKeysLine: string;
    totalLabel: string;
    savePresetLabel: string;
    copySpec: string;
    copiedSpec: string;
    confirmOrder: string;
    orderConfirmedTitle: string;
    orderConfirmedDesc: string;
    orderCodeLabel: string;
    newBuildBtn: string;
    close: string;
  };
  spec: {
    modalTitle: string;
    modalSubtitle: string;
    enterSpotlight: string;
    close: string;
    spotlightTitle: string;
    spotlightProgress: string;
    openGrid: string;
    prev: string;
    next: string;
    exitSpotlight: string;
    principleLabel: string;
    implementationLabel: string;
    whyLabel: string;
    demoLabel: string;
    clickToInspect: string;
  };
}

export const TRANSLATIONS: Record<Lang, TranslationSchema> = {
  id: {
    brand: {
      subtitle: 'STUDIO',
      model: 'TYPE-65'
    },
    topbar: {
      workbench: 'Workbench',
      explode: 'Explode 3D',
      soundLab: 'Sound Lab',
      presets: 'Preset',
      specTooltip: 'Inspektor UI/UX (12 Materi)',
      summary: 'Ringkasan',
      saveBuild: 'Simpan',
      langToggleAria: 'Ganti bahasa Indonesia atau Inggris',
      hidePanel: 'Sembunyikan Panel (Alt+H)',
      showPanel: 'Tampilkan Panel (Alt+H)'
    },
    stage: {
      camStudio: 'Studio',
      camTyping: 'Ketik',
      camDetail: 'Detail',
      cameraAria: 'Sudut Kamera Studio',
      typingHint: 'Ketik langsung di keyboard Anda · Klik kanan tombol 3D untuk aksen warna',
      explodedHint: 'Mode 5-Layer Exploded Aktif · Tekan Alt+E untuk merakit kembali',
      rightClickHint: 'Klik kanan tombol 3D',
      layerKeycaps: '01 KEYCAPS',
      layerSwitches: '02 SWITCHES',
      layerPlate: '03 SWITCH PLATE',
      layerPcb: '04 HOT-SWAP PCB',
      layerCase: '05 CNC CASE',
      pcbSubtitle: 'Hot-Swap 5-Pin · STM32',
      layerKeycapsDetail: 'Cherry Profile · Double-Shot PBT 1.5mm · 68 Tombol (16.0u)',
      layerPlateDetail: '68 Cutout Presisi · Penentu Kekakuan & Resonansi Suara',
      layerPcbDetail: 'FR4 1.6mm · Jalur Tembaga Emas · Socket 5-Pin · Port USB-C',
      layerCaseDetail: 'Aluminium 6063 CNC Unibody · Kemiringan 8.8° · Busa Poron',
      layerBadgeKeycaps: 'PBT 1.5mm',
      layerBadgeSwitches: '68× MX',
      layerBadgePlate: '1.5mm CNC',
      layerBadgePcb: 'REV 2.4',
      layerBadgeCase: '8.8° WEDGE'
    },
    workbench: {
      secSwitch: '01 / PILIHAN SWITCH',
      secKeycaps: '02 / KEYCAP & LEGENDA',
      secHardware: '03 / PLATE & CHASSIS',
      secAcoustics: '04 / AKUSTIK & UJI SUARA',
      resetBuild: 'Reset Rakitan',
      actuationLabel: 'Aktuasi',
      travelLabel: 'Travel',
      included: 'Std',
      themeSection: 'Tema Keycap',
      legendSection: 'Legenda',
      legendClassic: 'Klasik',
      legendMinimal: 'Minimal',
      legendBlank: 'Polos',
      customAccentsHint: 'Klik kanan tombol 3D untuk aksen warna',
      resetAccents: 'Reset Aksen',
      plateSection: 'Switch Plate',
      caseSection: 'Chassis CNC',
      volumeLabel: 'Volume',
      stabilizerBoost: 'Stab Boost',
      deskLamp: 'Lampu Meja',
      testSoundBtn: 'UJI SUARA KETIKAN',
      playingDemo: 'MEMUTAR DEMO...',
      typingTestReset: 'Ulang Tes',
      wpmLabel: 'WPM',
      typingPhrase: 'the quick brown fox jumps over the studio desk'
    },
    hud: {
      title: 'MODE UJI AKUSTIK',
      soundProfilePrefix: 'PROFIL SUARA',
      peakDb: 'PEAK',
      mute: 'Bisukan',
      unmute: 'Aktifkan Suara',
      close: 'Tutup',
      playDemo: 'Putar Demo Ketikan',
      idleSignal: 'Ketik di keyboard atau klik tombol 3D'
    },
    contextMenu: {
      accentTitle: 'Warna Aksen Keycap',
      resetKey: 'Reset Tombol Ini',
      testAcoustic: 'Uji Suara Tombol',
      mountedSwitch: 'Switch Terpasang',
      stabilizedTag: 'Stabilized 2u+',
      standardTag: 'Standar 1u'
    },
    presets: {
      title: 'Preset Tersimpan',
      placeholder: 'Nama rakitan (mis. Meja Kerja 65)',
      saveBtn: 'Simpan',
      emptyTitle: 'Belum ada preset tersimpan',
      emptyHint: 'Simpan konfigurasi saat ini agar bisa dimuat kembali kapan saja.',
      loadBtn: 'Muat',
      deleteBtn: 'Hapus',
      savedToast: 'Tersimpan',
      defaultName: 'Studio Build'
    },
    summary: {
      title: 'Ringkasan Rakitan & BOM',
      subtitle: 'KEYCRAFT // TYPE-65 Custom Mechanical Kit',
      baseKit: 'Base Kit 65% (PCB Hot-Swap + Foam + Coiled Cable)',
      switchesLine: 'Switch Pack (68×)',
      keycapsLine: 'Set Keycap',
      plateLine: 'Switch Plate',
      caseLine: 'Chassis CNC',
      customKeysLine: 'Aksen Keycap Kustom',
      totalLabel: 'Estimasi Total',
      savePresetLabel: 'Simpan sebagai Preset Lokal',
      copySpec: 'Salin Spesifikasi',
      copiedSpec: 'Spesifikasi Disalin',
      confirmOrder: 'Konfirmasi Rakitan Studio',
      orderConfirmedTitle: 'Rakitan Studio Terdaftar',
      orderConfirmedDesc: 'Simulasi reservasi lokal berhasil dicatat. Tidak ada transaksi jaringan yang dilakukan.',
      orderCodeLabel: 'Kode Referensi',
      newBuildBtn: 'Kembali ke Workbench',
      close: 'Tutup'
    },
    spec: {
      modalTitle: 'Inspektor Spesifikasi UI/UX',
      modalSubtitle: 'Pemetaan 12 Materi Silabus HCI & Desain UI/UX ke implementasi nyata di KEYCRAFT // Studio.',
      enterSpotlight: 'Masuk Mode Flex Spotlight',
      close: 'Tutup',
      spotlightTitle: 'FLEX SPOTLIGHT',
      spotlightProgress: 'Materi',
      openGrid: 'Lihat Semua 12',
      prev: 'Sebelumnya',
      next: 'Berikutnya',
      exitSpotlight: 'Keluar Spotlight',
      principleLabel: 'Konsep Materi',
      implementationLabel: 'Implementasi di KEYCRAFT',
      whyLabel: 'Mengapa Efektif',
      demoLabel: 'Poin Demo',
      clickToInspect: 'Klik materi untuk menyorot elemen UI & menampilkan panduan penjelasan'
    }
  },
  en: {
    brand: {
      subtitle: 'STUDIO',
      model: 'TYPE-65'
    },
    topbar: {
      workbench: 'Workbench',
      explode: 'Explode 3D',
      soundLab: 'Sound Lab',
      presets: 'Presets',
      specTooltip: 'UI/UX Spec Inspector (12 Topics)',
      summary: 'Summary',
      saveBuild: 'Save Build',
      langToggleAria: 'Switch between Indonesian and English',
      hidePanel: 'Hide Panel (Alt+H)',
      showPanel: 'Show Panel (Alt+H)'
    },
    stage: {
      camStudio: 'Studio',
      camTyping: 'Typing',
      camDetail: 'Detail',
      cameraAria: 'Studio Camera Angle',
      typingHint: 'Type on your physical keyboard · Right-click any 3D keycap for accents',
      explodedHint: '5-Layer Exploded View Active · Press Alt+E to reassemble',
      rightClickHint: 'Right-click any 3D key',
      layerKeycaps: '01 KEYCAPS',
      layerSwitches: '02 SWITCHES',
      layerPlate: '03 SWITCH PLATE',
      layerPcb: '04 HOT-SWAP PCB',
      layerCase: '05 CNC CASE',
      pcbSubtitle: '5-Pin Hot-Swap · STM32',
      layerKeycapsDetail: 'Cherry Profile · 1.5mm Double-Shot PBT · 68 Keys (16.0u)',
      layerPlateDetail: '68 Precision Cutouts · Shapes Typing Flex & Resonance',
      layerPcbDetail: '1.6mm FR4 · Gold Copper Traces · 5-Pin Sockets · USB-C',
      layerCaseDetail: '6063 Unibody CNC Aluminum · 8.8° Wedge · Poron Foam',
      layerBadgeKeycaps: '1.5mm PBT',
      layerBadgeSwitches: '68× MX',
      layerBadgePlate: '1.5mm CNC',
      layerBadgePcb: 'REV 2.4',
      layerBadgeCase: '8.8° WEDGE'
    },
    workbench: {
      secSwitch: '01 / SWITCH SELECTION',
      secKeycaps: '02 / KEYCAPS & LEGENDS',
      secHardware: '03 / PLATE & CHASSIS',
      secAcoustics: '04 / ACOUSTICS & TESTING',
      resetBuild: 'Reset Build',
      actuationLabel: 'Actuation',
      travelLabel: 'Travel',
      included: 'Std',
      themeSection: 'Keycap Theme',
      legendSection: 'Legends',
      legendClassic: 'Classic',
      legendMinimal: 'Minimal',
      legendBlank: 'Blank',
      customAccentsHint: 'Right-click any 3D keycap to customize',
      resetAccents: 'Reset Accents',
      plateSection: 'Switch Plate',
      caseSection: 'CNC Chassis',
      volumeLabel: 'Volume',
      stabilizerBoost: 'Stab Boost',
      deskLamp: 'Desk Lamp',
      testSoundBtn: 'PRESS KEYS TO TEST SOUND',
      playingDemo: 'PLAYING DEMO...',
      typingTestReset: 'Reset',
      wpmLabel: 'WPM',
      typingPhrase: 'the quick brown fox jumps over the studio desk'
    },
    hud: {
      title: 'SOUND TEST MODE',
      soundProfilePrefix: 'SOUND PROFILE',
      peakDb: 'PEAK',
      mute: 'Mute',
      unmute: 'Unmute',
      close: 'Close',
      playDemo: 'Play Typing Demo',
      idleSignal: 'Type on keyboard or click any 3D key'
    },
    contextMenu: {
      accentTitle: 'Keycap Accent Color',
      resetKey: 'Reset This Key',
      testAcoustic: 'Test Key Acoustic',
      mountedSwitch: 'Mounted Switch',
      stabilizedTag: 'Stabilized 2u+',
      standardTag: 'Standard 1u'
    },
    presets: {
      title: 'Saved Presets',
      placeholder: 'Build name (e.g. Daily Studio 65)',
      saveBtn: 'Save',
      emptyTitle: 'No saved presets yet',
      emptyHint: 'Save your current configuration to reload it anytime.',
      loadBtn: 'Load',
      deleteBtn: 'Delete',
      savedToast: 'Saved',
      defaultName: 'Studio Build'
    },
    summary: {
      title: 'Build Summary & BOM',
      subtitle: 'KEYCRAFT // TYPE-65 Custom Mechanical Kit',
      baseKit: '65% Base Kit (Hot-Swap PCB + Foam + Coiled Cable)',
      switchesLine: 'Switch Pack (68×)',
      keycapsLine: 'Keycap Set',
      plateLine: 'Switch Plate',
      caseLine: 'CNC Chassis',
      customKeysLine: 'Custom Accent Keycaps',
      totalLabel: 'Estimated Total',
      savePresetLabel: 'Save as Local Preset',
      copySpec: 'Copy Build Spec',
      copiedSpec: 'Spec Copied',
      confirmOrder: 'Confirm Studio Build',
      orderConfirmedTitle: 'Studio Build Reserved',
      orderConfirmedDesc: 'Local reservation simulation recorded. No network transaction was performed.',
      orderCodeLabel: 'Reference Code',
      newBuildBtn: 'Back to Workbench',
      close: 'Close'
    },
    spec: {
      modalTitle: 'UI/UX Spec Inspector',
      modalSubtitle: 'Mapping all 12 HCI & UI/UX syllabus topics directly to live features in KEYCRAFT // Studio.',
      enterSpotlight: 'Enter Flex Spotlight Mode',
      close: 'Close',
      spotlightTitle: 'FLEX SPOTLIGHT',
      spotlightProgress: 'Topic',
      openGrid: 'View All 12',
      prev: 'Previous',
      next: 'Next',
      exitSpotlight: 'Exit Spotlight',
      principleLabel: 'Core Concept',
      implementationLabel: 'Implementation in KEYCRAFT',
      whyLabel: 'Why It Works',
      demoLabel: 'Live Demo Cue',
      clickToInspect: 'Click any topic to spotlight the UI element with presentation notes'
    }
  }
};
