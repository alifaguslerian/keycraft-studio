<script lang="ts">
  import { studio } from '../../state/studio.svelte';
</script>

<div class="hw-layer layer-case" aria-hidden="true">
  <!-- Grounded multi-layer ambient + contact shadow on deskmat -->
  <div class="case-ground-shadow"></div>

  <!-- CNC Machined Chassis -->
  <div class="case-chassis finish-{studio.caseFinish}">
    <!-- Top-left machined USB-C port collar where cable docks -->
    <div class="case-usb-collar"></div>

    <!-- Top chamfer specular highlight rim -->
    <div class="case-top-bevel"></div>

    <!-- Inner recessed switch well + acoustic Poron foam -->
    <div class="case-well"></div>

    <!-- Extruded 3D Front Chin (18px physical metallic wall) -->
    <div class="case-front-chin finish-{studio.caseFinish}"></div>
  </div>

  <div class="layer-callout">
    <span class="callout-line"></span>
    <div class="callout-badge">
      <span class="callout-title">{studio.t.stage.layerCase}</span>
      <span class="callout-meta">{studio.activeCaseMeta.name[studio.lang]}</span>
    </div>
  </div>
</div>
