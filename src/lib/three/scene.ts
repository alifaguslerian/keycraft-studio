import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {
  CaseFinishId,
  KeycapThemeId,
  LegendStyle,
  PlateId,
  SwitchId
} from '../data/catalog';
import type { CameraPreset } from '../state/studio.svelte';
import {
  applyTriplanarUVs,
  buildKeyboard3D,
  CASE_OUTER_D,
  CASE_OUTER_W,
  createRoundedRectShape,
  createSculptedKeycapGeometry,
  EXPLODED_WORLD_OFFSETS,
  type InitialKeyboardConfig,
  type LayerId
} from './keyboardMesh';
import {
  createAnodizedMetalMaps,
  createCircularShadowTexture,
  createContactShadowTexture,
  createFeltTextures,
  createLampGlowSpriteTexture,
  createPbtGrainMaps,
  createPlasterWallTextures,
  createPropKeycapTexture,
  createStudioEnvironment,
  createWallCreaseShadowTexture,
  createWalnutTextures
} from './textures';

export interface ProjectedLayerPoint {
  id: LayerId;
  x: number;
  y: number;
  visible: boolean;
}

export interface StudioSceneCallbacks {
  onKeyPress?: (code: string) => void;
  onKeyRelease?: (code: string) => void;
  onKeyContextMenu?: (code: string, clientX: number, clientY: number) => void;
  onLayerPositions?: (points: Record<LayerId, ProjectedLayerPoint>) => void;
}

export interface StudioSceneHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  setExploded: (exploded: boolean) => void;
  setTrayCollapsed: (collapsed: boolean) => void;
  setDeskLampAmbience: (enabled: boolean) => void;
  setSwitchProfile: (switchId: SwitchId) => void;
  setPlateMaterial: (plateId: PlateId) => void;
  setCaseFinish: (finishId: CaseFinishId) => void;
  setKeycapAppearance: (
    themeId: KeycapThemeId,
    legendStyle: LegendStyle,
    customKeyAccents: Record<string, string>
  ) => void;
  pressKey: (code: string) => void;
  releaseKey: (code: string) => void;
  releaseAllKeys: () => void;
  dispose: () => void;
}

interface CameraRigPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

/**
 * Natural 32° Studio Lens Camera Presets calibrated to ref-moodboard.jpg:
 * - 'studio': ~24° left azimuth, ~36.5° elevation -> crisp 15° diagonal slope + full cable & props
 * - 'typing': ~38.5° symmetrical front-center hero POV -> crisp square keycaps + full desk framing
 * - 'detail': ~23° right azimuth, ~36° elevation -> mirrored diagonal showcase of Enter, Arrows & CNC edge
 */
const CAMERA_PRESETS_ASSEMBLED: Record<CameraPreset, CameraRigPreset> = {
  studio: {
    position: new THREE.Vector3(-23.2, 37.2, 48.8),
    target: new THREE.Vector3(-1.4, 2.2, -1.4)
  },
  typing: {
    position: new THREE.Vector3(0.0, 39.2, 47.8),
    target: new THREE.Vector3(0.0, 2.4, -1.6)
  },
  detail: {
    position: new THREE.Vector3(24.0, 36.4, 48.0),
    target: new THREE.Vector3(1.2, 3.0, -1.4)
  }
};

const CAMERA_PRESETS_EXPLODED: Record<CameraPreset, CameraRigPreset> = {
  studio: {
    position: new THREE.Vector3(-25.0, 36.5, 81.0),
    target: new THREE.Vector3(12.2, 8.8, -2.0)
  },
  typing: {
    position: new THREE.Vector3(12.2, 37.5, 85.0),
    target: new THREE.Vector3(12.8, 8.8, -2.0)
  },
  detail: {
    position: new THREE.Vector3(46.0, 36.5, 76.0),
    target: new THREE.Vector3(12.6, 8.8, -2.0)
  }
};

function easeOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - c, 3);
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Freezes world & local matrix updates on completely static studio furniture & props
 * so Three.js skips multiplying 100+ static scene matrices every animation frame.
 */
function freezeStaticSubtree(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    obj.matrixAutoUpdate = false;
    obj.updateMatrix();
  });
}

function createRodBetween(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  rTop: number,
  rBottom: number,
  radialSegments: number,
  material: THREE.Material,
  castShadow: boolean,
  disposables: { dispose: () => void }[]
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = Math.max(0.001, dir.length());
  const geom = new THREE.CylinderGeometry(rTop, rBottom, len, radialSegments);
  disposables.push(geom);

  const mesh = new THREE.Mesh(geom, material);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP_AXIS, dir.normalize());
  mesh.castShadow = castShadow;
  mesh.receiveShadow = false;
  return mesh;
}

function createRoundedDeskmatGeometry(
  w: number,
  d: number,
  thickness: number,
  radius: number
): THREE.ExtrudeGeometry {
  const s = createRoundedRectShape(w, d, radius);
  const geom = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 18
  });
  geom.rotateX(Math.PI / 2);

  const hw = w / 2;
  const hd = d / 2;
  const posAttr = geom.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const pz = posAttr.getZ(i);
    uvArr[i * 2] = (px + hw) / w;
    uvArr[i * 2 + 1] = (pz + hd) / d;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Articulated Mid-Century Industrial Architect Desk Lamp (single-pass MeshStandardMaterial + additive glow sprite)
 */
function buildArchitectDeskLamp(
  metalNormal: THREE.CanvasTexture,
  circleShadowTex: THREE.CanvasTexture,
  disposables: { dispose: () => void }[]
): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  reflectorMat: THREE.MeshStandardMaterial;
  haloMat: THREE.SpriteMaterial;
} {
  const lampRoot = new THREE.Group();

  const matteArmMat = new THREE.MeshStandardMaterial({
    color: 0x202226,
    metalness: 0.48,
    roughness: 0.38,
    normalMap: metalNormal,
    normalScale: new THREE.Vector2(0.12, 0.12)
  });

  const chromeHardwareMat = new THREE.MeshStandardMaterial({
    color: 0xd4d9e0,
    metalness: 0.85,
    roughness: 0.2
  });

  const reflectorMat = new THREE.MeshStandardMaterial({
    color: 0xf4e3c8,
    emissive: new THREE.Color(0xffcf88),
    emissiveIntensity: 0.42,
    roughness: 0.46,
    side: THREE.BackSide
  });

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff8ea,
    emissive: new THREE.Color(0xffe0a8),
    emissiveIntensity: 2.6,
    roughness: 0.18
  });

  disposables.push(matteArmMat, chromeHardwareMat, reflectorMat, bulbMat);

  // 1. Weighted Circular Base (seated cleanly on rear-left walnut wood, clear of Left Speaker & Deskmat)
  const baseX = -21.6;
  const baseZ = -13.6;

  const baseShadowGeom = new THREE.PlaneGeometry(6.2, 6.2);
  baseShadowGeom.rotateX(-Math.PI / 2);
  const baseShadowMat = new THREE.MeshBasicMaterial({
    map: circleShadowTex,
    transparent: true,
    opacity: 0.84,
    depthWrite: false
  });
  disposables.push(baseShadowGeom, baseShadowMat);
  const baseShadow = new THREE.Mesh(baseShadowGeom, baseShadowMat);
  baseShadow.position.set(baseX + 0.16, 0.015, baseZ + 0.12);
  lampRoot.add(baseShadow);

  const baseDiscGeom = new THREE.CylinderGeometry(2.08, 2.25, 0.42, 32);
  const baseCollarGeom = new THREE.CylinderGeometry(0.62, 1.05, 0.44, 24);
  const baseTurretGeom = new THREE.CylinderGeometry(0.3, 0.34, 0.88, 16);
  disposables.push(baseDiscGeom, baseCollarGeom, baseTurretGeom);

  const baseDisc = new THREE.Mesh(baseDiscGeom, matteArmMat);
  baseDisc.position.set(baseX, 0.21, baseZ);
  baseDisc.receiveShadow = true;

  const baseCollar = new THREE.Mesh(baseCollarGeom, matteArmMat);
  baseCollar.position.set(baseX, 0.56, baseZ);

  const baseTurret = new THREE.Mesh(baseTurretGeom, chromeHardwareMat);
  baseTurret.position.set(baseX, 1.12, baseZ);
  lampRoot.add(baseDisc, baseCollar, baseTurret);

  // 2. Lower Twin Parallel Arm Rods + Chrome Tension Springs (angled cleanly clear of Left Speaker)
  const pBaseA = new THREE.Vector3(baseX - 0.16, 1.48, baseZ + 0.12);
  const pBaseB = new THREE.Vector3(baseX + 0.18, 1.62, baseZ - 0.12);
  const pElbowA = new THREE.Vector3(-23.22, 8.42, -12.92);
  const pElbowB = new THREE.Vector3(-22.82, 8.7, -13.18);

  lampRoot.add(
    createRodBetween(pBaseA, pElbowA, 0.13, 0.13, 10, matteArmMat, false, disposables),
    createRodBetween(pBaseB, pElbowB, 0.13, 0.13, 10, matteArmMat, false, disposables)
  );

  const springStart = new THREE.Vector3(baseX - 0.28, 2.15, baseZ + 0.22);
  const springEnd = new THREE.Vector3(-22.45, 5.55, -13.28);
  lampRoot.add(
    createRodBetween(springStart, springEnd, 0.22, 0.22, 12, chromeHardwareMat, false, disposables),
    createRodBetween(
      new THREE.Vector3(baseX, 1.38, baseZ),
      springStart,
      0.055,
      0.055,
      6,
      chromeHardwareMat,
      false,
      disposables
    )
  );

  const elbowCenter = new THREE.Vector3(-23.0, 8.6, -13.02);
  const elbowPlateGeom = new RoundedBoxGeometry(1.05, 1.15, 0.56, 2, 0.1);
  const elbowBoltGeom = new THREE.CylinderGeometry(0.26, 0.26, 0.78, 14);
  elbowBoltGeom.rotateX(Math.PI / 2);
  disposables.push(elbowPlateGeom, elbowBoltGeom);

  const elbowPlate = new THREE.Mesh(elbowPlateGeom, matteArmMat);
  elbowPlate.position.copy(elbowCenter);
  elbowPlate.rotation.z = THREE.MathUtils.degToRad(-14);

  const elbowBolt = new THREE.Mesh(elbowBoltGeom, chromeHardwareMat);
  elbowBolt.position.copy(elbowCenter);
  lampRoot.add(elbowPlate, elbowBolt);

  // 3. Upper Twin Parallel Arm Rods terminating cleanly at the Top Rear Swivel Yoke
  const headPivot = new THREE.Group();
  headPivot.position.set(-15.0, 15.0, -8.4);
  headPivot.lookAt(4.5, 0.2, 6.2);
  lampRoot.add(headPivot);

  headPivot.updateMatrixWorld(true);
  const yokeMountWorld = new THREE.Vector3(0, 0.65, -2.55);
  headPivot.localToWorld(yokeMountWorld);

  const pUpperStartA = new THREE.Vector3(-22.9, 8.84, -12.88);
  const pUpperStartB = new THREE.Vector3(-22.72, 8.42, -13.14);
  const pWristA = yokeMountWorld.clone().add(new THREE.Vector3(0, 0.18, 0.06));
  const pWristB = yokeMountWorld.clone().add(new THREE.Vector3(0, -0.18, -0.06));

  lampRoot.add(
    createRodBetween(pUpperStartA, pWristA, 0.125, 0.125, 10, matteArmMat, false, disposables),
    createRodBetween(pUpperStartB, pWristB, 0.125, 0.125, 10, matteArmMat, false, disposables)
  );

  const midArmPos = new THREE.Vector3().addVectors(pUpperStartA, pWristB).multiplyScalar(0.5);
  const clampGeom = new THREE.CylinderGeometry(0.28, 0.28, 0.6, 12);
  clampGeom.rotateX(Math.PI / 2);
  disposables.push(clampGeom);
  const clampMesh = new THREE.Mesh(clampGeom, matteArmMat);
  clampMesh.position.copy(midArmPos);
  lampRoot.add(clampMesh);

  const wristJointGeom = new THREE.SphereGeometry(0.38, 12, 10);
  disposables.push(wristJointGeom);
  const wristJoint = new THREE.Mesh(wristJointGeom, chromeHardwareMat);
  wristJoint.position.copy(yokeMountWorld);
  lampRoot.add(wristJoint);

  // 4. Sculpted Curved Spun-Aluminum Domed Bell Shade (LatheGeometry)
  const bellProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -2.8),
    new THREE.Vector2(0.78, -2.8),
    new THREE.Vector2(0.92, -2.58),
    new THREE.Vector2(0.94, -1.45),
    new THREE.Vector2(1.08, -1.1),
    new THREE.Vector2(1.62, -0.62),
    new THREE.Vector2(2.22, 0.08),
    new THREE.Vector2(2.74, 0.88),
    new THREE.Vector2(3.08, 1.62),
    new THREE.Vector2(3.22, 2.08),
    new THREE.Vector2(3.28, 2.16)
  ];

  const bellGeom = new THREE.LatheGeometry(bellProfile, 32);
  bellGeom.rotateX(Math.PI / 2);
  disposables.push(bellGeom);

  const shadeOuter = new THREE.Mesh(bellGeom, matteArmMat);
  headPivot.add(shadeOuter);

  const shadeInner = new THREE.Mesh(bellGeom, reflectorMat);
  shadeInner.scale.set(0.985, 0.985, 0.985);
  headPivot.add(shadeInner);

  const lipGeom = new THREE.TorusGeometry(3.24, 0.065, 10, 32);
  disposables.push(lipGeom);
  const lipMesh = new THREE.Mesh(lipGeom, matteArmMat);
  lipMesh.position.z = 2.14;
  headPivot.add(lipMesh);

  const yokeGeom = new THREE.CylinderGeometry(0.24, 0.28, 0.85, 12);
  disposables.push(yokeGeom);
  const yokeMesh = new THREE.Mesh(yokeGeom, chromeHardwareMat);
  yokeMesh.position.set(0, 0.35, -2.28);
  headPivot.add(yokeMesh);

  // Frosted warm tungsten diffuser bulb + zero-cost additive optical halo sprite
  const bulbGeom = new THREE.SphereGeometry(0.94, 18, 14);
  disposables.push(bulbGeom);
  const bulbMesh = new THREE.Mesh(bulbGeom, bulbMat);
  bulbMesh.position.z = 0.42;
  headPivot.add(bulbMesh);

  const haloTex = createLampGlowSpriteTexture();
  const haloMat = new THREE.SpriteMaterial({
    map: haloTex,
    color: 0xffdfad,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  disposables.push(haloTex, haloMat);
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.position.set(0, 0, 0.5);
  haloSprite.scale.set(4.8, 4.8, 1);
  headPivot.add(haloSprite);

  return { group: lampRoot, bulbMat, reflectorMat, haloMat };
}

/**
 * Satin-Charcoal Nearfield Studio Monitor Speaker (fast MeshStandardMaterial)
 */
function buildStudioMonitorSpeaker(
  metalNormal: THREE.CanvasTexture,
  circleShadowTex: THREE.CanvasTexture,
  disposables: { dispose: () => void }[]
): THREE.Group {
  const spk = new THREE.Group();

  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x2e3035,
    metalness: 0.22,
    roughness: 0.48,
    normalMap: metalNormal,
    normalScale: new THREE.Vector2(0.08, 0.08)
  });

  const driverConeMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e45,
    metalness: 0.4,
    roughness: 0.32
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x18191c,
    roughness: 0.72,
    metalness: 0.06
  });

  const trimRingMat = new THREE.MeshStandardMaterial({
    color: 0x5c6068,
    metalness: 0.72,
    roughness: 0.3
  });

  disposables.push(cabinetMat, driverConeMat, rubberMat, trimRingMat);

  const shGeom = new THREE.PlaneGeometry(8.4, 8.6);
  shGeom.rotateX(-Math.PI / 2);
  const shMat = new THREE.MeshBasicMaterial({
    map: circleShadowTex,
    transparent: true,
    opacity: 0.86,
    depthWrite: false
  });
  disposables.push(shGeom, shMat);
  const shMesh = new THREE.Mesh(shGeom, shMat);
  shMesh.position.set(0, 0.015, 0.1);
  spk.add(shMesh);

  const padGeom = new RoundedBoxGeometry(6.1, 0.56, 6.5, 2, 0.08);
  disposables.push(padGeom);
  const padMesh = new THREE.Mesh(padGeom, rubberMat);
  padMesh.position.set(0, 0.28, 0);
  spk.add(padMesh);

  const cabGeom = new RoundedBoxGeometry(6.6, 10.1, 6.9, 3, 0.32);
  disposables.push(cabGeom);
  const cabMesh = new THREE.Mesh(cabGeom, cabinetMat);
  cabMesh.position.set(0, 5.6, 0);
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  spk.add(cabMesh);

  const frontZ = 3.46;

  // 5.25" Sculpted Concave Woofer Cone
  const wooferY = 4.0;
  const coneProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.55, -0.44),
    new THREE.Vector2(1.08, -0.27),
    new THREE.Vector2(1.66, -0.09),
    new THREE.Vector2(1.98, 0.02)
  ];
  const coneGeom = new THREE.LatheGeometry(coneProfile, 28);
  coneGeom.rotateX(Math.PI / 2);
  const surroundGeom = new THREE.TorusGeometry(2.02, 0.2, 10, 28);
  const trimGeom = new THREE.TorusGeometry(2.28, 0.1, 8, 28);
  const dustcapGeom = new THREE.SphereGeometry(0.6, 16, 12);
  disposables.push(coneGeom, surroundGeom, trimGeom, dustcapGeom);

  const coneMesh = new THREE.Mesh(coneGeom, driverConeMat);
  coneMesh.position.set(0, wooferY, frontZ);
  const surroundMesh = new THREE.Mesh(surroundGeom, rubberMat);
  surroundMesh.position.set(0, wooferY, frontZ + 0.02);
  surroundMesh.scale.z = 0.55;
  const trimMesh = new THREE.Mesh(trimGeom, trimRingMat);
  trimMesh.position.set(0, wooferY, frontZ + 0.02);
  trimMesh.scale.z = 0.42;
  const dustcapMesh = new THREE.Mesh(dustcapGeom, rubberMat);
  dustcapMesh.position.set(0, wooferY, frontZ - 0.36);
  dustcapMesh.scale.z = 0.46;
  spk.add(coneMesh, surroundMesh, trimMesh, dustcapMesh);

  // Recessed Waveguide Silk-Dome Tweeter
  const tweeterY = 8.15;
  const wgRingGeom = new THREE.TorusGeometry(1.0, 0.16, 10, 24);
  const wgCupGeom = new THREE.CylinderGeometry(0.98, 0.44, 0.26, 24, 1, true);
  wgCupGeom.rotateX(Math.PI / 2);
  const domeGeom = new THREE.SphereGeometry(0.44, 14, 10);
  disposables.push(wgRingGeom, wgCupGeom, domeGeom);

  const wgRing = new THREE.Mesh(wgRingGeom, trimRingMat);
  wgRing.position.set(0, tweeterY, frontZ + 0.02);
  wgRing.scale.z = 0.42;
  const wgCup = new THREE.Mesh(wgCupGeom, driverConeMat);
  wgCup.position.set(0, tweeterY, frontZ - 0.1);
  const domeMesh = new THREE.Mesh(domeGeom, rubberMat);
  domeMesh.position.set(0, tweeterY, frontZ - 0.16);
  domeMesh.scale.z = 0.55;
  spk.add(wgRing, wgCup, domeMesh);

  return spk;
}

/**
 * Curated Custom-Keyboard Workbench Studio Props (fast MeshStandardMaterial + grounded shadows)
 */
function buildStudioWorkbenchProps(
  metalNormal: THREE.CanvasTexture,
  metalRough: THREE.CanvasTexture,
  pbtNormal: THREE.CanvasTexture,
  pbtRough: THREE.CanvasTexture,
  circleShadowTex: THREE.CanvasTexture,
  maxAnisotropy: number,
  matTopY: number,
  disposables: { dispose: () => void }[]
): {
  propsGroup: THREE.Group;
  reticleMat: THREE.LineBasicMaterial;
} {
  const propsGroup = new THREE.Group();

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x32353b,
    metalness: 0.62,
    roughness: 0.32,
    normalMap: metalNormal,
    normalScale: new THREE.Vector2(0.12, 0.12),
    roughnessMap: metalRough
  });

  const blackToolMat = new THREE.MeshStandardMaterial({
    color: 0x26282d,
    metalness: 0.58,
    roughness: 0.34
  });

  const steelWireMat = new THREE.MeshStandardMaterial({
    color: 0xd6dbe2,
    metalness: 0.88,
    roughness: 0.2
  });

  const mouseShellMat = new THREE.MeshStandardMaterial({
    color: 0x282a2f,
    metalness: 0.16,
    roughness: 0.4,
    normalMap: pbtNormal,
    normalScale: new THREE.Vector2(0.06, 0.06)
  });

  const exposedStemMat = new THREE.MeshStandardMaterial({
    color: 0xebe3d3,
    roughness: 0.44,
    metalness: 0.05
  });

  const switchHousingTopMat = new THREE.MeshStandardMaterial({
    color: 0x4e4840,
    roughness: 0.32,
    metalness: 0.12,
    transparent: true,
    opacity: 0.88
  });

  disposables.push(
    gunmetalMat,
    blackToolMat,
    steelWireMat,
    mouseShellMat,
    exposedStemMat,
    switchHousingTopMat
  );

  // 1. 3x3 CNC Keycap & Switch Macro-Pad on Left Walnut Desk (clean clearance from Deskmat, Speaker & Tools)
  const testerGroup = new THREE.Group();
  testerGroup.position.set(-25.8, 0, -0.6);
  testerGroup.rotation.y = THREE.MathUtils.degToRad(15);
  testerGroup.scale.setScalar(0.9);
  propsGroup.add(testerGroup);

  const testerShadowGeom = new THREE.PlaneGeometry(8.8, 8.8);
  testerShadowGeom.rotateX(-Math.PI / 2);
  const testerShadowMat = new THREE.MeshBasicMaterial({
    map: circleShadowTex,
    transparent: true,
    opacity: 0.84,
    depthWrite: false
  });
  disposables.push(testerShadowGeom, testerShadowMat);
  const testerShadow = new THREE.Mesh(testerShadowGeom, testerShadowMat);
  testerShadow.position.set(0.2, 0.015, 0.15);
  testerGroup.add(testerShadow);

  const trayShape = createRoundedRectShape(6.22, 6.22, 0.34);
  const trayGeom = new THREE.ExtrudeGeometry(trayShape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.07,
    bevelSegments: 1,
    curveSegments: 12
  });
  trayGeom.rotateX(Math.PI / 2);
  applyTriplanarUVs(trayGeom, 6);
  disposables.push(trayGeom);

  const trayMesh = new THREE.Mesh(trayGeom, gunmetalMat);
  trayMesh.position.y = 0.74;
  trayMesh.castShadow = true;
  trayMesh.receiveShadow = true;
  testerGroup.add(trayMesh);

  const testerWellGeom = new THREE.PlaneGeometry(5.76, 5.76);
  testerWellGeom.rotateX(-Math.PI / 2);
  const testerWellMat = new THREE.MeshBasicMaterial({ color: 0x070708 });
  disposables.push(testerWellGeom, testerWellMat);
  const testerWell = new THREE.Mesh(testerWellGeom, testerWellMat);
  testerWell.position.y = 0.82;
  testerGroup.add(testerWell);

  const propCapGeom = createSculptedKeycapGeometry(1, 2, false);
  const propSwBaseGeom = new RoundedBoxGeometry(1.16, 0.42, 1.16, 2, 0.06);
  const propStemXGeom = new THREE.BoxGeometry(0.46, 0.32, 0.14);
  const propStemZGeom = new THREE.BoxGeometry(0.14, 0.32, 0.46);
  disposables.push(propCapGeom, propSwBaseGeom, propStemXGeom, propStemZGeom);

  const macroSlots: ({ kind: 'exposed' } | { kind: 'cap'; label: string; bg: string; fg: string })[][] = [
    [
      { kind: 'cap', label: 'M1', bg: '#6B675C', fg: '#F0EAE0' },
      { kind: 'exposed' },
      { kind: 'cap', label: 'Fn', bg: '#6B675C', fg: '#F0EAE0' }
    ],
    [
      { kind: 'cap', label: '7', bg: '#DDD5C6', fg: '#141210' },
      { kind: 'cap', label: '8', bg: '#DDD5C6', fg: '#141210' },
      { kind: 'cap', label: '9', bg: '#DC993E', fg: '#191510' }
    ],
    [
      { kind: 'cap', label: '4', bg: '#6B675C', fg: '#F0EAE0' },
      { kind: 'cap', label: '5', bg: '#DDD5C6', fg: '#141210' },
      { kind: 'cap', label: '↵', bg: '#DC993E', fg: '#191510' }
    ]
  ];

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const sx = (c - 1) * 1.9;
      const sz = (r - 1) * 1.9;
      const slot = macroSlots[r][c];

      if (slot.kind === 'exposed') {
        const swH = new THREE.Mesh(propSwBaseGeom, switchHousingTopMat);
        swH.position.set(sx, 0.98, sz);
        const stX = new THREE.Mesh(propStemXGeom, exposedStemMat);
        stX.position.set(sx, 1.28, sz);
        const stZ = new THREE.Mesh(propStemZGeom, exposedStemMat);
        stZ.position.set(sx, 1.28, sz);
        testerGroup.add(swH, stX, stZ);
      } else {
        const tex = createPropKeycapTexture(slot.label, slot.bg, slot.fg, maxAnisotropy);
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          normalMap: pbtNormal,
          normalScale: new THREE.Vector2(0.12, 0.12),
          roughnessMap: pbtRough,
          roughness: 0.78
        });
        disposables.push(tex, mat);
        const cap = new THREE.Mesh(propCapGeom, mat);
        cap.position.set(sx, 0.76, sz);
        cap.receiveShadow = true;
        testerGroup.add(cap);
      }
    }
  }

  // 2. Sculpted Wire Keycap Puller & Angled ESD Tweezers (arranged cleanly in front of Macro-Pad, zero overlap)
  const pullerGroup = new THREE.Group();
  pullerGroup.position.set(-23.7, 0.2, 8.9);
  pullerGroup.rotation.y = THREE.MathUtils.degToRad(-10);
  propsGroup.add(pullerGroup);

  const handleGeom = new RoundedBoxGeometry(1.12, 0.36, 3.6, 2, 0.14);
  disposables.push(handleGeom);
  const handleMesh = new THREE.Mesh(handleGeom, blackToolMat);
  pullerGroup.add(handleMesh);

  const wireCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.0, -1.7),
    new THREE.Vector3(-0.76, 0.04, -3.15),
    new THREE.Vector3(-0.48, 0.08, -4.6),
    new THREE.Vector3(0.0, 0.08, -4.92),
    new THREE.Vector3(0.48, 0.08, -4.6),
    new THREE.Vector3(0.76, 0.04, -3.15),
    new THREE.Vector3(0.24, 0.0, -1.7)
  ]);
  const wireGeomA = new THREE.TubeGeometry(wireCurveA, 24, 0.042, 6, false);
  disposables.push(wireGeomA);
  pullerGroup.add(new THREE.Mesh(wireGeomA, steelWireMat));

  const wireCurveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.06, -1.7),
    new THREE.Vector3(-0.54, 0.18, -3.15),
    new THREE.Vector3(-0.34, 0.22, -4.52),
    new THREE.Vector3(0.0, 0.22, -4.82),
    new THREE.Vector3(0.34, 0.22, -4.52),
    new THREE.Vector3(0.54, 0.18, -3.15),
    new THREE.Vector3(0.18, 0.06, -1.7)
  ]);
  const wireGeomB = new THREE.TubeGeometry(wireCurveB, 24, 0.036, 6, false);
  disposables.push(wireGeomB);
  pullerGroup.add(new THREE.Mesh(wireGeomB, steelWireMat));

  const twzGroup = new THREE.Group();
  twzGroup.position.set(-26.8, 0.1, 7.4);
  twzGroup.rotation.y = THREE.MathUtils.degToRad(-18);
  propsGroup.add(twzGroup);

  const twzRear = new THREE.Vector3(0, 0.05, 3.1);
  const twzMidL = new THREE.Vector3(-0.26, 0.06, 0.3);
  const twzMidR = new THREE.Vector3(0.26, 0.06, 0.3);
  const twzTipL = new THREE.Vector3(-0.05, 0.02, -3.0);
  const twzTipR = new THREE.Vector3(0.05, 0.02, -3.0);
  twzGroup.add(
    createRodBetween(twzRear, twzMidL, 0.085, 0.055, 8, blackToolMat, false, disposables),
    createRodBetween(twzMidL, twzTipL, 0.028, 0.08, 8, blackToolMat, false, disposables),
    createRodBetween(twzRear, twzMidR, 0.085, 0.055, 8, blackToolMat, false, disposables),
    createRodBetween(twzMidR, twzTipR, 0.028, 0.08, 8, blackToolMat, false, disposables)
  );

  // 3. Ergonomic Sculpted Matte-Slate Wireless Studio Mouse
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(19.3, matTopY, -0.35);
  mouseGroup.rotation.y = THREE.MathUtils.degToRad(-9);
  propsGroup.add(mouseGroup);

  const mShadowGeom = new THREE.PlaneGeometry(5.4, 8.0);
  mShadowGeom.rotateX(-Math.PI / 2);
  const mShadowMat = new THREE.MeshBasicMaterial({
    map: circleShadowTex,
    transparent: true,
    opacity: 0.84,
    depthWrite: false
  });
  disposables.push(mShadowGeom, mShadowMat);
  const mShadow = new THREE.Mesh(mShadowGeom, mShadowMat);
  mShadow.position.set(0.14, 0.015, 0.12);
  mouseGroup.add(mShadow);

  const mouseBodyGeom = new THREE.SphereGeometry(1.85, 24, 18);
  disposables.push(mouseBodyGeom);
  const mPos = mouseBodyGeom.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    let x = mPos.getX(i) * 0.96;
    let y = mPos.getY(i);
    const z = mPos.getZ(i) * 1.66;
    const waist = 1 - Math.exp(-Math.pow((z + 0.3) / 1.4, 2)) * 0.09;
    x *= waist;
    y = y < 0 ? 0.02 : Math.pow(y / 1.85, 0.78) * 1.38 * (1 - Math.max(0, -z / 3.4) * 0.28);
    mPos.setXYZ(i, x, y, z);
  }
  mouseBodyGeom.computeVertexNormals();

  const mouseBody = new THREE.Mesh(mouseBodyGeom, mouseShellMat);
  mouseBody.castShadow = true;
  mouseBody.receiveShadow = true;
  mouseGroup.add(mouseBody);

  const seamGeom = new THREE.BoxGeometry(0.05, 0.16, 1.95);
  const seamMat = new THREE.MeshBasicMaterial({ color: 0x0c0c0e });
  const wheelGeom = new THREE.CylinderGeometry(0.28, 0.28, 0.24, 16);
  wheelGeom.rotateZ(Math.PI / 2);
  disposables.push(seamGeom, seamMat, wheelGeom);

  const seamMesh = new THREE.Mesh(seamGeom, seamMat);
  seamMesh.position.set(0, 1.04, -1.65);
  const wheelMesh = new THREE.Mesh(wheelGeom, steelWireMat);
  wheelMesh.position.set(0, 1.12, -1.42);
  mouseGroup.add(seamMesh, wheelMesh);

  // 4. Subtle Architectural CAD Framing L-Brackets on Felt Deskmat
  const rx = CASE_OUTER_W / 2 + 1.45;
  const rz = CASE_OUTER_D / 2 + 1.2;
  const arm = 1.75;
  const ry = matTopY + 0.024;

  const bracketSegs: THREE.Vector3[] = [
    new THREE.Vector3(-rx, ry, rz - arm),
    new THREE.Vector3(-rx, ry, rz),
    new THREE.Vector3(-rx, ry, rz),
    new THREE.Vector3(-rx + arm, ry, rz),
    new THREE.Vector3(rx - arm, ry, rz),
    new THREE.Vector3(rx, ry, rz),
    new THREE.Vector3(rx, ry, rz),
    new THREE.Vector3(rx, ry, rz - arm),
    new THREE.Vector3(-rx, ry, -rz + arm),
    new THREE.Vector3(-rx, ry, -rz),
    new THREE.Vector3(-rx, ry, -rz),
    new THREE.Vector3(-rx + arm, ry, -rz),
    new THREE.Vector3(rx - arm, ry, -rz),
    new THREE.Vector3(rx, ry, -rz),
    new THREE.Vector3(rx, ry, -rz),
    new THREE.Vector3(rx, ry, -rz + arm)
  ];

  const reticleGeom = new THREE.BufferGeometry().setFromPoints(bracketSegs);
  const reticleMat = new THREE.LineBasicMaterial({
    color: 0xd9d2c5,
    transparent: true,
    opacity: 0.38
  });
  disposables.push(reticleGeom, reticleMat);
  const reticleLines = new THREE.LineSegments(reticleGeom, reticleMat);
  propsGroup.add(reticleLines);

  return { propsGroup, reticleMat };
}

export function createStudioScene(
  container: HTMLElement,
  initialPreset: CameraPreset,
  initialConfig: InitialKeyboardConfig,
  initialTrayCollapsed: boolean,
  initialLampOn: boolean,
  callbacks: StudioSceneCallbacks = {}
): StudioSceneHandle {
  const disposables: { dispose: () => void }[] = [];

  const initW = Math.max(1, container.clientWidth);
  const initH = Math.max(1, container.clientHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  // 1. Single-Pass Native WebGL2 MSAA Renderer (zero EffectComposer / GTAOPass multi-pass overhead!)
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(initW, initH);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  container.appendChild(renderer.domElement);

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // 2. Scene & Enclosed Warm-Neutral Studio Room PMREM Environment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1918);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.66;
  disposables.push(envRT);

  // 3. Natural 32° Studio Lens Static Camera Rig
  const camera = new THREE.PerspectiveCamera(32, initW / initH, 0.5, 240);

  let activePreset: CameraPreset = initialPreset;
  let isExploded = Boolean(initialConfig.initialExploded);
  let trayCollapsed = initialTrayCollapsed;
  let deskLampOn = initialLampOn;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const computeDesiredRig = (outPos: THREE.Vector3, outTarget: THREE.Vector3) => {
    const base = isExploded
      ? CAMERA_PRESETS_EXPLODED[activePreset]
      : CAMERA_PRESETS_ASSEMBLED[activePreset];

    outPos.copy(base.position);
    outTarget.copy(base.target);

    const isWideDesktop = container.clientWidth >= 1024;
    if (!trayCollapsed && !isExploded && isWideDesktop) {
      if (activePreset === 'studio') {
        outPos.x += 2.6;
        outTarget.x += 2.6;
        outPos.z += 1.2;
        outTarget.z += 1.0;
      } else if (activePreset === 'typing') {
        outPos.x += 3.8;
        outTarget.x += 3.8;
      } else {
        outPos.x += 4.2;
        outTarget.x += 4.2;
        outPos.z -= 1.7;
        outTarget.z -= 1.7;
      }
    }
  };

  const currentPos = new THREE.Vector3();
  const currentTarget = new THREE.Vector3();
  const animStartPos = new THREE.Vector3();
  const animStartTarget = new THREE.Vector3();
  const desiredPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();

  computeDesiredRig(desiredPos, desiredTarget);
  currentPos.copy(desiredPos);
  currentTarget.copy(desiredTarget);
  animStartPos.copy(desiredPos);
  animStartTarget.copy(desiredTarget);

  let camAnimElapsed = 1;
  const CAM_ANIM_DURATION = 0.65;

  const triggerCameraTransition = () => {
    animStartPos.copy(currentPos);
    animStartTarget.copy(currentTarget);
    computeDesiredRig(desiredPos, desiredTarget);
    camAnimElapsed = prefersReducedMotion ? CAM_ANIM_DURATION : 0;
  };

  camera.position.copy(currentPos);
  camera.lookAt(currentTarget);

  // 4. Shared PBR Texture Maps
  const studioMetalMaps = createAnodizedMetalMaps(maxAnisotropy);
  const studioPbtMaps = createPbtGrainMaps(maxAnisotropy);
  const circleShadowTex = createCircularShadowTexture();
  const shadowTex = createContactShadowTexture();
  const wallCreaseTex = createWallCreaseShadowTexture();
  disposables.push(
    studioMetalMaps.normalMap,
    studioMetalMaps.roughnessMap,
    studioPbtMaps.normalMap,
    studioPbtMaps.roughnessMap,
    circleShadowTex,
    shadowTex,
    wallCreaseTex
  );

  // 5. Static Studio Architecture (Back Wall + Crease AO + Oiled Walnut Desk)
  const staticSet = new THREE.Group();
  scene.add(staticSet);

  const plaster = createPlasterWallTextures(maxAnisotropy);
  disposables.push(plaster.map, plaster.normalMap);

  const wallGeom = new THREE.PlaneGeometry(185, 76);
  const wallMat = new THREE.MeshStandardMaterial({
    map: plaster.map,
    normalMap: plaster.normalMap,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.32
  });
  disposables.push(wallGeom, wallMat);
  const wallMesh = new THREE.Mesh(wallGeom, wallMat);
  wallMesh.position.set(0, 18.0, -19.8);
  wallMesh.receiveShadow = true;
  staticSet.add(wallMesh);

  // Zero-cost architectural wall-to-desk ambient occlusion crease along z = -19.74
  const creaseGeom = new THREE.PlaneGeometry(160, 3.2);
  const creaseMat = new THREE.MeshBasicMaterial({
    map: wallCreaseTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false
  });
  disposables.push(creaseGeom, creaseMat);
  const creaseMesh = new THREE.Mesh(creaseGeom, creaseMat);
  creaseMesh.position.set(0, 1.55, -19.74);
  staticSet.add(creaseMesh);

  const walnut = createWalnutTextures(maxAnisotropy);
  disposables.push(walnut.map, walnut.normalMap, walnut.roughnessMap);

  const deskGeom = new THREE.BoxGeometry(156, 1.8, 48.0);
  const deskTopMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    normalMap: walnut.normalMap,
    normalScale: new THREE.Vector2(0.09, 0.09),
    roughnessMap: walnut.roughnessMap,
    roughness: 0.5,
    metalness: 0.03,
    envMapIntensity: 0.54
  });
  const deskEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x352012,
    roughness: 0.68,
    metalness: 0.02
  });
  disposables.push(deskGeom, deskTopMat, deskEdgeMat);

  const deskMesh = new THREE.Mesh(deskGeom, [
    deskEdgeMat,
    deskEdgeMat,
    deskTopMat,
    deskEdgeMat,
    deskEdgeMat,
    deskEdgeMat
  ]);
  deskMesh.position.set(0, -0.9, 4.4);
  deskMesh.receiveShadow = true;
  staticSet.add(deskMesh);

  // 6. Charcoal Merino Wool-Felt Deskmat + Grounded Soft Edge Drop-Shadow + Stitched Border
  const felt = createFeltTextures(maxAnisotropy);
  disposables.push(felt.map, felt.normalMap, felt.roughnessMap);

  const matW = 43.2;
  const matD = 20.6;
  const matThickness = 0.18;
  const matCenterX = 0.8;
  const matCenterZ = 0.3;
  const matTopY = matThickness + 0.03;

  // Soft baked drop shadow grounding the felt deskmat onto the walnut tabletop
  const matShadowGeom = new THREE.PlaneGeometry(matW + 2.4, matD + 2.2);
  matShadowGeom.rotateX(-Math.PI / 2);
  const matShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.54,
    depthWrite: false
  });
  disposables.push(matShadowGeom, matShadowMat);
  const matShadowMesh = new THREE.Mesh(matShadowGeom, matShadowMat);
  matShadowMesh.position.set(matCenterX + 0.28, 0.008, matCenterZ + 0.25);
  staticSet.add(matShadowMesh);

  const deskmatGeom = createRoundedDeskmatGeometry(matW, matD, matThickness, 1.15);
  const deskmatMat = new THREE.MeshStandardMaterial({
    map: felt.map,
    normalMap: felt.normalMap,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughnessMap: felt.roughnessMap,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.28
  });
  disposables.push(deskmatGeom, deskmatMat);

  const deskmatMesh = new THREE.Mesh(deskmatGeom, deskmatMat);
  deskmatMesh.position.set(matCenterX, matTopY, matCenterZ);
  deskmatMesh.receiveShadow = true;
  staticSet.add(deskmatMesh);

  const stitchShape = createRoundedRectShape(matW - 0.95, matD - 0.95, 0.92);
  const stitchPts = stitchShape
    .getSpacedPoints(180)
    .map((p) => new THREE.Vector3(p.x + matCenterX, matTopY + 0.045, p.y + matCenterZ));
  const stitchGeom = new THREE.BufferGeometry().setFromPoints(stitchPts);
  const stitchMat = new THREE.LineDashedMaterial({
    color: 0x6f7279,
    dashSize: 0.22,
    gapSize: 0.16,
    transparent: true,
    opacity: 0.7
  });
  disposables.push(stitchGeom, stitchMat);
  const stitchLine = new THREE.LineLoop(stitchGeom, stitchMat);
  stitchLine.computeLineDistances();
  staticSet.add(stitchLine);

  // 7. Architect Lamp, Studio Monitor Pair & Workbench Props
  const architectLamp = buildArchitectDeskLamp(
    studioMetalMaps.normalMap,
    circleShadowTex,
    disposables
  );
  staticSet.add(architectLamp.group);

  const leftSpeaker = buildStudioMonitorSpeaker(
    studioMetalMaps.normalMap,
    circleShadowTex,
    disposables
  );
  leftSpeaker.position.set(-29.2, 0, -13.4);
  leftSpeaker.rotation.y = THREE.MathUtils.degToRad(22);
  staticSet.add(leftSpeaker);

  const rightSpeaker = buildStudioMonitorSpeaker(
    studioMetalMaps.normalMap,
    circleShadowTex,
    disposables
  );
  rightSpeaker.position.set(22.2, 0, -15.0);
  rightSpeaker.rotation.y = THREE.MathUtils.degToRad(-18);
  staticSet.add(rightSpeaker);

  const workbenchProps = buildStudioWorkbenchProps(
    studioMetalMaps.normalMap,
    studioMetalMaps.roughnessMap,
    studioPbtMaps.normalMap,
    studioPbtMaps.roughnessMap,
    circleShadowTex,
    maxAnisotropy,
    matTopY,
    disposables
  );
  staticSet.add(workbenchProps.propsGroup);

  // Freeze all static world matrices once!
  freezeStaticSubtree(staticSet);

  // 8. Fast 5-Light Studio Rig (Zero LTC RectAreaLight overhead — pure analytical lights + PMREM softbox!)
  const hemiLight = new THREE.HemisphereLight(0xe4dfd6, 0x30251c, deskLampOn ? 0.36 : 0.24);
  scene.add(hemiLight);

  // Primary directional key light from architect lamp head with crisp 1024x1024 tight-frustum PCFSoftShadowMap
  const lampSpot = new THREE.SpotLight(
    0xffe4bc,
    deskLampOn ? 94 : 26,
    135,
    Math.PI / 2.8,
    0.78,
    1.22
  );
  lampSpot.position.set(-15.5, 14.5, -6.4);
  lampSpot.target.position.set(1.4, 0.4, 0.5);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.width = 1024;
  lampSpot.shadow.mapSize.height = 1024;
  lampSpot.shadow.camera.near = 6;
  lampSpot.shadow.camera.far = 92;
  lampSpot.shadow.bias = -0.00025;
  lampSpot.shadow.normalBias = 0.014;
  lampSpot.shadow.radius = 2.2;
  scene.add(lampSpot);
  scene.add(lampSpot.target);

  // Zero-cost soft overhead-front key fill replacing expensive RectAreaLight LTC shader
  const overheadFill = new THREE.DirectionalLight(0xfff0dc, deskLampOn ? 0.34 : 0.16);
  overheadFill.position.set(-3, 16, 13);
  scene.add(overheadFill);

  // Focused Warm Chiaroscuro Wall-Wash SpotLight directly behind Architect Lamp Head
  const wallWashSpot = new THREE.SpotLight(
    0xffdeb0,
    deskLampOn ? 185 : 34,
    56,
    Math.PI / 2.85,
    0.92,
    1.32
  );
  wallWashSpot.position.set(-14.8, 12.0, -9.2);
  wallWashSpot.target.position.set(-12.2, 7.2, -19.8);
  scene.add(wallWashSpot);
  scene.add(wallWashSpot.target);

  // Cool-Neutral Rear-Right Rim Light carving CNC chamfers, chrome GX16 aviator & right monitor speaker
  const rimLight = new THREE.DirectionalLight(0xd8e4f2, 0.58);
  rimLight.position.set(22, 12, -12);
  scene.add(rimLight);

  // 9. Grounded Contact Shadow beneath CNC Keyboard
  const contactGeom = new THREE.PlaneGeometry(CASE_OUTER_W + 4.4, CASE_OUTER_D + 3.9);
  contactGeom.rotateX(-Math.PI / 2);
  const contactMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
  });
  disposables.push(contactGeom, contactMat);

  const contactShadow = new THREE.Mesh(contactGeom, contactMat);
  const contactBaseX = 0.45;
  const contactBaseZ = 0.3;
  const [expCaseX, , expCaseZ] = EXPLODED_WORLD_OFFSETS.case;
  contactShadow.position.set(
    isExploded ? contactBaseX + expCaseX : contactBaseX,
    matTopY + 0.014,
    isExploded ? contactBaseZ + expCaseZ : contactBaseZ
  );
  scene.add(contactShadow);

  // 10. 5-Layer 65% Compact (68-key, 16.0u) 3D Keyboard + Chunky Coiled Aviator Cable
  let scheduleRenderFn: (updateShadow?: boolean) => void = () => {};
  const keyboardRig = buildKeyboard3D(initialConfig, maxAnisotropy, () => {
    scheduleRenderFn(false);
  });
  scene.add(keyboardRig.group);

  // 11. Mouse Raycasting (throttled hover cursor check @ 45ms; instant 0ms on click / right-click)
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let activePointerKey: string | null = null;
  let lastHoverCheck = 0;

  const pickKeyCode = (clientX: number, clientY: number): string | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(keyboardRig.keycapMeshes, false);
    if (hits.length > 0) {
      const code = hits[0].object.userData?.keyCode;
      return typeof code === 'string' ? code : null;
    }
    return null;
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (e.target !== renderer.domElement) return;
    const now = performance.now();
    if (now - lastHoverCheck < 45) return;
    lastHoverCheck = now;
    const hovered = pickKeyCode(e.clientX, e.clientY);
    renderer.domElement.style.cursor = hovered ? 'pointer' : 'default';
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const code = pickKeyCode(e.clientX, e.clientY);
    if (code) {
      activePointerKey = code;
      keyboardRig.pressKey(code);
      scheduleRenderFn(false); // zero shadow-map re-render on 3.4mm key dip -> instant 60-120fps typing!
      callbacks.onKeyPress?.(code);
    }
  };

  const handlePointerUp = () => {
    if (activePointerKey) {
      const code = activePointerKey;
      activePointerKey = null;
      keyboardRig.releaseKey(code);
      scheduleRenderFn(false);
      callbacks.onKeyRelease?.(code);
    }
  };

  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    const code = pickKeyCode(e.clientX, e.clientY);
    if (code) {
      callbacks.onKeyContextMenu?.(code, e.clientX, e.clientY);
    }
  };

  renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('contextmenu', handleContextMenu);
  window.addEventListener('pointerup', handlePointerUp);

  // 12. Resize Observer
  const handleResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    triggerCameraTransition();
    scheduleRenderFn(false);
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  // 13. Demand-Driven Single-Pass Animation Loop (0% Idle GPU, Locked 60-120fps Active!)
  let rafId = 0;
  let isLoopRunning = false;
  let disposed = false;
  let lastTime = performance.now();

  const projVec = new THREE.Vector3();
  const layerIds: LayerId[] = ['keycaps', 'switches', 'plate', 'pcb', 'case'];

  const lerpTowards = (current: number, target: number, alpha: number, eps = 0.002): [number, boolean] => {
    const diff = target - current;
    if (Math.abs(diff) <= eps) return [target, false];
    return [current + diff * alpha, true];
  };

  const animate = (now: number) => {
    if (disposed) return;
    rafId = 0;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const rigStatus = keyboardRig.update(dt, prefersReducedMotion);
    let keepRunning = rigStatus.animating;
    // Update shadow map ONLY during Explode layer elevation transitions, NEVER during fast typing!
    if (rigStatus.layersMoved) {
      renderer.shadowMap.needsUpdate = true;
    }

    const lightAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 5.0);
    const targetSpot = deskLampOn ? 94 : 26;
    const targetOverhead = deskLampOn ? 0.34 : 0.16;
    const targetWall = deskLampOn ? 185 : 34;
    const targetHemi = deskLampOn ? 0.36 : 0.24;
    const targetBulbEmissive = deskLampOn ? 2.6 : 0.16;
    const targetReflEmissive = deskLampOn ? 0.42 : 0.05;
    const targetHaloOpacity = deskLampOn ? 0.48 : 0.0;
    const targetReticleOpacity = isExploded ? 0.0 : 0.38;
    const targetContactOpacity = isExploded ? 0.72 : 0.9;
    const targetContactX = isExploded ? contactBaseX + expCaseX : contactBaseX;
    const targetContactZ = isExploded ? contactBaseZ + expCaseZ : contactBaseZ;

    let moved = false;
    [lampSpot.intensity, moved] = lerpTowards(lampSpot.intensity, targetSpot, lightAlpha, 0.08);
    if (moved) keepRunning = true;
    [overheadFill.intensity, moved] = lerpTowards(overheadFill.intensity, targetOverhead, lightAlpha, 0.003);
    if (moved) keepRunning = true;
    [wallWashSpot.intensity, moved] = lerpTowards(wallWashSpot.intensity, targetWall, lightAlpha, 0.08);
    if (moved) keepRunning = true;
    [hemiLight.intensity, moved] = lerpTowards(hemiLight.intensity, targetHemi, lightAlpha, 0.003);
    if (moved) keepRunning = true;
    [architectLamp.bulbMat.emissiveIntensity, moved] = lerpTowards(
      architectLamp.bulbMat.emissiveIntensity,
      targetBulbEmissive,
      lightAlpha,
      0.01
    );
    if (moved) keepRunning = true;
    [architectLamp.reflectorMat.emissiveIntensity, moved] = lerpTowards(
      architectLamp.reflectorMat.emissiveIntensity,
      targetReflEmissive,
      lightAlpha,
      0.005
    );
    if (moved) keepRunning = true;
    [architectLamp.haloMat.opacity, moved] = lerpTowards(
      architectLamp.haloMat.opacity,
      targetHaloOpacity,
      lightAlpha,
      0.004
    );
    if (moved) keepRunning = true;
    [workbenchProps.reticleMat.opacity, moved] = lerpTowards(
      workbenchProps.reticleMat.opacity,
      targetReticleOpacity,
      lightAlpha,
      0.004
    );
    if (moved) keepRunning = true;
    [contactMat.opacity, moved] = lerpTowards(contactMat.opacity, targetContactOpacity, lightAlpha, 0.004);
    if (moved) keepRunning = true;
    [contactShadow.position.x, moved] = lerpTowards(contactShadow.position.x, targetContactX, lightAlpha, 0.01);
    if (moved) keepRunning = true;
    [contactShadow.position.z, moved] = lerpTowards(contactShadow.position.z, targetContactZ, lightAlpha, 0.01);
    if (moved) keepRunning = true;

    if (camAnimElapsed < CAM_ANIM_DURATION) {
      camAnimElapsed = Math.min(CAM_ANIM_DURATION, camAnimElapsed + dt);
      const eased = easeOutCubic(camAnimElapsed / CAM_ANIM_DURATION);
      currentPos.lerpVectors(animStartPos, desiredPos, eased);
      currentTarget.lerpVectors(animStartTarget, desiredTarget, eased);
      camera.position.copy(currentPos);
      camera.lookAt(currentTarget);
      if (camAnimElapsed < CAM_ANIM_DURATION) {
        keepRunning = true;
      }
    }

    // 1 single native WebGL2 MSAA render pass!
    renderer.render(scene, camera);

    if (isExploded && callbacks.onLayerPositions) {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const projected = {} as Record<LayerId, ProjectedLayerPoint>;

      for (const id of layerIds) {
        keyboardRig.layerAnchors[id].getWorldPosition(projVec);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        projected[id] = {
          id,
          x: Math.round(sx),
          y: Math.round(sy),
          visible: projVec.z < 1
        };
      }
      callbacks.onLayerPositions(projected);
    }

    if (keepRunning) {
      rafId = requestAnimationFrame(animate);
    } else {
      isLoopRunning = false;
    }
  };

  scheduleRenderFn = (updateShadow = false) => {
    if (disposed) return;
    if (updateShadow) {
      renderer.shadowMap.needsUpdate = true;
    }
    if (!isLoopRunning) {
      isLoopRunning = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  };

  // Paint initial hero frame + static shadow map once
  scheduleRenderFn(true);

  return {
    setCameraPreset: (preset: CameraPreset) => {
      if (activePreset === preset) return;
      activePreset = preset;
      triggerCameraTransition();
      scheduleRenderFn(false);
    },
    setExploded: (exploded: boolean) => {
      if (isExploded === exploded) return;
      isExploded = exploded;
      keyboardRig.setExploded(exploded);
      triggerCameraTransition();
      scheduleRenderFn(true);
    },
    setTrayCollapsed: (collapsed: boolean) => {
      if (trayCollapsed === collapsed) return;
      trayCollapsed = collapsed;
      triggerCameraTransition();
      scheduleRenderFn(false);
    },
    setDeskLampAmbience: (enabled: boolean) => {
      deskLampOn = enabled;
      scheduleRenderFn(false);
    },
    setSwitchProfile: (switchId: SwitchId) => {
      keyboardRig.setSwitchProfile(switchId);
      scheduleRenderFn(false);
    },
    setPlateMaterial: (plateId: PlateId) => {
      keyboardRig.setPlateMaterial(plateId);
      scheduleRenderFn(false);
    },
    setCaseFinish: (finishId: CaseFinishId) => {
      keyboardRig.setCaseFinish(finishId);
      scheduleRenderFn(false);
    },
    setKeycapAppearance: (themeId, legendStyle, customKeyAccents) => {
      keyboardRig.setKeycapAppearance(themeId, legendStyle, customKeyAccents);
      scheduleRenderFn(false);
    },
    pressKey: (code: string) => {
      keyboardRig.pressKey(code);
      scheduleRenderFn(false);
    },
    releaseKey: (code: string) => {
      keyboardRig.releaseKey(code);
      scheduleRenderFn(false);
    },
    releaseAllKeys: () => {
      keyboardRig.releaseAllKeys();
      scheduleRenderFn(false);
    },
    dispose: () => {
      disposed = true;
      isLoopRunning = false;
      if (rafId) cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('pointerup', handlePointerUp);
      resizeObserver.disconnect();
      keyboardRig.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    }
  };
}
