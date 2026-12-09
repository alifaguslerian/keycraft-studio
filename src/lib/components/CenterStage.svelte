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
  const LABEL_BOX_WIDTH = 256;
  const LABEL_RIGHT_MARGIN = 24;

  let stageContainer = $state<HTMLDivElement | null>(null);
  let stageWidth = $state(1366);
  let stageHeight = $state(768);
  let sceneHandle = $state<StudioSceneHandle | null>(null);
  let layerPoints = $state<Record<LayerId, ProjectedLayerPoint> | null>(null);

  const legendStyleLabel = $derived(
    studio.legendStyle === 'classic'
      ? studio.t.workbench.legendClassic
      : studio.legendStyle === 'minimal'
        ? studio.t.workbench.legendMinimal
        : studio.t.workbench.legendBlank
  );

  const layerLabels = $derived<
    Record<LayerId, { title: string; badge: string; primary: string; detail: string; swatch: string }>
  >({
    keycaps: {
      title: studio.t.stage.layerKeycaps,
      badge: studio.t.stage.layerBadgeKeycaps,
      primary: `${studio.activeThemeMeta.name[studio.lang]} · ${legendStyleLabel}`,
      detail: studio.t.stage.layerKeycapsDetail,
      swatch: studio.activeThemeMeta.accentBg
    },
    switches: {
      title: studio.t.stage.layerSwitches,
      badge: studio.t.stage.layerBadgeSwitches,
      primary: `${studio.activeSwitchMeta.name[studio.lang]} · ${studio.activeSwitchMeta.actuationForce}g`,
      detail: `${studio.activeSwitchMeta.typeTag[studio.lang]} · ${studio.activeSwitchMeta.travelMm} · ${studio.activeSwitchMeta.soundTag[studio.lang]}`,
      swatch: studio.activeSwitchMeta.stemColor
    },
    plate: {
      title: studio.t.stage.layerPlate,
      badge: studio.t.stage.layerBadgePlate,
      primary: `${studio.activePlateMeta.name[studio.lang]}`,
      detail: `${studio.activePlateMeta.acousticTag[studio.lang]} · ${studio.t.stage.layerPlateDetail}`,
      swatch: studio.activePlateMeta.swatchColor
    },
    pcb: {
      title: studio.t.stage.layerPcb,
      badge: studio.t.stage.layerBadgePcb,
      primary: studio.t.stage.pcbSubtitle,
      detail: studio.t.stage.layerPcbDetail,
      swatch: '#D49B54'
    },
    case: {
      title: studio.t.stage.layerCase,
      badge: studio.t.stage.layerBadgeCase,
      primary: `${studio.activeCaseMeta.name[studio.lang]} · ${studio.activeCaseMeta.finishTag[studio.lang]}`,
      detail: studio.t.stage.layerCaseDetail,
      swatch: studio.activeCaseMeta.swatchColor
    }
  });

  // Orderly right-column 5-layer engineering spec cards + crisp SVG elbow leader lines
  const leaderItems = $derived.by(() => {
    if (!studio.isExploded || !layerPoints) return [];
    const usableTop = 74;
    const bottomClearance = 84;
    const usableBottom = Math.max(usableTop + 360, stageHeight - bottomClearance);
    const bandH = usableBottom - usableTop;
    const step = bandH / LAYER_ORDER.length;
    const boxLeftX = Math.max(280, stageWidth - LABEL_RIGHT_MARGIN - LABEL_BOX_WIDTH);

    return LAYER_ORDER.map((id, idx) => {
      const pt = layerPoints![id];
      const boxCenterY = Math.round(usableTop + step * (idx + 0.5));
      const anchorX = pt ? Math.min(pt.x, boxLeftX - 32) : boxLeftX - 48;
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
        customKeyAccents: studio.customKeyAccents,
        initialExploded: studio.isExploded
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
              stroke="rgba(216, 162, 92, 0.72)"
              stroke-width="1.25"
            />
            <circle cx={item.anchorX} cy={item.anchorY} r="3.4" fill="#E0A556" />
            <circle
              cx={item.anchorX}
              cy={item.anchorY}
              r="6.2"
              fill="none"
              stroke="rgba(224, 165, 86, 0.36)"
              stroke-width="1"
            />
          {/if}
        {/each}
      </svg>

      {#each leaderItems as item (item.id)}
        {#if item.visible}
          <div
            class="layer-box"
            style="width: {LABEL_BOX_WIDTH}px; transform: translate3d({item.boxLeftX}px, {item.boxCenterY - 40}px, 0);"
          >
            <div class="tag-head">
              <span class="tag-title mono">
                <span class="tag-dot" style="background: {item.info.swatch};"></span>
                {item.info.title}
              </span>
              <span class="tag-badge mono">{item.info.badge}</span>
            </div>
            <span class="tag-primary">{item.info.primary}</span>
            <span class="tag-detail">{item.info.detail}</span>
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
    min-height: 80px;
    padding: 9px 12px;
    border-radius: 9px;
    background: linear-gradient(180deg, rgba(24, 22, 20, 0.94) 0%, rgba(16, 15, 14, 0.96) 100%);
    border: 1px solid rgba(218, 166, 98, 0.34);
    border-left: 2.5px solid #d49b54;
    box-shadow:
      inset 0 1px 0 rgba(255, 245, 230, 0.06),
      0 10px 26px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    will-change: transform;
  }

  .tag-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .tag-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.11em;
    color: #dfa356;
    line-height: 1.1;
  }

  .tag-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.25);
    flex-shrink: 0;
  }

  .tag-badge {
    font-size: 8.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: rgba(240, 232, 220, 0.78);
    padding: 2px 5px;
    border-radius: 4px;
    background: rgba(212, 155, 84, 0.14);
    border: 1px solid rgba(212, 155, 84, 0.28);
    line-height: 1;
    white-space: nowrap;
  }

  .tag-primary {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tag-detail {
    font-size: 10px;
    color: rgba(226, 218, 206, 0.7);
    line-height: 1.32;
  }
</style>
