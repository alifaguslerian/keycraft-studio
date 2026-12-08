import * as THREE from 'three';
import { KEYCAP_THEMES, PLATE_CATALOG, SWITCH_CATALOG, type PlateId, type SwitchId } from '../data/catalog';
import { KEYBOARD_ROWS, type KeyDef } from '../data/layout65';
import {
  createBrushedMetalBump,
  createKeycapTopTexture,
  createPcbTexture,
  createPoronFoamTexture
} from './textures';

export const UNIT = 1.9; // 19mm Cherry MX pitch at 1:10 scale
export const KB_INNER_W = 16 * UNIT; // 30.40 exact
export const KB_INNER_D = 5 * UNIT; // 9.50 exact
export const CASE_WALL = 0.88;
export const CASE_OUTER_W = KB_INNER_W + CASE_WALL * 2; // 32.16
export const CASE_OUTER_D = KB_INNER_D + CASE_WALL * 2; // 11.26
export const CASE_HEIGHT = 1.55;
export const TYPING_TILT_RAD = THREE.MathUtils.degToRad(5.8);

export type LayerId = 'keycaps' | 'switches' | 'plate' | 'pcb' | 'case';

export interface KeyAnimState {
  code: string;
  mesh: THREE.Mesh;
  baseY: number;
  currentDrop: number;
  targetDrop: number;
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
  update: (dt: number, prefersReducedMotion: boolean) => void;
  dispose: () => void;
}

const KEY_TRAVEL_UNITS = 0.36; // ~3.6mm physical key travel in 1:10 scale

const ASSEMBLED_Y: Record<LayerId, number> = {
  case: 0,
  pcb: 0.06,
  plate: 0.22,
  switches: 0.26,
  keycaps: 0.42
};

const EXPLODED_Y: Record<LayerId, number> = {
  case: -0.9,
  pcb: 0.9,
  plate: 2.7,
  switches: 4.5,
  keycaps: 6.5
};

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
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
 * Builds a realistic sculpted Cherry-profile trapezoidal 3D keycap geometry.
 */
function createSculptedKeycapGeometry(
  widthU: number,
  row: number,
  isSpacebar: boolean
): THREE.BufferGeometry {
  const gap = 0.085;
  const bottomW = widthU * UNIT - gap;
  const bottomD = UNIT - gap;

  const topW = bottomW - 0.36;
  const topD = bottomD - 0.42;

  const rowHeights = [0.96, 0.84, 0.78, 0.84, 0.86];
  const h = rowHeights[row] ?? 0.84;

  const topZShift = -0.05;
  const rowBackDelta = [0.1, 0.04, 0.0, -0.05, -0.04][row] ?? 0;

  const bw2 = bottomW / 2;
  const bd2 = bottomD / 2;
  const tw2 = topW / 2;
  const td2 = topD / 2;

  const yBack = h + rowBackDelta;
  const yFront = h - rowBackDelta * 0.5;
  const dishDrop = isSpacebar ? -0.045 : 0.055;

  const segX = 4;
  const segZ = 4;

  const positions: number[] = [];
  const uvs: number[] = [];
  const sideIndices: number[] = [];
  const topIndices: number[] = [];

  const pushV = (x: number, y: number, z: number, u: number, v: number): number => {
    const idx = positions.length / 3;
    positions.push(x, y, z);
    uvs.push(u, v);
    return idx;
  };

  const topGrid: number[][] = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ;
    const rowIndices: number[] = [];
    for (let ix = 0; ix <= segX; ix++) {
      const tx = ix / segX;
      const x = -tw2 + tx * topW;
      const z = -td2 + topZShift + tz * topD;

      const baseY = yBack + (yFront - yBack) * tz;
      const dx = (tx - 0.5) * 2;
      const dz = (tz - 0.5) * 2;
      const dishCurve = (1 - dx * dx) * (1 - dz * dz * 0.55);
      const y = baseY - dishDrop * dishCurve;

      rowIndices.push(pushV(x, y, z, tx, 1 - tz));
    }
    topGrid.push(rowIndices);
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = topGrid[iz][ix];
      const b = topGrid[iz][ix + 1];
      const c = topGrid[iz + 1][ix];
      const d = topGrid[iz + 1][ix + 1];
      topIndices.push(a, c, b);
      topIndices.push(b, c, d);
    }
  }

  const addQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number]
  ) => {
    const i0 = pushV(p0[0], p0[1], p0[2], 0, 1);
    const i1 = pushV(p1[0], p1[1], p1[2], 1, 1);
    const i2 = pushV(p2[0], p2[1], p2[2], 1, 0);
    const i3 = pushV(p3[0], p3[1], p3[2], 0, 0);
    sideIndices.push(i0, i3, i1);
    sideIndices.push(i1, i3, i2);
  };

  addQuad([-tw2, yFront, td2 + topZShift], [tw2, yFront, td2 + topZShift], [bw2, 0, bd2], [-bw2, 0, bd2]);
  addQuad([tw2, yBack, -td2 + topZShift], [-tw2, yBack, -td2 + topZShift], [-bw2, 0, -bd2], [bw2, 0, -bd2]);
  addQuad([-tw2, yBack, -td2 + topZShift], [-tw2, yFront, td2 + topZShift], [-bw2, 0, bd2], [-bw2, 0, -bd2]);
  addQuad([tw2, yFront, td2 + topZShift], [tw2, yBack, -td2 + topZShift], [bw2, 0, -bd2], [bw2, 0, bd2]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const allIndices = [...sideIndices, ...topIndices];
  geom.setIndex(allIndices);
  geom.addGroup(0, sideIndices.length, 0);
  geom.addGroup(sideIndices.length, topIndices.length, 1);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Precision 3D switch plate with 68 real rectangular switch cutouts (16.0u x 5 rows)
 */
function createPerforatedPlateGeometry(): THREE.ExtrudeGeometry {
  const plateShape = createRoundedRectShape(KB_INNER_W + 0.12, KB_INNER_D + 0.12, 0.18);

  const startX = -KB_INNER_W / 2;
  const startY = -KB_INNER_D / 2;
  const cutSize = 1.18; // 14mm MX cutout scaled

  KEYBOARD_ROWS.forEach((rowKeys, rowIdx) => {
    let cursorU = 0;
    // Shape Y maps to -Z after rotateX(PI/2), so invert row order to match key centers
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
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 8
  });
  geom.rotateX(Math.PI / 2);
  return geom;
}

/**
 * Builds the complete 5-Layer 65% Compact (68-key, 16.0u) 3D CNC Keyboard + Coiled Aviator Cable
 */
export function buildKeyboard3D(
  initialSwitch: SwitchId = 'creamy-linear',
  initialPlate: PlateId = 'brass'
): KeyboardRigResult {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const theme = KEYCAP_THEMES.find((t) => t.id === 'braun-sand') ?? KEYCAP_THEMES[0];

  const kbBody = new THREE.Group();
  kbBody.rotation.x = TYPING_TILT_RAD;
  kbBody.position.set(0, 0.72, 0);
  root.add(kbBody);

  const metalBump = createBrushedMetalBump();
  const pcbTex = createPcbTexture();
  const foamTex = createPoronFoamTexture();
  disposables.push(metalBump, pcbTex, foamTex);

  // =========================================================================
  // LAYER 1: CNC Machined Case + Acoustic Poron Foam
  // =========================================================================
  const caseGroup = new THREE.Group();
  caseGroup.position.y = ASSEMBLED_Y.case;
  kbBody.add(caseGroup);

  const caseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8E8A83'),
    metalness: 0.74,
    roughness: 0.32,
    bumpMap: metalBump,
    bumpScale: 0.012
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6D6A64'),
    metalness: 0.78,
    roughness: 0.36,
    bumpMap: metalBump,
    bumpScale: 0.01
  });
  disposables.push(caseMat, baseMat);

  const outerShape = createRoundedRectShape(CASE_OUTER_W, CASE_OUTER_D, 0.62);
  const wellHole = createRoundedRectShape(KB_INNER_W + 0.18, KB_INNER_D + 0.18, 0.22);
  outerShape.holes.push(wellHole);

  const topFrameGeom = new THREE.ExtrudeGeometry(outerShape, {
    depth: CASE_HEIGHT * 0.56,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 5,
    curveSegments: 16
  });
  topFrameGeom.rotateX(Math.PI / 2);
  disposables.push(topFrameGeom);

  const topFrameMesh = new THREE.Mesh(topFrameGeom, caseMat);
  topFrameMesh.position.y = CASE_HEIGHT * 0.52;
  topFrameMesh.castShadow = true;
  topFrameMesh.receiveShadow = true;
  caseGroup.add(topFrameMesh);

  const baseShape = createRoundedRectShape(CASE_OUTER_W - 0.18, CASE_OUTER_D - 0.18, 0.56);
  const baseGeom = new THREE.ExtrudeGeometry(baseShape, {
    depth: CASE_HEIGHT * 0.52,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.12,
    bevelSegments: 4,
    curveSegments: 14
  });
  baseGeom.rotateX(Math.PI / 2);
  disposables.push(baseGeom);

  const baseMesh = new THREE.Mesh(baseGeom, baseMat);
  baseMesh.position.y = 0.02;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  caseGroup.add(baseMesh);

  // Poron acoustic foam pad inside CNC case cavity
  const foamGeom = new THREE.BoxGeometry(KB_INNER_W - 0.15, 0.1, KB_INNER_D - 0.15);
  const foamMat = new THREE.MeshStandardMaterial({
    map: foamTex,
    roughness: 0.96,
    metalness: 0.02
  });
  disposables.push(foamGeom, foamMat);
  const foamMesh = new THREE.Mesh(foamGeom, foamMat);
  foamMesh.position.set(0, 0.05, 0);
  foamMesh.receiveShadow = true;
  caseGroup.add(foamMesh);

  // USB-C machined rear port bezel on top-left edge
  const usbPortX = -CASE_OUTER_W / 2 + 3.4;
  const usbPortZ = -CASE_OUTER_D / 2 - 0.12;
  const usbPortY = 0.16;

  const portBezelGeom = new THREE.BoxGeometry(1.18, 0.56, 0.26);
  const portBezelMat = new THREE.MeshStandardMaterial({
    color: 0x181615,
    metalness: 0.6,
    roughness: 0.4
  });
  disposables.push(portBezelGeom, portBezelMat);
  const portBezel = new THREE.Mesh(portBezelGeom, portBezelMat);
  portBezel.position.set(usbPortX, usbPortY, usbPortZ + 0.08);
  caseGroup.add(portBezel);

  // =========================================================================
  // LAYER 2: Hot-Swap PCB (Matte FR4 + Copper Traces CanvasTexture)
  // =========================================================================
  const pcbGroup = new THREE.Group();
  pcbGroup.position.y = ASSEMBLED_Y.pcb;
  kbBody.add(pcbGroup);

  const pcbEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d1b,
    roughness: 0.65,
    metalness: 0.2
  });
  const pcbTopMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.46,
    metalness: 0.28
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

  // Small 3D USB-C daughterboard receptacle mounted on PCB rear-left
  const pcbUsbGeom = new THREE.BoxGeometry(0.86, 0.28, 0.62);
  const pcbUsbMat = new THREE.MeshStandardMaterial({
    color: 0x9b968e,
    metalness: 0.88,
    roughness: 0.24
  });
  disposables.push(pcbUsbGeom, pcbUsbMat);
  const pcbUsb = new THREE.Mesh(pcbUsbGeom, pcbUsbMat);
  pcbUsb.position.set(usbPortX + 0.1, 0.14, -KB_INNER_D / 2 + 0.22);
  pcbGroup.add(pcbUsb);

  // =========================================================================
  // LAYER 3: Perforated 68-Cutout Switch Plate (Material Shaded)
  // =========================================================================
  const plateGroup = new THREE.Group();
  plateGroup.position.y = ASSEMBLED_Y.plate;
  kbBody.add(plateGroup);

  const plateGeom = createPerforatedPlateGeometry();
  const plateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C49A52'),
    metalness: 0.86,
    roughness: 0.28,
    bumpMap: metalBump,
    bumpScale: 0.008
  });
  disposables.push(plateGeom, plateMat);

  const plateMesh = new THREE.Mesh(plateGeom, plateMat);
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  plateGroup.add(plateMesh);

  // =========================================================================
  // LAYER 4: 68 Mechanical Switches (InstancedMesh Housing + Color Cross-Stems)
  // =========================================================================
  const switchesGroup = new THREE.Group();
  switchesGroup.position.y = ASSEMBLED_Y.switches;
  kbBody.add(switchesGroup);

  const swHousingGeom = new THREE.BoxGeometry(1.16, 0.42, 1.16);
  const swHousingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2c2926'),
    roughness: 0.56,
    metalness: 0.08
  });

  // Cross-stem (+ shape built from 2 intersecting thin bars via InstancedMesh)
  const stemBarXGeom = new THREE.BoxGeometry(0.56, 0.34, 0.16);
  const stemBarZGeom = new THREE.BoxGeometry(0.16, 0.34, 0.56);
  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E8DEC8'),
    roughness: 0.42,
    metalness: 0.05
  });
  disposables.push(swHousingGeom, swHousingMat, stemBarXGeom, stemBarZGeom, stemMat);

  const totalKeys = 68;
  const housingInst = new THREE.InstancedMesh(swHousingGeom, swHousingMat, totalKeys);
  const stemXInst = new THREE.InstancedMesh(stemBarXGeom, stemMat, totalKeys);
  const stemZInst = new THREE.InstancedMesh(stemBarZGeom, stemMat, totalKeys);
  housingInst.castShadow = true;
  housingInst.receiveShadow = true;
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

      dummy.position.set(xCenter, 0.14, zCenter);
      dummy.updateMatrix();
      housingInst.setMatrixAt(keyIdx, dummy.matrix);

      dummy.position.set(xCenter, 0.44, zCenter);
      dummy.updateMatrix();
      stemXInst.setMatrixAt(keyIdx, dummy.matrix);
      stemZInst.setMatrixAt(keyIdx, dummy.matrix);

      keyIdx++;
    });
  });
  housingInst.instanceMatrix.needsUpdate = true;
  stemXInst.instanceMatrix.needsUpdate = true;
  stemZInst.instanceMatrix.needsUpdate = true;
  switchesGroup.add(housingInst, stemXInst, stemZInst);

  // =========================================================================
  // LAYER 5: 68 Sculpted 3D Keycaps (Raycaster + Live Physical Key Travel)
  // =========================================================================
  const keycapsGroup = new THREE.Group();
  keycapsGroup.position.y = ASSEMBLED_Y.keycaps;
  kbBody.add(keycapsGroup);

  const geomCache = new Map<string, THREE.BufferGeometry>();
  const keycapMeshes: THREE.Mesh[] = [];
  const keyStateMap = new Map<string, KeyAnimState>();

  const warmShadowTint = new THREE.Color('#3b2f24');
  const makeWarmSkirtColor = (hex: string, mix: number) =>
    new THREE.Color(hex).lerp(warmShadowTint, mix);

  const sideMatByRole: Record<KeyDef['role'], THREE.MeshStandardMaterial> = {
    alpha: new THREE.MeshStandardMaterial({
      color: makeWarmSkirtColor(theme.alphaBg, 0.14),
      roughness: 0.64,
      metalness: 0.01
    }),
    mod: new THREE.MeshStandardMaterial({
      color: makeWarmSkirtColor(theme.modBg, 0.16),
      roughness: 0.66,
      metalness: 0.01
    }),
    accent: new THREE.MeshStandardMaterial({
      color: makeWarmSkirtColor(theme.accentBg, 0.18),
      roughness: 0.6,
      metalness: 0.02
    }),
    space: new THREE.MeshStandardMaterial({
      color: makeWarmSkirtColor(theme.alphaBg, 0.14),
      roughness: 0.64,
      metalness: 0.01
    })
  };
  Object.values(sideMatByRole).forEach((m) => disposables.push(m));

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

      const bgHex =
        key.role === 'accent'
          ? theme.accentBg
          : key.role === 'mod'
            ? theme.modBg
            : theme.alphaBg;
      const fgHex =
        key.role === 'accent'
          ? theme.accentText
          : key.role === 'mod'
            ? theme.modText
            : theme.alphaText;

      const topTex = createKeycapTopTexture(key, bgHex, fgHex);
      disposables.push(topTex);

      const topMat = new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.62,
        metalness: 0.02
      });
      disposables.push(topMat);

      const capMesh = new THREE.Mesh(geom, [sideMatByRole[key.role], topMat]);
      capMesh.position.set(xCenter, 0, zCenter);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      capMesh.name = key.code;
      capMesh.userData.keyCode = key.code;

      keycapsGroup.add(capMesh);
      keycapMeshes.push(capMesh);
      keyStateMap.set(key.code, {
        code: key.code,
        mesh: capMesh,
        baseY: 0,
        currentDrop: 0,
        targetDrop: 0
      });
    });
  });

  // =========================================================================
  // Right-Edge 3D Layer Annotation Anchors (Projected to 2D in Exploded Mode)
  // =========================================================================
  const makeAnchor = (parent: THREE.Group, yOffset: number) => {
    const obj = new THREE.Object3D();
    obj.position.set(CASE_OUTER_W / 2 + 0.6, yOffset, 0);
    parent.add(obj);
    return obj;
  };

  const layerAnchors: Record<LayerId, THREE.Object3D> = {
    keycaps: makeAnchor(keycapsGroup, 0.55),
    switches: makeAnchor(switchesGroup, 0.35),
    plate: makeAnchor(plateGroup, 0.1),
    pcb: makeAnchor(pcbGroup, 0.1),
    case: makeAnchor(caseGroup, 0.25)
  };

  // Compute exact world position of the USB-C port on the tilted chassis
  kbBody.updateMatrixWorld(true);
  const usbPortWorldAnchor = new THREE.Vector3(usbPortX, usbPortY, usbPortZ);
  kbBody.localToWorld(usbPortWorldAnchor);

  // =========================================================================
  // Coiled Aviator Cable (Extended cleanly past upper viewport edge!)
  // =========================================================================
  const cableGroup = buildCoiledAviatorCable(usbPortWorldAnchor, metalBump, disposables);
  root.add(cableGroup);

  // Apply initial switch & plate shaders
  const applySwitchProfile = (switchId: SwitchId) => {
    const meta = SWITCH_CATALOG.find((s) => s.id === switchId) ?? SWITCH_CATALOG[0];
    stemMat.color.set(meta.stemColor);
    swHousingMat.color.set(meta.housingColor);
  };

  const applyPlateMaterial = (plateId: PlateId) => {
    const meta = PLATE_CATALOG.find((p) => p.id === plateId) ?? PLATE_CATALOG[0];
    plateMat.color.set(meta.swatchColor);
    if (plateId === 'polycarbonate') {
      plateMat.metalness = 0.08;
      plateMat.roughness = 0.32;
      plateMat.transparent = true;
      plateMat.opacity = 0.58;
    } else if (plateId === 'fr4') {
      plateMat.metalness = 0.15;
      plateMat.roughness = 0.62;
      plateMat.transparent = false;
      plateMat.opacity = 1;
    } else if (plateId === 'aluminum') {
      plateMat.metalness = 0.85;
      plateMat.roughness = 0.24;
      plateMat.transparent = false;
      plateMat.opacity = 1;
    } else {
      plateMat.metalness = 0.86;
      plateMat.roughness = 0.28;
      plateMat.transparent = false;
      plateMat.opacity = 1;
    }
    plateMat.needsUpdate = true;
  };

  applySwitchProfile(initialSwitch);
  applyPlateMaterial(initialPlate);

  // Animation state for 5-layer explode & key travel
  let isExploded = false;
  const layerGroups: Record<LayerId, THREE.Group> = {
    case: caseGroup,
    pcb: pcbGroup,
    plate: plateGroup,
    switches: switchesGroup,
    keycaps: keycapsGroup
  };

  return {
    group: root,
    keycapMeshes,
    layerAnchors,
    usbPortWorldAnchor,
    pressKey: (code: string) => {
      const st = keyStateMap.get(code);
      if (st) st.targetDrop = KEY_TRAVEL_UNITS;
    },
    releaseKey: (code: string) => {
      const st = keyStateMap.get(code);
      if (st) st.targetDrop = 0;
    },
    releaseAllKeys: () => {
      keyStateMap.forEach((st) => {
        st.targetDrop = 0;
      });
    },
    setExploded: (exploded: boolean) => {
      isExploded = exploded;
    },
    setSwitchProfile: applySwitchProfile,
    setPlateMaterial: applyPlateMaterial,
    update: (dt: number, prefersReducedMotion: boolean) => {
      // Smooth 5-layer vertical explode (~650ms exponential damping)
      const layerAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 6.2);
      const targetMap = isExploded ? EXPLODED_Y : ASSEMBLED_Y;

      (Object.keys(layerGroups) as LayerId[]).forEach((id) => {
        const g = layerGroups[id];
        g.position.y += (targetMap[id] - g.position.y) * layerAlpha;
      });

      // Keep cable smoothly following case Y in explode mode
      const cableTargetY = isExploded ? EXPLODED_Y.case : 0;
      cableGroup.position.y += (cableTargetY - cableGroup.position.y) * layerAlpha;

      // Crisp key-travel depression (fast down, smooth spring return)
      keyStateMap.forEach((st) => {
        if (Math.abs(st.targetDrop - st.currentDrop) < 0.0008) {
          st.currentDrop = st.targetDrop;
          st.mesh.position.y = st.baseY - st.currentDrop;
          return;
        }
        const speed = st.targetDrop > st.currentDrop ? 42 : 18;
        const alpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * speed);
        st.currentDrop += (st.targetDrop - st.currentDrop) * alpha;
        st.mesh.position.y = st.baseY - st.currentDrop;
      });
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    }
  };
}

/**
 * Procedural 3D Coiled Aviator Cable with long tail extending past the upper viewport edge
 */
function buildCoiledAviatorCable(
  portAnchor: THREE.Vector3,
  metalBump: THREE.CanvasTexture,
  disposables: { dispose: () => void }[]
): THREE.Group {
  const group = new THREE.Group();

  const deskY = 0.24;
  const coilRadius = 0.56;
  const cableRadius = 0.17;
  const coilCenterY = deskY + coilRadius + cableRadius * 0.35;

  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x3a3632,
    roughness: 0.42,
    metalness: 0.24,
    bumpMap: metalBump,
    bumpScale: 0.015
  });

  const plugMat = new THREE.MeshStandardMaterial({
    color: 0x524e48,
    metalness: 0.82,
    roughness: 0.26,
    bumpMap: metalBump,
    bumpScale: 0.008
  });

  const brassRingMat = new THREE.MeshStandardMaterial({
    color: 0xdfa358,
    metalness: 0.9,
    roughness: 0.22
  });

  const aviatorMetalMat = new THREE.MeshStandardMaterial({
    color: 0xbbb5ab,
    metalness: 0.92,
    roughness: 0.18,
    bumpMap: metalBump,
    bumpScale: 0.006
  });

  const aviatorDarkMat = new THREE.MeshStandardMaterial({
    color: 0x35322f,
    metalness: 0.68,
    roughness: 0.36
  });

  disposables.push(cordMat, plugMat, brassRingMat, aviatorMetalMat, aviatorDarkMat);

  // 1. Machined USB-C Plug Housing (physically docked into rear portAnchor)
  const plugGroup = new THREE.Group();
  plugGroup.position.copy(portAnchor);
  plugGroup.rotation.x = TYPING_TILT_RAD;

  const tongueGeom = new THREE.BoxGeometry(0.68, 0.24, 0.45);
  const tongueMesh = new THREE.Mesh(tongueGeom, aviatorMetalMat);
  tongueMesh.position.set(0, 0, 0.14);
  plugGroup.add(tongueMesh);

  const housingGeom = new THREE.BoxGeometry(0.88, 0.44, 1.15);
  const housingMesh = new THREE.Mesh(housingGeom, plugMat);
  housingMesh.position.set(0, 0, -0.52);
  housingMesh.castShadow = true;
  plugGroup.add(housingMesh);

  const collarGeom = new THREE.BoxGeometry(0.9, 0.46, 0.12);
  const collarMesh = new THREE.Mesh(collarGeom, brassRingMat);
  collarMesh.position.set(0, 0, -0.22);
  plugGroup.add(collarMesh);

  const bootGeom = new THREE.CylinderGeometry(0.21, 0.26, 0.55, 16);
  bootGeom.rotateX(Math.PI / 2);
  const bootMesh = new THREE.Mesh(bootGeom, aviatorDarkMat);
  bootMesh.position.set(0, 0, -1.32);
  bootMesh.castShadow = true;
  plugGroup.add(bootMesh);

  disposables.push(tongueGeom, housingGeom, collarGeom, bootGeom);
  group.add(plugGroup);

  plugGroup.updateMatrixWorld(true);
  const plugExit = new THREE.Vector3(0, 0, -1.52);
  plugGroup.localToWorld(plugExit);

  // 2. Lead-in cable from USB-C plug into coil
  const coilStartX = portAnchor.x + 1.45;
  const coilZ = portAnchor.z - 2.35;
  const coilLength = 10.6;
  const coilEndX = coilStartX + coilLength;

  const leadCurve = new THREE.CatmullRomCurve3([
    plugExit,
    new THREE.Vector3(plugExit.x, deskY + 0.42, plugExit.z - 0.55),
    new THREE.Vector3(plugExit.x + 0.35, coilCenterY - 0.15, coilZ),
    new THREE.Vector3(coilStartX, coilCenterY - coilRadius * 0.15, coilZ)
  ]);
  const leadGeom = new THREE.TubeGeometry(leadCurve, 28, cableRadius, 12, false);
  disposables.push(leadGeom);
  const leadMesh = new THREE.Mesh(leadGeom, cordMat);
  leadMesh.castShadow = true;
  leadMesh.receiveShadow = true;
  group.add(leadMesh);

  // 3. 3D Helical Coil (26 dense loops)
  const turns = 26;
  const totalSamples = turns * 16;
  const coilPoints: THREE.Vector3[] = [];

  for (let i = 0; i <= totalSamples; i++) {
    const t = i / totalSamples;
    const angle = t * turns * Math.PI * 2;
    const x = coilStartX + t * coilLength;
    const y = coilCenterY + Math.sin(angle) * coilRadius;
    const z = coilZ + Math.cos(angle) * coilRadius;
    coilPoints.push(new THREE.Vector3(x, y, z));
  }

  const coilCurve = new THREE.CatmullRomCurve3(coilPoints);
  const coilGeom = new THREE.TubeGeometry(coilCurve, totalSamples, cableRadius, 10, false);
  disposables.push(coilGeom);
  const coilMesh = new THREE.Mesh(coilGeom, cordMat);
  coilMesh.castShadow = true;
  coilMesh.receiveShadow = true;
  group.add(coilMesh);

  // 4. Bridge to GX16 Aviator
  const aviatorCenterX = coilEndX + 2.35;
  const aviatorZ = coilZ - 0.55;
  const aviatorY = deskY + 0.48;

  const bridgeCurve = new THREE.CatmullRomCurve3([
    coilPoints[coilPoints.length - 1],
    new THREE.Vector3(coilEndX + 0.55, aviatorY, coilZ - 0.15),
    new THREE.Vector3(aviatorCenterX - 1.45, aviatorY, aviatorZ)
  ]);
  const bridgeGeom = new THREE.TubeGeometry(bridgeCurve, 18, cableRadius, 10, false);
  disposables.push(bridgeGeom);
  const bridgeMesh = new THREE.Mesh(bridgeGeom, cordMat);
  bridgeMesh.castShadow = true;
  group.add(bridgeMesh);

  // 5. Machined GX16 Metallic Aviator Connector
  const aviatorGroup = new THREE.Group();
  aviatorGroup.position.set(aviatorCenterX, aviatorY, aviatorZ);
  aviatorGroup.rotation.y = THREE.MathUtils.degToRad(26);

  const avBodyGeom = new THREE.CylinderGeometry(0.42, 0.42, 2.55, 24);
  avBodyGeom.rotateZ(Math.PI / 2);
  const avBody = new THREE.Mesh(avBodyGeom, aviatorMetalMat);
  avBody.castShadow = true;
  aviatorGroup.add(avBody);

  const avRingGeom = new THREE.CylinderGeometry(0.51, 0.51, 0.72, 24);
  avRingGeom.rotateZ(Math.PI / 2);
  const avRing = new THREE.Mesh(avRingGeom, aviatorMetalMat);
  avRing.castShadow = true;
  aviatorGroup.add(avRing);

  const grooveGeom = new THREE.CylinderGeometry(0.44, 0.44, 0.08, 24);
  grooveGeom.rotateZ(Math.PI / 2);
  const grooveL = new THREE.Mesh(grooveGeom, aviatorDarkMat);
  grooveL.position.x = -0.58;
  const grooveR = new THREE.Mesh(grooveGeom, aviatorDarkMat);
  grooveR.position.x = 0.58;
  aviatorGroup.add(grooveL, grooveR);

  const avBootGeom = new THREE.CylinderGeometry(0.24, 0.36, 0.48, 16);
  avBootGeom.rotateZ(Math.PI / 2);
  const avBootL = new THREE.Mesh(avBootGeom, aviatorDarkMat);
  avBootL.position.x = -1.48;
  const avBootR = new THREE.Mesh(avBootGeom, aviatorDarkMat);
  avBootR.position.x = 1.48;
  avBootR.rotation.y = Math.PI;
  aviatorGroup.add(avBootL, avBootR);

  disposables.push(avBodyGeom, avRingGeom, grooveGeom, avBootGeom);
  group.add(aviatorGroup);

  // 6. Extended Tail Cable continuing smoothly past the upper edge of the viewport (z = -56)
  aviatorGroup.updateMatrixWorld(true);
  const avExit = new THREE.Vector3(1.68, 0, 0);
  aviatorGroup.localToWorld(avExit);

  const tailCurve = new THREE.CatmullRomCurve3([
    avExit,
    new THREE.Vector3(avExit.x + 2.1, deskY + 0.24, avExit.z - 1.6),
    new THREE.Vector3(avExit.x + 3.4, deskY + 0.19, avExit.z - 7.5),
    new THREE.Vector3(avExit.x + 3.8, deskY + 0.17, avExit.z - 22.0),
    new THREE.Vector3(avExit.x + 3.6, deskY + 0.17, avExit.z - 52.0)
  ]);
  const tailGeom = new THREE.TubeGeometry(tailCurve, 48, cableRadius, 10, false);
  disposables.push(tailGeom);
  const tailMesh = new THREE.Mesh(tailGeom, cordMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  group.add(tailMesh);

  return group;
}
