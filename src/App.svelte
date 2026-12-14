<script>
  import { getNextSnippet } from './lib/snippets.js';
  import { SWITCH_PROFILES, playKeyClick, unlockAudio } from './lib/sound.js';
  import TopBar from './lib/components/TopBar.svelte';
  import LanguageSidebar from './lib/components/LanguageSidebar.svelte';
  import MetricsStrip from './lib/components/MetricsStrip.svelte';
  import CodeArena from './lib/components/CodeArena.svelte';
  import KeystrokeHeatmap from './lib/components/KeystrokeHeatmap.svelte';
  import WpmChart from './lib/components/WpmChart.svelte';
  import RunSummary from './lib/components/RunSummary.svelte';

  const SHIFT_TO_BASE = {
    '~': '`',
    '!': '1',
    '@': '2',
    '#': '3',
    '$': '4',
    '%': '5',
    '^': '6',
    '&': '7',
    '*': '8',
    '(': '9',
    ')': '0',
    '_': '-',
    '+': '=',
    '{': '[',
    '}': ']',
    '|': '\\',
    ':': ';',
    '"': "'",
    '<': ',',
    '>': '.',
    '?': '/'
  };

  function normalizeKeyForHeatmap(ch) {
    if (ch === '\n') return 'Enter';
    if (ch === ' ') return ' ';
    if (SHIFT_TO_BASE[ch]) return SHIFT_TO_BASE[ch];
    return ch.toLowerCase();
  }

  function loadBests() {
    try {
      return JSON.parse(localStorage.getItem('keysprint_bests') || '{}');
    } catch {
      return {};
    }
  }

  function loadTheme() {
    try {
      return localStorage.getItem('keysprint_theme') || 'dark';
    } catch {
      return 'dark';
    }
  }

  function loadSoundProfile() {
    try {
      const saved = localStorage.getItem('keysprint_sound_profile');
      return SWITCH_PROFILES.includes(saved) ? saved : 'thock';
    } catch {
      return 'thock';
    }
  }

  let language = $state('Dart / Flutter');
  let mode = $state('30'); // '15' | '30' | '60' | 'snippet'
  let snippet = $state(getNextSnippet('Dart / Flutter'));
  let soundEnabled = $state(false);
  let soundProfile = $state(loadSoundProfile());
  let theme = $state(loadTheme());
  let personalBests = $state(loadBests());

  let typed = $state('');
  let status = $state('idle'); // 'idle' | 'running' | 'finished'
  let isFocused = $state(true);
  let startTime = $state(0);
  let elapsedMs = $state(0);
  let totalKeystrokes = $state(0);
  let correctKeystrokes = $state(0);
  let streak = $state(0);
  let bestStreak = $state(0);
  let keyStats = $state({});
  let wpmSamples = $state([]);
  let isNewBest = $state(false);

  let arenaRef = $state(null);

  $effect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('keysprint_theme', theme);
    } catch {}
  });

  // Live 100ms ticker + 1-second WPM sampling while running
  $effect(() => {
    if (status !== 'running') return;
    let lastSampleSec = 0;

    const timer = setInterval(() => {
      const now = performance.now();
      elapsedMs = now - startTime;
      const currentSec = Math.floor(elapsedMs / 1000);

      if (currentSec > lastSampleSec) {
        lastSampleSec = currentSec;
        wpmSamples = [...wpmSamples, { second: currentSec, wpm: computeWpm(elapsedMs) }];
      }

      if (mode !== 'snippet') {
        const limitMs = Number(mode) * 1000;
        if (elapsedMs >= limitMs) {
          elapsedMs = limitMs;
          finishRun();
        }
      }
    }, 100);

    return () => clearInterval(timer);
  });

  let correctChars = $derived.by(() => {
    let count = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === snippet.code[i]) count++;
    }
    return count;
  });

  function computeWpm(ms) {
    const minutes = Math.max(ms, 500) / 60000;
    return Math.round(correctChars / 5 / minutes);
  }

  let wpm = $derived(status === 'idle' ? 0 : computeWpm(elapsedMs));

  let rawWpm = $derived.by(() => {
    if (status === 'idle') return 0;
    const minutes = Math.max(elapsedMs, 500) / 60000;
    return Math.round(typed.length / 5 / minutes);
  });

  let accuracy = $derived(
    totalKeystrokes === 0 ? 100 : (correctKeystrokes / totalKeystrokes) * 100
  );

  let timeDisplay = $derived.by(() => {
    const totalSeconds =
      mode === 'snippet'
        ? Math.floor(elapsedMs / 1000)
        : Math.max(0, Math.ceil((Number(mode) * 1000 - elapsedMs) / 1000));
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  });

  let timeLabel = $derived(mode === 'snippet' ? 'ELAPSED' : 'TIME REMAINING');

  function resetRun(nextSnippet = null) {
    if (nextSnippet) snippet = nextSnippet;
    typed = '';
    status = 'idle';
    startTime = 0;
    elapsedMs = 0;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    streak = 0;
    bestStreak = 0;
    keyStats = {};
    wpmSamples = [];
    isNewBest = false;
    queueMicrotask(() => arenaRef?.focusArena());
  }

  function finishRun() {
    if (status === 'finished') return;
    status = 'finished';
    const finalSec = Math.max(1, Math.round(elapsedMs / 1000));
    const finalWpm = computeWpm(elapsedMs);
    if (
      wpmSamples.length === 0 ||
      wpmSamples[wpmSamples.length - 1].second < finalSec
    ) {
      wpmSamples = [...wpmSamples, { second: finalSec, wpm: finalWpm }];
    }

    const prevBest = personalBests[language] ?? 0;
    if (finalWpm > prevBest && accuracy >= 80) {
      isNewBest = true;
      personalBests = { ...personalBests, [language]: finalWpm };
      try {
        localStorage.setItem('keysprint_bests', JSON.stringify(personalBests));
      } catch {}
    }
  }

  function recordKeyHit(expectedChar, isMatch) {
    const k = normalizeKeyForHeatmap(expectedChar);
    const prev = keyStats[k] || { hits: 0, errors: 0 };
    keyStats = {
      ...keyStats,
      [k]: {
        hits: prev.hits + 1,
        errors: prev.errors + (isMatch ? 0 : 1)
      }
    };
  }

  function handleKeydown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      resetRun();
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      resetRun(getNextSnippet(language, snippet.id));
      return;
    }

    if (status === 'finished') return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === 'Backspace') {
      event.preventDefault();
      if (typed.length > 0) {
        typed = typed.slice(0, -1);
        if (soundEnabled) playKeyClick(true, ' ', soundProfile);
      }
      return;
    }

    let inputChar = null;
    if (event.key === 'Enter') {
      inputChar = '\n';
    } else if (event.key.length === 1) {
      inputChar = event.key;
    }

    if (inputChar === null) return;
    event.preventDefault();

    if (status === 'idle') {
      status = 'running';
      startTime = performance.now();
      elapsedMs = 0;
    }

    const pos = typed.length;
    if (pos >= snippet.code.length) return;

    const expected = snippet.code[pos];
    const isMatch = inputChar === expected;

    totalKeystrokes += 1;
    if (isMatch) {
      correctKeystrokes += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }

    recordKeyHit(expected, isMatch);
    if (soundEnabled) playKeyClick(isMatch, inputChar, soundProfile);

    let nextTyped = typed + inputChar;

    // Auto-indent past leading spaces after matching a newline
    if (inputChar === '\n' && isMatch) {
      while (
        nextTyped.length < snippet.code.length &&
        snippet.code[nextTyped.length] === ' '
      ) {
        nextTyped += ' ';
      }
    }

    typed = nextTyped;

    if (typed.length >= snippet.code.length) {
      elapsedMs = performance.now() - startTime;
      finishRun();
    }
  }

  function selectLanguage(lang) {
    language = lang;
    resetRun(getNextSnippet(lang));
  }

  function selectMode(nextMode) {
    mode = nextMode;
    resetRun();
  }

  async function toggleSound() {
    const next = !soundEnabled;
    soundEnabled = next;
    if (next) {
      await unlockAudio();
      playKeyClick(true, 'f', soundProfile);
    }
    queueMicrotask(() => arenaRef?.focusArena());
  }

  async function cycleSoundProfile() {
    const idx = SWITCH_PROFILES.indexOf(soundProfile);
    const next = SWITCH_PROFILES[(idx + 1) % SWITCH_PROFILES.length];
    soundProfile = next;
    try {
      localStorage.setItem('keysprint_sound_profile', next);
    } catch {}
    await unlockAudio();
    playKeyClick(true, 'f', next);
    queueMicrotask(() => arenaRef?.focusArena());
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    queueMicrotask(() => arenaRef?.focusArena());
  }
</script>

<div class="shell">
  <TopBar
    {language}
    {mode}
    {soundEnabled}
    {soundProfile}
    {theme}
    bestWpm={personalBests[language] ?? 0}
    onSelectMode={selectMode}
    onToggleSound={toggleSound}
    onCycleSoundProfile={cycleSoundProfile}
    onToggleTheme={toggleTheme}
  />

  <div class="main-grid">
    <LanguageSidebar
      {language}
      {personalBests}
      onSelectLanguage={selectLanguage}
    />

    <main class="workspace">
      <MetricsStrip
        {wpm}
        {accuracy}
        {timeDisplay}
        {timeLabel}
        {streak}
      />

      {#if status === 'finished'}
        <RunSummary
          {wpm}
          {rawWpm}
          {accuracy}
          {bestStreak}
          {isNewBest}
          onRestart={() => resetRun()}
          onNextSnippet={() => resetRun(getNextSnippet(language, snippet.id))}
        />
      {/if}

      <CodeArena
        bind:this={arenaRef}
        snippetTitle={snippet.title}
        {language}
        code={snippet.code}
        {typed}
        {status}
        {isFocused}
        onFocus={() => (isFocused = true)}
        onBlur={() => (isFocused = false)}
        onKeydown={handleKeydown}
        onRestart={() => resetRun()}
        onSwitchSnippet={() => resetRun(getNextSnippet(language, snippet.id))}
      />

      <section class="analytics-grid" aria-label="Session analytics">
        <KeystrokeHeatmap {keyStats} />
        <WpmChart samples={wpmSamples} />
      </section>
    </main>
  </div>
</div>

<style>
  .shell {
    width: 100%;
    height: 100dvh;
    overflow: hidden;
    padding: 0 1.15rem 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .main-grid {
    display: grid;
    grid-template-columns: 205px minmax(0, 1fr);
    gap: 0.85rem;
    flex: 1;
    min-height: 0;
  }

  .workspace {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    min-height: 0;
  }

  .analytics-grid {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 0.75rem;
    flex-shrink: 0;
  }

  @media (max-width: 900px) {
    .shell {
      height: auto;
      min-height: 100dvh;
      overflow: visible;
      padding-bottom: 1.5rem;
    }

    .main-grid {
      grid-template-columns: 1fr;
    }

    .analytics-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
