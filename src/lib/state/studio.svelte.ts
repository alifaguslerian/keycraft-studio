import { soundEngine } from '../audio/soundEngine';
import {
  BASE_KIT_PRICE,
  CASE_FINISHES,
  CUSTOM_KEY_UNIT_PRICE,
  KEYCAP_THEMES,
  PLATE_CATALOG,
  SWITCH_CATALOG,
  type CaseFinishId,
  type KeycapThemeId,
  type LegendStyle,
  type PlateId,
  type SwitchId
} from '../data/catalog';
import { KEY_BY_CODE } from '../data/layout65';
import { TRANSLATIONS, type Lang, type TranslationSchema } from '../i18n/translations';

export type WorkbenchTab = 'switches' | 'keycaps' | 'plate-case' | 'sound-lab';
export type SpecMode = 'closed' | 'modal' | 'spotlight';
export type CameraPreset = 'studio' | 'typing' | 'detail';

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

export interface BomItem {
  label: string;
  detail: string;
  price: number;
}

const STORAGE_PRESETS_KEY = 'keycraft_studio_presets_v1';
const STORAGE_LANG_KEY = 'keycraft_studio_lang_v1';

function loadSavedPresets(): SavedPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedLang(): Lang {
  if (typeof window === 'undefined') return 'id';
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'en' || param === 'id') return param;
  try {
    const raw = window.localStorage.getItem(STORAGE_LANG_KEY);
    return raw === 'en' || raw === 'id' ? raw : 'id';
  } catch {
    return 'id';
  }
}

function loadInitialCameraPreset(): CameraPreset {
  if (typeof window === 'undefined') return 'studio';
  const param = new URLSearchParams(window.location.search).get('cam');
  return param === 'typing' || param === 'detail' || param === 'studio' ? param : 'studio';
}

function loadInitialExploded(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('explode') === '1';
}

function loadInitialSoundLab(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('sound') === '1' && params.get('explode') !== '1';
}

class StudioStore {
  lang = $state<Lang>(loadSavedLang());
  switchType = $state<SwitchId>('creamy-linear');
  keycapTheme = $state<KeycapThemeId>('braun-sand');
  legendStyle = $state<LegendStyle>('classic');
  plateMaterial = $state<PlateId>('brass');
  caseFinish = $state<CaseFinishId>('raw-titanium');
  customKeyAccents = $state<Record<string, string>>({});

  // Live Hardware & Camera State
  activeKeys = $state<Record<string, boolean>>({});
  cameraPreset = $state<CameraPreset>(loadInitialCameraPreset());
  isExploded = $state(loadInitialExploded());
  stageTilt = $state(22);
  deskLampAmbience = $state(true);

  // Audio State
  volume = $state(0.78);
  isMuted = $state(false);
  stabilizerBoost = $state(true);
  isPlayingDemo = $state(false);
  lastKeystroke = $state<{ code: string; label: string; timestamp: number } | null>(null);
  private demoTimers: number[] = [];

  // Window & Overlay Visibility
  activeTab = $state<WorkbenchTab>('switches');
  isTrayCollapsed = $state(false);
  showAcousticHud = $state(loadInitialSoundLab());
  showPresetsPopover = $state(false);
  showSummarySheet = $state(false);
  contextMenu = $state<{ open: boolean; x: number; y: number; keyCode: string | null }>({
    open: false,
    x: 0,
    y: 0,
    keyCode: null
  });

  // Flex UI/UX Spec Inspector
  specMode = $state<SpecMode>('closed');
  activeSpotlightTopicId = $state<string | null>(null);

  // Persistence
  savedPresets = $state<SavedPreset[]>(loadSavedPresets());

  // Typing test state (persists across tab toggles)
  typingInput = $state('');
  typingStartTime = $state<number | null>(null);
  typingWpm = $state(0);

  // Derived Translations & Active Metadata
  t: TranslationSchema = $derived(TRANSLATIONS[this.lang]);

  activeSwitchMeta = $derived(
    SWITCH_CATALOG.find((s) => s.id === this.switchType) ?? SWITCH_CATALOG[0]
  );

  activeThemeMeta = $derived(
    KEYCAP_THEMES.find((k) => k.id === this.keycapTheme) ?? KEYCAP_THEMES[0]
  );

  activePlateMeta = $derived(
    PLATE_CATALOG.find((p) => p.id === this.plateMaterial) ?? PLATE_CATALOG[0]
  );

  activeCaseMeta = $derived(
    CASE_FINISHES.find((c) => c.id === this.caseFinish) ?? CASE_FINISHES[0]
  );

  customAccentCount = $derived(Object.keys(this.customKeyAccents).length);

  bomBreakdown = $derived.by<BomItem[]>(() => {
    const items: BomItem[] = [
      {
        label: this.t.summary.baseKit,
        detail: 'TYPE-65',
        price: BASE_KIT_PRICE
      },
      {
        label: this.t.summary.switchesLine,
        detail: this.activeSwitchMeta.name[this.lang],
        price: this.activeSwitchMeta.priceDelta
      },
      {
        label: this.t.summary.keycapsLine,
        detail: `${this.activeThemeMeta.name[this.lang]} (${this.legendStyle})`,
        price: this.activeThemeMeta.priceDelta
      },
      {
        label: this.t.summary.plateLine,
        detail: this.activePlateMeta.name[this.lang],
        price: this.activePlateMeta.priceDelta
      },
      {
        label: this.t.summary.caseLine,
        detail: this.activeCaseMeta.name[this.lang],
        price: this.activeCaseMeta.priceDelta
      }
    ];

    if (this.customAccentCount > 0) {
      items.push({
        label: this.t.summary.customKeysLine,
        detail: `${this.customAccentCount}× ($${CUSTOM_KEY_UNIT_PRICE}/key)`,
        price: this.customAccentCount * CUSTOM_KEY_UNIT_PRICE
      });
    }

    return items;
  });

  totalPrice = $derived(
    this.bomBreakdown.reduce((sum, item) => sum + item.price, 0)
  );

  constructor() {
    $effect.root(() => {
      $effect(() => {
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(STORAGE_LANG_KEY, this.lang);
          } catch {
            // ignore quota errors
          }
          document.documentElement.lang = this.lang;
        }
      });

      $effect(() => {
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(this.savedPresets));
          } catch {
            // ignore quota errors
          }
        }
      });
    });
  }

  setLang(lang: Lang): void {
    this.lang = lang;
  }

  toggleLang(): void {
    this.lang = this.lang === 'id' ? 'en' : 'id';
  }

  pressKey(code: string, label: string): void {
    if (!this.activeKeys[code]) {
      this.activeKeys = { ...this.activeKeys, [code]: true };
    }
    this.lastKeystroke = {
      code,
      label: label || code,
      timestamp: Date.now()
    };
  }

  releaseKey(code: string): void {
    if (this.activeKeys[code]) {
      const next = { ...this.activeKeys };
      delete next[code];
      this.activeKeys = next;
    }
  }

  releaseAllKeys(): void {
    if (Object.keys(this.activeKeys).length > 0) {
      this.activeKeys = {};
    }
  }

  setCustomKeyAccent(code: string, hex: string): void {
    this.customKeyAccents = { ...this.customKeyAccents, [code]: hex };
  }

  resetKeyAccent(code: string): void {
    if (code in this.customKeyAccents) {
      const next = { ...this.customKeyAccents };
      delete next[code];
      this.customKeyAccents = next;
    }
  }

  resetAllAccents(): void {
    this.customKeyAccents = {};
  }

  resetBuild(): void {
    this.switchType = 'creamy-linear';
    this.keycapTheme = 'braun-sand';
    this.legendStyle = 'classic';
    this.plateMaterial = 'brass';
    this.caseFinish = 'raw-titanium';
    this.customKeyAccents = {};
    this.stageTilt = 22;
    this.stabilizerBoost = true;
    this.deskLampAmbience = true;
  }

  openContextMenu(x: number, y: number, keyCode: string): void {
    const menuWidth = 248;
    const menuHeight = 258;
    const clampedX = Math.min(Math.max(10, x), window.innerWidth - menuWidth - 10);
    const clampedY = Math.min(Math.max(56, y), window.innerHeight - menuHeight - 10);
    this.showPresetsPopover = false;
    this.contextMenu = { open: true, x: clampedX, y: clampedY, keyCode };
  }

  closeContextMenu(): void {
    if (this.contextMenu.open) {
      this.contextMenu = { open: false, x: 0, y: 0, keyCode: null };
    }
  }

  savePreset(rawName: string): SavedPreset {
    const trimmed = rawName.trim() || `${this.t.presets.defaultName} #${this.savedPresets.length + 1}`;
    const preset: SavedPreset = {
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      createdAt: new Date().toISOString(),
      switchType: this.switchType,
      keycapTheme: this.keycapTheme,
      legendStyle: this.legendStyle,
      plateMaterial: this.plateMaterial,
      caseFinish: this.caseFinish,
      customKeyAccents: { ...this.customKeyAccents }
    };
    this.savedPresets = [preset, ...this.savedPresets];
    return preset;
  }

  loadPreset(preset: SavedPreset): void {
    this.switchType = preset.switchType;
    this.keycapTheme = preset.keycapTheme;
    this.legendStyle = preset.legendStyle;
    this.plateMaterial = preset.plateMaterial;
    this.caseFinish = preset.caseFinish;
    this.customKeyAccents = { ...preset.customKeyAccents };
    this.showPresetsPopover = false;
  }

  deletePreset(id: string): void {
    this.savedPresets = this.savedPresets.filter((p) => p.id !== id);
  }

  closeAllOverlays(): void {
    this.closeContextMenu();
    this.showPresetsPopover = false;
    this.showSummarySheet = false;
    this.specMode = 'closed';
    this.activeSpotlightTopicId = null;
  }

  openSpecModal(): void {
    this.closeContextMenu();
    this.showPresetsPopover = false;
    this.showSummarySheet = false;
    this.specMode = 'modal';
    this.activeSpotlightTopicId = null;
  }

  enterSpotlight(topicId = 'topic-01'): void {
    this.closeContextMenu();
    this.showPresetsPopover = false;
    this.specMode = 'spotlight';
    this.activeSpotlightTopicId = topicId;
  }

  exitSpec(): void {
    this.specMode = 'closed';
    this.activeSpotlightTopicId = null;
  }

  handleTypingTestChar(char: string): void {
    const phrase = this.t.workbench.typingPhrase;
    if (this.typingInput.length >= phrase.length) {
      this.typingInput = '';
      this.typingStartTime = null;
    }
    if (!this.typingStartTime) {
      this.typingStartTime = Date.now();
    }
    this.typingInput = (this.typingInput + char).slice(0, phrase.length);
    const elapsedMin = Math.max((Date.now() - this.typingStartTime) / 60000, 0.01);
    const words = this.typingInput.length / 5;
    this.typingWpm = Math.round(words / elapsedMin);
  }

  handleTypingTestBackspace(): void {
    if (this.typingInput.length > 0) {
      this.typingInput = this.typingInput.slice(0, -1);
    }
  }

  resetTypingTest(): void {
    this.typingInput = '';
    this.typingStartTime = null;
    this.typingWpm = 0;
  }

  stopSoundDemo(): void {
    this.demoTimers.forEach((t) => window.clearTimeout(t));
    this.demoTimers = [];
    this.isPlayingDemo = false;
    this.releaseAllKeys();
  }

  playTypingDemo(): void {
    if (typeof window === 'undefined') return;
    if (this.isPlayingDemo) {
      this.stopSoundDemo();
      return;
    }

    const sequence = [
      'KeyK',
      'KeyE',
      'KeyY',
      'KeyC',
      'KeyR',
      'KeyA',
      'KeyF',
      'KeyT',
      'Space',
      'Digit6',
      'Digit5',
      'Enter'
    ];
    this.isPlayingDemo = true;
    let offsetMs = 0;

    sequence.forEach((code, idx) => {
      const def = KEY_BY_CODE[code];
      const holdMs = code === 'Space' || code === 'Enter' ? 95 : 70;
      const gapMs = code === 'Space' ? 165 : 105 + (idx % 3) * 18;

      const downTimer = window.setTimeout(() => {
        this.pressKey(code, def?.label || code);
        soundEngine.playKeystroke({
          switchType: this.switchType,
          plateMaterial: this.plateMaterial,
          stabilized: def?.stabilized,
          stabilizerBoost: this.stabilizerBoost,
          volume: this.volume,
          isMuted: this.isMuted,
          phase: 'down'
        });
      }, offsetMs);

      const upTimer = window.setTimeout(() => {
        this.releaseKey(code);
        soundEngine.playKeystroke({
          switchType: this.switchType,
          plateMaterial: this.plateMaterial,
          stabilized: def?.stabilized,
          stabilizerBoost: this.stabilizerBoost,
          volume: this.volume,
          isMuted: this.isMuted,
          phase: 'up'
        });
      }, offsetMs + holdMs);

      this.demoTimers.push(downTimer, upTimer);
      offsetMs += gapMs;
    });

    const endTimer = window.setTimeout(() => {
      this.demoTimers = [];
      this.isPlayingDemo = false;
    }, offsetMs + 140);
    this.demoTimers.push(endTimer);
  }
}

export const studio = new StudioStore();
