<script>
  import { LANGUAGES } from '../snippets.js';

  const MODES = [
    { id: '15', label: '15s' },
    { id: '30', label: '30s' },
    { id: '60', label: '60s' },
    { id: 'snippet', label: 'Snippet' }
  ];

  let {
    language,
    mode,
    soundEnabled,
    theme,
    bestWpm = 0,
    onSelectLanguage,
    onSelectMode,
    onToggleSound,
    onToggleTheme
  } = $props();
</script>

<header class="topbar">
  <div class="brand">
    <span class="brand-mark" aria-hidden="true">&gt;_</span>
    <span class="brand-name mono">KeySprint</span>
  </div>

  <nav class="lang-tabs" aria-label="Language track">
    {#each LANGUAGES as lang}
      <button
        type="button"
        class="lang-tab"
        class:active={language === lang}
        onclick={() => onSelectLanguage(lang)}
      >
        {lang}
      </button>
    {/each}
  </nav>

  <div class="controls">
    <div class="mode-group" role="group" aria-label="Sprint mode">
      {#each MODES as m}
        <button
          type="button"
          class="mode-btn mono"
          class:active={mode === m.id}
          onclick={() => onSelectMode(m.id)}
        >
          {m.label}
        </button>
      {/each}
    </div>

    <div class="utility-group">
      {#if bestWpm > 0}
        <span class="pb-badge mono" title="Personal best for {language}">
          PB {bestWpm}
        </span>
      {/if}

      <button
        type="button"
        class="icon-btn mono"
        class:active={soundEnabled}
        onclick={onToggleSound}
        title={soundEnabled ? 'Mute key sound' : 'Enable key sound'}
        aria-label="Toggle key sound"
      >
        {soundEnabled ? 'SFX ON' : 'SFX OFF'}
      </button>

      <button
        type="button"
        class="icon-btn mono"
        onclick={onToggleTheme}
        title="Switch color theme"
        aria-label="Toggle light/dark theme"
      >
        {theme === 'dark' ? 'LIGHT' : 'DARK'}
      </button>
    </div>
  </div>
</header>

<style>
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem 0;
    border-bottom: 1px solid var(--border);
    flex-wrap: wrap;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }

  .brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border: 1px solid var(--border-strong);
    border-radius: 5px;
    background: var(--surface);
    color: var(--accent);
    font-size: 0.72rem;
    font-weight: 600;
    font-family: 'JetBrains Mono', monospace;
  }

  .brand-name {
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .lang-tabs {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    flex-wrap: wrap;
  }

  .lang-tab {
    padding: 0.45rem 0.75rem;
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--text-muted);
    border-bottom: 2px solid transparent;
    transition: color 120ms ease, border-color 120ms ease;
  }

  .lang-tab:hover {
    color: var(--text);
  }

  .lang-tab.active {
    color: var(--text);
    border-bottom-color: var(--accent);
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }

  .mode-group {
    display: inline-flex;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--surface);
    overflow: hidden;
  }

  .mode-btn {
    padding: 0.36rem 0.62rem;
    font-size: 0.76rem;
    color: var(--text-muted);
    border-right: 1px solid var(--border);
    transition: background-color 120ms ease, color 120ms ease;
  }

  .mode-btn:last-child {
    border-right: none;
  }

  .mode-btn:hover {
    color: var(--text);
  }

  .mode-btn.active {
    background: var(--accent-tint);
    color: var(--accent);
    font-weight: 600;
  }

  .utility-group {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .pb-badge {
    font-size: 0.72rem;
    padding: 0.32rem 0.52rem;
    border: 1px solid var(--border);
    border-radius: 5px;
    background: var(--surface);
    color: var(--good);
  }

  .icon-btn {
    font-size: 0.72rem;
    padding: 0.34rem 0.56rem;
    border: 1px solid var(--border);
    border-radius: 5px;
    background: var(--surface);
    color: var(--text-muted);
    transition: border-color 120ms ease, color 120ms ease;
  }

  .icon-btn:hover {
    border-color: var(--border-strong);
    color: var(--text);
  }

  .icon-btn.active {
    border-color: var(--accent);
    color: var(--accent);
  }
</style>
