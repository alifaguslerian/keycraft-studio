<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import {
    createStudioScene,
    type CameraPreset,
    type StudioSceneHandle
  } from '../three/scene';

  const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
    { id: 'left', label: 'KIRI' },
    { id: 'center', label: 'TENGAH' },
    { id: 'right', label: 'KANAN' }
  ];

  let stageContainer = $state<HTMLDivElement | null>(null);
  let activePreset = $state<CameraPreset>('center');
  let sceneHandle: StudioSceneHandle | null = null;

  function selectCamera(preset: CameraPreset): void {
    activePreset = preset;
    sceneHandle?.setCameraPreset(preset);
  }

  onMount(() => {
    if (stageContainer) {
      sceneHandle = createStudioScene(stageContainer, activePreset);
    }
  });

  onDestroy(() => {
    sceneHandle?.dispose();
    sceneHandle = null;
  });
</script>

<main class="stage-3d-root" aria-label="KEYCRAFT TYPE-65 3D Studio Stage">
  <div class="webgl-canvas-host" bind:this={stageContainer}></div>

  <!-- Minimalist Curated 3-Angle Camera Switcher -->
  <div class="camera-pill" role="radiogroup" aria-label="Sudut Kamera Studio">
    {#each CAMERA_OPTIONS as opt (opt.id)}
      <button
        type="button"
        role="radio"
        aria-checked={activePreset === opt.id}
        class="camera-btn mono"
        class:is-active={activePreset === opt.id}
        onclick={() => selectCamera(opt.id)}
      >
        {opt.label}
      </button>
    {/each}
  </div>

  <div class="phase-watermark mono" aria-hidden="true">
    KEYCRAFT // TYPE-65 — PHASE 1.5 VISUAL STAGE
  </div>
</main>

<style>
  .stage-3d-root {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: #110e0c;
  }

  .webgl-canvas-host {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .camera-pill {
    position: fixed;
    left: 50%;
    bottom: 22px;
    transform: translateX(-50%);
    z-index: 12;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: var(--radius-pill);
    background: rgba(20, 19, 18, 0.9);
    border: 1px solid var(--border-subtle);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.52);
  }

  .camera-btn {
    padding: 5px 14px;
    border-radius: var(--radius-pill);
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.1em;
    color: var(--text-secondary);
    transition:
      background 180ms var(--ease-studio),
      color 180ms var(--ease-studio),
      border-color 180ms var(--ease-studio);
    border: 1px solid transparent;
  }

  .camera-btn:hover {
    color: var(--text-primary);
  }

  .camera-btn.is-active {
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  .phase-watermark {
    position: fixed;
    left: 20px;
    bottom: 16px;
    font-size: 10.5px;
    letter-spacing: 0.14em;
    color: rgba(242, 239, 233, 0.38);
    pointer-events: none;
    z-index: 10;
  }
</style>
