<script lang="ts">
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  const phraseChars = $derived(studio.t.workbench.typingPhrase.split(''));

  const accuracy = $derived.by(() => {
    if (studio.typingInput.length === 0) return 100;
    let correct = 0;
    for (let i = 0; i < studio.typingInput.length; i++) {
      if (studio.typingInput[i].toLowerCase() === phraseChars[i]?.toLowerCase()) {
        correct++;
      }
    }
    return Math.round((correct / studio.typingInput.length) * 100);
  });
</script>

<div class="soundlab-layout">
  <!-- Sliders Column -->
  <div class="col-sliders">
    <label class="slider-row">
      <div class="slider-head">
        <span class="micro-label">{studio.t.workbench.volumeLabel}</span>
        <span class="slider-val mono">{Math.round(studio.volume * 100)}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={Math.round(studio.volume * 100)}
        oninput={(e) => {
          studio.volume = Number(e.currentTarget.value) / 100;
          if (studio.volume > 0 && studio.isMuted) studio.isMuted = false;
        }}
      />
    </label>

    <label class="slider-row">
      <div class="slider-head">
        <span class="micro-label">{studio.t.workbench.tiltLabel}</span>
        <span class="slider-val mono">{studio.stageTilt}°</span>
      </div>
      <input
        type="range"
        min="0"
        max="30"
        value={studio.stageTilt}
        oninput={(e) => (studio.stageTilt = Number(e.currentTarget.value))}
      />
    </label>
  </div>

  <!-- Toggles Column -->
  <div class="col-toggles">
    <button
      type="button"
      role="switch"
      aria-checked={studio.stabilizerBoost}
      class="toggle-card"
      onclick={() => (studio.stabilizerBoost = !studio.stabilizerBoost)}
    >
      <span class="toggle-label">{studio.t.workbench.stabilizerBoost}</span>
      <span class="toggle-track" class:is-on={studio.stabilizerBoost}>
        <span class="toggle-thumb"></span>
      </span>
    </button>

    <button
      type="button"
      role="switch"
      aria-checked={studio.deskLampAmbience}
      class="toggle-card"
      onclick={() => (studio.deskLampAmbience = !studio.deskLampAmbience)}
    >
      <span class="toggle-label">{studio.t.workbench.deskLamp}</span>
      <span class="toggle-track" class:is-on={studio.deskLampAmbience}>
        <span class="toggle-thumb"></span>
      </span>
    </button>
  </div>

  <!-- Interactive Typing Test Strip -->
  <div class="col-typing">
    <div class="typing-header">
      <span class="micro-label">{studio.t.workbench.typingTestLabel}</span>
      <div class="typing-metrics mono">
        <span>{studio.t.workbench.wpmLabel}: <strong>{studio.typingWpm}</strong></span>
        <span>{studio.t.workbench.accuracyLabel}: <strong>{accuracy}%</strong></span>
        <button
          type="button"
          class="mini-reset"
          onclick={() => studio.resetTypingTest()}
          title={studio.t.workbench.typingTestReset}
        >
          <Icons name="rotate-ccw" size={11} />
          <span>{studio.t.workbench.typingTestReset}</span>
        </button>
      </div>
    </div>

    <div class="typing-strip mono" aria-live="polite">
      {#each phraseChars as ch, idx (idx)}
        {@const typed = studio.typingInput[idx]}
        {@const isCurrent = idx === studio.typingInput.length}
        {@const isCorrect = typed !== undefined && typed.toLowerCase() === ch.toLowerCase()}
        {@const isWrong = typed !== undefined && typed.toLowerCase() !== ch.toLowerCase()}
        <span
          class="char"
          class:is-current={isCurrent}
          class:is-correct={isCorrect}
          class:is-wrong={isWrong}
        >
          {ch}
        </span>
      {/each}
    </div>
  </div>
</div>

<style>
  .soundlab-layout {
    width: 100%;
    display: grid;
    grid-template-columns: 1.15fr 1fr 1.65fr;
    gap: 18px;
    align-items: center;
  }

  .col-sliders,
  .col-toggles,
  .col-typing {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .col-toggles,
  .col-typing {
    padding-left: 18px;
    border-left: 1px solid var(--border-subtle);
  }

  .slider-row {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .slider-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .slider-val {
    font-size: 11px;
    color: var(--accent-brass);
    font-weight: 600;
  }

  input[type='range'] {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: var(--surface-elevated);
    outline: none;
    cursor: pointer;
  }

  input[type='range']::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: var(--accent-brass);
    border: 2px solid #141210;
    cursor: pointer;
  }

  .toggle-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    transition: border-color 150ms var(--ease-studio), background 150ms var(--ease-studio);
  }

  .toggle-card:hover {
    background: var(--surface-card-hover);
    border-color: var(--border-strong);
  }

  .toggle-label {
    font-size: 12px;
    color: var(--text-primary);
    text-align: left;
  }

  .toggle-track {
    position: relative;
    width: 32px;
    height: 18px;
    border-radius: var(--radius-pill);
    background: var(--surface-input);
    border: 1px solid var(--border-strong);
    flex-shrink: 0;
    transition: background 180ms var(--ease-studio), border-color 180ms var(--ease-studio);
  }

  .toggle-track.is-on {
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
  }

  .toggle-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--text-muted);
    transition: transform 180ms var(--ease-studio), background 180ms var(--ease-studio);
  }

  .toggle-track.is-on .toggle-thumb {
    transform: translateX(14px);
    background: var(--accent-brass);
  }

  .typing-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .typing-metrics {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 10.5px;
    color: var(--text-muted);
  }

  .typing-metrics strong {
    color: var(--accent-brass);
    font-weight: 600;
  }

  .mini-reset {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border-subtle);
    font-size: 10px;
    color: var(--text-secondary);
  }

  .mini-reset:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .typing-strip {
    padding: 12px 14px;
    border-radius: var(--radius-sm);
    background: var(--surface-input);
    border: 1px solid var(--border-subtle);
    font-size: 13px;
    line-height: 1.65;
    letter-spacing: 0.02em;
    color: var(--text-muted);
    white-space: pre-wrap;
    word-break: break-word;
  }

  .char.is-current {
    color: var(--text-primary);
    border-bottom: 1.5px solid var(--accent-brass);
  }

  .char.is-correct {
    color: var(--text-primary);
  }

  .char.is-wrong {
    color: var(--status-alert);
    background: rgba(201, 106, 91, 0.16);
    border-radius: 2px;
  }
</style>
