<script>
  let {
    snippetTitle,
    language,
    code,
    typed,
    status,
    isFocused,
    onFocus,
    onBlur,
    onKeydown,
    onRestart,
    onSwitchSnippet
  } = $props();

  let arenaEl = $state(null);

  export function focusArena() {
    arenaEl?.focus();
  }

  // Split code into lines with each character's global index for fast O(N) rendering
  let lines = $derived.by(() => {
    const result = [];
    let currentLine = [];
    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      if (ch === '\n') {
        currentLine.push({ index: i, char: '↵', isNewline: true });
        result.push(currentLine);
        currentLine = [];
      } else {
        currentLine.push({ index: i, char: ch, isNewline: false });
      }
    }
    if (currentLine.length > 0) {
      result.push(currentLine);
    }
    return result;
  });

  let cursor = $derived(typed.length);
  let progressPct = $derived(
    code.length > 0 ? Math.min(100, Math.round((cursor / code.length) * 100)) : 0
  );
</script>

<section class="arena-wrap">
  <div class="arena-meta">
    <div class="file-tag mono">
      <span class="dot" aria-hidden="true"></span>
      <span>{snippetTitle}</span>
      <span class="sep">·</span>
      <span class="lang-tag">{language}</span>
    </div>
    <div class="progress-text mono">{progressPct}%</div>
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={arenaEl}
    class="code-arena"
    class:blurred={!isFocused && status !== 'finished'}
    tabindex="0"
    role="textbox"
    aria-label="Code typing area"
    aria-multiline="true"
    onfocus={onFocus}
    onblur={onBlur}
    onkeydown={onKeydown}
    onclick={() => arenaEl?.focus()}
  >
    <div class="code-lines mono">
      {#each lines as line, lineIdx}
        <div class="code-line">
          <span class="line-num">{String(lineIdx + 1).padStart(2, '0')}</span>
          <span class="line-content">
            {#each line as token}
              {@const state =
                token.index < cursor
                  ? typed[token.index] === code[token.index]
                    ? 'correct'
                    : 'incorrect'
                  : token.index === cursor && status !== 'finished'
                    ? 'current'
                    : 'pending'}
              <span
                class="ch {state}"
                class:newline-mark={token.isNewline}
              >{token.isNewline ? (state === 'current' ? '↵' : ' ') : token.char}</span>
            {/each}
          </span>
        </div>
      {/each}
    </div>

    {#if !isFocused && status !== 'finished'}
      <div class="focus-banner">
        <span class="mono">Click here or press any key to focus</span>
      </div>
    {/if}
  </div>

  <div class="arena-footer">
    <div class="hints mono">
      <button type="button" class="hint-btn" onclick={onRestart}>
        <kbd>Tab</kbd> restart
      </button>
      <span class="sep">·</span>
      <button type="button" class="hint-btn" onclick={onSwitchSnippet}>
        <kbd>Esc</kbd> switch snippet
      </button>
    </div>
    <div class="auto-indent-note mono">Enter auto-indents next line</div>
  </div>
</section>

<style>
  .arena-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .arena-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.76rem;
    color: var(--text-muted);
    padding: 0 0.15rem;
  }

  .file-tag {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--accent);
  }

  .sep {
    color: var(--text-dim);
  }

  .code-arena {
    position: relative;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 1.25rem 1.35rem;
    min-height: 250px;
    outline: none;
    overflow-x: auto;
    cursor: text;
    transition: border-color 120ms ease;
  }

  .code-arena:focus {
    border-color: var(--border-strong);
  }

  .code-lines {
    display: flex;
    flex-direction: column;
    gap: 0.18rem;
    font-size: 0.96rem;
    line-height: 1.65;
    user-select: none;
  }

  .code-line {
    display: flex;
    align-items: baseline;
    white-space: pre;
  }

  .line-num {
    width: 2.2rem;
    flex-shrink: 0;
    color: var(--text-dim);
    font-size: 0.78rem;
    user-select: none;
  }

  .line-content {
    flex: 1;
  }

  .ch {
    position: relative;
    border-radius: 2px;
  }

  .ch.pending {
    color: var(--text-muted);
  }

  .ch.correct {
    color: var(--text);
  }

  .ch.incorrect {
    color: var(--bad);
    background: var(--bad-tint);
  }

  .ch.current {
    color: var(--text);
    box-shadow: inset 2px 0 0 0 var(--accent);
    background: var(--accent-tint);
  }

  .ch.newline-mark {
    display: inline-block;
    min-width: 0.65rem;
    color: var(--text-dim);
  }

  .code-arena.blurred .code-lines {
    opacity: 0.45;
  }

  .focus-banner {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .focus-banner span {
    background: var(--bg);
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    padding: 0.45rem 0.85rem;
    font-size: 0.8rem;
    color: var(--text);
  }

  .arena-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.75rem;
    color: var(--text-muted);
    padding: 0 0.15rem;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .hints {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .hint-btn {
    color: var(--text-muted);
    font-size: 0.75rem;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .hint-btn:hover {
    color: var(--text);
  }

  kbd {
    font-family: inherit;
    font-size: 0.7rem;
    padding: 0.12rem 0.4rem;
    border: 1px solid var(--border-strong);
    border-radius: 4px;
    background: var(--surface);
    color: var(--text);
  }

  .auto-indent-note {
    font-size: 0.72rem;
    color: var(--text-dim);
  }
</style>
