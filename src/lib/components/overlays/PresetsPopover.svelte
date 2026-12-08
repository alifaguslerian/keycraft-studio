<script lang="ts">
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  let presetName = $state('');
  let justSaved = $state(false);

  function handleSave(e: SubmitEvent): void {
    e.preventDefault();
    studio.savePreset(presetName);
    presetName = '';
    justSaved = true;
    window.setTimeout(() => {
      justSaved = false;
    }, 1400);
  }
</script>

{#if studio.showPresetsPopover}
  <div
    class="pop-backdrop"
    role="presentation"
    onpointerdown={() => (studio.showPresetsPopover = false)}
  ></div>

  <div class="presets-popover" role="dialog" aria-label={studio.t.presets.title}>
    <div class="pop-header">
      <span class="micro-label">{studio.t.presets.title}</span>
      <button
        type="button"
        class="icon-close"
        aria-label={studio.t.summary.close}
        onclick={() => (studio.showPresetsPopover = false)}
      >
        <Icons name="close" size={13} />
      </button>
    </div>

    <form class="save-form" onsubmit={handleSave}>
      <input
        type="text"
        bind:value={presetName}
        placeholder={studio.t.presets.placeholder}
        maxlength="40"
      />
      <button type="submit" class="save-btn">
        {justSaved ? studio.t.presets.savedToast : studio.t.presets.saveBtn}
      </button>
    </form>

    <div class="preset-list">
      {#if studio.savedPresets.length === 0}
        <div class="empty-state">
          <p class="empty-title">{studio.t.presets.emptyTitle}</p>
          <p class="empty-hint">{studio.t.presets.emptyHint}</p>
        </div>
      {:else}
        {#each studio.savedPresets as preset (preset.id)}
          <div class="preset-item">
            <div class="preset-meta">
              <span class="preset-name">{preset.name}</span>
              <span class="preset-sub mono">
                {preset.switchType} · {preset.plateMaterial}
              </span>
            </div>
            <div class="preset-btns">
              <button
                type="button"
                class="load-btn"
                onclick={() => studio.loadPreset(preset)}
              >
                {studio.t.presets.loadBtn}
              </button>
              <button
                type="button"
                class="del-btn"
                title={studio.t.presets.deleteBtn}
                aria-label={studio.t.presets.deleteBtn}
                onclick={() => studio.deletePreset(preset.id)}
              >
                <Icons name="trash" size={13} />
              </button>
            </div>
          </div>
        {/each}
      {/if}
    </div>
  </div>
{/if}

<style>
  .pop-backdrop {
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-popover) - 1);
  }

  .presets-popover {
    position: fixed;
    top: 62px;
    right: 20px;
    width: 312px;
    max-height: 380px;
    display: flex;
    flex-direction: column;
    border-radius: var(--radius-md);
    background: var(--surface-panel-solid);
    border: 1px solid var(--border-strong);
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.65);
    z-index: var(--z-popover);
    overflow: hidden;
  }

  .pop-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .icon-close {
    width: 22px;
    height: 22px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
  }

  .icon-close:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }

  .save-form {
    display: flex;
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .save-form input {
    flex: 1;
    min-width: 0;
    height: 30px;
    padding: 0 9px;
    border-radius: var(--radius-xs);
    background: var(--surface-input);
    border: 1px solid var(--border-strong);
    font-size: 12px;
    color: var(--text-primary);
  }

  .save-form input::placeholder {
    color: var(--text-muted);
  }

  .save-btn {
    height: 30px;
    padding: 0 11px;
    border-radius: var(--radius-xs);
    background: var(--accent-brass);
    color: var(--text-inverse);
    font-size: 11.5px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .save-btn:hover {
    background: var(--accent-brass-hover);
  }

  .preset-list {
    padding: 8px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .empty-state {
    padding: 18px 12px;
    text-align: center;
  }

  .empty-title {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }

  .empty-hint {
    font-size: 11px;
    color: var(--text-muted);
    line-height: 1.4;
  }

  .preset-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
  }

  .preset-meta {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .preset-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .preset-sub {
    font-size: 10px;
    color: var(--text-muted);
  }

  .preset-btns {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .load-btn {
    padding: 4px 8px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border-strong);
    font-size: 11px;
    color: var(--text-primary);
  }

  .load-btn:hover {
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  .del-btn {
    width: 24px;
    height: 24px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
  }

  .del-btn:hover {
    color: var(--status-alert);
    background: rgba(201, 106, 91, 0.12);
  }
</style>
