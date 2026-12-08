<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { soundEngine } from '../audio/soundEngine';
  import { KEY_BY_CODE } from '../data/layout65';
  import { studio } from '../state/studio.svelte';
  import type { LayerId } from '../three/keyboardMesh';
  import {
    createStudioScene,
    type ProjectedLayerPoint,
    type StudioSceneHandle
  } from '../three/scene';

  const LAYER_ORDER: LayerId[] = ['keycaps', 'switches', 'plate', 'pcb', 'case'];
  const LABEL_BOX_WIDTH = 176;
  const LABEL_RIGHT_MARGIN = 22;

  let stageContainer = $state<HTMLDivElement | null>(null);
  let stageWidth = $state(1366);
  let stageHeight = $state(768);
  let sceneHandle = $state<StudioSceneHandle | null>(null);
  let layerPoints = $state<Record<LayerId, ProjectedLayerPoint> | null>(null);

  const layerLabels = $derived<Record<LayerId, { title: string; meta: string }>>({
    keycaps: {
      title: studio.t.stage.layerKeycaps,
      meta: studio.activeThemeMeta.name[studio.lang]
    },
    switches: {
      title: studio.t.stage.layerSwitches,
      meta: `${studio.activeSwitchMeta.name[studio.lang]} · ${studio.activeSwitchMeta.actuationForce}g`
    },
    plate: {
      title: studio.t.stage.layerPlate,
      meta: studio.activePlateMeta.name[studio.lang]
    },
    pcb: {
      title: studio.t.stage.layerPcb,
      meta: studio.t.stage.pcbSubtitle
    },
    case: {
      title: studio.t.stage.layerCase,
      meta: studio.activeCaseMeta.name[studio.lang]
    }
  });

  // Orderly right-column 5-layer annotations + SVG elbow leader lines
  // Respects Floating Top Pill (top: 76px) and Slim Control Strip (bottom: 126px or 64px)
  const leaderItems = $derived.by(() => {
    if (!studio.isExploded || !layerPoints) return [];
    const usableTop = 76;
    const bottomClearance = studio.isTrayCollapsed ? 68 : 128;
    const usableBottom = Math.max(usableTop + 215, stageHeight - bottomClearance);
    const bandH = usableBottom - usableTop;
    const step = bandH / LAYER_ORDER.length;
    const boxLeftX = Math.max(240, stageWidth - LABEL_RIGHT_MARGIN - LABEL_BOX_WIDTH);

    return LAYER_ORDER.map((id, idx) => {
      const pt = layerPoints![id];
      const boxCenterY = Math.round(usableTop + step * (idx + 0.5));
      const anchorX = pt ? Math.min(pt.x, boxLeftX - 36) : boxLeftX - 48;
      const anchorY = pt ? Math.min(Math.max(64, pt.y), stageHeight - 64) : boxCenterY;
      const kneeX = Math.round(boxLeftX - 24);

      return {
        id,
        info: layerLabels[id],
        visible: pt?.visible ?? false,
        anchorX,
        anchorY,
        boxLeftX,
        boxCenterY,
        polylinePoints: `${anchorX},${anchorY} ${kneeX},${boxCenterY} ${boxLeftX},${boxCenterY}`
      };
    });
  });

  let sizeObserver: ResizeObserver | null = null;

  onMount(() => {
    if (!stageContainer) return;

    stageWidth = stageContainer.clientWidth || window.innerWidth;
    stageHeight = stageContainer.clientHeight || window.innerHeight;

    sizeObserver = new ResizeObserver(() => {
      if (!stageContainer) return;
      stageWidth = stageContainer.clientWidth;
      stageHeight = stageContainer.clientHeight;
    });
    sizeObserver.observe(stageContainer);

    sceneHandle = createStudioScene(
      stageContainer,
      studio.cameraPreset,
      {
        switchType: studio.switchType,
        keycapTheme: studio.keycapTheme,
        legendStyle: studio.legendStyle,
        plateMaterial: studio.plateMaterial,
        caseFinish: studio.caseFinish,
        customKeyAccents: studio.customKeyAccents
      },
      studio.isTrayCollapsed,
      studio.deskLampAmbience,
      {
        onKeyPress: (code) => {
          studio.closeContextMenu();
          const keyDef = KEY_BY_CODE[code];
          studio.pressKey(code, keyDef?.label || code);
          soundEngine.playKeystroke({
            switchType: studio.switchType,
            plateMaterial: studio.plateMaterial,
            stabilized: keyDef?.stabilized,
            stabilizerBoost: studio.stabilizerBoost,
            volume: studio.volume,
            isMuted: studio.isMuted,
            phase: 'down'
          });
        },
        onKeyRelease: (code) => {
          const keyDef = KEY_BY_CODE[code];
          studio.releaseKey(code);
          soundEngine.playKeystroke({
            switchType: studio.switchType,
            plateMaterial: studio.plateMaterial,
            stabilized: keyDef?.stabilized,
            stabilizerBoost: studio.stabilizerBoost,
            volume: studio.volume,
            isMuted: studio.isMuted,
            phase: 'up'
          });
        },
        onKeyContextMenu: (code, clientX, clientY) => {
          studio.openContextMenu(clientX, clientY, code);
        },
        onLayerPositions: (pts) => {
          layerPoints = pts;
        }
      }
    );
  });

  // Sync reactive studio state -> Three.js 3D scene
  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setCameraPreset(studio.cameraPreset);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setExploded(studio.isExploded);
    if (!studio.isExploded) layerPoints = null;
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setTrayCollapsed(studio.isTrayCollapsed);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setDeskLampAmbience(studio.deskLampAmbience);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setSwitchProfile(studio.switchType);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setPlateMaterial(studio.plateMaterial);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setCaseFinish(studio.caseFinish);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setKeycapAppearance(
      studio.keycapTheme,
      studio.legendStyle,
      studio.customKeyAccents
    );
  });

  // Sync physical keyboard presses from studio.activeKeys -> 3D keycap travel
  let prevPressed = new Set<string>();
  $effect(() => {
    if (!sceneHandle) return;
    const current = new Set(Object.keys(studio.activeKeys));
    current.forEach((code) => {
      if (!prevPressed.has(code)) sceneHandle?.pressKey(code);
    });
    prevPressed.forEach((code) => {
      if (!current.has(code)) sceneHandle?.releaseKey(code);
    });
    prevPressed = current;
  });

  onDestroy(() => {
    sizeObserver?.disconnect();
    sceneHandle?.dispose();
    sceneHandle = null;
  });
</script>

<main
  class="stage-3d-root"
  aria-label="KEYCRAFT TYPE-65 3D Studio Stage"
  data-uiux-topic="topic-01 topic-05 topic-08 topic-10"
>
  <div class="webgl-canvas-host" bind:this={stageContainer}></div>

  <!-- Subtle cinematic edge vignette locking focus onto the studio keyboard -->
  <div class="studio-vignette" aria-hidden="true"></div>

  <!-- Ordered Right-Column 5-Layer Annotations + SVG Elbow Leader Lines (Exploded Only) -->
  {#if studio.isExploded && leaderItems.length > 0}
    <div class="explode-overlay" aria-hidden="true">
      <svg
        class="leader-svg"
        width={stageWidth}
        height={stageHeight}
        viewBox="0 0 {stageWidth} {stageHeight}"
      >
        {#each leaderItems as item (item.id)}
          {#if item.visible}
            <polyline
              points={item.polylinePoints}
              fill="none"
              stroke="rgba(212, 155, 84, 0.6)"
              stroke-width="1"
            />
            <circle cx={item.anchorX} cy={item.anchorY} r="2.6" fill="#D49B54" />
          {/if}
        {/each}
      </svg>

      {#each leaderItems as item (item.id)}
        {#if item.visible}
          <div
            class="layer-box"
            style="width: {LABEL_BOX_WIDTH}px; transform: translate3d({item.boxLeftX}px, {item.boxCenterY - 20}px, 0);"
          >
            <span class="tag-title mono">{item.info.title}</span>
            <span class="tag-meta">{item.info.meta}</span>
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</main>

<style>
  /* Full-bleed edge-to-edge 100vw x 100vh 3D studio viewport */
  .stage-3d-root {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: #0f0c0a;
    z-index: var(--z-stage);
  }

  .webgl-canvas-host {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .studio-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 4;
    background: radial-gradient(
      ellipse 86% 82% at 50% 48%,
      transparent 66%,
      rgba(8, 8, 9, 0.32) 100%
    );
  }

  /* Ordered Right-Column Explode Annotations + SVG Leader Lines */
  .explode-overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 8;
  }

  .leader-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .layer-box {
    position: absolute;
    top: 0;
    left: 0;
    height: 40px;
    padding: 5px 10px;
    border-radius: var(--radius-xs);
    background: rgba(20, 19, 18, 0.92);
    border: 1px solid var(--border-accent);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1px;
    will-change: transform;
  }

  .tag-title {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--accent-brass);
    line-height: 1.1;
  }

  .tag-meta {
    font-size: 10.5px;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
