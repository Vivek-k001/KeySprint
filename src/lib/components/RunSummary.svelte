<script>
  let {
    wpm,
    rawWpm,
    accuracy,
    bestStreak,
    isNewBest = false,
    onRestart,
    onNextSnippet
  } = $props();
</script>

<section class="summary" aria-label="Sprint results">
  <div class="summary-left">
    <div class="summary-title-row">
      <span class="summary-title">SPRINT COMPLETE</span>
      {#if isNewBest}
        <span class="new-pb mono">NEW PERSONAL BEST</span>
      {/if}
    </div>
    <div class="summary-stats mono">
      <span><strong>{wpm}</strong> WPM</span>
      <span class="sep">·</span>
      <span><strong>{rawWpm}</strong> RAW</span>
      <span class="sep">·</span>
      <span><strong>{accuracy.toFixed(1)}%</strong> ACC</span>
      <span class="sep">·</span>
      <span><strong>{bestStreak}</strong> BEST STREAK</span>
    </div>
  </div>

  <div class="summary-actions">
    <button type="button" class="btn-secondary mono" onclick={onRestart}>
      Restart (Tab)
    </button>
    <button type="button" class="btn-primary mono" onclick={onNextSnippet}>
      Next Snippet (Esc)
    </button>
  </div>
</section>

<style>
  .summary {
    background: var(--surface);
    border: 1px solid var(--accent);
    border-radius: 8px;
    padding: 0.6rem 0.95rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
    flex-wrap: wrap;
    flex-shrink: 0;
  }

  .summary-left {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .summary-title-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .summary-title {
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .new-pb {
    font-size: 0.66rem;
    padding: 0.1rem 0.42rem;
    border-radius: 4px;
    background: var(--good-tint);
    border: 1px solid var(--good);
    color: var(--good);
  }

  .summary-stats {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    font-size: 0.92rem;
    color: var(--text-muted);
    flex-wrap: wrap;
  }

  .summary-stats strong {
    color: var(--text);
  }

  .sep {
    color: var(--text-dim);
  }

  .summary-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .btn-secondary,
  .btn-primary {
    font-size: 0.76rem;
    padding: 0.45rem 0.8rem;
    border-radius: 5px;
    border: 1px solid var(--border-strong);
    transition: border-color 120ms ease, background-color 120ms ease;
  }

  .btn-secondary {
    background: var(--bg);
    color: var(--text);
  }

  .btn-secondary:hover {
    border-color: var(--text-muted);
  }

  .btn-primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #ffffff;
    font-weight: 600;
  }
</style>
