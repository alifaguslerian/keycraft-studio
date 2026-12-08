import * as THREE from 'three';
import { buildKeyboard3D, CASE_OUTER_D, CASE_OUTER_W } from './keyboardMesh';
import {
  createContactShadowTexture,
  createFeltTextures,
  createStudioEnvironment,
  createWalnutTextures
} from './textures';

export type CameraPreset = 'left' | 'center' | 'right';

export interface StudioSceneHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  dispose: () => void;
}

interface CameraRigPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraPreset, CameraRigPreset> = {
  // 3/4 front-left studio wide angle highlighting CNC case thickness, ESC amber cap, deskmat & walnut desk
  left: {
    position: new THREE.Vector3(-20.5, 22.8, 32.5),
    target: new THREE.Vector3(-0.8, 0.4, 0.2)
  },
  // Symmetrical front-center studio wide hero with generous deskmat & lower breathing room
  center: {
    position: new THREE.Vector3(0.0, 26.2, 35.5),
    target: new THREE.Vector3(0.0, 0.0, 1.4)
  },
  // 3/4 front-right studio wide angle highlighting Enter key, arrow cluster & coiled cable
  right: {
    position: new THREE.Vector3(20.5, 22.8, 32.5),
    target: new THREE.Vector3(0.8, 0.4, 0.2)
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
  initialPreset: CameraPreset = 'center'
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
  const currentPos = CAMERA_PRESETS[activePreset].position.clone();
  const currentTarget = CAMERA_PRESETS[activePreset].target.clone();
  const desiredPos = currentPos.clone();
  const desiredTarget = currentTarget.clone();

  // Normalized cursor (-1..1) for subtle parallax
  let pointerNormX = 0;
  let pointerNormY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: PointerEvent) => {
    if (prefersReducedMotion) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    pointerNormX = (e.clientX / w - 0.5) * 2;
    pointerNormY = (e.clientY / h - 0.5) * 2;
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });

  camera.position.copy(currentPos);
  camera.lookAt(currentTarget);

  // 4. Studio Lighting — Stronger Warm Tungsten Top-Left + Delicate Cool Right Rim
  const hemiLight = new THREE.HemisphereLight(0x5b4839, 0x1a1410, 0.58);
  scene.add(hemiLight);

  // Primary Warm Tungsten Key Directional Light (casts soft PCF shadows)
  const keyLight = new THREE.DirectionalLight(0xffcf8e, 3.35);
  keyLight.position.set(-19, 23, 13);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 65;
  const d = 24;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  // Dramatic Warm Desk-Lamp Pool SpotLight sweeping across left walnut desk, felt & CNC bevel
  const lampSpot = new THREE.SpotLight(0xffc070, 82, 58, Math.PI / 3.4, 0.82, 1.35);
  lampSpot.position.set(-17, 15.5, -4);
  lampSpot.target.position.set(-4.5, 0.4, -0.5);
  scene.add(lampSpot);
  scene.add(lampSpot.target);

  // Subtle Cool Rim Light from right-rear (balanced so keycap skirts stay warm)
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

  // 6. Matte Dark-Charcoal Wool Felt Deskmat (rounded soft edges)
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

  // 7. Grounded Contact Shadow right underneath the CNC keyboard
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

  // 8. 65% Compact (68-key, 16.0u) 3D Keyboard + Coiled Aviator Cable
  const keyboardRig = buildKeyboard3D();
  scene.add(keyboardRig.group);

  // 9. Resize Observer
  const handleResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  // 10. Animation Loop (~600ms smooth damped preset transition + ±1.5° subtle parallax)
  let rafId = 0;
  let disposed = false;
  let lastTime = performance.now();

  const offsetVec = new THREE.Vector3();
  const parallaxQuatY = new THREE.Quaternion();
  const parallaxQuatX = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const rightAxis = new THREE.Vector3(1, 0, 0);
  const maxParallaxRad = THREE.MathUtils.degToRad(1.5);

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Exponential damping factor (~600ms smooth settle)
    const camAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);
    const ptrAlpha = 1 - Math.exp(-dt * 4.5);

    currentPos.lerp(desiredPos, camAlpha);
    currentTarget.lerp(desiredTarget, camAlpha);

    smoothPtrX += (pointerNormX - smoothPtrX) * ptrAlpha;
    smoothPtrY += (pointerNormY - smoothPtrY) * ptrAlpha;

    // Apply subtle ±1.5 deg orbital parallax around currentTarget
    offsetVec.copy(currentPos).sub(currentTarget);
    if (!prefersReducedMotion) {
      parallaxQuatY.setFromAxisAngle(upAxis, -smoothPtrX * maxParallaxRad);
      parallaxQuatX.setFromAxisAngle(rightAxis, -smoothPtrY * (maxParallaxRad * 0.65));
      offsetVec.applyQuaternion(parallaxQuatY).applyQuaternion(parallaxQuatX);
    }

    camera.position.copy(currentTarget).add(offsetVec);
    camera.lookAt(currentTarget);

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(animate);

  return {
    setCameraPreset: (preset: CameraPreset) => {
      activePreset = preset;
      desiredPos.copy(CAMERA_PRESETS[preset].position);
      desiredTarget.copy(CAMERA_PRESETS[preset].target);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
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
