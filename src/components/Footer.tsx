import { Atom } from 'lucide-react';
import { stats } from '../data/metadata';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.04] bg-slate-950/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Atom className="w-4 h-4 text-cyan-500/50" />
            <span>BSc Physics Interactive Portal</span>
            <span className="text-slate-700">·</span>
            <span>{stats.totalResources} resources</span>
          </div>
          <p className="text-xs text-slate-600">
            Built for interactive physics education
          </p>
        </div>
      </div>
    </footer>
  );
}
