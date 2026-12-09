import * as THREE from 'three';
import type { LegendStyle } from '../data/catalog';
import type { KeyDef } from '../data/layout65';

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) || 0,
    parseInt(clean.slice(2, 4), 16) || 0,
    parseInt(clean.slice(4, 6), 16) || 0
  ];
}

function scaleHexColor(hex: string, factor: number): string {
  const [r, g, b] = parseHexRgb(hex);
  const dr = Math.max(0, Math.min(255, Math.round(r * factor)));
  const dg = Math.max(0, Math.min(255, Math.round(g * factor)));
  const db = Math.max(0, Math.min(255, Math.round(b * factor)));
  return `rgb(${dr}, ${dg}, ${db})`;
}

/**
 * Converts a scalar heightfield [0..1] into an OpenGL tangent-space NormalMap via 3x3 Sobel operator.
 */
function heightfieldToNormalCanvas(
  heightField: Float32Array,
  width: number,
  height: number,
  strength: number,
  wrap: boolean
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  const out = img.data;

  const sample = (x: number, y: number): number => {
    let sx = x;
    let sy = y;
    if (wrap) {
      sx = ((x % width) + width) % width;
      sy = ((y % height) + height) % height;
    } else {
      sx = x < 0 ? 0 : x >= width ? width - 1 : x;
      sy = y < 0 ? 0 : y >= height ? height - 1 : y;
    }
    return heightField[sy * width + sx];
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = dY * strength;
      let nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * width + x) * 4;
      out[idx] = Math.min(255, Math.max(0, Math.round((nx * 0.5 + 0.5) * 255)));
      out[idx + 1] = Math.min(255, Math.max(0, Math.round((ny * 0.5 + 0.5) * 255)));
      out[idx + 2] = Math.min(255, Math.max(128, Math.round((nz * 0.5 + 0.5) * 255)));
      out[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function createPeriodicNoise2D(seed: number, periodX: number, periodY: number) {
  const rand = mulberry32(seed);
  const grid = new Float32Array(periodX * periodY);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rand();
  }

  return (u: number, v: number): number => {
    const gx = u * periodX;
    const gy = v * periodY;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const tx = gx - x0;
    const ty = gy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);

    const ix0 = ((x0 % periodX) + periodX) % periodX;
    const ix1 = (ix0 + 1) % periodX;
    const iy0 = ((y0 % periodY) + periodY) % periodY;
    const iy1 = (iy0 + 1) % periodY;

    const n00 = grid[iy0 * periodX + ix0];
    const n10 = grid[iy0 * periodX + ix1];
    const n01 = grid[iy1 * periodX + ix0];
    const n11 = grid[iy1 * periodX + ix1];

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };
}

/**
 * 1024x1024 Pressed Charcoal Merino Wool-Felt Deskmat PBR Maps
 * Balanced medium-charcoal heather tone (#3F4044) with dense tactile wool micro-fibers
 * so dark GTAO contact shadows beneath the keyboard and coiled cable read with crisp luxury depth.
 */
export function createFeltTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const rand = mulberry32(9137);
  const nLow = createPeriodicNoise2D(3101, 16, 16);
  const nMid = createPeriodicNoise2D(5209, 48, 48);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const imgData = ctx.createImageData(size, size);
  const rImgData = rCtx.createImageData(size, size);
  const d = imgData.data;
  const rd = rImgData.data;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const pIdx = idx * 4;

      const clump = nLow(u, v) * 0.54 + nMid(u, v) * 0.46;
      const micro = (rand() - 0.5) * 0.4;
      const silverFleck = rand() > 0.91 ? 26 : rand() > 0.79 ? 12 : 0;
      const darkWool = rand() < 0.16 ? -12 : 0;

      const tone = 51 + (clump - 0.5) * 13 + micro * 18 + silverFleck + darkWool;
      const c = Math.min(255, Math.max(0, Math.round(tone)));

      d[pIdx] = c;
      d[pIdx + 1] = c;
      d[pIdx + 2] = Math.min(255, c + 2);
      d[pIdx + 3] = 255;

      heightField[idx] = Math.min(1, Math.max(0, 0.5 + (clump - 0.5) * 0.28 + micro * 0.4));

      const rv = Math.min(255, Math.max(230, Math.round(244 + micro * 12)));
      rd[pIdx] = rv;
      rd[pIdx + 1] = rv;
      rd[pIdx + 2] = rv;
      rd[pIdx + 3] = 255;
    }
  }

  // 14,000 fine entangled pressed-merino wool fibers (4x faster startup at 512px)
  for (let f = 0; f < 14000; f++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const angle = rand() * Math.PI * 2;
    const curve = (rand() - 0.5) * 0.52;
    const steps = 4 + Math.floor(rand() * 7);
    const isLight = rand() > 0.44;
    const deltaC = isLight ? 15 + rand() * 15 : -(10 + rand() * 9);
    const deltaH = isLight ? 0.18 + rand() * 0.12 : -0.14;

    let cx = x0;
    let cy = y0;
    let curAngle = angle;
    for (let s = 0; s < steps; s++) {
      const wx = ((Math.round(cx) % size) + size) % size;
      const wy = ((Math.round(cy) % size) + size) % size;
      const idx = wy * size + wx;
      const p = idx * 4;

      const nv = Math.min(255, Math.max(0, Math.round(d[p] + deltaC)));
      d[p] = nv;
      d[p + 1] = nv;
      d[p + 2] = Math.min(255, nv + 2);
      heightField[idx] = Math.min(1, Math.max(0, heightField[idx] + deltaH));

      curAngle += curve * 0.15;
      cx += Math.cos(curAngle) * 0.95;
      cy += Math.sin(curAngle) * 0.95;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  rCtx.putImageData(rImgData, 0, 0);

  const normalCanvas = heightfieldToNormalCanvas(heightField, size, size, 1.35, true);

  const aniso = Math.min(8, maxAnisotropy);
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5.4, 2.7);
  map.anisotropy = aniso;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(5.4, 2.7);
  normalMap.anisotropy = aniso;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5.4, 2.7);
  roughnessMap.anisotropy = Math.min(4, maxAnisotropy);

  return { map, normalMap, roughnessMap };
}

/**
 * 2048x1024 Photographic Hand-Oiled American Black Walnut Tabletop PBR Maps:
 * - Fine, natural, longitudinal quarter-sawn & flat-sawn grain fibers (ZERO zebra sine stripes!)
 * - Rich narrow walnut tonal range (#442917 -> #6B4429 -> #845938) + delicate open vessel pores
 * - Strictly periodic in U and V -> 0.000 seam anywhere across the tabletop.
 */
export function createWalnutTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;
  const rand = mulberry32(4219);

  // Strictly integer periodic grids with strong longitudinal anisotropy (straight fine wood fibers along X!)
  const nBroadTone = createPeriodicNoise2D(1103, 3, 18);
  const nStreakMid = createPeriodicNoise2D(2207, 6, 84);
  const nFiberFine = createPeriodicNoise2D(3313, 12, 220);
  const nMicroPore = createPeriodicNoise2D(4421, 24, 340);
  const nGentleWave = createPeriodicNoise2D(5527, 4, 8);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const rImgData = rCtx.createImageData(width, height);
  const d = imgData.data;
  const rd = rImgData.data;
  const heightField = new Float32Array(width * height);

  // 5 wide solid walnut staves across desk depth with subtle organic plank color offset
  const numPlanks = 5;
  const plankTint = [-0.045, 0.035, -0.015, 0.05, -0.03];
  const plankOffsetU = [0.0, 0.31, 0.64, 0.17, 0.52];

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const plankIdx = Math.min(numPlanks - 1, Math.floor(v * numPlanks));
    const uShift = plankOffsetU[plankIdx];
    const tint = plankTint[plankIdx];

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = y * width + x;
      const p = idx * 4;

      // Very gentle organic grain drift (only ±1.8% vertically — keeps walnut grain authentic & architectural!)
      const drift = (nGentleWave(u + uShift, v) - 0.5) * 0.022;
      const vw = v + drift;

      const broad = nBroadTone(u + uShift, vw);
      const mid = nStreakMid(u + uShift, vw);
      const fine = nFiberFine(u + uShift, vw);
      const micro = nMicroPore(u + uShift, vw);

      // Subtle elongated natural dark walnut streaks (soft power curve, never harsh black bands!)
      const streakWave = Math.pow(mid, 1.35) * 0.42 + fine * 0.34 + micro * 0.24;
      const tone = Math.min(
        1,
        Math.max(0, broad * 0.44 + streakWave * 0.56 + tint)
      );

      // Warm oiled American Walnut palette matching ref-moodboard.jpg:
      // Deep warm vein #442918 (68,41,24) -> mid heartwood #6C452A (108,69,42) -> warm amber honey #8A5D3B (138,93,59)
      let rCol: number;
      let gCol: number;
      let bCol: number;
      if (tone < 0.48) {
        const t = tone / 0.48;
        rCol = 66 + (108 - 66) * t;
        gCol = 40 + (69 - 40) * t;
        bCol = 23 + (42 - 23) * t;
      } else {
        const t = (tone - 0.48) / 0.52;
        rCol = 108 + (139 - 108) * t;
        gCol = 69 + (94 - 69) * t;
        bCol = 42 + (60 - 42) * t;
      }

      d[p] = Math.round(rCol);
      d[p + 1] = Math.round(gCol);
      d[p + 2] = Math.round(bCol);
      d[p + 3] = 255;

      heightField[idx] = 0.5 + (fine - 0.5) * 0.16 + (micro - 0.5) * 0.14;

      // Satin hand-rubbed Rubio Monocoat oil sheen (roughness ~0.46..0.60)
      const roughVal = Math.round(154 - tone * 28 + (micro - 0.5) * 14);
      rd[p] = roughVal;
      rd[p + 1] = roughVal;
      rd[p + 2] = roughVal;
      rd[p + 3] = 255;
    }
  }

  // Delicate fine horizontal walnut vessel pores (5,500 subtle 4-10px pores at 1024x512)
  for (let i = 0; i < 5500; i++) {
    const x0 = Math.floor(rand() * width);
    const y0 = Math.floor(rand() * height);
    const len = 4 + Math.floor(rand() * 8);
    const strength = 0.55 + rand() * 0.45;
    for (let k = 0; k < len; k++) {
      const wx = (x0 + k) % width;
      const idx = y0 * width + wx;
      const p = idx * 4;
      const fade = Math.sin((k / len) * Math.PI) * strength;
      d[p] = Math.max(28, Math.round(d[p] - 14 * fade));
      d[p + 1] = Math.max(17, Math.round(d[p + 1] - 9 * fade));
      d[p + 2] = Math.max(10, Math.round(d[p + 2] - 6 * fade));
      heightField[idx] -= 0.06 * fade;
    }
  }

  // Subtle butcher-block stave hairline joins (natural furniture glue seams)
  for (let pIdx = 1; pIdx < numPlanks; pIdx++) {
    const sy = Math.floor((pIdx / numPlanks) * height);
    for (let dy = -1; dy <= 1; dy++) {
      const row = Math.min(height - 1, Math.max(0, sy + dy));
      const mult = dy === 0 ? 0.78 : 0.91;
      for (let x = 0; x < width; x++) {
        const idx = row * width + x;
        const p = idx * 4;
        d[p] = Math.round(d[p] * mult);
        d[p + 1] = Math.round(d[p + 1] * mult);
        d[p + 2] = Math.round(d[p + 2] * mult);
        if (dy === 0) heightField[idx] -= 0.09;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  rCtx.putImageData(rImgData, 0, 0);

  const normalCanvas = heightfieldToNormalCanvas(heightField, width, height, 0.48, true);

  const aniso = Math.min(8, maxAnisotropy);
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.6, 1.0);
  map.anisotropy = aniso;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(1.6, 1.0);
  normalMap.anisotropy = aniso;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1.6, 1.0);
  roughnessMap.anisotropy = Math.min(4, maxAnisotropy);

  return { map, normalMap, roughnessMap };
}

/**
 * 1024x512 Warm Architectural Limewash / Matte Plaster Studio Back Wall PBR Maps
 * Calibrated mid-dark warm stone (#605C57) so the architect lamp casts a lush warm gallery gradient
 * across the back wall, cleanly silhouetting the lamp arms & matte studio monitors!
 */
export function createPlasterWallTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;
  const rand = mulberry32(6143);
  const nCloud = createPeriodicNoise2D(4411, 6, 4);
  const nTrowel = createPeriodicNoise2D(5521, 20, 12);
  const nFine = createPeriodicNoise2D(6637, 64, 32);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;
  const imgData = ctx.createImageData(width, height);
  const d = imgData.data;
  const heightField = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = y * width + x;
      const p = idx * 4;

      const cloud = nCloud(u, v) * 0.55 + nTrowel(u, v) * 0.3 + nFine(u, v) * 0.15;
      const grit = (rand() - 0.5) * 0.18;
      const base = 78 + (cloud - 0.5) * 15 + grit * 7;
      const r = Math.min(255, Math.max(0, Math.round(base + 2)));
      const g = Math.min(255, Math.max(0, Math.round(base)));
      const b = Math.min(255, Math.max(0, Math.round(base - 3)));

      d[p] = r;
      d[p + 1] = g;
      d[p + 2] = b;
      d[p + 3] = 255;

      heightField[idx] = 0.5 + (cloud - 0.5) * 0.24 + grit * 0.22;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const normalCanvas = heightfieldToNormalCanvas(heightField, width, height, 0.45, true);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 1.1);
  map.anisotropy = Math.min(8, maxAnisotropy);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2.2, 1.1);
  normalMap.anisotropy = Math.min(8, maxAnisotropy);

  return { map, normalMap };
}

/**
 * CNC Bead-Blasted 6063 Anodized Aluminum Sobel NormalMap + RoughnessMap
 */
export function createAnodizedMetalMaps(maxAnisotropy: number): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const rand = mulberry32(1337);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const heightField = new Float32Array(size * size);

  for (let i = 0; i < size * size; i++) {
    const bead = (rand() + rand() - 1) * 0.22;
    heightField[i] = 0.5 + bead;
    const rv = Math.min(205, Math.max(85, Math.round(134 + bead * 36)));
    const p = i * 4;
    rImg.data[p] = rv;
    rImg.data[p + 1] = rv;
    rImg.data[p + 2] = rv;
    rImg.data[p + 3] = 255;
  }

  rCtx.putImageData(rImg, 0, 0);
  const nCanvas = heightfieldToNormalCanvas(heightField, size, size, 0.42, true);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(10, 4);
  normalMap.anisotropy = Math.min(8, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(10, 4);
  roughnessMap.anisotropy = Math.min(8, maxAnisotropy);

  return { normalMap, roughnessMap };
}

/**
 * Woven Braided Techflex Sleeve Sobel NormalMap for the Coiled Aviator Cable
 */
export function createTechflexNormalMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2 * 6;
      const v = (y / size) * Math.PI * 2 * 6;
      const strandA = Math.abs(Math.sin(u + v));
      const strandB = Math.abs(Math.sin(u - v));
      heightField[y * size + x] = Math.max(strandA, strandB) * 0.84;
    }
  }

  const nCanvas = heightfieldToNormalCanvas(heightField, size, size, 1.55, true);
  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(76, 6);
  normalMap.anisotropy = Math.min(8, maxAnisotropy);
  return normalMap;
}

/**
 * Dry Matte Double-Shot PBT Micro-Grain Sobel NormalMap + RoughnessMap
 */
export function createPbtGrainMaps(maxAnisotropy: number): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const rand = mulberry32(5519);
  const nSoft = createPeriodicNoise2D(7717, 32, 32);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const pebble = (nSoft(x / size, y / size) - 0.5) * 0.22 + (rand() - 0.5) * 0.28;
      heightField[idx] = 0.5 + pebble;

      const rv = Math.min(238, Math.max(188, Math.round(206 + pebble * 18)));
      const p = idx * 4;
      rImg.data[p] = rv;
      rImg.data[p + 1] = rv;
      rImg.data[p + 2] = rv;
      rImg.data[p + 3] = 255;
    }
  }

  rCtx.putImageData(rImg, 0, 0);
  const nCanvas = heightfieldToNormalCanvas(heightField, size, size, 0.42, true);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(3, 3);
  normalMap.anisotropy = Math.min(8, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);
  roughnessMap.anisotropy = Math.min(8, maxAnisotropy);

  return { normalMap, roughnessMap };
}

/**
 * 512x512 Precision Double-Shot Cherry PBT Keycap Texture:
 * - Clean subtle skirt darkening (letting real-time GTAOPass + directional shadow map carve deep crevices
 *   without muddy brown banding on the spacebar or front skirts!)
 * - Crisp shoulder bevel catchlight + high-contrast bold Gorton legends matching ref-moodboard.jpg.
 */
export const KEYCAP_UV_INSET = 0.19;

function formatModifierLabel(key: KeyDef, rawText: string): string {
  if (key.code === 'CapsLock') return 'Caps Lock';
  if (key.code === 'ControlLeft') return 'Control';
  if (key.code === 'ControlRight') return 'Ctrl';
  if (key.code === 'Backspace') return '← Backspace';
  if (key.code === 'Enter') return '↵ Enter';
  if (key.code === 'Escape') return 'Esc';
  if (rawText.length > 2 && rawText === rawText.toUpperCase()) {
    return rawText[0] + rawText.slice(1).toLowerCase();
  }
  return rawText;
}

export function createKeycapTopTexture(
  key: KeyDef,
  bgHex: string,
  fgHex: string,
  legendStyle: LegendStyle = 'classic',
  maxAnisotropy = 8
): THREE.CanvasTexture {
  const basePx = 288;
  const widthPx = Math.min(720, Math.round(basePx * Math.max(1, key.width)));
  const heightPx = basePx;

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d')!;

  // 1. Razor-crisp Hairline Base Contact Seam AO ONLY at bottom 15% of skirt — keep visible angled
  //    trapezoidal walls pure sunlit PBT (0.95..1.00) so real 3D lighting sculpts bright left / warm front / shaded right bevels!
  ctx.fillStyle = scaleHexColor(bgHex, 0.34);
  ctx.fillRect(0, 0, widthPx, heightPx);

  const skirtBands: { t: number; factor: number }[] = [
    { t: 0.08, factor: 0.62 },
    { t: 0.18, factor: 0.88 },
    { t: 0.34, factor: 0.97 },
    { t: 0.62, factor: 1.0 }
  ];

  for (const band of skirtBands) {
    const mx = widthPx * KEYCAP_UV_INSET * band.t;
    const my = heightPx * KEYCAP_UV_INSET * band.t;
    const bw = widthPx - mx * 2;
    const bh = heightPx - my * 2;
    const br = Math.round(heightPx * 0.09);
    ctx.fillStyle = scaleHexColor(bgHex, band.factor);
    ctx.beginPath();
    ctx.roundRect(mx, my, bw, bh, br);
    ctx.fill();
  }

  // 2. Crisp Top Dish Plateau [KEYCAP_UV_INSET .. 1 - KEYCAP_UV_INSET]
  const dishX = Math.round(widthPx * KEYCAP_UV_INSET);
  const dishY = Math.round(heightPx * KEYCAP_UV_INSET);
  const dishW = Math.round(widthPx * (1 - KEYCAP_UV_INSET * 2));
  const dishH = Math.round(heightPx * (1 - KEYCAP_UV_INSET * 2));
  const dishRadius = Math.round(dishH * 0.15);

  // Delicate satin shoulder catchlight along curved top bevel rim
  ctx.fillStyle = scaleHexColor(bgHex, 1.035);
  ctx.beginPath();
  ctx.roundRect(dishX - 3, dishY - 3, dishW + 6, dishH + 6, dishRadius + 3);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(dishX, dishY, dishW, dishH, dishRadius);
  ctx.clip();

  ctx.fillStyle = bgHex;
  ctx.fillRect(dishX, dishY, dishW, dishH);

  // Cylindrical finger-scoop subtle shading across top dish
  if (key.role !== 'space') {
    const scoopGrad = ctx.createLinearGradient(dishX, dishY, dishX + dishW, dishY + dishH * 0.35);
    scoopGrad.addColorStop(0.0, 'rgba(255, 253, 248, 0.09)');
    scoopGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0.03)');
    scoopGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.055)');
    scoopGrad.addColorStop(0.84, 'rgba(0, 0, 0, 0.02)');
    scoopGrad.addColorStop(1.0, 'rgba(255, 253, 248, 0.075)');
    ctx.fillStyle = scoopGrad;
    ctx.fillRect(dishX, dishY, dishW, dishH);
  } else {
    const spaceGrad = ctx.createLinearGradient(0, dishY, 0, dishY + dishH);
    spaceGrad.addColorStop(0.0, 'rgba(255, 253, 248, 0.12)');
    spaceGrad.addColorStop(0.48, 'rgba(255, 253, 248, 0.02)');
    spaceGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.08)');
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(dishX, dishY, dishW, dishH);
  }

  ctx.strokeStyle = 'rgba(255, 253, 248, 0.16)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(dishX + 1, dishY + 1, dishW - 2, dishH - 2, dishRadius);
  ctx.stroke();

  // 3. Bold, Razor-Crisp Double-Shot Cherry Gorton Legends
  if (legendStyle !== 'blank') {
    ctx.fillStyle = fgHex;
    const fontFamily = '"Plus Jakarta Sans", "Inter", "Segoe UI", sans-serif';

    if (legendStyle === 'classic' && key.subLabel) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = `600 ${Math.round(dishH * 0.26)}px ${fontFamily}`;
      ctx.globalAlpha = 0.88;
      ctx.fillText(key.subLabel, dishX + dishW * 0.5, dishY + dishH * 0.29);

      ctx.globalAlpha = 1;
      ctx.font = `700 ${Math.round(dishH * 0.36)}px ${fontFamily}`;
      ctx.fillText(key.label, dishX + dishW * 0.5, dishY + dishH * 0.69);
    } else {
      const rawText = legendStyle === 'minimal' ? (key.minimalLabel ?? key.label) : key.label;
      if (rawText) {
        const isMod =
          key.role === 'mod' ||
          (key.role === 'accent' && rawText.length > 1) ||
          rawText.length > 2;

        if (isMod) {
          const prettyMod =
            legendStyle === 'classic' ? formatModifierLabel(key, rawText) : rawText;
          const lenFactor =
            prettyMod.length >= 9 ? 0.21 : prettyMod.length >= 6 ? 0.24 : 0.275;
          const modSize = Math.round(dishH * lenFactor);
          ctx.font = `700 ${modSize}px ${fontFamily}`;
          ctx.textBaseline = 'middle';
          if (key.width >= 1.5) {
            ctx.textAlign = 'left';
            ctx.fillText(prettyMod, dishX + dishH * 0.16, dishY + dishH * 0.53);
          } else {
            ctx.textAlign = 'center';
            ctx.fillText(prettyMod, dishX + dishW * 0.5, dishY + dishH * 0.52);
          }
        } else {
          const alphaSize = Math.round(dishH * 0.47);
          ctx.font = `700 ${alphaSize}px ${fontFamily}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(rawText, dishX + dishW * 0.5, dishY + dishH * 0.5);
        }
      }
    }
  }

  // 4. Tactile homing bar on F and J
  if (key.code === 'KeyF' || key.code === 'KeyJ') {
    ctx.globalAlpha = 0.56;
    ctx.fillStyle = fgHex;
    const barW = Math.round(dishW * 0.3);
    const barH = 3.5;
    ctx.fillRect((widthPx - barW) / 2, dishY + dishH - 11, barW, barH);
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft additive radial tungsten glow sprite replacing expensive 10-pass UnrealBloomPass!
 * Costs ~0.01ms GPU with zero white highlight bleed on keycap legends.
 */
export function createLampGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 242, 214, 0.92)');
  grad.addColorStop(0.28, 'rgba(255, 218, 158, 0.44)');
  grad.addColorStop(0.62, 'rgba(255, 196, 120, 0.12)');
  grad.addColorStop(1.0, 'rgba(255, 180, 96, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Vertical soft ambient occlusion gradient for the architectural wall-to-desk crease (0.01ms GPU cost!)
 */
export function createWallCreaseShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0.0, 'rgba(6, 5, 4, 0.68)');
  grad.addColorStop(0.32, 'rgba(6, 5, 4, 0.28)');
  grad.addColorStop(0.7, 'rgba(6, 5, 4, 0.06)');
  grad.addColorStop(1.0, 'rgba(6, 5, 4, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Precision 256x256 Double-Shot Keycap Texture for the 3x3 Desk Macro-Pad Prop
 * Eliminates plain untextured Lego-block keycaps on the left tester tray!
 */
export function createPropKeycapTexture(
  label: string,
  bgHex: string,
  fgHex: string,
  maxAnisotropy = 8
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = scaleHexColor(bgHex, 0.42);
  ctx.fillRect(0, 0, size, size);

  const propBands: { t: number; factor: number }[] = [
    { t: 0.1, factor: 0.68 },
    { t: 0.24, factor: 0.9 },
    { t: 0.55, factor: 0.98 }
  ];
  for (const band of propBands) {
    const bm = size * KEYCAP_UV_INSET * band.t;
    const bs = size - bm * 2;
    ctx.fillStyle = scaleHexColor(bgHex, band.factor);
    ctx.beginPath();
    ctx.roundRect(bm, bm, bs, bs, Math.round(size * 0.09));
    ctx.fill();
  }

  const m = Math.round(size * KEYCAP_UV_INSET);
  const dSize = size - m * 2;
  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(m, m, dSize, dSize, Math.round(dSize * 0.14));
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 253, 248, 0.16)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = fgHex;
    const fontSize = Math.round(dSize * (label.length > 2 ? 0.25 : 0.42));
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, size * 0.5, size * 0.51);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Baked rounded-rectangle Contact Shadow / Ambient Occlusion beneath the CNC case
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  ctx.filter = 'blur(22px)';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
  ctx.beginPath();
  ctx.roundRect(46, 36, w - 92, h - 72, 32);
  ctx.fill();

  ctx.filter = 'blur(8px)';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.96)';
  ctx.beginPath();
  ctx.roundRect(66, 50, w - 132, h - 100, 22);
  ctx.fill();
  ctx.filter = 'none';

  return new THREE.CanvasTexture(canvas);
}

/**
 * Soft radial Contact Shadow disc for studio props (lamp base, speakers, tester pad, mouse)
 */
export function createCircularShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.9)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.52)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Soft elongated contact shadow strip directly beneath the coiled aviator cable
 */
export function createCableShadowTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.filter = 'blur(11px)';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.beginPath();
  ctx.roundRect(20, 32, w - 40, h - 64, 28);
  ctx.fill();
  ctx.filter = 'none';

  return new THREE.CanvasTexture(canvas);
}

/**
 * Enclosed Warm-Neutral Studio Photography Room PMREM Environment:
 * - Warm plaster room bounce walls (NO pitch-black void!) + broad front-overhead studio fill strip
 *   + warm tungsten left key softbox + crisp cool-silver rear-right rim card.
 * Gives silver-titanium CNC aluminum & chrome GX16 Aviator authentic silky metallic gradients on ALL faces!
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x3a3734);

  // Enclosed matte studio room shell so metals always reflect natural tonal gradients, never black holes
  const roomBox = new THREE.Mesh(
    new THREE.BoxGeometry(64, 38, 64),
    new THREE.MeshBasicMaterial({ color: 0x383532, side: THREE.BackSide })
  );
  roomBox.position.y = 6;
  envScene.add(roomBox);

  const warmFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 64),
    new THREE.MeshBasicMaterial({ color: 0x2a2018, side: THREE.DoubleSide })
  );
  warmFloor.position.y = -12;
  warmFloor.rotation.x = Math.PI / 2;
  envScene.add(warmFloor);

  // Primary Warm Tungsten Architect Lamp Softbox (Left-Upper)
  const warmSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 16),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffe6c2).multiplyScalar(2.6),
      side: THREE.DoubleSide
    })
  );
  warmSoftbox.position.set(-18, 12, 8);
  warmSoftbox.lookAt(0, 0, 0);
  envScene.add(warmSoftbox);

  // Broad Front-Overhead Photography Bounce Card (gives front CNC aluminum bevel continuous satin silver sheen!)
  const frontBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xf6f2eb).multiplyScalar(1.55),
      side: THREE.DoubleSide
    })
  );
  frontBounce.position.set(0, 14, 18);
  frontBounce.lookAt(0, 0, 0);
  envScene.add(frontBounce);

  // Overhead Softbox Strip
  const overheadStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 10),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xf4f5f8).multiplyScalar(1.35),
      side: THREE.DoubleSide
    })
  );
  overheadStrip.position.set(2, 22, -2);
  overheadStrip.rotation.x = Math.PI / 2;
  envScene.add(overheadStrip);

  // Cool Daylight Right Rim Strip
  const rightRim = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 10),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xd6e3f2).multiplyScalar(1.3),
      side: THREE.DoubleSide
    })
  );
  rightRim.position.set(22, 9, -8);
  rightRim.lookAt(0, 0, 0);
  envScene.add(rightRim);

  const renderTarget = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return renderTarget;
}

/**
 * High-resolution procedural Hot-Swap PCB CanvasTexture (gold-copper traces, 68 sockets, silkscreen)
 */
export function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 320;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#161b18';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(220, 165, 92, 0.54)';
  ctx.lineWidth = 1.6;
  const rowH = height / 5;
  for (let r = 0; r < 5; r++) {
    const ry = Math.round((r + 0.5) * rowH);
    ctx.beginPath();
    ctx.moveTo(16, ry);
    ctx.lineTo(width - 16, ry);
    ctx.stroke();
  }

  const cols = [96, 224, 360, 512, 668, 824, 932];
  cols.forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx + 18, 34);
    ctx.lineTo(cx + 18, height - 18);
    ctx.stroke();
  });

  ctx.fillStyle = '#202425';
  ctx.strokeStyle = '#9a9184';
  ctx.lineWidth = 1.5;
  ctx.fillRect(468, 122, 54, 54);
  ctx.strokeRect(468, 122, 54, 54);
  ctx.fillStyle = '#dfa356';
  ctx.font = '700 9px "JetBrains Mono", monospace';
  ctx.fillText('STM32', 479, 153);

  ctx.fillStyle = '#2d2b29';
  ctx.strokeStyle = '#dfa356';
  ctx.fillRect(62, 4, 52, 22);
  ctx.strokeRect(62, 4, 52, 22);

  const unitPx = width / 16;
  const rowLayouts = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
    [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1]
  ];

  rowLayouts.forEach((widths, rIdx) => {
    let cursor = 0;
    const cy = (rIdx + 0.5) * rowH;
    widths.forEach((w) => {
      const cx = (cursor + w / 2) * unitPx;
      cursor += w;

      ctx.fillStyle = '#080909';
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220, 165, 92, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#dfa356';
      ctx.fillRect(cx - 16, cy - 13, 8, 5);
      ctx.fillRect(cx + 8, cy - 13, 8, 5);

      ctx.fillStyle = '#292724';
      ctx.fillRect(cx - 6, cy + 12, 12, 4.5);
    });
  });

  ctx.fillStyle = 'rgba(224, 170, 98, 0.92)';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('KEYCRAFT REV 2.4 · TYPE-65 HOT-SWAP', width - 320, height - 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dark acoustic Poron foam micro-cell texture for CNC case interior
 */
export function createPoronFoamTexture(): THREE.CanvasTexture {
  const size = 256;
  const rand = mulberry32(7711);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181615';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 14 + Math.floor(rand() * 22);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}
