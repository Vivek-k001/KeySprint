<script>
  const ROWS = [
    [
      { id: '`', label: '`' },
      { id: '1', label: '1' },
      { id: '2', label: '2' },
      { id: '3', label: '3' },
      { id: '4', label: '4' },
      { id: '5', label: '5' },
      { id: '6', label: '6' },
      { id: '7', label: '7' },
      { id: '8', label: '8' },
      { id: '9', label: '9' },
      { id: '0', label: '0' },
      { id: '-', label: '-' },
      { id: '=', label: '=' },
      { id: 'Backspace', label: '⌫', wide: 1.7 }
    ],
    [
      { id: 'Tab', label: 'Tab', wide: 1.4 },
      { id: 'q', label: 'Q' },
      { id: 'w', label: 'W' },
      { id: 'e', label: 'E' },
      { id: 'r', label: 'R' },
      { id: 't', label: 'T' },
      { id: 'y', label: 'Y' },
      { id: 'u', label: 'U' },
      { id: 'i', label: 'I' },
      { id: 'o', label: 'O' },
      { id: 'p', label: 'P' },
      { id: '[', label: '[' },
      { id: ']', label: ']' },
      { id: '\\', label: '\\', wide: 1.3 }
    ],
    [
      { id: 'Caps', label: 'Caps', wide: 1.65 },
      { id: 'a', label: 'A' },
      { id: 's', label: 'S' },
      { id: 'd', label: 'D' },
      { id: 'f', label: 'F' },
      { id: 'g', label: 'G' },
      { id: 'h', label: 'H' },
      { id: 'j', label: 'J' },
      { id: 'k', label: 'K' },
      { id: 'l', label: 'L' },
      { id: ';', label: ';' },
      { id: "'", label: "'" },
      { id: 'Enter', label: 'Enter', wide: 1.95 }
    ],
    [
      { id: 'ShiftL', label: 'Shift', wide: 2.1 },
      { id: 'z', label: 'Z' },
      { id: 'x', label: 'X' },
      { id: 'c', label: 'C' },
      { id: 'v', label: 'V' },
      { id: 'b', label: 'B' },
      { id: 'n', label: 'N' },
      { id: 'm', label: 'M' },
      { id: ',', label: ',' },
      { id: '.', label: '.' },
      { id: '/', label: '/' },
      { id: 'ShiftR', label: 'Shift', wide: 2.4 }
    ],
    [
      { id: ' ', label: 'Space', wide: 6.5 }
    ]
  ];

  let { keyStats = {} } = $props();

  function getKeyTier(keyId) {
    const stat = keyStats[keyId];
    if (!stat || stat.hits === 0) return 'idle';
    const errRate = stat.errors / stat.hits;
    if (errRate === 0) return 'good';
    if (errRate <= 0.15) return 'warn';
    return 'bad';
  }

  function getTooltip(keyId, label) {
    const stat = keyStats[keyId];
    if (!stat || stat.hits === 0) return `${label}: no hits yet`;
    const acc = Math.round(((stat.hits - stat.errors) / stat.hits) * 100);
    return `${label}: ${stat.hits} hits · ${stat.errors} err (${acc}% acc)`;
  }
</script>

<div class="panel">
  <div class="panel-header">
    <span class="panel-title">KEYSTROKE HEATMAP</span>
    <div class="legend mono">
      <span class="leg"><i class="sw good"></i>100%</span>
      <span class="leg"><i class="sw warn"></i>85–99%</span>
      <span class="leg"><i class="sw bad"></i>&lt;85%</span>
    </div>
  </div>

  <div class="keyboard" role="img" aria-label="QWERTY keystroke accuracy heatmap">
    {#each ROWS as row}
      <div class="kb-row">
        {#each row as key}
          {@const tier = getKeyTier(key.id)}
          <div
            class="keycap mono {tier}"
            style:flex={key.wide ?? 1}
            title={getTooltip(key.id, key.label)}
          >
            {key.label}
          </div>
        {/each}
      </div>
    {/each}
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
    gap: 0.5rem;
    height: 100%;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .panel-title {
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  .legend {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    font-size: 0.68rem;
    color: var(--text-muted);
  }

  .leg {
    display: inline-flex;
    align-items: center;
    gap: 0.28rem;
  }

  .sw {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }

  .sw.good {
    background: var(--good);
  }

  .sw.warn {
    background: var(--warn);
  }

  .sw.bad {
    background: var(--bad);
  }

  .keyboard {
    display: flex;
    flex-direction: column;
    gap: 0.22rem;
  }

  .kb-row {
    display: flex;
    gap: 0.22rem;
  }

  .keycap {
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    border: 1px solid var(--border);
    background: var(--key-idle);
    color: var(--text-muted);
    font-size: 0.62rem;
    font-weight: 500;
    user-select: none;
    transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
  }

  .keycap.good {
    background: var(--good-tint);
    border-color: var(--good);
    color: var(--good);
  }

  .keycap.warn {
    background: var(--warn-tint);
    border-color: var(--warn);
    color: var(--warn);
  }

  .keycap.bad {
    background: var(--bad-tint);
    border-color: var(--bad);
    color: var(--bad);
  }
</style>
