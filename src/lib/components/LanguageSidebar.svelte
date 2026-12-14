<script>
  import { LANGUAGES } from '../snippets.js';

  let { language, personalBests = {}, onSelectLanguage } = $props();
</script>

<aside class="sidebar" aria-label="Language tracks">
  <div class="sidebar-header">
    <span class="sidebar-title">LANGUAGES</span>
    <span class="sidebar-count mono">{LANGUAGES.length}</span>
  </div>

  <nav class="track-list">
    {#each LANGUAGES as lang}
      {@const pb = personalBests[lang]}
      <button
        type="button"
        class="track-btn"
        class:active={language === lang}
        onclick={() => onSelectLanguage(lang)}
      >
        <span class="track-name">{lang}</span>
        {#if pb > 0}
          <span class="track-pb mono">{pb}</span>
        {/if}
      </button>
    {/each}
  </nav>
</aside>

<style>
  .sidebar {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.75rem 0.6rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    align-self: stretch;
  }

  .sidebar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0.45rem;
  }

  .sidebar-title {
    font-size: 0.66rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  .sidebar-count {
    font-size: 0.66rem;
    color: var(--text-dim);
  }

  .track-list {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .track-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    padding: 0.46rem 0.6rem;
    border-radius: 5px;
    border-left: 2px solid transparent;
    font-size: 0.82rem;
    font-weight: 500;
    color: var(--text-muted);
    text-align: left;
    transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
  }

  .track-btn:hover {
    color: var(--text);
    background: var(--surface-subtle);
  }

  .track-btn.active {
    color: var(--text);
    background: var(--accent-tint);
    border-left-color: var(--accent);
  }

  .track-pb {
    font-size: 0.68rem;
    color: var(--good);
  }

  @media (max-width: 900px) {
    .sidebar {
      padding: 0.65rem 0.75rem;
    }

    .track-list {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .track-btn {
      width: auto;
      padding: 0.35rem 0.62rem;
      border-left: 1px solid var(--border);
      border: 1px solid var(--border);
    }

    .track-btn.active {
      border-color: var(--accent);
    }
  }
</style>
