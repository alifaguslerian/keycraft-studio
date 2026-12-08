export type Lang = 'id' | 'en';

export interface TranslationSchema {
  brand: {
    subtitle: string;
    model: string;
  };
  topbar: {
    readyTelemetry: string;
    explode: string;
    audioHud: string;
    presets: string;
    specTooltip: string;
    summary: string;
    langToggleAria: string;
  };
  stage: {
    typingHint: string;
    explodedHint: string;
    rightClickHint: string;
    layerKeycaps: string;
    layerSwitches: string;
    layerPlate: string;
    layerPcb: string;
    layerCase: string;
    pcbSubtitle: string;
  };
  workbench: {
    tabSwitches: string;
    tabKeycaps: string;
    tabPlateCase: string;
    tabSoundLab: string;
    resetBuild: string;
    collapse: string;
    expand: string;
    actuationLabel: string;
    travelLabel: string;
    included: string;
    themeSection: string;
    legendSection: string;
    legendClassic: string;
    legendMinimal: string;
    legendBlank: string;
    customAccentsTitle: string;
    customAccentsHint: string;
    resetAccents: string;
    plateSection: string;
    caseSection: string;
    volumeLabel: string;
    tiltLabel: string;
    stabilizerBoost: string;
    deskLamp: string;
    typingTestLabel: string;
    typingTestReset: string;
    wpmLabel: string;
    accuracyLabel: string;
    typingPhrase: string;
  };
  hud: {
    title: string;
    dragHint: string;
    peakDb: string;
    mute: string;
    unmute: string;
    close: string;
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
      readyTelemetry: 'Ketik di keyboard fisik atau klik tombol 2.5D',
      explode: 'Explode',
      audioHud: 'Audio HUD',
      presets: 'Preset',
      specTooltip: 'Inspektor Spesifikasi UI/UX (12 Materi)',
      summary: 'Ringkasan',
      langToggleAria: 'Ganti bahasa Indonesia atau Inggris'
    },
    stage: {
      typingHint: 'Ketik langsung di keyboard Anda · Klik kanan keycap untuk warna aksen',
      explodedHint: 'Mode 5-Layer Exploded Aktif · Tekan Alt+E untuk merakit kembali',
      rightClickHint: 'Klik kanan tombol',
      layerKeycaps: '01 KEYCAPS',
      layerSwitches: '02 SWITCHES',
      layerPlate: '03 PLATE',
      layerPcb: '04 HOT-SWAP PCB',
      layerCase: '05 CNC CASE',
      pcbSubtitle: 'FR4 1.6mm · Hot-Swap · USB-C'
    },
    workbench: {
      tabSwitches: '01 Switches',
      tabKeycaps: '02 Keycaps',
      tabPlateCase: '03 Plate & Case',
      tabSoundLab: '04 Sound Lab',
      resetBuild: 'Reset',
      collapse: 'Lipat',
      expand: 'Buka',
      actuationLabel: 'Aktuasi',
      travelLabel: 'Travel',
      included: 'Termasuk',
      themeSection: 'Tema Keycap (PBT Double-Shot)',
      legendSection: 'Gaya Legenda',
      legendClassic: 'Klasik',
      legendMinimal: 'Minimal',
      legendBlank: 'Polos',
      customAccentsTitle: 'Aksen Per-Tombol',
      customAccentsHint: 'Klik kanan tombol mana pun di panggung untuk mengganti warna aksennya.',
      resetAccents: 'Reset Aksen',
      plateSection: 'Material Plate (Memengaruhi Akustik)',
      caseSection: 'Finishing Case CNC',
      volumeLabel: 'Volume Master',
      tiltLabel: 'Sudut Kamera',
      stabilizerBoost: 'Stabilizer Thock Boost',
      deskLamp: 'Lampu Meja Hangat',
      typingTestLabel: 'Uji Ketik Studio',
      typingTestReset: 'Ulang',
      wpmLabel: 'WPM',
      accuracyLabel: 'Akurasi',
      typingPhrase: 'the quick brown fox jumps over the lazy studio desk'
    },
    hud: {
      title: 'AKUSTIK STUDIO',
      dragHint: 'Geser bebas',
      peakDb: 'PEAK',
      mute: 'Bisukan',
      unmute: 'Aktifkan Suara',
      close: 'Tutup',
      idleSignal: 'Siap menerima ketukan tombol...'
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
      principleLabel: 'Prinsip',
      implementationLabel: 'Implementasi',
      whyLabel: 'Mengapa Efektif',
      clickToInspect: 'Klik materi untuk menyorot elemen UI secara langsung'
    }
  },
  en: {
    brand: {
      subtitle: 'STUDIO',
      model: 'TYPE-65'
    },
    topbar: {
      readyTelemetry: 'Type on your physical keyboard or click any 2.5D key',
      explode: 'Explode',
      audioHud: 'Audio HUD',
      presets: 'Presets',
      specTooltip: 'UI/UX Spec Inspector (12 Course Topics)',
      summary: 'Summary',
      langToggleAria: 'Switch between Indonesian and English'
    },
    stage: {
      typingHint: 'Type on your physical keyboard · Right-click any keycap for custom accents',
      explodedHint: '5-Layer Exploded View Active · Press Alt+E to reassemble',
      rightClickHint: 'Right-click any key',
      layerKeycaps: '01 KEYCAPS',
      layerSwitches: '02 SWITCHES',
      layerPlate: '03 PLATE',
      layerPcb: '04 HOT-SWAP PCB',
      layerCase: '05 CNC CASE',
      pcbSubtitle: 'FR4 1.6mm · Hot-Swap · USB-C'
    },
    workbench: {
      tabSwitches: '01 Switches',
      tabKeycaps: '02 Keycaps',
      tabPlateCase: '03 Plate & Case',
      tabSoundLab: '04 Sound Lab',
      resetBuild: 'Reset',
      collapse: 'Collapse',
      expand: 'Expand',
      actuationLabel: 'Actuation',
      travelLabel: 'Travel',
      included: 'Included',
      themeSection: 'Keycap Theme (PBT Double-Shot)',
      legendSection: 'Legend Style',
      legendClassic: 'Classic',
      legendMinimal: 'Minimal',
      legendBlank: 'Blank',
      customAccentsTitle: 'Per-Key Accents',
      customAccentsHint: 'Right-click any keycap on stage to override its accent color.',
      resetAccents: 'Reset Accents',
      plateSection: 'Plate Material (Shapes Acoustics)',
      caseSection: 'CNC Case Finish',
      volumeLabel: 'Master Volume',
      tiltLabel: 'Camera Tilt',
      stabilizerBoost: 'Stabilizer Thock Boost',
      deskLamp: 'Warm Desk Lamp',
      typingTestLabel: 'Studio Typing Test',
      typingTestReset: 'Reset',
      wpmLabel: 'WPM',
      accuracyLabel: 'Accuracy',
      typingPhrase: 'the quick brown fox jumps over the lazy studio desk'
    },
    hud: {
      title: 'STUDIO ACOUSTICS',
      dragHint: 'Drag anywhere',
      peakDb: 'PEAK',
      mute: 'Mute',
      unmute: 'Unmute',
      close: 'Close',
      idleSignal: 'Waiting for keystroke signal...'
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
      principleLabel: 'Principle',
      implementationLabel: 'Implementation',
      whyLabel: 'Why It Works',
      clickToInspect: 'Click any topic to spotlight the live UI element'
    }
  }
};
