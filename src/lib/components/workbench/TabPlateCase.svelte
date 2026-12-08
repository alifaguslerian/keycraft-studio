<script lang="ts">
  import { CASE_FINISHES, PLATE_CATALOG, type PlateId } from '../../data/catalog';
  import { soundEngine } from '../../audio/soundEngine';
  import { studio } from '../../state/studio.svelte';

  function selectPlate(id: PlateId): void {
    studio.plateMaterial = id;
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: id,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
  }
</script>

<div class="plate-case-layout">
  <!-- Plate Material -->
  <div class="col-section">
    <span class="micro-label">{studio.t.workbench.plateSection}</span>
    <div class="plate-grid" role="radiogroup" aria-label={studio.t.workbench.plateSection}>
      {#each PLATE_CATALOG as plate (plate.id)}
        {@const isActive = studio.plateMaterial === plate.id}
        <button
          type="button"
          role="radio"
          aria-checked={isActive}
          class="material-card"
          class:is-active={isActive}
          onclick={() => selectPlate(plate.id)}
        >
          <div class="mat-head">
            <span class="mat-swatch" style="background: {plate.swatchColor};"></span>
            <span class="mat-name">{plate.name[studio.lang]}</span>
            <span class="mat-price mono">
              {plate.priceDelta === 0 ? studio.t.workbench.included : `+$${plate.priceDelta}`}
            </span>
          </div>
          <span class="mat-tag mono">{plate.acousticTag[studio.lang]}</span>
        </button>
      {/each}
    </div>
  </div>

  <!-- Case Finish -->
  <div class="col-section col-border">
    <span class="micro-label">{studio.t.workbench.caseSection}</span>
    <div class="case-grid" role="radiogroup" aria-label={studio.t.workbench.caseSection}>
      {#each CASE_FINISHES as finish (finish.id)}
        {@const isActive = studio.caseFinish === finish.id}
        <button
          type="button"
          role="radio"
          aria-checked={isActive}
          class="material-card"
          class:is-active={isActive}
          onclick={() => (studio.caseFinish = finish.id)}
        >
          <div class="mat-head">
            <span class="mat-swatch is-round" style="background: {finish.swatchColor};"></span>
            <span class="mat-name">{finish.name[studio.lang]}</span>
            <span class="mat-price mono">
              {finish.priceDelta === 0 ? studio.t.workbench.included : `+$${finish.priceDelta}`}
            </span>
          </div>
          <span class="mat-tag mono">{finish.finishTag[studio.lang]}</span>
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .plate-case-layout {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
  }

  .col-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .col-border {
    padding-left: 18px;
    border-left: 1px solid var(--border-subtle);
  }

  .plate-grid,
  .case-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    flex: 1;
  }

  .material-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 5px;
    padding: 9px 11px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    text-align: left;
    transition: background 150ms var(--ease-studio), border-color 150ms var(--ease-studio);
  }

  .material-card:hover {
    background: var(--surface-card-hover);
    border-color: var(--border-strong);
  }

  .material-card.is-active {
    background: rgba(212, 155, 84, 0.085);
    border-color: var(--border-accent);
  }

  .mat-head {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .mat-swatch {
    width: 14px;
    height: 14px;
    border-radius: 3px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    flex-shrink: 0;
  }

  .mat-swatch.is-round {
    border-radius: 50%;
  }

  .mat-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-primary);
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mat-price {
    font-size: 10.5px;
    color: var(--accent-brass);
    flex-shrink: 0;
  }

  .mat-tag {
    font-size: 10px;
    color: var(--text-muted);
    padding-left: 22px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
