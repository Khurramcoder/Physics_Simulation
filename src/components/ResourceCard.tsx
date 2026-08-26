import { useEffect, useRef } from 'react';
import { FileText, MonitorPlay, FlaskConical, Clock, Zap, Image, NotebookPen } from 'lucide-react';
import katex from 'katex';
import { type Resource } from '../data/metadata';

interface ResourceCardProps {
  resource: Resource;
  accentHex: string;
  onClick: () => void;
}

const typeConfig = {
  pdf: { icon: FileText, label: 'PDF', className: 'badge-pdf' },
  simulation: { icon: MonitorPlay, label: 'Simulation', className: 'badge-simulation' },
  lab: { icon: FlaskConical, label: 'Lab', className: 'badge-lab' },
  interactive: { icon: Zap, label: 'Interactive', className: 'badge-interactive' },
  image: { icon: Image, label: 'Image', className: 'badge-pdf' },
  sketchnote: { icon: NotebookPen, label: 'Sketchnote', className: 'badge-pdf' },
};

export default function ResourceCard({ resource, accentHex, onClick }: ResourceCardProps) {
  const latexRef = useRef<HTMLSpanElement>(null);
  const config = typeConfig[resource.type as keyof typeof typeConfig] ?? typeConfig.pdf;
  const Icon = config.icon;

  useEffect(() => {
    if (resource.latex && latexRef.current) {
      try {
        katex.render(resource.latex, latexRef.current, {
          throwOnError: false,
          displayMode: false,
          output: 'html',
        });
      } catch {
        if (latexRef.current) latexRef.current.textContent = resource.latex;
      }
    }
  }, [resource.latex]);

  return (
    <button
      onClick={onClick}
      className="glass-card p-5 text-left group cursor-pointer w-full"
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 inset-x-0 h-[1px] rounded-t-2xl opacity-0 group-hover:opacity-60 transition-opacity"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentHex}, transparent)`,
        }}
      />

      {/* Badge row */}
      <div className="flex items-center justify-between mb-3">
        <span className={`badge ${config.className}`}>
          <Icon className="w-3 h-3" />
          {config.label}
        </span>
        {resource.estimatedTime && (
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <Clock className="w-3 h-3" />
            {resource.estimatedTime} min
          </span>
        )}
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-white mb-1.5 line-clamp-1 group-hover:text-white/90 transition-colors">
        {resource.title}
      </h4>

      {/* Description */}
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-3">
        {resource.description}
      </p>

      {/* LaTeX preview */}
      {resource.latex && (
        <div className="pt-2 border-t border-white/[0.04]">
          <span
            ref={latexRef}
            className="text-xs text-slate-300/70"
          />
        </div>
      )}
    </button>
  );
}
