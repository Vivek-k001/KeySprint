<script>
  let { samples = [] } = $props();

  const W = 620;
  const H = 128;
  const PAD_L = 32;
  const PAD_R = 14;
  const PAD_T = 14;
  const PAD_B = 18;

  let plotW = W - PAD_L - PAD_R;
  let plotH = H - PAD_T - PAD_B;

  let maxWpm = $derived.by(() => {
    const peak = samples.reduce((m, s) => Math.max(m, s.wpm), 0);
    return Math.max(60, Math.ceil(peak / 20) * 20);
  });

  let peakSample = $derived.by(() => {
    if (samples.length === 0) return null;
    return samples.reduce((best, s) => (s.wpm >= best.wpm ? s : best), samples[0]);
  });

  let maxSecond = $derived(
    samples.length > 1 ? samples[samples.length - 1].second : 1
  );

  function xFor(sec) {
    if (samples.length <= 1) return PAD_L;
    const minSec = samples[0].second;
    const span = Math.max(1, maxSecond - minSec);
    return PAD_L + ((sec - minSec) / span) * plotW;
  }

  function yFor(wpm) {
    return PAD_T + plotH - (Math.min(wpm, maxWpm) / maxWpm) * plotH;
  }

  let points = $derived(
    samples.map((s) => `${xFor(s.second).toFixed(1)},${yFor(s.wpm).toFixed(1)}`).join(' ')
  );

  let yTicks = $derived([0, Math.round(maxWpm / 2), maxWpm]);
</script>

<div class="panel">
  <div class="panel-header">
    <span class="panel-title">WPM OVER TIME</span>
    {#if peakSample && peakSample.wpm > 0}
      <span class="peak-badge mono">PEAK {peakSample.wpm} WPM</span>
    {:else}
      <span class="idle-note mono">Waiting for input</span>
    {/if}
  </div>

  <div class="chart-wrap">
    <svg viewBox="0 0 {W} {H}" class="chart" aria-label="WPM over time line chart">
      {#each yTicks as tick}
        {@const y = yFor(tick)}
        <line
          x1={PAD_L}
          y1={y}
          x2={W - PAD_R}
          y2={y}
          stroke="var(--border)"
          stroke-width="1"
        />
        <text
          x={PAD_L - 6}
          y={y + 3}
          text-anchor="end"
          class="axis-label"
        >
          {tick}
        </text>
      {/each}

      {#if samples.length >= 2}
        <polyline
          fill="none"
          stroke="var(--accent)"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
          {points}
        />
      {/if}

      {#if peakSample && samples.length >= 1}
        <circle
          cx={xFor(peakSample.second)}
          cy={yFor(peakSample.wpm)}
          r="3.5"
          fill="var(--accent)"
        />
      {/if}

      {#if samples.length >= 1}
        <text x={PAD_L} y={H - 5} text-anchor="start" class="axis-label">
          {samples[0].second}s
        </text>
        {#if samples.length > 1}
          <text x={W - PAD_R} y={H - 5} text-anchor="end" class="axis-label">
            {maxSecond}s
          </text>
        {/if}
      {/if}
    </svg>
  </div>
</div>

<style>
  .panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.7rem 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    height: 100%;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .panel-title {
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  .peak-badge {
    font-size: 0.7rem;
    color: var(--accent);
    background: var(--accent-tint);
    border: 1px solid var(--accent);
    border-radius: 4px;
    padding: 0.12rem 0.45rem;
  }

  .idle-note {
    font-size: 0.7rem;
    color: var(--text-dim);
  }

  .chart-wrap {
    width: 100%;
    flex: 1;
    display: flex;
    align-items: center;
  }

  .chart {
    width: 100%;
    height: 100%;
    max-height: 142px;
    display: block;
  }

  .axis-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 9px;
    fill: var(--text-muted);
  }
</style>
