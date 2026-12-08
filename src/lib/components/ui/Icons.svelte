<script lang="ts">
  export type IconName =
    | 'layers'
    | 'waveform'
    | 'bookmark'
    | 'help'
    | 'chevron-down'
    | 'chevron-up'
    | 'rotate-ccw'
    | 'volume-on'
    | 'volume-off'
    | 'close'
    | 'check'
    | 'copy'
    | 'trash'
    | 'drag'
    | 'play'
    | 'arrow-left'
    | 'arrow-right'
    | 'grid'
    | 'crosshair'
    | 'panel-right';

  interface Props {
    name: IconName;
    size?: number;
  }

  let { name, size = 14 }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 16 16"
  fill="none"
  stroke="currentColor"
  stroke-width="1.35"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'layers'}
    <path d="M8 2.2L13.8 5.2L8 8.2L2.2 5.2L8 2.2Z" />
    <path d="M2.2 8.2L8 11.2L13.8 8.2" />
    <path d="M2.2 11.1L8 14.1L13.8 11.1" />
  {:else if name === 'waveform'}
    <path d="M2 8h1.5M5 5.2v5.6M8 2.6v10.8M11 4.6v6.8M13.5 8H14" />
  {:else if name === 'bookmark'}
    <path d="M4 2.5h8a.8.8 0 0 1 .8.8v10.2L8 10.6l-4.8 2.9V3.3a.8.8 0 0 1 .8-.8Z" />
  {:else if name === 'help'}
    <path d="M6.2 5.8a2 2 0 0 1 3.7.8c0 1.4-1.9 1.6-1.9 2.9" />
    <circle cx="8" cy="12.1" r="0.6" fill="currentColor" stroke="none" />
  {:else if name === 'chevron-down'}
    <path d="M4 6l4 4 4-4" />
  {:else if name === 'chevron-up'}
    <path d="M4 10l4-4 4 4" />
  {:else if name === 'rotate-ccw'}
    <path d="M3 7.5a5 5 0 1 1 1.4 3.5" />
    <path d="M3 4v3.5h3.5" />
  {:else if name === 'volume-on'}
    <path d="M2.5 6.2h2.4L8.2 3.5v9L4.9 9.8H2.5V6.2Z" />
    <path d="M10.8 5.6a3.2 3.2 0 0 1 0 4.8" />
    <path d="M12.6 3.8a5.6 5.6 0 0 1 0 8.4" />
  {:else if name === 'volume-off'}
    <path d="M2.5 6.2h2.4L8.2 3.5v9L4.9 9.8H2.5V6.2Z" />
    <path d="M10.6 6.2l3.4 3.6M14 6.2l-3.4 3.6" />
  {:else if name === 'close'}
    <path d="M4 4l8 8M12 4l-8 8" />
  {:else if name === 'check'}
    <path d="M3.2 8.4l3.1 3.1 6.5-6.8" />
  {:else if name === 'copy'}
    <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.2" />
    <path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7" />
  {:else if name === 'trash'}
    <path d="M3 4.5h10M6 4.5V3.2h4v1.3M4.5 4.5l.6 8.3h5.8l.6-8.3" />
  {:else if name === 'drag'}
    <circle cx="5.5" cy="4.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="4.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="5.5" cy="8" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="8" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="5.5" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
  {:else if name === 'play'}
    <path d="M4.8 3.2L12.6 8l-7.8 4.8V3.2Z" fill="currentColor" stroke="none" />
  {:else if name === 'arrow-left'}
    <path d="M12.5 8H3.5M7 4.5L3.5 8 7 11.5" />
  {:else if name === 'arrow-right'}
    <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
  {:else if name === 'grid'}
    <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="0.8" />
    <rect x="9" y="2.5" width="4.5" height="4.5" rx="0.8" />
    <rect x="2.5" y="9" width="4.5" height="4.5" rx="0.8" />
    <rect x="9" y="9" width="4.5" height="4.5" rx="0.8" />
  {:else if name === 'crosshair'}
    <circle cx="8" cy="8" r="4.5" />
    <path d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2" />
  {:else if name === 'panel-right'}
    <rect x="2" y="2.8" width="12" height="10.4" rx="1.6" />
    <path d="M10 2.8v10.4" />
  {/if}
</svg>
