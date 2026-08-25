import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import * as Icons from 'lucide-react';
import { getModuleById, getResourcesByModule, type Resource } from '../data/metadata';
import ResourceCard from './ResourceCard';

interface ModuleDetailProps {
  moduleId: string;
  filter: 'all' | 'pdf' | 'simulation' | 'lab';
  onBack: () => void;
  onOpenResource: (r: Resource) => void;
}

export default function ModuleDetail({ moduleId, filter, onBack, onOpenResource }: ModuleDetailProps) {
  const mod = getModuleById(moduleId);
  const allResources = getResourcesByModule(moduleId);

  const filtered = useMemo(() => {
    if (filter === 'all') return allResources;
    if (filter === 'simulation') return allResources.filter(r => r.type === 'simulation' || r.type === 'lab');
    return allResources.filter(r => r.type === filter);
  }, [allResources, filter]);

  const pdfs = useMemo(() => filtered.filter(r => r.type === 'pdf'), [filtered]);
  const sims = useMemo(() => filtered.filter(r => r.type === 'simulation' || r.type === 'lab'), [filtered]);

  if (!mod) return null;

  const IconComponent = (Icons as any)[mod.icon] ?? Icons.BookOpen;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        Back to modules
      </button>

      {/* Module header */}
      <div className="glass-card p-6 md:p-8 mb-8">
        <div
          className="absolute top-0 inset-x-0 h-[2px] rounded-t-2xl"
          style={{
            background: `linear-gradient(90deg, transparent, ${mod.accentHex}, transparent)`,
          }}
        />
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="flex items-center justify-center w-14 h-14 rounded-2xl border shrink-0"
            style={{
              backgroundColor: `${mod.accentHex}10`,
              borderColor: `${mod.accentHex}25`,
            }}
          >
            <IconComponent className="w-7 h-7" style={{ color: mod.accentHex }} />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-1">
              {mod.name}
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              {mod.description}
            </p>
          </div>
        </div>
      </div>

      {/* Theory PDFs section */}
      {pdfs.length > 0 && (
        <div className="mb-10">
          <h3 className="flex items-center gap-2 text-sm font-display font-semibold text-slate-300 uppercase tracking-wider mb-5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: mod.accentHex }} />
            Theoretical Lecture Notes
            <span className="text-slate-600 font-normal normal-case tracking-normal">
              ({pdfs.length})
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pdfs.map(r => (
              <ResourceCard
                key={r.id}
                resource={r}
                accentHex={mod.accentHex}
                onClick={() => onOpenResource(r)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Simulations & Labs section */}
      {sims.length > 0 && (
        <div className="mb-10">
          <h3 className="flex items-center gap-2 text-sm font-display font-semibold text-slate-300 uppercase tracking-wider mb-5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: mod.accentHex }} />
            Simulations & Laboratories
            <span className="text-slate-600 font-normal normal-case tracking-normal">
              ({sims.length})
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sims.map(r => (
              <ResourceCard
                key={r.id}
                resource={r}
                accentHex={mod.accentHex}
                onClick={() => onOpenResource(r)}
              />
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-slate-500 text-sm">
            No resources match the current filter.
          </p>
        </div>
      )}
    </section>
  );
}
