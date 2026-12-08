<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { soundEngine } from './lib/audio/soundEngine';
  import CenterStage from './lib/components/CenterStage.svelte';
  import { KEY_BY_CODE } from './lib/data/layout65';
  import { studio } from './lib/state/studio.svelte';

  function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (isEditableElement(e.target)) return;

    // Safe Alt+E shortcut for 5-Layer 3D Exploded View (never collides with typing letter 'E')
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyE') {
      e.preventDefault();
      studio.isExploded = !studio.isExploded;
      return;
    }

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

<CenterStage />
