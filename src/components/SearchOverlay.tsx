import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, FileText, MonitorPlay, FlaskConical, Zap, NotebookPen } from 'lucide-react';
import { search as fuzzySearch, type SearchResult } from '../utils/search';
import { getModuleById, type Resource } from '../data/metadata';

interface SearchOverlayProps {
  onClose: () => void;
  onOpenResource: (r: Resource) => void;
}

const typeIcons = {
  pdf: FileText,
  simulation: MonitorPlay,
  lab: FlaskConical,
  interactive: Zap,
  image: FileText,
  sketchnote: NotebookPen,
};

export default function SearchOverlay({ onClose, onOpenResource }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Search on query change
  useEffect(() => {
    const res = fuzzySearch(query);
    setResults(res);
    setActiveIndex(0);
  }, [query]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(i => Math.min(i + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        onOpenResource(results[activeIndex].resource);
      }
    },
    [results, activeIndex, onOpenResource]
  );

  // Scroll active item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const item = list.children[activeIndex] as HTMLElement;
    item?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Search Panel */}
      <div className="relative w-full max-w-2xl mx-4 animate-slide-down">
        <div className="glass-card overflow-hidden !rounded-2xl border-white/[0.08]">
          {/* Input row */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06]">
            <Search className="w-5 h-5 text-slate-500 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search topics, formulas, simulations…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-white text-sm placeholder:text-slate-500 outline-none"
            />
            <button
              onClick={onClose}
              className="shrink-0 p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[400px] overflow-y-auto py-2">
            {query.trim() === '' ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                Type to search across all resources…
              </div>
            ) : results.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                No results for "<span className="text-slate-300">{query}</span>"
              </div>
            ) : (
              results.map((result, i) => {
                const mod = getModuleById(result.resource.moduleId);
                const TypeIcon = typeIcons[result.resource.type as keyof typeof typeIcons] ?? FileText;
                return (
                  <button
                    key={result.resource.id}
                    onClick={() => onOpenResource(result.resource)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-colors ${
                      i === activeIndex
                        ? 'bg-white/[0.06]'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div
                      className="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg border border-white/[0.06]"
                      style={{
                        backgroundColor: mod ? `${mod.accentHex}10` : undefined,
                        borderColor: mod ? `${mod.accentHex}15` : undefined,
                      }}
                    >
                      <TypeIcon
                        className="w-4 h-4"
                        style={{ color: mod?.accentHex ?? '#94a3b8' }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {result.resource.title}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {mod?.shortName ?? ''} · {result.resource.type}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          {results.length > 0 && (
            <div className="px-5 py-2.5 border-t border-white/[0.04] flex items-center gap-4 text-[11px] text-slate-600">
              <span><kbd className="px-1 py-0.5 rounded bg-white/[0.06] text-slate-500">↑↓</kbd> Navigate</span>
              <span><kbd className="px-1 py-0.5 rounded bg-white/[0.06] text-slate-500">Enter</kbd> Open</span>
              <span><kbd className="px-1 py-0.5 rounded bg-white/[0.06] text-slate-500">Esc</kbd> Close</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
