<script lang="ts">
  import { studio } from '../state/studio.svelte';
  import Keyboard25D from './keyboard/Keyboard25D.svelte';
</script>

<main
  class="stage-root"
  class:lamp-off={!studio.deskLampAmbience}
  data-uiux-topic="topic-01 topic-11"
>
  <!-- Directional Warm Tungsten Lamp Pool (top-left studio light) -->
  <div class="studio-lamp-beam" aria-hidden="true"></div>

  <!-- Matte Felt Deskmat with subtle bevel & micro grain -->
  <div class="deskmat">
    <div class="stage-viewport">
      <Keyboard25D />
    </div>

    <!-- Subtle hint pinned to bottom-left corner of deskmat — never collides with cable -->
    <div class="stage-hint mono">
      {#if studio.isExploded}
        <span>{studio.t.stage.explodedHint}</span>
      {:else}
        <span>{studio.t.stage.typingHint}</span>
      {/if}
    </div>
  </div>
</main>

<style>
  .stage-hint {
    position: absolute;
    bottom: 12px;
    left: 18px;
    font-size: 10.5px;
    color: var(--text-secondary);
    opacity: 0.54;
    letter-spacing: 0.025em;
    pointer-events: none;
    z-index: 3;
    white-space: nowrap;
  }
</style>
