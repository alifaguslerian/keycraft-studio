<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { soundEngine } from '../audio/soundEngine';
  import type { SwitchId } from '../data/catalog';
  import { KEY_BY_CODE } from '../data/layout65';
  import { studio } from '../state/studio.svelte';
  import type { LayerId } from '../three/keyboardMesh';
  import {
    createStudioScene,
    type CameraPreset,
    type ProjectedLayerPoint,
    type StudioSceneHandle
  } from '../three/scene';

  const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
    { id: 'left', label: 'KIRI' },
    { id: 'center', label: 'TENGAH' },
    { id: 'right', label: 'KANAN' }
  ];

  const SWITCH_QUICK_OPTIONS: { id: SwitchId; label: string }[] = [
    { id: 'creamy-linear', label: 'Creamy' },
    { id: 'deep-thock', label: 'Thock' },
    { id: 'crisp-clicky', label: 'Clicky' },
    { id: 'muted-silent', label: 'Silent' }
  ];

  const LAYER_ORDER: LayerId[] = ['keycaps', 'switches', 'plate', 'pcb', 'case'];

  let stageContainer = $state<HTMLDivElement | null>(null);
  let activePreset = $state<CameraPreset>('center');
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
      meta: 'FR4 1.6mm · Hot-Swap'
    },
    case: {
      title: studio.t.stage.layerCase,
      meta: studio.activeCaseMeta.name[studio.lang]
    }
  });

  function selectCamera(preset: CameraPreset): void {
    activePreset = preset;
    sceneHandle?.setCameraPreset(preset);
  }

  function selectSwitchQuick(id: SwitchId): void {
    studio.switchType = id;
    soundEngine.playKeystroke({
      switchType: id,
      plateMaterial: studio.plateMaterial,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
  }

  onMount(() => {
    if (!stageContainer) return;

    sceneHandle = createStudioScene(
      stageContainer,
      activePreset,
      studio.switchType,
      studio.plateMaterial,
      {
        onKeyPress: (code) => {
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
        onLayerPositions: (pts) => {
          layerPoints = pts;
        }
      }
    );
  });

  // Sync studio reactive state -> 3D Three.js rig
  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setExploded(studio.isExploded);
    if (!studio.isExploded) {
      layerPoints = null;
    }
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setSwitchProfile(studio.switchType);
  });

  $effect(() => {
    if (!sceneHandle) return;
    sceneHandle.setPlateMaterial(studio.plateMaterial);
  });

  // Sync physical keyboard presses from studio.activeKeys -> 3D keycap travel
  let prevPressed = new Set<string>();
  $effect(() => {
    if (!sceneHandle) return;
    const current = new Set(Object.keys(studio.activeKeys));
    current.forEach((code) => {
      if (!prevPressed.has(code)) {
        sceneHandle?.pressKey(code);
      }
    });
    prevPressed.forEach((code) => {
      if (!current.has(code)) {
        sceneHandle?.releaseKey(code);
      }
    });
    prevPressed = current;
  });

  onDestroy(() => {
    sceneHandle?.dispose();
    sceneHandle = null;
  });
</script>

<main class="stage-3d-root" aria-label="KEYCRAFT TYPE-65 3D Studio Stage">
  <div class="webgl-canvas-host" bind:this={stageContainer}></div>

  <!-- 5-Layer Projected 3D Annotations (visible ONLY in Exploded Mode) -->
  {#if studio.isExploded && layerPoints}
    <div class="explode-annotations" aria-hidden="true">
      {#each LAYER_ORDER as id (id)}
        {@const pt = layerPoints[id]}
        {@const info = layerLabels[id]}
        {#if pt && pt.visible}
          <div
            class="layer-tag"
            style="transform: translate3d({pt.x}px, {pt.y}px, 0);"
          >
            <span class="tag-dot"></span>
            <span class="tag-line"></span>
            <div class="tag-box">
              <span class="tag-title mono">{info.title}</span>
              <span class="tag-meta">{info.meta}</span>
            </div>
          </div>
        {/if}
      {/each}
    </div>
  {/if}

  <!-- Phase 2 Minimalist Bottom Control Dock -->
  <div class="phase2-dock">
    <!-- Curated 3-Angle Camera Switcher -->
    <div class="dock-pill" role="radiogroup" aria-label="Sudut Kamera Studio">
      {#each CAMERA_OPTIONS as opt (opt.id)}
        <button
          type="button"
          role="radio"
          aria-checked={activePreset === opt.id}
          class="dock-btn mono"
          class:is-active={activePreset === opt.id}
          onclick={() => selectCamera(opt.id)}
        >
          {opt.label}
        </button>
      {/each}
    </div>

    <!-- Explode Toggle [Alt+E] -->
    <div class="dock-pill">
      <button
        type="button"
        class="dock-btn mono explode-btn"
        class:is-active={studio.isExploded}
        aria-pressed={studio.isExploded}
        onclick={() => (studio.isExploded = !studio.isExploded)}
      >
        <span>Explode</span>
        <span class="kbd-mini">Alt+E</span>
      </button>
    </div>

    <!-- Quick 4-Switch Audio & Stem Switcher -->
    <div class="dock-pill" role="radiogroup" aria-label="Profil Switch">
      {#each SWITCH_QUICK_OPTIONS as sw (sw.id)}
        <button
          type="button"
          role="radio"
          aria-checked={studio.switchType === sw.id}
          class="dock-btn mono"
          class:is-active={studio.switchType === sw.id}
          onclick={() => selectSwitchQuick(sw.id)}
        >
          {sw.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="phase-watermark mono" aria-hidden="true">
    KEYCRAFT // TYPE-65 — PHASE 2 INTERACTION & EXPLODE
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

  /* 5-Layer Projected Annotations */
  .explode-annotations {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 8;
  }

  .layer-tag {
    position: fixed;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    gap: 0;
    margin-top: -16px;
    will-change: transform;
  }

  .tag-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--accent-brass);
    flex-shrink: 0;
  }

  .tag-line {
    width: 28px;
    height: 1px;
    background: rgba(212, 155, 84, 0.55);
    flex-shrink: 0;
  }

  .tag-box {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 4px 9px;
    border-radius: var(--radius-xs);
    background: rgba(18, 17, 16, 0.88);
    border: 1px solid var(--border-accent);
    white-space: nowrap;
  }

  .tag-title {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--accent-brass);
  }

  .tag-meta {
    font-size: 10.5px;
    color: var(--text-primary);
  }

  /* Phase 2 Minimalist Dock */
  .phase2-dock {
    position: fixed;
    left: 50%;
    bottom: 22px;
    transform: translateX(-50%);
    z-index: 12;
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: calc(100vw - 32px);
  }

  .dock-pill {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: var(--radius-pill);
    background: rgba(20, 19, 18, 0.9);
    border: 1px solid var(--border-subtle);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.52);
  }

  .dock-btn {
    padding: 5px 12px;
    border-radius: var(--radius-pill);
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
    border: 1px solid transparent;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition:
      background 160ms var(--ease-studio),
      color 160ms var(--ease-studio),
      border-color 160ms var(--ease-studio);
  }

  .dock-btn:hover {
    color: var(--text-primary);
  }

  .dock-btn.is-active {
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  .explode-btn {
    text-transform: uppercase;
  }

  .kbd-mini {
    padding: 1px 4px;
    border-radius: 3px;
    border: 1px solid var(--border-subtle);
    background: rgba(255, 255, 255, 0.05);
    font-size: 9px;
    letter-spacing: 0.02em;
    color: var(--text-muted);
  }

  .dock-btn.is-active .kbd-mini {
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  .phase-watermark {
    position: fixed;
    left: 20px;
    bottom: 16px;
    font-size: 10px;
    letter-spacing: 0.13em;
    color: rgba(242, 239, 233, 0.36);
    pointer-events: none;
    z-index: 10;
  }
</style>
