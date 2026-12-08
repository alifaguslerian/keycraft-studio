<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { KEY_BY_CODE } from './lib/data/layout65';
  import { soundEngine } from './lib/audio/soundEngine';
  import { studio } from './lib/state/studio.svelte';
  import TopBar from './lib/components/TopBar.svelte';
  import CenterStage from './lib/components/CenterStage.svelte';
  import BottomWorkbench from './lib/components/workbench/BottomWorkbench.svelte';
  import AcousticHud from './lib/components/overlays/AcousticHud.svelte';
  import KeyContextMenu from './lib/components/overlays/KeyContextMenu.svelte';
  import PresetsPopover from './lib/components/overlays/PresetsPopover.svelte';
  import SummarySheet from './lib/components/overlays/SummarySheet.svelte';
  import SpecInspector from './lib/components/overlays/SpecInspector.svelte';

  function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
  }

  function handleKeyDown(e: KeyboardEvent): void {
    // Always allow Escape to close overlays
    if (e.key === 'Escape') {
      if (
        studio.contextMenu.open ||
        studio.showPresetsPopover ||
        studio.showSummarySheet ||
        studio.specMode !== 'closed'
      ) {
        e.preventDefault();
        studio.closeAllOverlays();
        return;
      }
    }

    // Pause global typing & studio hotkeys while typing inside inputs
    if (isEditableElement(e.target)) return;

    // Safe Alt-modified studio shortcuts (prevents single-letter E/A/H collisions while typing)
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const code = e.code;
      if (code === 'KeyE') {
        e.preventDefault();
        studio.isExploded = !studio.isExploded;
        return;
      }
      if (code === 'KeyA') {
        e.preventDefault();
        studio.showAcousticHud = !studio.showAcousticHud;
        return;
      }
      if (code === 'KeyH') {
        e.preventDefault();
        studio.isTrayCollapsed = !studio.isTrayCollapsed;
        return;
      }
      if (code === 'KeyL') {
        e.preventDefault();
        studio.toggleLang();
        return;
      }
      if (code === 'Slash') {
        e.preventDefault();
        if (studio.specMode === 'closed') studio.openSpecModal();
        else studio.exitSpec();
        return;
      }
    }

    if (e.key === 'F1') {
      e.preventDefault();
      if (studio.specMode === 'closed') studio.openSpecModal();
      else studio.exitSpec();
      return;
    }

    // Do not actuate keyboard while spotlight arrow navigation or modal is open
    if (studio.specMode === 'modal') return;

    // Physical keyboard 68-key mechanical trigger
    const keyDef = KEY_BY_CODE[e.code];
    if (!keyDef) return;

    // Prevent Space / Tab / Arrows from scrolling or losing focus unexpectedly
    if (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow')) {
      e.preventDefault();
    }

    if (e.repeat) return;

    studio.pressKey(keyDef.code, keyDef.label || keyDef.code);
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: studio.plateMaterial,
      stabilized: keyDef.stabilized,
      stabilizerBoost: studio.stabilizerBoost,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });

    // Feed mini typing test when Sound Lab tab is active and tray is open
    if (studio.activeTab === 'sound-lab' && !studio.isTrayCollapsed && studio.specMode === 'closed') {
      if (e.key === 'Backspace') {
        studio.handleTypingTestBackspace();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        studio.handleTypingTestChar(e.key);
      }
    }
  }

  function handleKeyUp(e: KeyboardEvent): void {
    const keyDef = KEY_BY_CODE[e.code];
    if (!keyDef) return;
    if (!studio.activeKeys[keyDef.code]) return;

    studio.releaseKey(keyDef.code);
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: studio.plateMaterial,
      stabilized: keyDef.stabilized,
      stabilizerBoost: studio.stabilizerBoost,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'up'
    });
  }

  function handleWindowBlur(): void {
    studio.releaseAllKeys();
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
  });

  onDestroy(() => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('blur', handleWindowBlur);
  });
</script>

<div class="studio-shell">
  <TopBar />
  <CenterStage />
  <BottomWorkbench />

  <!-- Floating / Overlay Windows -->
  <AcousticHud />
  <KeyContextMenu />
  <PresetsPopover />
  <SummarySheet />
  <SpecInspector />
</div>

<style>
  .studio-shell {
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--bg-desk-base);
  }
</style>
