<script lang="ts">
  import { studio, type WorkbenchTab } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';
  import TabSwitches from './TabSwitches.svelte';
  import TabKeycaps from './TabKeycaps.svelte';
  import TabPlateCase from './TabPlateCase.svelte';
  import TabSoundLab from './TabSoundLab.svelte';

  const tabs = $derived<{ id: WorkbenchTab; label: string }[]>([
    { id: 'switches', label: studio.t.workbench.tabSwitches },
    { id: 'keycaps', label: studio.t.workbench.tabKeycaps },
    { id: 'plate-case', label: studio.t.workbench.tabPlateCase },
    { id: 'sound-lab', label: studio.t.workbench.tabSoundLab }
  ]);

  function selectTab(id: WorkbenchTab): void {
    studio.activeTab = id;
    if (studio.isTrayCollapsed) {
      studio.isTrayCollapsed = false;
    }
  }
</script>

<section
  class="workbench-tray"
  class:is-collapsed={studio.isTrayCollapsed}
  aria-label="Studio Workbench"
  data-uiux-topic="topic-02 topic-11"
>
  <div class="tray-header">
    <div class="tab-list" role="tablist" aria-label="Assembly steps">
      {#each tabs as tab (tab.id)}
        <button
          type="button"
          role="tab"
          aria-selected={studio.activeTab === tab.id && !studio.isTrayCollapsed}
          class="tab-btn mono"
          class:is-active={studio.activeTab === tab.id && !studio.isTrayCollapsed}
          onclick={() => selectTab(tab.id)}
        >
          {tab.label}
        </button>
      {/each}
    </div>

    <div class="tray-actions">
      <button
        type="button"
        class="tray-action-btn"
        onclick={() => studio.resetBuild()}
      >
        <Icons name="rotate-ccw" size={13} />
        <span>{studio.t.workbench.resetBuild}</span>
      </button>

      <button
        type="button"
        class="tray-action-btn"
        onclick={() => (studio.isTrayCollapsed = !studio.isTrayCollapsed)}
        title="Alt+H"
      >
        <span>{studio.isTrayCollapsed ? studio.t.workbench.expand : studio.t.workbench.collapse}</span>
        <span class="kbd-badge">Alt+H</span>
        <Icons name={studio.isTrayCollapsed ? 'chevron-up' : 'chevron-down'} size={13} />
      </button>
    </div>
  </div>

  {#if !studio.isTrayCollapsed}
    <div class="tray-body" data-uiux-topic="topic-09">
      {#if studio.activeTab === 'switches'}
        <TabSwitches />
      {:else if studio.activeTab === 'keycaps'}
        <TabKeycaps />
      {:else if studio.activeTab === 'plate-case'}
        <TabPlateCase />
      {:else}
        <TabSoundLab />
      {/if}
    </div>
  {/if}
</section>

<style>
  .workbench-tray {
    flex-shrink: 0;
    width: 100%;
    background: var(--surface-panel);
    border-top: 1px solid var(--border-subtle);
    z-index: var(--z-tray);
    display: flex;
    flex-direction: column;
  }

  .tray-header {
    height: var(--tray-collapsed-height);
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border-subtle);
    background: rgba(255, 255, 255, 0.015);
  }

  .workbench-tray.is-collapsed .tray-header {
    border-bottom-color: transparent;
  }

  .tab-list {
    display: flex;
    align-items: center;
    gap: 4px;
    height: 100%;
  }

  .tab-btn {
    position: relative;
    height: 100%;
    padding: 0 12px;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--text-muted);
    transition: color 150ms var(--ease-studio);
  }

  .tab-btn:hover {
    color: var(--text-secondary);
  }

  .tab-btn.is-active {
    color: var(--text-primary);
  }

  .tab-btn.is-active::after {
    content: '';
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 0;
    height: 2px;
    background: var(--accent-brass);
  }

  .tray-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .tray-action-btn {
    height: 26px;
    padding: 0 8px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    color: var(--text-secondary);
    transition: background 140ms var(--ease-studio), color 140ms var(--ease-studio);
  }

  .tray-action-btn:hover {
    background: rgba(255, 255, 255, 0.06);
    color: var(--text-primary);
  }

  .tray-body {
    height: calc(var(--tray-height) - var(--tray-collapsed-height));
    padding: 10px 16px;
    display: flex;
    align-items: stretch;
    overflow: hidden;
  }
</style>
