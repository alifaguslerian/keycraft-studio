import * as THREE from 'three';
import type { PlateId, SwitchId } from '../data/catalog';
import { buildKeyboard3D, CASE_OUTER_D, CASE_OUTER_W, type LayerId } from './keyboardMesh';
import {
  createContactShadowTexture,
  createFeltTextures,
  createStudioEnvironment,
  createWalnutTextures
} from './textures';

export type CameraPreset = 'left' | 'center' | 'right';

export interface ProjectedLayerPoint {
  id: LayerId;
  x: number;
  y: number;
  visible: boolean;
}

export interface StudioSceneCallbacks {
  onKeyPress?: (code: string) => void;
  onKeyRelease?: (code: string) => void;
  onLayerPositions?: (points: Record<LayerId, ProjectedLayerPoint>) => void;
}

export interface StudioSceneHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  setExploded: (exploded: boolean) => void;
  setSwitchProfile: (switchId: SwitchId) => void;
  setPlateMaterial: (plateId: PlateId) => void;
  pressKey: (code: string) => void;
  releaseKey: (code: string) => void;
  releaseAllKeys: () => void;
  dispose: () => void;
}

interface CameraRigPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS_ASSEMBLED: Record<CameraPreset, CameraRigPreset> = {
  left: {
    position: new THREE.Vector3(-20.5, 22.8, 32.5),
    target: new THREE.Vector3(-0.8, 0.4, 0.2)
  },
  center: {
    position: new THREE.Vector3(0.0, 26.2, 35.5),
    target: new THREE.Vector3(0.0, 0.0, 1.4)
  },
  right: {
    position: new THREE.Vector3(20.5, 22.8, 32.5),
    target: new THREE.Vector3(0.8, 0.4, 0.2)
  }
};

// Slightly pulled back & elevated when 5-layer Explode is active so all 5 layers fit cleanly
const CAMERA_PRESETS_EXPLODED: Record<CameraPreset, CameraRigPreset> = {
  left: {
    position: new THREE.Vector3(-25.5, 24.5, 36.5),
    target: new THREE.Vector3(1.2, 3.1, 0.2)
  },
  center: {
    position: new THREE.Vector3(-4.5, 27.5, 41.5),
    target: new THREE.Vector3(1.6, 3.1, 0.8)
  },
  right: {
    position: new THREE.Vector3(24.5, 24.5, 36.5),
    target: new THREE.Vector3(1.4, 3.1, 0.2)
  }
};

function createRoundedDeskmatGeometry(
  w: number,
  d: number,
  thickness: number,
  radius: number
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  const r = Math.min(radius, hw, hd);

  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.08,
    bevelSegments: 3,
    curveSegments: 16
  });
  geom.rotateX(Math.PI / 2);
  return geom;
}

export function createStudioScene(
  container: HTMLElement,
  initialPreset: CameraPreset = 'center',
  initialSwitch: SwitchId = 'creamy-linear',
  initialPlate: PlateId = 'brass',
  callbacks: StudioSceneCallbacks = {}
): StudioSceneHandle {
  const disposables: { dispose: () => void }[] = [];

  // 1. Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  // 2. Scene & Procedural Studio Softbox Environment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x110e0c);
  scene.fog = new THREE.FogExp2(0x110e0c, 0.0045);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  disposables.push(envRT);

  // 3. Curated 3-Angle Camera Rig + Subtle Mouse Parallax (±1.5 deg max)
  const camera = new THREE.PerspectiveCamera(
    36,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.5,
    220
  );

  let activePreset: CameraPreset = initialPreset;
  let isExploded = false;

  const getTargetRig = (): CameraRigPreset =>
    isExploded ? CAMERA_PRESETS_EXPLODED[activePreset] : CAMERA_PRESETS_ASSEMBLED[activePreset];

  const currentPos = getTargetRig().position.clone();
  const currentTarget = getTargetRig().target.clone();
  const desiredPos = currentPos.clone();
  const desiredTarget = currentTarget.clone();

  let pointerNormX = 0;
  let pointerNormY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 4. Studio Lighting
  const hemiLight = new THREE.HemisphereLight(0x5b4839, 0x1a1410, 0.58);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffcf8e, 3.35);
  keyLight.position.set(-19, 23, 13);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 75;
  const d = 26;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const lampSpot = new THREE.SpotLight(0xffc070, 82, 58, Math.PI / 3.4, 0.82, 1.35);
  lampSpot.position.set(-17, 15.5, -4);
  lampSpot.target.position.set(-4.5, 0.4, -0.5);
  scene.add(lampSpot);
  scene.add(lampSpot.target);

  const rimLight = new THREE.DirectionalLight(0xa6c0dc, 0.72);
  rimLight.position.set(22, 11, -14);
  scene.add(rimLight);

  // 5. Warm Dark Walnut Studio Desk
  const walnut = createWalnutTextures();
  disposables.push(walnut.map, walnut.bumpMap);

  const deskGeom = new THREE.PlaneGeometry(180, 120);
  deskGeom.rotateX(-Math.PI / 2);
  const deskMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.045,
    roughness: 0.64,
    metalness: 0.05
  });
  disposables.push(deskGeom, deskMat);

  const deskMesh = new THREE.Mesh(deskGeom, deskMat);
  deskMesh.position.y = 0;
  deskMesh.receiveShadow = true;
  scene.add(deskMesh);

  // 6. Matte Dark-Charcoal Wool Felt Deskmat
  const felt = createFeltTextures();
  disposables.push(felt.map, felt.bumpMap);

  const matThickness = 0.16;
  const deskmatGeom = createRoundedDeskmatGeometry(49, 25, matThickness, 1.4);
  const deskmatMat = new THREE.MeshStandardMaterial({
    map: felt.map,
    bumpMap: felt.bumpMap,
    bumpScale: 0.045,
    roughness: 0.92,
    metalness: 0.01
  });
  disposables.push(deskmatGeom, deskmatMat);

  const deskmatMesh = new THREE.Mesh(deskmatGeom, deskmatMat);
  deskmatMesh.position.set(0, matThickness + 0.04, -0.6);
  deskmatMesh.receiveShadow = true;
  deskmatMesh.castShadow = true;
  scene.add(deskmatMesh);

  // 7. Grounded Contact Shadow
  const shadowTex = createContactShadowTexture();
  disposables.push(shadowTex);

  const contactGeom = new THREE.PlaneGeometry(CASE_OUTER_W + 4.4, CASE_OUTER_D + 3.8);
  contactGeom.rotateX(-Math.PI / 2);
  const contactMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
  });
  disposables.push(contactGeom, contactMat);

  const contactShadow = new THREE.Mesh(contactGeom, contactMat);
  contactShadow.position.set(0.35, matThickness + 0.085, 0.25);
  scene.add(contactShadow);

  // 8. 5-Layer 65% Compact (68-key, 16.0u) 3D Keyboard + Coiled Aviator Cable
  const keyboardRig = buildKeyboard3D(initialSwitch, initialPlate);
  scene.add(keyboardRig.group);

  // 9. Mouse Raycasting for 3D Keycap Clicks + Parallax
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let activePointerKey: string | null = null;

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
    if (!prefersReducedMotion) {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerNormX = (e.clientX / w - 0.5) * 2;
      pointerNormY = (e.clientY / h - 0.5) * 2;
    }

    if (e.target === renderer.domElement) {
      const hovered = pickKeyCode(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hovered ? 'pointer' : 'default';
    }
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const code = pickKeyCode(e.clientX, e.clientY);
    if (code) {
      activePointerKey = code;
      keyboardRig.pressKey(code);
      callbacks.onKeyPress?.(code);
    }
  };

  const handlePointerUp = () => {
    if (activePointerKey) {
      const code = activePointerKey;
      activePointerKey = null;
      keyboardRig.releaseKey(code);
      callbacks.onKeyRelease?.(code);
    }
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointerup', handlePointerUp);

  // 10. Resize Observer
  const handleResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  // 11. Animation Loop (60fps camera damping, 5-layer explode, key travel & layer projection)
  let rafId = 0;
  let disposed = false;
  let lastTime = performance.now();

  const offsetVec = new THREE.Vector3();
  const parallaxQuatY = new THREE.Quaternion();
  const parallaxQuatX = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const rightAxis = new THREE.Vector3(1, 0, 0);
  const maxParallaxRad = THREE.MathUtils.degToRad(1.5);
  const projVec = new THREE.Vector3();
  const layerIds: LayerId[] = ['keycaps', 'switches', 'plate', 'pcb', 'case'];

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Update 5-layer explode & key travel physics
    keyboardRig.update(dt, prefersReducedMotion);

    // Camera transition damping (~600ms)
    const camAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);
    const ptrAlpha = 1 - Math.exp(-dt * 4.5);

    currentPos.lerp(desiredPos, camAlpha);
    currentTarget.lerp(desiredTarget, camAlpha);

    smoothPtrX += (pointerNormX - smoothPtrX) * ptrAlpha;
    smoothPtrY += (pointerNormY - smoothPtrY) * ptrAlpha;

    offsetVec.copy(currentPos).sub(currentTarget);
    if (!prefersReducedMotion) {
      parallaxQuatY.setFromAxisAngle(upAxis, -smoothPtrX * maxParallaxRad);
      parallaxQuatX.setFromAxisAngle(rightAxis, -smoothPtrY * (maxParallaxRad * 0.65));
      offsetVec.applyQuaternion(parallaxQuatY).applyQuaternion(parallaxQuatX);
    }

    camera.position.copy(currentTarget).add(offsetVec);
    camera.lookAt(currentTarget);

    renderer.render(scene, camera);

    // Project 5 right-edge 3D layer anchors to 2D viewport coords when Exploded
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
  };
  rafId = requestAnimationFrame(animate);

  const syncCameraTargets = () => {
    const rig = getTargetRig();
    desiredPos.copy(rig.position);
    desiredTarget.copy(rig.target);
  };

  return {
    setCameraPreset: (preset: CameraPreset) => {
      activePreset = preset;
      syncCameraTargets();
    },
    setExploded: (exploded: boolean) => {
      isExploded = exploded;
      keyboardRig.setExploded(exploded);
      syncCameraTargets();
    },
    setSwitchProfile: (switchId: SwitchId) => {
      keyboardRig.setSwitchProfile(switchId);
    },
    setPlateMaterial: (plateId: PlateId) => {
      keyboardRig.setPlateMaterial(plateId);
    },
    pressKey: (code: string) => {
      keyboardRig.pressKey(code);
    },
    releaseKey: (code: string) => {
      keyboardRig.releaseKey(code);
    },
    releaseAllKeys: () => {
      keyboardRig.releaseAllKeys();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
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
