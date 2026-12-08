<script lang="ts">
  import { KEYBOARD_ROWS } from '../../data/layout65';
  import { studio } from '../../state/studio.svelte';
</script>

<div class="hw-layer layer-plate" aria-hidden="true">
  <div class="plate-sheet plate-{studio.plateMaterial}">
    {#each KEYBOARD_ROWS as row, rIdx (rIdx)}
      <div class="plate-row">
        {#each row as key (key.code)}
          <div class="plate-cell" style="--w: {key.width}">
            <div class="plate-cutout"></div>
          </div>
        {/each}
      </div>
    {/each}
  </div>

  <div class="layer-callout">
    <span class="callout-line"></span>
    <div class="callout-badge">
      <span class="callout-title">{studio.t.stage.layerPlate}</span>
      <span class="callout-meta">{studio.activePlateMeta.name[studio.lang]}</span>
    </div>
  </div>
</div>
