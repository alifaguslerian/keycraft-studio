<script lang="ts">
  import { studio, type CameraPreset } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  const cameraOptions = $derived<{ id: CameraPreset; label: string }[]>([
    { id: 'studio', label: studio.t.stage.camStudio },
    { id: 'typing', label: studio.t.stage.camTyping },
    { id: 'detail', label: studio.t.stage.camDetail }
  ]);

  const railOpenDesktop = $derived(!studio.isTrayCollapsed && !studio.isExploded);

  function openSummary(): void {
    studio.closeContextMenu();
    studio.showPresetsPopover = false;
    studio.showSummarySheet = true;
  }

  function openPresets(): void {
    studio.closeContextMenu();
    studio.showSummarySheet = false;
    studio.showPresetsPopover = !studio.showPresetsPopover;
  }
</script>

<footer
  class="bottom-dock"
  class:is-rail-open={railOpenDesktop}
  aria-label="Build summary and camera dock"
  data-uiux-topic="topic-03 topic-04"
>
  <!-- Left: Live Build Identity & Spec Readout -->
  <div class="build-readout">
    <div class="build-title-line">
      <span class="build-model mono">KEYCRAFT // TYPE-65</span>
      <span class="build-sep" aria-hidden="true">·</span>
      <span class="build-price mono">${studio.totalPrice}</span>
    </div>
    <p class="build-specs">
      {studio.activeCaseMeta.name[studio.lang]} · {studio.activeSwitchMeta.name[studio.lang]} · {studio.activePlateMeta.name[studio.lang]}
    </p>
  </div>

  <span class="dock-divider" aria-hidden="true"></span>

  <!-- Center: Curated 3-Angle Camera Switcher + Explode + Reset -->
  <div class="stage-controls">
    <div class="cam-group" role="radiogroup" aria-label={studio.t.stage.cameraAria}>
      {#each cameraOptions as opt (opt.id)}
        <button
          type="button"
          role="radio"
          aria-checked={studio.cameraPreset === opt.id}
          class="cam-btn"
          class:is-active={studio.cameraPreset === opt.id}
          onclick={() => (studio.cameraPreset = opt.id)}
        >
          {opt.label}
        </button>
      {/each}
    </div>

    <button
      type="button"
      class="dock-icon-btn"
      class:is-active={studio.isExploded}
      aria-pressed={studio.isExploded}
      title="{studio.t.topbar.explode} (Alt+E)"
      aria-label={studio.t.topbar.explode}
      onclick={() => (studio.isExploded = !studio.isExploded)}
    >
      <Icons name="layers" size={13} />
    </button>

    <button
      type="button"
      class="dock-icon-btn"
      title={studio.t.workbench.resetBuild}
      aria-label={studio.t.workbench.resetBuild}
      onclick={() => studio.resetBuild()}
    >
      <Icons name="rotate-ccw" size={13} />
    </button>
  </div>

  <span class="dock-divider" aria-hidden="true"></span>

  <!-- Right: Primary Brushed Brass Order CTA + Save Build -->
  <div class="dock-actions">
    <button type="button" class="primary-cta mono" onclick={openSummary}>
      {studio.t.topbar.summary} · ${studio.totalPrice}
    </button>

    <button
      type="button"
      class="secondary-cta mono"
      class:is-active={studio.showPresetsPopover}
      onclick={openPresets}
    >
      <Icons name="bookmark" size={12} />
      <span>{studio.t.topbar.saveBuild}</span>
    </button>
  </div>
</footer>

<style>
  .bottom-dock {
    position: fixed;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    height: 50px;
    width: max-content;
    max-width: calc(100vw - 28px);
    padding: 0 8px 0 15px;
    display: flex;
    align-items: center;
    gap: 14px;
    border-radius: var(--radius-md);
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    box-shadow: var(--glass-highlight), var(--glass-shadow);
    z-index: var(--z-tray);
    transition: left 420ms var(--ease-studio);
  }

  /* Aligns gracefully under the 3D keyboard stage left of the right rail on desktop */
  @media (min-width: 1120px) {
    .bottom-dock.is-rail-open {
      left: calc(50% - 154px);
    }
  }

  .build-readout {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .build-title-line {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    white-space: nowrap;
  }

  .build-model {
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-primary);
  }

  .build-sep {
    color: var(--text-muted);
  }

  .build-price {
    font-weight: 600;
    color: var(--accent-brass);
  }

  .build-specs {
    font-size: 10.5px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 240px;
  }

  .dock-divider {
    width: 1px;
    height: 22px;
    background: var(--border-subtle);
    flex-shrink: 0;
  }

  .stage-controls {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .cam-group {
    display: inline-flex;
    align-items: center;
    padding: 2px;
    border-radius: var(--radius-sm);
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--border-subtle);
    gap: 2px;
  }

  .cam-btn {
    height: 24px;
    padding: 0 9px;
    border-radius: var(--radius-xs);
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted);
    transition:
      background 140ms var(--ease-studio),
      color 140ms var(--ease-studio);
  }

  .cam-btn:hover {
    color: var(--text-secondary);
  }

  .cam-btn.is-active {
    background: var(--accent-brass-soft);
    color: var(--accent-brass);
  }

  .dock-icon-btn {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    border: 1px solid transparent;
    transition:
      background 140ms var(--ease-studio),
      color 140ms var(--ease-studio),
      border-color 140ms var(--ease-studio);
  }

  .dock-icon-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.06);
  }

  .dock-icon-btn.is-active {
    color: var(--accent-brass);
    background: var(--accent-brass-soft);
    border-color: rgba(214, 159, 86, 0.36);
  }

  .dock-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .primary-cta {
    height: 34px;
    padding: 0 14px;
    border-radius: var(--radius-sm);
    background: var(--accent-brass);
    color: var(--text-inverse);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    white-space: nowrap;
    transition:
      background 150ms var(--ease-studio),
      transform 120ms var(--ease-press);
  }

  .primary-cta:hover {
    background: var(--accent-brass-hover);
  }

  .primary-cta:active {
    transform: scale(0.98);
  }

  .secondary-cta {
    height: 34px;
    padding: 0 11px;
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border-strong);
    color: var(--text-primary);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.05em;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    transition:
      background 150ms var(--ease-studio),
      border-color 150ms var(--ease-studio),
      color 150ms var(--ease-studio);
  }

  .secondary-cta:hover,
  .secondary-cta.is-active {
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  @media (max-width: 900px) {
    .build-readout,
    .dock-divider:first-of-type {
      display: none;
    }
  }

  @media (max-width: 600px) {
    .secondary-cta span {
      display: none;
    }
  }
</style>
