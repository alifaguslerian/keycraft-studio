<script lang="ts">
  import { KEYBOARD_ROWS } from '../../data/layout65';
  import { studio } from '../../state/studio.svelte';

  const padPositions = KEYBOARD_ROWS.flatMap((row, rowIdx) => {
    let xCursor = 0;
    return row.map((key) => {
      const cx = (xCursor + key.width / 2) * 50;
      const cy = (rowIdx + 0.5) * 50;
      xCursor += key.width;
      return { code: key.code, cx, cy, rowIdx };
    });
  });
</script>

<div class="hw-layer layer-pcb" aria-hidden="true">
  <div class="pcb-board">
    <svg
      viewBox="0 0 800 250"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- Matte dark FR4 solder mask -->
      <rect width="800" height="250" fill="#131615" />

      <!-- Copper bus traces -->
      <g stroke="#B88E4A" stroke-opacity="0.34" stroke-width="1.2" fill="none">
        <path d="M 18 25 H 782 M 18 75 H 782 M 18 125 H 782 M 18 175 H 782 M 18 225 H 782" />
        <path d="M 80 0 V 24 L 96 40 V 230" />
        <path d="M 210 18 L 228 36 V 225" />
        <path d="M 380 18 L 398 36 V 225" />
        <path d="M 555 18 L 572 36 V 225" />
        <path d="M 710 18 L 728 36 V 225" />
      </g>

      <!-- USB-C Daughterboard Port (top-left) -->
      <rect x="34" y="0" width="38" height="14" rx="2" fill="#2A2B2D" stroke="#D49B54" stroke-opacity="0.55" stroke-width="1" />
      <rect x="42" y="2" width="22" height="6" rx="1" fill="#0B0B0B" />

      <!-- MCU Chip -->
      <rect x="364" y="92" width="34" height="34" rx="2" fill="#1D2021" stroke="#6E6860" stroke-width="1" />
      <rect x="370" y="98" width="22" height="22" rx="1" fill="#131516" />

      <!-- 68 Hot-Swap Kailh Sockets & Gold Contact Pads -->
      {#each padPositions as pad (pad.code)}
        <g transform="translate({pad.cx}, {pad.cy})">
          <!-- Center switch stem hole -->
          <circle cx="0" cy="0" r="4.5" fill="#090A0A" stroke="#D49B54" stroke-opacity="0.55" stroke-width="0.9" />
          <!-- Hot-swap gold pads -->
          <rect x="-11" y="-8" width="5.5" height="3.2" rx="0.8" fill="#D49B54" fill-opacity="0.72" />
          <rect x="6" y="-8" width="5.5" height="3.2" rx="0.8" fill="#D49B54" fill-opacity="0.72" />
          <!-- SMD Diode -->
          <rect x="-4" y="8" width="8" height="3" rx="0.6" fill="#2A2724" stroke="#8C7E6E" stroke-width="0.6" />
        </g>
      {/each}

      <!-- Silkscreen Markings -->
      <text
        x="622"
        y="241"
        fill="#D49B54"
        fill-opacity="0.68"
        font-family="JetBrains Mono, monospace"
        font-size="8.5"
        letter-spacing="1.4"
      >
        KEYCRAFT TYPE-65 REV 2.4
      </text>
    </svg>
  </div>

  <div class="layer-callout">
    <span class="callout-line"></span>
    <div class="callout-badge">
      <span class="callout-title">{studio.t.stage.layerPcb}</span>
      <span class="callout-meta">{studio.t.stage.pcbSubtitle}</span>
    </div>
  </div>
</div>
