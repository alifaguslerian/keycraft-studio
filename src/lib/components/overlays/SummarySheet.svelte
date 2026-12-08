<script lang="ts">
  import { studio } from '../../state/studio.svelte';
  import Icons from '../ui/Icons.svelte';

  let saveName = $state('');
  let copied = $state(false);
  let orderRef = $state<string | null>(null);

  function buildSpecText(): string {
    const lines = [
      `KEYCRAFT // Studio : TYPE-65 Build Specification`,
      `------------------------------------------------`,
      ...studio.bomBreakdown.map((item) => `- ${item.label}: ${item.detail} ($${item.price})`),
      `------------------------------------------------`,
      `Total: $${studio.totalPrice}`
    ];
    return lines.join('\n');
  }

  async function copySpec(): Promise<void> {
    try {
      await navigator.clipboard.writeText(buildSpecText());
      copied = true;
      window.setTimeout(() => {
        copied = false;
      }, 1800);
    } catch {
      copied = false;
    }
  }

  function handleSavePreset(e: SubmitEvent): void {
    e.preventDefault();
    studio.savePreset(saveName);
    saveName = '';
  }

  function confirmBuild(): void {
    const code = `KC65-${Math.floor(100000 + Math.random() * 900000)}`;
    orderRef = code;
  }

  function closeSheet(): void {
    orderRef = null;
    studio.showSummarySheet = false;
  }
</script>

{#if studio.showSummarySheet}
  <div class="sheet-scrim" role="presentation" onpointerdown={closeSheet}></div>

  <div
    class="summary-sheet"
    role="dialog"
    aria-modal="true"
    aria-label={studio.t.summary.title}
    data-uiux-topic="topic-04"
  >
    <div class="sheet-header">
      <div>
        <h2 class="sheet-title">{studio.t.summary.title}</h2>
        <p class="sheet-sub mono">{studio.t.summary.subtitle}</p>
      </div>
      <button
        type="button"
        class="close-btn"
        aria-label={studio.t.summary.close}
        onclick={closeSheet}
      >
        <Icons name="close" size={15} />
      </button>
    </div>

    {#if orderRef}
      <div class="confirmed-body">
        <div class="confirmed-icon">
          <Icons name="check" size={22} />
        </div>
        <h3>{studio.t.summary.orderConfirmedTitle}</h3>
        <p class="confirmed-desc">{studio.t.summary.orderConfirmedDesc}</p>

        <div class="ref-box mono">
          <span class="micro-label">{studio.t.summary.orderCodeLabel}</span>
          <strong class="ref-code">{orderRef}</strong>
        </div>

        <button type="button" class="primary-btn" onclick={closeSheet}>
          {studio.t.summary.newBuildBtn}
        </button>
      </div>
    {:else}
      <div class="sheet-body">
        <!-- Itemized BOM Table -->
        <ul class="bom-list">
          {#each studio.bomBreakdown as item (item.label)}
            <li class="bom-row">
              <div class="bom-info">
                <span class="bom-label">{item.label}</span>
                <span class="bom-detail mono">{item.detail}</span>
              </div>
              <span class="bom-price mono">${item.price}</span>
            </li>
          {/each}
        </ul>

        <div class="bom-total">
          <span class="total-label">{studio.t.summary.totalLabel}</span>
          <span class="total-val mono">${studio.totalPrice}</span>
        </div>

        <!-- Inline Save Local Preset -->
        <form class="preset-box" onsubmit={handleSavePreset}>
          <span class="micro-label">{studio.t.summary.savePresetLabel}</span>
          <div class="preset-row">
            <input
              type="text"
              bind:value={saveName}
              placeholder={studio.t.presets.placeholder}
              maxlength="40"
            />
            <button type="submit" class="secondary-btn">{studio.t.presets.saveBtn}</button>
          </div>
        </form>
      </div>

      <div class="sheet-footer">
        <button type="button" class="secondary-btn full" onclick={copySpec}>
          <Icons name={copied ? 'check' : 'copy'} size={14} />
          <span>{copied ? studio.t.summary.copiedSpec : studio.t.summary.copySpec}</span>
        </button>

        <button type="button" class="primary-btn full" onclick={confirmBuild}>
          <span>{studio.t.summary.confirmOrder}</span>
          <span class="mono">· ${studio.totalPrice}</span>
        </button>
      </div>
    {/if}
  </div>
{/if}

<style>
  .sheet-scrim {
    position: fixed;
    inset: 0;
    background: rgba(8, 7, 6, 0.56);
    z-index: calc(var(--z-sheet) - 1);
  }

  .summary-sheet {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(390px, 100vw);
    background: var(--surface-panel-solid);
    border-left: 1px solid var(--border-strong);
    box-shadow: -20px 0 60px rgba(0, 0, 0, 0.65);
    z-index: var(--z-sheet);
    display: flex;
    flex-direction: column;
  }

  .sheet-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 18px 20px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .sheet-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .sheet-sub {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 3px;
  }

  .close-btn {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-xs);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
  }

  .close-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }

  .sheet-body {
    flex: 1;
    overflow-y: auto;
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .bom-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .bom-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .bom-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .bom-label {
    font-size: 12.5px;
    color: var(--text-primary);
  }

  .bom-detail {
    font-size: 11px;
    color: var(--text-muted);
  }

  .bom-price {
    font-size: 12.5px;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .bom-total {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 12px 14px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-accent);
  }

  .total-label {
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .total-val {
    font-size: 20px;
    font-weight: 600;
    color: var(--accent-brass);
  }

  .preset-box {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 6px;
  }

  .preset-row {
    display: flex;
    gap: 8px;
  }

  .preset-row input {
    flex: 1;
    min-width: 0;
    height: 34px;
    padding: 0 10px;
    border-radius: var(--radius-sm);
    background: var(--surface-input);
    border: 1px solid var(--border-strong);
    font-size: 12px;
    color: var(--text-primary);
  }

  .sheet-footer {
    padding: 16px 20px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .primary-btn,
  .secondary-btn {
    height: 36px;
    padding: 0 14px;
    border-radius: var(--radius-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 600;
    transition: background 150ms var(--ease-studio), border-color 150ms var(--ease-studio);
  }

  .primary-btn {
    background: var(--accent-brass);
    color: var(--text-inverse);
  }

  .primary-btn:hover {
    background: var(--accent-brass-hover);
  }

  .secondary-btn {
    background: var(--surface-card);
    border: 1px solid var(--border-strong);
    color: var(--text-primary);
    font-weight: 500;
  }

  .secondary-btn:hover {
    background: var(--surface-card-hover);
    border-color: var(--border-accent);
  }

  .full {
    width: 100%;
  }

  .confirmed-body {
    flex: 1;
    padding: 36px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 14px;
  }

  .confirmed-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(127, 176, 134, 0.16);
    border: 1px solid var(--status-active);
    color: var(--status-active);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .confirmed-desc {
    font-size: 12.5px;
    color: var(--text-secondary);
    line-height: 1.5;
    max-width: 280px;
  }

  .ref-box {
    width: 100%;
    padding: 12px;
    border-radius: var(--radius-sm);
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ref-code {
    font-size: 16px;
    color: var(--accent-brass);
    letter-spacing: 0.08em;
  }
</style>
