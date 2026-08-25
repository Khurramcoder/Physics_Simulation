import { Search, Atom, Filter } from 'lucide-react';

interface HeaderProps {
  onSearchOpen: () => void;
  onHomeClick: () => void;
  filter: 'all' | 'pdf' | 'simulation' | 'lab';
  onFilterChange: (f: 'all' | 'pdf' | 'simulation' | 'lab') => void;
}

const filterTabs: { key: 'all' | 'pdf' | 'simulation' | 'lab'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'simulation', label: 'Simulations' },
  { key: 'pdf', label: 'PDF Notes' },
  { key: 'lab', label: 'Labs' },
];

export default function Header({ onSearchOpen, onHomeClick, filter, onFilterChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={onHomeClick}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-white/10 group-hover:border-white/20 transition-colors">
              <Atom className="w-5 h-5 text-cyan-400" />
              <div className="absolute inset-0 rounded-xl bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-display font-bold text-white leading-tight">
                BSc Physics
              </h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">
                Interactive Portal
              </p>
            </div>
          </button>

          {/* Filter tabs — desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-white/[0.03] rounded-xl p-1 border border-white/[0.04]">
            {filterTabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => onFilterChange(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  filter === tab.key
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Mobile filter */}
            <div className="md:hidden relative">
              <button
                onClick={() => {
                  const next = filterTabs[(filterTabs.findIndex(t => t.key === filter) + 1) % filterTabs.length];
                  onFilterChange(next.key);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 bg-white/[0.03] border border-white/[0.06] hover:text-white hover:border-white/10 transition-all"
              >
                <Filter className="w-3.5 h-3.5" />
                {filterTabs.find(t => t.key === filter)?.label}
              </button>
            </div>

            {/* Search button */}
            <button
              onClick={onSearchOpen}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm text-slate-400 bg-white/[0.03] border border-white/[0.06] hover:text-white hover:border-white/10 hover:bg-white/[0.06] transition-all duration-200 group"
            >
              <Search className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
              <span className="hidden sm:inline">Search resources…</span>
              <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-slate-500 border border-white/[0.06]">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
