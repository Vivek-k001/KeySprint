/**
 * Curated real-world code snippets organized by language track.
 * Kept clean and idiomatic for realistic developer typing practice.
 */
export const LANGUAGES = ['JavaScript', 'Python', 'Dart / Flutter', 'SQL', 'Svelte'];

export const SNIPPETS = {
  JavaScript: [
    {
      id: 'js-fetch-retry',
      title: 'fetchWithRetry.js',
      code: `async function fetchWithRetry(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
      return await response.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 250 * attempt));
    }
  }
}`
    },
    {
      id: 'js-debounce',
      title: 'debounce.js',
      code: `export function debounce(fn, delay = 200) {
  let timerId = null;
  return (...args) => {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delay);
  };
}`
    },
    {
      id: 'js-group-by',
      title: 'groupBy.js',
      code: `export function groupBy(items, selectKey) {
  return items.reduce((acc, item) => {
    const key = selectKey(item);
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
    return acc;
  }, {});
}`
    }
  ],

  Python: [
    {
      id: 'py-lru-cache',
      title: 'rate_limiter.py',
      code: `from collections import deque
import time

class RateLimiter:
    def __init__(self, limit: int, window: float):
        self.limit = limit
        self.window = window
        self.hits = deque()

    def allow(self) -> bool:
        now = time.monotonic()
        while self.hits and now - self.hits[0] > self.window:
            self.hits.popleft()
        if len(self.hits) >= self.limit:
            return False
        self.hits.append(now)
        return True`
    },
    {
      id: 'py-fastapi-route',
      title: 'routes.py',
      code: `from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/tasks")

class TaskCreate(BaseModel):
    title: str
    priority: int = 1

@router.post("/", status_code=201)
async def create_task(payload: TaskCreate):
    if not payload.title.strip():
        raise HTTPException(status_code=400, detail="Title required")
    return {"id": 1, "title": payload.title, "priority": payload.priority}`
    },
    {
      id: 'py-merge-intervals',
      title: 'intervals.py',
      code: `def merge_intervals(intervals: list[tuple[int, int]]):
    if not intervals:
        return []
    ordered = sorted(intervals, key=lambda pair: pair[0])
    merged = [ordered[0]]
    for start, end in ordered[1:]:
        prev_start, prev_end = merged[-1]
        if start <= prev_end:
            merged[-1] = (prev_start, max(prev_end, end))
        else:
            merged.append((start, end))
    return merged`
    }
  ],

  'Dart / Flutter': [
    {
      id: 'dart-custom-card',
      title: 'custom_card.dart',
      code: `import 'package:flutter/material.dart';

class CustomCard extends StatelessWidget {
  final String title;
  const CustomCard({super.key, required this.title});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(8.0),
      ),
      child: Text(title),
    );
  }
}`
    },
    {
      id: 'dart-fetch-users',
      title: 'user_service.dart',
      code: `Future<List<User>> fetchUsers() async {
  final response = await http.get(
    Uri.parse('https://api.keysprint.dev/users'),
  );
  if (response.statusCode == 200) {
    final List<dynamic> data = jsonDecode(response.body);
    return data.map((e) => User.fromJson(e)).toList();
  }
  throw Exception('Failed to load users');
}`
    },
    {
      id: 'dart-counter-notifier',
      title: 'sprint_controller.dart',
      code: `class SprintController extends ChangeNotifier {
  int _streak = 0;
  bool _active = false;

  int get streak => _streak;
  bool get isActive => _active;

  void recordHit(bool correct) {
    _active = true;
    _streak = correct ? _streak + 1 : 0;
    notifyListeners();
  }
}`
    }
  ],

  SQL: [
    {
      id: 'sql-cohort-retention',
      title: 'cohort_summary.sql',
      code: `WITH active_users AS (
  SELECT
    user_id,
    DATE_TRUNC('month', created_at) AS cohort_month
  FROM events
  WHERE event_name = 'session_completed'
)
SELECT
  cohort_month,
  COUNT(DISTINCT user_id) AS total_users
FROM active_users
GROUP BY cohort_month
ORDER BY cohort_month DESC;`
    },
    {
      id: 'sql-top-per-group',
      title: 'leaderboard.sql',
      code: `SELECT
  language,
  username,
  wpm,
  RANK() OVER (
    PARTITION BY language
    ORDER BY wpm DESC
  ) AS rank_in_track
FROM sprint_runs
WHERE accuracy >= 95.0
ORDER BY language, rank_in_track
LIMIT 20;`
    },
    {
      id: 'sql-upsert-profile',
      title: 'upsert_best.sql',
      code: `INSERT INTO personal_bests (user_id, track, best_wpm, updated_at)
VALUES ($1, $2, $3, NOW())
ON CONFLICT (user_id, track)
DO UPDATE SET
  best_wpm = GREATEST(personal_bests.best_wpm, EXCLUDED.best_wpm),
  updated_at = NOW();`
    }
  ],

  Svelte: [
    {
      id: 'svelte-runes-timer',
      title: 'Stopwatch.svelte',
      code: `<script>
  let elapsed = $state(0);
  let running = $state(false);
  let seconds = $derived((elapsed / 1000).toFixed(1));

  $effect(() => {
    if (!running) return;
    const id = setInterval(() => {
      elapsed += 100;
    }, 100);
    return () => clearInterval(id);
  });
</script>`
    },
    {
      id: 'svelte-filter-list',
      title: 'SnippetPicker.svelte',
      code: `<script>
  let { items = [], onSelect } = $props();
  let query = $state('');

  let filtered = $derived(
    items.filter((item) =>
      item.title.toLowerCase().includes(query.toLowerCase())
    )
  );
</script>

<input bind:value={query} placeholder="Filter snippets..." />`
    },
    {
      id: 'svelte-keyboard-handler',
      title: 'KeyListener.svelte',
      code: `<script>
  let { onRestart, onSwitch } = $props();

  function handleKeydown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      onRestart?.();
    } else if (event.key === 'Escape') {
      onSwitch?.();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />`
    }
  ]
};

/**
 * Pick another snippet in the same language track, avoiding immediate repeats.
 */
export function getNextSnippet(language, currentId = null) {
  const list = SNIPPETS[language] ?? SNIPPETS.JavaScript;
  if (list.length === 1) return list[0];
  const candidates = list.filter((s) => s.id !== currentId);
  return candidates[Math.floor(Math.random() * candidates.length)];
}
