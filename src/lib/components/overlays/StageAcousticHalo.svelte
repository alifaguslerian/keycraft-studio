<script lang="ts">
  import { onDestroy } from 'svelte';
  import { soundEngine } from '../../audio/soundEngine';
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  let haloCanvas = $state<HTMLCanvasElement | null>(null);
  let peakDb = $state(-60);
  let rafId: number | null = null;

  const isVisible = $derived(studio.showAcousticHud && !studio.isExploded);
  const railOpenDesktop = $derived(!studio.isTrayCollapsed && !studio.isExploded);
  const phraseChars = $derived(studio.t.workbench.typingPhrase.split(''));

  $effect(() => {
    const muted = studio.isMuted;
    const _lastStroke = studio.lastKeystroke;
    const demoPlaying = studio.isPlayingDemo;

    if (!isVisible || !haloCanvas) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      return;
    }

    const canvas = haloCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = 360;
    const h = 76;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const freqData = new Uint8Array(64);
    const barCount = 44;

    const draw = () => {
      rafId = null;
      const analyser = soundEngine.getAnalyser();
      const activeAudio = !muted && (demoPlaying || soundEngine.isSignalActive());
      const nextDb = activeAudio ? soundEngine.getLivePeakDb() : -60;
      if (nextDb !== peakDb) peakDb = nextDb;

      ctx.clearRect(0, 0, w, h);

      if (analyser && activeAudio) {
        analyser.getByteFrequencyData(freqData);
      }

      const centerY = h * 0.54;
      const barSpacing = w / barCount;

      for (let i = 0; i < barCount; i++) {
        const distFromCenter = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const envelope = Math.pow(Math.cos(distFromCenter * Math.PI * 0.48), 1.35);
        const binIdx = Math.min(48, Math.floor(distFromCenter * 34) + 1);
        const rawVal = analyser && activeAudio ? freqData[binIdx] / 255 : 0;

        const barHalfH = Math.max(2.2, (rawVal * 28 + 3.5) * envelope);
        const bx = i * barSpacing + barSpacing * 0.35;

        const alpha = 0.24 + rawVal * 0.72 * envelope;
        ctx.fillStyle = `rgba(218, 168, 96, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(bx, centerY - barHalfH, 2.4, barHalfH * 2, 1.2);
        ctx.fill();
      }

      if (activeAudio) {
        rafId = requestAnimationFrame(draw);
      }
    };

    void _lastStroke;
    if (rafId !== null) cancelAnimationFrame(rafId);
    draw();

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  });

  onDestroy(() => {
    if (rafId !== null) cancelAnimationFrame(rafId);
  });
</script>

{#if isVisible}
  <section
    class="acoustic-halo"
    class:is-rail-open={railOpenDesktop}
    aria-label={studio.t.hud.title}
    data-uiux-topic="topic-07"
  >
    <div class="halo-meta mono">
      <span class="halo-tag">{studio.t.hud.soundProfilePrefix}:</span>
      <span class="halo-val">{studio.activeSwitchMeta.soundTag[studio.lang]}</span>
      <span class="halo-sep">·</span>
      <span class="halo-val">{studio.activeSwitchMeta.actuationForce}g</span>
      <span class="halo-sep">·</span>
      <span class="halo-db">{peakDb > -58 ? `${peakDb} dB` : '-- dB'}</span>
    </div>

    <div class="halo-wave-wrap">
      <canvas bind:this={haloCanvas} class="halo-canvas"></canvas>

      <button
        type="button"
        class="halo-play-btn"
        class:is-playing={studio.isPlayingDemo}
        onclick={() => studio.playTypingDemo()}
        title={studio.t.hud.playDemo}
        aria-label={studio.t.hud.playDemo}
      >
        <Icons name="play" size={12} />
      </button>
    </div>

    <!-- Live Interactive Typing Test Line -->
    <div class="halo-typing-bar">
      <div class="typing-stream mono" aria-live="polite">
        {#each phraseChars as ch, idx (idx)}
          {@const typed = studio.typingInput[idx]}
          {@const isCurrent = idx === studio.typingInput.length}
          {@const isCorrect = typed !== undefined && typed.toLowerCase() === ch.toLowerCase()}
          {@const isWrong = typed !== undefined && typed.toLowerCase() !== ch.toLowerCase()}
          <span
            class="ch"
            class:is-current={isCurrent}
            class:is-correct={isCorrect}
            class:is-wrong={isWrong}
          >
            {ch}
          </span>
        {/each}
      </div>

      <span class="wpm-badge mono">{studio.typingWpm} {studio.t.workbench.wpmLabel}</span>

      <button
        type="button"
        class="halo-mini-btn"
        onclick={() => studio.resetTypingTest()}
        title={studio.t.workbench.typingTestReset}
        aria-label={studio.t.workbench.typingTestReset}
      >
        <Icons name="rotate-ccw" size={11} />
      </button>

      <button
        type="button"
        class="halo-mini-btn"
        onclick={() => (studio.showAcousticHud = false)}
        title={studio.t.hud.close}
        aria-label={studio.t.hud.close}
      >
        <Icons name="close" size={11} />
      </button>
    </div>
  </section>
{/if}

<style>
  .acoustic-halo {
    position: fixed;
    top: 72px;
    left: 50%;
    transform: translateX(-50%);
    width: min(410px, calc(100vw - 32px));
    padding: 10px 14px;
    border-radius: var(--radius-md);
    background: var(--surface-panel);
    border: 1px solid rgba(214, 159, 86, 0.34);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    z-index: var(--z-halo);
    transition: left 420ms var(--ease-studio);
  }

  @media (min-width: 1120px) {
    .acoustic-halo.is-rail-open {
      left: calc(50% - 154px);
    }
  }

  .halo-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .halo-tag {
    color: var(--text-muted);
  }

  .halo-val {
    color: var(--text-primary);
    font-weight: 600;
  }

  .halo-sep {
    color: var(--text-muted);
  }

  .halo-db {
    color: var(--accent-brass);
    font-weight: 600;
  }

  .halo-wave-wrap {
    position: relative;
    width: 100%;
    height: 76px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .halo-canvas {
    display: block;
    width: 360px;
    max-width: 100%;
    height: 76px;
  }

  .halo-play-btn {
    position: absolute;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: rgba(20, 19, 18, 0.88);
    border: 1px solid var(--border-accent);
    color: var(--accent-brass);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background 140ms var(--ease-studio),
      transform 120ms var(--ease-press);
  }

  .halo-play-btn:hover,
  .halo-play-btn.is-playing {
    background: var(--accent-brass);
    color: var(--text-inverse);
  }

  .halo-play-btn:active {
    transform: scale(0.94);
  }

  .halo-typing-bar {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 7px;
    padding-top: 6px;
    border-top: 1px solid var(--border-subtle);
  }

  .typing-stream {
    flex: 1;
    min-width: 0;
    font-size: 10.5px;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ch.is-current {
    color: var(--text-primary);
    border-bottom: 1.5px solid var(--accent-brass);
  }

  .ch.is-correct {
    color: var(--text-primary);
  }

  .ch.is-wrong {
    color: var(--status-alert);
  }

  .wpm-badge {
    font-size: 10px;
    color: var(--accent-brass);
    font-weight: 600;
    flex-shrink: 0;
  }

  .halo-mini-btn {
    width: 22px;
    height: 22px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .halo-mini-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }
</style>
