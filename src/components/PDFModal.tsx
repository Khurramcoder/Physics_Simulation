import { useEffect, useCallback } from 'react';
import { X, Download, ArrowRight, FileText } from 'lucide-react';
import { type Resource, getRelatedResources, getModuleById } from '../data/metadata';

interface PDFModalProps {
  resource: Resource;
  onClose: () => void;
  onOpenResource: (r: Resource) => void;
}

export default function PDFModal({ resource, onClose, onOpenResource }: PDFModalProps) {
  const mod = getModuleById(resource.moduleId);
  const related = getRelatedResources(resource.id).filter(r => r.type !== 'pdf');

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleDownload = useCallback(() => {
    const a = document.createElement('a');
    a.href = resource.filePath;
    a.download = resource.filePath.split('/').pop() ?? 'document.pdf';
    a.click();
  }, [resource.filePath]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full h-full max-w-6xl max-h-[90vh] m-4 flex flex-col animate-slide-up">
        <div className="glass-card !rounded-2xl flex flex-col h-full overflow-hidden border-white/[0.08]">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/[0.06] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg border"
                style={{
                  backgroundColor: mod ? `${mod.accentHex}10` : 'rgba(245,158,11,0.1)',
                  borderColor: mod ? `${mod.accentHex}20` : 'rgba(245,158,11,0.2)',
                }}
              >
                <FileText className="w-4 h-4" style={{ color: mod?.accentHex ?? '#F59E0B' }} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white truncate">{resource.title}</h3>
                <p className="text-[11px] text-slate-500 truncate">{mod?.shortName}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300
                           bg-white/[0.04] border border-white/[0.06]
                           hover:bg-white/[0.08] hover:text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* PDF iframe */}
          <div className="flex-1 flex min-h-0">
            <div className="flex-1">
              <iframe
                src={resource.filePath}
                title={resource.title}
                className="w-full h-full border-0 bg-slate-900"
              />
            </div>

            {/* Related sidebar */}
            {related.length > 0 && (
              <div className="hidden lg:flex flex-col w-64 border-l border-white/[0.06] shrink-0">
                <div className="px-4 py-3 border-b border-white/[0.04]">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Related Simulations
                  </h4>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {related.map(rel => (
                    <button
                      key={rel.id}
                      onClick={() => {
                        onClose();
                        setTimeout(() => onOpenResource(rel), 200);
                      }}
                      className="w-full text-left p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]
                                 hover:bg-white/[0.06] hover:border-white/[0.08] transition-all group"
                    >
                      <div className="text-xs font-medium text-white mb-1 line-clamp-1">
                        {rel.title}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-2 mb-2">
                        {rel.description}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-medium"
                           style={{ color: mod?.accentHex }}>
                        Open Lab
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
