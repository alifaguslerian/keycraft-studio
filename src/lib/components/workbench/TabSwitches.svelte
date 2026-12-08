<script lang="ts">
  import { SWITCH_CATALOG, type SwitchId } from '../../data/catalog';
  import { soundEngine } from '../../audio/soundEngine';
  import { studio } from '../../state/studio.svelte';

  function selectSwitch(id: SwitchId): void {
    studio.switchType = id;
    soundEngine.playKeystroke({
      switchType: id,
      plateMaterial: studio.plateMaterial,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
  }
</script>

<div class="switch-grid" role="radiogroup" aria-label={studio.t.workbench.tabSwitches}>
  {#each SWITCH_CATALOG as item (item.id)}
    {@const isActive = studio.switchType === item.id}
    <button
      type="button"
      role="radio"
      aria-checked={isActive}
      class="switch-card"
      class:is-active={isActive}
      onclick={() => selectSwitch(item.id)}
    >
      <div class="card-top">
        <!-- Mini Switch Cross-Section SVG -->
        <div class="switch-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="4" y="6" width="20" height="17" rx="3" fill={item.housingColor} stroke="rgba(255,255,255,0.16)" />
            <rect x="9" y="3" width="10" height="8" rx="1.5" fill={item.stemColor} />
            <path d="M14 5v4M12 7h4" stroke="#161412" stroke-width="1.3" stroke-linecap="round" />
            <rect x="8" y="15" width="12" height="4" rx="1" fill="rgba(255,255,255,0.08)" />
          </svg>
        </div>

        <div class="card-head">
          <span class="card-name">{item.name[studio.lang]}</span>
          <span class="card-type mono">{item.typeTag[studio.lang]}</span>
        </div>

        <span class="price-delta mono">+${item.priceDelta}</span>
      </div>

      <p class="card-desc">{item.description[studio.lang]}</p>

      <div class="card-specs mono">
        <span>{studio.t.workbench.actuationLabel}: <strong>{item.actuationForce}g</strong></span>
        <span>{studio.t.workbench.travelLabel}: <strong>{item.travelMm}</strong></span>
        <span class="sound-tag">{item.soundTag[studio.lang]}</span>
      </div>
    </button>
  {/each}
</div>

<style>
  .switch-grid {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .switch-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 9px 11px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    text-align: left;
    transition:
      background 160ms var(--ease-studio),
      border-color 160ms var(--ease-studio),
      transform 120ms var(--ease-press);
  }

  .switch-card:hover {
    background: var(--surface-card-hover);
    border-color: var(--border-strong);
  }

  .switch-card:active {
    transform: scale(0.99);
  }

  .switch-card.is-active {
    background: rgba(212, 155, 84, 0.085);
    border-color: var(--border-accent);
  }

  .card-top {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .switch-icon {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-xs);
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .card-head {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
  }

  .card-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .card-type {
    font-size: 10px;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .price-delta {
    font-size: 11px;
    font-weight: 600;
    color: var(--accent-brass);
    flex-shrink: 0;
  }

  .card-desc {
    font-size: 11px;
    color: var(--text-secondary);
    line-height: 1.32;
    margin: 4px 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-specs {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding-top: 5px;
    border-top: 1px solid var(--border-subtle);
    font-size: 10px;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .card-specs strong {
    color: var(--text-primary);
    font-weight: 500;
  }

  .sound-tag {
    color: var(--accent-brass);
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
