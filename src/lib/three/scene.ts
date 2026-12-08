import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildKeyboard3D, CASE_OUTER_D, CASE_OUTER_W } from './keyboardMesh';
import {
  createContactShadowTexture,
  createFeltTextures,
  createStudioEnvironment,
  createWalnutTextures
} from './textures';

export interface StudioSceneHandle {
  dispose: () => void;
}

function createRoundedDeskmatGeometry(w: number, d: number, thickness: number, radius: number): THREE.ExtrudeGeometry {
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

export function createStudioScene(container: HTMLElement): StudioSceneHandle {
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
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // 2. Scene & Procedural Studio Softbox Environment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x110e0c);
  scene.fog = new THREE.FogExp2(0x110e0c, 0.0085);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  disposables.push(envRT);

  // 3. Stately 3/4 Studio Camera
  const camera = new THREE.PerspectiveCamera(
    33,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.5,
    180
  );
  camera.position.set(-7.5, 19.2, 24.8);

  // 4. Smooth Constrained OrbitControls (cannot clip below desk)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.2, 0.9, -0.6);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.minDistance = 17;
  controls.maxDistance = 42;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = Math.PI / 2 - 0.16;
  controls.minAzimuthAngle = -Math.PI / 2.4;
  controls.maxAzimuthAngle = Math.PI / 2.4;
  controls.update();

  // 5. Studio Lighting (Warm Tungsten Top-Left Key + Cool Right Rim)
  const hemiLight = new THREE.HemisphereLight(0x4b3d31, 0x120f0d, 0.48);
  scene.add(hemiLight);

  // Primary Warm Tungsten Key Directional Light (casts crisp soft PCF shadows)
  const keyLight = new THREE.DirectionalLight(0xffd7a3, 2.65);
  keyLight.position.set(-18, 24, 14);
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

  // Warm Desk-Lamp Pool SpotLight from top-left
  const lampSpot = new THREE.SpotLight(0xffc987, 36, 52, Math.PI / 4.2, 0.72, 1.5);
  lampSpot.position.set(-16, 15, -6);
  lampSpot.target.position.set(-3, 0.5, -1);
  scene.add(lampSpot);
  scene.add(lampSpot.target);

  // Cool Subtle Rim Light from right-rear to highlight CNC chamfers & keycap bevels
  const rimLight = new THREE.DirectionalLight(0xa3c2e6, 0.95);
  rimLight.position.set(22, 11, -14);
  scene.add(rimLight);

  // 6. Warm Dark Walnut Studio Desk
  const walnut = createWalnutTextures();
  disposables.push(walnut.map, walnut.bumpMap);

  const deskGeom = new THREE.PlaneGeometry(140, 90);
  deskGeom.rotateX(-Math.PI / 2);
  const deskMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.04,
    roughness: 0.68,
    metalness: 0.04
  });
  disposables.push(deskGeom, deskMat);

  const deskMesh = new THREE.Mesh(deskGeom, deskMat);
  deskMesh.position.y = 0;
  deskMesh.receiveShadow = true;
  scene.add(deskMesh);

  // 7. Matte Dark-Charcoal Wool Felt Deskmat (rounded soft edges)
  const felt = createFeltTextures();
  disposables.push(felt.map, felt.bumpMap);

  const matThickness = 0.16;
  const deskmatGeom = createRoundedDeskmatGeometry(49, 25, matThickness, 1.4);
  const deskmatMat = new THREE.MeshStandardMaterial({
    map: felt.map,
    bumpMap: felt.bumpMap,
    bumpScale: 0.045,
    roughness: 0.94,
    metalness: 0.01
  });
  disposables.push(deskmatGeom, deskmatMat);

  const deskmatMesh = new THREE.Mesh(deskmatGeom, deskmatMat);
  deskmatMesh.position.set(0, matThickness + 0.04, -0.6);
  deskmatMesh.receiveShadow = true;
  deskmatMesh.castShadow = true;
  scene.add(deskmatMesh);

  // 8. Grounded Contact Shadow right underneath the CNC keyboard
  const shadowTex = createContactShadowTexture();
  disposables.push(shadowTex);

  const contactGeom = new THREE.PlaneGeometry(CASE_OUTER_W + 4.4, CASE_OUTER_D + 3.8);
  contactGeom.rotateX(-Math.PI / 2);
  const contactMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.88,
    depthWrite: false
  });
  disposables.push(contactGeom, contactMat);

  const contactShadow = new THREE.Mesh(contactGeom, contactMat);
  contactShadow.position.set(0.35, matThickness + 0.085, 0.25);
  scene.add(contactShadow);

  // 9. 65% Compact (68-key, 16.0u) 3D Keyboard + Coiled Aviator Cable
  const keyboardRig = buildKeyboard3D();
  scene.add(keyboardRig.group);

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

  // 11. Animation Loop (60fps damped OrbitControls)
  let rafId = 0;
  let disposed = false;

  const animate = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(animate);

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      keyboardRig.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    }
  };
}
