<script lang="ts">
  import { studio } from '../state/studio.svelte';
  import Icons from './ui/Icons.svelte';

  const activeMode = $derived<'workbench' | 'explode' | 'sound'>(
    studio.isExploded ? 'explode' : studio.showAcousticHud ? 'sound' : 'workbench'
  );

  function selectWorkbench(): void {
    studio.isExploded = false;
    studio.showAcousticHud = false;
    studio.isTrayCollapsed = false;
  }

  function selectExplode(): void {
    studio.isExploded = !studio.isExploded;
    if (studio.isExploded) {
      studio.showAcousticHud = false;
    }
  }

  function selectSoundLab(): void {
    studio.isExploded = false;
    studio.showAcousticHud = !studio.showAcousticHud;
  }

  function togglePresets(): void {
    studio.closeContextMenu();
    studio.showSummarySheet = false;
    studio.showPresetsPopover = !studio.showPresetsPopover;
  }
</script>

<header class="studio-topbar" data-uiux-topic="topic-06">
  <!-- Brand Identity -->
  <div class="brand-cluster">
    <span class="monogram mono" aria-hidden="true">K</span>
    <span class="brand-name mono">KEYCRAFT</span>
    <span class="brand-slash mono" aria-hidden="true">//</span>
    <span class="brand-sub mono">{studio.t.brand.subtitle}</span>
  </div>

  <span class="bar-divider" aria-hidden="true"></span>

  <!-- Live Workspace Modes (Every control performs a real 3D/Audio workspace switch) -->
  <nav class="mode-nav" aria-label="Studio workspace modes">
    <button
      type="button"
      class="mode-btn"
      class:is-active={activeMode === 'workbench'}
      onclick={selectWorkbench}
    >
      {studio.t.topbar.workbench}
    </button>

    <button
      type="button"
      class="mode-btn"
      class:is-active={activeMode === 'explode'}
      aria-pressed={studio.isExploded}
      onclick={selectExplode}
    >
      {studio.t.topbar.explode}
    </button>

    <button
      type="button"
      class="mode-btn"
      class:is-active={activeMode === 'sound'}
      aria-pressed={studio.showAcousticHud}
      onclick={selectSoundLab}
    >
      {studio.t.topbar.soundLab}
    </button>
  </nav>

  <span class="bar-divider" aria-hidden="true"></span>

  <!-- Utility & Action Cluster -->
  <div class="utility-cluster">
    <div class="lang-switch mono" role="group" aria-label={studio.t.topbar.langToggleAria}>
      <button
        type="button"
        class="lang-btn"
        class:is-active={studio.lang === 'id'}
        onclick={() => studio.setLang('id')}
      >
        ID
      </button>
      <span class="lang-slash" aria-hidden="true">/</span>
      <button
        type="button"
        class="lang-btn"
        class:is-active={studio.lang === 'en'}
        onclick={() => studio.setLang('en')}
      >
        EN
      </button>
    </div>

    <button
      type="button"
      class="util-btn"
      class:is-active={studio.showPresetsPopover}
      onclick={togglePresets}
      title={studio.t.topbar.presets}
      aria-label={studio.t.topbar.presets}
    >
      <Icons name="bookmark" size={13} />
      {#if studio.savedPresets.length > 0}
        <span class="preset-count mono">{studio.savedPresets.length}</span>
      {/if}
    </button>

    <button
      type="button"
      class="util-btn mono"
      class:is-active={studio.specMode !== 'closed'}
      onclick={() => studio.openSpecModal()}
      title={studio.t.topbar.specTooltip}
      aria-label={studio.t.topbar.specTooltip}
      data-uiux-topic="topic-12"
    >
      ?
    </button>

    <button
      type="button"
      class="util-btn"
      class:is-active={!studio.isTrayCollapsed && !studio.isExploded}
      onclick={() => {
        if (studio.isExploded) studio.isExploded = false;
        studio.isTrayCollapsed = !studio.isTrayCollapsed;
      }}
      title={studio.isTrayCollapsed ? studio.t.topbar.showPanel : studio.t.topbar.hidePanel}
      aria-label={studio.isTrayCollapsed ? studio.t.topbar.showPanel : studio.t.topbar.hidePanel}
    >
      <Icons name="panel-right" size={14} />
    </button>
  </div>
</header>

<style>
  .studio-topbar {
    position: fixed;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    height: 40px;
    width: max-content;
    max-width: calc(100vw - 24px);
    padding: 0 6px 0 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-radius: var(--radius-md);
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    box-shadow: var(--glass-highlight), var(--glass-shadow);
    z-index: var(--z-topbar);
  }

  .brand-cluster {
    display: flex;
    align-items: center;
    gap: 7px;
    white-space: nowrap;
  }

  .monogram {
    width: 20px;
    height: 20px;
    border-radius: var(--radius-xs);
    background: rgba(214, 159, 86, 0.12);
    border: 1px solid rgba(214, 159, 86, 0.45);
    color: var(--accent-brass);
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .brand-name {
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--text-primary);
  }

  .brand-slash {
    font-size: 10.5px;
    color: var(--text-muted);
    opacity: 0.65;
  }

  .brand-sub {
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.14em;
    color: var(--text-secondary);
  }

  .bar-divider {
    width: 1px;
    height: 15px;
    background: var(--border-subtle);
    flex-shrink: 0;
  }

  .mode-nav {
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .mode-btn {
    height: 28px;
    padding: 0 11px;
    border-radius: var(--radius-sm);
    font-size: 11.5px;
    font-weight: 500;
    color: var(--text-secondary);
    white-space: nowrap;
    transition:
      color 150ms var(--ease-studio),
      background 150ms var(--ease-studio),
      border-color 150ms var(--ease-studio);
    border: 1px solid transparent;
  }

  .mode-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.05);
  }

  .mode-btn.is-active {
    color: var(--text-primary);
    background: rgba(246, 236, 218, 0.09);
    border-color: rgba(246, 236, 218, 0.14);
  }

  .utility-cluster {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .lang-switch {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 0 4px;
    font-size: 10.5px;
  }

  .lang-btn {
    padding: 3px 4px;
    color: var(--text-muted);
    font-weight: 500;
    letter-spacing: 0.05em;
    transition: color 140ms var(--ease-studio);
  }

  .lang-btn:hover {
    color: var(--text-secondary);
  }

  .lang-btn.is-active {
    color: var(--text-primary);
    font-weight: 600;
  }

  .lang-slash {
    color: var(--text-muted);
    opacity: 0.45;
  }

  .util-btn {
    height: 28px;
    min-width: 28px;
    padding: 0 6px;
    border-radius: var(--radius-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 600;
    border: 1px solid transparent;
    transition:
      color 140ms var(--ease-studio),
      background 140ms var(--ease-studio),
      border-color 140ms var(--ease-studio);
  }

  .util-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.06);
  }

  .util-btn.is-active {
    color: var(--accent-brass);
    background: var(--accent-brass-soft);
    border-color: rgba(214, 159, 86, 0.34);
  }

  .preset-count {
    font-size: 9.5px;
    color: var(--accent-brass);
  }

  @media (max-width: 820px) {
    .brand-slash,
    .brand-sub {
      display: none;
    }
  }
</style>
