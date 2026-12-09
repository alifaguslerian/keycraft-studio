import * as THREE from 'three';
import {
  KEY_ACCENT_SWATCHES,
  KEYCAP_THEMES,
  PLATE_CATALOG,
  SWITCH_CATALOG,
  type CaseFinishId,
  type KeycapThemeId,
  type LegendStyle,
  type PlateId,
  type SwitchId
} from '../data/catalog';
import { KEYBOARD_ROWS, type KeyDef } from '../data/layout65';
import {
  createAnodizedMetalMaps,
  createCableShadowTexture,
  createCircularShadowTexture,
  createKeycapTopTexture,
  createPbtGrainMaps,
  createPcbTexture,
  createPoronFoamTexture,
  createTechflexNormalMap,
  KEYCAP_UV_INSET
} from './textures';

export const UNIT = 1.9;
export const KB_INNER_W = 16 * UNIT; // 30.40 exact
export const KB_INNER_D = 5 * UNIT; // 9.50 exact
export const CASE_WALL = 0.64; // Precision slim CNC billet bezel (6.4mm scale)
export const CASE_OUTER_W = KB_INNER_W + CASE_WALL * 2; // 31.68
export const CASE_OUTER_D = KB_INNER_D + CASE_WALL * 2; // 10.78
export const CASE_HEIGHT = 1.62;
export const TYPING_TILT_RAD = THREE.MathUtils.degToRad(8.8);

export type LayerId = 'keycaps' | 'switches' | 'plate' | 'pcb' | 'case';

interface KeyRigEntry {
  key: KeyDef;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  topTex: THREE.CanvasTexture;
  bgHex: string;
  fgHex: string;
  legendStyle: LegendStyle;
  signature: string;
  baseX: number;
  baseY: number;
  baseZ: number;
  spreadX: number;
  spreadZ: number;
  currentDrop: number;
  targetDrop: number;
}

export interface InitialKeyboardConfig {
  switchType: SwitchId;
  keycapTheme: KeycapThemeId;
  legendStyle: LegendStyle;
  plateMaterial: PlateId;
  caseFinish: CaseFinishId;
  customKeyAccents: Record<string, string>;
  initialExploded?: boolean;
}

export interface KeyboardRigResult {
  group: THREE.Group;
  keycapMeshes: THREE.Mesh[];
  layerAnchors: Record<LayerId, THREE.Object3D>;
  usbPortWorldAnchor: THREE.Vector3;
  pressKey: (code: string) => void;
  releaseKey: (code: string) => void;
  releaseAllKeys: () => void;
  setExploded: (exploded: boolean) => void;
  setSwitchProfile: (switchId: SwitchId) => void;
  setPlateMaterial: (plateId: PlateId) => void;
  setCaseFinish: (finishId: CaseFinishId) => void;
  setKeycapAppearance: (
    themeId: KeycapThemeId,
    legendStyle: LegendStyle,
    customKeyAccents: Record<string, string>
  ) => void;
  update: (dt: number, prefersReducedMotion: boolean) => { animating: boolean; layersMoved: boolean };
  dispose: () => void;
}

const KEY_TRAVEL_UNITS = 0.34;

const ASSEMBLED_Y: Record<LayerId, number> = {
  case: 0,
  pcb: 0.14,
  plate: 0.3,
  switches: 0.32,
  keycaps: 0.66
};

// Strict physical assembly order (05 Case -> 04 PCB -> 03 Plate -> 02 Switches -> 01 Keycaps)
// Bold, zero-overlap world-space diagonal cascade (+5.4 right, +4.2 up, -3.4 back per layer)
export const EXPLODED_WORLD_OFFSETS: Record<LayerId, [number, number, number]> = {
  case: [-5.2, 0.0, 4.4],
  pcb: [0.2, 4.2, 1.0],
  plate: [5.6, 8.4, -2.4],
  switches: [11.0, 12.6, -5.8],
  keycaps: [16.4, 16.8, -9.2]
};

const COS_TILT = Math.cos(TYPING_TILT_RAD);
const SIN_TILT = Math.sin(TYPING_TILT_RAD);

/**
 * Converts a true world-space offset (wx, wy, wz) into kbBody's 8.8°-tilted local frame
 * so a world-horizontal move (wy = 0) NEVER sinks into or floats above the deskmat!
 */
function worldOffsetToKbLocal(wx: number, wy: number, wz: number): [number, number, number] {
  return [wx, wy * COS_TILT + wz * SIN_TILT, -wy * SIN_TILT + wz * COS_TILT];
}

function easeInOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Projects uniform tri-planar UVs onto ExtrudeGeometry so CNC anodized normal/roughness maps
 * never stretch along vertical side walls.
 */
export function applyTriplanarUVs(geom: THREE.BufferGeometry, worldTileSize = 8.0): void {
  geom.computeVertexNormals();
  const pos = geom.attributes.position;
  const norm = geom.attributes.normal;
  const uvArr = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny >= nx && ny >= nz) {
      uvArr[i * 2] = x / worldTileSize;
      uvArr[i * 2 + 1] = z / worldTileSize;
    } else if (nz >= nx) {
      uvArr[i * 2] = x / worldTileSize;
      uvArr[i * 2 + 1] = y / worldTileSize;
    } else {
      uvArr[i * 2] = z / worldTileSize;
      uvArr[i * 2 + 1] = y / worldTileSize;
    }
  }

  geom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
}

function sampleRoundedPerimeterCCWFromTop(
  halfW: number,
  halfD: number,
  radius: number,
  segsPerCorner: number
): [number, number, number, number][] {
  const r = Math.min(radius, halfW * 0.8, halfD * 0.8);
  const cx = halfW - r;
  const cz = halfD - r;
  const pts: [number, number, number, number][] = [];

  const corners: { ox: number; oz: number; startAngle: number }[] = [
    { ox: cx, oz: cz, startAngle: Math.PI * 0.5 },
    { ox: cx, oz: -cz, startAngle: 0 },
    { ox: -cx, oz: -cz, startAngle: -Math.PI * 0.5 },
    { ox: -cx, oz: cz, startAngle: -Math.PI }
  ];

  for (let c = 0; c < 4; c++) {
    const { ox, oz, startAngle } = corners[c];
    for (let s = 0; s <= segsPerCorner; s++) {
      const theta = startAngle - (s / segsPerCorner) * (Math.PI * 0.5);
      const nx = Math.cos(theta);
      const nz = Math.sin(theta);
      pts.push([ox + nx * r, oz + nz * r, nx, nz]);
    }
  }
  return pts;
}

/**
 * Outward-Wound Authentic Sculpted Cherry-Profile Frustum 3D Keycap Geometry:
 * - Tight base seam (~0.42mm) so adjacent bases nearly kiss with zero hollow trenches
 * - Bold asymmetric trapezoidal taper narrowing cleanly upward (wide angled front skirt,
 *   distinct sloped side walls & crisp diagonal corner ridges, NOT a flat vertical box)
 * - Uniform normal-inset rounded top shoulder bevel + sculpted cylindrical concave dish
 *   (convex on spacebar) and authentic Cherry R1-R4 row staircase sculpting.
 */
export function createSculptedKeycapGeometry(
  widthU: number,
  row: number,
  isSpacebar: boolean
): THREE.BufferGeometry {
  // Tight base separation so keys sit densely edge-to-edge at the bottom seam
  const gap = 0.042;
  const bottomW = widthU * UNIT - gap;
  const bottomD = UNIT - gap;

  // Authentic sculpted Cherry frustum taper: wide base narrowing boldly upward to a compact sculpted top dish
  const topW = bottomW - 0.43;
  const topD = bottomD - 0.48;

  const rowHeights = [1.28, 1.12, 1.04, 1.08, 1.16];
  const h = rowHeights[row] ?? 1.08;
  const rowSlopeZ = [0.16, 0.075, 0.01, -0.055, -0.035][row] ?? 0;
  const topZShift = -0.1;

  const filletR = 0.072;
  const dishDrop = isSpacebar ? -0.1 : 0.105;

  const segsPerCorner = 4;
  const basePerim = sampleRoundedPerimeterCCWFromTop(bottomW / 2, bottomD / 2, 0.082, segsPerCorner);
  const topOuterPerim = sampleRoundedPerimeterCCWFromTop(topW / 2, topD / 2, 0.132, segsPerCorner);
  const ringVertCount = basePerim.length;

  interface RingSpec {
    fromTop: boolean;
    tWall: number;
    filletAngle: number;
    dishScale: number;
    uvRingT: number;
  }

  // 9-ring sculpted Cherry geometry: crisp base AO seam -> clean planar angled frustum walls
  // -> smooth rounded shoulder catchlight -> sculpted concave cylindrical dish
  const ringSpecs: RingSpec[] = [
    { fromTop: false, tWall: 0.0, filletAngle: 0, dishScale: 1, uvRingT: 0.0 },
    { fromTop: false, tWall: 0.16, filletAngle: 0, dishScale: 1, uvRingT: 0.28 },
    { fromTop: false, tWall: 0.92, filletAngle: 0, dishScale: 1, uvRingT: 0.86 },
    { fromTop: false, tWall: 0.99, filletAngle: 0, dishScale: 1, uvRingT: 0.92 },
    { fromTop: true, tWall: 1.0, filletAngle: Math.PI * 0.48, dishScale: 1, uvRingT: 0.965 },
    { fromTop: true, tWall: 1.0, filletAngle: Math.PI * 0.94, dishScale: 1, uvRingT: 0.996 },
    { fromTop: true, tWall: 1.0, filletAngle: Math.PI, dishScale: 0.94, uvRingT: 1.0 },
    { fromTop: true, tWall: 1.0, filletAngle: Math.PI, dishScale: 0.56, uvRingT: 1.0 },
    { fromTop: true, tWall: 1.0, filletAngle: Math.PI, dishScale: 0.24, uvRingT: 1.0 }
  ];

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const innerUvSpan = 1 - KEYCAP_UV_INSET * 2;
  const halfTopInnerW = Math.max(0.2, (topW - filletR * 2) * 0.5);
  const halfTopInnerD = Math.max(0.2, (topD - filletR * 2) * 0.5);

  const evalHeightAndDish = (x: number, zRelTop: number, dishScale: number, inDish: boolean) => {
    const nz = Math.max(-1.2, Math.min(1.2, zRelTop / (topD * 0.5)));
    const slopeY = -nz * rowSlopeZ * 0.55;
    let scoopY = 0;

    if (isSpacebar) {
      // Smooth convex thumb arch running continuously across the shoulder and top crown
      const arch = Math.max(0, 1 - nz * nz * 0.88);
      scoopY = -dishDrop * arch * (inDish ? 1.0 : 0.72);
    } else {
      // True Cherry cylindrical saddle scoop: dips gently right across the front/rear shoulder rim too!
      const nx = Math.max(-1, Math.min(1, x / (topW * 0.5)));
      const cylProfile = Math.max(0, 1 - nx * nx * 0.94);
      const zEnvelope = Math.max(0.28, 1 - Math.max(0, -nz) * 0.52 - Math.max(0, nz) * 0.16);
      const rimFactor = inDish ? 1 - Math.pow(dishScale, 3.2) * 0.14 : 0.58;
      scoopY = -dishDrop * cylProfile * zEnvelope * rimFactor;
    }

    return h + slopeY + scoopY;
  };

  const ringStartIndices: number[] = [];

  for (let rIdx = 0; rIdx < ringSpecs.length; rIdx++) {
    const spec = ringSpecs[rIdx];
    ringStartIndices.push(positions.length / 3);

    for (let i = 0; i < ringVertCount; i++) {
      const [bx, bz] = basePerim[i];
      const [tx0, tz0, outNx, outNz] = topOuterPerim[i];
      const tx = tx0;
      const tz = tz0 + topZShift;

      let x: number;
      let y: number;
      let z: number;

      if (!spec.fromTop) {
        const topYAtEdge = evalHeightAndDish(tx0, tz0, 1, false) - filletR;
        x = bx + (tx - bx) * spec.tWall;
        z = bz + (tz - bz) * spec.tWall;
        y = topYAtEdge * spec.tWall;
      } else if (spec.filletAngle < Math.PI * 0.96) {
        const ang = spec.filletAngle * 0.5;
        const insetFrac = (1 - Math.cos(ang)) * filletR;
        const lift = Math.sin(ang) * filletR;

        const ix = tx0 - outNx * insetFrac;
        const iz = tz0 - outNz * insetFrac;

        x = ix;
        z = iz + topZShift;
        const baseShoulderY = evalHeightAndDish(ix, iz, 1, false) - filletR;
        y = baseShoulderY + lift;
      } else {
        const rimX = tx0 - outNx * filletR;
        const rimZ = tz0 - outNz * filletR;

        const ix = rimX * spec.dishScale;
        const iz = rimZ * spec.dishScale;
        x = ix;
        z = iz + topZShift;
        y = evalHeightAndDish(ix, iz, spec.dishScale, true);
      }

      positions.push(x, y, z);

      let u: number;
      let v: number;
      if (spec.uvRingT >= 0.999) {
        u = KEYCAP_UV_INSET + ((x / halfTopInnerW) * 0.5 + 0.5) * innerUvSpan;
        v = KEYCAP_UV_INSET + (1 - (((z - topZShift) / halfTopInnerD) * 0.5 + 0.5)) * innerUvSpan;
      } else {
        const dirX = Math.max(-1, Math.min(1, tx0 / (topW * 0.5)));
        const dirZ = Math.max(-1, Math.min(1, tz0 / (topD * 0.5)));
        const dishU = KEYCAP_UV_INSET + (dirX * 0.5 + 0.5) * innerUvSpan;
        const dishV = KEYCAP_UV_INSET + (1 - (dirZ * 0.5 + 0.5)) * innerUvSpan;
        const outerU = dirX * 0.495 + 0.5;
        const outerV = 1 - (dirZ * 0.495 + 0.5);
        u = outerU + (dishU - outerU) * spec.uvRingT;
        v = outerV + (dishV - outerV) * spec.uvRingT;
      }

      uvs.push(Math.min(0.995, Math.max(0.005, u)), Math.min(0.995, Math.max(0.005, v)));
    }
  }

  const centerIdx = positions.length / 3;
  const centerY = evalHeightAndDish(0, 0, 0, true);
  positions.push(0, centerY, topZShift);
  uvs.push(0.5, 0.5);

  for (let r = 0; r < ringSpecs.length - 1; r++) {
    const rA = ringStartIndices[r];
    const rB = ringStartIndices[r + 1];
    for (let i = 0; i < ringVertCount; i++) {
      const nextI = (i + 1) % ringVertCount;
      const a0 = rA + i;
      const a1 = rA + nextI;
      const b0 = rB + i;
      const b1 = rB + nextI;

      indices.push(a0, a1, b0);
      indices.push(a1, b1, b0);
    }
  }

  const lastRing = ringStartIndices[ringSpecs.length - 1];
  for (let i = 0; i < ringVertCount; i++) {
    const nextI = (i + 1) % ringVertCount;
    indices.push(lastRing + i, lastRing + nextI, centerIdx);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createPerforatedPlateGeometry(): THREE.ExtrudeGeometry {
  const plateShape = createRoundedRectShape(KB_INNER_W + 0.1, KB_INNER_D + 0.1, 0.14);

  const startX = -KB_INNER_W / 2;
  const startY = -KB_INNER_D / 2;
  const cutSize = 1.18;

  KEYBOARD_ROWS.forEach((rowKeys, rowIdx) => {
    let cursorU = 0;
    const cy = startY + (rowIdx + 0.5) * UNIT;
    rowKeys.forEach((key) => {
      const cx = startX + (cursorU + key.width / 2) * UNIT;
      cursorU += key.width;

      const hole = new THREE.Path();
      const hs = cutSize / 2;
      hole.moveTo(cx - hs, cy - hs);
      hole.lineTo(cx + hs, cy - hs);
      hole.lineTo(cx + hs, cy + hs);
      hole.lineTo(cx - hs, cy + hs);
      hole.closePath();
      plateShape.holes.push(hole);
    });
  });

  const geom = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.15,
    bevelEnabled: false,
    curveSegments: 8
  });
  geom.rotateX(Math.PI / 2);
  applyTriplanarUVs(geom, 10);
  return geom;
}

function resolveKeyColors(
  key: KeyDef,
  themeId: KeycapThemeId,
  customKeyAccents: Record<string, string>
): { bgHex: string; fgHex: string } {
  const customHex = customKeyAccents[key.code];
  if (customHex) {
    const matched = KEY_ACCENT_SWATCHES.find((s) => s.hex.toLowerCase() === customHex.toLowerCase());
    return {
      bgHex: customHex,
      fgHex: matched ? matched.textColor : '#181614'
    };
  }

  const theme = KEYCAP_THEMES.find((t) => t.id === themeId) ?? KEYCAP_THEMES[0];
  if (key.role === 'accent') {
    return { bgHex: theme.accentBg, fgHex: theme.accentText };
  }
  if (key.role === 'mod') {
    return { bgHex: theme.modBg, fgHex: theme.modText };
  }
  return { bgHex: theme.alphaBg, fgHex: theme.alphaText };
}

export function buildKeyboard3D(
  initialConfig: InitialKeyboardConfig,
  maxAnisotropy: number,
  onTexturesRefreshed?: () => void
): KeyboardRigResult {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  let isDisposed = false;

  const kbBody = new THREE.Group();
  kbBody.rotation.x = TYPING_TILT_RAD;
  kbBody.position.set(0, 1.28, 0);
  root.add(kbBody);

  const metalMaps = createAnodizedMetalMaps(maxAnisotropy);
  const pbtMaps = createPbtGrainMaps(maxAnisotropy);
  const techflexNormal = createTechflexNormalMap(maxAnisotropy);
  const pcbTex = createPcbTexture(maxAnisotropy);
  const foamTex = createPoronFoamTexture();
  disposables.push(
    metalMaps.normalMap,
    metalMaps.roughnessMap,
    pbtMaps.normalMap,
    pbtMaps.roughnessMap,
    techflexNormal,
    pcbTex,
    foamTex
  );

  // =========================================================================
  // LAYER 1: 5-Axis CNC Machined 6063 Aluminum Case (Sharp 45° Chamfer Facet)
  // =========================================================================
  const caseGroup = new THREE.Group();
  caseGroup.position.y = ASSEMBLED_Y.case;
  kbBody.add(caseGroup);

  const caseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B8BCC2'),
    metalness: 0.56,
    roughness: 0.28,
    normalMap: metalMaps.normalMap,
    normalScale: new THREE.Vector2(0.12, 0.12),
    roughnessMap: metalMaps.roughnessMap
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#868A90'),
    metalness: 0.62,
    roughness: 0.33,
    normalMap: metalMaps.normalMap,
    normalScale: new THREE.Vector2(0.12, 0.12),
    roughnessMap: metalMaps.roughnessMap
  });
  disposables.push(caseMat, baseMat);

  // Slim CNC top frame with crisp flat 45-degree chamfer (bevelSegments: 1 -> sharp CNC metal highlight!)
  const outerShape = createRoundedRectShape(CASE_OUTER_W, CASE_OUTER_D, 0.46);
  const wellHole = createRoundedRectShape(KB_INNER_W + 0.14, KB_INNER_D + 0.14, 0.12);
  outerShape.holes.push(wellHole);

  const topFrameGeom = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.09,
    bevelSegments: 1,
    curveSegments: 24
  });
  topFrameGeom.rotateX(Math.PI / 2);
  applyTriplanarUVs(topFrameGeom, 7.5);
  disposables.push(topFrameGeom);

  // Single Solid Unibody CNC Top Frame (stays permanently unified with lower CNC wedge — ZERO duplicate split case!)
  const topFrameMesh = new THREE.Mesh(topFrameGeom, caseMat);
  topFrameMesh.position.y = 0.94; // Top chamfer rim at y = 1.04; keycap tops rise proudly above!
  topFrameMesh.castShadow = true;
  topFrameMesh.receiveShadow = true;
  caseGroup.add(topFrameMesh);

  // Two-piece True CNC Wedge Lower Chassis: sleek low front chin, boldly elevated thick rear head (~8.8° wedge!)
  const baseShape = createRoundedRectShape(CASE_OUTER_W - 0.16, CASE_OUTER_D - 0.16, 0.42);
  const baseGeom = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.66,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 1,
    curveSegments: 24
  });
  baseGeom.rotateX(Math.PI / 2);

  // Taper the underside vertices linearly along Z so the rear head rises into a true machined wedge
  // while the bottom face sits nearly parallel to the deskmat with a crisp dark rear undercut reveal!
  const basePos = baseGeom.attributes.position;
  const halfOuterD = CASE_OUTER_D * 0.5;
  for (let i = 0; i < basePos.count; i++) {
    const py = basePos.getY(i);
    if (py < -0.25) {
      const pz = basePos.getZ(i);
      const rearFactor = Math.max(0, Math.min(1, (halfOuterD - pz) / CASE_OUTER_D));
      basePos.setY(i, py - rearFactor * 1.48);
    }
  }
  applyTriplanarUVs(baseGeom, 7.5);
  disposables.push(baseGeom);

  const baseMesh = new THREE.Mesh(baseGeom, baseMat);
  baseMesh.position.y = 0.68;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  caseGroup.add(baseMesh);

  // Recessed machined dark-anodized rear riser foot strip & front silicone bumpons grounding the elevated wedge cleanly
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x161719,
    roughness: 0.85,
    metalness: 0.08
  });
  const rearFootGeom = new THREE.BoxGeometry(CASE_OUTER_W - 4.4, 0.24, 1.35);
  const frontFootGeom = new THREE.BoxGeometry(3.2, 0.14, 0.72);
  disposables.push(footMat, rearFootGeom, frontFootGeom);

  const rearFoot = new THREE.Mesh(rearFootGeom, footMat);
  rearFoot.position.set(0, -1.52, -halfOuterD + 1.25);
  rearFoot.rotation.x = -TYPING_TILT_RAD;
  caseGroup.add(rearFoot);

  const frontFootL = new THREE.Mesh(frontFootGeom, footMat);
  frontFootL.position.set(-CASE_OUTER_W * 0.36, -0.14, halfOuterD - 0.9);
  frontFootL.rotation.x = -TYPING_TILT_RAD;
  const frontFootR = new THREE.Mesh(frontFootGeom, footMat);
  frontFootR.position.set(CASE_OUTER_W * 0.36, -0.14, halfOuterD - 0.9);
  frontFootR.rotation.x = -TYPING_TILT_RAD;
  caseGroup.add(frontFootL, frontFootR);

  // Pitch-dark recessed inner gasket gap framing the 68-key array (signature ref-moodboard.jpg detail!)
  const cavityLinerShape = createRoundedRectShape(KB_INNER_W + 0.18, KB_INNER_D + 0.18, 0.13);
  const cavityInnerHole = createRoundedRectShape(KB_INNER_W - 0.02, KB_INNER_D - 0.02, 0.07);
  cavityLinerShape.holes.push(cavityInnerHole);
  const cavityLinerGeom = new THREE.ExtrudeGeometry(cavityLinerShape, {
    depth: 0.84,
    bevelEnabled: false
  });
  cavityLinerGeom.rotateX(Math.PI / 2);
  const cavityDarkMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.98,
    metalness: 0.0
  });
  disposables.push(cavityLinerGeom, cavityDarkMat);
  const cavityLiner = new THREE.Mesh(cavityLinerGeom, cavityDarkMat);
  cavityLiner.position.y = 0.92;
  caseGroup.add(cavityLiner);

  // Poron acoustic foam pad + 6 machined brass gasket standoffs inside the unified CNC case cavity
  const foamGeom = new THREE.BoxGeometry(KB_INNER_W - 0.14, 0.06, KB_INNER_D - 0.14);
  const foamMat = new THREE.MeshStandardMaterial({
    map: foamTex,
    roughness: 0.97,
    metalness: 0.0,
    envMapIntensity: 0.15
  });
  disposables.push(foamGeom, foamMat);
  const foamMesh = new THREE.Mesh(foamGeom, foamMat);
  foamMesh.position.set(0, 0.79, 0);
  foamMesh.receiveShadow = true;
  caseGroup.add(foamMesh);

  const standoffGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16);
  const standoffMat = new THREE.MeshStandardMaterial({
    color: 0xd49b54,
    metalness: 0.85,
    roughness: 0.28
  });
  disposables.push(standoffGeom, standoffMat);
  const standoffCoords: [number, number][] = [
    [-KB_INNER_W * 0.46, -KB_INNER_D * 0.42],
    [0, -KB_INNER_D * 0.42],
    [KB_INNER_W * 0.46, -KB_INNER_D * 0.42],
    [-KB_INNER_W * 0.46, KB_INNER_D * 0.42],
    [0, KB_INNER_D * 0.42],
    [KB_INNER_W * 0.46, KB_INNER_D * 0.42]
  ];
  for (const [sx, sz] of standoffCoords) {
    const st = new THREE.Mesh(standoffGeom, standoffMat);
    st.position.set(sx, 0.86, sz);
    caseGroup.add(st);
  }

  // 4 Crisp Diagonal Brass CAD Guide Rails tracing exact corner trajectory from 05 Case -> 01 Keycaps
  const guideX = CASE_OUTER_W * 0.5 - 0.34;
  const guideZ = CASE_OUTER_D * 0.5 - 0.34;
  const [cLx, cLy, cLz] = worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.case);
  const [kLx, kLy, kLz] = worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.keycaps);
  const guideCorners: [number, number][] = [
    [-guideX, -guideZ],
    [guideX, -guideZ],
    [-guideX, guideZ],
    [guideX, guideZ]
  ];
  const guidePts: THREE.Vector3[] = [];
  for (const [gx, gz] of guideCorners) {
    guidePts.push(
      new THREE.Vector3(gx + cLx, 0.8 + cLy, gz + cLz),
      new THREE.Vector3(gx + kLx, ASSEMBLED_Y.keycaps + 0.35 + kLy, gz + kLz)
    );
  }
  const guideGeom = new THREE.BufferGeometry().setFromPoints(guidePts);
  const guideMat = new THREE.LineDashedMaterial({
    color: 0xd49b54,
    dashSize: 0.48,
    gapSize: 0.36,
    transparent: true,
    opacity: 0
  });
  disposables.push(guideGeom, guideMat);
  const guideLines = new THREE.LineSegments(guideGeom, guideMat);
  guideLines.computeLineDistances();
  guideLines.visible = false;
  kbBody.add(guideLines);

  // USB-C machined rear port centered cleanly in the elevated rear CNC wedge wall behind Esc
  const usbPortX = -CASE_OUTER_W / 2 + 1.85;
  const usbPortZ = -CASE_OUTER_D / 2 - 0.08;
  const usbPortY = -0.12;

  const portBezelGeom = new THREE.BoxGeometry(1.12, 0.48, 0.24);
  const portBezelMat = new THREE.MeshStandardMaterial({
    color: 0x151517,
    metalness: 0.68,
    roughness: 0.36
  });
  disposables.push(portBezelGeom, portBezelMat);
  const portBezel = new THREE.Mesh(portBezelGeom, portBezelMat);
  portBezel.position.set(usbPortX, usbPortY, usbPortZ + 0.06);
  caseGroup.add(portBezel);

  // =========================================================================
  // LAYER 2: Hot-Swap PCB
  // =========================================================================
  const pcbGroup = new THREE.Group();
  pcbGroup.position.y = ASSEMBLED_Y.pcb;
  kbBody.add(pcbGroup);

  const pcbEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x191d1a,
    roughness: 0.65,
    metalness: 0.18
  });
  const pcbTopMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.64,
    metalness: 0.15,
    envMapIntensity: 0.35
  });
  const pcbGeom = new THREE.BoxGeometry(KB_INNER_W + 0.04, 0.14, KB_INNER_D + 0.04);
  disposables.push(pcbEdgeMat, pcbTopMat, pcbGeom);

  const pcbMesh = new THREE.Mesh(pcbGeom, [
    pcbEdgeMat,
    pcbEdgeMat,
    pcbTopMat,
    pcbEdgeMat,
    pcbEdgeMat,
    pcbEdgeMat
  ]);
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  pcbGroup.add(pcbMesh);

  const pcbUsbGeom = new THREE.BoxGeometry(0.86, 0.26, 0.58);
  const pcbUsbMat = new THREE.MeshStandardMaterial({
    color: 0xa6a098,
    metalness: 0.88,
    roughness: 0.24
  });
  disposables.push(pcbUsbGeom, pcbUsbMat);
  const pcbUsb = new THREE.Mesh(pcbUsbGeom, pcbUsbMat);
  pcbUsb.position.set(usbPortX + 0.08, 0.14, -KB_INNER_D / 2 + 0.22);
  pcbGroup.add(pcbUsb);

  // =========================================================================
  // LAYER 3: Perforated 68-Cutout Switch Plate
  // =========================================================================
  const plateGroup = new THREE.Group();
  plateGroup.position.y = ASSEMBLED_Y.plate;
  kbBody.add(plateGroup);

  const plateGeom = createPerforatedPlateGeometry();
  const plateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CCA056'),
    metalness: 0.85,
    roughness: 0.28,
    normalMap: metalMaps.normalMap,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughnessMap: metalMaps.roughnessMap
  });
  disposables.push(plateGeom, plateMat);

  const plateMesh = new THREE.Mesh(plateGeom, plateMat);
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  plateGroup.add(plateMesh);

  // =========================================================================
  // LAYER 4: 68 Detailed Multi-Part MX Mechanical Switches (Bottom + Top Housing + Gold Pins + Stem)
  // =========================================================================
  const switchesGroup = new THREE.Group();
  switchesGroup.position.y = ASSEMBLED_Y.switches;
  kbBody.add(switchesGroup);

  const swHousingGeom = new THREE.BoxGeometry(1.16, 0.34, 1.16);
  const swHousingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2E2C29'),
    roughness: 0.52,
    metalness: 0.1
  });

  const swTopGeom = new THREE.BoxGeometry(0.96, 0.22, 0.96);
  const swTopMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4B4640'),
    roughness: 0.34,
    metalness: 0.14
  });

  const swPinGeom = new THREE.BoxGeometry(0.54, 0.2, 0.08);
  const swPinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D9A552'),
    roughness: 0.26,
    metalness: 0.88
  });

  const stemBarXGeom = new THREE.BoxGeometry(0.48, 0.3, 0.15);
  const stemBarZGeom = new THREE.BoxGeometry(0.15, 0.3, 0.48);
  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E8DEC8'),
    roughness: 0.42,
    metalness: 0.04
  });
  disposables.push(
    swHousingGeom,
    swHousingMat,
    swTopGeom,
    swTopMat,
    swPinGeom,
    swPinMat,
    stemBarXGeom,
    stemBarZGeom,
    stemMat
  );

  const totalKeys = 68;
  const housingInst = new THREE.InstancedMesh(swHousingGeom, swHousingMat, totalKeys);
  const topHousingInst = new THREE.InstancedMesh(swTopGeom, swTopMat, totalKeys);
  const pinInst = new THREE.InstancedMesh(swPinGeom, swPinMat, totalKeys);
  const stemXInst = new THREE.InstancedMesh(stemBarXGeom, stemMat, totalKeys);
  const stemZInst = new THREE.InstancedMesh(stemBarZGeom, stemMat, totalKeys);
  housingInst.castShadow = true;
  housingInst.receiveShadow = true;
  topHousingInst.castShadow = true;
  topHousingInst.receiveShadow = true;
  stemXInst.castShadow = true;
  stemZInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const startX = -KB_INNER_W / 2;
  const startZ = -KB_INNER_D / 2;
  let keyIdx = 0;

  KEYBOARD_ROWS.forEach((rowKeys, rowIdx) => {
    let cursorU = 0;
    const zCenter = startZ + (rowIdx + 0.5) * UNIT;
    rowKeys.forEach((key) => {
      const xCenter = startX + (cursorU + key.width / 2) * UNIT;
      cursorU += key.width;

      dummy.rotation.set(0, 0, 0);

      dummy.position.set(xCenter, -0.06, zCenter);
      dummy.updateMatrix();
      pinInst.setMatrixAt(keyIdx, dummy.matrix);

      dummy.position.set(xCenter, 0.14, zCenter);
      dummy.updateMatrix();
      housingInst.setMatrixAt(keyIdx, dummy.matrix);

      dummy.position.set(xCenter, 0.34, zCenter);
      dummy.updateMatrix();
      topHousingInst.setMatrixAt(keyIdx, dummy.matrix);

      dummy.position.set(xCenter, 0.5, zCenter);
      dummy.updateMatrix();
      stemXInst.setMatrixAt(keyIdx, dummy.matrix);
      stemZInst.setMatrixAt(keyIdx, dummy.matrix);

      keyIdx++;
    });
  });
  pinInst.instanceMatrix.needsUpdate = true;
  housingInst.instanceMatrix.needsUpdate = true;
  topHousingInst.instanceMatrix.needsUpdate = true;
  stemXInst.instanceMatrix.needsUpdate = true;
  stemZInst.instanceMatrix.needsUpdate = true;
  switchesGroup.add(pinInst, housingInst, topHousingInst, stemXInst, stemZInst);

  // Pitch-dark AO cavity floor right under keycap skirts
  const aoBedGeom = new THREE.PlaneGeometry(KB_INNER_W + 0.14, KB_INNER_D + 0.14);
  aoBedGeom.rotateX(-Math.PI / 2);
  const aoBedMat = new THREE.MeshBasicMaterial({
    color: 0x040404,
    transparent: true,
    opacity: 0.96
  });
  disposables.push(aoBedGeom, aoBedMat);
  const aoBed = new THREE.Mesh(aoBedGeom, aoBedMat);
  aoBed.position.set(0, 0.62, 0);
  kbBody.add(aoBed);

  // =========================================================================
  // LAYER 5: 68 High-Contrast Sculpted Cherry PBT Keycaps
  // =========================================================================
  const keycapsGroup = new THREE.Group();
  keycapsGroup.position.y = ASSEMBLED_Y.keycaps;
  kbBody.add(keycapsGroup);

  const geomCache = new Map<string, THREE.BufferGeometry>();
  const keycapMeshes: THREE.Mesh[] = [];
  const keyEntries = new Map<string, KeyRigEntry>();

  KEYBOARD_ROWS.forEach((rowKeys, rowIdx) => {
    let cursorU = 0;
    const zCenter = startZ + (rowIdx + 0.5) * UNIT;

    rowKeys.forEach((key) => {
      const xCenter = startX + (cursorU + key.width / 2) * UNIT;
      cursorU += key.width;

      const isSpace = key.role === 'space';
      const geomKey = `${key.width}_${rowIdx}_${isSpace ? 1 : 0}`;
      let geom = geomCache.get(geomKey);
      if (!geom) {
        geom = createSculptedKeycapGeometry(key.width, rowIdx, isSpace);
        geomCache.set(geomKey, geom);
        disposables.push(geom);
      }

      const { bgHex, fgHex } = resolveKeyColors(
        key,
        initialConfig.keycapTheme,
        initialConfig.customKeyAccents
      );

      const topTex = createKeycapTopTexture(
        key,
        bgHex,
        fgHex,
        initialConfig.legendStyle,
        maxAnisotropy
      );

      const mat = new THREE.MeshStandardMaterial({
        map: topTex,
        normalMap: pbtMaps.normalMap,
        normalScale: new THREE.Vector2(0.19, 0.19),
        roughnessMap: pbtMaps.roughnessMap,
        roughness: 0.7,
        metalness: 0.0,
        envMapIntensity: 0.52
      });

      const capMesh = new THREE.Mesh(geom, mat);
      capMesh.position.set(xCenter, 0, zCenter);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      capMesh.name = key.code;
      capMesh.userData.keyCode = key.code;

      const nx = xCenter / (KB_INNER_W * 0.5);
      const nz = zCenter / (KB_INNER_D * 0.5);

      keycapsGroup.add(capMesh);
      keycapMeshes.push(capMesh);
      keyEntries.set(key.code, {
        key,
        mesh: capMesh,
        mat,
        topTex,
        bgHex,
        fgHex,
        legendStyle: initialConfig.legendStyle,
        signature: `${bgHex}|${fgHex}|${initialConfig.legendStyle}`,
        baseX: xCenter,
        baseY: 0,
        baseZ: zCenter,
        spreadX: nx * 0.58,
        spreadZ: nz * 0.34,
        currentDrop: 0,
        targetDrop: 0
      });
    });
  });

  // Only refresh Canvas2D legends if Plus Jakarta Sans was not yet cached at mount time,
  // and chunk across rAF slices (24 keys/frame) so the main thread never stutters!
  if (
    typeof document !== 'undefined' &&
    document.fonts?.ready &&
    !document.fonts.check('700 24px "Plus Jakarta Sans"')
  ) {
    document.fonts.ready.then(() => {
      if (isDisposed) return;
      const entries = Array.from(keyEntries.values());
      let cursor = 0;
      const refreshBatch = () => {
        if (isDisposed) return;
        const end = Math.min(entries.length, cursor + 24);
        for (let i = cursor; i < end; i++) {
          const entry = entries[i];
          const oldTex = entry.topTex;
          const freshTex = createKeycapTopTexture(
            entry.key,
            entry.bgHex,
            entry.fgHex,
            entry.legendStyle,
            maxAnisotropy
          );
          entry.topTex = freshTex;
          entry.mat.map = freshTex;
          entry.mat.needsUpdate = true;
          oldTex.dispose();
        }
        cursor = end;
        onTexturesRefreshed?.();
        if (cursor < entries.length) {
          requestAnimationFrame(refreshBatch);
        }
      };
      requestAnimationFrame(refreshBatch);
    });
  }

  // =========================================================================
  // Right-Edge 3D Layer Annotation Anchors (strictly ordered 01 -> 05 top-to-bottom, zero crossing!)
  // =========================================================================
  const makeAnchor = (parent: THREE.Group, xOffset: number, yOffset: number, zOffset = 0) => {
    const obj = new THREE.Object3D();
    obj.position.set(xOffset, yOffset, zOffset);
    parent.add(obj);
    return obj;
  };

  const layerAnchors: Record<LayerId, THREE.Object3D> = {
    keycaps: makeAnchor(keycapsGroup, CASE_OUTER_W / 2 + 0.8, 0.75, 0),
    switches: makeAnchor(switchesGroup, CASE_OUTER_W / 2 + 0.5, 0.42, 0),
    plate: makeAnchor(plateGroup, CASE_OUTER_W / 2 + 0.4, 0.12, 0),
    pcb: makeAnchor(pcbGroup, CASE_OUTER_W / 2 + 0.4, 0.12, 0),
    case: makeAnchor(caseGroup, CASE_OUTER_W / 2 + 0.4, 0.55, 0)
  };

  kbBody.updateMatrixWorld(true);
  const usbPortWorldAnchor = new THREE.Vector3(usbPortX, usbPortY, usbPortZ);
  kbBody.localToWorld(usbPortWorldAnchor);

  const cableGroup = buildCoiledAviatorCable(
    usbPortWorldAnchor,
    techflexNormal,
    metalMaps.normalMap,
    metalMaps.roughnessMap,
    disposables
  );
  root.add(cableGroup);

  // =========================================================================
  // Dynamic Material Updaters
  // =========================================================================
  const applySwitchProfile = (switchId: SwitchId) => {
    const meta = SWITCH_CATALOG.find((s) => s.id === switchId) ?? SWITCH_CATALOG[0];
    stemMat.color.set(meta.stemColor);
    swHousingMat.color.set(meta.housingColor);
  };

  const applyPlateMaterial = (plateId: PlateId) => {
    const meta = PLATE_CATALOG.find((p) => p.id === plateId) ?? PLATE_CATALOG[0];
    plateMat.color.set(meta.swatchColor);
    if (plateId === 'polycarbonate') {
      plateMat.metalness = 0.06;
      plateMat.roughness = 0.32;
      plateMat.transparent = true;
      plateMat.opacity = 0.58;
    } else if (plateId === 'fr4') {
      plateMat.metalness = 0.12;
      plateMat.roughness = 0.65;
      plateMat.transparent = false;
      plateMat.opacity = 1;
    } else if (plateId === 'aluminum') {
      plateMat.metalness = 0.84;
      plateMat.roughness = 0.28;
      plateMat.transparent = false;
      plateMat.opacity = 1;
    } else {
      plateMat.metalness = 0.85;
      plateMat.roughness = 0.28;
      plateMat.transparent = false;
      plateMat.opacity = 1;
    }
    plateMat.needsUpdate = true;
  };

  const applyCaseFinish = (finishId: CaseFinishId) => {
    if (finishId === 'anodized-obsidian') {
      caseMat.color.set('#303236');
      baseMat.color.set('#222428');
      caseMat.metalness = 0.52;
      caseMat.roughness = 0.34;
      baseMat.metalness = 0.56;
      baseMat.roughness = 0.38;
    } else if (finishId === 'warm-chalk') {
      caseMat.color.set('#E6E1D6');
      baseMat.color.set('#C9C3B6');
      caseMat.metalness = 0.08;
      caseMat.roughness = 0.42;
      baseMat.metalness = 0.1;
      baseMat.roughness = 0.48;
    } else if (finishId === 'olive-drab') {
      caseMat.color.set('#555E4E');
      baseMat.color.set('#3E4639');
      caseMat.metalness = 0.45;
      caseMat.roughness = 0.36;
      baseMat.metalness = 0.5;
      baseMat.roughness = 0.4;
    } else {
      // raw-titanium: balanced satin bead-blasted anodized silver-titanium matching ref-moodboard.jpg
      caseMat.color.set('#B8BCC2');
      baseMat.color.set('#868A90');
      caseMat.metalness = 0.56;
      caseMat.roughness = 0.28;
      baseMat.metalness = 0.62;
      baseMat.roughness = 0.33;
    }
    caseMat.needsUpdate = true;
    baseMat.needsUpdate = true;
  };

  const applyKeycapAppearance = (
    themeId: KeycapThemeId,
    legendStyle: LegendStyle,
    customKeyAccents: Record<string, string>
  ) => {
    keyEntries.forEach((entry) => {
      const { bgHex, fgHex } = resolveKeyColors(entry.key, themeId, customKeyAccents);
      const nextSig = `${bgHex}|${fgHex}|${legendStyle}`;
      if (entry.signature === nextSig) return;

      const oldTex = entry.topTex;
      const nextTex = createKeycapTopTexture(
        entry.key,
        bgHex,
        fgHex,
        legendStyle,
        maxAnisotropy
      );
      entry.topTex = nextTex;
      entry.bgHex = bgHex;
      entry.fgHex = fgHex;
      entry.legendStyle = legendStyle;
      entry.mat.map = nextTex;
      entry.mat.needsUpdate = true;
      entry.signature = nextSig;
      oldTex.dispose();
    });
  };

  applySwitchProfile(initialConfig.switchType);
  applyPlateMaterial(initialConfig.plateMaterial);
  applyCaseFinish(initialConfig.caseFinish);

  let isExploded = Boolean(initialConfig.initialExploded);
  let explodeProgress = isExploded ? 1 : 0;
  let lastAppliedExplode = -1;

  const layerGroups: Record<LayerId, THREE.Group> = {
    case: caseGroup,
    pcb: pcbGroup,
    plate: plateGroup,
    switches: switchesGroup,
    keycaps: keycapsGroup
  };

  const explodedLocalOffsets: Record<LayerId, [number, number, number]> = {
    case: worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.case),
    pcb: worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.pcb),
    plate: worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.plate),
    switches: worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.switches),
    keycaps: worldOffsetToKbLocal(...EXPLODED_WORLD_OFFSETS.keycaps)
  };

  const applyExplodePose = (p: number) => {
    const e = easeInOutCubic(p);

    // Strictly ordered 5-layer bold diagonal cascade (05 Case grounded -> 04 PCB -> 03 Plate -> 02 Switches -> 01 Keycaps)
    (Object.keys(layerGroups) as LayerId[]).forEach((id) => {
      const g = layerGroups[id];
      const [lx, ly, lz] = explodedLocalOffsets[id];
      g.position.set(lx * e, ASSEMBLED_Y[id] + ly * e, lz * e);
    });

    switchesGroup.visible = isExploded || p > 0.02;

    // Subtle crisp breathing gap between keycaps when exploded (cohesive, never broken/scattered)
    keyEntries.forEach((entry) => {
      entry.mesh.position.set(
        entry.baseX + entry.spreadX * e,
        entry.baseY - entry.currentDrop,
        entry.baseZ + entry.spreadZ * e
      );
      entry.mesh.rotation.set(0, 0, 0);
    });

    // Coiled cable stays 100% grounded on deskmat at y = 0 and slides gently clear backward
    cableGroup.position.set(0, 0, -0.45 * e);

    // AO bed fades out cleanly while 4 diagonal brass CAD guide rails fade in
    aoBedMat.opacity = 0.96 * Math.max(0, 1 - p * 3.0);
    aoBed.visible = aoBedMat.opacity > 0.02;

    guideMat.opacity = 0.34 * Math.max(0, (p - 0.35) / 0.65);
    guideLines.visible = guideMat.opacity > 0.01;
  };

  applyExplodePose(explodeProgress);
  lastAppliedExplode = explodeProgress;

  return {
    group: root,
    keycapMeshes,
    layerAnchors,
    usbPortWorldAnchor,
    pressKey: (code: string) => {
      const entry = keyEntries.get(code);
      if (entry) entry.targetDrop = KEY_TRAVEL_UNITS;
    },
    releaseKey: (code: string) => {
      const entry = keyEntries.get(code);
      if (entry) entry.targetDrop = 0;
    },
    releaseAllKeys: () => {
      keyEntries.forEach((entry) => {
        entry.targetDrop = 0;
      });
    },
    setExploded: (exploded: boolean) => {
      isExploded = exploded;
    },
    setSwitchProfile: applySwitchProfile,
    setPlateMaterial: applyPlateMaterial,
    setCaseFinish: applyCaseFinish,
    setKeycapAppearance: applyKeycapAppearance,
    update: (dt: number, prefersReducedMotion: boolean) => {
      const layerAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 5.8);
      const targetExplode = isExploded ? 1 : 0;
      let animating = false;
      let layersMoved = false;

      const diff = targetExplode - explodeProgress;
      if (Math.abs(diff) > 0.0006) {
        explodeProgress += diff * layerAlpha;
        animating = true;
        layersMoved = true;
      } else if (explodeProgress !== targetExplode) {
        explodeProgress = targetExplode;
        layersMoved = true;
      }

      if (explodeProgress !== lastAppliedExplode) {
        applyExplodePose(explodeProgress);
        lastAppliedExplode = explodeProgress;
      }

      keyEntries.forEach((entry) => {
        const dropDiff = entry.targetDrop - entry.currentDrop;
        if (Math.abs(dropDiff) < 0.0008) {
          if (entry.currentDrop !== entry.targetDrop) {
            entry.currentDrop = entry.targetDrop;
            entry.mesh.position.y = entry.baseY - entry.currentDrop;
          }
          return;
        }
        const speed = entry.targetDrop > entry.currentDrop ? 42 : 18;
        const alpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * speed);
        entry.currentDrop += dropDiff * alpha;
        entry.mesh.position.y = entry.baseY - entry.currentDrop;
        animating = true;
      });

      return { animating, layersMoved };
    },
    dispose: () => {
      isDisposed = true;
      keyEntries.forEach((entry) => {
        entry.topTex.dispose();
        entry.mat.dispose();
      });
      disposables.forEach((d) => d.dispose());
    }
  };
}

/**
 * Chunky Coiled Techflex Cable + Brushed-Chrome GX16 Aviator Connector matching ref-moodboard.jpg:
 * - Straight braided lead exiting USB-C port behind Esc
 * - Chunky 26-turn horizontal coil (z ~ -8.35) resting along the rear border of the charcoal felt deskmat
 * - Smooth 90° bend backward across the deskmat border onto the exposed walnut wood into a gleaming
 *   brushed-chrome GX16 Aviator Connector (z ~ -12.1), trailing cleanly off the rear edge of the desk (z = -15.65).
 */
function buildCoiledAviatorCable(
  portAnchor: THREE.Vector3,
  techflexNormal: THREE.CanvasTexture,
  metalNormal: THREE.CanvasTexture,
  metalRough: THREE.CanvasTexture,
  disposables: { dispose: () => void }[]
): THREE.Group {
  const group = new THREE.Group();

  const matSurfaceY = 0.21; // top of felt deskmat
  const woodSurfaceY = 0.01; // top of walnut desk behind deskmat (z < -10.4)
  const coilRadius = 0.78;
  const cableRadius = 0.235;
  const coilCenterY = matSurfaceY + coilRadius + cableRadius * 0.56;

  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x1a1b1e,
    roughness: 0.48,
    metalness: 0.14,
    normalMap: techflexNormal,
    normalScale: new THREE.Vector2(0.68, 0.68)
  });

  const plugMat = new THREE.MeshStandardMaterial({
    color: 0x767b82,
    metalness: 0.72,
    roughness: 0.25,
    normalMap: metalNormal,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughnessMap: metalRough
  });

  const aviatorChromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6e9ee,
    metalness: 0.84,
    roughness: 0.18,
    normalMap: metalNormal,
    normalScale: new THREE.Vector2(0.12, 0.12),
    roughnessMap: metalRough
  });

  const aviatorDarkMat = new THREE.MeshStandardMaterial({
    color: 0x26282c,
    metalness: 0.45,
    roughness: 0.42
  });

  disposables.push(cordMat, plugMat, aviatorChromeMat, aviatorDarkMat);

  // 1. USB-C Plug Housing docked into rear-left port behind Esc
  const plugGroup = new THREE.Group();
  plugGroup.position.copy(portAnchor);
  plugGroup.rotation.x = TYPING_TILT_RAD;

  const tongueGeom = new THREE.BoxGeometry(0.66, 0.22, 0.42);
  const tongueMesh = new THREE.Mesh(tongueGeom, aviatorChromeMat);
  tongueMesh.position.set(0, 0, 0.14);
  plugGroup.add(tongueMesh);

  const housingGeom = new THREE.BoxGeometry(0.9, 0.44, 1.12);
  const housingMesh = new THREE.Mesh(housingGeom, plugMat);
  housingMesh.position.set(0, 0, -0.5);
  housingMesh.castShadow = true;
  plugGroup.add(housingMesh);

  const bootGeom = new THREE.CylinderGeometry(0.22, 0.26, 0.5, 16);
  bootGeom.rotateX(Math.PI / 2);
  const bootMesh = new THREE.Mesh(bootGeom, aviatorDarkMat);
  bootMesh.position.set(0, 0, -1.26);
  bootMesh.castShadow = true;
  plugGroup.add(bootMesh);

  disposables.push(tongueGeom, housingGeom, bootGeom);
  group.add(plugGroup);

  plugGroup.updateMatrixWorld(true);
  const plugExit = new THREE.Vector3(0, 0, -1.46);
  plugGroup.localToWorld(plugExit);

  // 2. Straight rear lead from USB-C port into the left end of the chunky coil
  const coilZ = -8.95; // Rests 100% flat inside rear felt deskmat border (z = -10.0) & clear of keyboard
  const coilStartX = portAnchor.x + 0.15;
  const coilLength = 12.6;
  const coilEndX = coilStartX + coilLength;

  const leadCurve = new THREE.CatmullRomCurve3([
    plugExit,
    new THREE.Vector3(plugExit.x - 0.04, Math.max(matSurfaceY + 0.52, plugExit.y - 0.38), plugExit.z - 0.95),
    new THREE.Vector3(plugExit.x - 0.02, coilCenterY - coilRadius * 0.45, coilZ + 0.65),
    new THREE.Vector3(coilStartX, coilCenterY - coilRadius * 0.96, coilZ)
  ]);
  const leadGeom = new THREE.TubeGeometry(leadCurve, 30, cableRadius, 12, false);
  disposables.push(leadGeom);
  const leadMesh = new THREE.Mesh(leadGeom, cordMat);
  leadMesh.castShadow = true;
  leadMesh.receiveShadow = true;
  group.add(leadMesh);

  // 3. Chunky 28-turn Helical Coil (optimized 280x8 tube -> 63% fewer triangles, identically smooth!)
  const turns = 28;
  const totalSamples = turns * 10;
  const coilPoints: THREE.Vector3[] = [];

  for (let i = 0; i <= totalSamples; i++) {
    const t = i / totalSamples;
    const angle = t * turns * Math.PI * 2 - Math.PI * 0.5;
    const x = coilStartX + t * coilLength;
    const y = coilCenterY + Math.sin(angle) * coilRadius;
    const z = coilZ + Math.cos(angle) * coilRadius;
    coilPoints.push(new THREE.Vector3(x, y, z));
  }

  const coilCurve = new THREE.CatmullRomCurve3(coilPoints);
  const coilGeom = new THREE.TubeGeometry(coilCurve, totalSamples, cableRadius, 8, false);
  disposables.push(coilGeom);
  const coilMesh = new THREE.Mesh(coilGeom, cordMat);
  coilMesh.castShadow = true;
  coilMesh.receiveShadow = true;
  group.add(coilMesh);

  // Grounded contact shadow directly underneath the chunky coil
  const cableShadowTex = createCableShadowTexture();
  const cableShadowGeom = new THREE.PlaneGeometry(coilLength + 2.8, 3.4);
  cableShadowGeom.rotateX(-Math.PI / 2);
  const cableShadowMat = new THREE.MeshBasicMaterial({
    map: cableShadowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false
  });
  disposables.push(cableShadowTex, cableShadowGeom, cableShadowMat);
  const cableShadowMesh = new THREE.Mesh(cableShadowGeom, cableShadowMat);
  cableShadowMesh.position.set(coilStartX + coilLength * 0.5, matSurfaceY + 0.015, coilZ + 0.16);
  group.add(cableShadowMesh);

  // 4. Crisp 90° bend backward across deskmat edge onto walnut wood into GX16 Aviator Connector
  const avDirAngle = THREE.MathUtils.degToRad(24);
  const aviatorCenter = new THREE.Vector3(coilEndX - 0.1, woodSurfaceY + 0.5, -13.15);

  const avFrontJoin = new THREE.Vector3(
    aviatorCenter.x + Math.sin(avDirAngle) * 1.78,
    aviatorCenter.y - 0.1,
    aviatorCenter.z + Math.cos(avDirAngle) * 1.78
  );

  const bridgeCurve = new THREE.CatmullRomCurve3([
    coilPoints[coilPoints.length - 1],
    new THREE.Vector3(coilEndX + 0.48, matSurfaceY + 0.28, coilZ - 0.85),
    new THREE.Vector3(coilEndX + 0.65, woodSurfaceY + 0.28, -10.95),
    avFrontJoin
  ]);
  const bridgeGeom = new THREE.TubeGeometry(bridgeCurve, 24, cableRadius, 12, false);
  disposables.push(bridgeGeom);
  const bridgeMesh = new THREE.Mesh(bridgeGeom, cordMat);
  bridgeMesh.castShadow = true;
  bridgeMesh.receiveShadow = true;
  group.add(bridgeMesh);

  // 5. Two-Part Gleaming Stainless Chrome GX16 Aviator Connector with knurled locking ring
  const aviatorGroup = new THREE.Group();
  aviatorGroup.position.copy(aviatorCenter);
  aviatorGroup.rotation.y = avDirAngle;

  const avHalfFrontGeom = new THREE.CylinderGeometry(0.46, 0.46, 1.35, 24);
  avHalfFrontGeom.rotateX(Math.PI / 2);
  const avHalfFront = new THREE.Mesh(avHalfFrontGeom, aviatorChromeMat);
  avHalfFront.position.z = 0.76;
  avHalfFront.castShadow = true;

  const avHalfRearGeom = new THREE.CylinderGeometry(0.48, 0.48, 1.35, 24);
  avHalfRearGeom.rotateX(Math.PI / 2);
  const avHalfRear = new THREE.Mesh(avHalfRearGeom, aviatorChromeMat);
  avHalfRear.position.z = -0.76;
  avHalfRear.castShadow = true;

  const avRingGeom = new THREE.CylinderGeometry(0.64, 0.64, 0.78, 28);
  avRingGeom.rotateX(Math.PI / 2);
  const avRing = new THREE.Mesh(avRingGeom, aviatorChromeMat);
  avRing.castShadow = true;

  const grooveGeom = new THREE.CylinderGeometry(0.52, 0.52, 0.12, 24);
  grooveGeom.rotateX(Math.PI / 2);
  const grooveFront = new THREE.Mesh(grooveGeom, aviatorDarkMat);
  grooveFront.position.z = 0.48;
  const grooveRear = new THREE.Mesh(grooveGeom, aviatorDarkMat);
  grooveRear.position.z = -0.48;

  const avBootGeom = new THREE.CylinderGeometry(0.26, 0.4, 0.56, 16);
  avBootGeom.rotateX(Math.PI / 2);
  const avBootFront = new THREE.Mesh(avBootGeom, aviatorDarkMat);
  avBootFront.position.z = 1.62;
  const avBootRear = new THREE.Mesh(avBootGeom, aviatorDarkMat);
  avBootRear.position.z = -1.62;
  avBootRear.rotation.x = Math.PI;

  aviatorGroup.add(avHalfFront, avHalfRear, avRing, grooveFront, grooveRear, avBootFront, avBootRear);
  disposables.push(avHalfFrontGeom, avHalfRearGeom, avRingGeom, grooveGeom, avBootGeom);
  group.add(aviatorGroup);

  // Contact shadow underneath GX16 Aviator Connector on the walnut wood
  const avShadowTex = createCircularShadowTexture();
  const avShadowGeom = new THREE.PlaneGeometry(2.6, 4.6);
  avShadowGeom.rotateX(-Math.PI / 2);
  const avShadowMat = new THREE.MeshBasicMaterial({
    map: avShadowTex,
    transparent: true,
    opacity: 0.76,
    depthWrite: false
  });
  disposables.push(avShadowTex, avShadowGeom, avShadowMat);
  const avShadowMesh = new THREE.Mesh(avShadowGeom, avShadowMat);
  avShadowMesh.position.set(aviatorCenter.x + 0.1, woodSurfaceY + 0.012, aviatorCenter.z);
  avShadowMesh.rotation.y = avDirAngle;
  group.add(avShadowMesh);

  // 6. Tail cable exiting rear of GX16 connector and gliding cleanly across walnut desk to rear edge (z = -19.6)
  aviatorGroup.updateMatrixWorld(true);
  const avExit = new THREE.Vector3(0, -0.1, -1.82);
  aviatorGroup.localToWorld(avExit);

  const tailCurve = new THREE.CatmullRomCurve3([
    avExit,
    new THREE.Vector3(avExit.x - 0.65, woodSurfaceY + 0.24, -15.6),
    new THREE.Vector3(avExit.x - 1.3, woodSurfaceY + 0.22, -17.9),
    new THREE.Vector3(avExit.x - 1.65, woodSurfaceY + 0.16, -19.5),
    new THREE.Vector3(avExit.x - 1.85, -0.65, -19.72),
    new THREE.Vector3(avExit.x - 1.92, -2.8, -19.75)
  ]);
  const tailGeom = new THREE.TubeGeometry(tailCurve, 28, cableRadius, 10, false);
  disposables.push(tailGeom);
  const tailMesh = new THREE.Mesh(tailGeom, cordMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  group.add(tailMesh);

  return group;
}
