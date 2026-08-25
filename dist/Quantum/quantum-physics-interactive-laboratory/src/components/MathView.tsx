import React, { useMemo } from 'react';
import katex from 'katex';

interface MathViewProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const MathView: React.FC<MathViewProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
        strict: false,
      });
    } catch (err) {
      console.error('KaTeX rendering error:', err);
      return `<span class="text-red-400 font-mono text-xs">${math}</span>`;
    }
  }, [math, block]);

  return (
    <span
      className={`${block ? 'block my-2 overflow-x-auto py-1 px-2 rounded bg-slate-900/60 border border-slate-800 text-cyan-200' : 'inline text-cyan-200'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
