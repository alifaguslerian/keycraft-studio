<script lang="ts">
  import { KEY_ACCENT_SWATCHES } from '../../data/catalog';
  import { KEYBOARD_ROWS, type KeyDef } from '../../data/layout65';
  import { soundEngine } from '../../audio/soundEngine';
  import { studio } from '../../state/studio.svelte';

  function getKeyColors(key: KeyDef): { bg: string; fg: string; isCustom: boolean } {
    const customHex = studio.customKeyAccents[key.code];
    if (customHex) {
      const matched = KEY_ACCENT_SWATCHES.find((s) => s.hex.toLowerCase() === customHex.toLowerCase());
      return {
        bg: customHex,
        fg: matched ? matched.textColor : '#141210',
        isCustom: true
      };
    }

    const theme = studio.activeThemeMeta;
    if (key.role === 'accent') {
      return { bg: theme.accentBg, fg: theme.accentText, isCustom: false };
    }
    if (key.role === 'mod') {
      return { bg: theme.modBg, fg: theme.modText, isCustom: false };
    }
    return { bg: theme.alphaBg, fg: theme.alphaText, isCustom: false };
  }

  function getPrimaryLegend(key: KeyDef): string {
    if (studio.legendStyle === 'blank') return '';
    if (studio.legendStyle === 'minimal') {
      return key.minimalLabel ?? key.label;
    }
    return key.label;
  }

  function getSubLegend(key: KeyDef): string {
    if (studio.legendStyle !== 'classic') return '';
    return key.subLabel ?? '';
  }

  function handlePointerDown(e: PointerEvent, key: KeyDef): void {
    if (e.button !== 0) return;
    studio.closeContextMenu();
    studio.pressKey(key.code, key.label || key.code);
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: studio.plateMaterial,
      stabilized: key.stabilized,
      stabilizerBoost: studio.stabilizerBoost,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
  }

  function handlePointerUp(key: KeyDef): void {
    if (!studio.activeKeys[key.code]) return;
    studio.releaseKey(key.code);
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: studio.plateMaterial,
      stabilized: key.stabilized,
      stabilizerBoost: studio.stabilizerBoost,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'up'
    });
  }

  function handleContextMenu(e: MouseEvent, key: KeyDef): void {
    e.preventDefault();
    studio.openContextMenu(e.clientX, e.clientY, key.code);
  }
</script>

<div class="hw-layer layer-keycaps">
  <div class="hw-layer-inner" role="group" aria-label="TYPE-65 68-Key Mechanical Keyboard">
    {#each KEYBOARD_ROWS as row, rIdx (rIdx)}
      <div class="key-row">
        {#each row as key (key.code)}
          {@const colors = getKeyColors(key)}
          {@const primary = getPrimaryLegend(key)}
          {@const sub = getSubLegend(key)}
          {@const isPressed = Boolean(studio.activeKeys[key.code])}
          <div class="key-slot" style="--w: {key.width}">
            <button
              type="button"
              class="keycap"
              class:is-pressed={isPressed}
              style="--cap-bg: {colors.bg}; --cap-fg: {colors.fg};"
              aria-label={key.label || key.code}
              onpointerdown={(e) => handlePointerDown(e, key)}
              onpointerup={() => handlePointerUp(key)}
              onpointerleave={() => handlePointerUp(key)}
              oncontextmenu={(e) => handleContextMenu(e, key)}
            >
              <span class="keycap-dish">
                {#if sub}
                  <span class="keycap-sub">{sub}</span>
                {:else}
                  <span class="keycap-sub"></span>
                {/if}

                {#if primary}
                  <span class="keycap-main" class:is-mod={key.role === 'mod' || primary.length > 2}>
                    {primary}
                  </span>
                {/if}

                {#if key.code === 'KeyF' || key.code === 'KeyJ'}
                  <span class="keycap-homing" aria-hidden="true"></span>
                {/if}
              </span>

              {#if colors.isCustom}
                <span class="keycap-custom-mark" aria-hidden="true"></span>
              {/if}
            </button>
          </div>
        {/each}
      </div>
    {/each}
  </div>

  <div class="layer-callout">
    <span class="callout-line"></span>
    <div class="callout-badge">
      <span class="callout-title">{studio.t.stage.layerKeycaps}</span>
      <span class="callout-meta">{studio.activeThemeMeta.name[studio.lang]}</span>
    </div>
  </div>
</div>
