<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { soundEngine } from './lib/audio/soundEngine';
  import CenterStage from './lib/components/CenterStage.svelte';
  import TopBar from './lib/components/TopBar.svelte';
  import KeyContextMenu from './lib/components/overlays/KeyContextMenu.svelte';
  import PresetsPopover from './lib/components/overlays/PresetsPopover.svelte';
  import SpecInspector from './lib/components/overlays/SpecInspector.svelte';
  import StageAcousticHalo from './lib/components/overlays/StageAcousticHalo.svelte';
  import SummarySheet from './lib/components/overlays/SummarySheet.svelte';
  import BottomDock from './lib/components/workbench/BottomDock.svelte';
  import StudioInspectorRail from './lib/components/workbench/StudioInspectorRail.svelte';
  import { KEY_BY_CODE } from './lib/data/layout65';
  import { studio } from './lib/state/studio.svelte';

  function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
  }

  function handleKeyDown(e: KeyboardEvent): void {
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

    if (isEditableElement(e.target)) return;

    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.code === 'KeyE') {
        e.preventDefault();
        studio.isExploded = !studio.isExploded;
        if (studio.isExploded) studio.showAcousticHud = false;
        return;
      }
      if (e.code === 'KeyA') {
        e.preventDefault();
        if (studio.isExploded) studio.isExploded = false;
        studio.showAcousticHud = !studio.showAcousticHud;
        return;
      }
      if (e.code === 'KeyH') {
        e.preventDefault();
        if (studio.isExploded) studio.isExploded = false;
        studio.isTrayCollapsed = !studio.isTrayCollapsed;
        return;
      }
      if (e.code === 'KeyL') {
        e.preventDefault();
        studio.toggleLang();
        return;
      }
    }

    // Ignore typing sound synthesis when full-screen Spec Modal or Summary Sheet is focused
    if (studio.showSummarySheet || studio.specMode === 'modal') return;

    const keyDef = KEY_BY_CODE[e.code];
    if (!keyDef) return;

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

    if (studio.showAcousticHud && !studio.isExploded) {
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
    studio.stopSoundDemo();
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('blur', handleWindowBlur);
  });
</script>

<div class="studio-shell">
  <!-- Full-Bleed 100vw x 100vh 3D Studio Viewport -->
  <CenterStage />

  <!-- Unified Flagship Studio Chrome -->
  <TopBar />
  <StudioInspectorRail />
  <BottomDock />

  <!-- Interactive Overlays (100% Live & Functional) -->
  <StageAcousticHalo />
  <KeyContextMenu />
  <PresetsPopover />
  <SummarySheet />
  <SpecInspector />
</div>

<style>
  .studio-shell {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: var(--bg-desk-base);
  }
</style>
