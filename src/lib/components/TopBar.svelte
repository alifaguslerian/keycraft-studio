<script lang="ts">
  import { studio } from '../state/studio.svelte';
  import Icons from './ui/Icons.svelte';
</script>

<header class="topbar" data-uiux-topic="topic-06">
  <!-- Brand Identity -->
  <div class="topbar-left">
    <div class="brand-mark" aria-hidden="true">K</div>
    <div class="brand-text">
      <span class="brand-name">KEYCRAFT</span>
      <span class="brand-slash">//</span>
      <span class="brand-sub">{studio.t.brand.subtitle}</span>
    </div>
    <span class="model-tag mono">{studio.t.brand.model}</span>
  </div>

  <!-- Live Telemetry Pill -->
  <div class="telemetry-pill mono" data-uiux-topic="topic-03" aria-live="polite">
    <span
      class="telemetry-dot"
      class:is-live={studio.lastKeystroke !== null}
      aria-hidden="true"
    ></span>
    {#if studio.lastKeystroke}
      <span class="telemetry-key">{studio.lastKeystroke.label}</span>
      <span class="telemetry-sep">·</span>
      <span class="telemetry-spec">{studio.activeSwitchMeta.actuationForce}g</span>
      <span class="telemetry-sep">·</span>
      <span class="telemetry-profile">{studio.activeSwitchMeta.name[studio.lang]}</span>
    {:else}
      <span class="telemetry-idle">{studio.t.topbar.readyTelemetry}</span>
    {/if}
  </div>

  <!-- Right Industrial Controls -->
  <div class="topbar-right">
    <!-- Bilingual ID / EN Segmented Toggle -->
    <div
      class="lang-segment"
      role="group"
      aria-label={studio.t.topbar.langToggleAria}
    >
      <button
        type="button"
        class="lang-btn mono"
        class:is-active={studio.lang === 'id'}
        onclick={() => studio.setLang('id')}
      >
        ID
      </button>
      <button
        type="button"
        class="lang-btn mono"
        class:is-active={studio.lang === 'en'}
        onclick={() => studio.setLang('en')}
      >
        EN
      </button>
    </div>

    <span class="divider" aria-hidden="true"></span>

    <!-- Explode 5-Layer Toggle -->
    <button
      type="button"
      class="tool-btn"
      class:is-active={studio.isExploded}
      onclick={() => (studio.isExploded = !studio.isExploded)}
      title="{studio.t.topbar.explode} (Alt+E)"
    >
      <Icons name="layers" size={14} />
      <span>{studio.t.topbar.explode}</span>
      <span class="kbd-badge">Alt+E</span>
    </button>

    <!-- Acoustic HUD Toggle -->
    <button
      type="button"
      class="tool-btn"
      class:is-active={studio.showAcousticHud}
      onclick={() => (studio.showAcousticHud = !studio.showAcousticHud)}
      title="{studio.t.topbar.audioHud} (Alt+A)"
    >
      <Icons name="waveform" size={14} />
      <span>{studio.t.topbar.audioHud}</span>
      <span class="kbd-badge">Alt+A</span>
    </button>

    <!-- Presets Popover Toggle -->
    <button
      type="button"
      class="tool-btn"
      class:is-active={studio.showPresetsPopover}
      onclick={() => {
        studio.closeContextMenu();
        studio.showPresetsPopover = !studio.showPresetsPopover;
      }}
    >
      <Icons name="bookmark" size={14} />
      <span>{studio.t.topbar.presets}</span>
      {#if studio.savedPresets.length > 0}
        <span class="count-pill mono">{studio.savedPresets.length}</span>
      {/if}
    </button>

    <!-- Discreet ? Flex Spec Inspector Trigger -->
    <button
      type="button"
      class="spec-btn mono"
      class:is-active={studio.specMode !== 'closed'}
      title="{studio.t.topbar.specTooltip} (Alt+/)"
      aria-label={studio.t.topbar.specTooltip}
      data-uiux-topic="topic-12"
      onclick={() => {
        if (studio.specMode === 'closed') studio.openSpecModal();
        else studio.exitSpec();
      }}
    >
      ?
    </button>

    <span class="divider" aria-hidden="true"></span>

    <!-- Primary Business CTA: Summary & Dynamic BOM Price -->
    <button
      type="button"
      class="summary-cta"
      data-uiux-topic="topic-04"
      onclick={() => {
        studio.closeContextMenu();
        studio.showPresetsPopover = false;
        studio.showSummarySheet = true;
      }}
    >
      <span>{studio.t.topbar.summary}</span>
      <span class="cta-price mono">${studio.totalPrice}</span>
    </button>
  </div>
</header>

<style>
  .topbar {
    height: var(--topbar-height);
    flex-shrink: 0;
    width: 100%;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--surface-bar);
    border-bottom: 1px solid var(--border-subtle);
    z-index: var(--z-topbar);
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .brand-mark {
    width: 24px;
    height: 24px;
    border-radius: var(--radius-xs);
    background: var(--accent-brass-soft);
    border: 1px solid var(--border-accent);
    color: var(--accent-brass);
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .brand-text {
    display: flex;
    align-items: baseline;
    gap: 5px;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.08em;
  }

  .brand-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .brand-slash {
    color: var(--accent-brass);
  }

  .brand-sub {
    color: var(--text-secondary);
    font-weight: 500;
  }

  .model-tag {
    padding: 2px 6px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border-subtle);
    background: rgba(255, 255, 255, 0.03);
    font-size: 10px;
    color: var(--text-muted);
    letter-spacing: 0.06em;
  }

  .telemetry-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 5px 12px;
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border-subtle);
    font-size: 11px;
    min-width: 0;
    max-width: 310px;
    overflow: hidden;
    white-space: nowrap;
  }

  .telemetry-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--text-muted);
    flex-shrink: 0;
  }

  .telemetry-dot.is-live {
    background: var(--status-active);
  }

  .telemetry-key {
    color: var(--accent-brass);
    font-weight: 600;
  }

  .telemetry-spec {
    color: var(--text-primary);
  }

  .telemetry-profile {
    color: var(--text-secondary);
  }

  .telemetry-sep {
    color: var(--text-muted);
  }

  .telemetry-idle {
    color: var(--text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .lang-segment {
    display: inline-flex;
    padding: 2px;
    border-radius: var(--radius-sm);
    background: var(--surface-input);
    border: 1px solid var(--border-subtle);
  }

  .lang-btn {
    padding: 3px 7px;
    border-radius: 4px;
    font-size: 10.5px;
    font-weight: 500;
    color: var(--text-muted);
    transition: background 150ms var(--ease-studio), color 150ms var(--ease-studio);
  }

  .lang-btn:hover {
    color: var(--text-primary);
  }

  .lang-btn.is-active {
    background: var(--surface-elevated);
    color: var(--accent-brass);
  }

  .divider {
    width: 1px;
    height: 18px;
    background: var(--border-subtle);
    margin: 0 2px;
  }

  .tool-btn {
    height: 30px;
    padding: 0 9px;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    transition:
      background 150ms var(--ease-studio),
      border-color 150ms var(--ease-studio),
      color 150ms var(--ease-studio);
  }

  .tool-btn:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-primary);
  }

  .tool-btn.is-active {
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
    color: var(--text-primary);
  }

  .count-pill {
    padding: 0 5px;
    border-radius: var(--radius-pill);
    background: var(--accent-brass-soft);
    color: var(--accent-brass);
    font-size: 10px;
    font-weight: 600;
  }

  .spec-btn {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: rgba(255, 255, 255, 0.03);
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background 150ms var(--ease-studio),
      border-color 150ms var(--ease-studio),
      color 150ms var(--ease-studio);
  }

  .spec-btn:hover,
  .spec-btn.is-active {
    border-color: var(--border-accent);
    background: var(--accent-brass-soft);
    color: var(--accent-brass);
  }

  .summary-cta {
    height: 30px;
    padding: 0 12px;
    border-radius: var(--radius-sm);
    background: var(--accent-brass);
    color: var(--text-inverse);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: background 150ms var(--ease-studio), transform 120ms var(--ease-press);
  }

  .summary-cta:hover {
    background: var(--accent-brass-hover);
  }

  .summary-cta:active {
    transform: scale(0.98);
  }

  .cta-price {
    padding-left: 7px;
    border-left: 1px solid rgba(20, 18, 16, 0.25);
    font-weight: 600;
  }

  @media (max-width: 1280px) {
    .telemetry-pill {
      display: none;
    }
  }
</style>
