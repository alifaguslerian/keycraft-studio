import * as THREE from 'three';
import { KEYCAP_THEMES } from '../data/catalog';
import { KEYBOARD_ROWS, type KeyDef } from '../data/layout65';
import { createBrushedMetalBump, createKeycapTopTexture } from './textures';

export const UNIT = 1.9; // 19mm Cherry MX pitch at 1:10 scale
export const KB_INNER_W = 16 * UNIT; // 30.40 exact
export const KB_INNER_D = 5 * UNIT; // 9.50 exact
export const CASE_WALL = 0.88;
export const CASE_OUTER_W = KB_INNER_W + CASE_WALL * 2; // 32.16
export const CASE_OUTER_D = KB_INNER_D + CASE_WALL * 2; // 11.26
export const CASE_HEIGHT = 1.55;
export const TYPING_TILT_RAD = THREE.MathUtils.degToRad(5.8);

export interface KeyboardRigResult {
  group: THREE.Group;
  usbPortWorldAnchor: THREE.Vector3;
  dispose: () => void;
}

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0, 0)
 */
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
 * - Group 0: Side walls (4 trapezoidal sloped walls)
 * - Group 1: Top sculpted concave dish face with exact [0..1] UVs for sharp CanvasTexture legends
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

  // Authentic Cherry profile row height sculpting
  const rowHeights = [0.96, 0.84, 0.78, 0.84, 0.86];
  const h = rowHeights[row] ?? 0.84;

  // Slight backward offset of top dish (authentic sculpted Cherry profile)
  const topZShift = -0.05;
  // Row-specific top tilt (front vs back height difference)
  const rowBackDelta = [0.10, 0.04, 0.0, -0.05, -0.04][row] ?? 0;

  const bw2 = bottomW / 2;
  const bd2 = bottomD / 2;
  const tw2 = topW / 2;
  const td2 = topD / 2;

  const yBack = h + rowBackDelta;
  const yFront = h - rowBackDelta * 0.5;
  const dishDrop = isSpacebar ? -0.045 : 0.055; // spacebar slightly convex, others concave

  // Subdivided top face grid (4x4) for genuine curved concave/convex dish
  const segX = 4;
  const segZ = 4;

  const positions: number[] = [];
  const uvs: number[] = [];
  const sideIndices: number[] = [];
  const topIndices: number[] = [];

  // Helper to push a vertex
  const pushV = (x: number, y: number, z: number, u: number, v: number): number => {
    const idx = positions.length / 3;
    positions.push(x, y, z);
    uvs.push(u, v);
    return idx;
  };

  // --- 1. Build sculpted top face grid ---
  const topGrid: number[][] = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ; // 0 = back (-z), 1 = front (+z)
    const rowIndices: number[] = [];
    for (let ix = 0; ix <= segX; ix++) {
      const tx = ix / segX; // 0 = left (-x), 1 = right (+x)
      const x = -tw2 + tx * topW;
      const z = -td2 + topZShift + tz * topD;

      const baseY = yBack + (yFront - yBack) * tz;
      // Smooth cylindrical/spherical dish curve
      const dx = (tx - 0.5) * 2; // -1..1
      const dz = (tz - 0.5) * 2; // -1..1
      const dishCurve = (1 - dx * dx) * (1 - dz * dz * 0.55);
      const y = baseY - dishDrop * dishCurve;

      // CanvasTexture v=1 at top (back edge, tz=0), v=0 at bottom (front edge, tz=1)
      const idx = pushV(x, y, z, tx, 1 - tz);
      rowIndices.push(idx);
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

  // --- 2. Build 4 crisp trapezoidal sloped walls (separate vertices for sharp crease shading) ---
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

  // Front wall (+z)
  addQuad(
    [-tw2, yFront, td2 + topZShift],
    [tw2, yFront, td2 + topZShift],
    [bw2, 0, bd2],
    [-bw2, 0, bd2]
  );

  // Back wall (-z)
  addQuad(
    [tw2, yBack, -td2 + topZShift],
    [-tw2, yBack, -td2 + topZShift],
    [-bw2, 0, -bd2],
    [bw2, 0, -bd2]
  );

  // Left wall (-x)
  addQuad(
    [-tw2, yBack, -td2 + topZShift],
    [-tw2, yFront, td2 + topZShift],
    [-bw2, 0, bd2],
    [-bw2, 0, -bd2]
  );

  // Right wall (+x)
  addQuad(
    [tw2, yFront, td2 + topZShift],
    [tw2, yBack, -td2 + topZShift],
    [bw2, 0, -bd2],
    [bw2, 0, bd2]
  );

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
 * Builds the complete 65% Compact (68-key, 16.0u) 3D CNC Keyboard + Docked Coiled Aviator Cable
 */
export function buildKeyboard3D(): KeyboardRigResult {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  // Default Studio Sand (braun-sand) colorway
  const theme = KEYCAP_THEMES.find((t) => t.id === 'braun-sand') ?? KEYCAP_THEMES[0];

  // Tilted keyboard body assembly (ergonomic 5.8° typing angle resting on deskmat)
  const kbBody = new THREE.Group();
  kbBody.rotation.x = TYPING_TILT_RAD;
  // Lift rear slightly so front edge rests flush on felt deskmat (y = 0.14)
  kbBody.position.set(0, 0.72, 0);
  root.add(kbBody);

  // --- 1. CNC Machined Titanium Chassis ---
  const metalBump = createBrushedMetalBump();
  disposables.push(metalBump);

  const caseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8E8A83'), // Raw Titanium satin anodized
    metalness: 0.74,
    roughness: 0.32,
    bumpMap: metalBump,
    bumpScale: 0.012
  });
  disposables.push(caseMat);

  // Outer chassis rim with inner switch well cutout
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
  kbBody.add(topFrameMesh);

  // Solid CNC lower chassis base block (gives real solid thickness & front chin)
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

  const baseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6D6A64'),
    metalness: 0.78,
    roughness: 0.36,
    bumpMap: metalBump,
    bumpScale: 0.01
  });
  disposables.push(baseMat);

  const baseMesh = new THREE.Mesh(baseGeom, baseMat);
  baseMesh.position.y = 0.02;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  kbBody.add(baseMesh);

  // Recessed Brushed Brass Switch Plate (glints warmly between keycap gaps!)
  const plateGeom = new THREE.BoxGeometry(KB_INNER_W + 0.12, 0.16, KB_INNER_D + 0.12);
  const plateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C49A52'),
    metalness: 0.86,
    roughness: 0.28,
    bumpMap: metalBump,
    bumpScale: 0.008
  });
  disposables.push(plateGeom, plateMat);

  const plateMesh = new THREE.Mesh(plateGeom, plateMat);
  plateMesh.position.set(0, 0.18, 0);
  plateMesh.receiveShadow = true;
  kbBody.add(plateMesh);

  // Dark acoustic interior well shadow floor
  const wellFloorGeom = new THREE.PlaneGeometry(KB_INNER_W + 0.12, KB_INNER_D + 0.12);
  wellFloorGeom.rotateX(-Math.PI / 2);
  const wellFloorMat = new THREE.MeshStandardMaterial({
    color: 0x11100f,
    roughness: 0.92,
    metalness: 0.05
  });
  disposables.push(wellFloorGeom, wellFloorMat);
  const wellFloor = new THREE.Mesh(wellFloorGeom, wellFloorMat);
  wellFloor.position.set(0, 0.27, 0);
  wellFloor.receiveShadow = true;
  kbBody.add(wellFloor);

  // USB-C machined rear port bezel on top-left edge of CNC case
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
  kbBody.add(portBezel);

  // --- 2. 68 Sculpted 3D Keycaps (Exact 16.0u × 5 rows) ---
  const keycapGroup = new THREE.Group();
  keycapGroup.position.set(0, 0.34, 0);
  kbBody.add(keycapGroup);

  // Cache sculpted geometries by (widthU + row + spacebar) to minimize GPU buffers
  const geomCache = new Map<string, THREE.BufferGeometry>();

  // Shared warm-matched matte PBT side-wall materials per role (prevents cool/blue-grey skirt cast)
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

  const startX = -KB_INNER_W / 2;
  const startZ = -KB_INNER_D / 2;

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
      keycapGroup.add(capMesh);
    });
  });

  // Compute exact world position of the USB-C port on the tilted chassis
  kbBody.updateMatrixWorld(true);
  const usbPortWorldAnchor = new THREE.Vector3(usbPortX, usbPortY, usbPortZ);
  kbBody.localToWorld(usbPortWorldAnchor);

  // --- 3. Procedural 3D Coiled Aviator Cable (Physically Docked into USB-C Port) ---
  const cableGroup = buildCoiledAviatorCable(usbPortWorldAnchor, metalBump, disposables);
  root.add(cableGroup);

  return {
    group: root,
    usbPortWorldAnchor,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    }
  };
}

/**
 * Procedural 3D Coiled Aviator Cable:
 * - Machined USB-C plug inserted flush into the CNC chassis port
 * - Smooth lead-in cable curve descending onto the felt deskmat
 * - 26-loop tight 3D helical coil resting on the deskmat
 * - Brushed metallic GX16 Aviator connector
 * - Trailing cable curving off the back of the desk
 */
function buildCoiledAviatorCable(
  portAnchor: THREE.Vector3,
  metalBump: THREE.CanvasTexture,
  disposables: { dispose: () => void }[]
): THREE.Group {
  const group = new THREE.Group();

  const deskY = 0.24; // Top of felt deskmat
  const coilRadius = 0.56;
  const cableRadius = 0.17;
  const coilCenterY = deskY + coilRadius + cableRadius * 0.35;

  // Braided Techflex charcoal with warm satin sheen so coils stand out clearly on dark felt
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

  // Inner metallic tongue inserted into case
  const tongueGeom = new THREE.BoxGeometry(0.68, 0.24, 0.45);
  const tongueMesh = new THREE.Mesh(tongueGeom, aviatorMetalMat);
  tongueMesh.position.set(0, 0, 0.14);
  plugGroup.add(tongueMesh);

  // Outer anodized USB-C housing extending rearward (-Z)
  const housingGeom = new THREE.BoxGeometry(0.88, 0.44, 1.15);
  const housingMesh = new THREE.Mesh(housingGeom, plugMat);
  housingMesh.position.set(0, 0, -0.52);
  housingMesh.castShadow = true;
  plugGroup.add(housingMesh);

  // Subtle brass accent collar
  const collarGeom = new THREE.BoxGeometry(0.9, 0.46, 0.12);
  const collarMesh = new THREE.Mesh(collarGeom, brassRingMat);
  collarMesh.position.set(0, 0, -0.22);
  plugGroup.add(collarMesh);

  // Strain relief boot
  const bootGeom = new THREE.CylinderGeometry(0.21, 0.26, 0.55, 16);
  bootGeom.rotateX(Math.PI / 2);
  const bootMesh = new THREE.Mesh(bootGeom, aviatorDarkMat);
  bootMesh.position.set(0, 0, -1.32);
  bootMesh.castShadow = true;
  plugGroup.add(bootMesh);

  disposables.push(tongueGeom, housingGeom, collarGeom, bootGeom);
  group.add(plugGroup);

  // Exit point of USB-C strain relief in world space
  plugGroup.updateMatrixWorld(true);
  const plugExit = new THREE.Vector3(0, 0, -1.52);
  plugGroup.localToWorld(plugExit);

  // 2. Lead-in cable from USB-C plug curving right into the coil start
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

  // 3. 3D Helical Coil (26 dense loops resting on the felt deskmat)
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

  // 4. Short bridge from coil end to GX16 Aviator Connector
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

  // Knurled center locking ring
  const avRingGeom = new THREE.CylinderGeometry(0.51, 0.51, 0.72, 24);
  avRingGeom.rotateZ(Math.PI / 2);
  const avRing = new THREE.Mesh(avRingGeom, aviatorMetalMat);
  avRing.castShadow = true;
  aviatorGroup.add(avRing);

  // Dark accent grooves on aviator
  const grooveGeom = new THREE.CylinderGeometry(0.44, 0.44, 0.08, 24);
  grooveGeom.rotateZ(Math.PI / 2);
  const grooveL = new THREE.Mesh(grooveGeom, aviatorDarkMat);
  grooveL.position.x = -0.58;
  const grooveR = new THREE.Mesh(grooveGeom, aviatorDarkMat);
  grooveR.position.x = 0.58;
  aviatorGroup.add(grooveL, grooveR);

  // End boots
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

  // 6. Tail cable curving off the rear of the studio desk
  aviatorGroup.updateMatrixWorld(true);
  const avExit = new THREE.Vector3(1.68, 0, 0);
  aviatorGroup.localToWorld(avExit);

  const tailCurve = new THREE.CatmullRomCurve3([
    avExit,
    new THREE.Vector3(avExit.x + 1.8, deskY + 0.26, avExit.z - 1.4),
    new THREE.Vector3(avExit.x + 2.8, deskY + 0.2, avExit.z - 5.2),
    new THREE.Vector3(avExit.x + 2.4, deskY + 0.16, avExit.z - 11.5)
  ]);
  const tailGeom = new THREE.TubeGeometry(tailCurve, 28, cableRadius, 10, false);
  disposables.push(tailGeom);
  const tailMesh = new THREE.Mesh(tailGeom, cordMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  group.add(tailMesh);

  return group;
}
