import { useState, useCallback, useRef, useEffect, type ElementType } from 'react';
import { ChevronDown, Search, ChevronLeft, ChevronRight, Grid3X3 } from 'lucide-react';
import * as Icons from 'lucide-react';
import { modules, categoryConfig } from '../data/metadata';
import type { LabCategory } from '../types';
import clsx from 'clsx';

interface SidebarControlsProps {
  isOpen: boolean;
  onToggle: () => void;
  selectedCategory?: LabCategory;
  onSelectCategory: (category?: LabCategory) => void;
  onSearchOpen: () => void;
  onOpenModule: (moduleId: string) => void;
}

export default function SidebarControls({
  isOpen,
  onToggle,
  selectedCategory,
  onSelectCategory,
  onSearchOpen,
  onOpenModule,
}: SidebarControlsProps) {
  const [expandedCategory, setExpandedCategory] = useState<LabCategory | null>(
    selectedCategory || null
  );
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close sidebar on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onToggle();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onToggle]);

  const handleCategoryClick = useCallback((category: LabCategory) => {
    setExpandedCategory(expandedCategory === category ? null : category);
    onSelectCategory(selectedCategory === category ? undefined : category);
  }, [expandedCategory, selectedCategory, onSelectCategory]);

  const modulesInCategory = useCallback((category: LabCategory) => {
    return modules.filter(m => m.category === category);
  }, []);

  const getCategoryConfig = (category: LabCategory) => {
    return categoryConfig.find(c => c.id === category);
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={clsx(
          'fixed lg:static inset-y-0 left-0 z-40 w-72 bg-slate-900/95 backdrop-blur-xl border-r border-white/[0.06]',
          'flex flex-col transition-all duration-300 ease-out',
          'overflow-hidden',
          !isOpen && '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500">
              <Grid3X3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Physics Lab</h2>
              <p className="text-[10px] text-slate-400">Explorer</p>
            </div>
          </div>
          <button
            onClick={onToggle}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-3 py-3 border-b border-white/[0.06]">
          <button
            onClick={onSearchOpen}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg
                       bg-white/[0.05] border border-white/[0.08]
                       text-slate-400 text-sm transition-all
                       hover:bg-white/[0.08] hover:text-slate-300
                       focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <Search className="w-4 h-4" />
            <span>Search labs...</span>
            <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-500">
              ⌘K
            </span>
          </button>
        </div>

        {/* Categories */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 pt-4 pb-2 flex items-center justify-between border-b border-white/[0.06]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400/80">Topic Index</span>
            <span className="font-mono text-[10px] text-slate-500">{categoryConfig.length.toString().padStart(2, '0')} DOMAINS</span>
          </div>
          <div className="py-3 px-2 space-y-1">
            {/* All Button */}
            <button
              onClick={() => {
                onSelectCategory(undefined);
                setExpandedCategory(null);
              }}
              className={clsx(
                'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
                'transition-all duration-200',
                !selectedCategory
                  ? 'bg-white/[0.12] text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              )}
            >
              <Grid3X3 className="w-4 h-4" />
              <span>All Topics</span>
            </button>

            {/* Divider */}
            <div className="h-px bg-white/[0.06] my-2" />

            {/* Category Items */}
            {categoryConfig.map(cat => {
              const moduleList = modulesInCategory(cat.id);
              const isExpanded = expandedCategory === cat.id;
              const CategoryIcon = (Icons as unknown as Record<string, ElementType>)[cat.icon] ?? Grid3X3;

              return (
                <div key={cat.id} className="group">
                  <button
                    onClick={() => handleCategoryClick(cat.id)}
                    className={clsx(
                      'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium',
                      'transition-all duration-200',
                      selectedCategory === cat.id
                        ? 'text-white shadow-lg'
                        : 'text-slate-300 hover:text-white'
                    )}
                    style={{
                      backgroundColor:
                        selectedCategory === cat.id
                          ? `${cat.accentHex}20`
                          : 'transparent',
                      borderLeft: selectedCategory === cat.id ? `3px solid ${cat.accentHex}` : 'none',
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="p-1.5 rounded-md flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${cat.accentHex}20`,
                        }}
                      >
                        <CategoryIcon className="w-3.5 h-3.5" style={{ color: cat.accentHex }} aria-hidden="true" />
                      </div>
                      <span className="truncate">{cat.displayName}</span>
                    </div>
                    <ChevronDown
                      className={clsx(
                        'w-4 h-4 shrink-0 transition-transform duration-200',
                        isExpanded && 'rotate-180'
                      )}
                    />
                  </button>

                  {/* Subcategory Modules */}
                  {isExpanded && moduleList.length > 0 && (
                    <div className="ml-2 mt-1 space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-200">
                      {moduleList.map(module => (
                        <button
                          key={module.id}
                          onClick={() => {
                            onOpenModule(module.id);
                            // Close sidebar on mobile after selection
                            if (window.innerWidth < 1024) {
                              onToggle();
                            }
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-md text-xs text-slate-400
                                   hover:text-white hover:bg-white/[0.06] transition-colors
                                   truncate pl-9"
                          title={module.name}
                        >
                          <span className="truncate">{module.shortName}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Stats */}
        <div className="px-4 py-3 border-t border-white/[0.06] bg-white/[0.02] shrink-0">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-sm font-bold text-white">{modules.length}</p>
              <p className="text-[10px] text-slate-500">Modules</p>
            </div>
            <div>
              <p className="text-sm font-bold text-white">{categoryConfig.length}</p>
              <p className="text-[10px] text-slate-500">Topics</p>
            </div>
            <div>
              <p className="text-sm font-bold text-white">∞</p>
              <p className="text-[10px] text-slate-500">Hours</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Toggle Button (hidden on lg and up) */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed left-4 top-20 z-30 lg:hidden p-2.5 rounded-lg
                   bg-slate-900/95 border border-white/[0.06]
                   text-slate-400 hover:text-white hover:bg-slate-800
                   transition-all backdrop-blur-lg shadow-xl"
          title="Toggle sidebar"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </>
  );
}
