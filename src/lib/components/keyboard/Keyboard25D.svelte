<script lang="ts">
  import { studio } from '../../state/studio.svelte';
  import CaseLayer from './CaseLayer.svelte';
  import PcbLayer from './PcbLayer.svelte';
  import PlateLayer from './PlateLayer.svelte';
  import SwitchesLayer from './SwitchesLayer.svelte';
  import KeycapsLayer from './KeycapsLayer.svelte';
</script>

<div
  class="keyboard-rig"
  class:is-exploded={studio.isExploded}
  style="--tilt-x: {studio.stageTilt}deg;"
  data-uiux-topic="topic-05 topic-08 topic-10"
>
  <!-- Coiled Aviator Cable anchored directly into the top-left USB-C port of the CNC chassis -->
  <svg
    class="coiled-cable"
    class:is-exploded={studio.isExploded}
    viewBox="0 0 360 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <!-- Realistic soft drop shadow cast onto felt deskmat -->
      <filter id="cableShadow" x="-10%" y="-10%" width="125%" height="145%">
        <feDropShadow dx="2" dy="7" stdDeviation="4.2" flood-color="#050404" flood-opacity="0.72" />
      </filter>

      <!-- Cylindrical 3D shading for each coiled paracord loop -->
      <linearGradient id="coilLoopGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4A453F" />
        <stop offset="22%" stop-color="#6B645B" />
        <stop offset="48%" stop-color="#2D2A27" />
        <stop offset="82%" stop-color="#171514" />
        <stop offset="100%" stop-color="#0E0D0C" />
      </linearGradient>

      <!-- Machined aluminum GX16 Aviator barrel gradient -->
      <linearGradient id="aviatorMetal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6A655E" />
        <stop offset="28%" stop-color="#B7B1A7" />
        <stop offset="56%" stop-color="#625D56" />
        <stop offset="88%" stop-color="#2E2B28" />
        <stop offset="100%" stop-color="#4A453F" />
      </linearGradient>

      <!-- USB-C housing metallic gradient -->
      <linearGradient id="usbcMetal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#262321" />
        <stop offset="35%" stop-color="#58534D" />
        <stop offset="70%" stop-color="#2B2825" />
        <stop offset="100%" stop-color="#171514" />
      </linearGradient>
    </defs>

    <g filter="url(#cableShadow)">
      <!-- Tail cable exiting off upper desk -->
      <path
        d="M 278 36 H 302 C 318 36 326 24 330 0"
        stroke="#1E1C1A"
        stroke-width="7"
        stroke-linecap="round"
      />
      <path
        d="M 278 35 H 302 C 318 35 326 23 330 0"
        stroke="#57514A"
        stroke-opacity="0.45"
        stroke-width="1.6"
        stroke-linecap="round"
      />

      <!-- Lead cable from USB-C plug into coil -->
      <path
        d="M 38 92 V 56 C 38 40 46 36 62 36 H 76"
        stroke="#1F1D1B"
        stroke-width="7.2"
        stroke-linecap="round"
      />
      <path
        d="M 38 92 V 56 C 38 40 46 36 62 36 H 76"
        stroke="#6B635A"
        stroke-opacity="0.42"
        stroke-width="1.7"
        stroke-linecap="round"
      />

      <!-- Coiled Techflex Loops (16 tight shaded cylinders) -->
      {#each Array.from({ length: 16 }) as _, idx (idx)}
        <g transform="translate({74 + idx * 9.5}, 22)">
          <rect
            x="0"
            y="0"
            width="8.4"
            height="27"
            rx="4.2"
            fill="url(#coilLoopGrad)"
            stroke="#0D0C0B"
            stroke-width="0.7"
          />
          <!-- Warm top-left tungsten specular catchlight -->
          <line
            x1="2.4"
            y1="3.5"
            x2="2.4"
            y2="11"
            stroke="#E7D7BE"
            stroke-opacity="0.34"
            stroke-width="1.15"
            stroke-linecap="round"
          />
        </g>
      {/each}

      <!-- GX16 Brushed Metallic Aviator Connector -->
      <g transform="translate(229, 27)">
        <!-- Strain relief boot -->
        <rect x="-4" y="4.5" width="7" height="9" rx="1.5" fill="#1C1A18" stroke="#3D3934" stroke-width="0.7" />
        <!-- Left sleeve -->
        <rect x="3" y="2.5" width="16" height="13" rx="1.8" fill="url(#aviatorMetal)" stroke="#23201D" stroke-width="0.7" />
        <!-- Knurled locking ring -->
        <rect x="19" y="0.5" width="13" height="17" rx="2" fill="url(#aviatorMetal)" stroke="#23201D" stroke-width="0.8" />
        <line x1="22" y1="2" x2="22" y2="16" stroke="#1E1C1A" stroke-opacity="0.6" stroke-width="1" />
        <line x1="25.5" y1="2" x2="25.5" y2="16" stroke="#1E1C1A" stroke-opacity="0.6" stroke-width="1" />
        <line x1="29" y1="2" x2="29" y2="16" stroke="#1E1C1A" stroke-opacity="0.6" stroke-width="1" />
        <!-- Right sleeve -->
        <rect x="32" y="2.5" width="14" height="13" rx="1.8" fill="url(#aviatorMetal)" stroke="#23201D" stroke-width="0.7" />
        <!-- Right strain relief -->
        <rect x="46" y="4.5" width="6" height="9" rx="1.5" fill="#1C1A18" stroke="#3D3934" stroke-width="0.7" />
      </g>

      <!-- USB-C Machined Plug Housing (docks directly into chassis top edge at y=108) -->
      <rect x="33.5" y="74" width="9" height="11" rx="1.8" fill="#1A1816" stroke="#3F3B36" stroke-width="0.8" />
      <rect x="30.5" y="84" width="15" height="24" rx="2.5" fill="url(#usbcMetal)" stroke="#686158" stroke-width="0.9" />
      <!-- Subtle gold accent band on USB-C housing -->
      <rect x="31" y="99" width="14" height="2" fill="#D49B54" fill-opacity="0.65" />
    </g>
  </svg>

  <CaseLayer />
  <PcbLayer />
  <PlateLayer />
  <SwitchesLayer />
  <KeycapsLayer />
</div>
