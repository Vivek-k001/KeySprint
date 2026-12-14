<script>
  const CARET_STYLES = ['bar', 'hollow', 'underline'];
  const CARET_SPEEDS = {
    snappy: '85ms',
    smooth: '150ms',
    glide: '280ms'
  };
  const SPEED_ORDER = ['snappy', 'smooth', 'glide'];

  function loadPref(key, fallback, allowed) {
    try {
      const val = localStorage.getItem(key);
      return allowed.includes(val) ? val : fallback;
    } catch {
      return fallback;
    }
  }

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
  let linesEl = $state(null);
  let caretStyle = $state(loadPref('keysprint_caret_style', 'bar', CARET_STYLES));
  let caretSpeed = $state(loadPref('keysprint_caret_speed', 'smooth', SPEED_ORDER));
  let caret = $state({ left: 0, top: 0, width: 9, height: 22, ready: false });
  let isTyping = $state(false);
  let blinkTimer = null;

  export function focusArena() {
    arenaEl?.focus();
  }

  function cycleCaretStyle() {
    const next = CARET_STYLES[(CARET_STYLES.indexOf(caretStyle) + 1) % CARET_STYLES.length];
    caretStyle = next;
    try {
      localStorage.setItem('keysprint_caret_style', next);
    } catch {}
    arenaEl?.focus();
  }

  function cycleCaretSpeed() {
    const next = SPEED_ORDER[(SPEED_ORDER.indexOf(caretSpeed) + 1) % SPEED_ORDER.length];
    caretSpeed = next;
    try {
      localStorage.setItem('keysprint_caret_speed', next);
    } catch {}
    arenaEl?.focus();
  }

  function measureCaret() {
    if (!linesEl) return;
    const target = linesEl.querySelector('[data-cursor="true"]');
    if (!target) return;

    const linesRect = linesEl.getBoundingClientRect();
    const charRect = target.getBoundingClientRect();

    caret = {
      left: charRect.left - linesRect.left,
      top: charRect.top - linesRect.top,
      width: charRect.width || 9,
      height: charRect.height || 22,
      ready: true
    };

    target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }

  $effect(() => {
    const _deps = [typed, code, status, caretStyle];
    const raf = requestAnimationFrame(measureCaret);
    return () => cancelAnimationFrame(raf);
  });

  $effect(() => {
    if (typed.length === 0 && status === 'idle') {
      isTyping = false;
      return;
    }
    isTyping = true;
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(() => {
      isTyping = false;
    }, 750);
    return () => clearTimeout(blinkTimer);
  });

  $effect(() => {
    arenaEl?.focus();
    const onResize = () => requestAnimationFrame(measureCaret);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener('resize', onResize);
  });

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
    <div bind:this={linesEl} class="code-lines mono">
      {#if status !== 'finished' && caret.ready}
        <span
          class="smooth-caret {caretStyle}"
          class:blinking={!isTyping && isFocused}
          style:transform="translate3d({caret.left}px, {caret.top}px, 0)"
          style:width={caretStyle === 'bar' ? '2px' : `${Math.max(caret.width, 8)}px`}
          style:height={caretStyle === 'underline' ? '2px' : `${caret.height}px`}
          style:margin-top={caretStyle === 'underline' ? `${caret.height - 2}px` : '0px'}
          style:--caret-duration={CARET_SPEEDS[caretSpeed]}
          aria-hidden="true"
        ></span>
      {/if}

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
                data-cursor={state === 'current' ? 'true' : undefined}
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
    <div class="caret-controls mono">
      <button type="button" class="caret-pill" onclick={cycleCaretStyle} title="Cycle caret style">
        caret: {caretStyle}
      </button>
      <button type="button" class="caret-pill" onclick={cycleCaretSpeed} title="Cycle caret glide speed">
        glide: {caretSpeed}
      </button>
      <span class="auto-indent-note">Enter auto-indents</span>
    </div>
  </div>
</section>

<style>
  .arena-wrap {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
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
    flex: 1;
    min-height: 0;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.9rem 1.15rem;
    outline: none;
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--border-strong) transparent;
    cursor: text;
    transition: border-color 120ms ease;
  }

  .code-arena:focus {
    border-color: var(--border-strong);
  }

  .code-lines {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
    font-size: 0.9rem;
    line-height: 1.5;
    user-select: none;
  }

  .smooth-caret {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
    z-index: 2;
    border-radius: 1.5px;
    will-change: transform;
    transition:
      transform var(--caret-duration, 150ms) cubic-bezier(0, 0.55, 0.45, 1),
      width 120ms ease,
      height 120ms ease,
      margin-top 120ms ease;
  }

  .smooth-caret.bar,
  .smooth-caret.underline {
    background: var(--accent);
  }

  .smooth-caret.hollow {
    background: transparent;
    border: 1.5px solid var(--accent);
    border-radius: 3px;
  }

  .smooth-caret.blinking {
    animation: caret-blink 1.25s ease-out infinite;
  }

  @keyframes caret-blink {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.12;
    }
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

  .caret-controls {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .caret-pill {
    font-size: 0.71rem;
    color: var(--text-muted);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 0.14rem 0.48rem;
    transition: border-color 120ms ease, color 120ms ease;
  }

  .caret-pill:hover {
    border-color: var(--border-strong);
    color: var(--text);
  }

  .auto-indent-note {
    font-size: 0.72rem;
    color: var(--text-dim);
  }
</style>
