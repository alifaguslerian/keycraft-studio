<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { createStudioScene, type StudioSceneHandle } from '../three/scene';

  let stageContainer = $state<HTMLDivElement | null>(null);
  let sceneHandle: StudioSceneHandle | null = null;

  onMount(() => {
    if (stageContainer) {
      sceneHandle = createStudioScene(stageContainer);
    }
  });

  onDestroy(() => {
    sceneHandle?.dispose();
    sceneHandle = null;
  });
</script>

<main class="stage-3d-root" aria-label="KEYCRAFT TYPE-65 3D Studio Stage">
  <div class="webgl-canvas-host" bind:this={stageContainer}></div>

  <div class="phase-watermark mono" aria-hidden="true">
    KEYCRAFT // TYPE-65 — PHASE 1 VISUAL STAGE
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
    cursor: grab;
  }

  .webgl-canvas-host:active {
    cursor: grabbing;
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
