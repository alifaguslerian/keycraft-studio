<script lang="ts">
  import { onDestroy } from 'svelte';
  import { soundEngine } from '../../audio/soundEngine';
  import {
    CASE_FINISHES,
    KEYCAP_THEMES,
    PLATE_CATALOG,
    SWITCH_CATALOG,
    type LegendStyle,
    type PlateId,
    type SwitchId
  } from '../../data/catalog';
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  const SWITCH_SHORT: Record<SwitchId, string> = {
    'creamy-linear': 'Linear Creamy',
    'deep-thock': 'Tactile Thocky',
    'crisp-clicky': 'Clicky Crisp',
    'muted-silent': 'Silent Linear'
  };

  const PLATE_SHORT: Record<PlateId, string> = {
    brass: 'Brass',
    fr4: 'FR4 Flex',
    polycarbonate: 'Polycarb',
    aluminum: 'Aluminum'
  };

  const legendOptions = $derived<{ id: LegendStyle; label: string }[]>([
    { id: 'classic', label: studio.t.workbench.legendClassic },
    { id: 'minimal', label: studio.t.workbench.legendMinimal },
    { id: 'blank', label: studio.t.workbench.legendBlank }
  ]);

  let curveCanvas = $state<HTMLCanvasElement | null>(null);
  let rafId: number | null = null;

  const isVisible = $derived(!studio.isTrayCollapsed && !studio.isExploded);

  function selectSwitch(id: SwitchId): void {
    studio.switchType = id;
    soundEngine.playKeystroke({
      switchType: id,
      plateMaterial: studio.plateMaterial,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
  }

  function selectPlate(id: PlateId): void {
    studio.plateMaterial = id;
    soundEngine.playKeystroke({
      switchType: studio.switchType,
      plateMaterial: id,
      volume: studio.volume,
      isMuted: studio.isMuted,
      phase: 'down'
    });
  }

  // Compute characteristic acoustic EQ curve points for the active Switch + Plate combination
  function getTargetCurve(switchId: SwitchId, plateId: PlateId): number[] {
    let base: number[];
    if (switchId === 'deep-thock') {
      base = [0.76, 0.88, 0.72, 0.54, 0.38, 0.28, 0.2, 0.16];
    } else if (switchId === 'crisp-clicky') {
      base = [0.32, 0.42, 0.48, 0.56, 0.72, 0.88, 0.78, 0.54];
    } else if (switchId === 'muted-silent') {
      base = [0.42, 0.48, 0.38, 0.28, 0.2, 0.15, 0.12, 0.1];
    } else {
      base = [0.58, 0.78, 0.84, 0.68, 0.52, 0.44, 0.32, 0.24];
    }

    return base.map((val, idx) => {
      let mod = val;
      if (plateId === 'brass' && idx >= 4) mod += 0.1;
      if (plateId === 'polycarbonate' && idx <= 2) mod += 0.08;
      if (plateId === 'polycarbonate' && idx >= 5) mod -= 0.08;
      if (plateId === 'aluminum' && idx >= 3 && idx <= 6) mod += 0.07;
      return Math.min(0.95, Math.max(0.08, mod));
    });
  }

  $effect(() => {
    const sw = studio.switchType;
    const pl = studio.plateMaterial;
    const muted = studio.isMuted;
    const _lastStroke = studio.lastKeystroke;
    const demoPlaying = studio.isPlayingDemo;
    const canvas = curveCanvas;

    if (!isVisible || !canvas) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = 256;
    const h = 44;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const freqData = new Uint8Array(64);
    const curve = getTargetCurve(sw, pl);
    const curveW = 216;

    const renderOnce = () => {
      rafId = null;
      const analyser = soundEngine.getAnalyser();
      const activeAudio = !muted && (demoPlaying || soundEngine.isSignalActive());
      let liveEnergy = 0;
      let levels: number[];

      if (analyser && activeAudio) {
        analyser.getByteFrequencyData(freqData);
        const bands = [
          (freqData[1] + freqData[2]) / 510,
          (freqData[4] + freqData[5]) / 510,
          (freqData[8] + freqData[10]) / 510,
          (freqData[14] + freqData[18]) / 510,
          (freqData[24] + freqData[30]) / 510
        ];
        liveEnergy = bands.reduce((a, b) => a + b, 0) / bands.length;
        levels = bands.map((b, i) => Math.max(0.18 + curve[i] * 0.22, Math.min(1, b * 1.45)));
      } else {
        levels = [
          0.22 + curve[0] * 0.2,
          0.22 + curve[1] * 0.28,
          0.22 + curve[3] * 0.26,
          0.22 + curve[5] * 0.22,
          0.18 + curve[7] * 0.2
        ];
      }

      ctx.clearRect(0, 0, w, h);

      // Hairline studio oscilloscope grid
      ctx.strokeStyle = 'rgba(246, 236, 218, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= curveW; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(curveW, h * 0.5);
      ctx.stroke();

      // Smooth acoustic frequency response curve
      const stepX = curveW / (curve.length - 1);
      const pts = curve.map((c, idx) => {
        const fftBoost = analyser && activeAudio ? (freqData[idx * 4 + 2] / 255) * 0.34 : 0;
        const amp = Math.min(0.94, c * (0.72 + liveEnergy * 0.35) + fftBoost);
        return { x: idx * stepX, y: h - 5 - amp * (h - 10) };
      });

      const fillGrad = ctx.createLinearGradient(0, 0, 0, h);
      fillGrad.addColorStop(0, 'rgba(214, 159, 86, 0.28)');
      fillGrad.addColorStop(1, 'rgba(214, 159, 86, 0.01)');

      ctx.beginPath();
      ctx.moveTo(pts[0].x, h);
      ctx.lineTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) * 0.5;
        const yc = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.lineTo(curveW, h);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) * 0.5;
        const yc = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.strokeStyle = '#D69F56';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 5 Peak Meter Bars drawn natively in Canvas (ZERO Svelte DOM mutations per frame!)
      const barStartX = curveW + 8;
      const barGrad = ctx.createLinearGradient(0, h - 4, 0, 6);
      barGrad.addColorStop(0, 'rgba(214, 159, 86, 0.45)');
      barGrad.addColorStop(1, '#e5b46e');
      ctx.fillStyle = barGrad;
      for (let i = 0; i < levels.length; i++) {
        const bh = Math.max(4, Math.round(levels[i] * (h - 10)));
        ctx.beginPath();
        ctx.roundRect(barStartX + i * 6.5, h - 4 - bh, 4, bh, 1.5);
        ctx.fill();
      }

      // Demand-driven: continue 60fps ONLY while audio is live, then auto-sleep (0% idle CPU/compositor!)
      if (activeAudio) {
        rafId = requestAnimationFrame(renderOnce);
      }
    };

    void _lastStroke;
    if (rafId !== null) cancelAnimationFrame(rafId);
    renderOnce();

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
  <aside
    class="studio-rail"
    aria-label="KEYCRAFT Hardware Configurator"
    data-uiux-topic="topic-02 topic-09 topic-11"
  >
    <!-- 01 / SWITCH SELECTION -->
    <section class="mod-card">
      <div class="mod-head">
        <span class="mod-title mono">{studio.t.workbench.secSwitch}</span>
        <span class="mod-delta mono">+${studio.activeSwitchMeta.priceDelta}</span>
      </div>

      <!-- Featured Active Switch Spec Box with Precision Inline SVG Switch Preview -->
      <div class="switch-hero">
        <div class="switch-hero-copy">
          <div class="switch-hero-name">
            <span
              class="live-stem-dot"
              style="background: {studio.activeSwitchMeta.stemColor};"
              aria-hidden="true"
            ></span>
            <span>{studio.activeSwitchMeta.name[studio.lang]}</span>
            <span class="force-badge mono">{studio.activeSwitchMeta.actuationForce}g</span>
          </div>
          <p class="switch-hero-sub">
            {studio.activeSwitchMeta.soundTag[studio.lang]} · {studio.activeSwitchMeta.travelMm}
          </p>
        </div>

        <!-- Custom Technical Inline SVG Mechanical MX Switch Cross-Section -->
        <svg class="switch-diagram" viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
          <!-- Gold contact pins -->
          <rect x="14" y="34" width="2.2" height="7" rx="1" fill="#D69F56" />
          <rect x="27.8" y="34" width="2.2" height="7" rx="1" fill="#D69F56" />
          <rect x="20.4" y="34" width="3.2" height="5" rx="1" fill="#5A554E" />
          <!-- Bottom & top switch housing -->
          <path
            d="M8 22H36L34 34H10L8 22Z"
            fill={studio.activeSwitchMeta.housingColor}
            stroke="rgba(246,236,218,0.28)"
            stroke-width="1"
          />
          <path
            d="M11 13H33L36 22H8L11 13Z"
            fill="rgba(246,236,218,0.12)"
            stroke="rgba(246,236,218,0.32)"
            stroke-width="1"
          />
          <!-- Sculpted MX Cross-Stem -->
          <rect
            x="16.5"
            y="6"
            width="11"
            height="9"
            rx="1.2"
            fill={studio.activeSwitchMeta.stemColor}
            stroke="rgba(0,0,0,0.35)"
            stroke-width="0.8"
          />
          <path d="M22 7.6V13.4M19.1 10.5H24.9" stroke="#181614" stroke-width="1.35" stroke-linecap="round" />
        </svg>
      </div>

      <div class="switch-grid" role="radiogroup" aria-label={studio.t.workbench.secSwitch}>
        {#each SWITCH_CATALOG as item (item.id)}
          {@const active = studio.switchType === item.id}
          <button
            type="button"
            role="radio"
            aria-checked={active}
            class="seg-btn"
            class:is-active={active}
            onclick={() => selectSwitch(item.id)}
          >
            <span class="sw-dot" style="background: {item.stemColor};" aria-hidden="true"></span>
            <span>{SWITCH_SHORT[item.id]}</span>
          </button>
        {/each}
      </div>
    </section>

    <!-- 02 / KEYCAPS & LEGENDS -->
    <section class="mod-card">
      <div class="mod-head">
        <span class="mod-title mono">{studio.t.workbench.secKeycaps}</span>
        <span class="mod-sub-val">{studio.activeThemeMeta.name[studio.lang]}</span>
      </div>

      <div class="keycap-row">
        <span class="profile-chip mono">PBT Cherry</span>
        <div class="swatch-cluster" role="radiogroup" aria-label={studio.t.workbench.themeSection}>
          {#each KEYCAP_THEMES as theme (theme.id)}
            {@const active = studio.keycapTheme === theme.id}
            <button
              type="button"
              role="radio"
              aria-checked={active}
              class="theme-orb"
              class:is-active={active}
              title={theme.name[studio.lang]}
              aria-label={theme.name[studio.lang]}
              style="background: linear-gradient(135deg, {theme.alphaBg} 48%, {theme.modBg} 48%, {theme.modBg} 74%, {theme.accentBg} 74%);"
              onclick={() => (studio.keycapTheme = theme.id)}
            ></button>
          {/each}
        </div>
      </div>

      <div class="legend-row">
        <div class="legend-tabs" role="radiogroup" aria-label={studio.t.workbench.legendSection}>
          {#each legendOptions as opt (opt.id)}
            <button
              type="button"
              role="radio"
              aria-checked={studio.legendStyle === opt.id}
              class="mini-seg"
              class:is-active={studio.legendStyle === opt.id}
              onclick={() => (studio.legendStyle = opt.id)}
            >
              {opt.label}
            </button>
          {/each}
        </div>

        {#if studio.customAccentCount > 0}
          <button
            type="button"
            class="accent-reset-btn mono"
            onclick={() => studio.resetAllAccents()}
          >
            {studio.t.workbench.resetAccents} ({studio.customAccentCount})
          </button>
        {:else}
          <span class="right-click-tip">{studio.t.stage.rightClickHint}</span>
        {/if}
      </div>
    </section>

    <!-- 03 / PLATE & CHASSIS -->
    <section class="mod-card">
      <div class="mod-head">
        <span class="mod-title mono">{studio.t.workbench.secHardware}</span>
        <span class="mod-sub-val">{studio.activeCaseMeta.name[studio.lang]}</span>
      </div>

      <div class="plate-grid" role="radiogroup" aria-label={studio.t.workbench.plateSection}>
        {#each PLATE_CATALOG as plate (plate.id)}
          {@const active = studio.plateMaterial === plate.id}
          <button
            type="button"
            role="radio"
            aria-checked={active}
            class="plate-btn"
            class:is-active={active}
            onclick={() => selectPlate(plate.id)}
          >
            {PLATE_SHORT[plate.id]}
          </button>
        {/each}
      </div>

      <div class="chassis-row">
        <span class="chassis-lbl mono">{studio.t.workbench.caseSection}</span>
        <div class="swatch-cluster" role="radiogroup" aria-label={studio.t.workbench.caseSection}>
          {#each CASE_FINISHES as finish (finish.id)}
            {@const active = studio.caseFinish === finish.id}
            <button
              type="button"
              role="radio"
              aria-checked={active}
              class="chassis-orb"
              class:is-active={active}
              title={finish.name[studio.lang]}
              aria-label={finish.name[studio.lang]}
              style="background: {finish.swatchColor};"
              onclick={() => (studio.caseFinish = finish.id)}
            ></button>
          {/each}
        </div>
      </div>
    </section>

    <!-- 04 / ACOUSTICS & TESTING -->
    <section class="mod-card mod-acoustics" data-uiux-topic="topic-07">
      <div class="mod-head">
        <span class="mod-title mono">{studio.t.workbench.secAcoustics}</span>
        <button
          type="button"
          class="mute-micro"
          class:is-muted={studio.isMuted}
          onclick={() => (studio.isMuted = !studio.isMuted)}
          title={studio.isMuted ? studio.t.hud.unmute : studio.t.hud.mute}
          aria-label={studio.isMuted ? studio.t.hud.unmute : studio.t.hud.mute}
        >
          <Icons name={studio.isMuted ? 'volume-off' : 'volume-on'} size={12} />
        </button>
      </div>

      <div class="acoustic-readout">
        <span class="profile-dot" aria-hidden="true"></span>
        <span class="profile-line">
          {studio.activeSwitchMeta.soundTag[studio.lang]} · {studio.activePlateMeta.name[studio.lang]}
        </span>
      </div>

      <!-- Real-Time Acoustic Curve + 5-Bar Peak Meter (Zero DOM Repaints) -->
      <div class="scope-box">
        <canvas bind:this={curveCanvas} class="curve-canvas"></canvas>
      </div>

      <div class="audio-controls-row">
        <label class="vol-slider-wrap">
          <span class="mono">{Math.round(studio.volume * 100)}%</span>
          <input
            type="range"
            min="0"
            max="100"
            aria-label={studio.t.workbench.volumeLabel}
            value={Math.round(studio.volume * 100)}
            oninput={(e) => {
              studio.volume = Number(e.currentTarget.value) / 100;
              if (studio.volume > 0 && studio.isMuted) studio.isMuted = false;
            }}
          />
        </label>

        <button
          type="button"
          role="switch"
          aria-checked={studio.stabilizerBoost}
          class="mini-toggle"
          class:is-on={studio.stabilizerBoost}
          onclick={() => (studio.stabilizerBoost = !studio.stabilizerBoost)}
        >
          Stab
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={studio.deskLampAmbience}
          class="mini-toggle"
          class:is-on={studio.deskLampAmbience}
          onclick={() => (studio.deskLampAmbience = !studio.deskLampAmbience)}
        >
          {studio.t.workbench.deskLamp}
        </button>
      </div>

      <button
        type="button"
        class="test-sound-btn mono"
        class:is-playing={studio.isPlayingDemo}
        onclick={() => studio.playTypingDemo()}
      >
        <Icons name="play" size={11} />
        <span>
          {studio.isPlayingDemo
            ? studio.t.workbench.playingDemo
            : studio.t.workbench.testSoundBtn}
        </span>
      </button>
    </section>
  </aside>
{/if}

<style>
  .studio-rail {
    position: fixed;
    top: 66px;
    right: 18px;
    bottom: 74px;
    width: 300px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 9px;
    z-index: var(--z-tray);
    pointer-events: none;
  }

  /* Double-Bezel Smoked Obsidian Hardware Module Card */
  .mod-card {
    pointer-events: auto;
    padding: 11px 12px;
    border-radius: var(--radius-md);
    background: var(--surface-panel);
    border: 1px solid var(--glass-border);
    box-shadow: var(--glass-highlight), 0 12px 30px rgba(0, 0, 0, 0.44);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mod-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .mod-title {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.11em;
    color: var(--text-secondary);
  }

  .mod-delta {
    font-size: 10px;
    color: var(--accent-brass);
    font-weight: 500;
  }

  .mod-sub-val {
    font-size: 11px;
    font-weight: 500;
    color: var(--text-primary);
  }

  /* 01 / Switch Selection */
  .switch-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: rgba(255, 250, 240, 0.035);
    border: 1px solid rgba(214, 159, 86, 0.24);
  }

  .switch-hero-copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .switch-hero-name {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .live-stem-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .force-badge {
    font-size: 10px;
    color: var(--accent-brass);
    font-weight: 600;
  }

  .switch-hero-sub {
    font-size: 11px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .switch-diagram {
    flex-shrink: 0;
  }

  .switch-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px;
  }

  .seg-btn {
    height: 30px;
    padding: 0 8px;
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border-subtle);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 500;
    color: var(--text-secondary);
    transition:
      background 140ms var(--ease-studio),
      border-color 140ms var(--ease-studio),
      color 140ms var(--ease-studio);
  }

  .seg-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.06);
  }

  .seg-btn.is-active {
    color: var(--text-primary);
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
  }

  .sw-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* 02 / Keycaps & Legends */
  .keycap-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .profile-chip {
    font-size: 10.5px;
    color: var(--text-secondary);
    padding: 4px 8px;
    border-radius: var(--radius-xs);
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid var(--border-subtle);
  }

  .swatch-cluster {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .theme-orb,
  .chassis-orb {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.24);
    transition:
      transform 140ms var(--ease-studio),
      box-shadow 140ms var(--ease-studio),
      border-color 140ms var(--ease-studio);
  }

  .theme-orb:hover,
  .chassis-orb:hover {
    transform: scale(1.08);
  }

  .theme-orb.is-active,
  .chassis-orb.is-active {
    border-color: var(--text-primary);
    box-shadow: 0 0 0 2px var(--accent-brass);
  }

  .legend-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .legend-tabs {
    display: inline-flex;
    padding: 2px;
    border-radius: var(--radius-sm);
    background: rgba(0, 0, 0, 0.26);
    border: 1px solid var(--border-subtle);
    gap: 2px;
  }

  .mini-seg {
    height: 22px;
    padding: 0 8px;
    border-radius: var(--radius-xs);
    font-size: 10.5px;
    font-weight: 500;
    color: var(--text-muted);
    transition:
      background 140ms var(--ease-studio),
      color 140ms var(--ease-studio);
  }

  .mini-seg:hover {
    color: var(--text-secondary);
  }

  .mini-seg.is-active {
    background: var(--accent-brass-soft);
    color: var(--accent-brass);
  }

  .right-click-tip {
    font-size: 10px;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .accent-reset-btn {
    font-size: 10px;
    color: var(--accent-brass);
    padding: 2px 5px;
    border-radius: var(--radius-xs);
    background: var(--accent-brass-soft);
  }

  /* 03 / Plate & Chassis */
  .plate-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 5px;
  }

  .plate-btn {
    height: 28px;
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border-subtle);
    font-size: 11px;
    font-weight: 500;
    color: var(--text-secondary);
    transition:
      background 140ms var(--ease-studio),
      border-color 140ms var(--ease-studio),
      color 140ms var(--ease-studio);
  }

  .plate-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.06);
  }

  .plate-btn.is-active {
    color: var(--text-primary);
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
  }

  .chassis-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 2px;
  }

  .chassis-lbl {
    font-size: 10px;
    color: var(--text-muted);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  /* 04 / Acoustics & Testing */
  .mute-micro {
    width: 22px;
    height: 22px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
  }

  .mute-micro:hover {
    background: rgba(255, 255, 255, 0.07);
    color: var(--text-primary);
  }

  .mute-micro.is-muted {
    color: var(--status-alert);
  }

  .acoustic-readout {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--text-secondary);
  }

  .profile-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-brass);
    flex-shrink: 0;
  }

  .profile-line {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .scope-box {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    background: rgba(12, 11, 10, 0.72);
    border: 1px solid var(--border-subtle);
  }

  .curve-canvas {
    display: block;
    width: 100%;
    height: 44px;
  }

  .audio-controls-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .vol-slider-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    color: var(--text-muted);
    min-width: 0;
  }

  .vol-slider-wrap input[type='range'] {
    -webkit-appearance: none;
    appearance: none;
    flex: 1;
    min-width: 0;
    height: 2px;
    border-radius: 1px;
    background: rgba(246, 236, 218, 0.16);
    outline: none;
    cursor: pointer;
  }

  .vol-slider-wrap input[type='range']::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--accent-brass);
    border: 1.5px solid #141210;
  }

  .mini-toggle {
    height: 24px;
    padding: 0 7px;
    border-radius: var(--radius-xs);
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border-subtle);
    font-size: 10px;
    font-weight: 500;
    color: var(--text-muted);
    white-space: nowrap;
    transition:
      background 140ms var(--ease-studio),
      color 140ms var(--ease-studio),
      border-color 140ms var(--ease-studio);
  }

  .mini-toggle.is-on {
    color: var(--text-primary);
    background: var(--accent-brass-soft);
    border-color: rgba(214, 159, 86, 0.36);
  }

  .test-sound-btn {
    height: 32px;
    width: 100%;
    border-radius: var(--radius-sm);
    background: rgba(246, 236, 218, 0.05);
    border: 1px solid var(--border-strong);
    color: var(--text-primary);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition:
      background 150ms var(--ease-studio),
      border-color 150ms var(--ease-studio),
      color 150ms var(--ease-studio);
  }

  .test-sound-btn:hover,
  .test-sound-btn.is-playing {
    background: var(--accent-brass-soft);
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  /* Compact desktop height adjustment */
  @media (max-height: 740px) {
    .studio-rail {
      top: 60px;
      bottom: 66px;
      gap: 6px;
    }

    .mod-card {
      padding: 8px 10px;
      gap: 6px;
    }

    .scope-box {
      padding: 4px 6px;
    }

    .curve-canvas {
      height: 34px;
    }
  }

  /* Mobile / Narrow Tablet Responsive Collapse */
  @media (max-width: 1023px) {
    .studio-rail {
      top: auto;
      left: 12px;
      right: 12px;
      bottom: 72px;
      width: auto;
      max-height: 42vh;
      overflow-y: auto;
      justify-content: flex-start;
      pointer-events: auto;
      padding: 2px;
    }
  }
</style>
