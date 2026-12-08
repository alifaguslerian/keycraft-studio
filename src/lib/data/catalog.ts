export type SwitchId = 'creamy-linear' | 'deep-thock' | 'crisp-clicky' | 'muted-silent';
export type KeycapThemeId = 'braun-sand' | 'obsidian-amber' | 'nordic-slate' | 'botanical-cream';
export type LegendStyle = 'classic' | 'minimal' | 'blank';
export type PlateId = 'brass' | 'polycarbonate' | 'fr4' | 'aluminum';
export type CaseFinishId = 'anodized-obsidian' | 'raw-titanium' | 'warm-chalk' | 'olive-drab';

export interface BilingualText {
  id: string;
  en: string;
}

export interface SwitchCatalogItem {
  id: SwitchId;
  name: BilingualText;
  typeTag: BilingualText;
  soundTag: BilingualText;
  description: BilingualText;
  actuationForce: number;
  bottomOutForce: number;
  travelMm: string;
  stemColor: string;
  housingColor: string;
  priceDelta: number;
}

export interface KeycapThemeItem {
  id: KeycapThemeId;
  name: BilingualText;
  profileTag: string;
  alphaBg: string;
  alphaText: string;
  modBg: string;
  modText: string;
  accentBg: string;
  accentText: string;
  priceDelta: number;
}

export interface PlateCatalogItem {
  id: PlateId;
  name: BilingualText;
  acousticTag: BilingualText;
  description: BilingualText;
  swatchColor: string;
  priceDelta: number;
}

export interface CaseFinishItem {
  id: CaseFinishId;
  name: BilingualText;
  finishTag: BilingualText;
  swatchColor: string;
  priceDelta: number;
}

export interface AccentSwatch {
  id: string;
  name: BilingualText;
  hex: string;
  textColor: string;
}

export const BASE_KIT_PRICE = 145;
export const CUSTOM_KEY_UNIT_PRICE = 2;

export const SWITCH_CATALOG: SwitchCatalogItem[] = [
  {
    id: 'creamy-linear',
    name: { id: 'Creamy Linear', en: 'Creamy Linear' },
    typeTag: { id: 'Linear · Pre-Lubed', en: 'Linear · Pre-Lubed' },
    soundTag: { id: 'Creamy / Marble', en: 'Creamy / Marble' },
    description: {
      id: 'Halus dengan bunyi pop krem marmer yang hangat.',
      en: 'Smooth travel with a warm, marble-like creamy pop.'
    },
    actuationForce: 62,
    bottomOutForce: 67,
    travelMm: '3.8mm',
    stemColor: '#E8DEC8',
    housingColor: '#3A3530',
    priceDelta: 25
  },
  {
    id: 'deep-thock',
    name: { id: 'Deep Thock', en: 'Deep Thock' },
    typeTag: { id: 'Tactile · Long Pole', en: 'Tactile · Long Pole' },
    soundTag: { id: 'Deep / Woody', en: 'Deep / Woody' },
    description: {
      id: 'Bump taktil tegas dengan resonansi bass rendah.',
      en: 'Pronounced tactile bump with low-frequency woody resonance.'
    },
    actuationForce: 58,
    bottomOutForce: 63,
    travelMm: '3.6mm',
    stemColor: '#D49B54',
    housingColor: '#252830',
    priceDelta: 30
  },
  {
    id: 'crisp-clicky',
    name: { id: 'Crisp Clicky', en: 'Crisp Clicky' },
    typeTag: { id: 'Clickbar · Presisi', en: 'Clickbar · Precision' },
    soundTag: { id: 'Crisp / Sharp', en: 'Crisp / Sharp' },
    description: {
      id: 'Klik mekanis tajam dan presisi untuk pengetikan cepat.',
      en: 'Sharp, mechanical clickbar snap for crisp feedback.'
    },
    actuationForce: 55,
    bottomOutForce: 60,
    travelMm: '4.0mm',
    stemColor: '#52A6B8',
    housingColor: '#2C3135',
    priceDelta: 20
  },
  {
    id: 'muted-silent',
    name: { id: 'Muted Silent', en: 'Muted Silent' },
    typeTag: { id: 'Silent Linear · Dampened', en: 'Silent Linear · Dampened' },
    soundTag: { id: 'Soft / Damped', en: 'Soft / Damped' },
    description: {
      id: 'Bantalan silikon senyap untuk studio & ruang tenang.',
      en: 'Silicone-damped rails built for quiet studio sessions.'
    },
    actuationForce: 50,
    bottomOutForce: 56,
    travelMm: '3.7mm',
    stemColor: '#787B80',
    housingColor: '#242426',
    priceDelta: 28
  }
];

export const KEYCAP_THEMES: KeycapThemeItem[] = [
  {
    id: 'braun-sand',
    name: { id: 'Studio Sand', en: 'Studio Sand' },
    profileTag: 'PBT Cherry Double-Shot',
    alphaBg: '#DDD5C6',
    alphaText: '#141210',
    modBg: '#6B675C',
    modText: '#F0EAE0',
    accentBg: '#DC993E',
    accentText: '#191510',
    priceDelta: 15
  },
  {
    id: 'obsidian-amber',
    name: { id: 'Obsidian Brass', en: 'Obsidian Brass' },
    profileTag: 'PBT Cherry Double-Shot',
    alphaBg: '#232220',
    alphaText: '#E8E2D5',
    modBg: '#181716',
    modText: '#9A9389',
    accentBg: '#D49B54',
    accentText: '#141210',
    priceDelta: 18
  },
  {
    id: 'nordic-slate',
    name: { id: 'Nordic Slate', en: 'Nordic Slate' },
    profileTag: 'PBT Cherry Double-Shot',
    alphaBg: '#353B42',
    alphaText: '#EAECEF',
    modBg: '#23282E',
    modText: '#A8B2BD',
    accentBg: '#7E9EB3',
    accentText: '#14181C',
    priceDelta: 16
  },
  {
    id: 'botanical-cream',
    name: { id: 'Matcha Chalk', en: 'Matcha Chalk' },
    profileTag: 'PBT Cherry Double-Shot',
    alphaBg: '#EAE4D7',
    alphaText: '#2E332C',
    modBg: '#4E5D50',
    modText: '#F0ECE1',
    accentBg: '#B96B4B',
    accentText: '#FAF7F2',
    priceDelta: 18
  }
];

export const PLATE_CATALOG: PlateCatalogItem[] = [
  {
    id: 'brass',
    name: { id: 'Brushed Brass', en: 'Brushed Brass' },
    acousticTag: { id: 'Tegas · Mid-High Ping', en: 'Crisp · Mid-High Ping' },
    description: {
      id: 'Kuningan padat dengan karakter akustik tegas dan kilau hangat.',
      en: 'Dense machined brass with crisp resonance and warm sheen.'
    },
    swatchColor: '#B88E4A',
    priceDelta: 25
  },
  {
    id: 'polycarbonate',
    name: { id: 'Frosted Polycarbonate', en: 'Frosted Polycarbonate' },
    acousticTag: { id: 'Dalam · Hangat & Fleksibel', en: 'Deep · Warm & Flex' },
    description: {
      id: 'Akrilik buram yang meredam nada tinggi untuk suara lebih dalam.',
      en: 'Frosted polymer softening high frequencies for deeper thock.'
    },
    swatchColor: '#B8C4D0',
    priceDelta: 0
  },
  {
    id: 'fr4',
    name: { id: 'Matte Black FR4', en: 'Matte Black FR4' },
    acousticTag: { id: 'Seimbang · Netral', en: 'Balanced · Neutral' },
    description: {
      id: 'Fiberglass hitam matte dengan keseimbangan fleksibilitas dan bunyi.',
      en: 'Matte black fiberglass balancing flex and acoustic clarity.'
    },
    swatchColor: '#26292C',
    priceDelta: 10
  },
  {
    id: 'aluminum',
    name: { id: 'Silver Aluminum', en: 'Silver Aluminum' },
    acousticTag: { id: 'Cepat · Cerah & Kering', en: 'Tight · Bright & Dry' },
    description: {
      id: 'Aluminium satin dengan respons ketikan cepat dan artikulasi jelas.',
      en: 'Satin aluminum delivering tight decay and clean articulation.'
    },
    swatchColor: '#A6ABB0',
    priceDelta: 15
  }
];

export const CASE_FINISHES: CaseFinishItem[] = [
  {
    id: 'anodized-obsidian',
    name: { id: 'Anodized Obsidian', en: 'Anodized Obsidian' },
    finishTag: { id: 'Bead-Blasted 6063', en: 'Bead-Blasted 6063' },
    swatchColor: '#242220',
    priceDelta: 0
  },
  {
    id: 'raw-titanium',
    name: { id: 'Raw Titanium', en: 'Raw Titanium' },
    finishTag: { id: 'Brushed Metallic', en: 'Brushed Metallic' },
    swatchColor: '#A8ADB2',
    priceDelta: 20
  },
  {
    id: 'warm-chalk',
    name: { id: 'Warm Chalk', en: 'Warm Chalk' },
    finishTag: { id: 'E-White Ceramic', en: 'E-White Ceramic' },
    swatchColor: '#D9D3C7',
    priceDelta: 12
  },
  {
    id: 'olive-drab',
    name: { id: 'Olive Drab', en: 'Olive Drab' },
    finishTag: { id: 'Mil-Spec Matte', en: 'Mil-Spec Matte' },
    swatchColor: '#444A3E',
    priceDelta: 15
  }
];

export const KEY_ACCENT_SWATCHES: AccentSwatch[] = [
  { id: 'amber', name: { id: 'Warm Brass', en: 'Warm Brass' }, hex: '#D49B54', textColor: '#141210' },
  { id: 'terracotta', name: { id: 'Terracotta', en: 'Terracotta' }, hex: '#B96B4B', textColor: '#FAF7F2' },
  { id: 'sage', name: { id: 'Studio Sage', en: 'Studio Sage' }, hex: '#6F8F72', textColor: '#121512' },
  { id: 'slate', name: { id: 'Nordic Slate', en: 'Nordic Slate' }, hex: '#7E9EB3', textColor: '#12161A' },
  { id: 'obsidian', name: { id: 'Obsidian', en: 'Obsidian' }, hex: '#232120', textColor: '#EFECE6' },
  { id: 'chalk', name: { id: 'Warm Chalk', en: 'Warm Chalk' }, hex: '#E5DFD3', textColor: '#22201E' }
];
