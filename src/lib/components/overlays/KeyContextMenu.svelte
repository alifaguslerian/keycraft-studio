<script lang="ts">
  import { KEY_ACCENT_SWATCHES } from '../../data/catalog';
  import { KEY_BY_CODE } from '../../data/layout65';
  import { soundEngine } from '../../audio/soundEngine';
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  const targetKey = $derived(
    studio.contextMenu.keyCode ? KEY_BY_CODE[studio.contextMenu.keyCode] ?? null : null
  );

  const activeAccentHex = $derived(
    studio.contextMenu.keyCode ? studio.customKeyAccents[studio.contextMenu.keyCode] ?? null : null
  );

  function testKeySound(): void {
    if (!targetKey) return;
    studio.pressKey(targetKey.code, targetKey.label || targetKey.code);
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: studio.plateMaterial,
      stabilized: targetKey.stabilized,
      stabilizerBoost: studio.stabilizerBoost,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
    window.setTimeout(() => {
      studio.releaseKey(targetKey.code);
      soundEngine.playKeystroke({
        switchType: studio.switchType,
        plateMaterial: studio.plateMaterial,
        stabilized: targetKey.stabilized,
        stabilizerBoost: studio.stabilizerBoost,
        volume: studio.volume,
        isMuted: studio.isMuted,
        phase: 'up'
      });
    }, 90);
  }
</script>

{#if studio.contextMenu.open && targetKey}
  <div
    class="ctx-backdrop"
    role="presentation"
    onpointerdown={() => studio.closeContextMenu()}
  ></div>

  <div
    class="context-menu"
    role="menu"
    style="transform: translate3d({studio.contextMenu.x}px, {studio.contextMenu.y}px, 0);"
  >
    <div class="ctx-header">
      <div class="ctx-key-meta mono">
        <span class="ctx-legend">{targetKey.label || targetKey.code}</span>
        <span class="ctx-dot">•</span>
        <span class="ctx-code">{targetKey.code}</span>
      </div>
      <span class="ctx-tag mono">
        {targetKey.stabilized ? studio.t.contextMenu.stabilizedTag : studio.t.contextMenu.standardTag}
      </span>
    </div>

    <div class="ctx-section">
      <span class="micro-label">{studio.t.contextMenu.accentTitle}</span>
      <div class="swatch-row">
        {#each KEY_ACCENT_SWATCHES as sw (sw.id)}
          <button
            type="button"
            class="swatch-dot"
            class:is-active={activeAccentHex?.toLowerCase() === sw.hex.toLowerCase()}
            style="background: {sw.hex};"
            title={sw.name[studio.lang]}
            aria-label={sw.name[studio.lang]}
            onclick={() => studio.setCustomKeyAccent(targetKey.code, sw.hex)}
          ></button>
        {/each}
      </div>
    </div>

    <div class="ctx-actions">
      <button type="button" class="ctx-btn" onclick={testKeySound}>
        <Icons name="play" size={12} />
        <span>{studio.t.contextMenu.testAcoustic}</span>
      </button>

      <button
        type="button"
        class="ctx-btn"
        disabled={!activeAccentHex}
        onclick={() => studio.resetKeyAccent(targetKey.code)}
      >
        <Icons name="rotate-ccw" size={12} />
        <span>{studio.t.contextMenu.resetKey}</span>
      </button>
    </div>

    <div class="ctx-switch-info">
      <span class="micro-label">{studio.t.contextMenu.mountedSwitch}</span>
      <div class="ctx-switch-row">
        <span class="stem-dot" style="background: {studio.activeSwitchMeta.stemColor};"></span>
        <span class="ctx-switch-name">{studio.activeSwitchMeta.name[studio.lang]}</span>
        <span class="ctx-switch-force mono">{studio.activeSwitchMeta.actuationForce}g</span>
      </div>
    </div>
  </div>
{/if}

<style>
  .ctx-backdrop {
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-context) - 1);
  }

  .context-menu {
    position: fixed;
    top: 0;
    left: 0;
    width: 248px;
    border-radius: var(--radius-md);
    background: var(--surface-panel-solid);
    border: 1px solid var(--border-strong);
    box-shadow: 0 18px 42px rgba(0, 0, 0, 0.65);
    z-index: var(--z-context);
    overflow: hidden;
  }

  .ctx-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border-bottom: 1px solid var(--border-subtle);
    background: rgba(255, 255, 255, 0.02);
  }

  .ctx-key-meta {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    min-width: 0;
    overflow: hidden;
  }

  .ctx-legend {
    color: var(--accent-brass);
    font-weight: 600;
  }

  .ctx-dot {
    color: var(--text-muted);
  }

  .ctx-code {
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ctx-tag {
    font-size: 9.5px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .ctx-section {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .swatch-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .swatch-dot {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.22);
    transition: transform 130ms var(--ease-studio), border-color 130ms var(--ease-studio);
  }

  .swatch-dot:hover {
    transform: scale(1.1);
  }

  .swatch-dot.is-active {
    border-color: var(--text-primary);
    box-shadow: 0 0 0 2px var(--accent-brass);
  }

  .ctx-actions {
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .ctx-btn {
    width: 100%;
    padding: 7px 8px;
    border-radius: var(--radius-xs);
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--text-primary);
    transition: background 140ms var(--ease-studio);
  }

  .ctx-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.06);
  }

  .ctx-switch-info {
    padding: 9px 12px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .ctx-switch-row {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
  }

  .stem-dot {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    flex-shrink: 0;
  }

  .ctx-switch-name {
    color: var(--text-primary);
    flex: 1;
  }

  .ctx-switch-force {
    font-size: 11px;
    color: var(--accent-brass);
  }
</style>
