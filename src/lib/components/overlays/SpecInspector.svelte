<script lang="ts">
  import { onDestroy } from 'svelte';
  import { SYLLABUS_TOPICS, type SyllabusTopic } from '../../data/syllabusSpec';
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  interface RectBox {
    x: number;
    y: number;
    w: number;
    h: number;
  }

  let spotlightRect = $state<RectBox | null>(null);
  let viewportW = $state(typeof window !== 'undefined' ? window.innerWidth : 1366);
  let viewportH = $state(typeof window !== 'undefined' ? window.innerHeight : 768);

  let settleTimer: number | null = null;
  let resizeTimer: number | null = null;

  const activeTopicIndex = $derived(
    SYLLABUS_TOPICS.findIndex((t) => t.id === studio.activeSpotlightTopicId)
  );

  const activeTopic: SyllabusTopic | null = $derived(
    activeTopicIndex >= 0 ? SYLLABUS_TOPICS[activeTopicIndex] : null
  );

  function prepareUiForTopic(topicId: string): void {
    // Auto-prepare the corresponding window/state so every spotlight target is guaranteed visible
    studio.showSummarySheet = false;
    if (topicId === 'topic-10') {
      studio.showAcousticHud = false;
      studio.isExploded = true;
    } else if (topicId === 'topic-07') {
      studio.isExploded = false;
      studio.isTrayCollapsed = false;
      studio.showAcousticHud = true;
    } else {
      studio.isExploded = false;
      studio.showAcousticHud = false;
      if (topicId === 'topic-02' || topicId === 'topic-09' || topicId === 'topic-11') {
        studio.isTrayCollapsed = false;
      }
    }
  }

  function measureTarget(topic: SyllabusTopic | null): void {
    if (typeof window === 'undefined' || !topic) {
      spotlightRect = null;
      return;
    }
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;

    const el = document.querySelector(topic.selector) as HTMLElement | null;
    if (!el) {
      spotlightRect = null;
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 8;
    const x = Math.max(4, r.left - pad);
    const y = Math.max(4, r.top - pad);
    const w = Math.min(viewportW - x - 4, r.width + pad * 2);
    const h = Math.min(viewportH - y - 4, r.height + pad * 2);

    spotlightRect = { x, y, w: Math.max(24, w), h: Math.max(24, h) };
  }

  function selectSpotlightTopic(topicId: string): void {
    studio.enterSpotlight(topicId);
  }

  function stepTopic(delta: number): void {
    const current = activeTopicIndex >= 0 ? activeTopicIndex : 0;
    const nextIdx = (current + delta + SYLLABUS_TOPICS.length) % SYLLABUS_TOPICS.length;
    studio.activeSpotlightTopicId = SYLLABUS_TOPICS[nextIdx].id;
  }

  const calloutPos = $derived.by(() => {
    const cardW = Math.min(368, Math.max(280, viewportW - 332));
    const cardH = 278;
    const minLeft = 314;

    if (!spotlightRect) {
      return { left: minLeft, top: 68 };
    }

    // For full-stage topics (01, 05, 08, 10), pin cleanly beside the checklist so the 3D keyboard stays unobstructed
    const isFullStage = spotlightRect.w > viewportW * 0.72 && spotlightRect.h > viewportH * 0.72;
    if (isFullStage) {
      return { left: minLeft, top: 66 };
    }

    // For right-hand panels (rail), anchor neatly to the left of the panel without overlapping checklist
    if (spotlightRect.x > viewportW * 0.55) {
      const leftBeside = Math.max(minLeft, spotlightRect.x - cardW - 18);
      const topAligned = Math.min(Math.max(66, spotlightRect.y), viewportH - cardH - 18);
      return { left: leftBeside, top: topAligned };
    }

    let left = Math.min(Math.max(minLeft, spotlightRect.x), viewportW - cardW - 16);
    let top = spotlightRect.y + spotlightRect.h + 14;
    if (top + cardH > viewportH - 16) {
      top = Math.max(62, spotlightRect.y - cardH - 14);
    }
    return { left, top };
  });

  $effect(() => {
    if (studio.specMode !== 'spotlight' || !activeTopic) {
      spotlightRect = null;
      return;
    }

    prepareUiForTopic(activeTopic.id);

    if (settleTimer !== null) window.clearTimeout(settleTimer);
    // Initial rAF measurement + settled measurement after CSS transitions
    requestAnimationFrame(() => measureTarget(activeTopic));
    settleTimer = window.setTimeout(() => measureTarget(activeTopic), 320);

    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => measureTarget(activeTopic), 100);
    };

    const onKeyNav = (e: KeyboardEvent) => {
      if (studio.specMode !== 'spotlight') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepTopic(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepTopic(-1);
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyNav);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyNav);
    };
  });

  onDestroy(() => {
    if (settleTimer !== null) window.clearTimeout(settleTimer);
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
  });
</script>

<!-- MODE 1: Full 12-Topic Syllabus Modal -->
{#if studio.specMode === 'modal'}
  <div class="modal-scrim" role="presentation" onpointerdown={() => studio.exitSpec()}></div>

  <div class="spec-modal" role="dialog" aria-modal="true" aria-label={studio.t.spec.modalTitle}>
    <div class="modal-header">
      <div>
        <h2 class="modal-title">{studio.t.spec.modalTitle}</h2>
        <p class="modal-sub">{studio.t.spec.modalSubtitle}</p>
      </div>
      <div class="modal-head-actions">
        <button
          type="button"
          class="spotlight-launch-btn"
          onclick={() => selectSpotlightTopic('topic-01')}
        >
          <Icons name="crosshair" size={14} />
          <span>{studio.t.spec.enterSpotlight}</span>
        </button>
        <button
          type="button"
          class="icon-btn"
          aria-label={studio.t.spec.close}
          onclick={() => studio.exitSpec()}
        >
          <Icons name="close" size={15} />
        </button>
      </div>
    </div>

    <div class="topic-grid">
      {#each SYLLABUS_TOPICS as topic (topic.id)}
        <button
          type="button"
          class="topic-card"
          onclick={() => selectSpotlightTopic(topic.id)}
        >
          <div class="topic-top">
            <span class="topic-num mono">{topic.number}</span>
            <span class="topic-title">{topic.title[studio.lang]}</span>
          </div>
          <p class="topic-principle">{topic.principle[studio.lang]}</p>
          <p class="topic-impl">{topic.implementation[studio.lang]}</p>
        </button>
      {/each}
    </div>

    <div class="modal-footer mono">
      <span>{studio.t.spec.clickToInspect}</span>
      <span>ESC</span>
    </div>
  </div>
{/if}

<!-- MODE 2: Flex Spotlight Checklist + Live SVG Mask Cutout -->
{#if studio.specMode === 'spotlight' && activeTopic}
  <!-- Full-viewport SVG Spotlight Mask -->
  <svg
    class="spotlight-svg"
    width={viewportW}
    height={viewportH}
    viewBox="0 0 {viewportW} {viewportH}"
    aria-hidden="true"
  >
    <defs>
      <mask id="keycraft-spotlight-mask">
        <rect x="0" y="0" width={viewportW} height={viewportH} fill="white" />
        {#if spotlightRect}
          <rect
            x={spotlightRect.x}
            y={spotlightRect.y}
            width={spotlightRect.w}
            height={spotlightRect.h}
            rx="10"
            fill="black"
          />
        {/if}
      </mask>
    </defs>

    <rect
      x="0"
      y="0"
      width={viewportW}
      height={viewportH}
      fill="rgba(8, 7, 6, 0.72)"
      mask="url(#keycraft-spotlight-mask)"
    />

    {#if spotlightRect}
      <rect
        x={spotlightRect.x}
        y={spotlightRect.y}
        width={spotlightRect.w}
        height={spotlightRect.h}
        rx="10"
        fill="none"
        stroke="#D49B54"
        stroke-width="1.5"
      />
    {/if}
  </svg>

  <!-- Floating Minimized 12-Topic Checklist (Pinned Top-Left) -->
  <aside class="flex-checklist" aria-label={studio.t.spec.spotlightTitle}>
    <div class="check-header">
      <div>
        <span class="micro-label check-title">{studio.t.spec.spotlightTitle}</span>
        <span class="check-progress mono">
          {studio.t.spec.spotlightProgress} {activeTopic.number} / 12
        </span>
      </div>
      <div class="check-head-btns">
        <button
          type="button"
          class="icon-btn"
          title={studio.t.spec.openGrid}
          aria-label={studio.t.spec.openGrid}
          onclick={() => studio.openSpecModal()}
        >
          <Icons name="grid" size={13} />
        </button>
        <button
          type="button"
          class="icon-btn"
          title={studio.t.spec.exitSpotlight}
          aria-label={studio.t.spec.exitSpotlight}
          onclick={() => studio.exitSpec()}
        >
          <Icons name="close" size={13} />
        </button>
      </div>
    </div>

    <div class="check-list">
      {#each SYLLABUS_TOPICS as topic (topic.id)}
        <button
          type="button"
          class="check-item"
          class:is-active={topic.id === activeTopic.id}
          onclick={() => (studio.activeSpotlightTopicId = topic.id)}
        >
          <span class="check-num mono">{topic.number}</span>
          <span class="check-name">{topic.title[studio.lang]}</span>
        </button>
      {/each}
    </div>

    <div class="check-footer">
      <button type="button" class="step-btn" onclick={() => stepTopic(-1)}>
        <Icons name="arrow-left" size={12} />
        <span>{studio.t.spec.prev}</span>
      </button>
      <button type="button" class="step-btn" onclick={() => stepTopic(1)}>
        <span>{studio.t.spec.next}</span>
        <Icons name="arrow-right" size={12} />
      </button>
    </div>
  </aside>

  <!-- Anchored Bilingual Callout Card -->
  <div
    class="spotlight-callout"
    style="transform: translate3d({calloutPos.left}px, {calloutPos.top}px, 0);"
  >
    <div class="callout-head">
      <span class="topic-num mono">{activeTopic.number}</span>
      <h3 class="callout-title">{activeTopic.title[studio.lang]}</h3>
    </div>

    <div class="callout-section">
      <span class="micro-label">{studio.t.spec.principleLabel}</span>
      <p class="callout-strong">{activeTopic.principle[studio.lang]}</p>
    </div>

    <div class="callout-section">
      <span class="micro-label">{studio.t.spec.implementationLabel}</span>
      <p class="callout-text">{activeTopic.implementation[studio.lang]}</p>
    </div>

    <div class="callout-section">
      <span class="micro-label">{studio.t.spec.whyLabel}</span>
      <p class="callout-text">{activeTopic.whyItWorks[studio.lang]}</p>
    </div>

    <div class="callout-cue">
      <span class="cue-tag mono">{studio.t.spec.demoLabel}</span>
      <span class="cue-text">{activeTopic.demoCue[studio.lang]}</span>
    </div>
  </div>
{/if}

<style>
  .modal-scrim {
    position: fixed;
    inset: 0;
    background: rgba(8, 7, 6, 0.72);
    z-index: calc(var(--z-modal) - 1);
  }

  .spec-modal {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(860px, calc(100vw - 32px));
    max-height: calc(100vh - 48px);
    display: flex;
    flex-direction: column;
    border-radius: var(--radius-md);
    background: var(--surface-panel-solid);
    border: 1px solid var(--border-strong);
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.75);
    z-index: var(--z-modal);
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .modal-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .modal-sub {
    font-size: 12px;
    color: var(--text-secondary);
    margin-top: 2px;
  }

  .modal-head-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .spotlight-launch-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: var(--radius-sm);
    background: var(--accent-brass);
    color: var(--text-inverse);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .spotlight-launch-btn:hover {
    background: var(--accent-brass-hover);
  }

  .icon-btn {
    width: 26px;
    height: 26px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
  }

  .icon-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }

  .topic-grid {
    padding: 16px 20px;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .topic-card {
    padding: 12px 14px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 5px;
    transition: background 150ms var(--ease-studio), border-color 150ms var(--ease-studio);
  }

  .topic-card:hover {
    background: var(--surface-card-hover);
    border-color: var(--border-accent);
  }

  .topic-top {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .topic-num {
    padding: 1px 6px;
    border-radius: var(--radius-xs);
    background: var(--accent-brass-soft);
    border: 1px solid var(--border-accent);
    color: var(--accent-brass);
    font-size: 10.5px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .topic-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .topic-principle {
    font-size: 11.5px;
    color: var(--accent-brass);
    font-weight: 500;
  }

  .topic-impl {
    font-size: 11.5px;
    color: var(--text-secondary);
    line-height: 1.45;
  }

  .modal-footer {
    padding: 10px 20px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10.5px;
    color: var(--text-muted);
  }

  /* Spotlight Mode */
  .spotlight-svg {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: var(--z-spotlight);
  }

  .flex-checklist {
    position: fixed;
    top: 58px;
    left: 14px;
    width: 288px;
    max-height: calc(100vh - 76px);
    display: flex;
    flex-direction: column;
    border-radius: var(--radius-md);
    background: rgba(23, 21, 20, 0.96);
    border: 1px solid var(--border-strong);
    box-shadow: 0 20px 52px rgba(0, 0, 0, 0.7);
    z-index: calc(var(--z-spotlight) + 2);
    overflow: hidden;
  }

  .check-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .check-title {
    display: block;
    color: var(--accent-brass);
  }

  .check-progress {
    font-size: 11px;
    color: var(--text-secondary);
  }

  .check-head-btns {
    display: flex;
    gap: 2px;
  }

  .check-list {
    padding: 6px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .check-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-xs);
    text-align: left;
    font-size: 11.5px;
    color: var(--text-secondary);
    transition: background 130ms var(--ease-studio), color 130ms var(--ease-studio);
  }

  .check-item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-primary);
  }

  .check-item.is-active {
    background: var(--accent-brass-soft);
    color: var(--text-primary);
    border: 1px solid var(--border-accent);
  }

  .check-num {
    font-size: 10px;
    color: var(--accent-brass);
    font-weight: 600;
    flex-shrink: 0;
  }

  .check-name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .check-footer {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    padding: 8px;
    border-top: 1px solid var(--border-subtle);
  }

  .step-btn {
    height: 28px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border-strong);
    background: var(--surface-card);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    font-size: 11.5px;
    color: var(--text-primary);
  }

  .step-btn:hover {
    border-color: var(--border-accent);
    color: var(--accent-brass);
  }

  .spotlight-callout {
    position: fixed;
    top: 0;
    left: 0;
    width: min(368px, calc(100vw - 332px));
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background: rgba(21, 19, 18, 0.97);
    border: 1px solid var(--border-accent);
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.72);
    z-index: calc(var(--z-spotlight) + 3);
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: transform 240ms var(--ease-studio);
  }

  .callout-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .callout-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.25;
  }

  .callout-section {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .callout-strong {
    font-size: 11.8px;
    font-weight: 500;
    color: #e6b267;
    line-height: 1.45;
  }

  .callout-text {
    font-size: 11.6px;
    color: var(--text-secondary);
    line-height: 1.48;
  }

  .callout-cue {
    margin-top: 2px;
    padding: 7px 10px;
    border-radius: var(--radius-xs);
    background: rgba(212, 155, 84, 0.11);
    border: 1px solid rgba(212, 155, 84, 0.3);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .cue-tag {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent-brass);
  }

  .cue-text {
    font-size: 11.2px;
    color: var(--text-primary);
    line-height: 1.4;
  }
</style>
