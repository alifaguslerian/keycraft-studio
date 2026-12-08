<script lang="ts">
  import { KEYBOARD_ROWS } from '../../data/layout65';
  import { studio } from '../../state/studio.svelte';
</script>

<div
  class="hw-layer layer-switches"
  style="--sw-stem: {studio.activeSwitchMeta.stemColor}; --sw-housing: {studio.activeSwitchMeta.housingColor};"
  aria-hidden="true"
>
  <div class="hw-layer-inner">
    {#each KEYBOARD_ROWS as row, rIdx (rIdx)}
      <div class="switch-row">
        {#each row as key (key.code)}
          <div class="switch-cell" style="--w: {key.width}">
            <div class="switch-housing">
              <div class="switch-stem-box"></div>
            </div>
          </div>
        {/each}
      </div>
    {/each}
  </div>

  <div class="layer-callout">
    <span class="callout-line"></span>
    <div class="callout-badge">
      <span class="callout-title">{studio.t.stage.layerSwitches}</span>
      <span class="callout-meta">
        {studio.activeSwitchMeta.name[studio.lang]} · {studio.activeSwitchMeta.actuationForce}g
      </span>
    </div>
  </div>
</div>
