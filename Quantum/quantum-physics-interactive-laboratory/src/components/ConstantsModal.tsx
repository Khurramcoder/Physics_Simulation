import React, { useState } from 'react';
import { PHYSICS_CONSTANTS_LIST } from '../utils/physics';
import { MathView } from './MathView';
import { BookOpen, Copy, Check, X } from 'lucide-react';

interface ConstantsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConstantsModal: React.FC<ConstantsModalProps> = ({ isOpen, onClose }) => {
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (latex: string, symbol: string) => {
    navigator.clipboard.writeText(latex);
    setCopiedSymbol(symbol);
    setTimeout(() => setCopiedSymbol(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Fundamental Quantum Physics Constants & Formula Sheet
              </h3>
              <p className="text-xs text-slate-400">
                Standard SI values, LaTeX representations, and theoretical roles
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List Content */}
        <div className="p-5 overflow-y-auto space-y-3">
          {PHYSICS_CONSTANTS_LIST.map((c) => (
            <div
              key={c.symbol}
              className="p-3.5 rounded-lg bg-slate-950 border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-slate-700 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-100">{c.name}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-cyan-300">
                    {c.value} {c.unit}
                  </span>
                </div>
                <div className="text-xs text-slate-400">{c.description}</div>
                <div className="pt-1">
                  <MathView math={c.latex} />
                </div>
              </div>

              <button
                onClick={() => handleCopy(c.latex, c.symbol)}
                className="shrink-0 px-3 py-1.5 rounded text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
                title="Copy LaTeX formula"
              >
                {copiedSymbol === c.symbol ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy LaTeX</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Reference Sheet
          </button>
        </div>
      </div>
    </div>
  );
};
