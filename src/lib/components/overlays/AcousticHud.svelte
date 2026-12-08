<script lang="ts">
  import { onDestroy } from 'svelte';
  import { soundEngine } from '../../audio/soundEngine';
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  const HUD_W = 276;
  const HUD_H = 156;

  let x = $state(typeof window !== 'undefined' ? Math.max(20, window.innerWidth - HUD_W - 28) : 960);
  let y = $state(68);
  let isDragging = $state(false);
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let peakDb = $state(-60);
  let rafId: number | null = null;

  function clampPosition(nextX: number, nextY: number): { cx: number; cy: number } {
    const maxX = Math.max(12, window.innerWidth - HUD_W - 12);
    const maxY = Math.max(56, window.innerHeight - HUD_H - 12);
    return {
      cx: Math.min(Math.max(12, nextX), maxX),
      cy: Math.min(Math.max(56, nextY), maxY)
    };
  }

  function handlePointerDown(e: PointerEvent): void {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    isDragging = true;
    dragOffsetX = e.clientX - x;
    dragOffsetY = e.clientY - y;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  }

  function handlePointerMove(e: PointerEvent): void {
    if (!isDragging) return;
    const { cx, cy } = clampPosition(e.clientX - dragOffsetX, e.clientY - dragOffsetY);
    x = cx;
    y = cy;
  }

  function handlePointerUp(): void {
    isDragging = false;
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
  }

  $effect(() => {
    if (!studio.showAcousticHud || !canvasEl) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      return;
    }

    const canvas = canvasEl;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 252;
    const height = 64;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const freqData = new Uint8Array(64);
    const timeData = new Uint8Array(128);

    const renderFrame = () => {
      const analyser = soundEngine.getAnalyser();
      peakDb = soundEngine.getLivePeakDb();

      ctx.clearRect(0, 0, width, height);

      // Subtle center baseline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      if (analyser && !studio.isMuted) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        // Draw subtle frequency bars
        const barCount = 32;
        const barGap = 2;
        const barWidth = (width - barGap * (barCount - 1)) / barCount;

        for (let i = 0; i < barCount; i++) {
          const val = freqData[i] / 255;
          const barH = Math.max(2, val * (height - 10));
          const bx = i * (barWidth + barGap);
          const by = height - barH;
          ctx.fillStyle = val > 0.42 ? 'rgba(212, 155, 84, 0.72)' : 'rgba(212, 155, 84, 0.28)';
          ctx.fillRect(bx, by, barWidth, barH);
        }

        // Draw crisp oscilloscope waveform line
        ctx.strokeStyle = '#D49B54';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const sliceW = width / timeData.length;
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128;
          const wy = height / 2 + v * (height * 0.42);
          const wx = i * sliceW;
          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      } else {
        // Flat idle trace
        ctx.strokeStyle = 'rgba(212, 155, 84, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  });

  onDestroy(() => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
  });
</script>

{#if studio.showAcousticHud}
  <aside
    class="acoustic-hud"
    class:is-dragging={isDragging}
    style="transform: translate3d({x}px, {y}px, 0);"
    aria-label={studio.t.hud.title}
    data-uiux-topic="topic-07"
  >
    <div
      class="hud-header"
      role="presentation"
      onpointerdown={handlePointerDown}
    >
      <div class="hud-title-group">
        <span class="drag-grip" aria-hidden="true">
          <Icons name="drag" size={12} />
        </span>
        <span class="micro-label hud-title">{studio.t.hud.title}</span>
      </div>

      <div class="hud-actions">
        <button
          type="button"
          class="hud-icon-btn"
          class:is-muted={studio.isMuted}
          title={studio.isMuted ? studio.t.hud.unmute : studio.t.hud.mute}
          aria-label={studio.isMuted ? studio.t.hud.unmute : studio.t.hud.mute}
          onclick={() => (studio.isMuted = !studio.isMuted)}
        >
          <Icons name={studio.isMuted ? 'volume-off' : 'volume-on'} size={13} />
        </button>
        <button
          type="button"
          class="hud-icon-btn"
          title={studio.t.hud.close}
          aria-label={studio.t.hud.close}
          onclick={() => (studio.showAcousticHud = false)}
        >
          <Icons name="close" size={13} />
        </button>
      </div>
    </div>

    <div class="hud-canvas-wrap">
      <canvas bind:this={canvasEl} class="hud-canvas"></canvas>
    </div>

    <div class="hud-footer mono">
      <div class="hud-meta">
        <span class="hud-profile">{studio.activeSwitchMeta.name[studio.lang]}</span>
        <span class="hud-sep">·</span>
        <span class="hud-plate">{studio.activePlateMeta.name[studio.lang]}</span>
      </div>
      <div class="hud-db">
        <span class="db-label">{studio.t.hud.peakDb}</span>
        <span class="db-val">{peakDb > -58 ? `${peakDb} dB` : '-- dB'}</span>
      </div>
    </div>
  </aside>
{/if}

<style>
  .acoustic-hud {
    position: fixed;
    top: 0;
    left: 0;
    width: 276px;
    border-radius: var(--radius-md);
    background: rgba(22, 20, 19, 0.94);
    border: 1px solid var(--border-strong);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
    z-index: var(--z-hud);
    overflow: hidden;
    will-change: transform;
  }

  .acoustic-hud.is-dragging {
    border-color: var(--border-accent);
  }

  .hud-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-bottom: 1px solid var(--border-subtle);
    cursor: grab;
    background: rgba(255, 255, 255, 0.02);
  }

  .acoustic-hud.is-dragging .hud-header {
    cursor: grabbing;
  }

  .hud-title-group {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .drag-grip {
    display: inline-flex;
    color: var(--text-muted);
  }

  .hud-title {
    color: var(--text-secondary);
  }

  .hud-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .hud-icon-btn {
    width: 22px;
    height: 22px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    transition: background 140ms var(--ease-studio), color 140ms var(--ease-studio);
  }

  .hud-icon-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }

  .hud-icon-btn.is-muted {
    color: var(--status-alert);
  }

  .hud-canvas-wrap {
    padding: 10px 12px 8px;
    background: #131110;
  }

  .hud-canvas {
    display: block;
    width: 252px;
    height: 64px;
  }

  .hud-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    border-top: 1px solid var(--border-subtle);
    font-size: 10.5px;
  }

  .hud-meta {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--text-secondary);
  }

  .hud-profile {
    color: var(--text-primary);
  }

  .hud-sep {
    color: var(--text-muted);
  }

  .hud-db {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }

  .db-label {
    font-size: 9px;
    color: var(--text-muted);
    letter-spacing: 0.08em;
  }

  .db-val {
    color: var(--accent-brass);
    font-weight: 600;
  }
</style>
