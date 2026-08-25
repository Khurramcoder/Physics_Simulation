// ============================================================
// localStorage helpers for study history
// ============================================================

const HISTORY_KEY = 'bsc-physics-study-history';
const MAX_ITEMS = 10;

export interface HistoryEntry {
  resourceId: string;
  title: string;
  type: string;
  moduleId: string;
  timestamp: number;
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function addToHistory(entry: Omit<HistoryEntry, 'timestamp'>): void {
  const history = getHistory().filter(h => h.resourceId !== entry.resourceId);
  history.unshift({ ...entry, timestamp: Date.now() });
  if (history.length > MAX_ITEMS) history.length = MAX_ITEMS;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}
