import * as THREE from 'three';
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

/**
 * Procedural dark warm walnut desk surface (albedo + bump)
 */
export function createWalnutTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;
  const rand = mulberry32(4207);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Warm dark walnut base
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, '#342217');
  baseGrad.addColorStop(0.35, '#2b1b12');
  baseGrad.addColorStop(0.7, '#322015');
  baseGrad.addColorStop(1, '#24160f');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Subtle plank seams
  const plankCount = 4;
  const plankH = height / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    const toneShift = (rand() - 0.5) * 14;
    ctx.fillStyle =
      toneShift > 0
        ? `rgba(110, 74, 46, ${toneShift / 180})`
        : `rgba(10, 6, 4, ${Math.abs(toneShift) / 140})`;
    ctx.fillRect(0, py, width, plankH);

    // Fine seam line
    ctx.fillStyle = 'rgba(10, 6, 4, 0.45)';
    ctx.fillRect(0, py, width, 1.5);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, py, width, 2);
  }

  // Organic horizontal walnut wood fibers
  for (let i = 0; i < 420; i++) {
    const yBase = rand() * height;
    const amp = 1.5 + rand() * 5.5;
    const freq = 0.004 + rand() * 0.009;
    const phase = rand() * Math.PI * 2;
    const isLight = rand() > 0.52;
    const alpha = 0.03 + rand() * 0.085;
    const lineW = 0.7 + rand() * 2.4;

    ctx.strokeStyle = isLight
      ? `rgba(136, 92, 58, ${alpha})`
      : `rgba(15, 9, 6, ${alpha * 1.25})`;
    ctx.lineWidth = lineW;
    ctx.beginPath();

    bCtx.strokeStyle = isLight ? 'rgba(165, 165, 165, 0.16)' : 'rgba(90, 90, 90, 0.16)';
    bCtx.lineWidth = lineW;
    bCtx.beginPath();

    for (let x = 0; x <= width; x += 24) {
      const y = yBase + Math.sin(x * freq + phase) * amp;
      if (x === 0) {
        ctx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    }
    ctx.stroke();
    bCtx.stroke();
  }

  // Micro wood pores
  for (let i = 0; i < 2400; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 4 + rand() * 14;
    ctx.fillStyle = `rgba(14, 9, 6, ${0.08 + rand() * 0.1})`;
    ctx.fillRect(x, y, len, 1);
    bCtx.fillStyle = 'rgba(70, 70, 70, 0.25)';
    bCtx.fillRect(x, y, len, 1);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Procedural matte dark-charcoal wool felt deskmat texture (albedo + bump)
 */
export function createFeltTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const rand = mulberry32(9137);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#252322';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Fine speckled felt heather grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const bImgData = bCtx.getImageData(0, 0, size, size);
  const d = imgData.data;
  const bd = bImgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 18;
    const warmSpeck = rand() > 0.965 ? 18 : 0;
    d[i] = Math.min(255, Math.max(0, 38 + n + warmSpeck));
    d[i + 1] = Math.min(255, Math.max(0, 36 + n + warmSpeck * 0.9));
    d[i + 2] = Math.min(255, Math.max(0, 35 + n + warmSpeck * 0.8));
    d[i + 3] = 255;

    const bv = Math.min(255, Math.max(0, 128 + n * 2.4));
    bd[i] = bv;
    bd[i + 1] = bv;
    bd[i + 2] = bv;
    bd[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  bCtx.putImageData(bImgData, 0, 0);

  // Tiny wool felt fibers
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 3 + rand() * 7;
    const bright = rand() > 0.5;
    ctx.strokeStyle = bright ? 'rgba(130, 124, 116, 0.13)' : 'rgba(12, 11, 10, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 3);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5, 3);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Subtle CNC bead-blasted / micro-brushed metal bump map
 */
export function createBrushedMetalBump(): THREE.CanvasTexture {
  const size = 256;
  const rand = mulberry32(1337);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const v = 116 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

/**
 * High-DPI crisp CanvasTexture for an individual 3D keycap top face
 * Supports all 68 keys including -, =, [, ], \ with sharp legends & subtle concave dish shading.
 */
export function createKeycapTopTexture(
  key: KeyDef,
  bgHex: string,
  fgHex: string
): THREE.CanvasTexture {
  const basePx = 256;
  const widthPx = Math.min(1024, Math.round(basePx * Math.max(1, key.width)));
  const heightPx = basePx;

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d')!;

  // Solid base fill
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, widthPx, heightPx);

  // Subtle concave spherical dish radial shading on top face
  const dishGrad = ctx.createRadialGradient(
    widthPx * 0.5,
    heightPx * 0.46,
    heightPx * 0.06,
    widthPx * 0.5,
    heightPx * 0.5,
    Math.max(widthPx, heightPx) * 0.62
  );
  dishGrad.addColorStop(0, 'rgba(0, 0, 0, 0.065)');
  dishGrad.addColorStop(0.68, 'rgba(255, 255, 255, 0.02)');
  dishGrad.addColorStop(1, 'rgba(255, 255, 255, 0.09)');
  ctx.fillStyle = dishGrad;
  ctx.fillRect(0, 0, widthPx, heightPx);

  // Crisp top-edge specular lip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(0, 0, widthPx, 5);

  // Legends
  ctx.fillStyle = fgHex;
  ctx.textBaseline = 'top';

  const padX = Math.round(heightPx * 0.13);
  const padY = Math.round(heightPx * 0.12);

  if (key.subLabel) {
    // Dual legend key (numbers & punctuation: -, =, [, ], \, ;, ', ,, ., /)
    ctx.font = `600 ${Math.round(heightPx * 0.24)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.globalAlpha = 0.78;
    ctx.fillText(key.subLabel, padX, padY);

    ctx.globalAlpha = 1;
    ctx.font = `600 ${Math.round(heightPx * 0.30)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.fillText(key.label, padX, Math.round(heightPx * 0.46));
  } else if (key.label) {
    const isMod = key.role === 'mod' || key.label.length > 2;
    const fontSize = isMod ? Math.round(heightPx * 0.21) : Math.round(heightPx * 0.33);
    ctx.font = `600 ${fontSize}px "JetBrains Mono", "Inter", sans-serif`;
    ctx.fillText(key.label, padX, isMod ? Math.round(heightPx * 0.18) : padY + 4);
  }

  // Tactile homing bar on F and J
  if (key.code === 'KeyF' || key.code === 'KeyJ') {
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = fgHex;
    const barW = Math.round(widthPx * 0.28);
    const barH = 7;
    ctx.fillRect((widthPx - barW) / 2, heightPx - 28, barW, barH);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft dark radial contact shadow texture placed beneath keyboard & cable
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.14, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, 'rgba(4, 3, 3, 0.78)');
  grad.addColorStop(0.55, 'rgba(4, 3, 3, 0.46)');
  grad.addColorStop(0.85, 'rgba(4, 3, 3, 0.12)');
  grad.addColorStop(1, 'rgba(4, 3, 3, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Procedural dark studio softbox environment map (zero external HDRI downloads)
 * Gives CNC aluminum/titanium, brushed brass plate, and aviator connector realistic reflections.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0f0d0c);

  // Warm tungsten softbox on upper-left (boosted for rich studio reflections)
  const warmBox = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd7a1).multiplyScalar(3.1), side: THREE.DoubleSide })
  );
  warmBox.position.set(-14, 12, 6);
  warmBox.lookAt(0, 0, 0);
  envScene.add(warmBox);

  // Soft overhead warm-neutral studio strip
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf7e6cf).multiplyScalar(1.55), side: THREE.DoubleSide })
  );
  topStrip.position.set(0, 16, -2);
  topStrip.rotation.x = Math.PI / 2;
  envScene.add(topStrip);

  // Delicate cool rim softbox on right (restrained so warm keycaps stay warm)
  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xa6c2df).multiplyScalar(0.95), side: THREE.DoubleSide })
  );
  coolRim.position.set(16, 7, -6);
  coolRim.lookAt(0, 0, 0);
  envScene.add(coolRim);

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  // Clean up temporary envScene resources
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
export function createPcbTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 320;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Matte dark charcoal FR4 solder mask
  ctx.fillStyle = '#131715';
  ctx.fillRect(0, 0, width, height);

  // Subtle fiberglass weave grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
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

  // Gold-copper horizontal matrix bus traces
  ctx.strokeStyle = 'rgba(212, 155, 84, 0.42)';
  ctx.lineWidth = 1.6;
  const rowH = height / 5;
  for (let r = 0; r < 5; r++) {
    const ry = Math.round((r + 0.5) * rowH);
    ctx.beginPath();
    ctx.moveTo(16, ry);
    ctx.lineTo(width - 16, ry);
    ctx.stroke();
  }

  // Diagonal routing traces to MCU
  const cols = [96, 224, 360, 512, 668, 824, 932];
  cols.forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx + 18, 34);
    ctx.lineTo(cx + 18, height - 18);
    ctx.stroke();
  });

  // Central ARM MCU Chip
  ctx.fillStyle = '#1c1f20';
  ctx.strokeStyle = '#8b8378';
  ctx.lineWidth = 1.5;
  ctx.fillRect(468, 122, 54, 54);
  ctx.strokeRect(468, 122, 54, 54);
  ctx.fillStyle = '#d49b54';
  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.fillText('STM32', 479, 153);

  // USB-C Daughterboard pads at top-left
  ctx.fillStyle = '#2d2b29';
  ctx.strokeStyle = '#d49b54';
  ctx.fillRect(62, 4, 52, 22);
  ctx.strokeRect(62, 4, 52, 22);

  // 68 Hot-Swap Kailh Sockets + Gold Contact Pads (aligned to 16.0u x 5 rows)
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

      // Center stem hole
      ctx.fillStyle = '#080909';
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 155, 84, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Gold hot-swap solder pads
      ctx.fillStyle = '#d49b54';
      ctx.fillRect(cx - 16, cy - 13, 8, 5);
      ctx.fillRect(cx + 8, cy - 13, 8, 5);

      // SMD Diode
      ctx.fillStyle = '#252321';
      ctx.fillRect(cx - 6, cy + 12, 12, 4.5);
    });
  });

  // Silkscreen branding
  ctx.fillStyle = 'rgba(212, 155, 84, 0.85)';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('KEYCRAFT REV 2.4 · TYPE-65 HOT-SWAP', width - 320, height - 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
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

  ctx.fillStyle = '#151413';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 14 + Math.floor(rand() * 20);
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
