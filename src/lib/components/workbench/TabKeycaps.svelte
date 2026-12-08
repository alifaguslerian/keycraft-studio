<script lang="ts">
  import { KEYCAP_THEMES, type LegendStyle } from '../../data/catalog';
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  const legendOptions = $derived<{ id: LegendStyle; label: string }[]>([
    { id: 'classic', label: studio.t.workbench.legendClassic },
    { id: 'minimal', label: studio.t.workbench.legendMinimal },
    { id: 'blank', label: studio.t.workbench.legendBlank }
  ]);
</script>

<div class="keycaps-layout">
  <!-- Section 1: 4 Keycap Themes -->
  <div class="col-themes">
    <span class="micro-label">{studio.t.workbench.themeSection}</span>
    <div class="theme-grid" role="radiogroup" aria-label={studio.t.workbench.themeSection}>
      {#each KEYCAP_THEMES as theme (theme.id)}
        {@const isActive = studio.keycapTheme === theme.id}
        <button
          type="button"
          role="radio"
          aria-checked={isActive}
          class="theme-card"
          class:is-active={isActive}
          onclick={() => (studio.keycapTheme = theme.id)}
        >
          <div class="swatch-trio" aria-hidden="true">
            <span class="swatch-seg alpha" style="background: {theme.alphaBg};"></span>
            <span class="swatch-seg mod" style="background: {theme.modBg};"></span>
            <span class="swatch-seg accent" style="background: {theme.accentBg};"></span>
          </div>
          <div class="theme-meta">
            <span class="theme-name">{theme.name[studio.lang]}</span>
            <span class="theme-price mono">+${theme.priceDelta}</span>
          </div>
        </button>
      {/each}
    </div>
  </div>

  <!-- Section 2: Legend Style Segmented Control -->
  <div class="col-legend">
    <span class="micro-label">{studio.t.workbench.legendSection}</span>
    <div class="segmented-control" role="radiogroup" aria-label={studio.t.workbench.legendSection}>
      {#each legendOptions as opt (opt.id)}
        <button
          type="button"
          role="radio"
          aria-checked={studio.legendStyle === opt.id}
          class="seg-btn"
          class:is-active={studio.legendStyle === opt.id}
          onclick={() => (studio.legendStyle = opt.id)}
        >
          {opt.label}
        </button>
      {/each}
    </div>
    <p class="profile-note mono">{studio.activeThemeMeta.profileTag}</p>
  </div>

  <!-- Section 3: Per-Key Accents Counter & Reset -->
  <div class="col-accents">
    <div class="accents-header">
      <span class="micro-label">{studio.t.workbench.customAccentsTitle}</span>
      <span class="accent-count mono">{studio.customAccentCount}</span>
    </div>
    <p class="accents-hint">{studio.t.workbench.customAccentsHint}</p>
    <button
      type="button"
      class="reset-accents-btn"
      disabled={studio.customAccentCount === 0}
      onclick={() => studio.resetAllAccents()}
    >
      <Icons name="rotate-ccw" size={13} />
      <span>{studio.t.workbench.resetAccents}</span>
    </button>
  </div>
</div>

<style>
  .keycaps-layout {
    width: 100%;
    display: grid;
    grid-template-columns: 2.2fr 1fr 1fr;
    gap: 18px;
    align-items: stretch;
  }

  .col-themes,
  .col-legend,
  .col-accents {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .col-legend,
  .col-accents {
    padding-left: 18px;
    border-left: 1px solid var(--border-subtle);
  }

  .theme-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    flex: 1;
  }

  .theme-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 10px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    text-align: left;
    transition: background 150ms var(--ease-studio), border-color 150ms var(--ease-studio);
  }

  .theme-card:hover {
    background: var(--surface-card-hover);
    border-color: var(--border-strong);
  }

  .theme-card.is-active {
    background: rgba(212, 155, 84, 0.085);
    border-color: var(--border-accent);
  }

  .swatch-trio {
    display: flex;
    height: 36px;
    border-radius: 4px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }

  .swatch-seg.alpha {
    flex: 2.4;
  }
  .swatch-seg.mod {
    flex: 1.4;
  }
  .swatch-seg.accent {
    flex: 1;
  }

  .theme-meta {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    margin-top: 8px;
  }

  .theme-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .theme-price {
    font-size: 10.5px;
    color: var(--accent-brass);
  }

  .segmented-control {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 3px;
    border-radius: var(--radius-sm);
    background: var(--surface-input);
    border: 1px solid var(--border-subtle);
    gap: 3px;
  }

  .seg-btn {
    padding: 8px 6px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    transition: background 150ms var(--ease-studio), color 150ms var(--ease-studio);
  }

  .seg-btn:hover {
    color: var(--text-primary);
  }

  .seg-btn.is-active {
    background: var(--surface-elevated);
    color: var(--accent-brass);
    border: 1px solid var(--border-accent);
  }

  .profile-note {
    font-size: 10.5px;
    color: var(--text-muted);
    margin-top: auto;
  }

  .accents-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .accent-count {
    padding: 1px 6px;
    border-radius: var(--radius-xs);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    font-size: 11px;
    color: var(--accent-brass);
  }

  .accents-hint {
    font-size: 11.5px;
    color: var(--text-secondary);
    line-height: 1.4;
  }

  .reset-accents-btn {
    margin-top: auto;
    height: 30px;
    padding: 0 10px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-strong);
    background: var(--surface-card);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 11.5px;
    color: var(--text-primary);
    transition: background 150ms var(--ease-studio), border-color 150ms var(--ease-studio);
  }

  .reset-accents-btn:hover:not(:disabled) {
    background: var(--surface-card-hover);
    border-color: var(--border-accent);
  }
</style>
