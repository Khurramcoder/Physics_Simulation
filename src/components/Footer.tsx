import { Atom, ExternalLink } from 'lucide-react';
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
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.04] pt-4 text-xs text-slate-500">
          <span className="font-mono uppercase tracking-[0.14em] text-slate-600">Project Links</span>
          <a href="https://github.com/Khurramcoder" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-400" aria-label="Open Khurramcoder GitHub profile">
            GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a href="https://huggingface.co/Khurram123" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-400" aria-label="Open Khurram123 Hugging Face profile">
            Hugging Face <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
