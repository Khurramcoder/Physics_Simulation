import { useEffect, useRef, useState } from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  ArrowLeft,
  RotateCcw,
  ZoomIn,
  Loader,
  AlertCircle,
  Clock,
  Tag,
  BookOpen,
} from 'lucide-react';
import { type Resource, getRelatedResources, getModuleById, formulaLibrary } from '../data/metadata';
import type { LabCategory } from '../types';
import clsx from 'clsx';

interface LabViewerProps {
  resource: Resource;
  onClose: () => void;
  onOpenResource: (r: Resource) => void;
}

export default function LabViewer({ resource, onClose, onOpenResource }: LabViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showFormulas, setShowFormulas] = useState(false);
  const mod = getModuleById(resource.moduleId);

  // Get formulas related to this module
  const moduleFormulas = formulaLibrary.filter(f => f.moduleId === resource.moduleId).slice(0, 3);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
  }, [resource.id]);

  // Escape to close / exit fullscreen
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) setIsFullscreen(false);
        else if (showFormulas) setShowFormulas(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, isFullscreen, showFormulas]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleReset = () => {
    if (iframeRef.current) {
      setIsLoading(true);
      setHasError(false);
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 overflow-hidden">
      {/* Toolbar */}
      {!isFullscreen && (
        <div
          className="flex items-center justify-between gap-4 px-4 py-3 border-b border-white/[0.06] bg-slate-950/95 backdrop-blur-lg shrink-0"
          style={{
            borderBottomColor: mod ? `${mod.accentHex}15` : undefined,
          }}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors group shrink-0"
              title="Back (Esc)"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="w-px h-5 bg-white/[0.06]" />

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-white truncate">{resource.title}</h3>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 truncate">
                <span>{mod?.shortName}</span>
                {resource.complexity && (
                  <>
                    <span>•</span>
                    <span className="capitalize">{resource.complexity}</span>
                  </>
                )}
                {resource.estimatedTime && (
                  <>
                    <span>•</span>
                    <span>{resource.estimatedTime} min</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Formula Quick Reference */}
            {moduleFormulas.length > 0 && (
              <button
                onClick={() => setShowFormulas(!showFormulas)}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300
                           bg-white/[0.04] border border-white/[0.06]
                           hover:bg-white/[0.08] hover:text-white transition-colors"
                title="Formula reference (Esc to close)"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Formulas</span>
              </button>
            )}

            {/* Reset Button */}
            <button
              onClick={handleReset}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Reset simulation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Fullscreen */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Mode Exit Button */}
      {isFullscreen && (
        <button
          onClick={() => setIsFullscreen(false)}
          className="fixed top-4 right-4 z-[60] p-2 rounded-xl bg-slate-900/90 border border-white/10 text-slate-400 hover:text-white hover:bg-slate-800 transition-all backdrop-blur-lg shadow-xl"
          title="Exit fullscreen (Esc)"
        >
          <Minimize2 className="w-4 h-4" />
        </button>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Lab Viewer */}
        <div className="flex-1 flex flex-col relative">
          {/* Loading Indicator */}
          {isLoading && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
              <div className="text-center">
                <div className="flex justify-center mb-3">
                  <Loader className="w-8 h-8 text-blue-400 animate-spin" />
                </div>
                <p className="text-sm text-slate-300">Loading simulation...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {hasError && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900 border border-red-500/30">
              <div className="text-center px-4">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-300 mb-1">Failed to load simulation</p>
                <p className="text-xs text-slate-500 mb-4">The laboratory module could not be loaded.</p>
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 text-red-300
                           border border-red-500/30 hover:bg-red-500/30 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {resource.type === 'image' || resource.type === 'sketchnote' ? (
            <div className="w-full h-full flex items-center justify-center overflow-auto bg-slate-950 p-4 sm:p-8">
              <img
                key={resource.id}
                src={`${import.meta.env.BASE_URL}${resource.filePath}`}
                alt={resource.title}
                className="max-w-full max-h-full object-contain"
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
              />
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              key={resource.id}
              src={`${import.meta.env.BASE_URL}${resource.filePath}`}
              title={resource.title}
              className="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals allow-presentation"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
            />
          )}
        </div>

        {/* Formula Sidebar */}
        {showFormulas && (
          <div
            className={clsx(
              'w-72 border-l border-white/[0.06] bg-slate-900/50 backdrop-blur-sm',
              'flex flex-col transition-all duration-300 animate-in slide-in-from-right',
              'hidden md:flex'
            )}
          >
            {/* Formula Header */}
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between shrink-0">
              <h3 className="text-sm font-semibold text-white">Quick Reference</h3>
              <button
                onClick={() => setShowFormulas(false)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Formula List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {moduleFormulas.length > 0 ? (
                moduleFormulas.map(formula => (
                  <div
                    key={formula.id}
                    className="p-3 rounded-lg bg-white/[0.05] border border-white/[0.06] hover:border-white/[0.12] transition-colors"
                  >
                    <p className="text-xs font-semibold text-slate-300 mb-2">{formula.title}</p>
                    <div className="text-xs text-slate-400 font-mono bg-slate-950/50 p-2 rounded overflow-x-auto">
                      ${formula.latex}$
                    </div>
                    {formula.description && (
                      <p className="text-[10px] text-slate-500 mt-2">{formula.description}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">No formulas available</p>
              )}
            </div>

            {/* Resource Info */}
            {resource.tags && resource.tags.length > 0 && (
              <div className="px-4 py-3 border-t border-white/[0.06] shrink-0">
                <p className="text-[10px] text-slate-500 mb-2 uppercase tracking-wider">Features</p>
                <div className="flex flex-wrap gap-1">
                  {resource.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 rounded text-[9px] bg-white/[0.08] text-slate-400 border border-white/[0.06]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
