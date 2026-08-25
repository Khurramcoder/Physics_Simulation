import { ArrowRight } from 'lucide-react';
import * as Icons from 'lucide-react';
import { modules, getResourcesByModule } from '../data/metadata';
import type { LabCategory } from '../types';

interface ModuleGridProps {
  onModuleClick: (moduleId: string) => void;
  selectedCategory?: LabCategory;
}

const glowClass: Record<string, string> = {
  mechanics: 'glow-mechanics',
  em: 'glow-em',
  waves: 'glow-waves',
  quantum: 'glow-quantum',
  nuclear: 'glow-nuclear',
  foundations: 'glow-foundations',
  thermodynamics: 'glow-thermodynamics',
  electronics: 'glow-electronics',
  relativity: 'glow-relativity',
};

export default function ModuleGrid({ onModuleClick, selectedCategory }: ModuleGridProps) {
  // Filter modules by selected category
  const filteredModules = selectedCategory
    ? modules.filter(mod => mod.category === selectedCategory)
    : modules;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
        <h3 className="text-sm font-display font-semibold text-slate-400 uppercase tracking-wider">
          {selectedCategory ? `${selectedCategory} Module` : 'Course Modules'}
        </h3>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      </div>

      {/* Grid */}
      {filteredModules.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredModules.map((mod) => {
            const count = getResourcesByModule(mod.id).length;
            const pdfs = getResourcesByModule(mod.id).filter(r => r.type === 'pdf').length;
            const sims = getResourcesByModule(mod.id).filter(r => r.type === 'simulation' || r.type === 'lab').length;
            const IconComponent = (Icons as any)[mod.icon] ?? Icons.BookOpen;

            return (
              <button
                key={mod.id}
                onClick={() => onModuleClick(mod.id)}
                className={`glass-card ${glowClass[mod.id] || ''} p-6 text-left group cursor-pointer`}
              >
                {/* Accent gradient top border */}
                <div
                  className="absolute top-0 inset-x-0 h-[2px] rounded-t-2xl opacity-40 group-hover:opacity-80 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${mod.accentHex}, transparent)`,
                  }}
                />

                {/* Icon + Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="flex items-center justify-center w-11 h-11 rounded-xl border border-white/[0.06] transition-colors"
                    style={{
                      backgroundColor: `${mod.accentHex}10`,
                      borderColor: `${mod.accentHex}20`,
                    }}
                  >
                    <IconComponent
                      className="w-5 h-5 transition-colors"
                      style={{ color: mod.accentHex }}
                    />
                  </div>
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                    style={{
                      color: mod.accentHex,
                      backgroundColor: `${mod.accentHex}10`,
                      borderColor: `${mod.accentHex}20`,
                    }}
                  >
                    {count} resources
                  </span>
                </div>

                {/* Title & Description */}
                <h4 className="text-base font-display font-semibold text-white mb-2 group-hover:text-white/90 transition-colors">
                  {mod.name}
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-2">
                  {mod.description}
                </p>

                {/* Stats row */}
                <div className="flex items-center gap-3 text-[11px] text-slate-500 mb-4">
                  <span>{pdfs} PDF{pdfs !== 1 ? 's' : ''}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-700" />
                  <span>{sims} Simulation{sims !== 1 ? 's' : ''}</span>
                </div>

                {/* CTA */}
                <div className="flex items-center gap-1.5 text-xs font-medium transition-colors"
                     style={{ color: mod.accentHex }}>
                  Explore module
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-slate-400 text-sm mb-2">No modules found in this category</p>
          <p className="text-slate-500 text-xs">Try selecting a different category or view all modules</p>
        </div>
      )}
    </section>
  );
}
