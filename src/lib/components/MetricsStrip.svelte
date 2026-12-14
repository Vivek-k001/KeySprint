<script>
  let { wpm, accuracy, timeDisplay, timeLabel, streak } = $props();
</script>

<section class="metrics" aria-label="Live typing metrics">
  <div class="metric-card">
    <span class="metric-label">SPEED</span>
    <span class="metric-value mono">{wpm} <small>WPM</small></span>
  </div>

  <div class="metric-card">
    <span class="metric-label">ACCURACY</span>
    <span class="metric-value mono">{accuracy.toFixed(1)}<small>%</small></span>
  </div>

  <div class="metric-card">
    <span class="metric-label">{timeLabel}</span>
    <span class="metric-value mono">{timeDisplay}</span>
  </div>

  <div class="metric-card">
    <span class="metric-label">STREAK</span>
    <span class="metric-value mono">{streak} <small>KEYS</small></span>
  </div>
</section>

<style>
  .metrics {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .metric-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 0.8rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .metric-label {
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  .metric-value {
    font-size: 1.45rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text);
  }

  .metric-value small {
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--text-muted);
  }

  @media (max-width: 720px) {
    .metrics {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
